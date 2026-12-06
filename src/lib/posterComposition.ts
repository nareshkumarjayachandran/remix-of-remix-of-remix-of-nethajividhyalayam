export type PosterComposition = "auto" | "balanced" | "crest" | "editorial" | "manual";

export const POSTER_COMPOSITIONS = [
  { id: "auto", label: "Smart Auto" },
  { id: "balanced", label: "Left Logo" },
  { id: "crest", label: "Center Crest" },
  { id: "editorial", label: "Bold Editorial" },
  { id: "manual", label: "Free Layout" },
] as const;

export interface PosterRect { x: number; y: number; w: number; h: number }

/** Analyze proportions, not identity. Separate image and text zones protect every subject. */
export function resolvePosterComposition(mode: PosterComposition | undefined, imageWidth: number, imageHeight: number, title: string): Exclude<PosterComposition, "auto" | "manual"> {
  if (mode && mode !== "auto" && mode !== "manual") return mode;
  if (title.length > 45) return "editorial";
  return imageHeight > imageWidth * 1.25 ? "crest" : "balanced";
}

export function posterCompositionZones(width: number, height: number, layout: string) {
  const pad = width * 0.035;
  const headerH = height * (layout === "crest" ? 0.38 : 0.31);
  const footerH = height * 0.22;
  const logoSize = Math.min(width * 0.12, height * 0.11);
  return {
    header: { x: 0, y: 0, w: width, h: headerH },
    photo: { x: pad, y: headerH + pad * 0.3, w: width - pad * 2, h: height - footerH - headerH - pad * 0.6 },
    footer: { x: 0, y: height - footerH, w: width, h: footerH },
    logo: { x: layout === "crest" ? (width - logoSize) / 2 : pad, y: Math.min(pad * 0.6, height * 0.02), w: logoSize, h: logoSize },
  };
}

/** At reset framing, fit the complete image inside its own zone without any cropping. */
export function fitProtectedPhoto(imageW: number, imageH: number, box: PosterRect, zoom = 1, offsetX = 0, offsetY = 0): PosterRect {
  const scale = Math.min(box.w / Math.max(1, imageW), box.h / Math.max(1, imageH));
  const z = Number.isFinite(zoom) ? Math.min(2.5, Math.max(0.5, zoom)) : 1;
  const w = imageW * scale * z, h = imageH * scale * z;
  return { x: box.x + (box.w - w) / 2 + (offsetX / 100) * box.w * 0.4, y: box.y + (box.h - h) / 2 + (offsetY / 100) * box.h * 0.4, w, h };
}