import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { TRANSLATOR_LANGUAGES } from "../_shared/translatorLanguages.ts";
import { googleTranslationError } from "./googleError.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Google Cloud Translation with the school's own key. Never calls Lovable AI (owner requires zero AI credits).
const codes = TRANSLATOR_LANGUAGES.map(l => l[0]) as [string, ...string[]];
const Body = z.object({ text: z.string().trim().min(1).max(5000), from: z.enum(codes), to: z.enum(codes) });
const GOOGLE_CODE: Record<string, string> = { he: "iw", zh: "zh-CN", fil: "tl" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authorization = req.headers.get("Authorization");
  if (!authorization) return json({ error: "Sign in with your school account to use the translator." }, 401);
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return json({ error: "Sign in with your school account to use the translator." }, 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
  const key = Deno.env.get("GOOGLE_TRANSLATE_API_KEY");
  if (!key) return json({ error: "Google translation is not connected yet. Instant school phrases still work; add a Google Cloud Translation key to translate any sentence." }, 503);
  const { text, from, to } = parsed.data;
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: text, source: GOOGLE_CODE[from] ?? from, target: GOOGLE_CODE[to] ?? to, format: "text" }),
  });
  const data = await res.json().catch(() => ({}));
  const translation = data?.data?.translations?.[0]?.translatedText;
  if (!res.ok || typeof translation !== "string") {
    const diagnostic = googleTranslationError(res.status, data);
    console.warn("Google translation rejected", { status: diagnostic.googleStatus, reason: diagnostic.reason });
    return json(diagnostic, 502);
  }
  return json({ translation });
});
