import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { fetchPublishedCelebrations, type CelebrationPostRecord } from "@/lib/celebrationPosts";
import PublishedPosterImage from "@/components/celebration/PublishedPosterImage";
import PublishedVideoPlayer from "@/components/celebration/PublishedVideoPlayer";

const HomeCelebrationBanner = () => {
  const [posts, setPosts] = useState<CelebrationPostRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublishedCelebrations({ homeOnly: true })
      .then((rows) => {
        if (active) setPosts(rows);
      })
      .catch(() => {
        // Keep homepage clean if announcements cannot load
      });
    return () => {
      active = false;
    };
  }, []);

  const latest = posts[0];
  if (!latest) return null;

  return (
    <section aria-label="School Celebration Announcement" className="pt-8 pb-12 px-4 bg-background text-foreground">
      <div className="container-custom !px-12 md:!px-16">
        {latest.media_type === 'video' ? <div className="mb-6"><PublishedVideoPlayer postId={latest.id} title={latest.title} date={latest.event_date} branding={latest.video_branding} /></div> : latest.banner_path && <div className="mb-6"><PublishedPosterImage postId={latest.id} title={latest.title} /></div>}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {latest.subtitle || "School Celebration"}
            </span>
            <h2 className="font-serif text-2xl md:text-3xl font-bold">{latest.title}</h2>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{latest.greeting}</p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs md:text-sm text-muted-foreground">
              {latest.event_date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" /> {latest.event_date}
                </span>
              )}
              {latest.event_time && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {latest.event_time}
                </span>
              )}
              {latest.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {latest.location}
                </span>
              )}
            </div>
          </div>
          <Link
            to="/events"
            className="shrink-0 inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90"
          >
            View School Events →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeCelebrationBanner;