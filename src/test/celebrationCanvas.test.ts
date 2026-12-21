import { splitBannerTitle, layoutBannerTitle, parseEditorialTitle } from "@/lib/bannerTitle";
import { describe, expect, it } from "vitest";
import {
  clampLogoScale,
  clampLineThickness,
  clampLineWidth,
  clampTextScale,
  computeDecorativeLineRect,
  computePhotoDrawRect,
  computeSegmentShift,
  getDefaultBannerContactItems,
  hitTestBannerSegment,
  resolveBannerEventMeta,
  resolveBannerFont,
  resolveBannerLines,
} from "@/lib/celebrationCanvas";
import { BANNER_FONTS, DEFAULT_DIVIDER_LINE, resolveCelebrationTheme, resolveBannerHiddenSegments } from "@/lib/celebrationPresets";

describe("Celebration banner framing & text scaling", () => {
  it("hides only duplicate logo, school name and title for already-branded uploaded photos", () => {
    const draft = { artworkMode: "upload" as const, backgroundImageUrl: "blob:poster", photoAlreadyBranded: true, hiddenSegments: { greeting: true, footer: false, dateBadge: false } };
    expect(resolveBannerHiddenSegments(draft)).toEqual({ greeting: true, footer: false, dateBadge: false, logo: true, schoolName: true, title: true, titleOccasion: true });
    expect(draft.hiddenSegments).toEqual({ greeting: true, footer: false, dateBadge: false });
    expect(resolveBannerHiddenSegments({ ...draft, photoAlreadyBranded: false })).toEqual(draft.hiddenSegments);
  });

  it("keeps normal branding for AI, graphic and missing-photo drafts", () => {
    const draft = { photoAlreadyBranded: true, backgroundImageUrl: "blob:poster" };
    for (const artworkMode of ["ai", "graphic"] as const) expect(resolveBannerHiddenSegments({ ...draft, artworkMode })).toEqual({});
    expect(resolveBannerHiddenSegments({ ...draft, artworkMode: "upload", backgroundImageUrl: undefined })).toEqual({});
    expect(resolveBannerHiddenSegments({ artworkMode: "upload", backgroundImageUrl: "blob:poster" })).toEqual({});
  });

  it.each(["—", "–", " - "])("splits the name and occasion without drawing %s", separator => {
    expect(splitBannerTitle(`Dr. B. R. Ambedkar${separator}Death Anniversary`)).toEqual({
      primary: "Dr. B. R. Ambedkar", secondary: "Death Anniversary",
    });
  });

  it("preserves normal titles and hyphens inside words", () => {
    expect(splitBannerTitle("Republic Day")).toEqual({ primary: "Republic Day", secondary: "" });
    expect(splitBannerTitle("Child-Friendly School - Annual Day")).toEqual({ primary: "Child-Friendly School", secondary: "Annual Day" });
  });

  it("lays out the occasion at 60% size and scales both parts together", () => {
    const ctx = { font: "", measureText: (text: string) => ({ width: text.length * 10 }) } as CanvasRenderingContext2D;
    for (const size of [60, 100, 160]) {
      expect(layoutBannerTitle(ctx, "Dr. B. R. Ambedkar — Death Anniversary", size, "700 ", "serif", 1000, 2)).toEqual([
        { text: "Dr. B. R. Ambedkar", fontSize: size, part: "primary" },
        { text: "Death Anniversary", fontSize: Math.round(size * 0.6), part: "secondary" },
      ]);
    }
    expect(layoutBannerTitle(ctx, "Dr. B. R. Ambedkar — Death Anniversary", 100, "700 ", "serif", 1000, 2, 1.25)).toEqual([
      { text: "Dr. B. R. Ambedkar", fontSize: 100, part: "primary" },
      { text: "Death Anniversary", fontSize: 75, part: "secondary" },
    ]);
  });

  it("parses editorial poster titles into prefix, hero, and suffix tiers", () => {
    expect(parseEditorialTitle("International Yoga Day")).toEqual({
      prefix: "INTERNATIONAL",
      hero: "YOGA",
      suffix: "DAY",
    });
    expect(parseEditorialTitle("World Environment Day")).toEqual({
      prefix: "WORLD",
      hero: "ENVIRONMENT",
      suffix: "DAY",
    });
    expect(parseEditorialTitle("Happy Pongal")).toEqual({
      prefix: "HAPPY",
      hero: "PONGAL",
      suffix: "",
    });
    expect(parseEditorialTitle("Dr. B. R. Ambedkar — Death Anniversary")).toEqual({
      prefix: "",
      hero: "DR. B. R. AMBEDKAR",
      suffix: "DEATH ANNIVERSARY",
    });
    expect(parseEditorialTitle("Diwali")).toEqual({
      prefix: "",
      hero: "DIWALI",
      suffix: "",
    });
  });

  it("centers a landscape photo at 100% zoom and shifts it on vertical and horizontal offsets", () => {
    const centered = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, 0);
    expect(centered.dh).toBeCloseTo(934, 1);
    expect(centered.dw).toBeGreaterThan(1080);
    expect(centered.dy).toBeCloseTo(0, 1);

    const movedDown = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, 50);
    const movedUp = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, -50);
    expect(movedDown.dy).toBeGreaterThan(centered.dy);
    expect(movedUp.dy).toBeLessThan(centered.dy);

    const movedRight = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 50, 0);
    const movedLeft = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, -50, 0);
    expect(movedRight.dx).toBeGreaterThan(centered.dx);
    expect(movedLeft.dx).toBeLessThan(centered.dx);
  });

  it("scales photo dimensions with zoom in and zoom out and clamps extreme inputs", () => {
    const base = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 1, 0, 0);
    const zoomedIn = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 2, 0, 0);
    const zoomedOut = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 0.5, 0, 0);
    const clampedHigh = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 10, 0, 0);
    const clampedLow = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 0.1, 0, 0);

    expect(zoomedIn.dw).toBeCloseTo(base.dw * 2, 1);
    expect(zoomedOut.dw).toBeCloseTo(base.dw * 0.5, 1);
    expect(clampedHigh.dw).toBeCloseTo(base.dw * 2.5, 1);
    expect(clampedLow.dw).toBeCloseTo(base.dw * 0.5, 1);
  });

  it("clamps text size scales between 60% and 160%", () => {
    expect(clampTextScale(undefined)).toBe(1);
    expect(clampTextScale(NaN)).toBe(1);
    expect(clampTextScale(0.2)).toBe(0.6);
    expect(clampTextScale(1.25)).toBe(1.25);
    expect(clampTextScale(3)).toBe(1.6);
  });

  it("clamps logo size scale between 50% and 180%", () => {
    expect(clampLogoScale(undefined)).toBe(1);
    expect(clampLogoScale(NaN)).toBe(1);
    expect(clampLogoScale(0.2)).toBe(0.5);
    expect(clampLogoScale(1.4)).toBe(1.4);
    expect(clampLogoScale(3)).toBe(1.8);
  });

  it("resolves banner font options and falls back to classic serif", () => {
    expect(resolveBannerFont(undefined).id).toBe("classic");
    expect(resolveBannerFont("modern").id).toBe("modern");
    expect(resolveBannerFont("bold").id).toBe("bold");
    expect(resolveBannerFont("elegant").titleStyle).toBe("italic");
    expect(resolveBannerFont("great-vibes").category).toBe("cursive");
    expect(resolveBannerFont("cinzel").category).toBe("designing");
    expect(resolveBannerFont("montserrat").category).toBe("photo");
    expect(BANNER_FONTS.length).toBeGreaterThanOrEqual(20);
  });

  it("resolves custom 3D theme with readable contrast colors", () => {
    const darkTheme = resolveCelebrationTheme("custom-3d", {
      bgStart: "#1e1b4b",
      bgEnd: "#0f766e",
      accent: "#fbbf24",
    });
    expect(darkTheme.id).toBe("custom-3d");
    expect(darkTheme.textPrimary).toBe("#ffffff");
    expect(darkTheme.pillText).toBe("#0f172a");

    const lightTheme = resolveCelebrationTheme("custom-3d", {
      bgStart: "#fef3c7",
      bgEnd: "#e0f2fe",
      accent: "#1e1b4b",
    });
    expect(lightTheme.textPrimary).toBe("#0f172a");
    expect(lightTheme.pillText).toBe("#ffffff");
  });

  it("computes clamped pixel shifts for freely moved banner segments", () => {
    expect(computeSegmentShift(undefined, 1080, 1080)).toEqual({ dx: 0, dy: 0 });
    const shifted = computeSegmentShift({ x: 50, y: -50 }, 1000, 1000);
    expect(shifted.dx).toBe(210);
    expect(shifted.dy).toBe(-210);
    const clamped = computeSegmentShift({ x: 500, y: -500 }, 1000, 1000);
    expect(clamped.dx).toBe(420);
    expect(clamped.dy).toBe(-420);
  });

  it("omits event date, time, and venue when showEventDetails is disabled", () => {
    expect(
      resolveBannerEventMeta({
        eventDate: "2026-12-04",
        eventTime: "9:00 AM IST",
        location: "School Campus, Kovilambakkam",
        showEventDetails: false,
      }),
    ).toEqual([]);

    expect(
      resolveBannerEventMeta({
        eventDate: "2026-12-04",
        eventTime: "9:00 AM IST",
        location: "School Campus, Kovilambakkam",
        showEventDetails: true,
      }),
    ).toEqual(["2026-12-04", "9:00 AM IST", "School Campus, Kovilambakkam"]);
  });

  it("hit-tests clicked coordinates against all movable banner segments including school name and footer", () => {
    const boxes = [
      { id: "logo" as const, x: 470, y: 70, w: 140, h: 140 },
      { id: "schoolName" as const, x: 240, y: 230, w: 600, h: 70 },
      { id: "title" as const, x: 180, y: 380, w: 720, h: 110 },
      { id: "titleOccasion" as const, x: 260, y: 495, w: 560, h: 50 },
      { id: "subtitle" as const, x: 300, y: 510, w: 480, h: 60 },
      { id: "greeting" as const, x: 200, y: 620, w: 680, h: 120 },
      { id: "footer" as const, x: 160, y: 940, w: 760, h: 80 },
    ];

    expect(hitTestBannerSegment(boxes, 540, 140)).toBe("logo");
    expect(hitTestBannerSegment(boxes, 500, 260)).toBe("schoolName");
    expect(hitTestBannerSegment(boxes, 400, 420)).toBe("title");
    expect(hitTestBannerSegment(boxes, 400, 502)).toBe("titleOccasion");
    expect(hitTestBannerSegment(boxes, 450, 540)).toBe("subtitle");
    expect(hitTestBannerSegment(boxes, 450, 660)).toBe("greeting");
    expect(hitTestBannerSegment(boxes, 500, 980)).toBe("footer");
    expect(hitTestBannerSegment(boxes, 20, 20)).toBeNull();
  });

  it("starts banners without a divider while preserving manually added lines", () => {
    const defaultGraphicLines = resolveBannerLines({});
    expect(defaultGraphicLines).toEqual([]);
    expect(resolveBannerLines({ decorativeLines: [{ ...DEFAULT_DIVIDER_LINE }] })).toEqual([
      DEFAULT_DIVIDER_LINE,
    ]);

    expect(resolveBannerLines({ backgroundImageUrl: "data:image/png;base64,abc" })).toEqual([]);
    expect(resolveBannerLines({ decorativeLines: [] })).toEqual([]);

    expect(clampLineWidth(2)).toBe(8);
    expect(clampLineWidth(150)).toBe(92);
    expect(clampLineThickness(0)).toBe(1);
    expect(clampLineThickness(30)).toBe(14);

    const lineRect = computeDecorativeLineRect(
      { id: "l1", x: 0, y: 0, width: 40, thickness: 3, style: "solid" },
      1000,
      1000,
    );
    expect(lineRect.x1).toBeCloseTo(300, 1);
    expect(lineRect.x2).toBeCloseTo(700, 1);
    expect(lineRect.y).toBeCloseTo(500, 1);
    expect(hitTestBannerSegment([lineRect.box], 500, 500)).toBe("line:l1");
    expect(hitTestBannerSegment([lineRect.box], 500, 510)).toBe("line:l1");
    expect(hitTestBannerSegment([lineRect.box], 500, 700)).toBeNull();
  });

  it("provides the 3D contact strip with WhatsApp only for the number, email, and www website", () => {
    const items = getDefaultBannerContactItems();
    expect(items).toEqual([
      { icons: ["whatsapp"], text: "+91 9841594945" },
      { icons: ["mail"], text: "nethajividhyalayam@gmail.com" },
      { icons: ["website"], text: "www.nethajividhyalayam.org" },
    ]);
  });
});