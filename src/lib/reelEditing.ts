/** Long sources stay local; only the finished 90-second/50 MB MP4 is uploaded. */
export const MAX_SOURCE_BYTES = 150 * 1024 * 1024;
export const MAX_FINISHED_SECONDS = 90;
export const CUT_PRESETS = [30, 60, 77, 90] as const;
export function validateSourceVideo(file: Pick<File, 'name' | 'type' | 'size'>): string | null {
  if (!/\.mp4$/i.test(file.name) || (file.type !== '' && file.type !== 'video/mp4')) return 'Please choose an MP4 video.';
  if (file.size <= 0) return 'This video file is empty.';
  return file.size > MAX_SOURCE_BYTES ? 'Source MP4 must be 150 MB or smaller.' : null;
}
export function cutRange(source: number, start: number, end: number, intro = 0) {
  const from = Math.max(0, Math.min(start, Math.max(0, source - .1)));
  const to = Math.min(source, Math.max(from + .1, Math.min(end, from + MAX_FINISHED_SECONDS - intro)));
  return { start: from, end: to, total: intro + to - from };
}
export function validateCut(source: number, start: number, end: number, intro = 0): string | null {
  if (![source, start, end, intro].every(Number.isFinite) || start < 0 || end > source || end <= start || intro < 0) return 'Choose a valid start and end within the source video.';
  return end - start + intro > MAX_FINISHED_SECONDS + .001 ? 'The photo opening and video together must be 90 seconds or shorter.' : null;
}
export const reelTime = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;