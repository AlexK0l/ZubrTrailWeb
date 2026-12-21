{
 const theme=$('#theme'),pref='zubr-motion-light';
 function setLight(enabled){
   document.body.classList.toggle('day',enabled);
   theme.textContent=enabled?'☾':'☀';
   theme.setAttribute('aria-label',enabled?'Включить тёмную тему':'Включить светлую тему');
   $('.motion-head .brand img').src='assets/logo'+(enabled?'':'-outline')+'.svg';
 }
 let day=false;
 try{day=localStorage.getItem(pref)==='1'}catch{}
 setLight(day);
 theme.onclick=()=>{
   day=!day;setLight(day);
   try{localStorage.setItem(pref,day?'1':'0')}catch{}
 };
 all('#nav a').forEach(link=>link.addEventListener('click',()=>openNav(false)));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const progress=$('.motion-progress');
  function track(){
    const height=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+(height>0?scrollY/height:0)+')';
  }
  window.addEventListener('scroll',track,{passive:true});track();
 }
}
