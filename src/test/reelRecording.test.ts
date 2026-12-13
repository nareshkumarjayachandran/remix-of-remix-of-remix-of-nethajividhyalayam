import { afterEach, expect, it, vi } from 'vitest';
import { recordPhotoReel } from '@/lib/reelComposer';

afterEach(() => vi.unstubAllGlobals());
it('paces painting and reports only changed percentages, retaining MP4 completion', async () => {
  let tick: FrameRequestCallback;
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { tick = fn; return 1; });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  class Recorder {
    static isTypeSupported() { return true; }
    state = 'inactive'; mimeType = 'video/mp4';
    ondataavailable: (event: { data: Blob }) => void;
    onstop: () => void;
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['mp4']) }); this.onstop(); }
  }
  vi.stubGlobal('MediaRecorder', Recorder);
  const stop = vi.fn();
  const canvas = { captureStream: vi.fn(() => ({ getTracks: () => [{ stop }] })) } as unknown as HTMLCanvasElement;
  const draw = vi.fn(), progress = vi.fn();
  let seconds = 0;
  const result = recordPhotoReel(canvas, draw, 1, new AbortController().signal, progress, [], () => seconds);
  tick(0); tick(10); tick(20);
  expect(draw).toHaveBeenCalledTimes(2); // initial frame and first recording frame
  expect(progress).toHaveBeenCalledTimes(1);
  seconds = .5; tick(500);
  seconds = 1; tick(1000);
  expect((await result).type).toBe('video/mp4');
  expect(progress.mock.calls.map(([p]) => p)).toEqual([0, 50, 100]);
  expect(stop).toHaveBeenCalledOnce();
});
