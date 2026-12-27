// ---- your own cards: papers drift over the meadow and you catch them; the school store sells more for acorns; every one plays in the board game
(function(){
const FL=window.FLD,F=window.FIELD,css=document.createElement('style');
css.textContent=`#got{position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 74px);z-index:8;text-align:center;font:700 22px system-ui,sans-serif;color:#2a1c0e;pointer-events:none;opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s}#got.on{opacity:1;transform:none}#got span{display:inline-block;background:#fdf8e6;border-radius:14px;padding:12px 18px;box-shadow:0 3px 14px rgba(0,0,0,.25)}
.pc{display:block;margin:0 auto;width:min(66vw,290px);aspect-ratio:5/7;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.35)}.ac{background:#fdf8e6;color:#2a1c0e;border-radius:12px;padding:10px 14px;font:700 19px system-ui,sans-serif;pointer-events:none}
.cg{display:grid;gap:10px;grid-template-columns:1fr 1fr;max-height:56vh;overflow:auto;touch-action:pan-y;pointer-events:auto}`;document.head.append(css);
const KEY='saba-cards';let ST={own:[],ac:3};try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.own))ST={own:s.own.map(String),ac:+s.ac||0}}catch(e){}
const keepIt=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
const byId=id=>{if(id[0]==='b'){const b=window.BIRDSONG.find(x=>'b'+x.id===id);return b&&{id,t:b.t,n:window.birdTuning(b),p:1200,g:'Birds'}}const e=D.E[+id.slice(1)];return e&&{...deckCard(+id.slice(1)),id,g:GRP[e[1]]||e[1]}};
const ALL=[...D.E.map((e,i)=>'e'+i),...window.BIRDSONG.map(b=>'b'+b.id)],has=id=>ST.own.includes(id),mine=()=>ST.own.map(byId).filter(Boolean);
ST.own=ST.own.filter((x,i,a)=>ALL.includes(x)&&a.indexOf(x)===i);
const left=()=>ALL.filter(i=>!has(i)),add=id=>{if(!has(id))ST.own.push(id);keepIt()};
const hear=c=>{audio();wire();const L=c.n.map(x=>x[0]).filter(v=>v>=0&&v<c.p-1).sort((a,b)=>a-b).slice(0,16);[...L,c.p].forEach((v,i)=>later(()=>pluck(261.63*2**(v/1200),.4),i*190))};
// a card's face: its notes stand round a ring, home at the top
function face(cv,c){const w=cv.width=500,h=cv.height=700,g=cv.getContext('2d');g.fillStyle='#fdf6e0';g.fillRect(0,0,w,h);g.strokeStyle='#8a5a2b';g.lineWidth=5;g.strokeRect(20,20,w-40,h-40);
 const L=c.n.map(x=>x[0]).filter(v=>v>=0&&v<c.p-1),X=250,Y=275,R=165,P=L.map(v=>{const a=v/c.p*Math.PI*2-Math.PI/2;return [X+R*Math.cos(a),Y+R*Math.sin(a),v]});
 g.strokeStyle='#c9b48a';g.lineWidth=3;g.beginPath();g.arc(X,Y,R,0,7);g.stroke();g.strokeStyle='#8a5a2b';g.lineWidth=4;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();
 P.forEach(p=>{g.fillStyle=`hsl(${p[2]/c.p*330} 68% 52%)`;g.beginPath();g.arc(p[0],p[1],L.length>16?9:17,0,7);g.fill()});
 g.fillStyle='#2a1c0e';g.textAlign='center';let s=44;const wrap=()=>{g.font=`700 ${s}px Gelasio,Georgia,serif`;const o=[''];c.t.split(' ').forEach(x=>{const q=(o[o.length-1]+' '+x).trim();if(g.measureText(q).width>420&&o[o.length-1])o.push(x);else o[o.length-1]=q});return o};let o=wrap();while((o.length>3||o.some(x=>g.measureText(x).width>430))&&s>20){s-=4;o=wrap()}
 o.forEach((x,i)=>g.fillText(x,X,545-(o.length-1)*s*.5+i*s*1.12));g.font='400 24px system-ui,sans-serif';g.fillStyle='#8a5a2b';g.fillText(c.g+' · '+L.length+' notes',X,652)}
// ---------- screens ----------
const top=(id,t)=>`<div class="top" style="order:0;margin:0;align-items:center"><button id="${id}">← ${t}</button><span class="ac">${ST.ac} acorn${ST.ac===1?'':'s'}</span></div>`;
const grid=(L,m)=>`<div class="cg" id="cl">${L.map(c=>`<button class="pick" data-c="${c.id}" ${m&&has(c.id)?'aria-pressed="true"':''}>${esc(c.t)}</button>`).join('')}</div>`;
const wireGrid=()=>M.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{SC.c1=b.dataset.c;SC.cb=screen;SC.cy=$('cl').scrollTop;go('onecard')});
const back=()=>{const l=$('cl');if(l&&SC.cy){l.scrollTop=SC.cy;SC.cy=0}};
SC.mycards=()=>{const L=mine();if(SC.mb!=='store')F.walk(null);M.innerHTML=top('bk',SC.mb==='store'?'Store':'Back')+`<h2 style="text-align:center">My cards: ${L.length}</h2><div class="sp"></div>${L.length?grid(L):'<p class="card">No cards yet. Walk in the field and catch the papers in the wind. Or get some at the school store.</p>'}<div class="col">${L.length?'<button class="go" id="pg">Play a game with them</button>':'<button class="go" id="wk">Walk</button>'}</div>`;
 wireGrid();back();on('bk',()=>go(SC.mb||'field'));on('wk',()=>go('roam'));on('pg',()=>{SC.o=Object.assign(SC.o||{np:2,go:false,book:false,turns:3},{deck:'m'});go('new')})};
SC.cardshop=()=>{F.walk('store',true);const g=SC.sg;M.innerHTML=top('bk',g?'Decks':'Store')+`<h2 style="text-align:center">${g?esc(g):'Cards'}</h2><div class="sp"></div>`+(g?grid(ALL.map(byId).filter(c=>c.g===g),1):`<div class="cg" id="cl">${[...new Set(ALL.map(i=>byId(i).g))].map(n=>`<button class="pick" data-g="${esc(n)}">${esc(n)}</button>`).join('')}</div><button id="mc" style="margin-top:10px">My cards: ${ST.own.length}</button>`);
 M.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{SC.sg=b.textContent;render()});wireGrid();back();on('bk',()=>{if(g){SC.sg=null;render()}else go('store')});on('mc',()=>{SC.mb='store';go('mycards')})};
SC.onecard=()=>{const c=byId(SC.c1),h=has(c.id),shop=SC.cb==='cardshop';M.innerHTML=top('bk','Back')+`<div class="sp"></div><canvas class="pc" id="pc" aria-label="${esc(c.t)}, ${c.n.length} notes"></canvas><div class="sp"></div><div class="col"><button id="hr">▶ Hear it</button>${h?`<button class="go" id="ok">In your cards ✓</button>`:ST.ac>0?`<button class="go" id="by">Buy it for 1 acorn</button>`:shop?'<p class="card">No acorns left. Catch a paper in the field to get one.</p>':''}</div>`;
 face($('pc'),c);on('bk',()=>go(SC.cb||'field'));on('ok',()=>go(SC.cb||'field'));on('hr',()=>hear(c));on('by',()=>{ST.ac--;add(c.id);hear(c);render()})};
{const s0=SC.store;SC.store=()=>{s0();const r=M.querySelector('.r2');if(!r)return;r.insertAdjacentHTML('beforebegin','<button class="go" id="cs" style="margin-bottom:10px">Cards for the game</button>');on('cs',()=>{SC.sg=null;go('cardshop')})};
 const f0=SC.field;SC.field=()=>{f0();const s=$('shop');if(s){s.insertAdjacentHTML('beforebegin','<button id="my">My cards: '+ST.own.length+'</button>');on('my',()=>{SC.mb='field';go('mycards')})}}}
// ---------- the board game and the tuning screen ----------
window.MYCARDS=mine;const draw0=drawCard;
window.drawCard=()=>{if(R.deck!=='m')return draw0();const L=mine();if(!L.length){R.deck='h';return draw0()}R.joker='';R.root=-1;const last=R.card0;let c=pick(L);if(L.length>1)while(c.id===last)c=pick(L);R.card0=c.id;R.card={t:c.t,n:c.n,p:c.p}};
// ---------- papers on the wind ----------
if(FL){const {T,S,H,GY,cam,ren}=FL,N=18,box=ren.domElement,fly=[],tex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=176;const g=c.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,128,176);g.strokeStyle='#8a5a2b';g.lineWidth=5;g.strokeRect(6,6,116,164);g.lineWidth=3;g.beginPath();g.arc(64,72,38,0,7);g.stroke();['#c8402f','#e0a020','#2f7d3a','#2f6fc9','#8a4fc0'].forEach((k,i)=>{const a=i/5*6.283-1.57;g.fillStyle=k;g.beginPath();g.arc(64+38*Math.cos(a),72+38*Math.sin(a),8,0,7);g.fill()});g.fillStyle='#2a1c0e';g.fillRect(30,132,68,5);g.fillRect(42,146,44,5);return new T.CanvasTexture(c)})();
 const geo=new T.PlaneGeometry(5,7,1,4),mat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x3a3428}),say=document.createElement('div');say.id='got';say.setAttribute('aria-live','polite');document.body.append(say);let sayT=0;
 {const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getY(i)/7+.5)*Math.PI)*.9);geo.computeVertexNormals()}
 const place=(q,near)=>{const a=Math.random()*6.283,r=near?45+Math.random()*50:60+Math.random()*380;q.x=near?H.x+Math.cos(a)*r:Math.cos(a)*r;q.z=near?H.z+Math.sin(a)*r:Math.sin(a)*r;const L=left().filter(i=>!fly.some(f=>f!==q&&f.id===i));q.id=L.length?pick(L):null;q.m.visible=!!q.id;q.wait=0};
 for(let i=0;i<N;i++){const m=new T.Mesh(geo,mat);m.castShadow=true;S.add(m);const q={m,s:Math.random()*99,wait:0};fly.push(q);place(q)}
 const take=q=>{const c=byId(q.id);if(!c)return;add(q.id);ST.ac++;keepIt();q.m.visible=false;q.wait=25+Math.random()*20;hear(c);say.innerHTML=`<span>You caught ${esc(c.t)}</span>`;say.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>say.classList.remove('on'),3200)};
 {const g0=go;window.go=s=>{say.classList.remove('on');g0(s)}}
 let was='';FL.step.push((dt,t)=>{const mode=FL.mode(),out=mode==='roam'&&screen==='roam';if(out&&was!=='roam')fly.slice(0,3).forEach(q=>q.id&&place(q,true));was=out?'roam':'';
  for(const q of fly){if(q.wait>0){q.wait-=dt;if(q.wait<=0)place(q);continue}if(!q.id)continue;const w=2+FL.wind()*7;q.x+=(Math.sin(t*.23+q.s)*1.2+.8)*w*dt;q.z+=(Math.cos(t*.19+q.s*1.7)*1.2+.3)*w*dt;const R=Math.hypot(q.x,q.z);if(R>460){q.x*=-.96;q.z*=-.96}
   q.m.position.set(q.x,GY+11+Math.sin(t*.8+q.s)*4+Math.sin(t*1.9+q.s*3)*1.3,q.z);q.m.rotation.set(Math.sin(t*1.3+q.s)*.7-.3,t*.5+q.s,Math.sin(t*1.7+q.s*2)*.6);if(out&&Math.hypot(q.x-H.x,q.z-H.z)<10)take(q)}});
 // or tap one
 box.addEventListener('pointerdown',e=>{if(screen!=='roam')return;const r=box.getBoundingClientRect();let b=null,bd=34;for(const q of fly){if(!q.m.visible||q.wait>0)continue;const v=q.m.position.clone().project(cam);if(v.z>1)continue;const d=Math.hypot((v.x+1)/2*r.width+r.left-e.clientX,(1-v.y)/2*r.height+r.top-e.clientY);if(d<bd&&Math.hypot(q.x-H.x,q.z-H.z)<130){bd=d;b=q}}if(b){e.stopImmediatePropagation();take(b)}},true);
 FL.papers=fly}
})();
