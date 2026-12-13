export const PARENT_PHOTO_MAX_BYTES = 50 * 1024 * 1024;
export const PARENT_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export function validAlbumLink(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      ['drive.google.com', 'onedrive.live.com', '1drv.ms', 'www.dropbox.com', 'dropbox.com'].includes(url.hostname);
  } catch { return false; }
}
export function photoFileError(file: { size: number; type: string }): string | null {
  if (!PARENT_PHOTO_TYPES.includes(file.type)) return 'Choose JPG, PNG or WebP photos. Convert HEIC photos to JPG first.';
  if (!file.size) return 'This photo is empty.';
  if (file.size > PARENT_PHOTO_MAX_BYTES) return 'Each photo must be 50 MB or smaller. Upload a folder as separate photos, not one large ZIP.';
  return null;
}
export function validPhotoPaths(albumId: string, photoId: string, original: string, thumbnail: string) {
  return new RegExp(`^${albumId}/${photoId}/original\\.(jpg|png|webp)$`).test(original) && thumbnail === `${albumId}/${photoId}/thumbnail.webp`;
}
