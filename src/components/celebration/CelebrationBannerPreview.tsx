import { useEffect, useRef } from "react";
import { renderCelebrationBanner } from "@/lib/celebrationCanvas";
import type { BannerFormatId, CelebrationDraft } from "@/lib/celebrationPresets";

interface CelebrationBannerPreviewProps {
  draft: Pick<
    CelebrationDraft,
    "themeId" | "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location" | "backgroundImageUrl"
  >;
  formatId: BannerFormatId;
}

const CelebrationBannerPreview = ({ draft, formatId }: CelebrationBannerPreviewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  return (
    <div className="w-full flex justify-center bg-muted/40 rounded-xl p-3 border border-border">
      <canvas
        ref={canvasRef}
        aria-label={`Banner preview for ${draft.title}`}
        className={`w-full ${maxWidthClass} h-auto rounded-lg shadow-lg`}
      />
    </div>
  );
};

export default CelebrationBannerPreview;