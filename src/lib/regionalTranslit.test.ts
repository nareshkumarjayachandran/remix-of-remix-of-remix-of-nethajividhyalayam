import { afterEach, describe, expect, it, vi } from "vitest";
import { romanize } from "./liveTranslator";
import { regionalToLatin, RegionalPronunciationLanguage } from "./regionalTranslit";

afterEach(() => vi.unstubAllGlobals());
describe("offline regional pronunciation guides", () => {
  it.each<[RegionalPronunciationLanguage, string, string]>([
    ["hi", "नमस्ते धन्यवाद", "namaste dhanyavād"],
    ["mr", "नमस्कार मराठी", "namaskār marāṭhī"],
    ["ne", "नमस्कार नेपाली", "namaskār nepālī"],
    ["te", "నమస్కారం తెలుగు", "namaskāram telugu"],
    ["kn", "ನಮಸ್ಕಾರ ಕನ್ನಡ", "namaskāra kannaḍa"],
    ["ml", "നമസ്കാരം മലയാളം", "namaskāram malayāḷam"],
  ])("shows %s English-letter guidance while retaining input", async (lang, text, expected) => {
    const fetch = vi.fn(() => { throw new Error("Pronunciation must remain offline"); });
    vi.stubGlobal("fetch", fetch);
    expect(await romanize(text, lang)).toBe(expected);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("handles Hindi nukta without Sanskrit-style final vowels", () => {
    expect(regionalToLatin("फ़ोन ज़रा", "hi")).toBe("fon zarā");
  });
  it("keeps Sanskrit inherent vowels independent of modern schwa handling", async () => {
    expect(await romanize("राम", "hi")).toBe("rām");
    expect(await romanize("राम", "sa")).toBe("rāma");
  });
  it("handles vowel-less Malayalam chillu and older conjunct encoding", () => {
    expect(regionalToLatin("അവൻ അവന്‍", "ml")).toBe("avan avan");
  });
  it("handles South Indian short/long vowels, conjuncts, punctuation and digits", () => {
    expect(regionalToLatin("ఎ ఏ ఒ ఓ క్ష ౧౨౩!", "te")).toBe("e ē o ō kṣa 123!");
    expect(regionalToLatin("ಕ್ಷ ೧೨", "kn")).toBe("kṣa 12");
  });
  it("does not provide pronunciation for cancelled or unsupported requests", async () => {
    const abort = new AbortController(); abort.abort();
    expect(await romanize("తెలుగు", "te", abort.signal)).toBe("");
    expect(await romanize("中文", "zh")).toBe("");
    expect(await romanize("Hello", "en")).toBe("");
  });
});