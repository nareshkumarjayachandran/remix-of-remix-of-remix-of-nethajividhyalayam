import { describe, it, expect } from 'vitest';
import { DAILY_CATEGORIES, DAILY_OCCASIONS, DAILY_SCHEDULE_UTC, annualOccasionsForYear, dailyRunDecision, occasionsForDate, schoolDate, dailyPosterContent } from '@/lib/dailyCelebrations';
import officialFixedDates from './fixtures/unObservanceDates.json';
describe('Daily celebration automation', () => {
  it('checks at the top of every India-time hour', () => {
    expect(DAILY_SCHEDULE_UTC).toBe('30 * * * *');
    expect(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date('2026-12-03T18:30:00Z'))).toBe('00:00');
  });
  it('OFF skips a scheduled broadcast', () => {
    expect(dailyRunDecision({enabled:false,pause_reason:''},false)).toBe('off');
  });
  it('ON permits a scheduled broadcast', () => {
    expect(dailyRunDecision({enabled:true,pause_reason:''},false)).toBe('run');
  });
  it('paused AI work cannot be bypassed by Run Now', () => {
    expect(dailyRunDecision({enabled:true,pause_reason:'Credits exhausted'},true)).toBe('paused');
  });
  it('uses India civil date regardless of visitor timezone', () => {
    expect(schoolDate(new Date('2026-12-02T19:00:00Z'))).toBe('2026-12-03');
  });
  it('includes both December 3 leaders and the international observance', () => {
    const today=occasionsForDate('2026-12-03');
    expect(today.map(o=>o.title)).toEqual(expect.arrayContaining(['Dr. Rajendra Prasad — Birth anniversary','Khudiram Bose — Birth anniversary','International Day of Persons with Disabilities']));
  });
  it('honours selected categories without injecting unselected leaders', () => {
    expect(occasionsForDate('2026-12-03',['global']).map(o=>o.title)).toEqual(['International Day of Persons with Disabilities']);
  });
  it('includes both International Volunteer Day and World Soil Day on December 5', () => {
    const occasions = occasionsForDate('2026-12-05', ['global']);
    expect(occasions.map(o => o.title)).toEqual(expect.arrayContaining(['International Volunteer Day (IVD)', 'World Soil Day']));
    expect(occasions.filter(o => o.source === 'https://www.un.org/en/observances/volunteer-day')).toHaveLength(1);
    const content = dailyPosterContent('2026-12-05', occasions);
    expect(content.captionEn).toContain('International Volunteer Day (IVD)');
    expect(content.captionEn).toContain('World Soil Day');
  });
  it.each(officialFixedDates)('includes the audited UN reference $source on $monthDay', ({monthDay, source}) => {
    expect(occasionsForDate(`2026-${monthDay}`, ['global']).some(o => o.source === source)).toBe(true);
  });
  it.each([
    ['03-21', 'http://undocs.org/en/A/RES/34/24'],
    ['03-27', 'http://undocs.org/en/A/RES/34/24'],
    ['04-22', 'https://docs.un.org/A/RES/80/300'],
    ['08-31', 'https://docs.un.org/A/RES/80/302'],
    ['12-15', 'https://unesdoc.unesco.org/ark:/48223/pf0000396088'],
    ['12-19', 'https://docs.un.org/A/RES/80/301'],
  ])('includes unlinked official observances from UN resolutions on %s', (monthDay, source) => {
    expect(occasionsForDate(`2026-${monthDay}`, ['global']).some(o => o.source === source)).toBe(true);
  });
  it.each([
    ['2026-04-23', 'International Girls in ICT Day'],
    ['2027-04-22', 'International Girls in ICT Day'],
    ['2026-05-09', 'World Migratory Bird Day'],
    ['2026-10-10', 'World Migratory Bird Day'],
    ['2027-05-08', 'World Migratory Bird Day'],
    ['2027-10-09', 'World Migratory Bird Day'],
    ['2026-07-04', 'International Day of Cooperatives'],
    ['2027-07-03', 'International Day of Cooperatives'],
    ['2026-09-24', 'World Maritime Day'],
    ['2027-09-30', 'World Maritime Day'],
    ['2026-10-05', 'World Habitat Day'],
    ['2027-10-04', 'World Habitat Day'],
    ['2026-11-15', 'World Day of Remembrance for Road Traffic Victims'],
    ['2027-11-21', 'World Day of Remembrance for Road Traffic Victims'],
    ['2026-11-19', 'World Philosophy Day'],
    ['2027-11-18', 'World Philosophy Day'],
  ])('resolves %s as %s for both browsing and automation', (date, title) => {
    expect(occasionsForDate(date, ['global']).some(o => o.title === title)).toBe(true);
    expect(annualOccasionsForYear(Number(date.slice(0, 4))).some(o => o.title === title && o.monthDay === date.slice(5))).toBe(true);
    const following = new Date(`${date}T00:00:00Z`);
    following.setUTCDate(following.getUTCDate() + 1);
    expect(occasionsForDate(following.toISOString().slice(0, 10), ['global']).some(o => o.title === title)).toBe(false);
  });
  it('includes an observance week on each day of its range, not on adjacent dates', () => {
    for (let day = 1; day <= 7; day++) {
      expect(occasionsForDate(`2026-02-0${day}`, ['global']).some(o => o.title.startsWith('World Interfaith Harmony Week'))).toBe(true);
    }
    for (const date of ['2026-01-31', '2026-02-08']) {
      expect(occasionsForDate(date, ['global']).some(o => o.title.startsWith('World Interfaith Harmony Week'))).toBe(false);
    }
  });
  it('does not invent a fixed date for Vesak or other changing lunar festivals', () => {
    expect(DAILY_OCCASIONS.some(o => /Vesak|Deepavali|Diwali|Eid/.test(o.title))).toBe(false);
  });
  it('keeps unique catalog identities and preserves all five daily categories including Lunar & Tamil Festivals', () => {
    expect(new Set(DAILY_OCCASIONS.map(o => o.id)).size).toBe(DAILY_OCCASIONS.length);
    expect(new Set(DAILY_OCCASIONS.filter(o => o.category === 'global').map(o => `${o.monthDay}:${o.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`)).size).toBe(DAILY_OCCASIONS.filter(o => o.category === 'global').length);
    expect(DAILY_CATEGORIES.map(c => c.label)).toEqual([
      '🌙 Lunar & Tamil Festivals',
      'Student & Global Days',
      'Freedom Fighters & Icons',
      'Campus & National Events',
      'Daily School Life',
    ]);
    expect(occasionsForDate('2026-12-05', ['lunar', 'leaders', 'festivals'])).toEqual([]);
    expect(occasionsForDate('2026-12-25', ['festivals']).map(o => o.title)).toEqual(['Christmas']);
    expect(occasionsForDate('2026-12-25', ['lunar'])).toEqual([]);
    expect(occasionsForDate('2026-11-08', ['lunar']).map(o => o.title)).toEqual(['Deepavali (Tamil Nadu)']);
    expect(occasionsForDate('2026-11-08', ['festivals'])).toEqual([]);
  });
  it.each([
    ['01-15', 'Indian Army Day'], ['01-23', 'Parakram Diwas (India)'],
    ['01-25', 'National Tourism Day (India)'], ['02-01', 'Indian Coast Guard Raising Day'],
    ['04-05', 'National Maritime Day (India)'], ['04-21', 'National Civil Services Day (India)'],
    ['06-29', 'National Statistics Day (India)'], ['08-23', 'National Space Day (India)'],
    ['11-26', 'National Milk Day (India)'], ['12-24', 'National Consumer Day (India)'],
    ['12-25', 'Good Governance Day (India)'],
  ])('includes the government-confirmed %s observance %s', (monthDay, title) => {
    expect(occasionsForDate(`2026-${monthDay}`, ['global']).some(o => o.title === title)).toBe(true);
  });
  it('has a genuine school-life fallback on every date without inventing anniversaries', () => {
    for(let i=0;i<365;i++) {
      const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
      expect(occasionsForDate(date).length).toBeGreaterThan(0);
    }
    expect(occasionsForDate('2026-01-02').every(o=>o.category==='daily')).toBe(true);
  });
  it('does not auto-fill if Daily School Life is unchecked', () => {
    expect(occasionsForDate('2026-01-02',['lunar','leaders','global','festivals'])).toEqual([]);
  });
  it('keeps all selected occasions in the daily captions', () => {
    const content=dailyPosterContent('2026-12-03',occasionsForDate('2026-12-03'));
    expect(content.captionEn).toContain('Khudiram Bose');
    expect(content.captionEn).toContain('International Day of Persons with Disabilities');
    expect(content.captionEn).toContain('#SouthChennaiSchools');
    expect(content.captionEn).toContain('#EducationWithValues');
    expect(content.captionEn).toContain('#Madipakkam');
    expect(content.captionTa).toContain('#NethajiVidhyalayamChennai');
  });
  it('uses a confirmed date entry for a changing festival', () => {
    const extra={id:'diwali-2026',monthDay:'11-08',title:'Deepavali',category:'lunar' as const,description:'Festival of lights',source:''};
    expect(occasionsForDate('2026-11-08',['lunar'],[extra]).map(o=>o.title)).toEqual(['Deepavali']);
    expect(occasionsForDate('2027-11-08',['lunar'])).toEqual([]);
  });
});