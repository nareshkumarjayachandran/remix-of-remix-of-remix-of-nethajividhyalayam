import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";

export const GUIDE_IDLE_MS = 30_000;
const steps = [
  { title: "Nethaji AI Assistant", text: "Tap our assistant to ask about the school, admissions, learning and school timings.", selector: 'button[aria-label="Open chat"]', action: "Open assistant" },
  { title: "Explore the website", text: "Use this menu to discover school information, academics, facilities and helpful tools.", selector: 'button[aria-label="Open menu"]', action: "Open menu" },
  { title: "Celebrations & announcements", text: "Find school celebrations, event posters and videos. Visit Events for more school moments.", selector: 'section[aria-label="School Celebration Announcement"]', action: "View events", path: "/events" },
  { title: "Live Translator", text: "Explore live translation, conversations, voice notes, photos and videos.", selector: 'a[href="/live-translator"]', action: "Open translator", path: "/live-translator" },
  { title: "Parents photo albums", text: "Open private event albums using the passcode shared by the school.", selector: 'a[href="/parents-gallery"]', action: "Open parents gallery", path: "/parents-gallery" },
  { title: "School calendar", text: "Browse school dates and Chennai Panchangam in the academic calendar.", selector: 'a[href="/calendar"]', action: "View calendar", path: "/calendar" },
  { title: "Gallery & school life", text: "Discover campus photographs and school activities in our public gallery.", selector: 'a[href="/gallery"]', action: "Open gallery", path: "/gallery" },
  { title: "Admissions & contact", text: "Explore admissions information. Use the website menu to reach Contact whenever you need help.", selector: 'a[href="/admissions"]', action: "View admissions", path: "/admissions" },
];

function visibleTarget(selector: string) {
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden");
}

/** A non-modal guide: no backdrop, focus capture, speech, or automatic page changes. */
export default function WebsiteGuide() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const card = useRef<HTMLElement>(null);
  const target = useRef<HTMLElement>();
  const dismissed = useRef(false);

  useEffect(() => {
    dismissed.current = false;
    setStep(null);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      if (dismissed.current || document.hidden || reduced.matches) return;
      timer = setTimeout(() => {
        const editing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
        const playing = Array.from(document.querySelectorAll<HTMLMediaElement>("video[controls], audio")).some(el => !el.paused && !el.ended);
        const menu = visibleTarget('button[aria-label="Close menu"]')?.getBoundingClientRect();
        const menuVisible = menu && menu.left < innerWidth && menu.right > 0;
        if (editing || playing || menuVisible || visibleTarget('[role="dialog"]') || visibleTarget('input#school-chat-message')) reset();
        else setStep(0);
      }, GUIDE_IDLE_MS);
    };
    const activity = () => { if (!card.current) reset(); };
    const visibility = () => { setStep(null); reset(); };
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

  const close = () => { dismissed.current = true; setStep(null); };
  useEffect(() => {
    if (step === null) { setRect(null); target.current = undefined; return; }
    const update = () => {
      target.current = visibleTarget(steps[step].selector);
      const r = target.current?.getBoundingClientRect();
      setRect(r && r.top < innerHeight && r.bottom > 0 ? { top: Math.max(4, r.top - 5), left: Math.max(4, r.left - 5), width: Math.min(r.width + 10, innerWidth - 8), height: Math.min(r.height + 10, innerHeight - 8) } : null);
    };
    target.current = visibleTarget(steps[step].selector);
    if (target.current && step !== 0) target.current.scrollIntoView({ block: "center", behavior: "instant" });
    update();
    const outside = (e: PointerEvent) => { if (!card.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("keydown", key);
    };
  }, [step]);

  if (step === null) return null;
  const current = steps[step];
  const bird = step % 2 === 0 ? "kingfisher" : "peacock";
  return <>
    {rect && <div data-testid="guide-highlight" className="website-guide-highlight" style={rect} aria-hidden="true" />}
    <aside ref={card} className="website-guide" aria-label="Website guide" data-testid="website-guide">
      <button className="website-guide-close" aria-label="Close website guide" onClick={close}><X size={18} /></button>
      <div className="website-guide-heading"><Compass size={14} /> Website guide <span>{step + 1} / {steps.length}</span></div>
      <div className="website-guide-body">
        <img key={bird} src={`/website-guide/${bird}.webp`} alt={bird === "kingfisher" ? "Realistic kingfisher holding a fish" : "Realistic peacock"} className="website-guide-bird" />
        <div aria-live="polite"><h2>{current.title}</h2><p>{current.text}</p></div>
      </div>
      <button className="website-guide-action" onClick={() => {
        const element = target.current;
        close();
        if (current.path) navigate(current.path);
        else element?.click();
      }}>{current.action} <ArrowRight size={14} /></button>
      <div className="website-guide-navigation">
        <button disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={14} /> Back</button>
        <span>Your website stays live</span>
        <button onClick={() => step === steps.length - 1 ? close() : setStep(step + 1)}>{step === steps.length - 1 ? "Finish" : "Next"} <ArrowRight size={14} /></button>
      </div>
    </aside>
  </>;
}
