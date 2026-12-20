import { describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { buildAiKnowledge } from "@/lib/aiKnowledge";
import { offlineFeatureAnswer } from "@/lib/assistantFeatures";
import { formatWebsiteKnowledge, loadFreshWebsiteKnowledge, websiteFeatures } from "../../supabase/functions/school-chat/websiteKnowledge";

describe("automatic public assistant knowledge", () => {
  it("includes the animated presentation and its public navigation guidance", () => {
    const knowledge = buildAiKnowledge(["/animated-presentation"]);
    expect(knowledge.pages[0].title).toBe("Animated School Introduction for Parents");
    const presentation = knowledge.features.find((feature) => feature.id === "animated-presentation")!;
    expect(presentation.usage).toContain("horizontal touch swipe");
    expect(presentation.behaviour).toContain("Reduced-motion");
    expect(presentation.behaviour).toContain("does not auto-advance");
    expect(offlineFeatureAnswer("Where is the animated school presentation?")).toContain("/animated-presentation");
  });

  it("includes the Tamil monthly calendar and academic-year festival sections", () => {
    const calendar = buildAiKnowledge(["/calendar"]).features.find(f => f.id === "calendar")!;
    expect(calendar.usage).toContain("monthly grid");
    expect(calendar.usage).toContain("twelve June-to-May Academic Year festival cards");
    expect(calendar.usage).toContain("select a day for full details on phones");
  });
  it("keeps retired bird media and animation code out of the website", () => {
    for (const path of [
      "public/website-guide", "src/assets/kingfisher",
      "src/components/common/WebsiteGuide.tsx",
      "src/components/common/kingfisherAnimation.ts",
      "src/components/common/kingfisherV3.ts",
    ]) expect(existsSync(path)).toBe(false);
  });
  it("retains removed bird status and public tool guidance in offline fallback", () => {
    expect(offlineFeatureAnswer("How do I start the kingfisher?" )).toContain("permanently removed");
    expect(offlineFeatureAnswer("Nethaji translator" )).toContain("/live-translator");
    expect(offlineFeatureAnswer("school admission" )).toBeNull();
  });
  it("includes retired feature status and public tools in every generated release", () => {
    const knowledge = buildAiKnowledge(["/", "/live-translator", "/worksheet-maker"]);
    expect(knowledge.features).toEqual(websiteFeatures);
    const bird = knowledge.features.find((f) => f.id === "kingfisher-guide")!;
    expect(bird.description).toContain("permanently removed");
    expect(bird.usage).toContain("No visitor action can activate it");
    expect(bird.behaviour).toContain("animation code have been removed");
    expect(bird.behaviour).toBe(websiteFeatures.find(feature => feature.id === "kingfisher-guide")!.behaviour);
  });

  it("does not restore bird instructions from an older published release", () => {
    const retiredBird = websiteFeatures.find((feature) => feature.id === "kingfisher-guide")!;
    const text = formatWebsiteKnowledge({ features: [{ ...retiredBird, usage: "Click the flying bird to start" }] });
    expect(text).toContain("permanently removed");
    expect(text).not.toContain("Click the flying bird to start");
  });

  it("keeps controls available when a website release is old or unavailable", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("offline"));
    const text = await loadFreshWebsiteKnowledge(["https://school.example/ai-knowledge.json"], fetcher);
    expect(text).toContain("Kingfisher Website Guide");
    expect(text).toContain("Never reveal passcodes");
    expect(text).toContain("Google Speech-to-Text and paid AI fallbacks remain OFF");
  });

  it("selects the newest deployed release rather than the first host", async () => {
    const release = (date: string, title: string) => ({ generatedAt: date, pages: [{ path: "/", title, description: "Updated public information" }], blogs: [] });
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(release("2026-12-17", "Old site")))
      .mockResolvedValueOnce(Response.json(release("2026-12-18", "Newest site")));
    const text = await loadFreshWebsiteKnowledge(["https://a.example", "https://b.example"], fetcher);
    expect(text).toContain("Newest site");
    expect(text).not.toContain("Old site");
  });

  it("refetches for the next question without waiting ten minutes", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({ pages: [{ path: "/events", title: "Before edit", description: "" }], blogs: [] }))
      .mockResolvedValueOnce(Response.json({ pages: [{ path: "/events", title: "After edit", description: "" }], blogs: [] }));
    const urls = ["https://school.example/ai-knowledge.json"];
    expect(await loadFreshWebsiteKnowledge(urls, fetcher)).toContain("Before edit");
    expect(await loadFreshWebsiteKnowledge(urls, fetcher)).toContain("After edit");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][1].headers["Cache-Control"]).toBe("no-cache, no-store");
  });

  it("reads updated feature instructions from the release and retains missing catalog entries", () => {
    const feature = { ...websiteFeatures.find((item) => item.id === "live-translator")!, usage: "Newly released start instructions" };
    const text = formatWebsiteKnowledge({ features: [feature] });
    expect(text).toContain("Newly released start instructions");
    expect(text).toContain("Nethaji Live Translator");
  });
});