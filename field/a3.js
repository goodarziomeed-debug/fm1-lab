
'use strict';
const D=JSON.parse(document.getElementById('d').textContent), $=i=>document.getElementById(i), M=$('m');
const PN=['Red','Blue','Green','Gold'],PH=['#c8402f','#2f6fc9','#2f7d3a','#a87608'],RN=['A','B♭','B','C','C♯','D','E♭','E','F','F♯','G','A♭'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
let screen='field', timers=[], R=null;
const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
const stop=()=>{timers.forEach(clearTimeout);timers=[]};
const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
const save=()=>{try{localStorage.setItem('saba-concept',JSON.stringify(R&&!R.auto?R:null))}catch(e){}};
const saved=()=>{try{return JSON.parse(localStorage.getItem('saba-concept'))}catch(e){return null}};

// ---------- sound ----------
let ac=null,out=null,muted=false;const KS={};
let oz=null; // the far end of out: anything that bends the sound sits between the two
function audio(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.8;oz=ac.createGain();out.connect(oz);oz.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac}
function ks(f,r){r=r||1;const k=f.toFixed(1)+'/'+r;if(KS[k])return KS[k];const sr=ac.sampleRate,n=Math.floor(sr*2.2*r),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),P=sr/f-.5,N=Math.floor(P),fr=P-N,ring=new Float32Array(N+2);
 let prev=0;for(let i=0;i<ring.length;i++){const w=Math.random()*2-1;ring[i]=(w+prev)/2;prev=w}
 let p=0,last=0;const L=ring.length,damp=Math.pow(.001,1/(f*3.2*r));
 for(let i=0;i<n;i++){const a=ring[(p-N+L*2)%L],c=ring[(p-N-1+L*2)%L],x=a*(1-fr)+c*fr,y=damp*(x+last)/2;last=x;ring[p%L]=y;d[i]=x*.5;p=(p+1)%L}
 return KS[k]=b}
function pluck(f,v,r){if(muted||!audio())return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ks(f,r);g.gain.value=v||.5;s.connect(g);g.connect(out);s.start()}
function wind(sec){if(muted||!audio())return;const t=ac.currentTime;[2,3,4,5,6,8].forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=65.41*h*2*(1+(Math.random()-.5)*.004);
 g.gain.setValueAtTime(0,t);for(let k=1;k<6;k++)g.gain.linearRampToValueAtTime(Math.random()*.05,t+sec*k/6+i*.1);g.gain.linearRampToValueAtTime(0,t+sec+1);o.connect(g);g.connect(out);o.start(t);o.stop(t+sec+1.1)})}

const FILES={maple:[],nomex:[],hurdy:[],metal:[],solar:[],diy:[],pedals:[],rec:[],santoor:[],stone:[]},PROF={};
let DL=null;window.claude&&window.claude.use&&window.claude.use('downloads').then(d=>DL=d,()=>{});
async function saveFile(name,blob){if(DL){await DL.save({filename:name,data:blob});return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
async function give(b,[t,,u]){const old=b.textContent;b.textContent='Getting it…';try{const r=await fetch(u);if(!r.ok)throw 0;await saveFile(u.split('/').pop(),await r.blob());b.textContent=old}catch(e){b.textContent='Did not save. Tap again'}}
// Saba Solar and DIY from a computer keyboard, laid out like a piano from A: A S D F G H J are the plain notes, W R T U I the ones between. 1 to = also run up the twelve
const KEYS='awsdrftghuji';
const padNames=id=>{const c=window.FIELD.tuning(id).card;if(!c)return RN;let L=c.n.filter(x=>x[0]>=0&&x[0]<c.p-1).sort((a,b)=>a[0]-b[0]);if(!L.length)return RN;if(L.length>12)L=Array.from({length:12},(_,i)=>L[Math.floor(i*L.length/12)]);return RN.map((_,i)=>{const x=L[i%L.length];return esc(String(x[2]||x[1]||Math.round(x[0])).slice(0,8))+(i>=L.length?'′'.repeat(Math.floor(i/L.length)):'')})};
function solarNote(i){audio();wire();window.FIELD.note(i);const b=M.querySelector(`[data-n="${i}"]`);if(b){b.style.background='#ff8c28';setTimeout(()=>b.style.background='',160)}}
addEventListener('keydown',e=>{if(screen!=='sit'||(SC.at!=='solar'&&SC.at!=='diy')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();let i=k.length===1?KEYS.indexOf(k):-1;if(i<0&&k.length===1)i='1234567890-='.indexOf(k);if(i<0)return;e.preventDefault();solarNote(i)});
// ---------- hammer (build files), tuning, slide rule ----------
const HAMMER='<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M13.5 8.5 4 18l2.5 2.5 9.5-9.5z" fill="#8a5a2b"/><path d="M9.5 4.5c3-2.5 6.5-2 9 .5l3 3-1.5 1.500-1-.5-2 2-5.500-5.500z" fill="#3a3f46"/></svg>';
const hammer=id=>`<button class="hm" data-hm="${id}" aria-label="Build files">${HAMMER}</button>`;
function hammers(){M.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{SC.hb=screen;SC.item=b.dataset.hm;SC.all=false;go('files')})}
function tunePanel(id){const F=window.FIELD,t=F.tuning(id),row=(k,l)=>`<div class="tl"><button data-t="${k}" data-d="-1" aria-label="${k} down">−</button><span>${l}</span><button data-t="${k}" data-d="1" aria-label="${k} up">+</button></div>`;
 if(SC.cards)return cardPanel(id);return `<div class="panel"><button class="go" id="cc">${t.card?'Card: '+esc(t.card.t):'Tune to a card'}</button>${row('key','Key '+F.keyName(id))}${row('sc',t.card?'From the card':F.scaleName(t.sc))}${row('ring','Ring '+(t.ring<1?'short':t.ring>1?'long':'normal'))}<div class="low"><button id="cd" class="soft">Reset</button><button class="soft" id="ef" aria-pressed="${FX}">Effects</button><button class="go" id="td">Done</button></div></div>`}
function tuneWire(id){const F=window.FIELD;M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{audio();const t=F.tuning(id),k=b.dataset.t,d=+b.dataset.d,v={};
   if(k==='key')v.key=Math.max(-7,Math.min(7,t.key+d));if(k==='sc'){v.sc=(t.sc+d+F.scales())%F.scales();v.card=null}if(k==='ring')v.ring=d>0?(t.ring<1?1:2):(t.ring>1?1:.45);F.tune(id,v);render();
   if(id==='solar'||id==='diy')F.note(0);else F.strikeAt(0)});
if(SC.cards){cardWire(id);return}
 on('cc',()=>{SC.cards=true;SC.grp=null;render()});on('cd',()=>{F.card();render()});on('ef',()=>{FX=!FX;audio();wire();render()});on('td',()=>{SC.tune=false;render()})}
// every card in the game, by group: this hour's deck, the birds, then the rest
const GRP={Hours:'Ragas and hours',Songs:'Songs',Tarot:'Ancient Greek cards','Greek genera':'Greek genera','Ernest McClain':'Ernest McClain','Erv Wilson and Harry Partch':'Wilson and Partch','World microtonal':'Around the world','European historical tunings':'Old Europe','Xenharmonikon shelf':'Xenharmonikon',Hyperchromatica:'Hyperchromatica'};
function cardList(g){if(g==='now')return [...new Set(D.H[new Date().getHours()].map(c=>c[1]))].map(deckCard);
 if(g==='mine')return MYCARDS();
 if(g==='birds')return window.BIRDSONG.map(b=>({t:b.t,n:window.birdTuning(b),p:1200}));return D.E.map((e,i)=>e[1]===g?i:-1).filter(i=>i>=0).map(deckCard)}
const cardGroups=()=>[...(window.MYCARDS&&MYCARDS().length?[['mine','My cards']]:[]),['now','This hour'],['birds','Birds'],...[...new Set(D.E.map(e=>e[1]))].map(g=>[g,GRP[g]||g])];
function cardPanel(id){const now=(id==='pedals'?SC.pc:window.FIELD.tuning(id).card)||{},g=SC.grp;
 return `<div class="panel"><p class="card">${g?esc((cardGroups().find(x=>x[0]===g)||[,g])[1]):'Pick a deck'}</p><div class="r2" id="cl" style="max-height:38vh;overflow:auto;margin:0;pointer-events:auto;touch-action:pan-y">${g?cardList(g).map((c,i)=>`<button class="pick" data-cd="${i}" aria-pressed="${c.t===now.t}">${esc(c.t)}</button>`).join(''):cardGroups().map(([k,n])=>`<button class="pick" data-cg="${esc(k)}">${esc(n)}</button>`).join('')}</div>${now.t?`<button id="ca">${SC.all1===now.t?'Every instrument has it':'Give it to every instrument'}</button>`:''}<div class="low"><button id="cb" class="soft">Back</button><button class="go" id="cx">Done</button></div></div>`}
function cardWire(id){const F=window.FIELD,set=c=>{if(id==='pedals'){SC.pc=c;window.WP.card(c)}F.tune(id,{card:c,sc:0})};
 M.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>{SC.grp=b.dataset.cg;render()});
 M.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{audio();const c=cardList(SC.grp)[+b.dataset.cd],y=$('cl').scrollTop;set(c);SC.all1='';render();const l=$('cl');if(l)l.scrollTop=y;
   if(id==='pedals'){if(!window.WP.playing())window.WP.play(ac)}else if(id==='solar'||id==='diy')Array.from({length:Math.min(12,c.n.length+1)},(_,i)=>later(()=>F.note(i),i*200));else F.strumAll()});
 on('ca',()=>{const c=id==='pedals'?SC.pc:F.tuning(id).card;F.cardAll(c);SC.pc=c;window.WP.card(c);SC.all1=c.t;render()});
 on('cb',()=>{if(SC.grp)SC.grp=null;else SC.cards=false;render()});on('cx',()=>{SC.cards=false;SC.tune=false;render()})}
const knobList=()=>window.WP.PED.flatMap(p=>p.k);
function knobPanel(){const W=window.WP,k=knobList()[SC.knob],v=k.val;return `<div class="panel"><div class="tl"><button data-kn="-1" aria-label="Knob before">‹</button><span>${k.ped.n}: ${k.n.toLowerCase()}</span><button data-kn="1" aria-label="Next knob">›</button></div><div class="tl"><button data-kv="-1" aria-label="Less">−</button><span>${Math.round(k.pos*10)} of 10</span><button data-kv="1" aria-label="More">+</button></div><p class="card">${k.f} Now ${k.s(v)}.</p><div class="low"><button class="go" id="kp">${W.playing()?'■ Stop':'▶ Play monochord'}</button><button id="kd" class="soft">Done</button></div></div>`}
// a working slide rule: inches on the rule, just ratios on the slide
const RI=[['1',1,'#c8231c'],['9/8',9/8,'#1f7a3a'],['6/5',6/5,'#6b3fa0'],['5/4',5/4,'#1d5fae'],['4/3',4/3,'#1f7a3a'],['3/2',3/2,'#1d5fae'],['5/3',5/3,'#6b3fa0'],['15/8',15/8,'#222'],['2',2,'#c8231c']];
const RN2={'9/8':'a whole step','6/5':'the minor third','5/4':'the major third','4/3':'the fourth','3/2':'the fifth','5/3':'the sixth','15/8':'the seventh','2':'the octave','1':'the open note'};
const SR={i:0,L:24.87,start:24.87,pick:'3/2',hair:24.87,train:false,q:0,msg:''};
const QS=[{ask:'Drag the white slide. Put the red 1 on the open length.',slide:1},{r:'2'},{r:'3/2'},{r:'4/3'},{r:'5/4'},{ask:'Now stack. Slide the red 1 to the fifth.',slide:3/2},{ask:'From there, find the fourth with the line.',r:'4/3',from:3/2},{r:'9/8'}];
const srVal=n=>RI.find(x=>x[0]===n)[1];
function srX(len,w){const hi=SR.L*1.06,lo=SR.L/2.25;return 14+(w-28)*Math.log(hi/len)/Math.log(hi/lo)}
function srLen(x,w){const hi=SR.L*1.06,lo=SR.L/2.25;return hi*Math.pow(lo/hi,(x-14)/(w-28))}
function srRead(){return SR.train?SR.hair:SR.start/srVal(SR.pick)}
function srDraw(){const c=$('sr');if(!c||!c.getContext)return;const w=c.clientWidth||360,h=150,k=window.devicePixelRatio||1;c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.scale(k,k);
 g.fillStyle='#ecd6a6';g.fillRect(0,0,w,h);g.fillStyle='#fbf3da';g.fillRect(0,56,w,60);g.strokeStyle='#5a4a2a';g.strokeRect(.5,56,w-1,60);
 g.fillStyle=g.strokeStyle='#222';g.font='600 12px system-ui';g.textAlign='center';const step=SR.L>40?5:SR.L>16?1:.5;
 for(let v=Math.ceil(SR.L/2.25/(step/4))*(step/4);v<=SR.L*1.06;v+=step/4){const x=srX(v,w),big=Math.abs(v/step-Math.round(v/step))<1e-6,num=big&&(Math.round(v/step)%2===0);g.fillRect(x,56-(big?18:9),1,big?18:9);if(num)g.fillText(String(+v.toFixed(1)),x,30)}
 g.textAlign='left';g.fillText('inches',8,12);
 let last=[-99,-99];for(const [n,r,col] of RI){const x=srX(SR.start/r,w);if(x<4||x>w-4)continue;const low=x-last[0]<26;last[low?1:0]=x;g.fillStyle=col;g.fillRect(x-.75,56,1.5,low?30:14);g.textAlign='center';g.font=(n===SR.pick&&!SR.train?'800 15px':'600 13px')+' system-ui';g.fillText(n,x,low?100:84)}
 g.fillStyle='#555';g.font='600 11px system-ui';g.textAlign='center';g.fillText('◀ drag the slide ▶',w/2,112);
 const hx=srX(srRead(),w);g.fillStyle='rgba(200,35,28,.9)';g.fillRect(hx-1,6,2,SR.train?138:108);if(SR.train){g.beginPath();g.arc(hx,134,11,0,7);g.fill();g.fillStyle='#555';g.fillText('drag the line down here',Math.min(w-80,Math.max(80,hx+(hx>w/2?-90:90))),138)}
 const out=$('srout');if(out)out.textContent=SR.train?'Line at '+SR.hair.toFixed(1)+' in':RN2[SR.pick]+': bridge at '+srRead().toFixed(2)+' in'}
function rulePanel(id){if(SR.train){const q=QS[SR.q];return `<div class="panel"><p class="card">${q.ask||'Find '+RN2[q.r]+' ('+q.r+'). Put the line on it.'}</p><canvas id="sr"></canvas><p id="srout" class="keys"></p><p class="card" id="srmsg">${SR.msg}</p><div class="low"><button id="srq" class="soft">Stop</button><button class="go" id="srok">${SR.done?'Next':'Check'}</button></div></div>`}
 const F=window.FIELD,info=F.strInfo(SR.i);return `<div class="panel">${info?`<div class="tl"><button data-s="-1" aria-label="String before">‹</button><span>String ${SR.i+1} of ${info.n}</span><button data-s="1" aria-label="Next string">›</button></div>`:''}<canvas id="sr"></canvas><p id="srout" class="keys"></p><p class="card" id="srmsg">${SR.msg}</p><div class="rr">${RI.slice(1).map(x=>`<button class="pick" data-r="${x[0]}" aria-pressed="${SR.pick===x[0]}">${x[0]}</button>`).join('')}</div><div class="low"><button id="srt" class="soft">Practice</button><button class="go" id="srs">${info?'Set bridge':'Hear it'}</button><button id="srx" class="soft">Done</button></div></div>`}
function ruleStart(id){SR.i=0;SR.pick='3/2';SR.train=false;SR.msg='';const info=window.FIELD.strInfo(0);SR.L=info?info.L:24.87;SR.start=SR.L}
function ruleWire(id){const F=window.FIELD,c=$('sr');if(!c)return;srDraw();let d=null;
 if(c.addEventListener){c.onpointerdown=e=>{e.preventDefault();audio();const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;d={x,s:SR.start,hair:SR.train&&(y>110||y<56)};c.setPointerCapture&&c.setPointerCapture(e.pointerId);if(d.hair){SR.hair=srLen(x,b.width);srDraw()}};
  c.onpointermove=e=>{if(!d)return;const b=c.getBoundingClientRect(),x=e.clientX-b.left,w=b.width;if(d.hair)SR.hair=Math.max(SR.L/2.25,Math.min(SR.L*1.06,srLen(x,w)));else{let s=srLen(srX(d.s,w)+x-d.x,w);s=Math.max(SR.L/2.25,Math.min(SR.L*1.06,s));if(Math.abs(srX(s,w)-srX(SR.L,w))<5)s=SR.L;SR.start=s}srDraw()};
  c.onpointerup=c.onpointercancel=()=>{d=null}}
 const pick=info=>{SR.L=info.L;SR.start=info.L;SR.msg=''};
 M.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{audio();const n=F.strInfo(0).n;SR.i=(SR.i+ +b.dataset.s+n)%n;pick(F.strInfo(SR.i));F.strikeAt(SR.i);render()});
 M.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{audio();SR.pick=b.dataset.r;SR.msg='';const info=F.strInfo(SR.i),f=info?info.open*SR.L/srRead():130.8*SR.L/srRead();F.pluckF(f,id);render()});
 on('srs',()=>{audio();const info=F.strInfo(SR.i);if(!info){F.pluckF(130.8*SR.L/srRead(),id);return}const ok=F.setLen(SR.i,srRead());SR.msg=ok?'Bridge moved. Listen.':'The bridge cannot reach there. It went as far as it can.';render()});
 on('srx',()=>{SC.rule=false;render()});
 const ask=()=>{const q=QS[SR.q];SR.msg='';SR.done=false;SR.start=q.slide===1?SR.L*.82:q.slide?SR.L:q.from?SR.L/q.from:SR.L;SR.hair=SR.L*.98};
 on('srt',()=>{SR.train=true;SR.q=0;ask();render()});
 on('srq',()=>{SR.train=false;SR.start=SR.L;SR.msg='';render()});
 on('srok',()=>{audio();if(SR.done){SR.q=(SR.q+1)%QS.length;if(!SR.q)SR.start=SR.L;ask();render();return}const q=QS[SR.q],w=c.clientWidth||360;
   const want=q.slide?SR.L/q.slide:SR.start/srVal(q.r),got=q.slide?SR.start:SR.hair,ok=Math.abs(srX(got,w)-srX(want,w))<8;
   if(ok){SR.done=true;SR.msg='Yes. '+want.toFixed(1)+' inches.';F.pluckF(130.8,id);setTimeout(()=>F.pluckF(130.8*SR.L/want,id),500)}else SR.msg=got>want?'Not yet. Move right, shorter.':'Not yet. Move left, longer.';render()})}
// key commands
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(screen==='sit'&&(SC.at==='solar'||SC.at==='diy')&&'rts-=+'.includes(k))return;const tap=id=>{const b=$(id);if(b&&!b.hidden&&b.style.visibility!=='hidden'&&b.onclick){e.preventDefault();b.blur&&b.blur();b.onclick()}};
 if(screen==='roam'){audio();if(k==='enter')tap('at')}if(k==='escape')tap($('fl')?'fl':'bk');if(k==='r')tap('rec');if(k==='+'||k==='=')tap('zi');if(k==='t')tap('tn');if(k==='s')screen==='sit'&&tap('srb');if(k==='b'){const h=M.querySelector('[data-hm]');if(h&&h.style.visibility!=='hidden'){e.preventDefault();h.onclick()}}if(k==='-')tap('zo')});
const REC={on:false,mr:null,dest:null,fail:false},TRACKS=[];let FX=true,fxWired=null,playing=[],MIC=null,micNote='';
function wire(){if(!ac)return;const W=window.WP;const want=FX&&W&&W.input?'fx':'dry';if(want!==fxWired){oz.disconnect();if(want==='fx')oz.connect(W.input(ac));else{oz.connect(ac.destination);W&&W.fxOff&&W.fxOff();if(REC.dest)oz.connect(REC.dest)}fxWired=want}
 if(REC.dest){const m=W&&W.master&&W.master();if(m)m.connect(REC.dest)}}
function hush(){playing.forEach(a=>a.pause());playing=[]}
const VOL=Array(8).fill(1);
function playTracks(list){hush();audio();playing=list.map(t=>{const a=new Audio(t.url);if(ac){const g=ac.createGain();g.gain.value=VOL[TRACKS.indexOf(t)];ac.createMediaElementSource(a).connect(g);g.connect(ac.destination);a.g=g;a.t=t}a.play().catch(()=>{});return a})}
function setVol(i,v){VOL[i]=v;window.FIELD.fader&&window.FIELD.fader(i,v);playing.forEach(a=>{if(a.g&&TRACKS.indexOf(a.t)===i)a.g.gain.value=v})}
function takeRec(){audio();if(!ac)return;if(REC.on){REC.on=false;hush();REC.mr.stop();return}
 if(TRACKS.length>=8){go('recorder');return}
 try{if(!REC.dest){REC.dest=ac.createMediaStreamDestination();fxWired=null}wire();const mr=new MediaRecorder(REC.dest.stream),ch=[];mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{const blob=new Blob(ch,{type:mr.mimeType});TRACKS.push({blob,url:URL.createObjectURL(blob),ext:mr.mimeType.includes('mp4')?'mp4':'webm'});render()};playTracks(TRACKS);mr.start();REC.mr=mr;REC.on=true}catch(e){REC.fail=true}render()}
async function mic(){audio();if(MIC){MIC.stream.getTracks().forEach(t=>t.stop());MIC.node.disconnect();MIC=null;window.WP.input(ac,false);render();return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});wire();const node=ac.createMediaStreamSource(stream);node.connect(window.WP.input(ac,true));MIC={stream,node};micNote='Your microphone is in the pedals. Use headphones.';wire()}
 catch(e){micNote='No microphone here. Open this page in a web browser and allow it.'}render()}
function recButton(){document.body.classList.toggle('roam',screen==='roam');const z=$('zm');z.hidden=!['field','roam','walk','sit'].includes(screen)||(screen==='field'&&SC.menu);$('zi').onclick=()=>window.FIELD.zoomBy&&window.FIELD.zoomBy(.72);$('zo').onclick=()=>window.FIELD.zoomBy&&window.FIELD.zoomBy(1.4);const b=$('rec'),k=$('trk'),show=['field','roam','walk','sit','pedals','recorder'].includes(screen);b.hidden=!show;b.textContent=REC.fail?'No recording here':REC.on?'■ Stop':TRACKS.length>=8?'8 of 8':window.DESK&&window.DESK.input!=='field'?'● Record mic':'● Record';b.classList.toggle('on',REC.on);b.onclick=()=>takeRec();
 k.hidden=!show||(!TRACKS.length&&!REC.on);k.innerHTML=Array.from({length:8},(_,i)=>`<i class="${i<TRACKS.length?'full':i===TRACKS.length&&REC.on?'live':''}">${i+1}</i>`).join('');k.onclick=()=>window.DESK?window.DESK.open(true):go('recorder');document.body.classList.toggle('tk',!k.hidden);window.FIELD.tracks&&window.FIELD.tracks(TRACKS.length,REC.on)}
window.RECORDING=()=>REC.on;
// sounds the field makes by itself: birds, purring instruments, butterflies on strings. They have their own way out, so they are never on a recording, and they rest while you record or listen
let amb=null,ambOn=true;try{ambOn=localStorage.getItem('field-ambi')!=='0'}catch(e){}
const ambRest=()=>!ambOn||REC.on||!!(window.DESK&&(window.DESK.rolling||window.DESK.isOpen))||!!(window.PLEIN&&window.PLEIN.on)||!!(window.REAL&&window.REAL.R);
window.AMBI=()=>{if(!ac)return null;if(!amb||amb.context!==ac){amb=ac.createGain();amb.gain.value=.8;amb.connect(ac.destination)}if(ambRest()||muted||ac.state!=='running')return null;return {ac,out:amb,pluck:(f,v)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=ks(f);g.gain.value=v??1;s.connect(g);g.connect(amb);s.start()}}};
setInterval(()=>{if(amb&&ac)amb.gain.setTargetAtTime(ambRest()||muted?0:.8,ac.currentTime,.04)},60);
window.FIELDSOUNDS=v=>{if(v!=null){ambOn=!!v;try{localStorage.setItem('field-ambi',ambOn?'1':'0')}catch(e){}}return ambOn};
// one press that stops everything. What is still ringing is unplugged, so nothing can hang on
window.QUIET=()=>{if(!ac)return;try{window.DESK&&window.DESK.halt()}catch(e){}try{stop()}catch(e){}SC.wheel=false;try{window.FIELD.drone&&window.FIELD.drone(false)}catch(e){}try{window.PLEIN&&window.PLEIN.hush()}catch(e){}document.querySelectorAll('video,audio').forEach(v=>{try{v.pause()}catch(e){}});const v=out.gain.value;try{out.disconnect()}catch(e){}out=ac.createGain();out.gain.value=v>.2?v:.8;out.connect(oz);if(amb){try{amb.disconnect()}catch(e){}amb=null}window.dispatchEvent(new Event('quiet'))};
window.SOUND=()=>muted||!ac||ac.state!=='running'?null:{ac,out,pluck};
addEventListener('pointerdown',()=>audio(),{once:true});
// an iPhone only lets sound start when a finger lifts, and stops it when you leave the page: wake it again. It also plays with the side switch on silent
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
for(const n of ['pointerup','touchend'])addEventListener(n,()=>{if(!ac)audio();else if(ac.state!=='running')ac.resume().catch(()=>{})},{passive:true});
// ---------- cards ----------
const birdCard=()=>{const b=pick(window.BIRDSONG);return {t:b.t,n:window.birdTuning(b),p:1200}};
const deckCard=i=>{const [t,g,n,p,d]=D.E[i];return {t,n,p,d}};
function drawCard(){R.joker='';R.root=-1;
 if(R.deck==='b'){R.card=birdCard();return}
 if(R.deck==='x'){const l=D.E.map((e,i)=>i).filter(i=>!['Hours','Tarot','Songs','Birds'].includes(D.E[i][1]));R.card=deckCard(pick(l));return}
 const l=D.H[R.hour],k=rnd(54),c=pick(l);R.card=deckCard(c[1]);R.card.code=k<52?c[0]:'';R.joker=k===52?'Fog':k===53?'Prism':''}
const rootCents=()=>{const c=(900+100*Math.max(0,R.root))%1200;return c>600?c-1200:c};
function notes(){const c=R.card;if(!c)return[];let L=c.n.filter(x=>x[0]>=0&&x[0]<c.p-1).map(x=>[x[0],String(x[2]||x[1]||Math.round(x[0]))]);
 if(L.length>11){const s=L.length/11;L=Array.from({length:11},(_,i)=>L[Math.floor(i*s)])}
 L.push([c.p,L.length?L[0][1]:'']);return L.map(([v,n])=>({f:261.63*Math.pow(2,(rootCents()+v)/1200),n:n.slice(0,5),h:Math.round((v%c.p)/c.p*330)}))}
function hearCard(){notes().forEach((n,i)=>later(()=>pluck(n.f,.4),i*230))}

// ---------- the board ----------
const NT=D.T.length, TL=D.T.map(t=>({p:t[0],c:t[1],a:t[2]}));
function view(){ // world square to show: [x,y,size]
 if(R&&R.step==='walk'){const t=TL[R.pos[R.p]].c,s=120;return[Math.max(-240,Math.min(240-s,t[0]-s/2)),Math.max(-240,Math.min(240-s,t[1]-s/2)),s]}
 return[-240,-240,480]}
let flash=-1,sunNote=-1;
function prismAt(g,x,y,r,col){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.9,y+r*.7);g.lineTo(x-r*.9,y+r*.7);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=r*.18;g.strokeStyle='#fff';g.stroke()}
function paint(){const cv=$('bd');if(!cv)return;const W=cv.clientWidth||600,px=Math.round(W*(window.devicePixelRatio||1));if(cv.width!==px)cv.width=cv.height=px;
 const g=cv.getContext('2d'),[vx,vy,vs]=view(),k=px/vs;g.setTransform(1,0,0,1,0,0);g.fillStyle='#d8c49c';g.fillRect(0,0,px,px);g.setTransform(k,0,0,k,-vx*k,-vy*k);
 const glow=R&&R.step==='walk'&&R.left?TL[R.pos[R.p]].a:[];
 TL.forEach((t,i)=>{const p=t.p;g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();
  const o=R?R.own[i]:-1;g.fillStyle=o>=0?PH[o]:(i===D.start?'#fff3c4':'#efe4c8');g.fill();
  if(glow.includes(i)){g.fillStyle='rgba(255,140,40,.65)';g.fill()}
  if(flash===i){g.fillStyle='#fff';g.fill()}
  g.lineWidth=.6;g.strokeStyle='#7a6238';g.stroke()});
 g.textAlign='center';if(vs===480){g.textBaseline='middle';g.font='bold 15px system-ui';
 RN.forEach((n,i)=>{const a=(i/12)*Math.PI*2+Math.PI*.75,x=228*Math.cos(a),y=228*Math.sin(a);g.fillStyle=i===sunNote?'#c8402f':'#4a3a1e';g.fillText(n,x,y)});}
 if(sunNote>=0){const a=(sunNote/12)*Math.PI*2+Math.PI*.75,s=TL[R.pos[R.p]].c;['#d33','#e80','#dd0','#3a3','#36c','#73b'].forEach((c,i)=>{g.strokeStyle=c;g.globalAlpha=.85;g.lineWidth=3;g.beginPath();g.moveTo(s[0]+i*3-8,s[1]);g.lineTo(218*Math.cos(a)+i*3-8,218*Math.sin(a));g.stroke()});g.globalAlpha=1}
 if(R){R.pos.forEach((s,i)=>{const c=TL[s].c,n=R.pos.filter((q,j)=>q===s&&j<i).length;prismAt(g,c[0]+n*6,c[1]-n*3,(i===R.p&&R.step!=='end'?12:8)*(vs<480?.55:1),PH[i])})}}
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c}return c}
function boardTap(ev){if(!R||R.auto||R.step!=='walk'||!R.left)return;const cv=$('bd'),b=cv.getBoundingClientRect(),[vx,vy,vs]=view(),x=vx+(ev.clientX-b.left)/b.width*vs,y=vy+(ev.clientY-b.top)/b.height*vs;
 const nb=TL[R.pos[R.p]].a;let i=nb.find(i=>inPoly(x,y,TL[i].p));
 if(i===undefined){let best=1e9;nb.forEach(n=>{const d=Math.hypot(TL[n].c[0]-x,TL[n].c[1]-y);if(d<best){best=d;i=n}});if(best>24)return}
 stepTo(i)}

// ---------- rules ----------
function newGame(o){R={...o,p:0,turn:0,hour:new Date().getHours(),pos:Array(o.np).fill(D.start),own:Array(NT).fill(-1),mus:{},ev:[],card:null,root:-1,die:0,left:0,moved:false,les:0,gift:false,giftUsed:false,cap:0,step:o.auto?'card':'setup',joker:'',odd:0}}
function stepTo(i){R.pos[R.p]=i;R.left--;R.moved=true;R.own[i]=R.p;R.cap=0;
 if(!R.go&&R.mus[i])R.mus[i].forEach((f,k)=>later(()=>pluck(f,.3),k*200));else{const n=notes();if(n.length&&!R.gift)pluck(n[0].f)}
 R.cur={i,p:R.p,f:[],w:R.gift};R.ev.push(R.cur);if(R.go||!R.mus[i])R.mus[i]=[];
 if(!R.gift){const n=notes();if(n.length)record(n[0].f)}
 if(R.go)capture();save();render()}
function record(f){if(!R.cur)return;const i=R.cur.i;if(R.cur.f.length<24){R.cur.f.push(+f.toFixed(2));R.mus[i].push(+f.toFixed(2))}save()}
function capture(){const seen=new Set(),take=[];R.own.forEach((o,s)=>{if(o<0||o===R.p||seen.has(s))return;const gr=[s];seen.add(s);let free=false;for(let k=0;k<gr.length;k++)for(const j of TL[gr[k]].a){if(R.own[j]<0)free=true;else if(R.own[j]===o&&!seen.has(j)){seen.add(j);gr.push(j)}}if(!free)take.push(...gr)});
 take.forEach(i=>R.own[i]=R.p);R.cap=take.length}
function nextTurn(){R.turn++;R.gift=false;R.giftUsed=false;R.cur=null;sunNote=-1;
 if(R.turns&&R.turn>=R.turns*R.np){R.step='end'}else{R.p=(R.p+1)%R.np;R.card=null;R.root=-1;R.die=0;R.odd=0;R.step=R.book&&R.les<15?'book':'card'}save();render()}
function endListen(){ // the wind may give one more step
 if(!R.giftUsed&&Math.random()<.3){R.giftUsed=true;R.gift=true;R.left=1;R.step='walk';wind(4);save();render()}else nextTurn()}

// ---------- screens ----------
const bar=(extra)=>`<div class="top"><button id="home">◀ Home</button>${extra||''}</div>`;
function go(s){audio();wire();stop();screen=s;sunNote=-1;render();scrollTo(0,0)}
function render(){if(screen!=='walk'&&screen!=='sit'&&screen!=='field')window.FIELD.home();const fs=screen==='field'||screen==='walk'||screen==='sit'||screen==='pedals'||screen==='recorder'||screen==='store'||screen==='cardshop'||screen==='mycards'||screen==='onecard'||screen==='item'||screen==='roam'||screen==='files'||screen==='home'||screen==='game'||screen==='look'||screen==='wind';if(screen!=='wind'&&window.WINDING){window.WINDING=false;window.FIELD.windy(false)}if(screen==='wind')window.WINDING=false;if(screen!=='look'&&window.LOOKING){window.LOOKING=false;window.FIELD.look(false)}window.LOOKING=screen==='look';window.WINDING=screen==='wind';document.body.classList.toggle('out',fs);window.FIELD.show(fs); (SC[screen]||SC.home)(); on('home',()=>{if(screen==='game'&&R&&R.auto)R=null;go('home')});
 on('mute',()=>{muted=!muted;$('mute').textContent=muted?'Sound off':'Sound on'});
 const cv=$('bd');if(cv){cv.onclick=boardTap;paint()}}
let idea=0,sheet=0,sk=false;
const IDEA=[[45,'A game that is an instrument','One wooden box. You play it, outdoors, and listen.'],[46,'Four easel legs','The bottom is flat. The legs fold out.'],[48,'The board is on top','474 shapes. Each one can hold your music.'],[34,'Four canons inside','Each canon has 12 strings with sliding bridges.'],[36,'A wind harp','Open the wind doors. The wind plays it.'],[22,'A card wheel','Cards sorted by the hour of the day.'],[43,'Prisms','Your game piece. In sun it picks your note.']];
const SC={
roam(){const F=window.FIELD;
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="fl">← Back</button></div><div class="sp"></div><div class="atr"><button class="go" id="at" style="visibility:hidden">Sit</button><button class="hm" id="ah" aria-label="Build files" style="visibility:hidden">${HAMMER}</button></div><p class="keys">${typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?'Slide your thumb to walk. Tap a spot to go there.':'Arrows walk · Space taps · Enter sits'}</p>`;
 let near=null;F.roam(id=>{near=id;const h=$('ah');if(h){h.style.visibility=id&&id!=='store'?'visible':'hidden';h.dataset.hm=id||''}const b=$('at');if(!b)return;b.style.visibility=id?'visible':'hidden';if(id){const n=F.spots.find(s=>s[0]===id)[1];b.textContent=id==='store'?'Shop':id==='pedals'?'Play the pedals':id==='rec'?'Use the recorder':'Sit at '+n}});
 on('fl',()=>go('field'));const ah=$('ah');if(ah){ah.setAttribute&&ah.setAttribute('data-hm','');ah.onclick=()=>{SC.hb='roam';SC.item=near;SC.all=false;go('files')}}
 on('at',()=>{if(!near)return;audio();SC.at=near;SC.back='roam';go(near==='store'?'store':near==='pedals'?'pedals':near==='rec'?'recorder':'sit')})},
files(){const F=window.FIELD,id=SC.item||null,head=t=>`<div class="top" style="order:0;margin:0"><button id="bk">← Back</button></div><h2 style="text-align:center">${t}</h2>`;
 const name=i=>(F.spots.find(s=>s[0]===i)||[i,i])[1];
 if(!id){F.walk(null);M.innerHTML=head('All instruments')+`<div class="r2">${Object.keys(FILES).map(i=>`<button class="pick" data-i="${i}">${name(i)}</button>`).join('')}</div>`;on('bk',()=>go('field'));M.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{SC.item=b.dataset.i;render()});return}
 const L=FILES[id]||[],P=PROF[id]||['',[]];F.walk(id,true);
 M.innerHTML=head(name(id))+`<div class="sp"></div><div class="col" style="max-height:66vh;overflow:auto;pointer-events:auto"><p class="card">${P[0]}</p><h3>Every version</h3>${P[1].map(([d,t,u],n)=>{const x=`${n+1}. ${t}${d?' <small>'+d+'</small>':''}`;return u?`<a class="fl" href="${u}" target="_blank" rel="noopener">${x}</a>`:`<p class="card">${x}</p>`}).join('')}<h3>Files</h3>${L.length?L.map(([t,k,u],n)=>k==='link'?`<a class="fl" href="${u}" target="_blank" rel="noopener">${t}</a>`:`<button class="sm" data-f="${n}">${t}</button>`).join(''):'<p class="card">No build files made yet.</p>'}</div>`;
 on('bk',()=>{if(SC.all){SC.item=null;render()}else{const h=SC.hb||'walk';SC.hb=null;go(h)}});M.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>give(b,L[+b.dataset.f]))},
field(){SC.back=null;window.FIELD.walk(null);M.innerHTML=`<h1 style="text-align:left;padding-left:8px">The open field</h1><div class="sp"></div>${SC.menu?`<div class="col"><button id="af">Profiles and files</button><button id="shop">School store</button><button id="m1">Saba Maple</button><button id="m2">Pedals</button><button id="m3">Recorder</button><button id="m12">Tuner</button><button id="m9">Record real life</button><button id="m6">Adventure recording</button><button id="m7">Wild instruments</button><button id="m8">Graphic scores</button><button id="m4">Sound ${muted?'off':'on'}</button><button id="m5">Music in the air ${window.FIELD.air&&window.FIELD.air()?'on':'off'}</button><button id="m10">Field sounds ${window.FIELDSOUNDS()?'on':'off'}</button><button id="m11">Stop all sound</button><button id="mn">Close</button></div>`:`<div class="low"><button id="mn" class="soft">Menu</button><button class="go" id="wk">Walk</button></div>`}`;
 const to=id=>{audio();SC.at=id;go('walk')};on('mn',()=>{SC.menu=!SC.menu;render()});on('wk',()=>{audio();go('roam')});on('shop',()=>{audio();go('store')});on('af',()=>{SC.item=null;SC.all=true;go('files')});on('m1',()=>to('maple'));on('m2',()=>to('pedals'));on('m3',()=>to('rec'));on('m6',()=>window.PLEIN&&window.PLEIN.list(false));on('m10',()=>{audio();window.FIELDSOUNDS(!window.FIELDSOUNDS());render()});on('m11',()=>{window.QUIET();$('m11').textContent='Quiet'});on('m12',()=>{audio();window.TUNER&&window.TUNER.open()});on('m9',()=>window.REAL&&window.REAL.open('memo'));on('m7',()=>window.WILDS&&window.WILDS.list());on('m8',()=>window.PLEIN&&window.PLEIN.list(true));on('m4',()=>{muted=!muted;audio();render()});on('m5',()=>{audio();window.FIELD.air(!window.FIELD.air());render()})},
walk(){SC.back=null;const F=window.FIELD,L=F.spots,id=SC.at||'maple',i=L.findIndex(s=>s[0]===id);
 const act={maple:'Sit and play',pedals:'Play the pedals',rec:'Use the recorder'}[id]||'Sit and play';
 const more=id==='maple'?'<div class="r2" style="margin:8px 0 0"><button id="mm">More</button><button id="fs">Profile</button></div><button id="by" style="margin-top:8px">Buy</button>':id==='store'?'':'<div class="r2" style="margin:8px 0 0"><button id="fs">Profile</button><button id="by">Buy</button></div>';
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="fl">← Back</button><button class="go" id="rm">Walk</button></div><h2 style="text-align:center">${L[i][1]}</h2><div class="sp"></div>${SC.opt?`${more}<div class="r2"><button id="pv">◀ Last</button><button id="nx">Next ▶</button></div>`:''}<div class="low"><button id="op" class="soft">${SC.opt?'Less':'More'}</button><button class="go" id="pl">${id==='store'?'Shop':act}</button></div>`;
 F.walk(id);const step=d=>{SC.at=L[(i+d+L.length)%L.length][0];render()};
 on('op',()=>{SC.opt=!SC.opt;render()});on('rm',()=>go('roam'));on('fl',()=>go('field'));on('pv',()=>step(-1));on('nx',()=>step(1));on('mm',()=>go('home'));on('by',()=>{SC.item=id;go('order')});on('fs',()=>{SC.item=id;SC.all=false;go('files')});on('pl',()=>{audio();go(id==='pedals'?'pedals':id==='rec'?'recorder':id==='store'?'store':'sit')})},
store(){const F=window.FIELD,L=F.spots.filter(s=>s[0]!=='store');F.walk('store',true);
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="fl">← The field</button></div><h2 style="text-align:center">School store</h2><div class="sp"></div><div class="r2">${L.map(([i,n])=>`<button class="pick" data-it="${i}">${n}</button>`).join('')}</div>`;
 on('fl',()=>go('field'));M.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{SC.item=b.dataset.it;go('order')})},
order(){const F=window.FIELD,id=SC.item||'maple',n=(F.spots.find(s=>s[0]===id)||[id,id])[1],to='';F.walk(id,true);
 const href='mailto:'+to+'?subject='+encodeURIComponent('School store: '+n)+'&body='+encodeURIComponent('Hello,\n\nI would like to buy: '+n+'. What is the price, and when could it be ready?\n\nMy name:\nMy town:\n');
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="bk">← Store</button></div><h2 style="text-align:center">${n}</h2><div class="sp"></div><p style="text-align:center">Made to order. Ask for the price.</p><a href="${href}" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;background:#ff8c28;color:#1c2821;font:700 24px system-ui,sans-serif;border-radius:14px;padding:18px 8px;pointer-events:auto">Email to order</a><button id="cp" style="margin-top:8px">Copy the email address</button>`;
 on('bk',()=>go('store'));on('cp',()=>{const show=()=>{$('cp').textContent=to};try{navigator.clipboard.writeText(to).then(()=>{$('cp').textContent='Copied'},show)}catch(e){show()}})},
sit(){const F=window.FIELD,id=SC.at||'maple',keys=id==='solar'||id==='diy';
 if(SC.sat!==id){SC.sat=id;SC.tune=SC.rule=SC.cards=false;SC.wheel=false}
 const top=`<div class="top" style="order:0;margin:0"><button id="bk">← Stand up</button>${hammer(id)}</div>`;
 const bar=()=>`<div class="low">${id==='hurdy'?`<button id="hw" class="soft" aria-pressed="${!!SC.wheel}">Wheel</button>`:''}<button id="tn" class="soft">Tune</button><button id="srb" class="soft">Slide rule</button>${keys?'':'<button class="go" id="st">Strum</button>'}</div>`;
 M.innerHTML=top+`<div class="sp"></div>`+(SC.tune?'':SC.rule?'':(keys?`<div class="r4">${padNames(id).map((n,i)=>`<button class="pick" data-n="${i}">${n}${typeof matchMedia==='function'&&matchMedia('(hover:hover) and (pointer:fine)').matches?`<br><small style="font-weight:400;opacity:.7">${KEYS[i].toUpperCase()}</small>`:''}</button>`).join('')}</div>`:''))+'<div id="pn"></div>';
 F.sit(id);const pn=$('pn');const body=SC.tune?tunePanel(id):SC.rule?rulePanel(id):bar();if(pn)pn.innerHTML=body;
 on('bk',()=>{SC.sat=null;go(SC.back||'walk')});hammers();
 if(SC.tune){tuneWire(id);return}if(SC.rule){ruleWire(id);return}
 M.querySelectorAll('[data-n]').forEach(b=>{b.onpointerdown=()=>solarNote(+b.dataset.n);b.onclick=e=>{if(!e.detail)solarNote(+b.dataset.n)}});
 on('st',()=>{audio();F.strumAll()});on('tn',()=>{SC.tune=true;render()});on('srb',()=>{SC.rule=true;ruleStart(id);render()});
 on('hw',()=>{audio();SC.wheel=!SC.wheel;F.drone(SC.wheel);render()})},
pedals(){const W=window.WP,F=window.FIELD;if(SC.sat){SC.sat=null;SC.cards=false}
 const WX=[['Calm',2,4,0,25],['Breezy',22,3,0,60],['Showers',30,8,25,14],['Gale',65,12,45,6],['Hot noon',7,8,0,100]];
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="bk">← Back</button>${hammer('pedals')}</div><div class="sp"></div>${SC.cards?cardPanel('pedals'):SC.knob!=null?knobPanel():`${SC.snd?`<div class="r3">${WX.map((w,i)=>`<button class="pick" data-wx="${i}" aria-pressed="${SC.wx===i}">${w[0]}</button>`).join('')}<button class="pick" data-wx="-1">Field wind</button></div><div class="r4">${W.PED.map((p,i)=>`<button class="pick" data-pd="${i}" aria-pressed="${p.on}">${p.n}</button>`).join('')}</div>`:''}${micNote?`<p style="text-align:center;margin:4px 0">${micNote}</p>`:""}<button id="cc" style="margin-bottom:8px">${SC.pc?'Card: '+esc(SC.pc.t):'Tune to a card'}</button><button id="mc" aria-pressed="${!!MIC}" style="margin-bottom:8px">${MIC?"Microphone on":"Use my microphone"}</button><div class="low"><button id="sd" class="soft">${SC.snd?'Less':'Sounds'}</button><button class="go" id="ppl">${W.playing()?'■ Stop':'▶ Play monochord'}</button><button id="tn" class="soft">Tune</button></div>`}`;hammers();
 F.walk('pedals',true);on('bk',()=>go(SC.back||'walk'));
 M.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{const i=+b.dataset.wx;SC.wx=i<0?null:i;if(i<0){F.wind(null);W.W.rain=0;W.W.sun=60;W.W.dir=3}else{const w=WX[i];F.wind(w[1]/70);W.W.dir=w[2];W.W.rain=w[3];W.W.sun=w[4]}render()});
 M.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>{const p=W.PED[+b.dataset.pd];p.on=!p.on;W.sound();b.setAttribute('aria-pressed',p.on)});
 if(SC.cards){cardWire('pedals')}on('cc',()=>{SC.cards=true;SC.grp=null;render()});on('tn',()=>{SC.knob=0;render()});on('kd',()=>{SC.knob=null;render()});on('kp',()=>{audio();if(W.playing())W.stop();else W.play(ac);render()});M.querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{const L=knobList();SC.knob=(SC.knob+ +b.dataset.kn+L.length)%L.length;render()});M.querySelectorAll('[data-kv]').forEach(b=>b.onclick=()=>{const k=knobList()[SC.knob];k.pos=Math.max(0,Math.min(1,k.pos+.1*+b.dataset.kv));if(!k.ped.on){k.ped.on=true;W.sound()}setTimeout(()=>{if(screen==='pedals'&&SC.knob!=null)render()},350);render()});
 on('ppl',()=>{audio();if(W.playing())W.stop();else W.play(ac);render()});on('mc',mic);on('sd',()=>{SC.snd=!SC.snd;render()})},
recorder(){const F=window.FIELD;F.walk('rec',true);
 M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="bk">← Back</button>${hammer('rec')}</div><div class="sp"></div><button id="ar" style="margin-bottom:8px">Adventure recording</button><button id="dkb" style="margin-bottom:8px">Open the mixer</button><button class="go" id="rc">${REC.on?'■ Stop':'● Record a track'}</button>`;
 hammers();on('bk',()=>go(SC.back||'walk'));on('rc',()=>takeRec());on('dkb',()=>window.DESK&&window.DESK.open(true));on('ar',()=>window.PLEIN&&window.PLEIN.list())},
home(){const s=saved();M.innerHTML=`<div class="top" style="order:0;margin:0"><button id="fl">← The field</button></div><h1 style="text-align:center">Saba Maple</h1><button class="go" id="sd">Sit and play</button><div class="sp"></div><button class="go" id="w">▶ Watch a game</button>${s&&s.step!=='end'?'<div class="r2" style="margin-bottom:0"><button class="sm" id="co">Keep playing</button><button class="sm" id="pl">New game</button></div>':''}<div class="r2">${s&&s.step!=='end'?'':'<button class="sm" id="pl">Play it yourself</button>'}<button class="sm" id="wi">Listen to the wind</button><button class="sm" id="lk">Look inside</button><button class="sm" id="pn">The plans</button><button class="sm" id="wh">What is it?</button>${s&&s.step!=='end'?'':'<button class="sm" id="snd">'+(muted?'Sound off':'Sound on')+'</button>'}</div>`;
 on('fl',()=>go('field'));on('sd',()=>{audio();SC.at='maple';go('sit')});on('w',()=>{audio();newGame({np:2,go:false,book:false,deck:'h',turns:3,auto:true});screen='game';render();auto()});
 on('pl',()=>go('new'));on('co',()=>{audio();R=saved();go('game')});on('pn',()=>go('plans'));on('wh',()=>{idea=0;go('idea')});on('wi',()=>{audio();go('wind')});on('lk',()=>{SC.lk={v:'all',a:false};go('look')});on('snd',()=>{muted=!muted;audio();$('snd').textContent=muted?'Sound off':'Sound on'})},
wind(){const L=SC.wl??1;
 M.innerHTML=`<h2 style="text-align:center">Swipe to make wind</h2><div class="sp"></div><div class="meter" aria-hidden="true"><i id="wm"></i></div><button class="go" id="bl">Hold to blow</button><div class="r3">${['Calm','Breeze','Windy'].map((t,i)=>`<button class="pick" data-w="${i}" aria-pressed="${L===i}">${t}</button>`).join('')}</div>`+bar(`<button id="mute">${muted?'Sound off':'Sound on'}</button>`);
 const F=window.FIELD;F.windy(true,v=>{const e=$('wm');if(e)e.style.width=Math.min(100,v*75)+'%'});F.level(L);
 const b=$('bl'),up=()=>F.blow(false);b.onpointerdown=e=>{audio();F.blow(true)};b.onpointerup=b.onpointerleave=b.onpointercancel=up;b.oncontextmenu=e=>e.preventDefault();
 M.querySelectorAll('[data-w]').forEach(q=>q.onclick=()=>{SC.wl=+q.dataset.w;F.level(SC.wl);M.querySelectorAll('[data-w]').forEach(z=>z.setAttribute('aria-pressed',z===q))})},
look(){const L=SC.lk||(SC.lk={v:'all',a:false});
 M.innerHTML=`<h2 id="pname" style="text-align:center;min-height:2.4em">Tap a piece to see its name</h2><div class="sp"></div><div class="r3 zoom"><button id="zo" aria-label="Zoom out">−</button><button class="go" id="ap">${L.a?'Put together':'Take apart'}</button><button id="zi" aria-label="Zoom in">+</button></div><div class="r4">${[['all','All'],['mono','Mono-<br>chord'],['box','Box'],['harp','Wind<br>harp'],['wheel','Card<br>wheel'],['drawer','Prism<br>drawer'],['top','Top'],['legs','Legs']].map(([k,t])=>`<button class="pick" data-v="${k}" aria-pressed="${L.v===k}">${t}</button>`).join('')}</div>`+bar();
 const F=window.FIELD;F.look(true,t=>{const e=$('pname');if(e)e.textContent=t||'Tap a piece to see its name'});if(L.v!=='all')F.view(L.v);F.apart(L.a);
 on('zi',()=>F.zoom(.8));on('zo',()=>F.zoom(1.25));on('ap',()=>{L.a=!L.a;F.apart(L.a);$('ap').textContent=L.a?'Put together':'Take apart'});
 M.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{L.v=b.dataset.v;F.view(L.v);F.apart(L.a);M.querySelectorAll('[data-v]').forEach(q=>q.setAttribute('aria-pressed',q===b))})},
idea(){const [k,t,s]=IDEA[idea];M.innerHTML=bar()+`<div class="pic"><img alt="${esc(t)}" src="${D.K[k]}"></div><h2>${t}</h2><p>${s}</p><div class="r2"><button id="b" ${idea?'':'disabled'}>Back</button><button class="go" id="n">${idea<IDEA.length-1?'Next':'Play'}</button></div>`;
 on('b',()=>{idea--;render()});on('n',()=>{if(idea<IDEA.length-1){idea++;render()}else go('new')})},
new(){const o=SC.o||(SC.o={np:2,go:false,book:false,deck:'h',turns:3});const seg=(k,l)=>`<div class="r${l.length===4&&k==='deck'?2:l.length}">${l.map(([v,t])=>`<button class="sm" data-k="${k}" data-v="${v}" aria-pressed="${String(o[k])===v}">${t}</button>`).join('')}</div>`;
 M.innerHTML=bar()+`<h2>How many players?</h2>${seg('np',[['1','1'],['2','2'],['3','3'],['4','4']])}<h2>Which game?</h2>${seg('go',[['false','Together'],['true','Go']])}<h2>Which cards?</h2>${seg('deck',[['h','This hour'],['x','No hour'],['b','Birds']].concat(window.MYCARDS&&MYCARDS().length?[['m','My cards']]:[]))}<h2>How long?</h2>${seg('turns',[['3','Short'],['10','Longer'],['0','Until I stop']])}<h2>Lessons?</h2>${seg('book',[['false','No'],['true','Yes']])}<div class="col"><button class="go" id="st">Start</button></div>`;
 M.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;o[k]=v==='true'?true:v==='false'?false:(k==='np'||k==='turns')?+v:v;render()});
 on('st',()=>{audio();newGame(o);go('game')})},
game(){if(!R){go('home');return}const S=R.step, A=R.auto;
 const head=bar(`<button id="mute">${muted?'Sound off':'Sound on'}</button>${A?'<button id="pz">'+(A&&R.paused?'Go on':'Pause')+'</button>':S!=='end'&&S!=='setup'?'<button id="fin">End</button>':''}`);
 const who=S==='end'||S==='setup'?'':`<p><span class="who" style="background:${PH[R.p]}">${PN[R.p]}’s turn</span> <span class="soft">${R.turns?'turn '+(Math.floor(R.turn/R.np)+1)+' of '+R.turns:''}</span></p>`;
 let h='';const btn=(id,t,c)=>A?'':`<button class="${c===undefined?'go':c}" id="${id}">${t}</button>`;
 if(S==='setup')h=`<h2>Set up</h2><p>1. Set the box on the ground, legs folded.</p><p>2. Take out the four monochords. Hang one on each side, below the wind slots.</p><p>3. Each player takes a prism. All start on the pale corner shape.</p><p>4. Tune the canons together.</p><p>5. Open the wind doors.</p><div class="col">${btn('nx','Ready')}</div>`;
 if(S==='book'){const s=SHORT[R.les];h=`<p class="soft">Lesson ${R.les+1} of 15</p><p>${esc(s[0])}</p><div class="col">${s[1].filter(x=>Array.isArray(x[1])).slice(0,3).map((x,j)=>`<button class="sm" data-h="${j}">▶ ${esc(x[0])}</button>`).join('')}${btn('nx','Next')}</div>`}
 if(S==='card'){if(!R.card)h=`<h2>Draw a card</h2><p class="soft">The card picks your notes.</p><div class="col">${btn('nx','Draw')}</div>`;
  else if(R.joker==='Fog')h=`<h2>Joker: the Fog</h2><p>All notes dissolve. Draw again.</p><div class="col">${btn('nx','Draw again')}</div>`;
  else h=`${R.joker?'<p>Joker: the Prism. A wild scale.</p>':''}<h2>${R.card.code?esc(R.card.code)+' · ':''}${esc(R.card.t)}</h2><div class="col"><button id="hc">▶ Hear it</button>${btn('nx','Next')}</div>`}
 if(S==='root'){if(R.root<0)h=`<h2>Find your root note</h2><p class="soft">The sun shines through your prism and picks it.</p><div class="col">${btn('sun','Let the sun pick')}</div>`;
  else h=`<h2>Your note is ${RN[R.root]}</h2><div class="col"><button id="hc">▶ Hear it</button>${btn('nx','Next')}</div>`}
 if(S==='die')h=R.die?`<div class="die">${'⚀⚁⚂⚃⚄⚅'[R.die-1]}</div><h2>Walk ${R.die} ${R.die>1?'shapes':'shape'}</h2><div class="col">${btn('nx','Start walking')}</div>`:`<h2>Roll the die</h2><div class="col">${btn('nx','Roll')}</div>`;
 if(S==='walk'){const n=notes();h=(R.gift?`<h2>${R.left?'The wind gives one step':'The wind’s song'}</h2><p class="soft">${R.left?'Tap an orange shape.':'Do not play. Just listen.'}</p>`
   :`<h2>${R.moved?(R.left?'Play, then step':'Play your last shape'):'Tap an orange shape'}</h2><p class="soft">${R.left} ${R.left===1?'step':'steps'} left${R.cap?' · You captured '+R.cap+'!':''}</p>`)
   +(R.moved&&!R.gift?`<div class="r4 pads">${n.map((x,i)=>`<button data-n="${i}" style="background:hsl(${x.h} 68% 70%)">${esc(x.n)}</button>`).join('')}</div>`:'')
   +(!R.left?`<div class="col">${btn('nx','Done. Listen.')}</div>`:'')}
 if(S==='listen')h=`<h2>Hands off. Listen.</h2><p>Three slow breaths.</p><div class="die" id="br">3</div><div class="col">${btn('nx','Next player')}</div>`;
 if(S==='end'){const score=PN.slice(0,R.np).map((n,i)=>[n,R.own.filter(o=>o===i).length,i]);h=`<h2>The end</h2><p>${score.map(([n,c,i])=>`<span class="who" style="background:${PH[i]}">${n}: ${c}</span>`).join(' ')}</p><p class="soft">${R.go?'Shapes held by each player.':'You made one piece of music together.'}</p><div class="col"><button class="go" id="pb">▶ Play the whole piece</button><button id="ag">New game</button></div>`}
 M.innerHTML=head+who+`<div style="height:6vh"></div><canvas id="bd" aria-label="The game board"></canvas>`+h;
 M.querySelectorAll('[data-n]').forEach(b=>b.onpointerdown=()=>{const x=notes()[b.dataset.n];pluck(x.f);record(x.f);b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),150)});
 M.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{SHORT[R.les][1].filter(x=>Array.isArray(x[1]))[b.dataset.h][1].forEach((mm,i)=>later(()=>pluck(261.63*400/mm,.45),i*450))});
 on('hc',hearCard);
 on('pz',()=>{R.paused=!R.paused;if(R.paused){stop();$('pz').textContent='Go on'}else{$('pz').textContent='Pause';auto()}});
 on('fin',()=>{R.step='end';sunNote=-1;save();render()});
 on('pb',playBack);on('ag',()=>{R=null;save();go('new')});
 on('nx',advance);on('nx2',rootRoll);
 on('dice',rootRoll);
 on('sun',()=>{$('sun').disabled=true;sunNote=rnd(12);paint();later(()=>{R.root=sunNote;save();render();hearCard()},1600)});
 if(S==='listen'){[2,1].forEach((v,i)=>later(()=>{const e=$('br');if(e)e.textContent=v},(i+1)*(A?900:3500)))}},
plans(){M.innerHTML=bar()+`<h2>The plans</h2><div class="col"><button class="go" id="b0">Build it, step by step</button><button id="cl">Cut list</button><button id="ru">Game rules</button></div><p class="soft">Nothing has been built or tested yet. Braces under the top, shelf supports and leg stays are still to be designed.</p>`;
 on('b0',()=>go('build'));on('cl',()=>go('cut'));on('ru',()=>go('rules'))},
build(){const d=D.P[sheet],only=!d.i,ch=[];D.P.forEach((p,i)=>{if(!ch.length||ch[ch.length-1][0]!==p.c)ch.push([p.c,i])});
 const nm={'One canon (build 4)':'Canon','Card wheel':'Wheel','The box':'Box'};
 M.innerHTML=bar('<button id="up">Plans</button>')+`<img alt="${esc(d.s)}" src="${(sk||only)?D.K[d.k]:d.i}"><div class="r2"><button id="bk" ${sheet?'':'disabled'}>Back</button><button class="go" id="nx" ${sheet<D.P.length-1?'':'disabled'}>Next</button></div><p class="soft" style="text-align:center">Step ${sheet+1} of ${D.P.length}</p><div class="col">${only?'':`<button id="v">${sk?'See measurements':'See 3D sketch'}</button>`}</div><div class="r3">${ch.map(([c,i])=>`<button class="sm" data-c="${i}">${nm[c]||c}</button>`).join('')}</div>`;
 const to=i=>{sheet=Math.max(0,Math.min(D.P.length-1,i));sk=false;render();scrollTo(0,0)};
 on('up',()=>go('plans'));on('bk',()=>to(sheet-1));on('nx',()=>to(sheet+1));on('v',()=>{sk=!sk;render()});M.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>to(+b.dataset.c))},
cut(){const n=SC.sec;if(n===undefined){M.innerHTML=bar('<button id="up">Plans</button>')+`<h2>Cut list</h2><div class="col">${D.CUT.map((s,i)=>`<button class="sm" data-s="${i}">${esc(s[0])}</button>`).join('')}</div>`;
   M.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{SC.sec=+b.dataset.s;render();scrollTo(0,0)});on('up',()=>go('plans'));return}
 const [t,rows]=D.CUT[n];M.innerHTML=bar('<button id="up">Cut list</button>')+`<h2>${esc(t)}</h2><p class="soft">Sizes in inches.</p><ul class="cut">${rows.map(([name,q,l,w,th,note])=>`<li><b>${esc(name)}${q?' × '+q:''}</b>${l?`<span>${[l,w,th].filter(Boolean).join(' × ')}</span>`:''}${note?`<small>${esc(note)}</small>`:''}</li>`).join('')}</ul>`;
 on('up',()=>{SC.sec=undefined;render()})},
rules(){M.innerHTML=bar('<button id="up">Plans</button>')+`<h2>Your turn</h2><p>1. Draw a card. It picks your notes.</p><p>2. Find your root note: the sun through your prism.</p><p>3. Roll. Walk that many shapes, one at a time.</p><p>4. Play each shape, up to 30 seconds.</p><p>5. Hands off. Listen for three breaths.</p><h2>The wind harp</h2><p>If it sings while you listen, take one more step. Do not play. The shape keeps the wind.</p><h2>Together</h2><p>Fill the board together. Music adds up in layers.</p><h2>Go</h2><p>A new player replaces what was on a shape. A group with no empty shape beside it is captured.</p><h2>The end</h2><p>Play the whole piece back, in order.</p>`;on('up',()=>go('plans'))}
};
function rootRoll(){const d=1+rnd(6);
 if(!R.odd){R.odd=d;R.first=d;render()}
 else{R.root=((R.first-1)+(d%2?0:6))%12;R.odd=0;sunNote=R.root;save();render();hearCard()}}
function advance(){const S=R.step;stop();
 if(S==='setup'){R.step=R.book?'book':'card'}
 else if(S==='book'){R.les++;R.step='card'}
 else if(S==='card'){if(!R.card||R.joker==='Fog'){drawCard();if(R.joker==='Fog')wind(2);save();render();if(R.joker!=='Fog')hearCard();return}R.step='root'}
 else if(S==='root'){R.step='die'}
 else if(S==='die'){if(!R.die){R.die=1+rnd(6);save();render();return}R.left=R.die;R.moved=false;R.step='walk';sunNote=-1}
 else if(S==='walk'){R.step='listen';R.cur=null;if(Math.random()<.5)wind(3)}
 else if(S==='listen'){endListen();return}
 save();render()}
function auto(){if(!R||!R.auto||R.paused||screen!=='game'||R.step==='end')return;
 const wait={card:2600,root:2200,die:1500,walk:1500,listen:3200}[R.step]||1500;
 later(()=>{const S=R.step;
  if(S==='root'&&R.root<0){R.root=rnd(12);sunNote=R.root;render();hearCard()}
  else if(S==='walk'){ if(R.left){const nb=TL[R.pos[R.p]].a,free=nb.filter(i=>R.own[i]<0);stepTo(pick(free.length?free:nb));
      if(!R.gift){const n=notes();let k=rnd(n.length);for(let j=1;j<=3;j++){k=Math.max(0,Math.min(n.length-1,k+rnd(5)-2));const f=n[k].f;later(()=>{pluck(f);record(f)},j*330)}}else wind(2)}
     else advance()}
  else advance();
  auto()},wait)}
function playBack(){stop();const b=$('pb');let t=200;R.ev.forEach(e=>{if(e.w){later(()=>{flash=e.i;paint();wind(1.2)},t);t+=1500}else e.f.forEach(f=>{later(()=>{flash=e.i;paint();pluck(f,.45)},t);t+=230});t+=200});
 later(()=>{flash=-1;render()},t+400);b.textContent='■ Stop';b.onclick=()=>{stop();flash=-1;render()}}
addEventListener('resize',()=>{paint();window.FIELD&&window.FIELD.resize()});
window.FALLBACK=D.K[46];
function start(s){if(s&&s.screen&&s.screen!=='game'){screen=s.screen;sheet=s.sheet||0;idea=s.idea||0}else if(s&&s.screen==='game'&&saved()){R=saved();screen='game'}render()}
const render0=render;render=function(){render0();recButton()};
window.boot=()=>{window.claude?.hot?.snapshot(()=>({screen,sheet,idea}));window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{})};
