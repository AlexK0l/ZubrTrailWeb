import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,symlinkSync,cpSync} from 'node:fs';
import {join} from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {createPoll} from '../src/vote/server.mjs';

const origin='https://design.example.org';
async function open(dbFile){
 const server=createPoll({dbFile,publicDir:'dist-vote/public',origin});
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/api/vote';
 const stop=async()=>{server.close();await once(server,'close')};
 const read=async(cookie='')=>fetch(url,{headers:{cookie}});
 const submit=(cookie,choice,from=origin)=>fetch(url,{method:'POST',
  headers:{origin:from,cookie,'content-type':'application/json'},body:JSON.stringify({choice})});
 return {stop,read,submit};
}
test('Два браузера видят общий итог. Смена варианта, отзыв и перезапуск сохраняют правильный счёт',async()=>{
 const folder=mkdtempSync(join(process.cwd(),'dist/.vote-test-'));
 const file=join(folder,'test.db');
 let session=await open(file);
 try{
  const fresh=await session.read();
  assert.match(fresh.headers.get('set-cookie'),/HttpOnly; SameSite=Lax; .*Secure/);
  assert.match(fresh.headers.get('cache-control'),/no-store/);
  const a=fresh.headers.get('set-cookie').split(';')[0];
  const b=(await session.read()).headers.get('set-cookie').split(';')[0];
  assert.notEqual(a,b);
  assert.deepEqual(await fresh.json(),{cargo:0,motion:0,mine:0});
  await Promise.all(Array.from({length:6},()=>session.submit(a,9)));
  assert.deepEqual(await (await session.read(b)).json(),{cargo:1,motion:0,mine:0});
  assert.deepEqual(await (await session.submit(b,12)).json(),{cargo:1,motion:1,mine:12});
  assert.deepEqual(await (await session.submit(a,12)).json(),{cargo:0,motion:2,mine:12});
  await session.stop();session=await open(file);
  assert.deepEqual(await (await session.read(a)).json(),{cargo:0,motion:2,mine:12});
  assert.deepEqual(await (await session.submit(a,0)).json(),{cargo:0,motion:1,mine:0});
  const db=new DatabaseSync(file,{readOnly:true});
  assert.notEqual(db.prepare('SELECT voter FROM votes').get().voter,b.split('=')[1]);
  db.close();
 }finally{await session.stop();rmSync(folder,{recursive:true,force:true})}
});
test('Опрос принимает только №9 и №12, отклоняет чужой источник и запросы без cookie',async()=>{
 const {read,submit,stop}=await open(':memory:');
 try{
  const cookie=(await read()).headers.get('set-cookie').split(';')[0];
  for(const n of [1,10,11,13,'9',null,[]])assert.equal((await submit(cookie,n)).status,400);
  assert.equal((await submit(cookie,9,'https://other.example.org')).status,403);
  assert.equal((await submit('',9)).status,403);
  assert.deepEqual(await (await read(cookie)).json(),{cargo:0,motion:0,mine:0});
 }finally{await stop()}
});

test('Служба стартует по ссылке current и сохраняет голоса за пределами сборки',{timeout:10000},async()=>{
 const folder=mkdtempSync(join(process.cwd(),'dist/.vote-run-'));
 const link=join(folder,'current');
 cpSync('src/vote/server.mjs',join(folder,'release','server.mjs'));
 symlinkSync(join(folder,'release'),link,'dir');
 const child=spawn(process.execPath,[join(link,'server.mjs')],{
  env:{...process.env,PORT:'0',PUBLIC_ORIGIN:origin,STATE_DIRECTORY:join(folder,'data')},stdio:['ignore','pipe','inherit']
 });
 const exited=once(child,'exit');
 try{
  const log=createInterface({input:child.stdout});
  const line=await Promise.race([once(log,'line').then(x=>x[0]),exited.then(()=>null)]);
  assert.match(line,/^Listening on 127\.0\.0\.1:\d+$/);
  const url='http://'+line.split(' ').pop()+'/api/vote';
  const reply=await fetch(url);
  assert.deepEqual(await reply.json(),{cargo:0,motion:0,mine:0});
  assert.match(reply.headers.get('set-cookie'),/Secure/);
 }finally{
  child.kill('SIGTERM');await exited;
  rmSync(folder,{recursive:true,force:true});
 }
});
