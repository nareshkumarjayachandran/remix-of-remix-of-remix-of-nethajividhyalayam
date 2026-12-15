import { describe, expect, it, vi, afterEach } from "vitest";
import { sanskritToLatin } from "./sanskritTranslit";
import { romanize } from "./liveTranslator";

afterEach(() => vi.unstubAllGlobals());

describe("offline Sanskrit pronunciation", () => {
  it.each([
    ["सुप्रभातम्", "suprabhātam"],
    ["नमस्ते", "namaste"],
    ["धन्यवादः", "dhanyavādaḥ"],
    ["संस्कृतम्", "saṃskṛtam"],
    ["क्षेत्रं ज्ञानम्", "kṣetraṃ jñānam"],
    ["राम", "rāma"],
    ["अ आ इ ई उ ऊ ऋ ॠ ऌ ॡ ए ऐ ओ औ", "a ā i ī u ū ṛ ṝ ḷ ḹ e ai o au"],
    ["ॐ शान्तिः। १२३", "oṃ śāntiḥ. 123"],
    ["सुप्रभातम्‌", "suprabhātam"],
    ["क्‍ष", "kṣa"],
  ])("converts %s to %s", (text, expected) => {
    expect(sanskritToLatin(text)).toBe(expected);
  });

  it("provides Sanskrit pronunciation without a network request", async () => {
    const fetch = vi.fn(() => { throw new Error("Pronunciation must remain offline"); });
    vi.stubGlobal("fetch", fetch);
    expect(await romanize("नमस्ते", "sa")).toBe("namaste");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("keeps Tamil pronunciation and English handling unchanged", async () => {
    expect(await romanize("வணக்கம்", "ta")).toBe("Vanakkam");
    expect(await romanize("hello", "en")).toBe("");
  });

  it("does not provide pronunciation for a cancelled request", async () => {
    const abort = new AbortController();
    abort.abort();
    expect(await romanize("नमस्ते", "sa", abort.signal)).toBe("");
  });
});