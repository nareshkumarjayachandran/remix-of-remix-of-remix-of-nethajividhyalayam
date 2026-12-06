/** Shared date-label values for browser posters and unattended WASM posters. */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DATE_BADGE_COLORS = { background: '#263d12', border: '#c79b43', day: '#f6aa43', month: '#ffffff' };
export function ordinalSuffix(day: number): string {
  if (day % 100 >= 11 && day % 100 <= 13) return 'th';
  return ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[day % 10] ?? 'th';
}
export function parseBadgeDate(value: string): { day: number; suffix: string; month: string } | null {
  const text = value.trim().replace(/\s*• Tamil Nadu holiday; subject to moon sighting$/i, "");
  let day: number, month: number, year: number | undefined;
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const named = text.match(/^(?:(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)|([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?)(?:,?\s+(\d{4}))?(?:\s*\(subject to moon sighting\))?$/i);
  if (iso) { year = Number(iso[1]); month = Number(iso[2]) - 1; day = Number(iso[3]); }
  else if (named) {
    day = Number(named[1] ?? named[4]);
    const label = (named[2] ?? named[3]).toLowerCase();
    month = MONTHS.findIndex(m => m.toLowerCase() === label || m.slice(0, 3).toLowerCase() === label);
    year = named[5] ? Number(named[5]) : undefined;
  } else return null;
  const check = new Date(Date.UTC(year ?? 2000, month, day));
  if (month < 0 || month > 11 || day < 1 || check.getUTCMonth() !== month || check.getUTCDate() !== day) return null;
  return { day, suffix: ordinalSuffix(day), month: MONTHS[month] };
}
export function dateBadgeSvg(date: string, width = 1080): string {
  const label = parseBadgeDate(date);
  if (!label) return '';
  const c = DATE_BADGE_COLORS;
  return `<g transform="translate(${width - 182} 30)" font-family="Noto Sans" font-weight="700"><rect x="3" y="5" width="150" height="172" rx="14" fill="#000000" opacity="0.25"/><rect width="150" height="172" rx="14" fill="${c.background}" stroke="${c.border}" stroke-width="3"/><text x="${label.day < 10 ? 64 : 61}" y="83" text-anchor="middle" font-size="57" fill="${c.day}">${label.day}</text><text x="${label.day < 10 ? 87 : 103}" y="58" font-size="25" fill="${c.day}">${label.suffix}</text><text x="75" y="130" text-anchor="middle" font-size="19" fill="${c.month}">${label.month}</text></g>`;
}
