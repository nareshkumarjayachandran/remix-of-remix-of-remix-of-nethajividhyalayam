import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import WebsiteGuide, { collectKingfisherIcons, orderKingfisherRows, GUIDE_FISH_MS, KINGFISHER_POSE_COUNT, KINGFISHER_HD_POSES, kingfisherSize, KINGFISHER_ART_SCALE, KINGFISHER_HUNT_STAGES, KINGFISHER_FISHING_SEQUENCE } from "@/components/common/WebsiteGuide";
let reduced = false;
beforeEach(() => {
  vi.useFakeTimers(); reduced = false;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
  vi.stubGlobal("scrollTo", (to: { top: number }) => { (window as unknown as { scrollY: number }).scrollY = to.top; });
  pageHeight(0);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); pageHeight(0); });
const pageHeight = (value: number) => Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value });
const open = () => render(<MemoryRouter><WebsiteGuide /></MemoryRouter>);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const kingfisher = () => screen.queryByTestId("flying-kingfisher");
const position = () => (kingfisher()!.style.transform.match(/-?[\d.]+/g) || []).map(Number);
const until = (found: () => unknown, limit = 20_000) => { for (let t = 0; t < limit && !found(); t += 50) advance(50); };

it("starts after exactly fifteen idle seconds with one kingfisher and nothing else", () => {
  open(); advance(14_999); expect(kingfisher()).toBeNull();
  advance(1); expect(screen.getAllByTestId("flying-kingfisher")).toHaveLength(1);
  expect(document.querySelector('img[src*="peacock"]')).toBeNull();
});
it("shows no guide box, highlighter or close button", () => {
  open(); advance(40_000);
  expect(screen.queryByTestId("website-guide")).toBeNull();
  expect(screen.queryByTestId("guide-highlight")).toBeNull();
  expect(screen.queryByRole("button", { name: /close/i })).toBeNull();
  expect(screen.queryByText(/website guide/i)).toBeNull();
});
it("restarts the fifteen seconds on activity before the flight", () => {
  open(); advance(10_000); fireEvent.pointerMove(window); advance(14_999);
  expect(kingfisher()).toBeNull(); advance(1); expect(kingfisher()).toBeInTheDocument();
});
it("flies smoothly across a row of important landmarks without skipping", () => {
 pageHeight(4000);
 const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
 const x = this.closest('a[href="/contact"]') ? 700 : 100;
 return {left:x,right:x+40,top:200-window.scrollY,bottom:240-window.scrollY,width:40,height:40,x,y:200-window.scrollY,toJSON:()=>({})};
 });
 const rects = vi.spyOn(Element.prototype,"getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
 render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a><a href="/contact"><svg />Contact</a></MemoryRouter>);
 advance(15000); advance(100); let prior=position(); const across=[prior[0]];
 for(let t=0;t<30000 && kingfisher();t+=100){advance(100);if(!kingfisher())break;const now=position();across.push(now[0]);expect(Math.hypot(now[0]-prior[0],now[1]-prior[1])).toBeLessThan(150);prior=now;}
 expect(Math.max(...across)-Math.min(...across)).toBeGreaterThan(400);
 bounds.mockRestore();rects.mockRestore();
});

it("scrolls to the bottom and stays there after fishing and rest", () => {
  pageHeight(4000); open(); advance(15_000); advance(3_000);
  expect(window.scrollY).toBeGreaterThanOrEqual(0);
  until(() => screen.queryByTestId("kingfisher-water"), 240_000);
  expect(window.scrollY).toBeGreaterThan(4000 - window.innerHeight - 5);
  until(() => !kingfisher(), 240_000);
  expect(kingfisher()).toBeNull();
  expect(window.scrollY).toBeGreaterThan(4000 - innerHeight - 5);
  advance(90_000); expect(kingfisher()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" })); expect(kingfisher()).toBeInTheDocument();
});
it("rests at the bottom after fishing when starting at the footer", () => {
  pageHeight(4000); (window as unknown as { scrollY: number }).scrollY = 4000 - window.innerHeight;
  open(); advance(15_000); until(() => !kingfisher(), 240_000);
  expect(window.scrollY).toBeGreaterThan(4000 - innerHeight - 5);
});
it("its own scrolling does not send the kingfisher away", () => {
  pageHeight(4000); open(); advance(15_000); advance(1_000); fireEvent.scroll(window); advance(3_000); expect(kingfisher()).toBeInTheDocument();
});
it("hovers over a swimming fish, dives to catch it, then carries the fish through takeoff before its one-second swallow", () => {
  open(); advance(15_000); advance(100);
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  until(() => screen.queryByTestId("kingfisher-water"));
  expect(screen.getByTestId("kingfisher-water")).toHaveAttribute("data-state", "swim");
  expect(screen.getByTestId("kingfisher-fish")).toBeInTheDocument();
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  const above = position();
  until(() => screen.queryByTestId("kingfisher-caught-fish"));
  expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
  expect(screen.queryByTestId("kingfisher-fish")).toBeNull();
  expect(screen.getByTestId("kingfisher-water")).toHaveAttribute("data-state", "splash");
  const caught = position();
  expect(caught[1]).toBeGreaterThan(above[1] + 100);
  until(() => screen.queryByTestId("kingfisher-caught-fish")?.dataset.stage === "turn");
  advance(GUIDE_FISH_MS + 50);
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  expect(screen.queryByTestId("kingfisher-water")).toBeNull();
  expect(kingfisher()).toBeInTheDocument();
  expect(position()).not.toEqual(caught);
});
it("introduces a single icon in flight without sitting on every item or clicking it", () => {
  const clicked = vi.fn();
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 200, bottom: 240, width: 40, height: 40, x: 700, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat" onClick={clicked}><svg /></button></MemoryRouter>);
  advance(15000); until(() => screen.getByTestId("kingfisher-label").textContent);
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Nethaji AI Assistant");
  for (let t = 0; t < 1800; t += 50) { advance(50); expect(kingfisher()).not.toHaveAttribute("data-action", "perch"); }
  expect(clicked).not.toHaveBeenCalled(); bounds.mockRestore(); rects.mockRestore();
});
it("mouse movement does not send the kingfisher away", () => {
  open(); advance(15_000); advance(1_000); fireEvent.pointerMove(window); advance(3_000); expect(kingfisher()).toBeInTheDocument();
});
it("keeps flapping at top-edge icons rather than clipping a perched bird above the window", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 30, bottom: 70, width: 40, height: 40, x: 700, y: 30, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat"><svg /></button></MemoryRouter>);
  advance(15_000); until(() => Boolean(screen.getByTestId("kingfisher-label").textContent));
  advance(900);
  expect(kingfisher()).toHaveAttribute("data-hd-pose", "original");
  expect(kingfisher()).toHaveAttribute("data-feet", "tucked");
  bounds.mockRestore(); rects.mockRestore();
});
it("clicking the website sends the bird away without swallowing the action", () => {
  const action = vi.fn(); render(<MemoryRouter><WebsiteGuide /><button onClick={action}>Continue</button></MemoryRouter>);
  advance(15_000); advance(2_000); const button = screen.getByRole("button", { name: "Continue" }); fireEvent.pointerDown(button); fireEvent.click(button);
  expect(action).toHaveBeenCalledOnce(); advance(4_000); expect(kingfisher()).toBeNull();
});
it("flies away smoothly instead of vanishing when the visitor returns", () => {
  open(); advance(15_000); advance(2_000); const before = position(); fireEvent.keyDown(window, { key: "ArrowDown" });
  advance(100); expect(kingfisher()).toBeInTheDocument();
  const after = position(); expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(150);
  advance(4_000); expect(kingfisher()).toBeNull();
});
it("comes back after another fifteen idle seconds", () => {
  open(); advance(15_000); advance(2_000); fireEvent.keyDown(window, { key: "Escape" }); advance(4_000); expect(kingfisher()).toBeNull();
  advance(15_000); expect(kingfisher()).toBeInTheDocument();
});
it("does not interrupt playing media", () => {
  const audio = document.createElement("audio"); Object.defineProperty(audio, "paused", { value: false, configurable: true }); document.body.append(audio);
  open(); advance(60_000); expect(kingfisher()).toBeNull();
  Object.defineProperty(audio, "paused", { value: true }); advance(15_000); expect(kingfisher()).toBeInTheDocument(); audio.remove();
});
it("does not interrupt an active form", () => {
  render(<MemoryRouter><WebsiteGuide /><input aria-label="Your name" /></MemoryRouter>);
  screen.getByLabelText("Your name").focus(); advance(60_000); expect(kingfisher()).toBeNull();
});
it("respects reduced motion", () => { reduced = true; open(); advance(60_000); expect(kingfisher()).toBeNull(); });
it("cleans up timers and animation frames", () => {
  const idle = open(); idle.unmount(); expect(vi.getTimerCount()).toBe(0);
  const flying = open(); advance(15_000); advance(5_000); flying.unmount(); expect(vi.getTimerCount()).toBe(0);
});
it("hides in a background tab and waits fifteen seconds on return", () => {
  open(); advance(15_000);
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  fireEvent(document, new Event("visibilitychange")); advance(60_000); expect(kingfisher()).toBeNull();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  fireEvent(document, new Event("visibilitychange")); advance(14_999); expect(kingfisher()).toBeNull();
  advance(1); expect(kingfisher()).toBeInTheDocument();
});

it("uses a settled dive pose rather than flapping through the water", () => {
  open(); advance(15_000);
  until(() => kingfisher()?.dataset.action === "dive");
  expect(kingfisher()).toHaveAttribute("data-action", "dive");
  expect(kingfisher()).toHaveAttribute("data-hd-pose", "plunge");
  const wings = kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement;
  expect(wings.style.backgroundImage).toContain("photorealistic/water-entry.webp");
  expect(wings.style.transform).toContain("rotate(0.00deg)");
  expect(wings.style.transform).toContain("scaleY(1)");
  expect(kingfisher()).toHaveAttribute("data-wing-mode", "folded");
});

it("varies powered wingbeats and short completed-stroke glides without changing the bird artwork", () => {
  pageHeight(8000); open(); advance(15_000);
  const modes = new Set<string>(), frames = new Set<string>();
  let glideLength = 0, longestGlide = 0;
  for (let t = 0; t < 35_000 && kingfisher(); t += 16) {
    advance(16); if (!kingfisher()) break;
    const bird = kingfisher()!;
    modes.add(bird.dataset.wingMode!);
    if (bird.dataset.wingMode === "glide") {
      expect(bird).toHaveAttribute("data-pose", "0");
      glideLength += 16; longestGlide = Math.max(longestGlide, glideLength);
    } else glideLength = 0;
    if (bird.dataset.hdPose === "original" && bird.dataset.wingMode !== "glide") frames.add(bird.dataset.pose!);
    const scale = Number((bird.querySelector(".kingfisher-body") as HTMLElement).style.transform.match(/scaleX\(([-\d.]+)\)/)![1]);
    expect(Math.abs(scale)).toBe(1);
  }
  expect(modes.has("cruise-beat")).toBe(true);
  expect(modes.has("glide")).toBe(true);
  expect(frames.size).toBe(12);
  expect(longestGlide).toBeLessThanOrEqual(500);
});

it("increases wingbeat rate for a hovering icon without flipping its facing", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 200, bottom: 240, width: 40, height: 40, x: 700, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat"><svg /></button></MemoryRouter>);
  advance(15_000); until(() => kingfisher()?.dataset.wingMode === "hover-beat");
  const facing = kingfisher()!.dataset.direction;
  until(() => kingfisher()?.dataset.hoverLocked === "true");
  const held = position();
  const poses = new Set<string>();
  for (let i = 0; i < 10; i++) { advance(50); expect(position()).toEqual(held); poses.add(kingfisher()!.dataset.animationPose!); }
  expect(poses.size).toBeGreaterThan(1);
  expect(poses.has("hover")).toBe(false);
  advance(250);
  expect(kingfisher()).toHaveAttribute("data-wing-mode", "hover-beat");
  expect(Number(kingfisher()!.dataset.wingRate)).toBeGreaterThan(5);
  expect(kingfisher()).toHaveAttribute("data-direction", facing);
  bounds.mockRestore(); rects.mockRestore();
});

it("looks down and makes small continuous sighting bobs before plunging", () => {
  open(); advance(15_000);
  until(() => kingfisher()?.dataset.sighting === "head-down");
  expect((kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement).style.backgroundImage).toContain("photorealistic/head-down.webp");
  const tilts: number[] = [];
  let previous = position();
  for (let t = 0; t < 200; t += 16) {
    advance(16);
    const body = kingfisher()!.querySelector(".kingfisher-body") as HTMLElement;
    tilts.push(Number(body.style.transform.match(/rotate\(([-\d.]+)deg\)/)![1]));
    const now = position();
    expect(Math.hypot(now[0] - previous[0], now[1] - previous[1])).toBeLessThan(12);
    previous = now;
  }
  expect(Math.max(...tilts)).toBeGreaterThan(30);
  for (let i = 1; i < tilts.length; i++) expect(tilts[i]).toBeGreaterThanOrEqual(tilts[i - 1]);
  expect(Math.max(...tilts)).toBeLessThanOrEqual(45);
  until(() => kingfisher()?.dataset.action === "dive");
  expect(kingfisher()).toHaveAttribute("data-sighting", "none");
});

it("turns the caught fish head-first in the beak before swallowing within one second", () => {
  open(); advance(15_000);
  until(() => screen.queryByTestId("kingfisher-caught-fish"));
  until(() => screen.queryByTestId("kingfisher-caught-fish")?.dataset.stage === "turn");
  const fish = screen.getByTestId("kingfisher-caught-fish");
  expect(fish).toHaveAttribute("data-stage", "turn");
  expect(Number(fish.style.transform.match(/rotate\(([-\d.]+)deg\)/)![1])).toBeGreaterThan(40);
  until(() => fish.dataset.stage === "head-first", 500);
  expect(fish).toHaveAttribute("data-stage", "head-first");
  expect(Number(fish.style.transform.match(/rotate\(([-\d.]+)deg\)/)![1])).toBe(0);
  expect(fish.style.opacity).toBe("1");
  advance(250);
  expect(fish).toHaveAttribute("data-stage", "swallow");
  expect(Number(fish.style.transform.match(/translate\(([-\d.]+)px/)![1])).toBeLessThan(0);
  expect(Number(fish.style.opacity)).toBeLessThan(1);
  advance(400);
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  expect(kingfisher()).toBeInTheDocument();
});

it("distinguishes hovering and upward recovery while retaining continuous movement", () => {
  open(); advance(15_000);
  until(() => kingfisher()?.dataset.action === "spot");
  expect(kingfisher()).toHaveAttribute("data-action", "spot");
  until(() => screen.queryByTestId("kingfisher-caught-fish"));
  until(() => kingfisher()?.dataset.action === "climb");
  expect(kingfisher()).toHaveAttribute("data-action", "climb");
});

it("uses the consistent twelve two-wing flight poses while retaining spotting, catch and one-second swallow", () => {
  expect(KINGFISHER_POSE_COUNT).toBe(12);
  open(); advance(15_000);
  advance(32); // Run the first drawing frames after React mounts the flying bird.
  expect(kingfisher()).toHaveAttribute("data-pose-count", "12");
  expect((kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement).style.backgroundImage).toContain("photorealistic/kingfisher-atlas.webp");
  expect((kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement).style.backgroundImage).not.toContain("kingfisher-flight-cycle.webp");
  until(() => kingfisher()?.dataset.action === "spot");
  expect(kingfisher()).toHaveAttribute("data-action", "spot");
  expect(Number(kingfisher()!.dataset.pose)).toBeLessThan(10);
  until(() => kingfisher()?.dataset.action === "catch");
  expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
  until(() => screen.queryByTestId("kingfisher-caught-fish")?.dataset.stage === "turn");
  advance(250);
  expect(kingfisher()).toHaveAttribute("data-action", "swallow");
  advance(800); expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  expect(kingfisher()).toBeInTheDocument();
});

it("moves left, right, upward and downward during one continuous journey", () => {
  pageHeight(4000); open(); advance(15_000); advance(100);
  const directions = new Set<string>();
  let previous = position();
  for (let t = 0; t < 160_000 && kingfisher(); t += 100) {
    advance(100); if (!kingfisher()) break;
    const current = position();
    const dx = current[0] - previous[0], dy = current[1] - previous[1];
    if (dx > 2) directions.add("right");
    if (dx < -2) directions.add("left");
    if (dy > 2) directions.add("down");
    if (dy < -2) directions.add("up");
    previous = current;
  }
  expect([...directions].sort()).toEqual(["down", "left", "right", "up"]);
});

it("keeps post-catch flight inside the page instead of disappearing beyond its edges", () => {
  pageHeight(4000); open(); advance(15000);
  until(() => screen.queryByTestId("kingfisher-caught-fish"), 120000);
  let prior = position();
  for (let t = 0; t < 6000 && kingfisher(); t += 100) {
    advance(100); if (!kingfisher()) break;
    const now = position();
    expect(now[0]).toBeGreaterThanOrEqual(-5);
    expect(now[0] + kingfisherSize(innerWidth)).toBeLessThanOrEqual(innerWidth + 5);
    expect(Math.hypot(now[0] - prior[0], now[1] - prior[1])).toBeLessThan(150); prior = now;
  }
});


it("uses one ordered gulp and shake without overlapping trophy or flip poses", () => {
  open(); advance(15000);
  const seen: string[] = [];
  for (let t = 0; t < 120000 && kingfisher(); t += 16) {
    advance(16); const pose = kingfisher()?.dataset.hdPose;
    expect(pose).not.toBe("flip"); expect(pose).not.toBe("trophy");
    if (pose && ["gulp", "shake"].includes(pose) && pose !== seen[seen.length - 1]) seen.push(pose);
  }
  expect(seen).toEqual(["gulp", "shake"]);
});

it("uses only coherent hunting actions, never the unmatched reference stills", () => {
  expect(KINGFISHER_HD_POSES).toHaveLength(12);
  expect(KINGFISHER_POSE_COUNT).toBe(12);
  pageHeight(4000); open(); advance(15_000);
  const poses = new Set<string>();
  for (let t = 0; t < 180000 && kingfisher(); t += 16) {
    advance(16); if (kingfisher()) poses.add(kingfisher()!.dataset.hdPose!);
  }
  for (const pose of ["original", "spotting", "surface-strike", "plunge", "breach", "gulp", "shake"]) expect(poses.has(pose), pose).toBe(true);
  expect([...poses].some(pose => pose.startsWith("reference-"))).toBe(false);
});

it("holds scan and catch clearly before the strong takeoff", () => {
 open(); advance(15000); until(() => kingfisher()?.dataset.sequenceStage === "SCAN");
 until(() => kingfisher()?.dataset.sequenceStage === "LOCK");
 expect(kingfisher()).toHaveAttribute("data-hunt-stage", "head-down");
 until(() => kingfisher()?.dataset.sequenceStage === "CATCH");
 advance(300); expect(kingfisher()).toHaveAttribute("data-sequence-stage", "CATCH");
 until(() => kingfisher()?.dataset.sequenceStage === "BREACH");
 expect(kingfisher()).toHaveAttribute("data-hunt-stage", "fast-takeoff");
});

it("keeps natural feet during breach and returns directly to landing", () => {
 open(); advance(15000); until(() => kingfisher()?.dataset.sequenceStage === "BREACH");
 expect(kingfisher()).toHaveAttribute("data-feet", "tucked-visible");
 expect((kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement).style.backgroundImage).toContain("photorealistic/fast-takeoff.webp");
 until(() => kingfisher()?.dataset.sequenceStage === "LAND");
 until(() => screen.queryByTestId("resting-kingfisher"));
 expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
});

it("keeps approved feet in gulp and shake then lands", () => {
 open(); advance(15000);
 for (const pose of ["gulp", "shake"]) {
   until(() => kingfisher()?.dataset.hdPose === pose);
   expect(kingfisher()).toHaveAttribute("data-feet", "tucked-visible");
   expect((kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement).style.backgroundImage).toContain(`photorealistic/${pose}.webp`);
 }
 until(() => screen.queryByTestId("resting-kingfisher"));
 expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
});

it("registers below-fold public icons but not hidden menus or duplicate labels", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 300, right: 340, top: 1800, bottom: 1840, width: 40, height: 40, x: 300, y: 1800, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<div><a href="/gallery"><svg />Gallery</a><a href="/gallery"><svg />Gallery</a><a href="/contact"><svg />Contact</a><a href="https://facebook.com/sharer/sharer.php" aria-label="Share to Facebook"><svg />Facebook</a><div hidden><a href="/admissions"><svg />Admissions</a></div></div>);
  expect(collectKingfisherIcons().map(item => item.label)).toEqual(["Gallery", "Contact"]);
  bounds.mockRestore(); rects.mockRestore();
});

it("scrolls to and introduces an icon initially below the visible window", () => {
  pageHeight(4000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left: 500, right: 540, top: 1800 - window.scrollY, bottom: 1840 - window.scrollY, width: 40, height: 40, x: 500, y: 1800 - window.scrollY, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
  advance(15_000); until(() => screen.getByTestId("kingfisher-label").textContent === "Gallery", 30_000);
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Gallery");
  expect(window.scrollY).toBeGreaterThan(1000);
  bounds.mockRestore(); rects.mockRestore();
});

it("introduces each available icon once in document order without activating links", () => {
  pageHeight(4000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const y = this.closest('a[href="/gallery"]') ? 1100 : 2000;
    return { left: 500, right: 540, top: y - window.scrollY, bottom: y + 40 - window.scrollY, width: 40, height: 40, x: 500, y: y - window.scrollY, toJSON: () => ({}) };
  });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  const clicked = vi.fn();
  render(<MemoryRouter><WebsiteGuide /><a href="/contact" onClick={clicked}><svg />Contact</a><a href="/gallery" onClick={clicked}><svg />Gallery</a></MemoryRouter>);
  advance(15_000);
  const introductions: string[] = []; let last = "";
  for (let t = 0; t < 180_000 && kingfisher(); t += 100) {
    advance(100);
    const label = screen.queryByTestId("kingfisher-label")?.textContent || "";
    if (label && label !== last) introductions.push(label);
    last = label;
  }
  expect(introductions).toEqual(["Gallery", "Contact"]);
  expect(clicked).not.toHaveBeenCalled();
  bounds.mockRestore(); rects.mockRestore();
});
it("introduces the final below-fold icon in flight without forcing the camera to the page bottom", () => {
  pageHeight(4000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left: 500, right: 540, top: 2700 - window.scrollY, bottom: 2740 - window.scrollY, width: 40, height: 40, x: 500, y: 2700 - window.scrollY, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
  advance(15_000); until(() => screen.getByTestId("kingfisher-label").textContent === "Gallery", 60_000);
  expect(kingfisher()).toHaveAttribute("data-feet", "tucked");
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Gallery");
  bounds.mockRestore(); rects.mockRestore();
});

it("never uses numbered Poses 1–7 or the other rejected sitting and frozen-flight poses", () => {
  // Numbered review sheet: 1 scan, 2 head-lock, 3 profile, 4 rear,
  // 5 roost, 6 preen, 7 call. Feet-bearing revisions are rejected too.
  const rejected = ["call", "preen", "roost", "rear", "profile", "spread", "skim", "scan", "head-lock", "launch"];
  for (const pose of rejected) expect(KINGFISHER_HD_POSES).not.toContain(pose);
  pageHeight(4000); open(); advance(15_000);
  const observed = new Set<string>();
  for (let t = 0; t < 180000 && kingfisher(); t += 50) {
    advance(50); if (kingfisher()) observed.add(kingfisher()!.dataset.hdPose!);
  }
  expect(observed.has("original")).toBe(true);
  for (const pose of rejected) expect(observed.has(pose), pose).toBe(false);
});


it("locks facing at an icon even when its animated centre crosses the screen midpoint", () => {
  let left = window.innerWidth / 2 + 2;
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left, right: left + 20, top: 200, bottom: 220, width: 20, height: 20, x: left, y: 200, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat"><svg /></button></MemoryRouter>);
  advance(15_000);
  until(() => Boolean(screen.getByTestId("kingfisher-label").textContent));
  expect(kingfisher()).toHaveAttribute("data-direction", "right");
  for (let t = 0; t < 1000; t += 50) {
    left = window.innerWidth / 2 + (t % 100 ? -22 : 2);
    advance(50);
    expect(kingfisher()).toHaveAttribute("data-direction", "right");
    expect(["original", "icon-perch"]).toContain(kingfisher()!.dataset.hdPose);
  }
  bounds.mockRestore(); rects.mockRestore();
});

it("moves on when a moving icon slides outside the screen", () => {
  let left = 500;
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left, right: left + 40, top: 200, bottom: 240, width: 40, height: 40, x: left, y: 200, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
  advance(15_000); advance(500); left = -100;
  advance(1000);
  expect(kingfisher()).not.toHaveAttribute("data-goal", "icon");
  bounds.mockRestore(); rects.mockRestore();
});


it("uses balanced common sizes for phone, tablet and PC", () => {
  for (const width of [320, 390, 639]) expect(kingfisherSize(width)).toBe(72);
  for (const width of [640, 820, 1023]) expect(kingfisherSize(width)).toBe(92);
  for (const width of [1024, 1280, 1920]) expect(kingfisherSize(width)).toBe(112);
});
it("clicking the flying bird returns smoothly to rest and stays until explicitly woken", () => {
  open(); advance(15_000); advance(2000);
  const before = position();
  const control = screen.getByRole("button", { name: "Let kingfisher rest" });
  fireEvent.pointerDown(control); fireEvent.click(control); advance(100);
  expect(kingfisher()).toBeInTheDocument();
  const after = position();
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(150);
  until(() => screen.queryByTestId("resting-kingfisher"), 20_000);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  advance(60_000); fireEvent.pointerMove(window); advance(15_000);
  expect(kingfisher()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  expect(kingfisher()).toBeInTheDocument();
  expect(screen.queryByTestId("resting-kingfisher")).toBeNull();
});
it("finishes fishing at the footer resting badge without returning to the header", () => {
  pageHeight(4000); open(); advance(15_000);
  until(() => screen.queryByTestId("resting-kingfisher"), 240_000);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  expect(window.scrollY).toBeGreaterThan(4000 - innerHeight - 5);
});
it("does not wake from rest while media is playing", () => {
  open(); advance(15_000); advance(2000);
  fireEvent.click(screen.getByRole("button", { name: "Let kingfisher rest" }));
  until(() => screen.queryByTestId("resting-kingfisher"));
  const audio = document.createElement("audio");
  Object.defineProperty(audio, "paused", { value: false }); document.body.append(audio);
  fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  expect(kingfisher()).toBeNull(); audio.remove();
});

it("can leave a fishing sequence for rest and start a fresh full journey on click", () => {
  pageHeight(4000); open(); advance(15_000);
  until(() => screen.queryByTestId("kingfisher-caught-fish"), 180_000);
  expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Let kingfisher rest" }));
  until(() => screen.queryByTestId("resting-kingfisher"));
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
  expect(screen.queryByTestId("kingfisher-water")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  advance(16);
  expect(kingfisher()).toHaveAttribute("data-journey", "down");
  until(() => screen.queryByTestId("kingfisher-caught-fish"), 180_000);
  expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
});

it("waits until the true document bottom before fishing once, then returns to rest", () => {
  pageHeight(6000); open(); advance(15_000);
  until(() => screen.queryByTestId("kingfisher-water"), 180_000);
  expect(window.scrollY).toBeGreaterThan(6000 - innerHeight - 5);
  advance(16);
  const water = screen.getByTestId("kingfisher-water");
  const y = Number(water.style.transform.match(/translate\([^,]+, ([-\d.]+)px/ )![1]);
  // Positions are rendered to one decimal CSS pixel.
  expect(y + window.scrollY + 22).toBeCloseTo(6000 - 54, 1);
  until(() => screen.queryByTestId("kingfisher-caught-fish"));
  until(() => !screen.queryByTestId("kingfisher-water"));
  for (let t = 0; t < 180000 && kingfisher(); t += 100) {
    advance(100); expect(screen.queryByTestId("kingfisher-water")).toBeNull();
  }
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  expect(window.scrollY).toBeGreaterThan(6000 - innerHeight - 5);
});
it("anchors normalized hunting artwork and fish to one common bill position", () => {
  open(); advance(15_000); until(() => kingfisher()?.dataset.hdPose === "gulp");
  const wings = kingfisher()!.querySelector(".kingfisher-wingbeat") as HTMLElement;
  expect(wings.style.transform).toContain("scale(1)");
  expect(wings.style.transformOrigin).toBe("0px 0px");
  expect(screen.getByTestId("kingfisher-caught-fish").style.left).toBe("128px");
  expect(screen.getByTestId("kingfisher-caught-fish").style.top).toBe("55px");
});

 it("shows the resting sitting bird immediately while retaining automatic idle flight", () => {
  open();
  expect(screen.getByRole("button", { name: "Wake kingfisher and start website tour" })).toBeInTheDocument();
  expect(collectKingfisherIcons()).toHaveLength(0);
  advance(14999); expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  advance(1); expect(kingfisher()).toBeInTheDocument();
  expect(screen.queryByTestId("resting-kingfisher")).toBeNull();
 });
 it("starts a full journey when the initial sitting bird is clicked", () => {
  open(); fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  advance(16); expect(kingfisher()).toHaveAttribute("data-journey", "down");
  expect(screen.queryByTestId("resting-kingfisher")).toBeNull();
 });


it("finishes each horizontal row in alternating directions before moving down", () => {
  const rows = orderKingfisherRows([
    { x: 600, y: 1500, label: "bottom right" },
    { x: 600, y: 400, label: "top right" },
    { x: 100, y: 420, label: "top left" },
    { x: 100, y: 1000, label: "middle left" },
    { x: 600, y: 1010, label: "middle right" },
    { x: 100, y: 1510, label: "bottom left" },
  ]);
  expect(rows.map(x => x.label)).toEqual(["top left", "top right", "middle right", "middle left", "bottom left", "bottom right"]);
  expect(rows.map(x => x.row)).toEqual([0, 0, 1, 1, 2, 2]);
});

it("keeps fixed public controls in the first row regardless of initial scroll", () => {
  const rows = orderKingfisherRows([{ x: 200, y: 4000, fixed: true }, { x: 100, y: 120 }, { x: 100, y: 3900, fixed: true }]);
  expect(rows.map(x => x.x)).toEqual([100, 200, 100]);
  expect(rows.map(x => x.row)).toEqual([0, 0, 1]);
});

it("holds the camera across a row and introduces all row targets before scrolling to the next", () => {
  pageHeight(4000);
  const entries = { A: [150, 1000], B: [700, 1000], C: [150, 1800], D: [700, 1800] };
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const key = this.closest("a")?.textContent || "A";
    const [x, y] = entries[key as keyof typeof entries] || entries.A;
    return { left: x, right: x + 40, top: y - window.scrollY, bottom: y + 40 - window.scrollY, width: 40, height: 40, x, y: y - window.scrollY, toJSON: () => ({}) };
  });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide />{Object.keys(entries).map(key => <a key={key} data-kingfisher-stop={key} href={"/" + key}><svg />{key}</a>)}</MemoryRouter>);
  advance(15000);
  const labels: string[] = []; const cameras: number[] = []; let last = "";
  for (let t = 0; t < 100000 && labels.length < 4; t += 50) {
    advance(50); const label = screen.queryByTestId("kingfisher-label")?.textContent || "";
    if (label && label !== last) { labels.push(label); cameras.push(window.scrollY); }
    last = label;
  }
  expect(labels).toEqual(["A", "B", "D", "C"]);
  expect(Math.abs(cameras[0] - cameras[1])).toBeLessThan(5);
  expect(cameras[2]).toBeGreaterThan(cameras[1] + 700);
  expect(Math.abs(cameras[2] - cameras[3])).toBeLessThan(5);
  bounds.mockRestore(); rects.mockRestore();
});

it("keeps the bird visible throughout a distant-icon camera approach", () => {
  pageHeight(6000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left: 500, right: 540, top: 4400 - window.scrollY, bottom: 4440 - window.scrollY, width: 40, height: 40, x: 500, y: 4400 - window.scrollY, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
  advance(15000); advance(2000);
  for (let t = 0; t < 18000 && !screen.getByTestId("kingfisher-label").textContent; t += 50) {
    advance(50); expect(position()[1]).toBeGreaterThan(-5); expect(position()[1] + kingfisherSize(innerWidth)).toBeLessThan(innerHeight + 5);
  }
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Gallery");
  bounds.mockRestore(); rects.mockRestore();
});
it("flies to the resting place and brakes with feet before gently sitting", () => {
  open(); advance(15000); advance(2000);
  fireEvent.click(screen.getByRole("button", { name: "Let kingfisher rest" }));
  until(() => kingfisher()?.dataset.hdPose === "landing");
  expect(kingfisher()).toHaveAttribute("data-feet", "gripping");
  expect(screen.getByTestId("kingfisher-landing-place")).toBeInTheDocument();
  advance(100); expect(kingfisher()).toBeInTheDocument();
  until(() => screen.queryByTestId("resting-kingfisher"));
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
});

it("uses occasional breathing perches, not a sitting pose at every introduction", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const i = Number(this.closest("a")?.getAttribute("data-index") || 0);
    const x = 70 + i * 105;
    return { left: x, right: x + 40, top: 200, bottom: 240, width: 40, height: 40, x, y: 200, toJSON: () => ({}) };
  });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide />{Array.from({ length: 8 }, (_, i) => <a key={i} data-index={i} data-kingfisher-stop={"Item " + i} href={"/item" + i}><svg />Item {i}</a>)}</MemoryRouter>);
  advance(15000);
  const perched = new Set<string>(); const introduced = new Set<string>();
  let perchRun = 0, longestPerch = 0;
  for (let t = 0; t < 60000 && introduced.size < 8; t += 50) {
    advance(50); const label = screen.getByTestId("kingfisher-label").textContent || "";
    if (label) introduced.add(label);
    if (kingfisher()?.dataset.action === "perch") {
      perched.add(label); perchRun += 50; longestPerch = Math.max(longestPerch, perchRun);
    } else perchRun = 0;
  }
  expect(introduced.size).toBe(8);
  expect(perched.has("Item 3")).toBe(true);
  expect(longestPerch).toBeGreaterThanOrEqual(1500);
  expect(perched.size).toBeLessThanOrEqual(2);
  for (const label of perched) expect(["Item 3", "Item 7"]).toContain(label);
  bounds.mockRestore(); rects.mockRestore();
});

it.each([[360, 651], [820, 1180], [1280, 1800]])("follows a distant icon without losing the bird at %ipx width", (width, height) => {
  vi.stubGlobal("innerWidth", width); vi.stubGlobal("innerHeight", height); pageHeight(7000);
  const x = width / 2;
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ left: x, right: x + 24, top: 4200 - window.scrollY, bottom: 4224 - window.scrollY, width: 24, height: 24, x, y: 4200 - window.scrollY, toJSON: () => ({}) }));
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
  advance(15000); advance(2000);
  for (let t = 0; t < 30000 && !screen.getByTestId("kingfisher-label").textContent; t += 50) {
    advance(50); const [, y] = position();
    expect(y).toBeGreaterThanOrEqual(-5); expect(y + kingfisherSize(width)).toBeLessThanOrEqual(height + 5);
  }
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Gallery");
  bounds.mockRestore(); rects.mockRestore();
});

it("introduces fixed bottom controls even when the bird-follow camera cannot equal zero", () => {
  pageHeight(4000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: innerHeight - 60, bottom: innerHeight - 20, width: 40, height: 40, x: 700, y: innerHeight - 60, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button style={{ position: "fixed" }} aria-label="Open chat"><svg /></button></MemoryRouter>);
  advance(15000); until(() => screen.getByTestId("kingfisher-label").textContent === "Nethaji AI Assistant", 30000);
  expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Nethaji AI Assistant");
  bounds.mockRestore(); rects.mockRestore();
});

it("collects explicitly approved text landmarks but excludes incidental controls", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 300, right: 400, top: 200, bottom: 240, width: 100, height: 40, x: 300, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<div><button data-kingfisher-stop="Explore school">Explore school</button><button>Full screen video</button><button>Play video</button><button>Next slide</button><form><button data-kingfisher-stop="Send">Send</button></form><button data-kingfisher-control="rest">Rest</button></div>);
  expect(collectKingfisherIcons().map(item => item.label)).toEqual(["Explore school"]);
  bounds.mockRestore(); rects.mockRestore();
});

it("includes AI and the admission application but never player or carousel controls", () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 300, right: 400, top: 200, bottom: 240, width: 100, height: 40, x: 300, y: 200, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<div><button aria-label="Open chat">AI</button><a href="/admissions#apply">Apply Now</a><button aria-label="Full screen video" /><button aria-label="Next slide" /><a href="/unrelated">Unrelated</a></div>);
  expect(collectKingfisherIcons().map(item => item.label)).toEqual(["Apply for Admission", "Nethaji AI Assistant"]);
  bounds.mockRestore(); rects.mockRestore();
});

it("banks slightly beyond an edge between finished rows and returns for every label", () => {
  pageHeight(4000);
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const i = Number(this.closest("a")?.getAttribute("data-index") || 0);
    const x = 100 + (i % 4) * 200, y = i < 4 ? 300 : 1300;
    return { left: x, right: x + 40, top: y - scrollY, bottom: y + 40 - scrollY, width: 40, height: 40, x, y: y - scrollY, toJSON: () => ({}) };
  });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide />{Array.from({ length: 5 }, (_, i) => <a key={i} data-index={i} data-kingfisher-stop={"Item " + i} href={"/item" + i}><svg />Item {i}</a>)}</MemoryRouter>);
  advance(15000);
  advance(100);
  const labels = new Set<string>(); let beyond = false, previous = position();
  for (let t = 0; t < 100000 && labels.size < 5; t += 50) {
    advance(50); const now = position();
    expect(Math.hypot(now[0] - previous[0], now[1] - previous[1])).toBeLessThan(100);
    if (kingfisher()?.dataset.action === "edge-sweep" && now[0] + kingfisherSize(innerWidth) > innerWidth) beyond = true;
    const label = screen.getByTestId("kingfisher-label").textContent; if (label) labels.add(label);
    previous = now;
  }
  expect(labels.size).toBe(5); expect(beyond).toBe(true);
  bounds.mockRestore(); rects.mockRestore();
});


it("follows all seven refined hunting stages exactly once before swallowing and rest", () => {
  open(); advance(15000);
  const stages: string[] = [];
  for (let t = 0; t < 120000 && !screen.queryByTestId("resting-kingfisher"); t += 16) {
    advance(16);
    const stage = kingfisher()?.dataset.huntStage;
    if (stage && stage !== stages[stages.length - 1]) stages.push(stage);
    if (["fish-catch", "fast-takeoff", "fish-flight"].includes(stage ?? "")) {
      expect(screen.getByTestId("kingfisher-caught-fish")).toBeInTheDocument();
      expect(screen.getByTestId("kingfisher-caught-fish")).not.toHaveAttribute("data-stage", "swallow");
    }
  }
  expect(stages).toEqual([...KINGFISHER_HUNT_STAGES]);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
});

it("turns head-down and dives beak-first without teleporting", () => {
  open(); advance(15000);
  for (const [stage, degrees] of [["head-down", 30], ["vertical-dive", 75]] as const) {
    until(() => kingfisher()?.dataset.huntStage === stage);
    let prior = position(), highest = 0;
    for (let t = 0; t < 200; t += 16) {
      advance(16); const now = position();
      expect(Math.hypot(now[0] - prior[0], now[1] - prior[1])).toBeLessThan(50); prior = now;
      const body = kingfisher()!.querySelector(".kingfisher-body") as HTMLElement;
      highest = Math.max(highest, Number(body.style.transform.match(/rotate\(([-\d.]+)deg\)/)![1]));
    }
    expect(highest).toBeGreaterThan(degrees);
  }
});


it("searches horizontally above the footer water before turning head-down", () => {
  open(); advance(15000);
  until(() => kingfisher()?.dataset.huntStage === "search-flight");
  const start = position();
  until(() => kingfisher()?.dataset.huntStage === "head-down");
  const end = position();
  expect(Math.abs(end[0] - start[0])).toBeGreaterThan(20);
  expect(Math.abs(end[1] - start[1])).toBeLessThan(30);
});

 it("executes the authoritative fishing states once and remains resting", () => {
 pageHeight(4000); open(); advance(15000);
 const stages: string[] = [];
 for (let t = 0; t < 180000 && kingfisher(); t += 16) {
  advance(16); const stage = kingfisher()?.dataset.sequenceStage;
  if (stage && stage !== "TOUR" && stage !== stages[stages.length - 1]) stages.push(stage);
  if (stage === "SHAKE") expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
 }
 expect(stages).toEqual(KINGFISHER_FISHING_SEQUENCE.filter(x => x !== "REST"));
 expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
 advance(60000); expect(kingfisher()).toBeNull();
 });

it("introduces a reached landmark when the bird-safe camera cannot match the nominal row position", () => {
 vi.stubGlobal("innerWidth",1366);vi.stubGlobal("innerHeight",768);pageHeight(7000);
 const bounds=vi.spyOn(Element.prototype,"getBoundingClientRect").mockImplementation(()=>({left:700,right:740,top:2200-window.scrollY,bottom:2240-window.scrollY,width:40,height:40,x:700,y:2200-window.scrollY,toJSON:()=>({})}));
 const rects=vi.spyOn(Element.prototype,"getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
 render(<MemoryRouter><WebsiteGuide /><a href="/gallery"><svg />Gallery</a></MemoryRouter>);
 advance(15000);until(()=>screen.getByTestId("kingfisher-label").textContent==="Gallery",60000);
 expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Gallery");
 expect(position()[1]).toBeGreaterThanOrEqual(0);expect(position()[1]+kingfisherSize(1366)).toBeLessThan(768);
 bounds.mockRestore();rects.mockRestore();
});
