import { useEffect, useRef, useState } from 'react';
import { Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import AnimatedReelLabel from './AnimatedReelLabel';
import type { ReelLabelStyle } from '@/lib/reelComposer';

export default function BrandedVideoPlayer({ src, title, date = '', branding = true, active = true, onError, labelStyle }: { src: string; title: string; date?: string; branding?: boolean; active?: boolean; onError?: () => void; labelStyle?: ReelLabelStyle }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [intro, setIntro] = useState(true);
  const [ratio, setRatio] = useState(9 / 16);
  // Pausing on tab changes keeps the separate photo workflow silent.
  useEffect(() => { if (!active) video.current?.pause(); }, [active]);
  return (
    <div ref={frame} style={{ '--video-ratio': ratio, aspectRatio: String(ratio) } as React.CSSProperties} className="group relative w-full max-w-[min(100%,36rem,calc(70svh*var(--video-ratio)))] mx-auto overflow-hidden rounded-lg bg-muted fullscreen:max-w-none fullscreen:h-full fullscreen:[aspect-ratio:auto] fullscreen:rounded-none">
      <video ref={video} src={src} controls controlsList="nofullscreen" playsInline preload="metadata" aria-label="Event video preview" className="block w-full h-full object-fill group-[:fullscreen]:h-full" onLoadedMetadata={event => { const v = event.currentTarget; if (v.videoWidth && v.videoHeight) setRatio(v.videoWidth / v.videoHeight); }} onTimeUpdate={event => setIntro(event.currentTarget.currentTime < 4)} onError={onError} />
      {branding && <>
        <img src={SCHOOL_BRAND.emblemPath} alt={`${SCHOOL_BRAND.name} emblem`} className="pointer-events-none absolute top-3 left-3 w-14 h-14 md:w-20 md:h-20 rounded-full object-contain" />
        {labelStyle && <AnimatedReelLabel video={video} title={title} date={date} style={labelStyle} active={active} />}
        {!labelStyle && intro && title && <div className="pointer-events-none absolute bottom-16 inset-x-3 bg-primary text-primary-foreground p-3 text-center animate-fade-up motion-reduce:animate-none rounded-md">
          <p className="font-serif font-bold text-base md:text-xl break-words">{title}</p>
          {date && <p className="mt-1 text-xs">{date}</p>}
        </div>}
      </>}
      <Button type="button" size="icon" variant="secondary" className="absolute top-3 right-3" aria-label="Full-screen video" title="Full-screen video" onClick={() => { void frame.current?.requestFullscreen().catch(() => undefined); }}><Maximize className="w-4 h-4" /></Button>
    </div>
  );
}