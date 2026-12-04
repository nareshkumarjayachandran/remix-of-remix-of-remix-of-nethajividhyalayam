export const MAX_REEL_BYTES = 50 * 1024 * 1024;
export const MAX_REEL_SECONDS = 90;

export function validateReelFile(file: Pick<File, 'name' | 'type' | 'size'>): string | null {
  if (!/\.mp4$/i.test(file.name) || (file.type !== '' && file.type !== 'video/mp4')) {
    return 'Please choose an MP4 video.';
  }
  if (file.size <= 0) return 'This video file is empty.';
  if (file.size > MAX_REEL_BYTES) return 'Video must be 50 MB or smaller.';
  return null;
}

export function validateReelDuration(duration: number): string | null {
  if (!Number.isFinite(duration) || duration <= 0) return 'Could not read this video’s duration.';
  return duration > MAX_REEL_SECONDS ? 'Video must be 90 seconds or shorter.' : null;
}

export function readReelDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const cleanup = () => {
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
    };
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Video took too long to open. Please choose another MP4.'));
    }, 15000);
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const duration = video.duration;
      cleanup();
      resolve(duration);
    };
    video.onerror = () => {
      cleanup();
      reject(new Error('This video cannot play here. Try an MP4 with H.264 video and AAC audio.'));
    };
    video.src = url;
  });
}