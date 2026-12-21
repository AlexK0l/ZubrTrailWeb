if($('.showroom')){
  slides('[data-deck]','[data-unit]');
  const buttons=all('[data-unit]');
  function syncModel(){
    const current=$('[data-unit][aria-pressed=true]');
    const row=current.parentElement;
    row.scrollLeft=current.offsetLeft-(row.clientWidth-current.clientWidth)/2;
    const model=current.dataset.unit;
    const link=$('.mast > .btn');
    const destination=new URL(link.href,location.href);
    destination.searchParams.set('model',model);
    link.href=destination.href;
    args.set('model',model);
    updateURL();
  }
  buttons.forEach((button,i)=>{
    button.onkeydown=e=>{
      const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!d)return;
      e.preventDefault();
      const choice=buttons[(i+d+buttons.length)%buttons.length];
      choice.click();choice.focus();
    };
    button.addEventListener('click',syncModel);
  });
  all('.spin').forEach(button=>button.addEventListener('click',syncModel));
  $('.deck').addEventListener('touchend',syncModel);
  buttons.find(button=>button.dataset.unit===args.get('model'))?.click();
}
