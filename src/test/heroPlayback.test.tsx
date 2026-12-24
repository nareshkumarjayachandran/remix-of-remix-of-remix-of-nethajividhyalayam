import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import HeroSection from "@/components/home/HeroSection";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("homepage background playback", () => {
  it("starts separate highlights immediately, reuses the player and restores hero-only", () => {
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
    expect(source()).toBe("/videos/school-highlights.mp4?v=selected-moments-20261224");
    expect(video()).toBe(originalPlayer);
    fireEvent.ended(video());
    expect(source()).toBe(opening);
    fireEvent.ended(video());
    expect(source()).toBe("/videos/school-highlights.mp4?v=selected-moments-20261224");
    fireEvent.click(toggle);
    expect(source()).toBe(opening);
    expect(video()).toBe(originalPlayer);
    expect(load).toHaveBeenCalledTimes(5);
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
    expect(play).toHaveBeenCalledTimes(4);
    expect(video.muted).toBe(true);
  });

  it("resumes when ready and removes retry listeners on unmount", () => {
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const { container, unmount } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.canPlay(container.querySelector("video")!);
    expect(play).toHaveBeenCalledTimes(4);
    unmount();
    fireEvent.pointerDown(window);
    fireEvent.keyDown(window);
    fireEvent(window, new Event("pageshow"));
    expect(play).toHaveBeenCalledTimes(4);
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

  it("pauses the banner during the unchanged full tour and resumes without reloading on close", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    const { container, getByRole } = render(<MemoryRouter><HeroSection /></MemoryRouter>);
    fireEvent.click(getByRole("button", { name: "Watch school tour videos" }));
    expect(pause).toHaveBeenCalledTimes(1);
    expect(container.querySelector("video[controls]")).toHaveAttribute("src", "/videos/campus-tour.mp4?v=school-sketch-20261224");
    expect(getByRole("button", { name: "Yellow Fiesta" })).toBeVisible();
    const calls = play.mock.calls.length;
    fireEvent.pointerDown(window);
    fireEvent.canPlay(container.querySelector("video")!);
    expect(play).toHaveBeenCalledTimes(calls);
    fireEvent.click(getByRole("button", { name: "Close video gallery" }));
    expect(play).toHaveBeenCalledTimes(calls + 1);
    expect(load).toHaveBeenCalledTimes(1);
    expect(container.querySelector("video[controls]")).toBeNull();
  });
});