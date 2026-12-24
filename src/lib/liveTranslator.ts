import { tamilToTanglish } from "./tamilTranslit";
import { sanskritToLatin } from "./sanskritTranslit";
import { regionalToLatin } from "./regionalTranslit";
import { supabase } from "@/integrations/supabase/client";
import { TRANSLATOR_LANGUAGES, TranslatorLanguage } from "../../supabase/functions/_shared/translatorLanguages";
export { TRANSLATOR_LANGUAGES };
export type TLang = TranslatorLanguage;
export const SPEECH_LOCALE = Object.fromEntries(TRANSLATOR_LANGUAGES.map(l => [l[0], l[2]])) as Record<TLang, string>;
export const LANG_LABEL = Object.fromEntries(TRANSLATOR_LANGUAGES.map(l => [l[0], l[1]])) as Record<TLang, string>;

/** Instant local phrasebook (zero-latency NLU layer) for common school conversation. */
const PHRASES: [string, string][] = [
  ["hello", "வணக்கம்"], ["good morning", "காலை வணக்கம்"], ["good afternoon", "மதிய வணக்கம்"],
  ["good evening", "மாலை வணக்கம்"], ["good night", "இனிய இரவு"], ["thank you", "நன்றி"], ["thank you very much", "மிக்க நன்றி"],
  ["yes", "ஆம்"], ["no", "இல்லை"], ["please wait", "தயவுசெய்து காத்திருங்கள்"], ["sorry", "மன்னிக்கவும்"],
  ["how are you", "நீங்கள் எப்படி இருக்கிறீர்கள்"], ["i am fine", "நான் நன்றாக இருக்கிறேன்"], ["welcome", "வரவேற்கிறோம்"], ["okay", "சரி"],
  ["please sit down", "தயவுசெய்து உட்காருங்கள்"], ["goodbye", "போய் வருகிறேன்"], ["welcome to our school", "எங்கள் பள்ளிக்கு வரவேற்கிறோம்"],
  ["good morning welcome to our school", "காலை வணக்கம், எங்கள் பள்ளிக்கு வரவேற்கிறோம்"], ["what is your name", "உங்கள் பெயர் என்ன"], ["my name is", "என் பெயர்"],
  ["please come in", "தயவுசெய்து உள்ளே வாருங்கள்"], ["one minute please", "ஒரு நிமிடம் காத்திருங்கள்"], ["please speak slowly", "தயவுசெய்து மெதுவாகப் பேசுங்கள்"],
  ["i do not understand", "எனக்குப் புரியவில்லை"], ["please repeat", "தயவுசெய்து மீண்டும் சொல்லுங்கள்"], ["can you help me", "எனக்கு உதவ முடியுமா"],
  ["where is the school office", "பள்ளி அலுவலகம் எங்கே"], ["where is the principal's office", "தலைமை ஆசிரியர் அலுவலகம் எங்கே"], ["where is the principal office", "தலைமை ஆசிரியர் அலுவலகம் எங்கே"],
  ["i want to meet the principal", "நான் தலைமை ஆசிரியரைச் சந்திக்க வேண்டும்"], ["the principal is in a meeting", "தலைமை ஆசிரியர் கூட்டத்தில் இருக்கிறார்"],
  ["where is the fee desk", "கட்டணம் செலுத்தும் இடம் எங்கே"], ["where is the toilet", "கழிப்பறை எங்கே"], ["where is the library", "நூலகம் எங்கே"],
  ["where is the playground", "விளையாட்டு மைதானம் எங்கே"], ["where is the canteen", "உணவகம் எங்கே"], ["where is the computer lab", "கணினி ஆய்வகம் எங்கே"],
  ["where is the science lab", "அறிவியல் ஆய்வகம் எங்கே"], ["where is my child's classroom", "என் குழந்தையின் வகுப்பறை எங்கே"],
  ["admissions are open", "சேர்க்கை நடைபெறுகிறது"], ["i want admission for my child", "என் குழந்தைக்கு சேர்க்கை வேண்டும்"], ["how can i apply for admission", "சேர்க்கைக்கு எப்படி விண்ணப்பிப்பது"],
  ["please fill this application form", "தயவுசெய்து இந்த விண்ணப்பப் படிவத்தை நிரப்புங்கள்"], ["please bring the birth certificate", "தயவுசெய்து பிறப்புச் சான்றிதழைக் கொண்டு வாருங்கள்"],
  ["please bring the transfer certificate", "தயவுசெய்து மாற்றுச் சான்றிதழைக் கொண்டு வாருங்கள்"], ["please bring aadhaar card", "தயவுசெய்து ஆதார் அட்டையைக் கொண்டு வாருங்கள்"],
  ["please bring two passport size photos", "தயவுசெய்து இரண்டு பாஸ்போர்ட் அளவு புகைப்படங்களைக் கொண்டு வாருங்கள்"], ["which class", "எந்த வகுப்பு"], ["how old is your child", "உங்கள் குழந்தைக்கு எத்தனை வயது"],
  ["what is the fee", "கட்டணம் எவ்வளவு"], ["what is the school fee", "பள்ளிக் கட்டணம் எவ்வளவு"], ["please pay the fee", "தயவுசெய்து கட்டணத்தைச் செலுத்துங்கள்"],
  ["the fee has been paid", "கட்டணம் செலுத்தப்பட்டது"], ["please collect the receipt", "தயவுசெய்து ரசீதைப் பெற்றுக்கொள்ளுங்கள்"], ["can i pay online", "நான் ஆன்லைனில் செலுத்தலாமா"],
  ["the last date is", "கடைசி தேதி"], ["what are the school timings", "பள்ளி நேரம் என்ன"], ["school starts at nine am", "பள்ளி காலை ஒன்பது மணிக்குத் தொடங்கும்"],
  ["school ends at four pm", "பள்ளி மாலை நான்கு மணிக்கு முடியும்"], ["today is a holiday", "இன்று விடுமுறை"], ["tomorrow is a holiday", "நாளை விடுமுறை"],
  ["the school is closed today", "இன்று பள்ளி மூடப்பட்டுள்ளது"], ["where is the school bus", "பள்ளிப் பேருந்து எங்கே"], ["the bus is late", "பேருந்து தாமதமாக வருகிறது"],
  ["what is the bus route", "பேருந்து வழித்தடம் என்ன"], ["where is the bus stop", "பேருந்து நிறுத்தம் எங்கே"], ["is there van facility", "வேன் வசதி உள்ளதா"],
  ["please pick up your child", "தயவுசெய்து உங்கள் குழந்தையை அழைத்துச் செல்லுங்கள்"], ["my child is sick", "என் குழந்தைக்கு உடம்பு சரியில்லை"],
  ["my child will be absent today", "என் குழந்தை இன்று வரமாட்டார்"], ["please give a leave letter", "தயவுசெய்து விடுப்புக் கடிதம் கொடுங்கள்"], ["your child was absent", "உங்கள் குழந்தை வரவில்லை"],
  ["please do your homework", "தயவுசெய்து வீட்டுப்பாடம் செய்யுங்கள்"], ["did you finish your homework", "நீ வீட்டுப்பாடம் முடித்தாயா"], ["open your books", "உங்கள் புத்தகங்களைத் திறங்கள்"],
  ["close your books", "உங்கள் புத்தகங்களை மூடுங்கள்"], ["listen carefully", "கவனமாகக் கேளுங்கள்"], ["be quiet please", "தயவுசெய்து அமைதியாக இருங்கள்"], ["stand up", "எழுந்து நில்லுங்கள்"],
  ["very good", "மிக நன்று"], ["well done", "நன்றாகச் செய்தாய்"], ["the exam starts tomorrow", "தேர்வு நாளை தொடங்கும்"], ["when is the exam", "தேர்வு எப்போது"],
  ["the results are out", "முடிவுகள் வெளியாகியுள்ளன"], ["please check the report card", "தயவுசெய்து மதிப்பெண் அட்டையைப் பாருங்கள்"], ["your child is doing well", "உங்கள் குழந்தை நன்றாகப் படிக்கிறார்"],
  ["your child needs to improve", "உங்கள் குழந்தை முன்னேற வேண்டும்"], ["the parent teacher meeting is on saturday", "பெற்றோர் ஆசிரியர் கூட்டம் சனிக்கிழமை நடைபெறும்"],
  ["please attend the parents meeting", "தயவுசெய்து பெற்றோர் கூட்டத்தில் கலந்துகொள்ளுங்கள்"], ["where can i buy the uniform", "சீருடை எங்கே வாங்கலாம்"],
  ["books will be given tomorrow", "புத்தகங்கள் நாளை வழங்கப்படும்"], ["please bring lunch", "தயவுசெய்து மதிய உணவு கொண்டு வாருங்கள்"], ["drink water", "தண்ணீர் குடியுங்கள்"],
  ["wash your hands", "கைகளைக் கழுவுங்கள்"], ["what is your phone number", "உங்கள் தொலைபேசி எண் என்ன"], ["please call the office", "தயவுசெய்து அலுவலகத்தை அழையுங்கள்"],
  ["i will call you back", "நான் உங்களைத் திரும்ப அழைக்கிறேன்"], ["please visit the office", "தயவுசெய்து அலுவலகத்திற்கு வாருங்கள்"], ["the teacher will meet you", "ஆசிரியர் உங்களைச் சந்திப்பார்"],
  ["annual day is coming", "ஆண்டு விழா வருகிறது"], ["sports day is on friday", "விளையாட்டு தினம் வெள்ளிக்கிழமை"], ["happy birthday", "பிறந்தநாள் வாழ்த்துக்கள்"],
  ["congratulations", "வாழ்த்துக்கள்"], ["see you tomorrow", "நாளை சந்திப்போம்"], ["take care", "கவனமாக இருங்கள்"], ["have a nice day", "இனிய நாளாக அமையட்டும்"],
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

const cache = new Map<string, string>();
/** Google Cloud Translation via the school's own key: no Lovable AI credits. Never falls back to AI. */
export async function cloudTranslate(text: string, from: TLang, to: TLang, _context: string[] = [], signal?: AbortSignal): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Sign in with your school account to use the translator.");
  const key = `${from}|${to}|${text}`;
  const hit = cache.get(key); if (hit) return hit;
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/live-translate`, {
    method: "POST", signal,
    headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ text, from, to }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || typeof body.translation !== "string") throw new Error(body.error ?? "Google translation is unavailable right now; the original transcript is still shown.");
  if (cache.size > 300) cache.clear();
  cache.set(key, body.translation);
  return body.translation;
}

export async function translate(text: string, from: TLang, to: TLang, context: string[], signal?: AbortSignal) {
  return localTranslate(text, from, to) ?? cloudTranslate(text, from, to, context, signal);
}

export async function romanize(text: string, lang: TLang, signal?: AbortSignal): Promise<string> {
  if (lang === "en" || signal?.aborted) return "";
  if (lang === "sa") return sanskritToLatin(text);
  if (lang === "hi" || lang === "mr" || lang === "ne" || lang === "te" || lang === "kn" || lang === "ml") return regionalToLatin(text, lang);
  return lang === "ta" ? tamilToTanglish(text) : "";
}
