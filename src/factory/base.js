// Link a view switcher to its panels without hiding their destination links.
function switchView(controls,panels,active){
  controls.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  panels.forEach((panel,i)=>panel.hidden=i!==active);
}
function connectKeys(buttons,choose){
  buttons.forEach((button,i)=>{
    button.addEventListener('keydown',e=>{
      const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!delta)return;
      e.preventDefault();
      const next=(i+buttons.length+delta)%buttons.length;
      choose(next);
      buttons[next].focus();
    });
    button.onclick=()=>choose(i);
  });
}
