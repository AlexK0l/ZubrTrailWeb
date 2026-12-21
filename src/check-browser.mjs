// CI checks the built static files in Chrome, including image decoding and mobile layout.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {variants,products} from './data.mjs';
import {readdirSync,readFileSync} from 'node:fs';
import {placements} from './brand/placements.mjs';
import {mockName} from './brand/plates.mjs';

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
   const box=document.querySelector('header .catalog-link').getBoundingClientRect();
   const logo=document.querySelector('header .brand img');
   return [innerWidth,document.documentElement.scrollWidth,box.x,box.right,logo.naturalWidth,box.height];
  });
  const [width,content,left,right,logo,height]=dims;
  if(content>width+1||!logo||left<0||right>width+1||height<38){
   const out=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(el=>el.tagName+'.'+el.className));
   faults.push(tag+' '+dims.join('/')+' '+out.join(','));
  }
 };
 await go('works/catalog.html');
 const urls=readdirSync(new URL('photos/',dist)).filter(file=>file.endsWith('.webp')).map(file=>'../photos/'+file);
 const previews=new URL('photos/zubr/',dist);
 urls.push(...readdirSync(previews).map(file=>'../photos/zubr/'+file));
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
 // Check the actual pixels, including embedded images that SVG decoding alone would miss.
 for(const [file,[w,h,...marks]] of Object.entries(placements)){
  const src='data:image/svg+xml;base64,'+readFileSync(new URL(mockName(file),previews)).toString('base64');
  const ok=await page.evaluate(async({src,w,h,marks})=>{
   const img=new Image();
   img.src=src;
   await img.decode();
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(img,0,0);
   if(ctx.getImageData(3,3,1,1).data[3]<250)return false;
   return marks.every(([,x,y,x2,y2,dx,dy])=>{
    let ink=0,light=0;
    for(let i=1;i<40;i++)for(let j=1;j<12;j++){
     const px=x+(x2-x)*i/40+dx*j/12,py=y+(y2-y)*i/40+dy*j/12;
     const [r,g,b]=ctx.getImageData(px,py,1,1).data;
     if(r+g+b<240)ink++;
     if(r+g+b>510)light++;
    }
    return ink>10&&light>3;
   });
  },{src,w,h,marks});
  assert.ok(ok,'Missing photo or marking on '+file);
 }
 console.log('Verified',urls.length,'album images and previews');
 for(const v of Object.keys(variants)){
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width>400?900:844});
   for(const name of ['index','about','request','select','catalog','sat500','sat197-2']){
    await go(v+'/'+name+'.html');
    await measure(v+'/'+name);
    if(['index','about','request','select'].includes(name)){
     const photos=page.locator('main img[src^="assets/img/"]');
     if(name==='about')assert.ok(await photos.count()>0,v+' lacks a factory photograph');
     await photos.evaluateAll(async images=>{
      for(const img of images){
       img.loading='eager';
       await img.decode();
       if(img.naturalWidth<1400||img.naturalHeight<1000)throw Error('Invalid photograph '+img.src);
      }
     });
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
     await page.getByRole('searchbox').fill('ZubrTrail 500');
     assert.equal(await page.locator('[data-model]:visible').count(),3);
     await page.getByRole('searchbox').fill('САТ 500');
     assert.equal(await page.locator('[data-model]:visible').count(),3);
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
 if(faults.length)throw Error('Layout or script errors '+faults.join(', '));
}finally{await browser.close()}
