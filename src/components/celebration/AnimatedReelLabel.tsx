import { useEffect, useRef } from 'react';
import { drawReelLabel, drawReelContacts, drawReelSchoolName, SCHOOL_NAME_SECONDS, titleWindow, type ReelLabelStyle, type TitleTiming } from '@/lib/reelComposer';


export default function AnimatedReelLabel({ video, title, date, style, active, ratio, titleDuration, titleTiming, titleDelay }: { video: React.RefObject<HTMLVideoElement>; title: string; date: string; style?: ReelLabelStyle; active: boolean; ratio: number; displayHeight?: number; titleDuration?: number; titleDelay?: number; titleTiming?: TitleTiming }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // A modest canvas resolution keeps the overlay light so the video decoder never stutters.
  const width = Math.round(720 * Math.max(1, ratio));
  const height = Math.round(width / ratio);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'); const el = video.current;
    if (!ctx || !active) return;
    let frame = 0;
    const paint = () => {
      const time = el?.currentTime ?? 0;
      const win = titleWindow(titleTiming, titleDuration, el?.duration ?? 0, titleDelay);
      ctx.clearRect(0, 0, width, height);
      if (time >= win.start && time < win.end) drawReelLabel(ctx, { title, date, style: style ?? 'editorial' }, time - win.start, win.length, width, height);
      const m = Math.min(width, height);
      if (time < SCHOOL_NAME_SECONDS) drawReelSchoolName(ctx, time, width, height, width * .05 + m * .16, height * .05, m * .14);
      drawReelContacts(ctx, width, height);
    };
    // Animate only while the intro title is on screen; afterwards the overlay stays static.
    const loop = () => { paint(); const t = el?.currentTime ?? 0; if (el && !el.paused && t < Math.max(titleWindow(titleTiming, titleDuration, el.duration, titleDelay).end, SCHOOL_NAME_SECONDS)) frame = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(frame); loop(); };
    paint();
    el?.addEventListener('play', start); el?.addEventListener('seeked', start); el?.addEventListener('loadedmetadata', start);
    return () => { cancelAnimationFrame(frame); el?.removeEventListener('play', start); el?.removeEventListener('seeked', start); el?.removeEventListener('loadedmetadata', start); };
  }, [title, date, style, active, video, width, height, titleDuration, titleTiming, titleDelay]);
  return <canvas ref={canvas} width={width} height={height} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
