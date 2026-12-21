// CI checks the built static files in Chrome, including image decoding and mobile layout.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {variants,products} from './data.mjs';
import {readdirSync} from 'node:fs';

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
 const urls=readdirSync(new URL('photos/',dist)).map(file=>'../photos/'+file);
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
