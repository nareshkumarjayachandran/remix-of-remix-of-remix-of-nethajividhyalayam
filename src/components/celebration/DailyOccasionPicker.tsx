import { useMemo, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { schoolDate, occasionsForDate, dailyPosterContent, DAILY_OCCASIONS, DAILY_CATEGORIES, type DailyCategory } from '@/lib/dailyCelebrations';
import type { CelebrationDraft } from '@/lib/celebrationPresets';
export default function DailyOccasionPicker({onPick}:{onPick:(draft:CelebrationDraft)=>void}) {
 const [date,setDate]=useState(schoolDate());
 const [category,setCategory]=useState<'all'|DailyCategory>('all');
 const [search,setSearch]=useState('');
 const selected=useMemo(()=>occasionsForDate(date,category==='all'?undefined:[category]),[date,category]);
 const catalog=useMemo(()=>DAILY_OCCASIONS.filter(o=>(category==='all'||category===o.category)&&(`${o.title} ${o.monthDay}`).toLowerCase().includes(search.toLowerCase())),[category,search]);
 return <div className="space-y-4 border-y border-border py-5">
  <div className="flex flex-wrap items-end gap-3 justify-between"><h2 className="font-serif text-xl text-primary font-bold flex items-center gap-2"><CalendarDays className="w-5 h-5"/>Daily Events & Leaders</h2><div className="flex flex-wrap items-end gap-2"><div><Label htmlFor="daily-pick-date">Calendar Date • India</Label><Input id="daily-pick-date" type="date" value={date} onChange={e=>setDate(e.target.value||schoolDate())}/></div><Button variant="outline" onClick={()=>setDate(schoolDate())}>Today</Button><Button disabled={!selected.length} onClick={()=>onPick(dailyPosterContent(date,selected))}><Sparkles className="w-4 h-4 mr-2"/>Use Today’s Picks</Button></div></div>
  <div className="flex flex-wrap gap-2"><Button size="sm" variant={category==='all'?'default':'outline'} onClick={()=>setCategory('all')}>All Occasions</Button>{DAILY_CATEGORIES.map(c=><Button key={c.id} size="sm" variant={category===c.id?'default':'outline'} onClick={()=>setCategory(c.id)}>{c.label}</Button>)}</div>
  <div className="divide-y divide-border">{selected.length?selected.map(o=><div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{o.title}</p><p className="text-xs text-muted-foreground">{DAILY_CATEGORIES.find(c=>c.id===o.category)?.label} {o.source&&<a className="underline ml-2" href={o.source} target="_blank" rel="noopener noreferrer">Date reference</a>}</p></div><Button variant="outline" size="sm" onClick={()=>onPick(dailyPosterContent(date,[o]))}>Use This Occasion</Button></div>):<p className="text-muted-foreground py-3">No dated occasion in this category.</p>}</div>
  <details><summary className="cursor-pointer text-sm font-semibold text-primary">Browse annual calendar ({DAILY_OCCASIONS.length} dated entries)</summary><div className="space-y-3 pt-3"><Input aria-label="Search annual occasions" placeholder="Search leader, occasion or MM-DD" value={search} onChange={e=>setSearch(e.target.value)}/><div className="max-h-64 overflow-y-auto divide-y divide-border">{catalog.map(o=><div key={o.id} className="flex gap-3 py-2 text-sm"><span className="shrink-0 text-muted-foreground">{o.monthDay}</span><span className="flex-1">{o.title}</span><Button variant="ghost" size="sm" onClick={()=>setDate(`${date.slice(0,4)}-${o.monthDay}`)}>View</Button></div>)}</div></div></details>
 </div>;
}
