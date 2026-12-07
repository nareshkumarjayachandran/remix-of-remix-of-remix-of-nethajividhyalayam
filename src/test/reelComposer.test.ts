import { describe, expect, it } from 'vitest';
import { labelEnvelope, reelFramePosition, reelPhotoRect, REEL_WIDTH, REEL_HEIGHT, selectRecordingType, validateReelPhotos } from '@/lib/reelComposer';
describe('photo reel rules', () => {
  it('fills every edge without stretching or exposing gaps during photo motion', () => {
    for (const [w, h] of [[1920, 1080], [1080, 1920], [600, 1800], [1000, 1000]]) {
      for (const motion of [0, 40, 100]) for (const progress of [0, .25, .5, 1]) {
        const rect = reelPhotoRect(w, h, motion, progress);
        expect(rect.x).toBeLessThanOrEqual(0);
        expect(rect.y).toBeLessThanOrEqual(0);
        expect(rect.x + rect.width).toBeGreaterThanOrEqual(REEL_WIDTH);
        expect(rect.y + rect.height).toBeGreaterThanOrEqual(REEL_HEIGHT);
        expect(rect.width / rect.height).toBeCloseTo(w / h);
      }
    }
  });
  it('prefers real MP4, otherwise reports WebM honestly', () => {
    expect(selectRecordingType(m => m.startsWith('video/mp4'))).toBe('video/mp4;codecs=avc1.42E01E');
    expect(selectRecordingType(m => m === 'video/webm')).toBe('video/webm');
    expect(selectRecordingType(() => false)).toBeNull();
  });
  it('plays every photo in order for equal shares of the chosen total duration', () => {
    expect(reelFramePosition(0, 12, 3)).toEqual({ index: 0, progress: 0 });
    expect(reelFramePosition(5, 12, 3)).toEqual({ index: 1, progress: .25 });
    expect(reelFramePosition(12, 12, 3)).toEqual({ index: 2, progress: 1 });
  });
  it('enters, holds and exits labels within the reel duration', () => {
    expect(labelEnvelope(0, 5)).toBe(0); expect(labelEnvelope(2, 5)).toBe(1); expect(labelEnvelope(5, 5)).toBe(0);
  });
  it('accepts up to twelve supported photos and rejects excessive, invalid or empty files', () => {
    const photo = { type: 'image/jpeg', size: 100 };
    expect(validateReelPhotos(Array(12).fill(photo))).toBeNull();
    expect(validateReelPhotos(Array(13).fill(photo))).not.toBeNull();
    expect(validateReelPhotos([{ type: 'image/gif', size: 100 }])).not.toBeNull();
    expect(validateReelPhotos([{ ...photo, size: 0 }])).not.toBeNull();
    expect(validateReelPhotos([{ ...photo, size: 15 * 1024 * 1024 + 1 }])).not.toBeNull();
  });
});
