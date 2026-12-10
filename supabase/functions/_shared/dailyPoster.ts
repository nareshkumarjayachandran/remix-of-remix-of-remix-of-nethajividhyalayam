import { dateBadgeSvg } from './dateBadge.ts';
import { Resvg, initWasm } from 'npm:@resvg/resvg-wasm@2.6.2';
import jpeg from 'npm:jpeg-js@0.4.4';
import { emblemBase64, posterFontBase64 } from './posterAssets.ts';
 const palette={background:'#050a2c',footer:'#08123b',accent:'#fdf1a9',gold:'#fb923c',foreground:'#ffffff'};
let initialized:Promise<void>|undefined;
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c] ?? c));
const PREFIXES=new Set(['international','world','national','happy','annual','global','indian','tamil','grand','all']);
const SUFFIXES=new Set(['day','jayanti','anniversary','week','month','festival','meet','celebration','ceremony','utsav','diwas','eve']);
function splitEditorial(title:string){
 const words=title.trim().split(/\s+/).filter(Boolean);
 if(words.length>=3&&PREFIXES.has(words[0]!.toLowerCase())&&SUFFIXES.has(words[words.length-1]!.toLowerCase())){
  return {prefix:words[0]!.toUpperCase(),hero:words.slice(1,-1).join(' ').toUpperCase(),suffix:words[words.length-1]!.toUpperCase()};
 }
 if(words.length>=2&&PREFIXES.has(words[0]!.toLowerCase())){
  return {prefix:words[0]!.toUpperCase(),hero:words.slice(1).join(' ').toUpperCase(),suffix:''};
 }
 if(words.length>=2&&SUFFIXES.has(words[words.length-1]!.toLowerCase())){
  return {prefix:'',hero:words.slice(0,-1).join(' ').toUpperCase(),suffix:words[words.length-1]!.toUpperCase()};
 }
 return {prefix:'',hero:title.trim().toUpperCase(),suffix:''};
}
export function wrapPosterText(text:string,max=34):string[] {
 const lines:string[]=[];let line='';
 for(const word of text.split(/\s+/)){if((line+' '+word).trim().length>max && line){lines.push(line);line=word;}else line=(line+' '+word).trim();}
 if(line)lines.push(line);return lines;
}
export async function renderDailyPoster(photoBase64:string|null,title:string,subtitle:string,date:string,additional:string[]=[]):Promise<Uint8Array> {
 if(!initialized) initialized=initWasm(fetch('https://cdn.jsdelivr.net/npm/@resvg/resvg-wasm@2.6.2/index_bg.wasm'));
 await initialized;
 const parts=splitEditorial(title);
 const heroLines=wrapPosterText(parts.hero,14).slice(0,2);
 const heroSize=heroLines.length===1&&parts.hero.length<=6?132:heroLines.length===1&&parts.hero.length<=10?96:64;
 const heroStartY=parts.prefix?248:232;
 const heroSvg=heroLines.map((line,i)=>`<text x="540" y="${heroStartY+i*(heroSize+8)}" fill="${palette.accent}" font-size="${heroSize}" font-weight="800">${escape(line)}</text>`).join('');
 const heroBottomY=heroStartY+(heroLines.length-1)*(heroSize+8);
 const prefixSvg=parts.prefix?`<text x="540" y="${heroStartY-heroSize*0.82}" fill="${palette.foreground}" font-size="24" letter-spacing="8" font-weight="600">${escape(parts.prefix)}</text>`:'';
 const suffixSvg=parts.suffix?`<text x="540" y="${heroBottomY+42}" fill="${palette.foreground}" font-size="30" letter-spacing="7" font-weight="700">${escape(parts.suffix)}</text>`:'';
 const subY=parts.suffix?heroBottomY+82:heroBottomY+48;
 const extraLines=additional.flatMap(t=>wrapPosterText(t,65)).slice(0,2);
 const more=extraLines.map((line,i)=>`<text x="540" y="${848+i*24}" fill="${palette.foreground}" font-size="19">${escape(line)}</text>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
 <defs>
  <clipPath id="emblem"><circle cx="94" cy="94" r="54"/></clipPath>
  <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0%" stop-color="#050a2c" stop-opacity="0.98"/>
   <stop offset="45%" stop-color="#060c30" stop-opacity="0.88"/>
   <stop offset="82%" stop-color="#080f34" stop-opacity="0.28"/>
   <stop offset="100%" stop-color="#080f34" stop-opacity="0"/>
  </linearGradient>
 </defs>
 <rect width="1080" height="1080" fill="${palette.background}"/>
 ${photoBase64?`<image href="data:image/jpeg;base64,${photoBase64}" width="1080" height="910" preserveAspectRatio="xMidYMid slice"/>`:`<defs><linearGradient id="classicBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b1b5c"/><stop offset="55%" stop-color="#3b1a6b"/><stop offset="100%" stop-color="#b4470f"/></linearGradient></defs><rect width="1080" height="910" fill="url(#classicBg)"/><circle cx="880" cy="700" r="260" fill="#fb923c" opacity="0.18"/><circle cx="180" cy="760" r="200" fill="#fdf1a9" opacity="0.10"/><rect x="60" y="600" width="960" height="4" fill="#fdf1a9" opacity="0.5"/>`}
 <rect width="1080" height="580" fill="url(#topFade)"/>
 <circle cx="94" cy="94" r="58" fill="${palette.foreground}"/>
 <image href="data:image/png;base64,${emblemBase64}" x="40" y="40" width="108" height="108" clip-path="url(#emblem)"/>
 <g font-family="Noto Sans" font-weight="700" text-anchor="middle">${prefixSvg}${heroSvg}${suffixSvg}
 <text x="540" y="${subY}" fill="${palette.foreground}" font-size="20" letter-spacing="4">${escape(subtitle.toUpperCase())}</text>
 ${more}
 <rect y="910" width="1080" height="170" fill="${palette.footer}"/>
 <text x="540" y="952" fill="${palette.foreground}" font-size="32">NETHAJI VIDHYALAYAM</text>
 <text x="540" y="979" fill="${palette.foreground}" font-size="19">NURSERY AND PRIMARY SCHOOL</text>
 <text x="540" y="1010" fill="${palette.gold}" font-size="22">9841594945 / 6380967675 • nethajividhyalayam.org</text>
 <text x="540" y="1038" fill="${palette.foreground}" font-size="16">5/325, Rajiv Nagar, S.Kolathur Main Road, S.Kolathur Post,</text>
 <text x="540" y="1061" fill="${palette.foreground}" font-size="16">Kovilambakkam, Chennai - 600129</text></g>${dateBadgeSvg(date)}</svg>`;
 const renderer=new Resvg(svg,{font:{fontBuffers:[bytes(posterFontBase64)],defaultFontFamily:'Noto Sans'}});
 const rendered=renderer.render();
 try {return jpeg.encode({data:rendered.pixels,width:rendered.width,height:rendered.height},90).data;}finally{rendered.free();renderer.free();}
}
