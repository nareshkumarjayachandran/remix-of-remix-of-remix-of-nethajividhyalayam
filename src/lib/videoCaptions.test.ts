import { describe, expect, it } from "vitest";
import { addVideoHashtags, buildVideoCaption } from "./videoCaptions";

describe("video captions", () => {
  it("defaults to English only with school contacts", () => {
    const c = buildVideoCaption({ title: "Science Day", style: "full", language: "en" });
    expect(c.captionEn).toContain("Science Day");
    expect(c.captionEn).toContain("nethajividhyalayam.org");
    expect(c.captionTa).toBe("");
  });
  it("never mentions Medavakkam", () => {
    const c = buildVideoCaption({ title: "Reel", style: "reel", language: "bilingual" });
    expect(c.captionEn + c.captionTa).not.toMatch(/medavakkam/i);
  });
  it("adds hashtags without duplicates", () => {
    expect(addVideoHashtags("Hi #SchoolLife", "#SchoolLife #Shorts").caption).toBe("Hi #SchoolLife #Shorts");
  });
});
