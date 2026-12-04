import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { canExposeVideo } from '../_shared/celebrationVideo.ts';
const respond = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return respond({ error: 'Method not allowed' }, 405);
  try {
    const body = await req.json();
    if (typeof body?.postId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.postId)) return respond({ error: 'Invalid event' }, 400);
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return respond({ error: 'Video unavailable' }, 503);
    const admin = createClient(url, key, { auth: { persistSession: false } });
    const { data: post, error } = await admin.from('celebration_posts').select('media_type,is_published,show_on_home,show_on_events,video_path').eq('id', body.postId).maybeSingle();
    if (error) return respond({ error: 'Video unavailable' }, 503);
    if (!post || !canExposeVideo(post) || !post.video_path) return respond({ error: 'Video not found' }, 404);
    const { data, error: signError } = await admin.storage.from('celebration-videos').createSignedUrl(post.video_path, 3600);
    if (signError || !data) return respond({ error: 'Video unavailable' }, 503);
    return respond({ videoUrl: data.signedUrl });
  } catch { return respond({ error: 'Video unavailable' }, 400); }
});