import {
  BANNER_FORMATS,
  getThemeById,
  SCHOOL_BRAND,
  type BannerFormatId,
  type CelebrationDraft,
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

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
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
    const word = words[i]!;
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
  draft: Pick<
    CelebrationDraft,
    "themeId" | "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location" | "backgroundImageUrl"
  >,
  formatId: BannerFormatId,
): Promise<void> {
  const format = BANNER_FORMATS.find((f) => f.id === formatId) ?? BANNER_FORMATS[0]!;
  const theme = getThemeById(draft.themeId);
  const { width, height } = format;
  const isStory = formatId === "story";
  const isLandscape = formatId === "landscape";

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const photoUrl = draft.backgroundImageUrl?.trim();
  if (photoUrl) {
    const bgPhoto = await loadImage(photoUrl);
    if (bgPhoto) {
      await renderPhotoPosterLayout(ctx, bgPhoto, draft, theme, width, height, isStory, isLandscape);
      return;
    }
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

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
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, margin, margin, width - margin * 2, height - margin * 2, 24);
  ctx.stroke();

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
  const emblem = await loadSchoolEmblem();
  const emblemSize = isStory ? 168 : isLandscape ? 116 : 132;
  const emblemY = isStory ? 130 : isLandscape ? 72 : 84;
  const centerX = width / 2;

  if (emblem) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, emblemY + emblemSize / 2, emblemSize / 2 + 6, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, emblemY + emblemSize / 2, emblemSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(emblem, centerX - emblemSize / 2, emblemY, emblemSize, emblemSize);
    ctx.restore();
  }

  ctx.textAlign = "center";
  const schoolTitleY = emblemY + emblemSize + (isStory ? 56 : isLandscape ? 38 : 44);
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${isLandscape ? 32 : 34}px Georgia, "Times New Roman", serif`;
  ctx.fillText(SCHOOL_BRAND.name, centerX, schoolTitleY);

  ctx.fillStyle = theme.accent;
  ctx.font = `600 ${isLandscape ? 18 : 20}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(SCHOOL_BRAND.subname, centerX, schoolTitleY + 30);

  // Decorative divider
  const divY = schoolTitleY + (isStory ? 66 : 48);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 160, divY);
  ctx.lineTo(centerX + 160, divY);
  ctx.stroke();

  // Main Celebration Title
  const titleFontSize = isStory ? 84 : isLandscape ? 66 : 72;
  ctx.font = `700 ${titleFontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = theme.textPrimary;
  const titleLines = wrapText(ctx, draft.title || "School Celebration", width - 170, 2);
  let cursorY = divY + (isStory ? 135 : isLandscape ? 82 : 98);
  for (const line of titleLines) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += titleFontSize * 1.15;
  }

  // Subtitle badge
  if (draft.subtitle.trim()) {
    const subFont = isStory ? 30 : isLandscape ? 24 : 26;
    ctx.font = `700 ${subFont}px system-ui, -apple-system, sans-serif`;
    const textW = Math.min(ctx.measureText(draft.subtitle.trim()).width + 64, width - 160);
    const pillH = subFont + 26;
    const pillY = cursorY - (isLandscape ? 22 : 16);
    ctx.fillStyle = theme.pillBg;
    drawRoundedRect(ctx, centerX - textW / 2, pillY, textW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.fillText(draft.subtitle.trim(), centerX, pillY + pillH * 0.68, width - 200);
    cursorY = pillY + pillH + (isStory ? 82 : isLandscape ? 46 : 54);
  } else {
    cursorY += 20;
  }

  // Greeting paragraph
  const greetFont = isStory ? 34 : isLandscape ? 25 : 28;
  ctx.font = `400 ${greetFont}px system-ui, -apple-system, sans-serif`;
  ctx.fillStyle = theme.textSecondary;
  const greetLines = wrapText(ctx, draft.greeting, width - 190, isStory ? 5 : 3);
  for (const line of greetLines) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += greetFont * 1.42;
  }

  // Event schedule strip
  const metaParts = [draft.eventDate, draft.eventTime, draft.location]
    .map((v) => v.trim())
    .filter(Boolean);
  if (metaParts.length > 0) {
    const metaText = metaParts.join("  •  ");
    const metaY = isStory ? height - 340 : isLandscape ? height - 168 : height - 196;
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    drawRoundedRect(ctx, margin + 44, metaY - 34, width - (margin + 44) * 2, 58, 14);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${isLandscape ? 21 : 22}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(metaText, centerX, metaY + 3, width - (margin + 68) * 2);
  }

  // Footer band with official school NAP
  const footerY = height - (isStory ? 168 : isLandscape ? 92 : 108);
  ctx.fillStyle = theme.textPrimary;
  ctx.font = `600 ${isLandscape ? 19 : 20}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(`${SCHOOL_BRAND.phones}   |   ${SCHOOL_BRAND.website}`, centerX, footerY);

  ctx.fillStyle = theme.textSecondary;
  ctx.font = `400 ${isLandscape ? 16 : 17}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(SCHOOL_BRAND.address, centerX, footerY + 28, width - 140);
}

async function renderPhotoPosterLayout(
  ctx: CanvasRenderingContext2D,
  bgPhoto: HTMLImageElement,
  draft: Pick<CelebrationDraft, "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location">,
  theme: ReturnType<typeof getThemeById>,
  width: number,
  height: number,
  isStory: boolean,
  isLandscape: boolean,
) {
  const centerX = width / 2;
  const footerHeight = isStory ? 210 : isLandscape ? 124 : 146;

  // Full-bleed photo behind the poster
  drawImageCover(ctx, bgPhoto, 0, 0, width, height - footerHeight + 36);

  // Top dark-to-clear gradient scrim so emblem & headline pop like Instagram posters
  const topScrim = ctx.createLinearGradient(0, 0, 0, height * (isStory ? 0.38 : 0.44));
  topScrim.addColorStop(0, "rgba(12, 20, 36, 0.84)");
  topScrim.addColorStop(0.62, "rgba(12, 20, 36, 0.48)");
  topScrim.addColorStop(1, "rgba(12, 20, 36, 0)");
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, height * (isStory ? 0.38 : 0.44));

  // Bottom transition scrim above the solid branded footer strip
  const bottomScrimTop = height - footerHeight - (isStory ? 220 : isLandscape ? 120 : 155);
  const bottomScrim = ctx.createLinearGradient(0, bottomScrimTop, 0, height - footerHeight);
  bottomScrim.addColorStop(0, "rgba(12, 20, 36, 0)");
  bottomScrim.addColorStop(1, "rgba(12, 20, 36, 0.82)");
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, bottomScrimTop, width, height - footerHeight - bottomScrimTop);

  // Subtle inner framing line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 18);
  ctx.stroke();

  // Top School Emblem badge (centered)
  const emblem = await loadSchoolEmblem();
  const emblemSize = isStory ? 132 : isLandscape ? 88 : 104;
  const emblemY = isStory ? 56 : isLandscape ? 30 : 38;
  if (emblem) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(centerX, emblemY + emblemSize / 2, emblemSize / 2 + 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, emblemY + emblemSize / 2, emblemSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(emblem, centerX - emblemSize / 2, emblemY, emblemSize, emblemSize);
    ctx.restore();
  }

  // High-impact display headline
  ctx.textAlign = "center";
  const titleFontSize = isStory ? 84 : isLandscape ? 62 : 70;
  ctx.font = `800 ${titleFontSize}px Georgia, "Times New Roman", serif`;
  const titleLines = wrapText(ctx, (draft.title || "School Celebration").toUpperCase(), width - 120, 2);
  let cursorY = emblemY + emblemSize + (isStory ? 96 : isLandscape ? 64 : 74);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  titleLines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? "#ffffff" : theme.accent;
    ctx.fillText(line, centerX, cursorY, width - 100);
    cursorY += titleFontSize * 1.1;
  });
  ctx.restore();

  // Subtitle accent pill
  if (draft.subtitle.trim()) {
    const subFont = isStory ? 28 : isLandscape ? 21 : 24;
    ctx.font = `700 ${subFont}px system-ui, -apple-system, sans-serif`;
    const textW = Math.min(ctx.measureText(draft.subtitle.trim()).width + 52, width - 120);
    const pillH = subFont + 22;
    const pillY = cursorY - (isLandscape ? 26 : 22);
    ctx.fillStyle = theme.pillBg;
    drawRoundedRect(ctx, centerX - textW / 2, pillY, textW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.fillText(draft.subtitle.trim(), centerX, pillY + pillH * 0.68, width - 150);
  }

  // Short greeting line above the footer strip
  const greetFont = isStory ? 30 : isLandscape ? 21 : 24;
  ctx.font = `600 ${greetFont}px system-ui, -apple-system, sans-serif`;
  const greetLines = wrapText(ctx, draft.greeting, width - 130, 2);
  let greetY = height - footerHeight - (greetLines.length > 1 ? greetFont * 1.85 : greetFont * 0.9) - 10;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#ffffff";
  for (const line of greetLines) {
    ctx.fillText(line, centerX, greetY, width - 120);
    greetY += greetFont * 1.32;
  }
  ctx.restore();

  // Solid branded school contact footer band (matches Instagram sample strips)
  const footerTop = height - footerHeight;
  const footerGrad = ctx.createLinearGradient(0, footerTop, width, height);
  footerGrad.addColorStop(0, theme.bgStart);
  footerGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, footerTop, width, footerHeight);

  // Gold/saffron top accent rule on footer
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, footerTop, width, 6);

  // School Name + NAP inside footer
  ctx.fillStyle = theme.accent;
  ctx.font = `800 ${isStory ? 30 : isLandscape ? 23 : 26}px Georgia, "Times New Roman", serif`;
  ctx.fillText(`${SCHOOL_BRAND.name}  •  ${SCHOOL_BRAND.subname}`, centerX, footerTop + (isStory ? 54 : isLandscape ? 38 : 44), width - 80);

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${isStory ? 24 : isLandscape ? 19 : 21}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(`📞 ${SCHOOL_BRAND.phones}   |   🌐 ${SCHOOL_BRAND.website}`, centerX, footerTop + (isStory ? 104 : isLandscape ? 70 : 82), width - 80);

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = `500 ${isStory ? 20 : isLandscape ? 16 : 17}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(SCHOOL_BRAND.address, centerX, footerTop + (isStory ? 148 : isLandscape ? 100 : 116), width - 90);
}

export async function downloadCelebrationBannerPng(
  draft: Pick<
    CelebrationDraft,
    "themeId" | "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location" | "backgroundImageUrl"
  >,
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