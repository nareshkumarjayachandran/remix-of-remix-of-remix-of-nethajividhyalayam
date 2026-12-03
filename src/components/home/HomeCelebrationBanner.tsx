import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { fetchPublishedCelebrations, type CelebrationPostRecord } from "@/lib/celebrationPosts";
import { getThemeById } from "@/lib/celebrationPresets";
import PublishedPosterImage from "@/components/celebration/PublishedPosterImage";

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

  const theme = getThemeById(latest.theme_id);

  return (
    <section aria-label="School Celebration Announcement" className="py-5 px-4 bg-background">
      <div
        className="container-custom rounded-2xl p-6 md:p-8 shadow-lg border-2"
        style={{
          background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.bgEnd})`,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
      >
        {latest.banner_path && <div className="mb-6"><PublishedPosterImage postId={latest.id} title={latest.title} /></div>}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {latest.subtitle || "School Celebration"}
            </span>
            <h2 className="font-serif text-2xl md:text-3xl font-bold">{latest.title}</h2>
            <p className="text-sm md:text-base opacity-90 leading-relaxed">{latest.greeting}</p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs md:text-sm opacity-90">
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
            className="shrink-0 inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
          >
            View School Events →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeCelebrationBanner;