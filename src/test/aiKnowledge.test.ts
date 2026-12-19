import { describe, expect, it, vi } from "vitest";
import { buildAiKnowledge } from "@/lib/aiKnowledge";
import { offlineFeatureAnswer } from "@/lib/assistantFeatures";
import { formatWebsiteKnowledge, loadFreshWebsiteKnowledge, websiteFeatures } from "../../supabase/functions/school-chat/websiteKnowledge";

describe("automatic public assistant knowledge", () => {
  it("retains bird controls and public tool guidance in offline fallback", () => {
    expect(offlineFeatureAnswer("How do I start the kingfisher?" )).toContain("Click the flying bird");
    expect(offlineFeatureAnswer("Nethaji translator" )).toContain("/live-translator");
    expect(offlineFeatureAnswer("school admission" )).toBeNull();
  });
  it("includes non-page bird controls and public tools in every generated release", () => {
    const knowledge = buildAiKnowledge(["/", "/live-translator", "/worksheet-maker"]);
    expect(knowledge.features).toEqual(websiteFeatures);
    const bird = knowledge.features.find((f) => f.id === "kingfisher-guide")!;
    expect(bird.usage).toContain("15 seconds");
    expect(bird.usage).toContain("bottom-left");
    expect(bird.usage).toContain("Click the flying bird");
    expect(bird.behaviour).toContain("actual page bottom");
    expect(bird.behaviour).toContain("seven ordered stages");
    expect(bird.behaviour).toContain("fast upward takeoff");
    expect(bird.behaviour).toContain("Apply for Admission");
    expect(bird.behaviour).toContain("fills its white circle");
    expect(bird.behaviour).toContain("one photorealistic generated bird");
    expect(bird.behaviour).toContain("position-locked hovering");
    expect(bird.behaviour).toContain("not authentic wildlife footage");
    expect(bird.behaviour).toContain("without climbing back to the header");
    expect(bird.behaviour).toContain("carousel arrows and incidental buttons are excluded");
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
    const feature = { ...websiteFeatures[0], usage: "Newly released start instructions" };
    const text = formatWebsiteKnowledge({ features: [feature] });
    expect(text).toContain("Newly released start instructions");
    expect(text).toContain("Nethaji Live Translator");
  });
});