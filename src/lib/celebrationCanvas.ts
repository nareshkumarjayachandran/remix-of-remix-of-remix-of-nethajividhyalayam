import { ensureBannerFontLoaded } from "./bannerFonts";
import {
  BANNER_FORMATS,
  BANNER_FONTS,
  resolveCelebrationTheme,
  SCHOOL_BRAND,
  type BannerFontId,
  type BannerFormatId,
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
  | "title"
  | "subtitle"
  | "greeting"
  | "eventDate"
  | "eventTime"
  | "location"
  | "showEventDetails"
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
  | "subtitleScale"
  | "greetingScale"
  | "segmentOffsets"
>;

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0] ?? "";

  for (let i = 1; i < words.length; i++) {
    const word = words[i] ?? "";
    const test = `${current} ${word}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        lines.push(rest);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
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
): Promise<void> {
  const format = BANNER_FORMATS.find((f) => f.id === formatId) ?? BANNER_FORMATS[0];
  if (!format) return;
  const theme = resolveCelebrationTheme(draft.themeId, draft.customTheme);
  const isCustom3D = draft.themeId === "custom-3d";
  const font = resolveBannerFont(draft.fontFamily);
  const { width, height } = format;
  const isStory = formatId === "story";
  const isLandscape = formatId === "landscape";

  const photoUrl = draft.backgroundImageUrl?.trim();
  const [bgPhoto, emblem] = await Promise.all([
    photoUrl ? loadImage(photoUrl) : Promise.resolve(null),
    loadSchoolEmblem(),
    ensureBannerFontLoaded(font),
  ]);
  if (isCancelled?.()) return;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  if (bgPhoto) {
    renderPhotoPosterLayout(ctx, bgPhoto, emblem, draft, theme, isCustom3D, width, height, isStory, isLandscape);
    return;
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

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
    ctx.fillRect(0, 0, width, height);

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
    ctx.fillRect(0, 0, width, height);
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
  ctx.fillRect(0, 0, width, height);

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
  const titleFontPrefix = font.titleStyle === "italic" ? "italic " : "";
  const emblemSize = Math.round((isStory ? 168 : isLandscape ? 116 : 132) * logoScale);
  const centerX = width / 2;
  const logoShift = computeSegmentShift(draft.segmentOffsets?.logo, width, height);
  const titleShift = computeSegmentShift(draft.segmentOffsets?.title, width, height);
  const subtitleShift = computeSegmentShift(draft.segmentOffsets?.subtitle, width, height);
  const greetingShift = computeSegmentShift(draft.segmentOffsets?.greeting, width, height);
  const metaShift = computeSegmentShift(draft.segmentOffsets?.eventMeta, width, height);
  const footerShift = computeSegmentShift(draft.segmentOffsets?.footer, width, height);

  const emblemY = (isStory ? 130 : isLandscape ? 72 : 84) + logoShift.dy;
  const emblemX = centerX + logoShift.dx;

  if (emblem) {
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
  }

  ctx.textAlign = "center";
  const schoolName = (draft.schoolNameText ?? SCHOOL_BRAND.name).trim();
  const schoolSubname = (draft.schoolSubnameText ?? SCHOOL_BRAND.subname).trim();
  const baseEmblemBottom = (isStory ? 130 : isLandscape ? 72 : 84) + emblemSize;
  const schoolTitleY = baseEmblemBottom + (isStory ? 56 : isLandscape ? 38 : 44);
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${isLandscape ? 32 : 34}px Georgia, "Times New Roman", serif`;
  if (schoolName) ctx.fillText(schoolName, centerX, schoolTitleY);

  ctx.fillStyle = theme.accent;
  ctx.font = `600 ${isLandscape ? 18 : 20}px system-ui, -apple-system, sans-serif`;
  if (schoolSubname) ctx.fillText(schoolSubname, centerX, schoolTitleY + 30);

  // Decorative divider
  const divY = schoolTitleY + (isStory ? 66 : 48);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 160, divY);
  ctx.lineTo(centerX + 160, divY);
  ctx.stroke();

  // Main Celebration Title
  const titleScale = clampTextScale(draft.titleScale);
  const subtitleScale = clampTextScale(draft.subtitleScale);
  const greetingScale = clampTextScale(draft.greetingScale);
  const titleFontSize = Math.round((isStory ? 84 : isLandscape ? 66 : 72) * titleScale);
  ctx.font = `${titleFontPrefix}700 ${titleFontSize}px ${font.titleStack}`;
  ctx.fillStyle = draft.titleColor?.trim() || theme.textPrimary;
  const titleLines = wrapText(ctx, draft.title || "School Celebration", width - 170, titleScale > 1.15 ? 3 : 2);
  let cursorY = divY + (isStory ? 135 : isLandscape ? 82 : 98);
  ctx.save();
  if (isCustom3D) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
  }
  for (const line of titleLines) {
    ctx.fillText(line, centerX + titleShift.dx, cursorY + titleShift.dy, width - 140);
    cursorY += titleFontSize * 1.15;
  }
  ctx.restore();

  // Subtitle badge
  if (draft.subtitle.trim()) {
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
    cursorY = pillY + pillH + (isStory ? 82 : isLandscape ? 46 : 54);
  } else {
    cursorY += 20;
  }

  // Greeting paragraph
  const greetFont = Math.round((isStory ? 34 : isLandscape ? 25 : 28) * greetingScale);
  ctx.font = `400 ${greetFont}px ${font.bodyStack}`;
  ctx.fillStyle = draft.greetingColor?.trim() || theme.textSecondary;
  const greetLines = wrapText(ctx, draft.greeting, width - 190, isStory ? 5 : 3);
  for (const line of greetLines) {
    ctx.fillText(line, centerX + greetingShift.dx, cursorY + greetingShift.dy, width - 160);
    cursorY += greetFont * 1.42;
  }

  // Event schedule strip
  const metaParts = resolveBannerEventMeta(draft);
  if (metaParts.length > 0) {
    const metaText = metaParts.join("  •  ");
    const metaY = (isStory ? height - 340 : isLandscape ? height - 168 : height - 196) + metaShift.dy;
    const metaBoxX = margin + 44 + metaShift.dx;
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    drawRoundedRect(ctx, metaBoxX, metaY - 34, width - (margin + 44) * 2, 58, 14);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${isLandscape ? 21 : 22}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX + metaShift.dx, metaY + 3, width - (margin + 68) * 2);
  }

  // Footer band with official school NAP
  const footerContact = (draft.footerContactText ?? `${SCHOOL_BRAND.phones}   |   ${SCHOOL_BRAND.website}`).trim();
  const footerAddress = (draft.footerAddressText ?? SCHOOL_BRAND.address).trim();
  const footerY = height - (isStory ? 168 : isLandscape ? 92 : 108) + footerShift.dy;
  const footerX = centerX + footerShift.dx;
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `600 ${isLandscape ? 19 : 20}px system-ui, -apple-system, sans-serif`;
  if (footerContact) ctx.fillText(footerContact, footerX, footerY);

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `400 ${isLandscape ? 16 : 17}px system-ui, -apple-system, sans-serif`;
  if (footerAddress) ctx.fillText(footerAddress, footerX, footerY + 28, width - 140);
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
) {
  const centerX = width / 2;
  const footerHeight = isStory ? 210 : isLandscape ? 124 : 146;
  const logoShift = computeSegmentShift(draft.segmentOffsets?.logo, width, height);
  const titleShift = computeSegmentShift(draft.segmentOffsets?.title, width, height);
  const subtitleShift = computeSegmentShift(draft.segmentOffsets?.subtitle, width, height);
  const greetingShift = computeSegmentShift(draft.segmentOffsets?.greeting, width, height);
  const metaShift = computeSegmentShift(draft.segmentOffsets?.eventMeta, width, height);
  const footerShift = computeSegmentShift(draft.segmentOffsets?.footer, width, height);

  // Solid base behind the photo so transparent uploads never reveal prior artwork
  ctx.fillStyle = theme.bgStart;
  ctx.fillRect(0, 0, width, height);

  // Full-bleed photo behind the poster
  drawImageCover(
    ctx,
    bgPhoto,
    0,
    0,
    width,
    height - footerHeight,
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
  if (emblem) {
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
  }

  // High-impact display headline
  ctx.textAlign = "center";
  const titleScale = clampTextScale(draft.titleScale);
  const subtitleScale = clampTextScale(draft.subtitleScale);
  const greetingScale = clampTextScale(draft.greetingScale);
  const titleFontSize = Math.round((isStory ? 84 : isLandscape ? 62 : 70) * titleScale);
  ctx.font = `${titleFontPrefix}800 ${titleFontSize}px ${font.titleStack}`;
  const titleLines = wrapText(
    ctx,
    (draft.title || "School Celebration").toUpperCase(),
    width - 120,
    titleScale > 1.15 ? 3 : 2,
  );
  let cursorY = baseEmblemY + emblemSize + (isStory ? 96 : isLandscape ? 64 : 74);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  titleLines.forEach((line, idx) => {
    ctx.fillStyle = draft.titleColor?.trim() || (idx === 0 ? "#ffffff" : theme.accent);
    ctx.fillText(line, centerX + titleShift.dx, cursorY + titleShift.dy, width - 100);
    cursorY += titleFontSize * 1.1;
  });
  ctx.restore();

  // Subtitle accent pill
  if (draft.subtitle.trim()) {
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
  }

  // Short greeting line above the footer strip
  const greetFont = Math.round((isStory ? 30 : isLandscape ? 21 : 24) * greetingScale);
  ctx.font = `600 ${greetFont}px ${font.bodyStack}`;
  const greetLines = wrapText(ctx, draft.greeting, width - 130, 3);
  const greetBlockH = greetLines.length > 1 ? greetFont * (1.32 * (greetLines.length - 1) + 0.55) : greetFont * 0.9;
  const metaParts = resolveBannerEventMeta(draft);
  let greetY = height - footerHeight - greetBlockH - (metaParts.length > 0 ? 74 : 10);
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = draft.greetingColor?.trim() || "#ffffff";
  for (const line of greetLines) {
    ctx.fillText(line, centerX + greetingShift.dx, greetY + greetingShift.dy, width - 120);
    greetY += greetFont * 1.32;
  }
  ctx.restore();

  if (metaParts.length > 0) {
    const metaText = metaParts.join("  •  ");
    const metaY = height - footerHeight - 36 + metaShift.dy;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    drawRoundedRect(ctx, 52 + metaShift.dx, metaY - 26, width - 104, 46, 12);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${isLandscape ? 19 : 20}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX + metaShift.dx, metaY + 4, width - 130);
    ctx.restore();
  }

  // Solid branded school contact footer band (matches Instagram sample strips)
  const footerTop = height - footerHeight;
  const footerGrad = ctx.createLinearGradient(0, footerTop, width, height);
  footerGrad.addColorStop(0, theme.bgStart);
  footerGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, footerTop, width, footerHeight);

  if (isCustom3D) {
    const sheen = ctx.createLinearGradient(0, footerTop, 0, height);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.18)");
    sheen.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    sheen.addColorStop(1, "rgba(0, 0, 0, 0.22)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, footerTop, width, footerHeight);
  }

  // Gold/saffron top accent rule on footer
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, footerTop, width, 6);

  // School Name + NAP inside footer
  const schoolHeading = `${(draft.schoolNameText ?? SCHOOL_BRAND.name).trim()}  •  ${(draft.schoolSubnameText ?? SCHOOL_BRAND.subname).trim()}`.replace(/^\s*•\s*|\s*•\s*$/g, "");
  const footerContact = (draft.footerContactText ?? `📞 ${SCHOOL_BRAND.phones}   |   🌐 ${SCHOOL_BRAND.website}`).trim();
  const footerAddress = (draft.footerAddressText ?? SCHOOL_BRAND.address).trim();
  const footerX = centerX + footerShift.dx;
  const footerBaseY = footerTop + footerShift.dy;
  ctx.fillStyle = theme.accent;
  ctx.font = `800 ${isStory ? 30 : isLandscape ? 23 : 26}px Georgia, "Times New Roman", serif`;
  if (schoolHeading) ctx.fillText(schoolHeading, footerX, footerBaseY + (isStory ? 54 : isLandscape ? 38 : 44), width - 80);

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${isStory ? 24 : isLandscape ? 19 : 21}px system-ui, -apple-system, sans-serif`;
  if (footerContact) ctx.fillText(footerContact, footerX, footerBaseY + (isStory ? 104 : isLandscape ? 70 : 82), width - 80);

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = `500 ${isStory ? 20 : isLandscape ? 16 : 17}px system-ui, -apple-system, sans-serif`;
  if (footerAddress) ctx.fillText(footerAddress, footerX, footerBaseY + (isStory ? 148 : isLandscape ? 100 : 116), width - 90);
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