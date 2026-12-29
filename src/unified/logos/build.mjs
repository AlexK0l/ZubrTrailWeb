import {shadows} from './monolit/studio.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {wordmark,icon} from '../shared.mjs';
import {drawing} from '../blueprint.mjs';
import {renderMotionLayers} from '../../motion/shared.mjs';

export const marks=[
 {id:'hebrew',title:'Hebrew',width:1773},
 {id:'monolit',title:'Monolit · Roboto Slab',width:1772}
];
const asset=name=>readFile(new URL(name,import.meta.url));
const sum=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16);
const sharedPaths=html=>html.replace(/((?:src|href)=")(?=media\/|fonts\/|style\.css\?|motion\.css\?|power-motion\.js\?)/g,'$1../');
const markImage=(src,width,alt='ZUBRtrail')=>`<img src="${src}" width="${width}" height="1450" alt="${alt}" fetchpriority="high">`;
function comparison(variants,cssVersion){
 return `<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Два логотипа ZUBRtrail · Сравнение</title><meta name="robots" content="noindex,follow">
<link rel="icon" href="../favicon.svg"><link rel="preload" href="../fonts/RobotoSlab.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="compare.css?v=${cssVersion}"></head>
<body><header><div class="bar"><a href="../index.html"><img src="../logo.svg" width="183" height="45" alt="ZUBRtrail"></a>
<a href="../index.html">Основной сайт ↗</a></div></header>
<main><div class="kicker">ZUBRtrail</div><h1>Два варианта логотипа</h1>
<div class="pair">${variants.map(({id,title,width,version},i)=>`<article>
<a class="mark" href="../${id}/index.html" aria-label="Открыть сайт · ${title}">${markImage('../'+id+'/logo.webp?v='+version,width,'ZUBRtrail · '+title)}</a>
<div class="details"><span class="num">0${i+1}</span><h2>${title}</h2></div>
<div class="links"><a class="open" href="../${id}/index.html" aria-label="Открыть сайт · ${title}">Открыть сайт ${icon('arrow')}</a>
<a href="../${id}/catalog.html" aria-label="Каталог · ${title}">Каталог техники</a></div></article>`).join('')}</div>
<a class="other" href="../index.html">Сайт с исходным логотипом →</a></main></body></html>`;
}

async function monolitTypography(dir){
 const file='Merriweather-Regular.woff2',license='Merriweather-OFL.txt';
 const [font,notice,rules]=await Promise.all([file,license,'type.css'].map(name=>asset('monolit/'+name)));
 const fonts=join(dir,'fonts');
 await mkdir(fonts,{recursive:true});
 await writeFile(join(fonts,file),font);
 await writeFile(join(fonts,license),notice);
 const url=`fonts/${file}?v=${sum(font)}`;
 const css=src=>`@font-face{font-family:Merriweather;src:url("${src}") format("woff2");font-weight:400;font-display:swap}\n${rules}`;
 return {
  web:css(url),
  print:`/* ${notice} */\n`+css('data:font/woff2;base64,'+font.toString('base64')),
  preload:`<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`
 };
}

// The foreground, the blurred margins and the social preview use the same file.
async function prepareBanner(dir,id,base,style){
 const views=['harvest','rear','front','road','assembly-red'];
 const urls=new Map();
 await mkdir(join(dir,'banner'),{recursive:true});
 for(const name of [...views.map(view=>'zt500-'+view+'.avif'),'decal.webp']){
  const bytes=await asset(id+'/'+name);
  await writeFile(join(dir,'banner',name),bytes);
  urls.set(name,'banner/'+name+'?v='+sum(bytes));
 }
 let css=style.toString();
 if(id==='monolit')css+='\n'+shadows+'\n'+await asset('monolit/photos.css');
 for(const view of views.slice(0,4)){
  css+=`\n.slide[data-view="${view}"]::before{background-image:url("${urls.get('zt500-'+view+'.avif')}")}`;
 }
 await writeFile(join(dir,'versions.css'),css);
 const original=drawing(),branded=drawing(urls.get('decal.webp'),id==='monolit');
 const preview=new URL('media/',base).href;
 const apply=html=>html
  .replace(original,()=>branded)
  .replace(/\.\.\/media\/(zt500-[\w-]+\.avif)\?v=[a-f0-9]+/g,(src,file)=>urls.get(file)||src)
  .replace(/<meta property="og:image" content="([^"]+)">/g,(tag,src)=>{
   if(!src.startsWith(preview))return tag;
   const url=urls.get(src.slice(preview.length).split('?')[0]);
   return url?tag.replace(src,new URL(id+'/'+url,base).href):tag;
  });
 return {apply,cssVersion:sum(css)};
}

export async function buildLogoVersions(out,editions,models,base){
 // Both editions share the media directory, motion engine and base styles.
 // Application links stay relative to each edition, including in browser-rendered cards.
 const [style,compare,shared]=await Promise.all([
  asset('versions.css'),asset('compare.css'),readFile(join(out,'shared.js'),'utf8')
 ]);
 const variants=await Promise.all(marks.map(async mark=>{
  const data=await asset(mark.id+'.webp');
  return {...mark,data,version:sum(data)};
 }));
 const gallery=join(out,'logos');
 await mkdir(gallery,{recursive:true});
 await writeFile(join(gallery,'compare.css'),compare);
 await writeFile(join(gallery,'index.html'),comparison(variants,sum(compare)));
 const switchPage=`
const otherMark=document.querySelector('[data-other-mark]');
if(otherMark){
 const slides=[...document.querySelectorAll('.motion-hero .slide')];
 const keepSelection=()=>{
  const query=new URLSearchParams(location.search);
  const index=slides.findIndex(s=>!s.hidden);
  if(index>0||index===0&&query.has('slide'))query.set('slide',index+1);
  otherMark.search=query;
  otherMark.hash=location.hash;
 };
 slides.forEach(s=>s.addEventListener('slideenter',keepSelection));
 keepSelection();
 otherMark.addEventListener('pointerdown',keepSelection);
 otherMark.addEventListener('click',keepSelection);
 otherMark.addEventListener('focus',keepSelection);
}
`;
 for(const {id,title,width,data,version} of variants){
  const {htmlPages,app,catalog}=editions[id];
  const dir=join(out,id);
  const other=variants.find(m=>m.id!==id);
  await mkdir(join(dir,'specs'),{recursive:true});
  // Apply the same type rules to Monolit pages and their standalone specifications.
  const typography=id==='monolit'?await monolitTypography(dir):{web:'',print:'',preload:''};
  const banner=await prepareBanner(dir,id,base,style.toString()+typography.web);
  const save=(file,contents)=>writeFile(join(dir,file),contents);
  const logo='logo.webp?v='+version;
  const brand=markImage(logo,width);
  const wipe=renderMotionLayers(markImage(logo,width,''));
  await save('logo.webp',data);
  // Keep the same Monolit covers when filtering, comparing and switching variants.
  if(id==='monolit')await save('catalog.js',catalog);
  const client=(id==='monolit'?app:app.replace("'./catalog.js?", "'../catalog.js?"))+switchPage;
  const clientVersion=sum(client);
  await save('app.js',client);
  await save('shared.js',sharedPaths(shared));
  for(const [file,source] of htmlPages){
   const links=`<nav class="mark-nav" aria-label="Варианты логотипа"><b>${title}</b>
    <a class="switch-mark" href="../${other.id}/${file}" data-other-mark>${other.title} ${icon('arrow')}</a>
    <a href="../logos/index.html">Сравнить логотипы</a></nav>`;
   const html=banner.apply(sharedPaths(source))
    .replace(/src="app\.js\?v=[a-f0-9]+"/,`src="app.js?v=${clientVersion}"`)
    .replace(renderMotionLayers(wordmark),wipe)
    .replace(/<img src="logo(?:-outline)?\.svg[^"]*"[^>]*>/g,brand)
    .replace('<link rel="icon" href="favicon.svg">',`<link rel="icon" type="image/webp" href="${logo}">`)
    .replace('</head>',`${typography.preload}<link rel="stylesheet" href="versions.css?v=${banner.cssVersion}"></head>`)
    .replace('</title>',` · ${title}</title>`)
    .replace('<div class="legal">',links+'<div class="legal">')
    .replaceAll(new URL('logo.svg',base).href,new URL(id+'/logo.webp',base).href);
   if(html.split('src="'+logo+'"').length!==4||!html.includes('data-other-mark'))throw Error('Проверьте логотипы '+id+'/'+file);
   await save(file,html);
  }
  // Downloaded specs retain both the drawing and the original mark off-line.
  const printLogo=markImage('data:image/webp;base64,'+data.toString('base64'),width);
  for(const {key} of models){
   const file='specs/'+key+'.html';
   const spec=await readFile(join(out,file),'utf8');
   await save(file,spec
    .replace('</style>',()=>typography.print+'h1{display:flex;align-items:center;gap:14px}h1 img{width:102px;height:auto}</style>')
    .replace('<h1>'+wordmark,'<h1>'+printLogo));
  }
 }
 console.log('Logo editions:',marks.map(m=>m.title).join(', '));
}
