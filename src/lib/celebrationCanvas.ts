import { resolveEditorialStyle, editorialGreeting } from "./editorialStyles";
import { STORY_SAFE_ZONE } from "./storySafeZones";
import { layoutBannerTitle, parseEditorialTitle, wrapText } from "./bannerTitle";
import { DATE_BADGE_COLORS, parseBadgeDate } from "../../supabase/functions/_shared/dateBadge";
import { ensureBannerFontLoaded } from "./bannerFonts";
import {
  BANNER_FORMATS,
  BANNER_FONTS,
  resolveCelebrationTheme,
  SCHOOL_BRAND,
  type BannerDecorativeLine,
  type BannerFontId,
  type BannerFormatId,
  type BannerSelectionId,
  type CelebrationDraft,
  type CelebrationTheme,
  type SegmentOffset,
} from "./celebrationPresets";

let emblemImagePromise: Promise<HTMLImageElement | null> | null = null;

function loadSchoolEmblem(): Promise<HTMLImageElement | null> {
  if (!emblemImagePromise) {
    emblemImagePromise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = SCHOOL_BRAND.emblemPath;
    });
  }
  return emblemImagePromise;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export type BannerCanvasDraft = Pick<
  CelebrationDraft,
  | "themeId"
  | "customTheme"
  | "posterLayout"
  | "editorialStyle"
  | "editorialFlourish"
  | "editorialPoetic"
  | "editorialDateStamp"
  | "title"
  | "subtitle"
  | "greeting"
  | "eventDate"
  | "eventTime"
  | "location"
  | "showEventDetails"
  | "showDateBadge"
  | "dateBadgeScale"
  | "dateBadgeBackground"
  | "dateBadgeDayColor"
  | "artworkMode"
  | "schoolNameText"
  | "schoolSubnameText"
  | "footerContactText"
  | "footerAddressText"
  | "backgroundImageUrl"
  | "photoZoom"
  | "photoOffsetX"
  | "photoOffsetY"
  | "logoScale"
  | "fontFamily"
  | "titleColor"
  | "subtitleColor"
  | "greetingColor"
  | "titleScale"
  | "occasionScale"
  | "subtitleScale"
  | "greetingScale"
  | "schoolNameScale"
  | "eventMetaScale"
  | "footerScale"
  | "segmentOffsets"
  | "hiddenSegments"
  | "decorativeLines"
>;

export interface BannerSegmentBox {
  id: BannerSelectionId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function hitTestBannerSegment(
  boxes: BannerSegmentBox[],
  canvasX: number,
  canvasY: number,
): BannerSelectionId | null {
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i]!;
    if (canvasX >= b.x && canvasX <= b.x + b.w && canvasY >= b.y && canvasY <= b.y + b.h) {
      return b.id;
    }
  }
  return null;
}

export function resolveBannerLines(
  draft: Pick<BannerCanvasDraft, "decorativeLines" | "backgroundImageUrl">,
): BannerDecorativeLine[] {
  return draft.decorativeLines ?? [];
}

export function clampLineWidth(width?: number): number {
  if (typeof width !== "number" || !Number.isFinite(width)) return 30;
  return Math.min(92, Math.max(8, Math.round(width)));
}

export function clampLineThickness(thickness?: number): number {
  if (typeof thickness !== "number" || !Number.isFinite(thickness)) return 3;
  return Math.min(14, Math.max(1, Math.round(thickness)));
}

export function computeDecorativeLineRect(
  line: BannerDecorativeLine,
  width: number,
  height: number,
): { x1: number; x2: number; y: number; thickness: number; box: BannerSegmentBox } {
  const nx = Number.isFinite(line.x) ? Math.min(100, Math.max(-100, line.x)) : 0;
  const ny = Number.isFinite(line.y) ? Math.min(100, Math.max(-100, line.y)) : 0;
  const cx = width / 2 + (nx / 100) * (width * 0.45);
  const cy = height / 2 + (ny / 100) * (height * 0.45);
  const len = (clampLineWidth(line.width) / 100) * width;
  const thickness = clampLineThickness(line.thickness);
  const hitPad = Math.max(18, thickness + 12);
  return {
    x1: cx - len / 2,
    x2: cx + len / 2,
    y: cy,
    thickness,
    box: {
      id: `line:${line.id}`,
      x: cx - len / 2 - 12,
      y: cy - hitPad,
      w: len + 24,
      h: hitPad * 2,
    },
  };
}

export type ContactIconKind = "whatsapp" | "mail" | "website";

export interface BannerContactItem {
  icons: ContactIconKind[];
  text: string;
}

export function getDefaultBannerContactItems(): BannerContactItem[] {
  return [
    { icons: ["whatsapp"], text: SCHOOL_BRAND.primaryPhone },
    { icons: ["mail"], text: SCHOOL_BRAND.email },
    { icons: ["website"], text: SCHOOL_BRAND.websiteDisplay },
  ];
}

function bannerRoundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rad: number,
) {
  const r = Math.min(rad, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function draw3DContactBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  kind: ContactIconKind,
) {
  const palettes: Record<ContactIconKind, [string, string, string]> = {
    whatsapp: ["#4ade80", "#22c55e", "#15803d"],
    mail: ["#fb923c", "#ef4444", "#991b1b"],
    website: ["#a78bfa", "#6366f1", "#312e81"],
  };
  const [topC, midC, botC] = palettes[kind];

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
  ctx.shadowBlur = Math.max(4, r * 0.5);
  ctx.shadowOffsetY = Math.max(2, r * 0.18);

  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  grad.addColorStop(0, topC);
  grad.addColorStop(0.55, midC);
  grad.addColorStop(1, botC);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.lineWidth = Math.max(1.2, r * 0.11);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx - r * 0.12, cy - r * 0.42, r * 0.52, r * 0.24, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (kind === "whatsapp") {
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.03, r * 0.52, 0.35, Math.PI * 2 - 0.1, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.36, cy + r * 0.32);
    ctx.lineTo(cx - r * 0.54, cy + r * 0.54);
    ctx.lineTo(cx - r * 0.18, cy + r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = Math.max(1.4, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.2, cy - r * 0.22);
    ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.08, cx + r * 0.2, cy + r * 0.16);
    ctx.stroke();
  } else if (kind === "mail") {
    const ew = r * 1.05;
    const eh = r * 0.72;
    const ex = cx - ew / 2;
    const ey = cy - eh / 2;
    ctx.lineWidth = Math.max(1.4, r * 0.13);
    ctx.strokeRect(ex, ey, ew, eh);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(cx, cy + eh * 0.1);
    ctx.lineTo(ex + ew, ey);
    ctx.stroke();
  } else {
    // Modern browser-window glyph: rounded card, header bar with three dots, address pill
    const w = r * 1.3;
    const h = r * 1.16;
    const x = cx - w / 2;
    const y = cy - h / 2;
    const rad = Math.max(2, r * 0.24);
    const bar = h * 0.34;
    ctx.lineWidth = Math.max(1.3, r * 0.12);
    bannerRoundRectPath(ctx, x, y, w, h, rad);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + bar);
    ctx.lineTo(x + w, y + bar);
    ctx.stroke();
    const dotR = Math.max(0.9, r * 0.075);
    const dotY = y + bar * 0.5;
    [-1, 0, 1].forEach((i) => {
      ctx.beginPath();
      ctx.arc(x + w * 0.5 + i * (w * 0.17), dotY, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
    const pillW = w * 0.62;
    const pillH = (h - bar) * 0.42;
    bannerRoundRectPath(
      ctx,
      cx - pillW / 2,
      y + bar + (h - bar - pillH) / 2,
      pillW,
      pillH,
      pillH / 2,
    );
    ctx.stroke();
  }

  ctx.restore();
}

export function draw3DContactStrip(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  baselineY: number,
  maxWidth: number,
  fontSize: number,
  textColor: string,
): { width: number; height: number; bottomY: number } {
  const items = getDefaultBannerContactItems();
  const measureRow = (rowItems: BannerContactItem[], fSize: number) => {
    const r = Math.max(9, Math.round(fSize * 0.62));
    const iconGap = Math.round(r * 0.36);
    const textGap = Math.round(r * 0.52);
    const itemGap = Math.round(fSize * 1.1);
    ctx.font = `700 ${fSize}px system-ui, -apple-system, sans-serif`;
    const widths = rowItems.map(
      (it) =>
        it.icons.length * (r * 2) +
        Math.max(0, it.icons.length - 1) * iconGap +
        textGap +
        ctx.measureText(it.text).width,
    );
    return widths.reduce((a, b) => a + b, 0) + Math.max(0, rowItems.length - 1) * itemGap;
  };

  const drawRow = (rowItems: BannerContactItem[], rowY: number, fSize: number) => {
    const r = Math.max(9, Math.round(fSize * 0.62));
    const iconGap = Math.round(r * 0.36);
    const textGap = Math.round(r * 0.52);
    const itemGap = Math.round(fSize * 1.1);
    const totalW = measureRow(rowItems, fSize);
    let curX = centerX - totalW / 2;
    const iconCenterY = rowY - fSize * 0.34;
    ctx.save();
    ctx.textAlign = "left";
    rowItems.forEach((it, idx) => {
      it.icons.forEach((iconKind, iconIdx) => {
        draw3DContactBadge(ctx, curX + r, iconCenterY, r, iconKind);
        curX += r * 2 + (iconIdx < it.icons.length - 1 ? iconGap : 0);
      });
      curX += textGap;
      ctx.fillStyle = textColor;
      ctx.font = `700 ${fSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(it.text, curX, rowY);
      curX += ctx.measureText(it.text).width + (idx < rowItems.length - 1 ? itemGap : 0);
    });
    ctx.restore();
    return totalW;
  };

  const fullW = measureRow(items, fontSize);
  if (fullW <= maxWidth) {
    drawRow(items, baselineY, fontSize);
    return { width: fullW, height: fontSize * 1.4, bottomY: baselineY };
  }

  const scaledFont = Math.max(13, Math.floor(fontSize * (maxWidth / fullW)));
  if (scaledFont >= Math.round(fontSize * 0.78)) {
    const w = drawRow(items, baselineY, scaledFont);
    return { width: w, height: scaledFont * 1.4, bottomY: baselineY };
  }

  const row1 = items.slice(0, 2);
  const row2 = items.slice(2);
  const r1W = measureRow(row1, fontSize);
  const twoRowFont = r1W > maxWidth ? Math.max(13, Math.floor(fontSize * (maxWidth / r1W))) : fontSize;
  const lineStep = Math.round(twoRowFont * 1.5);
  const w1 = drawRow(row1, baselineY - Math.round(lineStep * 0.32), twoRowFont);
  const w2 = drawRow(row2, baselineY + Math.round(lineStep * 0.68), twoRowFont);
  return {
    width: Math.max(w1, w2),
    height: lineStep + twoRowFont * 1.3,
    bottomY: baselineY + Math.round(lineStep * 0.68),
  };
}

function drawDecorativeLines(
  ctx: CanvasRenderingContext2D,
  lines: BannerDecorativeLine[],
  theme: CelebrationTheme,
  width: number,
  height: number,
  boxes: BannerSegmentBox[],
) {
  for (const line of lines) {
    const { x1, x2, y, thickness, box } = computeDecorativeLineRect(line, width, height);
    const strokeColor = line.color?.trim() || theme.accent;
    const style = line.style ?? "solid";
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    if (style === "dashed") {
      ctx.setLineDash([Math.max(10, thickness * 4), Math.max(8, thickness * 2.5)]);
    } else if (style === "dotted") {
      ctx.setLineDash([Math.max(2, thickness), Math.max(8, thickness * 3)]);
    } else if (style === "glow") {
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = Math.max(14, thickness * 4);
    }
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
    boxes.push(box);
  }
}

export function clampTextScale(scale?: number): number {
  if (typeof scale !== "number" || !Number.isFinite(scale)) return 1;
  return Math.min(1.6, Math.max(0.6, Math.round(scale * 100) / 100));
}

export function clampLogoScale(scale?: number): number {
  if (typeof scale !== "number" || !Number.isFinite(scale)) return 1;
  return Math.min(1.8, Math.max(0.5, Math.round(scale * 100) / 100));
}

export function resolveBannerFont(fontId?: BannerFontId) {
  return BANNER_FONTS.find((f) => f.id === fontId) ?? BANNER_FONTS[0]!;
}

export function resolveBannerEventMeta(
  draft: Pick<BannerCanvasDraft, "eventDate" | "eventTime" | "location" | "showEventDetails">,
): string[] {
  if (draft.showEventDetails === false) return [];
  return [draft.eventDate, draft.eventTime, draft.location].map((v) => v.trim()).filter(Boolean);
}

export function computeSegmentShift(
  offset: SegmentOffset | undefined,
  width: number,
  height: number,
): { dx: number; dy: number } {
  const x = typeof offset?.x === "number" && Number.isFinite(offset.x) ? Math.min(100, Math.max(-100, offset.x)) : 0;
  const y = typeof offset?.y === "number" && Number.isFinite(offset.y) ? Math.min(100, Math.max(-100, offset.y)) : 0;
  return {
    dx: Math.round((x / 100) * (width * 0.42)),
    dy: Math.round((y / 100) * (height * 0.42)),
  };
}

export function computePhotoDrawRect(
  naturalWidth: number,
  naturalHeight: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
) {
  const safeW = Math.max(1, naturalWidth);
  const safeH = Math.max(1, naturalHeight);
  const safeZoom = Math.min(2.5, Math.max(0.5, Number.isFinite(zoom) ? zoom : 1));
  const clampedX = Math.min(100, Math.max(-100, Number.isFinite(offsetX) ? offsetX : 0));
  const clampedY = Math.min(100, Math.max(-100, Number.isFinite(offsetY) ? offsetY : 0));

  const coverScale = Math.max(boxW / safeW, boxH / safeH);
  const scale = coverScale * safeZoom;
  const dw = safeW * scale;
  const dh = safeH * scale;

  const panRangeX = Math.max((dw - boxW) / 2, boxW * 0.25);
  const panRangeY = Math.max((dh - boxH) / 2, boxH * 0.25);

  const dx = boxX + (boxW - dw) / 2 + (clampedX / 100) * panRangeX;
  const dy = boxY + (boxH - dh) / 2 + (clampedY / 100) * panRangeY;

  return { dx, dy, dw, dh };
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
) {
  const { dx, dy, dw, dh } = computePhotoDrawRect(
    img.naturalWidth,
    img.naturalHeight,
    x,
    y,
    w,
    h,
    zoom,
    offsetX,
    offsetY,
  );
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderCelebrationBanner(
  canvas: HTMLCanvasElement,
  draft: BannerCanvasDraft,
  formatId: BannerFormatId,
  isCancelled?: () => boolean,
): Promise<BannerSegmentBox[]> {
  const format = BANNER_FORMATS.find((f) => f.id === formatId) ?? BANNER_FORMATS[0];
  if (!format) return [];
  const theme = resolveCelebrationTheme(draft.themeId, draft.customTheme);
  const isCustom3D = draft.themeId === "custom-3d";
  const font = resolveBannerFont(draft.fontFamily);
  const { width } = format;
  const isStory = formatId === "story";
  const height = isStory ? STORY_SAFE_ZONE.height : format.height;
  const isLandscape = formatId === "landscape";

  const photoUrl = draft.artworkMode === "graphic" ? undefined : draft.backgroundImageUrl?.trim();
  const [bgPhoto, emblem] = await Promise.all([
    photoUrl ? loadImage(photoUrl) : Promise.resolve(null),
    loadSchoolEmblem(),
    ensureBannerFontLoaded(font),
    ...(draft.posterLayout === "editorial" ? [ensureBannerFontLoaded(resolveBannerFont(resolveEditorialStyle(draft.editorialStyle).id === "festive" ? "great-vibes" : ["chess", "scholarly", "admissions", "values", "welcome", "achievement"].includes(resolveEditorialStyle(draft.editorialStyle).id) ? "oswald" : "playfair"))] : []),
  ]);
  if (isCancelled?.()) return [];

  canvas.width = width;
  canvas.height = format.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
  ctx.clearRect(0, 0, width, canvas.height);
  // Layout in an unscaled safe window: lettering and photos keep natural proportions.
  const backgroundY = isStory ? -STORY_SAFE_ZONE.top : 0;
  ctx.translate(0, isStory ? STORY_SAFE_ZONE.top : 0);
  const boxes: BannerSegmentBox[] = [];
  const finish = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return isStory ? boxes.map(box => ({ ...box, y: box.y + STORY_SAFE_ZONE.top })) : boxes;
  };

  if (draft.posterLayout === "editorial") {
    renderEditorialPosterLayout(ctx, bgPhoto, emblem, draft, theme, width, height, isStory, isLandscape, boxes);
    drawDateBadge(ctx, draft, width, height, boxes);
    return finish();
  }

  if (bgPhoto) {
    renderPhotoPosterLayout(ctx, bgPhoto, emblem, draft, theme, isCustom3D, width, height, isStory, isLandscape, boxes);
    drawDateBadge(ctx, draft, width, height, boxes);
    return finish();
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, backgroundY, width, backgroundY + canvas.height);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, backgroundY, width, canvas.height);

  // 3D studio lighting & depth layers
  if (isCustom3D) {
    const topSpecular = ctx.createRadialGradient(
      width * 0.24,
      height * 0.16,
      width * 0.02,
      width * 0.28,
      height * 0.22,
      width * 0.62,
    );
    topSpecular.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    topSpecular.addColorStop(0.45, "rgba(255, 255, 255, 0.10)");
    topSpecular.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = topSpecular;
    ctx.fillRect(0, isStory ? -STORY_SAFE_ZONE.top : 0, width, ctx.canvas.height);

    const bottomDepth = ctx.createRadialGradient(
      width * 0.82,
      height * 0.88,
      width * 0.04,
      width * 0.8,
      height * 0.85,
      width * 0.72,
    );
    bottomDepth.addColorStop(0, "rgba(0, 0, 0, 0.36)");
    bottomDepth.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bottomDepth;
    ctx.fillRect(0, isStory ? -STORY_SAFE_ZONE.top : 0, width, ctx.canvas.height);
  }

  // Soft radial glow behind centre
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    width * 0.05,
    width * 0.5,
    height * 0.44,
    width * 0.65,
  );
  glow.addColorStop(0, "rgba(255, 255, 255, 0.14)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, isStory ? -STORY_SAFE_ZONE.top : 0, width, ctx.canvas.height);

  // Festive double border
  const margin = isLandscape ? 32 : 38;
  ctx.save();
  if (isCustom3D) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = isCustom3D ? 5 : 4;
  drawRoundedRect(ctx, margin, margin, width - margin * 2, height - margin * 2, 24);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(
    ctx,
    margin + 12,
    margin + 12,
    width - (margin + 12) * 2,
    height - (margin + 12) * 2,
    18,
  );
  ctx.stroke();

  // School Emblem + Header
  const logoScale = clampLogoScale(draft.logoScale);
  const schoolNameScale = clampTextScale(draft.schoolNameScale);
  const eventMetaScale = clampTextScale(draft.eventMetaScale);
  const footerScale = clampTextScale(draft.footerScale);
  const titleFontPrefix = font.titleStyle === "italic" ? "italic " : "";
  const emblemSize = Math.round((isStory ? 168 : isLandscape ? 116 : 132) * logoScale);
  const centerX = width / 2;
  const logoShift = computeSegmentShift(draft.segmentOffsets?.logo, width, ctx.canvas.height);
  const schoolNameShift = computeSegmentShift(draft.segmentOffsets?.schoolName, width, ctx.canvas.height);
  const titleShift = computeSegmentShift(draft.segmentOffsets?.title, width, ctx.canvas.height);
  const occasionShift = computeSegmentShift(draft.segmentOffsets?.titleOccasion, width, ctx.canvas.height);
  const subtitleShift = computeSegmentShift(draft.segmentOffsets?.subtitle, width, ctx.canvas.height);
  const greetingShift = computeSegmentShift(draft.segmentOffsets?.greeting, width, ctx.canvas.height);
  const metaShift = computeSegmentShift(draft.segmentOffsets?.eventMeta, width, ctx.canvas.height);
  const footerShift = computeSegmentShift(draft.segmentOffsets?.footer, width, ctx.canvas.height);

  const emblemY = (isStory ? 130 : isLandscape ? 72 : 84) + logoShift.dy;
  const emblemX = centerX + logoShift.dx;
  const hidden = draft.hiddenSegments ?? {};

  if (emblem && !hidden.logo) {
    ctx.save();
    if (isCustom3D) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
    }
    ctx.beginPath();
    ctx.arc(emblemX, emblemY + emblemSize / 2, emblemSize / 2 + 6, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(emblemX, emblemY + emblemSize / 2, emblemSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(emblem, emblemX - emblemSize / 2, emblemY, emblemSize, emblemSize);
    ctx.restore();
    boxes.push({
      id: "logo",
      x: emblemX - emblemSize / 2 - 12,
      y: emblemY - 12,
      w: emblemSize + 24,
      h: emblemSize + 24,
    });
  }

  ctx.textAlign = "center";
  const schoolName = (draft.schoolNameText ?? SCHOOL_BRAND.name).trim();
  const schoolSubname = (draft.schoolSubnameText ?? SCHOOL_BRAND.subname).trim();
  const baseEmblemBottom = (isStory ? 130 : isLandscape ? 72 : 84) + emblemSize;
  const schoolTitleY = baseEmblemBottom + (isStory ? 56 : isLandscape ? 38 : 44);
  const schoolNameFontSize = Math.round((isLandscape ? 32 : 34) * schoolNameScale);
  const schoolSubFontSize = Math.round((isLandscape ? 18 : 20) * schoolNameScale);
  const schoolX = centerX + schoolNameShift.dx;
  const schoolDrawY = schoolTitleY + schoolNameShift.dy;
  const schoolSubGap = Math.round(schoolNameFontSize * 0.92);
  if (!hidden.schoolName) {
    ctx.fillStyle = theme.textPrimary;
    ctx.font = `700 ${schoolNameFontSize}px Georgia, "Times New Roman", serif`;
    const schoolW1 = schoolName ? ctx.measureText(schoolName).width : 0;
    if (schoolName) ctx.fillText(schoolName, schoolX, schoolDrawY, width - 120);

    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${schoolSubFontSize}px system-ui, -apple-system, sans-serif`;
    const schoolW2 = schoolSubname ? ctx.measureText(schoolSubname).width : 0;
    if (schoolSubname) ctx.fillText(schoolSubname, schoolX, schoolDrawY + schoolSubGap, width - 120);
    if (schoolName || schoolSubname) {
      const boxW = Math.min(width - 100, Math.max(schoolW1, schoolW2) + 48);
      boxes.push({
        id: "schoolName",
        x: schoolX - boxW / 2,
        y: schoolDrawY - schoolNameFontSize - 6,
        w: boxW,
        h: schoolNameFontSize + schoolSubGap + schoolSubFontSize + 14,
      });
    }
  }

  // Spacing reference for title below school name
  const divY = schoolTitleY + (isStory ? 66 : 48);

  // Main Celebration Title
  const titleScale = clampTextScale(draft.titleScale);
  const occasionScale = clampTextScale(draft.occasionScale);
  const subtitleScale = clampTextScale(draft.subtitleScale);
  const greetingScale = clampTextScale(draft.greetingScale);
  const titleFontSize = Math.round((isStory ? 84 : isLandscape ? 66 : 72) * titleScale);
  ctx.font = `${titleFontPrefix}700 ${titleFontSize}px ${font.titleStack}`;
  ctx.fillStyle = draft.titleColor?.trim() || theme.textPrimary;
  const titleLines = layoutBannerTitle(
    ctx,
    draft.title || "School Celebration",
    titleFontSize,
    `${titleFontPrefix}700 `,
    font.titleStack,
    width - 170,
    titleScale > 1.15 ? 3 : 2,
    occasionScale,
  );
  let cursorY = divY + (isStory ? 205 : isLandscape ? 82 : 98);
  if (!hidden.title) {
    let primaryStartY: number | null = null;
    let primaryEndY = cursorY;
    let primaryFirstFont = titleFontSize;
    let primaryMaxW = 0;
    let occStartY: number | null = null;
    let occEndY = cursorY;
    let occFirstFont = Math.round(titleFontSize * 0.6 * occasionScale);
    let occMaxW = 0;
    ctx.save();
    if (isCustom3D) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
    }
    for (const line of titleLines) {
      if (line.part === "secondary" && hidden.titleOccasion) continue;
      const dx = titleShift.dx + (line.part === "secondary" ? occasionShift.dx : 0);
      const dy = titleShift.dy + (line.part === "secondary" ? occasionShift.dy : 0);
      ctx.font = `${titleFontPrefix}700 ${line.fontSize}px ${font.titleStack}`;
      const lineW = ctx.measureText(line.text).width;
      ctx.fillText(line.text, centerX + dx, cursorY + dy, width - 140);
      if (line.part === "primary") {
        if (primaryStartY === null) {
          primaryStartY = cursorY;
          primaryFirstFont = line.fontSize;
        }
        primaryMaxW = Math.max(primaryMaxW, lineW);
        primaryEndY = cursorY + line.fontSize * 1.15;
      } else {
        if (occStartY === null) {
          occStartY = cursorY;
          occFirstFont = line.fontSize;
        }
        occMaxW = Math.max(occMaxW, lineW);
        occEndY = cursorY + line.fontSize * 1.15;
      }
      cursorY += line.fontSize * 1.15;
    }
    ctx.restore();
    if (primaryStartY !== null) {
      const boxW = Math.min(width - 100, primaryMaxW + 48);
      boxes.push({
        id: "title",
        x: centerX + titleShift.dx - boxW / 2,
        y: primaryStartY - primaryFirstFont + titleShift.dy - 6,
        w: boxW,
        h: Math.max(primaryFirstFont * 1.2, primaryEndY - primaryStartY) + 12,
      });
    }
    if (occStartY !== null) {
      const boxW = Math.min(width - 100, occMaxW + 48);
      boxes.push({
        id: "titleOccasion",
        x: centerX + titleShift.dx + occasionShift.dx - boxW / 2,
        y: occStartY - occFirstFont + titleShift.dy + occasionShift.dy - 4,
        w: boxW,
        h: Math.max(occFirstFont * 1.2, occEndY - occStartY) + 12,
      });
    }
  }

  // Subtitle badge
  if (draft.subtitle.trim() && !hidden.subtitle) {
    const subFont = Math.round((isStory ? 30 : isLandscape ? 24 : 26) * subtitleScale);
    ctx.font = `700 ${subFont}px ${font.bodyStack}`;
    const textW = Math.min(ctx.measureText(draft.subtitle.trim()).width + 64, width - 160);
    const pillH = subFont + 26;
    const pillY = cursorY - (isLandscape ? 22 : 16);
    const drawPillX = centerX + subtitleShift.dx;
    const drawPillY = pillY + subtitleShift.dy;
    ctx.fillStyle = theme.pillBg;
    drawRoundedRect(ctx, drawPillX - textW / 2, drawPillY, textW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = draft.subtitleColor?.trim() || theme.pillText;
    ctx.fillText(draft.subtitle.trim(), drawPillX, drawPillY + pillH * 0.68, width - 200);
    boxes.push({
      id: "subtitle",
      x: drawPillX - textW / 2 - 8,
      y: drawPillY - 8,
      w: textW + 16,
      h: pillH + 16,
    });
    cursorY = pillY + pillH + (isStory ? 125 : isLandscape ? 46 : 54);
  } else {
    cursorY += 20;
  }

  // Greeting paragraph
  if (!hidden.greeting) {
    const greetFont = Math.round((isStory ? 34 : isLandscape ? 25 : 28) * greetingScale);
    ctx.font = `400 ${greetFont}px ${font.bodyStack}`;
    ctx.fillStyle = draft.greetingColor?.trim() || theme.textSecondary;
    const greetLines = wrapText(ctx, draft.greeting, width - 190, isStory ? 5 : 3);
    const greetStartY = cursorY;
    let greetMaxW = 0;
    for (const line of greetLines) {
      greetMaxW = Math.max(greetMaxW, ctx.measureText(line).width);
      ctx.fillText(line, centerX + greetingShift.dx, cursorY + greetingShift.dy, width - 160);
      cursorY += greetFont * 1.42;
    }
    if (greetLines.length > 0) {
      const boxW = Math.min(width - 120, greetMaxW + 48);
      boxes.push({
        id: "greeting",
        x: centerX + greetingShift.dx - boxW / 2,
        y: greetStartY - greetFont + greetingShift.dy - 6,
        w: boxW,
        h: Math.max(greetFont * 1.3, cursorY - greetStartY) + 16,
      });
    }
  }

  // Event schedule strip
  const metaParts = resolveBannerEventMeta(draft);
  if (metaParts.length > 0 && !hidden.eventMeta) {
    const metaText = metaParts.join("  •  ");
    const metaFontSize = Math.round((isLandscape ? 21 : 22) * eventMetaScale);
    const metaBoxH = Math.max(46, metaFontSize + 34);
    const metaY = (isStory ? height - 160 : isLandscape ? height - 168 : height - 196) + metaShift.dy;
    const metaBoxX = margin + 44 + metaShift.dx;
    const metaBoxW = width - (margin + 44) * 2;
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    drawRoundedRect(ctx, metaBoxX, metaY - metaBoxH * 0.58, metaBoxW, metaBoxH, 14);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${metaFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX + metaShift.dx, metaY + 3, width - (margin + 68) * 2);
    boxes.push({
      id: "eventMeta",
      x: metaBoxX - 6,
      y: metaY - metaBoxH * 0.58 - 6,
      w: metaBoxW + 12,
      h: metaBoxH + 12,
    });
  }

  // Footer band with official school NAP
  const customContact = draft.footerContactText?.trim();
  const footerAddress = (draft.footerAddressText ?? SCHOOL_BRAND.address).trim();
  const footerY = height - (isStory ? 80 : isLandscape ? 92 : 108) + footerShift.dy;
  const footerX = centerX + footerShift.dx;
  const contactFontSize = Math.round((isLandscape ? 19 : 20) * footerScale);
  const addressFontSize = Math.round((isLandscape ? 16 : 17) * footerScale);
  const addressGap = Math.round(contactFontSize * 1.45);
  if (!hidden.footer) {
    let contactW = 0;
    let contactBottomY = footerY;
    if (customContact !== undefined) {
      ctx.fillStyle = theme.textPrimary;
      ctx.font = `600 ${contactFontSize}px system-ui, -apple-system, sans-serif`;
      contactW = customContact ? ctx.measureText(customContact).width : 0;
      if (customContact) ctx.fillText(customContact, footerX, footerY, width - 120);
    } else {
      const rendered = draw3DContactStrip(ctx, footerX, footerY, width - 96, contactFontSize, theme.textPrimary);
      contactW = rendered.width;
      contactBottomY = rendered.bottomY;
    }

    ctx.fillStyle = theme.textSecondary;
    ctx.font = `400 ${addressFontSize}px system-ui, -apple-system, sans-serif`;
    const addressW = footerAddress ? ctx.measureText(footerAddress).width : 0;
    const resolvedAddressY = contactBottomY + addressGap;
    if (footerAddress) ctx.fillText(footerAddress, footerX, resolvedAddressY, width - 140);
    if (contactW > 0 || footerAddress) {
      const boxW = Math.min(width - 100, Math.max(contactW, addressW) + 48);
      boxes.push({
        id: "footer",
        x: footerX - boxW / 2,
        y: footerY - contactFontSize - 6,
        w: boxW,
        h: resolvedAddressY - (footerY - contactFontSize - 6) + addressFontSize + 8,
      });
    }
  }

  // Draw customizable decorative lines on top so they are always clickable & draggable
  drawDecorativeLines(ctx, resolveBannerLines(draft), theme, width, height, boxes);

  drawDateBadge(ctx, draft, width, height, boxes);
  return finish();
}

function renderPhotoPosterLayout(
  ctx: CanvasRenderingContext2D,
  bgPhoto: HTMLImageElement,
  emblem: HTMLImageElement | null,
  draft: BannerCanvasDraft,
  theme: CelebrationTheme,
  isCustom3D: boolean,
  width: number,
  height: number,
  isStory: boolean,
  isLandscape: boolean,
  boxes: BannerSegmentBox[],
) {
  const centerX = width / 2;
  const footerHeight = isStory ? 210 : isLandscape ? 124 : 146;
  const logoShift = computeSegmentShift(draft.segmentOffsets?.logo, width, ctx.canvas.height);
  const schoolNameShift = computeSegmentShift(draft.segmentOffsets?.schoolName, width, ctx.canvas.height);
  const titleShift = computeSegmentShift(draft.segmentOffsets?.title, width, ctx.canvas.height);
  const occasionShift = computeSegmentShift(draft.segmentOffsets?.titleOccasion, width, ctx.canvas.height);
  const subtitleShift = computeSegmentShift(draft.segmentOffsets?.subtitle, width, ctx.canvas.height);
  const greetingShift = computeSegmentShift(draft.segmentOffsets?.greeting, width, ctx.canvas.height);
  const metaShift = computeSegmentShift(draft.segmentOffsets?.eventMeta, width, ctx.canvas.height);
  const footerShift = computeSegmentShift(draft.segmentOffsets?.footer, width, ctx.canvas.height);

  // Solid base behind the photo so transparent uploads never reveal prior artwork
  ctx.fillStyle = theme.bgStart;
  ctx.fillRect(0, isStory ? -STORY_SAFE_ZONE.top : 0, width, ctx.canvas.height);

  // Full-bleed photo behind the poster
  drawImageCover(
    ctx,
    bgPhoto,
    0,
    isStory ? -STORY_SAFE_ZONE.top : 0,
    width,
    height - footerHeight + (isStory ? STORY_SAFE_ZONE.top : 0),
    draft.photoZoom ?? 1,
    draft.photoOffsetX ?? 0,
    draft.photoOffsetY ?? 0,
  );

  // Keep the photo untouched; text shadows provide contrast without tinting artwork.

  // Subtle inner framing line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 18);
  ctx.stroke();

  // Top School Emblem badge (centered)
  const logoScale = clampLogoScale(draft.logoScale);
  const font = resolveBannerFont(draft.fontFamily);
  const titleFontPrefix = font.titleStyle === "italic" ? "italic " : "";
  const emblemSize = Math.round((isStory ? 132 : isLandscape ? 88 : 104) * logoScale);
  const baseEmblemY = isStory ? 56 : isLandscape ? 30 : 38;
  const emblemY = baseEmblemY + logoShift.dy;
  const emblemX = centerX + logoShift.dx;
  const hidden = draft.hiddenSegments ?? {};
  if (emblem && !hidden.logo) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(emblemX, emblemY + emblemSize / 2, emblemSize / 2 + 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(emblemX, emblemY + emblemSize / 2, emblemSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(emblem, emblemX - emblemSize / 2, emblemY, emblemSize, emblemSize);
    ctx.restore();
    boxes.push({
      id: "logo",
      x: emblemX - emblemSize / 2 - 12,
      y: emblemY - 12,
      w: emblemSize + 24,
      h: emblemSize + 24,
    });
  }

  // High-impact display headline
  ctx.textAlign = "center";
  const titleScale = clampTextScale(draft.titleScale);
  const occasionScale = clampTextScale(draft.occasionScale);
  const subtitleScale = clampTextScale(draft.subtitleScale);
  const greetingScale = clampTextScale(draft.greetingScale);
  const schoolNameScale = clampTextScale(draft.schoolNameScale);
  const eventMetaScale = clampTextScale(draft.eventMetaScale);
  const footerScale = clampTextScale(draft.footerScale);
  const titleFontSize = Math.round((isStory ? 84 : isLandscape ? 62 : 70) * titleScale);
  ctx.font = `${titleFontPrefix}800 ${titleFontSize}px ${font.titleStack}`;
  const titleLines = layoutBannerTitle(
    ctx,
    (draft.title || "School Celebration").toUpperCase(),
    titleFontSize,
    `${titleFontPrefix}800 `,
    font.titleStack,
    width - 120,
    titleScale > 1.15 ? 3 : 2,
    occasionScale,
  );
  let cursorY = baseEmblemY + emblemSize + (isStory ? 206 : isLandscape ? 64 : 74);

  if (!hidden.title) {
    let primaryStartY: number | null = null;
    let primaryEndY = cursorY;
    let primaryFirstFont = titleFontSize;
    let primaryMaxW = 0;
    let occStartY: number | null = null;
    let occEndY = cursorY;
    let occFirstFont = Math.round(titleFontSize * 0.6 * occasionScale);
    let occMaxW = 0;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    titleLines.forEach((line, idx) => {
      if (line.part === "secondary" && hidden.titleOccasion) return;
      const dx = titleShift.dx + (line.part === "secondary" ? occasionShift.dx : 0);
      const dy = titleShift.dy + (line.part === "secondary" ? occasionShift.dy : 0);
      ctx.font = `${titleFontPrefix}800 ${line.fontSize}px ${font.titleStack}`;
      const lineW = ctx.measureText(line.text).width;
      ctx.fillStyle = draft.titleColor?.trim() || (idx === 0 ? "#ffffff" : theme.accent);
      ctx.fillText(line.text, centerX + dx, cursorY + dy, width - 100);
      if (line.part === "primary") {
        if (primaryStartY === null) {
          primaryStartY = cursorY;
          primaryFirstFont = line.fontSize;
        }
        primaryMaxW = Math.max(primaryMaxW, lineW);
        primaryEndY = cursorY + line.fontSize * 1.12;
      } else {
        if (occStartY === null) {
          occStartY = cursorY;
          occFirstFont = line.fontSize;
        }
        occMaxW = Math.max(occMaxW, lineW);
        occEndY = cursorY + line.fontSize * 1.12;
      }
      cursorY += line.fontSize * 1.1;
    });
    ctx.restore();
    if (primaryStartY !== null) {
      const boxW = Math.min(width - 80, primaryMaxW + 44);
      boxes.push({
        id: "title",
        x: centerX + titleShift.dx - boxW / 2,
        y: primaryStartY - primaryFirstFont + titleShift.dy - 6,
        w: boxW,
        h: Math.max(primaryFirstFont * 1.2, primaryEndY - primaryStartY) + 12,
      });
    }
    if (occStartY !== null) {
      const boxW = Math.min(width - 80, occMaxW + 44);
      boxes.push({
        id: "titleOccasion",
        x: centerX + titleShift.dx + occasionShift.dx - boxW / 2,
        y: occStartY - occFirstFont + titleShift.dy + occasionShift.dy - 4,
        w: boxW,
        h: Math.max(occFirstFont * 1.2, occEndY - occStartY) + 12,
      });
    }
  }

  // Subtitle accent pill
  if (draft.subtitle.trim() && !hidden.subtitle) {
    const subFont = Math.round((isStory ? 28 : isLandscape ? 21 : 24) * subtitleScale);
    ctx.font = `700 ${subFont}px ${font.bodyStack}`;
    const textW = Math.min(ctx.measureText(draft.subtitle.trim()).width + 52, width - 120);
    const pillH = subFont + 22;
    const pillY = cursorY - (isLandscape ? 26 : 22) + subtitleShift.dy;
    const pillX = centerX + subtitleShift.dx;
    ctx.fillStyle = theme.pillBg;
    drawRoundedRect(ctx, pillX - textW / 2, pillY, textW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = draft.subtitleColor?.trim() || theme.pillText;
    ctx.fillText(draft.subtitle.trim(), pillX, pillY + pillH * 0.68, width - 150);
    boxes.push({
      id: "subtitle",
      x: pillX - textW / 2 - 8,
      y: pillY - 8,
      w: textW + 16,
      h: pillH + 16,
    });
  }

  // Short greeting line above the footer strip
  const metaParts = resolveBannerEventMeta(draft);
  if (!hidden.greeting) {
    const greetFont = Math.round((isStory ? 30 : isLandscape ? 21 : 24) * greetingScale);
    ctx.font = `600 ${greetFont}px ${font.bodyStack}`;
    const greetLines = wrapText(ctx, draft.greeting, width - 130, 3);
    const greetBlockH = greetLines.length > 1 ? greetFont * (1.32 * (greetLines.length - 1) + 0.55) : greetFont * 0.9;
    let greetY = height - footerHeight - greetBlockH - (metaParts.length > 0 && !hidden.eventMeta ? 74 : 10);
    const greetStartY = greetY;
    let greetMaxW = 0;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = draft.greetingColor?.trim() || "#ffffff";
    for (const line of greetLines) {
      greetMaxW = Math.max(greetMaxW, ctx.measureText(line).width);
      ctx.fillText(line, centerX + greetingShift.dx, greetY + greetingShift.dy, width - 120);
      greetY += greetFont * 1.32;
    }
    ctx.restore();
    if (greetLines.length > 0) {
      const boxW = Math.min(width - 100, greetMaxW + 44);
      boxes.push({
        id: "greeting",
        x: centerX + greetingShift.dx - boxW / 2,
        y: greetStartY - greetFont + greetingShift.dy - 6,
        w: boxW,
        h: Math.max(greetFont * 1.3, greetY - greetStartY) + 16,
      });
    }
  }

  if (metaParts.length > 0 && !hidden.eventMeta) {
    const metaText = metaParts.join("  •  ");
    const metaFontSize = Math.round((isLandscape ? 19 : 20) * eventMetaScale);
    const metaBoxH = Math.max(40, metaFontSize + 26);
    const metaY = height - footerHeight - 36 + metaShift.dy;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    drawRoundedRect(ctx, 52 + metaShift.dx, metaY - metaBoxH * 0.58, width - 104, metaBoxH, 12);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${metaFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX + metaShift.dx, metaY + 4, width - 130);
    ctx.restore();
    boxes.push({
      id: "eventMeta",
      x: 46 + metaShift.dx,
      y: metaY - metaBoxH * 0.58 - 6,
      w: width - 92,
      h: metaBoxH + 12,
    });
  }

  // Solid branded school contact footer band (matches Instagram sample strips)
  const footerTop = height - footerHeight;
  const footerGrad = ctx.createLinearGradient(0, footerTop, width, height + (isStory ? 280 : 0));
  footerGrad.addColorStop(0, theme.bgStart);
  footerGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, footerTop, width, footerHeight + (isStory ? 280 : 0));

  if (isCustom3D) {
    const sheen = ctx.createLinearGradient(0, footerTop, 0, height);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.18)");
    sheen.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    sheen.addColorStop(1, "rgba(0, 0, 0, 0.22)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, footerTop, width, footerHeight + (isStory ? 280 : 0));
  }

  // Gold/saffron top accent rule on footer
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, footerTop, width, 6);

  // School Name + NAP inside footer
  const schoolHeading = `${(draft.schoolNameText ?? SCHOOL_BRAND.name).trim()}  •  ${(draft.schoolSubnameText ?? SCHOOL_BRAND.subname).trim()}`.replace(/^\s*•\s*|\s*•\s*$/g, "");
  const customContact = draft.footerContactText?.trim();
  const footerAddress = (draft.footerAddressText ?? SCHOOL_BRAND.address).trim();
  const schoolX = centerX + schoolNameShift.dx;
  const schoolY = footerTop + (isStory ? 54 : isLandscape ? 38 : 44) + schoolNameShift.dy;
  const schoolFontSize = Math.round((isStory ? 30 : isLandscape ? 23 : 26) * schoolNameScale);
  const footerX = centerX + footerShift.dx;
  const footerBaseY = footerTop + footerShift.dy;
  const contactFontSize = Math.round((isStory ? 22 : isLandscape ? 19 : 19) * footerScale);
  const addressFontSize = Math.round((isStory ? 20 : isLandscape ? 16 : 17) * footerScale);
  if (!hidden.schoolName) {
    ctx.fillStyle = theme.accent;
    ctx.font = `800 ${schoolFontSize}px Georgia, "Times New Roman", serif`;
    const schoolHeadW = schoolHeading ? ctx.measureText(schoolHeading).width : 0;
    if (schoolHeading) ctx.fillText(schoolHeading, schoolX, schoolY, width - 80);
    if (schoolHeading) {
      const boxW = Math.min(width - 60, schoolHeadW + 40);
      boxes.push({
        id: "schoolName",
        x: schoolX - boxW / 2,
        y: schoolY - schoolFontSize - 4,
        w: boxW,
        h: schoolFontSize + 14,
      });
    }
  }

  if (!hidden.footer) {
    const contactY = footerBaseY + (isStory ? 104 : isLandscape ? 70 : 82);
    let contactW = 0;
    let contactBottomY = contactY;
    if (customContact !== undefined) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${contactFontSize}px system-ui, -apple-system, sans-serif`;
      contactW = customContact ? ctx.measureText(customContact).width : 0;
      if (customContact) ctx.fillText(customContact, footerX, contactY, width - 80);
    } else {
      const rendered = draw3DContactStrip(ctx, footerX, contactY, width - 64, contactFontSize, "#ffffff");
      contactW = rendered.width;
      contactBottomY = rendered.bottomY;
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.font = `500 ${addressFontSize}px system-ui, -apple-system, sans-serif`;
    const addressY = Math.max(
      footerBaseY + (isStory ? 148 : isLandscape ? 100 : 116),
      contactBottomY + Math.round(addressFontSize * 1.45),
    );
    const addressW = footerAddress ? ctx.measureText(footerAddress).width : 0;
    if (footerAddress) ctx.fillText(footerAddress, footerX, addressY, width - 90);
    if (contactW > 0 || footerAddress) {
      const boxW = Math.min(width - 60, Math.max(contactW, addressW) + 40);
      boxes.push({
        id: "footer",
        x: footerX - boxW / 2,
        y: contactY - contactFontSize - 6,
        w: boxW,
        h: addressY - (contactY - contactFontSize - 6) + addressFontSize + 8,
      });
    }
  }

  // Draw user-added decorative lines on top of photo posters too
  drawDecorativeLines(ctx, resolveBannerLines(draft), theme, width, height, boxes);
}

function measureTrackedText(ctx: CanvasRenderingContext2D, text: string, tracking: number): number {
  const chars = Array.from(text);
  if (chars.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < chars.length; i++) {
    total += ctx.measureText(chars[i]!).width;
    if (i < chars.length - 1) total += tracking;
  }
  return total;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: "left" | "center" | "right" = "left",
): number {
  const chars = Array.from(text);
  if (chars.length === 0) return 0;
  const totalW = measureTrackedText(ctx, text, tracking);
  let curX = align === "center" ? x - totalW / 2 : align === "right" ? x - totalW : x;
  ctx.save();
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!;
    ctx.fillText(ch, curX, y);
    curX += ctx.measureText(ch).width + (i < chars.length - 1 ? tracking : 0);
  }
  ctx.restore();
  return totalW;
}

function renderEditorialPosterLayout(
  ctx: CanvasRenderingContext2D,
  bgPhoto: HTMLImageElement | null,
  emblem: HTMLImageElement | null,
  draft: BannerCanvasDraft,
  theme: CelebrationTheme,
  width: number,
  height: number,
  isStory: boolean,
  isLandscape: boolean,
  boxes: BannerSegmentBox[],
) {
  const centerX = width / 2;
  const hidden = draft.hiddenSegments ?? {};
  const font = resolveBannerFont(draft.fontFamily);
  const titleFontPrefix = font.titleStyle === "italic" ? "italic " : "";
  const logoScale = clampLogoScale(draft.logoScale);
  const titleScale = clampTextScale(draft.titleScale);
  const occasionScale = clampTextScale(draft.occasionScale);
  const subtitleScale = clampTextScale(draft.subtitleScale);
  const eventMetaScale = clampTextScale(draft.eventMetaScale);
  const footerScale = clampTextScale(draft.footerScale);

  const logoShift = computeSegmentShift(draft.segmentOffsets?.logo, width, ctx.canvas.height);
  const titleShift = computeSegmentShift(draft.segmentOffsets?.title, width, ctx.canvas.height);
  const occasionShift = computeSegmentShift(draft.segmentOffsets?.titleOccasion, width, ctx.canvas.height);
  const subtitleShift = computeSegmentShift(draft.segmentOffsets?.subtitle, width, ctx.canvas.height);
  const metaShift = computeSegmentShift(draft.segmentOffsets?.eventMeta, width, ctx.canvas.height);
  const footerShift = computeSegmentShift(draft.segmentOffsets?.footer, width, ctx.canvas.height);

  const style = resolveEditorialStyle(draft.editorialStyle);
  const light = ["warm", "festive", "admissions"].includes(style.id);
  const alignedLeft = style.align === "left";
  const achievement = style.id === "achievement";

  // Reference-inspired palette, independent of classic banner themes.
  const baseGrad = ctx.createLinearGradient(0, isStory ? -STORY_SAFE_ZONE.top : 0, 0, height + (isStory ? 280 : 0));
  baseGrad.addColorStop(0, style.bg);
  baseGrad.addColorStop(0.55, style.bg);
  baseGrad.addColorStop(1, style.end);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, isStory ? -STORY_SAFE_ZONE.top : 0, width, ctx.canvas.height);

  // Full-bleed photo behind the editorial gradient
  if (bgPhoto) {
    drawImageCover(
      ctx,
      bgPhoto,
      0,
      isStory ? -STORY_SAFE_ZONE.top : 0,
      width,
      ctx.canvas.height,
      draft.photoZoom ?? 1,
      draft.photoOffsetX ?? 0,
      draft.photoOffsetY ?? 0,
    );

    // Smooth top atmospheric midnight vignette fading cleanly before the subjects below
    const topFade = ctx.createLinearGradient(0, 0, 0, height * (isStory ? 0.56 : 0.64));
    topFade.addColorStop(0, `${style.bg}fa`);
    topFade.addColorStop(0.36, `${style.bg}eb`);
    topFade.addColorStop(0.68, `${style.bg}89`);
    topFade.addColorStop(0.88, `${style.bg}24`);
    topFade.addColorStop(1, "rgba(8, 15, 52, 0)");
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, width, height * (isStory ? 0.58 : 0.66));
  }

  // Top-left circular school crest
  const emblemSize = Math.round((isStory ? 124 : isLandscape ? 92 : 104) * logoScale);
  const emblemPad = isLandscape ? 28 : 34;
  const emblemCenterX = emblemPad + emblemSize / 2 + logoShift.dx;
  const emblemY = emblemPad + logoShift.dy;
  if (emblem && !hidden.logo) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(emblemCenterX, emblemY + emblemSize / 2, emblemSize / 2 + 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(emblemCenterX, emblemY + emblemSize / 2, emblemSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(emblem, emblemCenterX - emblemSize / 2, emblemY, emblemSize, emblemSize);
    ctx.restore();
    boxes.push({
      id: "logo",
      x: emblemCenterX - emblemSize / 2 - 10,
      y: emblemY - 10,
      w: emblemSize + 20,
      h: emblemSize + 20,
    });
  }

  if (!hidden.schoolName) {
    const shift = computeSegmentShift(draft.segmentOffsets?.schoolName, width, ctx.canvas.height);
    const size = Math.round(24 * clampTextScale(draft.schoolNameScale));
    const x = emblemPad + emblemSize + 22 + shift.dx;
    const y = emblemPad + 35 + shift.dy;
    const name = (draft.schoolNameText ?? SCHOOL_BRAND.name).trim();
    const subname = (draft.schoolSubnameText ?? SCHOOL_BRAND.subname).trim();
    const maxW = Math.max(100, width - x - 190);
    ctx.save(); ctx.textAlign = "left"; ctx.fillStyle = style.ink;
    ctx.font = `700 ${size}px ${font.bodyStack}`; ctx.fillText(name, x, y, maxW);
    ctx.font = `500 ${size * .55}px ${font.bodyStack}`; ctx.fillText(subname, x, y + size, maxW);
    ctx.restore();
    boxes.push({ id: "schoolName", x: x - 8, y: y - size - 6, w: maxW + 16, h: size * 2 + 12 });
  }

  // 4-tier Editorial Title Block: Prefix -> Giant Serif Hero -> Right-aligned Suffix -> Tracked Tagline
  const parts = parseEditorialTitle(draft.title || "International Yoga Day");
  const heroStack = draft.fontFamily && draft.fontFamily !== "classic"
    ? font.titleStack
    : style.titleFont;
  const maxHeroWidth = width - (isLandscape ? 220 : 148);
  const idealHeroSize = Math.round((isStory ? 236 : isLandscape ? 176 : 214) * titleScale);
  let heroFontSize = idealHeroSize;
  ctx.font = `${titleFontPrefix}800 ${heroFontSize}px ${heroStack}`;
  const measuredHero = ctx.measureText(parts.hero).width;
  if (measuredHero > maxHeroWidth && measuredHero > 0) {
    heroFontSize = Math.max(54, Math.floor(heroFontSize * (maxHeroWidth / measuredHero)));
  }
  ctx.font = `${titleFontPrefix}800 ${heroFontSize}px ${heroStack}`;
  const heroW = Math.min(maxHeroWidth, ctx.measureText(parts.hero).width);
  const heroCenterX = (alignedLeft ? 74 + heroW / 2 : centerX) + titleShift.dx;
  const heroLeftX = heroCenterX - heroW / 2;
  const heroRightX = heroCenterX + heroW / 2;
  const heroBaselineY = Math.round((achievement ? height * 0.72 : isStory ? 580 : isLandscape ? 290 : 352) + titleShift.dy);

  const prefixFontSize = Math.max(18, Math.round((isStory ? 34 : isLandscape ? 26 : 30) * titleScale));
  const prefixY = heroBaselineY - Math.round(heroFontSize * 0.86);

  if (!hidden.title) {
    // Tier 1: Prefix (e.g. INTERNATIONAL)
    if (parts.prefix) {
      ctx.save();
      ctx.font = `600 ${prefixFontSize}px "Montserrat", "Poppins", system-ui, sans-serif`;
      ctx.fillStyle = style.ink;
      ctx.shadowColor = light ? "transparent" : "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 10;
      const prefixTracking = Math.round(prefixFontSize * 0.34);
      if (draft.editorialFlourish) {
        const pw = drawTrackedText(ctx, parts.prefix, heroCenterX, prefixY, prefixTracking, "center");
        ctx.strokeStyle = draft.titleColor?.trim() || style.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const direction of [-1, 1]) {
          const x = heroCenterX + direction * (pw / 2 + 18);
          ctx.moveTo(x, prefixY - prefixFontSize * 0.35);
          ctx.lineTo(x + direction * 52, prefixY - prefixFontSize * 0.35);
        }
        ctx.stroke();
      } else {
        drawTrackedText(ctx, parts.prefix, heroLeftX + 4, prefixY, prefixTracking, "left");
      }
      ctx.restore();
    }

    // Tier 2: Giant Champagne-Gold Serif Hero (e.g. YOGA)
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `${titleFontPrefix}800 ${heroFontSize}px ${heroStack}`;
    ctx.fillStyle = draft.titleColor?.trim() || style.accent;
    ctx.shadowColor = light ? "transparent" : "rgba(0, 0, 0, 0.62)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillText(parts.hero, heroCenterX, heroBaselineY, maxHeroWidth);
    ctx.restore();

    const titleTopY = parts.prefix ? prefixY - prefixFontSize : heroBaselineY - heroFontSize;
    boxes.push({
      id: "title",
      x: heroLeftX - 18,
      y: titleTopY - 8,
      w: heroW + 36,
      h: heroBaselineY - titleTopY + 24,
    });
  }

  // Tier 3: Right-aligned Suffix (e.g. DAY)
  let afterHeroY = heroBaselineY + Math.round(heroFontSize * 0.24);
  if (parts.suffix && !hidden.title && !hidden.titleOccasion) {
    const suffixFontSize = Math.max(20, Math.round((isStory ? 44 : isLandscape ? 32 : 38) * occasionScale));
    const suffixX = heroRightX + occasionShift.dx;
    const suffixY = heroBaselineY + Math.round(suffixFontSize * 1.18) + occasionShift.dy;
    const suffixTracking = Math.round(suffixFontSize * 0.28);
    ctx.save();
    ctx.font = `700 ${suffixFontSize}px "Montserrat", "Poppins", system-ui, sans-serif`;
    ctx.fillStyle = style.ink;
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 10;
    const suffixW = drawTrackedText(ctx, parts.suffix, suffixX, suffixY, suffixTracking, "right");
    ctx.restore();
    boxes.push({
      id: "titleOccasion",
      x: suffixX - suffixW - 14,
      y: suffixY - suffixFontSize - 6,
      w: suffixW + 28,
      h: suffixFontSize + 18,
    });
    afterHeroY = suffixY + Math.round(suffixFontSize * 0.95);
  }

  // Tier 4: Tracked White Tagline (e.g. BREATHE . BALANCE . BLOOM)
  const rawSubtitle = draft.subtitle.trim();
  if (rawSubtitle && !hidden.subtitle) {
    const poetic = draft.editorialPoetic ?? ["warm", "festive", "family", "admissions", "welcome"].includes(style.id);
    const maxTagW = width - 148;
    let subFont = Math.round((isStory ? 30 : isLandscape ? 22 : 26) * subtitleScale);
    const stack = poetic ? font.bodyStack : '"Poppins", sans-serif';
    let lines: string[] = [];
    for (;;) {
      ctx.font = `${poetic ? "italic 500" : "600"} ${subFont}px ${stack}`;
      lines = rawSubtitle.split("\n").flatMap(line => wrapText(ctx, poetic ? line : line.toUpperCase(), maxTagW, 3));
      if ((lines.length <= 3 && lines.every(line => ctx.measureText(line).width <= maxTagW)) || subFont <= 12) break;
      subFont--;
    }
    const tagX = (alignedLeft ? 74 : centerX) + subtitleShift.dx;
    const tagY = afterHeroY + subtitleShift.dy;
    ctx.save();
    ctx.textAlign = alignedLeft ? "left" : "center";
    ctx.fillStyle = draft.subtitleColor?.trim() || style.ink;
    ctx.shadowColor = light ? "transparent" : "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 10;
    lines.forEach((line, index) => ctx.fillText(line, tagX, tagY + index * subFont * 1.35, maxTagW));
    ctx.restore();
    boxes.push({ id: "subtitle", x: alignedLeft ? tagX - 14 : tagX - maxTagW / 2 - 14,
      y: tagY - subFont - 6, w: maxTagW + 28, h: Math.max(1, lines.length) * subFont * 1.35 + 18 });
  }

  // Greeting remains a separate selectable, movable and resizable object.
  const greeting = editorialGreeting(draft.greeting);
  if (greeting && !hidden.greeting) {
    const shift = computeSegmentShift(draft.segmentOffsets?.greeting, width, ctx.canvas.height);
    const size = Math.round((isLandscape ? 22 : 26) * clampTextScale(draft.greetingScale));
    const x = centerX + shift.dx;
    const y = (achievement ? height * 0.84 : height * 0.78) + shift.dy;
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `600 ${size}px ${font.bodyStack}`;
    ctx.fillStyle = draft.greetingColor?.trim() || style.ink;
    ctx.shadowColor = light ? "transparent" : "#000000";
    ctx.shadowBlur = 12;
    const pillars = style.id === "values" ? greeting.split("|").map(item => item.trim()).filter(Boolean) : [];
    const lines = pillars.length > 1 && pillars.length <= 4 ? [greeting] : wrapText(ctx, greeting, width - 148, 3);
    if (pillars.length > 1 && pillars.length <= 4) {
      const slot = (width - 148) / pillars.length;
      pillars.forEach((text, index) => {
        const px = x - (width - 148) / 2 + slot * (index + .5);
        ctx.fillStyle = draft.greetingColor?.trim() || style.accent;
        ctx.fillText("✦", px, y - size * 1.4, slot - 16);
        ctx.fillStyle = draft.greetingColor?.trim() || style.ink;
        ctx.fillText(text, px, y, slot - 16);
      });
    } else {
    lines.forEach((line, index) => ctx.fillText(line, x, y + index * size * 1.35, width - 148));
    }
    if (draft.editorialFlourish && greeting.toUpperCase() === "HAPPY" && parts.prefix !== "HAPPY") {
      const half = ctx.measureText(greeting).width / 2;
      ctx.strokeStyle = draft.greetingColor?.trim() || style.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const d of [-1, 1]) { ctx.moveTo(x + d * (half + 18), y - size * .35); ctx.lineTo(x + d * (half + 70), y - size * .35); }
      ctx.stroke();
    }
    ctx.restore();
    boxes.push({ id: "greeting", x: x - (width - 120) / 2, y: y - (pillars.length > 1 ? size * 2.5 : size) - 8, w: width - 120, h: lines.length * size * 1.35 + 18 });
  }

  // Optional event schedule strip (only when explicitly enabled)
  const metaParts = resolveBannerEventMeta(draft);
  if (metaParts.length > 0 && !hidden.eventMeta) {
    const metaText = metaParts.join("  •  ");
    const metaFontSize = Math.round((isLandscape ? 18 : 19) * eventMetaScale);
    const metaBoxH = Math.max(38, metaFontSize + 22);
    const metaY = height - (hidden.footer ? 42 : 76) + metaShift.dy;
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(5, 10, 44, 0.65)";
    drawRoundedRect(ctx, 56 + metaShift.dx, metaY - metaBoxH * 0.58, width - 112, metaBoxH, 12);
    ctx.fill();
    ctx.fillStyle = "#FDF1A9";
    ctx.font = `600 ${metaFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX + metaShift.dx, metaY + 4, width - 140);
    ctx.restore();
    boxes.push({
      id: "eventMeta",
      x: 50 + metaShift.dx,
      y: metaY - metaBoxH * 0.58 - 6,
      w: width - 100,
      h: metaBoxH + 12,
    });
  }

  // Subtle sleek bottom vignette contact strip (preserves photo subjects while keeping school contact)
  if (!hidden.footer) {
    const bottomScrim = ctx.createLinearGradient(0, height - 76, 0, height);
    bottomScrim.addColorStop(0, "rgba(5, 10, 44, 0)");
    bottomScrim.addColorStop(1, "rgba(5, 10, 44, 0.82)");
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, height - 76, width, 76);

    const contactFontSize = Math.round((isStory ? 19 : isLandscape ? 17 : 17) * footerScale);
    const footerX = centerX + footerShift.dx;
    const footerY = height - 22 + footerShift.dy;
    const customContact = draft.footerContactText?.trim();
    let contactW = 0;
    if (customContact !== undefined) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 ${contactFontSize}px system-ui, -apple-system, sans-serif`;
      contactW = customContact ? ctx.measureText(customContact).width : 0;
      if (customContact) ctx.fillText(customContact, footerX, footerY, width - 80);
      ctx.restore();
    } else {
      const rendered = draw3DContactStrip(ctx, footerX, footerY, width - 72, contactFontSize, "#ffffff");
      contactW = rendered.width;
    }
    if (contactW > 0) {
      const boxW = Math.min(width - 60, contactW + 40);
      boxes.push({
        id: "footer",
        x: footerX - boxW / 2,
        y: footerY - contactFontSize - 6,
        w: boxW,
        h: contactFontSize + 18,
      });
    }
  }

  drawDecorativeLines(ctx, resolveBannerLines(draft), theme, width, height, boxes);
}

export async function downloadCelebrationBannerPng(
  draft: BannerCanvasDraft,
  formatId: BannerFormatId,
): Promise<void> {
  const canvas = document.createElement("canvas");
  await renderCelebrationBanner(canvas, draft, formatId);
  const slug =
    (draft.title || "celebration")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "celebration";
  const link = document.createElement("a");
  link.download = `nethaji-vidhyalayam-${slug}-${formatId}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
function drawDateBadge(ctx: CanvasRenderingContext2D, draft: BannerCanvasDraft, width: number, height: number, boxes: BannerSegmentBox[]) {
  const label = parseBadgeDate(draft.eventDate);
  if (!label || draft.showDateBadge === false || draft.hiddenSegments?.dateBadge) return;
  const scale = clampTextScale(draft.dateBadgeScale);
  const base = Math.min(width / 1080, height / 1080);
  const unit = base * scale * 0.8;
  if (draft.posterLayout === "editorial" && draft.editorialDateStamp) {
    const shift = computeSegmentShift(draft.segmentOffsets?.dateBadge, width, ctx.canvas.height);
    const size = 24 * unit;
    const x = 40 * base + shift.dx, y = 170 * base + shift.dy;
    const text = `${label.month.toUpperCase()} ${label.day}${label.suffix.toUpperCase()}`;
    ctx.save(); ctx.font = `700 ${size}px system-ui, sans-serif`;
    ctx.fillStyle = draft.dateBadgeDayColor || resolveEditorialStyle(draft.editorialStyle).accent;
    const w = drawTrackedText(ctx, text, x, y, size * .16, "left");
    ctx.restore(); boxes.push({id: "dateBadge", x: x - 8, y: y - size - 8, w: w + 16, h: size + 20});
    return;
  }
  const w = 150 * unit, h = 172 * unit;
  const shift = computeSegmentShift(draft.segmentOffsets?.dateBadge, width, ctx.canvas.height);
  const x = width - 32 * base - w + shift.dx, y = 30 * base + shift.dy;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(unit, unit);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = draft.dateBadgeBackground || DATE_BADGE_COLORS.background;
  drawRoundedRect(ctx, 0, 0, 150, 172, 14);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = DATE_BADGE_COLORS.border;
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = draft.dateBadgeDayColor || DATE_BADGE_COLORS.day;
  ctx.textAlign = "center";
  ctx.font = "800 57px system-ui, sans-serif";
  ctx.fillText(String(label.day), label.day < 10 ? 64 : 61, 83);
  ctx.textAlign = "left";
  ctx.font = "700 25px system-ui, sans-serif";
  ctx.fillText(label.suffix, label.day < 10 ? 87 : 103, 58);
  ctx.fillStyle = DATE_BADGE_COLORS.month;
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label.month, 75, 130, 134);
  ctx.restore();
  boxes.push({ id: "dateBadge", x, y, w, h });
}
