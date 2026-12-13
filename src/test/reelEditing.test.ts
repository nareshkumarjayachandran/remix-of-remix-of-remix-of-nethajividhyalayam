import { describe, expect, it } from 'vitest';
import { cutRange, validateCut, validateSourceVideo } from '@/lib/reelEditing';
import { validateReelDuration, validateReelFile } from '@/lib/celebrationVideo';

describe('event video editing', () => {
  it('accepts a five-minute source while retaining the finished 90-second limit', () => {
    expect(validateSourceVideo({ name: 'event.mp4', type: 'video/mp4', size: 120 * 1024 * 1024 })).toBeNull();
    expect(validateReelDuration(300)).not.toBeNull();
    expect(validateReelFile({ name: 'event.mp4', type: 'video/mp4', size: 120 * 1024 * 1024 })).not.toBeNull();
    expect(validateSourceVideo({ name: 'event.mp4', type: 'video/mp4', size: 151 * 1024 * 1024 })).not.toBeNull();
  });
  it('cuts any selected part rather than only the first 77 seconds', () => {
    expect(cutRange(300, 135, 225)).toEqual({ start: 135, end: 225, total: 90 });
    expect(validateCut(300, 135, 225)).toBeNull();
  });
  it('includes the photo opening within the final 90 seconds', () => {
    expect(cutRange(300, 120, 210, 10)).toEqual({ start: 120, end: 200, total: 90 });
    expect(validateCut(300, 120, 200, 10)).toBeNull();
    expect(validateCut(300, 120, 210, 10)).not.toBeNull();
  });
  it('keeps shorter sources and end-of-source cuts inside real footage', () => {
    expect(cutRange(12, 0, 90, 5)).toEqual({ start: 0, end: 12, total: 17 });
    expect(cutRange(300, 280, 370)).toEqual({ start: 280, end: 300, total: 20 });
  });
  it('rejects reversed, invalid and out-of-source manual cuts', () => {
    for (const [start, end] of [[20, 10], [-1, 10], [0, 301], [0, NaN], [10, 10]]) expect(validateCut(300, start, end)).not.toBeNull();
  });
});