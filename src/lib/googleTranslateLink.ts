const GOOGLE_CODE: Record<string, string> = { he: "iw", zh: "zh-CN", fil: "tl" };
const MAX_TEXT = 5000;

/**
 * Builds an "Open in Google Translate" URL. Spaces are sent as %20 (not "+"), which phone browsers and
 * the Android app read more reliably. The Android app can still ignore the text, so callers also copy it.
 */
export function googleTranslateUrl(text: string, from: string, to: string): string {
  const sl = encodeURIComponent(GOOGLE_CODE[from] ?? from);
  const tl = encodeURIComponent(GOOGLE_CODE[to] ?? to);
  return `https://translate.google.com/?sl=${sl}&tl=${tl}&text=${encodeURIComponent(text.trim().slice(0, MAX_TEXT))}&op=translate`;
}
