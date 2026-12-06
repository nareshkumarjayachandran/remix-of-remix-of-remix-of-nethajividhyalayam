export function wrapText(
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
  ctx: CanvasRenderingContext2D,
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

