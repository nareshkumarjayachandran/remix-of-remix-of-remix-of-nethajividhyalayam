import { Images, ShieldCheck, Video } from 'lucide-react';
export default function GalleryViewSelector({staff,onChange,kind='parents'}:{staff:boolean;onChange:(staff:boolean)=>void;kind?:'parents'|'photos'|'videos'}) {
 const Icon=kind==='videos'?Video:Images;
 return <div className="calendar-segment-bar mt-6 text-foreground" aria-label="Gallery view selector"><button type="button" className="calendar-segment" aria-pressed={!staff} onClick={()=>onChange(false)}><span className="calendar-segment-icon"><Icon size={25}/></span><span className="font-bold">{kind==='parents'?'Parent View':'Gallery View'}</span></button><button type="button" className="calendar-segment calendar-segment-panchangam" aria-pressed={staff} onClick={()=>onChange(true)}><span className="calendar-segment-icon"><ShieldCheck size={25}/></span><span className="font-bold">{kind==='parents'?'Staff Album Manager':kind==='photos'?'Photo Gallery Manager':'Video Gallery Manager'}</span></button></div>;
}
