import { describe, it, expect } from 'vitest';
import { DAILY_SCHEDULE_UTC, dailyRunDecision, occasionsForDate, schoolDate, dailyPosterContent } from '@/lib/dailyCelebrations';
describe('Daily celebration automation', () => {
  it('runs daily at 9 AM India time (03:30 UTC)', () => {
    expect(DAILY_SCHEDULE_UTC).toBe('30 3 * * *');
    expect(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date('2026-12-03T03:30:00Z'))).toBe('09:00');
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
  it('has a genuine school-life fallback on every date without inventing anniversaries', () => {
    for(let i=0;i<365;i++) {
      const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
      expect(occasionsForDate(date).length).toBeGreaterThan(0);
    }
    expect(occasionsForDate('2026-01-02').every(o=>o.category==='daily')).toBe(true);
  });
  it('does not auto-fill if Daily School Life is unchecked', () => {
    expect(occasionsForDate('2026-01-02',['leaders','global','festivals'])).toEqual([]);
  });
  it('keeps all selected occasions in the daily captions', () => {
    const content=dailyPosterContent('2026-12-03',occasionsForDate('2026-12-03'));
    expect(content.captionEn).toContain('Khudiram Bose');
    expect(content.captionEn).toContain('International Day of Persons with Disabilities');
  });
  it('uses a confirmed date entry for a changing festival', () => {
    const extra={id:'diwali-2026',monthDay:'11-08',title:'Deepavali',category:'festivals' as const,description:'Festival of lights',source:''};
    expect(occasionsForDate('2026-11-08',['festivals'],[extra]).map(o=>o.title)).toEqual(['Deepavali']);
    expect(occasionsForDate('2027-11-08',['festivals'])).toEqual([]);
  });
});