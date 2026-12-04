import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crop, Minus, Move, Palette, Plus, RotateCcw, SlidersHorizontal, Type, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ensureStudioFontsStylesheet } from "@/lib/bannerFonts";
import {
  BANNER_COLOR_SWATCHES,
  BANNER_FONT_GROUPS,
  BANNER_FONTS,
  SCHOOL_BRAND,
  type BannerFontId,
  type BannerSegmentId,
  type BannerSegmentOffsets,
} from "@/lib/celebrationPresets";

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

const SEGMENT_LABELS: { id: BannerSegmentId; label: string }[] = [
  { id: "logo", label: "Logo" },
  { id: "schoolName", label: "School Name" },
  { id: "title", label: "Title" },
  { id: "subtitle", label: "Subtitle" },
  { id: "greeting", label: "Greeting" },
  { id: "eventMeta", label: "Date / Venue" },
  { id: "footer", label: "Contact" },
];

interface BannerStyleControlsProps {
  hasPhoto: boolean;
  zoom: number;
  offsetX: number;
  offsetY: number;
  onZoomChange: (value: number) => void;
  onOffsetXChange: (value: number) => void;
  onOffsetYChange: (value: number) => void;
  onResetPhoto: () => void;
  logoScale: number;
  fontFamily: BannerFontId;
  titleColor?: string;
  subtitleColor?: string;
  greetingColor?: string;
  titleScale: number;
  subtitleScale: number;
  greetingScale: number;
  schoolNameScale: number;
  eventMetaScale: number;
  footerScale: number;
  onLogoScaleChange: (value: number) => void;
  onFontFamilyChange: (value: BannerFontId) => void;
  onTitleColorChange: (value: string | undefined) => void;
  onSubtitleColorChange: (value: string | undefined) => void;
  onGreetingColorChange: (value: string | undefined) => void;
  onTitleScaleChange: (value: number) => void;
  onSubtitleScaleChange: (value: number) => void;
  onGreetingScaleChange: (value: number) => void;
  onSchoolNameScaleChange: (value: number) => void;
  onEventMetaScaleChange: (value: number) => void;
  onFooterScaleChange: (value: number) => void;
  activeSegment: BannerSegmentId;
  onActiveSegmentChange: (segment: BannerSegmentId) => void;
  segmentOffsets: BannerSegmentOffsets;
  onSegmentOffsetChange: (segment: BannerSegmentId, x: number, y: number) => void;
  onResetSegmentPositions: () => void;
  titleText: string;
  subtitleText: string;
  greetingText: string;
  schoolNameText?: string;
  schoolSubnameText?: string;
  footerContactText?: string;
  footerAddressText?: string;
  onTitleTextChange: (value: string) => void;
  onSubtitleTextChange: (value: string) => void;
  onGreetingTextChange: (value: string) => void;
  onSchoolNameTextChange: (value: string) => void;
  onSchoolSubnameTextChange: (value: string) => void;
  onFooterContactTextChange: (value: string) => void;
  onFooterAddressTextChange: (value: string) => void;
  onReset: () => void;
}

const ScaleRow = ({
  label,
  value,
  min = 0.6,
  max = 1.6,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}) => {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 font-medium text-foreground truncate">{label}</span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-6 w-6 shrink-0"
        aria-label={`Decrease ${label.toLowerCase()}`}
        onClick={() => onChange(clamp(Math.round((value - 0.1) * 100) / 100, min, max))}
      >
        <Minus className="w-3 h-3" />
      </Button>
      <input
        type="range"
        aria-label={label}
        min={Math.round(min * 100)}
        max={Math.round(max * 100)}
        step={5}
        value={pct}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="w-full accent-primary"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-6 w-6 shrink-0"
        aria-label={`Increase ${label.toLowerCase()}`}
        onClick={() => onChange(clamp(Math.round((value + 0.1) * 100) / 100, min, max))}
      >
        <Plus className="w-3 h-3" />
      </Button>
      <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{pct}%</span>
    </div>
  );
};

export const BannerStyleControls = ({
  hasPhoto,
  zoom,
  offsetX,
  offsetY,
  onZoomChange,
  onOffsetXChange,
  onOffsetYChange,
  onResetPhoto,
  logoScale,
  fontFamily,
  titleColor,
  subtitleColor,
  greetingColor,
  titleScale,
  subtitleScale,
  greetingScale,
  schoolNameScale,
  eventMetaScale,
  footerScale,
  onLogoScaleChange,
  onFontFamilyChange,
  onTitleColorChange,
  onSubtitleColorChange,
  onGreetingColorChange,
  onTitleScaleChange,
  onSubtitleScaleChange,
  onGreetingScaleChange,
  onSchoolNameScaleChange,
  onEventMetaScaleChange,
  onFooterScaleChange,
  activeSegment,
  onActiveSegmentChange,
  segmentOffsets,
  onSegmentOffsetChange,
  onResetSegmentPositions,
  titleText,
  subtitleText,
  greetingText,
  schoolNameText,
  schoolSubnameText,
  footerContactText,
  footerAddressText,
  onTitleTextChange,
  onSubtitleTextChange,
  onGreetingTextChange,
  onSchoolNameTextChange,
  onSchoolSubnameTextChange,
  onFooterContactTextChange,
  onFooterAddressTextChange,
  onReset,
}: BannerStyleControlsProps) => {
  const [panel, setPanel] = useState<"photo" | "size" | "font" | "color" | "move">("photo");
  const [colorTarget, setColorTarget] = useState<"title" | "subtitle" | "greeting">("title");
  const zoomPct = Math.round(zoom * 100);
  const activeFont = BANNER_FONTS.find((f) => f.id === fontFamily) ?? BANNER_FONTS[0]!;
  const currentSegOffset = segmentOffsets[activeSegment] ?? { x: 0, y: 0 };

  useEffect(() => {
    ensureStudioFontsStylesheet();
  }, []);

  const activeColor =
    colorTarget === "title" ? titleColor : colorTarget === "subtitle" ? subtitleColor : greetingColor;
  const setActiveColor = (hex: string | undefined) => {
    if (colorTarget === "title") onTitleColorChange(hex);
    else if (colorTarget === "subtitle") onSubtitleColorChange(hex);
    else onGreetingColorChange(hex);
  };

  return (
    <div className="rounded-xl border border-border bg-muted/35 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 bg-background border border-border rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setPanel("photo")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              panel === "photo" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Crop className="w-3.5 h-3.5" />
            Photo &amp; Crop
          </button>
          <button
            type="button"
            onClick={() => setPanel("size")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              panel === "size" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Logo &amp; Size
          </button>
          <button
            type="button"
            onClick={() => setPanel("font")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              panel === "font" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Font
          </button>
          <button
            type="button"
            onClick={() => setPanel("color")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              panel === "color" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Colors
          </button>
          <button
            type="button"
            onClick={() => setPanel("move")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              panel === "move" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            Move &amp; Edit
          </button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={panel === "photo" ? onResetPhoto : panel === "move" ? onResetSegmentPositions : onReset}
          className="h-7 px-2 text-xs"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Reset
        </Button>
      </div>

      {panel === "photo" && (
        hasPhoto ? (
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 font-medium text-foreground truncate">Zoom In / Out</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6 shrink-0"
                aria-label="Zoom out photo"
                onClick={() => onZoomChange(clamp(Math.round((zoom - 0.1) * 100) / 100, 0.5, 2.5))}
              >
                <ZoomOut className="w-3 h-3" />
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
                className="h-6 w-6 shrink-0"
                aria-label="Zoom in photo"
                onClick={() => onZoomChange(clamp(Math.round((zoom + 0.1) * 100) / 100, 0.5, 2.5))}
              >
                <ZoomIn className="w-3 h-3" />
              </Button>
              <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{zoomPct}%</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 font-medium text-foreground truncate">Up / Down</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6 shrink-0"
                aria-label="Move photo up"
                onClick={() => onOffsetYChange(clamp(offsetY - 10, -100, 100))}
              >
                <ArrowUp className="w-3 h-3" />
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
                className="h-6 w-6 shrink-0"
                aria-label="Move photo down"
                onClick={() => onOffsetYChange(clamp(offsetY + 10, -100, 100))}
              >
                <ArrowDown className="w-3 h-3" />
              </Button>
              <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{Math.round(offsetY)}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-24 shrink-0 font-medium text-foreground truncate">Left / Right</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6 shrink-0"
                aria-label="Move photo left"
                onClick={() => onOffsetXChange(clamp(offsetX - 10, -100, 100))}
              >
                <ArrowLeft className="w-3 h-3" />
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
                className="h-6 w-6 shrink-0"
                aria-label="Move photo right"
                onClick={() => onOffsetXChange(clamp(offsetX + 10, -100, 100))}
              >
                <ArrowRight className="w-3 h-3" />
              </Button>
              <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{Math.round(offsetX)}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground py-1">
            Upload a campus photo or generate AI artwork above to zoom, move, and crop it.
          </p>
        )
      )}

      {panel === "size" && (
        <div className="space-y-2 text-xs">
          <ScaleRow label="Logo Size" value={logoScale} min={0.5} max={1.8} onChange={onLogoScaleChange} />
          <ScaleRow label="School Name" value={schoolNameScale} onChange={onSchoolNameScaleChange} />
          <ScaleRow label="Title Size" value={titleScale} onChange={onTitleScaleChange} />
          <ScaleRow label="Subtitle Size" value={subtitleScale} onChange={onSubtitleScaleChange} />
          <ScaleRow label="Greeting Size" value={greetingScale} onChange={onGreetingScaleChange} />
          <ScaleRow label="Date / Venue" value={eventMetaScale} onChange={onEventMetaScaleChange} />
          <ScaleRow label="Contact Size" value={footerScale} onChange={onFooterScaleChange} />
        </div>
      )}

      {panel === "font" && (
        <div className="space-y-2 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label htmlFor="banner-font-select" className="font-medium text-foreground shrink-0">
              Choose Font Style
            </label>
            <select
              id="banner-font-select"
              aria-label="Banner font family"
              value={fontFamily}
              onChange={(e) => onFontFamilyChange(e.target.value as BannerFontId)}
              className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {BANNER_FONT_GROUPS.map((group) => (
                <optgroup key={group.id} label={group.label}>
                  {BANNER_FONTS.filter((f) => f.category === group.id).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div
            className="rounded-lg border border-border/70 bg-background px-3 py-2 text-center text-base font-semibold text-foreground truncate"
            style={{ fontFamily: activeFont.titleStack, fontStyle: activeFont.titleStyle ?? "normal" }}
          >
            {titleText.trim() || "Nethaji Vidhyalayam Celebration"}
          </div>
        </div>
      )}

      {panel === "move" && (
        <div className="space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1">
            {SEGMENT_LABELS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => onActiveSegmentChange(seg.id)}
                className={`px-2 py-1 rounded-md border text-xs font-medium transition-colors ${
                  activeSegment === seg.id
                    ? "bg-accent text-accent-foreground border-accent"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {seg.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="w-24 shrink-0 font-medium text-foreground truncate">Left / Right</span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-6 w-6 shrink-0"
              aria-label="Move segment left"
              onClick={() => onSegmentOffsetChange(activeSegment, clamp(currentSegOffset.x - 5, -100, 100), currentSegOffset.y)}
            >
              <ArrowLeft className="w-3 h-3" />
            </Button>
            <input
              type="range"
              aria-label="Move segment horizontally"
              min={-100}
              max={100}
              step={1}
              value={Math.round(currentSegOffset.x)}
              onChange={(e) => onSegmentOffsetChange(activeSegment, Number(e.target.value), currentSegOffset.y)}
              className="w-full accent-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-6 w-6 shrink-0"
              aria-label="Move segment right"
              onClick={() => onSegmentOffsetChange(activeSegment, clamp(currentSegOffset.x + 5, -100, 100), currentSegOffset.y)}
            >
              <ArrowRight className="w-3 h-3" />
            </Button>
            <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{Math.round(currentSegOffset.x)}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-24 shrink-0 font-medium text-foreground truncate">Up / Down</span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-6 w-6 shrink-0"
              aria-label="Move segment up"
              onClick={() => onSegmentOffsetChange(activeSegment, currentSegOffset.x, clamp(currentSegOffset.y - 5, -100, 100))}
            >
              <ArrowUp className="w-3 h-3" />
            </Button>
            <input
              type="range"
              aria-label="Move segment vertically"
              min={-100}
              max={100}
              step={1}
              value={Math.round(currentSegOffset.y)}
              onChange={(e) => onSegmentOffsetChange(activeSegment, currentSegOffset.x, Number(e.target.value))}
              className="w-full accent-primary"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-6 w-6 shrink-0"
              aria-label="Move segment down"
              onClick={() => onSegmentOffsetChange(activeSegment, currentSegOffset.x, clamp(currentSegOffset.y + 5, -100, 100))}
            >
              <ArrowDown className="w-3 h-3" />
            </Button>
            <span className="w-9 text-right text-muted-foreground tabular-nums shrink-0">{Math.round(currentSegOffset.y)}</span>
          </div>

          {activeSegment === "logo" && (
            <ScaleRow label="Logo Size" value={logoScale} min={0.5} max={1.8} onChange={onLogoScaleChange} />
          )}
          {activeSegment === "schoolName" && (
            <ScaleRow label="Font Size" value={schoolNameScale} onChange={onSchoolNameScaleChange} />
          )}
          {activeSegment === "title" && (
            <ScaleRow label="Font Size" value={titleScale} onChange={onTitleScaleChange} />
          )}
          {activeSegment === "subtitle" && (
            <ScaleRow label="Font Size" value={subtitleScale} onChange={onSubtitleScaleChange} />
          )}
          {activeSegment === "greeting" && (
            <ScaleRow label="Font Size" value={greetingScale} onChange={onGreetingScaleChange} />
          )}
          {activeSegment === "eventMeta" && (
            <ScaleRow label="Font Size" value={eventMetaScale} onChange={onEventMetaScaleChange} />
          )}
          {activeSegment === "footer" && (
            <ScaleRow label="Font Size" value={footerScale} onChange={onFooterScaleChange} />
          )}

          {activeSegment === "title" && (
            <Input
              aria-label="Edit title segment text"
              value={titleText}
              onChange={(e) => onTitleTextChange(e.target.value)}
              placeholder="Celebration title"
              className="h-8 text-xs"
            />
          )}
          {activeSegment === "subtitle" && (
            <Input
              aria-label="Edit subtitle segment text"
              value={subtitleText}
              onChange={(e) => onSubtitleTextChange(e.target.value)}
              placeholder="Subtitle text"
              className="h-8 text-xs"
            />
          )}
          {activeSegment === "greeting" && (
            <Input
              aria-label="Edit greeting segment text"
              value={greetingText}
              onChange={(e) => onGreetingTextChange(e.target.value)}
              placeholder="Greeting message"
              className="h-8 text-xs"
            />
          )}
          {activeSegment === "schoolName" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <Input
                aria-label="Edit school name text"
                value={schoolNameText ?? SCHOOL_BRAND.name}
                onChange={(e) => onSchoolNameTextChange(e.target.value)}
                placeholder="School name"
                className="h-8 text-xs"
              />
              <Input
                aria-label="Edit school subname text"
                value={schoolSubnameText ?? SCHOOL_BRAND.subname}
                onChange={(e) => onSchoolSubnameTextChange(e.target.value)}
                placeholder="School subname"
                className="h-8 text-xs"
              />
            </div>
          )}
          {activeSegment === "footer" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <Input
                aria-label="Edit footer contact text"
                value={footerContactText ?? `${SCHOOL_BRAND.phones}   |   ${SCHOOL_BRAND.website}`}
                onChange={(e) => onFooterContactTextChange(e.target.value)}
                placeholder="Phone & website"
                className="h-8 text-xs"
              />
              <Input
                aria-label="Edit footer address text"
                value={footerAddressText ?? SCHOOL_BRAND.address}
                onChange={(e) => onFooterAddressTextChange(e.target.value)}
                placeholder="School address"
                className="h-8 text-xs"
              />
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Tip: You can also drag directly on the banner preview.</span>
            <button
              type="button"
              onClick={() => onSegmentOffsetChange(activeSegment, 0, 0)}
              className="underline hover:text-foreground"
            >
              Center {SEGMENT_LABELS.find((s) => s.id === activeSegment)?.label}
            </button>
          </div>
        </div>
      )}

      {panel === "color" && (
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {(["title", "subtitle", "greeting"] as const).map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setColorTarget(target)}
                  className={`px-2.5 py-1 rounded-md border text-xs font-medium capitalize transition-colors ${
                    colorTarget === target
                      ? "bg-accent text-accent-foreground border-accent"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {target}
                </button>
              ))}
            </div>
            {activeColor && (
              <button
                type="button"
                onClick={() => setActiveColor(undefined)}
                className="text-[11px] text-muted-foreground hover:text-foreground underline"
              >
                Use theme default
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {BANNER_COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                aria-label={`${colorTarget} color ${swatch.label}`}
                title={swatch.label}
                onClick={() => setActiveColor(swatch.hex)}
                className={`w-6 h-6 rounded-full border transition-transform ${
                  activeColor?.toLowerCase() === swatch.hex
                    ? "ring-2 ring-primary ring-offset-1 scale-110 border-primary"
                    : "border-border hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
            <label
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-border bg-background cursor-pointer text-[11px] font-medium"
              title="Pick custom color"
            >
              <span>Custom</span>
              <input
                type="color"
                aria-label={`Custom ${colorTarget} color`}
                value={activeColor || "#ffffff"}
                onChange={(e) => setActiveColor(e.target.value)}
                className="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};