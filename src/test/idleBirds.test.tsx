import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import WebsiteGuide, { collectKingfisherIcons, orderKingfisherRows, KINGFISHER_POSE_COUNT, kingfisherSize } from "@/components/common/WebsiteGuide";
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
it("clicking the website sends the bird away without swallowing the action", () => {
  const action = vi.fn(); render(<MemoryRouter><WebsiteGuide /><button onClick={action}>Continue</button></MemoryRouter>);
  advance(15_000); advance(2_000); const button = screen.getByRole("button", { name: "Continue" }); fireEvent.pointerDown(button); fireEvent.click(button);
  expect(action).toHaveBeenCalledOnce(); advance(4_000); expect(kingfisher()).toBeNull();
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
 it("shows the resting sitting bird immediately while retaining automatic idle flight", () => {
  open();
  expect(screen.getByRole("button", { name: "Wake kingfisher and start website tour" })).toBeInTheDocument();
  expect(collectKingfisherIcons()).toHaveLength(0);
  advance(14999); expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  advance(1); expect(kingfisher()).toBeInTheDocument();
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

// A page with one public landmark, so the tour has somewhere to go before resting.
const openWithLandmark = () => {
  const bounds = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, right: 740, top: 300, bottom: 340, width: 40, height: 40, x: 700, y: 300, toJSON: () => ({}) });
  const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  render(<MemoryRouter><WebsiteGuide /><button aria-label="Open chat"><svg /></button></MemoryRouter>);
  return () => { bounds.mockRestore(); rects.mockRestore(); };
};
it("never fishes: introduces the landmarks, then flies straight to rest", () => {
  const restore = openWithLandmark(); advance(15_000);
  const stages = new Set<string>(), poses = new Set<string>();
  for (let t = 0; t < 60_000 && kingfisher(); t += 50) {
    if (kingfisher()!.dataset.sequenceStage) { stages.add(kingfisher()!.dataset.sequenceStage!); poses.add(kingfisher()!.dataset.animationPose!); }
    expect(screen.queryByTestId("kingfisher-water")).toBeNull();
    expect(screen.queryByTestId("kingfisher-fish")).toBeNull();
    expect(screen.queryByTestId("kingfisher-caught-fish")).toBeNull();
    advance(50);
  }
  expect([...stages].sort()).toEqual(["LAND", "TOUR"]);
  expect([...poses].filter(pose => /fish|dive|water|gulp|shake|takeoff/.test(pose))).toEqual([]);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  advance(90_000); expect(kingfisher()).toBeNull();
  restore();
});
it("uses only the eight steady wingbeat pictures while flying and hovering", () => {
  expect(KINGFISHER_POSE_COUNT).toBe(8);
  const restore = openWithLandmark(); advance(15_000); advance(1_300);
  const poses = new Set<string>();
  for (let t = 0; t < 3_500; t += 16) { advance(16); poses.add(kingfisher()!.dataset.animationPose!); }
  expect([...poses].every(pose => /^flying-0[1-8]$/.test(pose))).toBe(true);
  expect(kingfisher()!.firstElementChild!.firstElementChild).not.toHaveStyle({ transform: expect.stringContaining("rotate") });
  restore();
});
it("holds the body level and perfectly still while hovering at a landmark", () => {
  const restore = openWithLandmark(); advance(15_000);
  until(() => Boolean(screen.getByTestId("kingfisher-label").textContent));
  advance(300); const held = kingfisher()!.style.transform;
  for (let t = 0; t < 600; t += 16) {
    advance(16);
    expect(kingfisher()!.style.transform).toBe(held);
    expect((kingfisher()!.firstElementChild as HTMLElement).style.transform).toContain("rotate(0.0deg)");
  }
  expect(kingfisher()).toHaveAttribute("data-feet", "two");
  restore();
});
it("rests at once on a page without landmarks", () => {
  open(); advance(15_000); until(() => screen.queryByTestId("resting-kingfisher"), 10_000);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
});
it("its own scrolling and mouse movement do not send the kingfisher away", () => {
  pageHeight(4000); const restore = openWithLandmark(); advance(15_000); advance(1_000);
  fireEvent.scroll(window); fireEvent.pointerMove(window); advance(2_000); expect(kingfisher()).toBeInTheDocument(); restore();
});
it("flies away smoothly when the visitor returns and comes back after fifteen idle seconds", () => {
  const restore = openWithLandmark(); advance(15_000); advance(2_000); const before = position(); fireEvent.keyDown(window, { key: "ArrowDown" });
  advance(100); expect(kingfisher()).toBeInTheDocument();
  const after = position(); expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(150);
  advance(4_000); expect(kingfisher()).toBeNull();
  advance(15_000); expect(kingfisher()).toBeInTheDocument(); restore();
});
it("clicking the flying bird returns smoothly to rest and stays until explicitly woken", () => {
  const restore = openWithLandmark(); advance(15_000); advance(2000);
  const before = position();
  const control = screen.getByRole("button", { name: "Let kingfisher rest" });
  fireEvent.pointerDown(control); fireEvent.click(control); advance(100);
  expect(kingfisher()).toBeInTheDocument();
  expect(screen.getByTestId("kingfisher-landing-place")).toBeInTheDocument();
  const after = position();
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(150);
  until(() => kingfisher()?.dataset.feet === "gripping" || !kingfisher());
  until(() => screen.queryByTestId("resting-kingfisher"), 20_000);
  expect(screen.getByTestId("resting-kingfisher")).toBeInTheDocument();
  advance(60_000); fireEvent.pointerMove(window); advance(15_000);
  expect(kingfisher()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  expect(kingfisher()).toBeInTheDocument();
  expect(screen.queryByTestId("resting-kingfisher")).toBeNull();
  restore();
});
it("does not wake from rest while media is playing", () => {
  const audio = document.createElement("audio"); Object.defineProperty(audio, "paused", { value: false, configurable: true }); document.body.append(audio);
  open(); fireEvent.click(screen.getByRole("button", { name: "Wake kingfisher and start website tour" }));
  expect(kingfisher()).toBeNull(); audio.remove();
});
