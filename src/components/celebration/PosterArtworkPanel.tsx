import { useRef, useState, type ChangeEvent } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ImagePlus, Loader2, Sparkles, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import type { BannerFormatId } from "@/lib/celebrationPresets";

interface PosterArtworkPanelProps {
  title: string;
  aiPrompt: string;
  backgroundImageUrl?: string;
  formatId: BannerFormatId;
  onPromptChange: (value: string) => void;
  onImageChange: (dataUrl: string | undefined) => void;
}

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const PosterArtworkPanel = ({
  title,
  aiPrompt,
  backgroundImageUrl,
  formatId,
  onPromptChange,
  onImageChange,
}: PosterArtworkPanelProps) => {
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please choose a JPG, PNG, or WebP photo.", variant: "destructive" });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast({ title: "Photo must be 8 MB or smaller.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageChange(reader.result);
        setStatusMessage("Campus photo applied to your Instagram-style poster.");
        toast({ title: "Photo added to poster!" });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-border bg-muted/35 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <Label htmlFor="cel-ai-prompt" className="text-sm font-semibold text-primary">
            AI Photo Poster Artwork
          </Label>
          <p className="text-xs text-muted-foreground">
            Generates uniformed student photos or leader tributes and adds your school emblem &amp; contact strip automatically.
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

      <Textarea
        id="cel-ai-prompt"
        rows={3}
        value={aiPrompt}
        onChange={(e) => onPromptChange(e.target.value)}
        maxLength={900}
        placeholder="Describe the scene (e.g., Indian primary school students playing chess in a sunny classroom)..."
        className="text-xs bg-background"
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={() => void handleGenerateAiPhoto()} disabled={generating}>
          {generating ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1.5" />}
          {generating ? "Generating AI Photo..." : backgroundImageUrl ? "Regenerate AI Photo" : "Generate AI Photo"}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={generating}
        >
          <ImagePlus className="w-4 h-4 mr-1.5" />
          Upload Campus Photo
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {statusMessage && (
        <p className="text-xs text-muted-foreground" role="status">
          {statusMessage}
        </p>
      )}
    </div>
  );
};

export default PosterArtworkPanel;