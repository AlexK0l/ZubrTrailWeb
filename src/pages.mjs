import {plantImage,production,archiveNote} from './production.mjs';
import {equipmentGallery,specifications} from './equipment.mjs';
import {types, products, questions, topics, page, slug} from './data.mjs';
import {action, art, breadcrumbs, cargos, compareBtn, email, endcap, grid, heading, icon, intro, label, params, phone} from './layout.mjs';

import {catalogFilters} from './catalog.mjs';
const external=(name,path)=>`<a class="text-link" href="https://www.satpricep.by/${path}/" target="_blank" rel="noopener">${name}</a>`;
const contactLink=external('Дилеры и сервисные центры','kontakty');

function catalog(v){
 return `<div class="wrap section">${intro('Каталог техники')}
 <div class="catalog-layout">
 ${catalogFilters()}
 <div><div class="section-top"><strong role="status" id="results"></strong>${action('Сравнить','compare.html','black','compare')}</div>
 ${grid(products,v==="works")}
 <div class="empty" id="empty" hidden><h2>Совпадений нет</h2><p>Проверьте название модели или измените вид груза.</p><div class="actions">${action('Все модели','catalog.html','black')}${action('Спросить у завода','request.html?topic=1')}</div></div></div></div></div>${endcap()}`;
}

function select(){
 return `<div class="wrap section">${intro('Что перевозите?','Выберите груз, чтобы увидеть подходящие модели и условия их применения.')}
 ${cargos(true)}
 <div id="selection" class="selection" hidden>
 <label id="unload">Разгрузка<select id="direction"><option value="">Все варианты</option><option value="rear">Задняя</option><option value="side">Боковая</option></select></label>
 <div class="section-top"><h2 id="pick" tabindex="-1">Подходящая техника</h2>${action('Сравнение','compare.html','black','compare')}</div>
 ${grid(products)}
 </div></div>
 ${endcap('Вашего груза нет в списке?','Укажите размеры, вес и способ погрузки. Эти данные помогут подобрать технику.') }`;
}
export function product(m,v){
 const others=m.cargo===0?[products[m.n===0?6:0],products[3],products[1]]:products.filter(x=>x!==m).slice(0,3);
 return `<div class="wrap section">
 ${breadcrumbs(m.id,'<a href="catalog.html">Каталог</a>')}
 <section class="detail">
 ${equipmentGallery(m)}
 <div>${label(types[m.cargo])}<h1>${m.id}</h1><h2>${m.name}</h2><p>${m.about}</p>
 ${params(m)}
 ${v==='works'?'<a class="text-link" href="request.html?topic=1&amp;model='+slug(m)+'">Запросить изменения конструкции</a>':''}
 <div class="actions">${action('Запросить КП','request.html?model='+slug(m))}${compareBtn(m)}<button class="square" aria-label="Распечатать характеристики" data-print>${icon('print')}</button></div>
 </div>
 </section>
 ${specifications(m)}<div class="callout"><div><h3>Что уточнить при заказе</h3><p>${questions[m.n]}</p></div>
 ${m.cargo===0?action('Сравнить зерновозы','compare.html?ids=sat500,sat510','black'):action('Условия лизинга','lease.html?model='+slug(m),'black')}</div></div>
 <section class="pale"><div class="wrap section">${heading('Другие модели','Каталог')}${grid(others)}</div></section>`;
}
function comparison(){
 const values=[...new Set(products.flatMap(m=>Object.keys(m.specs)))];
 const cols=render=>products.map(m=>`<td data-col="${slug(m)}" hidden>${render(m)}</td>`).join('');
 return `<div class="wrap section">${intro('Сравнение моделей','Добавьте до трёх моделей. Прочерк означает, что параметр не указан или неприменим.')}
 <div id="compare-list" class="actions">${products.map(compareBtn).join('')}</div>
 <div id="compare-empty" class="empty"><h2>Выберите первую модель</h2><p>Для быстрого старта можно сопоставить два зерновоза по типу разгрузки.</p>${action('Сравнить '+products[0].id+' и '+products[6].id,'compare.html?ids=sat500,sat510')}</div>
 <div id="compare-box" hidden><label class="difference-switch"><input type="checkbox" id="differences">Только различия</label><div class="scrolltable" tabindex="0" role="region" aria-label="Характеристики выбранных моделей">
 <table><tbody><tr><th>Техника</th>${cols(m=>`<a href="${page(m)}">${art(m)}<b>${m.id}</b><p>${m.name}</p></a>`)}</tr>
 ${values.map(key=>`<tr class="row"><th scope="row">${key}</th>${cols(m=>m.specs[key]||'—')}</tr>`).join('')}
 <tr class="row"><th scope="row">Источник параметров</th>${cols(m=>m.sheet?`<a href="${m.sheet.diagram}" target="_blank" rel="noopener">Каталог 11.2026 · стр. ${m.sheet.page} ↗</a>${m.sheet.warning?`<p>${m.sheet.warning}</p>`:''}`:'Карточка завода')}</tr>
 <tr><th>Предложение</th>${cols(m=>action('КП на '+m.id,'request.html?model='+slug(m),'red'))}</tr></tbody></table>
 </div><div class="actions"><button type="button" class="btn outline" data-clear>Очистить</button><button type="button" class="btn black" data-print>${icon('print')}Печать</button></div></div></div>`;
}
function service(){
 return `<div class="wrap section">${intro('Сервис и запчасти','Выберите повод обращения и подготовьте данные техники.')}
 <div class="support">
 <div><h2>Обслуживание</h2><p>Согласуйте время приёмки по телефону. Подготовьте модель, год выпуска и VIN, опишите неисправность.</p>
 <a class="hot" href="tel:+375225720113">+375 (225) 72-01-13</a><p>Приём техники по будням с 8:00 до 16:30.</p>
 ${action('Заявка на обслуживание','request.html?topic=3')}</div>
 <div id="parts"><h2>Запчасти</h2><p>Для подбора укажите VIN, узел, каталожный номер детали и количество. Фото детали можно приложить к письму в почтовой программе.</p>
 <a class="hot" href="tel:+375445050529">+375 (44) 505-05-29</a><p>Для официальной заявки подготовьте письмо на бланке компании.</p>${action('Подготовить перечень','request.html?topic=4','black')}</div>
 </div>
 <div class="links">${external('Гарантийное обслуживание','remont-i-obsluzhivanie/garantiynoe-obsluzhivanie')}${external('Инструкции и руководства','remont-i-obsluzhivanie/zagruzki')}${external('Порядок заказа деталей','remont-i-obsluzhivanie/zapchasti-dlya-pricepov-sat')}${contactLink}</div></div>`;
}
function lease(){
 return `<div class="wrap section">${intro('Техника в лизинг','Выберите программу для своей страны и запросите расчёт под выбранную модель.')}
 <div class="support">${['Беларусь','Россия'].map((country,i)=>`<div><h2>${country}</h2>
 <p>${external('Программы и партнёры завода','finansirovanie/lizing-v-'+(i?'rossii':'belarusi'))}</p>
 ${action('Запросить расчёт','request.html?topic=2&amp;country='+i,i?'black':'red')}</div>`).join('')}</div>
 <div class="callout"><div><h3>Данные для расчёта</h3><p>Укажите модель, количество единиц, страну, желаемый срок и размер аванса. Условия и график платежей определяет лизинговая компания.</p></div>${action('Выбрать модель','catalog.html','black')}</div></div>`;
}
function about(){
 const milestones=[['1946','В Бобруйске открывается авторемонтная мастерская на улице Карла Либкнехта.'],['1960','Мастерская становится заводом нестандартного оборудования. Здесь начинают выпускать специализированную технику для перевозки грузов.'],['1997','Предприятие получает имя «Спецавтотехника». Прицепы и полуприцепы становятся основной продукцией.']];
 return `<div class="wrap">${breadcrumbs('О заводе')}</div>
 <section class="plant-split"><img src="${plantImage('assembly')}" alt="${production.assembly.alt}"><div>${label('Бобруйск, Беларусь')}<h1>Завод «Спецавтотехника»</h1><p>Разрабатываем прицепы и полуприцепы для перевозки зерна, леса, строительных грузов и спецтехники. Работаем с типовыми моделями и индивидуальными заданиями.</p>${action('Наши контакты','contacts.html')}${archiveNote}</div></section>
 <div class="wrap plant-tour">${['wheel','yard'].map(role=>`<figure><img loading="lazy" src="${plantImage(role)}" alt="${production[role].alt}"><figcaption>${production[role].alt}</figcaption></figure>`).join('')}</div>
 <section class="wrap section">${heading('История предприятия')}<div class="timeline">${milestones.map(([y,t])=>`<div><strong>${y}</strong><p>${t}</p></div>`).join('')}</div></section>${endcap()}`;
}
function contacts(){
 return `<section class="wrap section">${intro('Контакты')}
 <div class="support">
 <div><h2>Отдел продаж</h2><div class="lines">${phone}<a href="tel:+79517107100">+7 (951) 710-71-00</a><a href="tel:+375225720103">+375 (225) 72-01-03</a>${email}</div>${action('Подготовить запрос')}</div>
 <div><h2>Адрес завода</h2><p>ООО «Спецавтотехника» · УНП 700091858</p><p>213826, Беларусь, Могилёвская область,<br>г. Бобруйск, ул. Карла Либкнехта, 6.</p><p>Понедельник — пятница, с 8:00 до 17:00.</p>
 ${action('Найти на карте','https://yandex.by/maps/?text='+encodeURIComponent('Бобруйск Карла Либкнехта 6'),'black','pin')}</div>
 </div><div class="links">${contactLink}<a href="service.html" class="text-link">Сервис и запчасти</a><a class="text-link" href="tel:+375225721536">Закупки +375 (225) 72-15-36</a></div></section>`;
}
function request(v){
 return `<div class="wrap section">${intro('Запрос на завод')}
 <div class="form-layout">
 <form id="request" class="request" method="dialog">
 <label>Тема<select name="topic">${topics.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
 <label>Модель<select name="model"><option value="">Нужен подбор</option>${products.map(m=>`<option value="${slug(m)}">${m.id} · ${m.name}</option>`).join('')}</select></label>
 <label>Ваше имя (обязательно)<input name="person" required autocomplete="name" maxlength="70"></label>
 <label>Телефон или почта (обязательно)<input name="contact" required maxlength="100" placeholder="+375 или e-mail"></label>
 <label>Компания<input name="company" autocomplete="organization" maxlength="100"></label>
 <label>Город и страна<input name="city" maxlength="100"></label>
 ${v==='works'?'<fieldset class="wide" id="brief"><legend>Данные для конструкторов</legend><label>Груз, габариты и вес (обязательно)<input name="load" maxlength="160" placeholder="Например, трубы длиной 12 м, до 20 т"></label><label>Модель тягача<input name="truck" maxlength="90" placeholder="Марка, модель и высота седла"></label><label>Условия разгрузки<input name="unload" maxlength="120" placeholder="Например, приёмка с двух сторон"></label></fieldset>':''}
 <label class="wide"><span id="note-title">Задача</span><textarea name="note" rows="5" maxlength="800"></textarea></label>
 <p class="wide fine">Форма создаёт черновик на вашем устройстве. Для отправки откройте его в почтовой программе и проверьте текст.</p>
 <button class="btn red" type="submit">Подготовить письмо</button>
 </form>
 <aside>${label('Получатель')}<h2>Спецавтотехника</h2>${email}${phone}<p id="prompt"></p><a class="text-link" href="contacts.html">Все контакты</a></aside>
 </div>
 <section id="draft" hidden><h2 tabindex="-1">Черновик готов</h2>
 <p>Письмо ещё не отправлено. Отправьте его на ${email} через почтовую программу или сохраните текст.</p>
 <textarea rows="11" readonly aria-label="Текст письма"></textarea>
 <div class="actions"><a class="btn red" id="letter">${icon('mail')}Открыть почту</a><button type="button" class="btn outline" data-copy>Скопировать</button><a class="btn outline" id="download" download="ZubrTrail-request.txt">Скачать TXT</a></div></section></div>`;
}
export const sections={catalog,select,compare:comparison,service,lease,about,contacts,request};
