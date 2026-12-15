import { describe, it, expect, vi, afterEach } from "vitest";
import { localTranslate, parseSseDeltas, romanize } from "./liveTranslator";

afterEach(() => vi.unstubAllGlobals());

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
  it("does not request pronunciation for English", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect(await romanize("Hello", "en")).toBe(""); expect(fetch).not.toHaveBeenCalled();
  });
  it.each([["ta", "வணக்கம்", "Vanakkam"], ["hi", "नमस्ते", "Namaste"], ["fr", "Bonjour", "Bohn-zhoor"]] as const)("requests English-letter pronunciation for %s without translating the meaning", async (lang, text, expected) => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => new Response(`data: ${JSON.stringify({type: "response.output_text.delta", delta: expected})}\n`, {status: 200}));
    vi.stubGlobal("fetch", fetch);
    expect(await romanize(text, lang)).toBe(expected);
    expect(JSON.parse(fetch.mock.calls[0][1]!.body as string)).toEqual({text, from: lang, to: lang, context: [], purpose: "romanize"});
    expect(await romanize(text, lang)).toBe(expected); expect(fetch).toHaveBeenCalledTimes(1);
  });
});
