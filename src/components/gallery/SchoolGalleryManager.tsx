import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, FolderOpen, X, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useStaffPublishingAccess } from '@/hooks/useStaffPublishingAccess';
import { fetchSchoolGallery, galleryFileError, removeSchoolMedia, schoolGalleryCategories, uploadSchoolMedia, type GalleryKind } from '@/lib/schoolGallery';
import { photoBytes } from '@/lib/parentsGallery';
import { Button } from '@/components/ui/button';
import { GuidanceButton } from '@/components/ui/guidance-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
export default function SchoolGalleryManager({kind}:{kind:GalleryKind}) {
  const access = useStaffPublishingAccess();
  const qc = useQueryClient();
  const [email,setEmail] = useState(''); const [password,setPassword] = useState('');
  const [title,setTitle] = useState(''); const [description,setDescription] = useState(''); const [category,setCategory] = useState('Events');
  const [files,setFiles] = useState<File[]>([]); const [busy,setBusy] = useState(false); const [message,setMessage] = useState(''); const [errors,setErrors] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null); const folder = useRef<HTMLInputElement>(null); const cancel = useRef<AbortController>();
  useEffect(()=>()=>cancel.current?.abort(),[]);
  const list = useQuery({queryKey:['school-gallery',kind],queryFn:()=>fetchSchoolGallery(kind),enabled:access.isStaff,refetchInterval:240000});
  const login = useMutation({mutationFn:async()=>{const {error} = await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;}});
  const remove = useMutation({mutationFn:(item:NonNullable<typeof list.data>[number])=>removeSchoolMedia(kind,item),onSuccess:()=>qc.invalidateQueries({queryKey:['school-gallery',kind]})});
  const locked = busy || remove.isPending;
  function pick(selected:FileList|null) {
    const accepted:File[]=[];const rejected:string[]=[];
    for(const file of Array.from(selected??[])){const error=galleryFileError(kind,file);if(error)rejected.push(`${file.name}: ${error}`);else accepted.push(file);}
    setFiles(prev=>[...prev,...accepted.filter(f=>!prev.some(p=>p.name===f.name&&p.size===f.size&&p.lastModified===f.lastModified))]);setErrors(rejected);
  }
  async function upload() {
    if(!access.isStaff || locked)return;
    const controller = new AbortController();cancel.current=controller;setBusy(true);setErrors([]);
    const failed:File[]=[]; const issues:string[]=[];
    try {
      for(let i=0;i<files.length;i++){
        if(controller.signal.aborted){failed.push(...files.slice(i));break;}
        setMessage(`Uploading ${i+1} of ${files.length}: ${files[i].name}`);
        try{await uploadSchoolMedia(kind,files[i],{title:files.length>1?`${title} — ${files[i].name.replace(/\.[^.]+$/,'')}`:title,description,category},controller.signal);}catch(e){failed.push(files[i]);if(!controller.signal.aborted)issues.push(`${files[i].name}: ${(e as Error).message}`);}
      }
      setFiles(failed);setErrors(issues);setMessage(controller.signal.aborted?'Upload stopped. Remaining files are kept for retry.':failed.length?'Some files need retry. Successful uploads are visible in the public gallery.':'Upload complete. Your media is now visible in the public gallery.');
      await qc.invalidateQueries({queryKey:['school-gallery',kind]});
    }finally{setBusy(false);cancel.current=undefined;}
  }
  if(access.checking)return <p role="status">Checking staff access…</p>;
  if(!access.user)return <section className="max-w-md mx-auto border bg-card rounded-2xl p-6"><ShieldCheck className="text-primary mb-3" size={32}/><h2 className="text-xl font-bold">School staff sign-in</h2><p className="text-sm text-muted-foreground mt-2 mb-5">Visitors can browse without signing in. Only authorised school staff can add or remove {kind}.</p><form className="space-y-4" onSubmit={e=>{e.preventDefault();login.mutate();}}><div><Label htmlFor="gallery-staff-email">Staff Email</Label><Input id="gallery-staff-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div><Label htmlFor="gallery-staff-password">Password</Label><Input id="gallery-staff-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></div><Button type="submit" disabled={login.isPending}>{login.isPending?'Signing in…':'Sign In'}</Button>{login.error&&<p role="alert" className="text-destructive">{login.error.message}</p>}</form></section>;
  if(!access.isStaff)return <p role="alert">{access.error?'Staff access could not be verified. Please refresh and retry.':'This account does not have school staff access.'}</p>;
  const reason=!title.trim()?'Enter a title for your gallery upload.':!files.length?`Select ${kind} to upload.`:null;
  return <div className="space-y-6"><section className="border bg-card rounded-2xl p-5 sm:p-7"><h2 className="font-bold text-2xl">Add {kind==='photos'?'Photos':'Videos'} to the Gallery</h2><p className="text-sm text-muted-foreground mt-2 mb-6">These uploads are public. Use Parents Photo Gallery for passcode-protected event albums.</p><fieldset disabled={locked} className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="gallery-upload-title">Gallery Title</Label><Input id="gallery-upload-title" maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></div><div><Label htmlFor="gallery-upload-category">Category</Label><select id="gallery-upload-category" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={category} onChange={e=>setCategory(e.target.value)}>{schoolGalleryCategories.filter(c=>c!=='All').map(c=><option key={c}>{c}</option>)}</select></div><div className="sm:col-span-2"><Label htmlFor="gallery-upload-description">Description · optional</Label><Textarea id="gallery-upload-description" maxLength={2000} value={description} onChange={e=>setDescription(e.target.value)}/></div></fieldset>
    <input ref={input} type="file" accept={kind==='photos'?'image/jpeg,image/png,image/webp':'video/mp4'} multiple className="hidden" aria-label={`Select gallery ${kind}`} onChange={e=>{pick(e.target.files);e.target.value='';}}/>
    {kind==='photos'&&<input ref={folder} type="file" multiple {...{webkitdirectory:'',directory:''}} className="hidden" aria-label="Select gallery photo folder" onChange={e=>{pick(e.target.files);e.target.value='';}}/>}
    <div className="flex flex-wrap gap-3 mt-5"><Button variant="outline" disabled={locked} onClick={()=>input.current?.click()}><Upload size={17} className="mr-2"/>Select {kind==='photos'?'Photos':'MP4 Videos'}</Button>{kind==='photos'&&<Button variant="outline" disabled={locked} onClick={()=>folder.current?.click()}><FolderOpen size={17} className="mr-2"/>Select Photo Folder</Button>}<GuidanceButton disabled={locked} blockedReason={reason} focusSelector={!title.trim()?'#gallery-upload-title':undefined} onClick={upload}>Upload to Public Gallery{files.length?` (${files.length})`:''}</GuidanceButton>{busy&&<Button variant="outline" onClick={()=>cancel.current?.abort()}>Stop Upload</Button>}</div>
    <p className="text-xs text-muted-foreground mt-3">{kind==='photos'?'JPG, PNG or WebP · 50 MB per photo · small thumbnails with unchanged originals.':'MP4 · 150 MB per video · automatic preview image · videos play in their natural proportions.'} Storage and downloads may incur Lovable Cloud costs.</p>
    {!!files.length&&<ul className="mt-5 max-h-64 overflow-auto divide-y">{files.map((f,i)=><li key={`${f.name}-${i}`} className="flex gap-2 items-center py-2"><span className="truncate flex-1 text-sm">{f.name}</span><span className="text-xs text-muted-foreground">{photoBytes(f.size)}</span><Button variant="ghost" size="icon" disabled={locked} aria-label={`Remove selected ${f.name}`} onClick={()=>setFiles(prev=>prev.filter((_,index)=>index!==i))}><X size={16}/></Button></li>)}</ul>}
    {message&&<p role="status" className="mt-4 text-sm font-semibold">{message}</p>}{errors.length>0&&<div role="alert" className="text-destructive text-sm mt-3">{errors.map((error,i)=><p key={i}>{error}</p>)}</div>}
    </section><section className="border bg-card rounded-2xl p-5 sm:p-7"><h2 className="text-xl font-bold mb-5">Manage Uploaded {kind==='photos'?'Photos':'Videos'}</h2>{list.isPending?<p role="status">Loading gallery…</p>:list.error?<p role="alert">{list.error.message}</p>:!list.data?.length?<p className="text-muted-foreground">No staff uploads yet. Existing school media remains in Gallery View.</p>:<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{list.data.map(item=><article key={item.id} className="min-w-0 rounded-xl border overflow-hidden">{kind==='photos'?<img src={item.thumbnail} alt={item.title} className="h-36 w-full object-contain bg-muted"/>:<video src={item.url} poster={item.thumbnail || undefined} playsInline controls preload="metadata" className="h-36 w-full object-contain bg-muted"/>}<div className="p-3"><h3 className="font-semibold text-sm break-words">{item.title}</h3><p className="text-xs text-muted-foreground my-2">{item.category}</p><Button variant="destructive" size="sm" disabled={locked} onClick={()=>window.confirm(`Remove ${item.title} from the public gallery?`)&&remove.mutate(item)}>Remove</Button></div></article>)}</div>}{remove.error&&<p role="alert" className="text-destructive mt-3">{remove.error.message}</p>}</section></div>;
}
