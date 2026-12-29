import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {brandAssets} from '../brand/assets.mjs';
import {motionHead,renderMotionLayers,powerCSS,powerJS} from '../motion/shared.mjs';
import {config,prepare} from './data.mjs';
import {archivePhotos} from './history.mjs';
import {buildLogoVersions} from './logos/build.mjs';
import {pages,frame} from './pages.mjs';
import {e,wordmark,brandText,specRows,warning,origin,catalogUrl,frameWelding} from './shared.mjs';
const src=fileURLToPath(new URL('.',import.meta.url)),root=resolve(src,'../..');
export const demo='https://alexk0l.github.io/ZubrTrailWeb/motion/site/';
const typeface='fonts/RobotoSlab.woff2';
const license='fonts/RobotoSlab-LICENSE.txt';
const dirs=['src/unified/media','src/photos','src/production/hd','assets/img','src/dimensions'];
function assetPath(name){
 if(!/^[\w.-]+\.(?:webp|jpe?g|png|avif|mp4|webm)$/i.test(name))throw Error('Некорректное имя файла '+name);
 const dir=dirs.find(p=>existsSync(join(root,p,name)));
 if(!dir)throw Error('Не найдено изображение '+name);
 return dir+'/'+name;
}
function renderEdition(d,{base,address,app,shared,motionRev,styleRev,versionSlides},preview=d.slides[0].image){
 const motionLayers=renderMotionLayers(wordmark);
 const all=pages(d);
 const map=all.map(a=>[a.file,a.title]);
 const client={families:d.families,models:d.models,groups:d.groups,company:d.company,lease:d.lease,map};
 const catalog='export default '+JSON.stringify(client)+';';
 const rev=createHash('sha256').update(catalog).update(app).update(shared).digest('hex').slice(0,16);
 const [header,footer]=frame(d,motionRev);
 const files=new Set(),titles=new Set(),descriptions=new Set();
 const organization={'@type':'Organization',name:d.company.name,brand:'ZUBRtrail',telephone:d.company.phone,email:d.company.email,url:base,logo:address('logo.svg')};
 const htmlPages=[];
 for(const a of all){
  const {file,title,description,body,landing,family:f}=a;
  const seo=d.seo[file]||{},caption=seo.title||title+' — ZUBRtrail',desc=seo.description||description;
  if(!/^[a-z0-9-]+\.html$/.test(file)||files.has(file)||titles.has(caption)||descriptions.has(desc))throw Error('Повторяется адрес, заголовок или описание '+file);
  files.add(file);titles.add(caption);descriptions.add(desc);
  const items=[['Главная','index.html']];
  if(a.parent)items.push([a.parent==='catalog'?'Каталог':'Материалы',a.parent+'.html']);
  items.push([title,file]);
  const crumbs=items.map(([t,path],i)=>i===items.length-1?`<span>${brandText(t)}</span>`:`<a href="${path}">${t}</a> / `).join('');
  const schema=[organization,{'@type':a.article?'Article':file==='catalog.html'||a.parent==='catalog'&&!f?'CollectionPage':'WebPage',name:caption,headline:title,description:desc,url:address(file)}];
  if(!landing)schema.push({'@type':'BreadcrumbList',itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:address(url)}))});
  const image=address('media/'+(a.cover||f?.main.photos[0]||(landing?d.slides[0].image:preview)));
  if(f)schema.push({'@type':'ProductGroup',name:'ZUBRtrail '+f.id,description:f.description,image,brand:{'@type':'Brand',name:'ZUBRtrail'},productGroupID:f.id,manufacturer:organization,hasVariant:d.models.filter(m=>m.id===f.id).map(m=>({'@type':'Product',name:'ZUBRtrail '+m.id+' '+m.name,sku:m.key,url:address(file)+'?edition='+m.key,image:address('media/'+m.photos[0])}))});
  const json=JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c');
  const html=`<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111214">
<title>${e(caption)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${e(address(file))}">
<meta property="og:title" content="${e(caption)}"><meta property="og:image" content="${e(image)}"><meta property="og:description" content="${e(desc)}">
${base===demo||['compare.html','privacy.html'].includes(file)?'<meta name="robots" content="noindex,follow">':''}
<link rel="icon" href="favicon.svg"><link rel="preload" href="${typeface}" as="font" type="font/woff2" crossorigin>
${motionHead}<link rel="stylesheet" href="style.css?v=${styleRev}"><link rel="stylesheet" href="motion.css?v=${motionRev}">
<script type="application/ld+json">${json}</script><script defer src="power-motion.js?v=${motionRev}"></script><script type="module" src="app.js?v=${rev}"></script>
</head><body class="motion unified ${landing?'home':'inner'}" data-version="motion">${motionLayers}${header}<main id="main">${landing?body:`<div class="wrap inside"><nav class="crumbs" aria-label="Хлебные крошки">${crumbs}</nav>${f||a.ownHeading?'':`<h1>${brandText(title)}</h1>`}${body}</div>`}</main>${footer}</body></html>`;
  if((html.match(/<h1>/g)||[]).length!==1||/undefined|href="(?:javascript:|data:|\/\/)/i.test(html))throw Error('Проверьте страницу '+file);
  // Leave canonical URLs and the sitemap unversioned. GET forms need a hidden field.
  const linked=html.replace(/href="([^"]+\.html)([?"])/g,(match,path,end)=>{
   const target=catalogUrl(path,rev);
   return target===path?match:'href="'+target+(end==='?'?'&amp;':end);
  }).replace(/<form action="catalog\.html"[^>]*>/g,`$&<input type="hidden" name="v" value="${rev}">`);
  htmlPages.push([file,versionSlides(linked)]);
 }
 for(const [file,html] of htmlPages)for(const [,href] of html.matchAll(/href="([^"#?]+\.html)/g)){
  if(!href.includes('/')&&!files.has(href))throw Error(file+' → '+href);
 }
 return {htmlPages,map,catalog,app:app.replace("'./shared.mjs'",`'./shared.js?v=${rev}'`).replace("'./catalog.js'",`'./catalog.js?v=${rev}'`)};
}
export async function build({out=join(root,'dist/motion/site'),base=process.env.ZT_BASE||demo,settings=config}={}){
 const d=prepare(structuredClone(settings));
 const monolit=base===demo?prepare(structuredClone(settings),{brandedPhotos:false}):null;
 // Keep editorial photos separate from the transparent series covers.
 if(monolit){
  monolit.factoryPhotos=new Map(monolit.families.map(f=>[f.id,f.main.photos[0]]));
  for(const model of monolit.models){
   if(['500','510','515'].includes(model.id))model.photos.unshift('monolit-'+model.id+'.webp');
  }
 }
 const [app,shared]=await Promise.all(['app.js','shared.mjs'].map(file=>readFile(join(src,file),'utf8')));
 // Keep the photo, its blurred background and the social preview on the same revision.
 const slideURLs=new Map();
 for(const image of new Set([...d.slides.map(s=>s.image),'yard.webp'])){
  const bytes=await readFile(join(root,assetPath(image)));
  const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  slideURLs.set('media/'+image,'media/'+image+'?v='+hash);
 }
 const versionSlides=text=>text.replace(/media\/[\w.-]+(?=")/g,url=>slideURLs.get(url)||url);
 const style=await readFile(join(src,'style.css'),'utf8');
 const styleRev=createHash('sha256').update(style).digest('hex').slice(0,16);
 const motionCSS=powerCSS+'\n'+versionSlides(await readFile(join(src,'motion.css'),'utf8'));
 const motionRev=createHash('sha256').update(motionCSS).update(powerJS).digest('hex').slice(0,16);
 const address=file=>new URL(file==='index.html'?'./':file,base).href;
 const options={base,address,app,shared,motionRev,styleRev,versionSlides};
 const main=renderEdition(d,options);
 const {htmlPages,map,catalog}=main;
 await rm(out,{recursive:true,force:true});
 for(const sub of ['media','specs','fonts'])await mkdir(join(out,sub),{recursive:true});
 const save=(file,data)=>writeFile(join(out,file),data);
 const copy=(file,name)=>cp(join(root,file),join(out,name));
 await brandAssets(out,{inlineName:true});
 const font=await readFile(join(src,typeface));
 const notice=await readFile(join(src,license),'utf8');
 await save(typeface,font);
 await save(license,notice);
 // The HTML specifications are also downloaded and opened without the website.
 const printFont=`@font-face{font-family:"Roboto Slab";src:url(data:font/woff2;base64,${font.toString('base64')}) format("woff2");font-weight:100 900;font-display:swap}`;
 await save('shared.js',shared);
 await save('style.css',style);
 await save('motion.css',motionCSS);
 await save('power-motion.js',powerJS);
 await save('app.js',main.app);
 const assets=new Set(['hero.webp','road.webp','cargo.webp',frameWelding,'assembly.webp','steel-frame.avif','cutting.webp','yard.webp','axle.webp',...archivePhotos.map(p=>p.file),...d.models.flatMap(m=>[...m.photos,m.drawing]),...d.slides.map(s=>s.image),...d.families.map(f=>f.video).filter(v=>v&&/^[\w.-]+\.(mp4|webm)$/i.test(v)),...d.shipments.map(s=>s.image),...[...d.promotions,...d.articles].map(a=>a.image).filter(i=>!d.families.some(f=>f.id===i))].filter(Boolean));
 // The shared media directory contains each original only once, including detail shots.
 for(const m of monolit?.models||[])for(const photo of m.photos)assets.add(photo);
 for(const name of assets)await copy(assetPath(name),'media/'+name);
 for(const m of d.models){
  let drawing='';
  if(m.drawing){const bytes=await readFile(join(out,'media',m.drawing));drawing=`<img width="100%" alt="Чертёж" src="data:image/${m.drawing.split('.').at(-1)};base64,${bytes.toString('base64')}">`}
  await save('specs/'+m.key+'.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ZUBRtrail ${e(m.id)} · ${e(m.name)}</title><!-- ${notice} --><style>${printFont}body{max-width:900px;margin:2em auto;padding:0 12px;font:15px/1.5 "Roboto Slab",Georgia,serif;overflow-wrap:anywhere}.zt-name{font-weight:400;white-space:nowrap}.zt-name>b{font-weight:900}h1{border-left:6px solid #C80F2E;padding-left:12px}dl div{display:grid;grid-template-columns:45% 55%;border-top:1px solid #ddd;padding:5px}dd{margin:0;font-weight:bolder}img{break-inside:avoid}@media(max-width:450px){h1{font-size:clamp(20px,6.6vw,27px)}h2{font-size:19px}}@media print{body{font-size:10pt}}</style><h1>${wordmark} ${e(m.id)}</h1><h2>${e(m.name)}</h2><p>${origin(m)}</p>${warning(m)}<dl>${specRows(m)}</dl>${drawing}<p>${e(d.company.name)} · ${e(d.company.phone)} · ${e(d.company.email)}</p></html>`);
 }
 for(const [file,html] of htmlPages)await save(file,html);
 await save('catalog.js',catalog);
 await save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+address('sitemap.xml')+'\n');
 await save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+map.filter(([f])=>!['compare.html','privacy.html'].includes(f)).map(([f])=>'<url><loc>'+e(address(f))+'</loc></url>').join('')+'</urlset>');
 // Reserve the branded hero preview for the home page in Monolit.
 if(monolit)await buildLogoVersions(out,{hebrew:main,monolit:renderEdition(monolit,options,'yard.webp')},d.models,base);
 console.log('ZUBRtrail',htmlPages.length,'pages',d.models.length,'specs',assets.size,'local assets');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await build();
