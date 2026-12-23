export const e=s=>String(s??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
export const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
export const uniq=a=>[...new Set(a)];
export const qty=n=>n+' '+(n%100>=11&&n%100<=14?'исполнений':n%10===1?'исполнение':[2,3,4].includes(n%10)?'исполнения':'исполнений');
export const quote=(model='',action='Запросить КП',style='red')=>`<button class="btn ${style}" data-quote="${e(model)}" data-action="${e(action)}">${e(action)}${icon('arrow')}</button>`;
const strokes={arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7 7-7-7 7-7',up:'M5 19 19 5M6 5h13v13',chevron:'m6 9 6 6 6-6',compare:'M5 20V9m7 11V3m7 17v-8',search:'M20 20l-5-5m2-6a7 7 0 1 1-14 0 7 7 0 1 1 14 0',close:'M5 5l14 14m0-14L5 19',menu:'M3 6h18M3 12h18M3 18h18',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',plus:'M12 5v14M5 12h14',play:'M6 4v16l13-8z',save:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',check:'m3 12 6 6L21 5',phone:'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5q0 2-4 1Q4 18 3 6q0-3 1-3',tune:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
export function icon(name){return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`}
export const link=(url,txt,cls='red',i='arrow')=>`<a href="${e(url)}" class="btn ${cls}">${e(txt)}${icon(i)}</a>`;
export const media=(name,alt,lazy=true,cls='')=>`<img${cls?` class="${e(cls)}"`:''} src="media/${e(name)}" alt="${e(alt)}" ${lazy?'loading="lazy" decoding="async"':'fetchpriority="high"'}>`;
export const family=(d,id)=>d.families.find(f=>f.id===id);
export const modelPath=id=>'model-'+id.toLowerCase().replace('к','k');
export const page=m=>modelPath(m.id)+'.html?edition='+m.key;
export const get=(d,key)=>d.models.find(m=>m.key===key);
export const compare=m=>`<button class="compare icon" data-compare="${m.key}" aria-pressed="false" aria-label="Сравнить ZubrTrail ${m.id} · ${e(m.name)}" title="Добавить к сравнению">${icon('compare')}</button>`;
export function range(v){
 let a=Math.min(...v),b=Math.max(...v);return a===b?fmt(a):fmt(a)+'–'+fmt(b)
}
const norm=v=>String(v).toLowerCase().replace(/сат|sat|zubrtrail|зубртрейл/gu,'').replace(/ё/g,'е').replace(/47к/g,'47k').replace(/[\s._·-]/g,'');
export function search(m,q,d){
 const query=norm(q);if(!query)return true;
 if(/^(?:\d{3}|47k)$/.test(query))return norm(m.id)===query;
 if(/^\d{4}$/.test(query))return m.index===query;
 if(/^(?:\d{3}|47k)\d{4}$/.test(query))return norm(m.id)+m.index===query;
 const terms=[m.id+m.index,m.name,family(d,m.id)?.name,m.key,...['type','cargo','industry','unload','task'].flatMap(n=>m[n].map(k=>d.groups[n][k])),...Object.values(m.specs)];
 return q.trim().split(/\s+/).every(t=>terms.some(s=>norm(s).includes(norm(t))));
}
export const filterLabels={type:'Тип техники',task:'Назначение',cargo:'Груз',industry:'Отрасль',ax:'Оси и схема',vol:'Объём кузова, м³',payload:'Грузоподъёмность, т',material:'Материал кузова или платформы',unload:'Разгрузка',make:'Производитель осей',available:'Наличие'};
export function matches(m,state,d,skip){
 if(!search(m,state.q||'',d))return false;
 for(const k of Object.keys(filterLabels)){
  const value=state[k];if(k===skip||!value)continue;
  if(k==='ax'&&value==='4'&&m.ax==='3+1')continue;
  if(![m[k]].flat().map(String).includes(value))return false;
 }
 return true;
}
export function facets(d,state){
 return Object.entries(filterLabels).map(([k,label])=>{
  const others=d.models.filter(m=>matches(m,state,d,k));
  const values=d.groups[k]?Object.keys(d.groups[k]):uniq(d.models.flatMap(m=>m[k]).map(String)).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
  const absent=state[k]&&!values.includes(state[k]);
  return `<label>${label}<select name="${k}"><option value="">Все</option>${absent?`<option value="${e(state[k])}" selected disabled>${e(state[k])} (0)</option>`:''}${values.map(v=>{
   const count=others.filter(m=>matches(m,{[k]:v},d)).length;
   return `<option value="${e(v)}" ${state[k]===v?'selected':''} ${count?'':'disabled'}>${e(d.groups[k]?.[v]??v.replace('.',','))} (${count})</option>`
  }).join('')}</select></label>`;
 }).join('');
}
export const pickerGroups={cargo:'По грузу',type:'По типу техники',industry:'По отрасли'};
export function choices(d,kind){
 const tiles={cargo:[0,1,2,'500','150','700','47К','197','173'],type:['510','545','150','700','47К','197','173'],industry:[0,1,3,4,'500','welding.webp']};
 return Object.entries(d.groups[kind]).map(([key,title],i)=>{
  const m=d.models.filter(o=>o[kind].includes(key));
  if(!m.length)return '';
  const photo=tiles[kind][i]??m[0].id;
  const image=typeof photo==='number'?`<span class="crop" style="--x:${photo%3};--y:${Math.floor(photo/3)}">${media('cargo.webp','')}</span>`:media(family(d,photo)?.main.photos[0]||(photo.endsWith('.webp')?photo:m[0].photos[0]),'');
  return `<a class="choice" href="${kind}-${key}.html" data-pick="${kind}:${key}">${image}<span class="choice-count">${qty(m.length)}</span><strong>${title}</strong><i>${icon('up')}</i></a>`;
 }).join('');
}
function stats(ms){
 const s=ms[0].specs,vol=ms.flatMap(x=>x.vol);
 let dimension;
 if(vol.length)dimension=['Кузов',range(vol)+' м³'];
 else if(s['Длина грузовой части платформы, мм'])dimension=['Платформа',fmt(Number(s['Длина грузовой части платформы, мм'])/1000)+' м'];
 else if(s['Вместимость КРС (МРС)']){
  const heads=ms.map(m=>m.specs['Вместимость КРС (МРС)'].match(/\d+/g));
  dimension=['КРС / МРС',range(heads.map(h=>h[0]))+' / '+range(heads.map(h=>h[1]))];
 }else dimension=['Полная масса',fmt(Number(s['Полная масса, кг'])/1000)+' т'];
 const facts=[dimension,['Оси',uniq(ms.map(x=>x.ax)).sort().join(' / ')],['Груз',range(ms.flatMap(x=>x.payload))+' т']];
 return '<dl class="facts">'+facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${e(value)}</dd></div>`).join('')+'</dl>';
}
export function card(d,f,ms,mode='series'){
 const single=mode==='edition',m=ms.find(m=>m.key===f.main.key)||ms[0],href=mode==='series'?modelPath(m.id)+'.html':page(m);
 return `<article class="card">
 <div class="photo motion-image"><a href="${href}">${media(m.photos[0],'Серия ZubrTrail '+m.id)}</a>${compare(m)}
 <button class="quick" data-quick="${m.key}">Быстрый просмотр ${icon('plus')}</button></div>
 <div class="copy"><div class="caps">${single?e(m.name):qty(ms.length)}</div><h3><a href="${href}">ZubrTrail ${m.id}</a></h3><p>${e(f.name)}</p>${stats(ms)}
 ${single?`<div class="availability">${e(d.groups.available[m.available])}${m.price?' · '+e(m.price):''}</div>`:`<small>${ms.length>1?'Диапазоны по исполнениям. ':''}Выбрано · ${e(m.name)}</small>`}
 ${ms.some(x=>x.note)?`<small class="sheet-flag">${ms.length>1?'Есть исполнения с примечаниями':m.page?'Уточните данные у завода · стр. '+m.page:'Уточните данные у завода'}</small>`:''}
 <div class="actions">${link(href,'Подробнее','dark')}${quote(m.key,'Запросить КП','border')}</div></div></article>`
}
export function results(d,ms,series=false){
 if(!ms.length)return `<div class="empty"><h3>Подходящих исполнений нет</h3><p>Измените запрос или снимите часть фильтров.</p><button class="btn dark" data-reset>Сбросить всё</button> ${quote('','Подобрать комплектацию','border')}</div>`;
 if(series)return uniq(ms.map(m=>m.id)).map(id=>card(d,family(d,id),ms.filter(m=>m.id===id),'filtered')).join('');
 return ms.map(m=>card(d,family(d,m.id),[m],'edition')).join('');
}
export const specRows=m=>Object.entries(m.specs).map(([k,v])=>`<div><dt>${e(k.replace('Объем кузова, м3','Объём кузова, м³').replace('Прицеп/ полуприцеп','Тип техники').replace('Грузоподъемность','Грузоподъёмность'))}</dt><dd>${e(v)}</dd></div>`).join('');
export const warning=m=>m.note?`<p class="warning">${e(m.note)}</p>`:'';
export const origin=m=>m.page?'Габаритный каталог ZubrTrail · ноябрь 2026 · стр. '+m.page:'Данные производителя · '+(m.index||'серия '+m.id);
export function selector(d,m,group='edition'){
 return `<label class="version">Выберите исполнение<select data-select="${group}">${d.models.filter(x=>x.id===m.id).map(x=>`<option value="${x.key}" ${x.key===m.key?'selected':''}>${e(x.name)}</option>`).join('')}</select></label>`
}
export function model(d,m,quick=false){
 const f=family(d,m.id);
 return `<div class="product ${quick?'compact':''}">
 <div class="album"><button data-zoom="${m.key}" class="big-photo" aria-label="Открыть фотографию">${media(m.photos[0],'Заводское фото серии '+m.id,false)}${icon('plus')}</button>
 <div class="thumbs">${m.photos.map((v,i)=>`<button aria-label="Фотография ${i+1}" data-thumb="${i}" aria-pressed="${!i}">${media(v,'')}</button>`).join('')}</div>
 <small>Фото серии. Детали выбранного исполнения смотрите в спецификации.</small></div>
 <div class="factsbox"><span class="kicker">${e(f.name)}</span><${quick?'h2':'h1'}>ZubrTrail ${m.id}</${quick?'h2':'h1'}><p>${e(f.description)}</p>${selector(d,m,quick?'quick':'model')}${stats([m])}
 ${warning(m)}<b class="availability">${d.groups.available[m.available]}${m.price?' · '+e(m.price):''}</b>
 <div class="actions">${quote(m.key)}${quick?link(page(m),'Подробнее','border'):quote(m.key,'Узнать цену','border')}${compare(m)}</div></div>
 </div>
 ${quick?'':`<section class="section techspec" id="spec"><div><h2>Характеристики</h2><p>${origin(m)}</p>
 <dl class="spec">${specRows(m)}</dl><div class="actions">${quote(m.key,'Подобрать комплектацию','dark')}${link('lease.html?edition='+m.key,'Рассчитать лизинг','border')}</div></div>
 <div><h3>Документы</h3>${m.drawing?`<a class="drawing" href="media/${m.drawing}" target="_blank" rel="noopener">${media(m.drawing,'Габариты ZubrTrail '+m.id)}Открыть чертёж ${icon('up')}</a>`:'<p>Габариты указаны в таблице. Чертёж запросите у инженера.</p>'}
 <div class="actions"><a download href="specs/${m.key}.html" class="btn border" data-doc="${m.key}">Спецификация ${icon('save')}</a><button class="btn border" data-print>Печать / PDF</button></div>
 <h3>Комплектация и опции</h3><p>${e(f.options)}. Состав и совместимость оборудования согласуются с инженером.</p>
 <h3>Условия покупки</h3><p>${e(m.terms||'Прямая покупка на заводе или подбор финансирования. Стоимость и срок поставки зависят от исполнения.')}</p>
 ${f.video?(/^[\w.-]+\.(mp4|webm)$/i.test(f.video)?`<video controls preload="none" width="100%" src="media/${e(f.video)}"></video>`:link(f.video,'Видео завода','dark','play')):link(d.company.rutube,'Видеоканал завода','border','play')} <a class="textlink" href="${e(m.source||'factory.html')}">Источник данных ↗</a></div></section>`}`
}
export function comparison(d,rows,diff){
 const items=rows.map(k=>get(d,k)).filter(Boolean);
 const pick=`<label class="version">Добавить исполнение<select data-add><option value="">Выберите модель</option>${d.families.map(f=>`<optgroup label="ZubrTrail ${f.id}">${d.models.filter(m=>m.id===f.id&&!rows.includes(m.key)).map(m=>`<option value="${m.key}">${m.id} · ${e(m.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
 const tools=`<div class="comparetools">${rows.length<4?pick:''}<label class="check"><input type="checkbox" data-diff ${diff?'checked':''}>Только различия</label><button class="textlink" data-empty>Очистить</button></div>`;
 if(!items.length)return tools+`<div class="empty"><h2>Выберите до четырёх исполнений</h2>${link('catalog.html','В каталог')}</div>`;
 const cols=items.map(m=>{
  const f=family(d,m.id),s=m.specs;
  const details={...s};
  for(const key of ['Объём кузова, м³','Объем кузова, м3','Груз, кг','Грузоподъёмность, т','Грузоподъемность, т','Полная масса, кг','Снаряжённая масса, кг (±3%)','Масса снаряжённого полуприцепа, т','Тип разгрузки','Материал кузова / платформы','Количество осей, шт','Схема осей'])delete details[key];
  return {'Объём, м³':m.vol.join(' / '),'Снаряжённая масса, кг (±3%)':s['Снаряжённая масса, кг (±3%)']||fmt(parseFloat(s['Масса снаряжённого полуприцепа, т'].replace(',','.'))*1000),
   'Груз, т':m.payload.map(fmt).join(' / '),'Полная масса, кг':s['Полная масса, кг'],'Оси':m.ax,'Материал кузова / платформы':d.groups.material[m.material],'Разгрузка':s['Тип разгрузки'],'Комплектация':f.name,'Опции для согласования':f.options,...details,'Страница каталога':m.page,'Примечание':m.note};
 });
 const order=uniq(cols.flatMap(o=>Object.keys(o)));
 return tools+`<div class="compare-grid" style="--n:${items.length}"><div class="cells comp-head">${items.map(m=>`<div><a href="${page(m)}">${media(m.photos[0],m.id)}<b>ZubrTrail ${m.id}</b></a><small>${e(m.name)}</small><button class="icon" data-remove="${m.key}" aria-label="Убрать ${e(m.name)}">${icon('close')}</button></div>`).join('')}</div>
 ${order.map(k=>{const values=cols.map(c=>c[k]||'—'),different=uniq(values).length>1;return (!different&&diff)||values.every(v=>v==='—')?'':`<div class="line ${different?'different':''}"><b>${e(k)}</b><div class="cells">${values.map(v=>`<span>${e(v)}</span>`).join('')}</div></div>`}).join('')}
 <div class="line"><b>Габариты и документы</b><div class="cells">${items.map(m=>`<div>${m.drawing?`<a class="textlink" href="media/${m.drawing}" target="_blank" rel="noopener">Чертёж ↗</a>`:''}<a class="textlink" href="specs/${m.key}.html" download data-doc="${m.key}">Спецификация ↓</a>${quote(m.key)}</div>`).join('')}</div></div></div>
 <p>Прочерк означает, что показатель не приведён. Размеры указаны на заводских чертежах или в таблице конкретного исполнения.</p>`;
}
export function application(d,m,action){
 return `<form id="requestForm" method="dialog"><span class="kicker">Связаться с заводом</span><h2 id="formTitle">${e(action)}</h2>
 <label>Модель и исполнение<select name="edition"><option value="">Подобрать с инженером</option>${d.families.map(f=>`<optgroup label="ZubrTrail ${f.id}">${d.models.filter(n=>n.id===f.id).map(n=>`<option ${n.key===m?.key?'selected':''} value="${n.key}">${n.id} · ${e(n.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <div class="pair"><label>Имя *<input autocomplete="name" name="person" required maxlength="70" pattern=".*\\S.*"></label><label>Телефон *<input name="phone" type="tel" autocomplete="tel" required maxlength="24" placeholder="+375"></label></div>
 <label>Регион<input name="region" maxlength="100" autocomplete="address-level1"></label>
 <label>Комментарий<textarea name="comment" rows="3" maxlength="1500" placeholder="Груз, маршрут, особенности заказа"></textarea></label>
 <input name="website" class="trap" tabindex="-1" aria-hidden="true" autocomplete="off">
 <label class="check"><input type="checkbox" required name="consent"><span>Соглашаюсь на <a href="privacy.html" target="_blank">обработку персональных данных</a> для ответа на запрос *</span></label>
 <small>Демонстрационный режим. Форма подготовит письмо на ${e(d.company.email)}. Отправку нужно подтвердить в почтовой программе.</small>
 <button class="btn red">Подготовить заявку ${icon('arrow')}</button></form>`
}
export function payment(price,advance,rate,months){
 if(![price,advance,rate,months].every(Number.isFinite)||price<=0||advance<0||advance>=100||rate<0||months<1||!Number.isInteger(months))return null;
 const r=rate/1200,down=price*advance/100,amount=price-down;
 const monthly=r?amount*r/(1-(1+r)**-months):amount/months;
 return {monthly,total:monthly*months+down,down};
}
