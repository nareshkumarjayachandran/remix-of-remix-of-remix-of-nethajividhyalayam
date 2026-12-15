import { describe, it, expect } from "vitest";
import { localTranslate, parseSseDeltas } from "./liveTranslator";

describe("liveTranslator", () => {
  it("translates common phrases instantly both ways", () => {
    expect(localTranslate("Thank you!", "en", "ta")).toBe("நன்றி");
    expect(localTranslate("வணக்கம்", "ta", "en")).toBe("Hello");
    expect(localTranslate("Where is the office", "en", "ta")).toBeNull();
  });
  it("does not apply the Tamil phrasebook to other language pairs", () => {
    expect(localTranslate("hello", "en", "fr")).toBeNull();
    expect(localTranslate("வணக்கம்", "ta", "hi")).toBeNull();
    expect(localTranslate("bonjour", "fr", "fr")).toBe("bonjour");
  });
  it("reports terminal translation stream failures", () => {
    expect(() => parseSseDeltas('data: {"type":"response.failed","response":{"error":{"message":"Translation unavailable"}}}\n')).toThrow("Translation unavailable");
  });
  it("collects text deltas and keeps partial lines", () => {
    const [d, rest] = parseSseDeltas('data: {"type":"response.output_text.delta","delta":"நான்"}\ndata: {"type":"x"}\ndata: {"ty');
    expect(d).toEqual(["நான்"]);
    expect(rest).toBe('data: {"ty');
  });
});
