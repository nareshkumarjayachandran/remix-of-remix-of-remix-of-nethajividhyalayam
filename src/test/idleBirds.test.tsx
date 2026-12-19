import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import WebsiteGuide, { collectKingfisherIcons, orderKingfisherRows, kingfisherSize } from "@/components/common/WebsiteGuide";
let reduced = false;
beforeEach(() => {
  vi.useFakeTimers(); reduced=false;
  vi.stubGlobal("matchMedia",vi.fn(()=>({matches:reduced,addEventListener:vi.fn(),removeEventListener:vi.fn()})));
  vi.stubGlobal("Image",class {onload: (()=>void)|null=null; set src(_s:string){this.onload?.();}});
  vi.stubGlobal("scrollTo",vi.fn());
  Object.defineProperty(window,"scrollY",{configurable:true,value:0});
  Object.defineProperty(document.documentElement,"scrollHeight",{configurable:true,value:4000});
});
afterEach(()=>{cleanup();vi.useRealTimers();vi.unstubAllGlobals();vi.restoreAllMocks();});
const open=()=>render(<MemoryRouter><WebsiteGuide/></MemoryRouter>);
const advance=async(ms:number)=>{await act(async()=>{vi.advanceTimersByTime(ms);await Promise.resolve();});};
const state=()=>screen.getByTestId("flying-kingfisher").dataset.animationState;
const wake=async()=>{await act(async()=>{fireEvent.click(screen.getByRole("button",{name:"Wake kingfisher and start website tour"}));await Promise.resolve();});await advance(16);};
const until=async(found:()=>boolean,limit=30000)=>{for(let t=0;t<limit&&!found();t+=100)await advance(100);expect(found()).toBe(true);};
it("waits exactly fifteen seconds and creates only one active bird",async()=>{
 open();await advance(14999);expect(state()).toBe("REST");await advance(1);await advance(16);expect(state()).toBe("WAKE");expect(screen.getAllByTestId("flying-kingfisher")).toHaveLength(1);
});
it("resets inactivity after visitor movement",async()=>{open();await advance(10000);fireEvent.pointerMove(window);await advance(14999);expect(state()).toBe("REST");await advance(1);await advance(16);expect(state()).toBe("WAKE");});
it("starts on badge click and gently returns on flying bird click",async()=>{
 open();await wake();await advance(2000);fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await until(()=>state()==="REST");await advance(60000);expect(state()).toBe("REST");await wake();expect(state()).toBe("WAKE");
});
it.each(["wheel","scroll","keydown","pointerdown","touchstart"])("returns courteously on %s without scrolling the website",async event=>{
 open();await wake();await advance(800);fireEvent(window,new Event(event));await advance(16);expect(state()).toBe("COURTESY_RETURN");await until(()=>state()==="REST");expect(window.scrollTo).not.toHaveBeenCalled();
});
it("never scrolls for invisible features or an off-screen pond; fishing stays pending",async()=>{
 open();await wake();await until(()=>state()==="REST");expect(screen.getByTestId("flying-kingfisher")).toHaveAttribute("data-fishing-pending","true");expect(window.scrollTo).not.toHaveBeenCalled();expect(screen.getByTestId("kingfisher-water")).toHaveAttribute("hidden");
});
it("retains deferred fishing after natural footer arrival, carries and swallows once then settles",async()=>{
 open();await wake();await until(()=>state()==="REST");
 Object.defineProperty(window,"scrollY",{configurable:true,value:4000-innerHeight});fireEvent.scroll(window);await advance(15016);
 const seen:string[]=[];let previous="";
 for(let t=0;t<30000;t+=16){await advance(16);const s=state()!;if(s!==previous){seen.push(s);previous=s;}if(s==="REST")break;}
 for(const s of ["POND_SCOUT","TARGET_LOCK","DIVE","UNDERWATER","EMERGE","FISH_CARRY","MIDAIR_SWALLOW","RETURN_HOME","BRAKE","TOUCHDOWN","SETTLE","REST"])expect(seen).toContain(s);
 expect(seen.filter(s=>s==="MIDAIR_SWALLOW")).toHaveLength(1);expect(screen.getByTestId("flying-kingfisher")).toHaveAttribute("data-fishing-pending","false");expect(window.scrollTo).not.toHaveBeenCalled();
});
it("introduces visible important features without activating them",async()=>{
 const clicked=vi.fn();vi.spyOn(Element.prototype,"getBoundingClientRect").mockReturnValue({left:500,right:540,top:200,bottom:240,width:40,height:40} as DOMRect);
 render(<MemoryRouter><WebsiteGuide/><button aria-label="Open chat" onClick={clicked}><svg/></button></MemoryRouter>);await wake();await until(()=>Boolean(screen.getByTestId("kingfisher-label").textContent));expect(screen.getByTestId("kingfisher-label")).toHaveTextContent("Nethaji AI Assistant");expect(clicked).not.toHaveBeenCalled();
});
it("keeps the visible introduction at the bill tip as an icon moves",async()=>{
 let x=500;
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockImplementation(()=>({left:x,right:x+40,top:200,bottom:240,width:40,height:40} as DOMRect));
 render(<MemoryRouter><WebsiteGuide/><button aria-label="Open chat"><svg/></button></MemoryRouter>);
 await wake();await until(()=>state()==="HOVER_LABEL");await advance(16);
 const art=screen.getByTestId("kingfisher-art");expect(Number(art.dataset.beakX)).toBeCloseTo(520);expect(Number(art.dataset.beakY)).toBeCloseTo(220);
 x=510;await advance(16);expect(Number(art.dataset.beakX)).toBeCloseTo(530);expect(art.dataset.sequence).toBe("flight");
});
it("does not collect below-viewport links",()=>{
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockReturnValue({left:200,right:240,top:innerHeight+100,bottom:innerHeight+140,width:40,height:40} as DOMRect);
 render(<a href="/gallery">Gallery</a>);expect(collectKingfisherIcons()).toEqual([]);
});
it("keeps alternating visible row order",()=>{expect(orderKingfisherRows([{x:300,y:100,label:"B"},{x:100,y:100,label:"A"},{x:100,y:300,label:"D"},{x:300,y:300,label:"C"}]).map(s=>s.label)).toEqual(["A","B","C","D"]);});
it("does not wake while typing or playing media",async()=>{
 render(<MemoryRouter><WebsiteGuide/><input aria-label="Name"/></MemoryRouter>);screen.getByLabelText("Name").focus();await advance(60000);expect(state()).toBe("REST");
});
it("honours reduced motion and releases the single timer and animation clock",async()=>{reduced=true;const view=open();await advance(60000);expect(state()).toBe("REST");view.unmount();expect(vi.getTimerCount()).toBe(0);});
it("preserves approved phone, tablet and PC sizes",()=>{expect([390,820,1280].map(kingfisherSize)).toEqual([72,92,112]);});
it("ignores decorative autoplay video but honours user-controlled playback",async()=>{
 const video=document.createElement("video");Object.defineProperty(video,"paused",{configurable:true,value:false});document.body.append(video);
 open();await wake();expect(state()).toBe("WAKE");video.controls=true;fireEvent(video,new Event("play",{bubbles:true}));await advance(16);expect(state()).toBe("COURTESY_RETURN");video.remove();
});
it.each(["POND_SCOUT","TARGET_LOCK","DIVE","UNDERWATER","EMERGE","FISH_CARRY","MIDAIR_SWALLOW"])("returns safely if interrupted during %s and retains unfinished fishing",async target=>{
 Object.defineProperty(window,"scrollY",{configurable:true,value:4000-innerHeight});open();await wake();await until(()=>state()===target);
 fireEvent.keyDown(window,{key:"Escape"});await advance(16);expect(state()).toBe("COURTESY_RETURN");await until(()=>state()==="REST");expect(screen.getByTestId("flying-kingfisher")).toHaveAttribute("data-fishing-pending","true");expect(screen.getByTestId("kingfisher-water")).toHaveAttribute("hidden");
});
it("cleans up timers and animation on unmount during flight",async()=>{const view=open();await wake();await advance(1000);view.unmount();expect(vi.getTimerCount()).toBe(0);});
it("shows the takeoff poses before beginning the tour",async()=>{
 open();await wake();await until(()=>state()==="TAKEOFF");
 const poses=new Set<string>();
 for(let t=0;t<1120;t+=16){await advance(16);poses.add(screen.getByTestId("kingfisher-art").dataset.pose!);}
 for(const p of ["hop","wing-flap-open","wing-flap-upward","wing-flap-forward","fly-upward","fly-forward"])expect(poses).toContain(p);
});
it("keeps the bird visible and holds the final settling frame when rest begins",async()=>{
 open();await wake();await advance(2200);fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await until(()=>state()==="SETTLE");
 const art=screen.getByTestId("kingfisher-art"),badge=screen.getByTestId("resting-kingfisher");
 expect(badge.style.visibility).toBe("hidden");expect(badge.className).toBe("kingfisher-perch-action");
 await until(()=>state()==="REST");await advance(16);
 expect(art).toHaveAttribute("data-sequence","settle-to-rest");expect(art).toHaveAttribute("data-frame","24");expect(art.style.visibility).not.toBe("hidden");
 const position=[art.style.left,art.style.top];await advance(500);expect([art.style.left,art.style.top]).toEqual(position);
});
it("detects changes of travel direction without target lookup overwriting them",async()=>{
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockImplementation(function(this:Element){
  const left=this.getAttribute("href")==="/gallery"?700:200;
  return {left,right:left+40,top:250,bottom:290,width:40,height:40} as DOMRect;
 });
 render(<MemoryRouter><WebsiteGuide/><a href="/gallery">Gallery</a><a href="/admissions">Admissions</a></MemoryRouter>);await wake();
 const poses=new Set<string>();for(let t=0;t<18000;t+=16){await advance(16);const p=screen.getByTestId("kingfisher-art").dataset.pose;if(p?.startsWith("turn-"))poses.add(p);}
 expect([...poses].some(p=>p.startsWith("turn-left-"))).toBe(true);
 for(let i=1;i<=16;i++) expect(poses).toContain(`turn-left-${String(i).padStart(2,"0")}`);
 expect(screen.getByTestId("kingfisher-art").style.backgroundImage).not.toContain("kingfisher-approved-atlas");
 expect(window.scrollTo).not.toHaveBeenCalled();
});

it("uses a transparent bird control instead of a white circle",async()=>{
 open();await wake();await advance(900);
 const circle=screen.getByTestId("resting-kingfisher");
 expect(circle).not.toBeVisible();expect(circle).toBeDisabled();
 fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await advance(16);
 expect(circle).not.toBeVisible();await until(()=>state()==="REST");
 expect(circle).toBeVisible();expect(circle).not.toBeDisabled();
});
it("keeps the main artwork opaque across takeoff and landing switches",async()=>{
 open();await wake();for(let t=0;t<9000;t+=16){await advance(16);expect(screen.getByTestId("kingfisher-art").style.opacity).toBe("1");}
 expect(window.scrollTo).not.toHaveBeenCalled();
});
it("scouts smoothly when no visible features exist before returning",async()=>{
 open();await wake();await until(()=>state()==="SCOUT");await until(()=>state()==="REST");
 expect(screen.getByTestId("flying-kingfisher")).toHaveAttribute("data-fishing-pending","true");
});
it("collects safe visible external links and buttons without forms or disabled actions",()=>{
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockReturnValue({left:100,right:140,top:100,bottom:140,width:40,height:40} as DOMRect);
 render(<><a href="https://example.org">School partner</a><button>Open calendar</button><button disabled>Disabled action</button><form><button>Submit form</button></form></>);
 expect(collectKingfisherIcons().map(i=>i.label)).toEqual(["School partner","Open calendar"]);
});
it("adds a smooth edge excursion between completed visible rows",async()=>{
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockImplementation(function(this:Element){
  const i=Number(this.getAttribute("data-index")||0),left=100+(i%4)*140,top=i<4?120:350;
  return {left,right:left+40,top,bottom:top+40,width:40,height:40} as DOMRect;
 });
 render(<MemoryRouter><WebsiteGuide/>{Array.from({length:5},(_,i)=><button key={i} data-index={i}>Feature {i}</button>)}</MemoryRouter>);
 await wake();await until(()=>state()==="EDGE_SWEEP");await until(()=>state()==="TOUR_FLY");
 expect(window.scrollTo).not.toHaveBeenCalled();
});

it("keeps the bird the same size from sitting through the first takeoff frame",async()=>{
 open();await wake();const art=screen.getByTestId("kingfisher-art");
 const scale=()=>Number(/scale\(([\d.]+)\)/.exec(art.style.transform)![1]);
 expect(art).toHaveAttribute("data-sequence","idle");const seated=scale();
 expect(screen.getByTestId("resting-kingfisher")).not.toBeVisible();
 await until(()=>state()==="TAKEOFF");await advance(16);expect(art).toHaveAttribute("data-pose","hop");
 expect(scale()).toBeCloseTo(seated,4);
});
it("animates the whole catch: flying approach, hover, dive, splash exit and climbing with the fish",async()=>{
 Object.defineProperty(window,"scrollY",{configurable:true,value:4000-innerHeight});open();await wake();await until(()=>state()==="POND_SCOUT");
 const art=screen.getByTestId("kingfisher-art"),seen:Record<string,Set<string>>={};
 for(let t=0;t<20000&&state()!=="FISH_CARRY";t+=16){await advance(16);(seen[state()!]??=new Set()).add(`${art.dataset.sequence}:${art.dataset.frame}`);}
 expect([...seen.POND_SCOUT].filter(f=>f.startsWith("flight:")).length).toBeGreaterThan(5);
 expect([...seen.TARGET_LOCK]).toEqual(expect.arrayContaining(["fishing:1","fishing:2"]));
 expect([...seen.DIVE]).toEqual(expect.arrayContaining(["fishing:4","fishing:6","fishing:8"]));
 expect([...seen.EMERGE]).toEqual(expect.arrayContaining(["fishing:10","fishing:11","fishing:12","fishing:13","fishing:14","fishing:15","fishing:16"]));
});
it("keeps one bird size forever: resting, waking, flying, landing and resting again",async()=>{
 open();await advance(16);const art=screen.getByTestId("kingfisher-art"),expected=kingfisherSize(innerWidth)/148;
 const scale=()=>Number(/scale\(([\d.]+)\)/.exec(art.style.transform)![1]);
 expect(scale()).toBeCloseTo(expected,4);await wake();expect(scale()).toBeCloseTo(expected,4);
 await until(()=>art.dataset.sequence==="flight");expect(scale()).toBeCloseTo(expected,4);
 fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));
 for(const s of ["RETURN_HOME","TOUCHDOWN","SETTLE","REST"]){await until(()=>state()===s);await advance(16);if(art.dataset.sequence!=="calibrated-atlas")expect(scale()).toBeCloseTo(expected,4);}
});
it("ignores repeated clicks during takeoff and starts again after a click made while landing",async()=>{
 open();await wake();await advance(300);const tap=()=>fireEvent(window,Object.assign(new Event("pointerdown"),{clientX:innerWidth*.0+kingfisherSize(innerWidth)*.65,clientY:innerHeight-kingfisherSize(innerWidth)*.65}));
 tap();await advance(16);expect(state()).toBe("WAKE");
 fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await until(()=>state()==="TAKEOFF");
 tap();fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await advance(16);expect(state()).toBe("TAKEOFF");
 await advance(1500);fireEvent.click(screen.getByRole("button",{name:"Let kingfisher rest"}));await until(()=>state()==="SETTLE");
 tap();await advance(16);expect(state()).toBe("SETTLE");await until(()=>state()==="REST"||state()==="WAKE");await advance(50);expect(state()).toBe("WAKE");
});

it("rests on the upper edge of a visible button without activating it",async()=>{
 const clicked=vi.fn();
 vi.spyOn(Element.prototype,"getBoundingClientRect").mockReturnValue({left:300,right:400,top:300,bottom:340,width:100,height:40} as DOMRect);
 render(<MemoryRouter><WebsiteGuide/><button onClick={clicked}>School destination</button></MemoryRouter>);
 await advance(16);const art=screen.getByTestId("kingfisher-art");
 expect(parseFloat(art.style.left)).toBe(350);expect(parseFloat(art.style.top)).toBeCloseTo(300,1);
 expect(screen.getByTestId("resting-kingfisher")).toHaveClass("kingfisher-perch-action");expect(clicked).not.toHaveBeenCalled();
});
it("keeps fixed scale even in calibrated takeoff and turn poses and fully exits before re-entry",async()=>{
 open();await wake();const expected=kingfisherSize(innerWidth)/148;let outside=false;
 for(let t=0;t<18000;t+=16){await advance(16);const art=screen.getByTestId("kingfisher-art");expect(Number(/scale\(([^)]+)\)/.exec(art.style.transform)![1])).toBeCloseTo(expected,4);if(parseFloat(art.style.left)<-kingfisherSize(innerWidth)/2||parseFloat(art.style.left)>innerWidth+kingfisherSize(innerWidth)/2)outside=true;}
 expect(outside).toBe(true);expect(state()).toBe("REST");expect(window.scrollTo).not.toHaveBeenCalled();
});
