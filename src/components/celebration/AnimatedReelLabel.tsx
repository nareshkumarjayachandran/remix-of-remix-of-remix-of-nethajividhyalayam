import { useEffect, useRef } from 'react';
import { drawReelLabel, drawReelContacts, drawReelSchoolName, SCHOOL_NAME_SECONDS, titleDisplaySeconds, type ReelLabelStyle } from '@/lib/reelComposer';


export default function AnimatedReelLabel({ video, title, date, style, active, ratio, titleDuration }: { video: React.RefObject<HTMLVideoElement>; title: string; date: string; style?: ReelLabelStyle; active: boolean; ratio: number; displayHeight?: number; titleDuration?: number }) {
  const LABEL_SECONDS = titleDisplaySeconds(titleDuration);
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
      ctx.clearRect(0, 0, width, height);
      if (time < LABEL_SECONDS) drawReelLabel(ctx, { title, date, style: style ?? 'editorial' }, time, LABEL_SECONDS, width, height);
      const m = Math.min(width, height);
      if (time < SCHOOL_NAME_SECONDS) drawReelSchoolName(ctx, time, width, height, width * .05 + m * .16, height * .05, m * .14);
      drawReelContacts(ctx, width, height);
    };
    // Animate only while the intro title is on screen; afterwards the overlay stays static.
    const loop = () => { paint(); const t = el?.currentTime ?? 0; if (el && !el.paused && t < Math.max(LABEL_SECONDS, SCHOOL_NAME_SECONDS)) frame = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(frame); loop(); };
    paint();
    el?.addEventListener('play', start); el?.addEventListener('seeked', start);
    return () => { cancelAnimationFrame(frame); el?.removeEventListener('play', start); el?.removeEventListener('seeked', start); };
  }, [title, date, style, active, video, width, height, LABEL_SECONDS]);
  return <canvas ref={canvas} width={width} height={height} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
