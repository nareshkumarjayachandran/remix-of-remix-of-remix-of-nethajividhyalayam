export interface ExpiredActivity { id: string; media_path: string | null }
export interface CleanupStore {
  findExpired: (cutoff: string) => Promise<ExpiredActivity[]>;
  removeFiles: (paths: string[]) => Promise<void>;
  removeRows: (ids: string[], cutoff: string) => Promise<void>;
}
export async function cleanupExpiredActivity(store: CleanupStore, now = Date.now()) {
  const cutoff = new Date(now - 3 * 86400000).toISOString();
  let removed = 0;
  for (let batch = 0; batch < 10; batch++) {
    const rows = await store.findExpired(cutoff);
    if (!rows.length) break;
    const paths = rows.map(row => row.media_path).filter((path): path is string => Boolean(path));
    if (paths.length) await store.removeFiles(paths);
    await store.removeRows(rows.map(row => row.id), cutoff);
    removed += rows.length;
  }
  return removed;
}
