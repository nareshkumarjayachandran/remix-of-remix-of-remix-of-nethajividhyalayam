import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { HISTORY_BUCKET, HISTORY_MODE_NAMES, type HistoryEntry, type HistoryMode } from '@/lib/translatorHistory';
import type { TranslatorHistoryController } from '@/hooks/useTranslatorHistory';
import { LANG_LABEL, type TLang } from '@/lib/liveTranslator';
import Pronunciation from './Pronunciation';
import OpenInGoogleTranslate from './OpenInGoogleTranslate';

function OriginalMedia({ entry }: { entry: HistoryEntry }) {
  const [preview, setPreview] = useState(''); const [mime, setMime] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const url = useRef(''); const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; if (url.current) URL.revokeObjectURL(url.current); }; }, []);
  async function open() {
    if (busy) return; setBusy(true); setError('');
    const { data, error } = await supabase.storage.from(HISTORY_BUCKET).download(entry.media_path!);
    if (!alive.current) return;
    setBusy(false);
    if (error || !data) { setError('Original could not load. It may have expired; refresh history.'); return; }
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(data); setPreview(url.current); setMime(data.type);
  }
  return <div className="space-y-2">
    {!preview && <Button size="sm" variant="outline" disabled={busy} onClick={() => void open()}>{busy ? 'Loading original…' : 'Open original'}</Button>}
    {preview && <>{mime.startsWith('image/') ? <img src={preview} alt={entry.media_name || 'Original photo'} className="max-h-56 max-w-full rounded-lg object-contain" /> : mime.startsWith('video/') ? <video src={preview} controls playsInline className="max-h-56 w-full rounded-lg" /> : <audio src={preview} controls className="w-full" />}<a className="inline-block text-sm underline" href={preview} download={entry.media_name || 'original'}>Download original</a></>}
    {error && <p role="status" className="text-sm text-destructive">{error}</p>}
  </div>;
}
export default function TranslatorHistoryPanel({ controller, speak, onSignIn }: { controller: TranslatorHistoryController; speak: (text: string, lang: TLang) => void; onSignIn: () => void }) {
  const [params, setParams] = useSearchParams(); const filter = params.get('history') || 'all'; const [confirmClear, setConfirmClear] = useState(false);
  const { ready, userId, history, entries, notice, change, busy } = controller;
  const filtered = entries.filter(entry => filter === 'all' || (filter === 'saved' ? entry.is_saved : entry.mode === filter));
  if (!ready) return <p role="status">Checking your account…</p>;
  if (!userId) return <div className="space-y-3"><p>Sign in with your existing school account to automatically keep private activity for three days and use it on your phone and PC.</p><Button onClick={onSignIn}>School account sign in</Button><p className="text-sm text-muted-foreground">Translation still works without signing in, but guest activity is not stored.</p></div>;
  return <div className="space-y-4">
    <p className="text-xs text-muted-foreground">Auto-save ON · Text and originals stay private for 3 days. Saved activity stays until you delete it. Expired activity is hidden immediately; files are cleaned hourly.</p>
    <div className="flex flex-wrap items-center gap-2"><label className="flex-1 min-w-0 text-sm">Show history<select aria-label="Show history" value={filter} className="ml-2 rounded-lg border px-2 py-2 max-w-full" onChange={e => { setParams(previous => { const next = new URLSearchParams(previous); next.set('history', e.target.value); return next; }, { replace: true }); setConfirmClear(false); }}><option value="all">All modes</option><option value="saved">Saved</option>{Object.entries(HISTORY_MODE_NAMES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><Button variant="outline" size="sm" disabled={busy || history.isFetching} onClick={() => void history.refetch()}>Refresh history</Button><Button variant="ghost" size="sm" disabled={busy || !entries.length} onClick={() => setConfirmClear(true)}>Delete all history</Button></div>
    {confirmClear && <div role="alert" className="rounded-lg border p-3 space-y-2"><p className="text-sm">Delete all your history, including saved activity and original files? This cannot be undone.</p><Button size="sm" variant="destructive" disabled={busy} onClick={() => { change.mutate({ clear: true }); setConfirmClear(false); }}>Confirm delete all</Button><Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>Cancel</Button></div>}
    {notice && <p role="status" className="text-sm text-destructive">{notice}</p>}
    {history.isPending ? <p role="status">Loading history…</p> : history.isError ? <p role="alert">History could not load. Tap Refresh history to try again.</p> : !filtered.length ? <p className="text-sm text-muted-foreground">No activity here yet. Translate a phrase or select original media while signed in.</p> : filtered.map(entry => <article key={entry.id} aria-label={`History activity ${entry.id}`} className="rounded-xl border bg-card p-3 space-y-2">
      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><span>{HISTORY_MODE_NAMES[entry.mode as HistoryMode]} · {LANG_LABEL[entry.from_language as TLang]} → {LANG_LABEL[entry.to_language as TLang]}</span><span>{new Date(entry.created_at).toLocaleString()} · {entry.is_saved ? 'Saved' : '3-day activity'}</span></div>
      <p className="text-sm whitespace-pre-wrap break-words" dir="auto">{entry.source_text}</p>
      {entry.target_text && <><p className="text-base font-medium whitespace-pre-wrap break-words" dir="auto">{entry.target_text}</p><Pronunciation text={entry.target_text} lang={entry.to_language as TLang} /></>}
      {entry.media_path && <OriginalMedia entry={entry} />}
      <div className="flex flex-wrap gap-1"><Button size="sm" variant="outline" disabled={busy} onClick={() => change.mutate({ entry, saved: !entry.is_saved })}>{entry.is_saved ? 'Unsave' : 'Save'}</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => change.mutate({ entry })}>Delete activity</Button>{entry.target_text && <Button size="sm" variant="ghost" onClick={() => speak(entry.target_text, entry.to_language as TLang)}>Listen</Button>}{!entry.media_path && <OpenInGoogleTranslate text={entry.source_text} from={entry.from_language as TLang} to={entry.to_language as TLang} />}</div>
    </article>)}
    {history.hasNextPage && <Button variant="outline" disabled={history.isFetchingNextPage || busy} onClick={() => void history.fetchNextPage()}>{history.isFetchingNextPage ? 'Loading…' : 'Load older activity'}</Button>}
    <p className="text-xs text-muted-foreground">Video speech transcription remains off. Original uploaded or recorded videos are still kept in history. Direct-link originals need browser access and an explicit Save linked original tap.</p>
  </div>;
}
