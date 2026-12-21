import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {closeups,placements} from './placements.mjs';

export const mockName=file=>closeups[file] || (placements[file]?file.replace(/\.webp$/,'.svg'):null);
const rows={500:160,510:361,515:560,118:758,545:957,150:1158,600:1358,'':160};

function decal([model,x,y,x2,y2,dx,dy]){
 const matrix=[(x2-x)/1000,(y2-y)/1000,dx/160,dy/160,x,y].join(' ');
 // Crop the printed strip in its own coordinate system, then align it to the panel.
 const print=Object.hasOwn(rows,model)
  ? `<svg width="1000" height="160" viewBox="0 ${rows[model]-62} ${model?1024:734} 124" preserveAspectRatio="none" overflow="hidden"><use xlink:href="#strip"/></svg>`
  : `<svg width="1000" height="160" overflow="hidden"><path d="M25 136 77 24h38L63 136zm58 0 52-112h38l-52 112z" fill="#ec171b"/><svg x="179" width="790" height="160" viewBox="0 0 ${(10+model.length)*88} 160" preserveAspectRatio="none"><text y="126" font-family="Arial,sans-serif" font-weight="bold" font-style="italic" font-size="123" textLength="${(10+model.length)*88-10}" lengthAdjust="spacingAndGlyphs" fill="white">ZubrTrail ${model}</text></svg></svg>`;
 return `<g transform="matrix(${matrix})" opacity=".96"><title>ZubrTrail${model?' '+model:''}</title><rect width="1000" height="160" fill="#191a1c"/>${print}</g>`;
}

export async function makeLivery(folder){
 const dir=folder+'/zubr';
 await mkdir(dir,{recursive:true});
 for(const name of Object.values(closeups))await cp('src/brand/livery/'+name,dir+'/'+name);
 const strip=await readFile('src/brand/livery/plates.webp','base64');
 for(const [file,[w,h,...marks]] of Object.entries(placements)){
  const source=await readFile(folder+'/'+file,'base64');
  // A standalone image also works from file:// and in an <img> with external loads disabled.
  const sheet=marks.some(([model])=>Object.hasOwn(rows,model))
   ? `<defs><image id="strip" width="1024" height="1536" xlink:href="data:image/webp;base64,${strip}"/></defs>`:'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${sheet}<image width="${w}" height="${h}" xlink:href="data:image/webp;base64,${source}"/>${marks.map(decal).join('')}</svg>`;
  await writeFile(dir+'/'+mockName(file),svg);
 }
}
