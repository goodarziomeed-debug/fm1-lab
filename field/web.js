// ---------- proteinmonochord.net: films scattered in the woods, and a class that talks ----------
(async()=>{
const list=await fetch('v/list.json?'+Date.now()).then(r=>r.json());
const f1=SC.field;SC.field=()=>{f1();const c=M.querySelector('.col');if(c){const g=document.createElement('button');g.textContent='Play the Maple game';g.onclick=()=>{window.top.location.href='https://proteinmonochord.net/?maple'};c.prepend(g)}};if(screen==='field')render();
const W=window.FILM;if(!W||!W.S)return;const {T,S,cam,GY,H,hero,blocks,RIVER,PATH}=W;
const css=document.createElement('style');css.textContent=`
#fv{position:fixed;z-index:30;right:12px;top:calc(env(safe-area-inset-top) + 74px);height:min(42vh,480px);aspect-ratio:9/16;border:6px solid #7a5434;border-radius:12px;background:#d8ebf2;box-shadow:0 10px 30px rgba(20,30,10,.4);overflow:hidden;transform:translateX(130%);transition:transform .45s,height .3s,right .3s,top .3s;cursor:pointer}
#fv.on{transform:none}#fv video{width:100%;height:100%;object-fit:cover;display:block}
#fv.big{right:0;left:0;top:0;height:100dvh;width:100%;aspect-ratio:auto;border:0;border-radius:0;background:#1c2821;z-index:80}#fv.big video{object-fit:contain}
#fx{position:absolute;right:8px;top:8px;width:52px;height:52px;border-radius:50%;border:0;background:rgba(244,236,216,.94);color:#2a1c0e;font:700 26px system-ui;padding:0;min-height:0}
#fv.big #fx{top:calc(env(safe-area-inset-top) + 10px);right:12px}
#fs1{position:absolute;left:0;right:0;bottom:0;border:0;border-radius:0;background:#ff8c28;color:#1c2821;font:700 19px system-ui;padding:12px 4px;min-height:0;display:none}#fv.mute #fs1{display:block}
#say{position:fixed;z-index:25;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 182px);margin:auto;max-width:460px;background:#f4ecd8;color:#2a1c0e;border:6px solid #7a5434;border-radius:14px;padding:12px 16px;font:700 22px/1.25 Gelasio,Georgia,serif;text-align:center;opacity:0;transform:translateY(14px);transition:.35s;pointer-events:none}
#say.on{opacity:1;transform:none}#say small{display:block;font:600 15px system-ui,sans-serif;color:#8a5a22;margin-bottom:4px;text-shadow:none}body.roam #say~*{}`;document.head.append(css);
// ---- where the screens stand: scattered through the woods all round the field, between the trunks, clear of the river and the path.
// Nobody lists them: you find them by walking. The scatter is random but the same on every visit.
const CL={x:16,z:-68,r:48},EDGE=[486,556];
let seed=20261226;const rnd1=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const mixed=list.slice();for(let i=mixed.length-1;i>0;i--){const j=Math.floor(rnd1()*(i+1));[mixed[i],mixed[j]]=[mixed[j],mixed[i]]}
const SCR=[],trees=(W.WD||[]).filter(t=>Math.hypot(t.x,t.z)<640);
for(const f of mixed){for(let n=0;n<4000;n++){const gap=n<1500?28:n<3000?22:15,a=rnd1()*Math.PI*2,R=EDGE[0]+rnd1()*(EDGE[1]-EDGE[0]),x=Math.cos(a)*R,z=Math.sin(a)*R;
 if(RIVER.some(p=>Math.hypot(x-p.x,z-p.z)<17)||PATH.some(p=>Math.hypot(x-p.x,z-p.z)<12)||trees.some(t=>Math.hypot(x-t.x,z-t.z)<6)||SCR.some(q=>Math.hypot(x-q.x,z-q.z)<gap))continue;
 SCR.push({...f,x,z,ry:Math.atan2(-x,-z)+(rnd1()-.5)*1.6,lean:(rnd1()-.5)*.26,k1:.62+rnd1()*.24});break}}
// frames in one drawing, pictures in one drawing
const merge=(gs)=>{let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.color)C.set(g.attributes.color.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,3));q.setAttribute('color',new T.BufferAttribute(C,3));q.setAttribute('uv',new T.BufferAttribute(U,2));return q};
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const bx=(w,h,d,x,y,z,c,rz=0,rx=0)=>{const g=new T.BoxGeometry(w,h,d);g.rotateZ(rz);g.rotateX(rx);g.translate(x,y,z);return paint(g,c)};
const PW=9,PH=16,PY=13.2,wood=[bx(PW+1.4,.8,.9,0,PY+PH/2+.3,0,0x7a5434),bx(PW+1.4,.9,1.6,0,PY-PH/2-.3,.1,0x7a5434),bx(.8,PH+1.2,.9,-PW/2-.3,PY,0,0x7a5434),bx(.8,PH+1.2,.9,PW/2+.3,PY,0,0x7a5434),bx(.7,24,.7,-3.6,11.5,-1,0x5a3f24,-.05),bx(.7,24,.7,3.6,11.5,-1,0x5a3f24,.05),bx(PW,PH,.3,0,PY,-.1,0x5a3f24)];
const em=new T.InstancedMesh(merge(wood),new T.MeshLambertMaterial({vertexColors:true}),SCR.length);em.castShadow=true;em.frustumCulled=false;const D=new T.Object3D();
SCR.forEach((s,i)=>{D.position.set(s.x,GY,s.z);D.rotation.set(0,s.ry,s.lean);D.scale.setScalar(s.k1);D.updateMatrix();em.setMatrixAt(i,D.matrix)});S.add(em);
const cols=8,rows=8,pics=[];SCR.forEach(s=>{for(const f of[0,1]){const g=new T.PlaneGeometry(PW,PH).toNonIndexed(),u=g.attributes.uv,cx=s.p%cols,cy=Math.floor(s.p/cols);for(let i=0;i<u.count;i++)u.setXY(i,(cx+u.getX(i))/cols,1-(cy+1-u.getY(i))/rows);if(f)g.rotateY(Math.PI);g.translate(0,PY,f?-.6:.12);g.scale(s.k1,s.k1,s.k1);g.rotateZ(s.lean);g.rotateY(s.ry);g.translate(s.x,GY,s.z);pics.push(g)}});
const at=new T.TextureLoader().load('v/posters.jpg?'+list.length);at.anisotropy=4;const bmap=[];S.traverse(o=>{if(!bmap.length&&o.material&&o.material.map&&o.material.map.isCanvasTexture)bmap.push(o.material.map)});if(bmap[0]&&bmap[0].colorSpace!==undefined)at.colorSpace=bmap[0].colorSpace;
const pm=new T.Mesh(merge(pics),new T.MeshBasicMaterial({map:at}));pm.frustumCulled=false;S.add(pm);
// ---- the film player
const fv=document.createElement('div');fv.id='fv';fv.setAttribute('role','group');fv.innerHTML='<video playsinline webkit-playsinline preload="none"></video><button id="fs1">Tap for sound</button><button id="fx" aria-label="Close the film">✕</button>';document.body.append(fv);
const v=fv.querySelector('video');let cur=null,shut=null,unlocked=false;
const duck=on=>{const A=window.SOUND&&window.SOUND();if(A)try{A.out.gain.setTargetAtTime(on?.12:.8,A.ac.currentTime,on?.4:.05)}catch(e){}};
const unlock=()=>{if(unlocked)return;unlocked=true;if(cur){v.muted=false;fv.classList.remove('mute');v.play().catch(()=>{});return}v.muted=false;v.src='v/hush.mp4';v.play().then(()=>{if(!cur)v.pause()}).catch(()=>{unlocked=false})};
addEventListener('pointerup',unlock,true);addEventListener('keydown',unlock,true);
function play(s){cur=s;fv.setAttribute('aria-label','Film: '+s.t);v.src='v/'+s.f;v.muted=!unlocked||!!(window.FIELDSOUNDS&&!window.FIELDSOUNDS());fv.classList.add('on');fv.classList.toggle('mute',v.muted);v.play().then(()=>duck(!v.muted)).catch(()=>{v.muted=true;fv.classList.add('mute');v.play().catch(()=>{})})}
function stop(){if(!cur)return;cur=null;fv.classList.remove('on','big');duck(false);setTimeout(()=>{if(!cur){v.pause();v.removeAttribute('src');v.load()}},480)}
v.onended=()=>{shut=cur;stop()};
document.getElementById('fx').onclick=e=>{e.stopPropagation();if(fv.classList.contains('big')){fv.classList.remove('big');return}shut=cur;stop()};
document.getElementById('fs1').onclick=e=>{e.stopPropagation();unlocked=true;v.muted=false;fv.classList.remove('mute');duck(true);v.play().catch(()=>{})};
v.onclick=()=>fv.classList.toggle('big');
// ---- the class: a teacher and ten students round a long monochord, light enough for a phone
const G=new T.Group();G.position.set(CL.x,GY,CL.z);G.scale.setScalar(.78);S.add(G);const KS=[];
function kid(x,z,s,hue,own){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z);g.scale.setScalar(1.45*s);hero.updateMatrixWorld(true);const inv=hero.matrixWorld.clone().invert(),Z={low:[],mid:[],top:[],ha:[],hb:[],hand:[],fix:[]};let k=0;hero.traverse(o=>{if(!o.isMesh)return;const i=k++;if(!own&&i>=28)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));const key=i>=28||(i>=16&&i<=21)||i===25||i===27?'fix':i===0||i===3||i===24||i===26?'low':i===1||i===4?'mid':i===2||i===5?'top':i<=10?'ha':i<=15?'hb':'hand';Z[key].push(paint(q,key==='fix'?o.material.color.getHex():key==='ha'||key==='hb'?[0xffffff,0xe4e4e4,0xffffff,0xd6d6d6,0xf0f0f0][i%5]:0xffffff))});
 const m={};for(const n in Z)if(Z[n].length){m[n]=new T.Mesh(merge(Z[n]),new T.MeshLambertMaterial({vertexColors:true}));g.add(m[n])}G.add(g);const o={g,m,hue,a:g.rotation.y,x,z};KS.push(o);return o}
const put=(r,d,s,h,own)=>kid(Math.cos(d*Math.PI/180)*r,Math.sin(d*Math.PI/180)*r,s,h,own);
put(13,90,.5,.08);put(15,48,.6,.55);put(15,132,.62,.33);put(18,10,.7,.8);put(18,170,.68,.95);put(24,112,.88,.62);put(24,68,.94,.14);put(25,150,.98,.74);put(25,30,1.1,.0,true);const te=put(11,-90,1.2,.45);
{const ad=(q,c,x,y,z,rx=0)=>{const m=new T.Mesh(q,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.rotation.x=rx;te.g.add(m)};ad(new T.CylinderGeometry(4.3,4.5,.3,24),0xe8c878,0,12.9,0);ad(new T.CylinderGeometry(1.9,2.4,1.9,20),0xe8c878,0,13.9,0);ad(new T.CylinderGeometry(2.42,2.5,.55,20),0x8a3a2c,0,13.3,0);for(const x of[-.95,.95])ad(new T.TorusGeometry(.86,.13,6,20),0x2a1c12,x,11.2,3.25)}
const mono=merge([bx(26,2.4,5,0,5.6,0,0xb07a48),bx(26,.3,5,0,6.9,0,0xf2e2b0),bx(.9,1.2,5,-12.4,7.4,0,0x5a3a22),bx(.9,1.2,5,12.4,7.4,0,0x5a3a22),bx(3,4.6,3,-9,2.2,0,0x6b4a2c),bx(3,4.6,3,9,2.2,0,0x6b4a2c),bx(24.8,.14,.14,0,8.1,0,0x2a1c12)]);G.add(new T.Mesh(mono,new T.MeshLambertMaterial({vertexColors:true})));
const str=new T.Mesh(new T.PlaneGeometry(24.8,1,32,1),new T.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));{const P=str.geometry.attributes.position;for(let k=0;k<P.count;k++)P.setY(k,Math.sign(P.getY(k))*Math.sin((P.getX(k)/24.8+.5)*Math.PI))}str.position.y=8.1;str.rotation.x=-.9;G.add(str);
const cb=new T.Mesh(merge([bx(2.6,1.3,5.2,0,7.6,0,0xd8402c)]),new T.MeshLambertMaterial({vertexColors:true}));G.add(cb);
// who says what: [student, grade, words, how much of the string sounds]
const TALK=[[9,'Teacher','What did you hear today?',1],[0,'Kindergarten','I plucked it, and it tickled my nose!',1],[1,'Grade 2','I found a stick that rings. Dry ones are best.',.6667],[2,'Grade 3','Half the string is the same note, but higher.',.5],[3,'Grade 5','Two thirds is a fifth. That’s math I can hear.',.6667],[9,'Teacher','And what do the philosophers say?',1],[4,'Grade 4','Bharata says music has flavors. Mine is plum.',.8],[5,'Grade 7','Al-Farabi listens first, then explains. I do too.',22/27],[6,'Grade 8','Spinoza says it’s all one string. We’re the notes.',.75],[9,'Teacher','What did the woods teach you?',1],[1,'Grade 2','The wind plays our harp. I had to wait for it.',.5],[7,'Grade 9','I wrote down a bird. Then I sang it back, slowly.',.4444],[3,'Grade 5','My song has a note between the piano keys.',9/11],[6,'Grade 8','I found a song inside me. Then I heard it in the river.',.6667],[8,'Grade 12','I built my own. Now I help the little ones.',.5],[9,'Teacher','Good. Shall we drift?',1]];
const say=document.createElement('div');say.id='say';say.setAttribute('aria-live','polite');document.body.append(say);let ti=0,tn=0,who=-1,amp=0,br=1;
function speak(){const [k,g,w,f]=TALK[ti++%TALK.length];who=k;say.innerHTML='<small></small><span></span>';say.firstChild.textContent=g;say.lastChild.textContent=w;say.classList.add('on');amp=1;br=f;const A=window.AMBI&&window.AMBI();if(A){A.pluck(146.83/f,.4);setTimeout(()=>A.pluck(146.83/f,.22),900)}}
// ---- every moment
let last=performance.now(),acc=0;
const c0=new T.Color();
function step(now){requestAnimationFrame(step);if(document.hidden){if(cur&&!v.paused)v.pause();return}const dt=Math.min(.1,(now-last)/1000);last=now;const t=now/1000,walking=document.body.classList.contains('roam')&&!(window.PLEIN&&(window.PLEIN.on||window.PLEIN.watching))&&!(window.WILDS&&window.WILDS.on);
 // the closest screen plays its film
 if((window.RECORDING&&window.RECORDING())||(window.PORTABLE&&window.PORTABLE.placing)||(window.PLEIN&&(window.PLEIN.on||window.PLEIN.watching))||(window.WILDS&&window.WILDS.on)||(window.DESK&&window.DESK.rolling)){if(cur)stop()} // hush while someone records
 else if(walking){let b=null,bd=1e9;for(const s of SCR){const d=Math.hypot(s.x-H.x,s.z-H.z);if(d<bd){bd=d;b=s}}if(shut&&Math.hypot(shut.x-H.x,shut.z-H.z)>17)shut=null;if(!fv.classList.contains('big')){if(bd<11.5&&b!==cur&&b!==shut)play(b);else if(cur&&Math.hypot(cur.x-H.x,cur.z-H.z)>17)stop()}}else if(cur&&!fv.classList.contains('big'))stop();
 if(cur&&v.paused&&!v.ended&&v.readyState>1)v.play().catch(()=>{});
 // the class talks when you come near
 const cd=Math.hypot(CL.x-H.x,CL.z-H.z),seen=cam.position.distanceTo(G.position)<330;G.visible=seen;
 if(walking&&cd<44&&!cur){tn-=dt;if(tn<=0){speak();tn=4.6}}else if(say.classList.contains('on')){say.classList.remove('on');who=-1;tn=.4}
 if(seen){amp*=Math.exp(-dt*1.1);str.scale.set(br,1.6*amp+.01,1);str.position.x=12.4*(1-br);cb.visible=br<.99;cb.position.x=12.4-24.8*br;acc+=dt;
  KS.forEach((q,i)=>{const on=i===who;q.g.position.y=on?Math.abs(Math.sin(t*6))*.7:0;q.g.rotation.y=q.a+Math.sin(t*.8+i*2)*.12;q.g.rotation.z=Math.sin(t*1.3+i)*.03;if(q.m.hand)q.m.hand.position.y=on?1.6+Math.sin(t*5)*.8:0;
   if(acc>.12){const h=q.hue+t*.004+.05*Math.sin(t*.2+i);[['low',0,.42],['mid',.03,.44],['top',.06,.55],['ha',.16,.56],['hb',.36,.56],['hand',.5,.62]].forEach(([n,d,l])=>q.m[n]&&q.m[n].material.color.setHSL(((h+d)%1+1)%1,.5,l))}});if(acc>.12)acc=0}
}
requestAnimationFrame(step);
// a class of students lives on the ground too: walk round them, not through them
const push=()=>{const dx=H.x-CL.x,dz=H.z-CL.z,d=Math.hypot(dx,dz);if(d<22&&d>.01){H.x=CL.x+dx/d*22;H.z=CL.z+dz/d*22}requestAnimationFrame(push)};push();
const jump=new URLSearchParams(location.search).get('film');window.WEBFIELD={SCR,CL,play,stop,speak,go:i=>{const s=SCR[i];H.x=s.x+Math.sin(s.ry)*9;H.z=s.z+Math.cos(s.ry)*9;H.a=H.c=s.ry+Math.PI}};
})();
