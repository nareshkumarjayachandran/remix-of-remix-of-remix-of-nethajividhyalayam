import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export const BIRD_IDLE_MS = 60_000;

/** Decorative only: never captures input, changes the cursor or moves focus. */
export default function IdleBirdScreensaver() {
  const [active, setActive] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reset = () => {
      clearTimeout(timer);
      setActive(false);
      if (!mouse.matches || reduced.matches || document.hidden) return;
      timer = setTimeout(() => {
        // Do not cover a film, spoken lesson or music that is still playing.
        const playing = Array.from(document.querySelectorAll("video[controls], audio"))
          .some(el => !(el as HTMLMediaElement).paused && !(el as HTMLMediaElement).ended);
        if (playing) reset();
        else setActive(true);
      }, BIRD_IDLE_MS);
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart", "focusin"];
    events.forEach(event => window.addEventListener(event, reset, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", reset);
    mouse.addEventListener("change", reset);
    reduced.addEventListener("change", reset);
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(event => window.removeEventListener(event, reset, true));
      document.removeEventListener("visibilitychange", reset);
      mouse.removeEventListener("change", reset);
      reduced.removeEventListener("change", reset);
    };
  }, [pathname]);

  if (!active) return null;
  return (
    <div className="idle-birds" data-testid="idle-birds" aria-hidden="true">
      <div className="idle-birds__glow" />
      <div className="idle-birds__flight idle-birds__flight--kingfisher">
        <svg viewBox="0 0 360 260" className="idle-birds__bird" data-testid="idle-kingfisher">
          <defs>
            <linearGradient id="idle-king-blue" x2="0.7" y2="1"><stop stopColor="#7ff8ff"/><stop offset=".45" stopColor="#00a8da"/><stop offset="1" stopColor="#164eab"/></linearGradient>
            <linearGradient id="idle-king-orange" x2=".3" y2="1"><stop stopColor="#ffe4a0"/><stop offset=".5" stopColor="#ff992b"/><stop offset="1" stopColor="#e55018"/></linearGradient>
          </defs>
          <path d="M147 141 42 190 68 156 28 167 123 122Z" fill="#06649c"/>
          <g className="idle-birds__wing idle-birds__wing--back"><path d="M166 130Q120 35 63 28Q66 81 123 148Z" fill="#1468b2"/><path d="M155 120 80 44M146 130 84 61" fill="none" stroke="#54dbf3" strokeWidth="3"/></g>
          <ellipse cx="164" cy="145" rx="64" ry="31" fill="url(#idle-king-orange)" transform="rotate(-12 164 145)"/>
          <path d="M103 145Q147 103 216 115L228 137Q179 117 123 158Z" fill="url(#idle-king-blue)"/>
          <path d="M205 124Q191 99 215 78Q245 53 270 79L272 111 243 133Z" fill="url(#idle-king-blue)"/>
          <path d="M235 111Q250 112 270 98L263 120 244 132 216 129Z" fill="#fff7dd"/>
          <path d="M263 87 340 101 266 108Z" fill="#192e48"/><path d="m270 99 58 3" stroke="#96adb8" strokeWidth="2"/>
          <circle cx="251" cy="89" r="7" fill="#112b41"/><circle cx="253" cy="87" r="2.5" fill="white"/>
          <path d="M215 78Q238 66 256 78M214 84l9-3m5-3 7-1" fill="none" stroke="#b4ffff" strokeWidth="3" strokeLinecap="round"/>
          <g className="idle-birds__wing"><path d="M163 140Q164 55 119 16Q109 38 123 58L96 36Q86 66 127 88L91 73Q97 111 145 155Z" fill="url(#idle-king-blue)" stroke="#098bb4" strokeWidth="1"/><path d="M150 136 121 37M146 129 109 58M142 137 110 89" fill="none" stroke="#99f5ff" strokeWidth="2" opacity=".7"/></g>
          <path d="m158 173 11 10 15-3m-30-6 4 12 12 1" fill="none" stroke="#dd6628" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="idle-birds__flight idle-birds__flight--peacock">
        <svg viewBox="0 0 520 360" className="idle-birds__bird" data-testid="idle-peacock">
          <defs>
            <linearGradient id="idle-peacock-tail"><stop stopColor="#173d78"/><stop offset=".4" stopColor="#159e91"/><stop offset=".8" stopColor="#70b64d"/><stop offset="1" stopColor="#d7cb68"/></linearGradient>
            <linearGradient id="idle-peacock-blue" x2=".5" y2="1"><stop stopColor="#77e7ff"/><stop offset=".4" stopColor="#167ccb"/><stop offset="1" stopColor="#40329a"/></linearGradient>
          </defs>
          <g className="idle-birds__tail">
            {Array.from({ length: 9 }, (_, i) => {
              const x = 18 + i * 13, y = 72 + i * 25;
              return <g key={i}><path d={`M310 208Q165 ${y - 25} ${x} ${y}Q117 ${y + 58} 307 225Z`} fill="url(#idle-peacock-tail)" stroke="#afd376" strokeWidth="1"/><ellipse cx={x + 40} cy={y + 7} rx="21" ry="12" transform={`rotate(18 ${x+40} ${y+7})`} fill="#d9b85f"/><ellipse cx={x+40} cy={y+7} rx="15" ry="9" fill="#079c9c"/><ellipse cx={x+41} cy={y+7} rx="9" ry="6" fill="#25338d"/><ellipse cx={x+43} cy={y+5} rx="3" ry="2" fill="#8cf3ec"/></g>;
            })}
          </g>
          <g className="idle-birds__wing idle-birds__wing--back"><path d="M327 206Q289 103 228 69Q221 142 290 222Z" fill="#177e95"/><path d="m306 188-63-92m53 107-64-73" stroke="#61cbaf" strokeWidth="3"/></g>
          <ellipse cx="319" cy="216" rx="67" ry="29" fill="#208d91"/>
          <path d="M325 226Q361 193 357 150Q351 112 378 103Q409 95 414 119Q408 140 389 143Q391 207 359 239Z" fill="url(#idle-peacock-blue)"/>
          <path d="M404 118 446 128 408 133Z" fill="#c8b899"/>
          <path d="m382 118 18-6-4 12-14 6" fill="white"/><circle cx="393" cy="117" r="4.5" fill="#122948"/><circle cx="394" cy="116" r="1.5" fill="white"/>
          <path d="m380 102-10-27m15 27 2-34m2 35 16-30" stroke="#196fa4" strokeWidth="2.5"/>
          <g fill="#36cad1"><ellipse cx="369" cy="73" rx="5" ry="7"/><ellipse cx="387" cy="66" rx="5" ry="7"/><ellipse cx="406" cy="71" rx="5" ry="7"/></g>
          <g className="idle-birds__wing"><path d="M317 222Q307 127 269 67Q249 94 267 122L235 98Q233 141 282 160L242 149Q249 193 299 233Z" fill="url(#idle-peacock-blue)"/><path d="m302 211-33-111m27 115-42-89m38 91-35-56" stroke="#7dd9c1" strokeWidth="3" fill="none"/></g>
          <path d="m319 240 21 22 18-1m-48-17 15 24 21 1" stroke="#a89979" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="idle-birds__caption">A quiet moment, a little wonder<span>Move your mouse to return</span></div>
    </div>
  );
}