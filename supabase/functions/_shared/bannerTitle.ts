/** Minimal measuring surface shared by browser canvas and unattended font metrics. */
export interface BannerTextContext {
  font: string;
  measureText(text: string): { width: number };
}

export function wrapText(
  ctx: BannerTextContext,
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

export function splitBannerTitle(title: string): { primary: string; secondary: string } {
  const text = title.trim();
  const separator = /\s*[—–]\s*|\s+-\s+/.exec(text);
  if (!separator) return { primary: text, secondary: "" };
  const primary = text.slice(0, separator.index).trim();
  const secondary = text.slice(separator.index + separator[0].length).trim();
  if (!primary || !secondary) return { primary: text, secondary: "" };
  return { primary, secondary: secondary.replace(/\s*[—–]\s*|\s+-\s+/g, " ").trim() };
}

export function layoutBannerTitle(
  ctx: BannerTextContext,
  title: string,
  fontSize: number,
  fontPrefix: string,
  fontStack: string,
  maxWidth: number,
  maxLines: number,
  occasionScale = 1,
): { text: string; fontSize: number; part: "primary" | "secondary" }[] {
  const { primary, secondary } = splitBannerTitle(title);
  const layout: { text: string; fontSize: number; part: "primary" | "secondary" }[] = [];
  for (const part of [
    { text: primary, fontSize, part: "primary" as const },
    { text: secondary, fontSize: Math.round(fontSize * 0.6 * occasionScale), part: "secondary" as const },
  ]) {
    if (!part.text) continue;
    ctx.font = `${fontPrefix}${part.fontSize}px ${fontStack}`;
    layout.push(
      ...wrapText(ctx, part.text, maxWidth, maxLines).map((text) => ({
        text,
        fontSize: part.fontSize,
        part: part.part,
      })),
    );
  }
  return layout;
}

const EDITORIAL_PREFIXES = new Set([
  "international",
  "world",
  "national",
  "happy",
  "annual",
  "global",
  "indian",
  "tamil",
  "grand",
  "all",
]);

const EDITORIAL_SUFFIXES = new Set([
  "day",
  "jayanti",
  "anniversary",
  "week",
  "month",
  "festival",
  "meet",
  "celebration",
  "ceremony",
  "utsav",
  "diwas",
  "eve",
]);

export interface EditorialTitleParts {
  prefix: string;
  hero: string;
  suffix: string;
}

export function parseEditorialTitle(title: string): EditorialTitleParts {
  const clean = title.trim();
  if (!clean) return { prefix: "", hero: "CELEBRATION", suffix: "" };

  const explicit = splitBannerTitle(clean);
  if (explicit.secondary) {
    return {
      prefix: "",
      hero: explicit.primary.toUpperCase(),
      suffix: explicit.secondary.toUpperCase(),
    };
  }

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return { prefix: "", hero: words[0]!.toUpperCase(), suffix: "" };
  }

  const firstLower = words[0]!.toLowerCase();
  const lastLower = words[words.length - 1]!.toLowerCase();

  if (words.length === 2) {
    if (EDITORIAL_PREFIXES.has(firstLower)) {
      return { prefix: words[0]!.toUpperCase(), hero: words[1]!.toUpperCase(), suffix: "" };
    }
    if (EDITORIAL_SUFFIXES.has(lastLower)) {
      return { prefix: "", hero: words[0]!.toUpperCase(), suffix: words[1]!.toUpperCase() };
    }
    return { prefix: "", hero: clean.toUpperCase(), suffix: "" };
  }

  const hasPrefix = EDITORIAL_PREFIXES.has(firstLower);
  const hasSuffix = EDITORIAL_SUFFIXES.has(lastLower);

  if (hasPrefix && hasSuffix) {
    return {
      prefix: words[0]!.toUpperCase(),
      hero: words.slice(1, -1).join(" ").toUpperCase(),
      suffix: words[words.length - 1]!.toUpperCase(),
    };
  }
  if (hasPrefix) {
    return {
      prefix: words[0]!.toUpperCase(),
      hero: words.slice(1).join(" ").toUpperCase(),
      suffix: "",
    };
  }
  if (hasSuffix) {
    return {
      prefix: "",
      hero: words.slice(0, -1).join(" ").toUpperCase(),
      suffix: words[words.length - 1]!.toUpperCase(),
    };
  }

  return { prefix: "", hero: clean.toUpperCase(), suffix: "" };
}

