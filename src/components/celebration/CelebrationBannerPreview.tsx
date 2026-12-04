import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Copy, Eye, Minus, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  hitTestBannerSegment,
  renderCelebrationBanner,
  resolveBannerLines,
  type BannerCanvasDraft,
  type BannerSegmentBox,
} from "@/lib/celebrationCanvas";
import {
  isLineSelection,
  lineIdFromSelection,
  type BannerDecorativeLine,
  type BannerFormatId,
  type BannerSegmentId,
  type BannerSelectionId,
  type DecorativeLineStyle,
} from "@/lib/celebrationPresets";

interface CelebrationBannerPreviewProps {
  draft: BannerCanvasDraft;
  formatId: BannerFormatId;
  onPhotoOffsetChange?: (offsetX: number, offsetY: number) => void;
  onPhotoZoomChange?: (zoom: number) => void;
  activeSegment?: BannerSelectionId;
  onActiveSegmentChange?: (segment: BannerSelectionId) => void;
  onSegmentOffsetChange?: (segment: BannerSegmentId, x: number, y: number) => void;
  onAdjustSegmentSize?: (selection: BannerSelectionId, direction: 1 | -1, shiftKey?: boolean) => string | void;
  onResetSegmentSize?: (selection: BannerSelectionId) => void;
  onUpdateLine?: (lineId: string, patch: Partial<BannerDecorativeLine>) => void;
  onAddLine?: (x?: number, y?: number) => void;
  onDuplicateLine?: (lineId: string) => void;
  onDeleteLine?: (lineId: string) => void;
  onHideSegment?: (segment: BannerSegmentId) => void;
  onRestoreHiddenSegments?: () => void;
  onResetAllPositions?: () => void;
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

const LINE_STYLES: { id: DecorativeLineStyle; label: string }[] = [
  { id: "solid", label: "Solid" },
  { id: "dashed", label: "Dashed" },
  { id: "dotted", label: "Dotted" },
  { id: "glow", label: "Glow" },
];

interface ContextMenuState {
  x: number;
  y: number;
  relX: number;
  relY: number;
  target: BannerSelectionId | null;
}

const CelebrationBannerPreview = ({
  draft,
  formatId,
  onPhotoOffsetChange,
  onPhotoZoomChange,
  activeSegment = "title",
  onActiveSegmentChange,
  onSegmentOffsetChange,
  onAdjustSegmentSize,
  onResetSegmentSize,
  onUpdateLine,
  onAddLine,
  onDuplicateLine,
  onDeleteLine,
  onHideSegment,
  onRestoreHiddenSegments,
  onResetAllPositions,
}: CelebrationBannerPreviewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segmentBoxesRef = useRef<BannerSegmentBox[]>([]);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    segment: BannerSelectionId;
  } | null>(null);
  const [dragTarget, setDragTarget] = useState<"photo" | "segment">("segment");
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [wheelBadge, setWheelBadge] = useState<string | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const hasPhoto = Boolean(draft.backgroundImageUrl && onPhotoOffsetChange);
  const effectiveMode: "photo" | "segment" = hasPhoto && dragTarget === "photo" ? "photo" : "segment";
  const canDrag = effectiveMode === "photo" ? hasPhoto : Boolean(onSegmentOffsetChange);
  const activeLines = resolveBannerLines(draft);
  const hiddenMap = draft.hiddenSegments ?? {};
  const hasHiddenSegments = Object.values(hiddenMap).some(Boolean);

  const showWheelFeedback = (label: string) => {
    setWheelBadge(label);
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => setWheelBadge(null), 1200);
  };

  const getSelectionLabel = (sel: BannerSelectionId): string => {
    if (isLineSelection(sel)) {
      const lid = lineIdFromSelection(sel);
      const idx = activeLines.findIndex((l) => l.id === lid);
      return idx >= 0 ? `Line ${idx + 1}` : "Line";
    }
    return SEGMENT_DISPLAY_NAMES[sel];
  };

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

  // Mouse roller / scroll wheel size control on the banner canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || (!onAdjustSegmentSize && !onPhotoZoomChange)) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      const direction: 1 | -1 = e.deltaY < 0 ? 1 : -1;
      const rect = canvas.getBoundingClientRect();
      let hit: BannerSelectionId | null = null;
      if (rect.width > 0 && rect.height > 0) {
        const canvasX = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const canvasY = ((e.clientY - rect.top) / rect.height) * canvas.height;
        hit = hitTestBannerSegment(segmentBoxesRef.current, canvasX, canvasY);
      }
      if (effectiveMode === "photo" && !hit && onPhotoZoomChange) {
        const nextZoom = Math.min(2.5, Math.max(0.5, Math.round(((draft.photoZoom ?? 1) + direction * 0.08) * 100) / 100));
        onPhotoZoomChange(nextZoom);
        showWheelFeedback(`Photo Zoom: ${Math.round(nextZoom * 100)}%`);
        return;
      }
      const target = hit ?? activeSegment;
      if (hit && hit !== activeSegment) {
        setDragTarget("segment");
        onActiveSegmentChange?.(hit);
      }
      if (onAdjustSegmentSize) {
        const msg = onAdjustSegmentSize(target, direction, e.shiftKey);
        if (msg) showWheelFeedback(msg);
      }
    };
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, [activeSegment, draft.photoZoom, effectiveMode, onActiveSegmentChange, onAdjustSegmentSize, onPhotoZoomChange]);

  // Close context menu on outside click or Escape, and allow Delete key to remove selected line
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && contextMenu) {
        setContextMenu(null);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && isLineSelection(activeSegment) && onDeleteLine) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        onDeleteLine(lineIdFromSelection(activeSegment));
      }
    };
    const handleWindowClick = () => {
      if (contextMenu) setContextMenu(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("click", handleWindowClick);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleWindowClick);
    };
  }, [activeSegment, contextMenu, onDeleteLine]);

  const maxWidthClass =
    formatId === "story" ? "max-w-[300px]" : formatId === "landscape" ? "max-w-full" : "max-w-[440px]";

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) return; // Right-click opens context menu instead of dragging
    if (contextMenu) setContextMenu(null);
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
    let startOffset = { x: 0, y: 0 };
    if (effectiveMode === "photo") {
      startOffset = { x: draft.photoOffsetX ?? 0, y: draft.photoOffsetY ?? 0 };
    } else if (isLineSelection(targetSegment)) {
      const line = activeLines.find((l) => l.id === lineIdFromSelection(targetSegment));
      startOffset = { x: line?.x ?? 0, y: line?.y ?? 0 };
    } else {
      startOffset = draft.segmentOffsets?.[targetSegment] ?? { x: 0, y: 0 };
    }
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: startOffset.x,
      offsetY: startOffset.y,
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
    } else if (effectiveMode === "segment" && isLineSelection(start.segment) && onUpdateLine) {
      onUpdateLine(lineIdFromSelection(start.segment), { x: nextX, y: nextY });
    } else if (effectiveMode === "segment" && !isLineSelection(start.segment) && onSegmentOffsetChange) {
      onSegmentOffsetChange(start.segment, nextX, nextY);
    }
  };

  const handlePointerEnd = () => {
    dragStartRef.current = null;
  };

  const handleContextMenu = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    let hit: BannerSelectionId | null = null;
    let relX = 0;
    let relY = 0;
    if (rect.width > 0 && rect.height > 0) {
      const canvasX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const canvasY = ((e.clientY - rect.top) / rect.height) * canvas.height;
      hit = hitTestBannerSegment(segmentBoxesRef.current, canvasX, canvasY);
      relX = clampOffset(((canvasX - canvas.width / 2) / (canvas.width * 0.45)) * 100);
      relY = clampOffset(((canvasY - canvas.height / 2) / (canvas.height * 0.45)) * 100);
    }
    if (hit) {
      setDragTarget("segment");
      onActiveSegmentChange?.(hit);
    }
    const menuW = 210;
    const menuH = 260;
    const localX = Math.min(Math.max(8, e.clientX - containerRect.left), Math.max(8, containerRect.width - menuW));
    const localY = Math.min(Math.max(8, e.clientY - containerRect.top), Math.max(8, containerRect.height - menuH));
    setContextMenu({ x: localX, y: localY, relX, relY, target: hit });
  };

  const menuLine =
    contextMenu?.target && isLineSelection(contextMenu.target)
      ? activeLines.find((l) => l.id === lineIdFromSelection(contextMenu.target as `line:${string}`))
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full flex flex-col items-center gap-2 bg-muted/40 rounded-xl p-3 border border-border">
      <div className={`relative w-full ${maxWidthClass}`}>
        <canvas
          ref={canvasRef}
          aria-label={`Banner preview for ${draft.title}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onContextMenu={handleContextMenu}
          className={`w-full h-auto rounded-lg shadow-lg ${
            canDrag ? "cursor-grab active:cursor-grabbing touch-none" : ""
          }`}
        />
        {wheelBadge && (
          <div
            role="status"
            className="pointer-events-none absolute top-2.5 right-2.5 rounded-md bg-foreground/85 text-background px-2.5 py-1 text-[11px] font-semibold shadow-md"
          >
            {wheelBadge}
          </div>
        )}
      </div>

      {contextMenu && (
        <div
          role="menu"
          aria-label="Banner item options"
          onClick={(e) => e.stopPropagation()}
          style={{ left: contextMenu.x, top: contextMenu.y }}
          className="absolute z-30 w-52 rounded-lg border border-border bg-popover text-popover-foreground shadow-xl p-1.5 text-xs space-y-1"
        >
          <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground border-b border-border/70">
            {contextMenu.target ? getSelectionLabel(contextMenu.target) : "Banner Canvas"}
          </div>

          {contextMenu.target && isLineSelection(contextMenu.target) && menuLine && (
            <>
              <div className="flex items-center justify-between gap-1 px-1 py-0.5">
                <span className="text-[11px] text-muted-foreground pl-1">Length</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Decrease line length"
                    onClick={() => onUpdateLine?.(menuLine.id, { width: Math.max(8, menuLine.width - 6) })}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center tabular-nums">{menuLine.width}%</span>
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Increase line length"
                    onClick={() => onUpdateLine?.(menuLine.id, { width: Math.min(92, menuLine.width + 6) })}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-1 px-1 py-0.5">
                <span className="text-[11px] text-muted-foreground pl-1">Thickness</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Decrease line thickness"
                    onClick={() => onUpdateLine?.(menuLine.id, { thickness: Math.max(1, menuLine.thickness - 1) })}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center tabular-nums">{menuLine.thickness}px</span>
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Increase line thickness"
                    onClick={() => onUpdateLine?.(menuLine.id, { thickness: Math.min(14, menuLine.thickness + 1) })}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1 px-1 py-0.5">
                {LINE_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    role="menuitem"
                    onClick={() => onUpdateLine?.(menuLine.id, { style: st.id })}
                    className={`px-1 py-0.5 rounded border text-[10px] font-medium ${
                      (menuLine.style ?? "solid") === st.id
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUpdateLine?.(menuLine.id, { x: 0 });
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Center Horizontally
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDuplicateLine?.(menuLine.id);
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate Line
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDeleteLine?.(menuLine.id);
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-destructive/10 text-destructive flex items-center gap-2 font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Line
              </button>
            </>
          )}

          {contextMenu.target && !isLineSelection(contextMenu.target) && (
            <>
              <div className="flex items-center justify-between gap-1 px-1 py-0.5">
                <span className="text-[11px] text-muted-foreground pl-1">Size</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Decrease item size"
                    onClick={() => {
                      const msg = onAdjustSegmentSize?.(contextMenu.target!, -1);
                      if (msg) showWheelFeedback(msg);
                    }}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => onResetSegmentSize?.(contextMenu.target!)}
                    className="px-1.5 py-0.5 rounded border border-border hover:bg-muted text-[10px]"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    aria-label="Increase item size"
                    onClick={() => {
                      const msg = onAdjustSegmentSize?.(contextMenu.target!, 1);
                      if (msg) showWheelFeedback(msg);
                    }}
                    className="p-1 rounded border border-border hover:bg-muted"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSegmentOffsetChange?.(contextMenu.target as BannerSegmentId, 0, 0);
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Center Position
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onHideSegment?.(contextMenu.target as BannerSegmentId);
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-destructive/10 text-destructive flex items-center gap-2 font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hide / Delete Item
              </button>
            </>
          )}

          <div className="border-t border-border/70 pt-1 space-y-0.5">
            {onAddLine && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onAddLine(contextMenu.relX, contextMenu.relY);
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2 font-medium text-primary"
              >
                <Plus className="w-3.5 h-3.5" /> Add Decorative Line Here
              </button>
            )}
            {hasHiddenSegments && onRestoreHiddenSegments && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onRestoreHiddenSegments();
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
              >
                <Eye className="w-3.5 h-3.5" /> Show Hidden Items
              </button>
            )}
            {!contextMenu.target && onResetAllPositions && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onResetAllPositions();
                  setContextMenu(null);
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset All Positions
              </button>
            )}
          </div>
        </div>
      )}

      {canDrag && (
        <div className="w-full flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
          {onActiveSegmentChange && (
            <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label="Choose banner item to move">
              {QUICK_SEGMENTS.filter(
                (seg) => !hiddenMap[seg] && (seg !== "eventMeta" || draft.showEventDetails !== false),
              ).map((seg) => {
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
              {activeLines.map((line, idx) => {
                const sel: BannerSelectionId = `line:${line.id}`;
                const selected = effectiveMode === "segment" && activeSegment === sel;
                return (
                  <button
                    key={line.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setDragTarget("segment");
                      onActiveSegmentChange(sel);
                    }}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-medium transition-colors ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    Line {idx + 1}
                  </button>
                );
              })}
              {onAddLine && (
                <button
                  type="button"
                  onClick={() => {
                    setDragTarget("segment");
                    onAddLine();
                  }}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border border-dashed border-primary/60 text-[11px] font-medium text-primary hover:bg-primary/10 transition-colors"
                >
                  <Plus className="w-3 h-3" /> Add Line
                </button>
              )}
              {isLineSelection(activeSegment) && onDeleteLine && (
                <button
                  type="button"
                  aria-label="Delete selected line"
                  onClick={() => onDeleteLine(lineIdFromSelection(activeSegment))}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border border-destructive/50 text-[11px] font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              )}
              {hasHiddenSegments && onRestoreHiddenSegments && (
                <button
                  type="button"
                  onClick={onRestoreHiddenSegments}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border border-border text-[11px] font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Eye className="w-3 h-3" /> Show Hidden
                </button>
              )}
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
          <span className="text-center">
            {effectiveMode === "photo"
              ? "Drag to move photo • Scroll wheel to zoom"
              : `Drag to move • Scroll wheel to resize • Right-click for menu (${getSelectionLabel(activeSegment)})`}
          </span>
        </div>
      )}
    </div>
  );
};

export default CelebrationBannerPreview;