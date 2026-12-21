import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";
import { heroVideos } from "@/data/schoolVideos";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
  it("cycles the opening background and all six tour videos back to the opening", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const { getByLabelText } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    const source = () => getByLabelText("School background video").querySelector("source")!.getAttribute("src");
    expect(source()).toContain("/videos/hero-background.mp4");
    for (const video of heroVideos) {
      fireEvent.ended(getByLabelText("School background video"));
      expect(source()).toBe(video.url);
      expect((getByLabelText("School background video") as HTMLVideoElement).muted).toBe(true);
    }
    fireEvent.ended(getByLabelText("School background video"));
    expect(source()).toContain("/videos/hero-background.mp4");
  });

  it("scrolls to the page bottom when the dot is clicked", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.click(getByRole("button", { name: "Scroll to bottom" }));
    expect(scroll).toHaveBeenCalledWith({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  });

  it("avoids smooth scrolling when reduced motion is requested", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.click(getByRole("button", { name: "Scroll to bottom" }));
    expect(scroll).toHaveBeenCalledWith({ top: document.documentElement.scrollHeight, behavior: "instant" });
  });

  it("retries muted playback after a gesture when autoplay is refused", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"))
      .mockResolvedValue(undefined);
    const { container } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    await Promise.resolve();
    const video = container.querySelector("video")!;
    fireEvent.pointerDown(window);
    expect(play).toHaveBeenCalledTimes(2);
    expect(video.muted).toBe(true);
  });

  it("resumes when ready and removes retry listeners on unmount", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const { container, unmount } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.canPlay(container.querySelector("video")!);
    expect(play).toHaveBeenCalledTimes(2);
    unmount();
    fireEvent.pointerDown(window);
    fireEvent.keyDown(window);
    fireEvent(window, new Event("pageshow"));
    expect(play).toHaveBeenCalledTimes(2);
  });
});