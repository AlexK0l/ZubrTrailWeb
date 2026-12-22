import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {products,allVariants as variants,interactive,slug,page} from './src/data.mjs';
import {html,tabs} from './src/layout.mjs';
import {homes,gallery} from './src/home.mjs';
import {sections,product} from './src/pages.mjs';
import * as pro from './src/pro/views.mjs';
import * as works from './src/works/views.mjs';
import {factory} from './src/factory/views.mjs';
import {tradeName} from './src/products.mjs';
import {plantImage,production} from './src/production.mjs';
import {makeLivery} from './src/brand/plates.mjs';
import {brandAssets} from './src/brand/assets.mjs';
import {buildInteractive} from './src/interactive/build.mjs';
import {powerJS,powerCSS,editionCSS} from './src/motion/shared.mjs';
import * as motion from './src/motion/views.mjs';
const designs={drive:{},pro,works,...factory,motion};

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const target=process.argv[2];
if(target && !Object.hasOwn(variants,target))throw Error('Unknown variant '+target);
const builds=target?[target]:Object.keys(variants);
const titles={compare:'Сравнение моделей',request:'Запрос на завод',select:'Подбор техники',catalog:'Каталог техники'};
const js=`'use strict';\nconst modelIds=${JSON.stringify(products.map(slug))};\n`+
  await readFile('src/logic.js','utf8')+'\n'+await readFile('src/site.js','utf8');
if(!target)await rm('dist',{recursive:true,force:true});
async function album(folder){
  await cp('src/photos',folder,{recursive:true});
  await makeLivery(folder);
  await cp('src/dimensions',folder+'/drawings',{recursive:true});
}
if(!target)await album('dist/photos');
for(const v of builds){
  const dir='dist/'+v;
  if(target)await rm(dir,{recursive:true,force:true});
  await mkdir(dir,{recursive:true});
  if(target)await album(dir+'/photos');
  await cp('assets',dir+'/assets',{recursive:true,filter:path=>!path.endsWith('.webp')});
  await brandAssets(dir+'/assets');
  if(interactive[v]){
    await buildInteractive(dir,v,!!target);
    continue;
  }
  if(v==='motion')for(const banner of ['hero','road'])await cp('assets/img/'+banner+'.webp',dir+'/assets/img/'+banner+'.webp');
  const design=designs[v];
  const extra=async ext=>{
    const list=factory[v]?['works/theme','factory/base','factory/'+v]:v==='drive'?[]:[v+'/theme'];
    const chunks=await Promise.all(list.map(path=>readFile('src/'+path+'.'+ext,'utf8')));
    return chunks.join('\n');
  };
  await writeFile(dir+'/assets/site.js',js+'\n'+await extra('js')+'\n'+powerJS);
  await writeFile(dir+'/assets/site.css',await readFile('src/site.css','utf8')+'\n'+await extra('css')+'\n'+await readFile('src/catalog.css','utf8')+'\n'+await readFile('src/equipment.css','utf8')+'\n'+await readFile('src/revision.css','utf8')+'\n'+await readFile('src/sheet.css','utf8')+'\n'+powerCSS+(v==='motion'?'':'\n'+editionCSS));
  const images=new Set();
  const write=(file,title,body,desc)=>{
    const output=html(v,file,title,target?body.replaceAll('../photos/','photos/'):body,design.shell,desc);
    for(const role of Object.keys(production))if(output.includes(plantImage(role)))images.add(role);
    return writeFile(dir+'/'+file,output);
  };
  await write('index.html','Прицепы и полуприцепы из Беларуси',(design.home??homes[v])());
  for(const [name,render] of Object.entries(sections)){
    await write(name+'.html',titles[name]??tabs[name][0],(design[name]??render)(v));
  }
  for(const m of products)await write(page(m),m.id+' · '+m.name,(design.product??product)(m,v),m.about);
  // Former demo links remain usable without presenting discontinued listings as current.
  for(const [code,original] of [['sat183','SAT183'],['sat330','SAT330'],['sat135v','SAT135В']]){
    const id=tradeName(original);
    await write(code+'.html',id+' · Каталог',`<section class="wrap section unavailable"><h1>${id}</h1>
    <p>Этой модели сейчас нет в каталоге завода. Уточнить возможность поставки можно в отделе продаж.</p>
    <div class="actions"><a class="btn black" href="catalog.html">Открыть каталог</a><a class="btn outline" href="contacts.html">Связаться с заводом</a></div></section>`);
  }
  for(const role of images)await cp('src/production/hd/'+production[role].file,dir+'/'+plantImage(role));
  console.log(dir,4+Object.keys(sections).length+products.length,'pages');
}
if(!target)await writeFile('dist/index.html',gallery());

if(!target){
 const {build}=await import('./src/unified/build.mjs');
 await build();
}
