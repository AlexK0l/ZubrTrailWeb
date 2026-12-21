if($('.showroom')){
  slides('[data-deck]','[data-unit]');
  const buttons=all('[data-unit]');
  const group=$('#deck-group');
  const visible=()=>buttons.filter(b=>!b.hidden);
  function filterDeck(){
    buttons.forEach(b=>b.hidden=!!group.value&&group.value!==b.dataset.group);
    const list=visible();
    all('.spin').forEach(b=>b.disabled=list.length<2);
    (list.find(b=>b.getAttribute('aria-pressed')==='true')||list[0]).click();
  }
  group.onchange=filterDeck;
  function syncModel(){
    const current=$('[data-unit][aria-pressed=true]');
    const row=current.parentElement;
    const list=visible();
    $('#deck-position').textContent=(list.indexOf(current)+1)+' / '+list.length;
    if(group.value)args.set('cargo',group.value);else args.delete('cargo');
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
      const list=visible();
      const choice=list[(list.indexOf(button)+d+list.length)%list.length];
      choice.click();choice.focus();
    };
    button.addEventListener('click',syncModel);
  });
  all('.spin').forEach(button=>button.addEventListener('click',syncModel));
  $('.deck').addEventListener('touchend',syncModel);
  if(valid(group,args.get('cargo')))group.value=args.get('cargo');
  buttons.find(button=>button.dataset.unit===args.get('model'))?.click();
  filterDeck();
}
