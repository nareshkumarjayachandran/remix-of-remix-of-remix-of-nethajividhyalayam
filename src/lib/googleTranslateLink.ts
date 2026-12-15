const GOOGLE_CODE: Record<string, string> = { he: "iw", zh: "zh-CN", fil: "tl" };
const MAX_TEXT = 5000;

/** Builds an "Open in Google Translate" URL (opens the Google Translate app on Android when installed). */
export function googleTranslateUrl(text: string, from: string, to: string): string {
  const params = new URLSearchParams({ sl: GOOGLE_CODE[from] ?? from, tl: GOOGLE_CODE[to] ?? to, text: text.trim().slice(0, MAX_TEXT), op: "translate" });
  return `https://translate.google.com/?${params.toString()}`;
}
