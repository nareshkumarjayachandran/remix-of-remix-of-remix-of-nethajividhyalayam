import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { GuidanceButton } from '@/components/ui/guidance-button';
import { galleryRequest, type ParentPhoto } from '@/lib/parentsGallery';
export default function ParentPhotoViewer({ albumId, token, photos, index, onIndex, onClose }: { albumId:string; token:string; photos:ParentPhoto[]; index:number; onIndex:(n:number)=>void; onClose:()=>void }) {
  const photo = photos[index];
  const [scale,setScale] = useState(1);
  const [position,setPosition] = useState({ x:0,y:0 });
  const pointers = useRef(new Map<number,{x:number;y:number}>());
  const lastDistance = useRef(0);
  const swipe = useRef(0);
  const zoom = (value:number) => setScale(Math.max(1,Math.min(5,value)));
  useEffect(() => { setScale(1);setPosition({x:0,y:0}); },[index]);
  useEffect(() => { if (scale===1) setPosition({x:0,y:0}); },[scale]);
  const original = useQuery({ queryKey:['parent-original',albumId,photo.id,token], queryFn:()=>galleryRequest<{url:string}>({action:'original',albumId,token,photoId:photo.id,download:false}), staleTime:240000, retry:false });
  const download = useMutation({ mutationFn:()=>galleryRequest<{url:string}>({action:'original',albumId,token,photoId:photo.id,download:true}), onSuccess:data=> { const a=document.createElement('a'); a.href=data.url;a.download=photo.file_name; document.body.append(a);a.click();a.remove(); } });
  const move = (n:number) => { if(n>=0 && n<photos.length) onIndex(n); };
  return <Dialog open onOpenChange={open=>!open && onClose()}><DialogContent className="max-w-[98vw] w-[98vw] h-[94dvh] p-3 sm:p-5 flex flex-col" onKeyDown={e=> { if(e.key==='ArrowLeft') move(index-1);if(e.key==='ArrowRight') move(index+1); }}>
    <DialogTitle className="pr-8 truncate">{photo.file_name}</DialogTitle>
    <DialogDescription>Photo {index+1} of {photos.length} on this page. Pinch or use + / − to zoom; drag to move.</DialogDescription>
    <div className="flex-1 min-h-0 overflow-hidden rounded-xl bg-muted flex items-center justify-center" style={{touchAction:'none'}}
      onWheel={e=>zoom(scale+(e.deltaY<0?0.2:-0.2))}
      onPointerDown={e=> { e.currentTarget.setPointerCapture(e.pointerId); pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});swipe.current=e.clientX;lastDistance.current=0; }}
      onPointerMove={e=> { const prev=pointers.current.get(e.pointerId);if(!prev)return; pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY}); const values=[...pointers.current.values()]; if(values.length===2){const distance=Math.hypot(values[0].x-values[1].x,values[0].y-values[1].y);if(lastDistance.current) zoom(scale*distance/lastDistance.current);lastDistance.current=distance;} else if(scale>1) setPosition(p=>({x:Math.max(-2000,Math.min(2000,p.x+e.clientX-prev.x)),y:Math.max(-2000,Math.min(2000,p.y+e.clientY-prev.y))})); }}
      onPointerUp={e=> { if(scale===1 && pointers.current.size===1 && Math.abs(e.clientX-swipe.current)>70) move(index+(e.clientX<swipe.current?1:-1));pointers.current.delete(e.pointerId);lastDistance.current=0; }} onPointerCancel={e=> {pointers.current.delete(e.pointerId);lastDistance.current=0;}}>
      {original.isPending ? <p role="status">Loading original photo…</p> : original.isError ? <p role="alert">{original.error.message}</p> : <img alt={photo.file_name} src={original.data.url} draggable={false} className="w-full h-full object-contain select-none" style={{transform:`translate(${position.x}px, ${position.y}px) scale(${scale})`}} onError={()=>original.refetch()} />}
    </div>
    <div className="flex flex-wrap items-center justify-center gap-2">
      <GuidanceButton variant="outline" aria-label="Previous photo" blockedReason={index===0?'This is the first photo on this page.':null} onClick={()=>move(index-1)}><ChevronLeft size={18}/></GuidanceButton>
      <GuidanceButton variant="outline" aria-label="Zoom out" blockedReason={scale===1?'The complete photo is already fitted to your screen.':null} onClick={()=>zoom(scale-0.25)}><ZoomOut size={18}/></GuidanceButton>
      <span className="text-sm tabular-nums">{Math.round(scale*100)}%</span>
      <GuidanceButton variant="outline" aria-label="Zoom in" blockedReason={scale===5?'Maximum zoom reached.':null} onClick={()=>zoom(scale+0.25)}><ZoomIn size={18}/></GuidanceButton>
      <Button variant="outline" aria-label="Reset zoom" onClick={()=>{setScale(1);setPosition({x:0,y:0});}}><RotateCcw size={18}/></Button>
      <GuidanceButton variant="outline" aria-label="Next photo" blockedReason={index===photos.length-1?'This is the last photo on this page. Close the viewer to change pages.':null} onClick={()=>move(index+1)}><ChevronRight size={18}/></GuidanceButton>
      <Button disabled={download.isPending} onClick={()=>download.mutate()}><Download size={16} className="mr-2"/>{download.isPending?'Preparing…':'Download Photo'}</Button>
    </div>
    {download.isError && <p role="alert" className="text-destructive text-sm">{download.error.message}</p>}
  </DialogContent></Dialog>;
}
