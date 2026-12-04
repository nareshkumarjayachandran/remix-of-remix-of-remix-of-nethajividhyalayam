import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  hitTestBannerSegment,
  renderCelebrationBanner,
  type BannerCanvasDraft,
  type BannerSegmentBox,
} from "@/lib/celebrationCanvas";
import type { BannerFormatId, BannerSegmentId } from "@/lib/celebrationPresets";

interface CelebrationBannerPreviewProps {
  draft: BannerCanvasDraft;
  formatId: BannerFormatId;
  onPhotoOffsetChange?: (offsetX: number, offsetY: number) => void;
  activeSegment?: BannerSegmentId;
  onActiveSegmentChange?: (segment: BannerSegmentId) => void;
  onSegmentOffsetChange?: (segment: BannerSegmentId, x: number, y: number) => void;
}

const clampOffset = (val: number) => Math.min(100, Math.max(-100, Math.round(val)));

const SEGMENT_DISPLAY_NAMES: Record<BannerSegmentId, string> = {
  logo: "Logo",
  schoolName: "School Name",
  title: "Title",
  subtitle: "Subtitle",
  greeting: "Greeting",
  eventMeta: "Date / Venue",
  footer: "Contact",
};

const QUICK_SEGMENTS: BannerSegmentId[] = [
  "logo",
  "schoolName",
  "title",
  "subtitle",
  "greeting",
  "eventMeta",
  "footer",
];

const CelebrationBannerPreview = ({
  draft,
  formatId,
  onPhotoOffsetChange,
  activeSegment = "title",
  onActiveSegmentChange,
  onSegmentOffsetChange,
}: CelebrationBannerPreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segmentBoxesRef = useRef<BannerSegmentBox[]>([]);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    segment: BannerSegmentId;
  } | null>(null);
  const [dragTarget, setDragTarget] = useState<"photo" | "segment">("segment");
  const hasPhoto = Boolean(draft.backgroundImageUrl && onPhotoOffsetChange);
  const effectiveMode: "photo" | "segment" = hasPhoto && dragTarget === "photo" ? "photo" : "segment";
  const canDrag = effectiveMode === "photo" ? hasPhoto : Boolean(onSegmentOffsetChange);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    void renderCelebrationBanner(canvas, draft, formatId, () => cancelled).then((boxes) => {
      if (!cancelled) segmentBoxesRef.current = boxes;
    });
    return () => {
      cancelled = true;
    };
  }, [draft, formatId]);

  const maxWidthClass =
    formatId === "story" ? "max-w-[300px]" : formatId === "landscape" ? "max-w-full" : "max-w-[440px]";

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canDrag || !canvas) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    let targetSegment = activeSegment;
    if (effectiveMode === "segment") {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const canvasX = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const canvasY = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const hit = hitTestBannerSegment(segmentBoxesRef.current, canvasX, canvasY);
        if (hit) {
          targetSegment = hit;
          if (hit !== activeSegment) onActiveSegmentChange?.(hit);
        }
      }
    }
    const segOffset = draft.segmentOffsets?.[targetSegment] ?? { x: 0, y: 0 };
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: effectiveMode === "photo" ? draft.photoOffsetX ?? 0 : segOffset.x,
      offsetY: effectiveMode === "photo" ? draft.photoOffsetY ?? 0 : segOffset.y,
      segment: targetSegment,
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
      onSegmentOffsetChange(start.segment, nextX, nextY);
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
        <div className="w-full flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
          {onActiveSegmentChange && (
            <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label="Choose banner item to move">
              {QUICK_SEGMENTS.filter((seg) => seg !== "eventMeta" || draft.showEventDetails !== false).map((seg) => {
                const selected = effectiveMode === "segment" && activeSegment === seg;
                return (
                  <button
                    key={seg}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setDragTarget("segment");
                      onActiveSegmentChange(seg);
                    }}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {SEGMENT_DISPLAY_NAMES[seg]}
                  </button>
                );
              })}
              {hasPhoto && (
                <button
                  type="button"
                  aria-pressed={effectiveMode === "photo"}
                  onClick={() => setDragTarget("photo")}
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                    effectiveMode === "photo"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  Photo
                </button>
              )}
            </div>
          )}
          <span>
            {effectiveMode === "photo"
              ? "Drag on banner to move photo"
              : `Click & drag any item directly on the banner (Selected: ${SEGMENT_DISPLAY_NAMES[activeSegment]})`}
          </span>
        </div>
      )}
    </div>
  );
};

export default CelebrationBannerPreview;