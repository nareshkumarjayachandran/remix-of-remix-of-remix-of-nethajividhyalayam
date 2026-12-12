import { dateBadgeSvg } from './dateBadge.ts';
import { layoutBannerTitle, wrapText, type BannerTextContext } from './bannerTitle.ts';
import { Resvg, initWasm } from 'npm:@resvg/resvg-wasm@2.6.2';
import opentype from 'npm:opentype.js@1.3.4';
import jpeg from 'npm:jpeg-js@0.4.4';
import { emblemBase64, posterFontBase64 } from './posterAssets.ts';

let initialized: Promise<void> | undefined;
const bytes = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c] ?? c));
const fontBytes = bytes(posterFontBase64);
const font = opentype.parse(fontBytes.buffer);
// The Studio's title helper needs only font assignment and measured text width.
// Use the bundled font's actual advances in the unattended renderer, not character counts.
function measuringContext(): BannerTextContext {
  return {
    font: '700 72px Noto Sans',
    measureText(text: string) {
      const size = Number(this.font.match(/([\d.]+)px/)?.[1] ?? 72);
      return { width: font.getAdvanceWidth(text, size) };
    },
  };
}

/** Studio-style square composition; no browser, AI call, storage or publishing side effects. */
export function dailyPosterSvg(photoBase64: string | null, title: string, subtitle: string, date: string, additional: string[] = [], greeting = ''): string {
  const ctx = measuringContext();
  const titles = layoutBannerTitle(ctx, title || 'School Celebration', 72, '700 ', 'Noto Sans', 910, 2);
  let cursorY = 406;
  const fittedText = (text: string, y: number, size: number, color = '#ffffff', maxWidth = 940) => {
    ctx.font = `700 ${size}px Noto Sans`;
    const width = ctx.measureText(text).width;
    const fit = width > maxWidth ? ` textLength="${maxWidth}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="540" y="${y}" font-size="${size}" fill="${color}"${fit}>${escape(text)}</text>`;
  };
  const titleSvg = titles.map(line => {
    const svg = fittedText(line.text, cursorY, line.fontSize);
    cursorY += line.fontSize * 1.15;
    return svg;
  }).join('');
  let subtitleSvg = '';
  if (subtitle.trim()) {
    ctx.font = '700 26px Noto Sans';
    const pillW = Math.min(ctx.measureText(subtitle.trim()).width + 64, 920);
    const pillY = cursorY - 16;
    subtitleSvg = `<rect x="${540 - pillW / 2}" y="${pillY}" width="${pillW}" height="52" rx="26" fill="#ff943d"/>${fittedText(subtitle.trim(), pillY + 35, 26, '#172c3f', 880)}`;
    cursorY = pillY + 106;
  } else cursorY += 20;

  // Additional occasions remain in the greeting flow, never orphaned at a fixed footer position.
  const body = [greeting.trim(), additional.length ? `Also today: ${additional.join(' • ')}` : ''].filter(Boolean).join(' ');
  const bodySize = 28;
  ctx.font = `400 ${bodySize}px Noto Sans`;
  const bodyLines = wrapText(ctx, body, 890, 4);
  const bodySvg = bodyLines.map(line => {
    const svg = fittedText(line, cursorY, bodySize, '#dce8ee', 920);
    cursorY += bodySize * 1.42;
    return svg;
  }).join('');
  const background = photoBase64
    ? `<image href="data:image/jpeg;base64,${photoBase64}" width="1080" height="1080" preserveAspectRatio="xMidYMid meet"/><rect width="1080" height="1080" fill="url(#photoShade)"/>`
    : `<rect width="1080" height="1080" fill="url(#studioBg)"/><rect width="1080" height="1080" fill="url(#glow)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#163449"/><stop offset="1" stop-color="#18563c"/></linearGradient>
    <radialGradient id="glow" cx="50%" cy="44%" r="65%"><stop stop-color="#ffffff" stop-opacity="0.14"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <linearGradient id="photoShade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#081a29" stop-opacity="0.88"/><stop offset="0.7" stop-color="#081a29" stop-opacity="0.42"/><stop offset="1" stop-color="#081a29" stop-opacity="0.88"/></linearGradient>
    <clipPath id="emblem"><circle cx="540" cy="150" r="66"/></clipPath>
  </defs>
  <rect width="1080" height="1080" fill="#163449"/>${background}
  <rect x="38" y="38" width="1004" height="1004" rx="24" fill="none" stroke="#d4ad59" stroke-width="4"/>
  <rect x="50" y="50" width="980" height="980" rx="18" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5"/>
  <circle cx="540" cy="150" r="72" fill="#ff943d"/>
  <image href="data:image/png;base64,${emblemBase64}" x="474" y="84" width="132" height="132" clip-path="url(#emblem)"/>
  <g font-family="Noto Sans" font-weight="700" text-anchor="middle">
    ${fittedText('NETHAJI VIDHYALAYAM', 260, 34)}
    ${fittedText('NURSERY AND PRIMARY SCHOOL', 291, 20, '#ff943d')}
    ${titleSvg}${subtitleSvg}${bodySvg}
    ${fittedText('+91 9841594945 / +91 6380967675', 952, 21)}
    ${fittedText('nethajividhyalayam@gmail.com • www.nethajividhyalayam.org', 983, 20)}
    ${fittedText('5/325, Rajiv Nagar, S.Kolathur Main Road, S.Kolathur,', 1008, 16, '#dce8ee')}
    ${fittedText('Kovilambakkam Post, Chennai – 600129', 1028, 16, '#dce8ee')}
  </g>${dateBadgeSvg(date)}
  </svg>`;
}

export async function renderDailyPoster(photoBase64: string | null, title: string, subtitle: string, date: string, additional: string[] = [], greeting = ''): Promise<Uint8Array> {
  if (!initialized) initialized = initWasm(fetch('https://cdn.jsdelivr.net/npm/@resvg/resvg-wasm@2.6.2/index_bg.wasm'));
  await initialized;
  const renderer = new Resvg(dailyPosterSvg(photoBase64, title, subtitle, date, additional, greeting), { font: { fontBuffers: [fontBytes], defaultFontFamily: 'Noto Sans' } });
  const rendered = renderer.render();
  try { return jpeg.encode({ data: rendered.pixels, width: rendered.width, height: rendered.height }, 90).data; }
  finally { rendered.free(); renderer.free(); }
}
