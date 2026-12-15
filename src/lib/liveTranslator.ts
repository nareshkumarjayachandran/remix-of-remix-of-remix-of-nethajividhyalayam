import { TRANSLATOR_LANGUAGES, TranslatorLanguage } from "../../supabase/functions/_shared/translatorLanguages";
export { TRANSLATOR_LANGUAGES };
export type TLang = TranslatorLanguage;
export const SPEECH_LOCALE = Object.fromEntries(TRANSLATOR_LANGUAGES.map(l => [l[0], l[2]])) as Record<TLang, string>;
export const LANG_LABEL = Object.fromEntries(TRANSLATOR_LANGUAGES.map(l => [l[0], l[1]])) as Record<TLang, string>;

/** Instant local phrasebook (zero-latency NLU layer) for common school conversation. */
const PHRASES: [string, string][] = [
  ["hello", "வணக்கம்"], ["good morning", "காலை வணக்கம்"], ["good afternoon", "மதிய வணக்கம்"],
  ["good evening", "மாலை வணக்கம்"], ["thank you", "நன்றி"], ["thank you very much", "மிக்க நன்றி"],
  ["yes", "ஆம்"], ["no", "இல்லை"], ["please wait", "தயவுசெய்து காத்திருங்கள்"], ["sorry", "மன்னிக்கவும்"],
  ["how are you", "நீங்கள் எப்படி இருக்கிறீர்கள்"], ["welcome", "வரவேற்கிறோம்"], ["okay", "சரி"],
  ["please sit down", "தயவுசெய்து உட்காருங்கள்"], ["goodbye", "போய் வருகிறேன்"],
];
const norm = (s: string) => s.toLowerCase().replace(/[.,!?।]/g, "").replace(/\s+/g, " ").trim();
const EN_TA = new Map(PHRASES.map(([e, t]) => [norm(e), t]));
const TA_EN = new Map(PHRASES.map(([e, t]) => [norm(t), e.charAt(0).toUpperCase() + e.slice(1)]));

export function localTranslate(text: string, from: TLang, to: TLang): string | null {
  if (from === to) return text;
  const key = norm(text);
  if (from === "en" && to === "ta") return EN_TA.get(key) ?? null;
  if (from === "ta" && to === "en") return TA_EN.get(key) ?? null;
  return null;
}

/** Extract text deltas from a Responses SSE stream chunk buffer. Returns [deltas, remainingBuffer]. */
export function parseSseDeltas(buffer: string): [string[], string] {
  const out: string[] = [];
  const parts = buffer.split("\n");
  const rest = parts.pop() ?? "";
  for (const line of parts) {
    const l = line.trim();
    if (!l.startsWith("data:")) continue;
    const data = l.slice(5).trim();
    if (!data || data === "[DONE]") continue;
    try {
      const ev = JSON.parse(data);
      if (ev.type === "response.output_text.delta" && typeof ev.delta === "string") out.push(ev.delta);
      if (ev.type === "error") throw new Error(ev.message ?? "Translation error");
      if (ev.type === "response.failed") throw new Error(ev.response?.error?.message ?? "Translation failed. Please try again later.");
    } catch (e) {
      if (e instanceof Error && e.message !== "Unexpected end of JSON input" && !(e instanceof SyntaxError)) throw e;
    }
  }
  return [out, rest];
}

export async function cloudTranslate(text: string, from: TLang, to: TLang, context: string[], signal?: AbortSignal, purpose: "translate" | "romanize" = "translate"): Promise<string> {
  throw new Error("Paid AI is disabled. Free mode supports common English–Tamil phrases only; the original transcript is still available.");
}

export async function translate(text: string, from: TLang, to: TLang, context: string[], signal?: AbortSignal) {
  return localTranslate(text, from, to) ?? cloudTranslate(text, from, to, context, signal);
}

const FREE_PRONUNCIATION: Record<string, string> = {
  "வணக்கம்": "Vanakkam", "நன்றி": "Nandri", "காலை வணக்கம்": "Kaalai vanakkam",
  "ஆம்": "Aam", "இல்லை": "Illai", "சரி": "Sari",
};
export async function romanize(text: string, lang: TLang, signal?: AbortSignal): Promise<string> {
  if (lang === "en" || signal?.aborted) return "";
  return lang === "ta" ? FREE_PRONUNCIATION[text.trim()] ?? "" : "";
}
