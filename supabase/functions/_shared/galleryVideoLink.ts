export function galleryVideoLink(value: string) {
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Enter a complete HTTPS YouTube or direct MP4 link.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use a secure HTTPS video link without sign-in details.');
  const host = url.hostname.toLowerCase();
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = host.endsWith('youtu.be') ? parts[0] : parts[0] === 'watch' ? url.searchParams.get('v') : ['shorts','embed','live'].includes(parts[0]) ? parts[1] : null;
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error('Enter a YouTube video link, not a channel or playlist.');
    return { type: 'youtube' as const, url: `https://www.youtube.com/embed/${id}`, thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg` };
  }
  if (!url.pathname.toLowerCase().endsWith('.mp4')) throw new Error('Use a YouTube link or a direct HTTPS link ending in .mp4. Sharing pages are not video links.');
  return { type: 'mp4' as const, url: url.href, thumbnail: '' };
}
