// Set the initial state before paint. Previews never cover the gallery with a splash.
export const motionHead=`<script>
(()=>{
 if(self!==top||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
 const root=document.documentElement;
 const key='zubr-power-transition-path';
 let viaLink=false;
 try{
  viaLink=sessionStorage.getItem(key)===location.pathname;
  sessionStorage.removeItem(key);
 }catch{}
 root.dataset.powerEntry=viaLink?'navigation':'direct';
 root.classList.add('power-entering');
 // Leave the entire document accessible even if the deferred bundle fails.
 setTimeout(()=>root.classList.remove('power-entering','power-arrived'),3800);
})();
</script>`;
export const renderMotionLayers=(brand='ZUBR <b>TRAIL</b>')=>`<div class="power-page-wipe" aria-hidden="true">
 <div class="power-page-wipe__layer power-page-wipe__layer--red"></div>
 <div class="power-page-wipe__layer power-page-wipe__layer--dark"></div>
 <span class="power-page-wipe__brand">${brand}</span></div><div class="motion-progress" aria-hidden="true"></div>`;
export const motionLayers=renderMotionLayers();

import {readFile} from 'node:fs/promises';
const source=name=>readFile(new URL(name,import.meta.url),'utf8');
export const powerJS=await source('power-motion.js');
export const powerCSS=await source('power-motion.css');
export const editionCSS=await source('editions.css');

export const animatedTitle=title=>title.split('<br>').map((line,i)=>
 `<span class="power-headline-line"><span class="power-headline-inner" style="--line-i:${i}">${line}</span></span>`
).join(' ');
