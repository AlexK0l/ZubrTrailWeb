import d from '../catalog.js?v=04d3a70121829233';
import {catalogUrl,e,brandLabel,icon,media,model,qty,uniq,get,search,choices,facets,filterLabels,results,matches,comparison,application,payment,fmt,page,link} from './shared.js?v=04d3a70121829233';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const dialog=$('#modal'),panel=$('#panel'),url=new URL(location.href),args=url.searchParams;
const saved='zubrtrail_compare_v1',attr='zubrtrail_source';
function fromStorage(k,tab=false){try{return JSON.parse((tab?sessionStorage:localStorage).getItem(k))}catch{return null}}
function save(k,v,tab=false){try{(tab?sessionStorage:localStorage).setItem(k,JSON.stringify(v))}catch{}}
let source=fromStorage(attr,true)||{referrer:document.referrer?new URL(document.referrer).hostname:'direct',entry:url.pathname};
if([...args.keys()].some(k=>k.startsWith('utm_'))){
 source={entry:url.pathname,referrer:document.referrer?new URL(document.referrer).hostname:'direct'};
 for(const k of ['source','medium','campaign','term','content'])if(args.has('utm_'+k))source['utm_'+k]=args.get('utm_'+k).slice(0,160);
}
save(attr,source,true);
// Optional counters are configured separately, after consent. No third-party requests by default.
function track(name,data={}){
 const event={event:name,...data};
 (window.dataLayer??=[]).push(event);
 const cfg=window.ZT_ANALYTICS;
 if(cfg?.consent&&cfg.ga)window.gtag?.('event',name,data);
 if(cfg?.consent&&cfg.ym)window.ym?.(cfg.ym,'reachGoal',name,data);
}
function show(html,type=''){
 dialog.className=type;panel.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;sync();
}
dialog.addEventListener('close',()=>{panel.replaceChildren();dialog.className=''});
dialog.addEventListener('click',ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}});
function update(){history.replaceState(null,'',url)}
function valid(keys){return uniq(Array.isArray(keys)?keys:[]).filter(k=>get(d,k)).slice(0,4)}
let ids=valid(args.has('ids')&&$('#compare')?args.get('ids').split(','):fromStorage(saved)),diff=false;
function sync(){
 const total=$('[data-total]');total.textContent=ids.length;total.hidden=!ids.length;
 const tray=$('.tray');tray.hidden=!!$('#compare')||!ids.length;$('.tray span').textContent=ids.length+'/4';
 all('[data-compare]').forEach(b=>{const on=ids.includes(b.dataset.compare);b.setAttribute('aria-pressed',String(on));b.title=on?'Убрать из сравнения':'Добавить к сравнению'});
}
function comparePage(){
 save(saved,ids);
 if($('#compare')){
  $('#compare').innerHTML=comparison(d,ids,diff);
  args.set('ids',ids.join(','));update()
 }
 sync();
}
function toggleCompare(key){
 if(ids.includes(key))ids=ids.filter(k=>k!==key);
 else if(ids.length===4){show(`<h2>Выбрано 4 исполнения</h2><p>Чтобы добавить ещё одно, сначала уберите одно из выбранных.</p>${link('compare.html','К сравнению')}`);return}
 else{ids.push(key);track('add_to_compare',{edition:key});if(dialog.className==='quick-view')dialog.close()}
 comparePage()
}
if($('#compare'))comparePage();
window.addEventListener('pageshow',ev=>{if(ev.persisted){ids=valid(fromStorage(saved));comparePage()}});
window.addEventListener('storage',ev=>{if(ev.key===saved){ids=valid(fromStorage(saved));if($('#compare'))$('#compare').innerHTML=comparison(d,ids,diff);sync()}});
let current,quick,frame=0,slide=0,lastAction='',leaseNote='';
function renderModel(key){
 const target=$('#model'),m=get(d,key);
 current=m?.id===target.dataset.id?m:d.families.find(f=>f.id===target.dataset.id).main;
 frame=0;target.innerHTML=model(d,current);sync();track('view_item',{edition:current.key})
}
if($('#model'))renderModel(args.get('edition'));
function peek(key){quick=get(d,key);show(model(d,quick,true),'quick-view');track('quick_view',{edition:key})}
function photo(id,i){
 const m=get(d,id);frame=(i+m.photos.length)%m.photos.length;
 show(`<div class="enlarged">${media(m.photos[frame],m.id,false)}<div class="actions"><button class="icon" data-frame="-1" aria-label="Назад">${icon('back')}</button><span>${frame+1} / ${m.photos.length}</span><button class="icon" data-frame="1" aria-label="Далее">${icon('arrow')}</button>${quick&&!current?`<button class="btn dark" data-quick="${id}">К описанию</button>`:''}</div></div>`,'viewer');
 dialog.dataset.zoom=id;
}
const catalog=$('.catalog');
let state={};
if(catalog){
 state=JSON.parse(catalog.dataset.state);
 const allKeys=[...Object.keys(filterLabels),'q','sort','view'];
 for(const k of allKeys)if(args.has(k))state[k]=args.get(k).slice(0,100);
 for(const k of Object.keys(filterLabels))if(state[k]&&!d.models.some(m=>matches(m,{[k]:state[k]},d)))delete state[k];
 $('#query').value=state.q||'';$('#sort').value=state.sort||'';
 $('#series').checked=state.view?state.view!=='editions':(!state.q&&!state.sort);
 refresh(false)
}
function refresh(change=true){
 const ms=d.models.filter(m=>matches(m,state,d));
 if(state.sort){const k=state.sort.replace('-','');if(['vol','id','payload'].includes(k))ms.sort((a,b)=>(state.sort.startsWith('-')?-1:1)*(parseFloat(a[k])-parseFloat(b[k])))}
 const focus=document.activeElement?.closest('#facets')?document.activeElement.name:'';
 $('#facets').innerHTML=facets(d,state);if(focus)$('#facets [name="'+focus+'"]')?.focus({preventScroll:true});
 $('#count').textContent=qty(ms.length)+' · Серий '+uniq(ms.map(m=>m.id)).length;
 $('#chips').innerHTML=Object.entries(filterLabels).filter(([k])=>state[k]).map(([k,v])=>`<button data-unset="${k}">${v} · ${e(d.groups[k]?.[state[k]]||state[k])} ${icon('close')}</button>`).join('');
 $('#results').innerHTML=results(d,ms,$('#series').checked);
 if(change){
  const next=new URL(catalogUrl(),url);
  for(const [k,v] of Object.entries(state))if(v)next.searchParams.set(k,v);
  next.searchParams.set('view',$('#series').checked?'families':'editions');
  history.replaceState(null,'',next);
  if(!$('#main h1').dataset.default){
   $('#main h1').textContent='Каталог техники';$('#main h1').dataset.default=1;
   $('.crumbs').innerHTML='<a href="index.html">Главная</a> / Каталог техники';$('.inside>.lead')?.remove();
   document.title='Каталог техники — ZUBRtrail';$('link[rel=canonical]').href=new URL('catalog.html',url);
  }
  track('filter_catalog',{count:ms.length})
 }
 sync()
}
function siteSearch(q){
 const list=d.models.filter(m=>search(m,q,d)),terms=q.trim().toLowerCase();
 const links=d.map.filter(([f,t])=>terms?t.toLowerCase().includes(terms):['catalog.html','service.html','stock.html','lease.html'].includes(f)).slice(0,8);
 $('#hits').innerHTML=links.map(([href,t])=>`<a href="${e(catalogUrl(href))}">${brandLabel(t)} ${icon('up')}</a>`).join('')+(terms&&list.length?`<a class="caps" href="${e(catalogUrl('catalog.html?q='+encodeURIComponent(q)))}">Показать всё · ${qty(list.length)}</a>`+list.slice(0,8).map(m=>`<a href="${page(m)}">${brandLabel('ZUBRtrail '+m.id+' · '+m.name)}</a>`).join(''):'');
 if(!$('#hits').children.length)$('#hits').textContent='Совпадений нет. Попробуйте номер модели.'
}
function ask(key,action){
 lastAction=action;
 show(application(d,get(d,key),action),'request');track('request_quote',{edition:key,action});
 if($('#lease'))$('#requestForm').elements.comment.value=leaseNote;
}
function draft(form){
 const values=Object.fromEntries(new FormData(form)),m=get(d,values.edition);
 if(values.website||!values.consent||!values.person.trim())return;
 const ph=form.elements.phone;
 if(!/^\+?[\d ()-]+$/.test(ph.value)||!/^\d{7,15}$/.test(ph.value.replace(/\D/g,''))){ph.setCustomValidity('Введите номер телефона с кодом страны');ph.reportValidity();return}
 const subject=lastAction+' · ZUBRtrail'+(m?' '+m.id:'');
 const body=[subject,m&&m.name,'Имя — '+values.person,'Телефон — '+values.phone,values.region&&'Регион — '+values.region,values.comment,'Согласие на обработку данных для ответа получено.',...Object.entries(source).map(([k,v])=>k+' = '+v)].filter(Boolean).join('\n');
 // The prepared lead is transient. Do not send customer data to analytics or localStorage.
 const lead={name:values.person,phone:values.phone,region:values.region,comment:values.comment,action:lastAction,model:m?.id,edition:m?.key,configuration:m?.name,consent:true,source};
 track('lead_draft',{edition:lead.edition||'',action:lastAction});
 show(`<h2>Заявка подготовлена</h2><p>Письмо ещё не отправлено. Откройте его в своей почтовой программе или скопируйте текст и отправьте на ${e(d.company.email)}.</p><textarea id="draft" readonly rows="9">${e(body)}</textarea><div class="actions">${link('mailto:'+d.company.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body),'Открыть почту')}<button class="btn border" data-copy>Скопировать</button></div>`,'request')
}
function calculate(){
 const f=$('#lease'),v=Object.fromEntries(new FormData(f)),calc=payment(...['price','advance','rate','months'].map(k=>Number(v[k])));
 const valid=calc&&f.checkValidity(),cash=n=>fmt(n)+' '+e(d.lease.currency);
 $('#payment').innerHTML=valid?`<b>${cash(calc.monthly)}</b><span>Аванс ${cash(calc.down)}<br>Всего с авансом ${cash(calc.total)}</span>`:'Введите стоимость и проверьте параметры';
 leaseNote=valid?`Расчёт на ${cash(v.price)}. Аванс ${v.advance}%, ${v.months} мес., ${v.rate}% годовых. Ориентировочный платёж ${cash(calc.monthly)}.`:'';
}
if($('#lease')){$('.estimate [data-quote]').dataset.quote=get(d,args.get('edition'))?.key||''}
function setSlide(by){
 const slides=all('.slide');slide=(slide+by+slides.length)%slides.length;
 slides.forEach((v,i)=>v.hidden=i!==slide);
 slides[slide].dispatchEvent(new Event('slideenter'));
 $('.hero-nav span').textContent=String(slide+1).padStart(2,'0');
 $('.hero-nav b').style.width=(slide+1)*100/slides.length+'%';
}
function setupBlueprint(section){
 const note=section.querySelector('.bp-note'),toggle=section.querySelector('[data-assemble]');
 const photo=section.querySelector('.bp-photo img'),label=toggle.querySelector('span');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const keys=[...section.querySelectorAll('[data-node]')];
 let canAssemble=true,failed=false;
 function action(assemble){
  canAssemble=assemble;
  label.textContent=assemble?'Собрать':'Разобрать';
 }
 function display(assembled,selected=null){
  section.classList.remove('bp-intro');
  section.classList.toggle('bp-assembled',assembled);
  section.classList.toggle('bp-highlight',!!selected);
  action(!assembled);
  note.textContent=assembled?'Длина 12 360 мм, ширина 2 550 мм, высота 3 650 мм.':selected?.dataset.detail||note.dataset.default;
  for(const key of keys){
   const active=key===selected,n=key.dataset.node;
   key.setAttribute('aria-pressed',String(active));
   section.querySelector(`[data-piece="${n}"]`).classList.toggle('is-current',active);
   section.querySelector(`[data-leader="${n}"]`).classList.toggle('is-current',active);
  }
 }
 function play(){
  display(false);
  if(failed||reduced.matches||navigator.connection?.saveData||document.documentElement.classList.contains('power-paused'))return;
  section.classList.add('bp-intro');
  action(false);
  note.textContent='Четырёхосный самосвальный полуприцеп с алюминиевым кузовом объёмом 55 м³.';
 }
 // Start the reveal only once the photo is ready. A missing asset leaves the diagram usable.
 photo.decode().then(()=>section.classList.add('bp-ready')).catch(()=>{
  failed=true;
  if(section.classList.contains('bp-intro'))display(false);
 });
 section.addEventListener('slideenter',play);
 section.querySelector('.bp-replay').addEventListener('click',play);
 section.querySelector('[data-piece="0"]').addEventListener('animationstart',event=>{
  if(event.animationName==='bp-separate')action(true);
 });
 section.querySelector('.bp-lines').addEventListener('animationend',event=>{
  if(event.animationName==='bp-annotate')display(false);
 });
 reduced.addEventListener('change',()=>{if(section.classList.contains('bp-intro'))display(false)});
 toggle.addEventListener('click',()=>display(canAssemble));
 section.addEventListener('click',event=>{
  const el=event.target.closest('[data-node],[data-piece],[data-leader]');
  if(!el)return;
  const key=keys[el.dataset.node??el.dataset.piece??el.dataset.leader];
  display(false,key.getAttribute('aria-pressed')==='true'?null:key);
 });
 if(!section.hidden)play();
}
all('.bp-slide').forEach(setupBlueprint);
const initialSlide=Number(args.get('slide'));
if(Number.isInteger(initialSlide)&&initialSlide>1&&initialSlide<=all('.slide').length)setSlide(initialSlide-1);
function selectTech(button){
 all('[data-tech]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 all('.tech-item').forEach((item,i)=>item.hidden=i!==Number(button.dataset.tech));
}
function openLinkedTech(){
 const target=document.getElementById(location.hash.slice(1));
 if(target?.matches('[data-tech]'))selectTech(target);
}
if($('.tech-tabs')){
 openLinkedTech();
 addEventListener('hashchange',openLinkedTech);
}
function menu(open){$('#nav').classList.toggle('open',open);$('[data-menu]').setAttribute('aria-expanded',String(open))}
function filters(open){$('.filters').classList.toggle('open',open);$('[data-filters]').setAttribute('aria-expanded',String(open))}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,a');
 if(!ev.target.closest('.drop')||ev.target.closest('a'))$('.drop').open=false;
 if(!ev.target.closest('#nav,[data-menu]')||el?.matches('a,[data-quote]'))menu(false);
 if(!el)return;
 const a=el.dataset;
 if(el.href?.startsWith('tel:'))track('phone_click');
 if('menu'in a)menu(!$('#nav').classList.contains('open'));
 if('search'in a){show(`<h2>Поиск по сайту</h2><form action="catalog.html"><input type="hidden" name="v" value="${e(new URL(import.meta.url).searchParams.get('v'))}"><label class="searchbox">${icon('search')}<input type="search" name="q" id="siteQuery" aria-label="Поиск по сайту" placeholder="Модель, индекс, раздел"></label></form><div id="hits"></div>`);$('#siteQuery').focus();siteSearch('')}
 if('slide'in a)setSlide(Number(a.slide));
 if(a.mode){
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
  $('#choices').innerHTML=choices(d,a.mode);$('.picker h2').textContent={cargo:'Что вы перевозите?',industry:'Ваша отрасль',type:'Какая техника нужна?'}[a.mode];
  track('select_mode',{mode:a.mode})
 }
 if(a.pick)track('select_cargo',{category:a.pick});
 if('tech'in a)selectTech(el);
 if('filters'in a)filters(!$('.filters').classList.contains('open'));
 if('filterClose'in a){filters(false);$('.counted').scrollIntoView({block:'start'})}
 if('reset'in a){state={};$('#query').value='';$('#sort').value='';$('#series').checked=true;refresh()}
 if(a.unset){delete state[a.unset];refresh()}
 if(a.compare||a.remove)toggleCompare(a.compare||a.remove);
 if('empty'in a){ids=[];comparePage()}
 if('close'in a)dialog.close();
 if(a.quick)peek(a.quick);
 if('thumb'in a){const box=el.closest('.album');box.querySelector('.big-photo img').src=el.querySelector('img').src;
  box.querySelectorAll('[data-thumb]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))}
 if(a.zoom)photo(a.zoom,+el.closest('.album').querySelector('[aria-pressed=true]').dataset.thumb);
 if(a.frame)photo(dialog.dataset.zoom,frame+Number(a.frame));
 if('quote'in a)ask(a.quote,a.action);
 if('print'in a){const drawing=$('.drawing img');if(drawing){drawing.loading='eager';drawing.decode().catch(()=>{}).then(()=>window.print())}else window.print()}
 if(a.doc)track('download_spec',{edition:a.doc});
 if('copy'in a){$('#draft').select();navigator.clipboard?.writeText($('#draft').value).then(()=>el.textContent='Скопировано').catch(()=>el.textContent='Нажмите Ctrl+C')}
});
document.addEventListener('change',ev=>{
 const t=ev.target,a=t.dataset;
 if(t.closest('#facets')){state[t.name]=t.value;refresh()}
 if(t.id==='sort'){state.sort=t.value;$('#series').checked=false;refresh()}
 if(t.id==='series')refresh();
 if('add'in a&&t.value)toggleCompare(t.value);
 if('diff'in a){diff=t.checked;comparePage()}
 if(a.select==='quick')peek(t.value);
 if(a.select==='model'){args.set('edition',t.value);update();renderModel(t.value);$('[data-select=model]').focus({preventScroll:true})}
});
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.name==='phone')t.setCustomValidity('');
 if(t.id==='query'){state.q=t.value;$('#series').checked=!t.value;refresh()}
 if(t.id==='siteQuery')siteSearch(t.value);
 if(t.closest('#lease'))calculate()
});
document.addEventListener('submit',ev=>{
 if(ev.target.id==='requestForm'){ev.preventDefault();draft(ev.target)}
 if(ev.target.id==='lease'){ev.preventDefault();calculate();track('lease_calculate');$('#payment').scrollIntoView({block:'center'})}
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){if(dialog.open){ev.preventDefault();dialog.close();return}menu(false);$('.drop').open=false;if(catalog)filters(false)}
 if(dialog.open&&dialog.className==='viewer'&&ev.key.startsWith('Arrow'))photo(dialog.dataset.zoom,frame+(ev.key==='ArrowLeft'?-1:1))
});
sync();

const otherMark=document.querySelector('[data-other-mark]');
if(otherMark){
 const slides=[...document.querySelectorAll('.motion-hero .slide')];
 const keepSelection=()=>{
  const query=new URLSearchParams(location.search);
  const index=slides.findIndex(s=>!s.hidden);
  if(index>0||index===0&&query.has('slide'))query.set('slide',index+1);
  otherMark.search=query;
  otherMark.hash=location.hash;
 };
 slides.forEach(s=>s.addEventListener('slideenter',keepSelection));
 keepSelection();
 otherMark.addEventListener('pointerdown',keepSelection);
 otherMark.addEventListener('click',keepSelection);
 otherMark.addEventListener('focus',keepSelection);
}
