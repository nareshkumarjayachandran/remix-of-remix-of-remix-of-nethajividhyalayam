import { describe, expect, it } from "vitest";
import { fitProtectedPhoto, posterCompositionZones, resolvePosterComposition } from "@/lib/posterComposition";

describe("Face-safe Studio compositions", () => {
  it("automatically chooses a centered crest for portrait photos and left logo for group photos", () => {
    expect(resolvePosterComposition("auto", 800, 1400, "Yoga Day")).toBe("crest");
    expect(resolvePosterComposition("auto", 1600, 900, "World Soil Day")).toBe("balanced");
  });
  it("uses editorial composition for a long headline without overriding a chosen layout", () => {
    const title = "Every Child Deserves a Place to Shine and Grow Together";
    expect(resolvePosterComposition("auto", 1600, 900, title)).toBe("editorial");
    expect(resolvePosterComposition("crest", 1600, 900, title)).toBe("crest");
  });
  it.each(["balanced", "crest", "editorial"])("keeps the photo separate from header and footer in %s across formats", layout => {
    for (const [w, h] of [[1080, 1080], [1080, 1920], [1920, 1080]]) {
      const zones = posterCompositionZones(w, h, layout);
      expect(zones.photo.y).toBeGreaterThan(zones.header.h);
      expect(zones.photo.y + zones.photo.h).toBeLessThan(zones.footer.y);
      expect(zones.photo.h).toBeGreaterThan(0);
      expect(zones.logo.y + zones.logo.h).toBeLessThan(h * 0.135);
    }
  });
  it("preserves every edge of portrait, landscape and square photos at default framing", () => {
    const box = posterCompositionZones(1080, 1080, "balanced").photo;
    for (const [w, h] of [[900, 1600], [1600, 900], [1000, 1000]]) {
      const image = fitProtectedPhoto(w, h, box);
      expect(image.x).toBeGreaterThanOrEqual(box.x - 0.0001);
      expect(image.y).toBeGreaterThanOrEqual(box.y - 0.0001);
      expect(image.x + image.w).toBeLessThanOrEqual(box.x + box.w + 0.0001);
      expect(image.y + image.h).toBeLessThanOrEqual(box.y + box.h + 0.0001);
      expect(image.w / image.h).toBeCloseTo(w / h);
    }
  });
  it("retains explicit zoom and position controls", () => {
    const box = { x: 0, y: 300, w: 1000, h: 500 };
    const initial = fitProtectedPhoto(1600, 900, box);
    const moved = fitProtectedPhoto(1600, 900, box, 1, 50, 50);
    const zoomed = fitProtectedPhoto(1600, 900, box, 2);
    expect(moved.x).toBeGreaterThan(initial.x);
    expect(moved.y).toBeGreaterThan(initial.y);
    expect(zoomed.w).toBeCloseTo(initial.w * 2);
  });
});
