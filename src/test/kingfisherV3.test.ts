import { describe, expect, it } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { KINGFISHER_ATLAS_URL } from "@/components/common/kingfisherAnimation";
import { V3_ASSETS, V3_STATES, sequenceFrame, spritePosition, smoothFlight, visibleFeature, pondVisible, tourDecision, calmTurnPose, takeoffPose, actionPose, carryDuration, SWALLOW_STAGES, introductionTarget, FLIGHT_BEAK, safePerch } from "@/components/common/kingfisherV3";
describe("approved V3 rules",()=>{
 it("points with the bill tip, not the tail, on either side of the viewport",()=>{
  for(const x of [20,180,350]) { const r={left:x-10,top:180,width:20,height:20};const p=introductionTarget(r,72,390,844);
   expect(p.fits).toBe(true);expect(p.x+p.facing*72*FLIGHT_BEAK.x).toBeCloseTo(x);expect(p.y+72*FLIGHT_BEAK.y).toBeCloseTo(190);
   expect((x-p.x)*p.facing).toBeGreaterThan(0);
  }
 });
 it("rejects clipped introductions rather than pointing with a different body part",()=>{
  expect(introductionTarget({left:0,top:0,width:10,height:10},112,390,844).fits).toBe(false);
 });
 it("perches only on roomy stable visible surfaces",()=>{
  const r={left:100,right:200,top:180,bottom:220,width:100,height:40};
  expect(safePerch(r,72,390,844)).toBe(true);expect(safePerch(r,72,390,844,true)).toBe(false);
  expect(safePerch({...r,width:20},72,390,844)).toBe(false);expect(safePerch({...r,top:20},72,390,844)).toBe(false);
 });
 it("uses the supplement mouth stages and aligns the swallow to the next wingbeat",()=>{
  expect(SWALLOW_STAGES).toEqual(["held","held","held","angled","angled","headfirst","headfirst","headfirst","partial","partial","tail","tail","closed","closed","closed","closed"]);
  for(const phase of [0,17,159,319,555]){
   const duration=carryDuration(phase);
   expect(duration).toBeGreaterThanOrEqual(1280);expect(duration).toBeLessThan(1600);
   expect((phase+duration)%320).toBe(0);
  }
 });
 it("keeps all sixteen fishing pictures in action-appropriate, forward-only order",()=>{
  const frames=["TARGET_LOCK","DIVE","UNDERWATER","EMERGE"].flatMap(state=>Array.from(new Set(Array.from({length:101},(_,i)=>actionPose(state as Parameters<typeof actionPose>[0],i/100).frame))));
  expect(frames).toEqual(Array.from({length:16},(_,i)=>i));
 });
 it("brakes before touchdown then balances and settles through all 24 pictures",()=>{
  expect(actionPose("BRAKE",1).frame).toBe(2);
  expect(actionPose("TOUCHDOWN",0).frame).toBe(3);
  expect(actionPose("TOUCHDOWN",1).frame).toBe(4);
  expect(actionPose("SETTLE",0).frame).toBe(5);
  expect(actionPose("SETTLE",1).frame).toBe(23);
 });
 it("gives every supplied extended and supplementary pose a traceable action name",()=>{
  const catalog=JSON.parse(readFileSync("public/website-guide/v3/pose-catalog.json","utf8"));
  expect(catalog.poses).toHaveLength(274);
  expect(new Set(catalog.poses.map((p:{source:string})=>p.source)).size).toBe(274);
  expect(catalog.poses.every((p:{name:string;use:string})=>p.name.length>3&&p.use.length>3)).toBe(true);
  expect(catalog.poses.filter((p:{group:string})=>p.group==="fish-handling").every((p:{use:string})=>p.use.includes("reserve"))).toBe(true);
 });
 it("restores hop, wing opening, thrust and upward takeoff in order",()=>{
  expect([0,187,374,560,747,934].map(takeoffPose)).toEqual(["hop","wing-flap-open","wing-flap-upward","wing-flap-forward","fly-upward","fly-forward"]);
 });
 it("turns in both directions using all sixteen latest uploaded frames in order",()=>{
  for(const direction of [-1,1]) expect(Array.from({length:16},(_,i)=>calmTurnPose(direction,i*650/16+.01))).toEqual(Array.from({length:16},(_,i)=>`turn-${direction<0?"left":"right"}-${String(i+1).padStart(2,"0")}`));
 });
 it("registers all 184 animation slots with source manifest timing",()=>{
  const manifest=JSON.parse(readFileSync("public/website-guide/v3/animation-manifest.json","utf8"));
  expect(Object.values(manifest.sequences).reduce((n:number,s:{count:number})=>n+s.count,0)).toBe(184);
  for(const [name,s] of Object.entries(manifest.sequences) as [keyof typeof V3_ASSETS,{count:number;durationMs:number;loop:boolean}][]){expect(V3_ASSETS[name]).toMatchObject({count:s.count,durationMs:s.durationMs,loop:s.loop});expect(existsSync("public"+V3_ASSETS[name].url)).toBe(true);}
 });
 it("uses only the latest uploaded artwork and removes legacy image collections",()=>{
  expect(KINGFISHER_ATLAS_URL).toBe("/website-guide/v3/kingfisher-master-hd.webp");
  expect(existsSync("public"+KINGFISHER_ATLAS_URL)).toBe(true);
  expect(readdirSync("public/website-guide").filter(name=>/\.(webp|png)$/i.test(name))).toEqual([]);
  expect(existsSync("public/website-guide/prepared-poses")).toBe(false);
  expect(existsSync("public/website-guide/pose-reference")).toBe(false);
  expect(existsSync("src/components/common/WebsiteGuideLegacy.tsx")).toBe(false);
 });
 it("plays the complete 20-frame flight loop and wraps",()=>{expect(Array.from({length:20},(_,i)=>sequenceFrame("flight",i*16))).toEqual(Array.from({length:20},(_,i)=>i));expect(sequenceFrame("flight",320)).toBe(0);});
 it("swallows once through 16 frames and resumes flight at frame 17",()=>{expect(sequenceFrame("midair-swallow",640)).toBe(15);expect(sequenceFrame("midair-swallow",5000)).toBe(15);expect(sequenceFrame("flight",0,16)).toBe(16);});
 it("settles once through all 24 source frames",()=>{expect(sequenceFrame("settle-to-rest",1800)).toBe(23);expect(sequenceFrame("settle-to-rest",5000)).toBe(23);});
 it("uses correct registered sheet cell positions",()=>{expect(spritePosition("flight",6)).toBe("-148px -148px");expect(spritePosition("flight",19)).toBe("-592px -444px");});
 it("keeps off-screen fishing pending without discarding it",()=>{expect(tourDecision(false,false,true)).toBe("RETURN_HOME");expect(tourDecision(false,true,true)).toBe("POND_SCOUT");expect(tourDecision(false,true,false)).toBe("RETURN_HOME");});
 it("introduces only fully visible features",()=>{expect(visibleFeature({left:10,right:50,top:10,bottom:50,width:40,height:40},390,844)).toBe(true);expect(visibleFeature({left:10,right:50,top:900,bottom:940,width:40,height:40},390,844)).toBe(false);});
 it("hunts only when the actual footer waterline is visible",()=>{expect(pondVisible(790,390,844)).toBe(true);expect(pondVisible(3000,390,844)).toBe(false);});
 it("moves continuously with bounded curves and exact endpoints",()=>{const a={x:10,y:20},b={x:500,y:400};expect(smoothFlight(a,b,0)).toEqual(a);expect(smoothFlight(a,b,1)).toEqual(b);let prev=a;for(let i=1;i<=100;i++){const p=smoothFlight(a,b,i/100);expect(Math.hypot(p.x-prev.x,p.y-prev.y)).toBeLessThan(12);prev=p;}});
 it("has one complete deterministic state catalog including courtesy return",()=>{expect(V3_STATES).toHaveLength(20);expect(new Set(V3_STATES).size).toBe(20);expect(V3_STATES).toContain("COURTESY_RETURN");});
});

it("retains a visible target within a 32px boundary buffer but never an off-screen one",()=>{
 expect(visibleFeature({left:-2,right:38,top:20,bottom:60,width:40,height:40},390,844,32)).toBe(true);
 expect(visibleFeature({left:-42,right:-2,top:20,bottom:60,width:40,height:40},390,844,32)).toBe(false);
 expect(visibleFeature({left:-2,right:38,top:20,bottom:60,width:40,height:40},390,844)).toBe(false);
});
