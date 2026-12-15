import { describe, expect, it } from "vitest";
import { tamilToTanglish } from "@/lib/tamilTranslit";
import { localTranslate } from "@/lib/liveTranslator";
describe("free translator layers", () => {
  it("transliterates any Tamil to Tanglish", () => {
    expect(tamilToTanglish("வணக்கம்")).toBe("Vanakkam");
    expect(tamilToTanglish("பள்ளி")).toBe("Palli");
  });
  it("translates school phrases offline both ways", () => {
    expect(localTranslate("Where is the fee desk?", "en", "ta")).toBe("கட்டணம் செலுத்தும் இடம் எங்கே");
    expect(localTranslate("இன்று விடுமுறை", "ta", "en")).toBe("Today is a holiday");
  });
});
