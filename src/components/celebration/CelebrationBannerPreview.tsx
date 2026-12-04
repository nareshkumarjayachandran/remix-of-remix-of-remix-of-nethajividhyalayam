import { useEffect, useRef, useState, type PointerEvent } from "react";
import { renderCelebrationBanner, type BannerCanvasDraft } from "@/lib/celebrationCanvas";
import type { BannerFormatId, BannerSegmentId } from "@/lib/celebrationPresets";

interface CelebrationBannerPreviewProps {
  draft: BannerCanvasDraft;
  formatId: BannerFormatId;
  onPhotoOffsetChange?: (offsetX: number, offsetY: number) => void;
  activeSegment?: BannerSegmentId;
  onSegmentOffsetChange?: (segment: BannerSegmentId, x: number, y: number) => void;
}

const clampOffset = (val: number) => Math.min(100, Math.max(-100, Math.round(val)));

const SEGMENT_DISPLAY_NAMES: Record<BannerSegmentId, string> = {
  logo: "Logo",
  title: "Title",
  subtitle: "Subtitle",
  greeting: "Greeting",
  eventMeta: "Date / Venue",
  footer: "Footer",
};

const CelebrationBannerPreview = ({
  draft,
  formatId,
  onPhotoOffsetChange,
  activeSegment = "title",
  onSegmentOffsetChange,
}: CelebrationBannerPreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [dragTarget, setDragTarget] = useState<"photo" | "segment">("segment");
  const hasPhoto = Boolean(draft.backgroundImageUrl && onPhotoOffsetChange);
  const effectiveMode: "photo" | "segment" = hasPhoto && dragTarget === "photo" ? "photo" : "segment";
  const canDrag = effectiveMode === "photo" ? hasPhoto : Boolean(onSegmentOffsetChange);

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
    if (!canDrag) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const segOffset = draft.segmentOffsets?.[activeSegment] ?? { x: 0, y: 0 };
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: effectiveMode === "photo" ? draft.photoOffsetX ?? 0 : segOffset.x,
      offsetY: effectiveMode === "photo" ? draft.photoOffsetY ?? 0 : segOffset.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    const canvas = canvasRef.current;
    if (!start || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const factor = effectiveMode === "photo" ? 180 : 220;
    const nextX = clampOffset(start.offsetX + ((e.clientX - start.x) / rect.width) * factor);
    const nextY = clampOffset(start.offsetY + ((e.clientY - start.y) / rect.height) * factor);
    if (effectiveMode === "photo" && onPhotoOffsetChange) {
      onPhotoOffsetChange(nextX, nextY);
    } else if (effectiveMode === "segment" && onSegmentOffsetChange) {
      onSegmentOffsetChange(activeSegment, nextX, nextY);
    }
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
          canDrag ? "cursor-grab active:cursor-grabbing touch-none" : ""
        }`}
      />
      {canDrag && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
          {hasPhoto && (
            <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() => setDragTarget("segment")}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  effectiveMode === "segment" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Move {SEGMENT_DISPLAY_NAMES[activeSegment]}
              </button>
              <button
                type="button"
                onClick={() => setDragTarget("photo")}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  effectiveMode === "photo" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Move Photo
              </button>
            </div>
          )}
          <span>
            {effectiveMode === "photo"
              ? "Drag on banner to move photo"
              : `Drag on banner to move ${SEGMENT_DISPLAY_NAMES[activeSegment]}`}
          </span>
        </div>
      )}
    </div>
  );
};

export default CelebrationBannerPreview;