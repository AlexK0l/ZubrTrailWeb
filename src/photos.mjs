// One local, deduplicated copy of the manufacturer’s photos for the eight sites.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {range,mediaBase} from './range.mjs';

const photos = [...new Set(Object.values(range).flatMap(m=>m.photos))];
const webp = data => data.length>1000 && data.length<16000000 &&
 data.toString('ascii',0,4)==='RIFF' && data.toString('ascii',8,12)==='WEBP' &&
 data.readUInt32LE(4)===data.length-8;
const files = new Set();
for (const path of photos) {
 const file = path.split('/').at(-1);
 if(!/^(?:resize_cache\/)?iblock\/[0-9a-f]{3}\/(?:940_640_0\/)?[A-Za-z0-9_]+\.webp$/.test(path) || files.has(file)) throw Error(path);
 files.add(file);
}
await mkdir('dist/photos',{recursive:true});
let downloaded=0,cached=0;
let browser;
let sourcePage;
async function openCatalog(){
 const {chromium}=await import('playwright-core');
 browser=await chromium.launch({channel:'chrome'});
 const tab=await browser.newPage();
 tab.setDefaultTimeout(25000);
 const card=range.sat500;
 await tab.goto(card.source,{waitUntil:'domcontentloaded'});
 try {
  await tab.getByText('Технические характеристики',{exact:true}).first().waitFor({state:'attached'});
  console.log('Read factory product page',await tab.title());
 } catch(error){
  console.warn('Cannot verify factory product page',await tab.title());
  throw error;
 }
 return tab;
}
const failed=[];
async function get(path){
 const name=path.split('/').at(-1);
 const dest='dist/photos/'+name;
 const cache='previous/photos/'+name;
 const existing=await readFile(cache).catch(()=>null);
 if(existing && webp(existing)){
  await copyFile(cache,dest);
  cached++;
  return;
 }
 for(let attempt=0;attempt<3;attempt++){
  try{
   sourcePage??=openCatalog();
   const tab=await sourcePage;
   const response=await tab.request.get(mediaBase+path,{timeout:18000,maxRedirects:0});
   if(!response.ok())throw Error('HTTP '+response.status());
   const img=await response.body();
   if(!webp(img))throw Error('Expected WebP, received '+response.headers()['content-type']);
   await response.dispose();
   await writeFile(dest,img);
   downloaded++;
   return;
  }catch(error){
   if(attempt===2){
    console.error(name,error.message,error.cause?.code||'');
    failed.push(name);
   }else await new Promise(resolve=>setTimeout(resolve,1500*(attempt+1)));
  }
 }
}
const queue=[...photos];
async function worker(){
 while(queue.length && failed.length<6)await get(queue.shift());
}
try{await Promise.all(Array.from({length:4},worker))}finally{await browser?.close()}
console.log({catalog:photos.length,downloaded,cached,failed:failed.length});
if(downloaded+cached!==photos.length)throw Error('Incomplete manufacturer gallery');
