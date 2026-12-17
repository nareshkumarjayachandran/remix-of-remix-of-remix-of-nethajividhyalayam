import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export const GUIDE_IDLE_MS = 30_000;
/** How long the kingfisher keeps its beak on one icon. */
export const GUIDE_HOVER_MS = 2_600;
/** How long a caught fish stays in the beak before it is swallowed. */
export const GUIDE_FISH_MS = 1_000;
const REST_SECONDS = 5;
const BIRD = 148;
const BEAK_Y = 58;
/** Beak tip inside the sprite: 140px when facing right, 8px when facing left. */
const beakX = (direction: number) => 74 + 66 * direction;

const stops = [
  { label: "Website menu", selector: 'button[aria-label="Open menu"]' },
  { label: "Facebook", selector: 'a[href*="facebook.com"]' },
  { label: "X", selector: 'a[href*="x.com/"]' },
  { label: "YouTube", selector: 'a[href*="youtube.com/@"]' },
  { label: "Instagram", selector: 'a[href*="instagram.com"]' },
  { label: "Live Translator", selector: 'a[href="/live-translator"]' },
  { label: "Parents Photo Albums", selector: 'a[href="/parents-gallery"]' },
  { label: "School Calendar", selector: 'a[href="/calendar"]' },
  { label: "Gallery", selector: 'a[href="/gallery"]' },
  { label: "Admissions", selector: 'a[href="/admissions"]' },
  { label: "Nethaji AI Assistant", selector: 'button[aria-label="Open chat"]' },
];

type Leg =
  | { kind: "icon"; element: HTMLElement; label: string }
  | { kind: "fish"; x: number; y: number; direction?: number; shown?: boolean }
  | { kind: "exit"; x: number; direction?: number };

const iconOf = (element: HTMLElement) => element.querySelector<HTMLElement | SVGElement>("svg, img") || element;
function onScreen(element: Element) {
  const r = element.getBoundingClientRect();
  return element.getClientRects().length > 0 && r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
}
function shown(selector: string) {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el => getComputedStyle(el).visibility !== "hidden" && onScreen(iconOf(el)));
}

/** A non-modal flying guide: no card, backdrop, highlight, focus capture, speech or clicks. */
export default function WebsiteGuide() {
  const { pathname } = useLocation();
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [fish, setFish] = useState<{ x: number; y: number } | "caught" | null>(null);
  const bird = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const flying = useRef(false);
  const restart = useRef(() => {});

  useEffect(() => {
    flying.current = false;
    setActive(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      if (document.hidden || reduced.matches) return;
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
    // Looking around with the mouse keeps the bird; any real use of the website sends it away.
    const activity = (event: Event) => {
      if (!flying.current) reset();
      else if (event.type !== "pointermove") leaving.current = true;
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
    if (!active) { setLabel(null); setFish(null); return; }
    const element = bird.current;
    const body = element?.firstElementChild as HTMLElement | null;
    if (!element || !body) return;
    const p = { x: 0, y: 0 };
    const v = { x: 0, y: 0 };
    let frame = 0, last = 0, flip = 1, tilt = 0, index = 0, hover = 0, rest = 0, swallow = 0, direction = 1;
    let legs: Leg[] = [];

    // One unbroken journey: in from the top, icon to icon downwards, a fish on the way, out at the bottom.
    const plan = () => {
      const icons = stops
        .map(stop => ({ kind: "icon" as const, label: stop.label, element: shown(stop.selector) }))
        .filter((leg): leg is Leg & { kind: "icon" } => Boolean(leg.element))
        .sort((a, b) => iconOf(a.element).getBoundingClientRect().top - iconOf(b.element).getBoundingClientRect().top);
      const upper = icons.filter(leg => iconOf(leg.element).getBoundingClientRect().top < innerHeight * .6).length;
      legs = [...icons.slice(0, upper), { kind: "fish", x: innerWidth * .42, y: innerHeight - 64 }, ...icons.slice(upper), { kind: "exit", x: innerWidth * .3 }];
      index = 0; hover = 0;
      p.x = innerWidth * .1; p.y = -BIRD - 20; v.x = 120; v.y = 160;
      element.style.visibility = "visible";
    };
    const next = () => { index += 1; hover = 0; setLabel(null); };
    const stop = () => { flying.current = false; setActive(false); restart.current(); };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(.032, (time - last) / 1000) : .016;
      last = time;
      if (swallow > 0 && (swallow -= dt) <= 0) setFish(null);
      if (rest > 0 && !leaving.current) { if ((rest -= dt) <= 0) plan(); return; }
      if (rest > 0) return stop();

      const leg = legs[index];
      let goalX = p.x, goalY = p.y, stiffness = 7;
      if (leaving.current) {
        direction = flip >= 0 ? 1 : -1; goalX = p.x + direction * 40; goalY = -BIRD - 120; stiffness = 16;
        if (p.y < -BIRD) return stop();
      } else if (leg.kind === "icon") {
        if (!leg.element.isConnected || !onScreen(iconOf(leg.element))) return next();
        const r = iconOf(leg.element).getBoundingClientRect();
        const tipX = r.left + r.width / 2, tipY = r.top + r.height / 2;
        direction = tipX > innerWidth / 2 ? 1 : -1;
        goalX = tipX - beakX(direction);
        goalY = tipY - BEAK_Y + (hover > 0 ? Math.sin(time / 260) * 2 : 0);
      } else {
        leg.direction ??= leg.x > p.x + BIRD / 2 ? 1 : -1;
        direction = leg.direction;
        goalX = leg.x - beakX(direction);
        goalY = leg.kind === "fish" ? leg.y - BEAK_Y : innerHeight + BIRD + 120;
        if (leg.kind === "fish" && !leg.shown) { leg.shown = true; setFish({ x: leg.x, y: leg.y }); }
      }

      const damping = 2 * Math.sqrt(stiffness);
      v.x += (stiffness * (goalX - p.x) - damping * v.x) * dt;
      v.y += (stiffness * (goalY - p.y) - damping * v.y) * dt;
      p.x += v.x * dt; p.y += v.y * dt;
      flip += (direction - flip) * Math.min(1, dt * 7);
      tilt += (Math.max(-16, Math.min(20, v.y * .035)) - tilt) * Math.min(1, dt * 6);
      element.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      body.style.transform = `scaleX(${flip.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`;
      if (name.current) {
        const half = name.current.offsetWidth / 2 + 8;
        const below = p.y + BIRD - 22;
        name.current.style.left = `${Math.max(half, Math.min(innerWidth - half, p.x + BIRD / 2))}px`;
        name.current.style.top = `${below > innerHeight - 34 ? p.y - 6 : below}px`;
      }
      if (leaving.current) return;

      const distance = Math.hypot(goalX - p.x, goalY - p.y);
      if (leg.kind === "icon") {
        if (hover === 0 && distance < 26) { hover = GUIDE_HOVER_MS / 1000; setLabel(leg.label); }
        else if (hover > 0 && (hover -= dt) <= 0) next();
      } else if (leg.kind === "fish") {
        if (distance < 16) { setFish("caught"); swallow = GUIDE_FISH_MS / 1000; next(); }
      } else if (p.y > innerHeight + BIRD) {
        element.style.visibility = "hidden"; rest = REST_SECONDS;
      }
    };
    plan();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  if (!active) return null;
  return <>
    <div ref={bird} className="kingfisher-flight" data-testid="flying-kingfisher" aria-hidden="true">
      <div className="kingfisher-body">
        <div className="kingfisher-wingbeat" />
        {fish === "caught" && <img src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-caught-fish" data-testid="kingfisher-caught-fish" />}
      </div>
    </div>
    {fish && fish !== "caught" && <img src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-play-fish" data-testid="kingfisher-fish" style={{ left: fish.x - 17, top: fish.y - 9 }} aria-hidden="true" />}
    <div ref={name} className={`kingfisher-label ${label ? "kingfisher-label-shown" : ""}`} data-testid="kingfisher-label">{label}</div>
  </>;
}
