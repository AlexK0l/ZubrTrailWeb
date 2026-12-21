// Compare the dimensions of the manufacturer's compressed archive and original photographs.
import {chromium} from 'playwright-core';
import {range} from './range.mjs';
import {production} from './production.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 await page.goto(range.sat500.source,{waitUntil:'domcontentloaded'});
 await page.getByText('Технические характеристики',{exact:true}).first().waitFor({state:'attached',timeout:25000});
 const directory='dist/works/assets/img/larger';
 for(const [role,{source}] of Object.entries(production)){
  const base=source.replace('/upload/dev2fun.imagecompress/webp/','/').replace(/\.webp$/,'');
  for(const ext of ['jpg','JPG']){
   const url=base+'.'+ext;
   const res=await page.request.get(url,{timeout:15000});
   const data=await res.body();
   if(!res.ok()||data[0]!==255||data[1]!==216){console.log('Archive',role,ext,res.status(),res.headers()['content-type']);continue}
   const [w,h]=await page.evaluate(async src=>{
    const img=new Image();
    img.src='data:image/jpeg;base64,'+src;
    await img.decode();
    return [img.naturalWidth,img.naturalHeight];
   },data.toString('base64'));
   console.log('Archive',role,url,w,h,data.length);
   if(w>448&&h>336){await mkdir(directory,{recursive:true});await writeFile(directory+'/'+role+'.jpg',data)}
   break;
  }
 }
 for(const url of ['https://www.satpricep.by/o-zavode/news/proizvodstvo-samosvalnyix-priczepov/','https://www.xn--80aafkcsowhgvqb7bi.xn--90ais/about/','https://www.xn--80aafkcsowhgvqb7bi.xn--90ais/']){
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:18000});
   const links=await page.evaluate(()=>[...new Set(Array.from(document.querySelectorAll('img,video,source, a[href]'),el=>el.href||el.src||el.poster).filter(u=>/\.(jpe?g|png|webp|mp4)(?:\?.*)?$/i.test(u)&&!u.includes('/dev2fun.')&&!u.includes('logo')))]);
   console.log('Photo page',await page.title(),url);
   for(const link of links.slice(0,30))console.log('Plant file',link);
  }catch(e){console.warn('Photo page',e.message)}
 }
}finally{await browser.close()}
