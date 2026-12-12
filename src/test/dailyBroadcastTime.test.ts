import { describe, expect, it } from 'vitest';
import { broadcastTimeLabel, isBroadcastHour } from '@/lib/dailyCelebrations';
import { dailyPosterContent, occasionsForDate, schoolDate } from '@/lib/dailyCelebrations';

describe('Selectable daily broadcast time', () => {
  it('defaults to midnight, with the new India civil date', () => {
    const now = new Date('2026-12-12T18:30:00Z');
    expect(broadcastTimeLabel()).toBe('12:00 AM (Midnight)');
    expect(isBroadcastHour(0, now)).toBe(true);
    expect(schoolDate(now)).toBe('2026-12-13');
  });
  it('does not publish at the old 9 AM time when midnight is saved', () => {
    expect(isBroadcastHour(0, new Date('2026-12-13T03:30:00Z'))).toBe(false);
  });
  it.each(Array.from({ length: 24 }, (_, hour) => [hour]))('honours saved India hour %i', (hour) => {
    const now = new Date(Date.UTC(2026, 11, 13, hour) - 330 * 60_000);
    expect(isBroadcastHour(hour, now)).toBe(true);
    expect(isBroadcastHour((hour + 1) % 24, now)).toBe(false);
  });
  it('uses the selected hour in generated draft details', () => {
    const date = '2026-12-13';
    expect(dailyPosterContent(date, occasionsForDate(date), 14).eventTime).toBe('2:00 PM IST');
    expect(dailyPosterContent(date, occasionsForDate(date)).eventTime).toBe('12:00 AM (Midnight) IST');
  });
  it('distinguishes noon from midnight', () => {
    expect(broadcastTimeLabel(12)).toBe('12:00 PM (Noon)');
  });
  it.each([-1, 24, 1.5, NaN])('rejects invalid hour %s', (hour) => {
    expect(isBroadcastHour(hour)).toBe(false);
  });
});