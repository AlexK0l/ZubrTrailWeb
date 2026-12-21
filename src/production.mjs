// Collect the manufacturer's original files for a visual check before selecting crops.
import {range} from './range.mjs';
import {chromium} from 'playwright-core';
import {mkdir, writeFile} from 'node:fs/promises';

const sources=[
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/medialibrary/c32/0vm6oasyoma6fcvlfajm68egmk9o9u91.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/medialibrary/47c/5orh9q2eg5k6lvkqo6k4v3se8tz8hh3j.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/medialibrary/200/lebo1bu2i3ii2clfturn9d79zns3v50y.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/medialibrary/96c/rqys875y3x35p7z592zn6uy8nyl5j43k.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/local/templates/satpricep/assets/assets/build/img/content/h1.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/local/templates/satpricep/assets/assets/build/img/content/h2.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/local/templates/satpricep/assets/assets/build/img/content/h3.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/local/templates/satpricep/assets/assets/build/img/content/h4.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/local/templates/satpricep/assets/assets/build/img/content/h5.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/8cc/bdm92un7q4hiy526bg8am87rztmelknd.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/e3a/gf58z7urdmlh3v9sckn4w6j6pyx26aaa.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/8fc/blfybfdp86oukgh5kq46z89dq1w4c0yh.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/809/b1xtuhfz4f7mfl08ktvpz9hv22lk5byl.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/7cc/077zt3vdvzf05wx3zio9bfzyi8be56ke.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/c62/b19shbj60ptoh1k0b8tgdndr0w5nrjh1.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/b2b/2coc2uikv7ms0qmxpwg75mz1pj134z4x.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/iblock/a2a/gmeikrlkcgbp3qbydxp2v1ds5herm663.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/medialibrary/69d/n4abdz6wjuqdei02tr1220fdj16zheve.webp"
];
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 await page.goto(range.sat500.source,{waitUntil:'domcontentloaded'});
 await page.getByText('Технические характеристики',{exact:true}).first().waitFor({state:'attached',timeout:25000}).catch(()=>console.warn('Missing catalog heading'));
 console.log('Source',await page.title());
 const directory='dist/works/assets/img/originals';
 await mkdir(directory,{recursive:true});
 for(const [index,url] of sources.entries()){
  try{
   const response=await page.request.get(url,{timeout:16000,maxRedirects:0});
   const bytes=await response.body();
   if(!response.ok()||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'){
    console.warn('Missing',index,response.status());
    continue;
   }
   await writeFile(directory+'/p'+index+'.webp',bytes);
   console.log('Photo',index,bytes.length);
   await response.dispose();
  }catch(error){console.warn('Missing',index,error.message)}
 }
 for(const url of ['https://www.satpricep.by/o-zavode/about/','https://www.satpricep.by/']){
  if(url!==page.url())await page.goto(url,{waitUntil:'domcontentloaded'}).catch(()=>null);
  const backgrounds=await page.evaluate(()=>[...new Set(Array.from(document.querySelectorAll('main *, section *'),el=>getComputedStyle(el).backgroundImage).filter(x=>x.includes('url(')&&!x.includes('svg')&&!x.includes('data:')))]);
  for(const image of backgrounds)console.log('Background',image.slice(-210));
 }
}finally{await browser.close()}
