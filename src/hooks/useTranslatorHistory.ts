import { useCallback, useEffect, useRef, useState } from 'react';
import { useInfiniteQuery, useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HISTORY_BUCKET, historyVisible, removeHistoryEntry, type HistoryEntry, type HistoryInput } from '@/lib/translatorHistory';

const columns = 'id,user_id,mode,from_language,to_language,source_text,target_text,is_saved,created_at,media_path,media_name';
export function useTranslatorHistory() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const owner = useRef<string | null>(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    let alive = true;
    let changed = false;
    const update = (id: string | null) => { if (!alive) return; owner.current = id; setUserId(id); setReady(true); setNotice(''); };
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { changed = true; update(session?.user.id ?? null); });
    void supabase.auth.getUser().then(({ data }) => { if (!changed) update(data.user?.id ?? null); });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);
  const history = useInfiniteQuery({
    queryKey: ['translator-history', userId], enabled: Boolean(userId), initialPageParam: null as HistoryEntry | null,
    queryFn: async ({ pageParam }) => {
      let query = supabase.from('translator_history').select(columns).eq('user_id', userId!).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(20);
      if (pageParam) query = query.or(`created_at.lt.${pageParam.created_at},and(created_at.eq.${pageParam.created_at},id.lt.${pageParam.id})`);
      const { data, error } = await query;
      if (error) throw error;
      return data as HistoryEntry[];
    },
    getNextPageParam: page => page.length === 20 ? page[page.length - 1] : undefined,
    refetchInterval: 60_000,
  });
  const refresh = useCallback((id: string) => { void queryClient.invalidateQueries({ queryKey: ['translator-history', id] }); }, [queryClient]);
  const recordingCount = useIsMutating({ mutationKey: ["translator-history-record"] });
  const recordMutation = useMutation({
    mutationKey: ["translator-history-record"],
    mutationFn: async ({ input, file, name, id }: { input: HistoryInput; file?: Blob; name?: string; id: string }) => {
      if (file && (file.size > 20 * 1024 * 1024 || !file.size)) throw new Error('Original media must be between 1 byte and 20 MB.');
      const entryId = crypto.randomUUID();
      const path = file ? `${id}/${entryId}/original` : null;
      if (owner.current !== id) return;
      const { error } = await supabase.from('translator_history').insert({ id: entryId, user_id: id, mode: input.mode, from_language: input.from, to_language: input.to, source_text: input.source.slice(0, 20000), target_text: (input.target ?? '').slice(0, 20000), media_path: path, media_name: name?.slice(0, 255) ?? null });
      if (error) throw error;
      if (file && path) {
        const { error: uploadError } = await supabase.storage.from(HISTORY_BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
        if (uploadError) {
          const { error: rollbackError } = await supabase.from('translator_history').delete().eq('id', entryId).eq('user_id', id);
          if (rollbackError) throw new Error('Media upload failed. Remove its incomplete history entry and try again.');
          throw uploadError;
        }
      }
      refresh(id);
    },
    onError: () => setNotice('Could not save activity. Check your connection and try the media upload or translation again.'),
  });
  const record = useCallback((input: HistoryInput, file?: Blob, name?: string) => {
    const id = userId;
    if (id && owner.current === id && input.source.trim()) { setNotice(""); recordMutation.mutate({ input, file, name, id }); }
  }, [recordMutation.mutate, userId]);
  const removeOne = async (entry: Pick<HistoryEntry, 'id' | 'media_path'>, id: string) => {
    await removeHistoryEntry(entry, async path => {
      const { error } = await supabase.storage.from(HISTORY_BUCKET).remove([path]); if (error) throw error;
    }, async entryId => {
      const { data, error } = await supabase.from('translator_history').delete().eq('user_id', id).eq('id', entryId).select('id');
      if (error || !data?.length) throw error ?? new Error('Activity could not be removed. Refresh history.');
    });
  };
  const change = useMutation({
    mutationFn: async ({ entry, saved, clear }: { entry?: HistoryEntry; saved?: boolean; clear?: boolean }) => {
      const id = owner.current; if (!id) throw new Error('Sign in to manage history.');
      if (clear) {
        // Re-read the first page after each successful batch, preserving failures for retry.
        while (owner.current === id) {
          const { data, error } = await supabase.from('translator_history').select('id,media_path').eq('user_id', id).limit(20);
          if (error) throw error; if (!data?.length) break;
          for (const row of data) await removeOne(row, id);
        }
      } else if (entry && saved !== undefined) {
        const { data, error } = await supabase.from('translator_history').update({ is_saved: saved }).eq('user_id', id).eq('id', entry.id).select('id');
        if (error || !data?.length) throw error ?? new Error('This activity has expired. Refresh history.');
      } else if (entry) await removeOne(entry, id);
      refresh(id);
    },
    onError: () => { setNotice('Could not update history. Refresh and try again; any remaining activity is kept.'); if (owner.current) refresh(owner.current); },
    onSuccess: () => setNotice(''),
  });
  return { userId, ready, record, history, notice, change, busy: change.isPending || recordingCount > 0, entries: history.data?.pages.flat().filter(entry => historyVisible(entry)) ?? [] };
}
export type TranslatorHistoryController = ReturnType<typeof useTranslatorHistory>;
