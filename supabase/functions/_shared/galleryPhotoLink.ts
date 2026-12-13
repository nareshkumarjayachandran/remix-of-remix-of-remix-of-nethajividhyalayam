/** Pure validation only: never fetch an arbitrary external URL on the server. */
export function galleryPhotoLink(value: string) {
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Enter a complete HTTPS photo link.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use a secure HTTPS photo link without sign-in details.');
  if (url.hostname === 'drive.google.com') {
    const id = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)(?:\/|$)/)?.[1] || url.searchParams.get('id');
    if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id) || url.pathname.startsWith('/drive/')) throw new Error('Use a shared image file link, not a Drive folder.');
    return {url: `https://lh3.googleusercontent.com/d/${id}`, type: 'drive' as const};
  }
  if (!/\.(jpe?g|png|webp|avif)$/i.test(url.pathname) && !(url.hostname === 'lh3.googleusercontent.com' && /^\/d\/[A-Za-z0-9_-]{10,}$/.test(url.pathname))) throw new Error('Use a direct JPG, PNG, WebP or AVIF image link, or a shared Google Drive image file.');
  return {url: url.href, type: 'image' as const};
}
