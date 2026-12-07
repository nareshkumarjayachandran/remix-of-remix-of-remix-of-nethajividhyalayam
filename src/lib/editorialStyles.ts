/** Reference-inspired structures only; never import reference-school branding or claims. */
export const EDITORIAL_STYLES = [
  { id: "spotlight", label: "Midnight Spotlight", bg: "#050a2c", end: "#132356", ink: "#ffffff", accent: "#FDF1A9", titleFont: '"Playfair Display", Georgia, serif', align: "center", photo: "A cinematic subject in the lower half, midnight navy atmosphere and soft golden spotlight; leave the upper half clear for a large editorial headline." },
  { id: "warm", label: "Cream Celebration", bg: "#fcf7f1", end: "#dbcbb6", ink: "#382b24", accent: "#9a522b", titleFont: '"Playfair Display", Georgia, serif', align: "center", photo: "Warm, joyful primary-school children in the lower half with a soft cream and champagne background and clean upper space for a celebration headline." },
  { id: "festive", label: "Festive Blessing", bg: "#eaf2e7", end: "#8da891", ink: "#183a2e", accent: "#94620d", titleFont: '"Great Vibes", cursive', align: "center", photo: "A tasteful Indian cultural celebration with soft sage-green and gold light, subjects in the lower half and uncluttered upper space for calligraphic text." },
  { id: "scholarly", label: "Scholarly Tribute", bg: "#211b16", end: "#58422d", ink: "#ffffff", accent: "#ead4ac", titleFont: '"Oswald", sans-serif', align: "left", photo: "A warm sepia classroom tribute, teachers and pupils below the headline area, scholarly textures and uncluttered top-left space." },
  { id: "chess", label: "Chess Impact", bg: "#b8ada0", end: "#33261d", ink: "#ffffff", accent: "#de351e", titleFont: '"Oswald", sans-serif', align: "center", photo: "Two Indian primary-school pupils playing chess across a table in the lower third. A warm neutral wall fills the upper half for tall condensed oversized lettering; keep chess pieces visible." },
  { id: "family", label: "Family Appreciation", bg: "#10161d", end: "#463222", ink: "#ffffff", accent: "#ee9962", titleFont: '"Playfair Display", Georgia, serif', align: "center", photo: "A caring Indian parent helping a primary-school child prepare for school in the lower two-thirds, warm window light and dark clean upper space for an elegant family tribute." },
  { id: "admissions", label: "Admissions Editorial", bg: "#faf7ef", end: "#d8d4c8", ink: "#19364b", accent: "#bd3229", titleFont: '"Oswald", sans-serif', align: "center", photo: "A welcoming group of Indian nursery and primary pupils in the lower half, bright neutral upper background for an admissions announcement. No text, badges, logos, QR codes or invented campus signs." },
  { id: "values", label: "Values & Character", bg: "#101b17", end: "#344037", ink: "#ffffff", accent: "#f47735", titleFont: '"Oswald", sans-serif', align: "left", photo: "Confident, kind Indian primary pupils in a cinematic classroom in the lower half. Dark green-black upper space for a two-tier values headline and clear bottom area for four small value labels; no fabricated grades or report-card text." },
  { id: "welcome", label: "Back to School", bg: "#071335", end: "#1f3556", ink: "#ffffff", accent: "#ff833f", titleFont: '"Oswald", sans-serif', align: "center", photo: "Happy primary-school pupils arriving with backpacks at a generic welcoming campus in the lower half, warm morning light and a clear navy upper area. No readable school names or location signs." },
  { id: "achievement", label: "Student Achievements", bg: "#070b2b", end: "#202958", ink: "#ffffff", accent: "#f2d580", titleFont: '"Oswald", sans-serif', align: "center", photo: "A realistic group of smiling Indian primary-school achievers with medals in the middle band, dark navy upper and lower space for an achievement headline. No fabricated names, scores or text." },
] as const;
export type EditorialStyleId = typeof EDITORIAL_STYLES[number]["id"];
export function resolveEditorialStyle(id?: string) {
  return EDITORIAL_STYLES.find(style => style.id === id) ?? EDITORIAL_STYLES[0];
}
export function editorialPhotoPrompt(id?: string) {
  return `${resolveEditorialStyle(id).photo} Generate only the photograph or artwork, without lettering, school emblems, contact details or watermarks; official branding and editable text are added by Celebration Studio.`;
}
export function editorialGreeting(text: string) {
  return text.trim().replace(/^[—–-]+\s*|\s*[—–-]+$/g, "").trim();
}
