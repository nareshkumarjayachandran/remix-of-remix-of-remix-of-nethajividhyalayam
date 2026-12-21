import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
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