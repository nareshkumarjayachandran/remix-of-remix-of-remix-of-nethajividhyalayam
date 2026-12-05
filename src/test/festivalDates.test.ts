import { describe, expect, it } from 'vitest';
import { festivalDateForYear, festivalDateLabel, festivalDefinitionById, FESTIVAL_DEFINITIONS, FESTIVAL_YEAR_RANGE } from '../../supabase/functions/_shared/festivalDates';
import { annualOccasionsForYear, occasionsForDate, dailyPosterContent } from '@/lib/dailyCelebrations';
import { CELEBRATION_PRESETS, draftFromPreset, draftForFestivalYear, filterAndSortPresets, presetShortDateForYear } from '@/lib/celebrationPresets';

describe('Year-specific festival dates', () => {
  it.each(FESTIVAL_DEFINITIONS)('offers $title under Festivals & Campus', festival => {
    expect(CELEBRATION_PRESETS.find(p => p.id === festival.id)?.category).toBe('festivals');
  });
  it.each([
    ['vinayaka-chaturthi', '2026-09-14', '2027-09-04', '2028-08-23'],
    ['maha-shivaratri', '2026-02-15', '2027-03-06', '2028-02-23'],
    ['krishna-jayanthi', '2026-09-04', '2027-08-25', '2028-08-13'],
    ['deepavali', '2026-11-08', '2027-10-28', '2028-10-17'],
    ['saraswati-puja', '2026-10-19', '2027-10-08', '2028-09-26'],
    ['navratri', '2026-10-20', '2027-10-09', '2028-09-27'],
  ])('uses each year’s Gregorian date for %s in presets and daily posts', (id, ...dates) => {
    dates.forEach((date, i) => {
      const year = 2026 + i;
      expect(festivalDateForYear(id, year)?.date).toBe(date);
      const occasion = occasionsForDate(date, ['festivals']).find(o => o.id === id);
      expect(occasion).toBeDefined();
      expect(draftFromPreset(id, year).eventDate).toBe(festivalDateLabel(id, year));
      expect(dailyPosterContent(date, [occasion!]).eventDate).toBe(date);
    });
  });
  it('uses government Pongal dates instead of freezing January 14', () => {
    expect(draftFromPreset('pongal', 2026).eventDate).toBe('15 January 2026');
    expect(occasionsForDate('2026-01-15', ['festivals']).some(o => o.id === 'pongal')).toBe(true);
    expect(occasionsForDate('2026-01-14', ['festivals']).some(o => o.id === 'pongal')).toBe(false);
  });
  it('changes the date and both captions without discarding manual artwork or text edits', () => {
    const original = {...draftFromPreset('deepavali', 2026), title: 'Our festival greeting', photoZoom: 1.5};
    const next = draftForFestivalYear(original, 2027);
    expect(next.eventDate).toBe('28 October 2027');
    expect(next.captionEn).toContain('28 October 2027');
    expect(next.captionTa).toContain('28 October 2027');
    expect(next.captionEn).not.toContain('8 November 2026');
    expect(next.title).toBe(original.title);
    expect(next.photoZoom).toBe(1.5);
  });
  it('calculates Chennai lunar and solar festival dates for all 50 years (2026–2075)', () => {
    expect(FESTIVAL_YEAR_RANGE).toEqual({ start: 2026, end: 2075 });
    for (let year = 2026; year <= 2075; year++) {
      for (const festival of FESTIVAL_DEFINITIONS) {
        const entry = festivalDateForYear(festival.id, year);
        expect(entry?.date).toMatch(new RegExp(`^${year}-\\d{2}-\\d{2}$`));
      }
    }
    expect(draftFromPreset('deepavali', 2032).eventDate).toBe('2 November 2032');
    expect(annualOccasionsForYear(2032).some(o => o.id === 'deepavali')).toBe(true);
    expect(draftFromPreset('deepavali', 2075).eventDate).toBe('7 November 2075');
  });
  it('never carries a lunar date forward beyond the 50-year schedule', () => {
    expect(draftFromPreset('deepavali', 2090).eventDate).toBe('Date awaiting confirmation for 2090');
    expect(annualOccasionsForYear(2090).some(o => o.id === 'deepavali')).toBe(false);
  });
  it('repeats fixed Gregorian dates with the selected year', () => {
    expect(draftFromPreset('christmas', 2032).eventDate).toBe('25 December 2032');
    expect(draftFromPreset('republic-day', 2027).eventDate).toBe('26 January 2027');
    expect(draftFromPreset('independence-day', 2028).eventDate).toBe('15 August 2028');
  });
  it('labels Eid dates with moon-sighting caveat across all 50 years', () => {
    expect(draftFromPreset('eid-ul-fitr', 2027).eventDate).toContain('10 March 2027');
    expect(draftFromPreset('eid-ul-fitr', 2027).eventDate).toContain('subject to moon sighting');
    expect(festivalDateForYear('eid-ul-adha', 2026)?.date).toBe('2026-05-28');
    expect(draftFromPreset('eid-ul-fitr', 2028).eventDate).toContain('subject to moon sighting');
    expect(annualOccasionsForYear(2028).some(o => o.id === 'eid-ul-fitr')).toBe(true);
  });
  it('does not reuse the previous year’s Deepavali date', () => {
    expect(occasionsForDate('2027-11-08', ['festivals'])).toEqual([]);
  });
  it('keeps each year’s festival identities unique', () => {
    for (const year of [2026, 2027, 2028, 2035, 2050, 2075]) {
      const entries = annualOccasionsForYear(year);
      expect(new Set(entries.map(o => o.id)).size).toBe(entries.length);
    }
  });
  it('includes additional Tamil Nadu lunar festivals with verified 2026 dates and Panchangam context', () => {
    const expected2026: [string, string][] = [
      ['thaipusam', '2026-02-01'],
      ['panguni-uthiram', '2026-04-01'],
      ['chithra-pournami', '2026-05-01'],
      ['avani-avittam', '2026-08-28'],
      ['karthigai-deepam', '2026-11-24'],
      ['hanuman-jayanti', '2026-04-02'],
    ];
    for (const [id, date] of expected2026) {
      expect(festivalDateForYear(id, 2026)?.date).toBe(date);
      expect(festivalDefinitionById(id)?.panchangam.length).toBeGreaterThan(10);
    }
    expect(presetShortDateForYear('vinayaka-chaturthi', 2026)).toBe('Sep 14');
    expect(presetShortDateForYear('thaipusam', 2026)).toBe('Feb 1');
  });
  it('separates Lunar & Tamil festivals from Campus events and orders upcoming festivals first', () => {
    const lunar = filterAndSortPresets('lunar', 2026, '2026-08-01');
    expect(lunar.presets.every(p => FESTIVAL_DEFINITIONS.some(f => f.id === p.id))).toBe(true);
    expect(lunar.nextUpcomingId).toBe('avani-avittam');
    expect(lunar.presets[0]?.id).toBe('avani-avittam');
    const campus = filterAndSortPresets('campus', 2026, '2026-08-01');
    expect(campus.presets.some(p => p.id === 'annual-day')).toBe(true);
    expect(campus.presets.some(p => p.id === 'deepavali')).toBe(false);
  });
});
