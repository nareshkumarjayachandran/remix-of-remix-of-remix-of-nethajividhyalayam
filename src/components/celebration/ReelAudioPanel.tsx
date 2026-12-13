import { GuidanceButton } from './GuidanceButton';
import { useEffect, useRef, useState } from 'react';
import { Music, Play, Square, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { createReelAudioMix, MUSIC_PRESETS, validateReelAudio, type ReelAudioSettings } from '@/lib/reelAudio';
import { ONLINE_REEL_MUSIC } from '@/lib/reelMusicLibrary';

type Props = { settings: ReelAudioSettings; onChange: (settings: ReelAudioSettings) => void; disabled: boolean; active: boolean; source?: string };
export default function ReelAudioPanel({ settings, onChange, disabled, active, source }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController>();
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState('');
  const selectedMusic = ONLINE_REEL_MUSIC.find(track => track.id === settings.track);
  const stop = () => { controller.current?.abort(); controller.current = undefined; setPreviewing(false); };
  useEffect(() => { stop(); setError(''); }, [settings, source, active, disabled]);
  useEffect(() => { const hidden = () => { if (document.hidden) stop(); }; document.addEventListener('visibilitychange', hidden); return () => { controller.current?.abort(); document.removeEventListener('visibilitychange', hidden); }; }, []);
  const preview = async () => {
    stop(); setError(''); const current = new AbortController(); controller.current = current; setPreviewing(true);
    let video: HTMLVideoElement | undefined;
    try {
      if (source) { video = document.createElement('video'); video.src = source; video.playsInline = true; }
      const mix = await createReelAudioMix(settings, current.signal, video, true);
      current.signal.addEventListener('abort', () => { void mix.dispose(); }, { once: true });
      if (current.signal.aborted) { await mix.dispose(); return; }
      mix.start();
      if (video) { video.onended = stop; await video.play(); }
    } catch (cause) { if (!current.signal.aborted) { setError((cause as Error).message); stop(); } }
  };
  return <section aria-label="Reel audio and background music" className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
    <h3 className="font-semibold flex items-center gap-2"><Music className="h-4 w-4 text-primary" />Audio &amp; Background Music</h3>
    <fieldset disabled={disabled} className="space-y-3">
      <Label htmlFor="reel-music">Music Selection</Label>
      <select id="reel-music" value={settings.track} onChange={e => onChange({ ...settings, track: e.target.value })} className="w-full rounded-md border border-input bg-background p-2 text-sm">
        <option value="none">Original Video Sound · Default</option>
        <optgroup label="Free Online Instrumentals · CC0">
          {ONLINE_REEL_MUSIC.map(track => <option key={track.id} value={track.id}>{track.name}</option>)}
        </optgroup>
        <optgroup label="Original Instrumental Loops">
          {MUSIC_PRESETS.map(preset => <option key={preset.id} value={preset.id}>{preset.name}</option>)}
        </optgroup>
        <option value="custom">Uploaded Music</option>
      </select>
      {selectedMusic && <div className="text-xs text-muted-foreground space-y-1">
        <p>Music: {selectedMusic.title} — {selectedMusic.artist}. {selectedMusic.license}; free to use, no attribution required.</p>
        <p><a className="underline" href={selectedMusic.source} target="_blank" rel="noopener noreferrer">Track source &amp; permission</a>{' · '}<a className="underline" href={selectedMusic.licenseUrl} target="_blank" rel="noopener noreferrer">CC0 licence</a></p>
      </div>}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => input.current?.click()}><Upload className="h-4 w-4 mr-2" />Upload Audio</Button>
        {settings.file && <><span className="text-xs break-all">{settings.file.name}</span><Button size="icon" variant="outline" className="h-7 w-7" aria-label="Remove uploaded music" onClick={() => onChange({ ...settings, file: undefined, track: 'none' })}><X className="h-4 w-4" /></Button></>}
      </div>
      <input ref={input} type="file" accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav" aria-label="Choose reel audio" className="hidden" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; const invalid = validateReelAudio(file); setError(invalid ?? ''); if (!invalid) onChange({ ...settings, track: 'custom', file }); }} />
      <Label htmlFor="reel-music-blend">Background Blend: {settings.blend}%</Label>
      <input id="reel-music-blend" type="range" min="0" max="100" step="1" value={settings.blend} disabled={settings.track === 'none'} onChange={e => onChange({ ...settings, blend: Number(e.target.value) })} className="w-full accent-primary" />
      <p className="text-xs text-muted-foreground">0% = original sound only · 25% = soft music blend · 100% = music only. Select music to enable blending.</p>
      <Label htmlFor="reel-original-level">Original Video Sound: {settings.original}%</Label>
      <input id="reel-original-level" type="range" min="0" max="100" step="1" value={settings.original} onChange={e => onChange({ ...settings, original: Number(e.target.value) })} className="w-full accent-primary" />
      <Label className="flex items-center gap-2"><input type="checkbox" checked={settings.original === 0} onChange={e => onChange({ ...settings, original: e.target.checked ? 0 : 100 })} />Mute Original Video Sound</Label>
      <GuidanceButton size="sm" variant="outline" blockedReason={settings.track === "custom" && !settings.file ? "Upload your music file first, or choose another Music Selection." : !source && settings.track === "none" ? "Upload an event MP4 to preview original sound, or choose background music." : null} focusSelector="#reel-music" onClick={() => void preview()}><Play className="h-4 w-4 mr-2" />{previewing ? 'Restart Audio Preview' : 'Preview Audio Mix'}</GuidanceButton>
    </fieldset>
    {previewing && <Button size="sm" variant="outline" onClick={stop}><Square className="h-4 w-4 mr-2" />Stop Audio Preview</Button>}
    <p className="text-xs text-muted-foreground">Applies to photo-only reels and the entire baked MP4, including its opening. Short music loops repeat. Preview here plays from the source beginning; preview the finished MP4 for your trimmed mix.</p>
    <p className="text-xs text-muted-foreground">Free Online Instrumentals are public-domain/CC0 tracks from the preserved FreePD collection. Original loops remain available. No AI credits used. Automated social platforms can still make mistaken copyright claims; keep the track source and licence. Upload MP3, M4A or WAV up to 25 MB only with permission for every destination; Instagram/WhatsApp music licences do not automatically cover other sites.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}
