import { TRANSLATOR_LANGUAGES, TLang } from "./liveTranslator";
import { sanskritToLatin } from "./sanskritTranslit";
import { latinToTamilPronunciation } from "./tamilPronunciation";
import { regionalToLatin } from "./regionalTranslit";

export type SanskritFallback = "off" | "ta" | "hi";
export const DEFAULT_SANSKRIT_FALLBACK: SanskritFallback = "hi";

/** Native first; only owner-approved scripts may use approximate fallback speech. */
export function translatorSpeechLanguage(voices: DeviceVoice[], language: TLang, fallback: SanskritFallback, smartFallback = true): TLang {
  if (selectTranslatorVoice(voices, language)) return language;
  if (language === "sa") return fallback !== "off" ? fallback : language;
  if (!smartFallback) return language;
  if (language === "mr" || language === "ne") return "hi";
  if (language === "te" || language === "kn" || language === "ml") return "ta";
  return language;
}

export function translatorSpeechText(text: string, language: TLang, speechLanguage: TLang): string {
  if (speechLanguage === "ta") {
    if (language === "sa") return latinToTamilPronunciation(sanskritToLatin(text));
    if (language === "te" || language === "kn" || language === "ml") return latinToTamilPronunciation(regionalToLatin(text, language));
  }
  return text;
}

type DeviceVoice = Pick<SpeechSynthesisVoice, "name" | "lang" | "voiceURI" | "default">;
const baseLanguage = (locale: string) => locale.trim().toLowerCase().split(/[-_]/)[0];
const aliases: Record<string, string> = { iw: "he", tl: "fil", san: "sa" };

/** Only match the requested engine language; fallback requires explicit opt-in separately. */
export function translatorVoices<T extends DeviceVoice>(voices: T[], language: TLang): T[] {
  const entry = TRANSLATOR_LANGUAGES.find(l => l[0] === language)!;
  const labels = entry[1].split(" · ").map(s => s.toLowerCase());
  const score = (v: T) => (/google/i.test(v.name) ? 100 : 0) +
    (/natural|neural|enhanced/i.test(v.name) ? 20 : 0) + (v.default ? 5 : 0);
  return voices.filter(v => {
    const code = baseLanguage(v.lang);
    if ((aliases[code] || code) === language) return true;
    // A labelled voice with unknown locale can still be used; a conflicting
    // explicit locale must not be mistaken for the requested language.
    return (!code || code === "und") && labels.some(label => v.name.toLowerCase().includes(label));
  }).sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}

export function selectTranslatorVoice<T extends DeviceVoice>(voices: T[], language: TLang, preferred = ""): T | undefined {
  const matching = translatorVoices(voices, language);
  return matching.find(v => v.voiceURI === preferred) || matching[0];
}

/** Android voice lists may arrive late; wait once without wrong-language fallback. */
export function waitForTranslatorVoice(synth: SpeechSynthesis, language: TLang, preferred: string, signal: AbortSignal): Promise<SpeechSynthesisVoice | undefined> {
  if (signal.aborted) return Promise.resolve(undefined);
  const current = selectTranslatorVoice(synth.getVoices(), language, preferred);
  if (current) return Promise.resolve(current);
  return new Promise(resolve => {
    const finish = (voice?: SpeechSynthesisVoice) => {
      clearTimeout(timeout); clearInterval(poll);
      synth.removeEventListener("voiceschanged", check);
      signal.removeEventListener("abort", abort);
      resolve(voice);
    };
    const check = () => {
      const voice = selectTranslatorVoice(synth.getVoices(), language, preferred);
      if (voice) finish(voice);
    };
    const abort = () => finish();
    const timeout = setTimeout(() => finish(), 1500);
    const poll = setInterval(check, 150);
    synth.addEventListener("voiceschanged", check);
    signal.addEventListener("abort", abort, { once: true });
    check();
  });
}
