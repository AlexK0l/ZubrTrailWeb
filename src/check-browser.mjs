// CI checks the built static files in Chrome, including image decoding and mobile layout.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {variants,products} from './data.mjs';
import {readdirSync,readFileSync} from 'node:fs';

const browser=await chromium.launch({channel:'chrome'});
const faults=[];
try{
 const page=await browser.newPage();
 page.setDefaultTimeout(5000);
 page.on('pageerror',error=>faults.push(error.message));
 const dist=new URL('../dist/',import.meta.url);
 const go=async path=>page.goto(new URL(path,dist).href);
 const measure=async tag=>{
  const dims=await page.evaluate(async()=>{
   await document.fonts.ready;
   const logo=document.querySelector('header .brand img');
   // The theme switch swaps the SVG in the same frame as the click.
   await logo.decode();
   const box=document.querySelector('header .catalog-link').getBoundingClientRect();
   return [innerWidth,document.documentElement.scrollWidth,box.x,box.right,logo.naturalWidth,box.height];
  });
  const [width,content,left,right,logo,height]=dims;
  if(content>width+1||!logo||left<0||right>width+1||height<38){
   const out=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(el=>el.tagName+'.'+el.className));
   faults.push(tag+' '+dims.join('/')+' '+out.join(','));
  }
 };
 const entrances={
  drive:'.route-photo img',pro:'.material-options button',works:'.chapter',panorama:'.scene>.shot',
  bureau:'[data-drawing]',mosaic:'.tile',indexer:'.folio-line',podium:'.exhibit h2',
  cargo:'.blade',fleet:'.matrix-arrive .itemline',passport:'.redhead h1',motion:'.power-headline-inner'
 };
 const checkAnimation=async v=>{
  const [theme,entry,count,ticker,effect]=await page.evaluate(selector=>{
   const style=el=>el?getComputedStyle(el).animationName:'missing';
   return [document.body.dataset.version,document.documentElement.dataset.powerEntry,
    document.querySelectorAll('.power-ticker').length,style(document.querySelector('.power-ticker-track')),
    style(document.querySelector('.power-play '+selector))];
  },entrances[v]);
  assert.deepEqual([theme,entry,count,ticker],[v,'direct',1,'power-marquee'],v);
  assert.match(effect,/edition-|power-line-rise/,v+' '+entrances[v]+' '+effect);
 };
 await go('works/catalog.html');
 const urls=readdirSync(new URL('photos/',dist)).filter(file=>file.endsWith('.webp')).map(file=>'../photos/'+file);
 const previews=new URL('photos/zubr/',dist);
 urls.push(...readdirSync(previews).map(file=>'../photos/zubr/'+file));
 const diagrams=readdirSync(new URL('photos/drawings/',dist));
 assert.equal(diagrams.length,44);
 urls.push(...diagrams.map(file=>'../photos/drawings/'+file));
 const broken=await page.evaluate(async list=>{
  const missing=[];
  while(list.length){
   await Promise.all(list.splice(0,8).map(async url=>{
    const img=new Image();
    img.src=url;
    try{await img.decode()}catch{missing.push(url)}
   }));
  }
  return missing;
 },urls);
 assert.deepEqual(broken,[]);
 assert.deepEqual(readdirSync(previews).sort(),['500.webp','510.webp','515.webp','545-detail.webp','545.webp']);
 console.log('Verified',urls.length,'album images and previews');
 for(const v of [...Object.keys(variants),'motion']){
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width>400?900:844});
   for(const name of ['index','about','request','select','catalog','sat500','sat197-2']){
    await go(v+'/'+name+'.html');
    await measure(v+'/'+name);
    if(name==='index')await checkAnimation(v);
    if(['index','about','request','select'].includes(name)){
     const photos=page.locator('main img[src^="assets/img/"]');
     if(name==='about')assert.ok(await photos.count()>0,v+' lacks a factory photograph');
     await photos.evaluateAll(async images=>{
      for(const img of images){
       img.loading='eager';
       await img.decode();
       if(img.src.includes('/hd-')&&(img.naturalWidth<1400||img.naturalHeight<1000))throw Error('Invalid photograph '+img.src);
      }
     });
    }
    if(v==='motion'&&name==='index'){
     await page.locator('#theme').click();
     assert.ok(await page.locator('body.day').count());
     await measure('motion/day');
     assert.equal(await page.locator('header .brand img').getAttribute('src'),'assets/logo.svg');
     await page.locator('#theme').click();
     await measure('motion/night');
     assert.equal(await page.locator('header .brand img').getAttribute('src'),'assets/logo-outline.svg');
    }
    if(v==='podium'&&name==='index'){
     await page.locator('#deck-group').selectOption('3');
     assert.equal(await page.locator('[data-unit]:visible').count(),2);
     await page.locator('.later').click();
     assert.equal(await page.locator('[data-deck]:visible').getAttribute('data-deck'),'sat133');
    }
    if(v==='panorama'&&name==='index'){
     for(const i of [1,2,3]){
      await page.locator('[data-scene]').nth(i).click();
      assert.equal(await page.locator('.scene:visible').count(),1);
      assert.equal(await page.locator('.scene:visible .shot:visible').count(),width>=960?2:1);
      await measure(v+'/scene-'+i);
     }
    }
    if(name==='catalog'){
     assert.equal(await page.locator('[data-model]:visible').count(),products.length);
     await page.locator('#filters [name=axis]').selectOption('4');
     await page.locator('#filters [name=unload]').selectOption('side');
     assert.equal(await page.locator('[data-model]:visible').count(),products.filter(m=>m.specs['Количество осей, шт']==='4'&&m.side).length);
     await page.locator('#filters [name=axis]').selectOption('');
     await page.locator('#filters [name=unload]').selectOption('');
     await page.getByRole('searchbox').fill('ZubrTrail 500');
     assert.equal(await page.locator('[data-model]:visible').count(),7);
     await page.getByRole('searchbox').fill('САТ 500');
     assert.equal(await page.locator('[data-model]:visible').count(),7);
     await page.getByRole('searchbox').fill('2216');
     assert.equal(await page.locator('[data-model]:visible').count(),2);
     await page.getByRole('searchbox').fill('SAT197.2');
     assert.equal(await page.locator('[data-model]:visible').count(),1);
    }
    if(name==='sat500'&&width===390){
     const photo=page.locator('.photo-view img');
     const original=await page.locator('[data-frame] img').first().getAttribute('data-original');
     assert.match(await photo.getAttribute('src'),/zubr\/500\.webp$/);
     await page.getByRole('button',{name:'Заводское фото'}).click();
     assert.equal(await photo.getAttribute('src'),original);
     await page.locator('.photo-view').click();
     assert.equal(await page.locator('.full-photo img').evaluate(img=>img.src),await photo.evaluate(img=>img.src));
     await page.keyboard.press('Escape');
     await page.getByRole('button',{name:'Макет ZubrTrail'}).click();
     assert.match(await photo.getAttribute('src'),/zubr\/500\.webp$/);
     await page.locator('[data-frame]').nth(1).click();
     await page.locator('.photo-view').click();
     await page.locator('.full-photo[open] .advance').click();
     assert.equal(await page.locator('.photo-count').innerText(),'3 / 4');
     await page.keyboard.press('Escape');
    }
   }
  }
  console.log('Checked',v,faults.filter(s=>s.startsWith(v)));
 }
 for(const [v,search,rows] of [['cargo','cargo','#cards article'],['fleet','proc','#matrix .itemline:not(.legend)'],['passport','picker','#options .result']]){
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width>400?900:844});
   await go(v+'/index.html');
   await measure(v+'/index');
   await checkAnimation(v);
   await go(v+'/catalog.html');
   await measure(v+'/catalog');
   assert.equal(await page.locator(rows).count(),products.length,v);
   const input=page.locator('[data-search='+search+']');
   await input.fill('САТ 500');
   assert.equal(await page.locator(rows).count(),7);
   await input.fill('2216');
   assert.equal(await page.locator(rows).count(),2);
   await input.fill('ZubrTrail 197.2');
   assert.equal(await page.locator(rows).count(),1);
   if(v==='fleet'){
    await page.locator('[data-act="add:17"]').click();
    assert.equal(await page.locator('#basket .cartline').count(),1);
   }
   await go(v+'/sat500.html');
   await measure(v+'/model');
   assert.match(await page.locator('.bigimg img').getAttribute('src'),/zubr\/500\.webp$/);
   await page.locator('[data-act="original"]').click();
   assert.ok(!(await page.locator('.bigimg img').getAttribute('src')).includes('zubr/'));
   await page.locator('[data-act="tab:tech"]').click();
   assert.equal(await page.locator('.spec dd').count(),Object.keys(products[0].specs).length);
   await go(v+'/sat500-p10.html');
   await page.locator('[data-act="tab:tech"]').click();
   await measure(v+'/BPW');
   assert.equal(await page.locator('.sheet-image img').count(),1);
   assert.match(await page.locator('.spec').innerText(),/42400/);
  }
  console.log('Checked',v,faults.filter(s=>s.startsWith(v)));
 }
 // Check active CSS animations and their lifecycle in a real browser, not just class names.
 await page.setViewportSize({width:1440,height:900});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go('motion/index.html');
 const animationNames=()=>page.evaluate(()=>document.getAnimations().map(a=>a.animationName));
 await page.waitForFunction(()=>document.documentElement.classList.contains('power-arrived'));
 const active=await animationNames();
 for(const effect of ['power-line-rise','power-marquee','power-hero-breathe','power-scroll-drop']){
  assert.ok(active.includes(effect),effect+' missing from '+active);
 }
 assert.equal(active.filter(name=>name==='power-line-rise').length,3);
 const uncovered=()=>page.waitForFunction(()=>!document.documentElement.classList.contains('power-entering'));
 await uncovered();
 await page.mouse.move(1100,300);
 await page.waitForFunction(()=>parseFloat(document.querySelector('.motion-hero').style.getPropertyValue('--hero-x'))>0);
 const jump=selector=>page.evaluate(sel=>document.querySelector(sel).scrollIntoView({behavior:'instant'}),selector);
 await jump('#technology');
 await page.waitForSelector('.motion-tech a.power-in');
 await page.waitForFunction(()=>document.querySelector('.motion-hero').getBoundingClientRect().bottom<=0);
 assert.ok(await page.locator('.motion-head.power-scrolled').count());
 await jump('.motion-hero');
 await page.waitForFunction(()=>document.getAnimations().some(a=>a.animationName==='power-line-rise'&&a.playState==='running'));
 await page.waitForFunction(()=>!document.querySelector('.motion-tech a.power-in'));
 const old=page.url();
 await page.locator('header .catalog-link').click({noWaitAfter:true});
 await page.waitForSelector('html.power-leaving .power-page-wipe',{state:'visible'});
 await page.waitForURL(/motion\/catalog\.html/);
 assert.equal(await page.locator('html').getAttribute('data-power-entry'),'navigation');
 await uncovered();
 await page.goBack();
 await page.waitForURL(old);
 await uncovered();
 await page.waitForSelector('.power-page-wipe',{state:'hidden'});
 await go('drive/index.html');
 await uncovered();
 await page.locator('.ticker-pause').click();
 assert.equal(await page.locator('.power-ticker-track').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
 await page.locator('.ticker-pause').click();
 await page.locator('header .catalog-link').click({noWaitAfter:true});
 await page.waitForURL(/drive\/catalog\.html/);
 assert.equal(await page.locator('html').getAttribute('data-power-entry'),'navigation');
 await uncovered();
 await go('fleet/index.html');
 await uncovered();
 await page.locator('[data-act="add:0"]').click();
 assert.equal(await page.locator('#basket .qty-changed').count(),1);
 assert.equal(await page.locator('.matrix-arrive').count(),0);
 await page.locator('[data-act="quick:0"]').click();
 await page.locator('[data-act="full:0"]').click();
 await page.waitForSelector('body.v11 .power-ticker');
 await uncovered();
 assert.equal(await page.locator('.power-ticker').count(),1);
 await page.goBack();
 await page.waitForSelector('body.v10 #basket .cartline');
 await uncovered();
 assert.equal(await page.locator('.power-ticker').count(),1);
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const v of Object.keys(entrances)){
  await go(v+'/index.html');
  assert.deepEqual((await animationNames()).filter(name=>/^(power|edition)-/.test(name)),[],v);
  assert.equal(await page.locator('.power-play,.power-ticker,.power-page-wipe:visible').count(),0,v);
 }
 assert.equal(await page.locator('.motion-cards>a').first().evaluate(el=>getComputedStyle(el).opacity),'1');
 console.log('Checked 12 entrances, pointer movement, ticker pause, replay, catalog navigation, cart on return and reduced motion');
 if(faults.length)throw Error('Layout or script errors '+faults.join(', '));
}finally{await browser.close()}

// The isolated ballot build and SQLite database are never published to Pages.
await import('./vote/check-browser.mjs');
await import('./unified/browser.mjs');
