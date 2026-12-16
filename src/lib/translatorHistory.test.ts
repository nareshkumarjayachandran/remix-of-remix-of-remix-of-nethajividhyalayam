import { describe, expect, it, vi } from 'vitest';
import { HISTORY_LIFETIME, historyVisible, removeHistoryEntry } from './translatorHistory';

describe('owner-requested translator history rules', () => {
  const created_at = '2026-12-16T00:00:00Z'; const start = Date.parse(created_at);
  it('automatically retains ordinary activity for exactly three days', () => {
    expect(HISTORY_LIFETIME).toBe(3 * 24 * 60 * 60 * 1000);
    expect(historyVisible({ created_at, is_saved: false }, start + HISTORY_LIFETIME - 1)).toBe(true);
    expect(historyVisible({ created_at, is_saved: false }, start + HISTORY_LIFETIME)).toBe(false);
  });
  it('keeps explicitly saved activity after three days', () => {
    expect(historyVisible({ created_at, is_saved: true }, start + 30 * 86400000)).toBe(true);
  });
  it('unsaved old activity expires immediately', () => {
    expect(historyVisible({ created_at, is_saved: false }, start + 30 * 86400000)).toBe(false);
  });
  it('deletes original media before deleting its history', async () => {
    const calls: string[] = [];
    await removeHistoryEntry({ id: 'entry', media_path: 'private/file' }, async path => { calls.push(path); }, async id => { calls.push(id); });
    expect(calls).toEqual(['private/file', 'entry']);
  });
  it('keeps the history reference when original deletion fails', async () => {
    const removeRow = vi.fn();
    await expect(removeHistoryEntry({ id: 'entry', media_path: 'private/file' }, async () => { throw new Error('offline'); }, removeRow)).rejects.toThrow('offline');
    expect(removeRow).not.toHaveBeenCalled();
  });
  it('deletes text-only history without touching media', async () => {
    const removeMedia = vi.fn(), removeRow = vi.fn();
    await removeHistoryEntry({ id: 'text', media_path: null }, removeMedia, removeRow);
    expect(removeMedia).not.toHaveBeenCalled(); expect(removeRow).toHaveBeenCalledWith('text');
  });
});
