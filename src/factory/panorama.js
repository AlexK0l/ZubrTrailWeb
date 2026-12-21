if($('.scenes')){
  slides('.scene','[data-scene]');
  const picks=all('[data-scene]');
  picks.forEach((pick,i)=>pick.onkeydown=e=>{
    const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(!d)return;
    e.preventDefault();
    const next=picks[(i+d+picks.length)%picks.length];
    next.click();next.focus();
  });
}
if($('.range') && args.has('cargo')){
  const section=all('[data-range]').find(x=>x.dataset.range===args.get('cargo'));
  if(section){
    section.classList.add('highlight');
    section.scrollIntoView({block:'center'});
  }
}
