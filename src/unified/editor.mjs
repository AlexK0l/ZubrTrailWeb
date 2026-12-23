// Local-only authoring application. Nothing in this directory is served on the public site.
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,stat,copyFile,rm} from 'node:fs/promises';
import {extname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {source,groups,prepare} from './data.mjs';
import {pages} from './pages.mjs';
import {build} from './build.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const file=join(root,'content.json');
const work=resolve(root,'../../.zt-editor');
const preview=join(work,'preview'),backup=join(work,'backups'),media=join(root,'media');
const port=Number(process.env.EDITOR_PORT||4310),host='127.0.0.1:'+port,origin='http://'+host;
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.avif':'image/avif','.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
const read=async()=>JSON.parse(await readFile(file,'utf8'));
await mkdir(backup,{recursive:true});
await mkdir(media,{recursive:true});
let busy=false;
const server=createServer(async(req,res)=>{
 const send=(code,v)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(v))};
 const serve=async(path)=>{const bytes=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(bytes)};
 res.setHeader('X-Frame-Options','DENY');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin)return send(403,'Недопустимый адрес');
  const url=new URL(req.url,origin),path=url.pathname;
  if(req.method==='GET'){
   if(path==='/')return await serve(join(root,'editor.html'));
   if(path==='/data'){
    const config=await read(),edition=source(),list=pages(prepare(structuredClone(config))).map(p=>p.file);
    return send(200,{config,edition,list,groups,revision:(await stat(file)).mtimeMs});
   }
   if(/^\/preview\/(?:media\/|specs\/|fonts\/)?[\w-]+\.[\w]+$/.test(path))return await serve(join(work,path));
   return send(404,'Страница не найдена')
  }
  if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-zt-editor']!=='1')return send(403,'Локальный редактор');
  if(busy)return send(409,'Дождитесь сохранения');
  busy=true;
  try{
   const data=[];let size=0;
   for await(const part of req){size+=part.length;if(size>60*1024*1024)return send(413,'Файл больше 60 МБ');data.push(part)}
   const bytes=Buffer.concat(data);
   if(path==='/media'){
    const ext=extname(url.searchParams.get('file')||'').toLowerCase();
    if(!types[ext]?.match(/^(?:image\/(?!svg)|video\/)/))return send(400,'Допустимы JPG, PNG, WebP, AVIF, MP4 и WebM');
    const name=randomUUID()+ext;
    await writeFile(join(media,name),bytes,{flag:'wx'});
    return send(200,{name});
   }
   if(path!=='/save')return send(404,'Неизвестная команда');
   const {config,revision}=JSON.parse(bytes.toString());
   if((await stat(file)).mtimeMs!==revision)return send(409,'Контент изменён другим сотрудником. Обновите страницу и повторите правки.');
   const temp=join(work,randomUUID());
   try{
    await build({out:temp,base:origin+'/preview/',settings:config});
    await copyFile(file,join(backup,Date.now()+'.json'));
    await writeFile(file+'.tmp',JSON.stringify(config,null,2)+'\n');
    await rename(file+'.tmp',file);
    await rm(preview,{recursive:true,force:true});await rename(temp,preview);
    return send(200,{revision:(await stat(file)).mtimeMs});
   }finally{await rm(temp,{recursive:true,force:true})}
  }finally{busy=false}
 }catch(err){if(!res.headersSent)send(err.code==='ENOENT'?404:400,err.message);else res.end()}
});
server.listen(port,'127.0.0.1',()=>console.log('Редактор ZubrTrail — '+origin));

