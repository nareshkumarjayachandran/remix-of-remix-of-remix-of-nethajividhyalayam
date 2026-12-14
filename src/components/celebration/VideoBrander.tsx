import { GuidanceButton } from './GuidanceButton';
import { useEffect, useRef, useState } from 'react';
import { Loader2, Square, Stamp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import { drawPhotoReel, getReelExportSize, brandedVideoSize, drawReelBranding, fitMediaRect, loadReelImage, recordPhotoReel, type ReelQuality, type ReelLabelStyle } from '@/lib/reelComposer';
import { readReelDuration, validateReelFile } from '@/lib/celebrationVideo';

import { cutRange, CUT_PRESETS, MAX_FINISHED_SECONDS, reelTime, validateCut } from '@/lib/reelEditing';
import { type PhotoOpening } from './PhotoReelCreator';
import { Label } from '@/components/ui/label';

import { createReelAudioMix, DEFAULT_REEL_AUDIO, type ReelAudioMix, type ReelAudioSettings } from '@/lib/reelAudio';

export const MAX_BRANDED_SECONDS = MAX_FINISHED_SECONDS;

type Props = { audioSettings?: ReelAudioSettings; quality?: ReelQuality; titleDuration?: number; titleDelay?: number; titleTiming?: import('@/lib/reelComposer').TitleTiming; source: { url: string; duration: number }; title: string; date: string; style: ReelLabelStyle; disabled: boolean; active: boolean; opening?: PhotoOpening; onBusyChange: (busy: boolean) => void; onBranded: (file: File, duration: number) => void };

/** Burns the school crest, animated title and contacts into an uploaded video, keeping its sound and natural proportions. */
export default function VideoBrander({ audioSettings = DEFAULT_REEL_AUDIO, quality = 'smooth', titleDuration, titleTiming, titleDelay, source, title, date, style, disabled, active, opening, onBusyChange, onBranded }: Props) {
  const abort = useRef<AbortController>();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(Math.min(source.duration, MAX_FINISHED_SECONDS));
  const [useOpening, setUseOpening] = useState(false);
  const hadOpening = useRef(false);
  const previousIntro = useRef(0);
  const preview = useRef<HTMLVideoElement>(null);
  const introSeconds = useOpening && opening ? opening.duration : 0;
  const total = introSeconds + end - start;
  const cutError = validateCut(source.duration, start, end, introSeconds);
  const applyCut = (from: number, to: number, intro = introSeconds) => {
    const range = cutRange(source.duration, from, to, intro); setStart(range.start); setEnd(range.end);
    if (preview.current) { preview.current.pause(); preview.current.currentTime = range.start; }
  };
  useEffect(() => {
    if (!active) { abort.current?.abort(); preview.current?.pause(); }
    const hidden = () => { if (document.hidden) { abort.current?.abort(); preview.current?.pause(); } };
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, [active]);
  useEffect(() => {
    const available = Boolean(opening);
    if (available && !hadOpening.current) setUseOpening(true);
    if (!available) setUseOpening(false);
    hadOpening.current = available;
  }, [opening]);
  useEffect(() => {
    if (introSeconds !== previousIntro.current) {
      setEnd(current => cutRange(source.duration, start, current, introSeconds).end);
      previousIntro.current = introSeconds;
    }
  }, [introSeconds, source.duration, start]);
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  useEffect(() => () => { abort.current?.abort(); onBusyChange(false); }, [onBusyChange]);

  const cancel = () => { abort.current?.abort(); setBusy(false); setProgress(0); setError('Branding cancelled. Nothing was saved.'); };

  const bake = async () => {
    if (cutError) { setError(cutError); return; }
    preview.current?.pause();
    setBusy(true); setError(''); setProgress(0);
    const controller = new AbortController(); abort.current = controller;
    const { signal } = controller;
    const video = document.createElement('video');
    if (!source.url.startsWith('blob:')) video.crossOrigin = 'anonymous';
    video.playsInline = true; video.preload = 'auto';
    // Keep the element in the page (off-screen) so the browser keeps decoding frames.
    Object.assign(video.style, { position: 'fixed', left: '-10000px', top: '0', width: '160px', height: '90px', pointerEvents: 'none' });
    document.body.appendChild(video);
    let mix: ReelAudioMix | undefined;
    const stopMedia = () => { video.pause(); };
    signal.addEventListener('abort', stopMedia, { once: true });
    try {
      // Start loading the video and the crest together, listening before src is set so no event is missed.
      const ready = waitForVideo(video, signal);
      video.src = source.url;
      const [logo] = await Promise.all([abortable(loadReelImage(SCHOOL_BRAND.emblemPath), signal), ready]);
      await seekVideo(video, start, signal);
      const { width, height } = introSeconds && opening ? getReelExportSize(opening.format, quality) : brandedVideoSize(video.videoWidth, video.videoHeight, quality === 'smooth' ? 1280 : 1920);
      const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      mix = await createReelAudioMix(audioSettings, signal, video);
      const duration = total;
      const settings = { quality, titleDuration, titleTiming, titleDelay, title, date, style };
      // The source stays paused (and silent) throughout the photo opening.
      const introStarted = performance.now();
      let playbackStarted = false; let playbackError: unknown;
      let lastTime = start; let lastMove = performance.now();
      const clock = () => {
        const elapsed = (performance.now() - introStarted) / 1000;
        if (!playbackStarted && elapsed < introSeconds) return elapsed;
        if (!playbackStarted) {
          playbackStarted = true; lastMove = performance.now();
          void abortable(video.play(), signal).catch(error => { playbackError = error; });
        }
        if (playbackError) throw playbackError;
        if (video.currentTime >= end) { video.pause(); return duration; }
        if (video.ended) {
          if (end - video.currentTime > .25) throw new Error('The source video ended before the selected cut. Choose another end time.');
          return duration;
        }
        const now = performance.now();
        if (video.currentTime !== lastTime) { lastTime = video.currentTime; lastMove = now; }
        else if (now - lastMove > 8000) throw new Error(`The video stopped playing at ${reelTime(video.currentTime)}. Keep this tab visible and try again.`);
        return introSeconds + Math.max(0, video.currentTime - start);
      };
      const blob = await recordPhotoReel(canvas, t => {
        mix?.start();
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, width, height);
        if (introSeconds && opening && t < introSeconds) {
          drawPhotoReel(ctx, opening.images, logo, { ...settings, duration: introSeconds, format: opening.format, motion: 0 }, t, width, height, duration);
        } else {
          // Briefly crossfade the last photo into the source; all source edges remain visible.
          const blend = introSeconds ? Math.min(1, Math.max(0, (t - introSeconds) / .35)) : 1;
          if (blend < 1 && opening) drawPhotoReel(ctx, opening.images, logo, { ...settings, duration: introSeconds, format: opening.format, motion: 0 }, t, width, height, duration);
          const rect = fitMediaRect(video.videoWidth, video.videoHeight, width, height);
          ctx.save(); ctx.globalAlpha = blend;
          ctx.drawImage(video, rect.x, rect.y, rect.width, rect.height); ctx.restore();
          drawReelBranding(ctx, logo, settings, t, duration, width, height);
        }
      }, duration, signal, percent => { if (!signal.aborted) setProgress(Math.min(percent, 99)); }, mix.tracks, clock, 3_500_000, quality === 'smooth' ? 24 : 30);
      const mp4 = blob.type.startsWith('video/mp4');
      if (!mp4) throw new Error('This browser can only record WebM, which social platforms here do not accept. Use current Chrome or Edge to create a branded MP4.');
      const file = new File([blob], 'Nethaji-Vidhyalayam-Branded-Event-Reel.mp4', { type: 'video/mp4' });
      const invalid = validateReelFile(file);
      if (invalid) throw new Error(`Branded video is ready but too large to publish: ${invalid}`);
      const url = URL.createObjectURL(file);
      const actual = await readReelDuration(url).finally(() => URL.revokeObjectURL(url));
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      setProgress(100);
      if (actual > MAX_FINISHED_SECONDS + .5) throw new Error('The recording exceeded the selected length. Please try again.');
      onBranded(file, actual);
    } catch (cause) {
      if (abort.current === controller) setError((cause as Error).name === 'AbortError' ? 'Branding cancelled. Nothing was saved.' : (cause as Error).message);
    } finally {
      signal.removeEventListener('abort', stopMedia);
      video.pause(); video.removeAttribute('src'); video.load(); video.remove(); await mix?.dispose();
      if (abort.current === controller) { setBusy(false); abort.current = undefined; }
    }
  };

  return <section aria-label="Bake branding into video" className="rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-2">
    <p className="text-sm font-medium">3. Trim, Combine & Bake</p>
    <fieldset disabled={disabled || busy} className="space-y-3">
      <h3 className="text-sm font-semibold">Trim &amp; Photo Opening</h3>
      <Label className="flex items-center gap-2"><input type="checkbox" checked={useOpening} disabled={!opening} onChange={e => { const enabled = e.target.checked; setUseOpening(enabled); applyCut(start, end, enabled && opening ? opening.duration : 0); }} />Add photo animation before event video</Label>
      {!opening && <p className="text-xs text-muted-foreground">Select Multiple in Step 1 to enable the animated opening.</p>}
      {useOpening && opening && <p className="text-xs text-muted-foreground">{opening.images.length} photos · {opening.duration} s opening · Uses the Photo-to-Video size and duration selected above.</p>}
      <div className="grid grid-cols-2 gap-3">
        <div><Label htmlFor="event-cut-start">Start time (seconds)</Label><input id="event-cut-start" type="number" min="0" max={source.duration} step="0.1" value={start} onChange={e => setStart(Number(e.target.value))} className="w-full border rounded-md bg-background p-2 text-sm" /></div>
        <div><Label htmlFor="event-cut-end">End time (seconds)</Label><input id="event-cut-end" type="number" min="0" max={source.duration} step="0.1" value={end} onChange={e => setEnd(Number(e.target.value))} className="w-full border rounded-md bg-background p-2 text-sm" /></div>
      </div>
      <Label htmlFor="event-cut-position">Move cut start: {reelTime(start)} / {reelTime(source.duration)}</Label>
      <input id="event-cut-position" type="range" min="0" max={Math.max(0, source.duration - .1)} step="0.1" value={start} onChange={e => { const from = Number(e.target.value); applyCut(from, from + Math.max(.1, end - start)); }} className="w-full accent-primary" />
      <div className="flex flex-wrap gap-2">{CUT_PRESETS.map(seconds => <Button key={seconds} size="sm" variant="outline" onClick={() => applyCut(start, start + seconds - introSeconds)}>{seconds}s total</Button>)}</div>
      <p role="status" className="text-sm font-medium rounded-lg border border-primary/20 bg-background p-3">Photo opening: {introSeconds.toFixed(1)} s + Event cut: {(end - start).toFixed(1)} s = Total: {total.toFixed(1)} s</p>
      <p className="text-xs text-muted-foreground">Presets include the opening. The finished video must be 90 seconds or shorter. Original sound starts with the event video. Selected background music plays through the opening and event cut.</p>
      {cutError && <p role="alert" className="text-sm text-destructive">{cutError}</p>}
      <video ref={preview} src={source.url} controls playsInline aria-label="Selected cut preview" className="max-h-64 max-w-full mx-auto rounded-md" onTimeUpdate={e => { if (e.currentTarget.currentTime >= end) e.currentTarget.pause(); }} />
      <GuidanceButton size="sm" variant="outline" blockedReason={cutError} focusSelector="#event-cut-end" onClick={() => { if (preview.current) { preview.current.currentTime = start; void preview.current.play().catch(() => setError('Click the video play control to preview your cut.')); } }}>Preview Selected Cut</GuidanceButton>
    </fieldset>
    <p className="text-xs text-muted-foreground">Creates one branded MP4 from your opening and selected cut. Keep this tab visible. Takes about {Math.max(0, total).toFixed(1)} seconds. No AI credits used. The original file is unchanged.</p>
    <div className="flex flex-wrap gap-2">
      <GuidanceButton size="sm" disabled={disabled || busy} blockedReason={!title.trim() ? "Please enter an Event Title above before baking your MP4." : cutError} focusSelector={!title.trim() ? "#reel-title" : "#event-cut-end"} onClick={() => void bake()}>{busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Stamp className="h-4 w-4 mr-2" />}{busy ? (progress ? `Branding… ${progress}%` : 'Preparing video…') : 'Bake Logo & Title into MP4'}</GuidanceButton>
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

/** Seek before recording so excluded footage and sound are never captured. */
function seekVideo(video: HTMLVideoElement, time: number, signal: AbortSignal): Promise<void> {
  if (Math.abs(video.currentTime - time) < .01) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => done(new Error('Could not seek to the selected start time.')), 15000);
    const done = (error?: Error) => { window.clearTimeout(timer); video.removeEventListener('seeked', ok); signal.removeEventListener('abort', stop); error ? reject(error) : resolve(); };
    const ok = () => done(); const stop = () => done(cancelled());
    video.addEventListener('seeked', ok, { once: true }); signal.addEventListener('abort', stop, { once: true });
    if (signal.aborted) stop(); else video.currentTime = time;
  });
}
