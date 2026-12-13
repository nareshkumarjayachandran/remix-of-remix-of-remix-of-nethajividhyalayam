import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadOnlineReelMusic, ONLINE_REEL_MUSIC } from '@/lib/reelMusicLibrary';
import { createReelAudioMix } from '@/lib/reelAudio';

describe('free online instrumental recordings', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('keeps five distinct recordings with traceable CC0 permissions', () => {
    expect(ONLINE_REEL_MUSIC).toHaveLength(5);
    expect(new Set(ONLINE_REEL_MUSIC.map(track => track.asset.asset_id)).size).toBe(5);
    for (const track of ONLINE_REEL_MUSIC) {
      expect(track.asset.content_type).toBe('audio/mpeg');
      expect(track.source).toMatch(/^https:\/\/freepd.cn\/music\/track\//);
      expect(track.licenseUrl).toBe('https://creativecommons.org/publicdomain/zero/1.0/');
    }
  });
  it('downloads the actual selected recording without sending credentials', async () => {
    const bytes = new ArrayBuffer(32);
    const fetcher = vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes });
    vi.stubGlobal('fetch', fetcher);
    expect(await loadOnlineReelMusic('free-ukulele', new AbortController().signal)).toBe(bytes);
    expect(fetcher).toHaveBeenCalledWith(ONLINE_REEL_MUSIC[0].asset.url, expect.objectContaining({ credentials: 'omit', signal: expect.any(AbortSignal) }));
  });
  it('rejects unavailable tracks without a network request', async () => {
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    await expect(loadOnlineReelMusic('missing', new AbortController().signal)).rejects.toThrow('available');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('reports failed downloads rather than silently using synthetic music', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    await expect(loadOnlineReelMusic('free-ukulele', new AbortController().signal)).rejects.toThrow('download');
  });
  it('rejects an empty recording', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) }));
    await expect(loadOnlineReelMusic('free-ukulele', new AbortController().signal)).rejects.toThrow('empty');
  });
  it('cancels an in-flight download', async () => {
    vi.stubGlobal('fetch', vi.fn((_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')), { once: true });
    })));
    const controller = new AbortController();
    const download = loadOnlineReelMusic('free-ukulele', controller.signal);
    controller.abort();
    await expect(download).rejects.toMatchObject({ name: 'AbortError' });
  });
  it('decodes downloaded music into the same mixer used for MP4 exports', async () => {
    const bytes = new ArrayBuffer(32), decoded = { duration: 123 };
    const decode = vi.fn().mockResolvedValue(decoded), start = vi.fn(), close = vi.fn().mockResolvedValue(undefined);
    const music = { connect: vi.fn().mockReturnThis(), start, stop: vi.fn(), buffer: undefined, loop: false };
    const node = () => ({ connect: vi.fn(), gain: { value: 0 } });
    class AudioContextMock {
      resume = vi.fn().mockResolvedValue(undefined); close = close; decodeAudioData = decode;
      createMediaStreamDestination = () => ({ ...node(), stream: { getAudioTracks: () => [], getTracks: () => [] } });
      createDynamicsCompressor = () => ({ ...node(), threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 } });
      createGain = node; createBufferSource = () => music;
    }
    vi.stubGlobal('AudioContext', AudioContextMock);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => bytes }));
    const mix = await createReelAudioMix({ track: 'free-ukulele', blend: 25, original: 100 }, new AbortController().signal);
    expect(decode).toHaveBeenCalledWith(bytes); expect(music.buffer).toBe(decoded); expect(music.loop).toBe(true);
    mix.start(); expect(start).toHaveBeenCalledTimes(1);
    await mix.dispose(); expect(close).toHaveBeenCalledTimes(1);
  });
});