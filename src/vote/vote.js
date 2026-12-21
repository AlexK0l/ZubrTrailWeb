'use strict';
const byId=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('.choose')];
const results=byId('results'),toggle=byId('toggle'),statusText=byId('status');
let pending=false,loaded=false,mine=0;

function scale(){
 for(const frame of document.querySelectorAll('iframe')){
  const box=frame.parentElement;
  const ratio=box.clientWidth/1440;
  if(!ratio)continue;
  frame.style.transform='scale('+ratio+')';
  frame.style.height=Math.ceil(box.clientHeight/ratio)+'px';
 }
}
scale();
const sizing=new ResizeObserver(scale);
document.querySelectorAll('.screen').forEach(box=>sizing.observe(box));
function expanded(show){
 results.hidden=!show;
 toggle.setAttribute('aria-expanded',String(show));
 toggle.textContent=show?'Скрыть результаты':'Показать результаты';
}
function render(data,choice){
 const {cargo,motion}=data;
 const total=cargo+motion;
 const first=total?Math.round(100*cargo/total):0;
 mine=data.mine;
 document.body.classList.toggle('voted',!!mine);
 for(const button of buttons){
  const n=Number(button.closest('article').dataset.id);
  const chosen=n===mine;
  button.setAttribute('aria-pressed',String(chosen));
  button.textContent=chosen?'Ваш выбор — №'+n:(mine?'Переголосовать за №':'Голосовать за №')+n;
 }
 byId('withdraw').hidden=!mine;
 byId('total').textContent=total?'Всего голосов — '+total:'Голосов пока нет';
 document.querySelectorAll('.result-row').forEach((row,i)=>{
  const pct=i===0?first:total?100-first:0;
  row.querySelector('b').textContent=(i===0?cargo:motion)+' · '+pct+'%';
  row.querySelector('.meter div').style.width=pct+'%';
 });
 if(!loaded&&mine||choice!==undefined)expanded(true);
 statusText.textContent=mine?'Ваш голос за №'+mine+' учтён.':choice===0?'Голос отозван.':'Оба сайта открываются в новых вкладках.';
 loaded=true;
}
function controls(){
 for(const b of buttons)b.disabled=pending||!loaded||b.getAttribute('aria-pressed')==='true';
 toggle.disabled=pending||!loaded;
 byId('withdraw').disabled=pending||!loaded;
 byId('refresh').disabled=pending;
 byId('retry').disabled=pending;
}
async function request(choice){
 if(pending)return;
 pending=true;
 controls();
 const writing=choice!==undefined;
 statusText.classList.remove('error');
 statusText.textContent=writing?'Сохраняем выбор…':'Загружаем результаты…';
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch('api/vote',{
   method:writing?'POST':'GET',cache:'no-store',signal:controller.signal,
   ...(writing?{headers:{'Content-Type':'application/json'},body:JSON.stringify({choice})}:{})
  });
  const data=await response.json();
  if(!response.ok||![9,12,0].includes(data.mine)||![data.cargo,data.motion].every(x=>Number.isSafeInteger(x)&&x>=0)){
   throw Error(data.error||'invalid');
  }
  render(data,choice);
  byId('retry').hidden=true;
  if(writing)document.querySelector('.summary').scrollIntoView({block:'nearest'});
 }catch(error){
  byId('retry').hidden=false;
  loaded=false;
  expanded(false);
  statusText.classList.add('error');
  statusText.textContent=error.message==='cookie'?'Разрешите cookie для этого сайта и повторите попытку.':
   error.message==='slow'?'Слишком много попыток. Подождите минуту.':
   writing?'Не удалось подтвердить голос. Нажмите «Повторить», чтобы проверить результат.':
    'Результаты сейчас недоступны. Проверьте соединение и повторите попытку.';
 }finally{
  clearTimeout(timer);
  pending=false;
  controls();
 }
}
buttons.forEach(b=>b.onclick=()=>request(Number(b.closest('article').dataset.id)));
byId('withdraw').onclick=()=>request(0);
byId('refresh').onclick=byId('retry').onclick=()=>request();
toggle.onclick=()=>{
 expanded(results.hidden);
 if(!results.hidden){
  request();
  results.scrollIntoView({block:'nearest'});
 }
};
let notice;
byId('copy').onclick=async()=>{
 const url=new URL('./',location.href).href;
 try{
  await navigator.clipboard.writeText(url);
  const caption=byId('copy').querySelector('span');
  caption.textContent='Ссылка скопирована';
  clearTimeout(notice);
  notice=setTimeout(()=>caption.textContent='Скопировать ссылку',2300);
 }catch{
  const input=byId('share-url');
  input.value=url;input.hidden=false;input.focus();input.select();
  input.onblur=()=>input.hidden=true;
 }
};
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&loaded)request();
});
request();
