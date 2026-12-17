import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import WebsiteGuide from "@/components/common/WebsiteGuide";
let reduced = false;
beforeEach(() => {
  vi.useFakeTimers(); reduced = false;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
const open = () => render(<MemoryRouter><WebsiteGuide /></MemoryRouter>);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
it("starts after exactly thirty idle seconds with one kingfisher", () => {
  open(); advance(29_999); expect(screen.queryByTestId("website-guide")).toBeNull();
  advance(1); expect(screen.getByTestId("flying-kingfisher")).toBeInTheDocument();
  expect(screen.queryByAltText("Realistic peacock")).toBeNull();
});
it("restarts the thirty seconds on activity before opening", () => {
  open(); advance(20_000); fireEvent.pointerMove(window); advance(29_999);
  expect(screen.queryByTestId("website-guide")).toBeNull(); advance(1); expect(screen.getByTestId("website-guide")).toBeInTheDocument();
});
it("keeps one kingfisher through forward and back navigation, with no peacock", () => {
  open(); advance(30_000); fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getAllByTestId("flying-kingfisher")).toHaveLength(1);
  expect(document.querySelector('img[src*="peacock"]')).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Back" })); expect(screen.getByTestId("flying-kingfisher")).toBeInTheDocument();
});
it("automatically introduces the next feature every ten seconds", () => {
  open(); advance(30_000); advance(9999); expect(screen.getByRole("heading", { name: "Nethaji AI Assistant" })).toBeInTheDocument();
  advance(1); expect(screen.getByRole("heading", { name: "Explore the website" })).toBeInTheDocument();
});
it("pauses automatic introductions while visitors use the guide", () => {
  open(); advance(30_000); fireEvent.mouseEnter(screen.getByTestId("website-guide")); advance(20_000);
  expect(screen.getByRole("heading", { name: "Nethaji AI Assistant" })).toBeInTheDocument();
  fireEvent.mouseLeave(screen.getByTestId("website-guide")); advance(10_000);
  expect(screen.getByRole("heading", { name: "Explore the website" })).toBeInTheDocument();
});
it("mouse movement does not prevent using guide controls", () => {
  open(); advance(30_000); fireEvent.pointerMove(window); expect(screen.getByTestId("website-guide")).toBeInTheDocument();
});
it("close suppresses further automatic prompts on this page", () => {
  open(); advance(30_000); fireEvent.click(screen.getByRole("button", { name: "Close website guide" }));
  fireEvent.pointerMove(window); advance(90_000); expect(screen.queryByTestId("website-guide")).toBeNull();
});
it("outside clicks dismiss without swallowing the website action", () => {
  const action = vi.fn(); render(<MemoryRouter><WebsiteGuide /><button onClick={action}>Continue</button></MemoryRouter>);
  advance(30_000); const button = screen.getByRole("button", { name: "Continue" }); fireEvent.pointerDown(button); fireEvent.click(button);
  expect(screen.queryByTestId("website-guide")).toBeNull(); expect(action).toHaveBeenCalledOnce();
});
it("escape dismisses", () => { open(); advance(30_000); fireEvent.keyDown(window, { key: "Escape" }); expect(screen.queryByTestId("website-guide")).toBeNull(); });
it("does not interrupt playing media", () => {
  const audio = document.createElement("audio"); Object.defineProperty(audio, "paused", { value: false, configurable: true }); document.body.append(audio);
  open(); advance(60_000); expect(screen.queryByTestId("website-guide")).toBeNull();
  Object.defineProperty(audio, "paused", { value: true }); advance(30_000); expect(screen.getByTestId("website-guide")).toBeInTheDocument(); audio.remove();
});
it("does not interrupt an active form", () => {
  render(<MemoryRouter><WebsiteGuide /><input aria-label="Your name" /></MemoryRouter>);
  screen.getByLabelText("Your name").focus(); advance(60_000); expect(screen.queryByTestId("website-guide")).toBeNull();
});
it("respects reduced motion", () => { reduced = true; open(); advance(60_000); expect(screen.queryByTestId("website-guide")).toBeNull(); });
it("cleans up timers", () => { const view = open(); view.unmount(); expect(vi.getTimerCount()).toBe(0); });

it("routes the calendar action to the existing calendar page", () => {
  function CurrentPath() { return <output data-testid="current-path">{useLocation().pathname}</output>; }
  render(<MemoryRouter><WebsiteGuide /><CurrentPath /></MemoryRouter>); advance(30_000);
  for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("heading", { name: "School calendar" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "View calendar" }));
  expect(screen.getByTestId("current-path")).toHaveTextContent("/calendar");
  expect(screen.queryByTestId("website-guide")).toBeNull();
});
it("finishes all eight feature tips", () => {
  open(); advance(30_000);
  for (let i = 0; i < 7; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("heading", { name: "Admissions & contact" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Finish" }));
  expect(screen.queryByTestId("website-guide")).toBeNull();
});

it("hides in a background tab and waits thirty seconds on return", () => {
  open(); advance(30_000);
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  fireEvent(document, new Event("visibilitychange")); advance(60_000); expect(screen.queryByTestId("website-guide")).toBeNull();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  fireEvent(document, new Event("visibilitychange")); advance(29_999); expect(screen.queryByTestId("website-guide")).toBeNull();
  advance(1); expect(screen.getByTestId("website-guide")).toBeInTheDocument();
});

it("flies its beak to a real visible website icon without clicking it", () => {
  const clicked = vi.fn();
  const animation = { cancel: vi.fn(), onfinish: null as (() => void) | null };
  const animate = vi.fn((_frames: { transform: string }[], _options: unknown) => animation);
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 200, bottom: 240, width: 40, height: 40, x: 700, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat" onClick={clicked}><svg /></button></MemoryRouter>);
  advance(30_000);
  expect(animate).toHaveBeenCalledOnce();
  expect(animate.mock.calls[0][0].at(-1).transform).toBe("translate(580px, 162px)");
  expect(clicked).not.toHaveBeenCalled();
  act(() => animation.onfinish?.());
  expect(screen.getByTestId("flying-kingfisher")).toHaveAttribute("data-landed", "true");
  bounds.mockRestore(); rects.mockRestore(); delete HTMLElement.prototype.animate;
});
