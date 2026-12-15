import { describe, expect, it } from "vitest";
import { selectTranslatorVoice, translatorVoices } from "./translatorVoices";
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