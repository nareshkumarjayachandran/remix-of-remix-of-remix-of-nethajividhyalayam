import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { translatorLanguageCodes } from "../_shared/translatorLanguages.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  // Fail closed: no request can spend provider money until the owner verifies the Free plan.
  if (Deno.env.get("GROQ_TRANSCRIPTION_FREE_PLAN_CONFIRMED") !== "true") return json({ error: "Groq is off until the school owner confirms the saved account uses the Free plan. Select On-device Whisper instead." }, 403);
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return json({ error: "Sign in as school staff, or select On-device Whisper." }, 401);
    const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: { user }, error } = await caller.auth.getUser();
    if (error || !user) return json({ error: "Staff sign-in required." }, 401);
    const roles = await Promise.all(["admin", "staff"].map(role => caller.rpc("has_role", { _user_id: user.id, _role: role })));
    if (!roles.some(role => !role.error && role.data === true)) return json({ error: "Only school staff may use the school's Groq account. On-device Whisper is available to everyone." }, 403);
    // Bound streamed bodies even when content-length is omitted.
    const reader = req.body?.getReader(); if (!reader) return json({ error: "Missing voice note" }, 400);
    const chunks: Uint8Array[] = []; let length = 0;
    try { while (true) { const { value, done } = await reader.read(); if (done) break; length += value.length; if (length > 6_000_000) return json({ error: "Voice note is too large. Maximum 3 minutes of mono 16 kHz WAV." }, 413); chunks.push(value); } }
    finally { await reader.cancel(); }
    const form = await new Response(new Blob(chunks), { headers: { "Content-Type": req.headers.get("Content-Type") ?? "" } }).formData();
    const file = form.get("audio"); const language = form.get("language");
    if (form.get("consent") !== "true") return json({ error: "Explicit permission to send audio to Groq is required." }, 400);
    if (!(file instanceof File) || file.type !== "audio/wav" || typeof language !== "string" || !translatorLanguageCodes.includes(language as never) || ["or", "as", "sa"].includes(language)) return json({ error: "Choose a supported language and a mono WAV voice note." }, 400);
    const bytes = await file.arrayBuffer(); const v = new DataView(bytes);
    const word = (at: number, count: number) => new TextDecoder().decode(bytes.slice(at, at + count));
    if (bytes.byteLength < 46 || word(0,4) !== "RIFF" || word(8,4) !== "WAVE" || word(12,4) !== "fmt " || word(36,4) !== "data" || v.getUint32(16,true) !== 16 || v.getUint16(20,true) !== 1 || v.getUint16(22,true) !== 1 || v.getUint32(24,true) !== 16000 || v.getUint16(34,true) !== 16 || v.getUint32(40,true) !== bytes.byteLength - 44 || bytes.byteLength > 44 + 180 * 32000) return json({ error: "Voice note must be 16 kHz mono PCM WAV, up to 3 minutes." }, 400);
    const key = Deno.env.get("GROQ_API_KEY"); if (!key) return json({ error: "Groq key is not configured." }, 503);
    const upstream = new FormData(); upstream.set("file", file, "note.wav"); upstream.set("model", "whisper-large-v3-turbo"); upstream.set("language", language === "fil" ? "tl" : language); upstream.set("response_format", "json");
    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: upstream, signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return json({ error: response.status === 429 ? "Groq's free-plan limit was reached. Try On-device Whisper; no automatic fallback or retry was attempted." : "Groq could not transcribe this note. Check the saved key and account in Groq.", providerStatus: response.status }, response.status === 429 ? 429 : 502);
    const result = await response.json(); if (typeof result.text !== "string") return json({ error: "Groq returned no transcript." }, 502);
    return json({ text: result.text });
  } catch { return json({ error: "Voice-note transcription could not complete. No automatic retry or fallback was attempted." }, 500); }
});
