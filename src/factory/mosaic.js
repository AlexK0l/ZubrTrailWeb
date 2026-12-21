// The photo links use native navigation. Skip the filter form after a cargo selection.
if(filters && args.has('cargo') && filters.elements.cargo.value){
  $('.assort-list').scrollIntoView({block:'start'});
}
