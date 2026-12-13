import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Download, Film, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { validateReelFile, validateReelDuration, readReelDuration } from '@/lib/celebrationVideo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import BrandedVideoPlayer from './BrandedVideoPlayer';
import VideoPublishPanel from './VideoPublishPanel';
import PhotoReelCreator, { type PhotoOpening } from './PhotoReelCreator';
import VideoBrander from './VideoBrander';
import { validateSourceVideo } from '@/lib/reelEditing';
import { REEL_LABELS, type ReelLabelStyle } from '@/lib/reelComposer';

type SelectedReel = { url: string; name: string; size: number; duration: number; file: File };

export default function EventVideoPanel({ active, studioPhoto }: { active: boolean; studioPhoto?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionVersion = useRef(0);
  const pendingUrl = useRef<string | null>(null);
  const [reel, setReel] = useState<SelectedReel | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [alreadyBranded, setAlreadyBranded] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [composing, setComposing] = useState(false);
  const [branding, setBranding] = useState(false);
  const [labelStyle, setLabelStyle] = useState<ReelLabelStyle>('gold');
  const [opening, setOpening] = useState<PhotoOpening>();

  useEffect(() => () => { if (reel) URL.revokeObjectURL(reel.url); }, [reel]);
  useEffect(() => () => {
    selectionVersion.current += 1;
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
  }, []);

  const selectVideo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const version = ++selectionVersion.current;
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    pendingUrl.current = null;
    setChecking(false);
    setError('');
    const fileError = validateSourceVideo(file);
    if (fileError) { setError(fileError); return; }
    const url = URL.createObjectURL(file);
    pendingUrl.current = url;
    setChecking(true);
    try {
      const duration = await readReelDuration(url);
      if (version !== selectionVersion.current) return;
      if (!Number.isFinite(duration) || duration <= 0) throw new Error('Could not read this video’s duration.');
      setAlreadyBranded(false);
      setBranding(false);
      setReel({ url, name: file.name, size: file.size, duration, file });
      pendingUrl.current = null;
    } catch (cause) {
      if (version === selectionVersion.current) {
        setError(cause instanceof Error ? cause.message : 'Could not open this video.');
      }
    } finally {
      if (pendingUrl.current === url) { URL.revokeObjectURL(url); pendingUrl.current = null; }
      if (version === selectionVersion.current) setChecking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-bold text-primary">Event Video Reel</h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => inputRef.current?.click()} disabled={checking || publishing}>
            {checking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {checking ? 'Checking Video…' : reel ? 'Replace MP4 Video' : 'Upload MP4 Video'}
          </Button>
          {reel && <Button variant="outline" aria-label="Remove video" title="Remove video" disabled={publishing || composing} onClick={() => { setReel(null); setError(''); setBranding(false); setAlreadyBranded(false); }}><Trash2 className="w-4 h-4" /></Button>}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="video/mp4,.mp4" aria-label="Choose MP4 video" className="hidden" onChange={(event) => void selectVideo(event)} />
      <p className="text-sm text-muted-foreground">Source MP4 up to 150 MB · Five-minute and longer videos supported · Select a cut below · Finished MP4 up to 90 seconds / 50 MB</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <fieldset disabled={publishing || composing || branding} className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2"><Label htmlFor="reel-title">Event Title</Label><Input id="reel-title" maxLength={160} value={title} onChange={event => setTitle(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="reel-date">Event Date</Label><Input id="reel-date" type="date" value={date} onChange={event => setDate(event.target.value)} /></div>
        <Label className="flex items-center gap-2 sm:col-span-2"><Checkbox checked={alreadyBranded} onCheckedChange={value => setAlreadyBranded(value === true)} />MP4 already includes the school logo and title</Label>
      </fieldset>
      <fieldset disabled={publishing || composing || branding} className="space-y-2">
        <legend className="text-sm font-medium mb-2">Animated Occasion Label</legend>
        <div className="flex flex-wrap gap-2">{REEL_LABELS.map(style => <Button key={style.id} size="sm" variant={labelStyle === style.id ? 'default' : 'outline'} aria-pressed={labelStyle === style.id} onClick={() => setLabelStyle(style.id)}>{style.name}</Button>)}</div>
        <p className="text-xs text-muted-foreground">For uploaded MP4s, these animated styles are preview-only. Photo reels below bake your chosen style into the video.</p>
      </fieldset>
      <PhotoReelCreator title={title} date={date} style={labelStyle} active={active} disabled={publishing || checking || branding} onOpeningChange={setOpening} onBusyChange={setComposing} studioPhoto={studioPhoto} onUse={(file, duration) => {
        const invalid = validateReelFile(file) || validateReelDuration(duration);
        if (invalid) { setError(invalid); return; }
        selectionVersion.current++; if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current); pendingUrl.current = null;
        setChecking(false); setError(''); setAlreadyBranded(true);
        setReel({ url: URL.createObjectURL(file), name: file.name, size: file.size, duration, file });
      }} />
      {reel ? (
        <div className="space-y-3">
          <BrandedVideoPlayer key={reel.url} src={reel.url} title={title} date={date} branding={!alreadyBranded} labelStyle={labelStyle} active={active} onError={() => setError('This video cannot play here. Try an MP4 with H.264 video and AAC audio.')} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium break-all">{reel.name}</span>
            <span className="text-muted-foreground">{reel.duration.toFixed(1)} seconds · {(reel.size / (1024 * 1024)).toFixed(1)} MB</span>
          </div>
          {alreadyBranded && <Button variant="outline" onClick={() => { const link = document.createElement('a'); link.href = reel.url; link.download = reel.name; document.body.appendChild(link); link.click(); link.remove(); }}><Download className="h-4 w-4 mr-2" />Download Finished MP4</Button>}
        </div>
      ) : <div className="min-h-64 flex items-center justify-center border border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground"><Film className="w-12 h-12" aria-hidden="true" /></div>}
      {reel && (!alreadyBranded || reel.duration > 90 || reel.size > 50 * 1024 * 1024) && <VideoBrander key={reel.url} source={reel} opening={opening} active={active} title={title} date={date} style={labelStyle} disabled={publishing || composing || checking} onBusyChange={setBranding} onBranded={(file, duration) => {
        selectionVersion.current++; setError(''); setAlreadyBranded(true);
        setReel({ url: URL.createObjectURL(file), name: file.name, size: file.size, duration, file });
      }} />}
      {!alreadyBranded && <p className="text-xs text-muted-foreground">Until you bake it in, the animated title and logo appear only in the website player.</p>}
      <VideoPublishPanel file={composing || branding ? null : reel?.file ?? null} duration={reel?.duration ?? 0} title={title} date={date} alreadyBranded={alreadyBranded} onBusyChange={setPublishing} />
    </div>
  );
}