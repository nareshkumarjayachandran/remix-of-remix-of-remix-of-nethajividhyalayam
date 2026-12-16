import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { translatorLanguageCodes } from "../_shared/translatorLanguages.ts";
import { conversationDirection } from "./rules.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const input = z.object({ audio: z.string().min(100).max(600000).regex(/^[A-Za-z0-9+/]*={0,2}$/), languages: z.array(z.string().refine(x => translatorLanguageCodes.includes(x as never))).length(2).refine(x => x[0] !== x[1]), consent: z.literal(true) }).strict();
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return json({ error: "Sign in as school staff to use Auto listening." }, 401);
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: { user }, error } = await client.auth.getUser();
    if (!user || error) return json({ error: "Sign in as school staff to use Auto listening." }, 401);
    const roles = await Promise.all(["admin", "staff"].map(role => client.rpc("has_role", { _user_id: user.id, _role: role })));
    if (!roles.some(r => !r.error && r.data === true)) return json({ error: "Auto listening uses the school's Groq account and is available to school staff only." }, 403);
    if (Deno.env.get("GROQ_TRANSCRIPTION_FREE_PLAN_CONFIRMED") !== "true") return json({ error: "Groq Auto listening is off until its Free plan is confirmed." }, 403);
    const reader = req.body?.getReader(); if (!reader) return json({ error: "Missing audio" }, 400);
    let length = 0; const parts: Uint8Array[] = [];
    try { while (true) { const { done, value } = await reader.read(); if (done) break; length += value.length; if (length > 610000) return json({ error: "Audio phrase is too large." }, 413); parts.push(value); } } finally { await reader.cancel(); }
    const parsed = input.safeParse(await new Response(new Blob(parts)).json());
    if (!parsed.success) return json({ error: "Use two different supported languages and approve audio sharing.", fields: parsed.error.flatten() }, 400);
    const body = parsed.data;
    const bytes = Uint8Array.from(atob(body.audio), c => c.charCodeAt(0));
    const v = new DataView(bytes.buffer); const word = (at: number, count: number) => new TextDecoder().decode(bytes.slice(at, at + count));
    if (bytes.length < 44 + 9600 || bytes.length > 44 + 12 * 32000 || word(0,4) !== "RIFF" || word(8,4) !== "WAVE" || word(12,4) !== "fmt " || word(36,4) !== "data" || v.getUint32(4,true) !== bytes.length - 8 || v.getUint32(16,true) !== 16 || v.getUint16(20,true) !== 1 || v.getUint16(22,true) !== 1 || v.getUint32(24,true) !== 16000 || v.getUint16(34,true) !== 16 || v.getUint32(40,true) !== bytes.length - 44) return json({ error: "Use a 0.3–12 second mono 16 kHz WAV phrase." }, 400);
    const key = Deno.env.get("GROQ_API_KEY"); if (!key) return json({ error: "Groq is not configured." }, 503);
    const groq = async (signal: AbortSignal) => {
      const form = new FormData(); form.set("file", new Blob([bytes], { type: "audio/wav" }), "phrase.wav"); form.set("model", "whisper-large-v3-turbo"); form.set("response_format", "verbose_json");
      // Omit language so Whisper identifies either selected language from the audio.
      const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form, signal });
      if (!response.ok) throw new Error(response.status === 429 ? "Groq Free plan limit reached. Auto stopped; no Google fallback was attempted for a rate limit." : `Groq could not transcribe this phrase (${response.status}). Auto stopped.`);
      const result = await response.json();
      const useful = result.segments?.some((s: { no_speech_prob?: number }) => (s.no_speech_prob ?? 0) < 0.6);
      if (!result.text?.trim() || useful === false) return { text: "", from: body.languages[0], to: body.languages[1], provider: "Groq" };
      return { text: String(result.text).trim().slice(0,20000), ...conversationDirection(result.language || "", body.languages), provider: "Groq" };
    };
    const result = await groq(AbortSignal.any([req.signal, AbortSignal.timeout(15000)]));
    return json({ ...result, googleEnabled: false });
  } catch (e) { return json({ error: e instanceof Error && e.name !== "AbortError" ? e.message : "Groq took too long or listening was stopped. Google fallback is OFF by your choice; tap Auto to retry." }, 502); }
});
