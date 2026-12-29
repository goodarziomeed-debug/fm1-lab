// ---------- the flute maker: one button in the menu that opens the 3D print flute calculator ----------
(()=>{const f=SC.field;SC.field=()=>{f();const c=M.querySelector('.col');if(c){const g=document.createElement('button');g.textContent='Make a flute';g.onclick=()=>{window.top.location.href='https://fm1.proteinmonochord.net/flute/'};c.prepend(g)}};if(screen==='field')render()})();
