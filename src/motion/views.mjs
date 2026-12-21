import {products,page} from '../data.mjs';
import {action as linkButton,brand,catalogLink,icon,phone,email} from '../layout.mjs';
import {picture} from '../equipment.mjs';
import {plantImage,production,archiveNote} from '../production.mjs';

// The two panoramas and the arrangement of the home page come from the supplied Motion Edition.
// Set the initial state before paint. Previews never cover the gallery with a splash.
const head=`<script>
(()=>{
 if(self!==top||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
 const root=document.documentElement;
 const key='zubr-power-transition-path';
 let viaLink=false;
 try{
  viaLink=sessionStorage.getItem(key)===location.pathname;
  sessionStorage.removeItem(key);
 }catch{}
 root.dataset.powerEntry=viaLink?'navigation':'direct';
 root.classList.add('power-entering');
 // Leave the entire document accessible even if the deferred bundle fails.
 setTimeout(()=>root.classList.remove('power-entering','power-arrived'),3800);
})();
</script>`;
const wipe=`<div class="power-page-wipe" aria-hidden="true">
 <div class="power-page-wipe__layer power-page-wipe__layer--red"></div>
 <div class="power-page-wipe__layer power-page-wipe__layer--dark"></div>
 <span class="power-page-wipe__brand">ZUBR <b>TRAIL</b></span></div>`;
const arrow='<span class="move-arrow" aria-hidden="true">↗</span>';
const action=(text,url,kind)=>linkButton(text.replace('↗',arrow),url,kind);
const demo='request.html?topic=6';
const heading=(label,headline)=>`<div class="motion-section-title"><p class="eyebrow">${label}</p><h2>${headline}</h2></div>`;
const routes=[['Технологии','index.html#technology'],['Производство','about.html'],['Показ техники',demo],['Материалы','index.html#reading'],['Контакты','contacts.html']];
export function shell(file){
 return {head,top:`${wipe}<a class="skip" href="#content">Перейти к содержанию</a>
 <header class="motion-head"><div class="wrap">${brand}${catalogLink(file)}
 <nav id="nav" aria-label="Разделы сайта">${routes.map(([name,href])=>`<a href="${file==='index.html'?href.replace('index.html#','#'):href}">${name}</a>`).join('')}</nav>
 <div class="motion-tools"><a href="compare.html" class="square" aria-label="Сравнить">${icon('compare')}<b data-count hidden></b></a>
 <button class="square" id="theme" type="button" aria-label="Переключить тему">☀</button>
 <button class="square mobile" data-menu aria-controls="nav" aria-label="Меню" aria-expanded="false">${icon('menu')}</button></div></div></header>
 <div class="motion-progress" aria-hidden="true"></div>`,
 bottom:`<footer><div class="wrap"><div class="foot-grid">
 <div>${brand}<p>Бобруйск, Беларусь</p></div>
 <div><h3>Техника</h3><a href="catalog.html">Каталог</a><a href="select.html">Подбор</a><a href="compare.html">Сравнение</a></div>
 <div><h3>Покупателям</h3><a href="lease.html">Лизинг</a><a href="service.html">Сервис и запчасти</a><a href="${demo}">Запросить показ</a></div>
 <div><h3>Отдел продаж</h3>${phone}${email}<a href="contacts.html">Все контакты</a></div></div>
 <div class="legal"><span>© ZubrTrail</span><span>Автопоезда на панорамных баннерах — иллюстрации. Фотографии серийной техники доступны в каталоге.</span></div></div></footer><div role="status" id="notice"></div>`};
}
const technologies=[
 ['Задняя разгрузка','Для приёмных площадок, где автопоезд может встать задним бортом к месту выгрузки.',0],
 ['Боковая разгрузка','Если зерно принимают сбоку, уточните рабочую сторону и высоту проёма склада.',11],
 ['Подвижный пол','Пол перемещает щепу и опилки к задним дверям. При разгрузке кузов остаётся горизонтальным.',1]
];
export function home(){
 return `<section class="motion-hero"><img class="motion-bg" src="assets/img/hero.webp" alt="Красный автопоезд на фоне заката" fetchpriority="high">
 <div class="wrap">
 <p class="eyebrow">ZubrTrail / Инженерия перевозок</p>
 <h1>${['Современные','полуприцепы','<em>для ваших задач</em>'].map((line,i)=>`<span class="power-headline-line"><span class="power-headline-inner" style="--line-i:${i}">${line}</span></span>`).join(' ')}</h1>
 <p class="motion-lead">Техника для сельского хозяйства, строительства и промышленной логистики.</p>
 <div class="actions">${action('Выбрать полуприцеп ↗','catalog.html?kind=semi')}${action('Запросить показ ↗',demo,'glass')}</div>
 <div class="motion-facts"><span>22 исполнения</span><span>7 видов груза</span><span>Производство в Беларуси</span></div>
 </div></section>
 <section id="models" class="wrap section">${heading('Каталог','Модельный ряд')}
 <div class="motion-cards">${[1,0,3].map(n=>{
 const m=products[n];
 return `<a href="${page(m)}"><span class="motion-image"><img src="${picture(m)}" alt="${m.name}" loading="lazy"></span><div><small>${m.category}</small><h3>${m.id} ${arrow}</h3><p>${m.name}</p></div></a>`;
 }).join('')}</div>
 <div class="motion-all">${action('Все 22 исполнения ↗','catalog.html','outline')}</div></section>
 <section id="technology"><div class="wrap section">${heading('Инженерные решения','Технологии разгрузки')}
 <div class="motion-tech">${technologies.map(([name,desc,n],i)=>`<a href="${page(products[n])}"><strong>0${i+1}</strong><h3>${name}</h3><p>${desc}</p><b>${products[n].id} ${arrow}</b></a>`).join('')}</div>
 </div></section>
 <section class="wrap section"><div class="motion-plant">
 <div class="motion-image"><img src="${plantImage('plant')}" alt="${production.plant.alt}" loading="lazy"></div>
 <div>${heading('Бобруйск','Собственное<br>производство')}<p>Плазменная резка, сварка и сборка прицепной техники на заводе «Спецавтотехника».</p>
 ${action('Узнать о заводе ↗','about.html','outline')}${archiveNote}</div></div></section>
 <section class="wrap scenic-road"><img class="motion-bg" src="assets/img/road.webp" alt="Автопоезд на загородной трассе" loading="lazy">
 ${heading('ZubrTrail','Какой прицеп<br>нужен <em>вам?</em>')}${action('Подобрать по грузу ↗','select.html')}</section>
 <section class="wrap section" id="reading">${heading('Материалы','Перед покупкой')}
 <div class="motion-cards">${[[6,'Как сравнить зерновозы','compare.html?ids=sat500,sat510'],[2,'Что указать в задании на трал','request.html?topic=1&amp;model=sat173'],[4,'Как оформить лизинг','lease.html']].map(([n,name,href])=>`<a href="${href}"><span class="motion-image"><img src="${picture(products[n])}" alt="" loading="lazy"></span><div><h3>${name} ${arrow}</h3></div></a>`).join('')}</div></section>
 <div class="endcap"><div class="wrap"><div><h2>Обсудим вашу задачу</h2><p>Укажите груз и условия работы на маршруте.</p></div>${action('Запросить КП ↗','request.html','light')}</div></div>`;
}
