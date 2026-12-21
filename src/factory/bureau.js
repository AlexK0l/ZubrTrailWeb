if($('.drawing-board')){
  const grains=all('[data-grain]'),pins=all('.pin');
  const sets=all('[data-grain-info]');
  connectKeys(grains,i=>{
    switchView(grains,all('[data-drawing]'),i);
    sets.forEach((s,n)=>s.hidden=n!==i);
    all('[data-proof]').forEach((a,n)=>a.hidden=n!==i);
  });
  connectKeys(pins,i=>{
    for(const set of sets)switchView(pins,[...set.querySelectorAll('[data-callout]')],i);
  });
}
