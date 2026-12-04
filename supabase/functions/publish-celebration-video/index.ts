import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { hasCelebrationStaffRole, resolveDirectMetaConfig, socialCaption, validateSocialSelection } from '../_shared/celebrationSocial.ts';
import { canExposeVideo } from '../_shared/celebrationVideo.ts';
import { metaVideoRequest, videoProcessingState } from '../_shared/metaVideo.ts';
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }).strict(),
  z.object({ action: z.literal('send'), postId: z.string().uuid(), platforms: z.array(z.enum(['facebook','instagram'])).min(1).max(2) }).strict(),
  z.object({ action: z.literal('check'), deliveryId: z.string().uuid() }).strict(),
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
    if (!parsed.success) return respond({ error: 'Invalid video post request' }, 400);
    const body = parsed.data;
    const meta = resolveDirectMetaConfig({ token: Deno.env.get('META_PAGE_ACCESS_TOKEN'), facebookPageId: Deno.env.get('META_FACEBOOK_PAGE_ID'), instagramAccountId: Deno.env.get('META_INSTAGRAM_ACCOUNT_ID') });
    if (body.action === 'status') return respond({ facebook: meta.facebookReady, instagram: meta.instagramReady });
    const readDelivery = async (id: string) => {
      const { data } = await admin.from('celebration_video_deliveries').select('id,post_id,platform,status,message,provider_id').eq('id', id).single();
      if (data && ['sending','publishing'].includes(data.status)) {
        // A stopped request must never result in an automatic second upload.
        const { data: stale } = await admin.from('celebration_video_deliveries').update({ status: 'uncertain', message: 'Delivery stopped before confirmation. Check the social account before posting again.', updated_at: new Date().toISOString() }).eq('id', id).eq('status', data.status).lt('updated_at', new Date(Date.now() - 180000).toISOString()).select('id,post_id,platform,status,message,provider_id').maybeSingle();
        return stale ?? data;
      }
      return data;
    };
    if (body.action === 'check') {
      const delivery = await readDelivery(body.deliveryId);
      if (!delivery) return respond({ error: 'Delivery not found' }, 404);
      if (delivery.status !== 'processing' || !delivery.provider_id) return respond({ delivery });
      const { data: post } = await admin.from('celebration_posts').select('media_type,is_published,show_on_home,show_on_events,video_path').eq('id', delivery.post_id).maybeSingle();
      if (!post || !canExposeVideo(post)) return respond({ error: 'Video is no longer published' }, 409);
      try {
        const result = await metaVideoRequest(`${delivery.provider_id}?fields=${delivery.platform === 'instagram' ? 'status_code' : 'status'}`, meta.token, 'GET', undefined, Deno.env.get('META_APP_SECRET'));
        const state = videoProcessingState(delivery.platform, result);
        if (state === 'processing') return respond({ delivery });
        if (state === 'failed') {
          await admin.from('celebration_video_deliveries').update({ status: 'failed', message: `${delivery.platform} could not process this MP4.`, updated_at: new Date().toISOString() }).eq('id', delivery.id).eq('status', 'processing');
        } else if (delivery.platform === 'facebook') {
          await admin.from('celebration_video_deliveries').update({ status: 'published', message: 'Facebook video published', updated_at: new Date().toISOString() }).eq('id', delivery.id).eq('status', 'processing');
        } else {
          const { data: claimed, error: claimError } = await admin.from('celebration_video_deliveries').update({ status: 'publishing', updated_at: new Date().toISOString() }).eq('id', delivery.id).eq('status', 'processing').select('id').maybeSingle();
          if (claimError) return respond({ error: 'Could not confirm delivery. Refresh status.' }, 503);
          if (claimed) {
            try {
              await metaVideoRequest(`${meta.instagramAccountId}/media_publish`, meta.token, 'POST', { creation_id: delivery.provider_id }, Deno.env.get('META_APP_SECRET'));
              await admin.from('celebration_video_deliveries').update({ status: 'published', message: 'Instagram Reel published', updated_at: new Date().toISOString() }).eq('id', delivery.id);
            } catch (error) {
              await admin.from('celebration_video_deliveries').update({ status: 'uncertain', message: error instanceof Error ? error.message : 'Check Instagram before sending again.', updated_at: new Date().toISOString() }).eq('id', delivery.id);
            }
          }
        }
      } catch (error) {
        // Read failures leave the uploaded container resumable, without re-uploading it.
        return respond({ error: error instanceof Error ? error.message : 'Could not check processing; refresh later.' }, 502);
      }
      return respond({ delivery: await readDelivery(delivery.id) });
    }
    const { data: post } = await admin.from('celebration_posts').select('*').eq('id', body.postId).maybeSingle();
    if (!post || !canExposeVideo(post) || !post.video_path) return respond({ error: 'Publish the video to the website first.' }, 400);
    if (post.video_branding) return respond({ error: 'For social posting, upload a finished MP4 with its logo and title already included.' }, 400);
    const caption = socialCaption(post.caption_en, post.caption_ta, 'bilingual');
    const invalid = validateSocialSelection(body.platforms, caption);
    if (invalid) return respond({ error: invalid }, 400);
    if (body.platforms.includes('facebook') && !meta.facebookReady || body.platforms.includes('instagram') && !meta.instagramReady) return respond({ error: 'Selected social account is not configured.' }, 400);
    const { data: signed, error: signError } = await admin.storage.from('celebration-videos').createSignedUrl(post.video_path, 86400);
    if (signError || !signed) return respond({ error: 'Could not prepare video for social posting.' }, 503);
    const deliveries = await Promise.all(body.platforms.map(async platform => {
      const { data: claim, error } = await admin.from('celebration_video_deliveries').insert({ post_id: post.id, platform, requested_by: auth.user.id }).select('id').single();
      if (error || !claim) {
        const { data: existing } = await admin.from('celebration_video_deliveries').select('id').eq('post_id', post.id).eq('platform', platform).maybeSingle();
        if (!existing) throw new Error('Could not reserve video delivery. No upload was started.');
        return readDelivery(existing.id);
      }
      try {
        const result = platform === 'facebook'
          ? await metaVideoRequest(`${meta.facebookPageId}/videos`, meta.token, 'POST', { file_url: signed.signedUrl, title: post.title, description: caption, published: true }, Deno.env.get('META_APP_SECRET'))
          : await metaVideoRequest(`${meta.instagramAccountId}/media`, meta.token, 'POST', { media_type: 'REELS', video_url: signed.signedUrl, caption, share_to_feed: true }, Deno.env.get('META_APP_SECRET'));
        if (typeof result.id !== 'string' || !/^\d+$/.test(result.id)) throw new Error('Upload did not return a confirmation. Check the social account.');
        await admin.from('celebration_video_deliveries').update({ status: 'processing', provider_id: result.id, message: `${platform} is processing the video. Refresh status to complete publication.`, updated_at: new Date().toISOString() }).eq('id', claim.id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Delivery could not be confirmed.';
        // A definite Meta rejection is safe to show as failed; transport failures are ambiguous.
        const definite = /\(code \d+\)|HTTP [45]\d\d/.test(message);
        await admin.from('celebration_video_deliveries').update({ status: definite ? 'failed' : 'uncertain', message, updated_at: new Date().toISOString() }).eq('id', claim.id);
      }
      return readDelivery(claim.id);
    }));
    return respond({ deliveries });
  } catch { return respond({ error: 'Could not complete video posting. Check delivery status before trying again.' }, 500); }
});