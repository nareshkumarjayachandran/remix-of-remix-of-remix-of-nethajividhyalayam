import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import IdleBirdScreensaver from "@/components/common/IdleBirdScreensaver";

let fine = true, reduced = false;
beforeEach(() => {
  vi.useFakeTimers(); fine = true; reduced = false;
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({ matches: query.includes("reduce") ? reduced : fine, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const open = () => render(<MemoryRouter><IdleBirdScreensaver /></MemoryRouter>);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
it("shows both birds only after one full idle minute", () => {
  open(); advance(59_999); expect(screen.queryByTestId("idle-birds")).toBeNull();
  advance(1); expect(screen.getByTestId("idle-kingfisher")).toBeInTheDocument(); expect(screen.getByTestId("idle-peacock")).toBeInTheDocument();
});
it("restarts the minute when the mouse moves", () => {
  open(); advance(50_000); fireEvent.pointerMove(window); advance(59_999); expect(screen.queryByTestId("idle-birds")).toBeNull();
  advance(1); expect(screen.getByTestId("idle-birds")).toBeInTheDocument();
});
it.each(["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart", "focusin"])("dismisses instantly on %s without blocking input", event => {
  const action = vi.fn(); render(<MemoryRouter><IdleBirdScreensaver /><button onClick={action}>Continue</button></MemoryRouter>);
  advance(60_000); act(() => window.dispatchEvent(new Event(event))); expect(screen.queryByTestId("idle-birds")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Continue" })); expect(action).toHaveBeenCalledOnce();
});
it("does not activate on touch-only devices", () => { fine = false; open(); advance(120_000); expect(screen.queryByTestId("idle-birds")).toBeNull(); });
it("respects reduced motion", () => { reduced = true; open(); advance(120_000); expect(screen.queryByTestId("idle-birds")).toBeNull(); });
it("does not cover playing media", () => {
  const audio = document.createElement("audio"); Object.defineProperty(audio, "paused", { value: false, configurable: true }); document.body.append(audio);
  open(); advance(120_000); expect(screen.queryByTestId("idle-birds")).toBeNull();
  Object.defineProperty(audio, "paused", { value: true }); advance(60_000); expect(screen.getByTestId("idle-birds")).toBeInTheDocument(); audio.remove();
});
it("allows the screensaver over a decorative background video", () => {
  const video = document.createElement("video"); video.muted = true;
  Object.defineProperty(video, "paused", { value: false }); document.body.append(video);
  open(); advance(60_000); expect(screen.getByTestId("idle-birds")).toBeInTheDocument(); video.remove();
});
it("dismisses in a hidden tab and starts a fresh minute on return", () => {
  open(); advance(60_000);
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  fireEvent(document, new Event("visibilitychange")); advance(120_000);
  expect(screen.queryByTestId("idle-birds")).toBeNull();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  fireEvent(document, new Event("visibilitychange")); advance(59_999);
  expect(screen.queryByTestId("idle-birds")).toBeNull(); advance(1);
  expect(screen.getByTestId("idle-birds")).toBeInTheDocument();
});
it("cleans up its timer when removed", () => {
  const view = open(); expect(vi.getTimerCount()).toBe(1);
  view.unmount(); expect(vi.getTimerCount()).toBe(0);
});