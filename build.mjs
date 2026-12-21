import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {products,variants,slug,page} from './src/data.mjs';
import {html,tabs} from './src/layout.mjs';
import {homes,gallery} from './src/home.mjs';
import {sections,product} from './src/pages.mjs';
import * as pro from './src/pro/views.mjs';
import * as works from './src/works/views.mjs';
import {factory} from './src/factory/views.mjs';
import {brandAssets} from './src/brand/assets.mjs';
const designs={drive:{},pro,works,...factory};

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const target=process.argv[2];
if(target && !Object.hasOwn(variants,target))throw Error('Unknown variant '+target);
const builds=target?[target]:Object.keys(variants);
const titles={compare:'Сравнение моделей',request:'Запрос на завод',select:'Подбор техники',catalog:'Каталог техники'};
const js=`'use strict';\nconst modelIds=${JSON.stringify(products.map(slug))};\n`+
  await readFile('src/logic.js','utf8')+'\n'+await readFile('src/site.js','utf8');
if(!target)await rm('dist',{recursive:true,force:true});
for(const v of builds){
  const dir='dist/'+v;
  if(target)await rm(dir,{recursive:true,force:true});
  await mkdir(dir,{recursive:true});
  await cp('assets',dir+'/assets',{recursive:true});
  await brandAssets(dir+'/assets');
  const design=designs[v];
  const extra=async ext=>{
    const list=factory[v]?['works/theme','factory/base','factory/'+v]:v==='drive'?[]:[v+'/theme'];
    const chunks=await Promise.all(list.map(path=>readFile('src/'+path+'.'+ext,'utf8')));
    return chunks.join('\n');
  };
  await writeFile(dir+'/assets/site.js',js+'\n'+await extra('js'));
  await writeFile(dir+'/assets/site.css',await readFile('src/site.css','utf8')+'\n'+await extra('css')+'\n'+await readFile('src/catalog.css','utf8'));
  if(v==='works'||factory[v])for(const image of ['road.webp','design.webp'])await cp('src/works/'+image,dir+'/assets/img/'+image);
  for(const image of design.images??[])await cp('src/factory/'+image+'.webp',dir+'/assets/img/'+image+'.webp');
  const write=(file,title,body,desc)=>writeFile(dir+'/'+file,html(v,file,title,body,design.shell,desc));
  await write('index.html','Прицепы и полуприцепы из Беларуси',(design.home??homes[v])());
  for(const [name,render] of Object.entries(sections)){
    await write(name+'.html',titles[name]??tabs[name][0],(design[name]??render)(v));
  }
  for(const m of products)await write(page(m),m.id+' · '+m.name,(design.product??product)(m,v),m.about);
  console.log(dir,1+Object.keys(sections).length+products.length,'pages');
}
if(!target)await writeFile('dist/index.html',gallery());
