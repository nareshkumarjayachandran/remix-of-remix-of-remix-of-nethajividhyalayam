import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
export default function PublishedPosterImage({postId,title}:{postId:string;title:string}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{let active=true;supabase.functions.invoke('celebration-poster-view',{body:{postId}}).then(({data,error})=>{if(active&&!error&&typeof data?.imageUrl==='string')setUrl(data.imageUrl);});return()=>{active=false;};},[postId]);
 return url?<img src={url} alt={`${title} — Nethaji Vidhyalayam celebration poster`} loading="lazy" className="w-full max-w-xl mx-auto aspect-square object-contain rounded-lg"/>:null;
}
