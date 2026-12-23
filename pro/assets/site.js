'use strict';
const modelIds=["sat500","sat150","sat173","sat545","sat700","sat47k","sat510","sat133","sat500-3","sat500-4","sat510-offset","sat515","sat118-grain","sat118","sat545-3","sat150-4","sat197","sat197-2","sat600","tps6","tps6-01","tt1s","sat500-p8","sat500-p9","sat500-p10","sat500-p13","sat510-p14","sat510-p15","sat510-p17","sat510-p19","sat545-p20","sat545-p21","sat545-p22","sat545-p24","sat150-p26","sat150-p28","sat150-p30","sat150-p31","sat150-p32","sat150-p33","sat150-p34","sat118-p37","sat118-p38","sat118-p40","sat118-p41","sat118-p42","sat118-p43","sat118-p44","sat118-p45","sat118-p46","sat118-p47","sat118-p48","sat118-p49","sat197-p52","sat47k-p57","sat47k-p58"];
// Also bundled into each version as a classic script, including for file://.
function normalize(value){
  return value.toLowerCase().replace(/ё/g,'е').replace(/[саткп]/g,c=>({'с':'s','а':'a','т':'t','к':'k','п':'p'})[c]).replace(/[\s-]+/g,'');
}
function matches(item,cargo,text,kind=''){
  if((kind&&item.kind!==kind)||(cargo&&item.cargo!==cargo))return false;
  const query=normalize(text);
  // A three-digit model query must not match the tail of a payload in kg.
  if(/^\d{3}$/.test(query))return item.model.startsWith('sat'+query);
  return normalize(item.terms).includes(query);
}
function selectedModels(list,known){
  return [...new Set(list.filter(v=>known.includes(v)))].slice(0,3);
}
function pick(item,cargo,unload){
  if(item.cargo!==cargo) return false;
  return cargo!=='0'|| !unload || item[unload]==='true';
}
function goodContact(value){
  const v=value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(v) || (/^\+?[\d ()-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g,'')));
}
function makeLetter(subject,model,f){
  const title=subject+' · '+model;
  const body=['Добрый день!',title,'',f.note.trim(),'','Имя — '+f.person.trim(),'Контакт — '+f.contact.trim()];
  const details=[['Груз',f.load],['Тягач',f.truck],['Разгрузка',f.unload]]
    .filter(([,v])=>v?.trim()).map(([k,v])=>k+' — '+v.trim());
  if(details.length)body.splice(3,0,...details);
  if(f.company.trim())body.push('Компания — '+f.company.trim());
  if(f.city.trim())body.push('Город и страна — '+f.city.trim());
  const text=body.join('\n');
  return {text,href:'mailto:info@satpricep.by?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(text)};
}
if(typeof module!=='undefined') module.exports={normalize,matches,selectedModels,pick,goodContact,makeLetter};

const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const url=new URL(location.href);
const args=url.searchParams;
const valid=(field,value)=>[...field.options].some(o=>o.value===value);
const updateURL=()=>{try{history.replaceState(null,'',url.href)}catch{/* file URLs may restrict history */}};
let delay;
function notify(text){
  clearTimeout(delay);
  $('#notice').textContent=text;
  delay=setTimeout(()=>$('#notice').textContent='',3600);
}
const menu=$('[data-menu]');
function openNav(open){
  menu.setAttribute('aria-expanded',String(open));
  $('#nav').classList.toggle('open',open);
  document.body.classList.toggle('menu-open',open);
}
menu.onclick=()=>openNav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){openNav(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!e.target.closest('header'))openNav(false)});
all('[data-print]').forEach(btn=>btn.onclick=async()=>{
 const drawing=document.querySelector('.sheet-image img');
 if(drawing){
  drawing.loading='eager';
  await drawing.decode().catch(()=>{});
 }
 window.print();
});

function slides(slideSelector,buttons){
  const items=all(slideSelector), picks=all(buttons);
  if(!items.length)return;
  let index=0;
  function show(n){
    const step=n<index?-1:1;
    index=(n+items.length)%items.length;
    for(let i=0;i<items.length&&picks[index]?.hidden;i++)index=(index+step+items.length)%items.length;
    items.forEach((s,i)=>s.hidden=i!==index);
    picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  picks.forEach((b,i)=>b.onclick=()=>show(i));
  all('[data-move]').forEach(b=>b.onclick=()=>show(index+Number(b.dataset.move)));
  let start;
  const region=items[0].parentNode;
  region.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
  region.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>Math.max(55,Math.abs(e.changedTouches[0].clientY-start.clientY)*1.5))show(index+(dx<0?1:-1));
    start=null;
  },{passive:true});
}
slides('[data-slide]','[data-index]');


function comparisons(){
  const key='zubr-compare-'+document.body.dataset.version;
  const here=Boolean($('#compare-list'));
  const buttons=all('[data-compare]');
  let saved='';
  try{saved=localStorage.getItem(key)||''}catch{}
  let active=selectedModels(((here?args.get('ids'):args.get('compare'))??saved).split(','),modelIds);
  function paint(){
    const ids=active.join(',');
    try{localStorage.setItem(key,ids)}catch{}
    all('[data-count]').forEach(el=>{el.hidden=!active.length;el.textContent=active.length});
    buttons.forEach(btn=>{
      const selected=active.includes(btn.dataset.compare);
      btn.setAttribute('aria-pressed',String(selected));
      const id=btn.dataset.label;
      btn.setAttribute('aria-label',(selected?'Убрать из сравнения ':'Добавить к сравнению ')+id);
      btn.querySelector('span').textContent=here?id:selected?'В сравнении':'К сравнению';
    });
    all('a[href]').forEach(a=>{
      const raw=a.getAttribute('href');
      if(!/^[a-z0-9-]+\.html(?:[?#]|$)/.test(raw))return;
      const to=new URL(raw,location.href);
      if(to.searchParams.has('ids') && !a.dataset.dynamic)return;
      if(to.pathname.endsWith('/compare.html')){
        a.dataset.dynamic='true';
        to.searchParams.set('ids',ids);
      }else if(location.protocol==='file:'){
        to.searchParams.set('compare',ids);
      }else return;
      a.setAttribute('href',to.pathname.split('/').pop()+to.search+to.hash);
    });
    if(!here)return;
    args.set('ids',ids);updateURL();
    $('#compare-box').hidden=!active.length;
    $('#compare-empty').hidden=!!active.length;
    all('[data-col]').forEach(cell=>cell.hidden=!active.includes(cell.dataset.col));
    all('.row').forEach(row=>{
      const values=[...row.querySelectorAll('td:not([hidden])')].map(cell=>cell.textContent);
      row.hidden=values.every(v=>v==='—')||(active.length>1&&$('#differences').checked&&new Set(values).size<2);
      row.classList.toggle('different',new Set(values).size>1);
    });
  }
  buttons.forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.compare;
    if(active.includes(id))active=active.filter(s=>s!==id);
    else if(active.length===3)return notify('Можно сравнить до трёх моделей. Уберите одну из выбранных.');
    else active.push(id);
    paint();
    if(!here)notify(active.includes(id)?'Модель добавлена в сравнение':'Модель убрана из сравнения');
  });
  if(here)$('#differences').onchange=paint;
  if(here)$('[data-clear]').onclick=()=>{active=[];paint()};
  paint();
  window.addEventListener('pageshow',e=>{
    if(e.persisted&&!here){
      try{active=selectedModels((localStorage.getItem(key)||'').split(','),modelIds);paint()}catch{}
    }
  });
}
comparisons();

const filters=$('#filters');
if(filters){
  const {q,cargo,kind,axis,unload}=filters.elements;
  if([...kind].some(el=>el.value===args.get('kind')))kind.value=args.get('kind');
  for(const field of [cargo,axis,unload])if(valid(field,args.get(field.name)))field.value=args.get(field.name);
  q.value=args.get('q')||'';
  if(args.get('search'))q.focus();
  function filter(){
    let count=0;
    const totals={'':0,semi:0,trailer:0};
    all('[data-model]').forEach(card=>{
      const d=card.dataset;
      const eligible=matches(d,cargo.value,q.value)&&(!axis.value||axis.value===d.axis)
        &&(!unload.value||(unload.value==='side'?(d.sideLoad??d.side):d.rear)==='true');
      if(eligible){totals['']++;totals[d.kind]++}
      card.hidden=!eligible||Boolean(kind.value&&kind.value!==d.kind);
      if(!card.hidden)count++;
    });
    for(const input of kind)input.closest('label').querySelector('b').textContent=totals[input.value];
    $('#results').textContent='Найдено исполнений — '+count;
    $('#empty').hidden=count>0;
    for(const input of [q,cargo,axis,unload,...[...kind].filter(el=>el.checked)]){
      if(input.value)args.set(input.name,input.value);
      else args.delete(input.name);
    }
    updateURL();
    filters.dispatchEvent(new Event('filtered'));
  }
  filters.oninput=filter;
  filters.onsubmit=e=>{e.preventDefault();filter()};
  filters.onreset=()=>setTimeout(filter,0);
  filter();
}
if($('#selection')){
  let cargo='';
  const direction=$('#direction');
  function choose(i,scroll){
    if(cargo!==i)direction.value='';
    cargo=i;
    $('#unload').hidden=i!=='0';
    $('#selection').hidden=false;
    all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===cargo)));
    all('[data-model]').forEach(el=>el.hidden=!pick(el.dataset,cargo,direction.value));
    if(scroll)$('#selection').scrollIntoView({block:'start'});
  }
  all('[data-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.choice,true));
  direction.onchange=()=>choose(cargo,false);
}
if(location.pathname.endsWith('lease.html')&&modelIds.includes(args.get('model'))){
  all('a[href*="country="]').forEach(a=>a.href+='&model='+args.get('model'));
}

const form=$('#request');
if(form){
  const fields=form.elements;
  const {topic,model,city,note,person,contact}=fields;
  for(const field of [topic,model]){
    const value=args.get(field.name);
    if(valid(field,value))field.value=value;
  }
  if($('#brief')&&!args.has('topic')&&!model.value)topic.value='1';
  city.value=args.get('country')==='0'?'Беларусь':args.get('country')==='1'?'Россия':'';
  function hint(){
    const prompts=['Укажите количество, комплектацию и желаемую дату поставки.','Опишите груз, его вес и размеры, модель тягача, погрузку и разгрузку.','Укажите количество единиц техники, срок лизинга и желаемый аванс.','Укажите VIN, год выпуска и признаки неисправности.','Укажите VIN, каталожный номер детали и количество.','Какая комплектация нужна и к какому сроку?','Укажите интересующую модель, город и удобные даты для показа.'];
    note.placeholder=prompts[topic.value];
    $('#prompt').textContent=note.placeholder;
    const brief=$('#brief');
    const custom=brief&&topic.value==='1';
    if(brief){
      brief.hidden=brief.disabled=!custom;
      fields.load.required=custom;
    }
    note.required=!custom&&(topic.value!=='0'||!model.value);
    $('#note-title').textContent=custom?'Дополнительные пожелания':note.required?'Задача (обязательно)':'Задача';
    if(custom)note.placeholder='Материал кузова, тип подвески или другие пожелания';
  }
  hint();
  let download;
  form.oninput=()=>{
    $('#draft').hidden=true;
    for(const input of [person,contact,note,fields.load].filter(Boolean))input.setCustomValidity('');
    hint();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    person.setCustomValidity(person.value.trim()?'':'Введите имя');
    contact.setCustomValidity(goodContact(contact.value)?'':'Укажите телефон с кодом или адрес электронной почты');
    note.setCustomValidity(note.required&&!note.value.trim()?'Опишите задачу':'');
    if(fields.load)fields.load.setCustomValidity(fields.load.required&&!fields.load.value.trim()?'Опишите груз':'');
    if(!form.reportValidity())return;
    const selected=field=>field.selectedOptions[0].textContent;
    const result=makeLetter(selected(topic),selected(model),Object.fromEntries(new FormData(form)));
    const output=$('#draft textarea');
    output.value=result.text;
    $('#letter').href=result.href;
    if(download)URL.revokeObjectURL(download);
    download=URL.createObjectURL(new Blob(['\ufeff',result.text],{type:'text/plain;charset=utf-8'}));
    $('#download').href=download;
    $('#draft').hidden=false;
    $('#draft h2').focus();
    $('#draft').scrollIntoView({block:'start'});
    $('[data-copy]').onclick=async()=>{
      try{await navigator.clipboard.writeText(output.value);notify('Текст скопирован')}
      catch{output.focus();output.select();notify('Скопируйте выделенный текст')}
    };
  };
}

const gallery=document.querySelector('.equipment-gallery');
if(gallery){
 const thumbs=all('[data-frame]'), main=$('.photo-view img'), view=$('.full-photo');
 const expanded=view.querySelector('img'), toggle=$('.view-source');
 let current=0,original=false;
 function showFrame(){
  const thumb=thumbs[current].querySelector('img');
  toggle.hidden=thumb.getAttribute('src')===thumb.dataset.original;
  toggle.textContent=original?'Макет ZubrTrail':'Заводское фото';
  main.src=original?thumb.dataset.original:thumb.src;
  expanded.src=main.src;
 }
 toggle.onclick=()=>{original=!original;showFrame()};
 function chooseFrame(n){
  current=(n+thumbs.length)%thumbs.length;
  const count=(current+1)+' / '+thumbs.length;
  original=false;
  showFrame();
  $('.photo-count').textContent=count;
  view.querySelector('div span').textContent=count;
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  const strip=thumbs[current].parentElement;
  strip.scrollLeft+=thumbs[current].getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-thumbs[current].clientWidth)/2;
 }
 thumbs.forEach((b,i)=>b.onclick=()=>chooseFrame(i));
 $('.photo-view').onclick=()=>{showFrame();view.showModal()};
 view.querySelector('.dismiss').onclick=()=>view.close();
 view.querySelector('.rewind').onclick=()=>chooseFrame(current-1);
 view.querySelector('.advance').onclick=()=>chooseFrame(current+1);
 view.onclick=e=>{if(e.target===view)view.close()};
 gallery.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   chooseFrame(current+(e.key==='ArrowRight'?1:-1));
   if(e.target.matches('[data-frame]'))thumbs[current].focus({preventScroll:true});
  }
 };
 for(const elem of [view,main]){
  let start;
  elem.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true});
  elem.addEventListener('touchend',e=>{
   const dx=e.changedTouches[0].clientX-start;
   if(Math.abs(dx)>50)chooseFrame(current+(dx<0?1:-1));
  },{passive:true});
 }
}

// Track the selected fit in the URL so a configuration can be shared.
if($('.material-options')){
  const choices=all('[data-material]');
  const choicesSide=all('[data-side]');
  let kind=choices.some(b=>b.dataset.material===args.get('cargo'))?args.get('cargo'):'0';
  let side=choicesSide.find(b=>b.dataset.side===args.get('unload'))?.dataset.side||'';
  const axis=$('#choose-axis');
  const version=$('#choose-version');
  if(version){
    version.value=valid(version,args.get('model'))?args.get('model'):side;
    version.onchange=axis.onchange=selectProduct;
    if(valid(axis,args.get('axis')))axis.value=args.get('axis');
  }
  function selectProduct(){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.material===kind)));
    $('.unload-options').hidden=kind!=='0';
    choicesSide.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
    const passes=p=>kind!=='0'||!side||(side==='sat510'?p.dataset.sideLoad==='true':p.dataset.rear==='true');
    const machines=all('[data-machine]');
    if(version){
      const compatible=machines.filter(p=>p.dataset.kind===kind&&passes(p));
      for(const opt of axis.options)opt.disabled=!!opt.value&&!compatible.some(p=>p.dataset.axis===opt.value);
      if(axis.selectedOptions[0]?.disabled)axis.value='';
      const ids=compatible.filter(p=>!axis.value||axis.value===p.dataset.axis).map(p=>p.dataset.machine);
      if(axis.value)args.set('axis',axis.value);else args.delete('axis');
      const list=$('.config-total');
      list.textContent='В каталоге · '+ids.length+' ↗';
      list.href='catalog.html?cargo='+kind+'&axis='+axis.value+(kind==='0'&&side?'&unload='+(side==='sat510'?'side':'rear'):'');
      for(const option of version.options)option.hidden=!ids.includes(option.value);
      if(!ids.includes(version.value))version.value=ids.includes(side)?side:ids[0];
      version.parentElement.hidden=ids.length<2;
      machines.forEach(p=>p.hidden=p.dataset.machine!==version.value);
      args.set('model',version.value);
    }
    all('#by-load [data-model]').forEach(p=>p.hidden=p.dataset.cargo!==kind||!passes(p));
    args.set('cargo',kind);
    if(kind==='0'&&side)args.set('unload',side);else args.delete('unload');
    updateURL();
  }
  choices.forEach(b=>b.onclick=()=>{kind=b.dataset.material;selectProduct()});
  choicesSide.forEach(b=>b.onclick=()=>{
    side=side===b.dataset.side?'':b.dataset.side;
    if(version)version.value=side;
    selectProduct();
  });
  selectProduct();
}
if($('#order')){
  const table=$('.sheets');
  const initial=[...table.children];
  let direction=0;
  $('#order').onclick=()=>{
    direction=(direction+1)%3;
    const items=[...initial];
    if(direction)items.sort((a,b)=>(direction===1?1:-1)*a.dataset.model.localeCompare(b.dataset.model,'en',{numeric:true}));
    table.append(...items);
    $('#order').lastChild.nodeValue=['По индексу модели','Индекс по возрастанию','Индекс по убыванию'][direction];
  };
}
const viewer=$('#zoom');
all('.enlarge').forEach(button=>button.onclick=()=>{
  viewer.querySelector('div').replaceChildren(button.querySelector('.art').cloneNode(true));
  viewer.showModal();
});
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};

// Motion Edition, adapted for the shared ZubrTrail catalog and static model URLs.
(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>reduced.matches||Boolean(navigator.connection?.saveData);
 const $=selector=>document.querySelector(selector);
 const progress=$('.motion-progress');
 const profiles={
  drive:['.routes','.routes','Зерновозы|Подвижный пол|Низкорамные тралы|Техника из Беларуси'],
  pro:['.config','.desk-heading','Груз|Число осей|Разгрузка|Исполнение|Сравнение'],
  works:['.chapters','.chapters','Бобруйск|Конструкторское бюро|Резка металла|Сварка|Сборка'],
  panorama:['.screen','.screen','Агрокомплекс|Строительство|Лесная отрасль|Промышленная логистика'],
  bureau:['.drawing-board','.drawing-board','01  Кузов|02  Седло|03  Ходовая часть|04  Разгрузка'],
  mosaic:['.wall','.wall','Сервис|Запчасти по VIN|Обслуживание|Ремонт|Гарантия'],
  indexer:['.folio','.folio','Зерно|Щебень|Щепа|Спецтехника|Контейнеры|Скот|Панели'],
  podium:['.showroom','.showroom','ZubrTrail 500|ZubrTrail 150|ZubrTrail 173|ZubrTrail 545|ZubrTrail 700'],
  cargo:['#blades','#blades','По грузу|По типу техники|По отрасли|По способу разгрузки'],
  fleet:['.proc','.worktitle','Выберите исполнение|Укажите количество|Сохраните список|Запросите КП'],
  passport:['.spread','.spread','Обзор модели|Характеристики|Документы|Сервис и запчасти'],
  motion:['.motion-hero','.motion-hero','ZUBR TRAIL|ДВИЖЕНИЕ В КАЖДОЙ ДЕТАЛИ|СОЗДАНО ДЛЯ РАБОТЫ|ИНЖЕНЕРИЯ ПЕРЕВОЗОК']
 };
 const interactive=!!$('#site');
 let header=$('header'),hero=null,observer,watch,lists,heroFrame=0;
 const variant=()=>document.body.dataset.version;
 const delayFor=()=>parseFloat(getComputedStyle(document.body).getPropertyValue('--cover-ms'))||660;
 const key='zubr-power-transition-path';
 let leaving=0,arriving=0,frame=0;

 function restore(){
  clearTimeout(leaving);
  clearTimeout(arriving);
  root.classList.remove('power-entering','power-arrived','power-leaving');
 }
 function paint(){
  const max=Math.max(1,root.scrollHeight-innerHeight);
  progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/max))+')';
  header?.classList.toggle('power-scrolled',scrollY>25);
  frame=0;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);
 document.addEventListener('filtered',queue,true);
 if('ResizeObserver' in window)new ResizeObserver(queue).observe(document.body);
 paint();

 // Both layers start in the same position as on the previous document.
 if(!quiet()&&root.classList.contains('power-entering')){
  const delay=root.dataset.powerEntry==='navigation'?125:variant()==='motion'?690:410;
  arriving=setTimeout(()=>requestAnimationFrame(()=>{
   if(!root.classList.contains('power-entering'))return;
   root.classList.add('power-arrived');
   arriving=setTimeout(restore,900);
  }),delay);
 }else restore();

 // Limit the wipe to normal same-site page links. Hash links, downloads,
 // other sites and modified clicks stay under native browser control.
 const base=new URL('./',location.href);
 document.addEventListener('click',event=>{
  if(quiet()||event.defaultPrevented||event.button!==0||event.metaKey||
     event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
  const dest=new URL(link.href,location.href);
  if(!['http:','https:','file:'].includes(dest.protocol)||dest.origin!==base.origin||
     !dest.pathname.startsWith(base.pathname)||
     !/^[a-z0-9-]+\.html$/.test(dest.pathname.slice(base.pathname.length)))return;
  if(dest.pathname===location.pathname&&dest.search===location.search&&dest.hash)return;
  event.preventDefault();
  if(root.classList.contains('power-leaving'))return;
  // A modal in the top layer would obscure the page transition.
  link.closest('dialog[open]')?.close();
  restore();
  root.classList.add('power-leaving');
  leaving=setTimeout(()=>{
   try{sessionStorage.setItem(key,dest.pathname)}catch{}
   location.assign(dest.href);
   // A blocked/cancelled navigation should not leave a permanent curtain.
   leaving=setTimeout(restore,4000);
  },delayFor());
 });

 // A change of workspace in the interactive designs keeps the order and search in memory.
 // Never delay an in-place choice, typing, cart update, tab or photo switch.
 document.addEventListener('zubr:route',event=>{
  if(quiet())return;
  event.preventDefault();
  restore();
  root.classList.add('power-leaving');
  leaving=setTimeout(()=>{
   root.classList.remove('power-leaving');
   root.dataset.powerEntry='navigation';
   root.classList.add('power-entering');
   event.detail();
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!root.classList.contains('power-entering'))return;
    root.classList.add('power-arrived');
    arriving=setTimeout(restore,900);
   }));
  },delayFor());
 });
 function replay(){
  if(!hero||quiet())return;
  hero.classList.remove('power-play');
  void hero.offsetWidth;
  hero.classList.add('power-play');
 }
 addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  restore();
  try{sessionStorage.removeItem(key)}catch{}
  replay();
  queue();
 });
 function setupHero(after,words){
  hero.classList.add('power-play');
  if(variant()==='motion'){
   const cue=document.createElement('a');
   cue.className='power-scroll-cue';
   cue.href=hero.dataset.scrollTarget||'#models';
   cue.innerHTML='<span>Листайте вниз</span><span class="power-scroll-icon" aria-hidden="true"></span>';
   hero.append(cue);
  }
  const banner=document.createElement('div');
  banner.className='power-ticker';
  const compact=['bureau','pro','fleet','indexer'].includes(variant());
  const divider=compact?' / ':'◆';
  const sequence=words.split('|').map(x=>'<span>'+x+'</span><i>'+divider+'</i>').join('');
  banner.innerHTML='<div class="power-ticker-track" aria-hidden="true"><div>'+sequence+'</div><div>'+sequence+'</div></div>'+
   '<button type="button" class="ticker-pause" aria-pressed="false" aria-label="Пауза анимации">Ⅱ</button>';
  // Where a custom wordmark is present, reuse it in both copies of the loop.
  const mark=$('.power-page-wipe__brand .zt-name');
  if(mark&&words.startsWith('ZUBR TRAIL|')){
   for(const first of banner.querySelectorAll('.power-ticker-track > div > span:first-child'))first.replaceChildren(mark.cloneNode(true));
  }
  after.after(banner);
  const pause=banner.querySelector('button');
  function reflect(){
   const paused=root.classList.contains('power-paused');
   pause.setAttribute('aria-pressed',String(paused));
   pause.textContent=paused?'▶':'Ⅱ';
  }
  pause.onclick=()=>{root.classList.toggle('power-paused');reflect()};
  reflect();
 }
 // Delegation keeps pointer effects bound to the current view when it is replaced.
 let dx=0,dy=0;
 function move(x,y){
  dx=x;dy=y;
  if(heroFrame)return;
  heroFrame=requestAnimationFrame(()=>{
   hero?.style.setProperty('--hero-x',dx.toFixed(1)+'px');
   hero?.style.setProperty('--hero-y',dy.toFixed(1)+'px');
   heroFrame=0;
  });
 }
 if(matchMedia('(pointer:fine)').matches){
  document.addEventListener('pointermove',event=>{
   if(!hero||event.pointerType==='touch'||quiet()||root.classList.contains('power-paused'))return;
   if(!hero.contains(event.target)){if(dx||dy)move(0,0);return}
   const rect=hero.getBoundingClientRect();
   move(((event.clientX-rect.left)/rect.width-.5)*13,((event.clientY-rect.top)/rect.height-.5)*9);
  },{passive:true});
  root.addEventListener('pointerleave',()=>move(0,0));
 }

 const blocks=[
  '.motion-section-title','.motion-cards>a','.motion-tech>a','.motion-plant',
  '.scenic-road','.motion-all','.endcap .wrap','.intro','.detail','.tech-data',
  '.card','.timeline>div','.plant-tour figure','.support>div','.plant-split',
  '.form-layout form','.form-layout aside','.callout','.cargos>*','.owners a',
  '.assort-list>article','.stock-list>article','.sheets>article','.directory>details',
  '.history section','.assort-head','.desk-heading','.machine-data','.dossier .identity',
  '.plantwide','.help','.section-top','.fast-track form','.buy','.pane .notebox',
  '[data-motion-reveal]','[data-motion-list]>*'
 ];
 function observe(){
  if(!('IntersectionObserver' in window))return;
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('power-in',entry.isIntersecting);
  },{rootMargin:'0px 0px -24px 0px'});
  function reveal(el){
   if(hero?.contains(el)||el.closest('.power-reveal'))return;
   const parent=el.parentElement;
   const index=[...parent.children].indexOf(el);
   const stride=parent.matches('.grid,.motion-cards,.motion-tech,.unified .cards,[data-motion-list]')?3:5;
   el.style.setProperty('--enter-delay',index%stride*65+'ms');
   el.classList.add('power-reveal');
   observer.observe(el);
  }
  document.querySelectorAll(blocks.join(',')).forEach(reveal);
  // Filters, picker tabs and model selectors replace just their own children.
  // Keep the other sections and the currently playing hero intact.
  const liveLists=document.querySelectorAll('[data-motion-list]');
  if(liveLists.length){
   lists=new MutationObserver(records=>{
    for(const record of records){
     for(const el of record.removedNodes)if(el.nodeType===1)observer.unobserve(el);
     for(const el of record.addedNodes)if(el.nodeType===1&&el.isConnected)reveal(el);
    }
   });
   for(const list of liveLists)lists.observe(list,{childList:true});
  }
  if(!hero)return;
  let seen=false,visible=false;
  watch=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.isIntersecting){
     if(seen&&!visible)replay();
     seen=true;
    }
    visible=entry.isIntersecting;
   }
  });
  watch.observe(hero);
 }

 function mount(){
  lists?.disconnect();
  observer?.disconnect();
  watch?.disconnect();
  header=$('header');
  const [subject,placement,words]=profiles[variant()];
  hero=interactive||document.body.classList.contains('home')?$(subject):null;
  queue();
  root.classList.toggle('power-motion',!quiet());
  if(quiet())return;
  if(hero)setupHero($(placement),words);
  observe();
 }
 reduced.addEventListener('change',()=>{
  if(quiet()&&!root.classList.contains('power-leaving'))restore();
  hero?.classList.remove('power-play');
  $('.power-ticker')?.remove();
  $('.power-scroll-cue')?.remove();
  document.querySelectorAll('.power-reveal').forEach(el=>el.classList.remove('power-reveal','power-in'));
  mount();
 });
 if(interactive)document.addEventListener('zubr:view',mount);
 mount();
})();
