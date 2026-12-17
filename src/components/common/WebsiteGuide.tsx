import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export const GUIDE_IDLE_MS = 15_000;
/** How long the kingfisher keeps its beak on one icon. */
export const GUIDE_HOVER_MS = 2_000;
/** How long a caught fish stays in the beak before it is swallowed. */
export const GUIDE_FISH_MS = 1_000;
const BIRD = 148;
export const KINGFISHER_POSE_COUNT = 4;
const HD_POSES: Record<string, string> = {
  "breach": "/__l5e/assets-v1/1aa1fa94-31e4-4b58-9865-f4f40e6b8d71/hd-breach-final.webp",
  "call": "/__l5e/assets-v1/35be4855-bb80-45ff-8147-0baddf982eaa/hd-call-final.webp",
  "flip": "/__l5e/assets-v1/d3d88798-cd63-4d21-8bfe-2e9ae421b1e1/hd-flip-final.webp",
  "gulp": "/__l5e/assets-v1/d7573ef1-c376-4010-8d9a-09b3adfea221/hd-gulp-final.webp",
  "head-lock": "/__l5e/assets-v1/2e434434-23c6-48dc-8dad-a71513dd9a4d/hd-head-lock-final.webp",
  "hover-strike": "/__l5e/assets-v1/41279160-fa5b-46b0-bc0d-77fa88e401d3/hd-hover-strike-final.webp",
  "landing": "/__l5e/assets-v1/48727a1d-d418-47a9-b0cb-3c617726a0da/hd-landing-final.webp",
  "launch": "/__l5e/assets-v1/b7a36212-4ca5-49b7-8d59-ec4c61c40303/hd-launch-final.webp",
  "plunge": "/__l5e/assets-v1/29df38c5-d235-45ae-848a-b2c9f86da9d5/hd-plunge-final.webp",
  "preen": "/__l5e/assets-v1/3cd19f45-6393-40e3-98c9-ac4ac764e008/hd-preen-final.webp",
  "profile": "/__l5e/assets-v1/e6a1d6f2-d8a9-46f7-b3da-2e2bb27a66c2/hd-profile-final.webp",
  "rear": "/__l5e/assets-v1/58dad0c3-43f1-4afb-9b73-5365bffc5307/hd-rear-final.webp",
  "roost": "/__l5e/assets-v1/2045a557-7dc5-4975-9b78-89fb3c64ba2a/hd-roost-final.webp",
  "scan": "/__l5e/assets-v1/442273ea-61cf-4d0a-8987-a4736b5682d9/hd-scan-final.webp",
  "shake": "/__l5e/assets-v1/99cc2f50-6bfd-4d04-af09-6c6af9db5c26/hd-shake-final.webp",
  "skim": "/__l5e/assets-v1/5be38acc-6245-4894-a1fb-ba2d0e7ae21b/hd-skim-final.webp",
  "spread": "/__l5e/assets-v1/f4327ad6-186f-4b93-aaf0-2c53ed3dffa0/hd-spread-final.webp",
  "trophy": "/__l5e/assets-v1/726a5e46-2567-4260-bec5-262ee51855f0/hd-trophy-final.webp",
};
export const KINGFISHER_HD_POSES = Object.keys(HD_POSES);
const HD_BILL: Record<string, [number, number]> = {"trophy": [140.0, 27.1], "flip": [131.2, 11.8], "gulp": [126.9, 10.2], "plunge": [139.4, 118.4]};
const PERCH_SEQUENCE = ["scan", "head-lock", "profile", "rear", "roost", "preen", "call"];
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

/** Every goal is a place on the whole page (document coordinates), not only the visible window. */
type Goal =
  | { kind: "icon"; element: HTMLElement; label: string; still: boolean }
  | { kind: "point"; x: number; y: number; radius: number; pace?: number; gain?: number; agility?: number; face?: number; hold?: number; still?: boolean; plunge?: boolean; perch?: boolean; action?: string; exit?: boolean; begin?: () => void; then?: () => void };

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

/** A non-modal flying guide: no card, backdrop, highlight, focus capture, speech or clicks. */
export default function WebsiteGuide() {
  const { pathname } = useLocation();
  const [active, setActive] = useState(false);
  useEffect(() => { Object.values(HD_POSES).forEach(src => { const image = new Image(); image.src = src; }); }, []);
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
    // The bird scrolls the page itself while flying, so scroll alone is not a visitor action then.
    const activity = (event: Event) => {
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
    if (!active) { setLabel(null); setFish(false); setPool(null); return; }
    const element = bird.current;
    const body = element?.firstElementChild as HTMLElement | null;
    const wings = body?.firstElementChild as HTMLElement | null;
    if (!element || !body) return;
    const page = document.documentElement;
    const limit = () => Math.max(0, page.scrollHeight - innerHeight);
    const random = (from: number, to: number) => from + Math.random() * (to - from);
    const start = window.scrollY;
    // One journey over the whole page: downwards, or back up when the visitor is already at the bottom.
    const heading = limit() > innerHeight * .5 && limit() - start < innerHeight * .5 ? -1 : 1;
    const p = { x: innerWidth * .1, y: start - BIRD - 20 };
    const v = { x: 130, y: 170 };
    const spot = { x: 0, y: 0 };
    const visited = new Set<string>();
    const queue: Goal[] = [];
    let frame = 0, last = 0, flip = 1, tilt = 0, hover = 0, swallow = 0, splash = 0, direction = 1, side = -1, beat = "", wingPhase = 0, bank = 0, launch = 0, wet = 0;
    let camera = start, route = start + innerHeight * (heading > 0 ? .3 : .5), afterIcon = false, ending = false, settled = true, excursion = false;
    // A quiet upper-edge perch before the single whole-page journey.
    const header = document.querySelector("header")?.getBoundingClientRect();
    queue.push({ kind: "point", x: Math.max(8, Math.min(innerWidth - BIRD - 8, innerWidth * .25)), y: start + Math.max(120, Math.min(innerHeight * .35, header?.bottom ?? 180)) - 113, radius: 5, pace: 300, gain: 4, agility: 5, face: 1, still: true, perch: true, hold: 5.6 });
    const first = route;
    const dives = limit() > innerHeight * 2.5 ? [random(.22, .36), random(.62, .78)] : [random(.3, .6)];

    const stop = (again: boolean) => { flying.current = false; setActive(false); if (again) restart.current(); };
    const nextIcon = (): Extract<Goal, { kind: "icon" }> | undefined => {
      const top = window.scrollY;
      return stops
        .filter(item => !visited.has(item.label))
        .map(item => ({ item, found: shown(item.selector) }))
        .filter(entry => entry.found)
        .map(({ item, found }) => {
          const r = iconOf(found!).getBoundingClientRect();
          const still = pinned(found!);
          // Icons that scroll with the page come first, before they pass out of view.
          const far = Math.hypot(r.left - p.x, r.top + top - p.y) + (still ? 100_000 : 0);
          return { far, goal: { kind: "icon" as const, element: found!, label: item.label, still } };
        })
        .sort((a, b) => a.far - b.far)[0]?.goal;
    };
    // Real behaviour: hover above the water, plunge beak-first, come up with the fish and fly on.
    const dive = () => {
      const top = window.scrollY;
      const face = p.x + BIRD / 2 < innerWidth / 2 ? 1 : -1;
      spot.x = Math.max(70, Math.min(innerWidth - 70, p.x + BIRD / 2 + face * innerWidth * .22));
      spot.y = top + innerHeight * (heading > 0 ? .8 : .7);
      const x = spot.x - beakX(face), y = spot.y - BEAK_Y;
      queue.push(
        { kind: "point", x, y: y - Math.min(190, innerHeight * .4), radius: 22, gain: 3, face, hold: 1.1, still: true, begin: () => setPool("swim") },
        { kind: "point", x, y, radius: 18, pace: 1400, gain: 14, agility: 12, face, still: true, plunge: true, then: () => { setFish(true); swallow = GUIDE_FISH_MS / 1000; setPool("splash"); splash = .9; wet = 2.5; } },
        { kind: "point", x: x + face * 80, y: y - Math.min(170, innerHeight * .35), radius: 60, pace: 520, agility: 5, face, still: true, action: "breach" },
        { kind: "point", x: x + face * 80, y: y - Math.min(170, innerHeight * .35), radius: 15, gain: 4, agility: 5, face, still: true, hold: .7, action: "shake" },
        { kind: "point", x: Math.max(8, Math.min(innerWidth - BIRD - 8, x + face * 180)), y: y - 50, radius: 35, pace: 580, agility: 4, face, still: true, action: "skim" },
      );
      if (!excursion && innerWidth > 360) {
        excursion = true;
        // An uninterrupted curved excursion beyond the edge and back, not a new sprite or restart.
        const edge = face > 0 ? innerWidth + 30 : -BIRD - 30;
        queue.push(
          { kind: "point", x: edge, y: y - 100, radius: 36, pace: 380, agility: 2, face, still: true },
          { kind: "point", x: Math.max(12, Math.min(innerWidth - BIRD - 12, x)), y: y - 220, radius: 65, pace: 380, agility: 2, face: -face, still: true },
        );
      }
    };
    const decide = () => {
      const end = heading > 0 ? limit() + innerHeight * .6 : innerHeight * .25;
      const finished = heading > 0 ? route >= end - 1 : route <= end + 1;
      ending = finished;
      if (!afterIcon || finished) {
        const icon = nextIcon();
        if (icon) { visited.add(icon.label); afterIcon = true; queue.push(icon); return; }
      }
      afterIcon = false;
      const progress = Math.abs(route - first) / Math.max(1, Math.abs(end - first));
      if (dives.length && (progress >= dives[0] || finished)) { dives.shift(); return dive(); }
      if (finished) {
        // Up and away into the sky; the journey is not repeated.
        queue.push({ kind: "point", x: p.x + (flip >= 0 ? 1 : -1) * innerWidth * .6, y: window.scrollY - BIRD - 220, radius: 0, pace: 620, agility: 2.2, exit: true });
        return;
      }
      const step = innerHeight * random(.38, .68);
      route = heading > 0 ? Math.min(end, route + step) : Math.max(end, route - step);
      side = -side;
      const room = Math.max(0, innerWidth - BIRD - 16);
      queue.push({ kind: "point", x: 8 + room * (side > 0 ? random(.62, 1) : random(0, .38)), y: route - BIRD / 2, radius: 90 });
    };

    // The diving bird leans forward, so the catch is judged by where its tilted beak really is.
    const beakDepth = () => p.y + BIRD / 2 + 66 * Math.sin(tilt * Math.PI / 180) - 16 * Math.cos(tilt * Math.PI / 180);

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(.032, (time - last) / 1000) : .016;
      last = time;
      if (launch > 0) launch -= dt;
      if (wet > 0) wet -= dt;
      if (swallow > 0 && (swallow -= dt) <= 0) setFish(false);
      if (splash > 0 && (splash -= dt) <= 0) setPool(null);
      const top = window.scrollY;
      if (Math.abs(camera - top) > 3) camera = top;

      let goalX = p.x, goalY = p.y, pace = 420, gain = 3.5, agility = 3, cruising = false, hovering = false, plunging = false;
      if (!leaving.current && !queue.length) decide();
      const goal = queue[0];
      if (leaving.current) {
        if (splash <= 0) setPool(null);
        direction = flip >= 0 ? 1 : -1; goalX = p.x + direction * 260; goalY = top - BIRD - 220; pace = 900; gain = 6; agility = 5;
        if (p.y - top < -BIRD) return stop(true);
      } else if (goal.kind === "icon") {
        if (!goal.element.isConnected || !onScreen(iconOf(goal.element))) { queue.shift(); hover = 0; setLabel(null); return; }
        const r = iconOf(goal.element).getBoundingClientRect();
        const tipX = r.left + r.width / 2, tipY = r.top + r.height / 2;
        direction = tipX > innerWidth / 2 ? 1 : -1;
        goalX = tipX - beakX(direction);
        goalY = tipY + top - BEAK_Y + (hover > 0 ? Math.sin(time / 260) * 2 : 0);
        gain = 2.6; agility = 4; hovering = hover > 0;
      } else {
        if (goal.begin) { goal.begin(); goal.begin = undefined; }
        goalX = goal.x; goalY = goal.y;
        // A small sighting bob over the water, not a new position or artwork frame.
        if (goal.hold && !goal.perch && goal.action !== "shake" && hover > 0) {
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
      const wantY = (distance ? dy / distance * speed : 0) + (cruising && distance > 140 ? Math.sin(time / 340) * 46 : 0);
      v.x += (wantX - v.x) * Math.min(1, dt * agility);
      v.y += (wantY - v.y) * Math.min(1, dt * agility);
      p.x += v.x * dt; p.y += v.y * dt;

      // The page follows the bird, so it can cover the whole page from top to bottom.
      const most = limit();
      if (!leaving.current && most > 0 && !goal.still) {
        // On the last stretch the page settles fully at its end.
        const wish = ending ? (heading > 0 ? most : 0) : Math.max(0, Math.min(most, p.y + BIRD / 2 - innerHeight * (heading > 0 ? .45 : .55)));
        const target = heading > 0 ? Math.max(camera, wish) : Math.min(camera, wish);
        camera += (target - camera) * Math.min(1, dt * (ending ? 5 : 2.4));
        settled = !ending || Math.abs(target - camera) < 1;
        if (Math.abs(camera - top) > .5) window.scrollTo({ top: camera, behavior: "instant" });
      }
      const view = window.scrollY;
      const screenY = p.y - view;

      flip += (direction - flip) * Math.min(1, dt * 7);
      const spotting = goal?.kind === "point" && Boolean(goal.hold) && !goal.perch && goal.action !== "shake";
      const sighting = spotting && hovering ? (goal.hold! - hover) : 0;
      const targetTilt = spotting && hovering ? 38 + Math.sin(sighting * Math.PI * 4) * 7
        : goal?.kind === "point" && goal.perch && hovering ? 0
        : Math.max(-18, Math.min(plunging ? 78 : 22, v.y * (plunging ? .11 : .045)));
      tilt += (targetTilt - tilt) * Math.min(1, dt * 6);
      element.style.transform = `translate(${p.x.toFixed(1)}px, ${screenY.toFixed(1)}px)`;
      body.style.transform = `scaleX(${flip.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`;
      const perching = goal?.kind === "point" && Boolean(goal.perch) && hovering;
      const climbing = !hovering && !plunging && v.y < -90;
      const turning = !hovering && !plunging && Math.abs(wantX - v.x) > 100;
      const gliding = cruising && !hovering && !plunging && !climbing && !turning && Math.sin(time / 1600) > .65;
      element.dataset.action = swallow > .8 ? "catch" : swallow > 0 ? "swallow" : perching ? "perch" : plunging ? "dive" : spotting ? "spot" : hovering ? "hover" : climbing ? "climb" : turning ? "bank" : gliding ? "glide" : "fly";
      element.dataset.direction = direction > 0 ? "right" : "left";
      const perchElapsed = perching && goal?.kind === "point" ? (goal.hold! - hover) : 0;
      const hdPose = swallow > .92 && goal?.kind === "point" && goal.action === "breach" ? "breach" : swallow > .82 ? "trophy" : swallow > .58 ? "flip" : swallow > 0 ? "gulp"
        : perching ? PERCH_SEQUENCE[Math.min(PERCH_SEQUENCE.length - 1, Math.floor(perchElapsed / (goal.hold! / PERCH_SEQUENCE.length)))]
        : goal?.kind === "point" && goal.perch && distance < 120 ? "landing"
        : plunging ? "plunge" : launch > 0 ? "launch"
        : goal?.kind === "point" && goal.action === "breach" ? "breach"
        : goal?.kind === "point" && goal.action === "skim" ? "skim"
        : goal?.kind === "point" && goal.action === "shake" ? "shake"
        : wet > 0 && swallow <= 0 ? "shake"
        : spotting && hovering ? (Math.floor(sighting / .16) % 3 === 1 ? "hover-strike" : "head-lock")
        : hovering && Math.sin(wingPhase * Math.PI * 2) > .35 ? "hover-strike"
        : gliding ? "skim" : cruising && Math.sin(time / 1900) > .94 ? "spread" : "original";
      element.dataset.hdPose = hdPose;
      element.dataset.sighting = spotting && hovering ? "head-down" : "none";
      if (caughtFish.current && swallow > 0) {
        const [billX, billY] = HD_BILL[hdPose] ?? [140, 58];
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
      // One continuous wing clock: changes of action never restart the stroke or freeze a random frame.
      wingPhase += dt / (hovering ? .32 : climbing ? .38 : .52);
      bank += ((turning ? Math.max(-12, Math.min(12, (wantX - v.x) * .035)) : 0) - bank) * Math.min(1, dt * 4);
      if (wings) {
        // Preserve the original artwork and continuous four-frame wing cycle.
        const pose = perching || plunging ? 2 : gliding ? 0 : Math.floor(wingPhase * KINGFISHER_POSE_COUNT) % KINGFISHER_POSE_COUNT;
        const framePosition = `${-pose * BIRD}px 0px`;
        const hd = HD_POSES[hdPose];
        const image = hd ? `url("${hd}")` : "";
        if (wings.style.backgroundImage !== image) wings.style.backgroundImage = image;
        wings.style.backgroundSize = hd ? "148px 148px" : "";
        const position = hd ? "0px 0px" : framePosition;
        if (position !== beat) { beat = position; wings.style.backgroundPosition = position; }
        element.dataset.pose = String(pose);
        // Tiny breaths and feather-shakes; the document position never jumps between poses.
        const shake = hdPose === "shake" ? Math.sin(time / 28) * 3 : hdPose === "plunge" ? -32 : hdPose === "head-lock" ? -tilt : 0;
        wings.style.transform = `rotate(${shake.toFixed(2)}deg) skewY(${bank.toFixed(2)}deg) scaleY(${(plunging ? .84 : perching ? .98 + Math.sin(time / 380) * .008 : 1).toFixed(3)})`;
      }
      if (water.current) water.current.style.transform = `translate(${(spot.x - 60).toFixed(1)}px, ${(spot.y - view - 22).toFixed(1)}px)`;
      if (name.current) {
        const half = name.current.offsetWidth / 2 + 8;
        const below = screenY + BIRD - 22;
        name.current.style.left = `${Math.max(half, Math.min(innerWidth - half, p.x + BIRD / 2))}px`;
        name.current.style.top = `${below > innerHeight - 34 ? screenY - 6 : below}px`;
      }
      if (leaving.current) return;

      if (goal.kind === "icon") {
        if (hover === 0 && distance < 26) { hover = GUIDE_HOVER_MS / 1000; setLabel(goal.label); }
        else if (hover > 0 && (hover -= dt) <= 0) {
          queue.shift(); hover = 0; setLabel(null);
          // Alight briefly on the upper edge after introducing the icon; never click or add drawn feet.
          const r = iconOf(goal.element).getBoundingClientRect();
          const tipX = r.left + r.width / 2;
          if (!goal.still && r.top > 130) queue.unshift({ kind: "point", x: Math.max(8, Math.min(innerWidth - BIRD - 8, tipX - 74)), y: r.top + top - 113, radius: 5, pace: 260, gain: 4, agility: 5, face: direction, still: true, perch: true, hold: 1.4 });
        }
      } else if (goal.exit) {
        if (screenY < -BIRD && settled) return stop(false);
      } else if (hover > 0) {
        if ((hover -= dt) <= 0) { if (goal.perch) launch = .8; hover = 0; queue.shift(); }
      } else if (goal.plunge ? beakDepth() >= spot.y - 4 || distance < 6 : distance < goal.radius) {
        if (goal.hold) hover = goal.hold;
        else { goal.then?.(); queue.shift(); }
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  if (!active) return null;
  return <>
    <div ref={bird} className="kingfisher-flight" data-testid="flying-kingfisher" data-pose-count={KINGFISHER_POSE_COUNT} aria-hidden="true">
      <div className="kingfisher-body">
        <div className="kingfisher-wingbeat" />
        {fish && <img ref={caughtFish} src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-caught-fish" data-testid="kingfisher-caught-fish" />}
      </div>
    </div>
    {pool && <div ref={water} className={`kingfisher-water kingfisher-water-${pool}`} data-testid="kingfisher-water" data-state={pool} aria-hidden="true">
      <span /><span />
      {pool === "swim" && <img src="/website-guide/minnow.webp" alt="" className="kingfisher-fish kingfisher-swimming-fish" data-testid="kingfisher-fish" />}
    </div>}
    <div ref={name} className={`kingfisher-label ${label ? "kingfisher-label-shown" : ""}`} data-testid="kingfisher-label">{label}</div>
  </>;
}
