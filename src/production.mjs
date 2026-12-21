// Check the manufacturer's plant archives and the service page for full-size photographs.
import {chromium} from 'playwright-core';
import {mkdir, writeFile} from 'node:fs/promises';
import {range} from './range.mjs';
const sources=[
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/uf/cb5/aydm2w8pidlrziujzxk61le88od0huf0.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/uf/f13/8ajnfe8iys0ue1ypp2ed5psqtw3ke3st.webp",
  "https://www.satpricep.by/local/templates/satpricep/assets/assets/build/img/content/main-conf-bg.jpg",
  "https://www.satpricep.by/local/templates/satpricep/assets/assets/build/img/content/ben-bg.png",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/kyznechiki.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n1.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n2.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n3.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n4.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n5.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/26/n6.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/17/n1.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/17/n2.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/17/n3.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/17/n4.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n1.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n2.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n3.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n4.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n5.webp",
  "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/19/n6.webp"
];
const pages=[
  "https://www.satpricep.by/",
  "https://www.satpricep.by/o-zavode/about/",
  "https://www.satpricep.by/o-zavode/news/proizvodstvo-samosvalnyix-priczepov/",
  "https://www.satpricep.by/kontakty/",
  "https://www.satpricep.by/remont-i-obsluzhivanie/remont-i-obsluzhivanie-pricepov-spectekhniki/plazmennaya-rezka-metalla/",
  "https://www.satpricep.by/remont-i-obsluzhivanie/remont-i-obsluzhivanie-pricepov-spectekhniki/metallokonstruktsii-pod-zakaz/",
  "https://www.satpricep.by/remont-i-obsluzhivanie/remont-i-obsluzhivanie-pricepov-spectekhniki/gruzovoy-shinomontazh/"
];
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage();
 await page.goto(range.sat500.source,{waitUntil:'domcontentloaded'});
 await page.getByText('Технические характеристики',{exact:true}).first().waitFor({state:'attached',timeout:25000});
 const directory='dist/works/assets/img/originals';
 await mkdir(directory,{recursive:true});
 for(const [index,url] of pages.entries()){
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:18000});
   const links=await page.evaluate(()=>{
    const list=new Set();
    for(const el of document.querySelectorAll('main,main *,article *,section *,video')){
     for(const a of ['data-src','data-bg','href','src','poster']){
      const value=el.getAttribute(a);
      if(value&&/\.(png|jpe?g|webp|mp4)$/i.test(value))list.add(new URL(value,location.href).href);
     }
     for(const m of getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"\)/g))list.add(m[1]);
    }
    return [...list];
   });
   for(const link of links){
    if(!/^https:\/\/www\.satpricep\.by\/(assets|upload|local)\/[\w/%.+-]+\.(jpg|jpeg|png|webp|mp4)$/i.test(link))continue;
    if(/(clients-bg|logo|content\/h\d\.|\/iblock\/|\/medialibrary\/|banner|[.]mp4$)/i.test(link)){
     if(/(\.mp4|banner|medialibrary)/i.test(link))console.log('Reference',index,link);
     continue;
    }
    if(!sources.includes(link)&&sources.length<42){
     console.log('Gallery',index,sources.length,link);
     sources.push(link);
    }
   }
  }catch(e){console.warn('Missing',index,e.message)}
 }
 for(const [index,url] of sources.entries()){
  try{
   const response=await page.request.get(url,{timeout:16000,maxRedirects:0});
   const data=await response.body();
   const ext=data.toString('ascii',8,12)==='WEBP'?'webp':data[0]===255&&data[1]===216?'jpg':data.toString('ascii',1,4)==='PNG'?'png':'';
   if(response.ok()&&ext&&data.length>=5000&&data.length<8000000){
    const filename='a'+index+'.'+ext;
    await writeFile(directory+'/'+filename,data);
    console.log('Photo',filename,data.length);
   }else console.warn('Missing',index,response.status(),data.length);
   await response.dispose();
  }catch(error){console.warn('Missing',index,error.message)}
 }
}finally{await browser.close()}
