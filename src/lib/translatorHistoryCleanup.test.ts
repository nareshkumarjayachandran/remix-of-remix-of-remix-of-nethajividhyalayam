import { describe, expect, it, vi } from 'vitest';
import { cleanupExpiredActivity } from '../../supabase/functions/translator-history-cleanup/cleanup';
describe('three-day original-media cleanup', () => {
  it('requests a three-day cutoff and removes originals before records', async () => {
    const calls: string[] = [];
    const findExpired = vi.fn().mockResolvedValueOnce([{ id: 'photo', media_path: 'private/photo' }, { id: 'text', media_path: null }]).mockResolvedValue([]);
    const now = Date.parse('2026-12-19T15:00:00Z');
    const removed = await cleanupExpiredActivity({ findExpired, removeFiles: async paths => { calls.push(paths.join(',')); }, removeRows: async ids => { calls.push(ids.join(',')); } }, now);
    expect(findExpired).toHaveBeenCalledWith('2026-12-16T15:00:00.000Z');
    expect(removed).toBe(2); expect(calls).toEqual(['private/photo', 'photo,text']);
  });
  it('does not remove records when original cleanup fails', async () => {
    const removeRows = vi.fn();
    await expect(cleanupExpiredActivity({ findExpired: async () => [{ id: 'video', media_path: 'private/video' }], removeFiles: async () => { throw new Error('offline'); }, removeRows })).rejects.toThrow('offline');
    expect(removeRows).not.toHaveBeenCalled();
  });
  it('bounds cleanup to ten batches and leaves backlog for next run', async () => {
    const findExpired = vi.fn().mockResolvedValue([{ id: 'text', media_path: null }]);
    expect(await cleanupExpiredActivity({ findExpired, removeFiles: vi.fn(), removeRows: vi.fn() })).toBe(10);
    expect(findExpired).toHaveBeenCalledTimes(10);
  });
});
