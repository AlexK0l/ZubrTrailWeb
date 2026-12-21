if($('.folio')){
  const rows=all('.folio-line'),figures=all('.folio-photos figure');
  function feature(i){
    rows.forEach((link,n)=>link.classList.toggle('shown',n===i));
    figures.forEach((figure,n)=>figure.hidden=n!==i);
  }
  rows.forEach((link,i)=>{
    link.onpointerenter=e=>{if(e.pointerType!=='touch')feature(i)};
    link.onfocus=()=>feature(i);
    link.onkeydown=e=>{
      const d=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;
      if(!d)return;
      e.preventDefault();
      rows[(i+d+rows.length)%rows.length].focus();
    };
  });
}
