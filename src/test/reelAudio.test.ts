import { afterEach, describe, expect, it, vi } from 'vitest';
import { createReelAudioMix, DEFAULT_REEL_AUDIO, instrumentalSamples, reelAudioLevels, validateReelAudio } from '@/lib/reelAudio';
describe('reel audio choices', () => {
  it('keeps original sound by default', () => expect(reelAudioLevels(DEFAULT_REEL_AUDIO)).toEqual({ music: 0, original: 1 }));
  it('keeps only original sound at zero blend', () => expect(reelAudioLevels({ track: 'campus', blend: 0, original: 100 })).toEqual({ music: 0, original: 1 }));
  it('replaces voice with music at full blend', () => expect(reelAudioLevels({ track: 'campus', blend: 100, original: 100 })).toEqual({ music: 1, original: 0 }));
  it('mixes softly at 25 percent', () => expect(reelAudioLevels({ track: 'campus', blend: 25, original: 100 })).toEqual({ music: .25, original: .75 }));
  it('mutes original sound independently', () => expect(reelAudioLevels({ track: 'campus', blend: 25, original: 0 })).toEqual({ music: .25, original: 0 }));
  it('rejects unsupported uploads', () => expect(validateReelAudio(new File(['x'], 'song.mp4'))).toBeTruthy());
  it('accepts MP3 music', () => expect(validateReelAudio(new File(['x'], 'song.mp3'))).toBeUndefined());
  it('creates finite audible bounded original music', () => { for (const preset of ['campus', 'celebration', 'calm']) { const data = instrumentalSamples(preset, 8000); expect(data.length).toBeGreaterThan(40000); expect(data.some(n => Math.abs(n) > .1)).toBe(true); expect(data.every(n => Number.isFinite(n) && Math.abs(n) < 1)).toBe(true); } });
});

describe('audio recording lifecycle', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('starts music once and closes all audio on cancellation', async () => {
    const start = vi.fn(), stop = vi.fn(), close = vi.fn().mockResolvedValue(undefined), trackStop = vi.fn();
    const node = () => ({ connect: vi.fn().mockReturnThis(), gain: { value: 0 } });
    class AudioContextMock {
      sampleRate = 8000;
      resume = vi.fn().mockResolvedValue(undefined);
      close = close;
      createMediaStreamDestination = () => ({ ...node(), stream: { getAudioTracks: () => [{ stop: trackStop }], getTracks: () => [{ stop: trackStop }] } });
      createDynamicsCompressor = () => ({ ...node(), threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 } });
      createGain = node;
      createBuffer = (_: number, length: number) => ({ duration: length / 8000, getChannelData: () => new Float32Array(length) });
      createBufferSource = () => ({ ...node(), start, stop });
    }
    vi.stubGlobal('AudioContext', AudioContextMock);
    const controller = new AbortController();
    const mix = await createReelAudioMix({ track: 'campus', blend: 25, original: 100 }, controller.signal);
    expect(mix.tracks).toHaveLength(1);
    mix.start(); mix.start(); expect(start).toHaveBeenCalledTimes(1);
    controller.abort(); await mix.dispose();
    expect(stop).toHaveBeenCalledTimes(1); expect(close).toHaveBeenCalledTimes(1); expect(trackStop).toHaveBeenCalledTimes(1);
  });
  it('never opens audio for an already cancelled recording', async () => {
    const create = vi.fn(); vi.stubGlobal('AudioContext', create);
    const controller = new AbortController(); controller.abort();
    await expect(createReelAudioMix(DEFAULT_REEL_AUDIO, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(create).not.toHaveBeenCalled();
  });
});
