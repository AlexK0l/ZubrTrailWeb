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
