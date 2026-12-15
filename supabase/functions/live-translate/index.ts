import type {} from "../_shared/ai-gateway/models.d.ts";
import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "npm:@lovable.dev/ai-gateway@0.2.1";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";

import { translatorLanguageCodes, translatorLanguageName, type TranslatorLanguage } from "../_shared/translatorLanguages.ts";
const language = z.string().refine(v => translatorLanguageCodes.includes(v as TranslatorLanguage)).transform(v => v as TranslatorLanguage);

const Body = z.object({
  text: z.string().trim().min(1).max(16000),
  from: language,
  to: language,
  context: z.array(z.string().max(400)).max(4).optional(),
  purpose: z.enum(["translate", "romanize"]).default("translate"),
});


const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, { error: parsed.error.flatten().fieldErrors });
  const { text, from, to, context, purpose } = parsed.data;

  const instructions = `You are a live simultaneous interpreter. Translate the speech-recognised ${translatorLanguageName(from)} phrase into natural, spoken ${translatorLanguageName(to)}.
Understand intent (NLU): fix obvious speech-recognition errors, keep names, numbers and school terms correct, and keep the speaker's tone.
${to === "ta" ? "Write colloquial-but-polite Tamil in Tamil script, as spoken in Chennai." : to === "en" ? "Write clear, simple Indian English." : "Use the target language’s native script and natural, polite wording."}
Output ONLY the translation, with no quotes, notes or transliteration.`;
  const ctx = context?.length ? `Earlier phrases (context only, do not translate): ${context.join(" | ")}\n\n` : "";

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: purpose === "romanize" ? `Write the pronunciation of this ${translatorLanguageName(from)} text using simple English letters for an English reader. For Tamil use familiar Tanglish. For languages already written in Latin letters, give a readable phonetic pronunciation rather than copying the spelling. Preserve names and numbers. Do not translate its meaning into English. Output only the pronunciation, without explanations, quotes or native-script text.` : instructions,
      input: purpose === "romanize" ? `Pronounce: ${text}` : `${ctx}Translate: ${text}`,
      reasoning: { effort: "low" },
    });
    return stream.toResponse({ headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
  } catch (e) {
    if (e instanceof RateLimitError) return json(429, { error: "Too many requests. Please wait a moment." });
    if (e instanceof PaymentRequiredError) return json(402, { error: "AI translation credits are used up." });
    if (e instanceof GatewayError) { console.error("gateway", e.code, e.message, e.ids); return json(502, { error: "Translation service unavailable.", code: e.code }); }
    console.error(e);
    return json(500, { error: "Translation failed." });
  }
});
