import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, Play, Presentation, X, ChevronLeft, ChevronRight as ChevronRightIcon, Pause } from "lucide-react";
import { Link } from "react-router-dom";
import { heroVideos } from "@/data/schoolVideos";
import { getAcademicYear } from "@/lib/schoolDates";

const HeroSection = () => {
  const [showGallery, setShowGallery] = useState(false);
  const galleryOpenRef = useRef(showGallery);
  galleryOpenRef.current = showGallery;
  const [currentVideo, setCurrentVideo] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const backgroundVideoRef = useRef<HTMLVideoElement>(null);
  const [backgroundTourEnabled, setBackgroundTourEnabled] = useState(false);
  const [backgroundIndex, setBackgroundIndex] = useState(0);
  const [backgroundReady, setBackgroundReady] = useState(false);
  const backgroundSources = ["/videos/hero-background.mp4?v=faststart-20261221", ...heroVideos.map(video => video.url)];

  const toggleBackgroundTour = () => {
    setBackgroundIndex(backgroundTourEnabled ? 0 : 1);
    setBackgroundTourEnabled(!backgroundTourEnabled);
  };

  // Retry only when ready, returning to the page, or receiving a real gesture.
  // A browser's autoplay refusal must not create an unbounded retry loop.
  const resumeBackground = useCallback(() => {
    const video = backgroundVideoRef.current;
    if (!video || galleryOpenRef.current || document.visibilityState === "hidden" || !video.paused) return;
    video.muted = true;
    void video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
  }, []);

  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (showGallery) video?.pause();
    else resumeBackground();
  }, [showGallery, resumeBackground]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") backgroundVideoRef.current?.pause();
      else resumeBackground();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", resumeBackground);
    window.addEventListener("pointerdown", resumeBackground);
    window.addEventListener("keydown", resumeBackground);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", resumeBackground);
      window.removeEventListener("pointerdown", resumeBackground);
      window.removeEventListener("keydown", resumeBackground);
    };
  }, [resumeBackground]);

  // Reuse the player and explicitly load each new clip; changing a nested
  // source alone does not reliably start a new resource in every browser.
  const backgroundSource = backgroundSources[backgroundIndex];
  useEffect(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;
    setBackgroundReady(false);
    video.muted = true;
    video.load();
    resumeBackground();
  }, [backgroundSource, resumeBackground]);

  const nextVideo = useCallback(() => setCurrentVideo((prev) => (prev + 1) % heroVideos.length), []);
  const prevVideo = () => setCurrentVideo((prev) => (prev - 1 + heroVideos.length) % heroVideos.length);

  // Listen for YouTube video end via postMessage
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data.event === "onStateChange" && data.info === 0 && isAutoPlay && showGallery) {
          nextVideo();
        }
      } catch {
        // ignore non-JSON messages
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isAutoPlay, showGallery, nextVideo]);

  return (
    <>
      <section className="relative min-h-[600px] sm:min-h-[90vh] lg:min-h-[calc(100svh-140px)] py-16 lg:py-8 flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 z-0" style={{ backgroundImage: `url("${heroVideos[0].thumbnail}")`, backgroundSize: "cover", backgroundPosition: "center" }}>
          <video
            ref={backgroundVideoRef}
            autoPlay={!showGallery}
            muted
            loop={!backgroundTourEnabled}
            playsInline
            preload="auto"
            onCanPlay={resumeBackground}
            onPlaying={() => setBackgroundReady(true)}
            onEnded={() => {
              if (backgroundTourEnabled && !galleryOpenRef.current) setBackgroundIndex(index => (index + 1) % backgroundSources.length);
            }}
            className={`w-full h-full object-cover ${backgroundReady ? "opacity-100" : "opacity-0"}`}
            poster={heroVideos[0].thumbnail}
          >
            <source src={backgroundSource} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/60 to-primary/80" />
        </div>

        {/* Content */}
        <div className="relative z-10 container-custom text-center text-white">
          <div className="mx-auto w-full max-w-[calc(100vw-7rem)] space-y-4 animate-fade-up sm:space-y-6 lg:space-y-4 lg:max-w-6xl">
            <div className="inline-flex items-center gap-2 bg-accent/20 backdrop-blur-sm border border-accent/30 rounded-full px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              <span>Admissions Open for {getAcademicYear()}</span>
            </div>

            <h1 className="font-serif text-[32px] sm:text-[56px] md:text-[60px] lg:text-[80px] xl:text-[96px] font-bold leading-tight [text-wrap:balance]">
              <span className="home-title-3d home-title-3d--nethaji">Nethaji</span>{" "}
              <span className="home-title-3d home-title-3d--vidhyalayam">Vidhyalayam</span>
              <span className="block text-base sm:text-2xl md:text-3xl lg:text-4xl mt-2 sm:mt-3">Nursery and Primary School</span>
            </h1>

            <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-white/90 max-w-2xl mx-auto [text-wrap:balance]">
              Empowering young minds with quality education, distinctive character building, and holistic development for a brighter tomorrow.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Link to="/about" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-medium px-6 py-3 text-base sm:px-8 sm:py-6 sm:text-lg">
                  About Our School
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/admissions#apply" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-medium px-6 py-3 text-base sm:px-8 sm:py-6 sm:text-lg">
                  Apply Now
                </Button>
              </Link>
            </div>

            {/* Watch Tour Button */}
            <div className="pt-4 sm:pt-8 lg:pt-4 flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-4 md:gap-x-8 gap-y-4">
              <button
                onClick={() => { setShowGallery(true); setCurrentVideo(0); }}
                className="group inline-flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                aria-label="Watch school tour videos"
              >
                <div className="presentation-tour-badge w-14 h-14 shrink-0 rounded-full flex items-center justify-center" style={{ borderWidth: 2 }}>
                  <Play className="h-6 w-6 fill-current" />
                </div>
                <span className="text-sm font-medium whitespace-nowrap">Watch Our School Tour</span>
              </button>
              <Link to="/animated-presentation" className="group inline-flex items-center gap-3 text-white/80 hover:text-white transition-colors" aria-label="Presentation Tour">
                <span className="presentation-tour-badge w-14 h-14 shrink-0 rounded-full flex items-center justify-center">
                  <Presentation className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium whitespace-nowrap">Presentation Tour</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 lg:left-8 lg:translate-x-0 z-10">
          <button
            type="button"
            onClick={toggleBackgroundTour}
            aria-label="Play school tour continuously in the banner"
            aria-pressed={backgroundTourEnabled}
            title={backgroundTourEnabled ? "Return to hero video only" : "Play hero and school tour videos continuously"}
            className="w-11 h-11 flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <span className="relative w-6 h-10 border-2 border-white/50 rounded-full" aria-hidden="true">
              <span className={`absolute left-1/2 -translate-x-1/2 transition-[top] duration-300 motion-reduce:transition-none ${backgroundTourEnabled ? "top-[22px]" : "top-2"}`}>
                <span className={`block w-1.5 h-3 bg-white/80 rounded-full ${backgroundTourEnabled ? "" : "animate-bounce motion-reduce:animate-none"}`} />
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* Interactive Video Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-start overflow-y-auto pt-16 pb-6 animate-fade-up">
          {/* Close & Auto-play toggle */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full backdrop-blur-sm transition-colors ${isAutoPlay ? "bg-accent text-accent-foreground" : "bg-white/10 text-white/80 hover:text-white"}`}
            >
              {isAutoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isAutoPlay ? "Auto-play ON" : "Auto-play OFF"}
            </button>
            <button
              onClick={() => setShowGallery(false)}
              className="text-white/80 hover:text-white bg-white/10 rounded-full p-2 backdrop-blur-sm transition-colors"
              aria-label="Close video gallery"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Title */}
          <h2 className="text-white font-serif text-xl md:text-2xl font-bold mb-4">
            {heroVideos[currentVideo].title}
          </h2>

          {/* Video Player */}
          <div className="relative w-[calc(100%-2rem)] max-w-4xl aspect-video mx-4 shrink-0" style={{ maxWidth: "min(56rem, calc((100svh - 240px) * 16 / 9))" }}>
            {/youtube\.com|youtu\.be/.test(heroVideos[currentVideo].url) ? (
              <iframe
                ref={iframeRef}
                key={currentVideo}
                src={`${heroVideos[currentVideo].url}?autoplay=1&rel=0&enablejsapi=1&origin=${window.location.origin}`}
                title={heroVideos[currentVideo].title}
                className="w-full h-full rounded-xl shadow-2xl"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                key={currentVideo}
                src={heroVideos[currentVideo].url}
                poster={heroVideos[currentVideo].thumbnail}
                className="w-full h-full rounded-xl shadow-2xl bg-black"
                autoPlay
                controls
                playsInline
                onEnded={() => { if (isAutoPlay) nextVideo(); }}
              />
            )}

            {/* Nav Arrows */}
            <button
              onClick={prevVideo}
              className="absolute left-[-50px] top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white/20 text-white hover:bg-accent transition-colors"
              aria-label="Previous video"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={nextVideo}
              className="absolute right-[-50px] top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white/20 text-white hover:bg-accent transition-colors"
              aria-label="Next video"
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Counter */}
          <p className="text-white/70 text-sm mt-3">
            {currentVideo + 1} / {heroVideos.length}
          </p>

          {/* Thumbnail Strip */}
          <div className="flex gap-2 mt-4 px-4 overflow-x-auto max-w-full pb-2">
            {heroVideos.map((video, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentVideo(idx)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  idx === currentVideo
                    ? "bg-accent text-accent-foreground scale-105"
                    : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                }`}
              >
                {video.title}
              </button>
            ))}
          </div>

          {/* Mobile Nav */}
          <div className="flex gap-4 mt-4 md:hidden">
            <button onClick={prevVideo} className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm hover:bg-accent transition-colors">
              ← Previous
            </button>
            <button onClick={nextVideo} className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm hover:bg-accent transition-colors">
              Next →
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default HeroSection;
