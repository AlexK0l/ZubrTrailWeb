// Motion Edition, adapted for the shared ZubrTrail catalog and static model URLs.
(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>reduced.matches||Boolean(navigator.connection?.saveData);
 const hero=$('.motion-hero'),header=$('.motion-head'),progress=$('.motion-progress');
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
  header.classList.toggle('power-scrolled',scrollY>25);
  frame=0;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);
 document.addEventListener('filtered',queue);
 paint();

 // Both layers start in the same position as on the previous document.
 if(!quiet()&&root.classList.contains('power-entering')){
  const delay=root.dataset.powerEntry==='navigation'?125:690;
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
  restore();
  root.classList.add('power-leaving');
  leaving=setTimeout(()=>{
   try{sessionStorage.setItem(key,dest.pathname)}catch{}
   location.assign(dest.href);
   // A blocked/cancelled navigation should not leave a permanent curtain.
   leaving=setTimeout(restore,4000);
  },660);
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
 reduced.addEventListener('change',()=>{
  root.classList.toggle('power-motion',!quiet());
  if(quiet()&&!root.classList.contains('power-leaving'))restore();
 });
 if(quiet())return;
 root.classList.add('power-motion');

 if(hero){
  hero.classList.add('power-play');
  const cue=document.createElement('a');
  cue.className='power-scroll-cue';
  cue.href='#models';
  cue.innerHTML='<span>Листайте вниз</span><span class="power-scroll-icon" aria-hidden="true"></span>';
  hero.append(cue);
  const banner=document.createElement('div');
  banner.className='power-ticker';
  const phrases=['ZUBR TRAIL','ДВИЖЕНИЕ В КАЖДОЙ ДЕТАЛИ','СОЗДАНО ДЛЯ РАБОТЫ','ИНЖЕНЕРИЯ ПЕРЕВОЗОК'];
  const sequence=phrases.map(x=>'<span>'+x+'</span><i>◆</i>').join('');
  banner.innerHTML='<div class="power-ticker-track" aria-hidden="true"><div>'+sequence+'</div><div>'+sequence+'</div></div>'+
   '<button type="button" class="ticker-pause" aria-pressed="false" aria-label="Пауза анимации">Ⅱ</button>';
  hero.after(banner);
  const pause=banner.querySelector('button');
  pause.onclick=()=>{
   const paused=root.classList.toggle('power-paused');
   pause.setAttribute('aria-pressed',String(paused));
   pause.textContent=paused?'▶':'Ⅱ';
  };
  if(matchMedia('(pointer:fine)').matches){
   let pending=0,dx=0,dy=0;
   function move(x,y){
    dx=x;dy=y;
    if(pending)return;
    pending=requestAnimationFrame(()=>{
     hero.style.setProperty('--hero-x',dx.toFixed(1)+'px');
     hero.style.setProperty('--hero-y',dy.toFixed(1)+'px');
     pending=0;
    });
   }
   hero.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||quiet()||root.classList.contains('power-paused'))return;
    const rect=hero.getBoundingClientRect();
    move(((event.clientX-rect.left)/rect.width-.5)*13,((event.clientY-rect.top)/rect.height-.5)*9);
   },{passive:true});
   hero.addEventListener('pointerleave',()=>move(0,0));
  }
 }

 if(!('IntersectionObserver' in window))return;
 const blocks=[
  '.motion-section-title','.motion-cards>a','.motion-tech>a','.motion-plant',
  '.scenic-road','.motion-all','.endcap .wrap','.intro','.detail','.tech-data',
  '.card','.timeline>div','.plant-tour figure','.support>div','.plant-split',
  '.form-layout form','.form-layout aside','.callout','.cargos>*','.owners a'
 ];
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)entry.target.classList.add('power-in');
   else entry.target.classList.remove('power-in');
  }
 },{rootMargin:'0px 0px -24px 0px'});
 for(const element of all(blocks.join(','))){
  const parent=element.parentElement;
  const index=[...parent.children].indexOf(element);
  const stride=parent.matches('.grid,.motion-cards,.motion-tech')?3:5;
  element.style.setProperty('--enter-delay',index%stride*70+'ms');
  element.classList.add('power-reveal');
  observer.observe(element);
 }
 if(hero){
  let seen=false,visible=false;
  const watch=new IntersectionObserver(entries=>{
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
})();
