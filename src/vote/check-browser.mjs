import {chromium} from 'playwright-core';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {createPoll} from './server.mjs';
import './build.mjs';

const server=createPoll({dbFile:':memory:',publicDir:'dist-vote/public'});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const root='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'chrome'});
const faults=[];
async function open(width){
 const page=await browser.newPage({viewport:{width,height:900}});
 page.on('pageerror',e=>faults.push(e.message));
 page.on('response',r=>{if(r.status()>=400)faults.push(r.status()+' '+r.url())});
 page.setDefaultTimeout(7500);
 await page.goto(root);
 await page.waitForSelector('#toggle:enabled');
 await page.evaluate(()=>document.fonts.ready);
 assert.ok(await page.locator('#results').isHidden());
 assert.equal(await page.locator('iframe').count(),2);
 for(const frame of page.frames().slice(1))await frame.waitForSelector('.power-play');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' overflow');
 const spans=await page.locator('article').evaluateAll(cards=>cards.map(card=>{
  const heading=card.querySelector('h2').getBoundingClientRect();
  const link=card.querySelector('.open > span').getBoundingClientRect();
  return [heading.width,link.right<=heading.right+1];
 }));
 assert.ok(spans.every(([,fits])=>fits));
 assert.ok(Math.abs(spans[0][0]-spans[1][0])<1);
 return page;
}
try{
 const a=await open(1440),b=await open(390);
 for(const [file,mime] of [['sheet-40.png','image/png'],['sheet-09.jpeg','image/jpeg']]){
  const response=await a.request.get(root+'photos/drawings/'+file);
  assert.ok(response.ok());
  assert.equal(response.headers()['content-type'],mime);
 }
 for(const [id,path] of [[9,'cargo'],[12,'motion']]){
  const [tab]=await Promise.all([a.waitForEvent('popup'),a.locator('[data-id="'+id+'"] a').click()]);
  await tab.waitForURL(root+path+'/index.html');
  await tab.waitForSelector('.power-play');
  await tab.close();
 }
 const choose=async(page,id)=>{
  await page.locator('[data-id="'+id+'"] button').click();
  await page.waitForSelector('[data-id="'+id+'"] [aria-pressed=true]');
  await page.waitForSelector('#results:visible');
 };
 await choose(a,9);
 assert.equal(await a.locator('#total').innerText(),'Всего голосов — 1');
 await choose(b,12);
 assert.deepEqual(await b.locator('.result-row b').allTextContents(),['1 · 50%','1 · 50%']);
 await choose(b,9);
 assert.deepEqual(await b.locator('.result-row b').allTextContents(),['2 · 100%','0 · 0%']);
 await a.reload();
 await a.waitForSelector('#withdraw:visible');
 assert.equal(await a.locator('#total').innerText(),'Всего голосов — 2');
 await a.locator('#withdraw').click();
 await a.waitForSelector('#withdraw',{state:'hidden'});
 assert.equal(await a.locator('#total').innerText(),'Всего голосов — 1');
 const small=await open(320);
 await small.locator('#toggle').click();
 await small.waitForSelector('#toggle:enabled');
 assert.equal(await small.locator('#total').innerText(),'Всего голосов — 1');
 assert.ok(await small.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(faults,[]);
 console.log('Checked ZubrTrail poll at 1440, 390 and 320 px, previews and independent anonymous ballots');
}finally{
 await browser.close();
 server.close();
}
