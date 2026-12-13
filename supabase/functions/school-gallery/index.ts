import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { galleryVideoLink } from '../_shared/galleryVideoLink.ts';
import { galleryPhotoLink } from '../_shared/galleryPhotoLink.ts';
const schema = z.union([
 z.object({kind:z.enum(['photos','videos']), action:z.undefined().optional()}),
 z.object({action:z.literal('storage-usage')}),
 z.object({action:z.enum(['add-link','add-photo-link']),title:z.string().trim().min(1).max(160),description:z.string().max(2000),category:z.enum(['Campus','Events','Sports','Academics']),url:z.string().max(4096)})
]);
Deno.serve(async req=>{
 const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return response({error:'Use POST.'},405);
 try {
  const parsed=schema.safeParse(await req.json());if(!parsed.success)return response({error:'Check the title, category and media link.',fields:parsed.error.flatten()},400);
  const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const input = parsed.data;
  if ('action' in input && input.action) {
   const authorization = req.headers.get('Authorization');
   if (!authorization) return response({error:'Staff sign-in required.'},401);
   const caller=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization}}});
   const {data:user,error:authError}=await caller.auth.getUser();
   if(authError||!user.user)return response({error:'Staff sign-in required.'},401);
   if(input.action==='storage-usage') {
    const {data,error}=await caller.rpc('school_gallery_storage_usage');
    return error?response({error:'Staff access required.'},403):response(data);
   }
   const roles=await Promise.all(['admin','staff'].map(role=>caller.rpc('has_role',{_user_id:user.user.id,_role:role})));
   if(!roles.some(role=>!role.error&&role.data===true))return response({error:'Staff access required.'},403);
   let link;try{link=input.action==='add-photo-link'?galleryPhotoLink(input.url):galleryVideoLink(input.url);}catch(error){return response({error:(error as Error).message},400);}
   const {data:record,error}=await client.from(input.action==='add-photo-link'?'school_gallery_photos':'school_gallery_videos').insert({title:input.title,description:input.description,category:input.category,...(input.action==='add-photo-link'?{external_url:link.url}:{youtube_url:link.url})}).select('id').single();
   if(error)throw error;
   return response({saved:true,id:record.id});
  }
  if (!('kind' in input)) return response({error:'Choose photos or videos.'},400);
  const {data,error}=await client.from(`school_gallery_${input.kind}`).select('*').order('created_at',{ascending:false}).limit(1000);if(error)throw error;
  const paths=[...new Set((data??[]).flatMap(row=>[row.storage_path,row.thumbnail_path]).filter(Boolean))];
  const signed=paths.length?await client.storage.from('school-gallery').createSignedUrls(paths,3600):{data:[],error:null};if(signed.error)throw signed.error;
  const urls=new Map(signed.data?.map(item=>[item.path,item.signedUrl]));
  return response({items:(data??[]).map(row=>({id:row.id,title:row.title,description:row.description,category:row.category,storage_path:row.storage_path,thumbnail_path:row.thumbnail_path,url:urls.get(row.storage_path)||row.external_url||row.youtube_url||'',thumbnail:urls.get(row.thumbnail_path)||row.external_url||(row.youtube_url ? galleryVideoLink(row.youtube_url).thumbnail : '')}))});
 }catch{return response({error:'Gallery could not be loaded. Please retry.'},500);}
});
