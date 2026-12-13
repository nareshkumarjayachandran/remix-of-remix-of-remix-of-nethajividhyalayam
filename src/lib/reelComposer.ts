import { SCHOOL_BRAND } from './celebrationPresets';
import { draw3DContactStrip } from './celebrationCanvas';

export const REEL_LABELS = [
  { id: 'gold', name: 'Golden Festive Ribbon' },
  { id: 'broadcast', name: '3D Embossed Lower-Third' },
  { id: 'editorial', name: 'Modern Editorial Tag' },
  { id: 'diya', name: 'Festive Diya Badge' },
] as const;
export type ReelLabelStyle = typeof REEL_LABELS[number]['id'];
export const REEL_FORMATS = [
  { id: 'vertical', name: 'Instagram / Facebook Reels · YouTube Shorts', width: 1080, height: 1920 },
  { id: 'landscape', name: 'YouTube / Facebook Landscape', width: 1920, height: 1080 },
  { id: 'square', name: 'Instagram / Facebook Square', width: 1080, height: 1080 },
] as const;
export type ReelFormatId = typeof REEL_FORMATS[number]['id'];
export const getReelFormat = (id?: ReelFormatId) => REEL_FORMATS.find(f => f.id === id) ?? REEL_FORMATS[0];
export type ReelSettings = { title: string; date: string; style: ReelLabelStyle; duration: number; motion: number; format?: ReelFormatId };
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;
export const MAX_REEL_PHOTOS = 12;
export function validateReelPhotos(files: Pick<File, 'type' | 'size'>[]): string | null {
  if (!files.length) return 'Choose at least one photo.';
  if (files.length > MAX_REEL_PHOTOS) return 'Choose up to 12 photos per reel.';
  if (files.some(f => !/^image\/(jpeg|png|webp)$/.test(f.type))) return 'Choose JPG, PNG or WebP photos.';
  if (files.some(f => f.size <= 0 || f.size > 15 * 1024 * 1024)) return 'Each photo must be non-empty and 15 MB or smaller.';
  return null;
}
export function selectRecordingType(supported: (mime: string) => boolean): string | null {
  return ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(supported) ?? null;
}
/** MP4 with sound first (AAC, then Opus), so audio tracks are never paired with a video-only format. */
export function selectAudioRecordingType(supported: (mime: string) => boolean): string | null {
  return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4;codecs=avc1,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(supported) ?? null;
}
export function reelFramePosition(time: number, duration: number, count: number) {
  const unit = Math.max(0, Math.min(time / duration, 1)) * count;
  return { index: Math.min(count - 1, Math.floor(unit)), progress: unit >= count ? 1 : unit % 1 };
}
export function labelEnvelope(time: number, duration: number) {
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  return Math.min(clamp(time / .65), clamp((duration - time) / .65));
}
export async function loadReelImage(url: string): Promise<HTMLImageElement> {
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = url;
  await img.decode(); return img;
}
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = []; let line = '';
  // Split oversized words as well as ordinary spaced titles; nothing overflows the safe zone.
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= width) { line = candidate; continue; }
    if (line) { lines.push(line); line = ''; }
    for (const char of word) {
      if (ctx.measureText(line + char).width > width && line) { lines.push(line); line = ''; }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}
/** Shared animated label drawing for preview and baked photo reels. Coordinates use a 1080×1920 safe area. */
export function drawReelLabel(ctx: CanvasRenderingContext2D, settings: Pick<ReelSettings, 'title' | 'date' | 'style'>, time: number, duration: number, width = REEL_WIDTH, height = REEL_HEIGHT) {
  const scale = Math.min(width / REEL_WIDTH, height / 1080);
  ctx.save();
  ctx.translate((width - REEL_WIDTH * scale) / 2, height - REEL_HEIGHT * scale);
  ctx.scale(scale, scale);
  drawLabelArtwork(ctx, settings, time, duration);
  ctx.restore();
}
function drawLabelArtwork(ctx: CanvasRenderingContext2D, settings: Pick<ReelSettings, 'title' | 'date' | 'style'>, time: number, duration: number) {
  if (!settings.title.trim()) return;
  const alpha = labelEnvelope(time, duration);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(0, (1 - alpha) * 70);
  const palette = {
    gold: ['#56300a', '#ffdb78', '#fff5d6'], broadcast: ['#123f47', '#36c4bb', '#ffffff'],
    editorial: ['#101b36', '#e6c887', '#ffffff'], diya: ['#42133f', '#ffa940', '#fff1d5'],
  }[settings.style];
  let size = settings.style === 'editorial' ? 70 : 66;
  let lines: string[] = [];
  do { ctx.font = `bold ${size}px ${settings.style === 'editorial' ? 'Georgia' : 'Arial'}`; lines = wrap(ctx, settings.title.trim(), 820); if (lines.length <= 3) break; size -= 2; } while (size >= 24);
  const height = lines.length * size * 1.2 + (settings.date ? 112 : 66);
  const y = 1530 - height;
  ctx.shadowColor = '#00000088'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
  const gradient = ctx.createLinearGradient(90, y, 990, y + height);
  gradient.addColorStop(0, palette[0]); gradient.addColorStop(.5, settings.style === 'gold' ? '#8c5916' : palette[0]); gradient.addColorStop(1, '#131627');
  ctx.fillStyle = gradient; ctx.beginPath(); ctx.roundRect(90, y, 900, height, settings.style === 'editorial' ? 6 : 28); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.strokeStyle = palette[1]; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = palette[1]; ctx.fillRect(110, y + 18, 860 * Math.min(1, time / 1.2), 3);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = palette[2];
  lines.forEach((line, i) => {
    if (settings.style === 'broadcast') { ctx.shadowColor = '#000'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 2; }
    ctx.fillText(line, 540, y + 40 + size / 2 + i * size * 1.2); ctx.shadowOffsetY = 0; ctx.shadowBlur = 0;
  });
  if (settings.date) {
    ctx.font = '28px Arial'; ctx.fillStyle = palette[1];
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(settings.date) ? new Date(`${settings.date}T12:00:00+05:30`) : null;
    const text = parsed && !isNaN(parsed.getTime()) ? parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }) : settings.date;
    ctx.fillText(text, 540, y + height - 35, 820);
  }
  if (settings.style === 'gold') {
    ctx.save(); ctx.beginPath(); ctx.roundRect(90, y, 900, height, 28); ctx.clip();
    const x = 90 + ((time * .3) % 1) * 1000;
    const shine = ctx.createLinearGradient(x - 100, 0, x + 100, 0);
    shine.addColorStop(0, '#ffffff00'); shine.addColorStop(.5, '#ffffff22'); shine.addColorStop(1, '#ffffff00');
    ctx.fillStyle = shine; ctx.fillRect(x - 100, y, 200, height); ctx.restore();
  }
  if (settings.style === 'diya') {
    ctx.fillStyle = '#ffc95a'; ctx.beginPath(); ctx.ellipse(540, y - 22, 30, 10, 0, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(540, y - 43, 9, 19 + Math.sin(time * 5) * 3, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 12; i++) { ctx.globalAlpha = alpha * (.3 + .3 * Math.sin(time * 2 + i)); ctx.beginPath(); ctx.arc(130 + i * 74, y - 60 - Math.sin(time + i) * 25, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
/** Fit the entire source without cropping or distortion; shared with the fullscreen player. */
export function fitMediaRect(imageWidth: number, imageHeight: number, frameWidth: number, frameHeight: number) {
  const scale = Math.min(frameWidth / imageWidth, frameHeight / imageHeight);
  const width = imageWidth * scale, height = imageHeight * scale;
  return { width, height, x: (frameWidth - width) / 2, y: (frameHeight - height) / 2 };
}
export function reelPhotoRect(imageWidth: number, imageHeight: number, _motion: number, _progress: number, frameWidth = REEL_WIDTH, frameHeight = REEL_HEIGHT) {
  return fitMediaRect(imageWidth, imageHeight, frameWidth, frameHeight);
}
/** Seconds the large school name stays on screen before fading away. */
export const SCHOOL_NAME_SECONDS = 5;
/** Seconds every animated occasion label stays on screen before fading away. */
export const OCCASION_LABEL_SECONDS = 5;
/** Large vibrant gray 3D school name beside the crest, shown for the first five seconds only. */
export function drawReelSchoolName(ctx: CanvasRenderingContext2D, time: number, width: number, height: number, x: number, top: number, logoSize: number) {
  const alpha = time < SCHOOL_NAME_SECONDS - .6 ? 1 : Math.max(0, (SCHOOL_NAME_SECONDS - time) / .6);
  if (alpha <= 0) return;
  const maxW = width - x - Math.min(width, height) * .04;
  ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const fit = (text: string, weight: string, ideal: number) => { let size = ideal; ctx.font = `${weight} ${size}px Arial Black, Arial, sans-serif`; const w = ctx.measureText(text).width; if (w > maxW) { size = Math.max(10, size * maxW / w); ctx.font = `${weight} ${size}px Arial Black, Arial, sans-serif`; } return size; };
  const paint = (text: string, size: number, y: number) => {
    const g = ctx.createLinearGradient(0, y - size, 0, y);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.45, '#D2D8DE'); g.addColorStop(1, '#6E767F');
    ctx.shadowColor = '#000000aa'; ctx.shadowBlur = size * .18; ctx.shadowOffsetY = size * .08;
    ctx.strokeStyle = '#1B1F23'; ctx.lineWidth = Math.max(2, size * .16); ctx.strokeText(text, x, y);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = g; ctx.fillText(text, x, y);
  };
  const s1 = fit(SCHOOL_BRAND.name, '900', logoSize * .42);
  const y1 = top + logoSize * .48;
  paint(SCHOOL_BRAND.name, s1, y1);
  const s2 = fit('NURSERY AND PRIMARY SCHOOL', '800', s1 * .62);
  paint('NURSERY AND PRIMARY SCHOOL', s2, y1 + s2 * 1.35);
  ctx.restore();
}
export function drawReelContacts(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.shadowColor = '#1B1F23'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  // Vibrant gray 3D contacts, kept inside the side margins and clear of the bottom edge.
  draw3DContactStrip(ctx, width / 2, height * .93, width * .86, Math.min(width, height) * .03, '#E4E9EE');
  ctx.restore();
}
export function drawPhotoReel(ctx: CanvasRenderingContext2D, images: HTMLImageElement[], logo: HTMLImageElement, settings: ReelSettings, time: number) {
  const { width, height } = getReelFormat(settings.format);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#111a2b'; ctx.fillRect(0, 0, width, height);
  const position = reelFramePosition(time, settings.duration, images.length);
  const drawPhoto = (index: number, progress: number, alpha: number) => {
    const image = images[index];
    const rect = reelPhotoRect(image.naturalWidth, image.naturalHeight, settings.motion, progress, width, height);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height); ctx.restore();
  };
  // Crossfade over the previous full-frame photo, never a blurred or empty backdrop.
  if (position.index > 0) drawPhoto(position.index - 1, 1, 1);
  drawPhoto(position.index, position.progress, position.index === 0 ? 1 : Math.min(1, position.progress * (settings.duration / images.length) / .35));
  drawReelBranding(ctx, logo, settings, time, settings.duration, width, height);
}
/** Bake the school crest, name, animated label and contacts into one frame; shared by photo reels and branded uploaded videos. */
export function drawReelBranding(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, settings: Pick<ReelSettings, 'title' | 'date' | 'style'>, time: number, duration: number, width: number, height: number) {
  // Preserve the uploaded official circular crest, including its true colours.
  const scale = Math.min(width, height) / 1080;
  ctx.save(); ctx.scale(scale, scale);
  ctx.save(); ctx.beginPath(); ctx.arc(150, 170, 76, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(logo, 74, 94, 152, 152); ctx.restore();
  ctx.restore();
  drawReelSchoolName(ctx, time, width, height, 246 * scale, 94 * scale, 152 * scale);
  if (time < OCCASION_LABEL_SECONDS) drawReelLabel(ctx, settings, time, Math.min(duration, OCCASION_LABEL_SECONDS), width, height);
  drawReelContacts(ctx, width, height);
}
/** Output size for a branded upload: keeps the source proportions, longest side at most 1920, even pixels. */
export function brandedVideoSize(videoWidth: number, videoHeight: number) {
  const scale = Math.min(1, 1920 / Math.max(videoWidth, videoHeight));
  const even = (n: number) => Math.max(2, Math.round(n * scale / 2) * 2);
  return { width: even(videoWidth), height: even(videoHeight) };
}
export async function recordPhotoReel(canvas: HTMLCanvasElement, draw: (time: number) => void, duration: number, signal: AbortSignal, progress: (percent: number) => void, audioTracks: MediaStreamTrack[] = [], clock?: () => number, videoBitsPerSecond = 6_000_000): Promise<Blob> {
  if (!window.MediaRecorder || !canvas.captureStream) throw new Error('Video recording is unavailable in this browser. Try current Chrome or Edge.');
  const supported = (type: string) => MediaRecorder.isTypeSupported(type);
  const mime = audioTracks.length ? selectAudioRecordingType(supported) : selectRecordingType(supported);
  if (!mime) throw new Error('This browser has no supported video recorder. Try current Chrome or Edge.');
  if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  draw(0);
  const stream = canvas.captureStream(30);
  audioTracks.forEach(track => stream.addTrack(track));
  return new Promise((resolve, reject) => {
    let recorder: MediaRecorder;
    try { recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond }); }
    catch (error) { stream.getTracks().forEach(t => t.stop()); reject(error); return; }
    const chunks: Blob[] = []; let frame = 0; let failure: unknown;
    const cleanup = () => { cancelAnimationFrame(frame); stream.getTracks().forEach(t => t.stop()); signal.removeEventListener('abort', abort); };
    const stop = () => { if (recorder.state !== 'inactive') recorder.stop(); };
    const abort = () => { failure = new DOMException('Cancelled', 'AbortError'); stop(); };
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onerror = () => { failure = new Error('Video recording failed. Try again in Chrome or Edge.'); stop(); };
    recorder.onstop = () => {
      cleanup();
      if (failure) { reject(failure); return; }
      const blob = new Blob(chunks, { type: recorder.mimeType || mime });
      if (!blob.size) reject(new Error('The recording was empty. Keep this tab visible and try again.')); else resolve(blob);
    };
    signal.addEventListener('abort', abort, { once: true });
    recorder.start(250); const start = performance.now();
    const tick = (now: number) => {
      if (signal.aborted) return;
      let time: number;
      try { time = Math.min(duration, clock ? clock() : (now - start) / 1000); draw(time); } catch (error) { failure = error; stop(); return; }
      progress(Math.round(time / duration * 100));
      if (time >= duration) stop(); else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
}
