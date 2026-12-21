
import {icon} from './layout.mjs';

// Each image URL is taken from this model's main gallery, never a related product.
export function picture(m,i=0){
 const path=m.photos[i];
 return '../photos/'+path.split('/').at(-1);
}
export function equipmentGallery(m){
 const name=m.id+' · '+m.name;
 return `<section class="equipment-gallery" aria-label="Фото ${name}">
 <div class="main-photo"><button type="button" class="photo-view" aria-label="Увеличить фото ${m.id}">
 <img src="${picture(m)}" alt="${name}" fetchpriority="high"><span>${icon('plus')}</span></button>
 <span class="photo-count" aria-live="polite">1 / ${m.photos.length}</span></div>
 <div class="photo-strip">${m.photos.map((_,i)=>`<button type="button" aria-label="Фото ${i+1} из ${m.photos.length}" aria-pressed="${i===0}" data-frame>
 <img src="${picture(m,i)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>
 <dialog class="full-photo" aria-label="${name}">
 <button class="dismiss" aria-label="Закрыть фото" type="button">${icon('plus')}</button>
 <button class="rewind" aria-label="Предыдущее фото" type="button">${icon('prev')}</button>
 <img alt="${name}"><button type="button" class="advance" aria-label="Следующее фото">${icon('next')}</button>
 <div><strong>${m.id}</strong> <span aria-live="polite"></span></div></dialog></section>`;
}
export function specifications(m){
 return `<section class="tech-data" aria-label="Все характеристики">
 <div class="tech-title"><h2>Технические характеристики</h2>
 <a href="${m.source}" target="_blank" rel="noopener">Карточка на satpricep.by ↗</a></div>
 <dl>${Object.entries(m.specs).map(([field,value])=>`<div><dt>${field.replace('Объем кузова, м3','Объём кузова, м³').replace('Грузоподъемность','Грузоподъёмность').replace('Подъемная','Подъёмная').replace('Колеса (количество)','Колёса').replace('Запасные колеса','Запасные колёса').replace('Прицеп/ полуприцеп','Тип техники').replace('Масса снаряжённого полуприцепа, т','Снаряжённая масса, т')}</dt><dd>${value}</dd></div>`).join('')}</dl>
 <p>На фотографиях показан макет маркировки ZubrTrail. Характеристики приведены по данным производителя. Комплектацию уточняйте при заказе.</p>
 </section>`;
}
