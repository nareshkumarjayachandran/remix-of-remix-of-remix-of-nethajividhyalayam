import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { hasCelebrationStaffRole } from '../_shared/celebrationSocial.ts';
import { isOwnedVideoPath, MAX_VIDEO_BYTES, validateVideoPublication } from '../_shared/celebrationVideo.ts';
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('publish'), path: z.string().max(120), title: z.string().max(160), captionEn: z.string().max(10000), captionTa: z.string().max(10000), eventDate: z.string().max(40), duration: z.number(), home: z.boolean(), events: z.boolean(), branding: z.boolean() }).strict(),
  z.object({ action: z.literal('visibility'), postId: z.string().uuid(), published: z.boolean() }).strict(),
  z.object({ action: z.literal('delete'), postId: z.string().uuid() }).strict(),
  z.object({ action: z.literal('download'), postId: z.string().uuid() }).strict(),
]);
const respond = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return respond({ error: 'Method not allowed' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return respond({ error: 'Video publishing unavailable' }, 503);
    const admin = createClient(url, key, { auth: { persistSession: false } });
    const bearer = req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (!bearer) return respond({ error: 'Staff sign-in required' }, 401);
    const { data: auth, error: authError } = await admin.auth.getUser(bearer);
    if (authError || !auth.user) return respond({ error: 'Staff sign-in required' }, 401);
    const { data: roles, error: roleError } = await admin.from('user_roles').select('role').eq('user_id', auth.user.id);
    if (roleError || !hasCelebrationStaffRole((roles ?? []).map(r => r.role))) return respond({ error: 'School staff permission required' }, 403);
    const text = await req.text();
    if (text.length > 90000) return respond({ error: 'Request too large' }, 413);
    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) return respond({ error: 'Check video details' }, 400);
    const body = parsed.data;
    if (body.action === 'publish') {
      const invalid = validateVideoPublication(body);
      if (invalid) return respond({ error: invalid }, 400);
      if (!isOwnedVideoPath(body.path, auth.user.id)) return respond({ error: 'Invalid video upload' }, 400);
      const folder = body.path.slice(0, body.path.lastIndexOf('/'));
      const { data: files, error: fileError } = await admin.storage.from('celebration-videos').list(folder, { search: 'reel.mp4', limit: 2 });
      const file = files?.find(f => f.name === 'reel.mp4');
      if (fileError || !file || file.metadata?.mimetype !== 'video/mp4' || !(file.metadata?.size > 0) || file.metadata.size > MAX_VIDEO_BYTES) return respond({ error: 'Upload a valid MP4 of 50 MB or smaller first.' }, 400);
      // The upload UUID is also the publication UUID: retries cannot create duplicate posts.
      const id = body.path.split('/')[1];
      const { data: existing } = await admin.from('celebration_posts').select('id,video_path').eq('id', id).maybeSingle();
      if (existing?.video_path === body.path) return respond({ postId: existing.id });
      const { error } = await admin.from('celebration_posts').insert({ id, title: body.title.trim(), subtitle: 'School Event Reel', greeting: body.captionEn.trim() || body.captionTa.trim(), event_date: body.eventDate, event_time: '', location: '', preset_id: 'event-reel', theme_id: 'royal-navy', caption_en: body.captionEn.trim(), caption_ta: body.captionTa.trim(), show_on_home: body.home, show_on_events: body.events, is_published: true, created_by: auth.user.id, media_type: 'video', video_path: body.path, video_duration: body.duration, video_branding: body.branding });
      if (error) return respond({ error: 'Could not publish video. Your uploaded file is saved; try again.' }, 500);
      return respond({ postId: id });
    }
    const { data: post } = await admin.from('celebration_posts').select('id,video_path').eq('id', body.postId).eq('media_type', 'video').maybeSingle();
    if (!post?.video_path) return respond({ error: 'Video not found' }, 404);
    if (body.action === 'download') {
      const { data, error } = await admin.storage.from('celebration-videos').createSignedUrl(post.video_path, 3600, { download: 'school-event-reel.mp4' });
      if (error || !data) return respond({ error: 'Download unavailable' }, 503);
      return respond({ downloadUrl: data.signedUrl });
    }
    if (body.action === 'visibility') {
      const { error } = await admin.from('celebration_posts').update({ is_published: body.published, updated_at: new Date().toISOString() }).eq('id', post.id);
      if (error) return respond({ error: 'Could not change visibility' }, 500);
    } else {
      // Hide first, then remove the private attachment; do not report success on storage failures.
      const { error: hideError } = await admin.from('celebration_posts').update({ is_published: false }).eq('id', post.id);
      if (hideError) return respond({ error: 'Could not hide video' }, 500);
      const { error: storageError } = await admin.storage.from('celebration-videos').remove([post.video_path]);
      if (storageError) return respond({ error: 'Video is hidden but could not be removed. Try again.' }, 500);
      const { error } = await admin.from('celebration_posts').delete().eq('id', post.id);
      if (error) return respond({ error: 'Could not remove video record' }, 500);
    }
    return respond({ ok: true });
  } catch { return respond({ error: 'Video request could not be completed' }, 400); }
});