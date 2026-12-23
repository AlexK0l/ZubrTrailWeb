import {e,qty,quote,icon,link,media,family,modelPath,page,choices,pickerGroups,facets,card,results,model,matches} from './shared.mjs';
import {animatedTitle} from '../motion/shared.mjs';
export const nav={'index.html#pick':'Подбор техники','stock.html':'В наличии','lease.html':'Лизинг','service.html':'Сервис и запчасти','factory.html':'О заводе','contacts.html':'Контакты'};
const phone=n=>`<a class="phone" href="tel:${n.replace(/[^\d+]/g,'')}">${e(n)}</a>`;
const tag=s=>`<div class="kicker eyebrow">${e(s)}</div>`;
const heading=(s,t)=>`<div class="motion-section-title" data-motion-reveal>${tag(s)}<h2>${e(t)}</h2></div>`;
const grid=body=>`<div class="cards">${body}</div>`;
const block=(content,cls='')=>`<section class="${cls}"><div class="wrap section">${content}</div></section>`;
const headerMenu=d=>`<details class="drop"><summary>Каталог ${icon('chevron')}</summary><div>
 <a href="catalog.html">Вся техника ${icon('arrow')}</a>${Object.entries(d.groups.type).map(([v,t])=>`<a href="type-${v}.html">${t}</a>`).join('')}<div>${d.families.map(f=>`<a href="${modelPath(f.id)}.html">${e(f.id)}</a>`).join('')}</div></div></details>`;
export function frame(d){
 const c=d.company,links=Object.entries(nav).map(([url,t])=>`<a href="${url}">${t}</a>`).join('');
 return [`<a class="skip" href="#main">К содержанию</a><header class="motion-head"><div class="wrap top">
 <a href="index.html" class="brand"><img src="logo.svg" alt="ZubrTrail" width="147" height="51"></a>
 <nav id="nav" aria-label="Основное меню">${headerMenu(d)}${links}<div class="mobile-nav">${phone(c.phone)}${quote()}</div></nav>
 <div class="tools"><button class="icon square" data-search aria-label="Поиск по сайту">${icon('search')}</button>
 <a class="icon square" href="compare.html" aria-label="Сравнить технику">${icon('compare')}<b data-total hidden></b></a>
 ${phone(c.phone)}${quote()}<button class="icon square menu" aria-controls="nav" aria-expanded="false" aria-label="Меню" data-menu>${icon('menu')}</button></div></div></header>`,
 `<section class="closing scenic-road">${media('road.webp','')}<div class="wrap"><h2>Ваш груз. Ваш маршрут.<br>Ваш <em>ZubrTrail.</em></h2><p>Подберём комплектацию, рассчитаем стоимость и предложим условия приобретения.</p>${quote('','Получить предложение')}</div></section>
 <footer><div class="wrap"><div class="foot">
 <div><a href="index.html" class="brand"><img src="logo-outline.svg" alt="ZubrTrail" width="159" height="57"></a><p>${e(c.name)}<br>УНП ${e(c.unp)}</p><p>${e(c.address)}</p></div>
 <div><strong>Техника</strong><a href="catalog.html">Каталог</a><a href="index.html#pick">Подбор по грузу</a><a href="compare.html">Сравнение</a><a href="stock.html">В наличии</a></div>
 <div><strong>Покупателям</strong><a href="lease.html">Условия приобретения</a><a href="service.html">Сервис и запчасти</a><a href="factory.html">О заводе</a><a href="news.html">Новости и материалы</a></div>
 <div><strong>Отдел продаж</strong>${phone(c.phone)}<a href="mailto:${e(c.email)}">${e(c.email)}</a><a href="contacts.html">Все контакты и реквизиты</a><div class="social">${['Telegram','VK','YouTube','RuTube'].map(n=>`<a href="${e(c[n.toLowerCase()])}">${n}</a>`).join('')}</div></div></div>
 <div class="legal"><span>© ZubrTrail · ${e(c.name)}</span><a href="privacy.html">Обработка персональных данных</a><a href="#main">Наверх ↑</a></div></div></footer>
 <a hidden class="tray" href="compare.html">${icon('compare')} Сравнить <span></span> ${icon('arrow')}</a><dialog id="modal"><button class="icon close" data-close aria-label="Закрыть">${icon('close')}</button><div id="panel"></div></dialog><div class="toast" role="status"></div>`];
}
const views500=new Map([
 ['zt500-rear.avif',{view:'rear',alt:'Красный полуприцеп ZubrTrail 500 с зерном со стороны задних ворот'}],
 ['zt500-front.avif',{view:'front',alt:'Красный полуприцеп ZubrTrail 500 со стороны передней площадки и гидроцилиндра'}],
 ['zt500-road.avif',{view:'road',alt:'Красный четырёхосный полуприцеп ZubrTrail 500 с зерном на загородной трассе'}]
]);
function slidePhoto(image,lazy){
 const shot=views500.get(image);
 if(!shot)return media(image,'',lazy,'motion-bg');
 return `<div class="motion-bg trailer-photo">${media(image,shot.alt,lazy)}</div>`;
}
function hero(d){
 return `<section class="hero motion-hero" data-scroll-target="#pick" aria-label="ZubrTrail"><div class="slides">${d.slides.map((s,i)=>`<div class="slide" ${views500.has(s.image)?`data-view="${views500.get(s.image).view}"`:''} ${i?'hidden':''}>
 ${slidePhoto(s.image,!!i)}
 <div class="wrap"><div class="hero-copy"><div class="slogan eyebrow">${e(s.tag)}</div>
 <${i?'h2':'h1'}>${animatedTitle(s.title.split('|').map((l,n,a)=>n===a.length-1?`<em>${e(l)}</em>`:e(l)).join('<br>'))}</${i?'h2':'h1'}>
 <p class="motion-lead">${e(s.text)}</p><div class="actions">${link(s.link,s.label)}${link('catalog.html','Каталог техники','glass','grid')}</div></div></div></div>`).join('')}</div>
 <div class="wrap slide-foot motion-facts"><div class="hero-nav"><span aria-live="polite">01</span><div><b style="width:${100/d.slides.length}%"></b></div><small>${String(d.slides.length).padStart(2,'0')}</small>
 <button class="icon" data-slide="-1" aria-label="Предыдущий слайд">${icon('back')}</button><button class="icon" data-slide="1" aria-label="Следующий слайд">${icon('arrow')}</button></div></div></section>`
}
const pick=d=>`<section class="wrap section picker" id="pick">
 <div class="row"><div>${heading('Подбор техники','Что вы перевозите?')}</div><div class="switch">${Object.entries(pickerGroups).map(([k,t])=>`<button data-mode="${k}" aria-pressed="${k==='cargo'}">${t}</button>`).join('')}</div></div>
 <div id="choices" data-motion-list>${choices(d,'cargo')}</div>
 <form action="catalog.html" class="bridge" data-motion-reveal><strong>Уже знаете модель?</strong><label class="searchbox">${icon('search')}<input type="search" aria-label="Быстрый поиск модели" name="q" placeholder="Например, ZubrTrail 500 или 2216" required maxlength="80"></label><button class="btn dark">Найти ${icon('arrow')}</button></form></section>`;

const tech=[
 ['Задняя разгрузка','Для приёмки сзади можно выбрать клапан для насыпного груза или клапан-ворота для чередования зерна и паллет.','500','catalog.html?unload=rear','https://rutube.ru/video/49f86f4e86f60d7813992f045a4a5489/'],
 ['Боковая разгрузка','Правые люки на 510 позволяют сдавать зерно на боковой приёмке, сохраняя возможность выгрузки назад.','510','catalog.html?unload=side','https://rutube.ru/video/4778655476560aff7c3168aa70bd2ec6/'],
 ['Подвижный пол','Планки с гидроприводом перемещают груз к дверям без подъёма кузова. Подходит для разгрузки щепы под крышей.','150','type-moving.html','https://rutube.ru/video/e19572833574da0eb295efc879985a97/'],
 ['Алюминиевый кузов','Меньше собственной массы при том же лимите массы состава позволяет взять больше полезного груза. Сверьте конкретные исполнения.','545','catalog.html?material=alu'],
 ['Высокопрочная рама','Жёсткость и масса рамы влияют на ресурс техники. Для тяжёлых маршрутов согласуйте с заводом усиления и распределение нагрузки.','chassis.webp','model-545.html'],
 ['Осевые агрегаты','Проверьте допустимую нагрузку на ось и доступность деталей в вашем регионе. У одного индекса могут быть разные агрегаты.','axle.webp','compare.html?ids=sat500-p9,sat500-p10'],
 ['Тормозные системы','Сравните дисковые и барабанные тормоза и проверьте совместимость тормозной системы с тягачом и сервисом вашего парка.','assembly.webp','compare.html?ids=sat500-p9,sat500-p10'],
 ['Индивидуальный заказ','Укажите высоту седла, габариты ворот и способ выгрузки. Инженер проверит совместимость узлов до заказа.','cutting.webp','catalog.html']
];
export function techView(d){
 return `<div class="tech-tabs" data-motion-reveal>${tech.map(([a],i)=>`<button data-tech="${i}" aria-pressed="${!i}">${a}</button>`).join('')}</div>${tech.map(([a,t,img,url,video],i)=>`<div class="tech-item split" data-motion-reveal ${i?'hidden':''}>${media(family(d,img)?.main.photos[0]||img,a)}<div><span class="num">0${i+1} / 08</span><h3>${a}</h3><p>${t}</p><div class="actions">${link(url,url.startsWith('compare')?'Сравнить исполнения':'К моделям')}${video?link(video,'Видео','glass','play'):''}</div></div></div>`).join('')}`;
}
const ways=[['Прямая покупка','Согласуйте спецификацию, стоимость и комплект документов непосредственно с заводом.'],['Лизинг','Рассчитайте ориентировочный платёж и запросите график у лизинговой компании.'],['Кредитование','Для обращения в банк запросите у завода предложение с ценой выбранного исполнения.'],['Рассрочка','Уточните у отдела продаж, возможна ли рассрочка для вашего заказа.'],['Индивидуальные условия','Сообщите количество единиц, регион и желаемый график получения техники.']];
function terms(){
 return `<div class="ways" data-motion-reveal>${ways.map(([a,b],i)=>`<details ${i===0?'open':''}><summary>${a}</summary><p>${b}</p>${i===1?link('lease.html','Калькулятор лизинга'):quote('','Уточнить условия','border')}</details>`).join('')}</div>`
}
const stock=d=>{
 let confirmed=d.models.filter(m=>m.available==='yes');
 const listed=[['500','Самосвал с четырьмя осями, кузов 49–55 м³'],['545','Алюминиевый самосвал, задняя разгрузка'],['150','Подвижный пол, кузов 90 м³']];
 return `<p class="lead">${confirmed.length?'Наличие и цену выбранной комплектации уточните перед поездкой.':'На сайте завода эти серии отмечены как доступные. Точный состав, цену и дату выдачи уточнит отдел продаж.'} <a class="textlink" href="https://www.satpricep.by/">Данные завода ↗</a></p>`+
 grid(confirmed.length?results(d,confirmed):listed.map(([id,text])=>{const f=family(d,id);if(!f)return '';return `<article class="card"><a class="photo motion-image" href="${modelPath(id)}.html">${media(f.main.photos[0],id)}</a><div class="copy"><div class="caps">Наличие по запросу</div><h3>ZubrTrail ${id}</h3><p>${text}</p><small>Покупка у завода или подбор лизинга</small>${quote(f.main.key,'Уточнить наличие','dark')}</div></article>`}).join(''));
};
const shipments=d=>grid(d.shipments.map(s=>`<article class="story" data-motion-reveal>${media(s.image||family(d,s.model)?.main.photos[0], 'Заводское фото серии '+s.model)}<div class="caps">${e(s.date)} · ZubrTrail ${e(s.model)}</div><h3>${e(s.title)}</h3><p>${e(s.text)}</p>${link(s.url,'Смотреть видео','border','play')}</article>`).join(''))+'<small>На фото представлены серии техники. Конкретные машины показаны в заводских видео под маркировкой SAT.</small>';
const service=d=>`<div class="split service" data-motion-reveal><div>${heading('После покупки','Сервис и запчасти')}<p>Для обращения укажите модель, год выпуска и VIN. Для заказа детали приложите к письму её фотографию и каталожный номер.</p>${link('service.html','В сервисный раздел','glass')}</div><div><div><span>Гарантия и техническая поддержка</span>${phone(d.company.service)}</div><div><span>Подбор запасных частей</span>${phone(d.company.parts)}</div></div></div>`;
const news=(d,all=false)=>grid([...d.promotions,...d.articles].slice(0,all?undefined:3).map(a=>`<a class="story" data-motion-reveal href="news-${a.slug}.html">${media(family(d,a.image)?.main.photos[0]||a.image,'')}<div class="caps">${e(a.label)}</div><h3>${e(a.title)} ${icon('up')}</h3></a>`).join(''));
export function home(d){
 return hero(d)+pick(d)+block(`<div class="row"><div>${heading('Каталог','Модельный ряд')}</div>${link('catalog.html','Все '+qty(d.models.length),'border')}</div>`+grid(d.families.map(f=>card(d,f,d.models.filter(m=>m.id===f.id))).join('')),'light')+
 block(heading('Устройство техники','Технологии и решения')+techView(d),'night')+
 block(`<div class="row"><div>${heading('Отдел продаж','Техника в наличии')}</div>${link('stock.html','Проверить наличие','border')}</div>`+stock(d),'light')+
 `<section class="plant" data-motion-reveal>${media('welding.webp','Сварочные работы в Бобруйске')}<div class="wrap section">${heading('Бобруйск, Беларусь','Собственное производство')}<p>История завода началась в 1946 году. Сегодня здесь проектируют технику, режут металл, сваривают кузова и собирают шасси.</p>${link('factory.html','Как устроен завод')}</div></section>`+
 block(`<div class="split"><div>${heading('Финансирование','Условия приобретения')}${link('lease.html','Рассчитать лизинг')}</div>${terms()}</div>`)+
 block(heading('География поставок','Отгрузки и эксплуатация')+shipments(d),'light')+
 block(service(d),'night')+block(`<div class="row"><div>${heading('Журнал','Новости и материалы')}</div>${link('news.html','Все материалы','border')}</div>`+news(d))
}
function lineup(d){
 const series=d.families.filter(f=>f.main.summary);
 return `<details class="lineup"><summary>Модельный ряд по каталогу ZubrTrail · ноябрь 2026</summary>
 <p>В таблице приведены данные по сериям со страницы 3. Для подбора и сравнения используются технические листы конкретных исполнений. Диапазоны могут отличаться.</p>
 <table><thead><tr><th>Серия</th><th>Груз, т</th><th>Оси</th><th>Материал</th></tr></thead>
 <tbody>${series.map(f=>`<tr><th scope="row"><a href="${modelPath(f.id)}.html">${e(f.id)}</a></th><td>${e(f.main.summary.rated)}</td><td>${e(f.main.summary.axles)}</td><td>${e(d.groups.material[f.main.material])}</td></tr>`).join('')}</tbody></table></details>`;
}
function catalog(d,state){
 const ms=d.models.filter(m=>matches(m,state,d));
 return `<div class="catalog" data-state="${e(JSON.stringify(state))}">
 <div class="catalog-top">
 <label class="searchbox">${icon('search')}<input type="search" id="query" placeholder="Модель или индекс" aria-label="Поиск по модели или индексу" maxlength="80"></label>
 <button class="btn dark" data-filters aria-expanded="false">${icon('tune')} Фильтры</button>
 <select id="sort" aria-label="Сортировка"><option value="">По умолчанию</option><option value="vol">По объёму ↑</option><option value="-vol">По объёму ↓</option><option value="-payload">По грузоподъёмности ↓</option><option value="id">По модели ↑</option></select>
 <button class="textlink" data-reset>Сбросить всё</button></div>
 <div class="layout"><aside class="filters"><div id="facets">${facets(d,state)}</div><button class="btn dark" data-filter-close>Показать результаты</button></aside>
 <div><div class="row counted"><strong id="count" aria-live="polite">${qty(ms.length)}</strong><label class="check"><input type="checkbox" id="series" checked>По семействам</label></div>
 <div id="chips"></div><div class="cards" id="results" data-motion-list>${results(d,ms,true)}</div></div></div></div>`
}
const factory=d=>`<div class="split intro"><div><h2>С 1946 года в Бобруйске</h2><p>Завод вырос из авторемонтной мастерской. В 1960 году предприятие начало выпускать нестандартное оборудование, в 1997 году получило имя «Спецавтотехника». В 2026 году завод зарегистрировал марку ZubrTrail.</p>
 <p>Собственная конструкторская служба готовит документацию по техническому заданию заказчика. Производство включает обработку металла, сварку, сборку и проверку узлов. Загрузку цехов и возможную дату выпуска уточняйте при заказе.</p>
 ${link('https://www.satpricep.by/o-zavode/about/','История и сертификаты завода','border','up')}</div>${media('yard.webp','Производственная площадка в Бобруйске',false)}</div>
 ${grid([['cutting','Обработка металла','По чертежам конструкторов готовят детали для сварки. Для раскроя листов используют плазменную резку.'],['welding','Сварочные работы','На заводе сваривают элементы кузова и рамы. Конструкцию согласуют с учётом груза и дорожных условий.'],['assembly','Сборка и контроль','При сборке устанавливают осевые агрегаты. Перед передачей машины проверяют узлы и настройки.']].map(([img,h,t])=>`<article class="story" data-motion-reveal>${media(img+'.webp',h)}<h3>${h}</h3><p>${t}</p></article>`).join(''))}
 <small>Архивные фотографии из цехов завода обработаны для показа на больших экранах.</small>
 <section class="section">${heading('Заказы завода','Отгрузки и эксплуатация')}${shipments(d)}</section>${quote('','Обсудить индивидуальный заказ')}`;
const lease=d=>`<div class="split lease" data-motion-reveal><form id="lease">
 <label>Стоимость техники, ${e(d.lease.currency)}<input name="price" type="number" step="any" min="1" max="1000000000" placeholder="Введите сумму из КП" required></label>
 ${[['advance','Аванс, %',0,99.99],['months','Срок, мес.',1,240],['rate','Годовая ставка, %',0,100]].map(([k,l,min,max])=>`<label>${l}<input name="${k}" required type="number" min="${min}" max="${max}" step="${k==='months'?1:'any'}" value="${e(d.lease[k])}"></label>`).join('')}<button class="btn dark">Рассчитать ${icon('arrow')}</button>
 </form><div class="night estimate"><div class="kicker eyebrow">Предварительный расчёт</div><h2>Платёж в месяц</h2><output id="payment" aria-live="polite">Введите стоимость</output><p>${e(d.lease.note)}</p><p>Аннуитетный расчёт без выкупного платежа, комиссий и страховки. Не является предложением финансирования.</p>${quote('','Запросить расчёт')}</div></div><section class="section">${heading('Условия покупки','Как приобрести технику')}${terms()}</section>`;
export function pages(d){
 const c=d.company,all=[];
 function add(path,title,description,body,extra={}){
  all.push({file:path+'.html',title,description,body,...extra});
 }
 add('index','Полуприцепы для больших задач','Полуприцепы ZubrTrail из Бобруйска. Подбор техники по грузу, отрасли и способу разгрузки. Сравнение заводских исполнений.',home(d),{landing:true});
 add('catalog','Каталог техники','Сравните объём, оси, материал кузова и грузоподъёмность техники ZubrTrail. Поиск по заводскому индексу и модели.',lineup(d)+catalog(d,{}));
 for(const k of Object.keys(pickerGroups))for(const [v,t] of Object.entries(d.groups[k])){
  const state={[k]:v},ms=d.models.filter(m=>matches(m,state,d));
  const title=k==='type'?t:k==='industry'?'Техника · '+t.toLowerCase():'Перевозка грузов · '+t.toLowerCase();
  const models=[...new Set(ms.map(m=>m.id))].join(', ');
  add(k+'-'+v,title,`${t}. Подходящие серии ZubrTrail ${models}. Сравнение комплектаций и запрос стоимости у производителя.`,`<p class="lead">${qty(ms.length)} по этому направлению. Модельный ряд ZubrTrail ${models}. Выберите условия перевозки и сравните характеристики.</p>`+catalog(d,state),{parent:'catalog'});
 }
 for(const f of d.families){
  const similar=d.families.filter(x=>x!==f).sort((a,b)=>[b,a].map(x=>x.main.cargo.filter(k=>f.main.cargo.includes(k)).length).reduce((x,y)=>x-y)).slice(0,3);
  add(modelPath(f.id),'ZubrTrail '+f.id+' · '+f.name,f.description,`<div id="model" data-motion-list data-id="${f.id}">${model(d,f.main)}</div><section>${heading('Сравнить','Другие серии')}${grid(similar.map(x=>card(d,x,d.models.filter(m=>m.id===x.id))).join(''))}</section>`,{family:f,parent:'catalog'});
 }
 add('stock','Техника в наличии','Серии, доступность которых можно уточнить у отдела продаж. Запросить цену и комплектацию.',stock(d));
 add('compare','Сравнение техники','Сопоставьте до четырёх исполнений по нагрузкам, габаритам, осям и оборудованию.','<div id="compare"></div>');
 add('factory','О заводе','Как ООО «Спецавтотехника» производит полуприцепы в Бобруйске. История, технологические операции, материалы с отгрузок.',factory(d));
 add('lease','Калькулятор лизинга','Предварительный расчёт аванса и ежемесячных платежей для техники ZubrTrail. Условия приобретения.',lease(d));
 add('news','Новости и материалы','Новости завода, выставки, сравнения и практические рекомендации по выбору техники.',news(d,true));
 for(const a of [...d.promotions,...d.articles])add('news-'+a.slug,a.title,a.text.slice(0,160),`<article class="split intro"><div>${tag(a.label)}${a.text.split('\n').map(s=>`<p>${e(s)}</p>`).join('')}${link(a.link,a.button)}</div>${media(family(d,a.image)?.main.photos[0]||a.image,a.title,false)}</article>`,{parent:'news',article:true});
 add('service','Сервис и запчасти','Контакты сервиса ZubrTrail, гарантийное обслуживание и заказ запасных частей по VIN.',grid([
 ['Сервис',c.service,'Укажите VIN, год выпуска, пробег и признаки неисправности. Согласуйте время приёмки со специалистом.','Запросить сервис'],
 ['Гарантия',c.service,'Для проверки условий по вашей машине подготовьте паспорт техники, дату передачи и описание неисправности.','Гарантийное обращение'],
 ['Запасные части',c.parts,'Подготовьте VIN, наименование узла, номер и количество деталей. Фотографию можно приложить к письму.','Запросить запчасти']].map(([h,n,p,a])=>`<article class="box" data-motion-reveal><h2>${h}</h2><p>${p}</p>${phone(n)}${quote('',a,'dark')}</article>`).join(''))+link('https://www.satpricep.by/remont-i-obsluzhivanie/zagruzki/','Руководства завода','border','up'));
 add('contacts','Контакты и реквизиты','Адрес и контакты производителя ZubrTrail. Отдел продаж, сервис и запасные части в Бобруйске.',`<div class="split"><div class="box" data-motion-reveal>${tag('Продажи')}${phone(c.phone)}<a class="phone" href="mailto:${e(c.email)}">${e(c.email)}</a><p>${e(c.hours)}</p>${quote('','Получить консультацию')}<h3>Сервис</h3>${phone(c.service)}<h3>Запасные части</h3>${phone(c.parts)}</div><div>${media('yard.webp','Завод в Бобруйске',false)}<h3>${e(c.name)}</h3><p>${e(c.address)}<br>УНП ${e(c.unp)}</p>${link('https://www.satpricep.by/kontakty/','Реквизиты и схема проезда','border','up')}</div></div>`);
 add('privacy','Обработка персональных данных','Как работает форма, что сохраняется в браузере, как связаться с предприятием.',`<article class="reading" data-motion-reveal><h2>Заявка на сайте</h2><p>В тестовой версии введённые имя, телефон, регион и комментарий используются в браузере для составления письма. Форма не передаёт их на сервер. Если вы отправите письмо через свою почтовую программу, выбранные вами данные поступят в ${e(c.name)} для ответа на обращение.</p><h2>Настройки браузера</h2><p>Для сравнения сохраняются коды выбранных исполнений. Для текущей вкладки сохраняются метки рекламного перехода и домен источника. Удалите данные сайта в браузере, чтобы очистить их. Сторонние счётчики в тестовой версии отключены.</p><p>По вопросам об обработке данных свяжитесь с предприятием по адресу ${e(c.email)}.</p>${link('https://www.satpricep.by/o-zavode/privacy/','Политика предприятия','border','up')}</article>`);
 return all;
}
