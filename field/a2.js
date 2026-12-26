
// ---- butterflies and birds. They wander in, light on a canon and pluck its strings; a bird may sing, and leaves its song as a card
// Every pitch is in hertz, as published. m = landmarks [name, Hz] in the order they are sung; s = the song: [start s, length s, Hz, Hz at the end, kind, pulses a second]
// lv 3: the notes themselves were measured. lv 2: some were. lv 1: only the range was, so the tune inside it is drawn by us
const gurgle=(n,t,d,lo,hi,seed)=>Array.from({length:n},(_,i)=>{seed=(seed*16807)%2147483647;const a=seed/2147483647;seed=(seed*16807)%2147483647;const b=seed/2147483647,f=lo*Math.pow(hi/lo,a);return [t+i*d,d*.8,Math.round(f),Math.round(Math.min(hi,Math.max(lo,f*(.8+b*.45))))]});
const BIRDSONG=window.BIRDSONG=[
 {id:'thrush',t:'Hermit thrush',l:'Catharus guttatus',c:['#8a5f3c','#efe6d4','#7a5232'],lv:3,m:[['3rd',1800,'3'],['4th',2400,'4'],['5th',3000,'5'],['6th',3600,'6']],
  s:[[0,.5,1800,1800],[.6,.1,2400,2400],[.72,.1,3000,3000],[.84,.1,3600,3600],[.96,.1,2400,2400],[1.08,.1,3000,3000],[1.2,.1,1800,1800],[1.32,.12,3600,3600]],
  a:'54 of 71 songs tested fit the overtone series by both methods. The paper’s own example uses overtones 3, 4, 5 and 6.',d:'The order of the notes, and 600 Hz as the root. Real roots ran from 180 to 720.',src:[['Doolittle, Gingras, Endres and Fitch, PNAS, 2014','https://pmc.ncbi.nlm.nih.gov/articles/PMC4246323']]},
 {id:'chickadee',t:'Black-capped chickadee',l:'Poecile atricapillus',c:['#8d9096','#f2ead8','#17171a'],lv:3,m:[['fee',3814],['fee, end',3609],['bee',3183]],
  s:[[0,.4,3814,3609],[.45,.4,3183,3183]],
  a:'Average of 132 birds. Fee slides down by 1.056. Then bee is 1.134 lower, give or take 0.018 from bird to bird.',d:'Note lengths, read from one recording.',src:[['Weisman and others, The Condor, 1990','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=12373&context=condor'],['Recording: BirdNET example file, measured by us at 1.16','https://github.com/birdnet-team/BirdNET-Analyzer']]},
 {id:'whitethroat',t:'White-throated sparrow',l:'Zonotrichia albicollis',c:['#7d5b3c','#cfcac0','#f4f1e8'],lv:3,m:[['first',3227],['the rest',4090]],
  s:[[0,.67,3227,3227],[.75,.57,4090,4090],[1.4,.4,4090,4090],...[0,1].flatMap(k=>[0,1,2].map(i=>[1.88+k*.47+i*.137,.12,4090,4090]))],
  a:'Average pitches of the rising song. In an older study, 444 of 711 birds sang the rising kind. Lengths are averages too.',d:'Two triplets at the end. Birds sing from none to seven.',src:[['Swarthmore study of song in both morphs, 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC5773301'],['Borror and Gunn, The Auk, 1965','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=18401&context=auk']]},
 {id:'dove',t:'Mourning dove',l:'Zenaida macroura',c:['#b39c86','#d2bba6','#bfa893'],lv:2,m:[['start',438],['peak',723],['coo',550]],
  s:[[0,.3,438,723],[.3,.35,723,550],[1,.5,550,550],[1.85,.5,550,550],[2.7,.5,550,550]],
  a:'The shape: a glide from below, up over, then down to three coos on one pitch. Lowest and highest pitch, from ten songs.',d:'Note lengths. The 550 comes from one bird.',src:[['Craig, The Auk, 1911','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=6499&context=auk'],['Birdfact, quoting Baptista and others, The Auk, 1983','https://www.birdfact.com/articles/mourning-dove-sounds']]},
 {id:'redwing',t:'Red-winged blackbird',l:'Agelaius phoeniceus',c:['#16161a','#16161a','#16161a','#d3271f'],lv:2,m:[['lowest',1550],['strongest',2900],['trill top',5000]],
  s:[[0,.09,1650,1550],[.13,.1,2300,2000],[.27,.7,2900,2900,'t',50]],
  a:'Song length, 0.97 s. Lowest and strongest pitch, from 69 males. Trills near Ithaca pulse 40 to 107 times a second.',d:'The two short notes before the trill.',src:[['Ríos-Chelén and others, 2015','https://escholarship.org/content/qt249663w0/qt249663w0.pdf'],['Hanna and others, 2011','http://www.cs.mun.ca/~dwilson/download/hanna-et-al-2011.pdf'],['Trill pulses, Animal Behaviour, 1983','https://www.sciencedirect.com/science/article/abs/pii/S0003347283800190']]},
 {id:'meadowlark',t:'Eastern meadowlark',l:'Sturnella magna',c:['#8b6d44','#f2c92f','#6b4f30'],lv:2,m:[['middle',4492],['top',5660],['last',3632]],
  s:[[0,.3,4492,4300],[.34,.35,5660,4900],[.73,.3,4700,4200],[1.07,.45,4100,3632]],
  a:'Average top, middle and low pitch, from six males. Three to five slurred whistles that fall, with the lowest at the end.',d:'The path between those pitches.',src:[['Effect of Sympatry on Meadowlark Vocalizations, The Condor','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=10884&context=condor'],['Lilian’s and Eastern meadowlarks, 2021 (lowest pitch comes last)','https://academic.oup.com/auk/article/138/2/ukab004/6249548'],['Cornell Lab, All About Birds','https://www.allaboutbirds.org/guide/Eastern_Meadowlark/sounds']]},
 {id:'song',t:'Song sparrow',l:'Melospiza melodia',c:['#7b5737','#e6dac4','#6a4a2f'],lv:1,m:[['lowest',2114],['middle',4700],['highest',7828]],
  s:[[0,.12,4700,4400],[.28,.12,4700,4400],[.56,.12,4700,4400],[.82,.45,4700,4700,'t',80],[1.36,.12,2114,2300],[1.52,.12,3300,2900],...Array.from({length:9},(_,i)=>[1.75+i*.09,.07,7828,5200])],
  a:'Lowest and highest pitch. The plan: a few spaced notes, then a buzz or trill, in 2 to 4 seconds. Each male has about 8 songs.',d:'The tune. No two males sing alike.',src:[['Smithsonian study of city and country birds','https://repository.si.edu/server/api/core/bitstreams/0d433f93-649d-4877-87fb-dfc669300b65/content'],['Brand, The Auk, 1938 (middle pitch)','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=14371&context=auk'],['Peters and others, The Auk, 2000','http://www.nowickilab.org/papers/PSBN00a.pdf'],['Cornell Lab, All About Birds','https://www.allaboutbirds.org/guide/Song_sparrow/sounds']]},
 {id:'bobolink',t:'Bobolink',l:'Dolichonyx oryzivorus',c:['#1b1a1c','#1b1a1c','#ead27a'],lv:1,m:[['lowest',1150],['middle',3000],['highest',7450]],
  s:[[0,.09,1150,1200],[.16,.09,1150,1200],[.32,.08,3000,3300],[.5,.09,2400,2100],[.64,.09,2100,2400],[.8,.5,3600,2700],...gurgle(24,1.38,.088,1150,7450,77)],
  a:'Lowest and highest pitch. 25 to 50 notes, about 3.5 seconds. One long whistle in the middle, then a fast gurgle.',d:'The tune. The gurgle notes are made up inside the real range.',src:[['Bobolink species account','https://www.academia.edu/47712646/Bobolink_Dolichonyx_oryzivorus_'],['Wittenberger, The Condor, 1983','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=11624&context=condor'],['Brand, The Auk, 1938 (middle pitch)','https://digitalcommons.usf.edu/cgi/viewcontent.cgi?article=14371&context=auk']]}];
const LV=window.BIRDLV={3:'Notes measured',2:'Partly measured',1:'Range measured'};
// the numbers on a card all come from the hertz above, worked out here
const birdNotes=window.birdNotes=b=>{const lo=Math.min(...b.m.map(x=>x[1]));return b.m.map(([n,f])=>{const c=1200*Math.log2(f/lo),md=69+12*Math.log2(f/440),k=Math.round(md),r=f/lo;let best=null;
  for(let q=1;q<=20;q++)for(const p of [Math.floor(r*q),Math.ceil(r*q)]){const e=1200*Math.log2(r/(p/q));if(Math.abs(e)<=10&&(!best||p*q<best[0]*best[1]))best=[p,q,e]}
  return {n,f,c,r,k,off:Math.round((md-k)*100),name:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][k%12]+(Math.floor(k/12)-1),near:best}})};
// the bird as a tuning: its landmarks folded into one octave above the lowest
window.birdTuning=b=>{const L=birdNotes(b).map((x,i)=>({c:Math.round((x.c%1200)*100)/100,r:b.m[i][2]?x.near[0]+'/'+x.near[1]:'',n:x.n})).sort((a,b)=>a.c-b.c),o=[];L.forEach(x=>{if(!o.length||(x.c-o[o.length-1][0]>1&&x.c<1199))o.push([x.c,x.r,x.n])});return o};
let birdOut=[];
function birdSing(b,slow){const k=slow?4:1;let end=0;b.s.forEach(e=>end=Math.max(end,(e[0]+e[1])*k));if(!ac||ac.state!=='running')return end;birdOut.forEach(o=>{try{o.stop()}catch(e){}});birdOut=[];const T0=ac.currentTime+.05;
  b.s.forEach(([at,d,f0,f1,kind,rate])=>{const t=T0+at*k,D=d*k,O=ac.createOscillator(),G=ac.createGain(),at0=Math.min(.02*k,D*.25);O.frequency.setValueAtTime(f0/k,t);if(f1!==f0)O.frequency.exponentialRampToValueAtTime(f1/k,t+D);
    let out=O;if(kind==='t'){const L=ac.createOscillator(),A=ac.createGain(),F=ac.createGain(),V=ac.createGain();L.frequency.value=rate/k;V.gain.value=.5;A.gain.value=.5;F.gain.value=f0/k*.16;L.connect(A);A.connect(V.gain);L.connect(F);F.connect(O.frequency);O.connect(V);out=V;L.start(t);L.stop(t+D+.05);birdOut.push(L)}
    G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(.11,t+at0);G.gain.setValueAtTime(.11,t+D-at0);G.gain.linearRampToValueAtTime(0,t+D);out.connect(G);G.connect(bus);const q=ac.createGain();q.gain.value=.5;G.connect(q);q.connect(sympIn);O.start(t);O.stop(t+D+.05);birdOut.push(O)});return end}

const SHORT=[
 ['This is home. Every other note is measured from it.',[['Open string',[400]]]],
 ['Half the string is the same note, higher. Two thirds of it is the first new note.',[['Octave',[400,200]],['Fifth',[400,266.7]]]],
 ['Two middles live inside the octave: the fourth and the fifth. The step between them is one tone.',[['Fourth, fifth, octave',[400,300,266.7,200]]]],
 ['Cut the string into 2, 3, 4, 5 parts and on. Hear the steps shrink.',[['Divide it, 2 to 12',[200,266.7,300,320,333.3,342.9,350,355.6,360,363.6,366.7]]]],
 ['Four strings, a fourth apart. The two inside move, and the mood changes.',[['Enharmonic',[400,385.7,375,300]],['Chromatic',[400,385.7,355.6,300]],['Diatonic',[400,385.7,337.5,300]]]],
 ['Two groups of four strings, one tone apart, make a whole scale.',[['The scale',[400,379.7,337.5,300,266.7,253.1,225,200]]]],
 ['Every scale has a twin. Read the numbers the other way and it turns upside down.',[['Up: bright',[400,355.6,320,290.9,266.7,228.6]],['Down: dark',[400,350,300,275,250,225]]]],
 ['Six whole tones should make an octave. They go a hair too far.',[['Six tones',[400,355.6,316,280.9,249.7,222,197.3]],['Compare the end',[197.3,200]]]],
 ['The rim of the board is a ruler for notes: 72 even steps. Pure notes land close to them.',[['5/4',[400,320]],['7/4',[400,228.6]],['11/8',[400,290.9]]]],
 ['Some music belongs to an hour. Play the hour you are in.',[['This hour',null]]],
 ['A keyboard bends its notes a little so they all fit. Hear a pure D, then a bent one.',[['Pure, then bent',[355.6,358]]]],
 ['Notes have colours. Home is red, and the colours run round to red again.',[['The colours',[400,355.6,320,300,266.7,240,200]]]],
 ['Pluck one string and the sixteen inside answer.',[['The strings inside','sym']]],
 ['Twelve signs, twelve parts of the string. The sky gives you a fourth, a fifth and an octave.',[['Square, trine, opposition',[400,300,266.7,200]]]],
 ['Each planet slides between a slow note and a fast one.',[['Saturn',[400,320]],['Jupiter',[400,333.3]],['Mars',[400,266.7]],['Earth',[400,375]],['Venus',[400,384]],['Mercury',[400,166.7]]]]];

