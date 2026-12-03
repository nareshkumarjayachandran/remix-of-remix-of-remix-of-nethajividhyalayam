import { useEffect, useRef, type PointerEvent } from "react";
import { renderCelebrationBanner, type BannerCanvasDraft } from "@/lib/celebrationCanvas";
import type { BannerFormatId } from "@/lib/celebrationPresets";

interface CelebrationBannerPreviewProps {
  draft: BannerCanvasDraft;
  formatId: BannerFormatId;
  onPhotoOffsetChange?: (offsetX: number, offsetY: number) => void;
}

const clampOffset = (val: number) => Math.min(100, Math.max(-100, Math.round(val)));

const CelebrationBannerPreview = ({ draft, formatId, onPhotoOffsetChange }: CelebrationBannerPreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const canDragPhoto = Boolean(draft.backgroundImageUrl && onPhotoOffsetChange);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    void renderCelebrationBanner(canvas, draft, formatId, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [draft, formatId]);

  const maxWidthClass =
    formatId === "story" ? "max-w-[300px]" : formatId === "landscape" ? "max-w-full" : "max-w-[440px]";

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!canDragPhoto) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: draft.photoOffsetX ?? 0,
      offsetY: draft.photoOffsetY ?? 0,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    const canvas = canvasRef.current;
    if (!start || !canvas || !onPhotoOffsetChange) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nextX = clampOffset(start.offsetX + ((e.clientX - start.x) / rect.width) * 180);
    const nextY = clampOffset(start.offsetY + ((e.clientY - start.y) / rect.height) * 180);
    onPhotoOffsetChange(nextX, nextY);
  };

  const handlePointerEnd = () => {
    dragStartRef.current = null;
  };

  return (
    <div className="w-full flex flex-col items-center gap-2 bg-muted/40 rounded-xl p-3 border border-border">
      <canvas
        ref={canvasRef}
        aria-label={`Banner preview for ${draft.title}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`w-full ${maxWidthClass} h-auto rounded-lg shadow-lg ${
          canDragPhoto ? "cursor-grab active:cursor-grabbing touch-none" : ""
        }`}
      />
      {canDragPhoto && (
        <p className="text-xs text-muted-foreground text-center">
          Drag directly on the banner to reposition your photo, or use the Zoom &amp; Move sliders.
        </p>
      )}
    </div>
  );
};

export default CelebrationBannerPreview;