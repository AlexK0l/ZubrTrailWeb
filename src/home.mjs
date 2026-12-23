import {plantImage,production} from './production.mjs';
import {animatedTitle} from './motion/shared.mjs';
import {picture} from './equipment.mjs';
import {products, allVariants as variants, scenarios, types, page} from './data.mjs';
import {action, brand, cargos, grid, heading, icon, label, ownerLinks} from './layout.mjs';

function drive(){
 return `<section class="routes" aria-label="Техника в работе" aria-roledescription="Карусель">
 <div aria-live="polite">${scenarios.map(([name,title,copy],i)=>`
 <article data-slide ${i?'hidden':''}>
 <div class="route-copy">${label('0'+(i+1)+' &nbsp; / &nbsp; '+name)}
 <h${i?2:1}>${animatedTitle(title)}</h${i?2:1}>
 <p>${copy}</p>
 <div class="actions">${action('Смотреть модели','catalog.html?cargo='+products[i].cargo,'red','grid')}${action('Подбор','select.html','glass')}</div></div>
 <a href="${page(products[i])}" class="route-photo"><img alt="${products[i].name}" src="${picture(products[i],i===1?8:0)}" ${i?'loading="lazy"':'fetchpriority="high"'}>
 <b>${products[i].id} ${icon('plus')}</b></a></article>`).join('')}</div>
 <div class="route-controls"><button class="square" data-move="-1" aria-label="Предыдущий сюжет">${icon('prev')}</button>
 ${scenarios.map(([name],i)=>`<button data-index="${i}" aria-label="${name}" aria-pressed="${!i}">0${i+1}</button>`).join('')}
 <button class="square" data-move="1" aria-label="Следующий сюжет">${icon('next')}</button></div></section>
 <div class="fast-track"><form class="wrap" action="catalog.html"><b>Найти технику</b>
 <input type="search" name="q" placeholder="Например, ZubrTrail 510" aria-label="Модель">
 <select name="cargo" aria-label="Груз"><option value="">Все грузы</option>${types.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select>
 <button class="btn black">${icon('search')}Найти</button></form></div>
 <section class="wrap section">${heading('Что перевозите?','Другой груз','request.html?topic=1')}${cargos()}</section>
 <section class="pale"><div class="wrap section">${heading('Модельный ряд','Все модели')}${grid(products.slice(0,3))}</div></section>
 <section class="plant-split"><img loading="lazy" src="${plantImage('plant')}" alt="${production.plant.alt}"><div>${label('Бобруйск, Беларусь')}<h2>Завод «Спецавтотехника»</h2><p>Проектируем и выпускаем технику для сельского хозяйства, строительства и промышленности. Подбираем кузов и шасси под ваш груз и тягач.</p>${action('О производстве','about.html')}</div></section>
 ${ownerLinks}`;
}
export const homes={drive};

export function gallery(){
 const ids=Object.keys(variants);
 const entries=keys=>keys.map(v=>{
 const [name,,,desc]=variants[v];
 return `<article class="concept">
 <div class="sample"><iframe title="Предпросмотр. ${name}" src="${v}/index.html" tabindex="-1" scrolling="no" loading="lazy" inert aria-hidden="true"></iframe></div>
 <div class="specimen"><span class="variant-number">Вариант ${ids.indexOf(v)+1}${v==='works'?' · Основа':''}</span>
 <h2><a href="${v}/index.html">${name}</a></h2><p>${desc}</p><div class="concept-actions"><strong>Открыть сайт</strong><a class="gallery-catalog" aria-label="Каталог · ${name}" href="${v}/catalog.html">${icon('grid')}Каталог</a></div></div></article>`;
 }).join('');
 return `<!doctype html><html lang="ru"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>ZubrTrail — варианты сайта</title><link rel="icon" href="drive/assets/favicon.svg">
 <link rel="stylesheet" href="drive/assets/site.css?v=15"></head>
 <body class="gallery"><main class="wrap">
 <div class="gallery-top">${brand.replace('assets/','drive/assets/')}<a href="motion/site/logos/index.html" style="color:var(--orange);font-size:clamp(12px,1.3vw,16px);font-weight:700;text-align:right">Сравнить логотипы ↗</a></div>
 <div class="gallery-intro"><h1>12 вариантов ZubrTrail</h1>
 <div class="modes" role="group" aria-label="Размер предпросмотра">
 <button data-screen="desktop" aria-pressed="true">Компьютер</button>
 <button data-screen="mobile" aria-pressed="false">Смартфон</button></div></div>
 <div class="previews">${entries(ids.slice(8))}</div>
 <h2 class="previous">Обновлённые варианты 1–8</h2>
 <div class="previews">${entries(ids.slice(0,8))}</div>
 <script>
 const canvases=document.querySelectorAll('.sample');
 function sizePreviews(){
   const width=document.body.classList.contains('mobile-view')?390:1440;
   for(const box of canvases){
     const iframe=box.querySelector('iframe');
     const scale=box.clientWidth/width;
     if(!scale)continue;
     iframe.style.width=width+'px';
     iframe.style.height=Math.ceil(box.clientHeight/scale)+'px';
     iframe.style.transform='scale('+scale+')';
   }
 }
 const observer=new ResizeObserver(sizePreviews);
 canvases.forEach(box=>observer.observe(box));
 const modes=document.querySelectorAll('[data-screen]');
 modes.forEach(button=>button.onclick=()=>{
   document.body.classList.toggle('mobile-view',button.dataset.screen==='mobile');
   modes.forEach(mode=>mode.setAttribute('aria-pressed',String(mode===button)));
   sizePreviews();
 });
 sizePreviews();
 </script></main></body></html>`;
}
