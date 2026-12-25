import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from "lucide-react";
import {
  normalizeSlideIndex,
  presentationSlides,
  swipeSlideDelta,
  type PresentationSlide,
} from "@/data/animatedPresentation";

const logo = "/nethaji_logo2_circle.webp";
const THEME_CLASSES: Record<PresentationSlide["theme"], string> = {
  navy: "presentation-slide--navy",
  light: "presentation-slide--light",
  warm: "presentation-slide--warm",
};

type RevealProps = { order: number; children: ReactNode; className?: string };

function Reveal({ order, children, className = "" }: RevealProps) {
  return (
    <div
      className={`presentation-reveal ${className}`}
      style={{ "--reveal-order": order } as CSSProperties}
    >
      {children}
    </div>
  );
}

function SlideHeading({ slide, compact = false }: { slide: PresentationSlide; compact?: boolean }) {
  return (
    <div className={`presentation-heading ${compact ? "presentation-heading--compact" : ""}`}>
      <Reveal order={0}>
        <p className="presentation-eyebrow">{slide.eyebrow}</p>
      </Reveal>
      <Reveal order={1}>
        <h1 id={`presentation-title-${slide.id}`} className="presentation-title">
          {slide.title} <span>{slide.highlight}</span>
        </h1>
      </Reveal>
      <Reveal order={2}>
        <p className="presentation-summary">{slide.summary}</p>
      </Reveal>
    </div>
  );
}

function Facts({ slide }: { slide: PresentationSlide }) {
  if (!slide.facts?.length) return null;
  return (
    <Reveal order={4} className="presentation-facts-wrap">
      <ul className="presentation-facts" aria-label="School highlights">
        {slide.facts.map((fact) => (
          <li key={`${fact.value}-${fact.label}`}>
            <strong>{fact.value}</strong>
            <span>{fact.label}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function Points({ slide }: { slide: PresentationSlide }) {
  if (!slide.points?.length) return null;
  return (
    <div className="presentation-points">
      {slide.points.map((point, index) => (
        <Reveal order={4 + index} key={point.title} className="presentation-point-reveal">
          <div className="presentation-point">
            <span className="presentation-check" aria-hidden="true"><Check /></span>
            <div>
              <h2>{point.title}</h2>
              <p>{point.description}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function SlideContent({ slide, onNext, onReplay }: { slide: PresentationSlide; onNext: () => void; onReplay: () => void }) {
  if (slide.layout === "welcome") {
    return (
      <div className="presentation-layout presentation-welcome">
        <div className="presentation-welcome-copy">
          <SlideHeading slide={slide} />
          <Facts slide={slide} />
          <Reveal order={6}>
            <button type="button" className="presentation-text-action" onClick={onNext}>
              Begin our story <ArrowRight aria-hidden="true" />
            </button>
          </Reveal>
        </div>
        <Reveal order={2} className="presentation-welcome-media-wrap">
          <figure className="presentation-welcome-media">
            <img src={slide.image} alt={slide.imageAlt} draggable="false" loading="eager" />
            <figcaption><MapPin aria-hidden="true" /> Kovilambakkam, Chennai</figcaption>
          </figure>
        </Reveal>
        <img className="presentation-watermark" src={logo} alt="" aria-hidden="true" />
      </div>
    );
  }

  if (slide.layout === "story") {
    return (
      <div className="presentation-layout presentation-story">
        <div>
          <SlideHeading slide={slide} />
          <Reveal order={3}>
            <blockquote>“A school is not built with bricks. It is built with dreams, values and the smiles of children.”</blockquote>
          </Reveal>
          <Facts slide={slide} />
        </div>
        <Reveal order={2} className="presentation-story-media-wrap">
          <figure className="presentation-story-media">
            <img src={slide.image} alt={slide.imageAlt} draggable="false" />
            <figcaption>Rooted in values. Growing with every child.</figcaption>
          </figure>
        </Reveal>
      </div>
    );
  }

  if (slide.layout === "programme") {
    return (
      <div className="presentation-layout presentation-programme">
        <Reveal order={1} className="presentation-programme-media-wrap">
          <figure className="presentation-programme-media">
            <img src={slide.image} alt={slide.imageAlt} draggable="false" />
          </figure>
        </Reveal>
        <div className="presentation-programme-copy">
          <SlideHeading slide={slide} compact />
          <Points slide={slide} />
        </div>
      </div>
    );
  }

  if (slide.layout === "gallery") {
    return (
      <div className="presentation-layout presentation-gallery">
        <div className="presentation-gallery-heading">
          <SlideHeading slide={slide} compact />
        </div>
        <div className="presentation-gallery-grid">
          {slide.gallery?.map((item, index) => (
            <Reveal order={2 + index} key={item.label} className="presentation-gallery-item-reveal">
              <figure className="presentation-gallery-item">
                <img src={item.image} alt={item.alt} draggable="false" />
                <figcaption>{item.label}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    );
  }

  if (slide.layout === "values") {
    return (
      <div className="presentation-layout presentation-values">
        <div className="presentation-values-copy">
          <SlideHeading slide={slide} compact />
          <Points slide={slide} />
        </div>
        <Reveal order={2} className="presentation-values-media-wrap">
          <figure className="presentation-values-media">
            <img src={slide.image} alt={slide.imageAlt} draggable="false" />
            <figcaption>Children flourish when school and home move together.</figcaption>
          </figure>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="presentation-layout presentation-visit">
      <div className="presentation-visit-copy">
        <SlideHeading slide={slide} />
        <Facts slide={slide} />
        <Reveal order={6} className="presentation-visit-actions">
          {slide.links?.map((link, index) => (
            <Link key={link.path} to={link.path} className={`presentation-action ${index === 0 ? "presentation-action--primary" : ""}`}>
              {link.label} <ArrowRight aria-hidden="true" />
            </Link>
          ))}
          <button type="button" className="presentation-text-action" onClick={onReplay}>
            <RotateCcw aria-hidden="true" /> Replay introduction
          </button>
        </Reveal>
      </div>
      <Reveal order={2} className="presentation-visit-media-wrap">
        <figure className="presentation-visit-media">
          <img src={slide.image} alt={slide.imageAlt} draggable="false" />
        </figure>
      </Reveal>
    </div>
  );
}

export default function AnimatedPresentation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentIndex = normalizeSlideIndex(searchParams.get("slide"));
  const slide = presentationSlides[currentIndex];
  const [notesOpen, setNotesOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const deckRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const preparedImages = useRef(new Map<string, HTMLImageElement>());

  useEffect(() => {
    // Warm only the neighbouring slides, not the whole deck on first load.
    for (const index of [currentIndex + 1, currentIndex - 1]) {
      const neighbour = presentationSlides[index];
      if (!neighbour) continue;
      const sources = [neighbour.image, ...(neighbour.gallery ?? []).map((item) => item.image)];
      for (const source of sources) {
        if (!source || preparedImages.current.has(source)) continue;
        const image = new Image();
        image.decoding = "async";
        image.src = source;
        preparedImages.current.set(source, image);
      }
    }
  }, [currentIndex]);

  const goTo = useCallback((requestedIndex: number) => {
    const nextIndex = Math.min(presentationSlides.length - 1, Math.max(0, requestedIndex));
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("slide", String(nextIndex + 1));
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (deckRef.current?.requestFullscreen) {
        await deckRef.current.requestFullscreen();
      } else {
        setStatusMessage("Fullscreen is not available in this browser. The presentation still works here.");
      }
    } catch {
      setStatusMessage("Fullscreen could not be opened. You can continue the presentation here.");
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (searchParams.get("slide") !== String(currentIndex + 1)) goTo(currentIndex);
  }, [currentIndex, goTo, searchParams]);

  useEffect(() => {
    document.title = `${currentIndex + 1}/${presentationSlides.length} — ${slide.title} ${slide.highlight} | Nethaji Vidhyalayam`;
  }, [currentIndex, slide.highlight, slide.title]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.isContentEditable || target?.closest("input, textarea, select")) return;

      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        goTo(currentIndex + 1);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goTo(currentIndex - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(presentationSlides.length - 1);
      } else if (event.key === " " && !target?.closest("button, a")) {
        event.preventDefault();
        goTo(currentIndex + 1);
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        void toggleFullscreen();
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setNotesOpen((open) => !open);
      } else if (event.key === "Escape") {
        setNotesOpen(false);
        setStatusMessage("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentIndex, goTo, toggleFullscreen]);

  const finishSwipe = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !event.changedTouches[0]) return;
    const touch = event.changedTouches[0];
    const delta = swipeSlideDelta(start.x, start.y, touch.clientX, touch.clientY);
    if (delta) goTo(currentIndex + delta);
  };

  return (
    <div
      ref={deckRef}
      className="animated-presentation"
      data-testid="animated-presentation"
      data-slide={slide.id}
      data-notes-open={notesOpen ? "true" : "false"}
    >
      <header className="presentation-toolbar">
        <Link to="/" className="presentation-back" aria-label="Back to home">
          <Home aria-hidden="true" /> <span>Back home</span>
        </Link>
        <div className="presentation-brand">
          <img src={logo} alt="Nethaji Vidhyalayam school crest" />
          <div>
            <strong>Nethaji Vidhyalayam</strong>
            <span>Parent introduction · Kovilambakkam</span>
          </div>
        </div>
        <p className="presentation-counter" aria-label={`Slide ${currentIndex + 1} of ${presentationSlides.length}`}>
          <strong>{String(currentIndex + 1).padStart(2, "0")}</strong>
          <span>/ {String(presentationSlides.length).padStart(2, "0")}</span>
        </p>
      </header>

      <main
        className="presentation-stage"
        aria-label="Animated school introduction"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <article
          key={slide.id}
          className={`presentation-slide ${THEME_CLASSES[slide.theme]}`}
          data-testid="presentation-slide"
          aria-roledescription="slide"
          aria-labelledby={`presentation-title-${slide.id}`}
        >
          <SlideContent slide={slide} onNext={() => goTo(currentIndex + 1)} onReplay={() => goTo(0)} />
        </article>
      </main>

      <footer className="presentation-controls">
        <div className="presentation-arrow-group">
          <button type="button" className="presentation-icon-button" aria-label="Previous slide" onClick={() => goTo(currentIndex - 1)} disabled={currentIndex === 0}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="presentation-icon-button" aria-label="Next slide" onClick={() => goTo(currentIndex + 1)} disabled={currentIndex === presentationSlides.length - 1}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>

        <nav className="presentation-progress" aria-label="Slide navigation">
          {presentationSlides.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className="presentation-progress-item"
              aria-label={`Go to slide ${index + 1}: ${item.title} ${item.highlight}`}
              aria-current={index === currentIndex ? "step" : undefined}
              onClick={() => goTo(index)}
            ><span /></button>
          ))}
        </nav>

        <p className="presentation-hint"><ArrowLeft aria-hidden="true" /><ArrowRight aria-hidden="true" /> Navigate <span>· Swipe · F fullscreen</span></p>

        <div className="presentation-tools">
          <button type="button" className="presentation-tool-button" aria-label={notesOpen ? "Hide speaker notes" : "Show speaker notes"} aria-expanded={notesOpen} aria-controls="speaker-notes" onClick={() => setNotesOpen((open) => !open)}>
            <FileText aria-hidden="true" /> <span>Notes</span>
          </button>
          <button type="button" className="presentation-tool-button" aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={() => void toggleFullscreen()}>
            {fullscreen ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />} <span>{fullscreen ? "Exit" : "Fullscreen"}</span>
          </button>
        </div>
      </footer>

      {notesOpen && <aside id="speaker-notes" className="presentation-notes" role="region" aria-label="Speaker notes">
        <div>
          <p>Speaker notes · Slide {currentIndex + 1}</p>
          <h2>{slide.title} {slide.highlight}</h2>
          <p>{slide.notes}</p>
        </div>
        <button type="button" className="presentation-icon-button" aria-label="Close speaker notes" onClick={() => setNotesOpen(false)}>
          <X aria-hidden="true" />
        </button>
      </aside>}

      <p className="sr-only" aria-live="polite">Slide {currentIndex + 1} of {presentationSlides.length}: {slide.title} {slide.highlight}</p>
      {statusMessage && <p className="presentation-status" role="status">{statusMessage}</p>}
    </div>
  );
}
