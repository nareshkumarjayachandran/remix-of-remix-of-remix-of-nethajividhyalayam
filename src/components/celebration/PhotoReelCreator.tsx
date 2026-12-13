import { useEffect, useRef, useState } from 'react';
import { Download, Film, Loader2, Play, Square, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import { drawPhotoReel, getReelFormat, REEL_FORMATS, loadReelImage, recordPhotoReel, validateReelPhotos, type ReelFormatId, type ReelLabelStyle } from '@/lib/reelComposer';
import { readReelDuration, validateReelFile } from '@/lib/celebrationVideo';

export type PhotoOpening = { images: HTMLImageElement[]; duration: number; format: ReelFormatId };
type Props = { title: string; date: string; style: ReelLabelStyle; active: boolean; disabled: boolean; studioPhoto?: string; onUse: (file: File, duration: number) => void; onOpeningChange: (opening: PhotoOpening | undefined) => void; onBusyChange: (busy: boolean) => void };
export default function PhotoReelCreator({ title, date, style, active, disabled, studioPhoto, onUse, onOpeningChange, onBusyChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const abort = useRef<AbortController>();
  const version = useRef(0);
  const urls = useRef<string[]>([]);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [logo, setLogo] = useState<HTMLImageElement>();
  const [duration, setDuration] = useState(10);
  const motion = 0; // No zoom: preserve all source edges.
  const [format, setFormat] = useState<ReelFormatId>('vertical');
  const dimensions = getReelFormat(format);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(1);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ file: File; url: string; duration: number }>();
  const settings = { title, date, style, duration, motion, format };
  const locked = disabled || loading || recording;
  useEffect(() => { onOpeningChange(images.length ? { images, duration, format } : undefined); }, [images, duration, format, onOpeningChange]);
  useEffect(() => { onBusyChange(recording); return () => onBusyChange(false); }, [recording, onBusyChange]);
  useEffect(() => {
    let mounted = true;
    void loadReelImage(SCHOOL_BRAND.emblemPath).then(image => { if (mounted) setLogo(image); }).catch(() => { if (mounted) setError('The school logo could not load. Reload before creating a reel.'); });
    return () => { mounted = false; version.current++; abort.current?.abort(); urls.current.forEach(url => URL.revokeObjectURL(url)); };
  }, []);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => { setResult(undefined); }, [images, title, date, style, duration, motion, format]);
  useEffect(() => {
    if (!active) { setPlaying(false); abort.current?.abort(); }
  }, [active]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) { setPlaying(false); abort.current?.abort(); } };
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, []);
  useEffect(() => {
    if (!canvas.current || !images.length || !logo) return;
    const ctx = canvas.current.getContext('2d');
    if (ctx) drawPhotoReel(ctx, images, logo, settings, time);
  }, [images, logo, title, date, style, duration, motion, time, format]);
  useEffect(() => {
    if (!playing || !active) return;
    let frame = 0; const start = performance.now() - time * 1000;
    const tick = (now: number) => { setTime(((now - start) / 1000) % duration); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
    // Preview time is updated by this animation, not a reason to restart it.
  }, [playing, active, duration]);
  const loadPhotos = async (sources: string[], temporary: boolean) => {
    const current = ++version.current; setLoading(true); setError(''); setPlaying(false);
    try {
      const decoded = await Promise.all(sources.map(loadReelImage));
      if (current !== version.current) { if (temporary) sources.forEach(url => URL.revokeObjectURL(url)); return; }
      urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = temporary ? sources : [];
      setImages(decoded); setTime(1);
    } catch {
      if (temporary) sources.forEach(url => URL.revokeObjectURL(url));
      if (current === version.current) setError('A photo could not open. Try another JPG, PNG or WebP.');
    } finally { if (current === version.current) setLoading(false); }
  };
  const create = async () => {
    if (!logo || !images.length || !title.trim()) return;
    setRecording(true); setPlaying(false); setError(''); setResult(undefined); setProgress(0);
    const controller = new AbortController(); abort.current = controller;
    const output = document.createElement('canvas'); output.width = dimensions.width; output.height = dimensions.height;
    const ctx = output.getContext('2d')!;
    try {
      const blob = await recordPhotoReel(output, t => drawPhotoReel(ctx, images, logo, settings, t), duration, controller.signal, setProgress);
      const mp4 = blob.type.startsWith('video/mp4');
      const file = new File([blob], `Nethaji-Vidhyalayam-Reel-${format}.${mp4 ? 'mp4' : 'webm'}`, { type: mp4 ? 'video/mp4' : 'video/webm' });
      const url = URL.createObjectURL(file);
      try {
        const actualDuration = mp4 ? await readReelDuration(url) : duration;
        if (controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
        setResult({ file, url, duration: actualDuration });
      } catch (cause) { URL.revokeObjectURL(url); throw cause; }
    } catch (cause) { setError((cause as Error).name === 'AbortError' ? 'Recording cancelled. Keep this tab visible during recording.' : (cause as Error).message); }
    finally { setRecording(false); abort.current = undefined; }
  };
  return <section aria-label="Photo-to-video reel creator" className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="font-semibold flex items-center gap-2"><Film className="h-4 w-4" />Photo-to-Video Reel</h3><p className="text-xs text-muted-foreground mt-1">Full-frame photos · Animated labels · Logo baked into every frame · No AI generation</p></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={locked} onClick={() => input.current?.click()}><Upload className="h-4 w-4 mr-2" />{images.length ? 'Replace Reel Photos' : 'Choose Reel Photos'}</Button>
        <Button variant="outline" size="sm" disabled={locked || !studioPhoto} onClick={() => studioPhoto && void loadPhotos([studioPhoto], false)}>Use Studio Photo</Button>
      </div>
    </div>
    <input ref={input} className="hidden" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choose reel photos" onChange={e => {
      const files = Array.from(e.target.files ?? []); e.target.value = ''; if (!files.length) return;
      const invalid = validateReelPhotos(files); if (invalid) { setError(invalid); return; }
      void loadPhotos(files.map(file => URL.createObjectURL(file)), true);
    }} />
    <p className="text-xs text-muted-foreground">Up to 12 JPG, PNG or WebP photos · 15 MB each · Plays in selection order · Silent reel</p>
    <p className="text-xs text-muted-foreground">To use these photos as an opening, upload an event MP4 and enable “Add photo animation before event video” below. You do not need to create a separate reel first.</p>
    <p className="text-xs text-muted-foreground">Natural proportions, no stretching or cropping. Space may appear around photos with a different shape. Contacts use colourful poster icons without a filled panel.</p>
    <fieldset disabled={locked} className="grid gap-4">
      <div className="space-y-2"><Label htmlFor="reel-format">Video Size</Label><select id="reel-format" value={format} onChange={e => setFormat(e.target.value as ReelFormatId)} className="w-full rounded-md border border-input bg-background p-2 text-sm">{REEL_FORMATS.map(f => <option key={f.id} value={f.id}>{f.name} · {f.width} × {f.height}</option>)}</select></div>
      <div className="space-y-2"><Label htmlFor="photo-reel-duration">Total Duration: {duration} seconds</Label><input id="photo-reel-duration" type="range" min="5" max="15" step="1" value={duration} onChange={e => { setDuration(Number(e.target.value)); setTime(1); }} className="w-full accent-primary" /></div>
    </fieldset>
    {loading && <p role="status" className="text-sm">Opening photos…</p>}
    {images.length > 0 && <div className="grid md:grid-cols-[240px_1fr] gap-4 items-start">
      <canvas ref={canvas} width={dimensions.width} height={dimensions.height} style={{ aspectRatio: dimensions.width / dimensions.height }} aria-label="Animated photo reel preview" className="w-full max-w-[240px] mx-auto rounded-lg bg-muted" />
      <div className="space-y-4">
        <p className="text-sm font-medium">{images.length} {images.length === 1 ? 'photo' : 'photos'} selected · {(duration / images.length).toFixed(1)} seconds per photo</p>
        <div className="flex gap-2 flex-wrap"><Button variant="outline" size="sm" disabled={locked || !logo} onClick={() => setPlaying(!playing)}><Play className="h-4 w-4 mr-2" />{playing ? 'Pause Animation' : 'Play Animation'}</Button><Button variant="outline" size="sm" disabled={locked} onClick={() => { version.current++; setImages([]); setError(''); setPlaying(false); urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = []; }}>Clear Reel Photos</Button></div>
        <Label htmlFor="reel-preview-time">Preview Position: {time.toFixed(1)} seconds</Label><input id="reel-preview-time" type="range" min="0" max={duration} step="0.1" value={time} disabled={locked} onChange={e => { setPlaying(false); setTime(Number(e.target.value)); }} className="w-full accent-primary" />
        <Button disabled={locked || !logo || !title.trim()} onClick={() => void create()}>{recording ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Film className="h-4 w-4 mr-2" />}{recording ? `Creating Reel… ${progress}%` : 'Create Branded Reel'}</Button>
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
        <Button disabled={disabled || Boolean(validateReelFile(result.file))} onClick={() => onUse(result.file, result.duration)}>Use Reel for Publishing</Button></div>
      {result.file.type !== 'video/mp4' && <p className="text-xs text-muted-foreground">This browser recorded WebM. Convert it to H.264 MP4 in a video editor before uploading; publishing accepts MP4 only.</p>}
      {result.file.size > 50 * 1024 * 1024 && <p className="text-xs text-destructive">This recording exceeds the 50 MB upload limit. Download and compress it before uploading.</p>}
      <p className="text-xs text-muted-foreground">Nothing is published automatically. Use the existing staff publishing controls and choose your destinations.</p>
    </div>}
  </section>;
}
