import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Eye, EyeOff, Globe, Loader2, Lock, LogOut, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  createCelebrationPost,
  deleteCelebrationPost,
  fetchAllCelebrationsForStaff,
  setCelebrationPublished,
  type CelebrationPostRecord,
} from "@/lib/celebrationPosts";
import { validateCelebrationDraft, type CelebrationDraft } from "@/lib/celebrationPresets";

interface StaffPublishPanelProps {
  draft: CelebrationDraft;
}

const StaffPublishPanel = ({ draft }: StaffPublishPanelProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [showOnHome, setShowOnHome] = useState(true);
  const [showOnEvents, setShowOnEvents] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [posts, setPosts] = useState<CelebrationPostRecord[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const isStaff = role === "admin" || role === "staff";

  const loadRole = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    setRole(data?.role ?? null);
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      setPosts(await fetchAllCelebrationsForStaff());
    } catch {
      toast({ title: "Could not load published posts", variant: "destructive" });
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        void loadRole(u.id);
      } else {
        setRole(null);
        setPosts([]);
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        void loadRole(u.id).finally(() => setAuthLoading(false));
      } else {
        setAuthLoading(false);
      }
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadRole]);

  useEffect(() => {
    if (isStaff) void loadPosts();
  }, [isStaff, loadPosts]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSigningIn(false);
    if (error) {
      toast({ title: "Sign-in failed", description: error.message, variant: "destructive" });
      return;
    }
    setPassword("");
    toast({ title: "Signed in to Staff Publishing" });
  };

  const handlePublish = async () => {
    if (!user || !isStaff) return;
    const validationError = validateCelebrationDraft(draft);
    if (validationError) {
      toast({ title: "Check celebration details", description: validationError, variant: "destructive" });
      return;
    }
    if (!showOnHome && !showOnEvents) {
      toast({ title: "Select a page", description: "Choose Homepage, Events Page, or both.", variant: "destructive" });
      return;
    }
    setPublishing(true);
    try {
      await createCelebrationPost({
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim(),
        greeting: draft.greeting.trim(),
        event_date: draft.eventDate.trim(),
        event_time: draft.eventTime.trim(),
        location: draft.location.trim(),
        preset_id: draft.presetId,
        theme_id: draft.themeId,
        caption_en: draft.captionEn.trim(),
        caption_ta: draft.captionTa.trim(),
        show_on_home: showOnHome,
        show_on_events: showOnEvents,
        created_by: user.id,
      });
      toast({ title: "Published to school website!", description: "Your celebration banner is now live." });
      await loadPosts();
    } catch (err) {
      toast({
        title: "Publishing failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleToggle = async (post: CelebrationPostRecord) => {
    try {
      await setCelebrationPublished(post.id, !post.is_published);
      await loadPosts();
      toast({ title: post.is_published ? "Hidden from website" : "Shown on website" });
    } catch {
      toast({ title: "Could not update status", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCelebrationPost(id);
      await loadPosts();
      toast({ title: "Celebration removed" });
    } catch {
      toast({ title: "Could not delete post", variant: "destructive" });
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-primary flex items-center gap-2">
            <Globe className="w-5 h-5 text-accent" />
            Publish to School Website
          </h2>
          <p className="text-sm text-muted-foreground">
            Post this celebration directly to your Homepage announcement banner and Events page.
          </p>
        </div>
        {user && (
          <Button variant="outline" size="sm" onClick={() => void supabase.auth.signOut()}>
            <LogOut className="w-4 h-4 mr-1.5" /> Sign Out
          </Button>
        )}
      </div>

      {authLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
          <Loader2 className="w-4 h-4 animate-spin" /> Checking staff access...
        </div>
      ) : !user ? (
        <form onSubmit={handleSignIn} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end bg-muted/40 p-4 rounded-xl">
          <div className="space-y-1.5">
            <Label htmlFor="studio-staff-email">Staff Email</Label>
            <Input id="studio-staff-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@school.org" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="studio-staff-password">Password</Label>
            <Input id="studio-staff-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <Button type="submit" disabled={signingIn} className="w-full">
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Lock className="w-4 h-4 mr-1.5" />}
            Staff Sign In
          </Button>
        </form>
      ) : !isStaff ? (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
          Your account does not have school staff or admin permission to publish on the website.
        </p>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-muted/40 p-4 rounded-xl">
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <Checkbox checked={showOnHome} onCheckedChange={(v) => setShowOnHome(Boolean(v))} />
                Show on Homepage
              </label>
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <Checkbox checked={showOnEvents} onCheckedChange={(v) => setShowOnEvents(Boolean(v))} />
                Show on Events Page
              </label>
            </div>
            <Button onClick={() => void handlePublish()} disabled={publishing}>
              {publishing ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Globe className="w-4 h-4 mr-1.5" />}
              Publish Celebration
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Website Celebrations ({posts.length})</h3>
            {loadingPosts ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : posts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No celebrations published yet. Publish your first one above.</p>
            ) : (
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {posts.map((post) => (
                  <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-background">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">{post.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {post.event_date || "School Announcement"} • {post.is_published ? "Live" : "Hidden"}
                        {post.show_on_home ? " • Home" : ""}
                        {post.show_on_events ? " • Events" : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => void handleToggle(post)}>
                        {post.is_published ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                        {post.is_published ? "Hide" : "Show"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => void handleDelete(post.id)} aria-label={`Delete ${post.title}`}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffPublishPanel;