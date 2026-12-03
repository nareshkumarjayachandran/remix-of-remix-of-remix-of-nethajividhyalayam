import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return respond({error:'Method not allowed'},405);
 const body=await req.json().catch(()=>null);
 if(!body||typeof body.postId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.postId))return respond({error:'Invalid celebration'},400);
 const url=Deno.env.get('SUPABASE_URL');const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!url||!key)return respond({error:'Poster unavailable'},503);
 const admin=createClient(url,key,{auth:{persistSession:false}});
 const {data:post,error}=await admin.from('celebration_posts').select('id,banner_path,is_published,show_on_home,show_on_events').eq('id',body.postId).maybeSingle();
 if(error)return respond({error:'Poster unavailable'},503);
 if(!post?.is_published||(!post.show_on_home&&!post.show_on_events)||!post.banner_path)return respond({error:'Poster not found'},404);
 const {data:signed,error:signError}=await admin.storage.from('celebration-banners').createSignedUrl(post.banner_path,3600);
 if(signError||!signed)return respond({error:'Poster unavailable'},503);
 return respond({imageUrl:signed.signedUrl});
});
