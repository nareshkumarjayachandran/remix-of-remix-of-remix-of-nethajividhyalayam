import { GuidanceButton } from "@/components/ui/guidance-button";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ChevronLeft, ChevronRight, FolderOpen, ImagePlus, Loader2, Palette, Sparkles, Star, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import CampusPhotoQueue from "./CampusPhotoQueue";
import type { BannerFormatId, PosterLayoutId } from "@/lib/celebrationPresets";

interface LocalCampusPhoto {
  id: string;
  name: string;
  url: string;
  signature: string;
}

interface PosterArtworkPanelProps {
  title: string;
  artworkMode: "ai" | "upload" | "graphic";
  onArtworkModeChange: (mode: "ai" | "upload" | "graphic") => void;
  defaultArtworkMode?: "ai" | "upload" | "graphic";
  onSetDefault?: () => void;
  savingDefault?: boolean;
  defaultReady?: boolean;
  signedIn?: boolean;
  dailyAutoBroadcastEnabled?: boolean;
  preferenceError?: boolean;
  aiPrompt: string;
  backgroundImageUrl?: string;
  photoAlreadyBranded?: boolean;
  onPhotoAlreadyBrandedChange?: (value: boolean) => void;
  formatId: BannerFormatId;
  posterLayout?: PosterLayoutId;
  onPromptChange: (value: string) => void;
  onImageChange: (dataUrl: string | undefined) => void;
}

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const PosterArtworkPanel = ({
  title,
  artworkMode,
  onArtworkModeChange,
  defaultArtworkMode = "graphic",
  onSetDefault,
  savingDefault = false,
  defaultReady = true,
  signedIn = false,
  dailyAutoBroadcastEnabled = false,
  preferenceError = false,
  aiPrompt,
  backgroundImageUrl,
  photoAlreadyBranded = false,
  onPhotoAlreadyBrandedChange,
  formatId,
  posterLayout = "classic",
  onPromptChange,
  onImageChange,
}: PosterArtworkPanelProps) => {
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pcPhotos, setPcPhotos] = useState<LocalCampusPhoto[]>([]);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [bulkStripOpen, setBulkStripOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const pcPhotosRef = useRef<LocalCampusPhoto[]>([]);
  const aiEntryStartedRef = useRef(false);
  const generatingRef = useRef(false);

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
    if (wrapped === activePhotoIndex && backgroundImageUrl === chosen.url) return;
    setActivePhotoIndex(wrapped);
    onImageChange(chosen.url);
    setStatusMessage(`Selected photo ${wrapped + 1} of ${list.length}: ${chosen.name}`);
    const thumb = stripRef.current?.children.item(wrapped) as HTMLElement | null;
    thumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const removePcPhoto = (index: number) => {
    const target = pcPhotos[index];
    if (!target) return;
    const next = pcPhotos.filter((_, i) => i !== index);
    setPcPhotos(next);
    const wasShown = backgroundImageUrl === target.url;
    if (next.length === 0) {
      setActivePhotoIndex(0);
      setBulkStripOpen(false);
      if (wasShown) onImageChange(undefined);
      setStatusMessage("All bulk photos removed.");
    } else {
      const newIndex = index < activePhotoIndex ? activePhotoIndex - 1 : Math.min(activePhotoIndex, next.length - 1);
      setActivePhotoIndex(newIndex);
      if (wasShown) onImageChange(next[newIndex]!.url);
      setStatusMessage(`Removed ${target.name}.`);
    }
    setTimeout(() => URL.revokeObjectURL(target.url), 150);
  };

  const slideStrip = (direction: -1 | 1) => {
    if (pcPhotos.length === 0) return;
    selectPcPhoto(activePhotoIndex + direction);
  };

  const handleGenerateAiPhoto = async () => {
    if (generatingRef.current) return;
    const cleanPrompt = aiPrompt.trim();
    if (cleanPrompt.length < 10) {
      toast({ title: "Describe the poster scene in at least 10 characters.", variant: "destructive" });
      return;
    }

    aiEntryStartedRef.current = true;
    generatingRef.current = true;
    setGenerating(true);
    setStatusMessage("Creating AI school poster artwork — this takes about 15–30 seconds...");
    try {
      const { data, error } = await supabase.functions.invoke("generate-celebration-poster", {
        body: { prompt: cleanPrompt, formatId, title: title.trim() || undefined, posterLayout },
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
      generatingRef.current = false;
      setGenerating(false);
    }
  };

  // One automatic attempt per AI-mode entry only when AI is the saved default and Daily Auto-Broadcast is ON.
  const generateRef = useRef(handleGenerateAiPhoto);
  generateRef.current = handleGenerateAiPhoto;
  useEffect(() => {
    if (artworkMode !== "ai") {
      aiEntryStartedRef.current = false;
      return;
    }
    if (defaultArtworkMode !== "ai" || !dailyAutoBroadcastEnabled || !defaultReady || !signedIn || aiEntryStartedRef.current) return;
    aiEntryStartedRef.current = true;
    void generateRef.current();
  }, [artworkMode, defaultArtworkMode, dailyAutoBroadcastEnabled, defaultReady, signedIn]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const imageFiles = files.filter((file) => file.type.startsWith("image/") && file.size <= MAX_UPLOAD_BYTES);
    const skipped = files.length - imageFiles.length;

    if (imageFiles.length === 0) {
      toast({ title: "Please choose JPG, PNG, or WebP photos (max 8 MB each).", variant: "destructive" });
      return;
    }

    const nextSignatures = imageFiles.map((file) => `${file.name}:${file.size}:${file.lastModified}`);
    const alreadyLoaded =
      pcPhotos.length === nextSignatures.length &&
      pcPhotos.every((p, idx) => p.signature === nextSignatures[idx]) &&
      pcPhotos.some((p) => p.url === backgroundImageUrl);
    if (alreadyLoaded) {
      setBulkStripOpen(true);
      setStatusMessage("These photos are already loaded on your banner.");
      return;
    }

    const valid: LocalCampusPhoto[] = [];
    imageFiles.forEach((file, idx) => {
      valid.push({
        id: `${Date.now()}-${idx}-${file.name}`,
        name: file.name,
        url: URL.createObjectURL(file),
        signature: nextSignatures[idx]!,
      });
    });

    const previousPhotos = pcPhotos;
    setPcPhotos(valid);
    setActivePhotoIndex(0);
    setBulkStripOpen(true);
    onImageChange(valid[0]!.url);
    if (previousPhotos.length > 0) {
      window.setTimeout(() => {
        previousPhotos.forEach((p) => URL.revokeObjectURL(p.url));
      }, 150);
    }
    setStatusMessage(
      valid.length > 1
        ? `Loaded ${valid.length} bulk photos. Slide left or right to preview them on your banner.`
        : "Campus photo applied to your Instagram-style poster.",
    );
    toast({
      title: valid.length > 1 ? `${valid.length} bulk photos ready to slide!` : "Photo added to poster!",
      description: skipped > 0 ? `${skipped} file(s) skipped (non-image or over 8 MB).` : undefined,
    });
  };

  const handleBulkToggle = () => {
    if (bulkStripOpen) {
      setBulkStripOpen(false);
      return;
    }
    if (pcPhotos.length === 0) {
      folderInputRef.current?.click();
      return;
    }
    setBulkStripOpen(true);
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

      <div className="space-y-1">
        <p id="cel-artwork-mode" className="text-xs font-semibold text-foreground">Artwork option</p>
        <div role="group" aria-labelledby="cel-artwork-mode" className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {([
            { mode: "upload", label: "Upload Campus Photo", Icon: ImagePlus },
            { mode: "ai", label: "Generate AI Photo", Icon: Sparkles },
            { mode: "graphic", label: "Classic Graphic Banner", Icon: Palette },
          ] as const).map(({ mode, label, Icon }) => {
            const selected = artworkMode === mode;
            const isDefault = defaultReady && defaultArtworkMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-label={label}
                title={isDefault ? `${label} - your default artwork option` : label}
                aria-describedby={isDefault ? "cel-artwork-default-note" : undefined}
                aria-pressed={selected}
                disabled={generating}
                onClick={() => onArtworkModeChange(mode)}
                className={`relative flex min-h-8 w-full items-center justify-center gap-0.5 rounded-lg border px-1 py-1 text-center text-[11px] font-semibold leading-[1.15] transition-all duration-150 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ${selected ? "border-primary bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/25" : "border-border bg-background text-foreground"}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
                {isDefault && <Star className="h-2.5 w-2.5 shrink-0 fill-current opacity-90" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        {onSetDefault && <div className="flex flex-wrap items-center gap-2 pt-1">
          <GuidanceButton type="button" variant="outline" size="sm" disabled={savingDefault || !defaultReady || generating} blockedReason={artworkMode === defaultArtworkMode ? "This artwork option is already your default. Choose another option to change it." : null} onClick={onSetDefault}>
            {savingDefault ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Star className="mr-1.5 h-3.5 w-3.5" />}
            {savingDefault ? "Saving default..." : !defaultReady ? "Loading default..." : artworkMode === defaultArtworkMode ? "Current default" : "Set as My Default"}
          </GuidanceButton>
          <p className="text-[11px] text-muted-foreground">{signedIn ? "Saved for your account; used when opening or resetting Studio." : "Applies during this visit. Sign in below to remember it for future visits."}</p>
        </div>}
        {preferenceError && <p role="alert" className="text-xs text-destructive">Could not load your saved default. You can still choose artwork or save it again.</p>}
        <p id="cel-artwork-default-note" className="text-[11px] leading-snug text-muted-foreground">The star marks your default artwork option, used when Studio opens or is reset. AI uses AI credits; Upload and Graphic are free. Editing never regenerates.</p>
        <p id="cel-ai-auto-note" className="text-[11px] leading-snug text-muted-foreground">{defaultArtworkMode === "ai" && dailyAutoBroadcastEnabled ? "Automatic AI generation is active because Generate AI Photo is your default and Daily Auto-Broadcast is ON." : "Automatic AI generation runs only when Generate AI Photo is set as your default and Daily Auto-Broadcast is ON. You can always press Generate AI Photo manually."}</p>
        {artworkMode === "ai" && defaultArtworkMode === "ai" && defaultReady && !signedIn && <p className="text-xs text-muted-foreground">Sign in as school staff below to use automatic AI generation.</p>}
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
          variant={bulkStripOpen ? "default" : "outline"}
          size="sm"
          className="h-8 px-2.5 text-xs"
          onClick={handleBulkToggle}
          disabled={generating}
          aria-pressed={bulkStripOpen}
          title="Upload a whole folder or multiple photos at once"
        >
          <FolderOpen className="w-3.5 h-3.5 mr-1" />
          Bulk {bulkStripOpen ? "On" : "Off"}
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
        <input
          ref={folderInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
        />
      </div>

      {artworkMode === "upload" && onPhotoAlreadyBrandedChange && (
        <div className="space-y-1.5">
          <Label htmlFor="cel-photo-already-branded" className="flex items-start gap-2 text-sm leading-snug">
            <Checkbox id="cel-photo-already-branded" className="mt-0.5" checked={photoAlreadyBranded} onCheckedChange={(value) => onPhotoAlreadyBrandedChange(value === true)} />
            Photo already includes the school logo and title
          </Label>
          <p className="text-xs text-muted-foreground">Hides the added logo, school name and occasion title on uploaded photos, including downloads and published posters. Uncheck to restore them. Date and contact controls stay independent.</p>
        </div>
      )}

      {artworkMode === "upload" && bulkStripOpen && pcPhotos.length > 0 && (
        <div className="rounded-lg border border-border bg-background p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
            <span className="font-medium text-foreground">
              Bulk Photos ({activePhotoIndex + 1} / {pcPhotos.length})
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[11px]"
                onClick={() => fileInputRef.current?.click()}
              >
                Select Multiple
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[11px]"
                onClick={() => folderInputRef.current?.click()}
              >
                Select Folder
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6"
                aria-label="Previous bulk photo"
                onClick={() => slideStrip(-1)}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6"
                aria-label="Next bulk photo"
                onClick={() => slideStrip(1)}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-6 w-6"
                aria-label="Close bulk photos"
                title="Close"
                onClick={() => setBulkStripOpen(false)}
              >
                <X className="w-3.5 h-3.5" />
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
                <div key={photo.id} className="relative shrink-0">
                <button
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
                <button
                  type="button"
                  aria-label={`Remove ${photo.name}`}
                  title="Remove photo"
                  onClick={() => removePcPhoto(idx)}
                  className="absolute top-0.5 right-0.5 z-10 w-4 h-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow hover:scale-110 transition-transform"
                >
                  <X className="w-3 h-3" />
                </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {artworkMode === "upload" && signedIn && <CampusPhotoQueue />}

      {statusMessage && (
        <p className="text-xs text-muted-foreground" role="status">
          {statusMessage}
        </p>
      )}
    </div>
  );
};

export default PosterArtworkPanel;