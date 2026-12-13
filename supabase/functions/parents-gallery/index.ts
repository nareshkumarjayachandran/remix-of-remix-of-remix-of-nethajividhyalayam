import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { validAlbumLink, validPhotoPaths, PARENT_PHOTO_MAX_BYTES } from '../_shared/parentsGalleryRules.ts';
const id = z.string().uuid();
const albumFields = { title: z.string().trim().min(1).max(160), event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), description: z.string().max(2000), external_url: z.string().max(2048).refine(validAlbumLink, 'Use a secure Google Drive, OneDrive or Dropbox link.'), external_label: z.string().max(160), is_published: z.boolean(), passcode: z.string().min(6).max(64).or(z.literal('')) };
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('catalog') }).strict(),
  z.object({ action: z.literal('unlock'), albumId: id, passcode: z.string().min(1).max(64) }).strict(),
  z.object({ action: z.literal('photos'), albumId: id, token: z.string().min(32).max(128), page: z.number().int().min(0).max(10000) }).strict(),
  z.object({ action: z.literal('original'), albumId: id, token: z.string().min(32).max(128), photoId: id, download: z.boolean() }).strict(),
  z.object({ action: z.literal('staff-list') }).strict(),
  z.object({ action: z.literal('save'), albumId: id.optional(), ...albumFields }).strict(),
  z.object({ action: z.literal('add-photo'), albumId: id, photoId: id, original_path: z.string().max(200), thumbnail_path: z.string().max(200), file_name: z.string().min(1).max(255), file_size: z.number().int().positive().max(PARENT_PHOTO_MAX_BYTES) }).strict(),
  z.object({ action: z.literal('staff-photos'), albumId: id, page: z.number().int().min(0).max(10000) }).strict(),
  z.object({ action: z.literal('delete-photo'), albumId: id, photoId: id }).strict(),
  z.object({ action: z.literal('delete-album'), albumId: id }).strict(),
]);
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const hash = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))).map(x => x.toString(16).padStart(2,'0')).join('');
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return response({ error: 'Method not allowed' }, 405);
  try {
    const text = await req.text();
    if (text.length > 12000) return response({ error: 'Request too large' }, 413);
    let json; try { json = JSON.parse(text); } catch { return response({ error: 'Invalid request' }, 400); }
    const parsed = schema.safeParse(json);
    if (!parsed.success) return response({ error: parsed.error.issues.map(x => x.message).join(' ') }, 400);
    const body = parsed.data;
    const url = Deno.env.get('SUPABASE_URL')!;
    const bucket = 'parents-photos';
    const isStaffAction = !['catalog','unlock','photos','original'].includes(body.action);
    let userId = '';
    if (isStaffAction) {
      const authorization = req.headers.get('Authorization') ?? '';
      const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
      const { data, error } = await caller.auth.getUser();
      if (error || !data.user) return response({ error: 'Sign in with your school staff account.' }, 401);
      userId = data.user.id;
      const [a,s] = await Promise.all([caller.rpc('has_role', { _user_id: userId, _role: 'admin' }), caller.rpc('has_role', { _user_id: userId, _role: 'staff' })]);
      if (a.error || s.error || !(a.data || s.data)) return response({ error: 'Only school staff can manage albums.' }, 403);
    }
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const check = (error: unknown) => { if (error) throw new Error('Gallery request failed. Please retry.'); };
    if (body.action === 'catalog') {
      const { data, error } = await admin.from('parents_albums').select('id,title,event_date').eq('is_published',true).order('event_date', { ascending:false }); check(error);
      return response({ albums: data });
    }
    if (body.action === 'unlock') {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
      const { data: verified, error } = await admin.rpc('verify_parents_album_passcode', { p_album_id:body.albumId, p_passcode:body.passcode, p_attempt_key:await hash(`${body.albumId}:${ip}`) });
      if (error) return response({ error:'Too many attempts or album unavailable. Please try again in 15 minutes.' },429);
      if (!verified) return response({ error:'Incorrect event passcode. Please check the code shared by the school.' },403);
      const token = crypto.randomUUID()+crypto.randomUUID();
      const expires = new Date(Date.now()+2*60*60*1000).toISOString();
      const { error: sessionError } = await admin.from('parents_album_sessions').insert({ token_hash:await hash(token), album_id:body.albumId, expires_at:expires }); check(sessionError);
      const { data: album, error:albumError } = await admin.from('parents_albums').select('id,title,event_date,description,external_url,external_label').eq('id',body.albumId).single(); check(albumError);
      return response({ token, expires_at:expires, album });
    }
    if (body.action === 'photos' || body.action === 'original') {
      const { data: session, error } = await admin.from('parents_album_sessions').select('album_id').eq('token_hash',await hash(body.token)).eq('album_id',body.albumId).gt('expires_at',new Date().toISOString()).maybeSingle(); check(error);
      const { data: album, error:ae } = await admin.from('parents_albums').select('is_published').eq('id',body.albumId).maybeSingle(); check(ae);
      if (!session || !album?.is_published) return response({ error:'Album locked. Please enter the event passcode again.' },403);
    }
    if (body.action === 'photos' || body.action === 'staff-photos') {
      const { data, error, count } = await admin.from('parents_photos').select('id,file_name,file_size,thumbnail_path', { count:'exact' }).eq('album_id',body.albumId).order('created_at').order('id').range(body.page*60,body.page*60+59); check(error);
      const { data: signed, error:se } = await admin.storage.from(bucket).createSignedUrls((data ?? []).map(p => p.thumbnail_path),300); if (data?.length) check(se);
      return response({ photos:(data ?? []).map((p,i) => ({ id:p.id,file_name:p.file_name,file_size:p.file_size,thumbnail_url:signed?.[i]?.signedUrl ?? '' })), total:count ?? 0 });
    }
    if (body.action === 'original') {
      const { data, error } = await admin.from('parents_photos').select('original_path,file_name').eq('album_id',body.albumId).eq('id',body.photoId).maybeSingle(); check(error);
      if (!data) return response({ error:'Photo no longer available.' },404);
      const { data:signed, error:se } = await admin.storage.from(bucket).createSignedUrl(data.original_path,300,body.download ? { download:data.file_name } : undefined); check(se);
      return response({ url:signed?.signedUrl });
    }
    if (body.action === 'staff-list') {
      const { data,error } = await admin.from('parents_albums').select('*').order('event_date',{ ascending:false }); check(error); return response({ albums:data });
    }
    if (body.action === 'save') {
      if (!body.albumId && !body.passcode) return response({ error:'Set an event passcode of at least 6 characters.' },400);
      const albumId = body.albumId ?? crypto.randomUUID();
      const { action, passcode, albumId:unused, ...fields } = body;
      if (!body.albumId) { const { error } = await admin.from('parents_albums').insert({ id:albumId,...fields,is_published:false,created_by:userId }); check(error); }
      if (passcode) { const { error } = await admin.rpc('set_parents_album_passcode',{ p_album_id:albumId,p_passcode:passcode }); check(error); }
      const { error } = await admin.from('parents_albums').update(fields).eq('id',albumId); check(error);
      return response({ albumId });
    }
    if (body.action === 'add-photo') {
      if (!validPhotoPaths(body.albumId,body.photoId,body.original_path,body.thumbnail_path)) return response({ error:'Invalid photo paths.' },400);
      const folder = `${body.albumId}/${body.photoId}`;
      const { data: files,error:fe } = await admin.storage.from(bucket).list(folder); check(fe);
      const original = files?.find(f => f.name === body.original_path.split('/').pop());
      const thumb = files?.find(f => f.name === 'thumbnail.webp');
      if (!original || !thumb || original.metadata?.size !== body.file_size || !['image/jpeg','image/png','image/webp'].includes(original.metadata?.mimetype) || thumb.metadata?.size > 1024*1024) return response({ error:'The photo upload is incomplete. Please retry this photo.' },400);
      const { error } = await admin.from('parents_photos').upsert({ id:body.photoId,album_id:body.albumId,original_path:body.original_path,thumbnail_path:body.thumbnail_path,file_name:body.file_name,file_size:body.file_size }, { onConflict:'id',ignoreDuplicates:true }); check(error);
      return response({ ok:true });
    }
    if (body.action === 'delete-photo' || body.action === 'delete-album') {
      do {
        let query = admin.from('parents_photos').select('id,original_path,thumbnail_path').eq('album_id',body.albumId).limit(200);
        if (body.action === 'delete-photo') query = query.eq('id',body.photoId);
        const { data,error } = await query; check(error);
        if (!data?.length) break;
        const { error:se } = await admin.storage.from(bucket).remove(data.flatMap(p => [p.original_path,p.thumbnail_path])); check(se);
        const { error:de } = await admin.from('parents_photos').delete().in('id',data.map(p => p.id)); check(de);
        if (body.action === 'delete-photo') break;
      } while(true);
      if (body.action === 'delete-album') { const { error } = await admin.from('parents_albums').delete().eq('id',body.albumId); check(error); }
      return response({ ok:true });
    }
    return response({ error:'Unknown action' },400);
  } catch { return response({ error:'The gallery is temporarily unavailable. Please retry.' },503); }
});
