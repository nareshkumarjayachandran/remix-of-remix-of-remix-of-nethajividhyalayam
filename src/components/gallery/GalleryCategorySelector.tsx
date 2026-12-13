import { Grid2X2, School, PartyPopper, Trophy, GraduationCap } from 'lucide-react';
import { schoolGalleryCategories } from '@/lib/schoolGallery';
const icons = [Grid2X2,School,PartyPopper,Trophy,GraduationCap];
export default function GalleryCategorySelector({value,onChange}:{value:string;onChange:(category:string)=>void}) {
 return <div className="flex flex-wrap gap-2 justify-center mb-8" aria-label="Gallery categories">{schoolGalleryCategories.map((category,i)=>{const Icon=icons[i];return <button type="button" key={category} aria-pressed={value===category} onClick={()=>onChange(category)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all focus-visible:ring-2 focus-visible:ring-ring ${value===category?'bg-primary text-primary-foreground border-primary shadow-lg ring-2 ring-accent/50':'bg-card text-foreground border-border shadow-sm hover:bg-accent/20 hover:border-primary/40'}`}><Icon size={18} className="drop-shadow-sm"/>{category}</button>;})}</div>;
}
