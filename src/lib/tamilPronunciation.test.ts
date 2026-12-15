import { describe, expect, it } from "vitest";
import { latinToTamilPronunciation } from "./tamilPronunciation";

describe("offline Tamil-script pronunciation", () => {
  it("provides a Tamil reading for the Malayalam phrase without translating its meaning", () => {
    expect(latinToTamilPronunciation("niṅṅaḷ bhakṣaṇam kaḻiccō?")).toBe("நிங்ஙள் பக்ஷணம் கழிச்சோ?");
  });
  it("preserves Sanskrit vowels and conjuncts", () => {
    expect(latinToTamilPronunciation("suprabhātam namaste")).toBe("ஸுப்ரபாதம் நமஸ்தெ");
  });
  it("retains long vowels, punctuation and digits", () => {
    expect(latinToTamilPronunciation("ā ī ū ē ō ai au 123!")).toBe("ஆ ஈ ஊ ஏ ஓ ஐ ஔ 123!");
  });
});