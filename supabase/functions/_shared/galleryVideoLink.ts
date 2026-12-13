export function galleryVideoLink(value: string) {
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Enter a complete HTTPS YouTube, Instagram, Facebook, X or direct MP4 link.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use a secure HTTPS video link without sign-in details.');
  const host = url.hostname.toLowerCase();
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = host.endsWith('youtu.be') ? parts[0] : parts[0] === 'watch' ? url.searchParams.get('v') : ['shorts','embed','live'].includes(parts[0]) ? parts[1] : null;
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error('Enter a YouTube video link, not a channel or playlist.');
    return { type: 'youtube' as const, url: `https://www.youtube.com/embed/${id}`, thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg` };
  }
  const social = socialEmbed(url, host);
  if (social) return social;
  if (!url.pathname.toLowerCase().endsWith('.mp4')) throw new Error('Use a YouTube link or a direct HTTPS link ending in .mp4. Sharing pages are not video links.');
  return { type: 'mp4' as const, url: url.href, thumbnail: '' };
}

/** Instagram, Facebook and X posts are shown through each platform's official iframe embed; nothing is copied. */
function socialEmbed(url: URL, host: string) {
  const parts = url.pathname.split('/').filter(Boolean);
  if (['instagram.com', 'www.instagram.com'].includes(host)) {
    const i = parts.findIndex(p => ['p', 'reel', 'tv'].includes(p));
    const id = i >= 0 ? parts[i + 1] : null;
    if (!id || !/^[A-Za-z0-9_-]{5,40}$/.test(id)) throw new Error('Enter an Instagram post or reel link, not a profile.');
    return { type: 'instagram' as const, url: `https://www.instagram.com/${parts[i] === 'reel' ? 'reel' : 'p'}/${id}/embed`, thumbnail: '' };
  }
  if (['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch'].includes(host)) {
    if (parts.length < 2 && host !== 'fb.watch' && !url.searchParams.get('story_fbid') && !url.searchParams.get('v')) throw new Error('Enter a Facebook post or video link, not a page.');
    const clean = `https://www.facebook.com${url.pathname}${url.search}`;
    const video = host === 'fb.watch' || /\/(videos|reel|watch)\b/.test(url.pathname) || url.searchParams.has('v');
    const href = host === 'fb.watch' ? url.href : clean;
    return { type: 'facebook' as const, url: `https://www.facebook.com/plugins/${video ? 'video' : 'post'}.php?href=${encodeURIComponent(href)}&show_text=true&width=500`, thumbnail: '' };
  }
  if (['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'].includes(host)) {
    const i = parts.indexOf('status');
    const id = i >= 0 ? parts[i + 1] : null;
    if (!id || !/^\d{5,25}$/.test(id)) throw new Error('Enter an X (Twitter) post link containing /status/.');
    return { type: 'x' as const, url: `https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true`, thumbnail: '' };
  }
  return null;
}
