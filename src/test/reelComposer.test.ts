import { describe, expect, it } from 'vitest';
import { fitMediaRect, getReelFormat, REEL_FORMATS, labelEnvelope, reelFramePosition, reelPhotoRect, selectRecordingType, validateReelPhotos } from '@/lib/reelComposer';
describe('photo reel rules', () => {
  it('preserves natural photo proportions and every edge in every social format', () => {
    for (const [w, h] of [[1920, 1080], [1080, 1920], [600, 1800], [1000, 1000]]) {
      for (const format of REEL_FORMATS) for (const motion of [0, 40, 100]) for (const progress of [0, .5, 1]) {
        const rect = reelPhotoRect(w, h, motion, progress, format.width, format.height);
        expect(rect.width / rect.height).toBeCloseTo(w / h);
        expect(rect.x).toBeGreaterThanOrEqual(0); expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(format.width + .001);
        expect(rect.y + rect.height).toBeLessThanOrEqual(format.height + .001);
        expect(Math.min(format.width - rect.width, format.height - rect.height)).toBeCloseTo(0);
      }
    }
  });
  it('fits portrait fullscreen video without stretching on desktop, tablet and phone', () => {
    for (const [width, height] of [[1280, 1800], [820, 1180], [390, 844]]) {
      const rect = fitMediaRect(1080, 1920, width, height);
      expect(rect.width / rect.height).toBeCloseTo(9 / 16);
      expect(rect.x).toBeGreaterThanOrEqual(0); expect(rect.y).toBeGreaterThanOrEqual(0);
    }
  });
  it('offers explicit vertical, landscape and square social export sizes', () => {
    expect(getReelFormat('vertical')).toMatchObject({ width: 1080, height: 1920 });
    expect(getReelFormat('landscape')).toMatchObject({ width: 1920, height: 1080 });
    expect(getReelFormat('square')).toMatchObject({ width: 1080, height: 1080 });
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

import { brandedVideoSize as sizeForBranding } from '@/lib/reelComposer';
describe('brandedVideoSize', () => {
  it('keeps source proportions and caps the longest side at 1920', () => {
    expect(sizeForBranding(3840, 2160)).toEqual({ width: 1920, height: 1080 });
    expect(sizeForBranding(720, 1280)).toEqual({ width: 720, height: 1280 });
  });
});

describe('selectAudioRecordingType', () => {
  it('prefers MP4 with AAC sound when available', async () => {
    const { selectAudioRecordingType } = await import('@/lib/reelComposer');
    expect(selectAudioRecordingType(() => true)).toBe('video/mp4;codecs=avc1.42E01E,mp4a.40.2');
  });
  it('falls back to MP4 with Opus sound instead of a video-only format', async () => {
    const { selectAudioRecordingType } = await import('@/lib/reelComposer');
    expect(selectAudioRecordingType(t => t === 'video/mp4;codecs=avc1.42E01E' || t === 'video/mp4;codecs=avc1.42E01E,opus')).toBe('video/mp4;codecs=avc1.42E01E,opus');
  });
});

import { getReelExportSize, DEFAULT_PHOTO_SECONDS, MIN_PHOTO_SECONDS, DEFAULT_TITLE_SECONDS, titleDisplaySeconds } from '@/lib/reelComposer';
describe('adjustable reel timing', () => {
  it('starts photo animation at five seconds and permits one second', () => {
    expect(DEFAULT_PHOTO_SECONDS).toBe(5);
    expect(MIN_PHOTO_SECONDS).toBe(1);
  });
  it('starts the event title at five seconds and fades at a chosen duration', () => {
    expect(DEFAULT_TITLE_SECONDS).toBe(5);
    expect(titleDisplaySeconds()).toBe(5);
    for (const seconds of [1, 2, 8, 90]) {
      expect(titleDisplaySeconds(seconds)).toBe(seconds);
      expect(labelEnvelope(seconds, titleDisplaySeconds(seconds))).toBe(0);
      expect(labelEnvelope(seconds / 2, titleDisplaySeconds(seconds))).toBeGreaterThan(0);
    }
    expect(titleDisplaySeconds(0)).toBe(1);
    expect(titleDisplaySeconds(100)).toBe(90);
  });
});

it('offers lower-load HD without changing format proportions or Full HD choice', () => {
 expect(getReelExportSize('vertical')).toEqual({ width: 720, height: 1280 });
 expect(getReelExportSize('landscape')).toEqual({ width: 1280, height: 720 });
 expect(getReelExportSize('square')).toEqual({ width: 720, height: 720 });
 expect(getReelExportSize('vertical', 'full')).toEqual({ width: 1080, height: 1920 });
});

import { titleWindow } from '@/lib/reelComposer';
describe('event title timing presets', () => {
  it('starts at 0, after 5 seconds, or ends at the video end', () => {
    expect(titleWindow('start', 5, 30)).toEqual({ start: 0, length: 5, end: 5 });
    expect(titleWindow('delay', 5, 30)).toEqual({ start: 5, length: 5, end: 10 });
    expect(titleWindow('outro', 5, 30)).toEqual({ start: 25, length: 5, end: 30 });
  });
  it('keeps the title inside short videos', () => {
    expect(titleWindow('delay', 5, 7).end).toBeLessThanOrEqual(7);
    expect(titleWindow('outro', 10, 6)).toEqual({ start: 0, length: 6, end: 6 });
  });
});


describe('custom event title delay', () => {
  it('starts at the selected delay independently of title duration', () => {
    for (const delay of [1, 3, 8, 15]) {
      expect(titleWindow('delay', 5, 30, delay)).toEqual({ start: delay, length: 5, end: delay + 5 });
    }
  });
  it('keeps short video titles inside the available time', () => {
    expect(titleWindow('delay', 5, 7, 15)).toEqual({ start: 2, length: 5, end: 7 });
  });
  it('does not change start or outro timing when delay changes', () => {
    expect(titleWindow('start', 5, 30, 8)).toEqual({ start: 0, length: 5, end: 5 });
    expect(titleWindow('outro', 5, 30, 8)).toEqual({ start: 25, length: 5, end: 30 });
  });
  it('bounds invalid delays and retains five seconds as default', () => {
    expect(titleWindow('delay', 5, 30, 0).start).toBe(1);
    expect(titleWindow('delay', 5, 30, 99).start).toBe(15);
    expect(titleWindow('delay', 5, 30, NaN).start).toBe(5);
  });
});
