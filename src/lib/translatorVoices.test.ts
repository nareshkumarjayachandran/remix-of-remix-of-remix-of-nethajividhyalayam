import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SANSKRIT_FALLBACK, translatorSpeechLanguage, translatorSpeechText, selectTranslatorVoice, translatorVoices, waitForTranslatorVoice } from "./translatorVoices";
const voice = (name: string, lang: string, voiceURI = name) => ({ name, lang, voiceURI, default: false });

describe("smart script fallback", () => {
  const voices = [voice("Tamil", "ta-IN"), voice("Hindi", "hi-IN")];
  it.each(["mr", "ne"] as const)("uses Hindi for missing %s without changing the text", language => {
    expect(translatorSpeechLanguage(voices, language, "hi")).toBe("hi");
    expect(translatorSpeechText("नमस्ते", language, "hi")).toBe("नमस्ते");
  });
  it.each([
    ["te", "నమస్కారం", "நமஸ்காரம்"],
    ["kn", "ನಮಸ್ಕಾರ", "நமஸ்கார"],
    ["ml", "നമസ്കാരം", "நமஸ்காரம்"],
  ] as const)("uses Tamil phonetics for missing %s", (language, text, expected) => {
    expect(translatorSpeechLanguage(voices, language, "hi")).toBe("ta");
    expect(translatorSpeechText(text, language, "ta")).toBe(expected);
  });
  it.each(["mr", "ne", "te", "kn", "ml"] as const)("keeps native %s first and respects mute", language => {
    expect(translatorSpeechLanguage([...voices, voice("Native", language)], language, "hi")).toBe(language);
    expect(translatorSpeechLanguage(voices, language, "hi", false)).toBe(language);
  });
  it("does not invent fallback pronunciation for unsupported languages", () => {
    for (const language of ["bn", "or", "as", "ja", "ar", "fr"] as const) {
      expect(translatorSpeechLanguage(voices, language, "hi")).toBe(language);
    }
  });
  it("cannot speak if the required fallback voice is missing", () => {
    expect(selectTranslatorVoice([], translatorSpeechLanguage([], "ml", "hi"))).toBeUndefined();
  });
});

describe("explicit Sanskrit speech fallback", () => {
  const voices = [voice("Tamil", "ta-IN"), voice("Hindi", "hi-IN")];
  it("respects an explicit mute-if-missing selection", () => {
    expect(translatorSpeechLanguage(voices, "sa", "off")).toBe("sa");
  });
  it("automatically uses Hindi by default when Sanskrit is missing", () => {
    expect(DEFAULT_SANSKRIT_FALLBACK).toBe("hi");
    expect(translatorSpeechLanguage(voices, "sa", DEFAULT_SANSKRIT_FALLBACK)).toBe("hi");
    expect(translatorSpeechText("मृदुतया वद", "sa", "hi")).toBe("मृदुतया वद");
  });
  it("keeps native Sanskrit ahead of the automatic default", () => {
    expect(translatorSpeechLanguage([...voices, voice("Sanskrit", "sa-IN")], "sa", DEFAULT_SANSKRIT_FALLBACK)).toBe("sa");
  });
  it("does not substitute Tamil when automatic Hindi is unavailable", () => {
    const available = [voice("Tamil", "ta-IN")];
    expect(selectTranslatorVoice(available, translatorSpeechLanguage(available, "sa", DEFAULT_SANSKRIT_FALLBACK))).toBeUndefined();
  });
  it("uses Tamil phonetics only when selected", () => {
    expect(translatorSpeechLanguage(voices, "sa", "ta")).toBe("ta");
    expect(translatorSpeechText("किं त्वं अवगच्छसि वा न वा ?", "sa", "ta")).toBe("கிம் த்வம் அவகச்சஸி வா ந வா ?");
  });
  it("uses unchanged Devanagari for selected Hindi reading", () => {
    expect(translatorSpeechLanguage(voices, "sa", "hi")).toBe("hi");
    expect(translatorSpeechText("नमस्ते।", "sa", "hi")).toBe("नमस्ते।");
  });
  it("prioritises native Sanskrit over either fallback", () => {
    for (const fallback of ["ta", "hi"] as const) {
      expect(translatorSpeechLanguage([...voices, voice("Sanskrit", "san-IN")], "sa", fallback)).toBe("sa");
    }
  });
  it("does not choose another voice if the selected fallback is unavailable", () => {
    const language = translatorSpeechLanguage([voice("Hindi", "hi-IN")], "sa", "ta");
    expect(selectTranslatorVoice([voice("Hindi", "hi-IN")], language)).toBeUndefined();
  });
  it("never changes other languages or native Sanskrit text", () => {
    expect(translatorSpeechLanguage(voices, "en", "hi")).toBe("en");
    expect(translatorSpeechText("नमस्ते।", "sa", "sa")).toBe("नमस्ते।");
    expect(translatorSpeechText("வணக்கம்", "ta", "ta")).toBe("வணக்கம்");
  });
});

describe("free translator device voices", () => {
  it("offers every matching Tamil voice and prefers Google", () => {
    const voices = [voice("System Tamil", "ta_IN"), voice("Google தமிழ்", "ta-IN"), voice("English", "en-IN")];
    expect(translatorVoices(voices, "ta").map(v => v.name)).toEqual(["Google தமிழ்", "System Tamil"]);
  });
  it("honours a selected voice only for its matching language", () => {
    const voices = [voice("Google Tamil", "ta-IN"), voice("System Tamil", "ta-IN"), voice("Google English", "en-IN")];
    expect(selectTranslatorVoice(voices, "ta", "System Tamil")?.name).toBe("System Tamil");
    expect(selectTranslatorVoice(voices, "en", "System Tamil")?.name).toBe("Google English");
  });
  it("supports Sanskrit only with an actual Sanskrit voice", () => {
    const hindi = voice("Google Hindi", "hi-IN");
    expect(translatorVoices([hindi], "sa")).toEqual([]);
    expect(selectTranslatorVoice([hindi, voice("Sanskrit", "sa_IN")], "sa")?.lang).toBe("sa_IN");
  });
  it("matches named unknown-locale Sanskrit voices without taking conflicting Hindi voices", () => {
    expect(translatorVoices([voice("Sanskrit", "und"), voice("Sanskrit Hindi", "hi-IN")], "sa").map(v => v.lang)).toEqual(["und"]);
  });
  it("recognizes browser Hebrew and Filipino locale aliases", () => {
    expect(selectTranslatorVoice([voice("Hebrew", "iw-IL")], "he")?.lang).toBe("iw-IL");
    expect(selectTranslatorVoice([voice("Filipino", "tl-PH")], "fil")?.lang).toBe("tl-PH");
  });
  it("picks voices that arrive after the initial empty list", () => {
    expect(selectTranslatorVoice([], "ta")).toBeUndefined();
    expect(selectTranslatorVoice([voice("Google Tamil", "ta-IN")], "ta")?.name).toBe("Google Tamil");
  });
});

describe("Android Sanskrit voice loading", () => {
  it("matches san-IN without selecting Hindi", () => {
    expect(translatorVoices([voice("Sanskrit", "san_IN"), voice("Hindi", "hi-IN")], "sa").map(v => v.lang)).toEqual(["san_IN"]);
  });
  it("waits for late voices even without a voiceschanged event", async () => {
    vi.useFakeTimers();
    try {
      const synth = Object.assign(new EventTarget(), { getVoices: vi.fn().mockReturnValue([]) }) as unknown as SpeechSynthesis;
      const result = waitForTranslatorVoice(synth, "sa", "", new AbortController().signal);
      vi.mocked(synth.getVoices).mockReturnValue([voice("Sanskrit", "san-IN") as SpeechSynthesisVoice]);
      await vi.advanceTimersByTimeAsync(150);
      expect((await result)?.lang).toBe("san-IN");
      expect(vi.getTimerCount()).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  it("bounds a missing voice check without Hindi fallback", async () => {
    vi.useFakeTimers();
    try {
      const synth = Object.assign(new EventTarget(), { getVoices: () => [voice("Hindi", "hi-IN")] }) as unknown as SpeechSynthesis;
      const result = waitForTranslatorVoice(synth, "sa", "", new AbortController().signal);
      await vi.advanceTimersByTimeAsync(1500);
      expect(await result).toBeUndefined();
      expect(vi.getTimerCount()).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  it("cancels a pending voice request", async () => {
    const synth = Object.assign(new EventTarget(), { getVoices: () => [] }) as unknown as SpeechSynthesis;
    const controller = new AbortController();
    const result = waitForTranslatorVoice(synth, "sa", "", controller.signal);
    controller.abort();
    expect(await result).toBeUndefined();
  });
});
