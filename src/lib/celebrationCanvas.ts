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
    "themeId" | "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location"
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

export async function downloadCelebrationBannerPng(
  draft: Pick<
    CelebrationDraft,
    "themeId" | "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location"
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