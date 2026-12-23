import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {wordmark,icon} from '../shared.mjs';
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
<link rel="icon" href="../favicon.svg"><link rel="stylesheet" href="compare.css?v=${cssVersion}"></head>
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

export async function buildLogoVersions(out,htmlPages,models,base){
 // Share the product data, photographs, fonts, motion engine and base styles.
 // Application links stay relative to each edition, including in browser-rendered cards.
 const [style,compare,app,shared]=await Promise.all([
  asset('versions.css'),asset('compare.css'),readFile(join(out,'app.js'),'utf8'),readFile(join(out,'shared.js'),'utf8')
 ]);
 const cssVersion=sum(style);
 const variants=await Promise.all(marks.map(async mark=>{
  const data=await asset(mark.id+'.webp');
  return {...mark,data,version:sum(data)};
 }));
 const gallery=join(out,'logos');
 await mkdir(gallery,{recursive:true});
 await writeFile(join(gallery,'versions.css'),style);
 await writeFile(join(gallery,'compare.css'),compare);
 await writeFile(join(gallery,'index.html'),comparison(variants,sum(compare)));
 const switchPage=`
const otherMark=document.querySelector('[data-other-mark]');
if(otherMark){
 const keepSelection=()=>{otherMark.search=location.search;otherMark.hash=location.hash};
 keepSelection();
 otherMark.addEventListener('pointerdown',keepSelection);
 otherMark.addEventListener('click',keepSelection);
 otherMark.addEventListener('focus',keepSelection);
}
`;
 for(const {id,title,width,data,version} of variants){
  const dir=join(out,id);
  const other=variants.find(m=>m.id!==id);
  await mkdir(join(dir,'specs'),{recursive:true});
  const save=(file,contents)=>writeFile(join(dir,file),contents);
  const logo='logo.webp?v='+version;
  const brand=markImage(logo,width);
  const wipe=renderMotionLayers(markImage(logo,width,''));
  await save('logo.webp',data);
  await save('app.js',app.replace("'./catalog.js?", "'../catalog.js?")+switchPage);
  await save('shared.js',sharedPaths(shared));
  for(const [file,source] of htmlPages){
   const links=`<nav class="mark-nav" aria-label="Варианты логотипа"><b>${title}</b>
    <a class="switch-mark" href="../${other.id}/${file}" data-other-mark>${other.title} ${icon('arrow')}</a>
    <a href="../logos/index.html">Сравнить логотипы</a></nav>`;
   const html=sharedPaths(source)
    .replace(renderMotionLayers(wordmark),wipe)
    .replace(/<img src="logo(?:-outline)?\.svg[^"]*"[^>]*>/g,brand)
    .replace('<link rel="icon" href="favicon.svg">',`<link rel="icon" type="image/webp" href="${logo}">`)
    .replace('</head>',`<link rel="stylesheet" href="../logos/versions.css?v=${cssVersion}"></head>`)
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
   await save(file,spec.replace('url(../fonts/','url(../../fonts/')
    .replace('</style>','h1{display:flex;align-items:center;gap:14px}h1 img{width:102px;height:auto}</style>')
    .replace('<h1>'+wordmark,'<h1>'+printLogo));
  }
 }
 console.log('Logo editions:',marks.map(m=>m.title).join(', '));
}
