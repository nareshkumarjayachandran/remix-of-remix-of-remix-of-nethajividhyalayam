import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useArtworkPreference } from '@/hooks/useArtworkPreference';

const mocks = vi.hoisted(() => ({ userId: 'person-a' as string | null, mode: 'graphic', upsert: vi.fn(), read: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
    getSession: async () => ({ data: { session: mocks.userId ? { user: { id: mocks.userId } } : null } }),
  },
  from: () => ({ select: () => ({ eq: (_key: string, id: string) => ({ maybeSingle: () => mocks.read(id) }) }), upsert: mocks.upsert }),
} }));
const wrapper = ({ children }: { children: React.ReactNode }) => {
  const [client] = React.useState(() => new QueryClient({defaultOptions:{queries:{retry:false}}}));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
describe('Personal artwork defaults', () => {
  beforeEach(() => {
    mocks.userId = 'person-a'; mocks.mode = 'graphic';
    mocks.read.mockReset().mockImplementation(async () => ({ data: { artwork_mode: mocks.mode }, error: null }));
    mocks.upsert.mockReset().mockImplementation(async ({artwork_mode}) => { mocks.mode = artwork_mode; return {error:null}; });
  });
  it('loads and saves only the signed-in person’s chosen mode', async () => {
    const { result } = renderHook(() => useArtworkPreference(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.defaultMode).toBe('graphic');
    expect(mocks.read).toHaveBeenCalledWith('person-a');
    await act(async () => { await result.current.save.mutateAsync('ai'); });
    expect(mocks.upsert).toHaveBeenCalledWith({user_id:'person-a', artwork_mode:'ai'}, {onConflict:'user_id'});
    await waitFor(() => expect(result.current.defaultMode).toBe('ai'));
  });
  it('does not claim a failed save changed the default', async () => {
    mocks.upsert.mockResolvedValue({error:new Error('Save refused')});
    const { result } = renderHook(() => useArtworkPreference(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    await act(async () => { await expect(result.current.save.mutateAsync('ai')).rejects.toThrow('Save refused'); });
    expect(result.current.defaultMode).toBe('graphic');
  });
  it('uses classic graphic banner initially and keeps a guest choice only during the visit', async () => {
    mocks.userId = null;
    const { result, unmount } = renderHook(() => useArtworkPreference(), { wrapper });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.defaultMode).toBe('graphic');
    await act(async () => { await result.current.save.mutateAsync('upload'); });
    await waitFor(() => expect(result.current.defaultMode).toBe('upload'));
    expect(mocks.upsert).not.toHaveBeenCalled();
    unmount();
    const reopened = renderHook(() => useArtworkPreference(), {wrapper});
    await waitFor(() => expect(reopened.result.current.ready).toBe(true));
    expect(reopened.result.current.defaultMode).toBe('graphic');
  });
});