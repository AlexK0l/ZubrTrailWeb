if($('#lookup')){
  const lookup=$('#lookup');
  const families=all('[data-family]');
  const wanted=args.get('cargo');
  lookup.value=args.get('q')||'';
  function searchFamilies(){
    const word=normalize(lookup.value);
    const matches=all('[data-line]').filter(line=>{
      line.hidden=!normalize(line.dataset.terms).includes(word);
      return !line.hidden;
    });
    $('#none').hidden=!!matches.length;
    let opened=false;
    for(const family of families){
      family.hidden=!family.querySelector('[data-line]:not([hidden])');
      family.open=!family.hidden&&!opened&&!!word;
      if(family.open)opened=true;
    }
  }
  searchFamilies();
  if(!lookup.value&&wanted)families.find(el=>el.dataset.family===wanted)?.setAttribute('open','');
  lookup.oninput=searchFamilies;
  if(args.get('search'))lookup.focus();
}
if(form?.classList.contains('stages')){
  const panes=all('[data-stage]');
  const prepare=form.onsubmit;
  const back=$('[data-back]');
  let step=0;
  function showStep(next,focus=true){
    step=next;
    panes.forEach((s,i)=>s.hidden=i!==step);
    all('.progress-labels b').forEach((b,i)=>{
      if(i===step)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
    back.hidden=!step;
    $('#advance').textContent=step===panes.length-1?'Подготовить письмо':'Далее';
    if(focus)panes[step].querySelector('h2').focus();
  }
  showStep(0,false);
  back.onclick=()=>showStep(step-1);
  form.onsubmit=e=>{
    e.preventDefault();
    for(const field of panes[step].querySelectorAll('input,textarea,select')){
      if(field.matches(':disabled'))continue;
      if(field.required&&!field.value.trim())field.setCustomValidity('Заполните поле');
      if(!field.reportValidity())return;
    }
    if(step<panes.length-1)return showStep(step+1);
    prepare(e);
    if(!$('#draft').hidden){
      form.hidden=true;
      $('#draft').scrollIntoView({block:'start'});
    }
  };
  $('[data-edit]').onclick=()=>{form.hidden=false;$('#draft').hidden=true;showStep(0)};
}
