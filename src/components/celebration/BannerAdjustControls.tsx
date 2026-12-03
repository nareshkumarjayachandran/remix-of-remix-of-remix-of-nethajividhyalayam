import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus, RotateCcw, Type, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface PhotoFramingControlsProps {
  zoom: number;
  offsetX: number;
  offsetY: number;
  onZoomChange: (value: number) => void;
  onOffsetXChange: (value: number) => void;
  onOffsetYChange: (value: number) => void;
  onReset: () => void;
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

export const PhotoFramingControls = ({
  zoom,
  offsetX,
  offsetY,
  onZoomChange,
  onOffsetXChange,
  onOffsetYChange,
  onReset,
}: PhotoFramingControlsProps) => {
  const zoomPct = Math.round(zoom * 100);

  return (
    <div className="rounded-xl border border-border bg-muted/35 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-sm font-semibold text-primary">Photo Zoom, Move &amp; Crop</Label>
        <Button type="button" variant="ghost" size="sm" onClick={onReset} className="h-7 px-2 text-xs">
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Reset Framing
        </Button>
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">Zoom In / Out</span>
            <span className="text-muted-foreground tabular-nums">{zoomPct}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Zoom out photo"
              onClick={() => onZoomChange(clamp(Math.round((zoom - 0.1) * 100) / 100, 0.5, 2.5))}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>
            <input
              type="range"
              aria-label="Photo zoom"
              min={50}
              max={250}
              step={5}
              value={zoomPct}
              onChange={(e) => onZoomChange(Number(e.target.value) / 100)}
              className="w-full accent-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Zoom in photo"
              onClick={() => onZoomChange(clamp(Math.round((zoom + 0.1) * 100) / 100, 0.5, 2.5))}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">Move Up / Down</span>
            <span className="text-muted-foreground tabular-nums">{Math.round(offsetY)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Move photo up"
              onClick={() => onOffsetYChange(clamp(offsetY - 10, -100, 100))}
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </Button>
            <input
              type="range"
              aria-label="Move photo vertically"
              min={-100}
              max={100}
              step={2}
              value={Math.round(offsetY)}
              onChange={(e) => onOffsetYChange(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Move photo down"
              onClick={() => onOffsetYChange(clamp(offsetY + 10, -100, 100))}
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-foreground">Move Left / Right</span>
            <span className="text-muted-foreground tabular-nums">{Math.round(offsetX)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Move photo left"
              onClick={() => onOffsetXChange(clamp(offsetX - 10, -100, 100))}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </Button>
            <input
              type="range"
              aria-label="Move photo horizontally"
              min={-100}
              max={100}
              step={2}
              value={Math.round(offsetX)}
              onChange={(e) => onOffsetXChange(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Move photo right"
              onClick={() => onOffsetXChange(clamp(offsetX + 10, -100, 100))}
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface TextSizeControlsProps {
  titleScale: number;
  subtitleScale: number;
  greetingScale: number;
  onTitleScaleChange: (value: number) => void;
  onSubtitleScaleChange: (value: number) => void;
  onGreetingScaleChange: (value: number) => void;
  onReset: () => void;
}

const ScaleRow = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
}) => {
  const pct = Math.round(value * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground tabular-nums">{pct}%</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-7 w-7 shrink-0"
          aria-label={`Decrease ${label.toLowerCase()}`}
          onClick={() => onChange(clamp(Math.round((value - 0.1) * 100) / 100, 0.6, 1.6))}
        >
          <Minus className="w-3.5 h-3.5" />
        </Button>
        <input
          type="range"
          aria-label={label}
          min={60}
          max={160}
          step={5}
          value={pct}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="w-full accent-primary"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-7 w-7 shrink-0"
          aria-label={`Increase ${label.toLowerCase()}`}
          onClick={() => onChange(clamp(Math.round((value + 0.1) * 100) / 100, 0.6, 1.6))}
        >
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};

export const TextSizeControls = ({
  titleScale,
  subtitleScale,
  greetingScale,
  onTitleScaleChange,
  onSubtitleScaleChange,
  onGreetingScaleChange,
  onReset,
}: TextSizeControlsProps) => (
  <div className="rounded-xl border border-border bg-muted/35 p-3.5 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Label className="text-sm font-semibold text-primary inline-flex items-center gap-1.5">
        <Type className="w-4 h-4" />
        Text &amp; Sentence Sizes
      </Label>
      <Button type="button" variant="ghost" size="sm" onClick={onReset} className="h-7 px-2 text-xs">
        <RotateCcw className="w-3.5 h-3.5 mr-1" />
        Reset Sizes
      </Button>
    </div>
    <div className="space-y-2.5 text-xs">
      <ScaleRow label="Title Size" value={titleScale} onChange={onTitleScaleChange} />
      <ScaleRow label="Subtitle Size" value={subtitleScale} onChange={onSubtitleScaleChange} />
      <ScaleRow label="Greeting Sentence Size" value={greetingScale} onChange={onGreetingScaleChange} />
    </div>
  </div>
);