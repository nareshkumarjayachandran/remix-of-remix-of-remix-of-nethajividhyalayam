export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 90;

export function validateVideoPublication(input: { title: string; duration: number; home: boolean; events: boolean }): string | null {
  if (!input.title.trim() || input.title.trim().length > 160) return 'Add an event title of 160 characters or fewer.';
  if (!Number.isFinite(input.duration) || input.duration <= 0 || input.duration > MAX_VIDEO_SECONDS) return 'Video must be 90 seconds or shorter.';
  if (!input.home && !input.events) return 'Select Homepage, Events Page, or both.';
  return null;
}

export function isOwnedVideoPath(path: string, userId: string): boolean {
  return new RegExp(`^${userId}/[0-9a-f-]{36}/reel\\.mp4$`, 'i').test(path);
}

export function canExposeVideo(post: { media_type: string; is_published: boolean; show_on_home: boolean; show_on_events: boolean; video_path: string | null }): boolean {
  return post.media_type === 'video' && post.is_published && (post.show_on_home || post.show_on_events) && Boolean(post.video_path);
}