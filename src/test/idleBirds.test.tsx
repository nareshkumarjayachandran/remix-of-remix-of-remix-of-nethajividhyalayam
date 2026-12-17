import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import WebsiteGuide, { GUIDE_FISH_MS } from "@/components/common/WebsiteGuide";
let reduced = false;
beforeEach(() => {
  vi.useFakeTimers(); reduced = false;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const open = () => render(<MemoryRouter><WebsiteGuide /></MemoryRouter>);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const kingfisher = () => screen.queryByTestId("flying-kingfisher");
const position = () => (kingfisher()!.style.transform.match(/-?[\d.]+/g) || []).map(Number);
const until = (found: () => unknown, limit = 20_000) => { for (let t = 0; t < limit && !found(); t += 50) advance(50); };

it("starts after exactly thirty idle seconds with one kingfisher and nothing else", () => {
  open(); advance(29_999); expect(kingfisher()).toBeNull();
  advance(1); expect(screen.getAllByTestId("flying-kingfisher")).toHaveLength(1);
  expect(document.querySelector('img[src*="peacock"]')).toBeNull();
});
it("shows no guide box, highlighter, close button or other controls", () => {
  open(); advance(40_000);
  expect(screen.queryByTestId("website-guide")).toBeNull();
  expect(screen.queryByTestId("guide-highlight")).toBeNull();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.queryByText(/website guide/i)).toBeNull();
});
it("restarts the thirty seconds on activity before the flight", () => {
  open(); advance(20_000); fireEvent.pointerMove(window); advance(29_999);
  expect(kingfisher()).toBeNull(); advance(1); expect(kingfisher()).toBeInTheDocument();
});
it("flies continuously without skipping from one place to another", () => {
  open(); advance(30_000); advance(100);
  let previous = position();
  for (let t = 0; t < 12_000; t += 100) {
    advance(100);
    if (!kingfisher() || kingfisher()!.style.visibility === "hidden") break;
    const now = position();
    expect(Math.hypot(now[0] - previous[0], now[1] - previous[1])).toBeLessThan(150);
    previous = now;
  }
  expect(previous[1]).toBeGreaterThan(300);
});
it("does not carry a fish, then catches one that disappears within a second while still flying", () => {
  open(); advance(30_000); advance(100);
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  until(() => screen.queryByTestId("kingfisher-caught-fish"));
  expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
  expect(screen.queryByTestId("kingfisher-fish")).toBeNull();
  const caught = position();
  advance(GUIDE_FISH_MS + 50);
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  expect(kingfisher()).toBeInTheDocument();
  expect(position()).not.toEqual(caught);
});
it("returns from the top for another flight after leaving at the bottom", () => {
  open(); advance(30_000);
  until(() => kingfisher()!.style.visibility === "hidden");
  expect(kingfisher()!.style.visibility).toBe("hidden");
  advance(5_200);
  expect(kingfisher()!.style.visibility).toBe("visible");
  expect(position()[1]).toBeLessThan(0);
});
it("touches a real visible icon with its beak and names it without clicking it", () => {
  const clicked = vi.fn();
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 200, bottom: 240, width: 40, height: 40, x: 700, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat" onClick={clicked}><svg /></button></MemoryRouter>);
  advance(30_000);
  expect(screen.getByTestId("kingfisher-label")).toBeEmptyDOMElement();
  until(() => screen.getByTestId("kingfisher-label").textContent);
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Nethaji AI Assistant");
  advance(2_000);
  const [x, y] = position();
  expect(Math.abs(x - 580)).toBeLessThan(4); expect(Math.abs(y - 162)).toBeLessThan(4);
  advance(1_000); expect(screen.getByTestId("kingfisher-label")).toBeEmptyDOMElement();
  expect(clicked).not.toHaveBeenCalled();
  bounds.mockRestore(); rects.mockRestore();
});
it("mouse movement does not send the kingfisher away", () => {
  open(); advance(30_000); advance(1_000); fireEvent.pointerMove(window); advance(3_000); expect(kingfisher()).toBeInTheDocument();
});
it("clicking the website sends the bird away without swallowing the action", () => {
  const action = vi.fn(); render(<MemoryRouter><WebsiteGuide /><button onClick={action}>Continue</button></MemoryRouter>);
  advance(30_000); advance(2_000); const button = screen.getByRole("button", { name: "Continue" }); fireEvent.pointerDown(button); fireEvent.click(button);
  expect(action).toHaveBeenCalledOnce(); advance(4_000); expect(kingfisher()).toBeNull();
});
it("flies away smoothly instead of vanishing when the visitor returns", () => {
  open(); advance(30_000); advance(2_000); const before = position(); fireEvent.keyDown(window, { key: "ArrowDown" });
  advance(100); expect(kingfisher()).toBeInTheDocument();
  const after = position(); expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(150);
  advance(4_000); expect(kingfisher()).toBeNull();
});
it("comes back after another thirty idle seconds", () => {
  open(); advance(30_000); advance(2_000); fireEvent.keyDown(window, { key: "Escape" }); advance(4_000); expect(kingfisher()).toBeNull();
  advance(30_000); expect(kingfisher()).toBeInTheDocument();
});
it("does not interrupt playing media", () => {
  const audio = document.createElement("audio"); Object.defineProperty(audio, "paused", { value: false, configurable: true }); document.body.append(audio);
  open(); advance(60_000); expect(kingfisher()).toBeNull();
  Object.defineProperty(audio, "paused", { value: true }); advance(30_000); expect(kingfisher()).toBeInTheDocument(); audio.remove();
});
it("does not interrupt an active form", () => {
  render(<MemoryRouter><WebsiteGuide /><input aria-label="Your name" /></MemoryRouter>);
  screen.getByLabelText("Your name").focus(); advance(60_000); expect(kingfisher()).toBeNull();
});
it("respects reduced motion", () => { reduced = true; open(); advance(60_000); expect(kingfisher()).toBeNull(); });
it("cleans up timers and animation frames", () => {
  const idle = open(); idle.unmount(); expect(vi.getTimerCount()).toBe(0);
  const flying = open(); advance(30_000); advance(5_000); flying.unmount(); expect(vi.getTimerCount()).toBe(0);
});
it("hides in a background tab and waits thirty seconds on return", () => {
  open(); advance(30_000);
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  fireEvent(document, new Event("visibilitychange")); advance(60_000); expect(kingfisher()).toBeNull();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  fireEvent(document, new Event("visibilitychange")); advance(29_999); expect(kingfisher()).toBeNull();
  advance(1); expect(kingfisher()).toBeInTheDocument();
});
