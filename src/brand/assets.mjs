import {readFile, writeFile} from 'node:fs/promises';

// Preserve the supplied print master. Only the artwork belongs in the web view.
const master=await readFile(new URL('./logo.svg',import.meta.url),'utf8');
const paths=master.match(/<path\b[^>]+\/>/g) || [];
const artwork=paths.filter(p=>!p.includes('id="path88"')).join('\n');
const symbol=paths.filter(p=>/id="path(?:[5-9]|1[0-4])"/.test(p)).join('');
if(paths.length!==22 || !symbol || !artwork.includes('id="path25"'))throw Error('Check artwork layers in the logo master');
// Paint a white stroke behind the supplied ink, leaving the rest transparent.
function svg(box,body,outlined=false){
 const mark=outlined
  ? `<defs><g id="ink">${body}</g></defs><use href="#ink" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><use href="#ink"/>`
  : body;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${mark}</svg>`;
}
export async function brandAssets(dir,{inlineName=false}={}){
 // The unified site pairs the original bison with a single-line brand name.
 const logo=inlineName?symbol+
  `<text transform="translate(234 66) skewX(-10)" font-family="Arial, sans-serif" font-size="54" letter-spacing="-2" textLength="227" lengthAdjust="spacingAndGlyphs" fill="#060606"><tspan font-weight="700"><tspan fill="#ed1018">Z</tspan>UBR</tspan>trail</text>`:artwork;
 for(const [name,box,body,outlined] of [
   ['logo',inlineName?'106 1 366 90':'110 4 242 84',logo,false],
   ['logo-outline',inlineName?'106 1 366 90':'106 1 250 90',logo,true],
   ['favicon','106 -15 131 131',symbol,false],
 ]){
   await writeFile(dir+'/'+name+'.svg',svg(box,body,outlined));
 }
}
