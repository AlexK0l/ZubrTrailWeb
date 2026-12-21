import {equipmentGallery,specifications,picture} from '../equipment.mjs';
import {products, types, questions, slug, page} from '../data.mjs';
import {action, art, brand, catalogLink, compareBtn, email, icon, params, phone} from '../layout.mjs';

import {catalogFilters,attributes} from '../catalog.mjs';
const paths={
  tune:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4z',
  list:'M3 5h18v14H3zM3 10h18M3 15h18M9 10v9',
  truck:'M2 5h13v12H7m-4 0H2V5m13 4h4l3 4v4h-2m-5 0h1M7 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  document:'M5 3h10l4 4v14H5zM14 3v5h5m-10 4h6m-6 4h4',
  card:'M2 5h20v14H2zM2 10h20M6 15h3',
  service:'M21 5a6 6 0 0 1-7.5 7.5L6 20a2 2 0 0 1-3-3l7.5-7.5A6 6 0 0 1 18 2l-4 4 3 3z',
  factory:'M3 20V4h4l1 9 6-4v4l7-4v11H3Zm5-3h1m4 0h1m3 0h1',
  zoom:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  close:'M5 5l14 14m0-14L5 19',
  sort:'M5 6h14M5 12h10M5 18h6'
};
const mark=k=>paths[k]?`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`:icon(k);
const navigation=[
 [['index','Конфигуратор','tune'],['compare','Сравнение','compare']],
 [['select','По виду груза','truck'],['request','Запрос КП','document'],['lease','Лизинг','card']],
 [['service','Обслуживание','service'],['about','О заводе','factory'],['contacts','Контакты','pin']]
];
export function shell(file){
 const menu=navigation.map(group=>`<div>${group.map(([id,text,k])=>`<a href="${id}.html" ${file===id+'.html'||(id==='catalog'&&file.startsWith('sat'))?'aria-current="page"':''}>${mark(k)}${text}${id==='compare'?'<b data-count hidden></b>':''}</a>`).join('')}</div>`).join('');
 return {
  top:`<a class="skip" href="#content">Перейти к содержанию</a>
  <header class="rail">${brand}${catalogLink(file)}<button type="button" class="square" data-menu aria-controls="nav" aria-expanded="false" aria-label="Меню">${icon('menu')}</button>
  <nav id="nav" aria-label="Разделы каталога">${menu}<section><strong>Отдел продаж</strong>${phone}${email}</section></nav></header>`,
  bottom:`<div class="pro-note">© ZubrTrail <span>Комплектацию уточняйте у производителя.</span></div>
  <dialog id="zoom" aria-label="Увеличенное изображение модели"><button class="square" aria-label="Закрыть">${mark('close')}</button><div></div></dialog><div role="status" id="notice"></div>`
 };
}
const headline=(title,other='')=>`<div class="desk-heading"><h1>${title}</h1>${other}</div>`;
const figure=m=>`<div class="render"><button class="enlarge" aria-label="Увеличить изображение ${m.id}">${art(m)}${mark('zoom')}</button></div>`;
const price=m=>action('Запросить КП','request.html?model='+slug(m));
const picker=()=>`<div class="material-options" role="group" aria-label="Вид груза">${types.map((s,i)=>`<button data-material="${i}" aria-pressed="${!i}"><i><img src="${picture(products.find(m=>m.cargo===i))}" alt=""></i>${s}</button>`).join('')}</div>`;
const unloading=`<div class="unload-options"><h3>Разгрузка</h3>
 <button data-side="sat500" aria-pressed="false">Задняя</button>
 <button data-side="sat510" aria-pressed="true">Боковая</button></div>`;
export function home(){
 const search=`<form class="desk-search" action="catalog.html"><input type="search" name="q" aria-label="Поиск по каталогу" placeholder="Поиск по каталогу"><button class="square" aria-label="Найти">${icon('search')}</button></form>`;
 return `<div class="desk">${headline('Подбор техники',search)}
 <div class="config">
 <aside class="choices"><h2>Что перевозите?</h2>${picker()}${unloading}
 <label class="version-select">Число осей<select id="choose-axis"><option value="">Любое</option>${[1,2,3,4].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label>
 <label class="version-select">Исполнение<select id="choose-version">${products.map(m=>`<option value="${m.key}">${m.label}</option>`).join('')}</select></label>
 <a class="config-total" href="catalog.html"></a>
 <a class="special" href="request.html?topic=1">${mark('plus')}Другой груз</a></aside>
 <div class="live" aria-live="polite">
 ${products.map(m=>`<article data-machine="${slug(m)}" data-axis="${m.specs['Количество осей, шт']||''}" data-rear="${m.rear}" data-side-load="${m.side}" data-kind="${m.cargo}" ${m.key==='sat510'?'':'hidden'}>
  <div class="drawing"><div class="drawing-title"><h2>${m.id}</h2><p>${m.name}</p></div>${figure(m)}${params(m,3)}</div>
  <div class="tools">${compareBtn(m)}<a class="spec-link" href="${page(m)}">Все характеристики</a>${price(m)}</div>
 </article>`).join('')}</div>
 </div></div>`;
}
const row=m=>`<article ${attributes(m)}>
 <a href="${page(m)}">${art(m)}<span><b>${m.id}</b>${m.name}</span></a>
 <div><small>Груз</small>${types[m.cargo]}</div><div><small>${Object.keys(m.params)[0]}</small>${Object.values(m.params)[0]}</div>
 ${compareBtn(m)}</article>`;
export function catalog(){
 return `<div class="desk">${headline('Каталог техники',action('К сравнению','compare.html','black','compare'))}
 ${catalogFilters()}
 <div class="sheet-facts"><span id="results" role="status"></span><button id="order">${mark('sort')}По индексу модели</button></div>
 <div class="sheets">${products.map(row).join('')}</div>
 <div id="empty" class="empty" hidden><h2>Совпадений нет</h2><p>Измените поисковый запрос или сбросьте фильтр.</p></div></div>`;
}
export function select(){
 return `<div class="desk">${headline('Подбор по грузу')}<div class="quick">${picker()}${unloading}</div>
 <div class="sheets" id="by-load" aria-live="polite">${products.map(row).join('')}</div>
 <div class="actions">${action('Сравнить','compare.html','black','compare')}${action('Задать вопрос','request.html?topic=1','outline')}</div></div>`;
}
export function product(m){
 return `<div class="desk">
 <nav class="crumbs"><a href="catalog.html">Каталог</a><span>${m.id}</span></nav>
 ${headline(m.id,`<div class="actions">${compareBtn(m)}<button class="square" aria-label="Печать" data-print>${icon('print')}</button></div>`)}
 <div class="machine-data"><section><h2>${m.name}</h2><p>${m.about}</p>${equipmentGallery(m)}</section>
 <div><h3>Характеристики</h3>${params(m)}${price(m)}
 ${action('Лизинг','lease.html?model='+slug(m),'outline')}</div></div>
 ${specifications(m)}<details open><summary>Что уточнить при заказе</summary><p>${questions[m.n]}</p></details>
 <details><summary>Сервис и документация</summary><p>Подготовьте VIN и год выпуска. <a class="spec-link" href="service.html">Перейти в сервис</a></p></details></div>`;
}
