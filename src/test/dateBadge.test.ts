import { describe, expect, it } from 'vitest';
import { ordinalSuffix, parseBadgeDate } from '../../supabase/functions/_shared/dateBadge';
describe('Occasion date labels', () => {
  it('uses the December 5 sample for ISO and named celebration dates', () => {
    for (const date of ['2026-12-05', '5 December 2026', 'December 5', '5th December']) {
      expect(parseBadgeDate(date)).toEqual({day: 5, suffix: 'th', month: 'December'});
    }
  });
  it('uses correct superscript ordinal suffixes including teens', () => {
    expect([1,2,3,4,11,12,13,21,22,23,31].map(ordinalSuffix)).toEqual(['st','nd','rd','th','th','th','th','st','nd','rd','st']);
  });
  it('does not invent dates for unconfirmed, relative or invalid occasions', () => {
    for (const date of ['', 'First Sunday of August', 'Date awaiting confirmation for 2090', 'August / September', '2026-02-29', '31 April 2026', '2026-13-05']) expect(parseBadgeDate(date)).toBeNull();
    expect(parseBadgeDate('2028-02-29')?.day).toBe(29);
  });
  it('uses the confirmed Eid date while leaving moon-sighting wording in source text', () => {
    for (const text of ['10 March 2027 (subject to moon sighting)', '10 March 2027 • Tamil Nadu holiday; subject to moon sighting']) expect(parseBadgeDate(text)).toEqual({day:10, suffix:'th', month:'March'});
  });
});
