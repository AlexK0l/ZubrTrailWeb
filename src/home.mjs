import {products, types, variants, scenarios, slug, page} from './data.mjs';
import {action, art, brand, cargos, compareBtn, endcap, grid, heading, icon, label, ownerLinks, params} from './layout.mjs';

function drive(){
 return `<section class="cinema" aria-label="Техника в работе" aria-roledescription="Карусель">
 <div aria-live="polite">${scenarios.map(([name,title,copy,img],i)=>`
 <article data-slide ${i?'hidden':''}>
 <img class="backdrop" alt="" src="assets/img/${img}.webp" ${i?'loading="lazy"':'fetchpriority="high"'}>
 <div class="wrap story">
 ${label('ZubrTrail &nbsp; / &nbsp; Сделано в Беларуси')}
 <h${i?2:1}>${title}</h${i?2:1}>
 <p>${copy}</p>
 <div class="actions">${action('Каталог техники','catalog.html','red','grid')}${action('Подобрать по грузу','select.html','glass')}</div>
 </div>
 <div class="caption"><a href="${page(products[i])}"><strong>${products[i].id}</strong> ${products[i].name} ${icon('plus')}</a></div>
 </article>`).join('')}</div>
 <div class="wrap film-controls">
 <button class="square" data-move="-1" aria-label="Предыдущий сюжет">${icon('prev')}</button>
 <button class="square" data-move="1" aria-label="Следующий сюжет">${icon('next')}</button>
 <div class="markers">${scenarios.map(([name],i)=>`<button data-index="${i}" aria-label="${name}" aria-pressed="${!i}"></button>`).join('')}</div>
 </div></section>
 <section class="wrap section">${heading('Что перевозите?','Другой груз','request.html?topic=1')}${cargos()}</section>
 <section class="pale"><div class="wrap section">${heading('Модельный ряд','Все модели')}${grid(products.slice(0,3))}</div></section>
 <section class="plant-split"><img loading="lazy" src="assets/img/plant.webp" alt="Сварка рамы в цехе"><div>${label('Бобруйск, Беларусь')}<h2>Завод «Спецавтотехника»</h2><p>Проектируем и выпускаем технику для сельского хозяйства, строительства и промышленности. Подбираем кузов и шасси под ваш груз и тягач.</p>${action('О производстве','about.html')}</div></section>
 ${ownerLinks}`;
}
const showroom=[products[6],products[1],products[2],products[3],products[4],products[5]];
function pro(){
 return `<section class="wrap show">
 <div aria-live="polite">${showroom.map((m,i)=>`
 <article data-showcase ${i?'hidden':''}>
 <div class="show-copy">${label('Полуприцепы ZubrTrail')}<h${i?2:1}>${m.id}</h${i?2:1}>
 <h3>${m.name}</h3>
 ${params(m,2)}
 <div class="actions">${action('О модели',page(m))}${compareBtn(m)}</div>
 </div><a href="${page(m)}" class="big-art" aria-label="Характеристики ${m.id}">${art(m)}</a>
 </article>`).join('')}</div>
 <div class="range" aria-label="Выбрать груз">${showroom.map((m,i)=>`<button data-exhibit="${i}" aria-pressed="${!i}">${art(m)}<span>${types[m.cargo]}</span></button>`).join('')}</div>
 </section>
 <section class="pale"><div class="wrap section">${heading('Подбор техники','Открыть каталог')}
 <form class="finder" action="catalog.html"><label>Вид груза<select name="cargo"><option value="">Любой груз</option>${types.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
 <label>Модель или назначение<input name="q" placeholder="Например, SAT500 или трал"></label><button class="btn black">Найти технику</button></form>
 ${grid([products[0],products[6],products[2]])}
 </div></section>
 <section class="wrap duel section"><div>${label('Сравнение моделей')}<h2>Разгрузка сзади или сбоку?</h2><p>У SAT500 и SAT510 одинаковый диапазон объёма кузова в выбранных комплектациях. Выбор зависит от того, как устроена приёмка зерна.</p>${action('Сравнить зерновозы','compare.html?ids=sat500,sat510','black','compare')}</div><img src="assets/img/grain.webp" alt="Зерновоз на дороге у элеватора" loading="lazy"></section>
 ${ownerLinks}${endcap()}`;
}
function works(){
 return `<section class="forge">
 <img src="assets/img/plant.webp" fetchpriority="high" alt="Сварка стальной рамы полуприцепа">
 <div class="wrap"><div class="forge-copy">
 ${label('Завод «Спецавтотехника»')}
 <h1>Сделано<br>в Бобруйске</h1>
 <p>Серийные прицепы и полуприцепы.<br>Разработка под вашу задачу.</p>
 <div class="actions">${action('Обсудить проект','request.html?topic=1','black')}${action('О заводе','about.html','glass')}</div>
 </div></div></section>
 <section class="works-strip"><div class="wrap"><p><b>1946</b>Начало истории завода</p><p><b>1997</b>Выпуск прицепов становится основным направлением</p><p><b>2026</b>Появление марки ZubrTrail</p></div></section>
 <section class="wrap section">${heading('Серийная техника','Весь каталог')}
 <div class="industries">${[0,2,1].map(n=>`<a href="${page(products[n])}"><img src="assets/img/${scenarios[n][3]}.webp" alt="" loading="lazy"><div><span>${products[n].id}</span><h3>${['Зерновозы','Подвижный пол','Тяжеловозы'][n]}</h3></div>${icon('plus')}</a>`).join('')}</div></section>
 <section class="pale"><div class="wrap section custom"><div>${label('По техническому заданию')}<h2>От груза<br>к конструкции</h2><p>Для первичного подбора достаточно описать три условия перевозки.</p>${action('Составить задание','request.html?topic=1')}</div>
 <div class="notes"><div><h3>Груз</h3><p>Вес, объём и габариты партии. Для сыпучих материалов важна насыпная плотность.</p></div><div><h3>Тягач</h3><p>Модель, высота седла и допустимая нагрузка на сцепное устройство.</p></div><div><h3>Площадка</h3><p>Порядок загрузки и выгрузки, место для манёвра и высота ворот.</p></div></div></div></section>
 ${ownerLinks}`;
}
export const homes={drive,pro,works};

export function gallery(){
 return `<!doctype html><html lang="ru"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>ZubrTrail — варианты сайта</title><link rel="icon" href="drive/assets/bison.svg"><link rel="stylesheet" href="drive/assets/site.css"></head>
 <body class="gallery"><main class="wrap">
 <div class="gallery-top">${brand.replace('assets/','drive/assets/')}<span>Дизайн сайта &nbsp; / &nbsp; 2026</span></div>
 <h1>Три варианта сайта</h1>
 <div class="previews">${Object.entries(variants).map(([v,[name,tag,img,desc]])=>`<a href="${v}/index.html" class="preview ${v}-preview">
 <img src="${v}/assets/img/${img}.webp" alt=""><div><span>${tag}</span><h2>${name}</h2><p>${desc}</p><b>Открыть сайт</b></div></a>`).join('')}</div>
 </main></body></html>`;
}
