import {chromium} from 'playwright-core';
import {once} from 'node:events';
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createPoll} from '../vote/server.mjs';
const web=createPoll({dbFile:':memory:',publicDir:'dist'});
web.listen(0,'127.0.0.1');
await once(web,'listening');
const root='http://127.0.0.1:'+web.address().port+'/motion/site/';
const browser=await chromium.launch({channel:'chrome'});
const faults=new Set();
try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 page.setDefaultTimeout(4500);
 page.on('pageerror',err=>faults.add(err.stack));
 page.on('response',res=>{if(res.status()>=400)faults.add(res.url()+' '+res.status())});
 const go=async path=>page.goto(root+path);
 const click=async selector=>page.locator(selector).first().click();
 const check=async path=>{
  const dims=await page.evaluate(async()=>{
   await document.fonts.ready;
   const content=document.documentElement;
   if(content.scrollWidth<=innerWidth+1)return '';
   return [innerWidth,content.scrollWidth,...[...document.querySelectorAll('body *')].filter(o=>o.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(o=>o.tagName+'.'+o.className)].join(' ');
  });
  if(dims)faults.add(path+' '+dims)
 };
 for(const width of [1440,320,768,390]){
  await page.setViewportSize({width,height:900});
  const files=readdirSync('dist/motion/site').filter(f=>f.endsWith('.html'));
  for(const path of (width===768||width===390)?['index.html','model-500.html','catalog.html','contacts.html','lease.html']:files){
   await go(path);
   await check(path);
   assert.equal(await page.locator('h1').count(),1,path);
  }
  console.log('Unified site layout',width,[...faults].slice(0,5));
 }
 await go('index.html');
 await click('[data-slide="1"]');await click('[data-slide="-1"]');
 await click('[data-mode=industry]');
 assert.equal(await page.locator('.choice').count(),6);
 await click('[data-mode=type]');await click('[data-mode=cargo]');await click('[data-pick="cargo:grain"]');
 await page.waitForURL(/cargo-grain.html/);
 await click('[data-reset]');await page.locator('#query').fill('2216');
 assert.equal(await page.locator('#results .card').count(),2);
 await click('[data-filters]');
 await page.selectOption('#facets [name=make]','BPW');
 await click('[data-filter-close]');
 assert.equal(await page.locator('#results .card').count(),1);
 await click('[data-quick]');await check('quick');
 await click('#modal a.btn');await page.waitForURL(/model-500.html.*sat500-p10/);
 assert.match(await page.locator('.spec').innerText(),/42400/);
 await page.selectOption('[data-select=model]','sat500-p9');
 assert.match(await page.locator('.spec').innerText(),/33200/);
 await click('.factsbox [data-quote]');
 const edition=page.locator('#requestForm [name=edition]');
 assert.equal(await edition.inputValue(),'sat500-p9');
 await click('#requestForm button');assert.equal(await page.locator('#requestForm').count(),1);
 await page.fill('[name=person]','Тест');
 await page.fill('[name=phone]','+375290000000');
 await page.check('[name=consent]');await click('#requestForm button');
 assert.match(await page.locator('#draft').inputValue(),/2216/);
 await click('[data-close]');
 await click('.factsbox [data-compare]');await click('.tray');
 await page.waitForURL(/compare.html/);
 for(const key of ['sat500-p10','sat510','sat545'])await page.selectOption('[data-add]',key);
 assert.equal(await page.locator('.comp-head>div').count(),4);
 await click('[data-diff]');assert.equal(await page.locator('.line:not(.different)').count(),1);
 await check('compare');
 await click('[data-remove]');await click('[data-empty]');
 await go('lease.html');await page.fill('[name=price]','100000');await page.fill('[name=rate]','0');await page.fill('[name=months]','40');
 assert.match((await page.locator('#payment').innerText()).replace(/\s/g,''),/2000BYN/);
 await click('[data-search]');await page.fill('#siteQuery','545');assert.ok(await page.locator('#hits a').count()>1);
 await page.keyboard.press('Escape');
 await page.locator('#modal').waitFor({state:'hidden'});
 await click('[data-menu]');await click('.drop summary');await click('.drop a');
 await page.waitForURL(/catalog.html/);
 assert.deepEqual([...faults],[]);
 console.log('Verified unified catalog, search, 4-column comparison, lease, forms and mobile navigation');
}finally{await browser.close();web.close()}
