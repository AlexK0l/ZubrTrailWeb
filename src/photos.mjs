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
   const response=await fetch(mediaBase+path,{signal:AbortSignal.timeout(18000),redirect:'error'});
   if(!response.ok)throw Error('HTTP '+response.status);
   const img=Buffer.from(await response.arrayBuffer());
   if(!webp(img))throw Error('Expected WebP, received '+response.headers.get('content-type'));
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
await Promise.all(Array.from({length:4},worker));
console.log({catalog:photos.length,downloaded,cached,failed:failed.length});
if(downloaded+cached!==photos.length)throw Error('Incomplete manufacturer gallery');

