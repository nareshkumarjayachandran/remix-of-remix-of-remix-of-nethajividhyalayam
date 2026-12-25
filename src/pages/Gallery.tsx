import { useEffect, useRef, useState } from "react";
import StaffBannerAccess from "@/components/common/StaffBannerAccess";
import { useQuery } from "@tanstack/react-query";
import { fetchSchoolGallery } from "@/lib/schoolGallery";
import { X, ChevronLeft, ChevronRight, ZoomIn, Info } from "lucide-react";
import { galleryImages as existingImages, galleryCategories } from "@/data/galleryData";

const Gallery = () => {
  const uploads = useQuery({queryKey: ['school-gallery', 'photos'], queryFn: () => fetchSchoolGallery('photos'), refetchInterval: 240000});
  const galleryImages = [
    ...(uploads.data ?? []).map(item => ({id: item.id, src: item.url, thumbnail: item.thumbnail, alt: item.title, category: item.category, description: item.description})),
    ...existingImages,
  ];
  const categories = [...new Set([...galleryCategories, ...galleryImages.map(image => image.category)])];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [viewerImageId, setViewerImageId] = useState<number | string | null>(null);
  const [readySource, setReadySource] = useState<string | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const preparedPhotos = useRef(new Map<string, HTMLImageElement>());

  const [selectedImageId, setSelectedImageId] = useState<number | string | null>(null);

  const filtered = galleryImages.filter(
    (img) => selectedCategory === "All" || img.category === selectedCategory
  );
  const currentImage = Math.max(0, filtered.findIndex(image => image.id === viewerImageId));
  const activePhoto = filtered[currentImage];
  const previousSource = filtered[(currentImage - 1 + filtered.length) % filtered.length]?.src;
  const nextSource = filtered[(currentImage + 1) % filtered.length]?.src;

  useEffect(() => {
    if (!lightboxOpen) return;
    for (const source of [nextSource, previousSource]) {
      if (!source || preparedPhotos.current.has(source)) continue;
      const image = new Image();
      image.decoding = "async";
      image.onerror = () => preparedPhotos.current.delete(source);
      preparedPhotos.current.set(source, image);
      image.src = source;
    }
  }, [lightboxOpen, nextSource, previousSource]);

  useEffect(() => () => {
    for (const image of preparedPhotos.current.values()) image.onerror = null;
    preparedPhotos.current.clear();
  }, []);

  const openLightbox = (index: number) => {
    setViewerImageId(filtered[index]?.id ?? null);
    setLightboxOpen(true);
  };

  // Featured image is the selected one, falling back to first filtered
  const featured = filtered.find((img) => img.id === selectedImageId) || filtered[0];
  const featuredIndex = filtered.findIndex((img) => img.id === (featured?.id ?? -1));

  return (
    <>
      {/* Hero Banner */}
      <section className="bg-primary text-primary-foreground py-16 md:py-20">
        <div className="container-custom text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-3">
            Nethaji Vidhyalayam School Gallery
          </h1>
          <p className="text-xl md:text-2xl font-semibold text-accent mb-4">
            Smiles, Stories &amp; Celebrations
          </p>
          <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
            Every photo tells a story — of learning, laughter, talent and togetherness at Nethaji Vidhyalayam.
          </p>
          <StaffBannerAccess to="/parents-gallery?view=photos" />
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  // Reset to first image of the new category
                  const firstInCategory = galleryImages.find(
                    (img) => cat === "All" || img.category === cat
                  );
                  setSelectedImageId(firstInCategory?.id ?? galleryImages[0]?.id ?? 0);
                  setViewerImageId(firstInCategory?.id ?? null);
                }}
                className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                  selectedCategory === cat
                    ? "bg-accent text-accent-foreground shadow-md scale-105"
                    : "bg-primary text-primary-foreground hover:bg-primary/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {uploads.isPending && <p role="status" className="text-center mb-5 text-muted-foreground">Loading uploaded photos…</p>}
          {uploads.isError && <p role="alert" className="text-center mb-5">Uploaded photos could not be loaded. <button className="underline text-primary" onClick={() => void uploads.refetch()}>Retry photos</button></p>}

          {/* Featured Image Card */}
          {featured && (
            <div
            className="mb-12 bg-card rounded-2xl shadow-lg overflow-hidden cursor-pointer group border border-border"
              onClick={() => openLightbox(featuredIndex)}
            >
              <div className="flex flex-col md:flex-row">
                {/* Featured Image */}
                <div className="md:w-2/3 relative overflow-hidden">
                  <img
                    src={featured.src}
                    alt={featured.alt}
                    decoding="async"
                    className="w-full h-64 md:h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                  {/* Zoom overlay on hover */}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-all duration-500 flex items-center justify-center">
                    <ZoomIn className="h-10 w-10 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                </div>
                {/* Featured Info */}
                <div className="md:w-1/3 p-6 md:p-8 flex flex-col justify-center">
                  <span className="inline-block bg-accent text-accent-foreground px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider w-fit mb-4">
                    {featured.category}
                  </span>
                  <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {featured.alt}
                  </h2>
                  {featured.description && (
                    <div className="flex items-start gap-3 text-muted-foreground">
                      <Info className="h-5 w-5 mt-0.5 shrink-0 text-accent" />
                      <p className="text-sm leading-relaxed">{featured.description}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Image Grid — 4 columns like reference */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((image, index) => (
              <div
                key={image.id}
                className={`group relative overflow-hidden rounded-xl cursor-pointer bg-card border-2 shadow-sm hover:shadow-lg transition-all duration-300 ${
                  selectedImageId === image.id
                    ? "border-accent ring-2 ring-accent/30"
                    : "border-border"
                }`}
                onClick={() => setSelectedImageId(image.id)}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={image.thumbnail || image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-48 md:h-56 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                  {/* Zoom icon - opens lightbox */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openLightbox(index);
                    }}
                    className="absolute top-3 right-3 bg-white/80 hover:bg-white text-primary rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10"
                    aria-label="Zoom image"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/20 transition-all duration-500" />
                </div>
                {/* Title below image */}
                <div className="p-3">
                  <p className="text-sm font-semibold text-foreground truncate">{image.alt}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{image.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox with zoom effect */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors z-10"
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setViewerImageId(filtered[(currentImage - 1 + filtered.length) % filtered.length]?.id ?? null);
            }}
            className="absolute left-4 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="max-w-5xl w-full animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className={`relative ${activePhoto?.thumbnail ? "" : "min-h-40"}`} key={activePhoto?.src}>
              {activePhoto?.thumbnail && (
                <img
                  src={activePhoto.thumbnail}
                  alt=""
                  aria-hidden="true"
                  className="w-full max-h-[80vh] object-contain rounded-lg"
                />
              )}
              <img
                src={activePhoto?.src}
                alt={activePhoto?.alt}
                decoding="async"
                className={`${activePhoto?.thumbnail ? "absolute inset-0 h-full" : ""} w-full max-h-[80vh] object-contain rounded-lg ${readySource === activePhoto?.src && failedSource !== activePhoto?.src ? "opacity-100" : "opacity-0"}`}
                onLoad={() => {
                  setReadySource(activePhoto.src);
                  setFailedSource(null);
                }}
                onError={() => setFailedSource(activePhoto.src)}
              />
              {readySource !== activePhoto?.src && failedSource !== activePhoto?.src && (
                <span role="status" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs text-white">Loading sharp photo…</span>
              )}
              {failedSource === activePhoto?.src && (
                <span role="status" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs text-white">{activePhoto?.thumbnail ? "Sharp photo unavailable. Showing preview." : "Photo unavailable. Try another photo."}</span>
              )}
            </div>
            <div className="text-center mt-4 space-y-2">
              <span className="bg-accent/90 text-accent-foreground px-4 py-2 rounded-full text-sm font-medium">
                {filtered[currentImage]?.category} — {filtered[currentImage]?.alt}
              </span>
              {filtered[currentImage]?.description && (
                <p className="text-white/70 text-sm max-w-xl mx-auto mt-3">
                  {filtered[currentImage]?.description}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setViewerImageId(filtered[(currentImage + 1) % filtered.length]?.id ?? null);
            }}
            className="absolute right-4 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {filtered.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setViewerImageId(filtered[i]?.id ?? null);
                }}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === currentImage ? "bg-accent w-6" : "bg-white/50"
                }`}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Gallery;
