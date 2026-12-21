// Track the selected fit in the URL so a configuration can be shared.
if($('.material-options')){
  const choices=all('[data-material]');
  const choicesSide=all('[data-side]');
  let kind=choices.some(b=>b.dataset.material===args.get('cargo'))?args.get('cargo'):'0';
  let side=choicesSide.find(b=>b.dataset.side===args.get('unload'))?.dataset.side;
  if(!side)side=$('.config')?'sat510':'';
  function selectProduct(){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.material===kind)));
    $('.unload-options').hidden=kind!=='0';
    choicesSide.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
    all('[data-machine]').forEach(p=>p.hidden=p.dataset.kind!==kind||(kind==='0'&&side!==p.dataset.machine));
    all('#by-load [data-model]').forEach(p=>p.hidden=p.dataset.cargo!==kind||(kind==='0'&&side&&p.dataset.model!==side));
    args.set('cargo',kind);
    if(kind==='0'&&side)args.set('unload',side);else args.delete('unload');
    updateURL();
  }
  choices.forEach(b=>b.onclick=()=>{kind=b.dataset.material;selectProduct()});
  choicesSide.forEach(b=>b.onclick=()=>{
    side=!$('.config')&&side===b.dataset.side?'':b.dataset.side;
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
