import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Eye, EyeOff, Globe, Facebook, Instagram, Loader2, Lock, LogOut, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { buildFacebookShareUrl, celebrationShareUrl, fetchSocialDeliveries, hasFacebookDeliveryFailed, saveCelebrationArtwork, sendCelebrationSocial, socialCaption, socialPostingStatus, validateSocialSelection, type SocialDelivery, type SocialLanguage, type SocialPlatform, type SocialPostingStatus } from "@/lib/celebrationSocial";
import {
  createCelebrationPost,
  deleteCelebrationPost,
  fetchAllCelebrationsForStaff,
  setCelebrationPublished,
  type CelebrationPostRecord,
} from "@/lib/celebrationPosts";
import { validateCelebrationDraft, type CelebrationDraft } from "@/lib/celebrationPresets";
import DailyAutomationPanel from "@/components/celebration/DailyAutomationPanel";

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

  const [autoPost, setAutoPost] = useState(false);
  const [facebook, setFacebook] = useState(true);
  const [instagram, setInstagram] = useState(true);
  const [socialLanguage, setSocialLanguage] = useState<SocialLanguage>("bilingual");
  const [connectionStatus, setConnectionStatus] = useState("Checking connection...");
  const [socialReady, setSocialReady] = useState<SocialPostingStatus>({ configured: false, facebookReady: false, instagramReady: false });
  const [deliveries, setDeliveries] = useState<SocialDelivery[]>([]);
  const [publishStatus, setPublishStatus] = useState("");
  const [facebookFallback, setFacebookFallback] = useState<{ caption: string; shareUrl: string } | null>(null);
  const platforms: SocialPlatform[] = [...(facebook ? ["facebook" as const] : []), ...(instagram ? ["instagram" as const] : [])];

  const isStaff = role === "admin" || role === "staff";

  const loadRole = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    setRole(data?.some(r => r.role === "admin") ? "admin" : data?.some(r => r.role === "staff") ? "staff" : null);
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      setPosts(await fetchAllCelebrationsForStaff());
      setDeliveries(await fetchSocialDeliveries());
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
    if (isStaff) {
      void loadPosts();
      void socialPostingStatus()
        .then(status => {
          setSocialReady(status);
          if (status.facebookReady && status.instagramReady) setConnectionStatus("Direct Meta API connected (Facebook & Instagram)");
          else if (status.facebookReady) setConnectionStatus("Direct Meta API connected (Facebook only)");
          else if (status.instagramReady) setConnectionStatus("Direct Meta API connected (Instagram only)");
          else setConnectionStatus("Meta API setup required");
        })
        .catch(() => setConnectionStatus("Connection check unavailable"));
    }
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
    if (autoPost) {
      const socialError = validateSocialSelection(platforms, socialCaption(draft.captionEn, draft.captionTa, socialLanguage));
      if (socialError) {
        toast({ title: "Check social post", description: socialError, variant: "destructive" });
        return;
      }
    }
    setPublishing(true);
    setPublishStatus("");
    setFacebookFallback(null);
    try {
      const post = await createCelebrationPost({
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim(),
        greeting: draft.greeting.trim(),
        event_date: draft.showEventDetails === false ? "" : draft.eventDate.trim(),
        event_time: draft.showEventDetails === false ? "" : draft.eventTime.trim(),
        location: draft.showEventDetails === false ? "" : draft.location.trim(),
        preset_id: draft.presetId,
        theme_id: draft.themeId,
        caption_en: draft.captionEn.trim(),
        caption_ta: draft.captionTa.trim(),
        show_on_home: showOnHome,
        show_on_events: showOnEvents,
        created_by: user.id,
      });
      await saveCelebrationArtwork(post.id, user.id, draft);
      toast({ title: "Published to school website!", description: "Your celebration banner is now live." });
      if (autoPost) {
        const caption = socialCaption(draft.captionEn, draft.captionTa, socialLanguage);
        const shareUrl = celebrationShareUrl(showOnEvents);
        setPublishStatus("Website published • Publishing directly to social media...");
        try {
          const status = await socialPostingStatus();
          setSocialReady(status);
          if (!status.configured) throw new Error("Social setup needs attention; your website celebration is already published.");
          if (platforms.includes("facebook") && !status.facebookReady) throw new Error("Facebook credentials need attention.");
          if (platforms.includes("instagram") && !status.instagramReady) throw new Error("Instagram credentials need attention.");
          const delivery = await sendCelebrationSocial(post.id, user.id, draft, platforms, socialLanguage);
          setPublishStatus(`Website published • ${delivery.message}`);
          if (platforms.includes("facebook") && hasFacebookDeliveryFailed(delivery)) {
            setFacebookFallback({ caption, shareUrl });
          }
          const ok = delivery.status === "published";
          toast({ title: ok ? "Published to social media" : "Check social publication", description: delivery.message, variant: ok ? "default" : "destructive" });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Social posting unavailable.";
          setPublishStatus(`Website published • ${message}`);
          if (platforms.includes("facebook")) {
            setFacebookFallback({ caption, shareUrl });
          }
          toast({ title: "Website published; social delivery needs attention", description: message, variant: "destructive" });
        }
      } else setPublishStatus("Published to school website.");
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

  const handleFacebookFallbackShare = async (caption: string, shareUrl: string) => {
    try {
      if (caption.trim() && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(caption.trim());
      }
    } catch {
      // Clipboard access can fail in restricted browsers; still open the Facebook share dialog.
    }
    window.open(buildFacebookShareUrl(shareUrl, caption), "_blank", "noopener,noreferrer");
    toast({
      title: "Opening Facebook Share",
      description: "Caption copied to clipboard — paste it into your Facebook post if needed.",
    });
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
            Publish to Website &amp; Social Media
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
          <DailyAutomationPanel />
          <div className="space-y-4 border-y border-border py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Label htmlFor="social-auto-post" className="font-semibold">Social Media Auto-Post</Label>
                <p className="text-xs text-muted-foreground mt-1" role="status">{connectionStatus}</p>
              </div>
              <Switch id="social-auto-post" checked={autoPost} disabled={publishing} onCheckedChange={setAutoPost} />
            </div>
            {autoPost && <div className="space-y-3">
              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm"><Checkbox aria-label="Post to Facebook" checked={facebook} disabled={publishing} onCheckedChange={v => setFacebook(v === true)} /><Facebook className="w-4 h-4" />Facebook</label>
                <label className="flex items-center gap-2 text-sm"><Checkbox aria-label="Post to Instagram" checked={instagram} disabled={publishing} onCheckedChange={v => setInstagram(v === true)} /><Instagram className="w-4 h-4" />Instagram</label>
              </div>
              <div className="max-w-sm space-y-1.5">
                <Label htmlFor="social-caption-language">Social Caption Language</Label>
                <Select value={socialLanguage} disabled={publishing} onValueChange={v => setSocialLanguage(v as SocialLanguage)}>
                  <SelectTrigger id="social-caption-language"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="bilingual">English + Tamil</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ta">Tamil</SelectItem></SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">Facebook &amp; Instagram feed • Square banner • {[...socialCaption(draft.captionEn, draft.captionTa, socialLanguage)].length} caption characters</p>
              <p className="text-xs text-muted-foreground">
                {socialReady.configured ? "Posts directly through Meta Graph API. " : ""}
                Social posts remain online if you hide or delete the website announcement.
              </p>
            </div>}
          </div>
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
            <Button className="h-auto min-h-10 whitespace-normal" onClick={() => void handlePublish()} disabled={publishing}>
              {publishing ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Globe className="w-4 h-4 mr-1.5" />}
              {autoPost ? "Publish to Website & Social Media" : "Publish Celebration"}
            </Button>
          </div>

          {publishStatus && <p role="status" className="text-sm text-foreground break-words border-l-2 border-primary pl-3">{publishStatus}</p>}
          {facebookFallback && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
              <p className="text-sm text-foreground">
                Facebook auto-post failed. Use the 1-click fallback to share directly on Facebook:
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => void handleFacebookFallbackShare(facebookFallback.caption, facebookFallback.shareUrl)}
              >
                <Facebook className="w-4 h-4 mr-1.5" />
                Share to Facebook
              </Button>
            </div>
          )}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Website Celebrations ({posts.length})</h3>
            {loadingPosts ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : posts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No celebrations published yet. Publish your first one above.</p>
            ) : (
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {posts.map((post) => {
                  const postDeliveries = deliveries.filter(d => d.post_id === post.id);
                  const fbFailed = postDeliveries.some(hasFacebookDeliveryFailed);
                  return (
                  <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-background">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-foreground truncate">{post.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {post.event_date || "School Announcement"} • {post.is_published ? "Live" : "Hidden"}
                        {post.show_on_home ? " • Home" : ""}
                        {post.show_on_events ? " • Events" : ""}
                      </p>
                      {postDeliveries.map(d => <p key={d.id} className="text-xs text-muted-foreground mt-1 break-words">Social: {d.status === "published" ? "Published" : d.status === "partial" ? "Partially published" : d.status === "accepted" ? "Accepted" : d.status === "sending" ? "Publishing" : d.status} • {d.message || "Check Facebook/Instagram."}</p>)}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {fbFailed && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleFacebookFallbackShare(socialCaption(post.caption_en, post.caption_ta, socialLanguage), celebrationShareUrl(post.show_on_events))}
                        >
                          <Facebook className="w-4 h-4 mr-1" />
                          Share to Facebook
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => void handleToggle(post)}>
                        {post.is_published ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                        {post.is_published ? "Hide" : "Show"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => void handleDelete(post.id)} aria-label={`Delete ${post.title}`}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffPublishPanel;