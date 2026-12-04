import { describe, expect, it } from 'vitest';
import { validateReelFile, validateReelDuration } from '@/lib/celebrationVideo';

describe('event reel validation', () => {
  it('only accepts MP4 files', () => {
    expect(validateReelFile({ name: 'campus.mp4', type: 'video/mp4', size: 100 })).toBeNull();
    expect(validateReelFile({ name: 'campus.mov', type: 'video/quicktime', size: 100 })).not.toBeNull();
    expect(validateReelFile({ name: 'campus.mp4', type: 'image/png', size: 100 })).not.toBeNull();
  });
  it('accepts 50 MB but rejects larger and empty files', () => {
    expect(validateReelFile({ name: 'campus.mp4', type: 'video/mp4', size: 50 * 1024 * 1024 })).toBeNull();
    expect(validateReelFile({ name: 'campus.mp4', type: 'video/mp4', size: 50 * 1024 * 1024 + 1 })).not.toBeNull();
    expect(validateReelFile({ name: 'campus.mp4', type: 'video/mp4', size: 0 })).not.toBeNull();
  });
  it('accepts 90 seconds but rejects longer or unreadable durations', () => {
    expect(validateReelDuration(90)).toBeNull();
    expect(validateReelDuration(90.01)).not.toBeNull();
    expect(validateReelDuration(Infinity)).not.toBeNull();
    expect(validateReelDuration(0)).not.toBeNull();
  });
});