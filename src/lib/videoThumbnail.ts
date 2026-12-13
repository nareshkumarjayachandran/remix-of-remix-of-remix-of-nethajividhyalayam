/** Capture a small, uncropped frame without changing the source MP4. */
export async function makeVideoThumbnail(file: File, signal: AbortSignal): Promise<Blob> {
  if (signal.aborted) throw new DOMException('Upload stopped.', 'AbortError');
  const video = document.createElement('video');
  const url = URL.createObjectURL(file);
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const wait = (event: string, action: () => void) => new Promise<void>((resolve, reject) => {
    const clean = () => {
      clearTimeout(timer);
      video.removeEventListener(event, ready);
      video.removeEventListener('error', failed);
      signal.removeEventListener('abort', aborted);
    };
    const ready = () => { clean(); resolve(); };
    const failed = () => { clean(); reject(new Error('This MP4 could not be previewed. Try another MP4.')); };
    const aborted = () => { clean(); reject(new DOMException('Upload stopped.', 'AbortError')); };
    const timer = setTimeout(() => { clean(); reject(new Error('Video preview took too long. Retry the upload.')); }, 20000);
    video.addEventListener(event, ready, {once: true});
    video.addEventListener('error', failed, {once: true});
    signal.addEventListener('abort', aborted, {once: true});
    if (signal.aborted) aborted(); else action();
  });
  try {
    await wait('loadeddata', () => { video.src = url; video.load(); });
    if (!video.videoWidth || !video.videoHeight) throw new Error('This MP4 has no readable video frame.');
    const time = Number.isFinite(video.duration) ? Math.min(1, video.duration / 2) : 1;
    if (time > 0) await wait('seeked', () => { video.currentTime = time; });
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Video preview is not supported in this browser.');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      value => value ? resolve(value) : reject(new Error('Video thumbnail could not be created.')),
      'image/webp', 0.8,
    ));
    if (signal.aborted) throw new DOMException('Upload stopped.', 'AbortError');
    return blob;
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}