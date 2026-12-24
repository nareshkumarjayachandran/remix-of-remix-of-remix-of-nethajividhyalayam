import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
  it("starts the first tour immediately, reuses the player, cycles all clips and restores hero-only", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    const toggle = getByRole("button", { name: "Play school tour continuously in the banner" });
    const video = () => container.querySelector("video")!;
    const source = () => video().querySelector("source")!.getAttribute("src");
    const opening = source();
    const originalPlayer = video();
    expect(video().loop).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(video().loop).toBe(false);
    expect(source()).toBe("/videos/campus-tour.mp4?v=school-sketch-20261224");
    expect(video()).toBe(originalPlayer);
    for (const file of ["annual-day", "sports-day", "science-exhibition", "cultural-program", "classroom-activities"]) {
      fireEvent.ended(video());
      expect(source()).toBe(`/videos/${file}.mp4?v=${file === "cultural-program" ? "shishu-lively-music-20261224" : file === "classroom-activities" ? "yellow-empty-space-20261224" : "school-sketch-20261224"}`);
      expect(video()).toBe(originalPlayer);
    }
    fireEvent.ended(video());
    expect(source()).toBe(opening);
    fireEvent.ended(video());
    expect(source()).toBe("/videos/campus-tour.mp4?v=school-sketch-20261224");
    fireEvent.click(toggle);
    expect(source()).toBe(opening);
    expect(video()).toBe(originalPlayer);
    expect(load).toHaveBeenCalledTimes(10);
    expect(video().loop).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.ended(video());
    expect(source()).toBe(opening);
  });

  it("retries muted playback after a gesture when autoplay is refused", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const play = vi.spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"))
      .mockResolvedValue(undefined);
    const { container } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    await Promise.resolve();
    const video = container.querySelector("video")!;
    fireEvent.pointerDown(window);
    expect(play).toHaveBeenCalledTimes(3);
    expect(video.muted).toBe(true);
  });

  it("resumes when ready and removes retry listeners on unmount", () => {
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const { container, unmount } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.canPlay(container.querySelector("video")!);
    expect(play).toHaveBeenCalledTimes(3);
    unmount();
    fireEvent.pointerDown(window);
    fireEvent.keyDown(window);
    fireEvent(window, new Event("pageshow"));
    expect(play).toHaveBeenCalledTimes(3);
  });

  it("shows the campus preview while a replacement clip loads rather than an empty player", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    const video = container.querySelector("video")!;
    expect(video).toHaveClass("opacity-0");
    fireEvent.playing(video);
    expect(video).toHaveClass("opacity-100");
    fireEvent.click(getByRole("button", { name: "Play school tour continuously in the banner" }));
    expect(video).toHaveClass("opacity-0");
    fireEvent.playing(video);
    expect(video).toHaveClass("opacity-100");
  });
});