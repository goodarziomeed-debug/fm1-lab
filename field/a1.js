// Weather Pedals (from the user's own pedals page), living in the Saba meadow
window.WP=(function(){
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,calm=false;
const VANE=[33,6.57,8.2,.891,1,.688,2.2,1.41,3.9,3.14,16,14.12,120,42.12,64.9,21.88],DIR=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const cell=v=>{const mA=clamp(v/11-.019,1e-6,.39);return 1/(1/1000+1/(.1+2.46*mA**-.7))};            // kΩ out of the Station, SENSE at 10k
const par=(a,b)=>a*b/(a+b);
const SRC={wind:{n:'Wind',c:'#2b6cff',max:2},compass:{n:'Direction',c:'#9a45d8',max:1},rain:{n:'Rain',c:'#0c9aa6',max:1},sun:{n:'Sun',c:'#f08a00',max:1}};
const hz=r=>{const T=[[0,7.93],[10,5.54],[30,3.39],[100,1.38]];for(let i=1;i<4;i++)if(r<=T[i][0]){const[a,b]=[T[i-1],T[i]];return mix(a[1],b[1],(r-a[0])/(b[0]-a[0]))}return 1.38};
const PED=[
 {id:'drive',n:'Drive',c:'#ffbe1a',on:false,about:'Classic distortion that digs in when the wind picks up.',k:[
  {id:'drive',n:'DRIVE',p:100,f:'More distortion.',v:r=>1+470/(4.7+r),s:v=>`${Math.round(v)} times louder before it clips`},
  {id:'muffle',n:'MUFFLE',p:100,f:'Turns down the treble.',v:r=>r,s:v=>v>60?'bright':v>14?'softer':'dark'}]},
 {id:'wah',n:'Wah',c:'#6fb4ff',on:false,about:'A wah pedal with the wind’s foot on it.',k:[
  {id:'sweep',n:'SWEEP',p:25,f:'Heel down to toe down.',v:r=>Math.sqrt((.1+1/(r+.22))/47)/(2*Math.PI*22e-6),s:v=>`centred on ${Math.round(v/10)*10} Hz`},
  {id:'amount',n:'AMOUNT',p:100,f:'Takes away clean guitar, leaving only wah.',v:r=>r/(r+4.7),s:v=>`${Math.round((1-v)*100)}% wah only`}]},
 {id:'tremolo',n:'Tremolo',c:'#fff0cf',on:true,about:'Volume that pulses like light through moving branches.',k:[
  {id:'tspeed',n:'SPEED',p:100,f:'Slow sway to fast flutter.',v:hz,s:v=>`${v.toFixed(1)} pulses a second`},
  {id:'depth',n:'DEPTH',p:100,f:'Gentle to choppy.',v:r=>1-(r+3.3)/(r+25.3),s:v=>`${Math.round(v*100)}% deep`}]},
 {id:'echo',n:'Echo',c:'#ff8457',on:true,about:'Warm repeats. Gusts pull them closer and bend their pitch.',k:[
  {id:'espeed',n:'SPEED',p:50,f:'Shorter gaps between echoes.',v:r=>(11.5*(2.7+r)+30)/1000,s:v=>`${Math.round(v*1000)} ms between echoes`},
  {id:'repeats',n:'REPEATS',p:100,f:'One echo up to a long trail.',v:r=>.2128*(1+27/(10+r)),s:v=>`each repeat ${Math.round(v*100)}% of the last`}]}];
const K={};PED.forEach(p=>p.k.forEach(k=>{k.ped=p;k.pos=.08;k.src=null;k.val=k.v(k.p);k.push=0;K[k.id]=k}));
K.espeed.src='wind';K.drive.src='wind';K.sweep.src='compass';K.tspeed.src='sun';K.depth.src='rain';K.repeats.pos=.45;K.amount.pos=.95;K.depth.pos=.75;
const W={wind:22,dir:3,rain:0,sun:60},X={amt:1},L={wind:22,rainV:0,tip:1.2,gust:1};
function step(dt,t){
 L.wind+=(W.wind-L.wind)*Math.min(1,dt/1.1);
 L.rainV*=Math.exp(-dt/10*2);if(W.rain>0){L.tip-=dt*8/(.2794/W.rain*3600);if(L.tip<=0){L.tip=1;L.rainV+=(7.8-L.rainV)*.32;L.flip=1}}else L.tip=.12;
 const f=Math.max(0,L.wind)/2.4,R={wind:cell(7.8*.022*f/(1+.022*f)),compass:cell(9*VANE[W.dir]/(22+VANE[W.dir])),rain:cell(L.rainV),sun:cell(W.sun*1000*75e-9*470)};L.R=R;
 for(const k of Object.values(K)){const calmR=k.p*(1-k.pos)+.01;const r=k.src&&X.amt>.01?par(calmR,R[k.src]/X.amt**1.7):calmR;k.val+=(k.v(r)-k.val)*Math.min(1,dt*9);k.push+=((1-r/k.p)-k.push)*Math.min(1,dt*9)}}

function pluck(ctx,f){const sr=ctx.sampleRate,n=Math.floor(sr*2.6),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0),N=Math.round(sr/f-.5),q=new Float32Array(N);let p=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;p=p*.55+w*.45;q[i]=p}for(let i=0,j=0;i<n;i++){const m=(j+1)%N,y=q[j];d[i]=y*.9*Math.min(1,(n-i)/2000);q[j]=(q[j]*.5+q[m]*.5)*.9965;j=m}return b}
let CARD=null;
function makeAudio(x){const g=(v=1)=>{const n=x.createGain();n.gain.value=v;return n},bq=(t,f,q=.7)=>{const n=x.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;return n};
 const a={x,in:g(.5)};const c=n=>{const i=g(),dry=g(),wet=g(0),out=g();i.connect(dry).connect(out);wet.connect(out);return a[n]={i,dry,wet,out}};
 const d=c('drive'),w=c('wah'),t=c('tremolo'),e=c('echo');a.in.connect(d.i);d.out.connect(w.i);w.out.connect(t.i);t.out.connect(e.i);
 a.dg=g(4);const sh=x.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++)cv[i]=Math.tanh((i/512-1)*6)*.5;sh.curve=cv;sh.oversample='4x';const pre=g(1/6);a.mf=bq('lowpass',8000);d.i.connect(a.dg).connect(pre).connect(sh).connect(a.mf).connect(d.wet);
 a.bp=bq('bandpass',500,2.4);a.wd=g(.4);const wg=g(2.6);w.i.connect(a.bp).connect(wg).connect(w.wet);w.i.connect(a.wd).connect(w.wet);
 a.am=g(1);a.lfo=x.createOscillator();a.ld=g(0);a.lfo.connect(a.ld).connect(a.am.gain);a.lfo.start();t.i.connect(a.am).connect(t.wet);
 a.dl=x.createDelay(1.2);a.fb=g(.3);const lp=bq('lowpass',3200),lv=g(.6);e.i.connect(a.dl).connect(lp);lp.connect(a.fb).connect(a.dl);lp.connect(lv).connect(e.wet);e.i.connect(e.wet);
 const cp=x.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=8;a.dry=g(.6);a.ambi=g(1);a.sum=g(1);a.master=g(0);e.out.connect(a.sum);a.dry.connect(a.sum);a.ambi.connect(a.sum);a.sum.connect(cp).connect(a.master).connect(x.destination);a.tap=cp;a.null=g(0);a.null.connect(x.destination);
 const nb=x.createBuffer(1,x.sampleRate*3,x.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const ns=x.createBufferSource();ns.buffer=nb;ns.loop=true;a.wf=bq('bandpass',300,.6);a.wn=g(0);a.rn=g(0);ns.connect(a.wf).connect(a.wn).connect(a.ambi);ns.connect(bq('highpass',2500)).connect(a.rn).connect(a.ambi);ns.start();
 // Ladrang Pangkur, a traditional Javanese piece, core melody, in pélog. Cents above tone 1 are one real gamelan's, as printed in the UCI primer.
 const PL={'1':0,'2':116,'3':281,'5':669,'6':769},TUNE="2 1 2 6_ 2 1 6_ 5_ 6 5 2 1 3 2 1 6_ 2 3 2 1 5 3 2 1 3 2 1 6_ 2 1 6_ 5_".split(' '),beat=.58;
 const N=Math.round(TUNE.length*beat*x.sampleRate);a.retune=card=>{if(card){const L=card.n.map(q=>q[0]).filter(v=>v>=0&&v<card.p-1).sort((p,q)=>p-q),m=L.length||1;['1','2','3','5','6'].forEach((d,i)=>PL[d]=(L[Math.floor(m>5?i*m/5:i%m)]||0)+(i>=m?card.p:0))}else Object.assign(PL,{'1':0,'2':116,'3':281,'5':669,'6':769});a.demo=x.createBuffer(1,N,x.sampleRate);const o=a.demo.getChannelData(0),C={};
 const hit=(f,i,v)=>{const p=C[f]||(C[f]=pluck(x,f).getChannelData(0)),at=Math.round(i*beat*x.sampleRate);for(let j=0;j<p.length;j++)o[(at+j)%N]+=p[j]*v};
 TUNE.forEach((t,i)=>{const f=261.63*2**(PL[t[0]]/1200+(t.endsWith('_')?-1:0));hit(f,i,i%8===7?.8:.6);if(i%8===7)hit(f/2,i,.45)})};a.retune(CARD);
 return a}

const SONG=[40,52,55,59,64,59,55,52, 45,52,57,60,64,60,57,52, 43,50,55,59,62,59,55,50, 40,47,55,59,66,64,59,55];
let A=null,src=null,buf=null,on=false;
function sound(){if(!A)return;const n=A.x.currentTime,s=(p,v,t=.05)=>p.setTargetAtTime(v,n,t);PED.forEach(p=>{s(A[p.id].dry.gain,p.on?0:1,.02);s(A[p.id].wet.gain,p.on?1:0,.02)});
 s(A.dg.gain,K.drive.val);s(A.mf.frequency,mix(500,7500,clamp(K.muffle.val/70,0,1)));s(A.bp.frequency,K.sweep.val);s(A.wd.gain,K.amount.val*.8);s(A.lfo.frequency,K.tspeed.val,.1);const d=clamp(K.depth.val*1.05,0,.95);s(A.am.gain,1-d/2);s(A.ld.gain,d/2);s(A.dl.delayTime,K.espeed.val,.12);s(A.fb.gain,Math.min(.82,K.repeats.val));
 s(A.wn.gain,0*clamp(L.wind/80,0,1.2)**1.4*.13,.2);s(A.wf.frequency,220+L.wind*9,.3);s(A.rn.gain,on*Math.min(1,Math.sqrt(W.rain/30))*.05,.4)}

function stop(){on=false;if(src){try{src.stop()}catch(e){}src=null}if(A){if(!A.fx&&!A.mic)A.master.gain.setTargetAtTime(0,A.x.currentTime,.08)}}
function play(ac){if(!ac)return;if(!A)A=makeAudio(ac);if(src){try{src.stop()}catch(e){}}src=ac.createBufferSource();src.buffer=buf||A.demo;src.loop=true;src.connect(A.in);src.start();on=true;A.master.gain.setTargetAtTime(.9,ac.currentTime,.04);sound()}
// the models, exactly as on the pedals page
function build(T){const col=h=>new T.Color(h),S=new T.Group();let sel=null;
const std=(c,r=.45,m=0)=>new T.MeshStandardMaterial({color:col(c),roughness:r,metalness:m*.4}),INK=std('#1b1e24',.4),CHR=std('#dfe5ea',.22,.75),cream=std('#f6f1e2',.5);
 const mesh=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;return q};
 const rbox=(w,l,h,r=.09,b=.035)=>{const s=new T.Shape(),x=w/2-b,y=l/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:8});g.translate(0,0,b);g.rotateX(-Math.PI/2);return g};
 const face=(w,l,draw)=>{const c=document.createElement('canvas');c.width=600;c.height=Math.round(600*l/w);const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.anisotropy=8;const re=()=>{x.clearRect(0,0,c.width,c.height);x.fillStyle=x.strokeStyle='#17191e';x.textAlign='center';draw(x,c.width,c.height);t.needsUpdate=true};re();redraw.push(re);const m=new T.Mesh(new T.PlaneGeometry(w,l),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m},redraw=[];
 const bagel=(x,s,t,a,b,mw)=>{x.font=`${s}px "Bagel Fat One",sans-serif`;x.fillText(t,a,b,mw)};
 const hit=[],jackG=new T.CylinderGeometry(.052,.052,.08,16).rotateX(Math.PI/2);
 PED.forEach((p,i)=>{const g=p.g=new T.Group(),b=p.b=new T.Group(),h=.52;g.add(b);b.add(mesh(rbox(1.2,1.88,h),std(p.c,.38)));const names=[p.k[0].n,p.k[1].n,p.id==='echo'?'LEVEL':'VOLUME'];
  const f=face(1.2,1.88,(x,w,l)=>{names.forEach((n,j)=>{const a=w*(.19+j*.31),y=l*.19;x.lineWidth=5;for(let q=-150;q<=150;q+=30){const r=q*Math.PI/180;x.beginPath();x.moveTo(a+Math.sin(r)*72,y-Math.cos(r)*72);x.lineTo(a+Math.sin(r)*84,y-Math.cos(r)*84);x.stroke()}bagel(x,n.length>6?33:38,n,a,y+122,172);if(j<2){x.fillRect(a-10,y+142,6,42);x.beginPath();x.moveTo(a-6,y+142);x.lineTo(a+24,y+154);x.lineTo(a-6,y+166);x.fill()}});bagel(x,p.n.length>5?120:150,p.n,w/2,l*.625,w*.9);['#4a1942','#d8336b','#f26b21','#ffe9bd'].forEach((c,j)=>{x.strokeStyle=c;x.lineWidth=26;x.beginPath();const q=172-j*25,y=l*.862;x.moveTo(w/2-q,l-22);x.lineTo(w/2-q,y);x.arc(w/2,y,q,Math.PI,0);x.lineTo(w/2+q,l-22);x.stroke()});x.strokeStyle='#17191e'});f.position.y=h+.003;b.add(f);
  p.kn=names.map((_,j)=>{const q=new T.Group();q.add(mesh(new T.CylinderGeometry(.115,.13,.13,28),INK,0,.065),mesh(new T.CylinderGeometry(.1,.1,.012,28),CHR,0,.134),mesh(new T.BoxGeometry(.022,.02,.1),cream,0,.142,-.06));q.position.set(-.372+j*.372,h,-.583);if(j<2){const z=new T.Mesh(new T.SphereGeometry(.19,10,8),new T.MeshBasicMaterial({visible:false}));z.userData.k=p.k[j];q.add(z)}b.add(q);return q});
  p.led=mesh(new T.SphereGeometry(.042,16,12),new T.MeshStandardMaterial({color:0x551512,emissive:0xff2a1c,emissiveIntensity:0,roughness:.3}),0,h+.02,-.2);b.add(p.led);
  p.sw=mesh(new T.CylinderGeometry(.085,.085,.13,24),CHR,0,h+.09,.66);b.add(mesh(new T.CylinderGeometry(.13,.14,.04,6),CHR,0,h+.02,.66),p.sw);{const z=new T.Mesh(new T.SphereGeometry(.26,10,8),new T.MeshBasicMaterial({visible:false}));z.position.set(0,h+.05,.66);z.userData.sw=1;b.add(z)}
  p.k.forEach((k,j)=>{const q=mesh(jackG,INK,-.3+j*.6,h*.5,-.96);b.add(q);k.jack=q});
  p.aL=mesh(jackG,CHR,-.62,h*.5,0);p.aR=mesh(jackG,CHR,.62,h*.5,0);p.aL.rotation.y=p.aR.rotation.y=Math.PI/2;b.add(p.aL,p.aR);
  b.position.y=.03;b.traverse(o=>{o.userData.p=p;if(o.isMesh)hit.push(o)});S.add(g)});
 // station: box, mast, sensors
 const st=new T.Group(),sb=new T.Group();st.add(sb);sb.add(mesh(rbox(1.5,1.1,.42),std('#fbfbf6',.42)));const sf=face(1.5,1.1,(x,w,l)=>{['#4a1942','#d8336b','#f26b21','#ffb52e'].forEach((c,j)=>{x.strokeStyle=c;x.lineWidth=13;x.beginPath();for(let a=24;a<=w-24;a+=6)x[a===24?'moveTo':'lineTo'](a,l*.47+j*13+Math.sin(a/60)*8);x.stroke()});x.strokeStyle='#17191e';bagel(x,108,'Station',w/2,l*.34);['WIND','WIND','DIR','RAIN','SUN'].forEach((n,j)=>{x.font='700 32px "Atkinson Hyperlegible",sans-serif';x.fillText(n,w*(.13+j*.185),l*.9);x.lineWidth=6;x.beginPath();x.arc(w*(.13+j*.185),l*.7,24,0,7);x.stroke()})});sf.position.y=.423;sb.add(sf);sb.position.y=.03;
 const outs={wind:[0,1],compass:[2],rain:[3],sun:[4]},oj=[0,1,2,3,4].map(j=>{const q=mesh(new T.CylinderGeometry(.045,.045,.06,16),INK,1.5*(-.37+j*.185),.44,1.1*.2);sb.add(q);return q});
 const wood=std('#8a6a43',.9),mast=new T.Group();mast.position.set(1.2,0,-.2);st.add(mast);mast.add(mesh(new T.CylinderGeometry(.045,.055,3.3,14),CHR,0,1.65),mesh(new T.BoxGeometry(1.5,.05,.05),CHR,0,3.1));mast.add(mesh(new T.CylinderGeometry(.13,.16,.5,10),wood,0,.2));
 const cups=new T.Group();cups.position.set(-.7,3.3,0);mast.add(mesh(new T.CylinderGeometry(.03,.03,.26,10),INK,-.7,3.2),cups);cups.add(mesh(new T.SphereGeometry(.06,16,12),INK));for(let i=0;i<3;i++){const a=new T.Group();a.rotation.y=i*Math.PI*2/3;const m=std('#e8503a',.5);m.side=T.DoubleSide;const c=mesh(new T.SphereGeometry(.13,20,12,0,Math.PI*2,0,Math.PI/2),m,.4,0,0);c.rotation.x=Math.PI/2;a.add(mesh(new T.CylinderGeometry(.013,.013,.4,8).rotateZ(Math.PI/2),INK,.2),c);cups.add(a)}
 const vane=new T.Group();vane.position.set(.7,3.32,0);mast.add(mesh(new T.CylinderGeometry(.03,.03,.26,10),INK,.7,3.2),vane);{const m=std('#e8503a',.5);m.side=T.DoubleSide;const s=new T.Shape();s.moveTo(0,0);s.lineTo(.34,.17);s.lineTo(.34,-.17);const t=mesh(new T.ShapeGeometry(s),m,.2);vane.add(mesh(new T.CylinderGeometry(.016,.016,.85,8).rotateZ(Math.PI/2),INK),t,mesh(new T.ConeGeometry(.06,.18,14).rotateZ(Math.PI/2),m,-.46))}
 const buck=mesh(new T.CylinderGeometry(.24,.17,.34,28,1,true),(()=>{const m=std('#1f5f6a',.5);m.side=T.DoubleSide;return m})(),.3,2.0);mast.add(mesh(new T.BoxGeometry(.32,.04,.04),CHR,.15,1.84),buck,mesh(new T.CylinderGeometry(.17,.17,.03,24),INK,.3,1.84));const pd=mesh(new T.CylinderGeometry(.09,.1,.05,20),std('#101a3a',.15),-.24,2.42);mast.add(mesh(new T.BoxGeometry(.26,.03,.03),CHR,-.13,2.39),pd);S.add(st);
 
 const cabG=new T.Group();S.add(cabG);let narrow=true;
 const tube=(a,b,c,r,lift,sway,off)=>{const m=a.clone().lerp(b,.5);const pts=[a,a.clone().lerp(b,.2),m,a.clone().lerp(b,.8),b];const y=lift;pts[1].y=mix(a.y,y,.7);pts[2].y=y;pts[3].y=mix(b.y,y,.6);pts[1].x+=sway*.3;pts[2].x+=sway;pts[3].x+=sway*.4;if(off){pts[0]=a.clone();pts.splice(1,0,a.clone().add(off[0]));pts.splice(pts.length-1,0,b.clone().add(off[1]))}const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'centripetal'),70,r,9),std(c,.5));q.castShadow=true;return q}; 
 let ln=0;const lane=(a,b,c)=>{const x=[-.13,.02,.16,-.05][ln++%4],V=(x,y,z)=>new T.Vector3(x,y,z),q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a,a.clone().add(V(0,.25,.1)),V(mix(a.x,x,.8),.9,-1.75),V(x*1.6,.8,-.5),V(x*1.6,.74,.7),V(mix(x,b.x,.6),.62,1.28),b.clone().add(V(0,.12,-.17)),b],false,'centripetal'),90,.036,9),std(c,.5));q.castShadow=true;return q};
 cables=()=>{ln=0;cabG.children.slice().forEach(c=>{cabG.remove(c);c.geometry.dispose()});S.updateMatrixWorld(true);const P=o=>o.getWorldPosition(new T.Vector3()),used={};
  Object.values(K).forEach(k=>{if(!k.src)return;const n=used[k.src]=(used[k.src]??-1)+1,o=oj[outs[k.src][n]],a=P(o),b=P(k.jack),up=new T.Vector3(0,.2,.12);cabG.add(narrow&&b.z>.5?lane(a,b,SRC[k.src].c):tube(a,b,SRC[k.src].c,.036,.95,(b.x-a.x)*.12+(n?.2:-.12),[up,new T.Vector3(0,.16,-.24)]));const pl=mesh(new T.CylinderGeometry(.04,.04,.16,12),INK);pl.position.copy(a).add(new T.Vector3(0,.07,.03));cabG.add(pl);const p2=mesh(new T.CylinderGeometry(.04,.04,.18,12),INK);p2.position.copy(b).add(new T.Vector3(0,0,-.09));p2.rotation.x=Math.PI/2;cabG.add(p2)});
  if(!narrow)for(let i=0;i<3;i++)cabG.add(tube(P(PED[i].aR),P(PED[i+1].aL),'#22252b',.03,.42,0))};
 
 const P=[[-1.02,-.4],[1.02,-.4],[-1.02,2.6],[1.02,2.6]];PED.forEach((p,i)=>p.g.position.set(P[i][0],0,P[i][1]));st.position.set(-.35,0,-2.75);mast.scale.setScalar(.66);
 let spin=0,trem=0;
 function frame(dt,t){const w=clamp(L.wind/70,0,1.15),a=W.dir*Math.PI/8;
  spin+=dt*Math.min(L.wind/2.4,14)*6.283*.55;cups.rotation.y=spin;let da=(-a-Math.PI/2)-vane.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));vane.rotation.y+=da*Math.min(1,dt*3)+Math.sin(t*5)*w*.012;
  if(L.flip){L.flip=0;buck.userData.k=1}const bk=buck.userData.k=(buck.userData.k||0)*Math.exp(-dt*6);buck.rotation.z=bk*.35;
  trem+=dt*K.tspeed.val*6.283;PED.forEach(p=>{p.kn.forEach((k,j)=>{const v=j<2?clamp(p.k[j].push,0,1):.6;k.rotation.y=-(v*300-150)*Math.PI/180});const q=p.id==='tremolo'?1-K.depth.val*(.5+.5*Math.sin(trem)):1;p.led.material.emissiveIntensity=(p.on?1:0)*3.2*q})}
 return {group:S,hit,frame,cables,redraw:()=>redraw.forEach(f=>f())}}
return {PED,K,SRC,W,L,step,sound,play,stop,build,playing:()=>on,file:b=>{buf=b},input(ac,mic){if(!A)A=makeAudio(ac);if(mic!==undefined)A.mic=mic;A.fx=true;A.master.gain.setTargetAtTime(.9,ac.currentTime,.05);sound();return A.in},fxOff(){if(A){A.fx=false;if(!on&&!A.mic)A.master.gain.setTargetAtTime(0,A.x.currentTime,.08)}},master:()=>A&&A.master,card(c){CARD=c||null;if(!A)return;A.retune(CARD);if(on&&!buf){const x=A.x;stop();play(x)}},ctx:()=>A&&A.x}
})();
