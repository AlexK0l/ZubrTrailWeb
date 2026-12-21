
import {albumNote,sheetView} from './sheet.mjs';
import {products,page} from './data.mjs';
import {icon} from './layout.mjs';
import {mockName} from './brand/plates.mjs';

// Each image URL is taken from this model's main gallery, never a related product.
export function picture(m,i=0,original=false){
 const file=m.photos[i].split('/').at(-1);
 const mock=!original && mockName(file);
 return '../photos/'+(mock?'zubr/'+mock:file);
}
export function equipmentGallery(m){
 const name=m.id+' · '+m.name;
 return `<section class="equipment-gallery" aria-label="Фото ${name}">
 <div class="main-photo"><button type="button" class="photo-view" aria-label="Увеличить фото ${m.id}">
 <img src="${picture(m)}" alt="${name}" fetchpriority="high"><span>${icon('plus')}</span></button>
 <button type="button" class="view-source" ${picture(m)===picture(m,0,true)?'hidden':''}>Заводское фото</button>
 <span class="photo-count" aria-live="polite">1 / ${m.photos.length}</span></div>
 <div class="photo-strip">${m.photos.map((_,i)=>`<button type="button" aria-label="Фото ${i+1} из ${m.photos.length}" aria-pressed="${i===0}" data-frame>
 <img src="${picture(m,i)}" data-original="${picture(m,i,true)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>
 ${albumNote(m)}\n <dialog class="full-photo" aria-label="${name}">
 <button class="dismiss" aria-label="Закрыть фото" type="button">${icon('plus')}</button>
 <button class="rewind" aria-label="Предыдущее фото" type="button">${icon('prev')}</button>
 <img alt="${name}"><button type="button" class="advance" aria-label="Следующее фото">${icon('next')}</button>
 <div><strong>${m.id}</strong> <span aria-live="polite"></span></div></dialog></section>`;
}
export function specifications(m){
 const alternatives=products.filter(o=>o.id===m.id&&o!==m);
 return `<section class="tech-data" aria-label="Все характеристики">
 ${alternatives.length?`<details class="sheet-others"><summary>Другие исполнения ${m.id} · ${alternatives.length}</summary><div class="siblings">${alternatives.map(o=>`<a href="${page(o)}">${o.name} ↗</a>`).join('')}</div></details>`:''}
 <div class="tech-title"><h2>Технические характеристики</h2>
 <a href="${m.source}" target="_blank" rel="noopener">${m.sheet?'Фото модели на satpricep.by':'Карточка на satpricep.by'} ↗</a></div>
 <dl>${Object.entries(m.specs).map(([field,value])=>`<div><dt>${field.replace('Объем кузова, м3','Объём кузова, м³').replace('Грузоподъемность','Грузоподъёмность').replace('Подъемная','Подъёмная').replace('Колеса (количество)','Колёса').replace('Запасные колеса','Запасные колёса').replace('Прицеп/ полуприцеп','Тип техники').replace('Масса снаряжённого полуприцепа, т','Снаряжённая масса, т')}</dt><dd>${value}</dd></div>`).join('')}</dl>
 ${sheetView(m)}
 <div class="spec-actions"><button type="button" class="btn outline" data-print>${icon('print')} Печать / PDF</button><a class="btn black" href="request.html?model=${m.key}&amp;topic=5">Уточнить наличие</a></div>
 <p>${m.photos.some((_,i)=>picture(m,i)!==picture(m,i,true))?'Маркировка ZubrTrail на отдельных фото смоделирована с помощью ИИ. Кнопка «Заводское фото» показывает оригинал.':'На заводских фотографиях сохранена исходная маркировка.'} Характеристики приведены по данным производителя. Комплектацию уточняйте при заказе.</p>
 </section>`;
}
