import { Resvg, initWasm } from 'npm:@resvg/resvg-wasm@2.6.2';
import jpeg from 'npm:jpeg-js@0.4.4';
import { emblemBase64, posterFontBase64 } from './posterAssets.ts';
const palette={background:'#132a4f',footer:'#14532d',accent:'#fb923c',foreground:'#ffffff',scrim:'#10231b'};
let initialized:Promise<void>|undefined;
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c] ?? c));
export function wrapPosterText(text:string,max=34):string[] {
 const lines:string[]=[];let line='';
 for(const word of text.split(/\s+/)){if((line+' '+word).trim().length>max && line){lines.push(line);line=word;}else line=(line+' '+word).trim();}
 if(line)lines.push(line);return lines;
}
export async function renderDailyPoster(photoBase64:string,title:string,subtitle:string,date:string,additional:string[]=[]):Promise<Uint8Array> {
 if(!initialized) initialized=initWasm(fetch('https://cdn.jsdelivr.net/npm/@resvg/resvg-wasm@2.6.2/index_bg.wasm'));
 await initialized;
 const lines=wrapPosterText(title,32).slice(0,4);
 const headline=lines.map((line,i)=>`<text x="540" y="${250+i*51}" fill="${i===0?palette.foreground:palette.accent}" font-size="43">${escape(line)}</text>`).join('');
 const extraLines=additional.flatMap(t=>wrapPosterText(t,65)).slice(0,4);
 const more=extraLines.map((line,i)=>`<text x="540" y="${750+i*26}" fill="${palette.foreground}" font-size="21">${escape(line)}</text>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
 <defs><linearGradient id="scrim" x2="0" y2="1"><stop stop-color="${palette.scrim}" stop-opacity=".96"/><stop offset=".52" stop-color="${palette.scrim}" stop-opacity=".1"/><stop offset="1" stop-color="${palette.scrim}" stop-opacity=".88"/></linearGradient></defs>
 <rect width="1080" height="1080" fill="${palette.background}"/>
 <image href="data:image/jpeg;base64,${photoBase64}" width="1080" height="910" preserveAspectRatio="xMidYMid slice"/>
 <rect width="1080" height="910" fill="url(#scrim)"/>
 <circle cx="540" cy="112" r="84" fill="${palette.foreground}"/>
 <image href="data:image/png;base64,${emblemBase64}" x="463" y="35" width="154" height="154"/>
 <g font-family="Noto Sans" font-weight="700" text-anchor="middle">${headline}
 <text x="540" y="${265+lines.length*51}" fill="${palette.foreground}" font-size="24">${escape(subtitle)}</text>
 ${more}<text x="540" y="880" fill="${palette.accent}" font-size="24">${escape(date)} • Nethaji Vidhyalayam</text>
 <rect y="910" width="1080" height="170" fill="${palette.footer}"/>
 <text x="540" y="952" fill="${palette.foreground}" font-size="32">NETHAJI VIDHYALAYAM</text>
 <text x="540" y="979" fill="${palette.foreground}" font-size="19">NURSERY AND PRIMARY SCHOOL</text>
 <text x="540" y="1010" fill="${palette.accent}" font-size="22">9841594945 / 6380967675 • nethajividhyalayam.org</text>
 <text x="540" y="1038" fill="${palette.foreground}" font-size="16">5/325, Rajiv Nagar, S.Kolathur Main Road, S.Kolathur Post,</text>
 <text x="540" y="1061" fill="${palette.foreground}" font-size="16">Kovilambakkam, Chennai - 600129</text></g></svg>`;
 const renderer=new Resvg(svg,{font:{fontBuffers:[bytes(posterFontBase64)],defaultFontFamily:'Noto Sans'}});
 const rendered=renderer.render();
 try {return jpeg.encode({data:rendered.pixels,width:rendered.width,height:rendered.height},90).data;}finally{rendered.free();renderer.free();}
}
