import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import { KINGFISHER_ATLAS_URL, atlasPosition } from "./kingfisherAnimation";
import { V3_ASSETS, V3_IDLE_MS, sequenceFrame, spritePosition, smoothFlight, visibleFeature, pondVisible, takeoffPose, actionPose, KINGFISHER_ACTION_RANGES, SWALLOW_STAGES, carryDuration, introductionTarget, safePerch, FLIGHT_BEAK, type V3Sequence, type V3State } from "./kingfisherV3";

export const GUIDE_IDLE_MS = V3_IDLE_MS;
export const GUIDE_HOVER_MS = 2000;
export const GUIDE_FISH_MS = 640;
export const KINGFISHER_POSE_COUNT = 20;
export const kingfisherSize = (width: number) => width < 640 ? 72 : width < 1024 ? 92 : 112;
const iconOf = (el: HTMLElement) => el.querySelector<HTMLElement | SVGElement>("svg, img") || el;
const stops = [
  ["Website menu", 'button[aria-label="Open menu"]'],
  ["Facebook", 'a[href*="facebook.com"]:not([href*="sharer"])'],
  ["YouTube", 'a[href*="youtube.com/@"]'], ["Instagram", 'a[href*="instagram.com"]'],
  ["X", 'a[href*="x.com/"]'], ["Live Translator", 'a[href="/live-translator"]'],
  ["Parents Photo Gallery", 'a[href="/parents-gallery"]'], ["School Calendar", 'a[href="/calendar"]'],
  ["Admissions", 'a[href="/admissions"]'], ["Gallery", 'a[href="/gallery"]'],
  ["Nethaji AI Assistant", 'button[aria-label="Open chat"]'],
] as const;
export function collectKingfisherIcons() {
  const entries: {label: string; element: HTMLElement}[] = [];
  const used = new Set<string>();
  const available = (el: HTMLElement) => {
    if (el.closest('[hidden], [aria-hidden="true"], [role="dialog"], form, [data-kingfisher-control], video, audio, [data-testid="flying-kingfisher"]')) return false;
    if (el.matches('button:disabled, [aria-disabled="true"]') || el.closest('[class*="video-player"]')) return false;
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") return false;
    }
    return visibleFeature(iconOf(el).getBoundingClientRect(), innerWidth, innerHeight);
  };
  const add = (el: HTMLElement, label: string) => {
    if (used.has(label) || !available(el)) return;
    used.add(label); entries.push({label, element: el});
  };
  for (const [label, selector] of stops) {
    const el = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(available);
    if (el) add(el, label);
  }
  for (const el of document.querySelectorAll<HTMLElement>('a[href], button')) {
    const label = (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").replace(/\s+/g, " ").trim();
    if (label && label.length <= 48 && !entries.some(e => e.element === el)) add(el, label);
  }
  return entries;
}
export function orderKingfisherRows<T extends {x: number; y: number}>(items: T[], tolerance = 64) {
  const rows: {y: number; items: T[]}[] = [];
  for (const item of [...items].sort((a,b) => a.y - b.y)) {
    const row = rows[rows.length - 1];
    if (!row || item.y - row.y > tolerance) rows.push({y: item.y, items: [item]});
    else row.items.push(item);
  }
  return rows.flatMap((row, index) => row.items.sort((a,b) => index % 2 ? b.x - a.x : a.x - b.x).map(item => ({...item, row: index})));
}
const loaded = new Set<string>();
// Keep decoded sheets referenced so a picture switch never paints an empty frame while the browser re-decodes.
const retained: HTMLImageElement[] = [];
const retain = (image: HTMLImageElement) => { retained.push(image); void image.decode?.().catch(() => {}); };
const loading = new Map<string, Promise<void>>();
let atlasReady: Promise<void> | undefined;
function preloadAtlas() {
  return atlasReady ??= new Promise<void>((resolve,reject) => {
    const image = new Image(); image.onload=()=>{retain(image);resolve();};
    image.onerror=()=>{atlasReady=undefined;reject(new Error("Kingfisher takeoff artwork unavailable"));};
    image.src=KINGFISHER_ATLAS_URL;
  });
}
function preload(sequence: V3Sequence) {
  if (loaded.has(sequence)) return Promise.resolve();
  if (loading.has(sequence)) return loading.get(sequence)!;
  const promise = new Promise<void>((resolve, reject) => {
    const image = new Image(); image.onload = () => { retain(image); loaded.add(sequence); resolve(); };
    image.onerror = () => { loading.delete(sequence); reject(new Error(`Kingfisher artwork unavailable: ${sequence}`)); };
    image.src = V3_ASSETS[sequence].url;
  });
  loading.set(sequence, promise); return promise;
}
type Point = {x: number; y: number};

/** One elapsed-time clock. Never scroll, activate a feature or reveal hidden content. */
export default function WebsiteGuide() {
  const {pathname} = useLocation();
  const [active, setActive] = useState(false);
  const [size, setSize] = useState(() => kingfisherSize(innerWidth));
  const art = useRef<HTMLSpanElement>(null), bird = useRef<HTMLDivElement>(null);
  const previousArt = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLButtonElement>(null), label = useRef<HTMLDivElement>(null);
  const pond = useRef<HTMLDivElement>(null), effect = useRef<HTMLSpanElement>(null), bubbles = useRef<HTMLSpanElement>(null);
  const wake = useRef(() => {}), rest = useRef(() => {});
  useEffect(() => {
    const resize = () => setSize(kingfisherSize(innerWidth));
    addEventListener("resize", resize); return () => removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    let disposed = false, raf = 0, timer: ReturnType<typeof setTimeout> | undefined;
    let state: V3State = "REST", began = performance.now(), duration = 0;
    let position: Point = {x: 0, y: 0}, from = {...position}, to = {...position};
    let direction = 1, flightEpoch = 0, turnAt = -1000, restedAt = began;
    let drawingKey = "", blendAt = -1000;
    let pendingFishing = true, manualPark = false, explicitPark = false, lastActivity = performance.now(), generation = 0;
    let completed = new Set<string>(), tour: ReturnType<typeof orderKingfisherRows<{label: string; element: HTMLElement; x: number; y: number}>> = [];
    let current: typeof tour[number] | undefined, introduced = 0, lastPerch = -20000;
    let lastRow = -1, edgeReturning = false, scoutStep = 0, scouted = false, freeExitDone = false;
    let waterline = 0, pondX = 0, waterAt = -10000, waterKind: "impact" | "exit" = "impact";
    let courteous = false, phaseAfterSwallow = false, huntWaitingSince = 0, restartQueued = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let perch: HTMLElement | undefined;
    const home = (): Point => {
      const suitable = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return el.isConnected && !el.closest('[aria-roledescription="carousel"], [class*="carousel"], [class*="Carousel"]') && visibleFeature(r,innerWidth,innerHeight) && r.width >= 28 &&
          r.top >= size * .9 && r.left+r.width/2 >= size/2 && r.left+r.width/2 <= innerWidth-size/2;
      };
      if (!perch || !suitable(perch)) {
        perch = collectKingfisherIcons().map(item=>item.element).filter(suitable)
          .sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0];
      }
      if (perch) {
        const r=perch.getBoundingClientRect();
        // The registered feet sit on the button's upper edge, never on its clickable centre.
        return {x:r.left+r.width/2,y:r.top-size*.315};
      }
      return {x:size*.65,y:innerHeight-size*.65};
    };
    position = home();
    const busy = () => document.hidden || Boolean(document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) ||
      Array.from(document.querySelectorAll<HTMLMediaElement>("video[controls], audio")).some(el => !el.paused && !el.ended) ||
      Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], button[aria-label="Close menu"], input#school-chat-message')).some(el => visibleFeature(el.getBoundingClientRect(),innerWidth,innerHeight));
    const clearLabel = () => { if (label.current) { label.current.textContent = ""; label.current.classList.remove("kingfisher-label-shown"); } };
    const transition = (next: V3State, now: number, ms: number, target = position) => {
      state = next; began = now; duration = ms; from = {...position}; to = {...target};
      if (next !== "HOVER_LABEL" && next !== "PERCH_PAUSE") clearLabel();
      if (["RETURN_HOME", "COURTESY_RETURN"].includes(next)) { current = undefined; if (pond.current) pond.current.hidden = true; }
      if (next === "REST") {
        setActive(false); courteous = false; position = home(); restedAt = now;
        if (!manualPark) schedule();
      }
    };
    const journey = (next: V3State, now: number, target: Point, minimum = 700) => {
      const dx = target.x - position.x;
      const previousDirection = direction;
      if (Math.abs(dx) > 24) direction = dx > 0 ? 1 : -1;
      if (direction !== previousDirection) turnAt = now;
      transition(next,now,Math.max(minimum,Math.min(4500,Math.hypot(dx,target.y-position.y)/220*1000)),target);
    };
    const finish = (now: number, courtesy = false) => {
      courteous = courtesy; journey(courtesy ? "COURTESY_RETURN" : "RETURN_HOME", now, home());
    };
    const targetFor = (item: typeof tour[number]) => {
      const r = iconOf(item.element).getBoundingClientRect();
      return introductionTarget(r,size,innerWidth,innerHeight);
    };
    const next = (now: number) => {
      while (tour.length) {
        const item = tour.shift()!;
        if (!item.element.isConnected || !visibleFeature(iconOf(item.element).getBoundingClientRect(),innerWidth,innerHeight) || !targetFor(item).fits) continue;
        current = item;
        if (lastRow >= 0 && item.row !== lastRow && introduced >= 4) {
          lastRow = item.row; edgeReturning = false;
          const right = position.x > innerWidth / 2;
          journey("EDGE_SWEEP",now,{x:right ? innerWidth + size*.75 : -size*.75,y:Math.max(size,Math.min(innerHeight-size,position.y))},950);
        } else { lastRow = item.row; journey("TOUR_FLY",now,targetFor(item)); }
        return;
      }
      current = undefined;
      waterline = Math.max(innerHeight,document.documentElement.scrollHeight) - 54 - scrollY;
      if (pendingFishing && pondVisible(waterline,innerWidth,innerHeight)) {
        (["hunting","fishing","fish-carry","midair-swallow","impact","exit"] as V3Sequence[]).forEach(s => { void preload(s).catch(() => {}); });
        pondX = innerWidth*.55;
        if (pond.current) { pond.current.hidden = false; pond.current.style.left = `${pondX-70}px`; pond.current.style.top = `${waterline-22}px`; }
        journey("POND_SCOUT",now,{x: pondX-size*.25, y: waterline-Math.min(180,innerHeight*.25)});
      } else if (!introduced && !scouted) {
        scouted = true; scoutStep = 0;
        journey("SCOUT",now,{x:innerWidth*.75,y:Math.max(size,Math.min(innerHeight-size,innerHeight*.35))},1200);
      } else if (!freeExitDone) {
        freeExitDone = true; edgeReturning = false;
        journey("EDGE_SWEEP",now,{x:position.x>innerWidth/2?innerWidth+size*.75:-size*.75,y:Math.max(size,Math.min(innerHeight-size,position.y))},950);
      } else finish(now);
    };
    const start = async (explicit: boolean) => {
      if (state !== "REST" || busy() || reduced.matches) return;
      if (timer) clearTimeout(timer);
      const token = ++generation; restartQueued = false;
      try {
        await Promise.all([preloadAtlas(),preload("flight"),preload("idle"),preload("settle-to-rest"),preload("turn-left"),preload("turn-right")]);
        if (disposed || token !== generation || busy() || (!explicit && performance.now()-lastActivity<GUIDE_IDLE_MS)) return;
        if (explicit) { completed = new Set(); pendingFishing = true; }
        manualPark = false; explicitPark = false; courteous = false; phaseAfterSwallow = false;
        introduced = 0; lastRow = -1; scouted = false; scoutStep = 0; freeExitDone = false;
        tour = orderKingfisherRows(collectKingfisherIcons().filter(e => !completed.has(e.label)).map(e => {
          const r = iconOf(e.element).getBoundingClientRect(); return {...e,x:r.left+r.width/2,y:r.top};
        }));
        position = home(); setActive(true); flightEpoch = performance.now();
        transition("WAKE",performance.now(),600);
        const secondary: V3Sequence[] = ["resting"];
        secondary.forEach(s => { void preload(s).catch(() => {}); });
      } catch { schedule(); }
    };
    function schedule() {
      if (timer) clearTimeout(timer);
      if (disposed || manualPark || document.hidden || reduced.matches) return;
      const remaining = Math.max(0,GUIDE_IDLE_MS-(performance.now()-lastActivity));
      timer = setTimeout(() => { if (busy()) { lastActivity=performance.now(); schedule(); } else void start(false); }, remaining || GUIDE_IDLE_MS);
    }
    // Repeated clicks never cancel a takeoff or restart a landing; a click on the landing bird queues the next flight.
    const launchingNow = () => state === "WAKE" || state === "TAKEOFF";
    const returningNow = () => ["RETURN_HOME","COURTESY_RETURN","BRAKE","TOUCHDOWN","SETTLE"].includes(state);
    wake.current = () => { if (state === "REST") void start(true); else if (launchingNow()) return; else if (returningNow()) restartQueued = true; else rest.current(); };
    rest.current = () => {
      if (launchingNow()) return;
      if (returningNow()) { if (["BRAKE","TOUCHDOWN","SETTLE"].includes(state)) restartQueued = true; return; }
      manualPark = true; explicitPark = true; ++generation; if (state !== "REST") finish(performance.now());
    };
    const atHome = (event: Event) => {
      const touch = (event as TouchEvent).touches?.[0], p = touch ?? (event as MouseEvent);
      if (typeof p?.clientX !== "number" || typeof p?.clientY !== "number") return false;
      const h = home(); return Math.hypot(p.clientX-h.x,p.clientY-h.y) < size;
    };
    const activity = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("[data-kingfisher-control]")) return;
      if ((event.type === "pointerdown" || event.type === "touchstart") && atHome(event)) {
        if (launchingNow()) return;
        if (returningNow()) { restartQueued = true; return; }
      }
      lastActivity = performance.now(); if (event.type !== "pointermove") ++generation;
      if (state === "REST") { if (!explicitPark) manualPark = false; schedule(); }
      else if (event.type !== "pointermove" && !["RETURN_HOME","COURTESY_RETURN","BRAKE","TOUCHDOWN","SETTLE"].includes(state)) finish(performance.now(),true);
    };
    const visibility = () => {
      if (document.hidden || reduced.matches) {
        ++generation; if (timer) clearTimeout(timer); cancelAnimationFrame(raf);
        transition("REST",performance.now(),0); clearLabel(); if (pond.current) pond.current.hidden=true;
      } else { lastActivity=performance.now(); raf=requestAnimationFrame(tick); schedule(); }
    };
    const media = (event: Event) => { if (state !== "REST" && event.target instanceof HTMLMediaElement && event.target.matches("video[controls], audio")) finish(performance.now(),true); };
    const events = ["pointermove","pointerdown","keydown","wheel","scroll","touchstart","focusin"];
    events.forEach(e => addEventListener(e,activity,{passive:true,capture:true}));
    document.addEventListener("play",media,true); document.addEventListener("visibilitychange",visibility); reduced.addEventListener("change",visibility);
    void preload("idle").catch(() => {});
    const blend = (key: string) => {
      if (key === drawingKey) return;
      const node = art.current, old = previousArt.current;
      if (node && old && drawingKey) { old.style.cssText = node.style.cssText; blendAt = performance.now(); }
      drawingKey = key;
    };
    function drawAtlas(pose: string) {
      const node = art.current; if (!node) return;
      blend(`atlas:${pose.startsWith("turn-") ? "turn" : pose === "idle-standing" ? "rest" : "takeoff"}`);
      node.style.backgroundImage = `url("${KINGFISHER_ATLAS_URL}")`;
      node.style.backgroundSize = "1480px 888px"; node.style.backgroundPosition = atlasPosition(pose);
      node.dataset.sequence = "calibrated-atlas"; node.dataset.pose = pose;
    }
    function draw(sequence: V3Sequence, elapsed: number, index?: number) {
      const node = art.current; if (!node) return;
      const actual = loaded.has(sequence) ? sequence : loaded.has("flight") ? "flight" : null;
      if (!actual) { node.style.backgroundImage=`url("${KINGFISHER_ATLAS_URL}")`;node.style.backgroundSize="1480px 888px";node.style.backgroundPosition=atlasPosition("idle-standing"); node.dataset.sequence="calibrated-atlas"; node.dataset.pose="idle-standing"; return; }
      const s = V3_ASSETS[actual], frame = index === undefined ? sequenceFrame(actual,elapsed) : Math.min(s.count-1,index);
      blend(actual);
      node.style.backgroundImage = `url("${s.url}")`; node.style.backgroundSize=`${s.columns*148}px ${s.rows*148}px`;
      node.style.backgroundPosition=spritePosition(actual,frame); node.dataset.sequence=actual; node.dataset.frame=String(frame+1);
      if (actual === "turn-left" || actual === "turn-right") node.dataset.pose=`${actual}-${String(frame+1).padStart(2,"0")}`;
      else delete node.dataset.pose;
    }
    function tick(now: number) {
      if (disposed || document.hidden) return;
      const elapsed = now-began; let progress = duration ? Math.min(1,elapsed/duration) : 1;
      if (state === "REST") {
        position = home();
        const restTime=now-flightEpoch;
        if (now-restedAt < 1800 && loaded.has("settle-to-rest")) draw("settle-to-rest",0,23);
        else {
          if (loaded.has("resting") && restTime%30000>24000) draw("resting",restTime%30000-24000);
          else draw("idle",reduced.matches?0:now-restedAt-1800);
        }
      } else {
        if (!courteous && current && ["TOUR_FLY","HOVER_LABEL","PERCH_PAUSE"].includes(state) &&
          (!current.element.isConnected || !visibleFeature(iconOf(current.element).getBoundingClientRect(),innerWidth,innerHeight,32))) { next(now); raf=requestAnimationFrame(tick); return; }
        if(state==="HOVER_LABEL"&&current) {
          const target=targetFor(current);
          if(!target.fits) {next(now);raf=requestAnimationFrame(tick);return;}
          position={x:target.x,y:target.y};direction=target.facing;
        }
        if (["TOUR_FLY","EDGE_SWEEP","SCOUT","TAKEOFF","PERCH_PAUSE","POND_SCOUT","TARGET_LOCK","DIVE","UNDERWATER","EMERGE","FISH_CARRY","RETURN_HOME","COURTESY_RETURN"].includes(state)) {
          if (state === "TOUR_FLY" && current) to=targetFor(current);
          if (state === "RETURN_HOME" || state === "COURTESY_RETURN") to=home();
          position=smoothFlight(from,to,state==="PERCH_PAUSE"?Math.min(1,elapsed/600):progress);
        }
        const phaseElapsed=phaseAfterSwallow ? now-flightEpoch+256 : now-flightEpoch;
        if (state === "WAKE") draw("idle",Math.max(0,now-restedAt-1800));
        else if (state === "TAKEOFF") drawAtlas(takeoffPose(elapsed));
        else if (["TOUR_FLY","EDGE_SWEEP","SCOUT","RETURN_HOME","COURTESY_RETURN"].includes(state) && now-turnAt<V3_ASSETS["turn-left"].durationMs) draw(direction<0?"turn-left":"turn-right",now-turnAt);
        else if (state === "PERCH_PAUSE") {
          if(elapsed<600) draw("flight",phaseElapsed);
          else draw("settle-to-rest",(elapsed-600)*2);
        }
        else if (state in KINGFISHER_ACTION_RANGES) {
          const pose=actionPose(state as keyof typeof KINGFISHER_ACTION_RANGES,progress);
          draw(pose.sequence,0,pose.frame);
        }
        else if (state === "FISH_CARRY") draw("fish-carry",phaseElapsed);
        else if (state === "MIDAIR_SWALLOW") draw("midair-swallow",elapsed);
        else draw("flight",phaseElapsed);
        if (elapsed >= duration) {
          switch(state) {
            case "WAKE": journey("TAKEOFF",now,{x:position.x+size*.65,y:Math.max(size,position.y-size)},1120); break;
            case "TAKEOFF": next(now); break;
            case "EDGE_SWEEP":
              if (!edgeReturning) {
                edgeReturning = true;
                journey("EDGE_SWEEP",now,{x:position.x<0?size:innerWidth-size,y:Math.max(size,Math.min(innerHeight-size,position.y+size*.3))},950);
              } else if (current) journey("TOUR_FLY",now,targetFor(current)); else next(now);
              break;
            case "SCOUT":
              if (scoutStep++ === 0) journey("SCOUT",now,{x:innerWidth*.25,y:Math.min(innerHeight-size,position.y+size)},1200);
              else next(now);
              break;
            case "TOUR_FLY":
              if(current) { const target=targetFor(current); position={x:target.x,y:target.y};direction=target.facing; }
              if (current && label.current) { label.current.textContent=current.label;label.current.classList.add("kingfisher-label-shown");completed.add(current.label);introduced++; }
              transition("HOVER_LABEL",now,GUIDE_HOVER_MS); break;
            case "HOVER_LABEL": {
              const rect=current?.element.getBoundingClientRect();
              if (rect && introduced%4===0 && now-lastPerch>20000 && safePerch(rect,size,innerWidth,innerHeight,Boolean(current?.element.closest('[aria-roledescription="carousel"], [class*="carousel"], [class*="Carousel"]')))) {
                lastPerch=now; transition("PERCH_PAUSE",now,1500,{x:rect.left+rect.width/2,y:rect.top-size*.315});
              } else next(now); break;
            }
            case "PERCH_PAUSE": next(now);break;
            case "POND_SCOUT": huntWaitingSince=now;transition("TARGET_LOCK",now,700,{x:pondX,y:position.y});break;
            case "TARGET_LOCK":
              if (["fishing","fish-carry","midair-swallow","impact","exit"].every(s=>loaded.has(s))) {
                journey("DIVE",now,{x:pondX,y:waterline-size*.30},550);
              } else if (now-huntWaitingSince>15000) finish(now);
              else transition("TARGET_LOCK",now,700); break;
            case "DIVE": waterAt=now;waterKind="impact";transition("UNDERWATER",now,480,{x:pondX,y:waterline+size*.10});break;
            case "UNDERWATER": waterAt=now;waterKind="exit";journey("EMERGE",now,{x:pondX+size*.5,y:waterline-size*1.2},950);break;
            case "EMERGE": transition("FISH_CARRY",now,carryDuration(now-flightEpoch),{x:Math.min(innerWidth-size/2,position.x+size*.65),y:position.y-size*.25});break;
            case "FISH_CARRY": transition("MIDAIR_SWALLOW",now,GUIDE_FISH_MS);break;
            case "MIDAIR_SWALLOW": pendingFishing=false;phaseAfterSwallow=true;flightEpoch=now;finish(now);break;
            case "RETURN_HOME": case "COURTESY_RETURN": transition("BRAKE",now,300);break;
            case "BRAKE": transition("TOUCHDOWN",now,300);break;
            case "TOUCHDOWN": transition("SETTLE",now,1200);break;
            case "SETTLE": manualPark=explicitPark||!courteous;transition("REST",now,0);if(restartQueued){restartQueued=false;void start(true);}break;
          }
        }
      }
      // A state entered in this frame starts from its own beginning, never the previous state's end.
      if (began === now) progress = 0;
      const resting = state === "REST";
      if (badge.current) {
        const h=home();
        badge.current.style.left=`${h.x-size*.34}px`;
        badge.current.style.top=`${h.y-size*.45}px`;
        badge.current.style.visibility=resting?"visible":"hidden";
        badge.current.style.pointerEvents=resting?"auto":"none";badge.current.disabled=!resting;
      }
      if (bird.current) {
        bird.current.style.visibility=resting?"hidden":"visible";
        bird.current.style.transform=`translate(${position.x-size/2}px, ${position.y-size/2}px)`;
        bird.current.dataset.animationState=state;bird.current.dataset.fishingPending=String(pendingFishing);
        bird.current.dataset.tourProgress=String(completed.size);bird.current.dataset.direction=direction<0?"left":"right";
        // Clip below the waterline during entry and submersion; water VFX has its own stationary surface anchor.
        bird.current.style.clipPath=["DIVE","UNDERWATER"].includes(state)?`inset(0 0 ${Math.max(0,position.y+size/2-waterline)}px 0)`:"none";
      }
      if (art.current) {
        const nearHome=["BRAKE","TOUCHDOWN","SETTLE"].includes(state);
        const launching = state==="WAKE"||state==="TAKEOFF";
        // Owner rule: one bird size forever; sitting, takeoff, flight and landing never grow or shrink.
        const artSize=size;
        const x=resting?home().x:position.x,y=resting?home().y:position.y;
        const feet = resting||state==="WAKE"||state==="TOUCHDOWN"||state==="SETTLE"||(state==="PERCH_PAUSE"&&elapsed>=600);
        art.current.style.left=`${x}px`;art.current.style.top=`${y+(feet?artSize*.3148:0)}px`;
        // One shared source anchor; foot registration becomes fixed only on actual contact.
        const turnSheet = art.current.dataset.sequence === "turn-left" || art.current.dataset.sequence === "turn-right";
        const calibrated = art.current.dataset.sequence==="calibrated-atlas";
        const poseScale = 1;
        const facing = turnSheet ? 1 : resting||nearHome ? 1 : direction;
        art.current.style.transform=`translate(-50%, ${feet?"-81.48%":"-50%"}) scale(${artSize/148*poseScale}) scaleX(${facing})${calibrated&&!launching&&art.current.dataset.pose!=="idle-standing"?" translate(7px, -7px)":""}`;
        art.current.style.transformOrigin=feet?"50% 81.48%":"50% 50%";
        art.current.style.clipPath=["DIVE","UNDERWATER"].includes(state)?`inset(0 0 ${Math.min(148,Math.max(0,(position.y+artSize/2-waterline)*148/artSize))}px 0)`:"none";
        art.current.dataset.animationState=state;
        if(state==="HOVER_LABEL"&&current) {
          art.current.dataset.beakX=String(position.x+direction*size*FLIGHT_BEAK.x);
          art.current.dataset.beakY=String(position.y+size*FLIGHT_BEAK.y);
          art.current.dataset.targetLabel=current.label;
        } else { delete art.current.dataset.beakX;delete art.current.dataset.beakY;delete art.current.dataset.targetLabel; }
        art.current.dataset.actionName=state in KINGFISHER_ACTION_RANGES
          ? KINGFISHER_ACTION_RANGES[state as keyof typeof KINGFISHER_ACTION_RANGES].name
          : state === "TAKEOFF" ? "Push off, open wings and climb" : state === "FISH_CARRY" ? "Airborne fish carry"
          : state === "MIDAIR_SWALLOW" ? `Single airborne swallow — ${SWALLOW_STAGES[sequenceFrame("midair-swallow",elapsed)]}` : state === "REST" ? "Quiet natural perch" : state.replace(/_/g," ").toLowerCase();
        if (previousArt.current) {
          const old=previousArt.current;
          old.style.left=art.current.style.left;old.style.top=art.current.style.top;
          old.style.transform=art.current.style.transform;old.style.transformOrigin=art.current.style.transformOrigin;
          old.style.clipPath=art.current.style.clipPath;
          const opacity=Math.max(0,1-(now-blendAt)/140);
          old.style.opacity=String(opacity);art.current.style.opacity="1";
        }
      }
      if (label.current) {label.current.style.left=`${Math.max(100,Math.min(innerWidth-100,position.x))}px`;label.current.style.top=`${Math.min(innerHeight-35,position.y+size*.5)}px`;}
      if (effect.current) {
        const e=now-waterAt,s=V3_ASSETS[waterKind];
        effect.current.style.opacity=e>=0&&e<s.durationMs?".65":"0";
        effect.current.style.backgroundImage=`url("${s.url}")`;effect.current.style.backgroundSize="740px 296px";
        effect.current.style.backgroundPosition=spritePosition(waterKind,sequenceFrame(waterKind,e));
        effect.current.dataset.effect=waterKind;effect.current.dataset.frame=String(sequenceFrame(waterKind,e)+1);
        const ripple=pond.current?.querySelector<HTMLElement>(".kingfisher-v3-ripple");
        if(ripple){const t=Math.max(0,Math.min(1,e/1600));ripple.style.opacity=e>=0&&e<1600?String((1-t)*.65):"0";ripple.style.transform=`scale(${.2+t*1.2})`;}
      }
      if (bubbles.current) bubbles.current.style.opacity=state==="UNDERWATER"?".7":"0";
      if (!reduced.matches) raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);schedule();
    return () => {
      disposed=true;++generation;cancelAnimationFrame(raf);if(timer)clearTimeout(timer);
      events.forEach(e=>removeEventListener(e,activity,true));document.removeEventListener("play",media,true);
      document.removeEventListener("visibilitychange",visibility);reduced.removeEventListener("change",visibility);
    };
  },[pathname,size]);
  const style={"--kingfisher-size":`${size}px`} as CSSProperties;
  return <>
    <button ref={badge} type="button" className="kingfisher-perch-action" data-kingfisher-control="rest" data-testid="resting-kingfisher" style={{width:Math.round(size*.68),height:Math.round(size*.65)}} aria-label={active?"Return kingfisher to its perch":"Wake kingfisher and start website tour"} title={active?"Return kingfisher to rest":"Start website tour"} onClick={()=>wake.current()} />
    <span ref={art} className="kingfisher-v3-art" aria-hidden="true" data-testid="kingfisher-art" />
    <span ref={previousArt} className="kingfisher-v3-art" aria-hidden="true" style={{opacity:0}} />
    <div ref={bird} className="kingfisher-flight" style={{...style,visibility:active?"visible":"hidden"}} data-testid="flying-kingfisher" data-pose-count={20}>
      <button type="button" className="kingfisher-rest-action" data-kingfisher-control="flight" aria-label="Let kingfisher rest" title="Let kingfisher rest" tabIndex={active?0:-1} onClick={()=>rest.current()} />
    </div>
    <div ref={pond} hidden className="kingfisher-v3-pond" data-testid="kingfisher-water" aria-hidden="true">
      <span className="kingfisher-v3-ripple"/><span ref={effect} className="kingfisher-v3-effect"/>
      <span ref={bubbles} className="kingfisher-v3-bubbles">◦ ◦ ◦</span>
    </div>
    <div ref={label} className="kingfisher-label" data-testid="kingfisher-label"/>
  </>;
}
