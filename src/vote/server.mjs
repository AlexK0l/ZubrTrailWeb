import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes} from 'node:crypto';
import {createReadStream,statSync,mkdirSync,realpathSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,extname} from 'node:path';

const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
 '.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp','.avif':'image/avif','.jpeg':'image/jpeg','.png':'image/png'};
const cookieName='zt_design_v1';
const digest=key=>createHash('sha256').update(key).digest('hex');

export function createPoll({dbFile,publicDir,origin}){
 const db=new DatabaseSync(dbFile);
 db.exec(`PRAGMA busy_timeout=5000;
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS votes(
   voter TEXT PRIMARY KEY NOT NULL,
   choice INTEGER NOT NULL CHECK(choice IN(9,12))
  ) STRICT;`);
 const totals=db.prepare(`SELECT COUNT(*) FILTER(WHERE choice=9) cargo,
   COUNT(*) FILTER(WHERE choice=12) motion,
   COALESCE(MAX(choice) FILTER(WHERE voter=?),0) mine FROM votes`);
 const vote=db.prepare(`INSERT INTO votes(voter,choice) VALUES(?,?)
   ON CONFLICT(voter) DO UPDATE SET choice=excluded.choice WHERE choice!=excluded.choice`);
 const remove=db.prepare('DELETE FROM votes WHERE voter=?');
 const recent=new Map();
 let reset=Date.now()+60000;
 function throttled(ip){
  if(Date.now()>reset){recent.clear();reset=Date.now()+60000}
  const n=recent.get(ip)||0;
  if(n>=60||(!n&&recent.size>=10000))return true;
  recent.set(ip,n+1);
  return false;
 }
 async function ballot(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  function reply(status,data){res.writeHead(status);res.end(JSON.stringify(data))}
  const raw=req.headers.cookie?.match(/(?:^|;\s*)zt_design_v1=([\da-f]{64})(?=;|$)/)?.[1];
  if(req.method==='GET'){
   const key=raw||randomBytes(32).toString('hex');
   if(!raw)res.setHeader('Set-Cookie',cookieName+'='+key+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000'+(origin?.startsWith('https://')?'; Secure':''));
   return reply(200,totals.get(digest(key)));
  }
  if(req.method!=='POST'){
   res.setHeader('Allow','GET, POST');
   return reply(405,{error:'method'});
  }
  const allowed=origin||'http://127.0.0.1:'+req.socket.localPort;
  if(req.headers.origin!==allowed||req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'origin'});
  if(!raw)return reply(403,{error:'cookie'});
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,{error:'type'});
  const ip=req.headers['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress;
  if(throttled(ip)){res.setHeader('Retry-After','60');return reply(429,{error:'slow'})}
  if(Number(req.headers['content-length'])>80)return reply(413,{error:'size'});
  let body='',choice;
  for await (const part of req){
   if(body.length+part.length>80)return reply(413,{error:'size'});
   body+=part.toString('utf8');
  }
  try{choice=JSON.parse(body)?.choice}catch{return reply(400,{error:'json'})}
  if(![9,12,0].includes(choice))return reply(400,{error:'choice'});
  const id=digest(raw);
  if(choice===0)remove.run(id);
  else vote.run(id,choice);
  return reply(200,totals.get(id));
 }
 function file(req,res,path){
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  if(path==='/cargo'||path==='/motion'){res.writeHead(308,{Location:path+'/'});res.end();return}
  if(path.endsWith('/'))path+='index.html';
  const type=types[extname(path)];
  const allowed=/^\/(index\.html|vote\.(css|js)|(?:cargo|motion|photos)\/[\w./-]+)$/.test(path);
  if(!type||!allowed||path.includes('..')){res.writeHead(404);res.end();return}
  const filename=join(publicDir,path);
  const info=statSync(filename,{throwIfNoEntry:false});
  if(!info?.isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':type,'Content-Length':info.size,
   'Cache-Control':/\.(webp|avif|svg|woff2?)$/.test(path)?'public, max-age=86400':'no-cache'});
  if(req.method==='HEAD'){res.end();return}
  createReadStream(filename).on('error',()=>res.destroy()).pipe(res);
 }
 const server=createServer({requestTimeout:12000,headersTimeout:10000},async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  try{
   const path=req.url.split('?')[0];
   if(path==='/api/vote')return await ballot(req,res);
   if(path==='/'||path==='/index.html'){
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; base-uri 'none'");
   }
   file(req,res,path);
  }catch(error){
   console.error('Request failed',error.code||error.name);
   if(!res.headersSent)res.writeHead(500);
   res.end();
  }
 });
 server.on('close',()=>db.close());
 return server;
}

if(import.meta.main??(process.argv[1]&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
 const port=Number(process.env.PORT||8787);
 const origin=process.env.PUBLIC_ORIGIN?new URL(process.env.PUBLIC_ORIGIN).origin:null;
 const publicDir=fileURLToPath(new URL('./public/',import.meta.url));
 const storage=process.env.STATE_DIRECTORY||fileURLToPath(new URL('./state/',import.meta.url));
 mkdirSync(storage,{recursive:true,mode:0o700});
 const server=createPoll({dbFile:join(storage,'votes.sqlite'),publicDir,origin});
 server.listen(port,'127.0.0.1',()=>console.log('Listening on 127.0.0.1:'+server.address().port));
 process.on('SIGTERM',()=>server.close());
}
