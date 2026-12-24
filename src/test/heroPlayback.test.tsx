import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
  it("pauses behind the gallery, blocks all recovery events and resumes without reloading on close", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    const background = container.querySelector("video")!;
    fireEvent.click(getByRole("button", { name: "Play school tour continuously in the banner" }));
    const source = background.querySelector("source")!.src;
    fireEvent.click(getByRole("button", { name: "Watch school tour videos" }));
    expect(pause).toHaveBeenCalledTimes(1);
    const plays = play.mock.calls.length;
    const loads = load.mock.calls.length;
    fireEvent.pointerDown(window);
    fireEvent.keyDown(window);
    fireEvent(window, new Event("pageshow"));
    fireEvent(document, new Event("visibilitychange"));
    fireEvent.canPlay(background);
    fireEvent.ended(background);
    expect(play).toHaveBeenCalledTimes(plays);
    expect(background.querySelector("source")!.src).toBe(source);
    expect(background.autoplay).toBe(false);
    fireEvent.click(getByRole("button", { name: "Close video gallery" }));
    expect(play).toHaveBeenCalledTimes(plays + 1);
    expect(load).toHaveBeenCalledTimes(loads);
    expect(container.querySelector("video")).toBe(background);
    expect(background.querySelector("source")!.src).toBe(source);
  });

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
    expect(source()).toBe("/videos/annual-day.mp4?v=full-smooth-20261224");
    expect(video()).toBe(originalPlayer);
    for (const file of ["science-exhibition", "cultural-program", "sports-day", "classroom-activities", "campus-tour"]) {
      fireEvent.ended(video());
      expect(source()).toBe(`/videos/${file}.mp4?v=${file === "science-exhibition" ? "school-sketch-20261224" : "full-smooth-20261224"}`);
      expect(video()).toBe(originalPlayer);
    }
    fireEvent.ended(video());
    expect(source()).toBe(opening);
    fireEvent.ended(video());
    expect(source()).toBe("/videos/annual-day.mp4?v=full-smooth-20261224");
    fireEvent.click(toggle);
    expect(source()).toBe(opening);
    expect(video()).toBe(originalPlayer);
    expect(load).toHaveBeenCalledTimes(10);
    expect(video().loop).toBe(true);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.ended(video());
    expect(source()).toBe(opening);
  });

  it("pauses on a hidden page and keeps the full gallery player sound and controls", () => {
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    const calls = play.mock.calls.length;
    fireEvent(document, new Event("visibilitychange"));
    expect(pause).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(window);
    expect(play).toHaveBeenCalledTimes(calls);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    fireEvent(document, new Event("visibilitychange"));
    expect(play).toHaveBeenCalledTimes(calls + 1);
    fireEvent.click(getByRole("button", { name: "Watch school tour videos" }));
    const gallery = container.querySelector("video[controls]")! as HTMLVideoElement;
    expect(gallery.controls).toBe(true);
    expect(gallery.muted).toBe(false);
    expect(gallery.autoplay).toBe(true);
    expect(getByRole("button", { name: "Auto-play ON" })).toBeVisible();
    expect(getByRole("button", { name: "Next video" })).toBeInTheDocument();
    expect(getByRole("button", { name: "Previous video" })).toBeInTheDocument();
  });

  it("plays the full gallery in the owner's activity order and wraps to Colouring Activity", () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.click(getByRole("button", { name: "Watch school tour videos" }));
    for (const title of ["Colouring Activity", "Shapes Activity", "Shishu Theatre", "Impression Activity", "Yellow Fiesta", "Binding Activity"]) {
      expect(getByRole("heading", { name: title })).toBeVisible();
      fireEvent.ended(container.querySelector("video[controls]")!);
    }
    expect(getByRole("heading", { name: "Colouring Activity" })).toBeVisible();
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