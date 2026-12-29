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
 const checkBrand=async selector=>{
  const mark=page.locator(selector+' .zt-name').first();
  assert.deepEqual(await mark.evaluate(async el=>{
   const prefix=el.querySelector('b'),style=getComputedStyle(prefix),name=getComputedStyle(el);
   const [face]=await document.fonts.load('900 16px "Roboto Slab"',prefix.textContent);
   return [el.textContent,name.textTransform,name.fontWeight,prefix.textContent,style.fontWeight,
    style.fontFamily.split(',')[0].replaceAll('"',''),face?.status,style.fontSize===name.fontSize];
  }),['ZUBRtrail','none','400','ZUBR','900','Roboto Slab','loaded',true],selector);
 };
 const checkTypography=async path=>{
  const issues=await page.evaluate(async monolit=>{
   const errors=[];
   const bodyFace=monolit?'Merriweather':'Roboto Slab';
   for(const weight of monolit?[400,900]:[400,700,900]){
    const family=weight===400?bodyFace:'Roboto Slab';
    const [face]=await document.fonts.load(weight+' 16px "'+family+'"','Зубр Ёё ZUBRtrail');
    if(face?.status!=='loaded')errors.push(family+' weight '+weight);
   }
   for(const selector of ['body','p','#nav','.tools .btn','input[type=search]','.motion-lead .zt-name','.bp-svg text']){
    const el=document.querySelector(selector);
    const style=el&&getComputedStyle(el);
    if(!style||style.fontFamily.split(',')[0].replaceAll('"','')!==bodyFace)errors.push(selector+' family');
    if((selector==='body'||selector==='p')&&style?.fontWeight!=='400')errors.push(selector+' weight');
   }
   const headings=monolit?'h1,h2,h3,.choice strong,h2 .zt-name,h3 .zt-name,.foot strong,.ways summary':'h1,h2,h3,.choice strong';
   for(const el of document.querySelectorAll(headings)){
    const style=getComputedStyle(el);
    if(style.fontFamily.split(',')[0].replaceAll('"','')!=='Roboto Slab'||style.fontWeight!==(monolit?'900':'700'))errors.push(el.outerHTML.slice(0,90)+' '+style.fontWeight);
   }
   for(const el of document.querySelectorAll('.top .brand,.top .tools,#nav')){
    const box=el.getBoundingClientRect();
    if(box.width&&(box.left<0||box.right>innerWidth+1))errors.push(el.className||el.id);
   }
   return errors;
  },path.startsWith('monolit/'));
  assert.deepEqual(issues,[],path+' typography at '+page.viewportSize().width);
 };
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
  for(const path of (width===768||width===390)?['index.html','model-500.html','catalog.html','contacts.html','lease.html','factory.html']:files){
   await go(path);
   await check(path);
   if(path.endsWith('index.html'))await checkTypography(path);
   assert.equal(await page.locator('h1').count(),1,path);
   if(path==='factory.html'){
    await checkBrand('.factory-history');
    const archive=page.locator('.archive-shots img');
    assert.equal(await archive.count(),5);
    const photosFit=await archive.evaluateAll(async pics=>{
     await Promise.all(pics.map(img=>{img.loading='eager';return img.decode()}));
     return pics.every(img=>{
      const {left,right,width,height}=img.getBoundingClientRect();
      return !!img.alt&&img.closest('a').href===img.src&&left>=0&&right<=innerWidth&&width>0&&
       Math.abs(height-width*img.naturalHeight/img.naturalWidth)<1;
     });
    });
    assert.ok(photosFit,'Factory archive at '+width+'px');
   }
   if(path==='index.html'&&await page.locator('.slide[data-view=harvest]:not([hidden])').count()){
    await checkBrand('.slide[data-view=harvest] .motion-lead');
    const clear=await page.locator('.slide[data-view=harvest]:not([hidden])').evaluate(slide=>{
     const photo=slide.querySelector('.trailer-photo').getBoundingClientRect();
     const intro=slide.querySelector('.hero-copy').getBoundingClientRect();
     if(innerWidth<=800)return intro.bottom<=photo.top;
     const text=slide.querySelectorAll('.motion-lead, .actions a');
     return Array.from(text).every(el=>el.getBoundingClientRect().right<photo.left+.5*photo.width);
    });
    assert.ok(clear,'Factory introduction overlaps the trailer branding at '+width+'px');
   }
  }
  await go('index.html?slide=5');
  const drawing=page.locator('.bp-slide:not([hidden])');
  await check('assembly '+width);
  assert.equal(await drawing.locator('[data-node]').count(),8);
  assert.equal(await drawing.locator('[data-piece]').count(),8);
  assert.equal(await drawing.locator('.bp-pin').count(),8);
  assert.equal(await drawing.locator('[data-piece="7"] use').count(),8);
  assert.equal(await drawing.locator('[data-piece="0"]').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await drawing.locator('.bp-photo').isVisible(),false);
  assert.equal(await drawing.locator('.bp-replay').isVisible(),false);
  assert.ok(await drawing.evaluate(el=>{
   const slide=el.getBoundingClientRect();
   const nav=document.querySelector('.hero-nav').getBoundingClientRect();
   return [...el.querySelectorAll('.bp-pin,.bp-list button,.bp-piece,.actions>*')].every(part=>{
    const r=part.getBoundingClientRect();
    return r.left>=slide.left&&r.right<=slide.right&&r.top>=slide.top&&r.bottom<=nav.top;
   });
  }),'Clipped diagram or controls at '+width);
  await click('[data-node="3"]');
  assert.equal(await drawing.locator('[data-piece="3"].is-current').count(),1);
  await click('[data-leader="1"] .bp-pin');
  assert.equal(await drawing.locator('[data-node="1"]').getAttribute('aria-pressed'),'true');
  await click('[data-assemble]');
  assert.equal(await drawing.locator('.bp-dims').evaluate(el=>getComputedStyle(el).opacity),'1');
  const bodyY=()=>drawing.locator('[data-piece="0"]').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).f);
  assert.equal(await bodyY(),0);
  await click('[data-assemble]');
  assert.equal(await drawing.locator('.bp-dims').evaluate(el=>getComputedStyle(el).opacity),'0');
  assert.ok(await bodyY()<0);
  assert.equal(await drawing.locator('.is-current').count(),0);
  await click('[data-slide="1"]');
  assert.equal(await page.locator('.hero-nav span').textContent(),'01');
  console.log('Unified site layout and eight-part assembly',width,[...faults].slice(0,5));
 }
 await go('index.html#tech-5');
 const activeTech=page.locator('.tech-item:not([hidden])');
 assert.equal(await page.locator('#tech-5').getAttribute('aria-pressed'),'true');
 assert.equal(await activeTech.locator('h3').textContent(),'Высокопрочная рама');
 await click('#tech-1');
 await click('#tech-5');
 for(const picture of [activeTech.locator('img'),page.locator('#production img')]){
  await picture.scrollIntoViewIfNeeded();
  await picture.evaluate(img=>img.decode());
  assert.ok(await picture.isVisible());
 }
 console.log('Verified frame tab link, tab switching and both workshop images');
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
 await page.waitForURL(/catalog\.html\?v=[a-f0-9]+/);
 const series=async()=>[...new Set(await page.locator('#results h3 a').allTextContents())].sort();
 const listed=['118','150','500','510','515','545'].map(id=>'ZUBRtrail '+id);
 assert.deepEqual(await series(),listed);
 await page.locator('#series').uncheck();
 assert.deepEqual(await series(),listed);
 await checkBrand('#results h3');
 for(const hidden of ['700','47К','197','133','173']){
  await page.fill('#query',hidden);
  assert.equal(await page.locator('#results .card').count(),0,hidden);
 }
 await click('[data-reset]');
 assert.deepEqual(await series(),listed);
 assert.ok(new URL(page.url()).searchParams.has('v'));
 console.log('Verified published model families in the grouped catalog, all editions, search and reset');
 // Check the actual animation timeline as well as the reduced-motion layout above.
 await page.emulateMedia({reducedMotion:'no-preference'});
 const uncovered=()=>page.waitForSelector('.power-page-wipe',{state:'hidden'});
 const jump=selector=>page.evaluate(sel=>document.querySelector(sel).scrollIntoView({behavior:'instant'}),selector);
 const checkTrailer=async()=>{
  const photo=page.locator('.slide:not([hidden]) .trailer-photo');
  if(!await photo.count())return; // editors can replace the campaign
  await page.waitForFunction(()=>document.querySelector('.slide:not([hidden]) .trailer-photo img')?.naturalWidth>0);
  const fit=await photo.evaluate(el=>{
   const frame=el.getBoundingClientRect(),slide=el.parentElement.getBoundingClientRect();
   const img=el.querySelector('img');
   const title=el.parentElement.querySelector('.hero-copy').getBoundingClientRect();
   return Math.abs(frame.width/frame.height-img.naturalWidth/img.naturalHeight)<.01&&
    frame.left+.40*frame.width>slide.left&&frame.left+.80*frame.width<slide.right&&
    frame.top>=slide.top&&frame.bottom<=slide.bottom&&
    (innerWidth>800||title.bottom<=frame.top);
  });
  assert.ok(fit,'Check trailer framing on '+page.viewportSize().width+'px');
  const wrapped=await page.locator('.slide:not([hidden]) .power-headline-inner').evaluateAll(async lines=>{
   await document.fonts.ready;
   return lines.filter(el=>el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)*1.5).map(el=>el.textContent);
  });
  assert.deepEqual(wrapped,[],'Unexpected headline wrap at '+page.viewportSize().width);
 };
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  await go('index.html');
  await page.waitForSelector('html.power-motion .power-ticker');
  await checkBrand('.power-page-wipe__brand');
  await checkBrand('.power-ticker-track');
  assert.equal(await page.locator('html').getAttribute('data-power-entry'),'direct');
  const animations=await page.evaluate(()=>document.getAnimations().map(a=>a.animationName));
  for(const name of ['power-line-rise','power-hero-breathe','power-marquee','power-eyebrow']){
   assert.ok(animations.includes(name),width+' missing '+name);
  }
  assert.equal(animations.includes('power-scroll-drop'),width>900);
  await uncovered();
  await check('motion '+width);
  await checkTrailer();
  if(width>900){
   await page.mouse.move(1100,300);
   await page.waitForFunction(()=>parseFloat(document.querySelector('.motion-hero').style.getPropertyValue('--hero-x'))>0);
   assert.equal(await page.locator('.power-scroll-cue').getAttribute('href'),'#pick');
   assert.ok(await page.evaluate(()=>{
    const cue=document.querySelector('.power-scroll-cue').getBoundingClientRect();
    const nav=document.querySelector('.hero-nav').getBoundingClientRect();
    return cue.bottom<=nav.top||cue.right<=nav.left;
   }));
  }
  await click('[data-slide="1"]');
  await page.waitForFunction(()=>document.querySelector('.slide:not([hidden]) .power-headline-inner').getAnimations().some(a=>a.animationName==='power-line-rise'&&a.playState==='running'));
  await checkTrailer();
  await click('.ticker-pause');
  for(const sel of ['.power-ticker-track','.slide:not([hidden]) .motion-bg']){
   assert.equal(await page.locator(sel).evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  }
  await click('.ticker-pause');
  if(await page.locator('.slide[data-view=rear]').count()){
   const grain=page.locator('.slide[data-view=rear]:not([hidden])');
   assert.equal(await grain.locator('h2').textContent(),'Кузов полон — ZUBRtrail доволен.');
   await checkBrand('.slide[data-view=rear] h2');
   assert.equal(await page.locator('.hero-nav span').textContent(),'02');
   assert.equal(await page.locator('.hero-nav small').textContent(),'05');
   await check('grain '+width);
   await click('[data-slide="1"]');
   assert.equal(await page.locator('.slide[data-view=front]:not([hidden]) h2').textContent(),'Полный — и точка.');
   await checkTrailer();
  }
  if(await page.locator('.slide[data-view=road]').count()){
   await click('[data-slide="1"]');
   const road=page.locator('.slide[data-view=road]:not([hidden])');
   await road.waitFor({state:'visible'});
   assert.match(await road.locator('.trailer-photo img').getAttribute('alt'),/ZUBRtrail 500/);
   await checkTrailer();
   await check('road '+width);
   await click('[data-slide="1"]');
   const intro=page.locator('.bp-intro.bp-ready:not([hidden])');
   await intro.waitFor({state:'visible'});
   const stages=await intro.evaluate(el=>{
    const photo=el.querySelector('.bp-photo img'),stage=el.querySelector('.bp-stage').getBoundingClientRect();
    const r=photo.getBoundingClientRect();
    const timing=selector=>el.querySelector(selector).getAnimations()[0].effect.getComputedTiming();
    const wipe=timing('.bp-photo'),draw=timing('.bp-drawing'),explode=timing('[data-piece="0"]');
    return {
     loaded:photo.complete&&photo.naturalWidth>0&&r.width>stage.width*.75,
     fits:r.left>=stage.left&&r.right<=stage.right&&r.top>=stage.top&&r.bottom<=stage.bottom,
     ordered:wipe.delay>0&&wipe.delay===draw.delay&&wipe.endTime===draw.endTime&&draw.endTime<explode.delay,
     assembled:new DOMMatrix(getComputedStyle(el.querySelector('[data-piece="0"]')).transform).f===0
    };
   });
   assert.deepEqual(stages,{loaded:true,fits:true,ordered:true,assembled:true});
   await page.waitForFunction(()=>!document.querySelector('.bp-intro'),null,{timeout:10000});
   assert.equal(await page.locator('.bp-photo').isVisible(),false);
   assert.equal(await page.locator('.bp-replay').isVisible(),true);
   await click('.bp-replay');
   await intro.waitFor({state:'visible'});
   await click('[data-node="0"]');
   assert.equal(await page.locator('.bp-intro').count(),0);
   assert.equal(await page.locator('[data-piece="0"].is-current').count(),1);
   console.log('Verified red photo, aligned wipe, delayed separation and replay at',width);
   await click('[data-assemble]');
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('.bp-dims')).opacity==='1');
   await click('[data-assemble]');
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('.bp-dims')).opacity==='0');
  }
  await jump('#pick');
  await page.waitForSelector('.choice.power-in');
  await page.waitForSelector('.motion-head.power-scrolled');
  await page.waitForFunction(()=>document.querySelector('.motion-progress').style.transform.startsWith('scaleX(0.'));
  await click('[data-mode=industry]');
  await page.waitForSelector('[data-pick^="industry:"].power-in');
  await jump('.closing');
  await page.waitForFunction(()=>!document.querySelector('.choice.power-in'));
  await jump('#pick');
  await page.waitForSelector('.choice.power-in');
  assert.equal(await page.locator('.power-ticker').count(),1);
 }
 await click('[data-mode=cargo]');
 await click('[data-pick="cargo:grain"]');
 await page.waitForSelector('html.power-leaving .power-page-wipe');
 await page.waitForURL(/cargo-grain\.html/);
 assert.equal(await page.locator('html').getAttribute('data-power-entry'),'navigation');
 await uncovered();
 await click('[data-reset]');
 await page.fill('#query','2216');
 await page.waitForSelector('#results .card.power-in');
 assert.equal(await page.locator('#results .card.power-reveal').count(),2);
 await go('index.html');
 await page.waitForSelector('.power-ticker');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>!document.querySelector('.power-ticker,.power-reveal,.power-entering'));
 assert.equal(await page.locator('.motion-progress').isVisible(),false);
 assert.equal(await page.locator('.power-headline-inner').first().evaluate(el=>getComputedStyle(el).animationName),'none');
 console.log('Verified unified Motion Edition, slides, pause, scroll, live filters, navigation and reduced motion');
 // Each logo is a separate, navigable copy of the unified site.
 await page.evaluate(()=>localStorage.removeItem('zubrtrail_compare_v1'));
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});
  await go('logos/index.html');
  await check('logos/index.html');
  const choices=page.locator('.pair .mark img');
  assert.equal(await choices.count(),2);
  await choices.evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  for(const id of ['hebrew','monolit']){
   const path=id+'/index.html';
   await go(path);
   await check(path);
   if(path.endsWith('index.html'))await checkTypography(path);
   for(const area of ['.top','.foot']){
    const fits=await page.locator(area+' .brand img').evaluate(async(img,area)=>{
     await img.decode();
     const rect=img.getBoundingClientRect(),box=img.closest(area).getBoundingClientRect();
     return rect.height>52&&rect.left>=box.left-1&&rect.right<=box.right+1&&
      rect.top>=box.top-1&&rect.bottom<=box.bottom+1&&
      Math.abs(rect.width/rect.height-img.naturalWidth/img.naturalHeight)<.015;
    },area);
    assert.ok(fits,path+' '+area+' at '+width);
   }
   if(width===1440||width===390){
    for(const view of ['harvest','rear','front','road']){
     await checkTrailer();
     const active=page.locator('.slide[data-view="'+view+'"]:not([hidden])');
     assert.ok(await active.evaluate(async el=>{
      const img=el.querySelector('.trailer-photo img');
      await img.decode();
      return img.naturalWidth===1680&&img.naturalHeight===700&&
       img.src.includes('/banner/')&&getComputedStyle(el,'::before').backgroundImage.includes(img.src);
     }),path+' '+view);
     await click('[data-slide="1"]');
    }
    const diagram=page.locator('.bp-slide:not([hidden])');
    await diagram.locator('.bp-photo img').evaluate(img=>img.decode());
    const decal=diagram.locator('[data-piece="0"] image');
    if(id==='monolit'){
     const number=diagram.locator('[data-piece="0"] [data-model-mark="500"]');
     assert.ok(await number.evaluate(el=>el.getBoundingClientRect().left>
      el.closest('[data-piece]').querySelector('image').getBoundingClientRect().right));
    }
    assert.ok(await decal.evaluate(async el=>{
     const img=new Image();
     img.src=el.getAttribute('href');
     await img.decode();
     return img.naturalWidth>0&&el.getBoundingClientRect().width>0;
    }));
    assert.match(await page.locator('[data-other-mark]').getAttribute('href'),/slide=5/);
    console.log('Verified five trailer views and decal on the bin',id,width);
   }
  }
 }
 console.log('Verified Merriweather Regular and Roboto Slab Black in Monolit and unchanged original and Hebrew typography');
 await go('hebrew/catalog.html');
 await page.fill('#query','2216');
 assert.equal(await page.locator('#results .card').count(),2);
 await page.locator('#results .card img').first().evaluate(img=>{img.loading='eager';return img.decode()});
 await click('[data-other-mark]');
 await page.waitForURL(u=>u.pathname.endsWith('/monolit/catalog.html')&&u.searchParams.get('q')==='2216');
 assert.equal(await page.locator('#query').inputValue(),'2216');
 const catalogImages=async selector=>{
  const paths=await page.locator(selector).evaluateAll(images=>Promise.all(images.map(async img=>{
   img.loading='eager';
   await img.decode();
   return new URL(img.src).pathname.split('/').pop();
  })));
  assert.ok(paths.length&&paths.every(name=>!name.startsWith('zt-')),selector);
  return paths;
 };
 const covers=await catalogImages('#results .card img');
 assert.deepEqual(covers,['monolit-500.webp','monolit-500.webp']);
 await click('[data-quick]');
 assert.equal((await catalogImages('#modal .big-photo img'))[0],covers[0]);
 await click('#modal [data-close]');
 await click('#results h3 a');
 await page.waitForURL(u=>u.pathname.includes('/monolit/model-'));
 await page.locator('#model [data-doc]').first().waitFor({state:'attached'});
 assert.ok((await page.locator('.top .brand img').evaluate(img=>img.src)).includes('/monolit/logo.webp'));
 await page.selectOption('#model [data-select=model]','sat500-p10');
 const album=await catalogImages('#model .thumbs img');
 assert.equal(album[0],covers[0]);
 assert.ok(album.slice(1).every(name=>!name.startsWith('monolit-')));
 await click('#model [data-zoom]');
 assert.equal((await catalogImages('.enlarged img'))[0],album[0]);
 await click('[data-frame="1"]');
 assert.equal((await catalogImages('.enlarged img'))[0],album[1]);
 await click('#modal [data-close]');
 const specURL=await page.locator('#model [data-doc]').first().evaluate(link=>link.href);
 await go('monolit/compare.html?ids=sat500-p9,sat500-p10');
 assert.deepEqual(await catalogImages('.comp-head img'),covers);
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  await go('monolit/catalog.html');
  const selector='#results .card img[src*="/media/monolit-"]';
  const images=await catalogImages(selector);
  assert.deepEqual([...new Set(images)].sort(),['monolit-500.webp','monolit-510.webp','monolit-515.webp']);
  const issues=await page.locator(selector).evaluateAll(list=>list.flatMap(img=>{
   const style=getComputedStyle(img),box=img.closest('.photo');
   const w=img.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
   const h=img.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
   const painted=Math.min(w,h*img.naturalWidth/img.naturalHeight);
   const errors=[];
   if(style.objectFit!=='contain'||img.naturalWidth<1000||!box.clientWidth||painted<box.clientWidth*.93)
    errors.push('size '+img.src+' '+painted+'/'+box.clientWidth);
   if(!style.backgroundImage.includes('data:image/svg+xml')||style.backgroundSize!=='contain'||
      style.backgroundOrigin!=='content-box')errors.push('shadow '+img.src);
   return errors;
  }));
  assert.deepEqual(issues,[],'Monolit catalog at '+width+'px');
  console.log('Verified Monolit trailer size and ground shadows at',width);
 }
 console.log('Verified three Monolit covers, filters, quick view, original gallery, zoom and comparison');
 await page.goto(specURL);
 const specType=await page.evaluate(async()=>{
  await document.fonts.ready;
  return ['p','h2','h1'].map(sel=>{
   const style=getComputedStyle(document.querySelector(sel));
   return [style.fontFamily.split(',')[0].replaceAll('"',''),style.fontWeight];
  });
 });
 assert.deepEqual(specType,[['Merriweather','400'],['Roboto Slab','900'],['Roboto Slab','900']]);
 console.log('Verified both marks at 4 widths, catalog selection across logos and product navigation');
 assert.deepEqual([...faults],[]);
 console.log('Verified unified catalog, search, 4-column comparison, lease, forms and mobile navigation');
}finally{await browser.close();web.close()}
