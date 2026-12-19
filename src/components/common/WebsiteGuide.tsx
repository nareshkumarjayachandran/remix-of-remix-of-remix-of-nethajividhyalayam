import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { animationPose, atlasPosition, restingPose, KINGFISHER_ATLAS_URL, KINGFISHER_RESTING_ATLAS_URL, type KingfisherState } from "./kingfisherAnimation";

// Bundle same-origin artwork with static deployments, including Hostinger.
const twoWingFlight = { url: "/website-guide/kingfisher-two-wing-flight.webp" };
const vibrantRecovery = { url: "/website-guide/kingfisher-vibrant-recovery-clean.webp" };

export const GUIDE_IDLE_MS = 15_000;
/** How long the kingfisher keeps its beak on one icon. */
export const GUIDE_HOVER_MS = 2_000;
/** Swallow duration after the visible takeoff and fish-carrying flight. */
export const GUIDE_FISH_MS = 1_000;
/** Ordered owner-supplied hunting artwork; same-origin files also work on Hostinger. */
export const KINGFISHER_HUNT_STAGES = ["search-flight", "head-down", "vertical-dive", "water-entry", "fish-catch", "fast-takeoff", "fish-flight"] as const;
type HuntStage = typeof KINGFISHER_HUNT_STAGES[number];
const HUNT_ART: Record<HuntStage, { bill: [number, number]; tilt: number }> = {
  "search-flight": { bill: [142, 100], tilt: 0 },
  "head-down": { bill: [137, 84], tilt: 45 },
  "vertical-dive": { bill: [140, 72], tilt: 90 },
  "water-entry": { bill: [121, 59], tilt: 90 },
  "fish-catch": { bill: [120, 77], tilt: 0 },
  "fast-takeoff": { bill: [133, 77], tilt: -20 },
  "fish-flight": { bill: [112, 42], tilt: 0 },
};
const ART_SIZE = 148;
export const kingfisherSize = (width: number) => width < 640 ? 72 : width < 1024 ? 92 : 112;
export const KINGFISHER_POSE_COUNT = 12;
export const KINGFISHER_FISHING_SEQUENCE = ["GLIDE_TO_WATER", "HOVER", "SCAN", "LOCK", "DIVE", "SPLASH", "CATCH", "BREACH", "TAKEOFF", "FISH_FLIGHT", "GULP", "SHAKE", "LAND", "REST"] as const;
const HD_POSES: Record<string, string> = {
  "spotting": "/website-guide/kingfisher-coherent-spotting.webp",
  "surface-strike": "/website-guide/kingfisher-coherent-surface-strike.webp",
  "droplet-rise": "/website-guide/kingfisher-coherent-droplet-rise.webp",
  "icon-perch": "/website-guide/kingfisher-natural-foot-perch.webp",
  "landing": "/website-guide/kingfisher-coherent-landing.webp",
  "breach": "/website-guide/kingfisher-coherent-droplet-rise.webp",
  "recovery": vibrantRecovery.url,
  "flip": "/website-guide/kingfisher-coherent-trophy.webp",
  "gulp": "/website-guide/kingfisher-coherent-gulp-normalized.webp",
  "plunge": "/website-guide/kingfisher-coherent-plunge.webp",
  "shake": "/website-guide/kingfisher-coherent-shake-normalized.webp",
  "trophy": "/website-guide/kingfisher-coherent-trophy.webp",
};
export const KINGFISHER_HD_POSES = Object.keys(HD_POSES);
const HD_BILL: Record<string, [number, number]> = { landing: [142, 69], spotting: [142, 67], "surface-strike": [142, 44], "droplet-rise": [142, 69], breach: [142, 69], recovery: [139.5, 64], trophy: [142, 47], flip: [142, 47], gulp: [121, 28], plunge: [142, 65], shake: [142, 47] };
// Normalize head/torso proportions, not wing span; keep every bill on the same anchor.
export const KINGFISHER_ART_SCALE: Record<string, number> = { landing: .88, spotting: 1, "surface-strike": 1, "droplet-rise": 1, "icon-perch": .68, plunge: 1, breach: 1, recovery: .82, trophy: 1, flip: 1, gulp: 1, shake: 1 };

const stops = [
  { label: "Website menu", selector: 'button[aria-label="Open menu"]' },
  { label: "Facebook", selector: 'a[href*="facebook.com"]:not([href*="sharer"])' },
  { label: "X", selector: 'a[href*="x.com/"]' },
  { label: "YouTube", selector: 'a[href*="youtube.com/@"]' },
  { label: "Instagram", selector: 'a[href*="instagram.com"]' },
  { label: "Live Translator", selector: 'a[href="/live-translator"]' },
  { label: "Parents Photo Albums", selector: 'a[href="/parents-gallery"]' },
  { label: "School Calendar", selector: 'a[href="/calendar"]' },
  { label: "Gallery", selector: 'a[href="/gallery"]' },
  { label: "Apply for Admission", selector: 'a[href="/admissions#apply"], a[href="/admissions"]' },
  { label: "Nethaji AI Assistant", selector: 'button[aria-label="Open chat"]' },
  { label: "Contact", selector: 'a[href="/contact"]' },
  { label: "About Our School", selector: 'a[href="/about"], a[href="/about/history"]' },
  { label: "School Events", selector: 'a[href="/events"]' },
  { label: "School Blog", selector: 'a[href="/blog"]' },
  { label: "Worksheet Maker", selector: 'a[href="/worksheet-maker"]' },
  { label: "Kindle Library", selector: 'a[href="/kindle-reader"]' },
];

/** Every goal is a place on the whole page (document coordinates), not only the visible window. */
type Goal =
  | { kind: "icon"; element: HTMLElement; label: string; still: boolean; face: number; cameraTop: number; row: number; perch?: boolean; perchedFor?: number }
  | { kind: "point"; x: number; y: number; radius: number; pace?: number; gain?: number; agility?: number; face?: number; hold?: number; still?: boolean; plunge?: boolean; action?: string; stage?: string; exit?: boolean; begin?: () => void; then?: () => void };

const iconOf = (element: HTMLElement) => element.querySelector<HTMLElement | SVGElement>("svg, img") || element;
function onScreen(element: Element) {
  const r = element.getBoundingClientRect();
  return element.getClientRects().length > 0 && r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
}
function pinned(element: Element) {
  for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
    if (["fixed", "sticky"].includes(getComputedStyle(node).position)) return true;
  }
  return false;
}
function shown(selector: string) {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el => getComputedStyle(el).visibility !== "hidden" && onScreen(iconOf(el)));
}

/** Public, laid-out icons only: never open menus, click controls or expose hidden items. */
export function collectKingfisherIcons() {
  const available = (el: HTMLElement) => {
    const r = iconOf(el).getBoundingClientRect();
    if (!el.getClientRects().length || r.width <= 0 || r.height <= 0 || r.left < 0 || r.right > innerWidth) return false;
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node.hidden || node.getAttribute("aria-hidden") === "true" || style.display === "none" || style.visibility === "hidden") return false;
    }
    if (el.matches('a[href*="sharer"], a[href*="/intent/"], a[href*="/share?"]')) return false;
    return !pinned(el) || onScreen(iconOf(el));
  };
  const entries: { label: string; element: HTMLElement }[] = [];
  const used = new Set<HTMLElement>();
  const labels = new Set<string>();
  const add = (element: HTMLElement, label: string) => {
    if (!label || label.length > 64 || used.has(element) || labels.has(label) || !available(element)) return;
    used.add(element); labels.add(label); entries.push({ element, label });
  };
  for (const stop of stops) {
    const el = Array.from(document.querySelectorAll<HTMLElement>(stop.selector)).find(available);
    if (el) add(el, stop.label);
  }
  // Extra landmarks must be explicitly declared, never inferred from every button.
  for (const el of document.querySelectorAll<HTMLElement>('[data-kingfisher-stop]')) {
    if (el.closest('[role="dialog"], form, [data-kingfisher-control], [data-testid="flying-kingfisher"]')) continue;
    const label = (el.getAttribute("data-kingfisher-stop") || "").replace(/\s+/g, " ").trim();
    add(el, label);
  }
  return entries;
}

/** Finish one visual row before moving down; fixed controls belong to the first row. */
export function orderKingfisherRows<T extends { x: number; y: number; fixed?: boolean }>(items: T[], tolerance = 64) {
  const rows: { y: number; items: T[] }[] = [];
  const sorted = [...items].sort((a, b) => (a.fixed ? 0 : a.y) - (b.fixed ? 0 : b.y));
  for (const item of sorted) {
    const y = item.fixed ? 0 : item.y;
    const row = rows[rows.length - 1];
    if (!row || y - row.y > tolerance) rows.push({ y, items: [item] });
    else row.items.push(item);
  }
  return rows.flatMap((row, index) => row.items.sort((a, b) => index % 2 ? b.x - a.x : a.x - b.x).map(item => ({ ...item, row: index, rowY: row.y })));
}

/** A non-modal flying guide: no card, backdrop, highlight, focus capture, speech or clicks. */
export default function WebsiteGuide() {
  const { pathname } = useLocation();
  const [active, setActive] = useState(false);
  const [resting, setResting] = useState(true);
  const [landing, setLanding] = useState(false);
  const [size, setSize] = useState(() => kingfisherSize(innerWidth));
  const restRequested = useRef(false);
  const parked = useRef(false);
  const restingArt = useRef<HTMLSpanElement>(null);
  const restingArtNext = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (active || !resting) return;
    let frame = 0, start = 0, shownPose = "idle-standing", visibleLayer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = (time: number) => {
      if (!start) start = time;
      const art = restingArt.current;
      const next = restingArtNext.current;
      if (art && next) {
        const elapsed = reduced.matches ? 0 : time - start;
        const pose = restingPose(elapsed);
        art.dataset.animationState = "RESTING"; art.dataset.animationPose = pose;
        if (pose !== shownPose) {
          const incoming = visibleLayer === 0 ? next : art;
          const outgoing = visibleLayer === 0 ? art : next;
          const blink = pose === "sleep-eyes-closed" || shownPose === "sleep-eyes-closed";
          incoming.style.transitionDuration = outgoing.style.transitionDuration = blink ? "70ms" : "700ms";
          incoming.style.backgroundPosition = atlasPosition(pose);
          incoming.style.opacity = "1"; outgoing.style.opacity = "0";
          visibleLayer = 1 - visibleLayer; shownPose = pose;
        }
        const breathing = 1 + Math.sin(elapsed / 1800) * .007;
        const transform = `scale(${(art.parentElement?.clientWidth ?? 56) / 148 * breathing})`;
        art.style.transform = transform; next.style.transform = transform;
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [active, resting]);
  const wake = useRef(() => {});
  useEffect(() => {
    const resize = () => setSize(kingfisherSize(innerWidth));
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => { [KINGFISHER_ATLAS_URL, KINGFISHER_RESTING_ATLAS_URL, "/website-guide/kingfisher-flight-cycle.webp", twoWingFlight.url, ...Object.values(HD_POSES), ...KINGFISHER_HUNT_STAGES.map(stage => `/website-guide/${stage}-normalized.webp`)].forEach(src => { const image = new Image(); image.src = src; }); }, []);
  const [label, setLabel] = useState<string | null>(null);
  const [fish, setFish] = useState(false);
  const [pool, setPool] = useState<"swim" | "splash" | null>(null);
  const bird = useRef<HTMLDivElement>(null);
  const caughtFish = useRef<HTMLImageElement>(null);
  const water = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const flying = useRef(false);
  const restart = useRef(() => {});

  useEffect(() => {
    flying.current = false;
    setActive(false);
    setResting(true); parked.current = false; restRequested.current = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      if (document.hidden || reduced.matches || parked.current) return;
      timer = setTimeout(() => {
        const editing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
        const playing = Array.from(document.querySelectorAll<HTMLMediaElement>("video[controls], audio")).some(el => !el.paused && !el.ended);
        const menu = document.querySelector('button[aria-label="Close menu"]');
        const busy = editing || playing || (menu && onScreen(menu)) || shown('[role="dialog"]') || shown("input#school-chat-message");
        if (busy) reset();
        else { leaving.current = false; flying.current = true; setActive(true); }
      }, GUIDE_IDLE_MS);
    };
    restart.current = reset;
    wake.current = () => {
      if (document.hidden || reduced.matches) return;
      const editing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
      const playing = Array.from(document.querySelectorAll<HTMLMediaElement>("video[controls], audio")).some(el => !el.paused && !el.ended);
      if (editing || playing || shown('[role="dialog"]') || shown('button[aria-label="Close menu"]') || shown("input#school-chat-message")) return;
      clearTimeout(timer); parked.current = false; restRequested.current = false;
      leaving.current = false; flying.current = true; setResting(false); setActive(true);
    };
    // Looking around with the mouse keeps the bird; any real use of the website sends it away.
    // The bird scrolls the page itself while flying, so scroll alone is not a visitor action then.
    const activity = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("[data-kingfisher-control]")) return;
      if (!flying.current) reset();
      else if (event.type !== "pointermove" && event.type !== "scroll") leaving.current = true;
    };
    const visibility = () => { flying.current = false; setActive(false); reset(); };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart", "focusin"];
    events.forEach(e => window.addEventListener(e, activity, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", visibility);
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, activity, true));
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", visibility);
    };
  }, [pathname]);

  useEffect(() => {
    if (!active) { setLanding(false); setLabel(null); setFish(false); setPool(null); return; }
    const element = bird.current;
    const body = element?.firstElementChild as HTMLElement | null;
    const wings = body?.firstElementChild as HTMLElement | null;
    if (!element || !body) return;
    const BIRD = size, scale = size / ART_SIZE;
    const beakX = (direction: number) => (74 + 66 * direction) * scale;
    const BEAK_Y = 58 * scale;
    const page = document.documentElement;
    const limit = () => Math.max(0, page.scrollHeight - innerHeight);
    const random = (from: number, to: number) => from + Math.random() * (to - from);
    const start = window.scrollY;
    // Always finish the downward leg (even when starting near the footer), fish once, then return.
    let heading = 1;
    const p = { x: 12, y: start + innerHeight - 92 - BIRD };
    const launchY = p.y;
    let launched = 0, animationState: KingfisherState = "TAKEOFF", stateTime = 0, turnTime = 0, lastDirection = 1, turnDirection = 1;
    const v = { x: 0, y: 0 };
    const spot = { x: 0, y: 0 };
    const visited = new Set<string>();
    const queue: Goal[] = [];
    let frame = 0, last = 0, flip = 1, tilt = 0, hover = 0, swallow = 0, splash = 0, direction = 1, side = -1, beat = "", wingPhase = 0, bank = 0, wet = 0;
    let wingRate = 4.5, glideRemaining = 0, poweredStrokes = 0, glideReady = false;
    let camera = start, route = start + innerHeight * (heading > 0 ? .3 : .5), ending = false, settled = true;
    let carrying = false;
    let hunted = false, landingScale = scale, restDwell = 0, lastBreath = -20, lastRow = -1;

    const tour = orderKingfisherRows(collectKingfisherIcons().map(item => {
      const r = iconOf(item.element).getBoundingClientRect();
      return { ...item, x: r.left + r.width / 2, y: r.top + start, fixed: pinned(item.element) };
    }));
    const total = tour.length;

    const rest = () => { parked.current = true; flying.current = false; setActive(false); setResting(true); };
    const stop = (again: boolean) => { flying.current = false; setActive(false); if (again) restart.current(); };
    const nextIcon = (): Extract<Goal, { kind: "icon" }> | undefined => {
      while (tour.length) {
        const item = tour.shift()!;
        if (!item.element.isConnected || !item.element.getClientRects().length) continue;
        const cameraTop = item.fixed ? 0 : Math.max(0, Math.min(limit(), item.rowY - Math.min(180, innerHeight * .25)));
        return { kind: "icon", element: item.element, label: item.label, still: Boolean(item.fixed), face: item.row % 2 ? -1 : 1, cameraTop, row: item.row };
      }
    };
    // Real behaviour: hover above the water, plunge beak-first, come up with the fish and fly on.
    const dive = () => {
      ending = true;
      const face = p.x + BIRD / 2 < innerWidth / 2 ? 1 : -1;
      spot.x = Math.max(70, Math.min(innerWidth - 70, p.x + BIRD / 2 + face * innerWidth * .22));
      spot.y = Math.max(innerHeight, page.scrollHeight) - 54;
      const x = Math.max(8, Math.min(innerWidth - BIRD - 8, spot.x - beakX(face))), y = spot.y - BEAK_Y;
      spot.x = x + beakX(face);
      const riseX = Math.max(8, Math.min(innerWidth - BIRD - 8, x + face * BIRD * .55));
      const riseY = y - Math.min(170, innerHeight * .35);
      const searchX = Math.max(8, Math.min(innerWidth - BIRD - 8, x - face * BIRD * .8));
      queue.push(
        // Travel all the way to the footer before showing water or beginning the hunt.
        { kind: "point", x: searchX, y: y - Math.min(190, innerHeight * .4), radius: 12, pace: 520, stage: "GLIDE_TO_WATER" },
        { kind: "point", x, y: y - Math.min(190, innerHeight * .4), radius: 22, pace: 200, gain: 3, face, hold: .65, still: true, stage: "HOVER", begin: () => setPool("swim") },
        { kind: "point", x: Math.max(8, Math.min(innerWidth - BIRD - 8, x - face * BIRD * .6)), y: y - Math.min(190, innerHeight * .4), radius: 12, face, still: true, hold: .9, action: "search-flight", stage: "SCAN" },
        { kind: "point", x, y: y - Math.min(190, innerHeight * .4), radius: 22, face, still: true, hold: .55, action: "head-down", stage: "LOCK" },
        { kind: "point", x, y: y - 100, radius: 14, pace: 1000, gain: 12, agility: 10, face, still: true, hold: .25, action: "vertical-dive", stage: "DIVE" },
        { kind: "point", x, y, radius: 18, pace: 1400, gain: 14, agility: 12, face, still: true, plunge: true, action: "water-entry", stage: "SPLASH", then: () => { setPool("splash"); splash = .9; } },
        { kind: "point", x, y, radius: 22, face, still: true, hold: .4, action: "fish-catch", stage: "CATCH", begin: () => { carrying = true; setFish(true); wet = 2.5; } },
        { kind: "point", x, y: y - 50, radius: 16, pace: 850, gain: 10, agility: 9, face, still: true, action: "fast-takeoff", stage: "BREACH" },
        { kind: "point", x: riseX, y: riseY, radius: 16, pace: 950, gain: 10, agility: 9, face, still: true, action: "fast-takeoff", stage: "TAKEOFF" },
        { kind: "point", x: Math.max(8, Math.min(innerWidth - BIRD - 8, riseX + face * BIRD)), y: riseY, radius: 14, pace: 440, gain: 5, agility: 6, face, still: true, hold: .7, action: "fish-flight", stage: "FISH_FLIGHT" },
        { kind: "point", x: riseX, y: riseY, radius: 16, pace: 240, gain: 4, face, still: true, hold: GUIDE_FISH_MS / 1000, action: "gulp", stage: "GULP", begin: () => { carrying = false; swallow = GUIDE_FISH_MS / 1000; }, then: () => { swallow = 0; setFish(false); } },
        { kind: "point", x: riseX, y: riseY, radius: 16, face, still: true, hold: .7, action: "shake", stage: "SHAKE", then: () => { restRequested.current = true; } },
      );

    };
    const decide = () => {
      const end = heading > 0 ? limit() + innerHeight * .6 : innerHeight * .25;
      const finished = heading > 0 ? route >= end - 1 : route <= end + 1;
      ending = finished;
      if (heading > 0) {
        const icon = nextIcon();
        if (icon) {
          route = Math.max(route, icon.still ? route : iconOf(icon.element).getBoundingClientRect().top + window.scrollY);
          // A small edge bank between completed rows, never during an introduction.
          if (lastRow >= 0 && icon.row !== lastRow && visited.size >= 4) {
            const right = icon.face < 0;
            const y = Math.max(window.scrollY + 90, Math.min(window.scrollY + innerHeight - BIRD - 90, p.y));
            queue.push({ kind: "point", x: right ? innerWidth - BIRD + 28 : -28, y, radius: 8, pace: 340, gain: 4, agility: 4, still: true, action: "edge-sweep" });
          }
          lastRow = icon.row;
          visited.add(icon.label); queue.push(icon); return;
        }
      }
      if (!tour.length && !hunted) { hunted = true; return dive(); }
      if (finished) {
        // Up and away into the sky; the journey is not repeated.
        restRequested.current = true;
        queue.push({ kind: "point", x: p.x, y: p.y, radius: 0, exit: true });
        return;
      }
      const step = innerHeight * random(.38, .68);
      route = heading > 0 ? Math.min(end, route + step) : Math.max(end, route - step);
      ending = heading > 0 ? route >= end - 1 : route <= end + 1;
      side = -side;
      const room = Math.max(0, innerWidth - BIRD - 16);
      queue.push({ kind: "point", x: 8 + room * (side > 0 ? random(.62, 1) : random(0, .38)), y: route - BIRD / 2, radius: 90 });
    };

    // The diving bird leans forward, so the catch is judged by where its tilted beak really is.
    const beakDepth = () => p.y + BIRD / 2 + 66 * scale * Math.sin(tilt * Math.PI / 180) - 16 * scale * Math.cos(tilt * Math.PI / 180);

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(.032, (time - last) / 1000) : .016;
      last = time;
      if (wet > 0) wet -= dt;
      if (swallow > 0 && (swallow -= dt) <= 0) setFish(false);
      if (splash > 0 && (splash -= dt) <= 0) setPool(null);
      const top = window.scrollY;
      if (Math.abs(camera - top) > 3) camera = top;

      let goalX = p.x, goalY = p.y, pace = 420, gain = 3.5, agility = 3, cruising = false, hovering = false, plunging = false, perching = false;
      if (!leaving.current && !queue.length) decide();
      const takingOff = launched < 1.12 && !leaving.current && !restRequested.current;
      launched += dt;
      const goal = queue[0];
      const huntStage = !leaving.current && !restRequested.current && goal?.kind === "point" && KINGFISHER_HUNT_STAGES.includes(goal.action as HuntStage) ? goal.action as HuntStage : undefined;
      const huntArt = huntStage ? HUNT_ART[huntStage] : undefined;
      if (takingOff) {
        goalX = 12; goalY = launchY - Math.max(0, launched - .32) * 140;
        pace = 180; gain = 8; agility = 8;
      } else if (restRequested.current) {
        setLanding(true); setLabel(null);
        const badgeSize = innerWidth < 640 ? 44 : innerWidth < 1024 ? 52 : 60;
        const badgeArt = badgeSize - 12;
        goalX = 12;
        goalY = top + innerHeight - 92 - badgeSize + 6 + (badgeArt - BIRD) / 2;
        direction = goalX > p.x ? 1 : -1; pace = 540; gain = 3; agility = 8;
        const proximity = Math.max(0, 1 - Math.hypot(goalX - p.x, goalY - p.y) / (BIRD * 2));
        landingScale = scale + (badgeArt / ART_SIZE - scale) * proximity;
        if (Math.hypot(goalX - p.x, goalY - p.y) < 5) { restDwell += dt; if (restDwell >= .55) return rest(); }
      } else if (leaving.current) {
        if (splash <= 0) setPool(null);
        direction = flip >= 0 ? 1 : -1; goalX = p.x + direction * 260; goalY = top - BIRD - 220; pace = 900; gain = 6; agility = 5;
        if (p.y - top < -BIRD) return stop(true);
      } else if (goal.kind === "icon") {
        const visibleRect = iconOf(goal.element).getBoundingClientRect();
        if (!goal.element.isConnected || !goal.element.getClientRects().length || visibleRect.left < 0 || visibleRect.right > innerWidth || (goal.still && !onScreen(iconOf(goal.element)))) { queue.shift(); hover = 0; setLabel(null); return; }
        const r = iconOf(goal.element).getBoundingClientRect();
        const tipX = r.left + r.width / 2, tipY = r.top + r.height / 2;
        direction = tipX < BIRD ? -1 : tipX > innerWidth - BIRD ? 1 : goal.face;
        // Finish the beak introduction before an occasional, fully settled breath.
        const landing = Boolean(goal.perch) && hover > 0 && hover <= .8;
        const wall = goal.element.getBoundingClientRect();
        const perchTop = Math.max(r.top, wall.top);
        goalX = landing ? tipX - BIRD / 2 : tipX - beakX(direction);
        goalY = landing ? perchTop + top - 130 * scale : tipY + top - BEAK_Y;
        gain = landing ? 9 : 2.6; agility = landing ? 12 : 4;
        perching = landing && Math.hypot(goalX - p.x, goalY - p.y) < 8;
        hovering = hover > 0 && !perching;
      } else {
        if (goal.begin) { goal.begin(); goal.begin = undefined; }
        goalX = goal.x; goalY = goal.y;
        // A small sighting bob over the water, not a new position or artwork frame.
        if (goal.hold && !goal.action && hover > 0) {
          const sighting = goal.hold - hover;
          goalX += Math.sin(sighting * Math.PI * 4) * 2;
          goalY += Math.sin(sighting * Math.PI * 4) * 3;
        }
        pace = goal.pace ?? pace; gain = goal.gain ?? gain; agility = goal.agility ?? agility;
        direction = goal.face ?? (goalX - p.x > 24 ? 1 : goalX - p.x < -24 ? -1 : direction);
        cruising = !goal.still; hovering = hover > 0; plunging = Boolean(goal.plunge);
      }

      // Steering, not teleporting: the bird turns and slows the way a flying bird does.
      const dx = goalX - p.x, dy = goalY - p.y, distance = Math.hypot(dx, dy);
      const speed = Math.min(pace, distance * gain);
      const wantX = distance ? dx / distance * speed : 0;
      const wantY = (distance ? dy / distance * speed : 0);
      v.x += (wantX - v.x) * Math.min(1, dt * agility);
      v.y += (wantY - v.y) * Math.min(1, dt * agility);
      p.x += v.x * dt; p.y += v.y * dt;

      // The page follows the bird, so it can cover the whole page from top to bottom.
      const most = limit();
      if (!leaving.current && !restRequested.current && most > 0 && (!goal.still || goal.kind === "icon" && !goal.still)) {
        // On the last stretch the page settles fully at its end.
        const wish = goal.kind === "icon" ? goal.cameraTop : ending ? (heading > 0 ? most : 0) : Math.max(0, Math.min(most, p.y + BIRD / 2 - innerHeight * (heading > 0 ? .45 : .55)));
        // Never scroll ahead of the bird toward a distant icon. Keep the whole bird
        // inside a safe band while approaching, then settle the camera for its row.
        const margin = Math.min(90, innerHeight * .12);
        const safeLow = Math.max(0, p.y + BIRD + margin - innerHeight);
        const safeHigh = Math.max(0, p.y - margin);
        const target = Math.max(0, Math.min(most, Math.max(safeLow, Math.min(safeHigh, wish))));
        camera += (target - camera) * Math.min(1, dt * (ending ? 5 : 2.4));
        camera = Math.max(0, Math.min(most, Math.max(safeLow, Math.min(safeHigh, camera))));
        settled = !ending || Math.abs(target - camera) < 1;
        if (Math.abs(camera - top) > .5) window.scrollTo({ top: camera, behavior: "instant" });
      }
      const view = window.scrollY;
      const screenY = p.y - view;

      // Do not squash the bird during turns: facing changes only once, never on each wingbeat.
      if (!huntStage && !restRequested.current && !takingOff && direction !== lastDirection) {
        turnTime = .52; turnDirection = direction; lastDirection = direction;
      }
      turnTime = Math.max(0, turnTime - dt);
      flip = turnTime > .26 ? -turnDirection : direction;
      const spotting = huntStage === "search-flight" || huntStage === "head-down";
      const sighting = spotting && hovering && goal?.kind === "point" ? (goal.hold! - hover) : 0;
      const targetTilt = restRequested.current || perching ? 0 : huntArt ? huntArt.tilt : spotting && hovering ? 38 + Math.sin(sighting * Math.PI * 4) * 7
        : Math.max(-18, Math.min(plunging ? 78 : 22, v.y * (plunging ? .11 : .012)));
      tilt += (targetTilt - tilt) * Math.min(1, dt * (huntArt ? 14 : 6));
      element.style.transform = `translate(${p.x.toFixed(1)}px, ${screenY.toFixed(1)}px)`;
      // Preserve the same silhouette width through changes of direction.
      const facingScale = flip < 0 ? -1 : 1;
      body.style.transform = `translate(${BIRD / 2}px, ${BIRD / 2}px) scale(${landingScale}) scaleX(${facingScale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg) translate(-74px, -74px)`;
      const climbing = !hovering && !plunging && v.y < -90;
      const turning = !hovering && !plunging && (turnTime > 0 || Math.abs(wantX - v.x) > 100);
      const canGlide = cruising && !hovering && !plunging && !climbing && !turning && distance > 180 && swallow <= 0 && wet <= 0;
      if (!canGlide) { glideRemaining = 0; glideReady = false; poweredStrokes = 0; }
      const gliding = canGlide && glideRemaining > 0;
      element.dataset.action = restRequested.current ? "landing" : perching ? "perch" : huntStage === "fish-catch" ? "catch" : huntStage === "fast-takeoff" ? "climb" : swallow > .8 ? "catch" : swallow > 0 ? "swallow" : plunging ? "dive" : spotting ? "spot" : hovering ? "hover" : goal?.kind === "point" && goal.action === "edge-sweep" ? "edge-sweep" : climbing ? "climb" : turning ? "bank" : gliding ? "glide" : "fly";
      element.dataset.huntStage = huntStage ?? "";
      element.dataset.sequenceStage = restRequested.current ? "LAND" : goal?.kind === "point" && goal.stage ? goal.stage : "TOUR";
      element.dataset.direction = direction > 0 ? "right" : "left";
      element.dataset.journey = heading > 0 ? "down" : "up";
      element.dataset.goal = goal?.kind ?? "exit";
      element.dataset.tourRow = goal?.kind === "icon" ? String(goal.row) : "";
      element.dataset.tourProgress = `${visited.size}/${total}`;
      const hdPose = restRequested.current ? restDwell > 0 || Math.hypot(goalX - p.x, goalY - p.y) < BIRD ? "landing" : "original" : perching ? "icon-perch" : goal?.kind === "point" && goal.action === "fish-catch" ? "surface-strike" : spotting && hovering ? "spotting" : goal?.kind === "point" && goal.action === "gulp" ? "gulp"
        : ["vertical-dive", "water-entry"].includes(huntStage ?? "") ? "plunge"
        : goal?.kind === "point" && goal.action === "fast-takeoff" ? "breach"
        : goal?.kind === "point" && goal.action === "recovery" ? "droplet-rise"
        : goal?.kind === "point" && goal.action === "shake" ? "shake"
        : "original";
      element.dataset.hdPose = hdPose;
      element.dataset.feet = hdPose === "landing" ? "gripping" : perching ? "gripping" : ["recovery", "droplet-rise"].includes(hdPose) ? "extended" : ["breach", "trophy", "flip", "gulp", "shake"].includes(hdPose) ? "tucked-visible" : "tucked";
      element.dataset.sighting = huntStage === "head-down" ? "head-down" : "none";
      if (caughtFish.current && carrying) {
        // Catch/carry sprites contain the fish; add it only to the fish-free takeoff sprite.
        caughtFish.current.dataset.stage = "carry";
        caughtFish.current.style.opacity = huntStage === "fast-takeoff" ? "1" : "0";
        caughtFish.current.style.left = "128px"; caughtFish.current.style.top = "55px";
        caughtFish.current.style.transform = "rotate(0deg)";
      }
      if (caughtFish.current && swallow > 0) {
        const [billX, billY] = [140, 58];
        caughtFish.current.style.left = `${billX - 12}px`;
        caughtFish.current.style.top = `${billY - 3}px`;
        const elapsed = 1 - swallow / (GUIDE_FISH_MS / 1000);
        // The minnow artwork faces left: zero rotation points its head into the bill.
        // Reorient in the beak without throwing it away, then slide head-first inward.
        const turn = Math.min(1, elapsed / .42);
        const easedTurn = turn * turn * (3 - 2 * turn);
        const gulp = Math.max(0, Math.min(1, (elapsed - .5) / .5));
        const angle = turn === 1 ? 0 : 72 * (1 - easedTurn) - Math.sin(turn * Math.PI) * 12;
        caughtFish.current.style.transform = `translate(${(-14 * gulp).toFixed(3)}px, ${(-Math.sin(turn * Math.PI) * 2).toFixed(3)}px) rotate(${angle.toFixed(3)}deg) scale(${(1 - .85 * gulp).toFixed(3)})`;
        caughtFish.current.style.opacity = String(1 - Math.max(0, (gulp - .25) / .75));
        caughtFish.current.dataset.stage = elapsed < .42 ? "turn" : elapsed < .5 ? "head-first" : "swallow";
      }
      // Both wings keep one continuous clock: quick powered strokes, slower recovery,
      // then a brief glide entered only after completing a stroke, not mid-beat.
      const rate = hovering ? 6.2 : climbing || turning ? 5.6 : 4.5 + Math.sin(time / 730) * .35;
      wingRate += (rate - wingRate) * Math.min(1, dt * 5);
      const priorStroke = Math.floor(wingPhase);
      if (gliding) glideRemaining = Math.max(0, glideRemaining - dt);
      else {
        wingPhase += dt * wingRate;
        if (Math.floor(wingPhase) > priorStroke && canGlide) {
          poweredStrokes++;
          if (glideReady) {
            wingPhase = Math.floor(wingPhase);
            glideRemaining = .28 + (.5 + .5 * Math.sin(time / 1100)) * .18;
            poweredStrokes = 0; glideReady = false;
          } else if (poweredStrokes >= 5) glideReady = true;
        }
      }
      element.dataset.wingMode = perching || plunging ? "folded" : gliding ? "glide" : hovering ? "hover-beat" : climbing ? "climb-beat" : turning ? "turn-beat" : "cruise-beat";
      element.dataset.wingRate = wingRate.toFixed(2);
      bank += ((turning ? Math.max(-12, Math.min(12, (wantX - v.x) * .035)) : 0) - bank) * Math.min(1, dt * 4);
      const nextState: KingfisherState = restRequested.current || perching ? "LANDING" : takingOff ? "TAKEOFF" : huntStage ? ["fish-catch", "fast-takeoff", "fish-flight"].includes(huntStage) ? "FISH_CATCH" : "DIVING" : hovering ? "HOVERING" : turnTime > 0 ? turnDirection < 0 ? "TURNING_LEFT" : "TURNING_RIGHT" : "FLYING";
      if (nextState !== animationState) { animationState = nextState; stateTime = 0; }
      else stateTime += dt * 1000;
      element.dataset.animationState = animationState;
      if (wings) {
        // Unequal frame dwell gives the downstroke more snap than the recovery stroke.
        const stroke = wingPhase % 1;
        const pose = plunging ? 2 : gliding ? 0 : Math.floor(time / 65) % 12;
        const framePosition = `${-pose * ART_SIZE}px 0px`;
        const hd = huntStage ? `/website-guide/${huntStage}-normalized.webp` : HD_POSES[hdPose];
        const flightCycle = !huntStage && !perching && !restRequested.current && !takingOff && (animationState === "FLYING" || animationState === "HOVERING");
        const usesAtlas = !huntStage && swallow <= 0 && !["droplet-rise", "gulp", "shake"].includes(hdPose);
        const landingProgress = perching ? (goal?.kind === "icon" ? (goal.perchedFor ?? 0) * 1000 : 0) : Math.max(0, 1 - distance / (BIRD * 2)) * 500 + restDwell * 1000;
        const selectedPose = animationState === "LANDING" && !perching && distance > BIRD * 2 ? animationPose("FLYING", time) : animationState === "HOVERING" && stateTime < 100 ? "hover" : animationState.startsWith("TURNING") ? animationPose(animationState, (.52 - turnTime) * 1000) : animationPose(animationState, animationState === "LANDING" ? landingProgress : animationState === "TAKEOFF" ? launched * 1000 : time, gliding);
        const image = `url("${usesAtlas ? flightCycle ? "/website-guide/kingfisher-flight-cycle.webp" : KINGFISHER_ATLAS_URL : hd ?? twoWingFlight.url}")`;
        element.dataset.animationPose = flightCycle ? `flight-cycle-${Math.floor(time / 65) % 12 + 1}` : usesAtlas ? selectedPose : huntStage ?? hdPose;
        if (wings.style.backgroundImage !== image) wings.style.backgroundImage = image;
        wings.style.backgroundSize = flightCycle ? "3552px 296px" : usesAtlas ? "1480px 888px" : hd?.includes("-normalized") ? "296px 296px" : hd ? "148px 148px" : "592px 148px";
        const padded = flightCycle || (!usesAtlas && Boolean(hd?.includes("-normalized")));
        wings.style.width = wings.style.height = padded ? "296px" : "148px";
        wings.style.margin = padded ? "-74px" : "0px";
        const position = flightCycle ? `${-(gliding ? 3 : Math.floor(time / 65) % 12) * 296}px 0px` : usesAtlas ? atlasPosition(selectedPose) : hd?.includes("-normalized") ? "0px 0px" : hd ? "0px 0px" : framePosition;
        if (position !== beat) { beat = position; wings.style.backgroundPosition = position; }
        element.dataset.pose = String(pose);
        // Tiny breaths and feather-shakes; the document position never jumps between poses.
        const shake = hdPose === "shake" ? Math.sin(time / 28) * 3 : 0;
        // New hunting artwork is bill-right at rest; the body's tilt supplies the dive angle.
        const lift = hd || gliding || usesAtlas ? 0 : Math.sin(stroke * Math.PI * 2) * (hovering ? 1.1 : .65);
        const featherPitch = hd || gliding || usesAtlas ? 0 : Math.sin(stroke * Math.PI * 2) * 1.2;
        const artScale = huntStage || hdPose === "gulp" || hdPose === "shake" ? 1 : KINGFISHER_ART_SCALE[hdPose] ?? 1;
        const [billX, billY] = huntStage || hdPose === "gulp" || hdPose === "shake" ? [140, 58] : HD_BILL[hdPose] ?? [140, 58];
        wings.style.transformOrigin = padded ? "148px 148px" : hd ? "0px 0px" : "74px 74px";
        // Perching artwork uses the gripping toes as its anchor, not the flight bill.
        const anchor = usesAtlas ? "" : perching ? `translate(${74 - 61 * artScale}px, ${130 - 130 * artScale}px) scale(${artScale}) `
          : hd ? `translate(${140 - billX * artScale}px, ${58 - billY * artScale}px) scale(${artScale}) ` : "";
        // Bank the whole bird gently; do not shear the torso while wings change frames.
        wings.style.transform = `${anchor}translateY(${lift.toFixed(2)}px) rotate(${(shake + featherPitch + (hd ? 0 : bank * .08)).toFixed(2)}deg) scaleY(1)`;
      }
      if (water.current) water.current.style.transform = `translate(${(spot.x - 60).toFixed(1)}px, ${(spot.y - view - 22).toFixed(1)}px)`;
      if (name.current) {
        const half = name.current.offsetWidth / 2 + 8;
        const below = screenY + BIRD - 22;
        name.current.style.left = `${Math.max(half, Math.min(innerWidth - half, p.x + BIRD / 2))}px`;
        name.current.style.top = `${below > innerHeight - 34 ? screenY - 6 : below}px`;
      }
      if (leaving.current || restRequested.current || takingOff) return;

      if (goal.kind === "icon") {
        const margin = Math.min(90, innerHeight * .12);
        const attainableCamera = Math.max(0, Math.min(limit(), Math.max(p.y + BIRD + margin - innerHeight, Math.min(Math.max(0, p.y - margin), goal.cameraTop))));
        if (hover === 0 && distance < 18 && (goal.still || Math.abs(window.scrollY - attainableCamera) < 4) && onScreen(iconOf(goal.element))) {
          hover = GUIDE_HOVER_MS / 1000; setLabel(goal.label);
          const r = iconOf(goal.element).getBoundingClientRect();
          goal.perch = visited.size % 4 === 0 && time / 1000 - lastBreath >= 20 && r.top >= BIRD && r.width >= 20;
          goal.perchedFor = 0;
        }
        else if (hover > 0) {
          if (goal.perch && hover <= .8) {
            if (perching) goal.perchedFor = (goal.perchedFor ?? 0) + dt;
            if ((goal.perchedFor ?? 0) < 1.5) return;
            lastBreath = time / 1000;
          }
          if ((hover -= dt) <= 0) { queue.shift(); hover = 0; setLabel(null); }
        }
      } else if (goal.exit) {
        if (screenY < -BIRD && settled) return stop(false);
      } else if (hover > 0) {
        if ((hover -= dt) <= 0) { hover = 0; goal.then?.(); queue.shift(); }
      } else if (goal.plunge ? beakDepth() >= spot.y - 4 || distance < 6 : distance < goal.radius) {
        if (goal.stage === "GLIDE_TO_WATER" && Math.abs(window.scrollY - limit()) > 2) return;
        if (goal.hold) hover = goal.hold;
        else { goal.then?.(); queue.shift(); }
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, size]);

  const style = { "--kingfisher-size": `${size}px` } as CSSProperties;
  if (!active) return resting ? <button type="button" className="kingfisher-rest" data-kingfisher-control="rest" data-testid="resting-kingfisher" aria-label="Wake kingfisher and start website tour" title="Start website tour" onClick={() => wake.current()}>
    <span ref={restingArt} className="kingfisher-rest-art" aria-hidden="true" style={{ backgroundImage: `url("${KINGFISHER_RESTING_ATLAS_URL}")`, backgroundPosition: atlasPosition("idle-standing") }} />
    <span ref={restingArtNext} className="kingfisher-rest-art" aria-hidden="true" style={{ opacity: 0, backgroundImage: `url("${KINGFISHER_RESTING_ATLAS_URL}")`, backgroundPosition: atlasPosition("idle-standing") }} />
  </button> : null;
  return <>
    {landing && <div className="kingfisher-rest" aria-hidden="true" data-testid="kingfisher-landing-place" style={{ pointerEvents: "none" }} />}
    <div ref={bird} className="kingfisher-flight" style={style} data-testid="flying-kingfisher" data-pose-count={KINGFISHER_POSE_COUNT}>
      <div className="kingfisher-body">
        <div className="kingfisher-wingbeat" />
        {fish && <img ref={caughtFish} src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-caught-fish" style={{ opacity: 0 }} data-testid="kingfisher-caught-fish" />}
      </div>
      <button type="button" className="kingfisher-rest-action" data-kingfisher-control="flight" aria-label="Let kingfisher rest" title="Let kingfisher rest" onClick={() => { restRequested.current = true; }} />
    </div>
    {pool && <div ref={water} className={`kingfisher-water kingfisher-water-${pool}`} data-testid="kingfisher-water" data-state={pool} aria-hidden="true">
      <span /><span />
      {pool === "swim" && <img src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-swimming-fish" data-testid="kingfisher-fish" />}
    </div>}
    <div ref={name} className={`kingfisher-label ${label ? "kingfisher-label-shown" : ""}`} data-testid="kingfisher-label">{label}</div>
  </>;
}
