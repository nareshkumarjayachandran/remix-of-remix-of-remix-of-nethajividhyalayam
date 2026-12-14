import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, Download, Film, Loader2, Trash2, Upload } from 'lucide-react';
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
import { DEFAULT_TITLE_SECONDS, type TitleTiming, REEL_LABELS, type ReelQuality, type ReelLabelStyle } from '@/lib/reelComposer';

import { DEFAULT_REEL_AUDIO } from '@/lib/reelAudio';
import ReelAudioPanel from './ReelAudioPanel';

type SelectedReel = { url: string; name: string; size: number; duration: number; file: File };

export default function EventVideoPanel({ active, studioPhoto }: { active: boolean; studioPhoto?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionVersion = useRef(0);
  const pendingUrl = useRef<string | null>(null);
  const [reel, setReel] = useState<SelectedReel | null>(null);
  const [finished, setFinished] = useState<SelectedReel | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [alreadyBranded, setAlreadyBranded] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [composing, setComposing] = useState(false);
  const [branding, setBranding] = useState(false);
  const [quality, setQuality] = useState<ReelQuality>('smooth');
  const [titleDuration, setTitleDuration] = useState(DEFAULT_TITLE_SECONDS);
  const [titleTiming, setTitleTiming] = useState<TitleTiming>('start');
  const [titleDelay, setTitleDelay] = useState(5);
  const [labelStyle, setLabelStyle] = useState<ReelLabelStyle>('gold');
  const [opening, setOpening] = useState<PhotoOpening>();
  const [audioSettings, setAudioSettings] = useState(DEFAULT_REEL_AUDIO);

  useEffect(() => () => { if (finished) URL.revokeObjectURL(finished.url); }, [finished]);
  useEffect(() => { setFinished(null); }, [reel, title, date, labelStyle, titleDuration, titleTiming, titleDelay, opening, quality, audioSettings]);
  const output = finished ?? reel;
  const ready = Boolean(output && (finished || alreadyBranded) && !validateReelFile(output.file) && !validateReelDuration(output.duration));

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

  const videoPreview = output ? (
        <div className="space-y-3">
          <BrandedVideoPlayer key={output.url} src={output.url} title={title} date={date} branding={!ready} labelStyle={labelStyle} titleDuration={titleDuration} titleTiming={titleTiming} titleDelay={titleDelay} active={active} onError={() => setError('This video cannot play here. Try an MP4 with H.264 video and AAC audio.')} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium break-all">{output.name}</span>
            <span className="text-muted-foreground">{output.duration.toFixed(1)} seconds · {(output.size / (1024 * 1024)).toFixed(1)} MB</span>
          </div>
          {ready && <Button variant="outline" onClick={() => { const link = document.createElement('a'); link.href = output.url; link.download = output.name; document.body.appendChild(link); link.click(); link.remove(); }}><Download className="h-4 w-4 mr-2" />Download Finished MP4</Button>}
        </div>
      ) : <div className="min-h-64 flex items-center justify-center border border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground"><Film className="w-12 h-12" aria-hidden="true" /></div>;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
        <h2 className="font-serif text-xl font-bold text-primary">Event Video Reel</h2>
        <p className="text-sm text-muted-foreground">One connected workspace: optional photo opening → event video → finished MP4 → website.</p>
        <ol aria-label="Video creation steps" className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs font-medium">
          {['1 · Select Photos', '2 · Upload MP4', '3 · Trim & Bake', '4 · Preview & Publish'].map((step, index) => <li key={step} className="rounded-lg border bg-background p-2 flex items-center gap-2">{(index === 0 ? opening : index === 1 ? reel : ready) ? <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> : <Film className="h-4 w-4 text-muted-foreground shrink-0" />}{step}</li>)}
        </ol>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <fieldset disabled={publishing || composing || branding} className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2"><Label htmlFor="reel-title">Event Title</Label><Input id="reel-title" maxLength={160} value={title} onChange={event => setTitle(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="reel-date">Event Date</Label><Input id="reel-date" type="date" value={date} onChange={event => setDate(event.target.value)} /></div>
        <Label className="flex items-center gap-2 sm:col-span-2"><Checkbox checked={alreadyBranded} onCheckedChange={value => { setAlreadyBranded(value === true); setFinished(null); }} />MP4 already includes the school logo and title</Label>
      </fieldset>
      <fieldset disabled={publishing || composing || branding} className="space-y-2">
        <legend className="text-sm font-medium mb-2">Animated Occasion Label</legend>
        <div className="flex flex-wrap gap-2">{REEL_LABELS.map(style => <Button key={style.id} size="sm" variant={labelStyle === style.id ? 'default' : 'outline'} aria-pressed={labelStyle === style.id} onClick={() => setLabelStyle(style.id)}>{style.name}</Button>)}</div>
        <p className="text-xs text-muted-foreground">Your chosen label is included in the finished MP4 when you bake. School name appears for the first 5 seconds. Event Title uses the timing and duration below.</p>
        <Label htmlFor="reel-quality">Video Quality</Label>
        <select id="reel-quality" value={quality} onChange={e => setQuality(e.target.value as ReelQuality)} className="w-full rounded-md border border-input bg-background p-2 text-sm"><option value="smooth">Smooth HD · Recommended for reliable recording</option><option value="full">Full HD · Best on a powerful computer</option></select>
        <p className="text-xs text-muted-foreground">Smooth HD reduces recording load while keeping every edge visible. Use Full HD when your computer records smoothly.</p>
        <Label htmlFor="event-title-duration">Event Title Duration: {titleDuration} seconds</Label>
        <input id="event-title-duration" type="range" min="1" max="90" step="1" value={titleDuration} onChange={e => setTitleDuration(Number(e.target.value))} className="w-full accent-primary" />
        <Label>Event Title Timing</Label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Event Title Timing">{([['start', 'Video Start (0s)'], ['delay', `After ${titleDelay} Seconds`], ['outro', 'Final Seconds (Outro)']] as const).map(([id, name]) => <Button key={id} type="button" size="sm" variant={titleTiming === id ? 'default' : 'outline'} className="event-title-timing" aria-pressed={titleTiming === id} onClick={() => setTitleTiming(id)}>{name}</Button>)}</div>
        {titleTiming === 'delay' && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-accent/40 bg-accent/10 p-3">
          <Label htmlFor="event-title-delay">Start title after</Label>
          <select id="event-title-delay" value={titleDelay} onChange={e => setTitleDelay(Number(e.target.value))} className="rounded-md border border-input bg-background p-2 text-sm font-semibold">
            {Array.from({ length: 15 }, (_, i) => i + 1).map(seconds => <option key={seconds} value={seconds}>{seconds} {seconds === 1 ? 'second' : 'seconds'}</option>)}
          </select>
          <span className="text-xs text-muted-foreground">Delay is separate from title duration.</span>
        </div>}
        <p className="text-xs text-muted-foreground">{titleTiming === 'start' ? 'Title appears at the very start of the video.' : titleTiming === 'delay' ? `Opening footage plays for ${titleDelay} seconds, then the title appears. Short videos fit the title within the available time.` : 'Title appears near the end and finishes exactly when the video ends.'}</p>
        <p className="text-xs text-muted-foreground">Fades out at the selected time, or when the video ends. Applies to all four label styles, photo reels and baked MP4s.</p>
      </fieldset>
      <ReelAudioPanel settings={audioSettings} active={active} disabled={publishing || composing || branding || checking} source={reel?.url} onChange={settings => { setAudioSettings(settings); setAlreadyBranded(false); }} />
      <PhotoReelCreator audioSettings={audioSettings} quality={quality} titleDuration={titleDuration} titleTiming={titleTiming} titleDelay={titleDelay} title={title} date={date} style={labelStyle} active={active} disabled={publishing || checking || branding} onOpeningChange={setOpening} onBusyChange={setComposing} studioPhoto={studioPhoto} onUse={(file, duration) => {
        const invalid = validateReelFile(file) || validateReelDuration(duration);
        if (invalid) { setError(invalid); return; }
        selectionVersion.current++; if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current); pendingUrl.current = null;
        setChecking(false); setError(''); setAlreadyBranded(true);
        setReel({ url: URL.createObjectURL(file), name: file.name, size: file.size, duration, file });
      }} />
      <section className="rounded-xl border bg-muted/20 p-4 space-y-3" aria-label="Upload event video">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-primary">2. Upload Event MP4</h3>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => inputRef.current?.click()} disabled={checking || publishing}>
            {checking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {checking ? 'Checking Video…' : reel ? 'Replace MP4 Video' : 'Upload MP4 Video'}
          </Button>
          {reel && <Button variant="outline" aria-label="Remove video" title="Remove video" disabled={publishing || composing} onClick={() => { setReel(null); setFinished(null); setError(''); setBranding(false); setAlreadyBranded(false); }}><Trash2 className="w-4 h-4" /></Button>}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="video/mp4,.mp4" aria-label="Choose MP4 video" className="hidden" onChange={(event) => void selectVideo(event)} />
        <p className="text-xs text-muted-foreground">Source MP4 up to 150 MB. Five-minute and longer videos supported; Step 3 selects the portion to use. The original file stays unchanged.</p>
        {opening && <p className="text-sm font-medium text-primary">Linked opening: {opening.images.length} photos · {opening.duration} seconds</p>}
      </section>
      {!ready && videoPreview}
      {reel && <div hidden={Boolean(finished)}>
        <VideoBrander audioSettings={audioSettings} quality={quality} titleDuration={titleDuration} titleTiming={titleTiming} titleDelay={titleDelay} key={reel.url} source={reel} opening={opening} active={active && !finished} title={title} date={date} style={labelStyle} disabled={publishing || composing || checking} onBusyChange={setBranding} onBranded={(file, duration) => {
          setError(''); setFinished({ url: URL.createObjectURL(file), name: file.name, size: file.size, duration, file });
        }} />
      </div>}
      <section id="event-video-publishing" aria-label="Preview and publish finished video" className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
        <h3 className="font-semibold text-primary">4. Preview &amp; Publish to Website</h3>
        {ready && videoPreview}
        {ready ? <div role="status" className="rounded-lg border bg-background p-3 space-y-2">
          <p className="font-semibold flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-primary" />Finished MP4 Ready</p>
          <p className="text-sm text-muted-foreground">The video above is linked to website publishing below. Preview or download it before publishing.</p>
          {finished && <Button variant="outline" size="sm" disabled={publishing} onClick={() => setFinished(null)}>Edit Cut &amp; Opening</Button>}
        </div> : <p className="text-sm text-muted-foreground">Complete Step 3 to link your finished MP4 here. Photo-only reels can use “Use Photo-Only Reel for Publishing”.</p>}
        <VideoPublishPanel file={ready && !composing && !branding && !checking ? output?.file ?? null : null} duration={output?.duration ?? 0} title={title} date={date} alreadyBranded={ready} onBusyChange={setPublishing} />
      </section>
    </div>
  );
}