// Course content. Cents are measured from the open string.
const cts=(a,b)=>1200*Math.log2(a/b);
const IV=[[1,1,'Unison'],[81,80,'Syntonic comma'],[36,35,'Septimal quarter tone'],[16,15,'Just semitone'],[12,11,'Neutral second'],[10,9,'Small whole tone'],[9,8,'Whole tone'],[8,7,'Septimal whole tone'],[7,6,'Septimal minor third'],[6,5,'Just minor third'],[11,9,'Neutral third'],[5,4,'Just major third'],[9,7,'Septimal major third'],[4,3,'Perfect fourth'],[11,8,'Eleventh harmonic'],[7,5,'Septimal tritone'],[3,2,'Perfect fifth'],[8,5,'Just minor sixth'],[13,8,'Thirteenth harmonic'],[5,3,'Just major sixth'],[7,4,'Harmonic seventh'],[9,5,'Just minor seventh'],[11,6,'Neutral seventh'],[15,8,'Just major seventh'],[2,1,'Octave']].map(([a,b,n])=>({a,b,n,r:a+':'+b,c:cts(a,b)}));
const iv=r=>IV.find(x=>x.r===r);
const edo=n=>Array.from({length:n+1},(_,i)=>({c:1200*i/n,l:String(i)}));
const rat=(...r)=>r.map(x=>({c:cts(...x.split(':').map(Number)),l:x}));
const cen=(...c)=>c.map(x=>({c:x,l:String(x)}));
const SCALES={
 pure:['Pure ratios',rat('1:1','9:8','6:5','5:4','4:3','3:2','5:3','15:8','2:1')],
 harm:['Harmonics 8 to 16',rat('1:1','9:8','5:4','11:8','3:2','13:8','7:4','15:8','2:1')],
 e12:['12 equal steps',edo(12)],e19:['19 equal steps',edo(19)],e24:['24 quarter tones',edo(24)],e31:['31 equal steps',edo(31)],
 rast:['Maqam Rast (approx.)',cen(0,200,350,500,700,900,1050,1200)],
 slendro:['Slendro (approx.)',cen(0,240,480,720,960,1200)],
 none:['No marks',[]]};
const P=(...c)=>c; // several cents sounding together
// Video scene: k = picture, h = headline, say = narration, snd = [start second, cents or chord, seconds, sound]
const F=cts(3,2),Q=cts(4,3),T=cts(5,4),m3=cts(6,5),N=cts(11,9),H7=cts(7,4),H11=cts(11,8);
const VIDEOS=[
{id:'string',t:'One string, every note',d:'How a moving bridge turns length into pitch.',s:[
 {k:'mono',h:'One string and a bridge',say:'This is a monochord. It has a wooden box, a string, and a bridge that slides. The upper string never changes. That is your drone, the note you measure everything against.',snd:[[0,0,2.2]]},
 {k:'mono',h:'Shorter string, higher note',say:'Slide the bridge and the part of the string that sounds gets shorter. Shorter means higher. There are no frets, so you can stop anywhere, including between the notes of a piano.',snd:[[0,0,1],[.8,150,1],[1.6,350,1],[2.4,530,1],[3.2,702,1.8]]},
 {k:'frac',f:[1,2],h:'Half the string: the octave',say:'Put the bridge exactly halfway. Half the length vibrates twice as fast. That is the octave, two to one. It blends so well it can sound like the same note.',snd:[[0,0,1.2],[1.2,1200,1.2],[2.5,P(0,1200),2.6]]},
 {k:'frac',f:[2,3],h:'Two thirds: the perfect fifth',say:'Let two thirds of the string sound and you get a perfect fifth, three to two.',snd:[[0,0,1.2],[1.2,F,1.2],[2.5,P(0,F),2.6]]},
 {k:'frac',f:[3,4],h:'Three quarters: the perfect fourth',say:'Let three quarters sound and you get a perfect fourth, four to three. Simple fractions make smooth intervals. That one idea is behind the whole course.',snd:[[0,0,1.2],[1.2,Q,1.2],[2.5,P(0,Q),2.6]]}]},
{id:'cents',t:'Measuring the small stuff',d:'Cents, and how small a gap your ear can catch.',s:[
 {k:'ruler',m:[0,1200],h:'An octave is 1200 cents',say:'To talk about tiny intervals we need a tiny unit. Musicians split the octave into twelve hundred cents.',snd:[[0,0,1.2],[1.1,1200,1.6]]},
 {k:'ruler',m:[0,100],h:'One piano step: 100 cents',say:'Neighbouring keys on a piano are one hundred cents apart. Listen to that step.',snd:[[0,0,1.2],[1.1,100,1.6]]},
 {k:'ruler',m:[0,50],h:'A quarter tone: 50 cents',say:'Halve it, and you have a quarter tone. Fifty cents. It falls in the crack between two keys.',snd:[[0,0,1.2],[1.1,50,1.6]]},
 {k:'ruler',m:[0,20],h:'Twenty cents',say:'Now twenty cents. Do not worry if this one feels slippery. Catching it is a skill, and it grows with practice.',snd:[[0,0,1.2],[1.1,20,1.4],[2.4,0,1.2],[3.5,20,1.6]]},
 {k:'ruler',m:[0,5],h:'Five cents',say:'And five cents. Played one after the other, many people hear no change at all. Played together, something else gives it away.',snd:[[0,0,1.2],[1.1,5,1.4],[2.6,P(0,5),4.5,'bow']]}]},
{id:'beats',t:'Listening for beats',d:'The slow wobble that tells you how far out you are.',s:[
 {k:'beats',p:0,h:'Two notes that nearly match',say:'Play two notes that almost match, and you hear a wobble. The loudness swells and fades. Those swells are called beats.',snd:[[0,P(0,14),4.5,'bow']]},
 {k:'beats',p:0,h:'Closer means slower',say:'As the notes come together, the wobble slows down. When it stops, they match.',snd:[[0,P(0,24),2.4,'bow'],[2.4,P(0,12),2.8,'bow'],[5.2,P(0,5),3.4,'bow'],[8.6,P(0,0),3,'bow']]},
 {k:'beats',p:F,h:'Beats work on fifths too',say:'It is not only unisons. Strings contain higher tones called harmonics. In a fifth, the third harmonic of the low note meets the second harmonic of the high one. If the fifth is off, those two beat.',snd:[[0,P(0,F+15),3.2,'bow'],[3.2,P(0,F+7),3.2,'bow'],[6.4,P(0,F),3.4,'bow']]},
 {k:'mono',h:'Your tuning routine',say:'So here is the routine. Bow both strings. Slide toward the interval. Slow down as the wobble slows. Overshoot a little, then come back to the stillest point.',snd:[[0,P(0,F-18),1.6,'bow'],[1.6,P(0,F-8),1.8,'bow'],[3.4,P(0,F+6),1.8,'bow'],[5.2,P(0,F),3,'bow']]}]},
{id:'thirds',t:'Five kinds of third',d:'Pure, piano and stacked-fifth thirds side by side.',s:[
 {k:'ruler',m:[T,400],z:[300,450],h:'The piano third is wide',say:'The major third on a piano is four hundred cents. The pure one, five to four, is three hundred and eighty six. That is a gap of about fourteen cents.',snd:[[0,P(0,400),3,'bow'],[3.2,P(0,T),3.4,'bow']]},
 {k:'frac',f:[4,5],h:'Pure major third, 5:4',say:'On the monochord, the pure major third leaves four fifths of the string sounding. Listen for how settled it is.',snd:[[0,0,1.1],[1.1,T,1.1],[2.3,P(0,T),3,'bow']]},
 {k:'frac',f:[5,6],h:'Pure minor third, 6:5',say:'The pure minor third leaves five sixths sounding. At three hundred and sixteen cents it is wider than the piano version.',snd:[[0,0,1.1],[1.1,m3,1.1],[2.3,P(0,m3),3,'bow']]},
 {k:'ruler',m:[T,cts(81,64)],z:[300,450],h:'The Pythagorean third, 81:64',say:'Stack four pure fifths, drop two octaves, and you reach a brighter third, four hundred and eight cents. It pushes upward. In a melody, that can be exactly what you want.',snd:[[0,0,1],[1,cts(81,64),1.2],[2.3,P(0,cts(81,64)),3,'bow']]},
 {k:'ruler',m:[cts(7,6),m3,N,T,cts(9,7)],z:[230,470],h:'Five thirds in a row',say:'Now five thirds in a row, from narrow to wide. Seven to six, six to five, eleven to nine, five to four, nine to seven. Try to give each one its own colour in your mind.',snd:[cts(7,6),m3,N,T,cts(9,7)].map((c,i)=>[i*2,P(0,c),1.9])}]},
{id:'neutral',t:'Neutral intervals',d:'The notes between major and minor.',s:[
 {k:'ruler',m:[300,350,400],z:[250,450],h:'Neither major nor minor',say:'Between the minor third and the major third there is a third that is neither. It is called neutral, and it sits around three hundred and fifty cents.',snd:[[0,P(0,300),1.8],[1.9,P(0,400),1.8],[3.8,P(0,350),2.4]]},
 {k:'frac',f:[9,11],h:'A neutral third, 11:9',say:'As a ratio, one good neutral third is eleven to nine. Nine elevenths of the string sounds. If it seems out of tune, that is your ear pulling it toward a note it already knows. Give it time.',snd:[[0,0,1.1],[1.1,N,1.2],[2.4,P(0,N),2.8]]},
 {k:'ruler',m:[100,150,200],z:[50,250],h:'The neutral second',say:'There is a neutral second as well. It is about one hundred and fifty cents, three quarters of a whole tone.',snd:[[0,0,.9],[.8,100,1],[2,0,.9],[2.8,200,1],[4,0,.9],[4.8,150,1.8]]},
 {k:'ruler',m:[0,200,350,500],z:[0,600],h:'At home in a melody',say:'Neutral intervals are everyday notes in Arabic, Turkish and Persian music, though the exact tuning differs by region and player. Here are the first four notes of maqam Rast, with an approximate neutral third.',snd:[[0,0,1],[.7,200,1],[1.4,350,1],[2.1,500,1.2],[3,350,1],[3.7,200,1],[4.4,0,1.8]]}]},
{id:'harmonics',t:'Climbing the harmonics',d:'Seven, eleven and thirteen, hidden in every string.',s:[
 {k:'modes',h:'A string sings many notes at once',say:'A string swings as a whole, and in halves, thirds, quarters and beyond, all at the same time. Each division adds a harmonic.',snd:[1,2,3,4,5,6,7,8].map((n,i)=>[i*.7,1200*Math.log2(n),.9])},
 {k:'ruler',m:[H7,1000],z:[850,1100],h:'The seventh harmonic, 7:4',say:'Bring the seventh harmonic down two octaves and you get seven to four, nine hundred and sixty nine cents. The piano seventh is a third of a semitone higher. Hear how the pure one locks.',snd:[[0,P(0,1000),2.8,'bow'],[3,P(0,H7),3.4,'bow']]},
 {k:'ruler',m:[500,H11,600],z:[450,650],h:'The eleventh harmonic, 11:8',say:'The eleventh harmonic lands at five hundred and fifty one cents, almost exactly halfway between the fourth and the tritone.',snd:[[0,500,1.1],[1.1,600,1.1],[2.2,H11,1.3],[3.6,P(0,H11),2.8]]},
 {k:'ruler',m:SCALES.harm[1].map(x=>x.c),h:'The harmonic scale, 8 to 16',say:'Harmonics eight to sixteen fit inside a single octave. Together they make a scale where every note belongs to the drone.',snd:SCALES.harm[1].map((x,i)=>[i*.65,x.c,1.1])}]},
{id:'commas',t:'Commas: when circles do not close',d:'Why pure tuning leaves tiny leftovers.',s:[
 {k:'ruler',m:[182.4,203.9],z:[150,240],h:'Two sizes of whole tone',say:'Pure tuning has two whole tones. Nine to eight is two hundred and four cents. Ten to nine is one hundred and eighty two.',snd:[[0,0,1],[.9,cts(9,8),1.2],[2.3,0,1],[3.2,cts(10,9),1.6]]},
 {k:'ruler',m:[0,21.5],z:[-20,60],h:'The syntonic comma, 81:80',say:'The gap between them is the syntonic comma, about twenty one and a half cents. It is also the gap between the pure third and the third made from stacked fifths.',snd:[[0,T,1.2],[1.2,cts(81,64),1.4],[2.7,T,1.2],[3.9,cts(81,64),1.8]]},
 {k:'ruler',m:[0,23.5],z:[-20,60],h:'The Pythagorean comma',say:'Now stack twelve pure fifths and come back down seven octaves. You miss home by about twenty three and a half cents. Fifths and octaves never quite meet.',snd:[[0,0,1.3],[1.3,23.46,1.5],[3,P(0,23.46),3.4,'bow']]},
 {k:'ruler',m:[700,F],z:[680,720],h:'Temperament spreads the comma',say:'Every tuning system has to put the comma somewhere. Twelve equal steps hide it by shaving two cents from each fifth. The thirds pay more.',snd:[[0,P(0,700),3.4,'bow'],[3.6,P(0,F),3.4,'bow']]}]},
{id:'divide',t:'Slicing the octave',d:'Twelve, nineteen, twenty-four and thirty-one equal steps.',s:[
 {k:'split',n:[12],h:'Twelve equal steps',say:'Twelve equal steps of one hundred cents gives the piano. Fifths are very good, thirds are rough.',snd:Array.from({length:13},(_,i)=>[i*.22,i*100,.5])},
 {k:'split',n:[12,24],h:'Twenty-four: quarter tones',say:'Double it to twenty four and every crack gets a note. You keep the piano notes and add neutral intervals.',snd:Array.from({length:9},(_,i)=>[i*.32,i*50,.6])},
 {k:'split',n:[12,24,19],h:'Nineteen: sweeter minor thirds',say:'Nineteen steps are about sixty three cents each. The minor third is almost pure, and sharps and flats become different notes.',snd:[...Array.from({length:6},(_,i)=>[i*.36,i*1200/19,.7]),[2.6,P(0,5*1200/19),2.8,'bow']]},
 {k:'split',n:[12,24,19,31],h:'Thirty-one: almost pure thirds',say:'Thirty one steps are about thirty nine cents each. The major third is within one cent of pure, and the harmonic seventh is close too.',snd:[[0,P(0,10*1200/31),2.6,'bow'],[2.8,P(0,10*1200/31,18*1200/31,25*1200/31),3.4,'bow']]}]},
{id:'world',t:'Scales beyond the piano',d:'Hear whole melodies in other tunings.',s:[
 {k:'ruler',m:[0,200,350,500,700,900,1050,1200],h:'Maqam Rast',say:'Here is one common way to write maqam Rast, with a neutral third and a neutral seventh. Players shade these notes by ear, so treat the numbers as a sketch.',snd:[0,200,350,500,700,900,1050,1200].map((c,i)=>[i*.6,c,1])},
 {k:'ruler',m:[0,240,480,720,960,1200],h:'Slendro',say:'Javanese slendro has five notes to the octave, spaced fairly evenly. Every gamelan has its own version. This equal one is only an approximation, on a string rather than on bronze.',snd:[0,240,480,720,960,1200,960,720,480,240,0].map((c,i)=>[i*.45,c,.9])},
 {k:'ruler',m:SCALES.pure[1].map(x=>x.c),h:'Pure ratios over a drone',say:'Much Indian classical music is sung and played over a constant drone, just as you have been doing here. The drone makes every shade of intonation easy to notice.',snd:[[0,P(0,F),6,'bow'],...[0,204,T,498,F,T,204,0].map((c,i)=>[.6+i*.65,c,1])]},
 {k:'mono',h:'Keep going',say:'You now have the whole toolkit. A drone, a bridge, your ears, and the wobble that keeps you honest. Ten minutes a day beats an hour on Sunday.',snd:[[0,0,1],[.6,T,1],[1.2,F,1],[1.8,H7,1.2],[2.6,P(0,T,F,H7),4]]}]}
];
// Tutorial step: x = instruction, c = target cents, tol = allowed miss, blind = hide numbers, bow = bow first
const TRIES=[
{id:'string',t:'Find the octave, fifth and fourth',mk:'pure',s:[
 {x:'Pluck the drone, then pluck the melody string with the bridge all the way left. They are the same note.',c:0,tol:3},
 {x:'Drag the bridge to 2:1, halfway along the string, and pluck. You are hearing the octave.',c:1200,tol:6},
 {x:'Now 3:2, one third of the way along. Two thirds of the string is left to sound.',c:F,tol:8},
 {x:'The numbers are hidden now. Press Hear target, then find the fourth by ear.',c:Q,tol:25,blind:1}]},
{id:'cents',t:'Shrink the step',mk:'e24',s:[
 {x:'Move up one piano step, 100 cents, and pluck.',c:100,tol:5},
 {x:'Come back to 50 cents, a quarter tone. Use the 1 and 10 cent buttons to land exactly.',c:50,tol:3},
 {x:'Go down to 20 cents. Pluck the drone, then the melody, and listen for the lift.',c:20,tol:2},
 {x:'Without numbers: hear the target and match it. It lies somewhere under 150 cents.',c:75,tol:15,blind:1}]},
{id:'beats',t:'Tune until the wobble stops',mk:'none',s:[
 {x:'Turn on Bow both strings, then set the bridge near 10 cents. Hear the slow swell.',c:10,tol:3,bow:1},
 {x:'Slide down until the swell stops completely. That is a true unison.',c:0,tol:1.5,bow:1},
 {x:'No numbers. Find the fifth, then follow the wobble until it is still.',c:F,tol:5,blind:1,bow:1},
 {x:'Same again for the fourth. Its beats are quieter, so listen high up in the sound.',c:Q,tol:6,blind:1,bow:1}]},
{id:'thirds',t:'Settle a pure third',mk:'pure',s:[
 {x:'Set the piano third, 400 cents, and bow both strings. Notice how it shimmers.',c:400,tol:2,bow:1},
 {x:'Slide down about 14 cents to 5:4. The shimmer calms.',c:T,tol:3,bow:1},
 {x:'Now 6:5, the pure minor third, at 316 cents.',c:m3,tol:4,bow:1},
 {x:'Hidden numbers. Find the pure major third by its stillness.',c:T,tol:9,blind:1,bow:1}]},
{id:'neutral',t:'Stand between major and minor',mk:'e24',s:[
 {x:'Pluck a minor third at 300 cents.',c:300,tol:6},
 {x:'Now a major third at 400 cents.',c:400,tol:6},
 {x:'Stop halfway, at 350. Hum it before you move on.',c:350,tol:5},
 {x:'Numbers hidden. Find the neutral third by ear.',c:350,tol:16,blind:1}]},
{id:'harmonics',t:'Catch the seventh and eleventh',mk:'harm',s:[
 {x:'Go to 7:4 and bow both strings. Let your ear rest there.',c:H7,tol:4,bow:1},
 {x:'Move up to 1000 cents, the piano seventh, and hear the roughness return.',c:1000,tol:3,bow:1},
 {x:'Pluck 11:8, between the fourth and the tritone.',c:H11,tol:6},
 {x:'Numbers hidden. Find the harmonic seventh.',c:H7,tol:14,blind:1,bow:1}]},
{id:'commas',t:'Hear a comma',mk:'none',s:[
 {x:'Set the small whole tone, 10:9, at 182 cents.',c:cts(10,9),tol:2},
 {x:'Lift by one comma to 9:8, at 204 cents.',c:cts(9,8),tol:2},
 {x:'Now set 408 cents, the third made from four stacked fifths.',c:cts(81,64),tol:2,bow:1},
 {x:'Lower it by a comma until it rests, near 386 cents.',c:T,tol:2.5,bow:1}]},
{id:'divide',t:'Walk through 19 and 31',mk:'e19',s:[
 {x:'The marks show 19 equal steps. Pluck step 5, the near-pure minor third.',c:5*1200/19,tol:5},
 {x:'Pluck step 6, the major third of this system.',c:6*1200/19,tol:5},
 {x:'Now with 31 steps marked, pluck step 10. Compare it with 5:4.',c:10*1200/31,tol:4,mk:'e31'},
 {x:'Still in 31, pluck step 25, close to the harmonic seventh.',c:25*1200/31,tol:4,mk:'e31'}]},
{id:'world',t:'Play a Rast tetrachord',mk:'rast',s:[
 {x:'Start on 200, a whole tone above the drone.',c:200,tol:7},
 {x:'Next, 350. Lean into it, do not correct it.',c:350,tol:7},
 {x:'Then 500, the resting place at the top.',c:500,tol:7},
 {x:'Numbers hidden. Go back to the neutral third from memory.',c:350,tol:18,blind:1}]}
];
const NEXT={string:'match',cents:'updown',beats:'still',thirds:'name',neutral:'odd',harmonics:'name',commas:'odd',divide:'sing',world:'echo'};
