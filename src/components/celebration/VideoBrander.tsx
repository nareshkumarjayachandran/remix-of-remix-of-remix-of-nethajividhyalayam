import { useEffect, useRef, useState } from 'react';
import { Loader2, Square, Stamp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import { brandedVideoSize, drawReelBranding, fitMediaRect, loadReelImage, recordPhotoReel, type ReelLabelStyle } from '@/lib/reelComposer';
import { readReelDuration, validateReelFile } from '@/lib/celebrationVideo';

/** Branded social videos are capped to this length; longer uploads keep only their opening seconds. */
export const MAX_BRANDED_SECONDS = 77;

type Props = { source: { url: string; duration: number }; title: string; date: string; style: ReelLabelStyle; disabled: boolean; onBusyChange: (busy: boolean) => void; onBranded: (file: File, duration: number) => void };

/** Burns the school crest, animated title and contacts into an uploaded video, keeping its sound and natural proportions. */
export default function VideoBrander({ source, title, date, style, disabled, onBusyChange, onBranded }: Props) {
  const abort = useRef<AbortController>();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  useEffect(() => () => { abort.current?.abort(); onBusyChange(false); }, [onBusyChange]);

  const cancel = () => { abort.current?.abort(); setBusy(false); setProgress(0); setError('Branding cancelled. Nothing was saved.'); };

  const bake = async () => {
    setBusy(true); setError(''); setProgress(0);
    const controller = new AbortController(); abort.current = controller;
    const { signal } = controller;
    const video = document.createElement('video');
    if (!source.url.startsWith('blob:')) video.crossOrigin = 'anonymous';
    video.playsInline = true; video.preload = 'auto';
    // Keep the element in the page (off-screen) so the browser keeps decoding frames.
    Object.assign(video.style, { position: 'fixed', left: '-10000px', top: '0', width: '160px', height: '90px', pointerEvents: 'none' });
    document.body.appendChild(video);
    let audio: AudioContext | undefined;
    const stopMedia = () => { video.pause(); };
    signal.addEventListener('abort', stopMedia, { once: true });
    try {
      // Start loading the video and the crest together, listening before src is set so no event is missed.
      const ready = waitForVideo(video, signal);
      video.src = source.url;
      const [logo] = await Promise.all([abortable(loadReelImage(SCHOOL_BRAND.emblemPath), signal), ready]);
      const { width, height } = brandedVideoSize(video.videoWidth, video.videoHeight);
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      audio = new AudioContext();
      if (audio.state === 'suspended') await abortable(audio.resume(), signal).catch(cause => { if (signal.aborted) throw cause; });
      const output = audio.createMediaStreamDestination();
      audio.createMediaElementSource(video).connect(output); // recorded only, not played aloud
      const duration = Math.min(source.duration, MAX_BRANDED_SECONDS);
      const settings = { title, date, style };
      await abortable(video.play(), signal);
      await waitForPlayback(video, signal);
      // Progress follows the real video position only; a stalled video stops the recording with a clear message.
      let lastTime = video.currentTime; let lastMove = performance.now();
      const clock = () => {
        if (video.ended || video.currentTime >= duration) { if (!video.paused) video.pause(); return duration; }
        const now = performance.now();
        if (video.currentTime !== lastTime) { lastTime = video.currentTime; lastMove = now; }
        else if (!video.paused && now - lastMove > 8000) throw new Error(`The video stopped playing at ${Math.round(video.currentTime)} s. Keep this tab visible and try again.`);
        else if (video.paused && now - lastMove > 1500) { lastMove = now; void video.play().catch(() => undefined); }
        return video.currentTime;
      };
      const blob = await recordPhotoReel(canvas, t => {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, width, height);
        const rect = fitMediaRect(video.videoWidth, video.videoHeight, width, height);
        ctx.drawImage(video, rect.x, rect.y, rect.width, rect.height);
        drawReelBranding(ctx, logo, settings, t, duration, width, height);
      }, duration, signal, percent => { if (!signal.aborted) setProgress(Math.min(percent, 99)); }, output.stream.getAudioTracks(), clock);
      const mp4 = blob.type.startsWith('video/mp4');
      if (!mp4) throw new Error('This browser can only record WebM, which social platforms here do not accept. Use current Chrome or Edge to create a branded MP4.');
      const file = new File([blob], 'Nethaji-Vidhyalayam-Branded-Event-Reel.mp4', { type: 'video/mp4' });
      const invalid = validateReelFile(file);
      if (invalid) throw new Error(`Branded video is ready but too large to publish: ${invalid}`);
      const url = URL.createObjectURL(file);
      const actual = await readReelDuration(url).finally(() => URL.revokeObjectURL(url));
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      setProgress(100);
      onBranded(file, actual);
    } catch (cause) {
      if (abort.current === controller) setError((cause as Error).name === 'AbortError' ? 'Branding cancelled. Nothing was saved.' : (cause as Error).message);
    } finally {
      signal.removeEventListener('abort', stopMedia);
      video.pause(); video.removeAttribute('src'); video.load(); video.remove(); void audio?.close().catch(() => undefined);
      if (abort.current === controller) { setBusy(false); abort.current = undefined; }
    }
  };

  return <section aria-label="Bake branding into video" className="rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-2">
    <p className="text-sm font-medium">Make it ready for Facebook, Instagram and YouTube</p>
    <p className="text-xs text-muted-foreground">Stamps the school logo, animated title and contacts into every frame, with the original sound. Takes as long as the video plays ({Math.min(source.duration, MAX_BRANDED_SECONDS).toFixed(0)} s).{source.duration > MAX_BRANDED_SECONDS ? ` Videos longer than ${MAX_BRANDED_SECONDS} s are cut to the first ${MAX_BRANDED_SECONDS} s.` : ''} Keep this tab visible. No AI credits used.</p>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={disabled || busy || !title.trim()} onClick={() => void bake()}>{busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Stamp className="h-4 w-4 mr-2" />}{busy ? (progress ? `Branding… ${progress}%` : 'Preparing video…') : 'Bake Logo & Title into MP4'}</Button>
      {busy && <Button size="sm" variant="outline" onClick={cancel}><Square className="h-3 w-3 mr-2" />Cancel</Button>}
    </div>
    {!title.trim() && <p className="text-xs text-muted-foreground">Enter an Event Title above first.</p>}
    {busy && <progress aria-label="Branding progress" max="100" value={progress} className="w-full" />}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}

const cancelled = () => new DOMException('Cancelled', 'AbortError');

/** Resolves with the promise, or rejects as soon as the signal aborts. */
function abortable<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(cancelled());
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(cancelled());
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

/** Waits until the first frame is decoded; listeners are attached before loading starts so the event cannot be missed. */
function waitForVideo(video: HTMLVideoElement, signal: AbortSignal): Promise<void> {
  return abortable(new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => done(new Error('This video took too long to open. Try again or choose another MP4.')), 20000);
    const done = (error?: Error) => { window.clearTimeout(timer); video.removeEventListener('loadeddata', ok); video.removeEventListener('error', fail); if (error) reject(error); else resolve(); };
    const ok = () => done();
    const fail = () => done(new Error('This video could not be opened for branding.'));
    video.addEventListener('loadeddata', ok); video.addEventListener('error', fail);
    if (video.readyState >= 2) done();
  }), signal);
}

/** Waits until the video clock actually moves, so progress never starts on a frozen video. */
function waitForPlayback(video: HTMLVideoElement, signal: AbortSignal): Promise<void> {
  const start = video.currentTime;
  return abortable(new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => done(new Error('The browser would not start playing this video. Keep this tab visible, click Bake again, or try current Chrome or Edge.')), 10000);
    const done = (error?: Error) => { window.clearTimeout(timer); video.removeEventListener('timeupdate', check); if (error) reject(error); else resolve(); };
    const check = () => { if (video.currentTime > start) done(); };
    video.addEventListener('timeupdate', check); check();
  }), signal);
}
