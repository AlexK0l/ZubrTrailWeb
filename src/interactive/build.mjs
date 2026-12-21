import {cp,writeFile,readFile} from 'node:fs/promises';
import {interactive,products,questions,types} from '../data.mjs';
import {motionHead,motionLayers,powerJS,powerCSS,editionCSS} from '../motion/shared.mjs';
import {albumNote,sheetView} from '../sheet.mjs';
import {picture} from '../equipment.mjs';

export async function buildInteractive(dir,key,standalone){
 const number=9+Object.keys(interactive).indexOf(key);
 const models=products.map(({photos,...m})=>({
  ...m,albumNote:albumNote(m),sheetHtml:sheetView(m),index:m.n,axis:m.specs['Количество осей, шт']||'',note:questions[m.n],
  pics:photos.map((_,j)=>{
   const model=products[m.n], photo=picture(model,j), original=picture(model,j,true);
   return [photo,photo===original?null:original];
  })
 }));
 const data=`'use strict';\nconst items=${JSON.stringify(models)},goods=${JSON.stringify(types)};\n`;
 const js=data+await readFile('src/interactive/concepts.js','utf8')+'\n'+powerJS;
 await writeFile(dir+'/assets/site.js',standalone?js.replaceAll('../photos/','photos/'):js);
 const css=await readFile('src/interactive/concepts.css','utf8');
 await writeFile(dir+'/assets/site.css',[css,powerCSS,editionCSS,await readFile('src/sheet.css','utf8')].join('\n'));
 await cp('assets/img/cargo.webp',dir+'/assets/img/cargo.webp');
 for(const name of ['assembly','welding','cutting']){
  await cp('src/production/hd/'+name+'.webp',dir+'/assets/img/hd-'+name+'.webp');
 }
 const pages={index:interactive[key][0],catalog:'Каталог техники',about:'Завод в Бобруйске',...Object.fromEntries(products.map(m=>[m.key,m.label]))};
 for(const [page,title] of Object.entries(pages)){
  await writeFile(dir+'/'+page+'.html',`<!doctype html>
<html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ZubrTrail</title>
<link rel="icon" href="assets/favicon.svg">
<link rel="preload" href="assets/fonts/Oswald_700Bold.woff" as="font" type="font/woff" crossorigin>
${motionHead}<link rel="stylesheet" href="assets/site.css?v=15"><script src="assets/site.js?v=15" defer></script></head>
<body data-version="${key}" data-start="${number}" data-page="${page}">${motionLayers}
<div id="site"></div><dialog id="modal" aria-labelledby="modalHeading"></dialog>
<div id="print"></div><div role="status" id="notice"></div>
<noscript>Для подбора техники включите JavaScript. Отдел продаж <a href="tel:+375296520045">+375 29 652-00-45</a>.</noscript>
</body></html>`);
 }
 console.log(dir,Object.keys(pages).length,'pages');
}
