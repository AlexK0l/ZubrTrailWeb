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
// Use the same four-glyph Inter Black subset on the site and in printable specs.
const brandFont='Inter_900Black-ZUBR';
const brandCSS=prefix=>`@font-face{font-family:ZubrBlack;src:url(${prefix}fonts/${brandFont}.woff) format("woff");font-weight:900;font-display:swap}
.zt-name>b{font-family:ZubrBlack,Inter,Arial,sans-serif;font-weight:900}`;
const dirs=['src/unified/media','src/photos','src/production/hd','assets/img','src/dimensions'];
function assetPath(name){
 if(!/^[\w.-]+\.(?:webp|jpe?g|png|avif|mp4|webm)$/i.test(name))throw Error('Некорректное имя файла '+name);
 const dir=dirs.find(p=>existsSync(join(root,p,name)));
 if(!dir)throw Error('Не найдено изображение '+name);
 return dir+'/'+name;
}
export async function build({out=join(root,'dist/motion/site'),base=process.env.ZT_BASE||demo,settings=config}={}){
 const c=structuredClone(settings),d=prepare(c);
 const motionLayers=renderMotionLayers(wordmark);
 const all=pages(d);
 const map=all.map(a=>[a.file,a.title]);
 const client={families:d.families,models:d.models,groups:d.groups,company:d.company,lease:d.lease,map};
 const catalog='export default '+JSON.stringify(client)+';';
 const [app,shared]=await Promise.all(['app.js','shared.mjs'].map(file=>readFile(join(src,file),'utf8')));
 const rev=createHash('sha256').update(catalog).update(app).update(shared).digest('hex').slice(0,16);
 // Keep the photo, its blurred background and the social preview on the same revision.
 const slideURLs=new Map();
 for(const image of new Set([...d.slides.map(s=>s.image),'yard.webp'])){
  const bytes=await readFile(join(root,assetPath(image)));
  const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  slideURLs.set('media/'+image,'media/'+image+'?v='+hash);
 }
 const versionSlides=text=>text.replace(/media\/[\w.-]+(?=")/g,url=>slideURLs.get(url)||url);
 const motionCSS=powerCSS+'\n'+brandCSS('')+'\n'+versionSlides(await readFile(join(src,'motion.css'),'utf8'));
 const motionRev=createHash('sha256').update(motionCSS).update(powerJS).digest('hex').slice(0,16);
 const [header,footer]=frame(d,motionRev);
 const address=file=>new URL(file==='index.html'?'./':file,base).href;
 const files=new Set(),titles=new Set(),descriptions=new Set();
 const organization={'@type':'Organization',name:c.company.name,brand:'ZUBRtrail',telephone:c.company.phone,email:c.company.email,url:base,logo:address('logo.svg')};
 const htmlPages=[];
 for(const a of all){
  const {file,title,description,body,landing,family:f}=a;
  const seo=c.seo[file]||{},caption=seo.title||title+' — ZUBRtrail',desc=seo.description||description;
  if(!/^[a-z0-9-]+\.html$/.test(file)||files.has(file)||titles.has(caption)||descriptions.has(desc))throw Error('Повторяется адрес, заголовок или описание '+file);
  files.add(file);titles.add(caption);descriptions.add(desc);
  const items=[['Главная','index.html']];
  if(a.parent)items.push([a.parent==='catalog'?'Каталог':'Материалы',a.parent+'.html']);
  items.push([title,file]);
  const crumbs=items.map(([t,path],i)=>i===items.length-1?`<span>${brandText(t)}</span>`:`<a href="${path}">${t}</a> / `).join('');
  const schema=[organization,{'@type':a.article?'Article':file==='catalog.html'||a.parent==='catalog'&&!f?'CollectionPage':'WebPage',name:caption,headline:title,description:desc,url:address(file)}];
  if(!landing)schema.push({'@type':'BreadcrumbList',itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:address(url)}))});
  const image=address('media/'+(a.cover||f?.main.photos[0]||c.slides[0].image));
  if(f)schema.push({'@type':'ProductGroup',name:'ZUBRtrail '+f.id,description:f.description,image,brand:{'@type':'Brand',name:'ZUBRtrail'},productGroupID:f.id,manufacturer:organization,hasVariant:d.models.filter(m=>m.id===f.id).map(m=>({'@type':'Product',name:'ZUBRtrail '+m.id+' '+m.name,sku:m.key,url:address(file)+'?edition='+m.key,image:address('media/'+m.photos[0])}))});
  const json=JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c');
  const html=`<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111214">
<title>${e(caption)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${e(address(file))}">
<meta property="og:title" content="${e(caption)}"><meta property="og:image" content="${e(image)}"><meta property="og:description" content="${e(desc)}">
${base===demo||['compare.html','privacy.html'].includes(file)?'<meta name="robots" content="noindex,follow">':''}
<link rel="icon" href="favicon.svg"><link rel="preload" href="fonts/Oswald_700Bold.woff" as="font" type="font/woff" crossorigin>
${motionHead}<link rel="stylesheet" href="style.css?v=3"><link rel="stylesheet" href="motion.css?v=${motionRev}">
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
 await rm(out,{recursive:true,force:true});
 for(const sub of ['media','specs','fonts'])await mkdir(join(out,sub),{recursive:true});
 const save=(file,data)=>writeFile(join(out,file),data);
 const copy=(file,name)=>cp(join(root,file),join(out,name));
 await brandAssets(out,{inlineName:true});
 for(const font of ['Inter_400Regular','Inter_700Bold',brandFont,'Oswald_700Bold'])await copy('assets/fonts/'+font+'.woff','fonts/'+font+'.woff');
 await copy('assets/fonts/inter-OFL.txt','fonts/inter-OFL.txt');
 await save('shared.js',shared);
 await copy('src/unified/style.css','style.css');
 await save('motion.css',motionCSS);
 await save('power-motion.js',powerJS);
 await save('app.js',app.replace("'./shared.mjs'",`'./shared.js?v=${rev}'`).replace("'./catalog.js'",`'./catalog.js?v=${rev}'`));
 const assets=new Set(['hero.webp','road.webp','cargo.webp',frameWelding,'assembly.webp','steel-frame.avif','cutting.webp','yard.webp','axle.webp',...archivePhotos.map(p=>p.file),...d.models.flatMap(m=>[...m.photos,m.drawing]),...d.slides.map(s=>s.image),...d.families.map(f=>f.video).filter(v=>v&&/^[\w.-]+\.(mp4|webm)$/i.test(v)),...d.shipments.map(s=>s.image),...[...d.promotions,...d.articles].map(a=>a.image).filter(i=>!d.families.some(f=>f.id===i))].filter(Boolean));
 for(const name of assets)await copy(assetPath(name),'media/'+name);
 for(const m of d.models){
  let drawing='';
  if(m.drawing){const bytes=await readFile(join(out,'media',m.drawing));drawing=`<img width="100%" alt="Чертёж" src="data:image/${m.drawing.split('.').at(-1)};base64,${bytes.toString('base64')}">`}
  await save('specs/'+m.key+'.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ZUBRtrail ${e(m.id)} · ${e(m.name)}</title><style>body{max-width:900px;margin:2em auto;padding:0 12px;font:15px/1.5 Arial}.zt-name{font-weight:400;white-space:nowrap}${brandCSS('../')}h1{border-left:6px solid #C80F2E;padding-left:12px}dl div{display:grid;grid-template-columns:45% 55%;border-top:1px solid #ddd;padding:5px}dd{margin:0;font-weight:bolder}img{break-inside:avoid}@media print{body{font-size:10pt}}</style><h1>${wordmark} ${e(m.id)}</h1><h2>${e(m.name)}</h2><p>${origin(m)}</p>${warning(m)}<dl>${specRows(m)}</dl>${drawing}<p>${e(c.company.name)} · ${e(c.company.phone)} · ${e(c.company.email)}</p></html>`);
 }
 for(const [file,html] of htmlPages)await save(file,html);
 await save('catalog.js',catalog);
 await save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+address('sitemap.xml')+'\n');
 await save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+map.filter(([f])=>!['compare.html','privacy.html'].includes(f)).map(([f])=>'<url><loc>'+e(address(f))+'</loc></url>').join('')+'</urlset>');
 if(base===demo)await buildLogoVersions(out,htmlPages,d.models,base);
 console.log('ZUBRtrail',all.length,'pages',d.models.length,'specs',assets.size,'local assets');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await build();
