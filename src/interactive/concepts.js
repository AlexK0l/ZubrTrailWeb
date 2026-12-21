'use strict';
const $=s=>document.querySelector(s),site=$('#site'),modal=$('#modal');
const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const actions={};
const paths={
 search:'M18 18l4 4 M20 11a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 close:'M5 5l14 14m0-14L5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',tick:'M3 13l6 6L21 5',
 catalog:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 filter:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 menu:'M2 5h20M2 12h20M2 19h20',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 doc:'M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h6',
 phone:'M7 2l3 5-3 3q2 5 7 7l3-3 5 3-1 4c-9 3-21-9-19-18z',
 zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 tools:'M21 5l-4 4-2-2 4-4a6 6 0 0 0-8 7L3 18a2 2 0 0 0 3 3l8-8a6 6 0 0 0 7-8z'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const btn=(a,t,cls='',label='')=>`<button type="button" class="${cls}" data-act="${a}" ${label?'aria-label="'+esc(label)+'"':''}>${t}</button>`;
const pic=(m,j=0,cls='',original=false)=>`<img class="${cls}" alt="${esc(m.label+' · '+m.name)}" src="${m.pics[j][original?1:0]||m.pics[j][0]}" ${cls==='thumb'?'loading="lazy"':''}>`;
const pill=(n,w=['исполнение','исполнения','исполнений'])=>n+' '+w[n%100>10&&n%100<15?2:n%10===1?0:[2,3,4].includes(n%10)?1:2];
const logo=dark=>`<img class="logo" src="assets/logo${dark?'-outline':''}.svg" alt="ZubrTrail">`;
const phone=`<a class="phone" href="tel:+375296520045">${icon('phone')} +375 29 652-00-45</a>`;
const details=['Зерновозы','Самосвалы','Подвижный пол','Тралы','Контейнеровозы','Скотовозы','Панелевозы'];
const sectors=[['Агрокомплекс',[0,5]],['Строительство',[1,3,6]],['Лесная отрасль',[2]],['Логистика',[4,3]]];
const mockups=['По грузу','Закупка','Паспорт'];
const crops=[[0,0],[1,0],[2,0],[0,1],null,[2,1],null];
const filters=()=>({q:'',cargo:'',axis:'',unload:'',kind:'',industry:''});
let version=9, active=0, grouping='g', params=filters(), order=filters(), current=0,frame=0,asShot=false,tab='intro',quick=0;
let cart={},example=false,timer;
const canon=x=>x.toLowerCase().replace(/сат|sat|zubrtrail/gu,'').replace(/[\s·_-]/gu,'');
const searchMatch=(m,q)=>{
 const query=canon(q).replace(/к/g,'k');
 if(!query)return true;
 if(/^\d{2,3}k?$/.test(query))return canon(m.code).replace(/к/g,'k').startsWith(query)||canon(m.name).includes(query+'м³');
 return canon([m.id,m.code,m.name,m.label,m.tags,m.category].join(' ')).replace(/к/g,'k').includes(query);
};
const match=(m,f)=> searchMatch(m,f.q)
 &&(f.cargo===''||m.cargo===+f.cargo)&&(f.axis===''||m.axis===f.axis)&&(!f.kind||m.kind===f.kind)
 &&(f.industry===''||sectors[+f.industry][1].includes(m.cargo))&&(!f.unload||m[f.unload]);
const find=f=>items.filter(m=>match(m,f));
const getTotal=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const firstParam=m=>Object.entries(m.params)[0];
const info=(m,n=4)=>`<dl class="facts">${Object.entries(m.params).slice(0,n).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function toast(message){clearTimeout(timer);$('#notice').textContent=message;timer=setTimeout(()=>$('#notice').textContent='',2500)}
function show(title,body,mode=''){
 modal.className=mode;
 modal.innerHTML=`<div class="dh"><h2 id="modalHeading">${title}</h2>${btn('close',icon('close'),'square','Закрыть')}</div><div class="db">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function header(dark){
 const links=btn('choose','Подбор')+btn('quote:stock','Наличие')+btn('quote:lease','Лизинг')+btn('service','Сервис и запчасти')+btn('plant','О заводе');
 return `<header class="${dark?'dark':''}">${btn('home',logo(dark),'brand','На главную')}${btn('catalog',icon('catalog')+'Каталог','navcat catalog-link')}<nav aria-label="Разделы сайта">${links}</nav>${phone}${btn('request','Запросить КП','cta')}${btn('menu',icon('menu'),'square hamb','Меню')}</header>`;
}
const foot=()=>`<footer><div>${logo(true)}<span>Бобруйск, Беларусь</span></div><div>${btn('catalog','Каталог техники')}${btn('service','Сервис и запчасти')}${btn('contacts','Контакты')}</div><div>${phone}${btn('request','Запросить КП','cta')}</div><small>Проект оформления ZubrTrail. На пяти снимках показан макет маркировки. Заводские оригиналы доступны в паспорте модели. Иллюстрации грузов, восстановленные фото завода и отдельные кадры техники подготовлены с помощью ИИ. Заявки остаются в браузере.</small></footer>`;
const search=(id,f,placeholder='Модель или тип техники')=>`<label class="search">${icon('search')}<input type="search" spellcheck="false" autocomplete="off" data-search="${id}" aria-label="Поиск по каталогу" value="${esc(f.q)}" placeholder="${placeholder}"></label>`;
function select(field,title,options,f){
 return `<label class="selector"><select data-set="${field}" aria-label="${title}"><option value="">${title}</option>${options.map(([id,n])=>`<option value="${id}" ${String(id)===f[field]?'selected':''}>${n} (${find({...f,[field]:String(id)}).length})</option>`).join('')}</select></label>`;
}
const filtersRow=(f,all=false)=>`<div class="bar">${all?select('cargo','Все грузы',goods.map((n,i)=>[i,n]),f):''}${select('kind','Тип техники',[['semi','Полуприцеп'],['trailer','Прицеп']],f)}${select('axis','Число осей',[1,2,3,4].map(i=>[i,pill(i,['ось','оси','осей'])]),f)}${select('unload','Разгрузка',[['side','Боковая'],['rear','Задняя']],f)}${btn('reset','Сбросить','reset')}</div>`;
function shot(i){
 if(crops[i]){
  const [x,y]=crops[i];
  return `<span class="mat" style="--dx:${(x+.5)/3*-100}%;--dy:${(y+.5)/2*-100}%"><img src="assets/img/cargo.webp" alt=""></span>`;
 }
 return `<span class="mat single"><img src="${items[i===4?4:16].pics[1][0]}" alt=""></span>`;
}
function choices(){
 const isSector=grouping==='s',labels=grouping==='g'?goods:grouping==='t'?details:sectors.map(s=>s[0]);
 return labels.map((name,i)=>{
  const k=isSector?[0,1,2,4][i]:i;
  const count=items.filter(m=>isSector?sectors[i][1].includes(m.cargo):m.cargo===k).length;
  return `<div class="blade ${i===active?'active':''}">${shot(k)}
  <button class="bladePick" aria-pressed="${i===active}" data-act="pick:${i}" aria-label="${name}, ${pill(count)}"><span>${name}</span>${icon('plus')}</button>
  <div class="caption"><div class="mark">${pill(count)}</div><h2>${name}</h2>${btn('list','Подобрать технику','cta white')}</div></div>`;
 }).join('');
}
function cargoHome(){
 return `${header(false)}<main>
 <div class="intro"><h1>${grouping==='g'?'Что вы перевозите?':grouping==='t'?'Какая техника нужна?':'Ваша отрасль'}</h1>
 <div class="groups">${[['g','По грузу'],['t','По типу'],['s','По отрасли']].map(([k,t])=>btn('group:'+k,t,grouping===k?'on':'')).join('')}</div></div>
 <div id="blades">${choices()}</div>
 <div class="bridge"><strong>Знаете модель?</strong>${search('cargo',params,'Например, ZubrTrail 500 или 2216')}${btn('catalog',icon('catalog')+'Весь каталог · '+items.length,'flat')}</div>
 <section id="results" class="area"><div id="facets"></div><div id="cards"></div></section>
 <div class="help"><h2>Нужна особая комплектация?</h2>${btn('quote:engineering','Задать вопрос инженеру','cta')}</div></main>${foot()}`;
}
function applyPick(){
 params=filters();
 if(active>=0)params[grouping==='s'?'industry':'cargo']=String(active);
}
function catalogCards(){
 const found=find(params);
 const group=params.industry!==''?sectors[+params.industry][0]:params.cargo!==''?details[+params.cargo]:'Все модели';
 $('#cards').innerHTML=`<div class="row cap"><h2>${params.q?'Результаты поиска':group}</h2><span aria-live="polite">${pill(found.length)}</span></div>
 <div class="cards">${found.map(m=>`<article>
 <button class="cover" data-act="quick:${m.index}" aria-label="Быстрый просмотр ${m.label}">${pic(m,0,'thumb')}<span>${icon('zoom')}</span></button>
 <div class="captionCard"><h3>${m.id}</h3><p>${m.name}</p>${info(m,2)}
 <div class="pair">${btn('quick:'+m.index,'Подробнее','flat')}${btn('one:'+m.index,'Запросить КП','cta')}</div></div></article>`).join('')}</div>${found.length?'':empty()}`;
}
function empty(){return `<div class="empty"><p>По этим условиям нет исполнений. Измените один из фильтров или очистите поиск.</p>${btn('reset','Все '+pill(items.length),'flat')}</div>`}
function listUpdate(){
 if(version===9){$('#facets').innerHTML=filtersRow(params,active<0);catalogCards()}
 if(version===10){$('#facets').innerHTML=filtersRow(order,true);matrix()}
}
function procurement(){
 return `${header(true)}<main class="proc">
 <div class="worktitle"><div><h1>Комплектация парка</h1><p>Выберите исполнения и укажите количество для общего запроса цены.</p></div>${btn('jumpOrder',icon('doc')+'<span id="qty"></span>','flat')}</div>
 <div class="split"><section id="results"><div class="topsearch">${search('proc',order,'Поиск по модели, грузу или назначению')}<span id="found" aria-live="polite"></span></div><div id="facets"></div><div id="matrix"></div></section>
 <aside id="basket" aria-label="Состав запроса"></aside></div></main>${foot()}`;
}
function matrix(){
 $('#matrix').classList.remove('matrix-arrive');
 const found=find(order);
 $('#found').textContent=pill(found.length);
 $('#matrix').innerHTML=found.length?`<div class="itemline legend"><span>Модель и исполнение</span><span>Параметр</span><span>Оси</span><span>В заявку</span></div>`+found.map(m=>`<div class="itemline ${cart[m.index]?'incart':''}">
 <button data-act="quick:${m.index}" class="itemlink">${pic(m,0,'thumb')}<span><b>${m.id}</b><small>${m.name}</small></span></button>
 <div class="char"><strong>${firstParam(m)[1]}</strong><small>${firstParam(m)[0]}</small></div>
 <div class="axle">${m.specs['Схема осей']||m.axis||'Уточнить'}</div>
 ${btn('add:'+m.index,icon(cart[m.index]?'tick':'plus'),'square', (cart[m.index]?'Убрать из заявки ':'В заявку ')+m.label)}</div>`).join(''):empty();
}
const entries=()=>Object.keys(cart).map(i=>[items[i],cart[i]]);
function basket(){
 $('#qty').textContent='Заявка · '+getTotal()+' шт.';
 $('#basket').innerHTML=`<div class="row"><h2>${example?'Пример заявки':'Ваша заявка'}</h2>${btn('clear','Очистить','clear')}</div>
 ${getTotal()?`<div class="orderlist">${entries().map(([m,n])=>`<div class="cartline"><div><b>${m.id}</b><small>${m.name}</small></div>
 <div class="amount">${btn('dec:'+m.index,icon(n===1?'close':'minus'),'square','Уменьшить количество '+m.label)}<span>${n}</span>${btn('inc:'+m.index,icon('plus'),'square','Увеличить количество '+m.label)}</div></div>`).join('')}</div>`:`<div class="cartintro">${icon('doc')}<p>Нажмите «+» у модели, чтобы добавить её в заявку.</p>${btn('demo','Показать пример','textbtn')}</div>`}
 <div class="sum"><span>Всего техники</span><b>${getTotal()} шт.</b></div>
 <button class="cta" data-act="bundle" ${getTotal()?'':'disabled'}>Запросить КП</button>
 ${getTotal()?btn('file',icon('doc')+'Скачать список','filebtn'):''}
 <p>Цены и наличие уточнит отдел продаж. Техническую грузоподъёмность и допустимую нагрузку на дороге проверяют отдельно.</p>`;
}
function orderUpdate(){
 basket();matrix();
 $('#basket .sum b').classList.add('qty-changed');
}


function gallery(m){
 return `<div class="bigimg">${btn('zoom',pic(m,frame,'',asShot)+icon('zoom'),'expand','Увеличить фотографию')}${m.pics[frame][1]?btn('original',asShot?'Макет ZubrTrail':'Заводское фото','original'):''}<span>${frame+1} / ${m.pics.length}</span></div>
 <div class="reel">${m.pics.map((p,j)=>btn('frame:'+j,pic(m,j,'thumb'),frame===j?'chosen':'','Ракурс '+(j+1))).join('')}</div>`;
}
const specs=m=>`<dl class="spec">${Object.entries(m.specs).map(([k,v])=>`<div><dt>${k==='Сталь'?'Сталь (узел уточняется)':esc(k.replace('Объем кузова, м3','Объём кузова, м³'))}</dt><dd>${esc(v||'Уточнить')}</dd></div>`).join('')}</dl>`;
const docNote=m=>`${m.sheetHtml}<p class="note"><a href="${m.source}" target="_blank" rel="noopener">${m.sheet?'Фотографии модели на сайте завода':'Карточка производителя'}</a>. Комплектацию, массу и допустимость движения по маршруту согласуйте со специалистом.</p>`;
const eName=m=>m.label.split(' · ').slice(1).join(' · ')||m.name;
const tabs=[['intro','Обзор'],['tech','Характеристики'],['docs','Документы'],['support','Сервис']];
function infoTab(m){
 let text;
 if(tab==='tech')text=btn('print:'+m.index,icon('doc')+'Печать / PDF','flat')+specs(m)+docNote(m);
 else if(tab==='docs')text=`<h2>Спецификация</h2><p>${m.id} · ${m.name}</p>${btn('print:'+m.index,icon('doc')+'Печать / сохранить в PDF','flat')}<h3>Руководство по агрегату</h3><p>Для подбора инструкции укажите год выпуска, марку узла и VIN в запросе на завод.</p>${btn('quote:docs:'+m.index,'Запросить руководство','textbtn')}${docNote(m)}`;
 else if(tab==='support')text=serviceBody(m);
 else text=`<p class="desc">${m.about}</p>${info(m)}<div class="notebox"><b>Что уточнить при заказе</b><p>${m.note}</p></div>${btn('quote:engineering:'+m.index,'Обсудить с инженером','textbtn')}`;
 return `<nav class="tabs">${tabs.map(([k,t])=>btn('tab:'+k,t,tab===k?'on':'')).join('')}</nav><div class="pane">${text}</div>`;
}
function passport(){
 const m=items[current],same=items.filter(o=>o.id===m.id);
 return `${header(true)}<main class="passport">
 <div class="breadcrumb">${btn('catalog',icon('catalog')+'Сменить модель')}<span>/</span>${btn('folder:'+m.cargo,m.category)}<span>/</span>${m.id}</div>
 <div class="spread"><section class="redsheet"><div class="editorial"><div class="redhead"><h1>${m.id}</h1><p>${m.name}</p></div><div id="showcase">${gallery(m)}</div>${m.albumNote}</div></section>
 <section class="desk">
 <div class="editions"><div class="row"><strong>${same.length>1?'Исполнение':'Модель'}</strong>${btn('catalog','Все '+pill(items.length),'textbtn')}</div>
 ${same.length>1?`<details class="sheet-others"><summary>${eName(m)}</summary><div class="chips">${same.map(o=>btn('variant:'+o.index,eName(o),o.index===current?'on':'')).join('')}</div></details>`:`<p>${m.name}</p>`}</div>
 <div id="tab">${infoTab(m)}</div>
 <div class="buy">${btn('one:'+m.index,'Запросить КП','cta')}${btn('quote:stock:'+m.index,'Уточнить наличие','flat')}</div>
 </section></div>
 <div class="plantwide"><div><h2>Производство в Бобруйске</h2><p>Сварка кузова и сборка осей в заводских цехах.</p>${btn('plant','Смотреть производство','flat')}</div><img src="assets/img/hd-assembly.webp" alt="Сборка осей в Бобруйске" loading="lazy"></div>
 </main>${foot()}`;
}
function rolePhone(title,num,tip){
 return `<div class="line"><strong>${title}</strong><a href="tel:${num.replace(/[^+\d]/g,'')}">${num}</a><p>${tip}</p></div>`;
}
function serviceBody(m){
 return rolePhone('Сервис','+375 225 72-01-13','Подготовьте VIN, год выпуска и описание неисправности.')+btn('quote:repair'+(m?':'+m.index:''),'Запросить обслуживание','textbtn')+rolePhone('Запчасти','+375 44 505-05-29','Укажите марку узла и номер детали, если он известен.')+btn('quote:parts'+(m?':'+m.index:''),'Подобрать запчасть','textbtn');
}
function modelPicker(list=items){
 return list.map(m=>`<button class="itemlink result" data-act="${version===11?'variant':'quick'}:${m.index}">${pic(m,0,'thumb')}<span><b>${m.id}</b><small>${m.name}</small></span>${icon('plus')}</button>`).join('')||'<p>Измените запрос. Попробуйте номер модели или тип груза.</p>';
}
function quicklook(i){
 quick=+i;
 const m=items[quick];
 show(m.id,`<div class="peek">${pic(m)}<h3>${m.name}</h3><p>${m.about}</p>${info(m)}<div class="pair">${btn('one:'+i,'Запросить КП','cta')}${version===10?btn('pickorder:'+i,cart[i]?'Убрать из заявки':'В заявку','flat'):btn('quote:stock:'+i,'Уточнить наличие','flat')}</div>
 <details><summary>Все характеристики</summary>${specs(m)}${docNote(m)}</details><div class="row">${btn('print:'+i,'Печать / PDF','textbtn')}${btn('full:'+i,'Паспорт модели','textbtn')}</div></div>`);
}
async function printModel(i){
 const m=items[i];
 $('#print').innerHTML=`<div class="row">${logo(false)}<strong>Спецификация · ${new Date().toLocaleDateString('ru-RU')}</strong></div><h1>${m.id}</h1><h3>${m.name}</h3>${specs(m)}${docNote(m)}<p>Проект для обсуждения. Дата относится к выгрузке. Технические параметры требуют подтверждения.</p>`;
 const drawing=$('#print .sheet-image img');
 if(drawing){
  drawing.loading='eager';
  await drawing.decode().catch(()=>{});
 }
 const reopen=modal.open;
 if(reopen)modal.close();
 window.print();
 if(reopen)modal.showModal();
}
const purposes={sale:'Запросить КП',stock:'Уточнить наличие',lease:'Условия лизинга',engineering:'Вопрос инженеру',parts:'Подбор запчастей',repair:'Обслуживание',docs:'Запрос руководства',dealer:'Связь с дилером'};
function quote(why='sale',idx){
 const bulk=idx==='all',m=items[idx];
 const start=m?m.index:'';
 const note={docs:'Год выпуска, VIN, узел',parts:'VIN и номер детали',repair:'Год выпуска, VIN, неисправность',lease:'Город, валюта, срок',engineering:'Груз, габариты, условия работы',dealer:'Город и нужная услуга'}[why]||'Условия работы, требования и сроки';
 show(purposes[why],`<form id="request">
 ${bulk?`<div class="selection">${entries().map(([o,n])=>`<p><b>${o.label}</b> · ${n} шт.</p>`).join('')}</div>`:`<label>Модель и исполнение<select name="model"><option value="">Нужна консультация</option>${items.map(o=>`<option value="${o.index}" ${o.index===start?'selected':''}>${o.label} · ${o.name}</option>`).join('')}</select></label>`}
 <label>Страна или регион<input name="region" placeholder="Например, Минская область" maxlength="100"></label>
 <label>Телефон или электронная почта<input type="text" name="contact" maxlength="100" placeholder="Контакт для ответа" required pattern=".*\\S.*"></label>
 <label>Комментарий<textarea name="memo" rows="3" placeholder="${note}" maxlength="1600"></textarea></label>
 <p class="note">Скачайте черновик или откройте его в почтовой программе. Вы отправите письмо самостоятельно.</p>
 <div class="pair"><button class="cta" type="submit" value="mail">Создать письмо</button><button type="submit" class="flat">Скачать черновик</button></div></form>`);
 $('#request').onsubmit=e=>{
  e.preventDefault();
  const fd=new FormData(e.target);
  const selected=items[fd.get('model')];
  const list=bulk?lines():selected?selected.label+' / '+selected.name:'Нужна консультация';
  const body=[purposes[why],list,fd.get('region'),fd.get('contact'),fd.get('memo')].filter(Boolean).join('\n');
  if(e.submitter?.value==='mail'){
   location.href='mailto:info@satpricep.by?subject='+encodeURIComponent('ZubrTrail · '+purposes[why])+'&body='+encodeURIComponent(body);return;
  }
  save(body);
  modal.close();toast('Черновик подготовлен. Отправки на завод не было.');
 };
}
const lines=()=>entries().map(([m,n])=>m.id+' / '+m.name+' × '+n+' шт.').join('\n');
function save(s){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\uFEFFZubrTrail\n'+s],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download='ZubrTrail-zapros.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function paint(){
 document.body.className='v'+version;
 document.body.dataset.version=['cargo','fleet','passport'][version-9];
 document.title=(version===11?items[current].label:mockups[version-9])+' · ZubrTrail';
 site.innerHTML=version===9?cargoHome():version===10?procurement():passport();
 listUpdate();
 if(version===10){basket();$('#matrix').classList.add('matrix-arrive')}
 document.dispatchEvent(new Event('zubr:view'));
}
function scrollToEl(id){$(id)?.scrollIntoView({block:'start'})}
function enter(){
 const route=location.hash.slice(1)||document.body.dataset.page;
 const model=items.find(m=>m.key===route);
 version=model?11:route==='choose'?9:+document.body.dataset.start;
 if(model){current=model.index;frame=0;asShot=false;tab='intro'}
 if(version===9){active=route==='catalog'?-1:0;applyPick()}
 modal.close();paint();window.scrollTo(0,0);
 if(route==='catalog')goList();
 if(route==='about')actions.plant();
}
function pick(i){
 active=+i;applyPick();
 $('[data-search=cargo]').value='';
 document.querySelectorAll('.blade').forEach((el,n)=>{el.classList.toggle('active',n===active);el.querySelector('button').setAttribute('aria-pressed',String(n===active))});
 listUpdate();
}
function goList(){
 modal.close();
 if(version===9){pick(-1);scrollToEl('.bridge')}
 else if(version===10){order=filters();paint();scrollToEl('#results')}
 else show('Выбор модели',search('picker',filters(),'Например, САТ 500')+'<div id="options">'+modelPicker()+'</div>');
}
function variant(i){
 modal.close();current=+i;frame=0;asShot=false;tab='intro';
 if(location.hash==='#'+items[current].key)enter();else location.hash=items[current].key;
}
function frameUpdate(){
 const box=$('#showcase');box.innerHTML=gallery(items[current]);
 const reel=box.querySelector('.reel'), t=reel.querySelector('.chosen');
 reel.scrollLeft=t.offsetLeft-reel.offsetLeft-(reel.clientWidth-t.clientWidth)/2;
}
function asRequest(){
 modal.close();
 if(version===10&&getTotal())quote('sale','all');
 else quote('sale',version===11?current:undefined);
}
function change(i,n){
 example=false;
 if(n<=0)delete cart[i];else cart[i]=Math.min(999,n);
 orderUpdate();
}
Object.assign(actions,{
 close:()=>modal.close(),home:()=>{if(location.hash==='#index')enter();else location.hash='index'},
 menu:()=>show('Меню',$('header nav').innerHTML+btn('contacts','Контакты')+phone,'menu'),
 choose:()=>{modal.close();if(version!==9)location.hash='choose';else{grouping='g';active=0;applyPick();paint();window.scrollTo(0,0)}},
 catalog:goList,group:k=>{grouping=k;active=0;applyPick();paint()},pick,list:()=>scrollToEl('#results'),
 reset:()=>{if(version===9){pick(-1)}else{order=filters();$('[data-search=proc]').value='';listUpdate()}},
 folder:i=>show(details[i],modelPicker(items.filter(o=>o.cargo===+i))),
 quick:quicklook,one:i=>quote('sale',i),request:asRequest,quote:(p,i)=>quote(p,i??(version===11?current:undefined)),
 add:i=>change(i,cart[i]?0:1),dec:i=>change(i,cart[i]-1),inc:i=>change(i,cart[i]+1),
 pickorder:i=>{modal.close();change(i,cart[i]?0:1)},
 clear:()=>{example=false;cart={};orderUpdate()},demo:()=>{example=true;cart={0:2,2:1};orderUpdate()},
 jumpOrder:()=>scrollToEl('#basket'),file:()=>save(lines()),bundle:()=>quote('sale','all'),
 variant,full:variant,frame:i=>{frame=+i;asShot=false;frameUpdate()},original:()=>{asShot=!asShot;frameUpdate()},
 tab:k=>{tab=k;$('#tab').innerHTML=infoTab(items[current])},print:printModel,
 zoom:()=>show(items[current].label,pic(items[current],frame,'enlarged',asShot),'lightbox'),
 service:()=>show('Сервис и запчасти',serviceBody(version===11?items[current]:null)),
 contacts:()=>show('Контакты',rolePhone('Отдел продаж','+375 29 652-00-45','Подбор модели, наличие и заказ техники.')+btn('quote:dealer','Уточнить контакты дилера','textbtn')+serviceBody(null)),
 plant:()=>show('Завод в Бобруйске',`<p>Производственные участки завода «Спецавтотехника».</p>${[['cutting','Плазменная резка металла'],['welding','Сварка кузова'],['assembly','Сборка осей']].map(([file,text])=>`<figure><img src="assets/img/hd-${file}.webp" alt="${text}"><figcaption>${text}</figcaption></figure>`).join('')}<p class="note">Снимки восстановлены с помощью ИИ по архиву satpricep.by. Детали могут отличаться.</p>${btn('quote:engineering','Задать вопрос инженеру','cta')}`)
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){modal.close();if(location.hash===a.hash)enter();return}
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();return}
 const b=e.target.closest('button[data-act]');
 if(!b)return;
 const [k,...args]=b.dataset.act.split(':');actions[k](...args)
});
document.addEventListener('change',e=>{
 const key=e.target.dataset.set;
 if(key){(version===9?params:order)[key]=e.target.value;listUpdate();$('[data-set="'+key+'"]')?.focus({preventScroll:true})}
});
document.addEventListener('input',e=>{
 const {search:s}=e.target.dataset;
 const q=e.target.value;
 if(s==='proc'){order.q=q;listUpdate()}
 if(s==='picker')$('#options').innerHTML=modelPicker(find({...filters(),q}));
 if(s==='cargo'){
  if(active>=0){active=-1;params=filters();$('#blades').innerHTML=choices()}
  params.q=q;listUpdate();
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.search==='cargo'){e.preventDefault();scrollToEl('#results')}});
window.addEventListener('afterprint',()=>{$('#print').replaceChildren()});
window.addEventListener('hashchange',()=>{
 const next=items.find(m=>m.key===location.hash.slice(1))?11:location.hash==='#choose'?9:+document.body.dataset.start;
 if(next===version||document.dispatchEvent(new CustomEvent('zubr:route',{cancelable:true,detail:enter})))enter();
});
applyPick();enter();
