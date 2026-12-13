import ShareButtons from '@/components/common/ShareButtons';
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { fetchLatestHomeCelebrations } from "@/lib/celebrationPosts";
import PublishedPosterImage from "@/components/celebration/PublishedPosterImage";
import PublishedVideoPlayer from "@/components/celebration/PublishedVideoPlayer";

const HomeCelebrationBanner = () => {
  const { data: posts = [] } = useQuery({
    queryKey: ["latest-home-celebrations"],
    queryFn: fetchLatestHomeCelebrations,
  });
  if (!posts.length) return null;

  return (
    <section aria-label="School Celebration Announcement" className="pt-8 pb-12 px-4 bg-background text-foreground">
      <div className="container-custom">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary">Latest Celebration Announcements</h2>
          <Link to="/events" className="shrink-0 inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90">
            View School Events →
          </Link>
        </div>
        <div className={`grid grid-cols-1 gap-6 items-start ${posts.length > 1 ? "md:grid-cols-2" : "max-w-2xl mx-auto"}`}>
          {posts.map((post) => (
          <article key={post.id} aria-label={post.media_type === "video" ? "Latest video announcement" : "Latest poster announcement"} className="min-w-0 rounded-lg p-4 border border-border bg-card text-card-foreground flex flex-col gap-4">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">{post.media_type === "video" ? "Latest Video" : "Latest Poster"}</p>
            {post.media_type === "video" ? <PublishedVideoPlayer postId={post.id} title={post.title} date={post.event_date} branding={post.video_branding} /> : post.banner_path && <PublishedPosterImage postId={post.id} title={post.title} />}
          <div className="space-y-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {post.subtitle || "School Celebration"}
            </span>
            <h3 className="font-serif text-2xl font-bold break-words">{post.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed break-words">{post.greeting}</p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground">
              {post.event_date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" /> {post.event_date}
                </span>
              )}
              {post.event_time && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {post.event_time}
                </span>
              )}
              {post.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {post.location}
                </span>
              )}
            </div>
            <ShareButtons path="/events" text={post.title} className="pt-2" />
          </div>
          </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeCelebrationBanner;