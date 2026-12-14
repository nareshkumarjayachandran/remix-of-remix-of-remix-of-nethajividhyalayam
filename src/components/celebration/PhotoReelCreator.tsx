import { GuidanceButton } from './GuidanceButton';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Film, FolderOpen, Loader2, Play, Square, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import { DEFAULT_PHOTO_SECONDS, MIN_PHOTO_SECONDS, drawPhotoReel, getReelExportSize, REEL_FORMATS, loadReelImage, recordPhotoReel, validateReelPhotos, type ReelQuality, type ReelFormatId, type ReelLabelStyle } from '@/lib/reelComposer';
import { readReelDuration, validateReelFile } from '@/lib/celebrationVideo';

import { createReelAudioMix, DEFAULT_REEL_AUDIO, type ReelAudioMix, type ReelAudioSettings } from '@/lib/reelAudio';

export type PhotoOpening = { images: HTMLImageElement[]; duration: number; format: ReelFormatId; quality?: ReelQuality };
type Props = { audioSettings?: ReelAudioSettings; quality?: ReelQuality; titleDuration?: number; titleDelay?: number; titleTiming?: import('@/lib/reelComposer').TitleTiming; title: string; date: string; style: ReelLabelStyle; active: boolean; disabled: boolean; studioPhoto?: string; onUse: (file: File, duration: number) => void; onOpeningChange: (opening: PhotoOpening | undefined) => void; onBusyChange: (busy: boolean) => void };
export default function PhotoReelCreator({ audioSettings = DEFAULT_REEL_AUDIO, quality = 'smooth', titleDuration, titleTiming, titleDelay, title, date, style, active, disabled, studioPhoto, onUse, onOpeningChange, onBusyChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [stripOpen, setStripOpen] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const abort = useRef<AbortController>();
  const version = useRef(0);
  const urls = useRef<string[]>([]);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [logo, setLogo] = useState<HTMLImageElement>();
  const [duration, setDuration] = useState(DEFAULT_PHOTO_SECONDS);
  const motion = 0; // No zoom: preserve all source edges.
  const [format, setFormat] = useState<ReelFormatId>('vertical');
  const dimensions = getReelExportSize(format, quality);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(1);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ file: File; url: string; duration: number }>();
  const settings = { quality, titleDuration, titleTiming, titleDelay, title, date, style, duration, motion, format };
  const locked = disabled || loading || recording;
  useEffect(() => { onOpeningChange(images.length ? { images, duration, format, quality } : undefined); }, [images, duration, format, quality, onOpeningChange]);
  useEffect(() => { onBusyChange(recording); return () => onBusyChange(false); }, [recording, onBusyChange]);
  useEffect(() => {
    let mounted = true;
    void loadReelImage(SCHOOL_BRAND.emblemPath).then(image => { if (mounted) setLogo(image); }).catch(() => { if (mounted) setError('The school logo could not load. Reload before creating a reel.'); });
    return () => { mounted = false; version.current++; abort.current?.abort(); urls.current.forEach(url => URL.revokeObjectURL(url)); };
  }, []);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => { setResult(undefined); }, [images, title, date, style, titleDuration, titleTiming, titleDelay, duration, motion, format, quality, audioSettings]);
  useEffect(() => {
    if (!active) { setPlaying(false); abort.current?.abort(); }
  }, [active]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) { setPlaying(false); abort.current?.abort(); } };
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, []);
  useEffect(() => {
    if (playing || !canvas.current || !images.length || !logo) return;
    const ctx = canvas.current.getContext('2d');
    if (ctx) drawPhotoReel(ctx, images, logo, settings, time, canvas.current.width, canvas.current.height);
  }, [images, logo, title, date, style, titleDuration, titleTiming, titleDelay, duration, motion, time, format, playing, quality]);
  useEffect(() => {
    if (!playing || !active) return;
    const surface = canvas.current; const ctx = surface?.getContext('2d');
    if (!surface || !ctx || !logo || !images.length) return;
    let frame = 0; let nextPaint = 0; let lastUi = -Infinity;
    const start = performance.now() - time * 1000;
    const tick = (now: number) => {
      const position = ((now - start) / 1000) % duration;
      if (now >= nextPaint) { drawPhotoReel(ctx, images, logo, settings, position, surface.width, surface.height); nextPaint = now + 1000 / 30 - ((now - nextPaint) % (1000 / 30)); }
      if (now - lastUi >= 100) { setTime(position); lastUi = now; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
    // Preview time is updated by this animation, not a reason to restart it.
  }, [playing, active, images, logo, title, date, style, titleDuration, titleTiming, titleDelay, duration, format, quality]);
  const loadPhotos = async (sources: string[], temporary: boolean) => {
    const current = ++version.current; setLoading(true); setError(''); setPlaying(false);
    try {
      const decoded = await Promise.all(sources.map(url => loadReelImage(url, 1920)));
      if (current !== version.current) { if (temporary) sources.forEach(url => URL.revokeObjectURL(url)); return; }
      urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = temporary ? sources : [];
      setImages(decoded); setSelectedPhoto(0); setStripOpen(true); setTime(0);
    } catch {
      if (temporary) sources.forEach(url => URL.revokeObjectURL(url));
      if (current === version.current) setError('A photo could not open. Try another JPG, PNG or WebP.');
    } finally { if (current === version.current) setLoading(false); }
  };
  const selectPhotos = (files: File[]) => {
    if (!files.length) return;
    const invalid = validateReelPhotos(files);
    if (invalid) { setError(invalid); return; }
    void loadPhotos(files.map(file => URL.createObjectURL(file)), true);
  };
  const removePhoto = (index: number) => {
    setPlaying(false);
    const next = images.filter((_, i) => i !== index);
    const selected = Math.min(selectedPhoto, Math.max(0, next.length - 1));
    const removed = urls.current[index];
    if (removed) URL.revokeObjectURL(removed);
    urls.current = urls.current.filter((_, i) => i !== index);
    setImages(next); setSelectedPhoto(selected); setTime(next.length ? selected * duration / next.length : 0);
  };
  const choosePhoto = (index: number) => { setPlaying(false); setSelectedPhoto(index); setTime(index * duration / images.length); };
  const create = async () => {
    if (!logo || !images.length || !title.trim()) return;
    setRecording(true); setPlaying(false); setError(''); setResult(undefined); setProgress(0);
    const controller = new AbortController(); abort.current = controller;
    const output = document.createElement('canvas'); output.width = dimensions.width; output.height = dimensions.height;
    const ctx = output.getContext('2d')!;
    let mix: ReelAudioMix | undefined;
    try {
      mix = await createReelAudioMix(audioSettings, controller.signal);
      const blob = await recordPhotoReel(output, t => { mix?.start(); drawPhotoReel(ctx, images, logo, settings, t); }, duration, controller.signal, setProgress, mix.tracks, undefined, quality === 'smooth' ? 3_500_000 : 6_000_000, quality === 'smooth' ? 24 : 30);
      const mp4 = blob.type.startsWith('video/mp4');
      const file = new File([blob], `Nethaji-Vidhyalayam-Reel-${format}.${mp4 ? 'mp4' : 'webm'}`, { type: mp4 ? 'video/mp4' : 'video/webm' });
      const url = URL.createObjectURL(file);
      try {
        const actualDuration = mp4 ? await readReelDuration(url) : duration;
        if (controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
        setResult({ file, url, duration: actualDuration });
      } catch (cause) { URL.revokeObjectURL(url); throw cause; }
    } catch (cause) { setError((cause as Error).name === 'AbortError' ? 'Recording cancelled. Keep this tab visible during recording.' : (cause as Error).message); }
    finally { await mix?.dispose(); setRecording(false); abort.current = undefined; }
  };
  return <section aria-label="Photo-to-video reel creator" className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold flex items-center gap-2"><Film className="h-4 w-4" /><span className="text-primary">1.</span> Photo-to-Video Reel</h3><p className="text-xs text-muted-foreground mt-1">Full-frame photos · Animated labels · Logo baked into every frame · No AI generation</p></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={locked} onClick={() => input.current?.click()}><Upload className="h-4 w-4 mr-2" />Select Multiple</Button>
        <Button variant="outline" size="sm" disabled={locked} onClick={() => folderInput.current?.click()}><FolderOpen className="h-4 w-4 mr-2" />Select Folder</Button>
        <GuidanceButton variant="outline" size="sm" disabled={locked} blockedReason={!studioPhoto ? "Add a photo in Photo Poster first, or use Select Multiple here." : null} onClick={() => studioPhoto && void loadPhotos([studioPhoto], false)}>Use Studio Photo</GuidanceButton>
      </div>
    </div>
    <input ref={input} className="hidden" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choose reel photos" onChange={e => { selectPhotos(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
    <input ref={folderInput} className="hidden" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choose reel photo folder" {...({ webkitdirectory: '', directory: '' } as Record<string, string>)} onChange={e => { selectPhotos(Array.from(e.target.files ?? []).filter(f => /\.(jpe?g|png|webp)$/i.test(f.name))); e.target.value = ''; }} />
    {images.length > 0 && <div className="rounded-lg border bg-background p-2 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium">Bulk Photos ({selectedPhoto + 1} / {images.length})</span>
        <div className="flex gap-1">
          {!stripOpen && <Button size="sm" variant="outline" onClick={() => setStripOpen(true)}>Show Bulk Photos</Button>}
          <Button size="icon" variant="outline" className="h-7 w-7" aria-label="Previous reel photo" disabled={locked} onClick={() => { choosePhoto((selectedPhoto - 1 + images.length) % images.length); strip.current?.scrollBy({ left: -88, behavior: 'smooth' }); }}><ChevronLeft className="h-4 w-4" /></Button>
          <Button size="icon" variant="outline" className="h-7 w-7" aria-label="Next reel photo" disabled={locked} onClick={() => { choosePhoto((selectedPhoto + 1) % images.length); strip.current?.scrollBy({ left: 88, behavior: 'smooth' }); }}><ChevronRight className="h-4 w-4" /></Button>
          {stripOpen && <Button size="icon" variant="outline" className="h-7 w-7" aria-label="Close reel bulk photos" onClick={() => setStripOpen(false)}><X className="h-4 w-4" /></Button>}
        </div>
      </div>
      {stripOpen && <div ref={strip} className="flex gap-2 overflow-x-auto py-2" aria-label="Selected reel photos" role="listbox">
        {images.map((image, index) => <div key={image.src} className="relative shrink-0">
          <button type="button" role="option" aria-label={`Reel photo ${index + 1}`} aria-selected={selectedPhoto === index} disabled={locked} onClick={() => choosePhoto(index)} className={`h-20 w-20 rounded-md overflow-hidden border-2 ${selectedPhoto === index ? 'border-primary ring-2 ring-primary/20' : 'border-border'}`}><img src={image.src} alt={`Selected photo ${index + 1}`} className="w-full h-full object-contain" /></button>
          <button type="button" aria-label={`Remove reel photo ${index + 1}`} title="Remove photo" disabled={locked} onClick={() => removePhoto(index)} className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow"><X className="h-3.5 w-3.5" /></button>
        </div>)}
      </div>}
    </div>}
    <p className="text-xs text-muted-foreground">Up to 12 JPG, PNG or WebP photos · 15 MB each · Plays in selection order · Uses Audio & Background Music above</p>
    <p className="text-xs text-muted-foreground">Optional opening: selected photos are automatically linked before your event MP4. Turn the opening off in Step 3 if you want video only. No separate reel creation is needed.</p>
    <p className="text-xs text-muted-foreground">Natural proportions, no stretching or cropping. Space may appear around photos with a different shape. Contacts use colourful poster icons without a filled panel.</p>
    <fieldset disabled={locked} className="grid gap-4">
      <div className="space-y-2"><Label htmlFor="reel-format">Video Size</Label><select id="reel-format" value={format} onChange={e => setFormat(e.target.value as ReelFormatId)} className="w-full rounded-md border border-input bg-background p-2 text-sm">{REEL_FORMATS.map(f => <option key={f.id} value={f.id}>{f.name} · {getReelExportSize(f.id, quality).width} × {getReelExportSize(f.id, quality).height}</option>)}</select></div>
      <div className="space-y-2"><Label htmlFor="photo-reel-duration">Photo Animation Duration: {duration} seconds</Label><input id="photo-reel-duration" type="range" min={MIN_PHOTO_SECONDS} max="15" step="1" value={duration} onChange={e => { setDuration(Number(e.target.value)); setTime(0); }} className="w-full accent-primary" /></div>
    </fieldset>
    {loading && <p role="status" className="text-sm">Opening photos…</p>}
    {images.length > 0 && <div className="grid md:grid-cols-[240px_1fr] gap-4 items-start">
      <canvas ref={canvas} width={Math.round(dimensions.width * Math.min(1, 480 / dimensions.width))} height={Math.round(dimensions.height * Math.min(1, 480 / dimensions.width))} style={{ aspectRatio: dimensions.width / dimensions.height }} aria-label="Animated photo reel preview" className="w-full max-w-[240px] mx-auto rounded-lg bg-muted" />
      <div className="space-y-4">
        <p className="text-sm font-medium">{images.length} {images.length === 1 ? 'photo' : 'photos'} selected · {(duration / images.length).toFixed(1)} seconds per photo</p>
        <div className="flex gap-2 flex-wrap"><GuidanceButton variant="outline" size="sm" disabled={locked} blockedReason={!logo ? "The school logo is still loading. Please try again shortly." : null} onClick={() => setPlaying(!playing)}><Play className="h-4 w-4 mr-2" />{playing ? 'Pause Animation' : 'Play Animation'}</GuidanceButton><Button variant="outline" size="sm" disabled={locked} onClick={() => { version.current++; setImages([]); setError(''); setPlaying(false); urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = []; }}>Clear Reel Photos</Button></div>
        <Label htmlFor="reel-preview-time">Preview Position: {time.toFixed(1)} seconds</Label><input id="reel-preview-time" type="range" min="0" max={duration} step="0.1" value={time} disabled={locked} onChange={e => { setPlaying(false); setTime(Number(e.target.value)); }} className="w-full accent-primary" />
        <p className="text-xs text-muted-foreground">Photo-only video? Create it here. Combining with an event MP4? Continue to Step 2 below instead.</p>
        <GuidanceButton disabled={locked} blockedReason={!title.trim() ? "Please enter an Event Title above before creating your reel." : !logo ? "The school logo is still loading. Please try again shortly." : null} focusSelector={!title.trim() ? "#reel-title" : undefined} onClick={() => void create()}>{recording ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Film className="h-4 w-4 mr-2" />}{recording ? `Creating Reel… ${progress}%` : 'Create Branded Reel'}</GuidanceButton>
        {!title.trim() && <p className="text-xs text-muted-foreground">Enter an Event Title above before creating.</p>}
        {recording && <><progress aria-label="Reel recording progress" max="100" value={progress} className="w-full" /><Button variant="outline" size="sm" onClick={() => abort.current?.abort()}><Square className="h-3 w-3 mr-2" />Cancel Recording</Button></>}
        <p className="text-xs text-muted-foreground">Keep this tab visible. Recording takes the chosen duration. MP4 when supported; otherwise WebM for download only.</p>
      </div>
    </div>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {result && <div className="space-y-3 border-t border-border pt-4">
      <p role="status" className="font-medium text-sm">Branded {result.file.type === 'video/mp4' ? 'MP4' : 'WebM'} ready · {(result.file.size / 1024 / 1024).toFixed(1)} MB</p>
      <video src={result.url} controls playsInline aria-label="Generated branded reel" className="max-h-96 rounded-lg mx-auto" />
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { const a = document.createElement('a'); a.href = result.url; a.download = result.file.name; document.body.appendChild(a); a.click(); a.remove(); }}><Download className="h-4 w-4 mr-2" />Download {result.file.type === 'video/mp4' ? 'MP4' : 'WebM'}</Button>
        <GuidanceButton disabled={disabled} blockedReason={validateReelFile(result.file)} onClick={() => onUse(result.file, result.duration)}>Use Photo-Only Reel for Publishing</GuidanceButton></div>
      {result.file.type !== 'video/mp4' && <p className="text-xs text-muted-foreground">This browser recorded WebM. Convert it to H.264 MP4 in a video editor before uploading; publishing accepts MP4 only.</p>}
      {result.file.size > 50 * 1024 * 1024 && <p className="text-xs text-destructive">This recording exceeds the 50 MB upload limit. Download and compress it before uploading.</p>}
      <p className="text-xs text-muted-foreground">Nothing is published automatically. Use the existing staff publishing controls and choose your destinations.</p>
    </div>}
  </section>;
}
