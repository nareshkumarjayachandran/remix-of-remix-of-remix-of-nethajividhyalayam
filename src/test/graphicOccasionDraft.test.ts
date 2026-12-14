import { describe, expect, it } from 'vitest';
import { draftFromPreset, graphicOccasionDraft } from '@/lib/celebrationPresets';
import { dailyPosterContent, occasionsForDate } from '@/lib/dailyCelebrations';

describe('Studio occasion artwork selection', () => {
  it('uses Classic Graphic Banner with no photo for a preset', () => {
    const preset = draftFromPreset('republic-day', 2026);
    const result = graphicOccasionDraft({ ...preset, artworkMode: 'upload', backgroundImageUrl: 'old-photo' });
    expect(result.artworkMode).toBe('graphic');
    expect(result.backgroundImageUrl).toBeUndefined();
    expect(result.title).toBe(preset.title);
    expect(result.showEventDetails).toBe(false);
  });
  it('uses graphics for Today’s Picks without altering occasion content', () => {
    const next = dailyPosterContent('2026-12-05', occasionsForDate('2026-12-05'));
    const result = graphicOccasionDraft(next, true);
    expect(result.artworkMode).toBe('graphic');
    expect(result.backgroundImageUrl).toBeUndefined();
    expect(result.captionEn).toBe(next.captionEn);
    expect(result.eventDate).toBe(next.eventDate);
    expect(result.showEventDetails).toBe(true);
  });
  it('clears previous image positioning without mutating the input draft', () => {
    const next = { ...draftFromPreset('republic-day', 2026), artworkMode: 'ai' as const, backgroundImageUrl: 'previous-ai-photo', photoZoom: 2, photoOffsetX: 35, photoOffsetY: 10 };
    const result = graphicOccasionDraft(next);
    expect([result.photoZoom, result.photoOffsetX, result.photoOffsetY]).toEqual([1, 0, 0]);
    expect(next.backgroundImageUrl).toBe('previous-ai-photo');
    expect(result.backgroundImageUrl).toBeUndefined();
    expect(result.artworkMode).toBe('graphic');
  });
});