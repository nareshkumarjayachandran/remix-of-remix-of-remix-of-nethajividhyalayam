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
});
