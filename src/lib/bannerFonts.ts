export type BannerFontCategory = "designing" | "cursive" | "photo";

export type BannerFontId =
  | "classic"
  | "modern"
  | "bold"
  | "elegant"
  | "cinzel"
  | "playfair"
  | "abril"
  | "bebas"
  | "oswald"
  | "barlow"
  | "great-vibes"
  | "dancing-script"
  | "pacifico"
  | "kalam"
  | "caveat"
  | "alex-brush"
  | "sacramento"
  | "montserrat"
  | "poppins"
  | "righteous"
  | "bangers"
  | "lobster"
  | "anton";

export interface BannerFontOption {
  id: BannerFontId;
  label: string;
  category: BannerFontCategory;
  titleStack: string;
  bodyStack: string;
  titleStyle?: "normal" | "italic";
  googleFamily?: string;
}

export const BANNER_FONT_GROUPS: { id: BannerFontCategory; label: string }[] = [
  { id: "designing", label: "Designing Fonts" },
  { id: "cursive", label: "Cursive Designing Fonts" },
  { id: "photo", label: "Photo Design Fonts" },
];

export const BANNER_FONTS: BannerFontOption[] = [
  // Designing Fonts
  {
    id: "classic",
    label: "Classic Serif",
    category: "designing",
    titleStack: 'Georgia, "Times New Roman", serif',
    bodyStack: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  {
    id: "cinzel",
    label: "Cinzel Royal",
    category: "designing",
    titleStack: '"Cinzel", Georgia, serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Cinzel:wght@600;700;800",
  },
  {
    id: "playfair",
    label: "Playfair Display",
    category: "designing",
    titleStack: '"Playfair Display", Georgia, serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Playfair+Display:wght@600;700;800",
  },
  {
    id: "abril",
    label: "Abril Fatface",
    category: "designing",
    titleStack: '"Abril Fatface", Georgia, serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Abril+Fatface",
  },
  {
    id: "bebas",
    label: "Bebas Neue",
    category: "designing",
    titleStack: '"Bebas Neue", Impact, sans-serif',
    bodyStack: '"Montserrat", system-ui, sans-serif',
    googleFamily: "Bebas+Neue",
  },
  {
    id: "oswald",
    label: "Oswald Display",
    category: "designing",
    titleStack: '"Oswald", "Trebuchet MS", sans-serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Oswald:wght@600;700",
  },
  {
    id: "barlow",
    label: "Barlow Condensed",
    category: "designing",
    titleStack: '"Barlow Condensed", "Trebuchet MS", sans-serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Barlow+Condensed:wght@700;800",
  },
  {
    id: "bold",
    label: "Bold Display",
    category: "designing",
    titleStack: '"Arial Black", Impact, "Trebuchet MS", sans-serif',
    bodyStack: '"Trebuchet MS", system-ui, sans-serif',
  },

  // Cursive Designing Fonts
  {
    id: "great-vibes",
    label: "Great Vibes",
    category: "cursive",
    titleStack: '"Great Vibes", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Great+Vibes",
  },
  {
    id: "dancing-script",
    label: "Dancing Script",
    category: "cursive",
    titleStack: '"Dancing Script", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Dancing+Script:wght@600;700",
  },
  {
    id: "pacifico",
    label: "Pacifico Script",
    category: "cursive",
    titleStack: '"Pacifico", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Pacifico",
  },
  {
    id: "kalam",
    label: "Kalam Storybook",
    category: "cursive",
    titleStack: '"Kalam", Georgia, cursive',
    bodyStack: '"Kalam", system-ui, sans-serif',
    googleFamily: "Kalam:wght@400;700",
  },
  {
    id: "caveat",
    label: "Caveat Brush",
    category: "cursive",
    titleStack: '"Caveat", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Caveat:wght@600;700",
  },
  {
    id: "alex-brush",
    label: "Alex Brush",
    category: "cursive",
    titleStack: '"Alex Brush", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Alex+Brush",
  },
  {
    id: "sacramento",
    label: "Sacramento Calligraphy",
    category: "cursive",
    titleStack: '"Sacramento", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Sacramento",
  },
  {
    id: "elegant",
    label: "Elegant Italic",
    category: "cursive",
    titleStack: '"Palatino Linotype", "Book Antiqua", Georgia, serif',
    bodyStack: 'Georgia, "Times New Roman", serif',
    titleStyle: "italic",
  },

  // Photo Design Fonts
  {
    id: "montserrat",
    label: "Montserrat Bold",
    category: "photo",
    titleStack: '"Montserrat", system-ui, sans-serif',
    bodyStack: '"Montserrat", system-ui, sans-serif',
    googleFamily: "Montserrat:wght@500;700;800",
  },
  {
    id: "poppins",
    label: "Poppins Geometric",
    category: "photo",
    titleStack: '"Poppins", system-ui, sans-serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Poppins:wght@500;700;800",
  },
  {
    id: "righteous",
    label: "Righteous Poster",
    category: "photo",
    titleStack: '"Righteous", "Trebuchet MS", sans-serif',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Righteous",
  },
  {
    id: "bangers",
    label: "Bangers Comic",
    category: "photo",
    titleStack: '"Bangers", Impact, sans-serif',
    bodyStack: '"Montserrat", system-ui, sans-serif',
    googleFamily: "Bangers",
  },
  {
    id: "lobster",
    label: "Lobster Display",
    category: "photo",
    titleStack: '"Lobster", Georgia, cursive',
    bodyStack: '"Poppins", system-ui, sans-serif',
    googleFamily: "Lobster",
  },
  {
    id: "anton",
    label: "Anton Headline",
    category: "photo",
    titleStack: '"Anton", Impact, sans-serif',
    bodyStack: '"Montserrat", system-ui, sans-serif',
    googleFamily: "Anton",
  },
  {
    id: "modern",
    label: "Modern Sans",
    category: "photo",
    titleStack: '"Trebuchet MS", system-ui, -apple-system, sans-serif',
    bodyStack: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  },
];

const STUDIO_FONTS_LINK_ID = "celebration-studio-google-fonts";

export function ensureStudioFontsStylesheet(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STUDIO_FONTS_LINK_ID)) return;
  const families = Array.from(
    new Set(BANNER_FONTS.map((f) => f.googleFamily).filter((v): v is string => Boolean(v))),
  );
  if (families.length === 0) return;
  const link = document.createElement("link");
  link.id = STUDIO_FONTS_LINK_ID;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
  document.head.appendChild(link);
}

export async function ensureBannerFontLoaded(font: BannerFontOption): Promise<void> {
  if (typeof document === "undefined" || !font.googleFamily) return;
  ensureStudioFontsStylesheet();
  if (!("fonts" in document)) return;
  const familyName = font.titleStack.split(",")[0]?.trim() ?? "";
  if (!familyName) return;
  try {
    await Promise.race([
      document.fonts.load(`700 48px ${familyName}`),
      new Promise<void>((resolve) => setTimeout(resolve, 900)),
    ]);
  } catch {
    // Ignore font loading failures offline; canvas falls back cleanly.
  }
}