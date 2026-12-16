import type { Database } from '@/integrations/supabase/types';
import type { TLang } from '@/lib/liveTranslator';

export type HistoryMode = 'interpreter' | 'conversation' | 'audio' | 'photo' | 'video';
export type HistoryEntry = Database['public']['Tables']['translator_history']['Row'];
export type HistoryInput = { mode: HistoryMode; from: TLang; to: TLang; source: string; target?: string };
export const HISTORY_DAYS = 3;
export const HISTORY_LIFETIME = HISTORY_DAYS * 24 * 60 * 60 * 1000;
export const HISTORY_BUCKET = 'translator-history';
export const HISTORY_MODE_NAMES: Record<HistoryMode, string> = { interpreter: 'Headphone Interpreter', conversation: 'Conversation', audio: 'Voice notes', photo: 'Photo', video: 'Video' };
export function historyVisible(entry: Pick<HistoryEntry, 'is_saved' | 'created_at'>, now = Date.now()) {
  return entry.is_saved || Date.parse(entry.created_at) + HISTORY_LIFETIME > now;
}
// Delete originals first. A storage failure must leave the record available for retry.
export async function removeHistoryEntry(entry: Pick<HistoryEntry, 'id' | 'media_path'>, removeMedia: (path: string) => Promise<void>, removeRow: (id: string) => Promise<void>) {
  if (entry.media_path) await removeMedia(entry.media_path);
  await removeRow(entry.id);
}
