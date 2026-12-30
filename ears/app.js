{
const $=s=>document.querySelector(s),R=Math.random,pick=a=>a[Math.floor(R()*a.length)],shuf=a=>a.map(x=>[R(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
let view='';const calm=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- saved progress and settings ---------- */
const KEY='monochord-v1',SKEY='monochord-set';
const rd=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch{return d}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let pr=rd(KEY,{seen:{},tried:{},best:{},plays:{},iv:{},gap:{},days:{}});
const set=rd(SKEY,{base:130.81,scale:'pure',len:60,voice:true,lvl:'first'});
const saveSet=()=>wr(SKEY,set);
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function save(){pr.days[day()]=1;wr(KEY,pr)}
const CO=['#f4511e','#2e7d4f','#2f78c2','#a01c1c','#7f898f'];

/* ---------- sound ---------- */
let ac,out,wave;const live=new Set();
function AC(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.55;out.connect(c);c.connect(ac.destination);
 const n=20,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=(1/Math.pow(i,1.15))*Math.abs(Math.sin(i*Math.PI*.23)+.25);wave=ac.createPeriodicWave(re,im)}
 if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
const hz=c=>set.base*2**(c/1200);
function tone(c,at=0,d=1.5,kind='pluck',g=.3){const a=AC(),t=a.currentTime+.03+at,o=a.createOscillator(),f=a.createBiquadFilter(),v=a.createGain(),q=hz(c);o.setPeriodicWave(wave);o.frequency.value=q;f.type='lowpass';f.Q.value=.3;
 v.gain.setValueAtTime(0,t);
 if(kind==='bow'){f.frequency.value=Math.min(9000,q*12);v.gain.linearRampToValueAtTime(g*.8,t+.12);v.gain.setValueAtTime(g*.8,t+Math.max(.13,d-.15));v.gain.linearRampToValueAtTime(0,t+d)}
 else{d=Math.max(d,.5)+.7;f.frequency.setValueAtTime(Math.min(12000,q*16),t);f.frequency.exponentialRampToValueAtTime(q*2.5,t+d);v.gain.linearRampToValueAtTime(g*1.5,t+.006);v.gain.exponentialRampToValueAtTime(.0008,t+d)}
 o.connect(f);f.connect(v);v.connect(out);o.start(t);o.stop(t+d+.05);const h={kill(){try{const n=a.currentTime;v.gain.cancelScheduledValues(n);v.gain.setTargetAtTime(0,n,.02);o.stop(n+.12)}catch{}live.delete(h)}};live.add(h);o.onended=()=>live.delete(h);return h}
const chord=(c,at,d,k)=>[].concat(c).forEach((x,i,a)=>tone(x,at,d,k,a.length>1?.24:.3));
function hold(c){const a=AC(),o=a.createOscillator(),f=a.createBiquadFilter(),v=a.createGain();o.setPeriodicWave(wave);o.frequency.value=hz(c);f.type='lowpass';f.frequency.value=2600;v.gain.value=0;v.gain.setTargetAtTime(.2,a.currentTime,.06);o.connect(f);f.connect(v);v.connect(out);o.start();const h={to(c){o.frequency.setTargetAtTime(hz(c),a.currentTime,.012)},kill(){v.gain.cancelScheduledValues(a.currentTime);v.gain.setTargetAtTime(0,a.currentTime,.04);o.stop(a.currentTime+.3);live.delete(h)}};live.add(h);return h}
const hush=()=>[...live].forEach(h=>h.kill());

/* ---------- the monochord ---------- */
const NS=(t,a,x)=>`<${t} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}>${x??''}</${t}>`;
let uid=0;const monos=new Set();
const near=c=>IV.reduce((b,x)=>Math.abs(x.c-c)<Math.abs(b.c-c)?x:b);
function Mono(host,o={}){
 const id='m'+(++uid),m={c:o.c??0,marks:o.marks||[],blind:!!o.blind,moved:0,bow:null};
 host.innerHTML=`<div class="mono"><svg height="272"></svg></div><div class="read" aria-live="off"></div><div class="row"><button data-a="drone">Pluck drone</button><button data-a="mel" class="go">Pluck melody</button><button data-a="both">Pluck both</button><button data-a="bow" aria-pressed="false">Bow both strings</button><span class="row" role="group" aria-label="Fine tuning, in cents"><button data-n="-10">−10</button><button data-n="-1">−1</button><button data-n="1">+1</button><button data-n="10">+10</button></span></div>`;
 const svg=host.querySelector('svg'),read=host.querySelector('.read');let W=0,L=0,x0=40,x1=0;const yA=52,yB=98;
 const X=c=>x0+L*(1-2**(-c/1200)),C=x=>-1200*Math.log2(Math.max(.001,1-(x-x0)/L));
 const amp=[0,0];let raf=0,last=0;
 function build(){W=svg.clientWidth;if(!W)return;const big=W>620,hd=big?170:0,e=big?58:44;x0=e;x1=W-hd-(big?6:22);L=x1-x0;const bot=152,ks=m.blind?[]:m.marks,H=m.marks.length&&!m.blind?(big?272:290):172;svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const r=ks.length>14?6:10,ends=[-99,-99,-99],top=[],cord=[];
  ks.forEach((k,i)=>{const x=X(k.c),w=k.l.length*8.6+8,l=ends.findIndex(q=>x-w/2>q),c=CO[i%5];if(l>=0){ends[l]=x+w/2;const y1=192+l*26,b=i%2?7:-7,d=`M${x} 138C${x+b} ${138+(y1-138)*.35} ${x-b} ${138+(y1-138)*.7} ${x} ${y1}`;cord.push(`<path d="${d}" stroke="#0004" stroke-width="5" transform="translate(3 3)"/><path d="${d}" stroke="${c}" stroke-width="5"/>`);top.push(`<text x="${x}" y="${y1+17}" text-anchor="middle" fill="var(--ink)" paint-order="stroke" stroke="var(--bg)" stroke-width="5" stroke-linejoin="round">${k.l}</text>`)}
   top.push(`<circle cx="${x}" cy="138" r="${r}" fill="${c}"/><circle cx="${x}" cy="138" r="${r*.42}" fill="#222"/><rect data-c="${k.c}" x="${x-10}" y="152" width="20" height="${H-156}" fill="transparent" style="cursor:pointer"/>`)});
  const body=`M${x1+6} 16H70A66 66 0 0 0 70 ${bot}H${x1+6}z`,hx=x0+L*.74,ink='#2b1a10';
  const hatch=Array.from({length:Math.floor((x1-60)/5)},(_,i)=>`M${62+i*5} ${bot+1}l-4 9`).join('');
  svg.innerHTML=`<path d="M${x1+6} ${bot-3}H70A66 66 0 0 1 14 118L14 126A66 68 0 0 0 72 ${bot+11}H${x1+6}z" fill="#8a5648" stroke="${ink}" stroke-width="2"/><path d="${hatch}" stroke="${ink}" stroke-width="1.6"/>
  ${big?`<image href="head.webp" x="${x1+2}" y="2" width="${hd}" height="${hd*300/272}" preserveAspectRatio="none"/>`:''}
  <path d="${body}" fill="#e2b76c" stroke="${ink}" stroke-width="2.5"/>
  ${(m.blind?[]:[.25,1/3,.5,2/3,.75]).map(q=>`<path d="M${x0+L*q} 18V${bot-2}" stroke="${ink}" stroke-width="1.2" stroke-dasharray="2 4" opacity=".6"/>`).join('')}<path d="M${x0} 18V${bot-2}M${x1} 18V${bot-2}" stroke="${ink}" stroke-width="2.5"/>
  <image href="../menu/img/mono-sun.webp" x="${hx-37}" y="38" width="74" height="74"/>
  <text x="${x1-8}" y="36" text-anchor="end" fill="${ink}" font-style="italic">Drone</text><text x="${x1-8}" y="126" text-anchor="end" fill="${ink}" font-style="italic">Melody</text>
  <g fill="none" stroke-linecap="round">${cord.join('')}</g>
  <path class="lA" fill="#d11" opacity=".55"/><path class="lB" fill="#d11" opacity=".55"/><path class="sA" stroke="${ink}" stroke-width="4"/><path class="sB" stroke="${ink}" stroke-width="4"/><path d="M${x0} ${yA}H${x1}M${x0} ${yB}H${x1}" stroke="#e2b76c" stroke-width="1.6" stroke-dasharray="3 3"/>
  <rect class="st" data-s="0" x="${x0}" y="18" width="${L}" height="56" fill="transparent"/><rect class="st" data-s="1" x="${x0}" y="75" width="${L}" height="50" fill="transparent"/>${top.join('')}
  <g class="br" tabindex="0" role="slider" aria-label="Bridge position in cents" aria-valuemin="0" aria-valuemax="1200"><rect x="-24" y="80" width="48" height="84" fill="transparent"/><path d="M-13 124L-4 ${yB-4}h8L13 124z" fill="#a01c1c" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M4 ${yB-2}l5 26M0 ${yB}l3 24" stroke="${ink}" stroke-width="1.3"/></g>`;
  place()}
 function place(){if(!W)return;const x=X(m.c);svg.querySelector('.br').setAttribute('transform',`translate(${x} 0)`);const b=svg.querySelector('.br');b.setAttribute('aria-valuenow',m.blind?0:Math.round(m.c));b.setAttribute('aria-valuetext',m.blind?'hidden':Math.round(m.c)+' cents');
  svg.querySelector('.sA').setAttribute('d',`M${x0} ${yA}H${x1}`);svg.querySelector('.sB').setAttribute('d',`M${x0} ${yB}H${x1}`);lens();
  if(m.blind)read.innerHTML='<b>? cents</b><span>Numbers hidden. Use your ear.</span>';
  else{const n=near(m.c),d=m.c-n.c,left=2**(-m.c/1200)*100;read.innerHTML=`<b>${m.c.toFixed(1)} cents</b><span>${Math.abs(d)<.6?n.n+', '+n.r:Math.abs(d)<40?`${Math.abs(d).toFixed(1)} ${d>0?'above':'below'} ${n.n.toLowerCase()}, ${n.r}`:'Between named intervals'}</span><span>${left.toFixed(1)}% of the string sounds</span>`}}
 function lens(){const x=X(m.c),p=(a,b,y,h)=>h<.3?'':`M${a} ${y}Q${(a+b)/2} ${y-h*2} ${b} ${y}Q${(a+b)/2} ${y+h*2} ${a} ${y}`;svg.querySelector('.lA')?.setAttribute('d',p(x0,x1,yA,amp[0]));svg.querySelector('.lB')?.setAttribute('d',p(x,x1,yB,amp[1]))}
 function tick(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;for(const i of[0,1])amp[i]=m.bow?6+Math.sin(t/60+i):amp[i]*Math.exp(-dt*2);lens();raf=amp[0]>.3||amp[1]>.3||m.bow?requestAnimationFrame(tick):0}
 const shake=(...i)=>{if(calm.matches)return;i.forEach(k=>amp[k]=8);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 m.set=(c,q)=>{m.c=Math.min(1200,Math.max(0,c));m.moved=performance.now();m.bow?.[1].to(m.c);place();if(!q)o.move?.(m)};
 m.setMarks=k=>{m.marks=k;build()};m.setBlind=b=>{m.blind=b;build()};
 m.pluck=s=>{if(!m.bow){if(s!==1)tone(0,0,2);if(s!==0)tone(m.c,0,2)}shake(...(s===2?[0,1]:[s]));if(s)o.pluck?.(m)};
 m.bowing=b=>{if(!b===!m.bow)return;if(b)m.bow=[hold(0),hold(m.c)];else{m.bow.forEach(h=>h.kill());m.bow=null}host.querySelector('[data-a=bow]').setAttribute('aria-pressed',!!b);if(b){shake(0,1);o.move?.(m)}};
 m.off=()=>{if(m.bow)m.bowing(false)};
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!host.contains(b))return;const n=+b.dataset.n,a=b.dataset.a;if(n){m.set(m.c+n);if(!m.bow)m.pluck(1)}else if(a==='bow')m.bowing(!m.bow);else if(a)m.pluck(a==='drone'?0:a==='mel'?1:2)});
 let drag=null;
 svg.addEventListener('pointerdown',e=>{const b=e.target.closest('.br'),s=e.target.closest('.st'),k=e.target.closest('[data-c]');if(b){drag={x:e.clientX,o:X(m.c)};svg.setPointerCapture(e.pointerId);b.focus({preventScroll:true});e.preventDefault()}else if(s)m.pluck(+s.dataset.s);else if(k){m.set(+k.dataset.c);m.pluck(1)}});
 svg.addEventListener('pointermove',e=>{if(drag){m.set(C(Math.min(x0+L/2,Math.max(x0,drag.o+e.clientX-drag.x))));drag.go=1}});
 const end=()=>{if(drag){if(drag.go&&!m.bow)m.pluck(1);drag=null}};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',()=>drag=null);
 svg.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){m.set(m.c+d*(e.shiftKey?10:1));e.preventDefault()}else if(e.key===' '||e.key==='Enter'){m.pluck(1);e.preventDefault()}});
 const ro=new ResizeObserver(()=>{if(svg.clientWidth!==W)build()});ro.observe(svg);monos.add(m);m.gone=()=>{m.off();ro.disconnect();cancelAnimationFrame(raf);monos.delete(m)};build();return m}

/* ---------- home ---------- */
const home=Mono($('#home'),{c:F,marks:(SCALES[set.scale]||SCALES.pure)[1]});
if(!SCALES[set.scale])set.scale='pure';
$('#scale').innerHTML=Object.entries(SCALES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');$('#scale').value=set.scale;$('#base').value=String(set.base);if(!$('#base').value){set.base=130.81;$('#base').value='130.81'}$('#len').value=set.len;
function marksTable(){const L=+$('#len').value,ms=SCALES[set.scale][1];$('#marks').innerHTML=!(L>0)?'<tr><td colspan="4">Enter a length above zero.</td></tr>':ms.length?ms.map(k=>{const s=L*2**(-k.c/1200);return `<tr><td><b>${k.l}</b><td>${k.c.toFixed(1)}<td>${(L-s).toFixed(2)} cm<td>${s.toFixed(2)} cm</tr>`}).join(''):'<tr><td colspan="4">Choose a scale under Marks to see its measurements.</td></tr>'}
$('#scale').onchange=e=>{set.scale=e.target.value;saveSet();home.setMarks(SCALES[set.scale][1]);marksTable()};
$('#base').onchange=e=>{set.base=+e.target.value;saveSet();hush();home.off()};
$('#len').oninput=e=>{set.len=+e.target.value||60;saveSet();marksTable()};marksTable();
let runT=[];const stopRun=()=>{runT.forEach(clearTimeout);runT=[]};
$('#playscale').onclick=()=>{stopRun();home.off();hush();SCALES[set.scale][1].forEach((k,i)=>runT.push(setTimeout(()=>{home.set(k.c);home.pluck(1)},i*420)))};

/* ---------- video lessons ---------- */
for(const v of VIDEOS){let t=0;for(const s of v.s){s.at=t;s.sd=Math.max(2.5,s.say.split(' ').length/2.55+.5);s.len=s.sd+Math.max(0,...s.snd.map(e=>e[0]+e[2]))+.9;t+=s.len}v.len=t}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const pic=u=>{const i=new Image;i.src=u;i.onload=()=>{if(view==='videos')thumbs();if(view==='video'&&!on)paint(0)};return i},SUN=pic('../menu/img/mono-sun.webp'),HEAD=pic('head.webp');
function frame(g,s,t,now){ // draws one moment of a scene on a 1280 x 720 canvas, in the colors of the front page
 const INK='#2b1a10',GOLD='#e2b76c',RED='#a01c1c',h=+getComputedStyle(document.documentElement).getPropertyValue('--h')||215;
 const st=t-s.sd,cur=s.snd.filter(e=>st>=e[0]&&st<e[0]+e[2]).pop(),notes=cur?[].concat(cur[1]):[],A=70,B=1210;
 const txt=(x,X,Y,z=40,c=INK,al='center')=>{g.font=`700 ${z}px "Times New Roman",Times,serif`;g.fillStyle=c;g.textAlign=al;g.fillText(x,X,Y)};
 const line=(a,b,y,on,ph,col=INK)=>{g.strokeStyle=on?'#d11':col;g.lineWidth=on?8:7;g.beginPath();for(let i=0;i<=80;i++){const d=on&&!calm.matches?Math.sin(Math.PI*i/80)*24*Math.sin(now*22+ph)*Math.exp(-(st-cur[0])*(cur[3]?.1:.9)):0;g.lineTo(a+(b-a)*i/80,y+d)}g.stroke()};
 const jack=(x,y,c,r=20)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#222';g.beginPath();g.arc(x,y,r*.42,0,7);g.fill()};
 const cord=(x,y0,y1,c,b)=>{for(const[o,k]of[[6,'#0003'],[0,c]]){g.strokeStyle=k;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(x+o,y0+o);g.bezierCurveTo(x+b+o,y0+(y1-y0)*.35,x-b+o,y0+(y1-y0)*.7,x+o,y1+o);g.stroke()}g.lineCap='butt'};
 const board=(x,y,w,H)=>{g.beginPath();g.moveTo(x+w,y);g.lineTo(x+H/2,y);g.arc(x+H/2,y+H/2,H/2,-Math.PI/2,Math.PI/2,true);g.lineTo(x+w,y+H);g.closePath()};
 const G=g.createLinearGradient(0,0,1280,720);G.addColorStop(0,`oklch(.95 .06 ${h+200})`);G.addColorStop(.55,`oklch(.88 .1 ${h+260})`);G.addColorStop(1,`oklch(.82 .11 ${h+330})`);g.fillStyle=G;g.fillRect(0,0,1280,720);txt(s.h,70,96,62,INK,'left');
 if(s.k==='mono'||s.k==='frac'){
  const first=[].concat(s.snd[0][1]).at(-1);let c=notes.length?notes.at(-1):(s.snd.filter(e=>st>=e[0]).pop()?.[1]??(s.k==='frac'?s.snd[1][1]:first));c=[].concat(c).at(-1);
  if(s.k==='frac')c=cts(s.f[1],s.f[0])*ease(t/2.5);else if(st<0)c=first*ease(t/3);
  const l=150,r=1060,x=l+(r-l)*(1-2**(-c/1200));
  g.lineWidth=5;g.strokeStyle=INK;board(50,250,1016,270);g.fillStyle='#8a5648';g.fill();g.stroke();if(HEAD.naturalWidth)g.drawImage(HEAD,1058,196,215,280);board(50,220,1016,270);g.fillStyle=GOLD;g.fill();g.stroke();
  g.lineWidth=2;g.setLineDash([4,8]);for(const q of[.25,1/3,.5,2/3,.75]){g.beginPath();g.moveTo(l+(r-l)*q,224);g.lineTo(l+(r-l)*q,486);g.stroke()}g.setLineDash([]);
  if(SUN.naturalWidth)g.drawImage(SUN,l+(r-l)*.74-75,280,150,150);g.fillStyle=INK;g.fillRect(l-3,222,6,266);
  const lo=notes.includes(0),hi=notes.some(n=>n>0)||notes.length>1;line(l,r,290,lo,0);line(l,x,420,false,0,'#8a6a3c');line(x,r,420,hi,1);
  g.fillStyle=RED;g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x-26,488);g.lineTo(x-8,414);g.lineTo(x+8,414);g.lineTo(x+26,488);g.closePath();g.fill();g.stroke();
  if(s.k==='frac'){const[n,d]=s.f,k=(r-l)/d;for(let i=0;i<d;i++){g.fillStyle=i>=d-n?RED:'#7f898f';g.fillRect(l+i*k+4,556,k-8,26)}txt(`${n}/${d} of the string sounds`,r,650,50,INK,'right')}
  else txt(c<1?'Open string':Math.round(c)+' cents',605,650,58)}
 if(s.k==='ruler'){const z=s.z||[0,1200],X=c=>A+60+(B-A-120)*(c-z[0])/(z[1]-z[0]),sp=z[1]-z[0],stp=sp>700?100:sp>120?50:10;
  g.lineWidth=5;g.strokeStyle=INK;board(20,216,1240,104);g.fillStyle='#8a5648';g.fill();g.stroke();board(20,200,1240,104);g.fillStyle=GOLD;g.fill();g.stroke();
  for(let c=Math.ceil(z[0]/stp)*stp;c<=z[1];c+=stp){g.fillStyle=INK;g.fillRect(X(c)-1.5,204,3,26);if(sp<=700||c%200===0)txt(c,X(c),256,30)}
  let px=-999,lv=0;s.m.forEach((c,i)=>{const x=X(c);lv=x-px<125?(lv+1)%3:0;px=x;const a=ease((t-.5-i*.3)/.6);if(!a)return;const on=notes.some(n=>Math.abs(n-c)<1),k=CO[i%5],y=290+(100+lv*66)*a;cord(x,284,y,k,i%2?16:-16);jack(x,284,k,on?28:20);const w=String(Math.round(c*10)/10);if(on){g.font='700 46px "Times New Roman",Times,serif';const q=g.measureText(w).width;g.fillStyle='#fff';g.fillRect(x-q/2-8,y+8,q+16,50)}txt(w,x,y+48,46,on?RED:INK)});
  txt(notes.length?notes.map(n=>Math.round(n*10)/10).join(' + ')+' cents':'Cents above the drone',640,684,50)}
 if(s.k==='beats'){const c=notes[1]??[].concat(s.snd[0][1])[1],d=(c-s.p)/24*3,ph=calm.matches?0:now*2.2;
  const W=(y,f,H,col,w=6)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let i=0;i<=560;i++){const u=i/560;g.lineTo(A+(B-A)*u,y+f(u)*H)}g.stroke()};const a=u=>Math.sin(u*150+ph),b=u=>Math.sin(u*150+ph+(u*6+now*.4)*d);
  W(195,a,32,'#2f78c2');W(295,b,32,'#2e7d4f');W(480,u=>a(u)+b(u),58,RED,7);const off=Math.abs(c-s.p);txt(off<.5?'In tune: no beats':Math.round(off)+' cents out',640,672,54)}
 if(s.k==='modes'){const n0=s.snd.indexOf(cur)+1;for(let n=1;n<=8;n++){const y=165+(n-1)*70,on=n===n0,k=calm.matches?1:Math.sin(now*(on?9:3)+n);txt(n,72,y+14,44,on?RED:INK);g.strokeStyle=on?'#d11':INK;g.lineWidth=on?8:4;g.beginPath();for(let i=0;i<=200;i++)g.lineTo(120+1090*i/200,y+Math.sin(Math.PI*n*i/200)*25*k);g.stroke()}}
 if(s.k==='split')s.n.forEach((n,r)=>{const H=100,y=150+r*132,w=B-A-130;txt(n,A+88,y+70,64,INK,'right');for(let i=0;i<n;i++){const a=ease((t-.4-i*.05-r*.2)/.4),end=r===s.n.length-1,on=end&&notes.some(c=>Math.round(c*n/1200)===i&&c<1200);g.fillStyle=on?'#d11':end?GOLD:'#c99a86';g.fillRect(A+130+i*w/n,y+H*(1-a),w/n,H*a);g.strokeStyle=INK;g.lineWidth=2.5;g.strokeRect(A+130+i*w/n,y+H*(1-a),w/n,H*a)}})}
const cv=$('#cv'),g=cv.getContext('2d');let vid=null,vt=0,on=false,lastT=0,si=-1,fired=-1,speaking=false,heard=false,tok=0,loop=0,holdS=0;
window.speechSynthesis?.getVoices();
const shut=()=>{tok++;speaking=false;try{window.speechSynthesis?.cancel()}catch{}};
function talk(s){shut();heard=false;holdS=0;if(!set.voice)return;const k=tok,ok=()=>{if(k===tok){speaking=false;heard=true}},no=()=>{if(k===tok)speaking=false};
 if(window.speechSynthesis?.getVoices().length){speaking=true;const u=new SpeechSynthesisUtterance(s);u.lang='en-US';u.onend=ok;u.onerror=no;speechSynthesis.speak(u)}}
const scene=t=>{let i=vid.s.length-1;while(i&&vid.s[i].at>t)i--;return i};
function paint(now){const i=scene(vt),s=vid.s[i];frame(g,s,vt-s.at,now/1000);$('#vcap').textContent=s.say;if(document.activeElement!==$('#vseek')||on)$('#vseek').value=vt/vid.len*1000;$('#vtime').textContent=mmss(vt)+' / '+mmss(vid.len);document.querySelectorAll('#vch button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 if(!on){g.fillStyle='#a01c1c';g.beginPath();g.arc(640,360,96,0,7);g.fill();g.fillStyle='#222';g.beginPath();g.arc(640,360,70,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(622,325);g.lineTo(622,395);g.lineTo(682,360);g.fill()}}
function step(now){if(!on)return;const dt=Math.min(.2,(now-lastT)/1000);lastT=now;const i=scene(vt),s=vid.s[i];if(i!==si){si=i;fired=-1;talk(s.say)}
 let loc=vt-s.at;if(loc<s.sd){if(heard)vt=s.at+s.sd+.05;else if(speaking&&loc+dt>=s.sd){holdS+=dt;if(holdS>20)speaking=false}else vt+=dt}else{vt+=dt;loc=vt-s.at-s.sd;s.snd.forEach((e,j)=>{if(j>fired&&loc>=e[0]){fired=j;chord(e[1],0,e[2],e[3])}})}
 if(vt>=vid.len){vt=vid.len-.01;pause();pr.seen[vid.id]=1;save();lists();after();paint(now);return}
 paint(now);loop=requestAnimationFrame(step)}
function play(){if(!vid)return;AC();if(vt>=vid.len-.1)vt=0;on=true;si=-1;const s=vid.s[scene(vt)];if(vt-s.at>s.sd*.0&&vt>s.at)vt=s.at;lastT=performance.now();$('#vplay').textContent='Pause';cancelAnimationFrame(loop);loop=requestAnimationFrame(step)}
function pause(){on=false;cancelAnimationFrame(loop);shut();hush();$('#vplay').textContent='Play';if(vid)paint(performance.now())}
function seek(t){const w=on;pause();vt=Math.max(0,Math.min(vid.len-.05,t));vt=vid.s[scene(vt)].at;paint(performance.now());if(w)play()}
function after(){const i=VIDEOS.indexOf(vid),n=VIDEOS[i+1];$('#vafter').innerHTML=`<a class="act" href="#try-${vid.id}">Try it on the string</a>${n?`<a class="act" href="#video-${n.id}">Next video: ${n.t}</a>`:''}`}
const flip=()=>on?pause():play();
$('#vplay').onclick=flip;cv.onclick=flip;cv.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){flip();e.preventDefault()}};
$('#vback').onclick=()=>{const i=scene(vt),s=vid.s[i];seek(vt-s.at>3||!i?vt-10<s.at?s.at:vt-10:vid.s[i-1].at)};$('#vseek').onchange=e=>seek(e.target.value/1000*vid.len);
$('#vback').textContent='Back';$('#vvoice').onclick=()=>{set.voice=!set.voice;saveSet();vv();if(!set.voice)shut()};const vv=()=>$('#vvoice').setAttribute('aria-pressed',set.voice);vv();
function openVid(id){vid=VIDEOS.find(v=>v.id===id)||VIDEOS[0];vt=0;$('#vt').textContent=vid.t;$('#vch').innerHTML=vid.s.map((s,i)=>`<li><button data-i="${i}">${mmss(s.at)} &nbsp; ${s.h}</button></li>`).join('');after();paint(performance.now())}
$('#vch').onclick=e=>{const b=e.target.closest('button');if(b){seek(vid.s[b.dataset.i].at);if(!on)play()}};

/* ---------- lists ---------- */
function lists(){const ok=(o,i)=>o[i]?' ok':'',w=(o,i,a,b)=>o[i]?b:a;
 $('#course').innerHTML=VIDEOS.map((v,i)=>`<li><span class="no" style="--c:${CO[i%5]}">${i+1}</span><div><h3>${v.t}</h3><p>${v.d}</p></div><div class="row"><a class="act${ok(pr.seen,v.id)}" href="#video-${v.id}">${w(pr.seen,v.id,'Watch','Watched')}</a><a class="act${ok(pr.tried,v.id)}" href="#try-${v.id}">${w(pr.tried,v.id,'Try','Tried')}</a><a class="act" href="#game-${NEXT[v.id]}">Play</a></div></li>`).join('');
 $('#tuts').innerHTML=TRIES.map((t,i)=>`<li><span class="no" style="--c:${CO[i%5]}">${i+1}</span><div><h3>${t.t}</h3><p>Goes with “${VIDEOS.find(v=>v.id===t.id).t}”</p></div><a class="act${ok(pr.tried,t.id)}" href="#try-${t.id}">${w(pr.tried,t.id,'Start','Done, do it again')}</a></li>`).join('');
 $('#gl').innerHTML=GAMES.map((x,i)=>`<div class="game"><span class="no" style="--c:${CO[i%5]}">${i+1}</span><a href="#game-${x.id}"><b style="font-size:21px">${x.t}</b></a><p>${x.d}</p><p>${pr.best[x.id]!=null?`Best score ${pr.best[x.id]} of 100`:'Not played yet'}</p></div>`).join('')}
function thumbs(){$('#vids').innerHTML=VIDEOS.map(v=>`<div class="card"><a href="#video-${v.id}"><canvas width="1280" height="720" aria-hidden="true"></canvas><b style="font-size:21px">${v.t}</b></a><p>${v.d} ${mmss(v.len)}${pr.seen[v.id]?', watched':''}</p></div>`).join('');document.querySelectorAll('#vids canvas').forEach((c,i)=>{const s=VIDEOS[i].s[[2,2,1,4,0,0,0,3,0][i]],e=s.snd.at(-1);frame(c.getContext('2d'),s,s.sd+e[0]+.2,1.3)})}

/* ---------- tutorials ---------- */
let cur=null; // open tutorial or game, closed when leaving
function openTry(id){const T=TRIES.find(t=>t.id===id)||TRIES[0],box=$('#tryb');let i=0,ok=false,timer=0;
 box.innerHTML=`<h1>${T.t}</h1><div class="steps"></div><p class="big" id="ttext"></p><div id="tm"></div><div class="row"><button id="thear">Hear target</button><button id="tshow">Show me</button></div><p class="fb" id="tfb" role="status"></p>`;
 const m=Mono($('#tm'),{c:100,pluck:check,move(){clearTimeout(timer);if(m?.bow)timer=setTimeout(check,900)}}),s=()=>T.s[i];
 function check(){if(ok||m.c===undefined)return;const d=m.c-s().c;if(Math.abs(d)<=s().tol)pass();else $('#tfb').textContent=s().blind?(Math.abs(d)>150?'Still a way off. ':Math.abs(d)>50?'Getting closer. ':'Very close. ')+(d>0?'Try lower.':'Try higher.'):`${Math.abs(d).toFixed(1)} cents too ${d>0?'high':'low'}.`}
 function pass(shown){ok=true;m.setBlind(false);box.querySelectorAll('.steps i')[i].className='d';const f=$('#tfb'),d=Math.abs(m.c-s().c);f.textContent=shown?'There it is. Have a listen, then carry on. ':d<.5?'Spot on. ':`Got it, within ${d.toFixed(1)} cents. `;
  if(i<T.s.length-1){const b=el('<button class="go">Next step</button>');b.onclick=()=>{i++;draw()};f.append(b);b.focus({preventScroll:true})}else{pr.tried[T.id]=1;save();lists();f.append('Tutorial finished. ',el(`<a class="act" href="#game-${NEXT[T.id]}">Play the game for this</a>`))}}
 function draw(){ok=false;m.off();$('#ttext').textContent=s().x;$('#tfb').textContent='';m.blind=!!s().blind;m.setMarks(SCALES[s().mk||T.mk][1]);if(s().blind)m.set(Math.max(0,s().c+pick([-1,1])*(90+R()*90)),1)}
 $('#thear').onclick=()=>{m.off();hush();tone(0,0,1);tone(s().c,.9,1);chord([0,s().c],2,2.5,s().bow?'bow':'pluck')};
 $('#tshow').onclick=()=>{const was=ok;ok=true;m.set(s().c,1);m.pluck(2);if(!was)pass(1)};
 box.querySelector('.steps').innerHTML=T.s.map(()=>'<i></i>').join('');draw();cur={close(){clearTimeout(timer);m.gone();box.innerHTML=''}}}

/* ---------- games ---------- */
const POOLS={first:['First intervals',['2:1','3:2','4:3','5:4','9:8']],thirds:['Five thirds',['7:6','6:5','11:9','5:4','9:7']],harm:['Harmonics',['9:8','5:4','11:8','3:2','13:8','7:4']],neutral:['Seconds and neutrals',['16:15','12:11','9:8','8:7','11:9','11:6']]};
if(!POOLS[set.lvl])set.lvl='first';
const pts=(e,full,zero)=>Math.round(Math.max(0,Math.min(1,(zero-e)/(zero-full)))*100);
const askBtns=(st,opts,right,done)=>{const d=el('<div class="opts"></div>');opts.forEach(([k,l])=>{const b=el(`<button>${l}</button>`);b.onclick=()=>{d.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.k===right)x.className='right'});if(k!==right)b.className='wrong';done(k===right,k)};b.k=k;d.append(b)});st.body.append(d)};
const hear=(st,l,f)=>{const b=el(`<button class="go">${l}</button>`);b.onclick=()=>{hush();f()};st.body.append(b);return b};
const say=(st,x)=>st.body.append(el(`<p class="big">${x}</p>`));
const GAMES=[
{id:'updown',t:'Higher or lower',d:'Two notes. Which way did it move? The gap shrinks as you improve.',n:12,
 init(st){st.gap=60;st.run=0;st.min=60},round(st){const c=200+R()*600,up=R()<.5,gap=st.gap,f=()=>{tone(c,0,.8);tone(c+(up?gap:-gap),1,1)};say(st,`The gap is ${gap<10?gap.toFixed(1):Math.round(gap)} cents.`);hear(st,'Hear it again',f);askBtns(st,[[true,'Higher'],[false,'Lower']],up,ok=>{if(ok){st.run++;st.min=Math.min(st.min,gap);if(st.run%2===0||gap>40)st.gap=Math.max(2,gap*.65)}else{st.run=0;st.gap=Math.min(100,gap*1.5)}st.done(ok?100:0,ok?'Right.':`It went ${up?'up':'down'}.`)});return f},
 end(st){pr.gap.updown=Math.min(pr.gap.updown??999,st.min);return `Smallest gap you caught: ${st.min.toFixed(1)} cents.`}},
{id:'match',t:'Find the spot',d:'Hear an interval, then slide the bridge to it with the numbers hidden.',n:6,
 round(st){const t=pick(IV.filter(x=>x.c>60&&x.c<1190)),f=()=>{st.m.off();tone(0,0,1);tone(t.c,.9,1.6)};say(st,'Match the second note you hear.');hear(st,'Hear target',f);bridge(st,'Lock it in',()=>{const e=st.m.c-t.c,a=Math.abs(e);tally(t.r,a<15);st.done(pts(a,4,80),`${t.n}, ${t.r}, at ${t.c.toFixed(1)} cents. You were ${a.toFixed(1)} cents ${e>0?'high':'low'}.`)});return f}},
{id:'name',t:'Name that interval',d:'Hear it against the drone and pick its name. Four sets to choose from.',n:10,
 init(st){st.key=set.lvl},pre(st){const s=el(`<label>Set <select id="lvl">${Object.entries(POOLS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label>`);s.querySelector('select').value=set.lvl;s.querySelector('select').onchange=e=>{set.lvl=e.target.value;saveSet();openGame('name')};return s},
 round(st){const p=POOLS[set.lvl][1].map(iv);let t;do t=pick(p);while(t===st.last);st.last=t;const f=()=>{tone(0,0,1);tone(t.c,.8,1);chord([0,t.c],1.8,2.4)};hear(st,'Hear it again',f);askBtns(st,p.map(x=>[x.r,`${x.n}<br>${x.r}`]),t.r,(ok,k)=>{tally(t.r,ok);const o=iv(k);st.done(ok?100:0,ok?'Right.':`That was ${t.n.toLowerCase()}, ${t.r}. It is ${Math.abs(t.c-o.c).toFixed(0)} cents ${t.c>o.c?'wider':'narrower'} than ${o.r}.`)});return f}},
{id:'still',t:'Still the beats',d:'Both strings are ringing and the tuning is off. Slide until the wobble stops.',n:5,
 round(st){const t=iv(pick(['1:1','3:2','4:3','5:4','2:1']));say(st,`Tune a pure ${t.n.toLowerCase().replace('just ','').replace('perfect ','')}. You are starting nearby.`);bridge(st,'It is still',()=>{const a=Math.abs(st.m.c-t.c);tally(t.r,a<4);st.done(pts(a,1.5,25),a<.6?'Completely still. Perfect.':`${a.toFixed(1)} cents ${st.m.c>t.c?'high':'low'}.`)});st.m.set(t.c+(t.c<30?1:t.c>1170?-1:pick([-1,1]))*(14+R()*16),1);return ()=>st.m.bowing(true)}},
{id:'odd',t:'Odd one out',d:'Three intervals, one slightly different. Spot it.',n:10,
 init(st){st.gap=45;st.min=45},round(st){const b=pick(IV.filter(x=>x.c>200&&x.c<1000)).c,g=st.gap*pick([-1,1]),r=Math.floor(R()*3),f=()=>[0,1,2].forEach(i=>chord([0,b+(i===r?g:0)],i*1.7,1.2));say(st,`One of these is ${Math.round(st.gap)} cents different.`);hear(st,'Hear all three again',f);askBtns(st,[[0,'First'],[1,'Second'],[2,'Third']],r,ok=>{if(ok){st.min=Math.min(st.min,st.gap);st.gap=Math.max(6,st.gap*.82)}else st.gap=Math.min(70,st.gap*1.35);st.done(ok?100:0,ok?'Right.':`It was the ${['first','second','third'][r]}.`)});return f},
 end(st){pr.gap.odd=Math.min(pr.gap.odd??999,st.min);return `Smallest difference you caught: ${Math.round(st.min)} cents.`}},
{id:'echo',t:'Echo the melody',d:'Hear a short tune in a microtonal scale and tap it back.',n:6,
 round(st){const k=pick(['rast','harm','slendro','pure']),sc=SCALES[k][1],n=3+Math.floor(st.i/2),seq=[0];while(seq.length<n)seq.push(Math.max(0,Math.min(sc.length-1,seq.at(-1)+pick([-2,-1,1,2]))));const f=()=>seq.forEach((s,i)=>tone(sc[s].c,i*.6,.8));let at=0,bad=0;say(st,`${SCALES[k][0]}, ${n} notes, starting on the lowest pad.`);hear(st,'Hear it again',f);const d=el('<div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(64px,1fr))"></div>'),p=el(`<p class="big">0 of ${n}</p>`);sc.forEach((x,i)=>{const b=el(`<button>${x.l}</button>`);b.onclick=()=>{tone(x.c,0,.8);if(at>=n)return;if(i===seq[at]){at++;p.textContent=`${at} of ${n}`;if(at===n)st.done(Math.max(0,100-bad*25),bad?`Got there with ${bad} wrong ${bad===1?'note':'notes'}.`:'Note perfect.')}else{bad++;p.textContent=`Not that one. Still on note ${at+1} of ${n}`}};d.append(b)});st.body.append(d,p);return f}},
{id:'sing',t:'Sing it',d:'Hear an interval, sing or hum it, and watch how close you land. Needs a microphone.',n:5,
 round(st){const t=pick(['9:8','6:5','11:9','5:4','4:3','3:2','7:4'].map(iv)),f=()=>{tone(0,0,1);tone(t.c,.9,1.5)};say(st,`Sing the top note: ${t.n.toLowerCase()}, ${t.r}. Any octave is fine.`);hear(st,'Hear it again',f);const b=el('<button>Start singing</button>'),me=el('<div class="meter" role="img" aria-label="Pitch meter, centre is in tune"><i></i></div>'),p=el('<p class="big">Hold the note for about two seconds.</p>');st.body.append(b,me,p);
  b.onclick=async()=>{b.disabled=true;hush();const quit=x=>{p.textContent=x;const s=el('<button>Skip this round</button>');s.onclick=()=>st.done(0,`Skipped. It was ${t.c.toFixed(0)} cents.`);p.append(' ',s)};let str;try{if(!navigator.mediaDevices?.getUserMedia)throw 0;str=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch{quit('The microphone is not available. Allow it for this page in your browser, then try again.');return}
   if(st.dead){str.getTracks().forEach(x=>x.stop());return}
   const a=AC(),src=a.createMediaStreamSource(str),an=a.createAnalyser();an.fftSize=4096;src.connect(an);const buf=new Float32Array(2048),got=[],t0=performance.now();st.stop=()=>{clearInterval(ti);str.getTracks().forEach(x=>x.stop());src.disconnect();st.stop=null};
   const ti=setInterval(()=>{an.getFloatTimeDomainData(buf);const q=pitch(buf,a.sampleRate);if(q){let e=1200*Math.log2(q/hz(t.c));e=((e+600)%1200+1200)%1200-600;got.push(e);if(got.length>25)got.shift();me.firstChild.style.left=Math.max(2,Math.min(98,50+e/2))+'%';p.textContent=`Listening. ${Math.abs(e)<10?'Right there, hold it.':e>0?'A bit lower.':'A bit higher.'}`}
    const so=[...got].sort((x,y)=>x-y),md=so[so.length>>1],steady=got.length>=25&&so[20]-so[4]<45;if(steady){st.stop();tally(t.r,Math.abs(md)<20);st.done(pts(Math.abs(md),10,90),`You held it ${Math.abs(md).toFixed(0)} cents ${md>0?'high':'low'}.`)}else if(performance.now()-t0>20000){st.stop();quit('I could not catch a steady note.');b.disabled=false;b.textContent='Try again'}},70)};return f}}
];
function pitch(b,sr){let e=0;for(const x of b)e+=x*x;if(Math.sqrt(e/b.length)<.008)return 0;const n=1024,lo=Math.floor(sr/900),hi=Math.min(1023,Math.floor(sr/70)),d=new Float32Array(hi+2);let s=0;d[0]=1;for(let t=1;t<=hi+1;t++){let v=0;for(let i=0;i<n;i++){const z=b[i]-b[i+t];v+=z*z}s+=v;d[t]=v*t/(s||1)}for(let t=lo;t<=hi;t++)if(d[t]<.15){while(t<hi&&d[t+1]<d[t])t++;const x=d[t-1],y=d[t],z=d[t+1],k=x+z-2*y;return sr/(t+(k?(x-z)/(2*k):0))}return 0}
function tally(r,ok){const a=pr.iv[r]||[0,0];pr.iv[r]=[a[0]+(ok?1:0),a[1]+1]}
function bridge(st,l,f){const h=el('<div></div>');st.body.append(h);st.m=Mono(h,{c:R()*1000,blind:true});const b=el(`<button class="go">${l}</button>`);b.onclick=()=>{b.disabled=true;st.m.off();st.m.setBlind(false);f()};st.body.append(b)}
function openGame(id){cur?.close();hush();const G=GAMES.find(x=>x.id===id)||GAMES[0],box=$('#gb');box.innerHTML=`<div class="row" style="justify-content:space-between"><h1>${G.t}</h1><span id="gs" style="font-weight:600"></span></div><div class="steps">${'<i></i>'.repeat(G.n)}</div><div class="stack" id="gq"></div><p class="fb" id="gf" role="status"></p>`;
 const st={i:0,sum:0,body:$('#gq')};let t=0;G.init?.(st);cur={close(){st.dead=true;clearTimeout(t);st.stop?.();st.m?.gone();box.innerHTML=''}};
 if(G.pre)box.querySelector('.steps').after(G.pre(st));
 const info=()=>$('#gs').textContent=`Round ${Math.min(st.i+1,G.n)} of ${G.n}, ${st.sum} points`;
 const go=()=>{st.m?.gone();st.m=null;hush();st.body.innerHTML='';$('#gf').textContent='';info();const f=G.round(st);t=setTimeout(f,350)};
 st.done=(p,msg)=>{clearTimeout(t);st.sum+=p;box.querySelectorAll('.steps i')[st.i].className='d';$('#gf').textContent=msg+(p>0&&p<100?` ${p} points. `:' ');save();const b=el(`<button class="go">${st.i<G.n-1?'Next':'See result'}</button>`);b.onclick=()=>{st.i++;st.i<G.n?go():fin()};$('#gf').append(b);b.focus({preventScroll:true});info()};
 const fin=()=>{st.m?.gone();st.m=null;hush();const s=Math.round(st.sum/G.n),old=pr.best[G.id],x=G.end?.(st)||'';pr.best[G.id]=Math.max(old??0,s);pr.plays[G.id]=(pr.plays[G.id]||0)+1;save();lists();$('#gs').textContent='';$('#gf').textContent='';st.body.innerHTML=`<p style="font-size:64px;font-weight:800;line-height:1">${s} of 100</p><p class="big">${old==null?'First score on the board.':s>old?`A new best. The last one was ${old}.`:`Your best is still ${old}.`} ${x}</p>`;const b=el('<button class="go">Play again</button>');b.onclick=()=>openGame(G.id);const r=el('<div class="row"></div>');r.append(b,el('<a class="act" href="#games">All games</a>'));st.body.append(r)};
 st.body.innerHTML='<p class="big">'+G.d+'</p>';info();const b=el('<button class="go">Start</button>');b.onclick=()=>{AC();go()};st.body.append(b)}

/* ---------- progress ---------- */
function progress(){const n=o=>Object.keys(o).length;let run=0;const d=new Date();if(!pr.days[day(d)])d.setDate(d.getDate()-1);while(pr.days[day(d)]){run++;d.setDate(d.getDate()-1)}
 const rows=IV.filter(x=>pr.iv[x.r]?.[1]).map(x=>({x,p:pr.iv[x.r][0]/pr.iv[x.r][1],n:pr.iv[x.r][1]})).sort((a,b)=>a.p-b.p);
 $('#pg').innerHTML=`<h1>Your progress</h1><div class="stats" style="margin:24px 0 36px"><div><b>${n(pr.seen)}/${VIDEOS.length}</b>videos watched</div><div><b>${n(pr.tried)}/${TRIES.length}</b>tutorials done</div><div><b>${run}</b>${run===1?'day':'days'} in a row</div><div><b>${pr.gap.updown!=null?pr.gap.updown.toFixed(1):'–'}</b>smallest step heard, in cents</div></div>
 <h2>Intervals, weakest first</h2><div class="bars" style="margin:14px 0 36px;max-width:820px">${rows.length?rows.map((r,i)=>`<div style="--c:${CO[i%5]}"><span>${r.x.n}, ${r.x.r}</span><span ><i style="width:${Math.max(2,r.p*100)}%"></i></span><b>${Math.round(r.p*100)}%</b></div>`).join(''):'<p>Play Name that interval or Find the spot and your results for each interval show up here.</p>'}</div>
 <h2>Best scores</h2><div class="bars" style="margin-top:14px;max-width:820px">${GAMES.map((x,i)=>`<div style="--c:${CO[i%5]}"><span>${x.t}</span><span ><i style="width:${pr.best[x.id]||0}%"></i></span><b>${pr.best[x.id]??'–'}</b></div>`).join('')}</div><p style="margin-top:18px">Progress is saved in this browser only.</p>`}

/* ---------- moving between views ---------- */
function route(){const h=location.hash.slice(1),[a,b]=h.split('-'),was=view;view=['monochord','videos','tutorials','games','progress','video','try','game'].includes(a)?a:'monochord';
 stopRun();pause();cur?.close();cur=null;monos.forEach(m=>m.off());hush();
 document.querySelectorAll('main>section').forEach(s=>s.classList.toggle('on',s.id==='v-'+view));
 const top={video:'videos',try:'tutorials',game:'games'}[view]||view;document.querySelectorAll('#nav a').forEach(x=>x.hash==='#'+top?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 if(view==='videos')thumbs();if(view==='video')openVid(b);if(view==='try')openTry(b);if(view==='game')openGame(b);if(view==='progress')progress();if(was)scrollTo(0,0)}
lists();addEventListener('hashchange',route);route();document.fonts?.ready.then(()=>{if(view==='videos')thumbs();if(view==='video'&&!on)paint(0)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(on)pause();monos.forEach(m=>m.off())}});
if(self!==top)document.querySelectorAll('footer a').forEach(x=>x.target='_top');
}
