import { useState, useCallback, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import ShareButtons from '@/components/common/ShareButtons';
import { galleryVideoLink } from '@/lib/galleryVideoLink';
import { fetchSchoolGallery } from "@/lib/schoolGallery";
import { Play, Pause, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { schoolVideos as existingVideos, type SchoolVideo } from "@/data/schoolVideos";

const VideoGallery = () => {
  const uploads = useQuery({queryKey: ['school-gallery', 'videos'], queryFn: () => fetchSchoolGallery('videos'), refetchInterval: 240000});
  const schoolVideos = useMemo(() => [
    ...(uploads.data ?? []).map(item => ({title: item.title, url: item.url, category: item.category, thumbnail: item.thumbnail})),
    ...existingVideos,
  ], [uploads.data]);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showPlayer, setShowPlayer] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(schoolVideos.map((v) => v.category || "Other"));
    return ["All", ...Array.from(cats)];
  }, [schoolVideos]);

  const filteredVideos = useMemo(
    () => activeCategory === "All" ? schoolVideos : schoolVideos.filter((v) => v.category === activeCategory),
    [activeCategory, schoolVideos]
  );

  const nextVideo = useCallback(
    () => setCurrentVideo((prev) => (prev + 1) % filteredVideos.length),
    [filteredVideos.length]
  );
  const prevVideo = () => setCurrentVideo((prev) => (prev - 1 + filteredVideos.length) % filteredVideos.length);

  const socialType = (url: string = "") => { try { const t = galleryVideoLink(url).type; return t === 'instagram' || t === 'facebook' || t === 'x' ? t : null; } catch { return null; } };
  const isYouTube = (url: string = "") => { try { return galleryVideoLink(url).type === 'youtube'; } catch { return false; } };
  const youtubePlayerUrl = (value: string) => { const url = new URL(galleryVideoLink(value).url); url.searchParams.set('autoplay','1');url.searchParams.set('rel','0');url.searchParams.set('enablejsapi','1');url.searchParams.set('origin',window.location.origin);return url.href; };

  useEffect(() => {
    if (!showPlayer) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setShowPlayer(false); };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", escape); };
  }, [showPlayer]);

  // Auto-advance via YouTube postMessage API
  useEffect(() => {
    if (!isAutoPlay || !showPlayer) return;
    const handleMessage = (event: MessageEvent) => {
      if (!['https://www.youtube.com','https://www.youtube-nocookie.com'].includes(event.origin) || event.source !== document.querySelector<HTMLIFrameElement>('[role="dialog"] iframe')?.contentWindow) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data.event === "onStateChange" && data.info === 0) nextVideo();
      } catch { /* ignore */ }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isAutoPlay, showPlayer, nextVideo]);

  // For non-YouTube videos, listen for ended event
  const handleVideoEnded = () => {
    if (isAutoPlay) nextVideo();
  };

  const openPlayer = (idx: number) => {
    setCurrentVideo(idx);
    setShowPlayer(true);
  };

  const getThumbnail = (video: SchoolVideo) => {
    if (video.thumbnail) return video.thumbnail;
    const social = socialType(video.url);
    if (social) return `/social-${social}.svg`;
    const match = video.url.match(/embed\/([^?]+)/);
    return match ? `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg` : "/placeholder.svg";
  };

  return (
    <>
      <main className="min-h-screen bg-background">
        {/* Header */}
        <section className="bg-primary text-white py-16 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">Video Gallery</h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Explore our school life through {schoolVideos.length}+ videos — campus tours, events, academics & more.
          </p>
        </section>

        {/* Category Filter */}
        <div className="container-custom py-6 flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => { setActiveCategory(cat); setCurrentVideo(0); }}
              className="rounded-full"
            >
              {cat}
            </Button>
          ))}
        </div>

        {uploads.isPending && <p role="status" className="text-center mb-5 text-muted-foreground">Loading uploaded videos…</p>}
        {uploads.isError && <p role="alert" className="text-center mb-5">Uploaded videos could not be loaded. <button className="underline text-primary" onClick={() => void uploads.refetch()}>Retry videos</button></p>}

        {/* Video Grid */}
        <div className="container-custom pb-16 pr-16 sm:pr-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredVideos.map((video, idx) => (
            <button
              key={idx}
              onClick={() => openPlayer(idx)}
              className="group relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] bg-card text-left"
            >
              <div className="aspect-video relative">
                <img
                  src={getThumbnail(video)}
                  alt={video.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-accent/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="h-6 w-6 text-accent-foreground fill-current" />
                  </div>
                </div>
              </div>
              <div className="p-3">
                <h3 className="font-medium text-foreground text-sm line-clamp-1">{video.title}</h3>
                {video.category && (
                  <span className="text-xs text-muted-foreground">{video.category}</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Play All Bar */}
        {!showPlayer && <div className="bg-primary text-white py-3 pl-4 pr-20 flex flex-wrap gap-3 items-center justify-between shadow-lg">
          <span className="text-sm font-medium">{filteredVideos.length} Videos</span>
          <Button
            onClick={() => { setCurrentVideo(0); setIsAutoPlay(true); setShowPlayer(true); }}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <Play className="h-4 w-4 mr-2 fill-current" /> Play All Continuously
          </Button>
        </div>}
      </main>

      {/* Fullscreen Player Modal */}
      {showPlayer && createPortal(
        <div role="dialog" aria-modal="true" aria-labelledby="gallery-player-title" className="fixed inset-0 z-[1000] bg-black flex flex-col p-3 sm:p-5 gap-3 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
            <h2 id="gallery-player-title" className="min-w-0 flex-1 text-white font-serif text-lg md:text-2xl font-bold break-words">
              {filteredVideos[currentVideo]?.title}
            </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full backdrop-blur-sm transition-colors ${
                isAutoPlay ? "bg-accent text-accent-foreground" : "bg-white/10 text-white/80 hover:text-white"
              }`}
            >
              {isAutoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isAutoPlay ? "Auto-play ON" : "Auto-play OFF"}
            </button>
            <button
              onClick={() => setShowPlayer(false)}
              className="text-white/80 hover:text-white bg-white/10 rounded-full p-2 backdrop-blur-sm"
              aria-label="Close player"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          </div>
          <div className="min-h-0 flex-1 flex items-center justify-center">
          <div className="w-full max-w-5xl h-full min-h-0 mx-auto">
            {socialType(filteredVideos[currentVideo]?.url) ? (
              <iframe
                key={currentVideo}
                src={galleryVideoLink(filteredVideos[currentVideo].url).url}
                title={filteredVideos[currentVideo].title}
                className="block w-full max-w-[540px] h-full min-h-[480px] mx-auto bg-white rounded-xl"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : isYouTube(filteredVideos[currentVideo]?.url) ? (
              <iframe
                key={currentVideo}
                src={youtubePlayerUrl(filteredVideos[currentVideo].url)}
                title={filteredVideos[currentVideo].title}
                className="block w-full h-full min-h-0 object-contain bg-black rounded-xl"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                key={currentVideo}
                src={filteredVideos[currentVideo].url}
                className="block w-full h-full min-h-0 object-contain bg-black rounded-xl"
                poster={filteredVideos[currentVideo].thumbnail}
                playsInline
                autoPlay
                controls
                onEnded={handleVideoEnded}
              />
            )}

          </div>
          </div>
          <p className="text-white/70 text-sm text-center shrink-0">
            {currentVideo + 1} / {filteredVideos.length}
          </p>
          <ShareButtons path="/video-gallery" text={filteredVideos[currentVideo]?.title || 'School video'} className="justify-center shrink-0" />

          {/* Thumbnail strip */}
          <div className="flex gap-2 overflow-x-auto w-full pb-2 shrink-0">
            {filteredVideos.map((video, idx) => (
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

          <div className="flex gap-4 justify-center shrink-0">
            <button aria-label="Previous video" onClick={prevVideo} className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm hover:bg-accent">← Previous</button>
            <button aria-label="Next video" onClick={nextVideo} className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm hover:bg-accent">Next →</button>
          </div>
        </div>, document.body
      )}
    </>
  );
};

export default VideoGallery;
