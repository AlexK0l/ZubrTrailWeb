if($('.showroom')){
  slides('[data-deck]','[data-unit]');
  const buttons=all('[data-unit]');
  function center(){
    const current=$('[data-unit][aria-pressed=true]');
    const row=current.parentElement;
    row.scrollLeft=current.offsetLeft-(row.clientWidth-current.clientWidth)/2;
  }
  buttons.forEach((button,i)=>{
    button.onkeydown=e=>{
      const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!d)return;
      e.preventDefault();
      const choice=buttons[(i+d+buttons.length)%buttons.length];
      choice.click();choice.focus();
    };
    button.addEventListener('click',center);
  });
  all('.spin').forEach(button=>button.addEventListener('click',center));
  $('.deck').addEventListener('touchend',center);
  buttons.find(button=>button.dataset.unit===args.get('model'))?.click();
}
