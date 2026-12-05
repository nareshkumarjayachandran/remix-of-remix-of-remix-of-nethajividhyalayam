import {describe,it,expect} from 'vitest';
import {occasionsForDate,dailyPosterContent,schoolLifeForDate,retainSchoolLifeWisdom,SCHOOL_LIFE_KURALS} from '@/lib/dailyCelebrations';

describe('Daily School Life weekday themes and bilingual wisdom',()=>{
  it.each([
    ['2026-12-07','Monday Values & Morning Assembly','Every Child Deserves a Place to Shine','assembly'],
    ['2026-12-08','Phonics, Rhymes & Language Fun','Kindness Makes Our School Stronger','phonics'],
    ['2026-12-09','Curious Minds: Math & Nature Discovery','Curious Minds, Bright Futures','counting'],
    ['2026-12-10','Active Child – Active Bharat: Yoga & Play','Healthy Children, Happy Learning','yoga'],
    ['2026-12-11','Heritage, Culture & Moral Values','Protect Our Soil, Grow Our Future','moral story'],
    ['2026-12-12','Creative Arts, Crafts & Library Hour','Read, Imagine, Discover','crafts'],
    ['2026-12-13','Family, Gratitude & Caring for Nature','Together We Learn and Grow','at home'],
  ])('uses the agreed weekday theme on %s',(date,title,message,scene)=>{
    const picks=occasionsForDate(date,['daily']);
    expect(picks).toHaveLength(1);
    const draft=dailyPosterContent(date,picks);
    expect(draft.title).toBe(title);
    expect(draft.subtitle).toBe(message);
    expect(draft.aiPrompt).toContain(scene);
  });
  it('rotates 10 sourced verses daily, independently of the 7 weekdays',()=>{
    const numbers=Array.from({length:10},(_,i)=>schoolLifeForDate(`2026-12-${String(i+1).padStart(2,'0')}`).kural.number);
    expect(new Set(numbers).size).toBe(10);
    expect(schoolLifeForDate('2026-12-01').kural.number).not.toBe(schoolLifeForDate('2026-12-08').kural.number);
    expect(schoolLifeForDate('2026-12-01').kural.number).toBe(schoolLifeForDate('2026-12-11').kural.number);
    expect(SCHOOL_LIFE_KURALS.map(k=>k.number)).toEqual([100,108,129,200,391,396,400,595,611,667]);
  });
  it('puts the exact Tamil couplet and both simple meanings in each language caption',()=>{
    const date='2026-12-08';
    const {kural}=schoolLifeForDate(date);
    const draft=dailyPosterContent(date,occasionsForDate(date,['daily']));
    for(const caption of [draft.captionEn,draft.captionTa]){
      expect(caption).toContain(kural.lines.join('\n'));
      expect(caption).toContain(kural.meaningTa);
      expect(caption).toContain(kural.meaningEn);
      expect(caption).toContain(kural.source);
    }
  });
  it('retains national observances as priority, without adding school-life wisdom',()=>{
    const date='2026-12-05';
    const picks=occasionsForDate(date);
    expect(picks.some(o=>o.category==='daily')).toBe(false);
    const draft=dailyPosterContent(date,picks);
    expect(draft.captionEn).toContain('World Soil Day');
    expect(draft.captionEn).not.toContain('Daily Thirukkural');
  });
  it('does not generate school-life posts when that category is unchecked',()=>{
    expect(occasionsForDate('2026-01-02',['global','leaders','festivals'])).toEqual([]);
  });
  it('keeps a dated staff campus occasion ahead of the fallback',()=>{
    const extra={id:'campus-art-day',monthDay:'12-08',title:'Campus Art Day',category:'daily' as const,description:'Create together',source:''};
    expect(occasionsForDate('2026-12-08',['daily'],[extra]).map(o=>o.title)).toEqual(['Campus Art Day']);
  });
  it('retains wisdom when edited captions are refreshed with a hidden event date',()=>{
    const captions={captionEn:'Edited school-life title',captionTa:'திருத்திய தலைப்பு'};
    const result=retainSchoolLifeWisdom(captions,'daily-2026-12-08');
    expect(result.captionEn).toContain(captions.captionEn);
    expect(result.captionEn).toContain(schoolLifeForDate('2026-12-08').kural.lines.join('\n'));
    expect(result.captionTa).toContain(schoolLifeForDate('2026-12-08').kural.meaningTa);
    expect(retainSchoolLifeWisdom(captions,'christmas')).toEqual(captions);
  });
  it('supports leap-day civil dates and rejects invalid dates instead of inventing wisdom',()=>{
    expect(schoolLifeForDate('2028-02-29').theme.day).toBe('Tuesday');
    expect(()=>schoolLifeForDate('2026-02-30')).toThrow('Choose a valid school-life date');
  });
});
