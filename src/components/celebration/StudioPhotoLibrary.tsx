import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Images, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loadStudioLibraryPhoto, STUDIO_LIBRARY_PHOTOS, STUDIO_PHOTO_CATEGORIES, type StudioPhotoCategory } from '@/lib/studioPhotoLibrary';

export default function StudioPhotoLibrary({ backgroundImageUrl, active, disabled, onApply }: {
  backgroundImageUrl?: string; active: boolean; disabled: boolean; onApply: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<StudioPhotoCategory>('All');
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function apply(id: string) {
    if (disabled || request.current) return;
    const photo = STUDIO_LIBRARY_PHOTOS.find(item => item.id === id)!;
    if (active && photo.url === backgroundImageUrl) { setError(false); setMessage(`${photo.name} is already applied.`); return; }
    const controller = new AbortController(); request.current = controller;
    setLoading(id); setError(false); setMessage(`Loading ${photo.name}…`);
    try {
      const url = await loadStudioLibraryPhoto(id, controller.signal);
      if (!controller.signal.aborted) { onApply(url); setMessage(`${photo.name} applied — no AI credits used.`); }
    } catch (e) {
      if (!controller.signal.aborted) { setError(true); setMessage(e instanceof Error ? e.message : 'Photo could not load. Please try again.'); }
    } finally { if (request.current === controller) request.current = null; if (!controller.signal.aborted) setLoading(null); }
  }

  return <section aria-label="Curated Free Photo Library" className="rounded-lg border border-primary/20 bg-background overflow-hidden">
    <Button type="button" variant="ghost" aria-expanded={open} aria-controls="studio-photo-library" onClick={() => setOpen(!open)} className="h-auto w-full justify-between gap-2 px-3 py-3 text-left whitespace-normal">
      <span className="flex items-center gap-2"><Images className="h-4 w-4 shrink-0 text-primary" /><span><span className="block text-xs font-semibold">Realistic Online Photos</span><span className="block text-[11px] font-normal text-muted-foreground">8 curated backgrounds · Free · No AI generation</span></span></span>
      <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
    </Button>
    {open && <div id="studio-photo-library" className="space-y-3 border-t border-border p-3">
      <p className="text-[11px] leading-relaxed text-muted-foreground">Tap a photo to apply it to your banner. These are licensed stock scenes, not photographs of our school or students. Your emblem and text stay unchanged.</p>
      <div role="group" aria-label="Photo categories" className="flex flex-wrap gap-1.5">
        {STUDIO_PHOTO_CATEGORIES.map(item => <Button key={item} type="button" size="sm" variant={category === item ? 'default' : 'outline'} aria-pressed={category === item} onClick={() => setCategory(item)} className="h-7 px-2 text-[11px]">{item}</Button>)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {STUDIO_LIBRARY_PHOTOS.filter(photo => category === 'All' || photo.category === category).map(photo => {
          const selected = active && backgroundImageUrl === photo.url;
          return <div key={photo.id} className="min-w-0 space-y-1">
            <button type="button" aria-label={`Apply ${photo.name}`} aria-pressed={selected} disabled={disabled || Boolean(loading)} onClick={() => void apply(photo.id)} className={`relative w-full overflow-hidden rounded-lg border-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${selected ? 'border-primary bg-primary/5' : 'border-border bg-muted/30 hover:border-primary/50'}`}>
              <img src={photo.thumbnail} alt={photo.name} className="h-24 w-full object-contain bg-muted" />
              <span className="flex items-center justify-between gap-1 px-2 py-1.5 text-[11px] font-semibold"><span>{photo.name}</span>{loading === photo.id ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : selected ? <Check className="h-3.5 w-3.5 shrink-0 text-primary" /> : null}</span>
            </button>
            <div className="px-1 text-[10px] leading-snug text-muted-foreground"><span className="block break-words">Photo: {photo.photographer}</span><a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">Source</a><span aria-hidden="true"> · </span><a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">{photo.license}</a></div>
          </div>;
        })}
      </div>
      {message && <p role={error ? 'alert' : 'status'} className={`text-xs ${error ? 'text-destructive' : 'text-muted-foreground'}`}>{message}</p>}
    </div>}
  </section>;
}
