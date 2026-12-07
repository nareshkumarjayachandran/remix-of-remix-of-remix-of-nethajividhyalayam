import { beforeEach, describe, expect, it, vi } from "vitest";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));
import { fetchLatestHomeCelebrations } from "./celebrationPosts";

describe("latest homepage announcements", () => {
  beforeEach(() => from.mockReset());

  function useRows(rows: Record<string, unknown>[]) {
    from.mockImplementation(() => {
      const filters: Record<string, unknown> = {};
      let descending = false;
      const query = {
        select: vi.fn(() => query),
        eq: vi.fn((key, value) => { filters[key] = value; return query; }),
        order: vi.fn((key, options) => { descending = key === "created_at" && !options.ascending; return query; }),
        limit: vi.fn((count) => Promise.resolve({
          data: rows.filter(row => Object.entries(filters).every(([key, value]) => row[key] === value))
            .sort((a, b) => String(descending ? b.created_at : a.created_at).localeCompare(String(descending ? a.created_at : b.created_at)))
            .slice(0, count), error: null,
        })),
      };
      return query;
    });
  }
  const row = (id: string, media_type: string, created_at: string, extra = {}) => ({
    id, media_type, created_at, is_published: true, show_on_home: true, ...extra,
  });

  it("keeps newest poster left and newest video right even after many newer posters", async () => {
    useRows([row("old-video", "video", "2026-01-01"), row("video", "video", "2026-02-01"),
      row("poster1", "image", "2026-03-01"), row("poster2", "image", "2026-04-01"),
      row("poster3", "image", "2026-05-01"), row("poster4", "image", "2026-06-01")]);
    expect((await fetchLatestHomeCelebrations()).map(post => post.id)).toEqual(["poster4", "video"]);
  });

  it("excludes unpublished and Events-only posts", async () => {
    useRows([row("poster", "image", "2026-01-01"), row("video", "video", "2026-01-01"),
      row("hidden", "image", "2026-02-01", { is_published: false }),
      row("events-only", "video", "2026-02-01", { show_on_home: false })]);
    expect((await fetchLatestHomeCelebrations()).map(post => post.id)).toEqual(["poster", "video"]);
  });

  it("returns only available media without inventing another announcement", async () => {
    useRows([row("video", "video", "2026-01-01")]);
    expect((await fetchLatestHomeCelebrations()).map(post => post.id)).toEqual(["video"]);
    useRows([]);
    expect(await fetchLatestHomeCelebrations()).toEqual([]);
  });
});