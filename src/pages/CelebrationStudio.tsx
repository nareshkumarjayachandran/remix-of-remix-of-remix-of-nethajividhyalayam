import { GuidanceButton } from "@/components/ui/guidance-button";
import StaffBannerAccess from "@/components/common/StaffBannerAccess";
import { EDITORIAL_STYLES, resolveEditorialStyle, editorialPhotoPrompt } from "@/lib/editorialStyles";
import { parseBadgeDate, DATE_BADGE_COLORS } from "../../supabase/functions/_shared/dateBadge";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, Clapperboard, Image as ImageIcon, ChevronUp, Copy, Download, MessageCircle, Redo2, RefreshCw, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EventVideoPanel from "@/components/celebration/EventVideoPanel";
import { toast } from "@/hooks/use-toast";
import { useArtworkPreference } from "@/hooks/useArtworkPreference";
import CelebrationBannerPreview from "@/components/celebration/CelebrationBannerPreview";
import PosterArtworkPanel from "@/components/celebration/PosterArtworkPanel";
import StaffPublishPanel from "@/components/celebration/StaffPublishPanel";
import StudioStaffGate from "@/components/celebration/StudioStaffGate";
import { useStaffPublishingAccess } from "@/hooks/useStaffPublishingAccess";
import DailyOccasionPicker from "@/components/celebration/DailyOccasionPicker";
import { BannerStyleControls } from "@/components/celebration/BannerAdjustControls";
import { dailyPosterContent, festivalDateForYear, festivalDefinitionById, occasionsForDate, schoolDate } from "@/lib/dailyCelebrations";
import { tamilYearOccasions } from "@/lib/calendarDates";
import {
  clampLineThickness,
  clampLineWidth,
  clampLogoScale,
  clampTextScale,
  downloadCelebrationBannerPng,
  resolveBannerLines,
} from "@/lib/celebrationCanvas";
import {
  appendHashtagsToCaption,
  BANNER_FORMATS,
  buildCelebrationCaptions,
  CAPTION_HASHTAG_BUNDLES,
  CELEBRATION_CATEGORIES,
  CELEBRATION_PRESETS,
  CELEBRATION_THEMES,
  CUSTOM_3D_THEME_PRESETS,
  DEFAULT_CELEBRATION_HASHTAGS,
  DEFAULT_CUSTOM_3D_THEME,
  draftFromPreset,
  graphicOccasionDraft,
  tamilFestivalDraft,
  draftForFestivalYear,
  filterAndSortPresets,
  presetDateForYear,
  presetShortDateForYear,
  isLineSelection,
  lineIdFromSelection,
  type BannerDecorativeLine,
  type BannerFormatId,
  type BannerSegmentId,
  type BannerSelectionId,
  type CelebrationFilterCategory,
  type CelebrationDraft,
  type CustomBannerTheme,
} from "@/lib/celebrationPresets";

const CelebrationStudio = () => {
  const studioAccess = useStaffPublishingAccess();
  const artworkPreference = useArtworkPreference();
  const dailyBroadcastQuery = useQuery({
    queryKey: ["daily-broadcast-enabled", artworkPreference.signedIn],
    enabled: artworkPreference.signedIn,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("celebration_automation_settings")
        .select("enabled")
        .eq("id", true)
        .maybeSingle();
      if (error) return false;
      return Boolean(data?.enabled);
    },
  });
  const dailyAutoBroadcastEnabled = artworkPreference.signedIn && Boolean(dailyBroadcastQuery.data);
  const modeTouchedRef = useRef(false);
  const initialDraft = () => ({
    ...dailyPosterContent(schoolDate(), occasionsForDate(schoolDate())),
    showEventDetails: false,
    artworkMode: "graphic" as const,
  });
  const [draftState, setDraftState] = useState<{
    past: CelebrationDraft[];
    present: CelebrationDraft;
    future: CelebrationDraft[];
  }>(() => ({
    past: [],
    present: initialDraft(),
    future: [],
  }));
  const draft = draftState.present;
  useEffect(() => {
    if (artworkPreference.ready && !modeTouchedRef.current) {
      setDraftState((s) => ({ ...s, present: { ...s.present, artworkMode: artworkPreference.defaultMode } }));
    }
  }, [artworkPreference.ready, artworkPreference.defaultMode]);
  const defaultBaselineRef = useRef<CelebrationDraft>(draft);
  const lastCoalesceRef = useRef<{ key: string; time: number } | null>(null);
  const [category, setCategory] = useState<CelebrationFilterCategory>("all");
  const [presetYear, setPresetYear] = useState(Number(schoolDate().slice(0, 4)));
  const [selectedTamil, setSelectedTamil] = useState<{ id: string; monthDay: string } | null>(null);
  const [showPresets, setShowPresets] = useState(false);
  const [formatId, setFormatId] = useState<BannerFormatId>("square");
  const [captionLang, setCaptionLang] = useState<"en" | "ta">("en");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [mediaTab, setMediaTab] = useState('photo');
  const [activeSegment, setActiveSegment] = useState<BannerSelectionId | null>(null);
  const [focusMoveSignal, setFocusMoveSignal] = useState(0);
  const applyDraft = useCallback(
    (updater: (prev: CelebrationDraft) => CelebrationDraft, coalesceKey?: string) => {
      setDraftState((s) => {
        const next = updater(s.present);
        if (next === s.present) return s;
        const now = Date.now();
        const shouldCoalesce =
          Boolean(coalesceKey) &&
          lastCoalesceRef.current?.key === coalesceKey &&
          now - lastCoalesceRef.current.time < 500;
        lastCoalesceRef.current = coalesceKey ? { key: coalesceKey, time: now } : null;
        return {
          past: shouldCoalesce ? s.past : [...s.past.slice(-39), s.present],
          present: next,
          future: [],
        };
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    lastCoalesceRef.current = null;
    setDraftState((s) => {
      if (s.past.length === 0) return s;
      const previous = s.past[s.past.length - 1]!;
      return {
        past: s.past.slice(0, -1),
        present: previous,
        future: [s.present, ...s.future.slice(0, 39)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    lastCoalesceRef.current = null;
    setDraftState((s) => {
      if (s.future.length === 0) return s;
      const next = s.future[0]!;
      return {
        past: [...s.past.slice(-39), s.present],
        present: next,
        future: s.future.slice(1),
      };
    });
  }, []);

  const handleResetToDefault = useCallback(() => {
    const baseline = defaultBaselineRef.current;
    applyDraft(() => ({
      ...baseline,
      showEventDetails: false,
      posterLayout: "classic",
      artworkMode: artworkPreference.defaultMode,
      showDateBadge: true,
      dateBadgeScale: 1,
      dateBadgeBackground: undefined,
      dateBadgeDayColor: undefined,
      logoScale: 1,
      fontFamily: "classic",
      titleColor: undefined,
      subtitleColor: undefined,
      greetingColor: undefined,
      titleScale: 1,
      occasionScale: 1,
      subtitleScale: 1,
      greetingScale: 1,
      schoolNameScale: 1,
      eventMetaScale: 1,
      footerScale: 1,
      segmentOffsets: {},
      hiddenSegments: {},
      decorativeLines: undefined,
      photoZoom: 1,
      photoOffsetX: 0,
      photoOffsetY: 0,
      backgroundImageUrl: undefined,
      schoolNameText: undefined,
      schoolSubnameText: undefined,
      footerContactText: undefined,
      footerAddressText: undefined,
      customTheme: undefined,
    }));
    setActiveSegment(null);
    toast({ title: "Banner reset to default state" });
  }, [applyDraft, artworkPreference.defaultMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const { presets: visiblePresets, nextUpcomingId } = filterAndSortPresets(category, presetYear, schoolDate());
  const tamilFestivals = category === "lunar" ? tamilYearOccasions(presetYear) : [];
  const activeFestivalDef = festivalDefinitionById(draft.presetId);
  const activeFestivalDate = festivalDateForYear(draft.presetId, presetYear);

  const selectPreset = (presetId: string) => {
    void pickDailyDraft(draftFromPreset(presetId, presetYear));
  };

  const changePresetYear = (year: number) => {
    setPresetYear(year);
    if (selectedTamil) {
      const matches = tamilYearOccasions(year).filter(o => o.id === selectedTamil.id);
      const next = matches.find(o => o.monthDay.slice(0, 2) === selectedTamil.monthDay.slice(0, 2)) ?? matches[0];
      if (next) {
        pickDailyDraft(tamilFestivalDraft(year, next));
        setSelectedTamil({ id: next.id, monthDay: next.monthDay });
      } else {
        applyDraft(prev => ({ ...prev, eventDate: "", captionEn: prev.eventDate ? prev.captionEn.split(prev.eventDate).join("Date unconfirmed") : prev.captionEn, captionTa: prev.eventDate ? prev.captionTa.split(prev.eventDate).join("தேதி உறுதிப்படுத்தப்படவில்லை") : prev.captionTa }));
        defaultBaselineRef.current = { ...defaultBaselineRef.current, eventDate: "" };
        toast({ title: "No matching Tamil festival date in this year", description: "The previous year's date has been cleared. Choose another listed celebration." });
      }
      return;
    }
    defaultBaselineRef.current = draftForFestivalYear(defaultBaselineRef.current, year);
    applyDraft(prev => draftForFestivalYear(prev, year));
  };

  const pickDailyDraft = (nextDraft: CelebrationDraft) => {
    setSelectedTamil(null);
    const nextBase = graphicOccasionDraft(nextDraft, draft.showEventDetails);
    modeTouchedRef.current = true;
    defaultBaselineRef.current = nextBase;
    applyDraft(() => nextBase);
    setActiveSegment(null);
  };

  const updateField = <K extends keyof CelebrationDraft>(key: K, value: CelebrationDraft[K]) => {
    applyDraft((prev) => ({ ...prev, [key]: value }), `field:${String(key)}`);
  };

  const updateSegmentOffset = (segment: BannerSegmentId, x: number, y: number) => {
    applyDraft((prev) => ({
      ...prev,
      segmentOffsets: {
        ...(prev.segmentOffsets ?? {}),
        [segment]: { x, y },
      },
    }), `offset:${segment}`);
  };

  const addDecorativeLine = (x = 0, y?: number) => {
    const existing = resolveBannerLines(draft);
    const defaultY = y ?? (existing.length === 0 ? -40 : Math.min(80, (existing[existing.length - 1]?.y ?? 0) + 18));
    const newLine: BannerDecorativeLine = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x,
      y: defaultY,
      width: 34,
      thickness: 3,
      style: "solid",
    };
    applyDraft((prev) => ({
      ...prev,
      decorativeLines: [...resolveBannerLines(prev), newLine],
    }));
    setActiveSegment(`line:${newLine.id}`);
  };

  const updateDecorativeLine = (lineId: string, patch: Partial<BannerDecorativeLine>) => {
    applyDraft((prev) => ({
      ...prev,
      decorativeLines: resolveBannerLines(prev).map((line) =>
        line.id === lineId ? { ...line, ...patch } : line,
      ),
    }), `line:${lineId}`);
  };

  const duplicateDecorativeLine = (lineId: string) => {
    const existing = resolveBannerLines(draft);
    const src = existing.find((l) => l.id === lineId);
    if (!src) return;
    const copy: BannerDecorativeLine = {
      ...src,
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      y: Math.min(90, src.y + 12),
    };
    applyDraft((prev) => ({
      ...prev,
      decorativeLines: [...resolveBannerLines(prev), copy],
    }));
    setActiveSegment(`line:${copy.id}`);
  };

  const deleteDecorativeLine = (lineId: string) => {
    applyDraft((prev) => ({
      ...prev,
      decorativeLines: resolveBannerLines(prev).filter((line) => line.id !== lineId),
    }));
    if (activeSegment === `line:${lineId}`) {
      setActiveSegment(null);
    }
  };

  const hideBannerSegment = (segment: BannerSegmentId) => {
    if (segment === "eventMeta") {
      applyDraft((prev) => ({ ...prev, showEventDetails: false }));
    } else {
      applyDraft((prev) => ({
        ...prev,
        hiddenSegments: { ...(prev.hiddenSegments ?? {}), [segment]: true },
      }));
    }
    if (activeSegment === segment) {
      setActiveSegment(null);
    }
  };

  const restoreHiddenSegments = () => {
    applyDraft((prev) => ({ ...prev, hiddenSegments: {} }));
  };

  const adjustSelectionSize = (selection: BannerSelectionId, direction: 1 | -1, shiftKey = false): string => {
    if (isLineSelection(selection)) {
      const lid = lineIdFromSelection(selection);
      const lines = resolveBannerLines(draft);
      const line = lines.find((l) => l.id === lid);
      if (!line) return "";
      if (shiftKey) {
        const nextThickness = clampLineThickness(line.thickness + direction);
        updateDecorativeLine(lid, { thickness: nextThickness });
        return `Line Thickness: ${nextThickness}px`;
      }
      const nextWidth = clampLineWidth(line.width + direction * 4);
      updateDecorativeLine(lid, { width: nextWidth });
      return `Line Length: ${nextWidth}%`;
    }
    if (selection === "logo") {
      const next = clampLogoScale((draft.logoScale ?? 1) + direction * 0.06);
      updateField("logoScale", next);
      return `Logo Size: ${Math.round(next * 100)}%`;
    }
    const scaleKeyMap: Record<Exclude<BannerSegmentId, "logo">, { key: keyof CelebrationDraft; label: string }> = {
      schoolName: { key: "schoolNameScale", label: "School Name" },
      title: { key: "titleScale", label: "Title" },
      titleOccasion: { key: "occasionScale", label: "Occasion" },
      subtitle: { key: "subtitleScale", label: "Subtitle" },
      greeting: { key: "greetingScale", label: "Greeting" },
      eventMeta: { key: "eventMetaScale", label: "Date / Venue" },
      dateBadge: { key: "dateBadgeScale", label: "Date Label" },
      footer: { key: "footerScale", label: "Contact" },
    };
    const entry = scaleKeyMap[selection];
    const current = (draft[entry.key] as number | undefined) ?? 1;
    const next = clampTextScale(current + direction * 0.05);
    updateField(entry.key, next as never);
    return `${entry.label}: ${Math.round(next * 100)}%`;
  };

  const resetSelectionSize = (selection: BannerSelectionId) => {
    if (isLineSelection(selection)) {
      updateDecorativeLine(lineIdFromSelection(selection), { width: 30, thickness: 2 });
      return;
    }
    const keyMap: Record<BannerSegmentId, keyof CelebrationDraft> = {
      logo: "logoScale",
      schoolName: "schoolNameScale",
      title: "titleScale",
      titleOccasion: "occasionScale",
      subtitle: "subtitleScale",
      greeting: "greetingScale",
      eventMeta: "eventMetaScale",
      dateBadge: "dateBadgeScale",
      footer: "footerScale",
    };
    updateField(keyMap[selection], 1 as never);
  };

  const updateCustomTheme = (patch: Partial<CustomBannerTheme>) => {
    applyDraft((prev) => ({
      ...prev,
      themeId: "custom-3d",
      customTheme: { ...(prev.customTheme ?? DEFAULT_CUSTOM_3D_THEME), ...patch },
    }), "customTheme");
  };

  const regenerateCaptions = () => {
    const preset = CELEBRATION_PRESETS.find((p) => p.id === draft.presetId);
    const { captionEn, captionTa } = buildCelebrationCaptions({
      title: draft.title,
      subtitle: draft.subtitle,
      greeting: draft.greeting,
      eventDate: draft.showEventDetails ? draft.eventDate : "",
      eventTime: draft.showEventDetails ? draft.eventTime : "",
      location: draft.showEventDetails ? draft.location : "",
      tamilGreeting: preset?.tamilGreeting ?? "அறிவு, அன்பு, ஒற்றுமை மற்றும் சேவை உணர்வுடன் நம் குழந்தைகளின் எதிர்காலத்தை வளர்ப்போம்.",
      hashtags: preset?.hashtags ?? DEFAULT_CELEBRATION_HASHTAGS,
    });
    applyDraft((prev) => ({ ...prev, captionEn, captionTa }));
    toast({ title: "Captions refreshed from your latest details" });
  };

  const handleAppendHashtagBundle = (label: string, tags: string) => {
    const field = captionLang === "en" ? "captionEn" : "captionTa";
    const current = captionLang === "en" ? draft.captionEn : draft.captionTa;
    const { caption, addedCount } = appendHashtagsToCaption(current, tags);
    if (addedCount === 0) {
      toast({ title: "All tags from this set are already in the caption" });
      return;
    }
    applyDraft((prev) => ({ ...prev, [field]: caption }));
    toast({ title: `Added ${addedCount} tags (${label.replace(/^\+\s*/, "")})` });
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
          <StaffBannerAccess onSignIn={() => { const email = document.getElementById("studio-gate-email"); email?.scrollIntoView({ behavior: "smooth", block: "center" }); email?.focus({ preventScroll: true }); }} />
        </div>
      </section>

      <section className="py-10 bg-background">
        <div className="container-custom space-y-8">
          {!studioAccess.isStaff ? <StudioStaffGate checking={studioAccess.checking} signedIn={!!studioAccess.user} error={studioAccess.error} /> : <>
          <Tabs value={mediaTab} onValueChange={setMediaTab}>
            <TabsList className="mb-6 h-auto gap-2 rounded-2xl border border-border/60 bg-card p-1.5 shadow-md">
              <TabsTrigger
                value="photo"
                className="gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-all hover:text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:via-pink-500 data-[state=active]:to-fuchsia-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-pink-500/30"
              >
                <ImageIcon className="h-4 w-4" />
                Photo Poster
              </TabsTrigger>
              <TabsTrigger
                value="video"
                className="gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-all hover:text-foreground data-[state=active]:bg-gradient-to-r data-[state=active]:from-sky-500 data-[state=active]:via-indigo-500 data-[state=active]:to-violet-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/30"
              >
                <Clapperboard className="h-4 w-4" />
                Event Video Reel
              </TabsTrigger>
            </TabsList>
            <TabsContent value="video" forceMount className="data-[state=inactive]:hidden">
              <EventVideoPanel active={mediaTab === 'video'} studioPhoto={draft.backgroundImageUrl} />
            </TabsContent>
            <TabsContent value="photo" forceMount className="space-y-8 data-[state=inactive]:hidden">
          <DailyOccasionPicker onPick={pickDailyDraft} onYearChange={changePresetYear} selectedYear={presetYear} />
          {/* Step 1: Celebration Preset Bar */}
          <div data-testid="celebration-presets" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                1. Choose an Occasion or Celebration Preset
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPresets((open) => !open)}
                aria-expanded={showPresets}
                className="gap-1.5"
              >
                {showPresets ? "Hide Presets" : "Show Presets"}
                {showPresets ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
            {showPresets && (
              <div className="space-y-3 pt-1">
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
                <p className="text-xs text-muted-foreground">Fixed Gregorian dates repeat each year. Lunar and Tamil solar festivals update automatically for 50 years (2026–2075) using Chennai Panchangam rules. Eid dates are subject to moon sighting.</p>
                {category === "lunar" && (
                  <section aria-label="தமிழ் விழாக்கள் & முக்கிய திருநாட்கள்" className="rounded-xl border bg-muted/25 p-4 space-y-3">
                    <h3 className="font-semibold">தமிழ் விழாக்கள் & முக்கிய திருநாட்கள் · {presetYear} <span className="text-sm text-muted-foreground">({tamilFestivals.length})</span></h3>
                    <p className="text-xs text-muted-foreground">The same Tamil Panchangam list as the calendar. Select a dated festival to create a Classic Graphic Banner. Calculated dates are estimates, not confirmed school holidays.</p>
                    <div className="grid max-h-[32rem] overflow-y-auto gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {tamilFestivals.map(o => {
                        const date = `${presetYear}-${o.monthDay}`;
                        const selected = selectedTamil?.id === o.id && selectedTamil.monthDay === o.monthDay;
                        return <div key={`${o.id}-${o.monthDay}`} className="rounded-lg border bg-card p-3 space-y-1">
                          <button type="button" aria-pressed={selected} aria-label={`Select ${o.title} ${date}`} onClick={() => { pickDailyDraft(tamilFestivalDraft(presetYear, o)); setSelectedTamil({ id: o.id, monthDay: o.monthDay }); }} className={`w-full text-left text-sm font-medium rounded focus-visible:outline focus-visible:outline-2 ${selected ? "text-primary" : "text-foreground"}`}>
                            <span className="block">{o.title}</span><span className="block text-xs text-muted-foreground mt-1">{date}</span>
                          </button>
                          <p className="text-xs text-muted-foreground">{o.dateStatus === "verified" ? "ஆதாரத்துடன் உறுதிப்படுத்தப்பட்ட தேதி" : "கணிக்கப்பட்ட தேதி · உறுதிப்படுத்தல் நிலுவையில்"}</p>
                          {o.source && <a href={o.source} target="_blank" rel="noopener noreferrer" className="inline-block text-xs text-primary underline" aria-label={`Date reference for ${o.title} ${date}`}>Date reference</a>}
                        </div>;
                      })}
                    </div>
                  </section>
                )}
                {presetDateForYear(draft.presetId, presetYear) && (
                  <div role="status" className="space-y-1">
                    <p className="text-sm font-medium text-primary">
                      Festival date: {draft.eventDate}
                      {activeFestivalDate?.source && <a className="ml-2 text-xs underline" href={activeFestivalDate.source} target="_blank" rel="noopener noreferrer">Date reference</a>}
                    </p>
                    {activeFestivalDef && (
                      <p className="inline-flex flex-wrap items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        <span>Panchangam: {activeFestivalDef.panchangam}</span>
                        <span>•</span>
                        <span>
                          {activeFestivalDef.id.startsWith("eid-")
                            ? "Subject to Moon Sighting"
                            : activeFestivalDate?.status === "verified"
                              ? "Verified Tamil Nadu Date"
                              : "Chennai Panchangam (50-Year Schedule)"}
                        </span>
                      </p>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {visiblePresets.map((preset) => {
                    const shortDate = presetShortDateForYear(preset.id, presetYear);
                    const isNext = preset.id === nextUpcomingId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPreset(preset.id)}
                        title={presetDateForYear(preset.id, presetYear) ?? preset.eventDate}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-colors ${
                          draft.presetId === preset.id
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-foreground border-border hover:bg-muted"
                        }`}
                      >
                        <span>{preset.label}</span>
                        {shortDate && <span className="text-xs opacity-75">• {shortDate}</span>}
                        {isNext && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">Upcoming</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Editor + Live Banner Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
              <h2 className="font-serif text-xl font-bold text-primary">2. Customize Banner Details</h2>

              <PosterArtworkPanel
                title={draft.title}
                artworkMode={draft.artworkMode ?? "graphic"}
                posterLayout={draft.posterLayout ?? "classic"}
                onArtworkModeChange={(mode) => { modeTouchedRef.current = true; updateField("artworkMode", mode); }}
                defaultArtworkMode={artworkPreference.defaultMode}
                defaultReady={artworkPreference.ready}
                signedIn={artworkPreference.signedIn}
                dailyAutoBroadcastEnabled={dailyAutoBroadcastEnabled}
                preferenceError={Boolean(artworkPreference.error)}
                savingDefault={artworkPreference.save.isPending}
                onSetDefault={() => artworkPreference.save.mutate(draft.artworkMode ?? "graphic", {
                  onSuccess: () => toast({ title: artworkPreference.signedIn ? "Artwork default saved for your account" : "Artwork default set for this visit" }),
                  onError: () => toast({ title: "Could not save default. Please try again.", variant: "destructive" }),
                })}
                aiPrompt={draft.aiPrompt}
                backgroundImageUrl={draft.backgroundImageUrl}
                photoAlreadyBranded={draft.photoAlreadyBranded ?? false}
                onPhotoAlreadyBrandedChange={(val) => updateField("photoAlreadyBranded", val)}
                formatId={formatId}
                onPromptChange={(val) => updateField("aiPrompt", val)}
                onImageChange={(val) =>
                  applyDraft((prev) =>
                    prev.backgroundImageUrl === val
                      ? prev
                      : {
                          ...prev,
                          backgroundImageUrl: val,
                          photoZoom: 1,
                          photoOffsetX: 0,
                          photoOffsetY: 0,
                        },
                  )
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2">
                <span className="text-xs font-semibold text-foreground">Poster Layout</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "classic", label: "Classic Banner" },
                      { id: "editorial", label: "Editorial Magazine" },
                    ] as const
                  ).map((opt) => {
                    const active = (draft.posterLayout ?? "classic") === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateField("posterLayout", opt.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-background text-muted-foreground hover:text-foreground border border-border"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {draft.posterLayout === "editorial" && (
                <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3">
                  <Label htmlFor="editorial-style">Editorial Structure</Label>
                  <select id="editorial-style" value={draft.editorialStyle ?? "spotlight"}
                    onChange={(event) => updateField("editorialStyle", event.target.value as CelebrationDraft["editorialStyle"])}
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                    {EDITORIAL_STYLES.map(style => <option key={style.id} value={style.id}>{style.label}</option>)}
                  </select>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={Boolean(draft.editorialFlourish)}
                        onChange={(event) => updateField("editorialFlourish", event.target.checked)} />
                      —— HAPPY —— flourish
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={draft.editorialPoetic ?? ["warm", "festive", "family", "admissions", "welcome"].includes(resolveEditorialStyle(draft.editorialStyle).id)}
                        onChange={(event) => updateField("editorialPoetic", event.target.checked)} />
                      Poetic subtitle (up to 3 lines)
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={Boolean(draft.editorialDateStamp)}
                      onChange={(event) => updateField("editorialDateStamp", event.target.checked)} />
                    Editorial date stamp (MONTH DAY)
                  </label>
                  {draft.editorialStyle === "values" && <p className="text-xs text-muted-foreground">Separate up to four values in Greeting Message with | to create a values ribbon.</p>}
                  <Button type="button" variant="outline" size="sm" className="w-full"
                    onClick={() => updateField("aiPrompt", editorialPhotoPrompt(draft.editorialStyle))}>
                    Use this structure’s AI photo prompt
                  </Button>
                  <p className="text-xs text-muted-foreground">Your title, photo and school details stay unchanged. Use Happy in the title prefix or greeting for the flourish. Applying a prompt does not generate an image.</p>
                </div>
              )}

              <BannerStyleControls
                hasPhoto={draft.artworkMode !== "graphic" && Boolean(draft.backgroundImageUrl)}
                zoom={draft.photoZoom ?? 1}
                offsetX={draft.photoOffsetX ?? 0}
                offsetY={draft.photoOffsetY ?? 0}
                onZoomChange={(val) => updateField("photoZoom", val)}
                onOffsetXChange={(val) => updateField("photoOffsetX", val)}
                onOffsetYChange={(val) => updateField("photoOffsetY", val)}
                onResetPhoto={() =>
                  applyDraft((prev) => ({ ...prev, photoZoom: 1, photoOffsetX: 0, photoOffsetY: 0 }))
                }
                logoScale={draft.logoScale ?? 1}
                fontFamily={draft.fontFamily ?? "classic"}
                titleColor={draft.titleColor}
                subtitleColor={draft.subtitleColor}
                greetingColor={draft.greetingColor}
                titleScale={draft.titleScale ?? 1}
                subtitleScale={draft.subtitleScale ?? 1}
                greetingScale={draft.greetingScale ?? 1}
                schoolNameScale={draft.schoolNameScale ?? 1}
                eventMetaScale={draft.eventMetaScale ?? 1}
                dateBadgeScale={draft.dateBadgeScale ?? 1}
                footerScale={draft.footerScale ?? 1}
                onLogoScaleChange={(val) => updateField("logoScale", val)}
                onFontFamilyChange={(val) => updateField("fontFamily", val)}
                onTitleColorChange={(val) => updateField("titleColor", val)}
                onSubtitleColorChange={(val) => updateField("subtitleColor", val)}
                onGreetingColorChange={(val) => updateField("greetingColor", val)}
                onTitleScaleChange={(val) => updateField("titleScale", val)}
                onSubtitleScaleChange={(val) => updateField("subtitleScale", val)}
                onGreetingScaleChange={(val) => updateField("greetingScale", val)}
                onSchoolNameScaleChange={(val) => updateField("schoolNameScale", val)}
                onEventMetaScaleChange={(val) => updateField("eventMetaScale", val)}
                onDateBadgeScaleChange={(val) => updateField("dateBadgeScale", val)}
                onFooterScaleChange={(val) => updateField("footerScale", val)}
                activeSegment={activeSegment}
                onActiveSegmentChange={setActiveSegment}
                focusMoveSignal={focusMoveSignal}
                segmentOffsets={draft.segmentOffsets ?? {}}
                onSegmentOffsetChange={updateSegmentOffset}
                onResetSegmentPositions={() =>
                  applyDraft((prev) => ({
                    ...prev,
                    segmentOffsets: {},
                    hiddenSegments: {},
                    decorativeLines: undefined,
                  }))
                }
                decorativeLines={resolveBannerLines(draft)}
                onAddLine={addDecorativeLine}
                onUpdateLine={updateDecorativeLine}
                onDuplicateLine={duplicateDecorativeLine}
                onDeleteLine={deleteDecorativeLine}
                hiddenSegments={draft.hiddenSegments}
                onRestoreHiddenSegments={restoreHiddenSegments}
                titleText={draft.title}
                subtitleText={draft.subtitle}
                greetingText={draft.greeting}
                schoolNameText={draft.schoolNameText}
                schoolSubnameText={draft.schoolSubnameText}
                footerContactText={draft.footerContactText}
                footerAddressText={draft.footerAddressText}
                onTitleTextChange={(val) => updateField("title", val)}
                onSubtitleTextChange={(val) => updateField("subtitle", val)}
                onGreetingTextChange={(val) => updateField("greeting", val)}
                onSchoolNameTextChange={(val) => updateField("schoolNameText", val)}
                onSchoolSubnameTextChange={(val) => updateField("schoolSubnameText", val)}
                onFooterContactTextChange={(val) =>
                  updateField("footerContactText", val.trim() ? val : undefined)
                }
                onFooterAddressTextChange={(val) => updateField("footerAddressText", val)}
                canUndo={draftState.past.length > 0}
                canRedo={draftState.future.length > 0}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onReset={handleResetToDefault}
              />

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cel-title">Celebration Title</Label>
                  <Input id="cel-title" value={draft.title} onChange={(e) => updateField("title", e.target.value)} maxLength={100} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cel-subtitle">Highlight / Subtitle</Label>
                  {draft.posterLayout === "editorial" ? (
                    <Textarea id="cel-subtitle" rows={3} value={draft.subtitle} onChange={(e) => updateField("subtitle", e.target.value)} maxLength={240} />
                  ) : (
                    <Input id="cel-subtitle" value={draft.subtitle} onChange={(e) => updateField("subtitle", e.target.value)} maxLength={90} />
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cel-greeting">Greeting Message</Label>
                  <Textarea id="cel-greeting" rows={3} value={draft.greeting} onChange={(e) => updateField("greeting", e.target.value)} maxLength={400} />
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3">
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input type="checkbox" checked={draft.showDateBadge !== false} onChange={(e) => updateField("showDateBadge", e.target.checked)} className="accent-primary" />
                    Show top-corner date label
                  </label>
                  <div className="space-y-1.5">
                    <Label htmlFor="cel-badge-date">Date label — occasion date</Label>
                    <Input id="cel-badge-date" value={draft.eventDate} onChange={(e) => updateField("eventDate", e.target.value)} placeholder="5 December 2026" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {parseBadgeDate(draft.eventDate) ? `${parseBadgeDate(draft.eventDate)!.day}${parseBadgeDate(draft.eventDate)!.suffix} ${parseBadgeDate(draft.eventDate)!.month} · Double-click the label to move or resize it.` : "Choose an exact calendar date to display the label; unconfirmed dates are not guessed."}
                    {" "}The date label is separate from the schedule strip below. Editable social captions retain their text.
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="flex items-center gap-2">Label background<input type="color" aria-label="Date label background" value={draft.dateBadgeBackground ?? DATE_BADGE_COLORS.background} onChange={(e) => updateField("dateBadgeBackground", e.target.value)} className="h-7 w-9" /></label>
                    <label className="flex items-center gap-2">Day colour<input type="color" aria-label="Date label day colour" value={draft.dateBadgeDayColor ?? DATE_BADGE_COLORS.day} onChange={(e) => updateField("dateBadgeDayColor", e.target.value)} className="h-7 w-9" /></label>
                  </div>
                </div>
                <div className="space-y-2 rounded-lg border border-border/80 bg-muted/20 p-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer select-none">
                    <input
                      id="cel-show-event-details"
                      type="checkbox"
                      checked={Boolean(draft.showEventDetails)}
                      onChange={(e) => updateField("showEventDetails", e.target.checked)}
                      className="h-4 w-4 rounded border-border accent-primary"
                    />
                    <span>Show Date, Time &amp; Venue on banner</span>
                  </label>
                  <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 transition-opacity ${draft.showEventDetails ? "" : "opacity-50"}`}>
                    <div className="space-y-1.5">
                      <Label htmlFor="cel-date">Date</Label>
                      <Input id="cel-date" value={draft.eventDate} disabled={!draft.showEventDetails} onChange={(e) => updateField("eventDate", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cel-time">Time</Label>
                      <Input id="cel-time" value={draft.eventTime} disabled={!draft.showEventDetails} onChange={(e) => updateField("eventTime", e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cel-location">Venue</Label>
                      <Input id="cel-location" value={draft.location} disabled={!draft.showEventDetails} onChange={(e) => updateField("location", e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Theme Picker */}
              <div className="space-y-2">
                <Label>Banner Color Theme</Label>
                <div className="flex flex-wrap items-center gap-3 pt-1 pb-1">
                  {CELEBRATION_THEMES.map((theme) => {
                    const selected = draft.themeId === theme.id;
                    return (
                      <div key={theme.id} className="group relative shrink-0">
                        <button
                          type="button"
                          onClick={() => updateField("themeId", theme.id)}
                          title={theme.name}
                          aria-label={theme.name}
                          aria-pressed={selected}
                          className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            selected ? "ring-2 ring-primary ring-offset-2 border-primary scale-105" : "border-border"
                          }`}
                          style={{ background: `linear-gradient(135deg, ${theme.bgStart} 0%, ${theme.bgEnd} 58%, ${theme.accent} 100%)` }}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/60 shadow-sm"
                            style={{ backgroundColor: theme.accent }}
                          />
                          {selected && (
                            <Check className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-primary p-0.5 text-primary-foreground shadow" />
                          )}
                        </button>
                        <span className="pointer-events-none absolute top-full left-1/2 z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-0.5 text-[11px] font-medium text-background opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                          {theme.name}
                        </span>
                      </div>
                    );
                  })}
                  {/* Custom 3D Color Picker Icon */}
                  <div className="group relative shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCustomTheme({})}
                      title="Custom 3D Color Picker"
                      aria-label="Custom 3D Color Picker"
                      aria-pressed={draft.themeId === "custom-3d"}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        draft.themeId === "custom-3d" ? "ring-2 ring-primary ring-offset-2 border-primary scale-105" : "border-border"
                      }`}
                      style={{
                        background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).accent} 24%, ${(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).bgStart} 62%, ${(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).bgEnd} 100%)`,
                        boxShadow: "inset -3px -4px 8px rgba(0,0,0,0.45), inset 2px 2px 5px rgba(255,255,255,0.45)",
                      }}
                    >
                      <span className="text-[10px] font-extrabold text-white drop-shadow">3D</span>
                      {draft.themeId === "custom-3d" && (
                        <Check className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-primary p-0.5 text-primary-foreground shadow" />
                      )}
                    </button>
                    <span className="pointer-events-none absolute top-full left-1/2 z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-0.5 text-[11px] font-medium text-background opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      Custom 3D Picker
                    </span>
                  </div>
                </div>
                {draft.themeId === "custom-3d" && (
                  <div className="mt-2 rounded-xl border border-border bg-muted/35 p-3 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                        <span>Top 3D</span>
                        <input
                          type="color"
                          aria-label="Custom 3D top color"
                          value={(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).bgStart}
                          onChange={(e) => updateCustomTheme({ bgStart: e.target.value })}
                          className="h-6 w-7 rounded border border-border bg-transparent cursor-pointer"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                        <span>Bottom 3D</span>
                        <input
                          type="color"
                          aria-label="Custom 3D bottom color"
                          value={(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).bgEnd}
                          onChange={(e) => updateCustomTheme({ bgEnd: e.target.value })}
                          className="h-6 w-7 rounded border border-border bg-transparent cursor-pointer"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                        <span>Accent &amp; Rim</span>
                        <input
                          type="color"
                          aria-label="Custom 3D accent color"
                          value={(draft.customTheme ?? DEFAULT_CUSTOM_3D_THEME).accent}
                          onChange={(e) => updateCustomTheme({ accent: e.target.value })}
                          className="h-6 w-7 rounded border border-border bg-transparent cursor-pointer"
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">3D Presets:</span>
                      {CUSTOM_3D_THEME_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          title={preset.label}
                          aria-label={preset.label}
                          onClick={() => updateCustomTheme(preset.theme)}
                          className="h-6 w-6 rounded-full border border-border transition-transform hover:scale-110"
                          style={{
                            background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${preset.theme.accent} 26%, ${preset.theme.bgStart} 65%, ${preset.theme.bgEnd} 100%)`,
                            boxShadow: "inset -2px -2px 5px rgba(0,0,0,0.45)",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <GuidanceButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleUndo}
                      blockedReason={draftState.past.length === 0 ? "No changes to undo yet. Edit your banner first." : null}
                      title="Undo (Ctrl+Z)"
                      aria-label="Undo change"
                    >
                      <Undo2 className="w-4 h-4" />
                    </GuidanceButton>
                    <GuidanceButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRedo}
                      blockedReason={draftState.future.length === 0 ? "No changes to redo. Undo a change first." : null}
                      title="Redo (Ctrl+Y)"
                      aria-label="Redo change"
                    >
                      <Redo2 className="w-4 h-4" />
                    </GuidanceButton>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetToDefault}
                      title="Reset banner to default state"
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Reset
                    </Button>
                    <Button onClick={() => void handleDownload()} disabled={downloading}>
                      <Download className="w-4 h-4 mr-1.5" />
                      {downloading ? "Exporting..." : "Download PNG"}
                    </Button>
                  </div>
                </div>
                <CelebrationBannerPreview
                  draft={draft}
                  formatId={formatId}
                  activeSegment={activeSegment}
                  onActiveSegmentChange={setActiveSegment}
                  onDoubleClickSelect={() => setFocusMoveSignal((n) => n + 1)}
                  onSegmentOffsetChange={updateSegmentOffset}
                  onAdjustSegmentSize={adjustSelectionSize}
                  onResetSegmentSize={resetSelectionSize}
                  onUpdateLine={updateDecorativeLine}
                  onAddLine={addDecorativeLine}
                  onDuplicateLine={duplicateDecorativeLine}
                  onDeleteLine={deleteDecorativeLine}
                  onHideSegment={hideBannerSegment}
                  onRestoreHiddenSegments={restoreHiddenSegments}
                  onResetAllPositions={() =>
                    applyDraft((prev) => ({
                      ...prev,
                      segmentOffsets: {},
                      hiddenSegments: {},
                      decorativeLines: undefined,
                    }))
                  }
                  onPhotoOffsetChange={(x, y) =>
                    applyDraft((prev) => ({ ...prev, photoOffsetX: x, photoOffsetY: y }), "photoOffset")
                  }
                  onPhotoZoomChange={(z) => updateField("photoZoom", z)}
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
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">Quick-add hashtags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CAPTION_HASHTAG_BUNDLES.map((bundle) => (
                      <button
                        key={bundle.id}
                        type="button"
                        onClick={() => handleAppendHashtagBundle(bundle.label, bundle.tags)}
                        className="px-2.5 py-1 rounded-full text-xs font-medium border border-border bg-muted/50 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        {bundle.label}
                      </button>
                    ))}
                  </div>
                </div>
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
          </>}
        </div>
      </section>
    </>
  );
};

export default CelebrationStudio;