import { useEffect, useRef } from 'react';
import { drawReelLabel, REEL_HEIGHT, REEL_WIDTH, type ReelLabelStyle } from '@/lib/reelComposer';
export default function AnimatedReelLabel({ video, title, date, style, active }: { video: React.RefObject<HTMLVideoElement>; title: string; date: string; style: ReelLabelStyle; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'); if (!ctx || !active) return;
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, REEL_WIDTH, REEL_HEIGHT);
      drawReelLabel(ctx, { title, date, style }, video.current?.currentTime ?? 0, 6);
      frame = requestAnimationFrame(tick);
    };
    tick(); return () => cancelAnimationFrame(frame);
  }, [title, date, style, active, video]);
  return <canvas ref={canvas} width={REEL_WIDTH} height={REEL_HEIGHT} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
