import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { animationPose, atlasPosition, restingPose, steadyKingfisherHover, KINGFISHER_ATLAS_URL, KINGFISHER_FLIGHT_FRAME_MS, KINGFISHER_RESTING_ATLAS_URL, type KingfisherState } from "./kingfisherAnimation";

export const GUIDE_IDLE_MS = 15_000;
/** How long the kingfisher keeps its beak on one icon. */
export const GUIDE_HOVER_MS = 2_000;
const ART_SIZE = 148;
export const kingfisherSize = (width: number) => width < 640 ? 72 : width < 1024 ? 92 : 112;
/** One body, one tail and two feet in every picture; only the wings change. */
export const KINGFISHER_POSE_COUNT = 8;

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
  | { kind: "point"; x: number; y: number; radius: number; pace?: number; gain?: number; agility?: number; still?: boolean; action?: string };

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
  useEffect(() => { [KINGFISHER_ATLAS_URL, KINGFISHER_RESTING_ATLAS_URL].forEach(src => { const image = new Image(); image.src = src; }); }, []);
  const [label, setLabel] = useState<string | null>(null);
  const bird = useRef<HTMLDivElement>(null);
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
    if (!active) { setLanding(false); setLabel(null); return; }
    const element = bird.current;
    const body = element?.firstElementChild as HTMLElement | null;
    const wings = body?.firstElementChild as HTMLElement | null;
    if (!element || !body) return;
    const BIRD = size, scale = size / ART_SIZE;
    const beakX = (direction: number) => (74 + 66 * direction) * scale;
    const BEAK_Y = 58 * scale;
    const page = document.documentElement;
    const limit = () => Math.max(0, page.scrollHeight - innerHeight);
    const start = window.scrollY;
    const p = { x: 12, y: start + innerHeight - 92 - BIRD };
    const launchY = p.y;
    let launched = 0, animationState: KingfisherState = "TAKEOFF", stateTime = 0, turnTime = 0, lastDirection = 1, turnDirection = 1;
    const v = { x: 0, y: 0 };
    const visited = new Set<string>();
    const queue: Goal[] = [];
    let frame = 0, last = 0, flip = 1, tilt = 0, hover = 0, direction = 1, beat = "", wingPhase = 0;
    let wingRate = 4.5, glideRemaining = 0, poweredStrokes = 0, glideReady = false;
    let camera = start;
    let landingScale = scale, restDwell = 0, lastBreath = -20, lastRow = -1;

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
    // Introduce every landmark once, then fly straight to the resting ring. No fishing.
    const decide = () => {
      const icon = nextIcon();
      if (!icon) { restRequested.current = true; return; }
      // A small edge bank between completed rows, never during an introduction.
      if (lastRow >= 0 && icon.row !== lastRow && visited.size >= 4) {
        const right = icon.face < 0;
        const y = Math.max(window.scrollY + 90, Math.min(window.scrollY + innerHeight - BIRD - 90, p.y));
        queue.push({ kind: "point", x: right ? innerWidth - BIRD + 28 : -28, y, radius: 8, pace: 340, gain: 4, agility: 4, still: true, action: "edge-sweep" });
      }
      lastRow = icon.row;
      visited.add(icon.label); queue.push(icon);
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(.032, (time - last) / 1000) : .016;
      last = time;
      const top = window.scrollY;
      if (Math.abs(camera - top) > 3) camera = top;

      let goalX = p.x, goalY = p.y, pace = 420, gain = 3.5, agility = 3, cruising = false, hovering = false, perching = false;
      if (!leaving.current && !restRequested.current && !queue.length) decide();
      const takingOff = launched < 1.12 && !leaving.current && !restRequested.current;
      launched += dt;
      const goal = queue[0];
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
      } else if (leaving.current || !goal) {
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
        goalX = goal.x; goalY = goal.y;
        pace = goal.pace ?? pace; gain = goal.gain ?? gain; agility = goal.agility ?? agility;
        direction = goalX - p.x > 24 ? 1 : goalX - p.x < -24 ? -1 : direction;
        cruising = !goal.still;
      }

      // Steering, not teleporting: the bird turns and slows the way a flying bird does.
      const dx = goalX - p.x, dy = goalY - p.y, distance = Math.hypot(dx, dy);
      const speed = Math.min(pace, distance * gain);
      const wantX = distance ? dx / distance * speed : 0;
      const wantY = distance ? dy / distance * speed : 0;
      v.x += (wantX - v.x) * Math.min(1, dt * agility);
      v.y += (wantY - v.y) * Math.min(1, dt * agility);
      p.x += v.x * dt; p.y += v.y * dt;
      const steadyHover = steadyKingfisherHover(p, v, { x: goalX, y: goalY }, hovering && goal?.kind === "icon" && !perching);

      // The page follows the bird, so it can cover the whole page from top to bottom.
      const most = limit();
      if (!leaving.current && !restRequested.current && goal && most > 0 && !goal.still) {
        const wish = goal.kind === "icon" ? goal.cameraTop : Math.max(0, Math.min(most, p.y + BIRD / 2 - innerHeight * .45));
        // Never scroll ahead of the bird toward a distant icon. Keep the whole bird
        // inside a safe band while approaching, then settle the camera for its row.
        const margin = Math.min(90, innerHeight * .12);
        const safeLow = Math.max(0, p.y + BIRD + margin - innerHeight);
        const safeHigh = Math.max(0, p.y - margin);
        const target = Math.max(0, Math.min(most, Math.max(safeLow, Math.min(safeHigh, wish))));
        camera += (target - camera) * Math.min(1, dt * 2.4);
        camera = Math.max(0, Math.min(most, Math.max(safeLow, Math.min(safeHigh, camera))));
        if (Math.abs(camera - top) > .5) window.scrollTo({ top: camera, behavior: "instant" });
      }
      const view = window.scrollY;
      const screenY = p.y - view;

      // Facing changes only once per turn, never on each wingbeat.
      if (!restRequested.current && !takingOff && direction !== lastDirection) {
        turnTime = .52; turnDirection = direction; lastDirection = direction;
      }
      turnTime = Math.max(0, turnTime - dt);
      flip = turnTime > .26 ? -turnDirection : direction;
      // The body stays level: only a slight, slow lean on long climbs and descents.
      const targetTilt = restRequested.current || perching || steadyHover || hovering ? 0 : Math.max(-8, Math.min(8, v.y * .008));
      tilt += (targetTilt - tilt) * Math.min(1, dt * 3);
      if (steadyHover) tilt = 0;
      element.dataset.hoverLocked = String(steadyHover);
      element.style.transform = `translate(${p.x.toFixed(1)}px, ${screenY.toFixed(1)}px)`;
      const facingScale = flip < 0 ? -1 : 1;
      body.style.transform = `translate(${BIRD / 2}px, ${BIRD / 2}px) scale(${landingScale}) scaleX(${facingScale}) rotate(${tilt.toFixed(1)}deg) translate(-74px, -74px)`;
      const climbing = !hovering && v.y < -90;
      const turning = !hovering && (turnTime > 0 || Math.abs(wantX - v.x) > 100);
      const canGlide = cruising && !hovering && !climbing && !turning && distance > 180;
      if (!canGlide) { glideRemaining = 0; glideReady = false; poweredStrokes = 0; }
      const gliding = canGlide && glideRemaining > 0;
      const landed = restRequested.current && (restDwell > 0 || Math.hypot(goalX - p.x, goalY - p.y) < BIRD);
      element.dataset.action = restRequested.current ? "landing" : perching ? "perch" : hovering ? "hover" : goal?.kind === "point" && goal.action === "edge-sweep" ? "edge-sweep" : climbing ? "climb" : turning ? "bank" : gliding ? "glide" : "fly";
      element.dataset.sequenceStage = restRequested.current ? "LAND" : "TOUR";
      element.dataset.direction = direction > 0 ? "right" : "left";
      element.dataset.goal = goal?.kind ?? "rest";
      element.dataset.tourRow = goal?.kind === "icon" ? String(goal.row) : "";
      element.dataset.tourProgress = `${visited.size}/${total}`;
      element.dataset.feet = landed || perching ? "gripping" : "two";
      // Both wings keep one continuous clock, with a brief glide only after a completed stroke.
      const rate = hovering ? 6.2 : climbing || turning ? 5.6 : 4.5;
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
      element.dataset.wingMode = perching ? "folded" : gliding ? "glide" : hovering ? "hover-beat" : climbing ? "climb-beat" : turning ? "turn-beat" : "cruise-beat";
      element.dataset.wingRate = wingRate.toFixed(2);
      const nextState: KingfisherState = restRequested.current || perching ? "LANDING" : takingOff ? "TAKEOFF" : hovering ? "HOVERING" : turnTime > 0 ? turnDirection < 0 ? "TURNING_LEFT" : "TURNING_RIGHT" : "FLYING";
      if (nextState !== animationState) { animationState = nextState; stateTime = 0; }
      else stateTime += dt * 1000;
      element.dataset.animationState = animationState;
      if (wings) {
        const landingProgress = perching ? (goal?.kind === "icon" ? (goal.perchedFor ?? 0) * 1000 : 0) : Math.max(0, 1 - distance / (BIRD * 2)) * 500 + restDwell * 1000;
        // Turning keeps the same wingbeat clock, so the body never changes picture mid-turn.
        const selectedPose = animationState === "LANDING" && !perching && distance > BIRD * 2 || animationState.startsWith("TURNING") ? animationPose("FLYING", time)
          : animationPose(animationState, animationState === "LANDING" ? landingProgress : animationState === "TAKEOFF" ? launched * 1000 : time, gliding);
        element.dataset.animationPose = selectedPose;
        const position = atlasPosition(selectedPose);
        if (position !== beat) { beat = position; wings.style.backgroundPosition = position; }
        element.dataset.pose = String(Math.floor(time / KINGFISHER_FLIGHT_FRAME_MS) % KINGFISHER_POSE_COUNT);
      }
      if (name.current) {
        const half = name.current.offsetWidth / 2 + 8;
        const below = screenY + BIRD - 22;
        name.current.style.left = `${Math.max(half, Math.min(innerWidth - half, p.x + BIRD / 2))}px`;
        name.current.style.top = `${below > innerHeight - 34 ? screenY - 6 : below}px`;
      }
      if (leaving.current || restRequested.current || takingOff || !goal) return;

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
          if ((hover -= dt) <= 0) { queue.shift(); hover = 0; element.dataset.action = "fly"; setLabel(null); }
        }
      } else if (distance < goal.radius) queue.shift();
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
        <div className="kingfisher-wingbeat" style={{ backgroundImage: `url("${KINGFISHER_ATLAS_URL}")`, backgroundSize: "1480px 888px" }} />
      </div>
      <button type="button" className="kingfisher-rest-action" data-kingfisher-control="flight" aria-label="Let kingfisher rest" title="Let kingfisher rest" onClick={() => { restRequested.current = true; }} />
    </div>
    <div ref={name} className={`kingfisher-label ${label ? "kingfisher-label-shown" : ""}`} data-testid="kingfisher-label">{label}</div>
  </>;
}
