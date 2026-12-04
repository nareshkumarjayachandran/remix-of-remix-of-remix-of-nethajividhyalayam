import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { hasCelebrationStaffRole, socialCaption } from '../_shared/celebrationSocial.ts';
import { canExposeVideo, MAX_VIDEO_BYTES } from '../_shared/celebrationVideo.ts';
import { youtubeUploadPrivacy, youtubeUploadSessionPath } from '../_shared/youtubeVideo.ts';
const GATEWAY = 'https://connector-gateway.lovable.dev/udc_school_youtube_publishing';
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }).strict(),
  z.object({ action: z.literal('send'), postId: z.string().uuid(), privacy: z.enum(['private','unlisted','public']), madeForKids: z.boolean() }).strict(),
  z.object({ action: z.literal('check'), postId: z.string().uuid() }).strict(),
]);
const respond = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return respond({ error: 'Method not allowed' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return respond({ error: 'Video posting unavailable' }, 503);
    const admin = createClient(url, key, { auth: { persistSession: false } });
    const bearer = req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (!bearer) return respond({ error: 'Staff sign-in required' }, 401);
    const { data: auth, error: authError } = await admin.auth.getUser(bearer);
    if (authError || !auth.user) return respond({ error: 'Staff sign-in required' }, 401);
    const { data: roles, error: roleError } = await admin.from('user_roles').select('role').eq('user_id', auth.user.id);
    if (roleError || !hasCelebrationStaffRole((roles ?? []).map(r => r.role))) return respond({ error: 'School staff permission required' }, 403);
    const text = await req.text();
    if (text.length > 2048) return respond({ error: 'Request too large' }, 413);
    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) return respond({ error: 'Invalid YouTube request' }, 400);
    const body = parsed.data;
    const appKey = Deno.env.get('LOVABLE_API_KEY'); const connectionKey = Deno.env.get('UDC_SCHOOL_YOUTUBE_PUBLISHING_API_KEY');
    if (!appKey || !connectionKey) return respond({ error: 'Connect the school YouTube channel first.' }, 503);
    const gatewayRequest = async (path: string, options: RequestInit = {}) => {
      const response = await fetch(`${GATEWAY}${path}`, { ...options, redirect: 'manual', signal: AbortSignal.timeout(60000), headers: { Authorization: `Bearer ${appKey}`, 'X-Connection-Api-Key': connectionKey, ...options.headers } });
      if (!response.ok && response.status !== 308) {
        const raw = await response.text();
        const detail = JSON.parse(raw)?.error?.message ?? `YouTube returned HTTP ${response.status}`;
        throw new Error(String(detail).replace(/https?:\/\/\S+/g, '[Google settings link]').slice(0, 500));
      }
      return response;
    };
    if (body.action === 'check') {
      const { data: upload } = await admin.from('celebration_youtube_uploads').select('id,post_id,status,video_id,privacy,message,updated_at').eq('post_id', body.postId).maybeSingle();
      if (!upload) return respond({ upload: null });
      if (upload.status === 'sending' && Date.now() - new Date(upload.updated_at).getTime() > 300000) {
        await admin.from('celebration_youtube_uploads').update({ status: 'uncertain', message: 'Upload stopped before confirmation. Check YouTube Studio before uploading again.' }).eq('id', upload.id).eq('status', 'sending');
        return respond({ upload: { ...upload, status: 'uncertain', message: 'Check YouTube Studio before uploading again.' } });
      }
      if (upload.status === 'processing' && upload.video_id) {
        const response = await gatewayRequest(`/youtube/v3/videos?part=status,processingDetails&id=${encodeURIComponent(upload.video_id)}`);
        const result = await response.json();
        const video = result.items?.[0];
        const state = video?.status?.uploadStatus;
        if (state === 'processed' || ['failed','rejected','deleted'].includes(state)) {
          const status = state === 'processed' ? 'published' : 'failed';
          const privacy = youtubeUploadPrivacy(video.status);
          const message = status === 'published' ? `YouTube upload ready (${privacy})` : 'YouTube could not process this upload.';
          const { data } = await admin.from('celebration_youtube_uploads').update({ status, privacy, message, updated_at: new Date().toISOString() }).eq('id', upload.id).select('id,post_id,status,video_id,privacy,message').single();
          return respond({ upload: data });
        }
      }
      return respond({ upload });
    }
    // Verify channel access before claiming an upload or creating any video.
    const channelsResponse = await gatewayRequest('/youtube/v3/channels?part=snippet&mine=true');
    const channels = await channelsResponse.json();
    const channel = channels.items?.[0];
    if (!channel?.id) return respond({ error: 'No YouTube channel found for the connected account.' }, 400);
    if (body.action === 'status') return respond({ ready: true, channelName: channel.snippet?.title ?? 'School YouTube channel', channelId: channel.id });
    const { data: post } = await admin.from('celebration_posts').select('*').eq('id', body.postId).maybeSingle();
    if (!post || !canExposeVideo(post) || !post.video_path) return respond({ error: 'Publish the video to the website first.' }, 400);
    if (post.video_branding) return respond({ error: 'Upload a finished MP4 with its logo and title included before sending to YouTube.' }, 400);
    const description = socialCaption(post.caption_en, post.caption_ta, 'bilingual');
    if ([...post.title].length > 100 || [...description].length > 5000) return respond({ error: 'YouTube needs a title of 100 characters or fewer and a caption of 5,000 characters or fewer.' }, 400);
    const { data: existing } = await admin.from('celebration_youtube_uploads').select('id,post_id,status,video_id,privacy,message').eq('post_id', post.id).maybeSingle();
    if (existing) return respond({ upload: existing });
    const { data: signed, error: signError } = await admin.storage.from('celebration-videos').createSignedUrl(post.video_path, 3600);
    if (signError || !signed) return respond({ error: 'Could not prepare video.' }, 503);
    const fileResponse = await fetch(signed.signedUrl, { redirect: 'error', signal: AbortSignal.timeout(60000) });
    if (!fileResponse.ok) return respond({ error: 'Could not load saved video.' }, 503);
    const file = await fileResponse.blob();
    if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) return respond({ error: 'Video must be 50 MB or smaller.' }, 400);
    const { data: claim, error: claimError } = await admin.from('celebration_youtube_uploads').insert({ post_id: post.id, requested_by: auth.user.id, privacy: body.privacy, made_for_kids: body.madeForKids }).select('id').single();
    if (claimError || !claim) return respond({ error: 'An upload for this event already exists. Refresh status.' }, 409);
    let started = false;
    try {
      started = true;
      const sessionResponse = await gatewayRequest('/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Length': String(file.size), 'X-Upload-Content-Type': 'video/mp4' }, body: JSON.stringify({ snippet: { title: post.title, description, categoryId: '27' }, status: { privacyStatus: body.privacy, selfDeclaredMadeForKids: body.madeForKids } }) });
      const sessionPath = youtubeUploadSessionPath(sessionResponse.headers.get('Location') ?? '');
      if (!sessionPath) throw new Error('YouTube did not return a usable upload session. No retry was started.');
      const chunkSize = 8 * 1024 * 1024;
      let result: { id?: string; status?: { privacyStatus?: string } } | null = null;
      for (let offset = 0; offset < file.size; offset += chunkSize) {
        const end = Math.min(offset + chunkSize, file.size);
        const response = await gatewayRequest(sessionPath, { method: 'PUT', headers: { 'Content-Type': 'video/mp4', 'Content-Range': `bytes ${offset}-${end - 1}/${file.size}` }, body: file.slice(offset, end) });
        if (response.status === 308) {
          if (end === file.size) throw new Error('YouTube did not confirm the final video chunk. Check YouTube Studio.');
        } else {
          result = await response.json();
          break;
        }
      }
      if (!result?.id) throw new Error('Upload confirmation unavailable. Check YouTube Studio before trying again.');
      const privacy = youtubeUploadPrivacy(result.status ?? {});
      await admin.from('celebration_youtube_uploads').update({ video_id: result.id, status: 'processing', privacy, message: `YouTube is processing the upload (${privacy}).`, updated_at: new Date().toISOString() }).eq('id', claim.id);
    } catch (error) {
      await admin.from('celebration_youtube_uploads').update({ status: started ? 'uncertain' : 'failed', message: error instanceof Error ? error.message : 'Check YouTube Studio before uploading again.', updated_at: new Date().toISOString() }).eq('id', claim.id);
    }
    const { data: upload } = await admin.from('celebration_youtube_uploads').select('id,post_id,status,video_id,privacy,message').eq('id', claim.id).single();
    return respond({ upload });
  } catch (error) { return respond({ error: error instanceof Error ? error.message : 'YouTube upload unavailable' }, 502); }
});