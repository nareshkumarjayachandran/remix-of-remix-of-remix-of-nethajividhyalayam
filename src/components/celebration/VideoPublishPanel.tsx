import { GuidanceButton } from './GuidanceButton';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Facebook, Globe, Instagram, Loader2, Lock, RefreshCw, Trash2, Youtube } from 'lucide-react';
import { useStaffPublishingAccess } from '@/hooks/useStaffPublishingAccess';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { invokeVideo, uploadEventReel, validateVideoPublication, type VideoDelivery, type YouTubeUpload } from '@/lib/celebrationVideoPublishing';
import { type CelebrationPostRecord } from '@/lib/celebrationPosts';
import { buildFacebookShareUrl, celebrationShareUrl } from '@/lib/celebrationSocial';
import { VIDEO_CAPTION_STYLES, VIDEO_HASHTAG_BUNDLES, addVideoHashtags, buildVideoCaption, type VideoCaptionLanguage, type VideoCaptionStyle } from '@/lib/videoCaptions';

type Props = { file: File | null; duration: number; title: string; date: string; alreadyBranded: boolean; onBusyChange: (busy: boolean) => void };

export default function VideoPublishPanel({ file, duration, title, date, alreadyBranded, onBusyChange }: Props) {
  const { user, isStaff: staff, checking, error: accessError } = useStaffPublishingAccess();
  const signedIn = Boolean(user);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionTa, setCaptionTa] = useState('');
  const [capStyle, setCapStyle] = useState<VideoCaptionStyle>('full');
  const [capLang, setCapLang] = useState<VideoCaptionLanguage>('en');
  const [capAbout, setCapAbout] = useState('');
  const generateCaption = () => { const c = buildVideoCaption({ title, date, description: capAbout, style: capStyle, language: capLang }); setCaptionEn(c.captionEn); setCaptionTa(c.captionTa); };
  const addTags = (tags: string) => { setCaptionEn(c => addVideoHashtags(c, tags).caption); setCaptionTa(c => addVideoHashtags(c, tags).caption); };
  const [home, setHome] = useState(true);
  const [events, setEvents] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [posts, setPosts] = useState<CelebrationPostRecord[]>([]);
  const [deliveries, setDeliveries] = useState<VideoDelivery[]>([]);
  const [youtubeUploads, setYoutubeUploads] = useState<YouTubeUpload[]>([]);
  const [meta, setMeta] = useState({ facebook: false, instagram: false });
  const [youtube, setYoutube] = useState({ ready: false, channelName: '', error: '' });
  const [privacy, setPrivacy] = useState<'private' | 'unlisted' | 'public'>('private');
  const [audience, setAudience] = useState('');
  const [publishedFile, setPublishedFile] = useState<File | null>(null);
  const upload = useRef<{ file: File; id: string; path?: string } | null>(null);

  const loadPosts = useCallback(async () => {
    const { data, error } = await supabase.from('celebration_posts').select('id,title,subtitle,greeting,event_date,event_time,location,preset_id,theme_id,caption_en,caption_ta,show_on_home,show_on_events,is_published,created_at,banner_path,media_type,video_path,video_duration,video_branding').eq('media_type', 'video').order('created_at', { ascending: false });
    if (error) throw error;
    setPosts((data ?? []) as CelebrationPostRecord[]);
    const [{ data: metaRows, error: metaError }, { data: ytRows, error: ytError }] = await Promise.all([
      supabase.from('celebration_video_deliveries').select('id,post_id,platform,status,message'),
      supabase.from('celebration_youtube_uploads').select('id,post_id,status,message,video_id,privacy'),
    ]);
    if (metaError || ytError) throw metaError ?? ytError;
    setDeliveries(metaRows ?? []); setYoutubeUploads(ytRows ?? []);
  }, []);

  useEffect(() => {
    if (!staff) { setPosts([]); return; }
    let mounted = true;
    void loadPosts().catch(() => { if (mounted) setMessage('Could not load saved videos.'); });
    void invokeVideo<{ facebook: boolean; instagram: boolean }>('publish-celebration-video', { action: 'status' }).then(data => { if (mounted) setMeta(data); }).catch(() => undefined);
    void invokeVideo<{ ready: boolean; channelName: string }>('publish-celebration-youtube', { action: 'status' }).then(data => { if (mounted) setYoutube({ ...data, error: '' }); }).catch(error => { if (mounted) setYoutube({ ready: false, channelName: '', error: error.message }); });
    return () => { mounted = false; };
  }, [staff, loadPosts]);

  const run = async (operation: () => Promise<void>) => {
    setBusy(true); onBusyChange(true); setMessage('');
    try { await operation(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Video request failed.'); }
    finally { setBusy(false); onBusyChange(false); }
  };

  const publish = () => run(async () => {
    if (!file) throw new Error('Upload an MP4 first.');
    const invalid = validateVideoPublication({ title, duration, home, events });
    if (invalid) throw new Error(invalid);
    if (!upload.current || upload.current.file !== file) upload.current = { file, id: crypto.randomUUID() };
    const selected = upload.current;
    setMessage('Uploading video…');
    if (!selected.path) selected.path = await uploadEventReel(file, duration, selected.id);
    await invokeVideo('celebration-video', { action: 'publish', path: selected.path, title, duration, home, events, branding: !alreadyBranded, captionEn, captionTa, eventDate: date });
    setPublishedFile(file);
    setMessage('Website video published. Social uploads start only when you choose a destination below.');
    await loadPosts();
  });

  const sendMeta = (post: CelebrationPostRecord, platform: 'facebook' | 'instagram') => run(async () => {
    if (!window.confirm(`Send “${post.title}” to ${platform === 'facebook' ? 'Facebook' : 'Instagram'} now?`)) return;
    const result = await invokeVideo<{ deliveries: VideoDelivery[] }>('publish-celebration-video', { action: 'send', postId: post.id, platforms: [platform] });
    setMessage(result.deliveries.map(d => `${d.platform}: ${d.message}`).join(' · '));
    await loadPosts();
  });

  const sendYoutube = (post: CelebrationPostRecord) => run(async () => {
    if (!audience) throw new Error('Choose whether this video is made for kids before uploading to YouTube.');
    if (!window.confirm(`Upload “${post.title}” to ${youtube.channelName} with ${privacy} visibility?`)) return;
    setMessage('Uploading to YouTube…');
    const result = await invokeVideo<{ upload: YouTubeUpload }>('publish-celebration-youtube', { action: 'send', postId: post.id, privacy, madeForKids: audience === 'kids' });
    setMessage(result.upload.message); await loadPosts();
  });

  const refresh = (post: CelebrationPostRecord) => run(async () => {
    const rows = deliveries.filter(d => d.post_id === post.id && ['processing','sending','publishing'].includes(d.status));
    for (const delivery of rows) await invokeVideo('publish-celebration-video', { action: 'check', deliveryId: delivery.id });
    if (youtubeUploads.some(u => u.post_id === post.id)) await invokeVideo('publish-celebration-youtube', { action: 'check', postId: post.id });
    await loadPosts(); setMessage('Video delivery status refreshed.');
  });

  if (checking) return <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin" />Checking staff sign-in…</div>;
  if (accessError) return <p className="text-sm text-muted-foreground">Could not check staff access. Please refresh and try again.</p>;
  if (!staff) return <div className="border-t border-border pt-5 space-y-3">
    <h3 className="flex items-center gap-2 font-semibold"><Lock className="w-4 h-4" />Staff Video Publishing</h3>
    {signedIn ? <p className="text-sm text-muted-foreground">This account does not have school staff publishing access.</p> : <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={event => { event.preventDefault(); void run(async () => { const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) throw error; setPassword(''); }); }}>
      <Input type="email" autoComplete="username" required aria-label="Video staff email" placeholder="Staff email" value={email} onChange={e => setEmail(e.target.value)} />
      <Input type="password" autoComplete="current-password" required aria-label="Video staff password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      <Button type="submit" disabled={busy}><Lock className="w-4 h-4 mr-2" />Sign In</Button>
    </form>}
    {message && <p role="status" className="text-sm text-destructive">{message}</p>}
  </div>;

  return <div className="space-y-6 border-t border-border pt-5">
    <h3 className="font-serif text-xl font-bold text-primary">Publish Event Video</h3>
    <fieldset disabled={busy || publishedFile === file && file !== null} className="grid gap-4 md:grid-cols-2">
      <div className="md:col-span-2 space-y-3 rounded-lg border border-border bg-muted/40 p-3">
        <p className="font-semibold text-sm">Caption Generator</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor="cap-style">Caption Style</Label><Select value={capStyle} onValueChange={v => setCapStyle(v as VideoCaptionStyle)}><SelectTrigger id="cap-style"><SelectValue /></SelectTrigger><SelectContent>{VIDEO_CAPTION_STYLES.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1"><Label htmlFor="cap-lang">Caption Language</Label><Select value={capLang} onValueChange={v => setCapLang(v as VideoCaptionLanguage)}><SelectTrigger id="cap-lang"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="ta">Tamil</SelectItem><SelectItem value="bilingual">English + Tamil</SelectItem></SelectContent></Select></div>
        </div>
        <div className="space-y-1"><Label htmlFor="cap-about">What happens in the video (optional)</Label><Input id="cap-about" value={capAbout} onChange={e => setCapAbout(e.target.value)} maxLength={300} placeholder="e.g. Our student demonstrates a volcano eruption experiment" /></div>
        <Button type="button" size="sm" onClick={generateCaption}><RefreshCw className="w-4 h-4 mr-2" />Generate Caption</Button>
        <div className="space-y-1.5"><p className="text-xs font-medium text-muted-foreground">Quick-add hashtags</p><div className="flex flex-wrap gap-1.5">{VIDEO_HASHTAG_BUNDLES.map(b => <button key={b.id} type="button" onClick={() => addTags(b.tags)} className="px-2.5 py-1 rounded-full text-xs font-medium border border-border bg-muted/50 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">{b.label}</button>)}</div></div>
      </div>
      <div className="space-y-2"><Label htmlFor="reel-caption-en">English Caption</Label><Textarea id="reel-caption-en" value={captionEn} onChange={e => setCaptionEn(e.target.value)} rows={3} maxLength={5000} /></div>
      <div className="space-y-2"><Label htmlFor="reel-caption-ta">Tamil Caption</Label><Textarea id="reel-caption-ta" value={captionTa} onChange={e => setCaptionTa(e.target.value)} rows={3} maxLength={5000} /></div>
      <div className="flex flex-wrap gap-5 md:col-span-2">
        <Label className="flex items-center gap-2"><Checkbox checked={home} onCheckedChange={v => setHome(v === true)} />Homepage</Label>
        <Label className="flex items-center gap-2"><Checkbox checked={events} onCheckedChange={v => setEvents(v === true)} />Events Page</Label>
      </div>
    </fieldset>
    <GuidanceButton onClick={() => void publish()} disabled={busy} blockedReason={!file ? "Finish Bake Logo & Title into MP4 in Step 3, or create a photo-only reel and select Use Photo-Only Reel for Publishing." : publishedFile === file ? "This video is already published. Use the saved video controls below." : validateVideoPublication({ title, duration, home, events })} focusSelector={!title.trim() ? "#reel-title" : undefined}>{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Globe className="w-4 h-4 mr-2" />}{publishedFile === file && file ? 'Website Video Published' : 'Publish Video to Website'}</GuidanceButton>
    {!file && <p className="text-xs text-muted-foreground">Website publishing unlocks when your finished MP4 is ready in Step 3.</p>}
    {message && <p role="status" className="text-sm text-foreground break-words">{message}</p>}
    <div className="space-y-3 border-t border-border pt-5">
      <h3 className="font-semibold flex items-center gap-2"><Youtube className="w-5 h-5" />YouTube Upload Settings</h3>
      <p className="text-sm text-muted-foreground break-words">{youtube.ready ? `Connected channel: ${youtube.channelName}` : youtube.error || 'Checking school YouTube channel…'}</p>
      {!youtube.ready && <div className="flex flex-wrap gap-2"><Button variant="outline" asChild><a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener noreferrer">Enable YouTube Data API</a></Button><Button variant="outline" disabled={busy} onClick={() => void run(async () => { const data = await invokeVideo<{ ready: boolean; channelName: string }>('publish-celebration-youtube', { action: 'status' }); setYoutube({ ...data, error: '' }); })}><RefreshCw className="w-4 h-4 mr-2" />Recheck YouTube</Button></div>}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-2"><Label>YouTube Visibility</Label><Select value={privacy} onValueChange={v => { if (v === 'private' || v === 'unlisted' || v === 'public') setPrivacy(v); }}><SelectTrigger aria-label="YouTube visibility"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="private">Private</SelectItem><SelectItem value="unlisted">Unlisted</SelectItem><SelectItem value="public">Public</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label>YouTube Audience</Label><Select value={audience} onValueChange={setAudience}><SelectTrigger aria-label="YouTube audience"><SelectValue placeholder="Choose audience" /></SelectTrigger><SelectContent><SelectItem value="kids">Yes, made for kids</SelectItem><SelectItem value="not-kids">No, not made for kids</SelectItem></SelectContent></Select></div>
      </div>
      <p className="text-xs text-muted-foreground">YouTube may keep uploads private until Google approves your upload application.</p>
    </div>
    {posts.length > 0 && <div className="space-y-4 border-t border-border pt-5">
      <h3 className="font-serif text-xl font-bold text-primary">Saved Event Reels</h3>
      {posts.map(post => {
        const rows = deliveries.filter(d => d.post_id === post.id);
        const yt = youtubeUploads.find(u => u.post_id === post.id);
        const facebookFailure = rows.some(d => d.platform === 'facebook' && d.status === 'failed');
        return <article key={post.id} className="border border-border rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h4 className="font-semibold break-words">{post.title}</h4><p className="text-xs text-muted-foreground">{post.is_published ? 'Website published' : 'Hidden from website'} · {post.video_duration?.toFixed(1)} seconds</p></div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" title="Download original MP4" aria-label={`Download ${post.title}`} disabled={busy} onClick={() => void run(async () => { const data = await invokeVideo<{ downloadUrl: string }>('celebration-video', { action: 'download', postId: post.id }); const a = document.createElement('a'); a.href = data.downloadUrl; a.download = 'school-event-reel.mp4'; a.click(); })}><Download className="w-4 h-4" /></Button>
              <Button variant="outline" size="icon" title={post.is_published ? 'Hide video' : 'Show video'} aria-label={`${post.is_published ? 'Hide' : 'Show'} ${post.title}`} disabled={busy} onClick={() => void run(async () => { await invokeVideo('celebration-video', { action: 'visibility', postId: post.id, published: !post.is_published }); await loadPosts(); })}>{post.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
              <Button variant="outline" size="icon" title="Delete video" aria-label={`Delete ${post.title}`} disabled={busy} onClick={() => { if (window.confirm(`Delete “${post.title}” from the website? Social copies are not removed.`)) void run(async () => { await invokeVideo('celebration-video', { action: 'delete', postId: post.id }); await loadPosts(); }); }}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
          {post.video_branding && <p className="text-xs text-muted-foreground">Logo and title are website-player overlays only. For social uploads, use “Bake Logo &amp; Title into MP4” before publishing.</p>}
          <div className="flex flex-wrap gap-2">
            <GuidanceButton variant="outline" disabled={busy} blockedReason={!post.is_published ? "Show this video on the website first using Show video." : post.video_branding ? "This video has player overlays only. Bake Logo & Title into MP4 and publish the finished file before social delivery." : !meta.facebook ? "Facebook is not ready for video delivery. Check its connection before sending." : rows.some(d => d.platform === 'facebook') ? "A Facebook delivery already exists. Check its status or use Refresh Status; do not send a duplicate." : null} onClick={() => void sendMeta(post, 'facebook')}><Facebook className="w-4 h-4 mr-2" />Send to Facebook</GuidanceButton>
            <GuidanceButton variant="outline" disabled={busy} blockedReason={!post.is_published ? "Show this video on the website first using Show video." : post.video_branding ? "This video has player overlays only. Bake Logo & Title into MP4 and publish the finished file before social delivery." : !meta.instagram ? "Instagram is not ready for video delivery. Check its connection before sending." : rows.some(d => d.platform === 'instagram') ? "A Instagram delivery already exists. Check its status or use Refresh Status; do not send a duplicate." : null} onClick={() => void sendMeta(post, 'instagram')}><Instagram className="w-4 h-4 mr-2" />Send to Instagram</GuidanceButton>
            <GuidanceButton variant="outline" disabled={busy} blockedReason={!post.is_published ? "Show this video on the website first using Show video." : !youtube.ready ? "YouTube is not ready. Check YouTube Upload Settings and use Recheck YouTube." : yt ? "A YouTube upload already exists. Check its status or use Refresh Status; do not upload a duplicate." : !audience ? "Please choose YouTube Audience before uploading." : null} focusSelector={!audience ? '[aria-label="YouTube audience"]' : undefined} onClick={() => void sendYoutube(post)}><Youtube className="w-4 h-4 mr-2" />Upload to YouTube</GuidanceButton>
            {(rows.length > 0 || yt) && <Button variant="outline" disabled={busy} onClick={() => void refresh(post)}><RefreshCw className="w-4 h-4 mr-2" />Refresh Status</Button>}
          </div>
          {rows.map(d => <p key={d.id} className="text-sm break-words">{d.platform === 'facebook' ? 'Facebook' : 'Instagram'}: {d.status} · {d.message}</p>)}
          {yt && <p className="text-sm break-words">YouTube: {yt.status} · {yt.message} {yt.video_id && <a className="text-primary underline" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/watch?v=${encodeURIComponent(yt.video_id)}`}>View Upload</a>}</p>}
          {facebookFailure && <Button variant="outline" asChild><a href={buildFacebookShareUrl(celebrationShareUrl(post.show_on_events), post.caption_en || post.caption_ta)} target="_blank" rel="noopener noreferrer"><Facebook className="w-4 h-4 mr-2" />Share Website Link to Facebook</a></Button>}
        </article>;
      })}
    </div>}
  </div>;
}