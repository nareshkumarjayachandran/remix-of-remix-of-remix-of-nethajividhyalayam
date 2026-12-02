export type SocialPlatform = "facebook" | "instagram";
export type SocialLanguage = "en" | "ta" | "bilingual";

export interface DirectMetaConfig {
  token: string;
  facebookPageId: string;
  instagramAccountId: string;
  facebookReady: boolean;
  instagramReady: boolean;
  anyReady: boolean;
}

export function isValidMetaNumericId(value: string): boolean {
  return /^[0-9]{5,30}$/.test(value.trim());
}

export function resolveDirectMetaConfig(env: { token?: string; facebookPageId?: string; instagramAccountId?: string }): DirectMetaConfig {
  const token = (env.token ?? "").trim();
  const facebookPageId = (env.facebookPageId ?? "").trim();
  const instagramAccountId = (env.instagramAccountId ?? "").trim();
  const hasToken = token.length >= 20 && !/\s/.test(token);
  const facebookReady = hasToken && isValidMetaNumericId(facebookPageId);
  const instagramReady = hasToken && isValidMetaNumericId(instagramAccountId);
  return { token, facebookPageId, instagramAccountId, facebookReady, instagramReady, anyReady: facebookReady || instagramReady };
}

export function buildMetaErrorSummary(status: number, rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody) as { error?: { message?: unknown; code?: unknown } };
    const msg = typeof parsed?.error?.message === "string" ? parsed.error.message.replace(/https?:\/\/\S+/gi, "[url]").trim() : "";
    const code = typeof parsed?.error?.code === "number" ? ` (code ${parsed.error.code})` : "";
    if (msg) return `${msg.slice(0, 160)}${code}`;
  } catch { /* fall through */ }
  return `Meta API returned HTTP ${status}`;
}

export function isAllowedCelebrationWebhook(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (/^hook\.(?:[a-z0-9-]+\.)?make\.com$/.test(url.hostname) || url.hostname === "hooks.zapier.com") &&
      url.pathname.length > 1;
  } catch { return false; }
}

export function socialCaption(en: string, ta: string, language: SocialLanguage): string {
  return language === "en" ? en.trim() : language === "ta" ? ta.trim() : [en.trim(), ta.trim()].filter(Boolean).join("\n\n");
}

export function validateSocialSelection(platforms: string[], caption: string): string | null {
  if (!platforms.length || platforms.some(p => p !== "facebook" && p !== "instagram") || new Set(platforms).size !== platforms.length) return "Select Facebook, Instagram, or both.";
  if (!caption.trim()) return "Add a caption for the selected language.";
  if (platforms.includes("instagram") && [...caption].length > 2200) return "Instagram captions must be 2,200 characters or fewer. Shorten the caption or select one language.";
  if ([...caption].length > 10000) return "The caption is too long.";
  return null;
}

export function hasCelebrationStaffRole(roles: string[]): boolean {
  return roles.includes("admin") || roles.includes("staff");
}