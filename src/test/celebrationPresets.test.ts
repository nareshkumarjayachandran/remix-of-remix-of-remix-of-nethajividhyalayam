import { describe, expect, it } from "vitest";
import {
  appendHashtagsToCaption,
  CELEBRATION_PRESETS,
  DEFAULT_CELEBRATION_HASHTAGS,
  draftFromPreset,
  mergeHashtags,
  SCHOOL_BRAND,
  validateCelebrationDraft,
} from "@/lib/celebrationPresets";

describe("Celebration & Banner Studio presets", () => {
  it("generates English and Tamil captions containing official school contact details", () => {
    const draft = draftFromPreset("pongal");
    expect(draft.title).toBe("Happy Pongal");
    expect(draft.captionEn).toContain(SCHOOL_BRAND.phones);
    expect(draft.captionEn).toContain(SCHOOL_BRAND.website);
    expect(draft.captionTa).toContain("நேதாஜி வித்யாலயம்");
    expect(draft.captionTa).toContain(SCHOOL_BRAND.phones);
  });

  it("includes every school celebration preset with non-empty Tamil greetings", () => {
    expect(CELEBRATION_PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of CELEBRATION_PRESETS) {
      expect(preset.title.trim().length).toBeGreaterThan(0);
      expect(preset.tamilGreeting.trim().length).toBeGreaterThan(0);
      expect(preset.aiPrompt.trim().length).toBeGreaterThanOrEqual(20);
    }
  });

  it("includes Instagram-style global days and freedom fighter tribute presets", () => {
    const ids = new Set(CELEBRATION_PRESETS.map((p) => p.id));
    expect(ids.has("international-yoga-day")).toBe(true);
    expect(ids.has("international-chess-day")).toBe(true);
    expect(ids.has("friendship-day")).toBe(true);
    expect(ids.has("place-to-shine")).toBe(true);
    expect(ids.has("netaji-jayanti")).toBe(true);
    expect(ids.has("bharathiyar-jayanti")).toBe(true);
    const yoga = draftFromPreset("international-yoga-day");
    expect(yoga.aiPrompt.length).toBeGreaterThan(30);
    expect(yoga.backgroundImageUrl).toBeUndefined();
  });

  it("rejects empty or overly long celebration titles and greetings", () => {
    expect(validateCelebrationDraft({ title: "   ", greeting: "Welcome" })).toMatch(/title/i);
    expect(validateCelebrationDraft({ title: "Pongal", greeting: "" })).toMatch(/greeting/i);
    expect(validateCelebrationDraft({ title: "A".repeat(101), greeting: "Welcome" })).toMatch(/100/);
    expect(validateCelebrationDraft({ title: "Happy Pongal", greeting: "Warm wishes to all!" })).toBeNull();
  });

  it("includes requested school values and South Chennai local hashtags without duplicates", () => {
    const draft = draftFromPreset("pongal");
    for (const tag of [
      "#NethajiVidhyalayam",
      "#Kovilambakkam",
      "#LearningTogether",
      "#SouthChennaiSchools",
      "#EducationWithValues",
      "#FutureLeaders",
      "#BeyondMarks",
      "#HolisticEducation",
      "#NethajiVidhyalayamChennai",
      "#CBSESchool",
      "#Madipakkam",
      "#Keelkattalai",
      "#Nanmangalam",
      "#Medavakkam",
    ]) {
      expect(draft.captionEn).toContain(tag);
      expect(draft.captionTa).toContain(tag);
    }
    const merged = mergeHashtags("#NethajiVidhyalayam, #Kovilambakkam", "#nethajividhyalayam #Madipakkam");
    expect(merged).toBe("#NethajiVidhyalayam #Kovilambakkam #Madipakkam");
    const firstAppend = appendHashtagsToCaption("Happy Day!", DEFAULT_CELEBRATION_HASHTAGS);
    expect(firstAppend.addedCount).toBeGreaterThan(20);
    const secondAppend = appendHashtagsToCaption(firstAppend.caption, DEFAULT_CELEBRATION_HASHTAGS);
    expect(secondAppend.addedCount).toBe(0);
  });
});