// Track the selected fit in the URL so a configuration can be shared.
if($('.material-options')){
  const choices=all('[data-material]');
  const choicesSide=all('[data-side]');
  let kind=choices.some(b=>b.dataset.material===args.get('cargo'))?args.get('cargo'):'0';
  let side=choicesSide.find(b=>b.dataset.side===args.get('unload'))?.dataset.side||'';
  const axis=$('#choose-axis');
  const version=$('#choose-version');
  if(version){
    version.value=valid(version,args.get('model'))?args.get('model'):side;
    version.onchange=axis.onchange=selectProduct;
    if(valid(axis,args.get('axis')))axis.value=args.get('axis');
  }
  function selectProduct(){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.material===kind)));
    $('.unload-options').hidden=kind!=='0';
    choicesSide.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
    const passes=p=>kind!=='0'||!side||(side==='sat510'?p.dataset.sideLoad==='true':p.dataset.rear==='true');
    const machines=all('[data-machine]');
    if(version){
      const compatible=machines.filter(p=>p.dataset.kind===kind&&passes(p));
      for(const opt of axis.options)opt.disabled=!!opt.value&&!compatible.some(p=>p.dataset.axis===opt.value);
      if(axis.selectedOptions[0]?.disabled)axis.value='';
      const ids=compatible.filter(p=>!axis.value||axis.value===p.dataset.axis).map(p=>p.dataset.machine);
      if(axis.value)args.set('axis',axis.value);else args.delete('axis');
      const list=$('.config-total');
      list.textContent='В каталоге · '+ids.length+' ↗';
      list.href='catalog.html?cargo='+kind+'&axis='+axis.value+(kind==='0'&&side?'&unload='+(side==='sat510'?'side':'rear'):'');
      for(const option of version.options)option.hidden=!ids.includes(option.value);
      if(!ids.includes(version.value))version.value=ids.includes(side)?side:ids[0];
      version.parentElement.hidden=ids.length<2;
      machines.forEach(p=>p.hidden=p.dataset.machine!==version.value);
      args.set('model',version.value);
    }
    all('#by-load [data-model]').forEach(p=>p.hidden=p.dataset.cargo!==kind||!passes(p));
    args.set('cargo',kind);
    if(kind==='0'&&side)args.set('unload',side);else args.delete('unload');
    updateURL();
  }
  choices.forEach(b=>b.onclick=()=>{kind=b.dataset.material;selectProduct()});
  choicesSide.forEach(b=>b.onclick=()=>{
    side=side===b.dataset.side?'':b.dataset.side;
    if(version)version.value=side;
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
