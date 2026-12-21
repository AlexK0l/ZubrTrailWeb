import {products, types, slug} from './data.mjs';
import {icon} from './layout.mjs';

export const kindName=m=>m.kind==='trailer'?'Прицеп':'Полуприцеп';
export const attributes=m=>`data-model="${slug(m)}" data-axis="${m.specs['Количество осей, шт']||''}" data-rear="${m.rear}" data-side-load="${m.side}" data-kind="${m.kind}" data-cargo="${m.cargo}" data-terms="${[m.id,m.name,kindName(m),m.category,types[m.cargo],m.tags,...Object.values(m.params)].join(' ')}"`;

export function catalogFilters(){
 const kinds=[['','Все'],['trailer','Прицепы'],['semi','Полуприцепы']];
 return `<form id="filters" class="catalog-filter" role="search" aria-label="Каталог техники">
 <fieldset class="kind-filter"><legend>Тип техники</legend>${kinds.map(([key,title])=>`<label>
 <input type="radio" name="kind" value="${key}" ${!key?'checked':''}>
 <span>${title}<b>${products.filter(m=>!key||m.kind===key).length}</b></span></label>`).join('')}</fieldset>
 <div class="catalog-inputs">
 <label>${icon('search')}<input type="search" name="q" aria-label="Поиск по модели или грузу" placeholder="Модель, индекс или груз" autocomplete="off"></label>
 <select name="cargo" aria-label="Вид груза"><option value="">Все грузы</option>${types.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select>
 <select name="axis" aria-label="Количество осей"><option value="">Все оси</option><option value="1">1 ось</option>${[2,3,4].map(n=>`<option value="${n}">${n} оси</option>`).join('')}</select>
 <select name="unload" aria-label="Разгрузка"><option value="">Разгрузка</option><option value="rear">Задняя</option><option value="side">Боковая</option></select>
 <button type="reset">Сбросить</button></div>
 </form>`;
}
export const emptyResults=`<div class="no-results" id="empty" hidden><h2>Подходящих моделей нет</h2><p>Попробуйте другой запрос или измените фильтры.</p><button class="btn red" type="reset" form="filters">Показать все модели</button></div>`;
