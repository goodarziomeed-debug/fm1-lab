// ---------- the lute book: one button in the menu that opens the guitar lessons ----------
(()=>{const f=SC.field;SC.field=()=>{f();const c=M.querySelector('.col');if(c){const g=document.createElement('button');g.textContent='Learn the lute book';g.onclick=()=>{window.top.location.href='https://fm1.proteinmonochord.net/lute/'};c.prepend(g)}};if(screen==='field')render()})();
