import { describe, expect, it } from "vitest";
import { googleTranslateUrl } from "@/lib/googleTranslateLink";

describe("googleTranslateUrl", () => {
  it("passes text and language pair", () => {
    const u = new URL(googleTranslateUrl(" Good morning ", "en", "ta"));
    expect(u.searchParams.get("sl")).toBe("en");
    expect(u.searchParams.get("tl")).toBe("ta");
    expect(u.searchParams.get("text")).toBe("Good morning");
  });
  it("maps Google-specific codes", () => {
    const u = new URL(googleTranslateUrl("x", "he", "fil"));
    expect(u.searchParams.get("sl")).toBe("iw");
    expect(u.searchParams.get("tl")).toBe("tl");
  });
  it("carries spaces as %20, never as +", () => {
    const url = googleTranslateUrl("can you hear my voice", "en", "ta");
    expect(url).toContain("text=can%20you%20hear%20my%20voice");
    expect(url).not.toContain("+");
  });
  it("carries Tamil and symbols intact", () => {
    const text = "புரியுதா இல்லையா? 1+1 & more";
    expect(new URL(googleTranslateUrl(text, "ta", "sa")).searchParams.get("text")).toBe(text);
  });
});
