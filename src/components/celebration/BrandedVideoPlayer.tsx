import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SCHOOL_BRAND } from '@/lib/celebrationPresets';
import AnimatedReelLabel from './AnimatedReelLabel';
import { fitMediaRect, type ReelLabelStyle, type TitleTiming } from '@/lib/reelComposer';

export default function BrandedVideoPlayer({ src, title, date = '', branding = true, active = true, onError, labelStyle, titleDuration, titleTiming, titleDelay }: { src: string; title: string; date?: string; branding?: boolean; active?: boolean; onError?: () => void; labelStyle?: ReelLabelStyle; titleDuration?: number; titleDelay?: number; titleTiming?: TitleTiming }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ratio, setRatio] = useState(9 / 16);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setBounds({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const content = fitMediaRect(ratio, 1, bounds.width, bounds.height);
  // Pausing on tab changes keeps the separate photo workflow silent.
  useEffect(() => { if (!active) video.current?.pause(); }, [active]);
  return (
    <div ref={frame} style={{ '--video-ratio': ratio, aspectRatio: String(ratio) } as React.CSSProperties} className="group relative w-full max-w-[min(100%,36rem,calc(70svh*var(--video-ratio)))] mx-auto overflow-hidden rounded-lg bg-black fullscreen:max-w-none fullscreen:w-screen fullscreen:h-screen fullscreen:[aspect-ratio:auto] fullscreen:rounded-none">
      <div className="absolute" style={{ left: content.x, top: content.y, width: content.width, height: content.height }}>
      <video ref={video} src={src} controls controlsList="nofullscreen" playsInline preload="metadata" aria-label="Event video preview" className="block w-full h-full object-contain" onLoadedMetadata={event => { const v = event.currentTarget; if (v.videoWidth && v.videoHeight) setRatio(v.videoWidth / v.videoHeight); }} onError={onError} />
      {branding && <>
        <img src={SCHOOL_BRAND.emblemPath} alt={`${SCHOOL_BRAND.name} emblem`} style={{ width: Math.min(content.width, content.height) * .14, height: Math.min(content.width, content.height) * .14, left: '5%', top: '5%' }} className="pointer-events-none absolute rounded-full object-contain" />
        <AnimatedReelLabel titleDuration={titleDuration} titleTiming={titleTiming} titleDelay={titleDelay} video={video} title={title} date={date} style={labelStyle} active={active} ratio={ratio} displayHeight={content.height} />
      </>}
      </div>
      <Button type="button" size="icon" variant="secondary" className="absolute top-3 right-3" aria-label={fullscreen ? 'Exit full-screen video' : 'Full-screen video'} title={fullscreen ? 'Exit full-screen video' : 'Full-screen video'} onClick={() => { void (fullscreen ? document.exitFullscreen() : frame.current?.requestFullscreen())?.catch(() => undefined); }}>{fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}</Button>
    </div>
  );
}