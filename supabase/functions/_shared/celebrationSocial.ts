export type SocialPlatform = "facebook" | "instagram";
export type SocialLanguage = "en" | "ta" | "bilingual";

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