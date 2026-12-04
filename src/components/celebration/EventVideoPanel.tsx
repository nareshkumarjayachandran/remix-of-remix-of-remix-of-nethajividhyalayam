import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Film, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { validateReelFile, validateReelDuration, readReelDuration } from '@/lib/celebrationVideo';

type SelectedReel = { url: string; name: string; size: number; duration: number };

export default function EventVideoPanel({ active }: { active: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const selectionVersion = useRef(0);
  const pendingUrl = useRef<string | null>(null);
  const [reel, setReel] = useState<SelectedReel | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => { if (reel) URL.revokeObjectURL(reel.url); }, [reel]);
  useEffect(() => () => {
    selectionVersion.current += 1;
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
  }, []);
  useEffect(() => { if (!active) playerRef.current?.pause(); }, [active]);

  const selectVideo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const version = ++selectionVersion.current;
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    pendingUrl.current = null;
    setChecking(false);
    setError('');
    const fileError = validateReelFile(file);
    if (fileError) { setError(fileError); return; }
    const url = URL.createObjectURL(file);
    pendingUrl.current = url;
    setChecking(true);
    try {
      const duration = await readReelDuration(url);
      if (version !== selectionVersion.current) return;
      const durationError = validateReelDuration(duration);
      if (durationError) throw new Error(durationError);
      setReel({ url, name: file.name, size: file.size, duration });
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
          <Button onClick={() => inputRef.current?.click()} disabled={checking}>
            {checking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {checking ? 'Checking Video…' : reel ? 'Replace MP4 Video' : 'Upload MP4 Video'}
          </Button>
          {reel && <Button variant="outline" aria-label="Remove video" title="Remove video" onClick={() => { playerRef.current?.pause(); setReel(null); setError(''); }}><Trash2 className="w-4 h-4" /></Button>}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="video/mp4,.mp4" aria-label="Choose MP4 video" className="hidden" onChange={(event) => void selectVideo(event)} />
      <p className="text-sm text-muted-foreground">MP4 · Up to 90 seconds · Maximum 50 MB</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {reel ? (
        <div className="space-y-3">
          <video ref={playerRef} key={reel.url} src={reel.url} controls playsInline preload="metadata" aria-label="Event video preview" className="w-full max-h-[65vh] min-h-48 object-contain rounded-lg bg-muted" onError={() => setError('This video cannot play here. Try an MP4 with H.264 video and AAC audio.')} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium break-all">{reel.name}</span>
            <span className="text-muted-foreground">{reel.duration.toFixed(1)} seconds · {(reel.size / (1024 * 1024)).toFixed(1)} MB</span>
          </div>
        </div>
      ) : <div className="min-h-64 flex items-center justify-center border border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground"><Film className="w-12 h-12" aria-hidden="true" /></div>}
      <p className="text-xs text-muted-foreground">Preview only — video is not saved, published, or sent to Facebook or Instagram.</p>
    </div>
  );
}