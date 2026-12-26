const NB='Nobody has built one yet.';
const MAKE={
maple:{t:'A board game and a string instrument in one maple box. Four cannons slide out of the sides. A wind harp sits under the top, and a card wheel turns in the middle.',
 f:[['Box','37¾ × 37¾ in, 14 in tall without legs'],['Walls','¾ in maple, finger joints'],['Cannons','4, with 12 strings each, 24⅞ in long'],['Wind harp','24 strings, 31½ in long'],['Legs','4, they fold out']],
 b:[],
 w:[NB+' It has not been load tested.','One cannon’s strings may pull 400 to 550 lb. Nobody has checked that the wood can hold it.','New sheets, drawn on paper only: braces under the top, shelf supports, leg stays, hinge bolts, drawer runners.','Changed: the cannon end board is now 4¾ in tall. The drawer hole is now 8¾ in wide.','Not chosen yet: the string wire and the notes.','The slide rules must be redrawn for the longer strings.']},
nomex:{t:'The drawer box with light sandwich tops: thin spruce, Nomex honeycomb, thin spruce.',
 f:[['Box','20 5/32 in square, walls 9 17/32 in tall'],['Legs','3, each 17 23/32 in'],['Cannons','4, with 6 strings each, 15¾ in long'],['Inside','16 strings'],['Lid','6 nylon wind strings']],
 b:[],
 w:[NB+' It was tested in a computer simulation.','Make a small test piece of the sandwich first. Then build one cannon.','Slow epoxy: wear gloves and open a window.']},
hurdy:{t:'A box with a big hurdy-gurdy inside. A rosined wheel rubs eight strings, and 24 more ring along. Turn it by hand, or with a windmill or a water mill.',
 f:[['Box','20 5/32 in square, walls 11 3/32 in tall'],['Cannons','4, with 6 strings each'],['Wheel','5 29/32 in round, hard maple'],['Wheel strings','8'],['Inside strings','24'],['Lid','6 nylon wind strings']],
 b:[],
 w:[NB+' It was tested on a computer.','Mill legs: use the corrected sheets. Each leg has 6 bolt holes, not 3. Steps 57 and 58 of the big book still show the old way.','Take the crank arm off before a mill turns the wheel.']},
metal:{t:'A metal kit you put together with three wrenches.',
 f:[['Box','20 5/32 in square floor'],['Cannons','5. Four have metal strings, one is a nylon wind harp'],['Bolts','134, all M5 × 16 mm'],['Nuts','164, M5 flange'],['Wrenches','two 8 mm, one 10 mm']],
 b:[],
 w:[NB+' It was checked on a computer. Build one cannon first.','Wear gloves until you have felt every edge.']},
solar:{t:'An electronic Saba that runs on the sun. The lid is three solar panels.',
 f:[['Closed','30⅛ × 25 5/32 × 2 15/32 in'],['Weight','about 31 lb'],['Lights','256'],['Tools','small screwdriver, drill with a 2 mm bit, wood glue'],['Soldering','none']],
 b:[],
 w:[NB+' It has not run on a real board.','Do not order the Click board yet. The headphone jack needs two 2.2 nF capacitors, and the board has no place for them. It must be redrawn first.','Fixed in the parts list and the circuit: R68 and R69 are 360 kΩ. C9 is a 22 µF tantalum. C21 and C22 are 2.2 µF.','C9 has a plus end. Ask the factory to check it. It was out of stock on December 25.','The big “Open source, everything” file still has the old values.','Keep it dry. Do not leave it shut in hot sun, and never open the battery.']},
diy:{t:'A big paper and card version, made from things around the house.',
 f:[['Size','29 × 24 1/16 × 2 9/16 in'],['Lights','196'],['Ribbons','4, from 40 pieces of kitchen foil'],['Wires','72 on the paper circuit, 48 to the foil'],['Time','two or three days']],
 b:[],
 w:[NB+' It has not run on a real board.','Only 5 volts. Unplug it when you leave. If anything gets warm, pull the plug.']},
pedals:{t:'A weather station and four guitar pedals. Wind, rain and sun turn the knobs. There are two ways to build the same circuits.',
 f:[['Pedals','Drive, Wah, Tremolo, Echo'],['Sensors','SparkFun SEN-15901 and one Vishay BPW34'],['Power','9 volts, center negative'],['Computer','none']],
 b:[],
 w:['Nobody has soldered this kit yet. Build one pedal first.','Unplug the outdoor sensors before a thunderstorm.','Print the sheets at 100%. The 50 mm line must measure 50 mm.']},
rec:{t:'An eight track field recorder that runs on sunlight.',
 f:[['Size','12¾ × 10 5/32 × 3 1/32 in'],['Weight','about 8 lb, an estimate'],['Inputs','8, for a mic or a line'],['Battery','99 Wh, about 5½ hours without sun']],
 b:[],
 w:['No board has been built. The numbers are from a simulation.','The fader drawing is a draft. It is waiting for a yes.','The case has no cutting files yet.','The board files to send to the factory are not in this page.','The recording app still has to be written.']},
santoor:{t:'Four santoors around one game board. Each is a whole instrument with 72 strings. You play with two light mallets.',f:[],b:[],w:['New design. Nobody has built one yet.']},
stone:{t:'A Saba that stays outside. A stone board, four stone cannons with sliding bridges, and a wind harp.',f:[],b:[],w:['New design. Nobody has built one yet.']}};
SC.make=()=>{SC.raw=false;const id=MAKE[SC.item]?SC.item:'maple',m=MAKE[id],n=(window.FIELD.spots.find(s=>s[0]===id)||[id,id])[1];
 const row=a=>a.map(([u,t],i)=>`<button class="${u[0]==='@'||(!i&&a===m.b)?'go':'sm'}" data-u="${u}">${t}</button>`).join('');
 M.innerHTML=`<div class="top" style="order:0;margin:0;position:static;justify-content:flex-start"><button id="bk">← Back</button></div><h1>${n}</h1><p>${m.t}</p>${m.f.length?`<ul class="cut">${m.f.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`:''}${m.b.length?`<h2>How to build it</h2><div class="col">${row(m.b)}</div>`:''}<h2>Know this first</h2><ul class="cut">${m.w.map(x=>`<li style="background:#ffe3a8">${x}</li>`).join('')}</ul>${m.o?`<h2>Another one</h2><div class="col">${row(m.o)}</div>`:''}<div class="col"><button class="sm" id="af">All versions and files</button></div>`;
 on('bk',()=>{if(SC.all){SC.item=null;go('files')}else{const h=SC.hb||'walk';SC.hb=null;go(h)}});on('af',()=>{SC.raw=true;go('files')});
 M.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=b.dataset.u;if(u[0]==='@'){go(u.slice(1));return}SC.bk={u,t:b.textContent};go('book')})};
const walk0=SC.walk;SC.files=SC.plans=SC.build=SC.cut=()=>go('make');
SC.walk=()=>{walk0();const id=SC.at||'maple',l=M.querySelector('.low');for(const b of['by','fs']){const e=document.getElementById(b);if(e)e.remove()}if(!MAKE[id]||!l)return;l.insertAdjacentHTML('beforebegin','<button class="sm" id="mk" style="margin:0 0 8px">What is it?</button>');on('mk',()=>{SC.hb='walk';SC.item=id;SC.all=false;go('make')})};
SC.item=()=>{window.FIELD.walk(SC.item&&typeof SC.item==='string'?SC.item:'store',true);M.innerHTML='<div class="top" style="order:0;margin:0"><button id="bk">← Store</button></div><div class="sp"></div><p style="text-align:center">Made to order. The store opens soon.</p>';on('bk',()=>go('store'))};
const field0=SC.field;SC.field=()=>{field0();const e=document.getElementById('af');if(e)e.remove()};
window.LEAVE=()=>{if(document.getElementById('leave'))return;const d=document.createElement('div');d.id='leave';d.setAttribute('role','dialog');d.setAttribute('aria-label','The Vermont woods');
 d.style.cssText='position:fixed;inset:0;z-index:60;display:grid;place-items:end center;padding:16px 16px calc(env(safe-area-inset-bottom) + 20px);background:linear-gradient(transparent 30%,rgba(20,40,20,.45))';
 d.innerHTML=`<div style="width:100%;max-width:460px;display:grid;gap:10px"><div style="background:#f4ecd8;color:#2a1c0e;border:6px solid #5a3f24;border-radius:14px;padding:16px 18px;text-align:center"><h2 style="font:700 30px/1.15 Georgia,serif;margin:0 0 6px;color:inherit;text-shadow:none">The Vermont woods</h2><p style="font:18px/1.4 system-ui;margin:0;color:#2a1c0e;text-shadow:none;opacity:1">You’re leaving the open field. The plein air school starts here.</p></div><a id="lvj" href="https://proteinmonochord.net/?plein-air&join" target="_top" target="_blank" rel="noopener" style="display:block;min-height:64px;box-sizing:border-box;padding:18px;border-radius:14px;background:#ff8c28;color:#1c2821;font:700 21px system-ui;text-align:center;text-decoration:none">Join the school</a><button id="lvb" style="min-height:58px;border:0;border-radius:14px;background:#f4ecd8;color:#1c2821;font:700 19px system-ui">Back to the field</button></div>`;
 document.body.append(d);const ky=document.querySelector('.keys');if(ky)ky.style.visibility='hidden';const shut=()=>{d.remove();window.FIELD.turnBack&&window.FIELD.turnBack()};document.getElementById('lvb').onclick=shut;document.getElementById('lvj').onclick=()=>setTimeout(shut,400);document.getElementById('lvj').focus({preventScroll:true})};
