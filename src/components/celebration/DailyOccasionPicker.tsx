import { useMemo, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { schoolDate, occasionsForDate, annualOccasionsForYear, dailyPosterContent, DAILY_CATEGORIES, SCHOOL_LIFE_WEEK, schoolLifeForDate, type DailyCategory } from '@/lib/dailyCelebrations';
import type { DailyOccasion } from '@/lib/dailyCelebrations';
import type { CelebrationDraft } from '@/lib/celebrationPresets';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

function formatOccasionDate(monthDay: string): string {
  const [mm, dd] = monthDay.split('-').map(Number);
  const month = mm ? MONTHS[mm - 1] : undefined;
  if (!month || !dd) return monthDay;
  return `${month} ${dd}`;
}

function occasionReferenceUrl(occasion: DailyOccasion): string {
  if (occasion.source.trim()) return occasion.source;
  const readable = formatOccasionDate(occasion.monthDay).replace(/ /g, '_');
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(readable)}`;
}

function occasionDateLabel(occasion: DailyOccasion): string {
 const start = formatOccasionDate(occasion.monthDay);
 return occasion.endMonthDay ? `${start} – ${formatOccasionDate(occasion.endMonthDay)}` : start;
}

export default function DailyOccasionPicker({onPick,onYearChange,selectedYear}:{onPick:(draft:CelebrationDraft)=>void;onYearChange?:(year:number)=>void;selectedYear?:number}) {
 const [localDate,setDate]=useState(schoolDate());
 const date=useMemo(()=>{
   if (!selectedYear) return localDate;
   const [,month,day]=localDate.split('-').map(Number);
   const lastDay=new Date(Date.UTC(selectedYear,month,0)).getUTCDate();
   return `${selectedYear}-${String(month).padStart(2,'0')}-${String(Math.min(day,lastDay)).padStart(2,'0')}`;
 },[localDate,selectedYear]);
 const chooseDate=(next:string)=>{setDate(next);onYearChange?.(Number(next.slice(0,4)));};
 const [category,setCategory]=useState<'all'|DailyCategory>('all');
 const [search,setSearch]=useState('');
 const year = date.slice(0, 4);
 const wisdom=schoolLifeForDate(date).kural;
 const selected=useMemo(()=>occasionsForDate(date,category==='all'?undefined:[category]),[date,category]);
 const catalog=useMemo(()=>annualOccasionsForYear(Number(year)).filter(o=>(category==='all'||category===o.category)&&(`${o.title} ${o.monthDay} ${occasionDateLabel(o)}`).toLowerCase().includes(search.toLowerCase())),[category,search,year]);
 return <div data-testid="daily-occasion-picker" className="space-y-4 border-y border-border py-5">
  <div className="flex flex-wrap items-end gap-3 justify-between"><h2 className="font-serif text-xl text-primary font-bold flex items-center gap-2"><CalendarDays className="w-5 h-5"/>Daily Events & Leaders</h2><div className="flex flex-wrap items-end gap-2"><div><Label htmlFor="daily-pick-date">Calendar Date • India</Label><Input id="daily-pick-date" type="date" value={date} onChange={e=>chooseDate(e.target.value||schoolDate())}/></div><Button variant="outline" onClick={()=>chooseDate(schoolDate())}>Today</Button><Button disabled={!selected.length} onClick={()=>onPick(dailyPosterContent(date,selected))}><Sparkles className="w-4 h-4 mr-2"/>Use Today’s Picks</Button></div></div>
  <div className="flex flex-wrap gap-2"><Button size="sm" variant={category==='all'?'default':'outline'} onClick={()=>setCategory('all')}>All Occasions</Button>{DAILY_CATEGORIES.map(c=><Button key={c.id} size="sm" variant={category===c.id?'default':'outline'} onClick={()=>setCategory(c.id)}>{c.label}</Button>)}</div>
  <div className="divide-y divide-border">
    {selected.length ? selected.map(o => {
      const readableDate = occasionDateLabel(o);
      const refUrl = occasionReferenceUrl(o);
      return (
        <div
          key={o.id}
          title={`${o.title} — ${readableDate} (${o.monthDay})`}
          className="group flex flex-wrap items-center justify-between gap-2 py-3"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-foreground">{o.title}</p>
              <span className="hidden group-hover:inline-flex items-center rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                {readableDate}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {DAILY_CATEGORIES.find(c=>c.id===o.category)?.label}
              <a className="underline ml-2" href={o.category==='daily'?wisdom.source:refUrl} target="_blank" rel="noopener noreferrer" title={o.category==='daily'?`Read Thirukkural ${wisdom.number}`:`Open date reference for ${readableDate}`}>
                {o.category==='daily'?'Thirukkural source':'Date reference'}
              </a>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={()=>onPick(dailyPosterContent(date,[o]))} title={`Use ${o.title} (${readableDate})`}>
            Use This Occasion
          </Button>
        </div>
      );
    }) : <p className="text-muted-foreground py-3">No dated occasion in this category.</p>}
  </div>
  {selected.some(o=>o.category==='daily') && <section aria-label="Daily Thirukkural wisdom" className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
    <h3 className="font-semibold text-primary">Daily Thirukkural • {wisdom.number}</h3>
    <p lang="ta" className="whitespace-pre-line leading-relaxed">{wisdom.lines.join('\n')}</p>
    <p lang="ta" className="text-sm leading-relaxed">எளிய பொருள்: {wisdom.meaningTa}</p>
    <p className="text-sm text-muted-foreground">Simple meaning: {wisdom.meaningEn}</p>
    <p className="text-xs text-muted-foreground">Included in both captions. Meanings are child-friendly paraphrases; artwork illustrates learning, not a confirmed campus event.</p>
    <details><summary className="text-sm font-semibold cursor-pointer">Weekly school-life rhythm</summary><ul className="pt-2 space-y-2 text-sm">{SCHOOL_LIFE_WEEK.map(t=><li key={t.day}><strong>{t.day}:</strong> {t.title}<span className="block text-xs text-muted-foreground">{t.message}</span></li>)}</ul></details>
  </section>}
  <details>
    <summary
      className="cursor-pointer text-sm font-semibold text-primary"
      title={`Browse all ${annualOccasionsForYear(Number(year)).length} annual occasions with dates and references`}
    >
      {category==='daily'?'Browse annual calendar (school-life themes are shown above)':`Browse annual calendar (${annualOccasionsForYear(Number(year)).length} dated entries)`}
    </summary>
    <div className="space-y-3 pt-3">
      <p className="text-xs text-muted-foreground">Festival dates are for {year}, Chennai / Tamil Nadu (50-year Panchangam schedule, 2026–2075). Eid dates are subject to moon sighting.</p>
      <Input aria-label="Search annual occasions" placeholder="Search leader, occasion, month or MM-DD" value={search} onChange={e=>setSearch(e.target.value)}/>
      <div className="max-h-64 overflow-y-auto divide-y divide-border">
        {catalog.map(o => {
          const readableDate = occasionDateLabel(o);
          const fullDate = `${year}-${o.monthDay}`;
          const refUrl = occasionReferenceUrl(o);
          return (
            <div
              key={o.id}
              title={`${readableDate} (${o.monthDay}) — ${o.title}`}
              className="group flex flex-wrap items-center gap-2 py-2 px-1 text-sm rounded hover:bg-muted/60 transition-colors"
            >
              <span className="shrink-0 font-mono text-xs text-muted-foreground group-hover:text-primary group-hover:font-semibold">
                {o.monthDay}
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-medium text-foreground">{o.title}</span>
                <span className="ml-2 inline-flex items-center rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  {readableDate}
                </span>
              </span>
              <a
                className="text-xs text-muted-foreground underline hover:text-primary shrink-0"
                href={refUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Date reference for ${o.title} (${readableDate})`}
              >
                Date reference
              </a>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs shrink-0"
                title={`Use ${o.title} (${readableDate})`}
                onClick={() => {
                  chooseDate(fullDate);
                  onPick(dailyPosterContent(fullDate, [o]));
                }}
              >
                Use This Occasion
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  </details>
 </div>;
}
