import {plantImage,production,archiveNote} from '../production.mjs';
import {equipmentGallery,specifications,picture} from '../equipment.mjs';
import {products, types, questions, topics, page, slug} from '../data.mjs';
import {action, art, brand, catalogLink, compareBtn, email, icon, params, phone} from '../layout.mjs';

import {catalogFilters,attributes,emptyResults,kindName} from '../catalog.mjs';
const sections=[
 ['Завод','about','plant','Производство','История предприятия в Бобруйске'],
 ['Каталог','catalog','road',products.length+' исполнений','Прицепы и полуприцепы для семи видов груза'],
 ['Под заказ','request?topic=1','design','По вашему заданию','От параметров груза до требований к кузову']
];
const menu=[['Главная','index'],['О заводе','about'],['Каталог техники','catalog'],['Под заказ','request?topic=1'],['Подбор по грузу','select'],['Сравнение','compare'],['Лизинг','lease'],['Сервис и запчасти','service'],['Контакты','contacts']];
const pathFor=k=>k==='request?topic=1'?'request.html?topic=1':k+'.html';
const photo=(name,alt='')=>`<img src="${name==='road'?picture(products.find(m=>m.key==='sat500')):plantImage(name)}" class="photo-${name}" alt="${alt}">`;
export function shell(file){
 const front=file==='index.html';
 return {top:`<a class="skip" href="#content">Перейти к содержанию</a>
 <header class="mast"><button type="button" class="menu-key" data-menu aria-controls="nav" aria-expanded="false" aria-label="Меню"><i></i><span>Меню</span></button>
 ${brand}${catalogLink(file)}<a class="reach" aria-label="Связаться" href="contacts.html">${icon('call')}<span>Связаться</span></a>
 <nav id="nav" aria-label="Разделы сайта"><div>${menu.slice(0,4).map(([name,id])=>`<a href="${pathFor(id)}">${name}</a>`).join('')}</div>
 <div>${menu.slice(4).map(([name,id])=>`<a href="${pathFor(id)}">${name}${id==='compare'?'<b data-count hidden></b>':''}</a>`).join('')}${phone}${email}</div></nav></header>`,
 bottom:`<footer class="factory-base"><span>Бобруйск, Беларусь</span>${front?'':`<a href="index.html">Главная</a>`}
 <a href="lease.html">Лизинг</a><a href="service.html">Сервис</a>${phone}<a href="request.html">Запросить КП</a>
 ${front?'':'<small>© ZubrTrail. Комплектацию уточняйте у производителя.</small>'}</footer><div id="notice" role="status"></div>`};
}
export function home(){
 return `<h1 class="screen-label">ZubrTrail. Завод прицепной техники</h1>
 <div class="chapters">${sections.map(([title,key,img,tag,detail])=>`<a class="chapter" href="${pathFor(key)}">
 ${photo(img)}<div class="chapter-title"><p>${tag}</p><div><h2>${title}</h2>${icon('plus')}</div>
 <span>${detail}</span></div></a>`).join('')}</div>
 <nav class="factory-fast"><a href="select.html">Подбор по грузу ↗</a><a href="compare.html">Сравнение ↗</a><a href="request.html?topic=5">Наличие и сроки ↗</a></nav>`;
}
const equipment=type=>products.filter(m=>m.cargo===type);
const altRequest=`<a class="tail" href="request.html?topic=1"><span>Нужна своя конструкция?</span><b>Составить задание ${icon('plus')}</b></a>`;
export function select(){
 const order=[0,3,2,1,4,5,6];
 return `<div class="ledger"><aside>${photo('design')}<div><a href="index.html">ZubrTrail</a><h1>Что везём?</h1></div></aside>
 <section class="directory">
 <div class="directory-tools"><label>${icon('search')}<input type="search" id="lookup" placeholder="Поиск по модели или грузу" aria-label="Поиск по модели или грузу"></label>
 <a href="compare.html">${icon('compare')}Сравнить<b data-count hidden></b></a></div>
 ${order.map(i=>`<details name="family" data-family="${i}"><summary><span>${types[i]}</span><small>${[...new Set(equipment(i).map(m=>m.id))].join(' / ')}</small>${icon('plus')}</summary>
 ${equipment(i).map(m=>`<article data-line="${slug(m)}" data-terms="${m.id} ${m.name} ${m.tags} ${m.category} ${types[m.cargo]}">
 <a href="${page(m)}">${art(m)}<div><h2>${m.id}</h2><p>${m.name}</p></div></a>
 <p>${m.about}</p><div class="actions">${action('Смотреть модель',page(m))}${compareBtn(m)}</div></article>`).join('')}</details>`).join('')}
 <p id="none" hidden>По вашему запросу моделей нет. Попробуйте другое название или отправьте задание заводу.</p>
 ${altRequest}</section></div>`;
}
export function catalog(){
 return `<div class="ledger inventory"><aside><img class="photo-road" src="${picture(products[0])}" alt=""><div><a href="index.html">ZubrTrail</a><h1>Каталог</h1></div></aside>
 <section class="stock">${catalogFilters()}
 <div class="stock-total"><span role="status" id="results"></span><a href="compare.html">${icon('compare')}Сравнить<b data-count hidden></b></a></div>
 <div class="stock-list">${products.map(m=>`<article ${attributes(m)}>
 <a href="${page(m)}">${art(m)}<div><small>${kindName(m)}</small><h2>${m.id}</h2><p>${m.name}</p></div></a>
 ${params(m,2)}<div class="actions">${compareBtn(m)}${action('Подробнее',page(m),'black')}</div></article>`).join('')}</div>
 ${emptyResults}${altRequest}</section></div>`;
}
export function product(m){
 return `<div class="dossier">
 <section class="identity"><a href="catalog.html?cargo=${m.cargo}">${icon('grid')}${m.category}</a>
 <h1>${m.id}</h1><h2>${m.name}</h2><div class="actions">${action('Запросить КП','request.html?model='+slug(m))}${compareBtn(m)}</div></section>
 <div class="machine-plate">${equipmentGallery(m)}</div>
 ${params(m)}
 </div>
 <article class="editorial"><div><h2>Назначение</h2><p>${m.about}</p></div><div><h2>Для вашего маршрута</h2><p>${questions[m.n]}</p></div></article>
 ${specifications(m)}${altRequest}`;
}
export function about(){
 return `<div class="ledger"><aside>${photo('assembly',production.assembly.alt)}<div><p>Бобруйск, Беларусь</p><h1>Завод</h1></div></aside>
 <article class="directory history">
 <h2>Спецавтотехника</h2><p>В Бобруйске мы разрабатываем и выпускаем прицепы для сельского хозяйства, строительства и промышленности.</p>
 ${[['1946','На улице Карла Либкнехта открылась авторемонтная мастерская.'],['1960','Мастерская стала заводом нестандартного оборудования. Здесь начали выпускать технику для перевозки грузов.'],['1997','Предприятие получило имя «Спецавтотехника». Прицепы и полуприцепы стали основной продукцией.']].map(([year,s])=>`<section><h3>${year}</h3><p>${s}</p></section>`).join('')}
 ${action('Серийная техника','catalog.html')}${archiveNote}</article></div>`;
}
export function request(){
 return `<div class="ledger"><aside>${photo('design')}<div><p>Конструкторское бюро</p><h1>Запрос <br>на завод</h1></div></aside>
 <section class="directory job">
 <form id="request" class="stages" method="dialog" novalidate>
 <div class="progress-labels"><b>Запрос</b><b>Задача</b><b>Контакты</b></div>
 <section data-stage><h2 tabindex="-1">Что вас интересует?</h2>
 <label>Тема<select name="topic">${topics.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
 <label>Базовая модель<select name="model"><option value="">Помогите подобрать</option>${products.map(m=>`<option value="${slug(m)}">${m.id} · ${m.name}</option>`).join('')}</select></label>
 <p id="prompt"></p></section>
 <section data-stage hidden><h2 tabindex="-1">Условия работы</h2>
 <fieldset id="brief"><legend class="screen-label">Техническое задание</legend>
 <label>Груз, габариты и вес (обязательно)<input name="load" maxlength="160" placeholder="Например, трубы по 12 м, до 20 т"></label>
 <label>Тягач<input name="truck" maxlength="90" placeholder="Модель и высота седла"></label>
 <label>Разгрузка<input name="unload" maxlength="120" placeholder="Где и как принимают груз"></label></fieldset>
 <label><span id="note-title">Задача</span><textarea rows="4" name="note" maxlength="800"></textarea></label></section>
 <section data-stage hidden><h2 tabindex="-1">Как с вами связаться?</h2>
 <label>Имя (обязательно)<input name="person" required autocomplete="name" maxlength="70"></label>
 <label>Телефон или почта (обязательно)<input name="contact" required maxlength="100"></label>
 <label>Компания<input name="company" autocomplete="organization" maxlength="100"></label>
 <label>Город и страна<input name="city" maxlength="100"></label>
 <p>Форма создаст черновик. Отправьте его самостоятельно через почтовую программу.</p></section>
 <div class="actions"><button type="button" class="btn outline" data-back hidden>Назад</button><button type="submit" class="btn red" id="advance">Далее</button></div>
 </form>
 <section id="draft" hidden><h2 tabindex="-1">Черновик готов</h2>
 <p>Письмо ещё не отправлено. Проверьте текст и отправьте его на ${email}.</p>
 <textarea readonly rows="11" aria-label="Текст письма"></textarea>
 <div class="actions"><a class="btn red" id="letter">Открыть почту</a><button type="button" class="btn outline" data-copy>Скопировать</button><a class="btn outline" id="download" download="ZubrTrail-request.txt">Скачать TXT</a><button type="button" class="text-link" data-edit>Изменить</button></div>
 </section></section></div>`;
}
