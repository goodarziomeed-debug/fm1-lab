// ---- the sunny meadow: the box on its easel legs, with birds and butterflies
(function(){
const T=window.THREE, G=JSON.parse(document.getElementById('geo').textContent), box=document.getElementById('field');
let ren; try{ren=new T.WebGLRenderer({antialias:true,alpha:!!window.SITE})}catch(e){box.innerHTML='<img alt="Sketch of the game on its legs" style="height:100%;object-fit:cover" src="'+window.FALLBACK+'">';window.FIELD={show(){},resize(){},walk(){},home(){},sit(){},spots:[],windy(){},look(){},wind(){}};return}
ren.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches?1.5:2,window.devicePixelRatio||1)); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; box.appendChild(ren.domElement);
const S=new T.Scene(), cam=new T.PerspectiveCamera(36,1,2,9000), GY=G.ymin, still=matchMedia('(prefers-reduced-motion:reduce)').matches;
S.fog=new T.Fog(0xd8ebf2,500,4200);
let sd=11; const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const add=m=>{S.add(m);return m}, lam=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
add(new T.HemisphereLight(0xe8f4ff,0x7c8a48,.72));
const sun=add(new T.DirectionalLight(0xfff0d0,.62)); sun.position.set(-60,110,70); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:20,far:320}); sun.shadow.bias=-.0015;
// sky, mountains, ground
add(new T.Mesh(new T.SphereGeometry(5200,32,20),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:tex(8,512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#2b76c8');a.addColorStop(.36,'#62abe6');a.addColorStop(.5,'#d6ecf5');a.addColorStop(1,'#d6ecf5');g.fillStyle=a;g.fillRect(0,0,w,h)})})));
[[4600,420,110,0x9dbccb,1],[3300,250,100,0x7ea795,2.3],[2100,70,45,0x78a04e,4.1]].forEach(([r,b,v,c,p])=>{const N=140,P=[],I=[];
 for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,h=b+v*(Math.sin(a*3+p)+.6*Math.sin(a*7+p*2)+.35*Math.sin(a*13+p*3));P.push(Math.cos(a)*r,GY-40,Math.sin(a)*r,Math.cos(a)*r,GY+h,Math.sin(a)*r);if(i<N){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false})))});
const gt=tex(512,512,(g,w,h)=>{g.fillStyle='#8fae50';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.strokeStyle=`hsla(${58+Math.random()*36},${40+Math.random()*22}%,${32+Math.random()*24}%,.55)`;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*8-4,y-6-Math.random()*12);g.stroke()}});
gt.wrapS=gt.wrapT=T.RepeatWrapping; gt.repeat.set(90,90);
const ground=add(new T.Mesh(new T.CircleGeometry(4700,64),lam(0xffffff,{map:gt}))); ground.rotation.x=-Math.PI/2; ground.position.y=GY-.15; ground.receiveShadow=true;
// grass, flowers, trees: all lean a little with the breeze
const WU={t:{value:0},a:{value:.5}}, WI={level:1,gust:0,blow:false,s:.5,ph:0};
const sway=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.wT=WU.t;s.uniforms.wA=WU.a;s.vertexShader='uniform float wT;uniform float wA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 ip=vec3(instanceMatrix[3]);float up=max(position.y,0.0);
float wave=sin(wT-ip.x*0.075-ip.z*0.035), flut=sin(wT*2.6-ip.x*0.21+ip.z*0.17);
float bend=up*up*${k}*(wA*(1.1+0.85*wave+0.28*flut)+0.05*flut);
float ry=atan(-instanceMatrix[0].z,instanceMatrix[0].x);
transformed.x+=bend*cos(ry); transformed.z+=bend*sin(ry); transformed.y-=bend*bend*0.45;
#endif`)};m.customProgramCacheKey=()=>'sway'+k;return m};
const D=new T.Object3D(), Q=new T.Color();
const inst=(g,m,n,f)=>{const o=new T.InstancedMesh(g,m,n);for(let i=0;i<n;i++){D.rotation.set(0,0,0);const c=f(i);D.updateMatrix();o.setMatrixAt(i,D.matrix);if(c)o.setColorAt(i,Q.set(c))}o.frustumCulled=false;return add(o)};
const tuft=(()=>{const P=[];for(let b=0;b<7;b++){const a=b*2.4,x=Math.cos(a)*.3,z=Math.sin(a)*.3,w=.06,l=Math.cos(a)*.24;P.push(x-w,0,z,x+w,0,z,x+l,.6+.4*((b*37)%10)/10,z+.1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));return g})();
const GC=['#90b14d','#7ea340','#b4bc5b','#c8b866','#99b653','#d5c37a'];
const CLEAR=[[36,94,20],[30,80,14],90,126,162,198,234,270,306,342,18,54].map(d=>[Math.cos(d*Math.PI/180)*125,Math.sin(d*Math.PI/180)*125,d===90||d===54||d===126?24:36]).concat([90,126,162,198,234,270,306,342,18,54].map(d=>[Math.cos(d*Math.PI/180)*152,Math.sin(d*Math.PI/180)*152,30]));
CLEAR.push([0,93,22]);window.TUNERAT=[27,37,0,56];CLEAR.push([27,37,13]); // the tuner (tuner.js)
const RIVER=new T.CatmullRomCurve3([[-0+700,360],[520,250],[370,205],[260,145],[175,108],[95,70],[40,72],[0,69],[-38,52],[-56,20],[-58,-19],[-52,-55],[-38,-95],[-45,-140],[-64,-196],[-100,-270],[-80,-370],[-140,-480],[-200,-680]].map(([x,z])=>new T.Vector3(x,0,z))).getSpacedPoints(480);
// the path to the Vermont woods: from the middle of the field, over a footbridge, into the trees
const PATH=new T.CatmullRomCurve3([[36,126],[52,122],[68,128],[105,129],[150,123],[215,127],[290,122],[380,128],[520,124],[760,126]].map(([r,d])=>new T.Vector3(Math.cos(d*Math.PI/180)*r,0,Math.sin(d*Math.PI/180)*r))).getSpacedPoints(160);
PATH.forEach(p=>{if(Math.hypot(p.x,p.z)<620)CLEAR.push([p.x,p.z,11])});
RIVER.forEach((p,i)=>{if(i%3===0&&Math.hypot(p.x,p.z)<600)CLEAR.push([p.x,p.z,13])});
// the wild instruments: a ring of percussion, then a ring of strange tunings, out where the woods used to be. Clear of the river and the path
window.WILD=[];{const put=(id,deg,r0)=>{for(let k=0;k<240;k++){const a=(deg+(k%2?1:-1)*Math.ceil(k/2)*1.1)*Math.PI/180,r=r0+(k%5-2)*9,x=Math.cos(a)*r,z=Math.sin(a)*r;if(RIVER.every(p=>Math.hypot(p.x-x,p.z-z)>34)&&PATH.every(p=>Math.hypot(p.x-x,p.z-z)>30)&&window.WILD.every(w=>Math.hypot(w.x-x,w.z-z)>66)){window.WILD.push({id,x,z});CLEAR.push([x,z,26]);return}}};
 ['drums','marimba','jars','logs','gongs','stones','rattles'].forEach((id,i)=>put(id,20+i*51,268));['diamond','twelfths','bowls','shruti','pipes','thirtyone','fortythree'].forEach((id,i)=>put(id,45+i*51,392));put('noise',68,452);put('bow',238,452)}
const spot=(a0,a1)=>{let a,r,x,z,n=0;do{a=rn()*Math.PI*2;r=a0+rn()*(a1-a0);x=Math.cos(a)*r;z=Math.sin(a)*r}while(n++<12&&CLEAR.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]));D.position.set(x,GY,z);return r};
const grass=()=>sway(new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),'0.34');
inst(tuft,grass(),4400,i=>{const r=spot(28,330);const s=2.2+Math.min(1,r/190)*4+rn()*2;D.scale.set(s*1.5,s,s*1.5);D.rotation.y=rn()*6;return GC[i%6]});
inst(tuft,grass(),5200,i=>{spot(180,900);const s=8+rn()*12;D.scale.set(s,s,s);D.rotation.y=rn()*6;return GC[(i*7)%6]});
inst(new T.IcosahedronGeometry(1,0),lam(0xffffff),900,i=>{const r=spot(24,560);D.position.y=GY+2.4+rn()*3+(r>190?5:0);const s=.55+rn()*.6;D.scale.set(s,s*.45,s);return ['#ffffff','#ffffff','#f6cf35','#a77fd2','#ee6f8f'][i%5]});
// tall grass with seed heads; kept low near the box so it never hides it
const tall=(()=>{const P=[],C=[],lo=new T.Color('#6f8f34'),mid=new T.Color('#a9b852'),hi=new T.Color('#e6d28a');
 const put=(x,y,z,c)=>{P.push(x,y,z);C.push(c.r,c.g,c.b)};
 for(let b=0;b<6;b++){const a=b*2.4,x0=Math.cos(a)*.22,z0=Math.sin(a)*.22,h=.7+.3*((b*53)%10)/10,N=5,dx=Math.cos(a)*.16,dz=Math.sin(a)*.16;
  const at=u=>[x0+dx*u*u,h*u,z0+dz*u*u], col=u=>u<.6?lo.clone().lerp(mid,u/.6):mid.clone().lerp(hi,(u-.6)/.4);
  for(let k=0;k<N;k++){const u=k/N,v=(k+1)/N,p=at(u),q=at(v),w=.028*(1-u)+.008,w2=.028*(1-v)+.008,px=-Math.sin(a),pz=Math.cos(a),c=col(u),d=col(v);
   put(p[0]-px*w,p[1],p[2]-pz*w,c);put(p[0]+px*w,p[1],p[2]+pz*w,c);put(q[0]+px*w2,q[1],q[2]+pz*w2,d);
   put(p[0]-px*w,p[1],p[2]-pz*w,c);put(q[0]+px*w2,q[1],q[2]+pz*w2,d);put(q[0]-px*w2,q[1],q[2]-pz*w2,d)}
  if(b%2===0){const t=at(1);for(let k=0;k<2;k++){const px=k?0:.04,pz=k?.04:0;put(t[0],t[1]-.02,t[2],hi);put(t[0]+px,t[1]+.07,t[2]+pz,hi);put(t[0],t[1]+.17,t[2],hi);put(t[0],t[1]-.02,t[2],hi);put(t[0],t[1]+.17,t[2],hi);put(t[0]-px,t[1]+.07,t[2]-pz,hi)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g})();
inst(tall,sway(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'0.42'),3600,i=>{const r=spot(31,440);const h=Math.min(11,3+(r-31)*.2)*(.7+rn()*.55);D.scale.set(h*.55,h,h*.55);D.rotation.y=rn()*6;return ['#ffffff','#eef2d8','#fff3d0','#e4efc8'][i%4]});
const TR=[];for(let i=0;i<26;i++){const a=rn()*Math.PI*2,r=1100+rn()*700;TR.push({x:Math.cos(a)*r,z:Math.sin(a)*r,h:110+rn()*110,birch:rn()<.25})}
inst(new T.CylinderGeometry(.7,1,1,7),lam(0xffffff),TR.length,i=>{const t=TR[i];D.position.set(t.x,GY+t.h*.22,t.z);D.scale.set(t.h*.03,t.h*.5,t.h*.03);return t.birch?'#ece8dd':'#6a5038'});
const CR=[];TR.forEach(t=>{const c=['#4f8a3c','#5d9a44','#6aa24a','#477d3a'][Math.floor(rn()*4)];for(let j=0;j<4;j++)CR.push([t.x+(rn()-.5)*t.h*.4,GY+t.h*(.45+j*.13),t.z+(rn()-.5)*t.h*.4,t.h*(.27-.035*j),c])});
inst(new T.IcosahedronGeometry(1,1),lam(0xffffff,{flatShading:true}),CR.length,i=>{const [x,y,z,s,c]=CR[i];D.position.set(x,y,z);D.scale.set(s,s*.9,s);return c});
const CUT={value:60};
const woodsMat=()=>{const m=lam(0xffffff,{flatShading:true});m.onBeforeCompile=q=>{q.uniforms.cut=CUT;q.vertexShader='varying float vD;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvD=-mvPosition.z;');q.fragmentShader='uniform float cut;varying float vD;\n'+q.fragmentShader.replace('void main() {','void main() {\nif(vD<cut)discard;')};return m};
const wet=(x,z,r)=>RIVER.some(p=>Math.abs(p.x-x)<r&&Math.abs(p.z-z)<r);
const WD=[];for(let i=0;i<2400&&WD.length<1500;i++){const a=rn()*Math.PI*2,r=480+Math.pow(rn(),1.4)*760,x=Math.cos(a)*r,z=Math.sin(a)*r;if(wet(x,z,24)||PATH.some(p=>Math.hypot(p.x-x,p.z-z)<24))continue;const q=rn();WD.push({x,z,h:(34+rn()*34)*(1+(r-480)/900),k:q<.36?'pine':q<.56?'birch':'maple'})}
inst(new T.CylinderGeometry(.6,1,1,6),woodsMat(),WD.length,i=>{const t=WD[i];D.position.set(t.x,GY+t.h*.25,t.z);const w=t.k==='birch'?.028:.045;D.scale.set(t.h*w,t.h*.5,t.h*w);return t.k==='birch'?'#eeeae0':'#5d4632'});
const PI3=[],BL=[];WD.forEach((t,i)=>{if(t.k==='pine'){const c=['#2f5d38','#37683c','#2a5234'][i%3];for(let j=0;j<3;j++)PI3.push([t.x,GY+t.h*(.42+j*.22),t.z,t.h*(.26-.055*j),t.h*.38,c])}else{const c=t.k==='birch'?['#8fbb4c','#a3c558','#7fae45'][i%3]:['#4f8a3c','#5d9a44','#6aa24a','#477d3a','#57923f','#c8862f'][i%11===0?5:i%5];for(let j=0;j<3;j++)BL.push([t.x+(rn()-.5)*t.h*.3,GY+t.h*(.54+j*.15),t.z+(rn()-.5)*t.h*.3,t.h*(.24-.04*j),c])}});
inst(new T.ConeGeometry(1,1,7),woodsMat(),PI3.length,i=>{const [x,y,z,r,h,c]=PI3[i];D.position.set(x,y,z);D.scale.set(r,h,r);return c});
inst(new T.IcosahedronGeometry(1,1),woodsMat(),BL.length,i=>{const [x,y,z,r,c]=BL[i];D.position.set(x,y,z);D.scale.set(r,r*.92,r);return c});
const puff=tex(512,256,(g,w,h)=>{for(const [x,y,r] of [[130,160,62],[200,120,80],[285,110,92],[365,145,70],[250,165,80]]){const a=g.createRadialGradient(x,y,r*.2,x,y,r);a.addColorStop(0,'rgba(255,255,255,.95)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,w,h)}});
const clouds=add(new T.Group());for(let i=0;i<11;i++){const a=i/11*Math.PI*2+rn()*.3,m=new T.Mesh(new T.PlaneGeometry(1100,420),new T.MeshBasicMaterial({map:puff,transparent:true,fog:false,depthWrite:false}));m.position.set(Math.cos(a)*4200,460+rn()*240,Math.sin(a)*4200);m.lookAt(0,0,0);clouds.add(m)}
// the instrument
const part=(c,b,to)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),p=new Float32Array(a.length);for(let i=0;i<a.length;i++)p[i]=a[i]/100;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();const m=new T.Mesh(g,lam('#'+c,{side:T.DoubleSide}));m.castShadow=true;m.receiveShadow=true;to.add(m)};
const whole=add(new T.Group()); G.m.forEach(([c,b])=>part(c,b,whole));
// the four monochords: they slide out of the box, turn, and hang level along its sides
const WALL=18.9, TOP=9.5,   // two inches under the wind slots (11.6 to 12.9 up, front and back)
  [len,high,wide]=G.cs, proto=new T.Group(); G.can.forEach(([c,b])=>part(c,b,proto));
const MONO=G.cin.map((q,k)=>{const g=proto.clone(); add(g); const n=new T.Vector3(q.n[0],0,q.n[1]), along=new T.Vector3(n.z,0,-n.x);
 const inside=new T.Vector3().fromArray(q.p), out=n.clone().multiplyScalar(WALL+len/2+1).setY(q.p[1]), hung=n.clone().multiplyScalar(WALL+wide/2+.2).setY(TOP-high);
 let turn=Math.atan2(n.x,n.z)-q.a; turn=Math.atan2(Math.sin(turn),Math.cos(turn));
 for(const s of [-1,1]){const peg=new T.Mesh(new T.BoxGeometry(1,.8,1),lam(0x6b4a2c));peg.scale.set(1,1,wide*.8);peg.rotation.y=Math.atan2(n.x,n.z);peg.position.copy(n).multiplyScalar(WALL+wide*.4).addScaledVector(along,s*len*.3).setY(TOP-high-.4);peg.castShadow=true;add(peg);g.userData[s]=peg}
 return {g,k,inside,out,hung,a:q.a,turn,peg:[g.userData[-1],g.userData[1]]}});
const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
let came=0;
function hang(){for(const m of MONO){const t=came-.8-m.k*.5, u=ease(t/1.6), v=ease((t-1.6)/1.6);
  m.g.position.lerpVectors(m.inside,m.out,u).lerp(m.hung,v); m.g.rotation.y=m.a+m.turn*v; m.peg.forEach(p=>p.visible=v>.95)}}
const [x0,x1,z0,z1,ty]=G.top, bt=new T.TextureLoader().load(G.tex,()=>draw()); bt.anisotropy=4;
const bm=add(new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),lam(0xffffff,{map:bt,polygonOffset:true,polygonOffsetFactor:-2}))); bm.rotation.x=-Math.PI/2; bm.position.set((x0+x1)/2,ty+.03,(z0+z1)/2); bm.receiveShadow=true;
// butterflies
const wingShape=(()=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.4,1.7,2.6,2.2,2.7,.9);s.bezierCurveTo(2.7,.2,1.6,0,1.2,0);s.bezierCurveTo(2.3,-.3,2.1,-1.8,1.1,-1.6);s.bezierCurveTo(.5,-1.4,.1,-.6,0,0);return new T.ShapeGeometry(s,10)})();
const BF=['#f28a1e','#f5d327','#4e8fe0','#f28a1e','#ffffff','#e8556d','#f5d327'].map(c=>{const g=new T.Group(),W=[];
 for(const s of [1,-1]){const h=new T.Group(),m=new T.Mesh(wingShape,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.scale.x=s;const rim=m.clone();rim.material=new T.MeshBasicMaterial({color:0x221a12,side:T.DoubleSide});rim.scale.set(s*1.13,1.13,1);rim.position.y=-.03;h.add(rim,m);g.add(h);W.push(h)}
 const body=new T.Mesh(new T.CylinderGeometry(.16,.1,2.4,6),lam(0x221a12));body.rotation.x=Math.PI/2;g.add(body);add(g);return {g,W,ph:rn()*9,p:new T.Vector3(),to:new T.Vector3(),rest:0,sp:9+rn()*7,land:false}});
// birds
const ball=(r,c,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.SphereGeometry(r,12,9),lam(c));m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;return m};
const LOOK=[['thrush','#8a5f3c','#efe6d4','#7a5232'],['chickadee','#8d9096','#f2ead8','#17171a'],['redwing','#16161a','#1d1d22','#16161a','#d3271f'],['bluebird','#3f78c9','#e59a5a','#3f78c9'],['cardinal','#c8322a','#d9493c','#c8322a'],['goldfinch','#f2c92f','#f6dc6a','#17171a']];
const BD=LOOK.map(([id,back,front,head,patch])=>{const g=new T.Group(),W=[];
 g.add(ball(2,back,0,2.6,0,1,.95,1.45),ball(1.75,front,0,2.25,.55,.95,.9,1.25),ball(1.3,head,0,4.4,2.1));
 const beak=new T.Mesh(new T.ConeGeometry(.42,1.3,8),lam(0xe6a23a));beak.position.set(0,4.35,3.8);beak.rotation.x=Math.PI/2;g.add(beak);
 for(const s of [1,-1]){g.add(ball(.24,'#0c0c0c',s*.95,4.75,2.85),ball(.09,'#ffffff',s*1.05,4.86,3.02));const h=new T.Group(),m=ball(1.5,back,s*1.45,0,-.2,1.25,.22,1.15);h.position.set(s*.6,3,0);h.add(m);if(patch)h.add(ball(.6,patch,s*1.3,.32,.5,1,.4,1));g.add(h);W.push(h);
   const leg=new T.Mesh(new T.CylinderGeometry(.12,.12,1.4,5),lam(0x6b4a2a));leg.position.set(s*.6,.7,.1);g.add(leg)}
 const tail=new T.Mesh(new T.BoxGeometry(1.3,.3,3),lam(back));tail.position.set(0,3,-3.6);tail.rotation.x=.3;g.add(tail);add(g);g.visible=false;
 return {id,g,W,t:1+rn()*9,state:'away',from:new T.Vector3(),to:new T.Vector3(),u:0,dur:3,sung:false,hop:0}});
// the river: sand, then moving water; the hurdy-gurdy's wheel stands in it
const riverBand=(w,y)=>{const P=[],U=[],I=[];let L=0;RIVER.forEach((p,i)=>{const q=RIVER[Math.min(RIVER.length-1,i+1)],o=RIVER[Math.max(0,i-1)],dx=q.x-o.x,dz=q.z-o.z,l=Math.hypot(dx,dz)||1,ww=w*(1+.1*Math.sin(i*.37)+.07*Math.sin(i*.91));if(i)L+=p.distanceTo(RIVER[i-1]);P.push(p.x-dz/l*ww,GY+y,p.z+dx/l*ww,p.x+dz/l*ww,GY+y,p.z-dx/l*ww);U.push(0,L/4,1,L/4);if(i){const k=i*2;I.push(k-2,k-1,k,k-1,k+1,k)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const flowT={value:0};
{const P=[],I=[];PATH.forEach((p,i)=>{const q=PATH[Math.min(PATH.length-1,i+1)],o=PATH[Math.max(0,i-1)],dx=q.x-o.x,dz=q.z-o.z,l=Math.hypot(dx,dz)||1,w=6.5+Math.sin(i*.7)*.6;P.push(p.x-dz/l*w,GY+.3,p.z+dx/l*w,p.x+dz/l*w,GY+.3,p.z-dx/l*w);if(i){const k=i*2;I.push(k-2,k-1,k,k-1,k+1,k)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=add(new T.Mesh(g,new T.MeshLambertMaterial({color:0xc69c62,side:T.DoubleSide})));m.receiveShadow=true;
 // footbridge where the path meets the river
 let at=0,best=1e9;PATH.forEach((p,i)=>RIVER.forEach(r=>{const d=Math.hypot(p.x-r.x,p.z-r.z);if(d<best){best=d;at=i}}));const c=PATH[at],n=PATH[at+1],b=add(new T.Group());b.position.set(c.x,GY,c.z);b.rotation.y=Math.atan2(n.x-c.x,n.z-c.z);
 const wood=lam(0xa9743f),dk=lam(0x6b4526);for(let k=-6;k<=6;k++){const d=new T.Mesh(new T.BoxGeometry(15,.7,2.3),wood);d.position.set(0,.9,k*2.5);d.castShadow=d.receiveShadow=true;b.add(d)}
 for(const x of [-7.4,7.4]){const rail=new T.Mesh(new T.BoxGeometry(.8,.8,32),dk);rail.position.set(x,7,0);b.add(rail);for(const z of [-15,-5,5,15]){const post=new T.Mesh(new T.BoxGeometry(1,7,1),dk);post.position.set(x,3.8,z);post.castShadow=true;b.add(post)}}}
add(new T.Mesh(riverBand(11.5,.12),new T.MeshLambertMaterial({color:0xb9a67c,side:T.DoubleSide})));
add(new T.Mesh(riverBand(8.6,.24),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:flowT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec2 v;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float e=1.0-abs(v.x*2.0-1.0),s=.6+.4*smoothstep(0.0,.5,e);vec2 q=vec2(v.x*5.0,v.y*.9-t*s);float a=n(q),b=n(q*vec2(2.3,1.9)+7.0),c=n(vec2(v.x*18.0,v.y*2.4-t*2.3*s));vec3 w=mix(vec3(.16,.36,.40),vec3(.36,.62,.70),a*.75+.25*b);w=mix(vec3(.55,.55,.42),w,smoothstep(0.0,.22,e));w+=vec3(.9,.95,.95)*smoothstep(.7,.95,c)*smoothstep(.35,.7,b)*.55;gl_FragColor=vec4(w,1.0);}'})));
const ROCKS=[];
for(let i=2;i<RIVER.length-2;i+=5){const p=RIVER[i],q=RIVER[i+1],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,side=i%2?1:-1,r=.8+(i*7%5)*.35,o=new T.Mesh(new T.IcosahedronGeometry(r,0),lam(0x8d8a80,{flatShading:true}));o.position.set(p.x-dz/l*side*(10+i%3),GY+r*.4,p.z+dx/l*side*(10+i%3));o.scale.y=.6;add(o);ROCKS.push([o.position.x,o.position.z])}
// stumps in the grass for the birds
const mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;return add(o)};
const STUMP=[[.6,185,6],[1.9,192,5],[2.9,180,4],[4.0,196,7],[5.1,186,5],[5.9,204,6]].map(([a,r,h])=>{const x=Math.cos(a)*r,z=Math.sin(a)*r;mesh(new T.CylinderGeometry(3,3.8,h,10),lam(0x7a5c3c),x,GY+h/2,z);mesh(new T.CylinderGeometry(2.9,2.9,.3,10),lam(0xc9a672),x,GY+h+.1,z);return [x,GY+h+.2,z]});
const FENCE=[];
const GRASS=Array.from({length:18},(_,i)=>{const a=i*2.4,r=46+(i*17)%48;return [Math.cos(a)*r,GY+1.6,Math.sin(a)*r]});
const BOXTOP=[[-17,ty,17],[17,ty,-17],[-17,ty,-17]];
const taken=()=>BD.filter(b=>b.state!=='away').map(b=>b.to);
function choosePerch(){const onBox=taken().some(t=>Math.abs(t.x)<19&&Math.abs(t.z)<19);
 let all=STUMP.concat(STUMP,GRASS,FENCE); if(!onBox&&Math.random()<.06)all=BOXTOP;   // now and then one drops by the box
 const free=all.filter(p=>!taken().some(t=>Math.hypot(t.x-p[0],t.z-p[2])<9));return free[Math.floor(Math.random()*free.length)]||GRASS[0]}
const far=()=>{const a=Math.random()*Math.PI*2;return new T.Vector3(Math.cos(a)*190,30+Math.random()*40,Math.sin(a)*190)};
function sing(b){const S0=(window.BIRDSONG||[]).find(x=>x.id===b.id),A=window.AMBI&&window.AMBI();if(!A)return;const t0=A.ac.currentTime+.05;
 const song=S0?S0.s:[[0,.14,3200,4200],[.2,.12,4200,3000],[.4,.2,3600,3600],[.7,.14,3000,4100]];
 song.slice(0,14).forEach(([at,d,f0,f1])=>{if(!d||!f0)return;const o=A.ac.createOscillator(),g=A.ac.createGain(),t=t0+at;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1||f0,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+Math.min(.03,d*.3));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(A.out);o.start(t);o.stop(t+d+.05)})}
function birdStep(b,dt){const g=b.g;
 if(b.state==='away'){b.t-=dt;if(b.t<=0){b.from.copy(far());b.to.fromArray(choosePerch());b.u=0;b.dur=3+Math.random()*1.5;b.state='in';g.visible=true}return}
 if(b.state==='in'||b.state==='out'){b.u+=dt/b.dur;const u=Math.min(1,b.u),e=b.state==='in'?1-Math.pow(1-u,2):u*u;const px=g.position.x,pz=g.position.z;
  g.position.lerpVectors(b.from,b.to,e);g.position.y+=Math.sin(u*Math.PI)*10;if(u<.98)g.rotation.y=Math.atan2(g.position.x-px,g.position.z-pz)||g.rotation.y;
  const f=Math.sin(b.u*b.dur*24)*.9;b.W[0].rotation.z=f;b.W[1].rotation.z=-f;
  if(u>=1){if(b.state==='in'){b.state='sit';b.t=7+Math.random()*9;b.sung=false;b.W[0].rotation.z=-.15;b.W[1].rotation.z=.15;g.rotation.y=Math.atan2(cam.position.x-g.position.x,cam.position.z-g.position.z)+(Math.random()-.5)*1.6}else{b.state='away';g.visible=false;b.t=2+Math.random()*7}}return}
 b.t-=dt;b.hop-=dt;if(!b.sung&&b.t<6){b.sung=true;sing(b)}
 g.position.y=b.to.y+Math.max(0,Math.sin(Math.min(1,Math.max(0,b.hop/.3))*Math.PI))*1.2+(b.sung&&b.t>4?Math.abs(Math.sin(b.t*14))*.3:0);
 if(b.hop<-2.5-Math.random()*4){b.hop=.3;g.rotation.y+=(Math.random()-.5)*1.4}
 if(b.t<=0){b.state='out';b.from.copy(g.position);b.to.copy(far());b.u=0;b.dur=3}}
function flyTo(f){const a=Math.random()*Math.PI*2,r=46+Math.random()*65;if(Math.random()<.3){f.to.set(Math.cos(a)*r,GY+4.5,Math.sin(a)*r);f.land=true}else{f.to.set(Math.cos(a)*r,GY+6+Math.random()*30,Math.sin(a)*r);f.land=false}}
const clear=p=>{const d=Math.hypot(p.x,p.z);if(d<44){const k=44/(d||1);p.x*=k;p.z*=k}};   // they go round the box, not across it
BF.forEach(f=>{flyTo(f);f.p.set((Math.random()-.5)*150,GY+6+Math.random()*30,(Math.random()-.5)*150);clear(f.p)});
function flyStep(f,dt,t){
 if(f.rest>0){f.rest-=dt;const w=.55+Math.sin(t*2+f.ph)*.5;f.W[0].rotation.z=w;f.W[1].rotation.z=-w;if(f.rest<=0)flyTo(f)}
 else{const d=f.to.clone().sub(f.p),L=d.length();if(L<1.2){if(f.land){f.rest=2+Math.random()*4;f.p.copy(f.to);const A=window.AMBI&&window.AMBI();if(A)A.pluck([261.6,294.3,327,392.4,436][Math.floor(Math.random()*5)],.22)}else flyTo(f)}
  else{d.multiplyScalar(Math.min(1,f.sp*dt/L));f.p.add(d);clear(f.p);f.g.rotation.y=Math.atan2(d.x,d.z)}
  const w=Math.sin(t*15+f.ph)*.95+.15;f.W[0].rotation.z=w;f.W[1].rotation.z=-w}
 f.g.position.copy(f.p);if(f.rest<=0){f.g.position.y+=Math.sin(t*5+f.ph)*1.3;f.g.position.x+=Math.sin(t*3.1+f.ph)*.9}}
// camera: slowly walks round; drag to turn it
let az=-.55, el=.27, idle=0, drag=null, shown=true, last=0;
function place(){const w=box.clientWidth||400,h=box.clientHeight||500;ren.setSize(w,h,false);cam.aspect=w/h;const small=h<w*.7;cam.fov=small?30:36;cam.updateProjectionMatrix();
 const tall=h>w*1.2, need=tall?37:small?54:52, d=Math.max(need/Math.tan(cam.fov*Math.PI/360),need*.82/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)), cy=tall?4:small?6:3;
 cam.position.set(Math.sin(az)*Math.cos(el)*d,cy+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(0,tall?cy+Math.sin(el)*d-.2*Math.cos(el)*d:small?cy+4:cy+9,0)}
// ---- look inside: every piece on its own, together or taken apart
const PARTS=JSON.parse(document.getElementById('parts').textContent);
const geom=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),p=new Float32Array(a.length);for(let i=0;i<a.length;i++)p[i]=a[i]/100;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();g.computeBoundingBox();return g};
const mk=([n,c,b])=>({n,c,geo:geom(b)});
let MP=null,RP=null;
const NAMES=[[/^base$/,'Bottom board','Box floor'],[/^side/,'Side'],[/^top$/,'Top'],[/^up\d/,'Upper liner'],[/^lo\d/,'Lower liner'],[/^end[LR]/,'Inner end'],[/^face/,'End board'],[/^hitch/,'String anchor block'],[/^angled/,'Angled block'],[/^bracket/,'Tuner head'],
 [/^plate/,'Tuner plate'],[/^post/,'Tuner post'],[/^gear/,'Tuner gear'],[/^stem/,'Tuner stem'],[/^knob\d+-|^knob\d+$/,'Tuner knob','Leg lock knob'],[/^brace/,'Brace under top'],[/^nutcap/,'Nut cap'],[/^nut/,'Nut'],[/^bridgecap/,'Bridge cap'],[/^bridge/,'Fixed bridge'],[/^track/,'String track'],[/^car/,'Sliding bridge base'],[/^mb/,'Sliding bridge tip'],[/^s\d/,'String'],[/^ball/,'String end'],[/^sc/,'Screw'],
 [/^wall/,'Wall'],[/^shelf/,'Canon shelf'],[/^floor/,'Harp soundboard'],[/^skin/,'Flat bottom panel'],[/^rim/,'Bottom rim'],[/^ch/,'Leg slot side'],[/^lid/,'Top with game board'],[/^pr\d/,'Game prism'],
 [/^hnutcap|^hbridgecap/,'Harp cap'],[/^hnut/,'Harp nut'],[/^hbridge/,'Harp bridge'],[/^hrail/,'String anchor rail'],[/^hpins/,'Tuning pin block'],[/^hpin/,'Tuning pin'],[/^htrack/,'Harp string track'],[/^hcar/,'Harp bridge base'],[/^hsad/,'Harp bridge tip'],[/^hs/,'Harp string'],
 [/^dfront/,'Drawer front'],[/^dbot/,'Drawer bottom'],[/^ddiv/,'Drawer divider'],[/^dback/,'Drawer back'],[/^dp/,'Stored prism'],
 [/^rail/,'Easel leg rail'],[/^top\d/,'Leg top block'],[/^slide/,'Leg slider'],[/^pin/,'Leg hinge bolt'],
 [/CW10/,'Drum shell'],[/CW11/,'Wheel lid'],[/CW12/,'Lid ring'],[/CW1$/,'Wheel foot'],[/CW2$/,'Wheel bearing'],[/CW3$/,'Wheel base'],[/CW4\d\d/,'Card divider'],[/CW5$/,'Hour ring'],[/CW6/,'Card well side'],[/CW7/,'Card well middle'],[/CW8/,'Card well wall'],[/CW9/,'Prism wall'],[/card/,'Cards'],[/sunp/,'Sundial prism']];
const label=(n,mono)=>{if(mono&&n==='base')return 'Bottom';if(!mono&&n==='base')return 'Box floor';if(mono&&/^knob/.test(n))return 'Tuner knob';if(!mono&&/^top\d/.test(n))return 'Leg top block';const f=NAMES.find(([r])=>r.test(n));if(!f)return n;return f===NAMES[0]?(mono?'Bottom':'Box floor'):/^knob/.test(n)?'Leg lock knob':f[1]};
const groupOf=n=>/^(lid|pr\d)/.test(n)?'top':/^(floor|h)/.test(n)&&n!=='hitch'?'harp':/^d(front|bot|div|back|p)/.test(n)?'drawer':/^(rail|top\d|slide|knob|pin)/.test(n)?'legs':/^(wheel|wlid|sunp)/.test(n)?'wheel':'box';
const GN={top:'Top',harp:'Wind harp',drawer:'Prism drawer',legs:'Legs',wheel:'Card wheel',box:'Box',mono:'Monochord'};
// how high each layer lifts when a group is taken apart
const RANK={mono:[[/^base/,0],[/^(end|side|face)/,1],[/^lo/,2],[/^up/,3.2],[/^brace/,4.6],[/^top/,6],[/^(hitch|angled)/,7.6],[/^(bracket|plate|post|gear|stem|knob)/,8.2],[/^(nut$|bridge$|track)/,9],[/cap$/,10],[/^car/,10.4],[/^mb/,11.8],[/^(s\d|ball|sc)/,13.4]],
 harp:[[/^floor/,0],[/^(hnut$|hbridge$|hrail|hpins)/,1.4],[/^htrack/,2],[/cap$/,3],[/^hpin\d/,3.4],[/^hcar/,3.6],[/^hsad/,5],[/^hs\d/,6.6]],
 wheel:[[/CW1$/,0],[/CW2$/,1.2],[/CW3$/,2.4],[/CW4\d\d|CW6|CW7|CW8|CW9/,4],[/card/,6],[/CW10/,8.4],[/CW5$/,10],[/CW12/,11.4],[/CW11/,12.6],[/sunp/,14]],
 drawer:[[/^dbot/,0],[/^(ddiv|dback|dfront)/,1.3],[/^dp/,3]],
 box:[[/^(skin|rim|ch)/,-2.4],[/^base/,0],[/^wall/,2],[/^shelf/,6]],
 top:[[/^lid/,0],[/^pr/,3]],legs:[[/^rail/,0],[/^slide/,1.4],[/^top/,2.8],[/^pin/,4.2],[/^knob/,5.4]]};
const LIFT={box:0,legs:-13,wheel:5,harp:19,top:31,drawer:2};
const X=add(new T.Group()); X.visible=false;
let looking=false, view='all', want=0, ap=0, items=[], lines=null, picked=null, onPick=()=>{};
const orb={az:-.6,el:.42,d:150,t:new T.Vector3()};
function item(p,mono){const m=new T.Mesh(p.geo,lam('#'+p.c,{side:T.DoubleSide,emissive:0x000000}));if(!mono&&p.n==='lid'){const d=bm.clone();d.material=bm.material.clone();d.visible=true;m.add(d)}m.userData={label:label(p.n,mono),group:mono?'mono':groupOf(p.n)};m.castShadow=true;X.add(m);return {m,n:p.n,c:p.geo.boundingBox.getCenter(new T.Vector3()),home:new T.Vector3(),away:new T.Vector3(),link:null}}
function build(v){view=v;picked=null;onPick('');while(X.children.length)X.remove(X.children[0]);items=[];lines=null;
 MP=MP||PARTS.mono.map(mk);RP=RP||PARTS.rest.map(mk);
 const rank=(g,n)=>{const r=(RANK[g]||[]).find(([re])=>re.test(n));return r?r[1]:0};
 if(v==='mono'){const lift=16; for(const p of MP){const it=item(p,true);it.home.set(0,lift,0);const c=it.c;it.away.set(c.x*.34,lift+rank('mono',p.n)*1.9,c.z*(/^side/.test(p.n)?1.5:/^(lo|up)/.test(p.n)?.9:.55));items.push(it)}}
 else{const list=RP.filter(p=>v==='all'||groupOf(p.n)===v), lift=v==='all'?0:v==='legs'?14:12;
  const gc={};list.forEach(p=>{const g=groupOf(p.n),b=gc[g]||(gc[g]=new T.Box3());b.union(p.geo.boundingBox)});
  for(const p of list){const g=groupOf(p.n),it=item(p,false),m=gc[g].getCenter(new T.Vector3()),d=it.c.clone().sub(m);it.home.set(0,lift,0);
   const k=g==='box'?.55:g==='drawer'?.9:g==='wheel'?.5:.4;it.away.set(d.x*k,lift+rank(g,p.n)*(g==='wheel'?1:1.5)+(v==='all'?LIFT[g]:0)+(/card/.test(p.n)?d.y*.3:0),d.z*k);
   if(v==='all'&&g==='drawer')it.away.x+=30; if(v==='all'&&g==='wheel')it.away.x-=0; items.push(it)}
  if(v==='all')for(const m of MONO){const g=proto.clone();for(const q of [...m.g.children].slice(proto.children.length))if(windy){g.add(q);VS.find(v=>v.m===q).home=m.g}X.add(g);g.rotation.y=m.a+m.turn;g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData={label:'Monochord',group:'mono'}}});
    const it={m:g,n:'mono',c:new T.Vector3(0,2.5,0),home:m.hung.clone(),away:m.hung.clone().add(new T.Vector3(Math.sin(m.a+m.turn)*17,0,Math.cos(m.a+m.turn)*17)),link:null};g.userData={label:'Monochord'};items.push(it)}}
 // dashed lines from each piece back to where it joins
 const seen={},pts=[];for(const it of items){const key=(it.m.userData.label||'')+Math.round(it.c.x/9)+','+Math.round(it.c.z/9);if(!seen[key]&&!/^(s\d|ball|sc|stem|post|gear|plate)/.test(it.n)){seen[key]=1;it.link=pts.length;pts.push(new T.Vector3(),new T.Vector3())}}
 lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:0x1d2630,dashSize:.9,gapSize:.6,transparent:true,opacity:.75}));lines.frustumCulled=false;X.add(lines);
 ap=0;move();frame()}
function move(){const u=ap*ap*(3-2*ap);const at=lines&&lines.geometry.attributes.position;for(const it of items){it.m.position.lerpVectors(it.home,it.away,u);
   if(it.link!==null&&at){const a=it.c.clone().applyEuler(it.m.rotation).add(it.home),b=it.c.clone().applyEuler(it.m.rotation).add(it.m.position);at.setXYZ(it.link,a.x,a.y,a.z);at.setXYZ(it.link+1,b.x,b.y,b.z)}}
 if(at){at.needsUpdate=true;lines.computeLineDistances();lines.visible=u>.02}}
function frame(){const b=new T.Box3();for(const it of items){const p=want?it.away:it.home;const c=it.c.clone().applyEuler(it.m.rotation).add(p);b.expandByPoint(c)}
 if(b.isEmpty())return;const size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),w=box.clientWidth||400,h=box.clientHeight||700,th=Math.tan(18*Math.PI/180);
 const wide=Math.hypot(size.x,size.z)/2+(view==='mono'?3:7), tall=size.y/2+10; orb.d=Math.max(wide/(th*w/h)*.92,tall/th*1.25,28); orb.t.copy(c); orb.t.y-=orb.d*.02}
function pick(x,y){const r=cv.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:-(y-r.top)/r.height*2+1},cam);
 const hit=ray.intersectObjects(X.children.filter(o=>o!==lines),true)[0];
 if(picked)picked.traverse(o=>{if(o.isMesh&&o.userData.was){o.material=o.userData.was;o.userData.was=null}});picked=null;
 if(!hit){onPick('');return}let o=hit.object;while(!o.userData.label&&o.parent)o=o.parent;const lab=o.userData.label,grp=o.userData.group;while(o.parent!==X)o=o.parent;picked=o;picked.traverse(q=>{if(q.isMesh&&q.material.emissive){q.userData.was=q.material;q.material=q.material.clone();q.material.color.setHex(0xff6a00);q.material.emissive.setHex(0x551800)}});
 const n=items.filter(it=>it.m.userData.label===o.userData.label).length;onPick(lab+(view==="all"&&grp!=="mono"&&!lab.startsWith(GN[grp])?" · "+GN[grp]:"")+(n>1&&view!=='all'?' (one of '+n+')':''))}
function lookPlace(){const w=box.clientWidth||400,h=box.clientHeight||700;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=36;cam.updateProjectionMatrix();
 cam.position.set(orb.t.x+Math.sin(orb.az)*Math.cos(orb.el)*orb.d,Math.max(GY+2,orb.t.y+Math.sin(orb.el)*orb.d),orb.t.z+Math.cos(orb.az)*Math.cos(orb.el)*orb.d);cam.lookAt(orb.t);ground.visible=true}
const RAT24=[8/9,1/2,4/5,3/7,3/4,2/5,2/3,3/8,3/5,1/3,5/9,2/7];
const hmx=(n)=>Math.max(1,Math.min(8,n));
let VS=[],HS=[];   // vibrating strings: monochords and wind harp
function ribbon(parent,x0,x1,y,z,f,gain){const N=40,pos=new Float32Array((N+1)*6),idx=[];for(let i=0;i<N;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xff9a20,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.frustumCulled=false;parent.add(m);
 const st={m,x0,x1,y,z,f,gain,N,a:0,ring:0,n:1,ph:Math.random()*6};shape(st,0);return st}
function shape(st,t){const {N,x0,x1,y,z}=st,p=st.m.geometry.attributes.position,A=Math.min(.42,st.a*st.gain+st.ring*.5);
 for(let i=0;i<=N;i++){const u=i/N,x=x0+(x1-x0)*u,e=Math.abs(Math.sin(Math.PI*st.n*u))*A,w=.3*e*Math.sin(t*23+st.ph);p.setXYZ(i*2,x,y+.06,z+w-e-.035);p.setXYZ(i*2+1,x,y+.06,z+w+e+.035)}
 p.needsUpdate=true;st.m.material.opacity=Math.min(.72,.3+A*1.3);st.m.visible=A>.02}
MONO.forEach((m,k)=>{const list=PARTS.mono.filter(p=>/^s\d+b$/.test(p[0]));list.forEach((p,i)=>{const b=geom(p[2]).boundingBox;VS.push(ribbon(m.g,b.min.x,b.max.x,b.max.y,(b.min.z+b.max.z)/2,130.8/(1-RAT24[i%12]*.5),.3))})});
function windStep(dt,t){const base=(WI.base!=null&&!windy?WI.base:[.12,.45,.82][WI.level])*(1+.3*Math.sin(t*.53)+.22*Math.sin(t*1.37+2));
 WI.gust*=Math.exp(-dt*.8);if(WI.blow)WI.gust=Math.min(1,WI.gust+dt*2.5);
 WI.s+=(Math.min(1.6,base+WI.gust)-WI.s)*Math.min(1,dt*2.5);WI.ph+=dt*(1.1+WI.s*2.6);WU.t.value=WI.ph;WU.a.value=WI.s;
 const fs=180+WI.s*900;
 for(const st of VS.concat(HS)){st.n=hmx(Math.round(fs/st.f));const d=(st.n*st.f-fs)/(fs*.3);st.a+=(Math.pow(WI.s,1.1)*(.25+.75*Math.exp(-d*d))-st.a)*Math.min(1,dt*3);st.ring*=Math.exp(-dt*1.6);shape(st,t)}
 hum(fs);if(onWind)onWind(WI.s)}
// the harp's voice: each string sings the overtones the wind is near
let voice=null,onWind=null,windy=false,humT=0;
function hum(fs){const A=windy&&window.SOUND&&window.SOUND();
 if(!A){if(voice){const v=voice;voice=null;v.g.gain.setTargetAtTime(0,v.ac.currentTime,.15);setTimeout(()=>v.o.forEach(q=>q.o.stop()),900)}return}
 if(!voice){const g=A.ac.createGain();g.gain.value=0;g.connect(A.out);g.gain.setTargetAtTime(1,A.ac.currentTime,.4);const o=[];
  RAT24.forEach((r,i)=>{for(let h=1;h<=8;h++)for(let tw=0;tw<(h===3||h===4?2:1);tw++){const f=130.8/r*h*(tw?1.004:1);if(f>2400)continue;const q=A.ac.createOscillator(),v=A.ac.createGain();q.frequency.value=f;v.gain.value=0;q.connect(v);v.connect(g);q.start();o.push({o:q,v,f})}});
  voice={ac:A.ac,g,o}}
 const now=voice.ac.currentTime;if(now-humT<.12&&now>=humT)return;humT=now;
 let sum=0;const w=voice.o.map(q=>{const d=(q.f-fs)/(fs*.22),x=Math.exp(-d*d)*(.6+.4*Math.sin(now*.9+q.f*.031));sum+=x;return x});
 const k=Math.min(1,WI.s*WI.s*1.2)*.3/Math.max(2.5,sum);voice.o.forEach((q,i)=>q.v.gain.setTargetAtTime(w[i]*k,now,.25))}
// open the box: lid off, so the wind harp shows
function openBox(){build('all');HS=[];for(const it of items){const o=it.m;if(/^(lid|pr\d)/.test(it.n))o.visible=false;const q=/^hs(\d+)/.exec(it.n);if(q){const b=o.geometry.boundingBox,i=+q[1];
   HS.push(ribbon(X,-15.75,15.75,b.max.y,(b.min.z+b.max.z)/2,130.8/RAT24[i>>1]*(i&1?1.003:1),.55))}}
 lines.visible=false;const w=box.clientWidth||400,h=box.clientHeight||700,th=Math.tan(18*Math.PI/180);orb.az=-.5;orb.el=.78;orb.d=Math.max(29/(th*w/h),80);orb.t.set(0,-7,0)}
function pluckAt(x,y){const r=cv.getBoundingClientRect();let best=null,bd=22;cam.updateMatrixWorld();
 const sc=v=>{v.project(cam);return [(v.x+1)/2*r.width+r.left,(1-v.y)/2*r.height+r.top]};
 for(const st of HS.concat(VS)){st.m.parent.updateMatrixWorld();const a=sc(new T.Vector3(st.x0,st.y,st.z).applyMatrix4(st.m.parent.matrixWorld)),b=sc(new T.Vector3(st.x1,st.y,st.z).applyMatrix4(st.m.parent.matrixWorld));
  const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy);if(d<bd){bd=d;best=st}}
 if(best){best.ring=1;const A=window.SOUND&&window.SOUND();if(A)A.pluck(best.f,.4)}}
// hurdy-gurdy: a window onto the water wheel while you play the canons
const cam2=new T.PerspectiveCamera(30,1,2,9000);
function wheelWindow(){if(mode!=='sit'||!sitAt||sitAt.id!=='hurdy'||!WHEELS.length)return;const w=box.clientWidth||400,h=box.clientHeight||700,pw=w-20,ph=Math.min(230,h*.27),y=h-68-ph;
 const r=WHEELS[0];r.updateMatrixWorld(true);const p=r.getWorldPosition(new T.Vector3()),ax=new T.Vector3(1,0,0).transformDirection(r.matrixWorld),side=new T.Vector3(-ax.z,0,ax.x);
 cam2.aspect=pw/ph;cam2.updateProjectionMatrix();cam2.position.copy(p).addScaledVector(ax,52).addScaledVector(side,26);cam2.position.y+=16;cam2.lookAt(p.x,p.y-3,p.z);
 ren.setViewport(10,y,pw,ph);ren.setScissor(10,y,pw,ph);ren.setScissorTest(true);ren.render(S,cam2);ren.setScissorTest(false);ren.setViewport(0,0,w,h)}
function draw(){if(mode){if(!(mode==='sit'&&SIT.maple))hang();fieldPlace();ren.render(S,cam);wheelWindow();return}if(looking){lookPlace();ren.render(S,cam);return}hang();place();ren.render(S,cam)}
const cv=ren.domElement;
const fing=new Map();let moved=0,gap=0,mid=null;
const two=()=>{const [a,b]=[...fing.values()];return [Math.hypot(a[0]-b[0],a[1]-b[1]),[(a[0]+b[0])/2,(a[1]+b[1])/2]]};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(mode==='sit'){down(e);if(still)draw();return}fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size===1){drag=[e.clientX,e.clientY];moved=0}else{drag=null;moved=99;[gap,mid]=two()}});
cv.addEventListener('pointermove',e=>{if(mode==='sit'){move_(e);if(still)draw();return}if(!fing.has(e.pointerId))return;fing.set(e.pointerId,[e.clientX,e.clientY]);
 if(fing.size>=2&&mode){const [g]=two();zoomK=Math.max(.45,Math.min(6,zoomK*gap/(g||1)));gap=g}
 else if(fing.size>=2){if(!looking)return;const [g,m]=two();orb.d=Math.max(12,Math.min(420,orb.d*gap/(g||1)));const k=orb.d*.65/(box.clientHeight||700);
   const right=new T.Vector3(Math.cos(orb.az),0,-Math.sin(orb.az));orb.t.addScaledVector(right,-(m[0]-mid[0])*k);orb.t.y+=(m[1]-mid[1])*k;gap=g;mid=m}
 else if(drag){const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);if(!windy&&looking){}else WI.gust=Math.min(1,WI.gust+(Math.abs(dx)+Math.abs(dy))*.004);drag=[e.clientX,e.clientY];
   if(mode){lookAz-=dx*.008;lookEl+=dy*.005}else if(looking){orb.az-=dx*.01;orb.el=Math.max(-.25,Math.min(1.5,orb.el+dy*.007))}else{az-=dx*.008;el=Math.max(.04,Math.min(1.1,el+dy*.004));idle=6}}
 if(still)draw()});
const lift=e=>{if(mode==='sit'){up(e);return}if(looking&&fing.size===1&&moved<8&&e.type==='pointerup'){(windy?pluckAt:pick)(e.clientX,e.clientY);if(still)draw()}fing.delete(e.pointerId);drag=fing.size===1?[...fing.values()][0].slice():null};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
cv.addEventListener('wheel',e=>{if(!looking)return;e.preventDefault();orb.d=Math.max(12,Math.min(420,orb.d*(1+Math.sign(e.deltaY)*.12)));if(still)draw()},{passive:false});
if(!still){BD[0].t=.1;BD[1].t=.6;BD[2].t=1.5}
function tick(ms){requestAnimationFrame(tick);if(!shown||document.hidden){last=ms;return}const dt=Math.min(.06,(ms-last)/1000||.016);last=ms;const t=ms/1000;
 flowT.value+=dt*2.2;for(const w of WHEELS)w.rotation.x+=dt*(wheelFast?3.4:1.1);
 windStep(dt,t);fieldStep(dt,t);came+=dt;if(looking&&ap!==want){ap=still?want:Math.max(0,Math.min(1,ap+(want?1:-1)*dt/1.4));move()}clouds.rotation.y+=dt*.004;idle-=dt;if(!looking&&!drag&&idle<=0)az+=dt*.045;BD.forEach(b=>birdStep(b,dt));BF.forEach(f=>flyStep(f,dt,t));if(looking)BD.forEach(b=>{if(Math.hypot(b.g.position.x,b.g.position.z)<75)b.g.visible=false});draw()}
if(still){came=99;BF.forEach(f=>f.g.position.copy(f.p));BD.slice(0,3).forEach((b,i)=>{b.g.visible=true;b.g.position.fromArray(STUMP[i*2])});setTimeout(draw,0)}else requestAnimationFrame(tick);
// ---------- the open field: stations you can walk to, and instruments you can sit down at ----------
const lm=(c,o)=>lam(c,o), put=(g,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const bx=(g,w,h,d,mat,x,y,z)=>put(g,new T.BoxGeometry(w,h,d),mat,x,y,z);
const cyl=(g,r,h,mat,x,y,z,s=14)=>put(g,new T.CylinderGeometry(r,r,h,s),mat,x,y,z);
const ftex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const flat=(g,w,d,t,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:t,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);g.add(m);return m};
function sign(text,s){const t=ftex(512,128,(x,w,h)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,w,h);x.strokeStyle='#5a3f24';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);x.fillStyle='#2a1c0e';x.textAlign='center';x.textBaseline='middle';x.font='700 62px Georgia,serif';x.fillText(text,w/2,h/2+3,w-40)});
 const g=new T.Group();cyl(g,.7,17,lm(0x8a6a48),0,8.5,0,8);put(g,new T.BoxGeometry(s||22,(s||22)/4,.8),[0,0,0,0,1,1].map(k=>k?new T.MeshBasicMaterial({map:t}):lm(0x8a6a48)),0,19,.2);return g}
const RING=125, SPOTS=[['maple','Saba Maple',null],['pedals','Protein Pedals',90],['rec','Field-8 Recorder',126],['nomex','Nomex',162],['hurdy','Hurdy-gurdy',198],['metal','Metal',234],['solar','Solar',270],['diy','DIY',306],['santoor','Santoor',342],['stone','Stone',18],['store','School store',54]]
 .map(([id,name,deg])=>{const a=(deg||0)*Math.PI/180;return {id,name,a,c:new T.Vector3(deg===null?0:Math.cos(a)*RING,GY,deg===null?0:Math.sin(a)*RING),face:deg===null?-.55:Math.atan2(Math.cos(a),Math.sin(a)),strings:[]}});
const spotOf=id=>SPOTS.find(s=>s.id===id);
// the recorder sits right beside the pedals, so they are one rig
{const p=spotOf('pedals'),r=spotOf('rec');r.face=p.face;r.c.set(p.c.x-Math.sin(p.face)*32,GY,p.c.z-Math.cos(p.face)*32)}
const wood=lm(0xd9b071),dark=lm(0x5a3a22),steel=lm(0xc9ced4),brass=lm(0xc9a35a);
let trackView=()=>{},faderView=()=>{};const PANEL=[36,94];
const RT=[1,8/9,4/5,3/4,2/3,3/5,8/15,1/2,4/9,2/5,3/8,1/3];
const BUILD={
 store(s,g){const red=lm(0xc0432f),cream=lm(0xf2e8cf);bx(g,30,1.4,12,wood,0,13,2);bx(g,28,12,1,lm(0xb98a4a),0,6.5,7.5);for(const x of [-14,14]){bx(g,1.4,32,1.4,dark,x,16,7);bx(g,1.4,32,1.4,dark,x,16,-5)}
   for(let i=0;i<10;i++){const r=bx(g,3.2,.6,17,i%2?cream:red,-14.4+i*3.2,32.6,1);r.rotation.x=.18}
   const n=sign('School store',24);n.position.set(0,17,7.6);g.add(n);for(const [x,c,w,h] of [[-10,0xe8c88c,6,3],[-3,0xffbe1a,3,2],[3,0x1c3229,6,2],[10,0x9a9c9f,6,2.4]])bx(g,w,h,5,lm(c),x,13.7+h/2,2)},
 rec(s,g){const G=GY;const case_=lm(0x1c3229),blk=lm(0x1b1d1f),chr=lm(0xd5dade),yel=lm(0xf6c531);
   cyl(g,.01,.01,blk,0,0,0);for(const x of [-9,9])for(const z of [-7,7])cyl(g,.6,8,dark,x,4,z,8);bx(g,22,1,18,wood,0,8.5,0);
   const u=new T.Group();u.position.set(0,9,1);g.add(u);bx(u,12.76,2.6,10.16,case_,0,1.3,0);for(const x of [-6.3,6.3])for(const z of [-5,5])bx(u,.9,2.9,.9,blk,x,1.45,z);bx(u,12.76,.6,1.8,case_,0,2.9,-4.1);
   const face=ftex(1276,1016,(x,w,h)=>{x.fillStyle='#1c3229';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#fff';x.font='700 34px system-ui';for(let i=0;i<8;i++){x.fillText(i+1,95+i*104,90);x.font='700 17px system-ui';x.fillText('MIC  48V',95+i*104,290);x.fillText('GAIN BOOST',95+i*104,440);x.font='700 34px system-ui'}
     x.fillStyle='#f6c531';x.font='800 70px system-ui';x.fillText('Field-8',1070,500);x.fillStyle='#071018';x.fillRect(80,560,500,360);for(let i=0;i<8;i++){const v=110+((i*67)%140);x.fillStyle='#7fe0a2';x.fillRect(112+i*56,870-v,34,v);x.fillStyle='#e7b73b';x.fillRect(112+i*56,856-v,34,8)}x.fillStyle='#e8503a';x.font='700 30px system-ui';x.fillText('● REC',150,600);x.fillStyle='#fff';x.fillText('RECORD',690,860);x.fillText('STOP',870,860);x.fillStyle='#f6c531';x.fillRect(930,880,230,70);x.fillStyle='#111';x.font='800 40px system-ui';x.fillText('SOLAR',1045,930)});
   flat(u,12.5,9.9,face,0,2.62,0);for(let i=0;i<8;i++)for(const [dx,z] of [[-.26,-3],[.26,-3],[-.26,-1.6],[.26,-1.6]]){const x=-6.38+.95+i*1.04+dx;cyl(u,.17,.14,chr,x,2.7,z,10);cyl(u,.07,.6,chr,x,3,z-.08,8).rotation.x=-.35}
   const rb=cyl(u,.66,.34,lm(0xd63a2e),.52,2.8,2.6,24);cyl(u,.76,.2,chr,.52,2.7,2.6,24);cyl(u,.56,.34,lm(0x8d8f8c),2.3,2.8,2.6,24);cyl(u,.66,.2,chr,2.3,2.7,2.6,24);
   {const c=document.createElement('canvas');c.width=500;c.height=360;const x=c.getContext('2d'),t=new T.CanvasTexture(c);flat(u,4.9,3.55,t,-3.08,2.66,2.33);
     trackView=(n,on)=>{x.fillStyle='#071018';x.fillRect(0,0,500,360);x.font='700 26px system-ui';for(let i=0;i<8;i++){const y=10+i*43;x.fillStyle='#1b2a33';x.fillRect(56,y,434,32);if(i<n){x.fillStyle='#7fe0a2';for(let k=0;k<72;k++){const v=6+((k*37+i*91)%23);x.fillRect(60+k*6,y+16-v/2,4,v)}}else if(i===n&&on){x.fillStyle='#e8503a';x.fillRect(56,y,434,32)}x.fillStyle='#fff';x.fillText(i+1,20,y+25)}t.needsUpdate=true};trackView(0)}
   const h=cyl(u,.28,5,chr,7.2,1.5,.5,10);h.rotation.x=Math.PI/2;for(const z of [-1.8,2.8])bx(u,.9,.4,.4,chr,6.75,1.5,z);
   for(let i=0;i<8;i++){const x=-5.43+i*1.04;cyl(u,.36,1.1,blk,x,1.6,-5.6,10).rotation.x=Math.PI/2;if(i!==4){const pts=[new T.Vector3(x,1.6,-6),new T.Vector3(x,.3,-8),new T.Vector3(x*1.6,-8.6,-11),new T.Vector3(x*2.6,-8.7,-17)];put(u,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.14,6),blk,0,0,0)}}
   const c=ftex(200,200,(x,w,h)=>{x.fillStyle='#6d665c';x.fillRect(0,0,w,h);x.fillStyle='#1d2a4a';for(let i=0;i<3;i++)for(let j=0;j<2;j++)x.fillRect(16+i*58,16+j*86,52,80);x.strokeStyle='#8c97ad';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(24+i*19,16);x.lineTo(24+i*19,184);x.stroke()}});
   {const array=new T.Group();array.position.set(PANEL[0],GY,PANEL[1]);array.rotation.y=Math.atan2(-PANEL[0],-PANEL[1]);S.add(array);
     for(const x of [-8,8]){cyl(array,.6,9,dark,x,4.5,0,8);const p=new T.Group();p.position.set(x,13,0);p.rotation.x=.85;array.add(p);bx(p,15,.6,14,blk,0,0,0);flat(p,14.4,13.4,c,0,.33,0)}
     const n=sign('Solar panels',17);n.position.set(21,-1,2);array.add(n);
     const w=(x,y,z)=>new T.Vector3(x,y,z),R=s.c;put(S,new T.TubeGeometry(new T.CatmullRomCurve3([w(PANEL[0],GY+6,PANEL[1]),w(PANEL[0]-8,GY+.5,PANEL[1]-4),w(R.x+14,GY+.5,R.z-2),w(R.x+6.6,GY+10,R.z+1.5)]),40,.28,6),blk,0,0,0)}
   // eight faders on a strip along the front
   bx(u,12.76,1,3.3,case_,0,.5,6.8);const F8=[];for(let i=0;i<8;i++){const x=-5.43+i*1.04;bx(u,.14,.06,2.5,blk,x,1.02,6.8);const k=bx(u,.62,.55,.34,lm(i%2?0xf6c531:0xf2e8cf),x,1.3,5.75);F8.push(k)}
   faderView=(i,v)=>{F8[i].position.z=7.85-2.1*v};for(let i=0;i<8;i++)faderView(i,1)}
};
for(const [i,side] of [[3,9],[PATH.findIndex(p=>Math.hypot(p.x,p.z)>452),-10]]){const p=PATH[i],q=PATH[i+1],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz),n=sign('Vermont woods',22);n.position.set(p.x-dz/l*side,GY,p.z+dx/l*side);n.rotation.y=Math.atan2(-dx,-dz);add(n)}
for(const s of SPOTS){if(s.id==='maple'){const n=sign('Saba Maple',18);n.position.set(-30,GY,-18);n.rotation.y=-.55;add(n);continue}
 const g=new T.Group();g.position.copy(s.c);g.rotation.y=s.face;add(g);s.g=g;
 if(s.id==='pedals'){const P=window.WP.build(T);s.p=P;P.cables();P.group.scale.setScalar(5.2);P.group.position.y=.2;g.add(P.group);bx(g,26,.4,32,lm(0xb9a27c),0,0,1.5);if(document.fonts)document.fonts.load('40px "Bagel Fat One"').then(P.redraw,()=>{})}
 else if(BUILD[s.id])BUILD[s.id](s,g);
 if(s.id==='store')continue;const n=sign(s.name);n.position.set(s.id==='pedals'?-19:-19,0,-12);g.add(n)}

// ----- walking -----
let raise=false, mode=null, here=spotOf('maple'), walk=1, from=null, to=null, lookAz=0, lookEl=0, zoomK=1, lastPick=null;
const asp=()=>(box.clientWidth||400)/(box.clientHeight||700);
function goal(){const s=here,w=asp(),th=Math.tan(18*Math.PI/180);
 if(mode==='all'){const d=Math.max(230/(th*w)*.8,660),a=-.55+lookAz,e=.72+lookEl;return {p:new T.Vector3(Math.sin(a)*Math.cos(e)*d*zoomK,Math.sin(e)*d*zoomK,Math.cos(a)*Math.cos(e)*d*zoomK),t:new T.Vector3(0,-d*.06,0)}}
 const half=s.id==='store'?21:s.id==='maple'?30:s.id==='rec'?14:s.id==='pedals'?21:s.id==='santoor'?38:31, d=Math.max(half/(th*w),half*1.7/th*.6)*zoomK, t=s.c.clone();t.y+=s.id==='pedals'?5:11;
 const a=s.face+lookAz, e=Math.max(.08,Math.min(1.35,(s.id==='rec'?.75:s.id==='pedals'?.66:.45)+lookEl));
 const p=new T.Vector3(t.x+Math.sin(a)*Math.cos(e)*d,t.y+Math.sin(e)*d,t.z+Math.cos(a)*Math.cos(e)*d);t.y-=d*.05;if(raise){p.y-=d*.13;t.y-=d*.13}return {p,t}}
const arc=(a,b,u)=>{const ra=Math.hypot(a.x,a.z),rb=Math.hypot(b.x,b.z),pa=Math.atan2(a.z,a.x);let d=Math.atan2(b.z,b.x)-pa;d=Math.atan2(Math.sin(d),Math.cos(d));const r=ra+(rb-ra)*u,an=pa+d*u;return new T.Vector3(Math.cos(an)*r,a.y+(b.y-a.y)*u+Math.sin(u*Math.PI)*8,Math.sin(an)*r)};
function fieldPlace(){const w=box.clientWidth||400,h=box.clientHeight||700;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=36;cam.updateProjectionMatrix();
 if(mode==='sit'){sitPlace();return}if(mode==='roam'){roamPlace();return}if(!looking)hang();
 let g=goal();const u=walk*walk*(3-2*walk);const p=from&&walk<1?arc(from.p,g.p,u):g.p,t=from&&walk<1?from.t.clone().lerp(g.t,u):g.t;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(t);to={p:p.clone(),t:t.clone()}}
// ----- sitting down to play -----
const sit=add(new T.Group());sit.visible=false;let SIT=null;
function mapleSit(){const s={strings:[],g:sit,L:24.87,x1:12.83,x0:-12.04,y:4.72,half:5.3,maple:true};const car=[],mb=[];
 for(const p of PARTS.mono.map(mk)){const isStr=/^s\d+b$/.test(p.n);const m=new T.Mesh(p.geo,lm(isStr?0xf2f4f6:'#'+p.c,{side:T.DoubleSide}));sit.add(m);let q;if(q=/^car(\d+)$/.exec(p.n))car[+q[1]]=m;if(q=/^mb(\d+)$/.exec(p.n))mb[+q[1]]=m;
   if(q=/^s(\d+)b$/.exec(p.n)){p.geo.computeBoundingBox();const b=p.geo.boundingBox,i=+q[1],z=(b.min.z+b.max.z)/2;s.strings[i]={m,z,a:new T.Vector3(s.x0,s.y,z),b:new T.Vector3(s.x1,s.y,z),voice:'ks',g:sit}}}
 s.strings.forEach((st,i)=>{const b=mb[i].geometry.boundingBox;st.bx=(b.min.x+b.max.x)/2;st.mb=mb[i];st.car=car[i];st.home=st.bx;st.card=s.x1-s.L*RAT24[i];setBridge(st,st.card)});
 return s}
function setBridge(st,x){const r=(12.83-x)/24.87;const dx=x-st.home;st.mb.position.x=dx;st.car.position.x=dx;st.bx=x;st.f=130.8/r;st.a.x=x}
let MS=null, sitAt=null;
function setFrac(st,u){st.frac=u;st.f=st.base/u;const y=st.block.position.y;st.block.position.copy(st.b).lerp(st.a,u);st.block.position.y=y}
function sitDown(id){const s=spotOf(id);sitAt=s;sit.visible=false;
 if(id==='maple'){MS=MS||mapleSit();SIT=MS;sit.visible=true;sit.position.set(0,26,0);whole.visible=false;MONO.forEach(m=>m.g.visible=false);bm.visible=false;BD.forEach(b=>b.g.visible=false)}
 else SIT={strings:s.strings,g:s.h};
 mode='sit'}
function sitPlace(){const w=asp(),th=Math.tan(18*Math.PI/180);let t,dir,up,half,len;
 if(SIT.maple){t=new T.Vector3(.4,29,0);len=13.6;half=7;dir=new T.Vector3(0,.92,.4);up=new T.Vector3(0,0,-1)}
 else{const g=SIT.g,S0=SIT.strings;if(!S0.length){const q=sitAt.c;cam.position.set(q.x+Math.sin(sitAt.face)*50,GY+55,q.z+Math.cos(sitAt.face)*50);cam.lookAt(q.x,GY+10,q.z);return}
   g.updateMatrixWorld(true);const b=new T.Box3();S0.forEach(q=>{b.expandByPoint(q.a.clone().applyMatrix4(g.matrixWorld));b.expandByPoint(q.b.clone().applyMatrix4(g.matrixWorld))});t=b.getCenter(new T.Vector3());
   const along=S0[0].b.clone().sub(S0[0].a).transformDirection(g.matrixWorld),across=new T.Vector3(-along.z,0,along.x),L=S0[0].a.distanceTo(S0[0].b)/25.4;
   let wide=0;S0.forEach(q=>wide=Math.max(wide,Math.abs(q.a.clone().applyMatrix4(g.matrixWorld).sub(t).dot(across))));
   len=L/2+1.2;half=wide+2;dir=new T.Vector3(0,1,0).addScaledVector(across,.3);up=across.clone().negate();}
 const d=Math.max(len/(th*w),half*1.3/th)*zoomK;cam.up.copy(up);cam.position.copy(t).addScaledVector(dir.normalize(),d);cam.lookAt(t);cam.up.set(0,1,0)}
const toScreen=(st,v)=>{const r=cv.getBoundingClientRect();st.g.updateMatrixWorld(true);const q=v.clone().applyMatrix4(st.g.matrixWorld).project(cam);return [(q.x+1)/2*r.width+r.left,(1-q.y)/2*r.height+r.top]};
let ringing=[];
// tuning: a key, a scale and how long it rings, for each instrument
const TU={},SCALES=[['As built',null],['Major',[1,9/8,5/4,4/3,3/2,5/3,15/8]],['Dorian',[1,9/8,6/5,4/3,3/2,5/3,9/5]],['Phrygian',[1,16/15,6/5,4/3,3/2,8/5,9/5]],['Lydian',[1,9/8,5/4,45/32,3/2,5/3,15/8]],['Mixolydian',[1,9/8,5/4,4/3,3/2,5/3,16/9]],['Minor',[1,9/8,6/5,4/3,3/2,8/5,9/5]],['Pentatonic',[1,9/8,5/4,3/2,5/3]],['Harmonics',[1,9/8,5/4,11/8,3/2,13/8,7/4,15/8]]];
const openLen=q=>q.block?q.a.distanceTo(q.b)/25.4:SIT.maple?24.87:q.a.distanceTo(q.b)/25.4;
// make a string sound a pitch by moving its bridge (folding by octaves if the bridge cannot reach)
function sounding(q,f,fold=true){let ok=true;if(q.block){let u=q.base/f;if(!fold&&(u<.25||u>1.001)){ok=false;u=Math.max(.25,Math.min(1,u))}while(u>1.001)u/=2;while(u<.25)u*=2;setFrac(q,Math.min(1,u))}
 else if(SIT.maple){const lo=136.5,hi=558;if(!fold&&(f<lo||f>hi)){ok=false;f=Math.max(lo,Math.min(hi,f))}while(f<lo)f*=2;while(f>hi)f/=2;setBridge(q,12.83-24.87*130.8/f)}else q.f=f;return ok}
function keep(){if(SIT)SIT.strings.forEach(q=>{if(q.built==null){q.built=q.f;q.open=q.block?q.base:SIT.maple?130.8:q.f}})}
// a card from the game as steps above its lowest note. A card with more notes than strings is thinned evenly, as the game does
const cardSteps=(c,n)=>{let L=c.n.map(x=>x[0]).filter(v=>v>=0&&v<c.p-1).sort((a,b)=>a-b);if(!L.length)L=[0];if(L.length>n)L=Array.from({length:n},(_,i)=>L[Math.floor(i*L.length/n)]);return L.map(v=>2**(v/1200))};
function cardTune(t,S,order,k){const c=t.card,per=2**(c.p/1200),L=cardSteps(c,S.length),root=S[order[0]].built*k;order.forEach((i,r)=>{let f=root*L[r%L.length]*per**Math.floor(r/L.length);while(f>root*4.01)f/=per;sounding(S[i],f)})}
function applyTune(id){const t=TU[id];if(!t||!SIT)return;keep();const S=SIT.strings;if(!S.length)return;const k=2**(t.key/12);if(t.card){cardTune(t,S,S.map((q,i)=>i).sort((a,b)=>S[a].built-S[b].built),k);return}const sc=SCALES[t.sc][1],order=S.map((q,i)=>i).sort((a,b)=>S[a].built-S[b].built),root=S[order[0]].built*k;
 order.forEach((i,r)=>{let f=sc?root*sc[r%sc.length]*2**Math.floor(r/sc.length):S[i].built*k;while(sc&&f>root*4.01)f/=2;sounding(S[i],f)})}
function strike(st){const A=window.SOUND&&window.SOUND();if(A)tone(A,st.voice,st.f,sitAt&&(TU[sitAt.id]||{}).ring);st.hit=1;if(!ringing.includes(st))ringing.push(st)}
function tone(A,kind,f,ring){const c=A.ac,t=c.currentTime;ring=ring||1;
 if(kind==='ks'){A.pluck(f,.45,ring);return}if(kind==='ring'){A.pluck(f,.4,ring);A.pluck(f*1.002,.3,ring);return}if(kind==='santoor'){A.pluck(f,.35,ring);A.pluck(f*1.004,.3,ring);A.pluck(f*2,.12,ring);return}
 const P=kind==='metal'?[[1,.16,3.5],[2.01,.09,2.4],[3.9,.05,1.2],[5.4,.03,.6]]:kind==='stone'?[[1,.28,.5],[2.76,.1,.18],[5.4,.05,.09]]:[[1,.16,1.6],[2,.05,1],[3,.03,.7]];
 for(let [h,v,d] of P){d*=ring;const o=c.createOscillator(),g=c.createGain();o.type=kind==='sun'?'triangle':'sine';o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(A.out);o.start(t);o.stop(t+d+.05)}}
let drone=null;
function setDrone(v){const A=window.SOUND&&window.SOUND();if(drone){const d=drone;drone=null;d.g.gain.setTargetAtTime(0,d.c.currentTime,.12);setTimeout(()=>d.o.forEach(o=>o.stop()),700)}
 if(v&&A){const c=A.ac,g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;g.gain.value=0;g.gain.setTargetAtTime(.09,c.currentTime,.2);lp.connect(g);g.connect(A.out);const tt=(sitAt&&TU[sitAt.id])||{},fifth=!tt.card||tt.card.n.some(x=>Math.abs(x[0]-702)<9);drone={c,g,o:[98,fifth?147:98.4,196.4].map(f=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f*2**(((sitAt&&TU[sitAt.id])||{key:0}).key/12);o.connect(lp);o.start();return o})}}}
// fingers on the strings: a swipe strums every string it crosses; on the maple a bridge can be slid
const hands=new Map();
const cross=(p,q,a,b)=>{const s=(x,y,z)=>(y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0]);return s(p,q,a)*s(p,q,b)<0&&s(a,b,p)*s(a,b,q)<0};
const near=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy)};
function down(e){const x=e.clientX,y=e.clientY,h={p:[x,y],bridge:null};fitCam();
 if(SIT.maple){let bd=26;for(const st of SIT.strings){const q=toScreen(st,new T.Vector3(st.bx,4.5,st.z)),d=Math.hypot(x-q[0],y-q[1]);if(d<bd){bd=d;h.bridge=st}}}
 if(!h.bridge&&!SIT.maple){let bd=26;for(const st of SIT.strings){if(!st.block)continue;const q=toScreen(st,st.block.position),d=Math.hypot(x-q[0],y-q[1]);if(d<bd){bd=d;h.bridge=st}}}
 if(!h.bridge){let best=null,bd=18;for(const st of SIT.strings){const d=near(x,y,toScreen(st,st.a),toScreen(st,st.b));if(d<bd){bd=d;best=st}}if(best)strike(best)}
 hands.set(e.pointerId,h)}
function move_(e){const h=hands.get(e.pointerId);if(!h)return;const q=[e.clientX,e.clientY];fitCam();
 if(h.bridge&&h.bridge.block){const st=h.bridge,a=toScreen(st,st.b),b=toScreen(st,st.a),dx=b[0]-a[0],dy=b[1]-a[1];let u=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1);u=Math.max(.25,Math.min(1,u));if(Math.abs(u-st.home)<.015)u=st.home;setFrac(st,u);h.moved=true}
 else if(h.bridge){const st=h.bridge,a=toScreen(st,new T.Vector3(-12,4.5,st.z)),b=toScreen(st,new T.Vector3(12.8,4.5,st.z)),dx=b[0]-a[0],dy=b[1]-a[1];let u=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy);
   let x=-12+24.8*u;x=Math.max(-11,Math.min(7,x));if(Math.abs(x-st.card)<.35)x=st.card;setBridge(st,x);h.moved=true}
 else for(const st of SIT.strings)if(cross(h.p,q,toScreen(st,st.a),toScreen(st,st.b)))strike(st);
 h.p=q}
function up(e){const h=hands.get(e.pointerId);if(h&&h.bridge)strike(h.bridge);hands.delete(e.pointerId)}
const fitCam=()=>{fieldPlace();cam.updateMatrixWorld()};
function ringStep(dt){ringing=ringing.filter(st=>{st.hit*=Math.exp(-dt*3);if(st.glow){const on=st.hit>.03;st.m.visible=on;st.m.material.opacity=Math.min(.75,st.hit);return on}const w=Math.sin(st.hit*90)*st.hit*.22;st.m.position[st.m.rotation.z?'z':'z']=(st.z0||0)+w;const on=st.hit>.03;if(!on)st.m.position.z=st.z0||0;return on})}
function leaveSit(){hero.visible=false;H.key={};H.to=H.f=H.st=null;drawStick();tapMark.visible=false;setDrone(false);hands.clear();if(sit.visible){sit.visible=false;whole.visible=true;MONO.forEach(m=>m.g.visible=true);bm.visible=true;came=99}}
// ---------- the instruments purr: walk up to one and it breathes in and out, each in its own voice, nearer is louder ----------
// a purr is about 25 soft knocks a second, a little quicker breathing in; here each knock rings that instrument's own body
const PURRS={maple:[110,25,[[1,1,.07],[2,.8,.06],[3,.55,.045],[4,.3,.035],[6.1,.12,.025]]],nomex:[147,27,[[1,.7,.04],[2,1,.045],[3,.5,.035],[5,.2,.02]]],
 hurdy:[98,22,[[1,.8,.09],[2,.9,.09],[3,.8,.08],[4,.6,.07],[5,.5,.06],[6,.4,.05],[8,.25,.04]]],metal:[165,24,[[1,.8,.11],[2.76,.4,.1],[5.4,.16,.06]]],
 santoor:[196,28,[[1,1,.12],[2.01,.6,.1],[3.03,.35,.08],[4.1,.18,.05]]],stone:[123,18,[[1,1,.032],[2.76,.55,.02],[5.4,.2,.012]]],
 solar:[220,30,[[1,1,.028],[2,.35,.02]]],diy:[175,26,[[1,1,.03],[3,.4,.024],[5,.2,.018]]],pedals:[82,23,[[1,.6,.08],[2,1,.08],[3,.8,.07],[4,.5,.05],[5,.3,.04]]],rec:[140,20,[[1,.9,.035],[2.4,.5,.025],[4.7,.3,.012]]]};
const purrBuf={},purrOn={};
function purrLoop(c,id){if(purrBuf[id])return purrBuf[id];const [f,rate,modes]=PURRS[id],R=16000,OUT=1.75,IN=1.35,gap=.16,L=Math.round(R*(OUT+IN+2*gap)),b=c.createBuffer(1,L,R),d=b.getChannelData(0);
 const breath=(t0,len,r,amp,up)=>{for(let t=0;t<len;t+=1/(r*(.94+Math.random()*.12))){const e=Math.pow(Math.sin(Math.PI*Math.min(1,(t+.04)/len)),.7)*amp*(.8+Math.random()*.35),s=Math.round((t0+t)*R);
   for(const [h,a,dec] of modes){const w=2*Math.PI*f*h*up/R,n=Math.round(R*dec*4),k=Math.exp(-1/(R*dec)),q=2*Math.cos(w)*k,k2=k*k,up4=R*.004;let y1=0,y2=-Math.sin(w)/k*a*e;for(let i=0;i<n;i++){const y=i?q*y1-k2*y2:0;y2=i?y1:y2;y1=y;d[(s+i)%L]+=i<up4?y*i/up4:y}}}};
 breath(0,OUT,rate,1,1);breath(OUT+gap,IN,rate*1.12,.7,1.06);
 let p=0;for(const x of d)p=Math.max(p,Math.abs(x));for(let i=0;i<L;i++)d[i]=d[i]/p*.85;return purrBuf[id]=b}
function purrStep(){const A=window.AMBI&&window.AMBI(),on=A&&shown&&!document.hidden,lv={};
 if(on&&mode==='roam'){const n=blocks().filter(([s])=>PURRS[s.id]).map(([s,r])=>[s,Math.hypot(H.x-s.c.x,H.z-s.c.z)-r]).sort((a,b)=>a[1]-b[1]).slice(0,2);
   for(const [s,g] of n){const v=Math.max(0,Math.min(1,1-g/36));if(v>0)lv[s.id]=[v*v,Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(s.c.x-H.x,s.c.z-H.z)-H.a)*-.8))]}}
 else if(on&&mode==='walk'&&screen==='walk'&&PURRS[here.id])lv[here.id]=[.7,0];
 for(const id in lv)if(!purrOn[id]){const c=A.ac,s=c.createBufferSource(),lp=c.createBiquadFilter(),g=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():null;s.buffer=purrLoop(c,id);s.loop=true;lp.type='lowpass';g.gain.value=0;s.connect(lp);lp.connect(g);if(pan){g.connect(pan);pan.connect(A.out)}else g.connect(A.out);s.start(0,Math.random()*3);purrOn[id]={c,s,lp,g,pan,q:0}}
 for(const id in purrOn){const v=purrOn[id],t=v.c.currentTime,[l,p]=lv[id]||[0,0];v.g.gain.setTargetAtTime(l*.34,t,.25);v.lp.frequency.setTargetAtTime(350+l*3200,t,.25);v.s.playbackRate.setTargetAtTime(.97+l*.06,t,.4);if(v.pan&&l)v.pan.pan.setTargetAtTime(p,t,.15);
   if(l)v.q=0;else if(++v.q>12){v.s.stop();(v.pan||v.g).disconnect();delete purrOn[id]}}}
setInterval(purrStep,130);
window.FLD={T,S,get H(){return H},GY,cam,ren,mode:()=>mode,wind:()=>WI.s,step:[]};
function fieldStep(dt,t){for(const f of window.FLD.step)f(dt,t);if(mode==='roam')lavaStep(dt);roamStep(dt);airStep(dt,t);if(walk<1)walk=Math.min(1,walk+dt/2.2);ringStep(dt);
 const P=spotOf('pedals').p,W=window.WP;W.W.wind=Math.min(75,WI.s*70);W.step(dt,t);P.frame(dt,t);W.sound()}
const FD={spots:SPOTS.map(s=>[s.id,s.name]),
 walk(id,up){raise=!!up;const was=mode;leaveSit();const n=spotOf(id||'maple');from=to;mode=id?'walk':'all';here=n;lookAz=lookEl=0;zoomK=1;walk=(!from||still||was==='sit')?1:0;draw()},
 home(){leaveSit();mode=null;cam.up.set(0,1,0);draw()},
 sit(id){zoomK=1;here=spotOf(id);sitDown(id);keep();applyTune(id);draw()},
 tune(id,v){TU[id]=Object.assign(TU[id]||{key:0,sc:0,ring:1},v);if(SIT&&sitAt&&sitAt.id===id&&mode==='sit')applyTune(id);if(drone){setDrone(false);setDrone(true)}draw()},
 tuning(id){return TU[id]||{key:0,sc:0,ring:1}},
 keyName(id){const t=TU[id]||{key:0,sc:0},S=SIT&&SIT.strings||[];const f=(S.length?Math.min(...S.map(q=>q.built)):130.8*(id==='solar'||id==='diy'?2:1))*2**(t.key/12);return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][((Math.round(12*Math.log2(f/261.63))%12)+12)%12]},
 scaleName(i){return SCALES[i][0]},cardAll(card){SPOTS.forEach(s=>{if(s.id!=='store')this.tune(s.id,{card,sc:0})})},scales:()=>SCALES.length,
 strInfo(i){const q=SIT&&SIT.strings[i];if(!q)return null;const L=openLen(q);return {n:SIT.strings.length,L,len:L*q.open/q.f,f:q.f,open:q.open}},
 pluckF(f,id){const A=window.SOUND&&window.SOUND();if(A)tone(A,id==='metal'?'metal':id==='stone'?'stone':id==='santoor'?'santoor':id==='solar'||id==='diy'?'sun':'ring',f,(TU[id]||{}).ring)},
 strikeAt(i){const q=SIT&&SIT.strings[i];if(q){strike(q);draw()}},
 setLen(i,len){const q=SIT&&SIT.strings[i];if(!q)return false;const L=openLen(q),ok=sounding(q,q.open*L/len,false);strike(q);draw();return ok},
 card(){if(sitAt)TU[sitAt.id]={key:0,sc:0,ring:(TU[sitAt.id]||{}).ring||1};if(SIT&&SIT.maple)MS.strings.forEach(st=>setBridge(st,st.card));else if(SIT)SIT.strings.forEach(st=>{if(st.block)setFrac(st,st.home);else if(st.built)st.f=st.built});draw()},
 tracks(n,on){trackView(n,on)},
 fader(i,v){faderView(i,v);draw()},
 zoomBy(f){zoomK=Math.max(.45,Math.min(6,zoomK*f));draw()},
 bridge(){const st=SIT.strings.find(t=>t.block),q=toScreen(st,st.block.position);return[q[0],q[1],st.f]},
 drone(v){wheelFast=v;setDrone(v)},
 strumAll(){const S=SIT?SIT.strings:[];S.forEach((st,i)=>setTimeout(()=>strike(st),i*110))},
 wind(base){WI.base=base},
 roam(cb){zoomK=1;leaveSit();onNear=cb;near_=undefined;mode='roam';hero.visible=true;roamStep(0);draw()},
 arrow(k,v){H.key[k]=v},turnBack(){const R=Math.hypot(H.x,H.z)||1;H.x*=560/R;H.z*=560/R;H.a=H.c=Math.atan2(-H.x,-H.z);H.out=0},swing(){swing()},hit(){return lastHit},hero(){return {x:H.x,z:H.z,a:H.a,near:near_,loaded:SPOTS.filter(s=>s.ready).length}},
 note(i){const A=window.SOUND&&window.SOUND(),id=sitAt?sitAt.id:'solar',t=TU[id]||{key:0,sc:0,ring:1},sc=t.card?cardSteps(t.card,12):SCALES[t.sc][1],oct=t.card?2**(t.card.p/1200):2;if(A)tone(A,'sun',261.6*(sc?sc[i%sc.length]*oct**Math.floor(i/sc.length):1/RT[i])*2**(t.key/12),t.ring)},strings(){return SIT?SIT.strings.length:0},
 probe(){return SIT&&SIT.strings.length?{n:SIT.strings.length,f:SIT.strings.map(s=>Math.round(s.f)),hit:ringing.length,mid:SIT.strings.map(s=>toScreen(s,s.a.clone().lerp(s.b,.5))),br:SIT.maple?SIT.strings.map(s=>toScreen(s,new T.Vector3(s.bx,4.5,s.z))):null}:null}};
// ---------- the finished instruments, lifted exactly from their own pages ----------
const MODELS={nomex:1,hurdy:1,metal:1,solar:1,diy:1,santoor:1,stone:1};
const bytes=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function load(id){const s=spotOf(id);const d=JSON.parse(await new Response((await fetch('m/'+id+'.bin')).body.pipeThrough(new DecompressionStream('gzip'))).text());
 const k=1/25.4,h=new T.Group();h.scale.setScalar(k);h.position.y=-d.min[1]*k;s.g.add(h);s.h=h;
 const maps=d.tex.map(q=>{const t=new T.Texture(),im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;if(still)draw()};im.src=q.u;t.repeat.fromArray(q.r);t.offset.fromArray(q.o);t.rotation=q.rot;t.center.fromArray(q.c);t.wrapS=q.w[0];t.wrapT=q.w[1];t.flipY=q.f;t.anisotropy=8;return t});
 for(const q of d.G){const P=new Int16Array(bytes(q.p).buffer),pos=new Float32Array(P.length);for(let i=0;i<P.length;i++)pos[i]=P[i]/4;
   // the circuit pages had their own bit of rail fence: the field has none
   if((id==='solar'||id==='diy')&&q.t===19)continue;
   if((id==='solar'||id==='diy')&&q.c==='#8c877d'){const I=q.big?new Uint32Array(bytes(q.i).buffer):new Uint16Array(bytes(q.i).buffer),keep=[];for(let i=0;i<I.length;i+=3)if(Math.max(pos[I[i]*3+1],pos[I[i+1]*3+1],pos[I[i+2]*3+1])<150)keep.push(I[i],I[i+1],I[i+2]);const K=q.big?new Uint32Array(keep):new Uint16Array(keep);q.i=btoa(Array.from(new Uint8Array(K.buffer),c=>String.fromCharCode(c)).join(''))}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
   if(q.t>=0){const U=new Int16Array(bytes(q.uv).buffer),uv=new Float32Array(U.length);for(let i=0;i<U.length;i++)uv[i]=U[i]/1024;g.setAttribute('uv',new T.BufferAttribute(uv,2))}
   const ib=bytes(q.i);g.setIndex(new T.BufferAttribute(q.big?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),1));g=g.toNonIndexed();g.computeVertexNormals();
   const c=new T.Color(q.c);if(q.t<0)c.lerp(c.clone().convertLinearToSRGB(),.6);if(q.m)c.multiplyScalar(.92);
   const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,map:q.t>=0?maps[q.t]:null,side:T.DoubleSide,transparent:q.o<1||(q.t>=0&&d.tex[q.t].u.startsWith('data:image/png')),opacity:q.o,alphaTest:q.t>=0?.05:0}));m.castShadow=m.receiveShadow=true;h.add(m)}
 // the nearest set of level strings on the walking side is the one you sit at
 // a string drawn in two pieces is one string with its bridge where the pieces meet
 const P0=d.strings.map(a=>({a:new T.Vector3(a[0],a[1],a[2]),b:new T.Vector3(a[3],a[4],a[5])})).filter(q=>Math.abs(q.a.y-q.b.y)<.12*q.a.distanceTo(q.b)&&q.a.distanceTo(q.b)>25);
 for(const q of P0){q.ax=Math.abs(q.b.x-q.a.x)>Math.abs(q.b.z-q.a.z)?'x':'z';q.ox=q.ax==='x'?'z':'x';q.p=(q.a[q.ox]+q.b[q.ox])/2;if(q.a[q.ax]>q.b[q.ax]){const t=q.a;q.a=q.b;q.b=t}}
 P0.sort((a,b)=>a.ax.localeCompare(b.ax)||a.a[a.ax]-b.a[b.ax]);const L=[];
 for(const q of P0){const m=L.find(l=>l.ax===q.ax&&Math.abs(l.p-q.p)<5&&Math.abs(l.a.y-q.a.y)<12&&q.a[q.ax]<=l.b[q.ax]+4);
   if(!m)L.push(q);else if(q.b[q.ax]>m.b[q.ax]+20){if(m.split==null)m.split=q.a[q.ax];m.b=q.b}}
 for(let i=L.length-1;i>=0;i--)if(L[i].a.distanceTo(L[i].b)<=200)L.splice(i,1);
 const G={};for(const q of L){const ax=Math.abs(q.b.x-q.a.x)>Math.abs(q.b.z-q.a.z)?'x':'z',o=ax==='x'?'z':'x',mid=(q.a[o]+q.b[o])/2,key=ax+(mid>60?'+':mid<-60?'-':'0')+Math.round((q.a.y+q.b.y)/160);
   if(q.a[ax]>q.b[ax]){const t=q.a;q.a=q.b;q.b=t}q.o=mid;q.ax=ax;(G[key]||(G[key]=[])).push(q)}
 const best=Object.entries(G).filter(e=>e[1].length>=4).sort((a,b)=>(id==='hurdy'?(a[1][0].a.y>150)-(b[1][0].a.y>150):0)||(b[0].startsWith('x+')-a[0].startsWith('x+'))||b[1].length-a[1].length)[0];
 const set=(best?best[1]:L).sort((a,b)=>a.o-b.o).filter((q,i,A)=>!i||Math.abs(q.o-A[i-1].o)>3||Math.abs(q.a.y-A[i-1].a.y)>3).slice(0,24);
 if(id==='hurdy')mill(h);
 const kind={metal:'metal',santoor:'santoor',stone:'stone',hurdy:'ring',nomex:'ring'}[id]||'ks';
 set.forEach((q,i)=>{const len=q.a.distanceTo(q.b),gl=new T.Mesh(new T.CylinderGeometry(2.4,2.4,len,6),new T.MeshBasicMaterial({color:0xff9a20,transparent:true,opacity:0,depthWrite:false}));
   gl.position.copy(q.a).add(q.b).multiplyScalar(.5);gl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.b.clone().sub(q.a).normalize());gl.visible=false;h.add(gl);
   const base=kind==='stone'?110:130.8,cut=q.split!=null?(q.b[q.ax]-q.split)/(q.b[q.ax]-q.a[q.ax]):0,frac=Math.max(.25,Math.min(1,cut>.15&&cut<.97?cut:RT[i%12])),block=new T.Mesh(new T.BoxGeometry(9,16,11),lm(0xe0a526));
   if(id==='santoor'){s.strings.push({m:gl,glow:true,a:q.a,b:q.b,f:130.8/RT[i%12]*(i<12?1:2),voice:kind,g:h});return}
   block.position.copy(q.b).lerp(q.a,frac);block.position.y-=6;block.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),q.b.clone().sub(q.a).normalize());h.add(block);
   s.strings.push({m:gl,glow:true,a:q.a,b:q.b,base,frac,home:frac,block,f:base/frac,voice:kind,g:h})});
 // take out the drawn bridges under these strings, so only the sliding ones are left
 const meshes=id==='santoor'?[]:h.children.filter(m=>m.isMesh&&m.geometry.type==='BufferGeometry');
 const V=[new T.Vector3(),new T.Vector3(),new T.Vector3()],C=new T.Vector3();
 const lines=set.map(q=>{const d=q.b.clone().sub(q.a),len=d.length();return{a:q.a,d:d.divideScalar(len),len}});
 const onBridge=()=>lines.some(l=>V.every(v=>{C.copy(v).sub(l.a);const t=C.dot(l.d),u=t/l.len;if(u<.14||u>.93)return false;const y=v.y-(l.a.y+l.d.y*t),off=Math.hypot(C.x-l.d.x*t,C.z-l.d.z*t);return off<15&&y<7&&y>-52}));
 for(const m of meshes){const g=m.geometry,P=g.attributes.position,keep=[];for(let i=0;i<P.count;i+=3){V.forEach((v,j)=>v.fromBufferAttribute(P,i+j));const small=V[0].distanceTo(V[1])<34&&V[1].distanceTo(V[2])<34&&V[2].distanceTo(V[0])<34;if(!small||!onBridge())keep.push(i,i+1,i+2)}
  if(keep.length<P.count){const n=new T.BufferGeometry();for(const k of Object.keys(g.attributes)){const A=g.attributes[k],z=A.itemSize,out=new Float32Array(keep.length*z);keep.forEach((v,i)=>{for(let c=0;c<z;c++)out[i*z+c]=A.array[v*z+c]});n.setAttribute(k,new T.BufferAttribute(out,z))}m.geometry=n}}
  // the two circuit tops have sheets drawn at exactly the same height, which flickers: lift each sheet a hair
 if(id==='solar'||id==='diy'){const ms=h.children.filter(m=>m.isMesh&&m.geometry.type==='BufferGeometry'&&m.material.type==='MeshLambertMaterial');
  const flat=g=>{const a=g.attributes.position.array,out=[];let area=0;for(let i=0;i<a.length;i+=9){if(Math.max(a[i+1],a[i+4],a[i+7])-Math.min(a[i+1],a[i+4],a[i+7])<.6){out.push(i);area+=Math.abs((a[i+3]-a[i])*(a[i+8]-a[i+2])-(a[i+6]-a[i])*(a[i+5]-a[i+2]))/2}}return{out,area,g}};
  ms.map(m=>({m,...flat(m.geometry)})).sort((p,q)=>{const k=r=>r.m.material.map?(r.m.material.transparent?2:1):0;return k(p)-k(q)||q.area-p.area}).forEach((r,k)=>{const a=r.g.attributes.position.array;for(const i of r.out)for(const j of [1,4,7])a[i+j]+=k*.22;r.g.attributes.position.needsUpdate=true})}
 s.ready=true;if(still)draw()}
{const w=(x,y,z)=>new T.Vector3(x,y,z),P=spotOf('pedals').c,R=spotOf('rec').c;['#22252b','#f26b21'].forEach((col,i)=>{const pts=[w(P.x+4+i*1.4,P.y+2.4,P.z-12),w(P.x+14+i,P.y+.7,P.z-18),w(R.x+13+i,P.y+.7,R.z+3),w(R.x+9-i*2,P.y+9,R.z-2),w(R.x+5.4-i*2,R.y+10.6,R.z-4.6)];put(S,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.3,6),lm(col),0,0,0)})}
const WHEELS=[]; let wheelFast=0;
function mill(h){const larch=lm(0xd9a877),ply=lm(0xe6c79a),hub=lm(0xb4bcc2);const m=new T.Group();m.position.set(11,-130,-1620);h.add(m);
 const mbox=(w,he,d,x,y,z,p)=>{const o=new T.Mesh(new T.BoxGeometry(w,he,d),larch);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
 for(const s of [-1,1]){for(const z of [-1,1]){const o=mbox(20,738,40,s*200,350,z*135,m);o.rotation.x=-z*Math.atan2(246,700)}mbox(20,150,120,s*180,605,0,m);mbox(20,80,400,s*180,330,0,m)}for(const z of [-1,1])mbox(440,40,40,0,40,z*296,m);
 const rotor=new T.Group();rotor.position.y=330;m.add(rotor);
 const disc=(R,th,x,n,at,hr,mat)=>{const sh=new T.Shape();sh.absarc(0,0,R,0,Math.PI*2,false);for(let q=0;q<n;q++){const a=(q+.5)*2*Math.PI/n,p=new T.Path();p.absarc(Math.cos(a)*at,Math.sin(a)*at,hr,0,Math.PI*2,true);sh.holes.push(p)}const g=new T.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false,curveSegments:24});g.rotateY(Math.PI/2);const o=new T.Mesh(g,mat);o.position.x=x;o.castShadow=true;rotor.add(o)};
 disc(230,9,-109,8,135,42,larch);disc(230,9,100,8,135,42,larch);disc(125,9,251,6,75,26,larch);disc(135,3,248,6,75,26,ply);disc(135,3,260,6,75,26,ply);
 for(const [r,l,x] of [[4,624,62],[16,12,-94],[16,12,94],[16,12,269]]){const o=new T.Mesh(new T.CylinderGeometry(r,r,l,20),hub);o.rotation.z=Math.PI/2;o.position.x=x;rotor.add(o)}
 for(let i=0;i<8;i++){const g=new T.Group();g.rotation.x=i*Math.PI/4;rotor.add(g);mbox(300,120,9,0,220,0,g)}
 const a=[0,191],b=[-1620,200],R1=28.5,R2=125,dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy),th=Math.atan2(dy,dz),be=Math.acos((R1-R2)/L),P=[];
 for(let i=0;i<=24;i++){const f=th+be+(Math.PI*2-2*be)*i/24;P.push(new T.Vector3(266.5,a[1]+Math.sin(f)*R1,a[0]+Math.cos(f)*R1))}for(let i=0;i<=24;i++){const f=th-be+2*be*i/24;P.push(new T.Vector3(266.5,b[1]+Math.sin(f)*R2,b[0]+Math.cos(f)*R2))}
 const cp=new T.CurvePath();for(let i=0;i<P.length;i++)cp.add(new T.LineCurve3(P[i],P[(i+1)%P.length]));h.add(new T.Mesh(new T.TubeGeometry(cp,300,4,6,false),lm(0xe07b28)));
 const shaft=new T.Mesh(new T.CylinderGeometry(8,8,330,12),hub);shaft.rotation.z=Math.PI/2;shaft.position.set(150,191,0);h.add(shaft);WHEELS.push(rotor)}
const loading=Promise.all([Object.keys(MODELS).reduce((p,id)=>p.then(()=>load(id)).catch(e=>console.warn(id,e)),Promise.resolve())]);
// ---------- the little monochord character and its monochord ----------
const hero=add(new T.Group()), H={x:0,z:52,a:Math.PI,swing:0,step:0,key:{}};hero.visible=false;
const body=new T.Group();hero.add(body);hero.scale.setScalar(1.45);
const orbb=(p,r,c,x,y,z,sx,sy,sz)=>{const m=put(p,new T.SphereGeometry(r,20,16),lm(c),x,y,z);m.scale.set(sx||1,sy||1,sz||1);return m};
// Colours are Munsell notations turned into screen colour. 5P 4/10 sits opposite the meadow's 5GY 6/6 (Albers: a colour is read against its ground);
// the strongest colour, 5R 5/12, gets the smallest area. Shapes: Munsell's colour sphere for a head, Albers' nested squares for a body.
const P4=0x7c4c92,P6=0xa886bd,P2=0x4e305a,Y8=0xddc876,R5=0xd04c50,SK=0xe2c498;
const slab=(p,w,h,d,c,x,y,z)=>bx(p,w,h,d,lm(c),x,y,z);
slab(body,4.6,1.9,4.6,P2,0,3.5,0);slab(body,4.2,2,4.2,P4,0,5.4,0);slab(body,3.8,1.9,3.8,P6,0,7.3,0);
slab(body,3.2,3.2,.2,P2,0,5,2.35);slab(body,2.2,2.2,.2,P4,0,4.7,2.48);slab(body,1.2,1.2,.2,Y8,0,4.4,2.6);
{ // the head: ten hues around, light above, dark below
 [0xc4827e,0xc0875e,0xa89244,0x879c4f,0x54a27f,0x3fa29a,0x4a9eb4,0x7a95bc,0xa38ab3,0xbd8397].forEach((c,i)=>{const m=new T.Mesh(new T.SphereGeometry(2.7,6,8,i*Math.PI/5,Math.PI/5,Math.PI*.3,Math.PI*.4),lm(c));m.position.y=11;m.castShadow=true;body.add(m)});
 for(const [from,len,c] of [[0,Math.PI*.3,0xe3e3e3],[Math.PI*.7,Math.PI*.3,0x313131]]){const m=new T.Mesh(new T.SphereGeometry(2.7,30,8,0,Math.PI*2,from,len),lm(c));m.position.y=11;m.castShadow=true;body.add(m)}
 for(const x of [-.95,.95]){orbb(body,.62,0xffffff,x,11.2,2.45);orbb(body,.34,0x111111,x,11.2,2.98)}
}
for(const x of [-2.6,2.6])orbb(body,.7,SK,x,5.6,.4);
const feet=[-1.2,1.2].map(x=>{const f=new T.Group();f.position.set(x,2.6,0);body.add(f);cyl(f,.45,2.2,lm(P2),0,-1.1,0,8);orbb(f,.8,0x313131,0,-2.1,.35,1,.7,1.4);return f});
// the monochord rides across the back, on a strap over the shoulder
const mono=new T.Group();mono.position.set(0,6.8,-3.2);mono.rotation.set(0,0,-.72);body.add(mono);
{ const wood=lm(Y8),dark=lm(0x5a3a22);bx(mono,2.3,14,1.1,wood,0,0,0);bx(mono,2.3,.5,1.2,dark,0,7.2,0);bx(mono,2.3,.5,1.2,dark,0,-7.2,0);
 bx(mono,1.7,.45,.7,dark,0,5.9,-.8);bx(mono,1.7,.45,.7,dark,0,-5.9,-.8);cyl(mono,.09,12.6,lm(0xf4f6f8),0,0,-1.2,6);bx(mono,1,.7,.65,lm(R5),0,-1.4,-.83);
 orbb(mono,.45,0xc9a35a,0,7.8,0)}
{ const strap=(z)=>{const m=bx(body,.55,7.4,.3,lm(R5),0,5.9,z);m.rotation.z=-.72};strap(2.75);strap(-2.45)}
// the character changes colour like a lava lamp: a new hue wells up from the feet to the head, slowly. Sometimes one colour stays for a minute or two
const LV=[];body.traverse(m=>{for(let p=m;p&&p!==body;p=p.parent)if(p===mono)return;if(!m.isMesh||!m.material.color)return;const h=m.material.color.getHSL({});if(h.s>.07)LV.push({c:m.material.color,h,y:Math.max(0,Math.min(1,(m.position.y-1)/11))})});
let lvA=0,lvB=.18,lvT=0,lvD=30,lvHold=0,lvC=0;
function lavaStep(dt){dt*=window.LAVA||1;lvC+=dt;if(lvHold>0){lvHold-=dt;return}lvT+=dt/lvD;if(lvT>=1){lvA=lvB%1;lvT=0;lvB=lvA+(.12+Math.random()*.26)*(Math.random()<.7?1:-1);lvD=26+Math.random()*24;lvHold=Math.random()<.4?60+Math.random()*60:0}
 for(const p of LV){const k=Math.max(0,Math.min(1,p.y+.16*Math.sin(lvC*.4+p.y*5))),u=ease(lvT*1.9-.9*k),h=((p.h.h+lvA+(lvB-lvA)*u)%1+1)%1;p.c.setHSL(h,p.h.s,p.h.l)}}
const blocks=()=>[[{id:'sun',c:{x:PANEL[0],z:PANEL[1]}},16]].concat(SPOTS.map(s=>[s,s.id==='maple'?30:s.id==='pedals'?17:s.id==='rec'?15:s.id==='store'?19:s.id==='santoor'?36:27]));
let near_=null,onNear=null;
// tap the field and the character walks there; hold a finger down and it keeps following. Arrow keys still work on a computer
function aim(){const q=H.f,r=cv.getBoundingClientRect(),v=new T.Vector3((q[0]-r.left)/r.width*2-1,1-(q[1]-r.top)/r.height*2,.5).unproject(cam).sub(cam.position).normalize(),k=v.y<-.02?Math.min(300,(GY-cam.position.y)/v.y):300;
 let x=cam.position.x+v.x*k,z=cam.position.z+v.z*k;for(const [s,b] of blocks()){const dx=x-s.c.x,dz=z-s.c.z,d=Math.hypot(dx,dz);if(d<b+3){const a=Math.atan2(H.x-s.c.x,H.z-s.c.z);x=s.c.x+Math.sin(a)*(b+3);z=s.c.z+Math.cos(a)*(b+3)}}H.to=[x,z];H.best=1e9;H.wait=0}
function toStep(dt){if(H.f)aim();const dx=H.to[0]-H.x,dz=H.to[1]-H.z,d=Math.hypot(dx,dz);if(d<H.best-.3){H.best=d;H.wait=0}else H.wait+=dt;if(d<2||H.wait>1.5){if(!H.f)H.to=null;return 0}
 let q=Math.atan2(dx,dz)-H.a;q=Math.atan2(Math.sin(q),Math.cos(q));H.a+=Math.max(-dt*3,Math.min(dt*3,q));return Math.max(0,Math.cos(q))}
// made for a thumb: slide anywhere and a little stick appears under it; tap a spot to go there; tap the character to strike
const thumbPad=document.createElement('div');thumbPad.id='stick';thumbPad.innerHTML='<i></i>';thumbPad.setAttribute('aria-hidden','true');box.appendChild(thumbPad);
const tapMark=add(new T.Mesh(new T.RingGeometry(2,2.9,36),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide})));tapMark.rotation.x=-Math.PI/2;tapMark.visible=false;
function drawStick(){const s=H.st,on=!!(s&&s.on);thumbPad.style.display=on?'block':'none';if(on){const r=box.getBoundingClientRect();thumbPad.style.transform=`translate(${s.x-r.left-60}px,${s.y-r.top-60}px)`;thumbPad.firstChild.style.transform=`translate(${s.dx}px,${s.dy}px)`}}
cv.addEventListener('pointerdown',e=>{if(mode!=='roam')return;if(fing.size>1){H.st=H.to=null;drawStick();return}H.st={x:e.clientX,y:e.clientY,dx:0,dy:0,on:false}});
cv.addEventListener('pointermove',e=>{const s=H.st;if(!s||mode!=='roam'||fing.size!==1)return;let dx=e.clientX-s.x,dy=e.clientY-s.y,d=Math.hypot(dx,dy);if(!s.on){if(d<12)return;s.on=true;H.to=null;H.walked=1;const k=document.querySelector('.keys');if(k)k.style.visibility='hidden'}
 if(d>52){const q=1-52/d;s.x+=dx*q;s.y+=dy*q;dx-=dx*q;dy-=dy*q}s.dx=dx;s.dy=dy;drawStick()});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{const s=H.st;if(!s)return;H.st=null;drawStick();if(s.on||n==='pointercancel'||mode!=='roam')return;
 const r=cv.getBoundingClientRect(),q=new T.Vector3(H.x,GY+9,H.z).project(cam);if(Math.hypot(s.x-r.left-(q.x+1)/2*r.width,s.y-r.top-(1-q.y)/2*r.height)<44){H.to=null;swing();return}
 H.f=[s.x,s.y];aim();H.f=null});
const angWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function roamStep(dt){if(mode!=='roam')return;const k=H.key,turn=(k.left?1:0)-(k.right?1:0);let go=(k.up?1:0)-(k.down?.6:0),fol=8;if(H.c==null)H.c=H.a;if(turn||go)H.to=null;
 else if(H.st&&H.st.on){const s=H.st,m=Math.min(1,Math.hypot(s.dx,s.dy)/44),an=Math.atan2(s.dx,-s.dy),q=angWrap(H.c-an-H.a);H.a+=Math.max(-dt*8,Math.min(dt*8,q));go=Math.max(0,Math.cos(q))*m*1.5;fol=Math.abs(an)<2.3?1.5*m:0}
 else if(H.to){go=toStep(dt);if(H.to&&Math.hypot(H.to[0]-H.x,H.to[1]-H.z)>30)go*=1.6;fol=2.6}
 H.c+=H.spin?H.spin*dt*(H.calm?0:.2):angWrap(H.a-H.c)*Math.min(1,dt*(H.ease>0?Math.min(fol,2.2):fol));tapMark.visible=!!H.to;if(H.to){tapMark.position.set(H.to[0],GY+.4,H.to[1]);tapMark.scale.setScalar(1+Math.sin(performance.now()/180)*.12)}
 H.a+=(H.spin||turn*2.2)*dt;H.ease=Math.max(0,(H.ease||0)-dt);H.far=go>0?Math.min(1,(H.far||0)+dt*.45):0;if(go){H.step+=dt*(10+3*H.far);go*=1+.75*H.far*H.far;H.x+=Math.sin(H.a)*go*dt*30;H.z+=Math.cos(H.a)*go*dt*30}
 for(const [s,r] of blocks()){const dx=H.x-s.c.x,dz=H.z-s.c.z,d=Math.hypot(dx,dz);if(d<r&&d>.01){H.x=s.c.x+dx/d*r;H.z=s.c.z+dz/d*r}}
 const R=Math.hypot(H.x,H.z);if(R>660){H.x*=660/R;H.z*=660/R}if(R>600){if(!H.out){H.out=1;H.to=H.st=null;H.key={};drawStick();if(window.LEAVE)window.LEAVE()}}else if(R<575)H.out=0;
 const n=blocks().map(([s,r])=>[s.id,Math.hypot(H.x-s.c.x,H.z-s.c.z)-r]).sort((a,b)=>a[1]-b[1])[0],id=n[1]<11&&n[0]!=='sun'?n[0]:null;
 if(id!==near_){near_=id;if(onNear)onNear(id)}
 hero.position.set(H.x,GY,H.z);hero.rotation.y=H.a;body.position.y=go?Math.abs(Math.sin(H.step))*.5:0;feet.forEach((f,i)=>f.rotation.x=go?Math.sin(H.step+i*Math.PI)*.6:0);
 H.swing=Math.max(0,H.swing-dt*2.4);const sw=Math.sin((1-H.swing)*Math.PI)*(H.swing>0?1:0);mono.position.set(0,6.8-sw*1.5,-3.2+sw*9);mono.rotation.set(sw*1.35,0,-.72*(1-sw));ripT=Math.min(1,ripT+dt*1.8);ripple.scale.setScalar(1+ripT*7);ripple.material.opacity=(1-ripT)*.9}
function roamPlace(){const w=asp(),far=w<1?1.75:1,ca=H.c==null?H.a:H.c,f=new T.Vector3(Math.sin(ca),0,Math.cos(ca)),p=new T.Vector3(H.x,GY,H.z);
 const t=p.clone().addScaledVector(f,10);t.y=GY+1;t.lerp(new T.Vector3(0,GY,0),Math.max(0,Math.min(1,(zoomK-1.5)/3.5)));cam.up.set(0,1,0);cam.position.copy(t).addScaledVector(f,-62*far*zoomK);cam.position.y=GY+43*far*zoomK;cam.lookAt(t);CUT.value=cam.position.distanceTo(p)*.82}
addEventListener('keydown',e=>{const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(k&&mode==='roam'){H.key[k]=true;e.preventDefault()}if(e.key===' '&&mode==='roam'){if(!e.repeat)swing();e.preventDefault()}});
addEventListener('keyup',e=>{const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(k)H.key[k]=false});
addEventListener('blur',()=>H.key={});
let note=0,lastHit='';
// tapping things with the monochord: each thing answers in its own voice
const ripple=add(new T.Mesh(new T.RingGeometry(.8,1.15,32),new T.MeshBasicMaterial({color:0xfff4c2,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})));ripple.rotation.x=-Math.PI/2;let ripT=1;
let noiseBuf=null;
function hiss(A,type,f0,f1,d,v){const c=A.ac,t=c.currentTime;if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const q=noiseBuf.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1}
 const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf;bp.type=type;bp.Q.value=1.4;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(bp).connect(g).connect(A.out);s.start(t);s.stop(t+d+.05)}
function knock(A,list,f){const c=A.ac,t=c.currentTime;for(const [h,v,d] of list){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(A.out);o.start(t);o.stop(t+d+.05)}}
function whatIsThere(){const x=H.x+Math.sin(H.a)*8,z=H.z+Math.cos(H.a)*8;let best=null,bd=7;
 STUMP.forEach(p=>{const d=Math.hypot(x-p[0],z-p[2])-3;if(d<bd){bd=d;best={k:'wood',x:p[0],z:p[2],n:1}}});
 ROCKS.forEach((p,i)=>{const d=Math.hypot(x-p[0],z-p[1])-1.5;if(d<bd){bd=d;best={k:'stone',x:p[0],z:p[1],n:i}}});
 if(best)return best;
 for(const [s,r] of blocks())if(s.id!=='sun'&&Math.hypot(H.x-s.c.x,H.z-s.c.z)-r<12)return {k:'play',id:s.id,x,z};
 if(RIVER.some(p=>Math.hypot(x-p.x,z-p.z)<9||Math.hypot(H.x-p.x,H.z-p.z)<9))return {k:'water',x,z};
 return {k:'grass',x,z}}
function swing(){H.swing=1;const h=whatIsThere();lastHit=h.id||h.k;ripple.position.set(h.x,GY+1.2,h.z);ripT=0;const A=window.SOUND&&window.SOUND();if(!A)return;const deg=[0,2,4,5,7,9,11][note++%7];
 if(h.k==='wood')knock(A,[[1,.4,.16],[2.3,.18,.07],[3.9,.08,.04]],170+(note%3)*30);
 else if(h.k==='stone')knock(A,[[1,.26,.4],[2.76,.1,.18],[5.4,.05,.08]],520/RT[[0,2,4,7,9][h.n%5]]);
 else if(h.k==='water'){hiss(A,'bandpass',1800,350,.45,.5);knock(A,[[1,.12,.14]],300+Math.random()*250)}
 else if(h.k==='grass')hiss(A,'highpass',2500,5000,.22,.12);
 else{const kind=h.id==='metal'?'metal':h.id==='stone'?'stone':h.id==='santoor'?'santoor':h.id==='solar'||h.id==='diy'?'sun':h.id==='store'?null:h.id==='pedals'||h.id==='rec'?'click':'ring';
   if(kind===null)knock(A,[[1,.4,.16],[2.3,.18,.07]],220);else if(kind==='click'){knock(A,[[1,.3,.06]],900);knock(A,[[1,.25,.25]],130.8/RT[deg])}else{const t=TU[h.id]||{key:0,sc:0,ring:1},sc=SCALES[t.sc][1];for(const n of [0,2,4])tone(A,kind,(kind==='stone'?110:kind==='sun'?261.6:130.8)*(sc?sc[n%sc.length]:[1,5/4,3/2][n/2])*2**(t.key/12),t.ring)}}}
// snippets of music drifting through the air: a few, quiet, far apart. All made up here.
const AIR=(()=>{const col=['#ffd34d','#7fd8ff','#ff9ec4','#b8f27c'];const note=c=>tex(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=7;for(const [x,y] of [[34,96],[88,84]]){g.beginPath();g.ellipse(x,y,17,12,-.4,0,7);g.fill();g.beginPath();g.moveTo(x+15,y-3);g.lineTo(x+15,y-64);g.stroke()}g.lineWidth=13;g.beginPath();g.moveTo(49,31);g.lineTo(103,19);g.stroke()});
 return col.map((c,i)=>{const g=add(new T.Group()),m=[];for(let k=0;k<3;k++){const s=new T.Sprite(new T.SpriteMaterial({map:note(c),transparent:true,depthWrite:false,opacity:.75-k*.22}));s.scale.setScalar(5-k*1.2);g.add(s);m.push(s)}return {g,m,a:i*1.7,r:55+i*27,y:22+i*5,sp:(i%2?-1:1)*(.045+.008*i),lit:0}})})();
const q=c=>261.63*2**(c/1200);   // pitches in cents above middle C
const SNIPS=[ // [cents, start in seconds]
 [[0,0],[350,.4],[700,.8],[1050,1.3],[850,1.9],[350,2.6]],                       // quarter tones
 [[0,0],[204,0],[386,0],[702,.02],[200,1.1],[404,1.1],[586,1.12],[902,1.14],[400,2.3],[604,2.3],[786,2.32],[1102,2.34]], // parallel chords sliding by whole tones
 [[969,0],[702,.5],[551,1],[386,1.5],[231,2.1],[0,2.8]],                          // harmonics 7, 11 and 13 falling
 [[0,0],[400,.22],[800,.44],[1200,.66],[1600,.88],[1400,1.3],[1000,1.75],[600,2.3]]]; // whole-tone wash
let airOn=true,airNext=4,airI=0;
function airPlay(i){const A=window.AMBI&&window.AMBI();if(!A)return;const c=A.ac,t0=c.currentTime+.03;AIR[i].lit=1;
 for(const [cents,at] of SNIPS[i])for(const [h,v] of [[1,.05],[2,.012]]){const o=c.createOscillator(),g=c.createGain(),t=t0+at;o.type='sine';o.frequency.value=q(cents)*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.exponentialRampToValueAtTime(.0004,t+2.4);o.connect(g);g.connect(A.out);o.start(t);o.stop(t+2.5)}}
function airStep(dt,t){const show=airOn&&mode!=='sit';AIR.forEach((n,i)=>{n.g.visible=show;const a=n.a+t*n.sp;n.m.forEach((s,k)=>{const b=a-k*.05*Math.sign(n.sp);s.position.set(Math.cos(b)*n.r,GY+n.y+Math.sin(t*.8+i*2+k*.7)*3,Math.sin(b)*n.r)});n.lit=Math.max(0,n.lit-dt*.4);n.m[0].scale.setScalar(5*(1+n.lit*.8))});
 if(!show||(window.RECORDING&&window.RECORDING())){airNext=Math.max(airNext,5);return}airNext-=dt;if(airNext<=0&&window.AMBI&&window.AMBI()){airPlay(airI++%4);airNext=11+Math.random()*9}}
window.FILM={WD,CUT,T,S,cam,ren,GY,H,hero,body,mono,blocks,RIVER,PATH,CLEAR,lam,mode:()=>mode};
window.FIELD={...FD,air(v){if(v!=null){airOn=v;draw()}return airOn},airPlay(i){airPlay(i)},windy(v,cb){if(!v){VS.forEach(st=>{if(st.home){st.home.add(st.m);st.home=null}});HS=[];windy=false;onWind=null;WI.blow=false;this.look(false);return}
   windy=true;onWind=cb;looking=true;this.look(true,()=>{});openBox();draw()},
 blow(v){WI.blow=v},level(n){WI.level=n},look(v,cb){looking=v;if(cb)onPick=cb;X.visible=v;whole.visible=!v;MONO.forEach(m=>{m.g.visible=!v;m.peg.forEach(p=>p.visible=false)});bm.visible=!v;BD.forEach(b=>b.g.visible=!v&&b.state!=='away');
   if(v){want=0;if(!windy)build('all')}else came=99;draw()},
 view(k){want=0;build(k);draw()},apart(v){want=v?1:0;if(still){ap=want;move()}frame();draw()},zoom(f){orb.d=Math.max(12,Math.min(420,orb.d*f));draw()},
 end(){ap=want;move();for(let i=0;i<60;i++)windStep(.05,7+i*.05);draw()},tap(x,y){pick(x,y);draw()},show(v){shown=v;box.hidden=!v;if(v)draw()},resize(){draw()},
 // for checking a still frame
 settle(){came=99;for(let i=0;i<260;i++){BD.forEach(b=>birdStep(b,.05));BF.forEach(f=>flyStep(f,.05,i*.05))}draw()}};
})();
