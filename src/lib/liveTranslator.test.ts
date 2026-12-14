import { describe, it, expect } from "vitest";
import { localTranslate, parseSseDeltas } from "./liveTranslator";

describe("liveTranslator", () => {
  it("translates common phrases instantly both ways", () => {
    expect(localTranslate("Thank you!", "en", "ta")).toBe("நன்றி");
    expect(localTranslate("வணக்கம்", "ta", "en")).toBe("Hello");
    expect(localTranslate("Where is the office", "en", "ta")).toBeNull();
  });
  it("collects text deltas and keeps partial lines", () => {
    const [d, rest] = parseSseDeltas('data: {"type":"response.output_text.delta","delta":"நான்"}\ndata: {"type":"x"}\ndata: {"ty');
    expect(d).toEqual(["நான்"]);
    expect(rest).toBe('data: {"ty');
  });
});
