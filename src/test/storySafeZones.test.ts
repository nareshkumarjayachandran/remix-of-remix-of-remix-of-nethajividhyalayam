import { describe, expect, it, vi } from "vitest";
import { STORY_SAFE_ZONE } from "@/lib/storySafeZones";
import { draftFromPreset } from "@/lib/celebrationPresets";
import { renderCelebrationBanner } from "@/lib/celebrationCanvas";

vi.mock("@/lib/bannerFonts", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/bannerFonts")>(), ensureBannerFontLoaded: async () => {},
}));

function makeCanvas() {
  const canvas = document.createElement("canvas");
  const context = new Proxy({
    canvas, measureText: (text: string) => ({ width: text.length * 12 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (obj, key) => key in obj ? obj[key] : () => {} });
  vi.spyOn(canvas, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return canvas;
}

class LoadedImage {
  width = 1080; height = 1920; naturalWidth = 1080; naturalHeight = 1920;
  onload?: () => void;
  set src(_value: string) { queueMicrotask(() => this.onload?.()); }
}
vi.stubGlobal("Image", LoadedImage);

describe("Story poster safe window", () => {
  for (const mode of ["graphic", "photo", "editorial"] as const) {
    it(`keeps default ${mode} branding and text inside 240–1640px without resizing the export`, async () => {
      const canvas = makeCanvas();
      const draft = { ...draftFromPreset("republic-day"),
        artworkMode: mode === "photo" ? "upload" as const : "graphic" as const,
        backgroundImageUrl: mode === "photo" ? "data:image/png;base64,test" : undefined,
        posterLayout: mode === "editorial" ? "editorial" as const : "classic" as const,
        eventDate: "2026-01-26", showEventDetails: true, showDateBadge: true,
      };
      const boxes = await renderCelebrationBanner(canvas, draft, "story");
      expect(canvas.width).toBe(1080);
      expect(canvas.height).toBe(1920);
      for (const id of ["logo", "schoolName", "title", "dateBadge", "footer"]) {
        const box = boxes.find(item => item.id === id);
        expect(box, id).toBeDefined();
        expect(box!.y, id).toBeGreaterThanOrEqual(STORY_SAFE_ZONE.top);
        expect(box!.y + box!.h, id).toBeLessThanOrEqual(STORY_SAFE_ZONE.bottom);
      }
    });
  }
  it("leaves square and landscape exports at their original sizes", async () => {
    for (const [format, width, height] of [["square", 1080, 1080], ["landscape", 1600, 900]] as const) {
      const canvas = makeCanvas();
      const boxes = await renderCelebrationBanner(canvas, draftFromPreset("republic-day"), format);
      expect([canvas.width, canvas.height]).toEqual([width, height]);
      expect(boxes.find(box => box.id === "logo")!.y).toBeLessThan(240);
    }
  });
});
