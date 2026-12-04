import { useState } from "react";
import { Check, Copy, Download, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EventVideoPanel from "@/components/celebration/EventVideoPanel";
import { toast } from "@/hooks/use-toast";
import CelebrationBannerPreview from "@/components/celebration/CelebrationBannerPreview";
import PosterArtworkPanel from "@/components/celebration/PosterArtworkPanel";
import StaffPublishPanel from "@/components/celebration/StaffPublishPanel";
import DailyOccasionPicker from "@/components/celebration/DailyOccasionPicker";
import { BannerStyleControls, PhotoFramingControls } from "@/components/celebration/BannerAdjustControls";
import { dailyPosterContent, occasionsForDate, schoolDate } from "@/lib/dailyCelebrations";
import { downloadCelebrationBannerPng } from "@/lib/celebrationCanvas";
import {
  BANNER_FORMATS,
  buildCelebrationCaptions,
  CELEBRATION_CATEGORIES,
  CELEBRATION_PRESETS,
  CELEBRATION_THEMES,
  draftFromPreset,
  type BannerFormatId,
  type CelebrationCategory,
  type CelebrationDraft,
} from "@/lib/celebrationPresets";

const CelebrationStudio = () => {
  const [draft, setDraft] = useState<CelebrationDraft>(() => dailyPosterContent(schoolDate(), occasionsForDate(schoolDate())));
  const [category, setCategory] = useState<"all" | CelebrationCategory>("all");
  const [formatId, setFormatId] = useState<BannerFormatId>("square");
  const [captionLang, setCaptionLang] = useState<"en" | "ta">("en");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [mediaTab, setMediaTab] = useState('photo');

  const visiblePresets =
    category === "all"
      ? CELEBRATION_PRESETS
      : CELEBRATION_PRESETS.filter((preset) => preset.category === category);

  const selectPreset = (presetId: string) => {
    setDraft(draftFromPreset(presetId));
  };

  const updateField = <K extends keyof CelebrationDraft>(key: K, value: CelebrationDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const regenerateCaptions = () => {
    const preset = CELEBRATION_PRESETS.find((p) => p.id === draft.presetId);
    const { captionEn, captionTa } = buildCelebrationCaptions({
      title: draft.title,
      subtitle: draft.subtitle,
      greeting: draft.greeting,
      eventDate: draft.eventDate,
      eventTime: draft.eventTime,
      location: draft.location,
      tamilGreeting: preset?.tamilGreeting ?? "அறிவு, அன்பு, ஒற்றுமை மற்றும் சேவை உணர்வுடன் நம் குழந்தைகளின் எதிர்காலத்தை வளர்ப்போம்.",
      hashtags: preset?.hashtags ?? "#NethajiVidhyalayam #Kovilambakkam #LearningTogether",
    });
    setDraft((prev) => ({ ...prev, captionEn, captionTa }));
    toast({ title: "Captions refreshed from your latest details" });
  };

  const activeCaption = captionLang === "en" ? draft.captionEn : draft.captionTa;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(activeCaption);
      setCopied(true);
      toast({ title: `${captionLang === "en" ? "English" : "Tamil"} caption copied!` });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Could not copy caption", variant: "destructive" });
    }
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(activeCaption)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCelebrationBannerPng(draft, formatId);
      toast({ title: "High-resolution PNG banner downloaded!" });
    } catch {
      toast({ title: "Could not generate PNG", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <section className="bg-primary text-primary-foreground py-12 md:py-16">
        <div className="container-custom text-center space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
            <Sparkles className="w-4 h-4" /> All-in-One School Posting Control
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-bold">Celebration &amp; Banner Studio</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto text-sm md:text-base">
            Pick a festival or school celebration, generate a branded Nethaji Vidhyalayam banner, copy English &amp; Tamil captions, and publish directly to your website.
          </p>
        </div>
      </section>

      <section className="py-10 bg-background">
        <div className="container-custom space-y-8">
          <Tabs value={mediaTab} onValueChange={setMediaTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="photo">Photo Poster</TabsTrigger>
              <TabsTrigger value="video">Event Video Reel</TabsTrigger>
            </TabsList>
            <TabsContent value="video" forceMount className="data-[state=inactive]:hidden">
              <EventVideoPanel active={mediaTab === 'video'} />
            </TabsContent>
            <TabsContent value="photo" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <DailyOccasionPicker onPick={setDraft} />
          {/* Step 1: Celebration Preset Bar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                1. Choose an Occasion or Celebration Preset
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {CELEBRATION_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                      category === cat.id
                        ? "bg-accent text-accent-foreground border-accent"
                        : "bg-background text-muted-foreground border-border hover:bg-muted"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {visiblePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset.id)}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium border transition-colors ${
                    draft.presetId === preset.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Editor + Live Banner Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
              <h2 className="font-serif text-xl font-bold text-primary">2. Customize Banner Details</h2>

              <PosterArtworkPanel
                title={draft.title}
                aiPrompt={draft.aiPrompt}
                backgroundImageUrl={draft.backgroundImageUrl}
                formatId={formatId}
                onPromptChange={(val) => updateField("aiPrompt", val)}
                onImageChange={(val) =>
                  setDraft((prev) => ({
                    ...prev,
                    backgroundImageUrl: val,
                    photoZoom: 1,
                    photoOffsetX: 0,
                    photoOffsetY: 0,
                  }))
                }
              />

              {draft.backgroundImageUrl && (
                <PhotoFramingControls
                  zoom={draft.photoZoom ?? 1}
                  offsetX={draft.photoOffsetX ?? 0}
                  offsetY={draft.photoOffsetY ?? 0}
                  onZoomChange={(val) => updateField("photoZoom", val)}
                  onOffsetXChange={(val) => updateField("photoOffsetX", val)}
                  onOffsetYChange={(val) => updateField("photoOffsetY", val)}
                  onReset={() =>
                    setDraft((prev) => ({ ...prev, photoZoom: 1, photoOffsetX: 0, photoOffsetY: 0 }))
                  }
                />
              )}

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cel-title">Celebration Title</Label>
                  <Input id="cel-title" value={draft.title} onChange={(e) => updateField("title", e.target.value)} maxLength={100} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cel-subtitle">Highlight / Subtitle</Label>
                  <Input id="cel-subtitle" value={draft.subtitle} onChange={(e) => updateField("subtitle", e.target.value)} maxLength={90} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cel-greeting">Greeting Message</Label>
                  <Textarea id="cel-greeting" rows={3} value={draft.greeting} onChange={(e) => updateField("greeting", e.target.value)} maxLength={400} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="cel-date">Date</Label>
                    <Input id="cel-date" value={draft.eventDate} onChange={(e) => updateField("eventDate", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cel-time">Time</Label>
                    <Input id="cel-time" value={draft.eventTime} onChange={(e) => updateField("eventTime", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cel-location">Venue</Label>
                    <Input id="cel-location" value={draft.location} onChange={(e) => updateField("location", e.target.value)} />
                  </div>
                </div>
              </div>

              <BannerStyleControls
                logoScale={draft.logoScale ?? 1}
                fontFamily={draft.fontFamily ?? "classic"}
                titleColor={draft.titleColor}
                subtitleColor={draft.subtitleColor}
                greetingColor={draft.greetingColor}
                titleScale={draft.titleScale ?? 1}
                subtitleScale={draft.subtitleScale ?? 1}
                greetingScale={draft.greetingScale ?? 1}
                onLogoScaleChange={(val) => updateField("logoScale", val)}
                onFontFamilyChange={(val) => updateField("fontFamily", val)}
                onTitleColorChange={(val) => updateField("titleColor", val)}
                onSubtitleColorChange={(val) => updateField("subtitleColor", val)}
                onGreetingColorChange={(val) => updateField("greetingColor", val)}
                onTitleScaleChange={(val) => updateField("titleScale", val)}
                onSubtitleScaleChange={(val) => updateField("subtitleScale", val)}
                onGreetingScaleChange={(val) => updateField("greetingScale", val)}
                onReset={() =>
                  setDraft((prev) => ({
                    ...prev,
                    logoScale: 1,
                    fontFamily: "classic",
                    titleColor: undefined,
                    subtitleColor: undefined,
                    greetingColor: undefined,
                    titleScale: 1,
                    subtitleScale: 1,
                    greetingScale: 1,
                  }))
                }
              />

              {/* Theme Picker */}
              <div className="space-y-2">
                <Label>Banner Color Theme</Label>
                <div className="flex flex-wrap gap-2">
                  {CELEBRATION_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => updateField("themeId", theme.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        draft.themeId === theme.id ? "ring-2 ring-primary border-primary" : "border-border"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-border" style={{ background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.accent})` }} />
                      {theme.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Format Picker */}
              <div className="space-y-2">
                <Label>Social Media &amp; Website Size</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {BANNER_FORMATS.map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setFormatId(fmt.id)}
                      className={`p-2.5 rounded-xl border text-left transition-colors ${
                        formatId === fmt.id ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:bg-muted"
                      }`}
                    >
                      <div className="text-sm font-semibold">{fmt.label}</div>
                      <div className={`text-xs ${formatId === fmt.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{fmt.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Banner & Social Sharing */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-xl font-bold text-primary">3. Live Branded Banner</h2>
                  <Button onClick={() => void handleDownload()} disabled={downloading}>
                    <Download className="w-4 h-4 mr-1.5" />
                    {downloading ? "Exporting..." : "Download PNG"}
                  </Button>
                </div>
                <CelebrationBannerPreview
                  draft={draft}
                  formatId={formatId}
                  onPhotoOffsetChange={(x, y) =>
                    setDraft((prev) => ({ ...prev, photoOffsetX: x, photoOffsetY: y }))
                  }
                />
              </div>

              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-primary">Social Media Captions</h2>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCaptionLang("en")}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                        captionLang === "en"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-foreground border-border hover:bg-muted"
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setCaptionLang("ta")}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                        captionLang === "ta"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-foreground border-border hover:bg-muted"
                      }`}
                    >
                      தமிழ்
                    </button>
                    <Button variant="ghost" size="sm" onClick={regenerateCaptions} title="Refresh captions from edited details">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  rows={7}
                  value={activeCaption}
                  onChange={(e) => updateField(captionLang === "en" ? "captionEn" : "captionTa", e.target.value)}
                  className="font-sans text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => void handleCopyCaption()}>
                    {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
                    {copied ? "Copied!" : "Copy Caption"}
                  </Button>
                  <Button variant="outline" onClick={handleWhatsAppShare}>
                    <MessageCircle className="w-4 h-4 mr-1.5" />
                    Share on WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Staff Publishing to Website */}
          <StaffPublishPanel draft={draft} />
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </>
  );
};

export default CelebrationStudio;