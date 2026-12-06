import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ChevronLeft, ChevronRight, FolderOpen, ImagePlus, Loader2, Sparkles, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import type { BannerFormatId } from "@/lib/celebrationPresets";

interface LocalCampusPhoto {
  id: string;
  name: string;
  url: string;
}

interface PosterArtworkPanelProps {
  title: string;
  artworkMode: "ai" | "upload" | "graphic";
  onArtworkModeChange: (mode: "ai" | "upload" | "graphic") => void;
  aiPrompt: string;
  backgroundImageUrl?: string;
  formatId: BannerFormatId;
  onPromptChange: (value: string) => void;
  onImageChange: (dataUrl: string | undefined) => void;
}

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const PosterArtworkPanel = ({
  title,
  artworkMode,
  onArtworkModeChange,
  aiPrompt,
  backgroundImageUrl,
  formatId,
  onPromptChange,
  onImageChange,
}: PosterArtworkPanelProps) => {
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pcPhotos, setPcPhotos] = useState<LocalCampusPhoto[]>([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [autoStripOpen, setAutoStripOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const pcPhotosRef = useRef<LocalCampusPhoto[]>([]);

  useEffect(() => {
    pcPhotosRef.current = pcPhotos;
  }, [pcPhotos]);

  useEffect(() => {
    return () => {
      pcPhotosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const selectPcPhoto = (index: number, list: LocalCampusPhoto[] = pcPhotos) => {
    if (list.length === 0) return;
    const wrapped = ((index % list.length) + list.length) % list.length;
    const chosen = list[wrapped];
    if (!chosen) return;
    setActivePhotoIndex(wrapped);
    onImageChange(chosen.url);
    setStatusMessage(`Selected PC photo ${wrapped + 1} of ${list.length}: ${chosen.name}`);
    const thumb = stripRef.current?.children.item(wrapped) as HTMLElement | null;
    thumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const slideStrip = (direction: -1 | 1) => {
    if (pcPhotos.length === 0) return;
    selectPcPhoto(activePhotoIndex + direction);
  };

  const handleGenerateAiPhoto = async () => {
    const cleanPrompt = aiPrompt.trim();
    if (cleanPrompt.length < 10) {
      toast({ title: "Describe the poster scene in at least 10 characters.", variant: "destructive" });
      return;
    }

    setGenerating(true);
    setStatusMessage("Creating AI school poster artwork — this takes about 15–30 seconds...");
    try {
      const { data, error } = await supabase.functions.invoke("generate-celebration-poster", {
        body: { prompt: cleanPrompt, formatId, title: title.trim() || undefined },
      });

      if (error) {
        let message = "Could not generate AI poster right now.";
        if (error instanceof FunctionsHttpError) {
          const body = await error.context.json().catch(() => null);
          if (typeof body?.error === "string" && body.error.trim()) {
            message = body.error.trim();
          }
        }
        setStatusMessage(message);
        toast({ title: message, variant: "destructive" });
        return;
      }

      if (typeof data?.imageDataUrl === "string" && data.imageDataUrl.length > 0) {
        onImageChange(data.imageDataUrl);
        setStatusMessage("AI photo applied to your branded Nethaji Vidhyalayam poster!");
        toast({ title: "AI poster artwork ready!" });
      } else {
        setStatusMessage("No image was returned. Please try again.");
        toast({ title: "No image was returned", variant: "destructive" });
      }
    } catch {
      setStatusMessage("Network error while generating artwork. Please try again.");
      toast({ title: "Could not reach AI poster generator", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const valid: LocalCampusPhoto[] = [];
    let skipped = 0;
    files.forEach((file, idx) => {
      if (!file.type.startsWith("image/") || file.size > MAX_UPLOAD_BYTES) {
        skipped += 1;
        return;
      }
      valid.push({
        id: `${Date.now()}-${idx}-${file.name}`,
        name: file.name,
        url: URL.createObjectURL(file),
      });
    });

    if (valid.length === 0) {
      toast({ title: "Please choose JPG, PNG, or WebP photos (max 8 MB each).", variant: "destructive" });
      return;
    }

    pcPhotos.forEach((p) => URL.revokeObjectURL(p.url));
    setPcPhotos(valid);
    setActivePhotoIndex(0);
    setAutoStripOpen(true);
    onImageChange(valid[0]!.url);
    setStatusMessage(
      valid.length > 1
        ? `Loaded ${valid.length} PC photos. Slide left or right to preview them on your banner.`
        : "Campus photo applied to your Instagram-style poster.",
    );
    toast({
      title: valid.length > 1 ? `${valid.length} PC photos ready to slide!` : "Photo added to poster!",
      description: skipped > 0 ? `${skipped} file(s) skipped (non-image or over 8 MB).` : undefined,
    });
  };

  const handleAutoToggle = () => {
    if (autoStripOpen) {
      setAutoStripOpen(false);
      return;
    }
    if (pcPhotos.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    setAutoStripOpen(true);
    selectPcPhoto(activePhotoIndex);
  };

  return (
    <div className="rounded-xl border border-border bg-muted/35 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <Label htmlFor="cel-ai-prompt" className="text-sm font-semibold text-primary">
            Poster Artwork
          </Label>
          <p className="text-xs text-muted-foreground">
            Choose AI artwork, your own campus photos, or a graphic banner. Your school emblem and date label are added separately.
          </p>
        </div>
        {backgroundImageUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onImageChange(undefined);
              setStatusMessage("Switched back to classic framed banner.");
            }}
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Remove Photo
          </Button>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cel-artwork-mode">Artwork option</Label>
        <select id="cel-artwork-mode" value={artworkMode} onChange={(e) => onArtworkModeChange(e.target.value as "ai" | "upload" | "graphic")} disabled={generating} className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="upload">Upload Campus Photo (default)</option>
          <option value="ai">Generate AI Photo</option>
          <option value="graphic">Classic Graphic Banner</option>
        </select>
        <p className="text-xs text-muted-foreground">Only pressing Generate AI Photo uses AI credits. Selecting an option does not generate anything.</p>
      </div>
      {artworkMode === "graphic" && <p className="text-xs text-muted-foreground">Use the colour, font, logo and text controls below. Any selected photo is kept while you switch options.</p>}
      {artworkMode === "ai" && <Textarea
        id="cel-ai-prompt"
        rows={3}
        value={aiPrompt}
        onChange={(e) => onPromptChange(e.target.value)}
        maxLength={900}
        placeholder="Describe the scene (e.g., Indian primary school students playing chess in a sunny classroom)..."
        className="text-xs bg-background"
      />}

      <div className="flex flex-wrap items-center gap-2">
        {artworkMode === "ai" && <Button type="button" size="sm" onClick={() => void handleGenerateAiPhoto()} disabled={generating}>
          {generating ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1.5" />}
          {generating ? "Generating AI Photo..." : backgroundImageUrl ? "Regenerate AI Photo" : "Generate AI Photo"}
        </Button>}

        {artworkMode === "upload" && <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={generating}
        >
          <ImagePlus className="w-4 h-4 mr-1.5" />
          Upload Campus Photo
        </Button>}

        {artworkMode === "upload" && <Button
          type="button"
          variant={autoStripOpen ? "default" : "outline"}
          size="sm"
          className="h-8 px-2.5 text-xs"
          onClick={handleAutoToggle}
          disabled={generating}
          aria-pressed={autoStripOpen}
          title="Show PC system photos with left/right sliding"
        >
          <FolderOpen className="w-3.5 h-3.5 mr-1" />
          Auto {autoStripOpen ? "On" : "Off"}
          {pcPhotos.length > 0 && <span className="ml-1 opacity-80">({pcPhotos.length})</span>}
        </Button>}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {artworkMode === "upload" && autoStripOpen && pcPhotos.length > 0 && (
        <div className="rounded-lg border border-border bg-background p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
            <span className="font-medium text-foreground">
              PC Photos ({activePhotoIndex + 1} / {pcPhotos.length})
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[11px]"
                onClick={() => fileInputRef.current?.click()}
              >
                Change Photos
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6"
                aria-label="Previous PC photo"
                onClick={() => slideStrip(-1)}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6"
                aria-label="Next PC photo"
                onClick={() => slideStrip(1)}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
          <div
            ref={stripRef}
            className="flex items-center gap-2 overflow-x-auto pb-1 scroll-smooth"
            role="listbox"
            aria-label="Selected PC photos"
          >
            {pcPhotos.map((photo, idx) => {
              const selected = idx === activePhotoIndex && backgroundImageUrl === photo.url;
              return (
                <button
                  key={photo.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => selectPcPhoto(idx)}
                  className={`relative shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                    selected ? "border-primary ring-2 ring-primary/30 scale-[1.02]" : "border-border hover:border-primary/50"
                  }`}
                  title={photo.name}
                >
                  <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {statusMessage && (
        <p className="text-xs text-muted-foreground" role="status">
          {statusMessage}
        </p>
      )}
    </div>
  );
};

export default PosterArtworkPanel;