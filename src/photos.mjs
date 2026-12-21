import {range} from './range.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';

export function verifyAlbum(folder){
 const paths=Object.values(range).flatMap(m=>m.photos);
 const names=new Set(paths.map(s=>s.split('/').at(-1)));
 if(names.size!==new Set(paths).size)throw Error('Duplicate photo names');
 if(readdirSync(folder).filter(file=>file!=='zubr'&&file!=='drawings').length!==names.size)throw Error('Photo count mismatch');
 for(const name of names){
  if(!/^[A-Za-z0-9_]+\.webp$/.test(name))throw Error(name);
  const bytes=readFileSync(join(folder,name));
  if(bytes.length<1000||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)!==bytes.length-8)throw Error('Invalid WebP '+name);
 }
 return names.size;
}
