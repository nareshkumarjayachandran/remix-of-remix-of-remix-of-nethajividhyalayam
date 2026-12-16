import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { cleanupExpiredActivity } from './cleanup.ts';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const failure = authenticateCronRequest(request);
  if (failure) return new Response(failure.body, { status: failure.status, headers: corsHeaders });
  if (request.method !== 'POST') return Response.json({ error: 'POST required' }, { status: 405, headers: corsHeaders });
  const parsed = z.object({ kind: z.literal('expiry') }).strict().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Invalid cleanup request' }, { status: 400, headers: corsHeaders });
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  try {
    const removed = await cleanupExpiredActivity({
      findExpired: async cutoff => {
        const { data, error } = await admin.from('translator_history').select('id,media_path').eq('is_saved', false).lte('created_at', cutoff).order('created_at').limit(100);
        if (error) throw error;
        return data ?? [];
      },
      removeFiles: async paths => {
        const { error } = await admin.storage.from('translator-history').remove(paths);
        if (error) throw error;
      },
      removeRows: async (ids, cutoff) => {
        const { error } = await admin.from('translator_history').delete().in('id', ids).eq('is_saved', false).lte('created_at', cutoff);
        if (error) throw error;
      },
    });
    return Response.json({ ok: true, removed }, { headers: corsHeaders });
  } catch {
    return Response.json({ error: 'Cleanup failed; remaining activity retained for retry' }, { status: 500, headers: corsHeaders });
  }
});
