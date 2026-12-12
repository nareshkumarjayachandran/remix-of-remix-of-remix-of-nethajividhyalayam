import type {} from '../_shared/ai-gateway/models.d.ts';
import { generateImage, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.1.21';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { broadcastTimeLabel, indiaHour, isBroadcastHour } from '../_shared/dailyBroadcastTime.ts';
import { schoolDate, occasionsForDate, dailyPosterContent, dailyRunDecision, type DailyCategory, type DailyOccasion } from '../_shared/dailyOccasions.ts';
import { hasCelebrationStaffRole, resolveDirectMetaConfig, socialCaption, validateSocialSelection } from '../_shared/celebrationSocial.ts';
import { publishToFacebook, publishToInstagram } from '../_shared/metaPublish.ts';
const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
const category=z.enum(['lunar','global','leaders','festivals','daily']);
const schema=z.discriminatedUnion('action',[
 z.object({action:z.literal('status')}).strict(),
 z.object({action:z.literal('preview'),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()}).strict(),
 z.object({action:z.literal('save'),enabled:z.boolean(),broadcast_hour:z.number().int().min(0).max(23).optional(),categories:z.array(category).min(1).max(5),platforms:z.array(z.enum(['facebook','instagram'])).max(2),website:z.boolean(),language:z.enum(['en','ta','bilingual']),resume:z.boolean().optional()}).strict(),
 z.object({action:z.literal('run')}).strict(),z.object({action:z.literal('cron')}).strict(),
]);
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return respond({error:'Method not allowed'},405);
 const url=Deno.env.get('SUPABASE_URL');const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!url||!key)return respond({error:'Daily posting service unavailable'},503);
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 let runId:string|undefined;let lease=false;
 try{
 const text=await req.text();if(text.length>4096)return respond({error:'Request too large'},413);
 let raw:unknown;try{raw=JSON.parse(text);}catch{return respond({error:'Invalid JSON request'},400);}
 const parsed=schema.safeParse(raw);if(!parsed.success)return respond({error:'Invalid daily posting request'},400);
 const body=parsed.data;
 let userId:string|undefined;
 if(body.action==='cron'){
  const denied=authenticateCronRequest(req);if(denied)return respond({error:'Unauthorized scheduler'},denied.status);
 }else{
  const bearer=req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];if(!bearer)return respond({error:'Staff sign-in required'},401);
  const {data,error}=await admin.auth.getUser(bearer);if(error||!data.user)return respond({error:'Staff sign-in required'},401);
  const {data:roles,error:roleError}=await admin.from('user_roles').select('role').eq('user_id',data.user.id);
  if(roleError||!hasCelebrationStaffRole((roles??[]).map(r=>r.role)))return respond({error:'School staff permission required'},403);
  userId=data.user.id;
 }
 const {data:settings,error:settingsError}=await admin.from('celebration_automation_settings').select('*').eq('id',true).single();
 if(settingsError||!settings)throw new Error('Could not load daily settings');
 if(body.action==='save'){
  if(!body.website&&!body.platforms.length)return respond({error:'Select the website or at least one social channel'},400);
  const {data,error}=await admin.from('celebration_automation_settings').update({enabled:body.enabled,broadcast_hour:body.broadcast_hour??settings.broadcast_hour??0,categories:[...new Set(body.categories)],platforms:[...new Set(body.platforms)],website:body.website,language:body.language,owner_id:userId,pause_reason:body.resume?'':settings.pause_reason,updated_at:new Date().toISOString()}).eq('id',true).select('*').single();
  if(error)throw new Error('Could not save daily settings');return respond({settings:data});
 }
 // Skip before any calendar, lease, artwork or delivery work at other hours.
 if(body.action==='cron'&&(!settings.enabled||settings.pause_reason||!isBroadcastHour(settings.broadcast_hour??0)))return respond({status:'skipped',message:'Outside the enabled daily broadcast time.'});
 const date=body.action==='preview'&&body.date?body.date:schoolDate();
 if(!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)return respond({error:'Choose a valid calendar date'},400);
 const {data:custom,error:calendarError}=await admin.from('celebration_calendar_entries').select('*').eq('occasion_date',date);
 if(calendarError)throw new Error('Could not load dated occasions');
 const extras:DailyOccasion[]=(custom??[]).map(c=>({id:c.id,monthDay:date.slice(5),title:c.title,category:c.category as DailyCategory,description:c.description,source:c.source_url}));
 const occasions=occasionsForDate(date,settings.categories as DailyCategory[],extras);
 if(body.action==='status'){
  const {data:runs,error}=await admin.from('celebration_daily_runs').select('*').order('school_date',{ascending:false}).limit(14);
  if(error)throw new Error('Could not load daily history');return respond({settings,runs,today:occasions,date});
 }
 if(body.action==='preview')return respond({date,occasions,draft:occasions.length?dailyPosterContent(date,occasions,settings.broadcast_hour??0):null});
 const decision=dailyRunDecision(settings,body.action==='run');
 if(decision!=='run')return respond({status:'skipped',message:decision==='off'?'Daily automation is OFF':settings.pause_reason});
 if(!occasions.length)return respond({status:'skipped',message:'No matching occasion; enable Daily School Life for everyday posters.'});
 const owner=userId??settings.owner_id;if(!owner)return respond({error:'A staff member must save automation settings first'},400);
 const {data:ownerRoles,error:ownerError}=await admin.from('user_roles').select('role').eq('user_id',owner);
 if(ownerError||!hasCelebrationStaffRole((ownerRoles??[]).map(r=>r.role)))return respond({error:'Automation owner no longer has staff permission'},403);
 const {data:locked,error:lockError}=await admin.rpc('acquire_celebration_daily_lease');
 if(lockError)throw new Error('Could not lock daily run');if(!locked)return respond({status:'processing',message:'Another daily run is already processing'});
 lease=true;
 const {data:claim,error:claimError}=await admin.from('celebration_daily_runs').insert({school_date:date,titles:occasions.map(o=>o.title)}).select('id').single();
 if(claimError?.code==='23505'){
  const {data:existing}=await admin.from('celebration_daily_runs').select('*').eq('school_date',date).single();
  return respond({status:'duplicate',message:'Today’s post has already been attempted. Check its history before posting manually.',run:existing});
 }
 if(claimError||!claim)throw new Error('Could not claim today’s post');runId=claim.id;
 // One AI image and one post per India civil date; no fan-out or automatic replay.
 const draft=dailyPosterContent(date,occasions,settings.broadcast_hour??0);
// AI artwork is optional: on missing credits or any AI failure, fall back to the free Classic Graphic Banner instead of pausing.
 let base64:string|null=null;let artworkNote='';let queuedPhotoId:string|null=null;
 const {data:pref}=await admin.from('celebration_artwork_preferences').select('artwork_mode').eq('user_id',owner).maybeSingle();
 const mode=pref?.artwork_mode??'graphic';
 if(mode==='upload'){
  // Free campus photo queue: oldest unused photo first, one per day; empty or unreadable queue falls back to the classic banner.
  const {data:next}=await admin.from('celebration_campus_photos').select('id,storage_path').is('used_at',null).order('created_at',{ascending:true}).limit(1).maybeSingle();
  if(next){const {data:file}=await admin.storage.from('celebration-campus-photos').download(next.storage_path);
   if(file){const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));base64=btoa(binary);queuedPhotoId=next.id;artworkNote=' Used queued campus photo.';}
   else artworkNote=' Queued campus photo unreadable; used Classic Graphic Banner.';}
  else artworkNote=' Campus photo queue empty; used Classic Graphic Banner.';
 }else if(mode==='ai'){
 try{
 const result=await generateImage({model:'openai/gpt-image-2.5-sunburst',prompt:`${draft.aiPrompt} Students wear saffron-orange collared shirts and neat warm beige/khaki shorts or skirts. Editorial magazine poster photography: frame the primary subjects cleanly in the lower 54% of the frame with warm natural lighting, and keep the upper 44% open and softly darker (twilight sky, shaded campus arches, or soft dark foliage) with no faces in the top half so large editorial typography overlays cleanly. Absolutely no text, letters, numbers, logos or watermarks.`,size:'1024x1024',quality:'medium',output_format:'jpeg',n:1});
 const first=result.data?.[0];base64=first?.b64_json??null;
 if(!base64&&first?.url){const image=await fetch(first.url);if(!image.ok)throw new Error('Could not download generated artwork');const bytes=new Uint8Array(await image.arrayBuffer());let binary='';for(const b of bytes)binary+=String.fromCharCode(b);base64=btoa(binary);}
 }catch(aiErr){artworkNote=aiErr instanceof GatewayError?` AI artwork unavailable (${aiErr.code}); used Classic Graphic Banner.`:' AI artwork failed; used Classic Graphic Banner.';base64=null;}
 if(!base64&&!artworkNote)artworkNote=' AI returned no image; used Classic Graphic Banner.';
 }else artworkNote=' Classic Graphic Banner.';
 
 const {renderDailyPoster}=await import('../_shared/dailyPoster.ts');
 const banner=await renderDailyPoster(base64,draft.title,draft.subtitle,date,occasions.slice(1).map(o=>o.title),draft.greeting.replace(/ Also today:.*$/, ''));
 const postId=crypto.randomUUID();const imagePath=`${owner}/${postId}/banner.jpg`;
 const {error:uploadError}=await admin.storage.from('celebration-banners').upload(imagePath,banner,{contentType:'image/jpeg'});
 if(uploadError)throw new Error('Could not save daily poster');
 // Re-read the switch before publication, so switching OFF during generation cancels a scheduled publish.
 const {data:latest}=await admin.from('celebration_automation_settings').select('enabled,pause_reason,broadcast_hour').eq('id',true).single();
 if(!latest||latest.pause_reason||(body.action==='cron'&&(!latest.enabled||latest.broadcast_hour!==settings.broadcast_hour))){
  await admin.from('celebration_daily_runs').update({status:'cancelled',message:'Automation switched OFF or paused during artwork generation',updated_at:new Date().toISOString()}).eq('id',runId);
  return respond({status:'cancelled',message:'Automation stopped before publication'});
 }
 const {error:postError}=await admin.from('celebration_posts').insert({id:postId,title:draft.title,subtitle:draft.subtitle,greeting:draft.greeting,event_date:date,event_time:`${broadcastTimeLabel(body.action==='cron'?settings.broadcast_hour:indiaHour())} IST`,location:draft.location,preset_id:draft.presetId,theme_id:draft.themeId,caption_en:draft.captionEn,caption_ta:draft.captionTa,show_on_home:settings.website,show_on_events:settings.website,is_published:true,created_by:owner,banner_path:imagePath});
 if(postError)throw new Error('Could not publish daily celebration');
 if(queuedPhotoId)await admin.from('celebration_campus_photos').update({used_at:new Date().toISOString(),used_on:date}).eq('id',queuedPhotoId);
 await admin.from('celebration_daily_runs').update({post_id:postId,status:'website_published',message:settings.website?'Website published; sending selected social channels':'Poster saved; sending selected social channels'}).eq('id',runId);
 let status='published';let message=(settings.website?'Website published.':'Poster saved.')+artworkNote;
 const platforms=settings.platforms as ('facebook'|'instagram')[];
 if(platforms.length){
  const caption=socialCaption(draft.captionEn,draft.captionTa,settings.language);
  const meta=resolveDirectMetaConfig({token:Deno.env.get('META_PAGE_ACCESS_TOKEN'),facebookPageId:Deno.env.get('META_FACEBOOK_PAGE_ID'),instagramAccountId:Deno.env.get('META_INSTAGRAM_ACCOUNT_ID')});
  const selectionError=validateSocialSelection(platforms,caption);
  const {data:signed,error:signError}=await admin.storage.from('celebration-banners').createSignedUrl(imagePath,86400);
  const {data:delivery,error:deliveryError}=await admin.from('celebration_social_deliveries').insert({post_id:postId,requested_by:owner,platforms,language:settings.language,image_path:imagePath}).select('id').single();
  if(deliveryError||!delivery)throw new Error('Website preserved; could not record social delivery');
  const results:{ok:boolean;detail:string}[]=[];
  if(selectionError||signError||!signed){status='partial';message+=` ${selectionError??'Social banner link unavailable'}`;}
  else{
   for(const platform of platforms){
    try{
     if(platform==='facebook')results.push(meta.facebookReady?await publishToFacebook(meta.facebookPageId,meta.token,signed.signedUrl,caption):{ok:false,detail:'Facebook credentials need attention'});
     else results.push(meta.instagramReady?await publishToInstagram(meta.instagramAccountId,meta.token,signed.signedUrl,caption):{ok:false,detail:'Instagram credentials need attention'});
    }catch{results.push({ok:false,detail:`${platform}: result uncertain; check the feed before retrying`});}
   }
   if(results.some(r=>!r.ok))status='partial';message+=' '+results.map(r=>r.detail).join(' • ');
  }
  await admin.from('celebration_social_deliveries').update({status:status==='published'?'published':'partial',message,updated_at:new Date().toISOString()}).eq('id',delivery.id);
 }
 const {error:finishError}=await admin.from('celebration_daily_runs').update({status,message,post_id:postId,updated_at:new Date().toISOString()}).eq('id',runId);
 if(finishError)throw new Error('Published, but the final result could not be saved; check feeds');
 return respond({status,message,postId});
 }catch(err){
  const reason=err instanceof GatewayError?`AI poster paused: ${err.code}. Restore credits or permissions, then resume.`:err instanceof Error?err.message:'Daily posting failed';
  if(runId){
   await admin.from('celebration_daily_runs').update({status:'failed',message:reason,updated_at:new Date().toISOString()}).eq('id',runId);
   // All unknown AI outcomes are paused too; never regenerate or republish an ambiguous run automatically.
   await admin.from('celebration_automation_settings').update({pause_reason:reason,updated_at:new Date().toISOString()}).eq('id',true);
  }
  return respond({error:reason},err instanceof GatewayError?err.httpStatus??502:500);
 }finally{if(lease)await admin.from('celebration_automation_settings').update({lease_until:null}).eq('id',true);}
});
