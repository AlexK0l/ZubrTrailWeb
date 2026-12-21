import * as works from '../works/views.mjs';
import {products, types, questions, page, slug} from '../data.mjs';
import {action, art, compareBtn, icon, params, phone} from '../layout.mjs';
import {bureau} from './bureau.mjs';

const photo=(name,alt='')=>`<img class="shot shot-${name}" src="assets/img/${name}.webp" alt="${alt}">`;
const families=[0,3,2,1,4,5].map(i=>products.filter(m=>m.cargo===i));
const shortcuts={
 panorama:[['Выбрать технику','catalog'],['О заводе','about'],['Сервис','service']],
 bureau:[['Модельный ряд','catalog'],['Сравнение','compare'],['На заказ','request?topic=1']],
 mosaic:[['Беларусь, Бобруйск','contacts']],
 indexer:[],
 podium:[['Подбор по грузу','select'],['Сравнение','compare']]
};
const path=id=>id.replace(/^(\w+)/,'$1.html');
function frame(v,file){
 const {top,bottom}=works.shell(file);
 const links=shortcuts[v].map(([label,id])=>`<a href="${path(id)}">${label}</a>`).join('');
 const custom=`<div class="shortcuts">${links}</div>${v==='mosaic'?phone:''}`;
 const current=file==='index.html'?products[0]:products.find(m=>page(m)===file);
 const quote='request.html?topic=0'+(current?'&amp;model='+slug(current):'');
 const contact=v==='bureau'?action('Связаться','contacts.html','red','call'):v==='podium'?action('Запросить КП',quote):'';
 return {base:'works edition ',top:top.replace('<nav id="nav"',custom+'<nav id="nav"').replace(/<a class="reach"[^]*?<\/a>/,m=>contact||m),
 bottom:file==='index.html'?'<div id="notice" role="status"></div>':bottom};
}
function option(v,home,catalog,images=[],product=works.product){
 return {...works,images,home,catalog,product,shell:file=>frame(v,file)};
}
const scenes=[
 ['hangar','Техника','Серийные модели','Прицепы и<br>полуприцепы','Смотреть каталог','catalog'],
 ['plant','Завод','Бобруйск, Беларусь','Производство<br>техники','История завода','about'],
 ['design','Под заказ','Конструкторское бюро','Индивидуальный<br>заказ','Составить задание','request?topic=1'],
 ['wheel','Сервис','Для владельцев','Сервис и<br>запчасти','Выбрать услугу','service']
];
function panorama(){
 return `<h1 class="screen-label">Завод прицепной техники ZubrTrail</h1>
 <div class="screen">
 <div class="scenes" aria-live="polite">${scenes.map(([img,,tag,title,cta,id],i)=>`<section class="scene" ${i?'hidden':''}>
 ${photo(img)}<div><p class="kicker">${tag}</p><h2>${title}</h2>${action(cta,path(id))}</div></section>`).join('')}</div>
 <div class="filmstrip" role="group" aria-label="Сюжеты">${scenes.map(([img,title],i)=>`<button aria-pressed="${i===0}" data-scene>${photo(img)}<span>${title}</span></button>`).join('')}</div></div>`;
}
const tiles=[
 ['frame','О заводе','Производство','about'],
 ['grain','Техника','Серийные модели','catalog'],
 ['','Под заказ','Индивидуальное задание','request?topic=1'],
 ['wheel','Сервис','Ремонт и запчасти','service'],
 ['design','Подбор','По типу груза','select']
];
function mosaic(){
 return `<h1 class="screen-label">ZubrTrail. Производство прицепов и полуприцепов</h1>
 <div class="wall">${tiles.map(([img,title,label,id])=>`<a class="tile" href="${path(id)}">${img?photo(img):''}<div><p class="kicker">${label}</p><h2>${title}</h2></div>${icon('plus')}</a>`).join('')}</div>
 <nav class="utility" aria-label="Дополнительно"><a href="lease.html">Лизинг</a><a href="compare.html">Сравнение</a><a href="contacts.html">Контакты</a>${phone}</nav>`;
}
const contents=[
 ['Техника','road','Семь моделей для шести видов груза','catalog'],
 ['Завод','frame','История производства в Бобруйске','about'],
 ['Под заказ','design','Задание для конструкторов','request?topic=1'],
 ['Лизинг','grain','Программы в Беларуси и России','lease'],
 ['Сервис','wheel','Ремонт, гарантия и запчасти','service'],
 ['Контакты','plant','Отдел продаж и схема проезда','contacts']
];
function indexer(){
 return `<div class="folio"><div class="folio-pages"><h1 class="kicker">Завод прицепной техники</h1>
 <nav aria-label="Оглавление">${contents.map(([title,img,caption,id],i)=>`<a href="${path(id)}" class="folio-line ${i===0?'shown':''}">
 <span>${title}</span>${icon('plus')}</a>`).join('')}</nav></div>
 <div class="folio-photos">${contents.map(([,img,caption],i)=>`<figure ${i?'hidden':''}>${photo(img)}<figcaption>${caption}</figcaption></figure>`).join('')}</div></div>`;
}
const deck=products.map(m=>`<article data-deck="${slug(m)}" ${m.n?'hidden':''}>
 <div class="exhibit"><h2>${m.id}</h2>${art(m)}</div>
 <div class="stand"><div><p class="kicker">${types[m.cargo]}</p><h3>${m.name}</h3></div>${params(m,2)}
 ${action('О модели',page(m),'light')}</div></article>`).join('');
function podium(){
 return `<h1 class="screen-label">Модельный ряд ZubrTrail</h1>
 <div class="showroom"><div class="model-switch" role="group" aria-label="Модель">${products.map(m=>`<button aria-pressed="${!m.n}" data-unit="${slug(m)}">${m.id}</button>`).join('')}</div>
 <div class="deck" aria-live="polite">${deck}</div>
 <button class="spin prior" data-move="-1" aria-label="Предыдущая модель">${icon('prev')}</button>
 <button class="spin later" data-move="1" aria-label="Следующая модель">${icon('next')}</button></div>`;
}

function familyCatalog(){
 return `<section class="collection"><h1>Техника</h1><div class="range">${families.map(family=>{
  const m=family[0];
  return `<section data-range="${m.cargo}"><div class="sample-cargo" style="--x:${m.cargo%3*50}%;--y:${Math.floor(m.cargo/3)*100}%"></div>
  <div><p class="kicker">${types[m.cargo]}</p><h2>${m.category}</h2><div class="actions">${family.map(x=>action(x.id,page(x),'glass')).join('')}</div></div></section>`;
 }).join('')}</div>${action('Сравнить модели','compare.html','red','compare')}</section>`;
}
function assortment(v){
 const technical=v==='bureau';
 return `<section class="assortment"><div class="assort-head"><h1>${technical?'Модельный ряд':v==='podium'?'Все модели':'Техника'}</h1>
 <a href="compare.html">${icon('compare')}Сравнить<b data-count hidden></b></a></div>
 <form id="filters" class="assort-filters">
 <label><span class="screen-label">Поиск по технике</span><input type="search" name="q" placeholder="Поиск по модели или грузу"></label>
 <label><span class="screen-label">Вид груза</span><select name="cargo"><option value="">Все грузы</option>${types.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
 <button type="reset">Сбросить</button><span id="results" role="status"></span></form>
 <div class="assort-list">${products.map(m=>`<article data-model="${slug(m)}" data-cargo="${m.cargo}" data-terms="${[m.id,m.name,m.category,types[m.cargo],m.tags,...Object.values(m.params)].join(' ')}">
 <a href="${page(m)}">${art(m)}<div><h2>${m.id}</h2><p>${m.name}</p></div></a>
 ${technical?params(m,2):''}<div class="actions">${compareBtn(m)}${action('Подробнее',page(m),'black')}</div></article>`).join('')}</div>
 <div class="empty" id="empty" hidden><h2>Моделей не найдено</h2><p>Измените запрос или отправьте задание заводу.</p>${action('Под заказ','request.html?topic=1')}</div></section>`;
}
function sheet(m){
 const related=m.cargo===0?action('Сравнить зерновозы','compare.html?ids=sat500,sat510','outline'):'';
 return `<article class="sheet"><div class="sheet-pic">${art(m)}<p>Иллюстрация модели. Комплектация может отличаться.</p></div>
 <section><a class="kicker" href="catalog.html">${m.category}</a><h1>${m.id}</h1><h2>${m.name}</h2><p>${m.about}</p>
 ${params(m)}<div class="actions">${action('Запросить КП','request.html?model='+slug(m))}${compareBtn(m)}</div>
 <details><summary>Что уточнить при заказе</summary><p>${questions[m.n]}</p>
 ${m.cargo===0?related:action('Запросить изменения','request.html?topic=1&amp;model='+slug(m),'outline')}</details>
 </section></article>`;
}
export const factory={
 panorama:option('panorama',panorama,familyCatalog,['hangar','wheel']),
 bureau:option('bureau',bureau,assortment,[],sheet),
 mosaic:option('mosaic',mosaic,assortment,['frame','wheel'],sheet),
 indexer:option('indexer',indexer,works.catalog,['frame','wheel']),
 podium:option('podium',podium,assortment)
};
