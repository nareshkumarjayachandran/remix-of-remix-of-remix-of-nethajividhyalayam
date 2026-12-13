export type ShareTarget = 'whatsapp' | 'facebook' | 'x';
export const SCHOOL_SITE = 'https://nethajividhyalayam.org';
export function shareUrl(target: ShareTarget, link: string, text: string) {
  const u = encodeURIComponent(link), t = encodeURIComponent(text);
  if (target === 'whatsapp') return `https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`;
  if (target === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
  return `https://twitter.com/intent/tweet?text=${t}&url=${u}&hashtags=NethajiVidhyalayam`;
}
/** Public pages are shared on the official .org domain, never preview hosts. */
export function officialPageUrl(path: string) {
  return `${SCHOOL_SITE}${path.startsWith('/') ? path : `/${path}`}`;
}
