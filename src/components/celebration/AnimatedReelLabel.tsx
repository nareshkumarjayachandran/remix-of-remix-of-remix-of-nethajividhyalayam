import { useEffect, useRef } from 'react';
import { drawReelLabel, drawReelContacts, type ReelLabelStyle } from '@/lib/reelComposer';
export default function AnimatedReelLabel({ video, title, date, style, active, ratio, displayHeight }: { video: React.RefObject<HTMLVideoElement>; title: string; date: string; style?: ReelLabelStyle; active: boolean; ratio: number; displayHeight: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = Math.round(1080 * Math.max(1, ratio));
  const height = Math.round(width / ratio);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'); if (!ctx || !active) return;
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      // Keep contact text above the native video controls, including short landscape frames.
      ctx.save(); ctx.translate(0, -height * Math.min(.25, 44 / Math.max(1, displayHeight)));
      drawReelLabel(ctx, { title, date, style: style ?? 'editorial' }, video.current?.currentTime ?? 0, 6, width, height);
      drawReelContacts(ctx, width, height);
      ctx.restore();
      frame = requestAnimationFrame(tick);
    };
    tick(); return () => cancelAnimationFrame(frame);
  }, [title, date, style, active, video, width, height, displayHeight]);
  return <canvas ref={canvas} width={width} height={height} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
