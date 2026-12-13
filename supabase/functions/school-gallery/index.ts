import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
const schema = z.object({kind:z.enum(['photos','videos'])});
Deno.serve(async req=>{
 const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return response({error:'Use POST.'},405);
 try {
  const parsed=schema.safeParse(await req.json());if(!parsed.success)return response({error:'Choose photos or videos.'},400);
  const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const {data,error}=await client.from(`school_gallery_${parsed.data.kind}`).select('*').order('created_at',{ascending:false}).limit(1000);if(error)throw error;
  const paths=[...new Set((data??[]).flatMap(row=>[row.storage_path,row.thumbnail_path]).filter(Boolean))];
  const signed=paths.length?await client.storage.from('school-gallery').createSignedUrls(paths,3600):{data:[],error:null};if(signed.error)throw signed.error;
  const urls=new Map(signed.data?.map(item=>[item.path,item.signedUrl]));
  return response({items:(data??[]).map(row=>({...row,url:urls.get(row.storage_path)||row.youtube_url||'',thumbnail:urls.get(row.thumbnail_path)||''}))});
 }catch{return response({error:'Gallery could not be loaded. Please retry.'},500);}
});
