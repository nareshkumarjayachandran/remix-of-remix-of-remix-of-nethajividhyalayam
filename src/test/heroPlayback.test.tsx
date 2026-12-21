import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
  it("defaults to hero-only and toggles a repeating hero plus six-video sequence", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    const toggle = getByRole("button", { name: "Play school tour continuously in the banner" });
    const video = () => container.querySelector("video")!;
    const source = () => video().querySelector("source")!.getAttribute("src");
    const opening = source();
    expect(video().loop).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(video().loop).toBe(false);
    expect(source()).toBe(opening);
    for (const file of ["campus-tour", "annual-day", "sports-day", "science-exhibition", "cultural-program", "classroom-activities"]) {
      fireEvent.ended(video());
      expect(source()).toBe(`/videos/${file}.mp4`);
    }
    fireEvent.ended(video());
    expect(source()).toBe(opening);
    fireEvent.ended(video());
    fireEvent.click(toggle);
    expect(source()).toBe(opening);
    expect(video().loop).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.ended(video());
    expect(source()).toBe(opening);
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