import { describe, expect, it, vi } from "vitest";
import { selectTranslatorVoice, translatorVoices, waitForTranslatorVoice } from "./translatorVoices";
const voice = (name: string, lang: string, voiceURI = name) => ({ name, lang, voiceURI, default: false });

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
