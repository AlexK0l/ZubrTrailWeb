import {readFile, writeFile} from 'node:fs/promises';

// Preserve the supplied print master. Only the artwork belongs in the web view.
const master=await readFile(new URL('./logo.svg',import.meta.url),'utf8');
const paths=master.match(/<path\b[^>]+\/>/g) || [];
const artwork=paths.filter(p=>!p.includes('id="path88"')).join('\n');
const symbol=paths.filter(p=>/id="path(?:[5-9]|1[0-4])"/.test(p)).join('');
if(paths.length!==22 || !symbol || !artwork.includes('id="path25"'))throw Error('Check artwork layers in the logo master');
// A cut white backing gives the original inks contrast. Never invert the bison.
function svg(box,body,backed=false){
 const backing=backed?'<polygon points="112,0 374,0 352,94 90,94" fill="#fff"/>':'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${backing}${body}</svg>`;
}
export async function brandAssets(dir){
 for(const [name,box,body,backed] of [
   ['logo','110 4 242 84',artwork,false],
   ['logo-white','90 0 284 94',artwork,true],
   ['favicon','106 -15 131 131',symbol,false],
 ]){
   await writeFile(dir+'/'+name+'.svg',svg(box,body,backed));
 }
}
