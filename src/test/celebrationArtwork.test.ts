import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(), update: vi.fn(), eq: vi.fn(), single: vi.fn(),
  invoke: vi.fn(), render: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: { from: () => ({ upload: mocks.upload }) },
    from: () => ({
      update: mocks.update,
      select: () => ({ eq: () => ({ single: mocks.single }) }),
    }),
    functions: { invoke: mocks.invoke },
  },
}));
vi.mock("@/lib/celebrationCanvas", () => ({ renderCelebrationBanner: mocks.render }));

import { saveCelebrationArtwork, sendCelebrationSocial } from "@/lib/celebrationSocial";
import { draftFromPreset } from "@/lib/celebrationPresets";

describe("Celebration artwork persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(document, "fonts", { configurable: true, value: { ready: Promise.resolve() } });
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(callback => callback(new Blob(["poster"], { type: "image/jpeg" })));
    mocks.upload.mockResolvedValue({ error: null });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.render.mockResolvedValue(undefined);
  });

  it("saves website artwork without invoking social publishing", async () => {
    const draft = draftFromPreset("independence-day");
    await saveCelebrationArtwork("post-1", "staff-1", draft);
    expect(mocks.render).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), draft, "square");
    expect(mocks.upload).toHaveBeenCalledWith("staff-1/post-1/banner.jpg", expect.any(Blob), { contentType: "image/jpeg", upsert: false });
    expect(mocks.update).toHaveBeenCalledWith({ banner_path: "staff-1/post-1/banner.jpg" });
    expect(mocks.eq).toHaveBeenCalledWith("id", "post-1");
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("keeps existing website artwork when sending it to socials", async () => {
    mocks.single.mockResolvedValue({ data: { banner_path: "saved-poster.png" }, error: null });
    mocks.invoke.mockResolvedValue({ data: { delivery: { status: "published" } }, error: null });
    await sendCelebrationSocial("post-1", "staff-1", draftFromPreset("independence-day"), ["facebook"], "en");
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.invoke).toHaveBeenCalledWith("publish-celebration-webhook", { body: { action: "send", postId: "post-1", platforms: ["facebook"], language: "en" } });
  });
});