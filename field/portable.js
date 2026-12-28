// ---------- the Field-8 you can carry, and the mic you place before every take ----------
// Load this last, after web.js. It changes nothing in the other files: it wraps takeRec, render and the camera from outside.
// Delete the file, and its name in index.html, to undo it all.
(() => {
if (!window.FILM || !window.FIELD || !window.FILM.ren) return;
const { T, S, cam, ren, GY, H, body, blocks, RIVER, WD = [], CUT = { value: 60 } } = window.FILM, F = window.FIELD;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const V = (x, y, z) => new T.Vector3(x, y, z), lam = c => new T.MeshLambertMaterial({ color: c });
const NAME = Object.fromEntries(F.spots); NAME.river = 'River'; NAME.bird = 'Bird'; NAME.leaves = 'Leaves'; NAME.cricket = 'Cricket'; Object.assign(NAME, { outside: 'Outside', both: 'Me, outside', blend: 'Blend', ears: 'Two ears', chase: 'The bird', gusts: 'Between gusts', far: 'Far mic', feet: 'Mixed by feet', send: 'Sent outside', room: 'In the hollow', river: 'In the river', sticks: 'Marimba', city: 'Noise boxes', boxes: 'Soft boxes', turn: 'Sticks', leaves: 'Leaves', wheel: 'Ring of drums', rules: 'My rules', table: 'Drawn lines' });
const HERE = ['field', 'roam', 'walk', 'sit', 'pedals', 'recorder', 'store', 'item', 'home', 'game', 'wind', 'look']; // every place on the map: you can record in all of them
const SAY = { river: 'the river', bird: 'the bird', leaves: 'the leaves', cricket: 'the cricket', hurdy: 'the hurdy-gurdy', pedals: 'the pedals', santoor: 'the santoor', stone: 'the stone Saba', metal: 'the metal Saba', solar: 'the solar Saba', diy: 'the DIY Saba', nomex: 'the Nomex Saba' };
const lower = id => SAY[id] || 'the ' + NAME[id];
const mesh = (p, g, c, x, y, z) => { const m = new T.Mesh(g, lam(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };

// ---------- styles ----------
const css = document.createElement('style');
css.textContent = `
#f8{position:fixed;z-index:6;right:8px;top:66px;width:76px;padding:7px 6px 6px;border-radius:12px;background:#1c3229;color:#f6c531;font:700 13px/1.15 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#f8[hidden],#f8s[hidden],#mg[hidden]{display:none}#f8 svg{pointer-events:none;display:block;width:100%;height:auto;margin-bottom:4px}#f8.off{background:#efeadf;color:#1c2821}
#f8s{position:fixed;z-index:45;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;max-height:88vh;max-height:88dvh;overflow:auto;background:#1c3229;color:#f7f3e8;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 30px rgba(0,0,0,.45)}
#f8s header{display:flex;align-items:center;gap:10px;margin-bottom:10px}#f8s h2{flex:1;margin:0;color:#f6c531;text-shadow:none;font:800 27px system-ui,sans-serif}
#f8s button,#mg button{width:auto;font:700 17px/1.2 system-ui,sans-serif;padding:12px 14px;min-height:46px;border-radius:12px}
#f8s canvas{width:100%;height:150px;aspect-ratio:auto;border-radius:10px;background:#071018}
.f8r{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:10px 0}.f8r label{display:grid;justify-items:center;gap:4px}
.f8r input{writing-mode:vertical-lr;direction:rtl;width:36px;height:120px;margin:0;accent-color:#f6c531;touch-action:none}.f8r div:nth-child(even) input{accent-color:#f2e8cf}
#f8s .f8r button{width:100%;padding:0;background:#2d463b;color:#cfd8d3}#f8s .f8r button.full{color:#7fe0a2}#f8s .f8r button.sel{background:#f6c531;color:#1c2821}#f8s .f8r button.mut{text-decoration:line-through}
.f8t{display:flex;gap:8px;flex-wrap:wrap}.f8t>*{flex:1}#f8s .rd{background:#d63a2e;color:#fff}#f8s .tx{background:none;color:#cfd8d3;text-decoration:underline;flex:1 1 100%;font-weight:600}
#f8s p{margin:4px 0 10px;font-size:17px;color:#e3e8df;text-shadow:none}#f8s :focus-visible,#mg :focus-visible,#f8:focus-visible{outline:3px solid #ff8c28;outline-offset:2px}
body.mic #f8,body.mic #rec,body.mic #trk,body.mic #zm,body.mic #m{visibility:hidden!important}body.mic #m{opacity:0!important}#mg{position:fixed;inset:0;z-index:40;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:grab}
#mg .hd{position:absolute;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));display:flex;gap:10px;align-items:flex-start;max-width:560px;margin:0 auto;pointer-events:none}
#mg .hd>*{pointer-events:auto}#mg .br{flex:1;background:#f4ecd8;color:#2a1c0e;border:4px solid #5a3f24;border-radius:12px;padding:10px 14px}
#mg .br b{display:block;font:700 23px/1.2 Gelasio,Georgia,serif}#mg .br span{font:16px/1.35 system-ui,sans-serif}
#mg .ft{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px));background:#1c3229;border-radius:20px 20px 0 0;color:#f7f3e8;cursor:default}
#mg .ck{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}#mg .ck div{background:#2d463b;border-radius:10px;padding:8px 9px 9px;font:700 14px/1.2 system-ui,sans-serif}
#mg .ck i{display:block;position:relative;height:8px;border-radius:4px;background:#0c1c15;margin-top:7px;overflow:hidden}#mg .ck i b{position:absolute;inset:0 auto 0 0;background:#e9a23b;border-radius:4px}#mg .ck i u{position:absolute;top:0;bottom:0;width:2px;background:#fff}
#mg .ck .ok{background:#7fe0a2;color:#06301b}#mg .ck .ok i b{background:#0c5a33}
#mg .hh{display:flex;gap:6px;align-items:center;margin-bottom:10px;font:700 16px system-ui,sans-serif}#mg .hh button{flex:1;padding:8px 4px;background:#2d463b;color:#f7f3e8}#mg .hh button[aria-pressed=true]{background:#f6c531;color:#1c2821}
#mg .go{width:100%;background:#d63a2e;color:#fff;font-size:21px;min-height:56px}#mg.win .go{box-shadow:0 0 0 4px #7fe0a2}
#mg .lb{position:absolute;left:0;top:0;pointer-events:none;background:rgba(28,40,33,.88);color:#fff;border-radius:9px;padding:4px 9px 6px;font:700 15px system-ui,sans-serif;white-space:nowrap}#mg .lb i{display:block;height:5px;border-radius:3px;background:rgba(255,255,255,.25);margin-top:3px;overflow:hidden}#mg .lb i b{display:block;height:100%;background:#fff}
#mg .lb.want{background:#ff8c28;color:#1c2821}#mg .lb.want i b{background:#1c2821}
#mg .aim{position:absolute;left:-28px;top:-28px;width:56px;height:56px;min-height:0;padding:0;border-radius:50%;background:#f4ecd8;border:4px solid #5a3f24;color:#5a3f24;touch-action:none;display:grid;place-content:center;cursor:grab}
body:is([data-at=home],[data-at=game],[data-at=look],[data-at=wind]) #f8{top:8px;right:124px}body:is([data-at=game],[data-at=look],[data-at=wind]) #m{padding-top:84px}
#f8s .f8t button{padding:12px 6px}#f8s .kp{margin:7px 0 0;font-size:14px;text-align:center;color:#aab8ad}
#f8s .em{width:100%;margin-bottom:8px;background:#f6c531}.f8w{display:flex;flex-wrap:wrap;gap:8px}.f8w button{flex:1 1 30%;background:#2d463b!important;color:#f7f3e8!important}.f8w [aria-pressed=true]{background:#f6c531!important;color:#1c2821!important}
#f8q{margin:14px 0!important}#f8g .rd{width:100%;min-height:54px;font-size:20px}#f8g .tx{width:100%;margin-top:4px}.ad{display:block;font:700 16px system-ui,sans-serif;margin-bottom:12px}.ad input{display:block;width:100%;margin-top:6px;padding:12px;border:0;border-radius:10px;font:18px system-ui,sans-serif;background:#f7f3e8;color:#1c2821}
#f8n{position:fixed;z-index:35;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 40px);max-width:440px;margin:0 auto;display:flex;align-items:center;gap:12px;background:#1c3229;color:#f7f3e8;border-radius:14px;padding:10px 10px 10px 16px;font:600 17px/1.3 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)}#f8n[hidden]{display:none}#f8n span{flex:1}#f8n button{width:auto;font-size:17px;padding:12px 16px;background:#f6c531}
@media(max-height:620px){#f8s canvas{height:110px}.f8r input{height:80px}#mg .hh,#mg .ck{margin-bottom:6px}#mg .br span{display:none}}`;
document.head.append(css);

// ---------- the little unit on your hip, and headphones ----------
const pack = new T.Group(); pack.position.set(3.25, 4.6, .9); pack.rotation.set(.1, 1.2, 0); body.add(pack);
mesh(pack, new T.BoxGeometry(3.7, 2.7, 1), 0x1c3229, 0, 0, 0); mesh(pack, new T.BoxGeometry(1.5, 1, .1), 0x071018, -.8, -.05, .53);
mesh(pack, new T.CylinderGeometry(.3, .3, .25, 14), 0xd63a2e, .6, 0, .55).rotation.x = Math.PI / 2;
for (let i = 0; i < 8; i++) mesh(pack, new T.BoxGeometry(.25, .3, .2), i % 2 ? 0xf6c531 : 0xf2e8cf, -1.4 + i * .4, -.98, .56);
const phones = new T.Group(); phones.position.y = 11; body.add(phones);
mesh(phones, new T.TorusGeometry(2.95, .22, 8, 24, Math.PI), 0x1b1d1f, 0, 0, 0);
for (const s of [-1, 1]) mesh(phones, new T.CylinderGeometry(1.05, 1.05, .7, 18), 0xf6c531, s * 2.85, -.1, 0).rotation.z = Math.PI / 2;
let table = null; S.traverse(o => { if (!table && o.isMesh && o.geometry.type === 'CylinderGeometry' && o.material.color && o.material.color.getHex() === 0xd63a2e && Math.abs(o.position.x - .52) < .01 && Math.abs(o.position.y - 2.8) < .01) table = o.parent; });
let has = false; try { has = localStorage.getItem('field8-carried') === '1'; } catch (e) {}
const carry = v => { has = v; try { localStorage.setItem('field8-carried', v ? '1' : '0'); } catch (e) {} dress(); };
function dress() { bug.visible = post.visible && src.some(s => s.id === 'cricket'); pack.visible = has; phones.visible = placing || (REC.on && !!spot); if (table) table.visible = !has || screen === 'recorder'; }

// ---------- the mic on its stand, and the heart it hears with ----------
const stand = new T.Group(); stand.visible = false; S.add(stand);
for (let i = 0; i < 3; i++) { const g = new T.Group(); g.rotation.y = i * 2.094; stand.add(g); mesh(g, new T.CylinderGeometry(.18, .18, 4, 6), 0x2b2f33, 0, 1.3, 1.3).rotation.x = -.95; }
const pole = mesh(stand, new T.CylinderGeometry(.24, .24, 1, 8), 0xc9ced4, 0, 0, 0), head = new T.Group(); stand.add(head);
mesh(head, new T.CylinderGeometry(.5, .5, 3, 14), 0x1b1d1f, 0, 0, -.6).rotation.x = Math.PI / 2; mesh(head, new T.SphereGeometry(1.25, 18, 14), 0xd63a2e, 0, 0, 1.5);
const heart = (() => { const s = new T.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 17 * (.5 + .5 * Math.cos(a)); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
 const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0xff8c28, transparent: true, opacity: .42, depthTest: false, depthWrite: false, side: T.DoubleSide })); m.rotation.x = Math.PI / 2; m.renderOrder = 5; m.visible = false; S.add(m); return m; })();
const TALL = [3, 8, 14];
const mic = { x: 0, z: 0, a: 0, h: 1 };
function setStand() { const y = TALL[mic.h]; stand.position.set(mic.x, GY, mic.z); pole.scale.y = y; pole.position.y = y / 2; head.position.y = y; head.rotation.y = mic.a; heart.position.set(mic.x, GY + .5, mic.z); heart.rotation.z = -mic.a; }

// a bird of our own, so there is always one to listen for
const post = new T.Group(); post.visible = false; S.add(post); mesh(post, new T.CylinderGeometry(.7, .8, 9, 8), 0x7a5c3c, 0, 4.5, 0);
let bird = null; for (const g of S.children) if (g.isGroup && g.children.some(m => m.geometry && m.geometry.type === 'ConeGeometry' && m.material.color.getHex() === 0xe6a23a)) { if (!bird || g.visible) bird = g; }
if (bird) { bird = bird.clone(); bird.position.set(0, 9, 0); bird.rotation.set(0, 0, 0); bird.scale.setScalar(.85); bird.visible = true; post.add(bird); }

const bug = new T.Group(); bug.visible = false; S.add(bug); mesh(bug, new T.SphereGeometry(.9, 12, 9), 0x3c5a24, 0, 0, 0).scale.set(.8, .7, 1.7); for (const x of [-1, 1]) mesh(bug, new T.BoxGeometry(.18, 1.7, .18), 0x2b431a, x * .8, .5, -.7).rotation.z = x * -.5;

// ---------- what the mic can hear from where it stands ----------
let src = [], centre = { x: 0, z: 0 }, brief = null, spot = null, placing = false, wind = { a: 0 };
const REACH = 30;
const nearRiver = (x, z) => { let b = null, bd = 1e9; for (const p of RIVER) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = p; } } return [b, Math.sqrt(bd)]; };
function hear(s, m) { // 0 to 1: nearer is louder, and the front of the mic hears best
  let x = s.x, z = s.z, near = 0, y = s.y, ref = s.ref;
  if (s.id === 'river') { const [p] = nearRiver(m.x, m.z); x = p.x; z = p.z; near = 7; } else near = s.r || 0;
  const dx = x - m.x, dz = z - m.z, flat = Math.max(0, Math.hypot(dx, dz) - near), dy = y - TALL[m.h], d = Math.hypot(flat, dy);
  const front = .5 + .5 * Math.cos(Math.atan2(dx, dz) - m.a);
  return clamp((.06 + .94 * front) / (1 + (d / ref) ** 2) * 1.12, 0, 1);
}
const windy = m => clamp([.1, .24, .42][m.h] * (.55 + .9 * (.5 + .5 * Math.cos(wind.a - m.a))), 0, 1);
const LOUD = .5, SOFT = .2, CALM = .32;
const judge = m => { const a = hear(brief.want, m), b = hear(brief.less, m), w = windy(m); return { a, b, w, ok: [a >= LOUD, b <= SOFT, w <= CALM] }; };
function keepOut(m) { const d = Math.hypot(m.x - centre.x, m.z - centre.z); if (d > REACH) { m.x = centre.x + (m.x - centre.x) * REACH / d; m.z = centre.z + (m.z - centre.z) * REACH / d; }
  for (const [s, r] of blocks()) { const q = r * .72, dx = m.x - s.c.x, dz = m.z - s.c.z, e = Math.hypot(dx, dz); if (e < q) { m.x = s.c.x + (e ? dx / e : 1) * q; m.z = s.c.z + (e ? dz / e : 0) * q; } }
  const [p, e] = nearRiver(m.x, m.z); if (e < 10.5) { m.x = p.x + (e ? (m.x - p.x) / e : 1) * 10.5; m.z = p.z + (e ? (m.z - p.z) / e : 0) * 10.5; } return m; }
function solve() { for (let r = 0; r <= REACH; r += 5) for (let k = 0, n = r ? 14 : 1; k < n; k++) for (let h = 0; h < 3; h++) for (let j = 0; j < 16; j++) { const q = k / n * Math.PI * 2, m = keepOut({ x: centre.x + Math.sin(q) * r, z: centre.z + Math.cos(q) * r, a: j / 16 * Math.PI * 2, h }); if (judge(m).ok.every(Boolean)) return m; } return null; }

// where are we, and who is playing here
const roomFor = () => screen === 'sit' || screen === 'walk' ? SC.at || 'maple' : screen === 'pedals' ? 'pedals' : screen === 'recorder' && !has ? 'rec' : ['home', 'game', 'wind', 'look'].includes(screen) ? 'maple' : null;
function setUp() {
  const at = roomFor(), all = blocks(), me = at && all.find(([s]) => s.id === at);
  if (me) { // stand at the edge of the instrument, on the side that faces the middle of the field
    const c = me[0].c, d = Math.hypot(c.x, c.z); centre = d > 1 ? { x: c.x * (1 - (me[1] * .9) / d), z: c.z * (1 - (me[1] * .9) / d) } : { x: 0, z: me[1] + 4 };
  } else centre = screen === 'field' ? { x: 0, z: 40 } : { x: H.x, z: H.z };
  wind.a = Math.random() * Math.PI * 2; src = [];
  if (nearRiver(centre.x, centre.z)[1] < REACH + 14) src.push({ id: 'river', x: 0, z: 0, y: 0, ref: 12 });
  all.filter(([s]) => !['sun', 'store', 'rec'].includes(s.id)).map(([s, r]) => [s, r, Math.hypot(s.c.x - centre.x, s.c.z - centre.z) - r]).filter(q => q[2] < REACH - 4).sort((a, b) => a[2] - b[2]).slice(0, 2).forEach(([s, r]) => src.push({ id: s.id, x: s.c.x, z: s.c.z, y: 7, r: r * .7, ref: 12 }));
  const tree = WD.map(t => [t, Math.hypot(t.x - centre.x, t.z - centre.z)]).filter(q => q[1] > 9 && q[1] < REACH - 4).sort((a, b) => a[1] - b[1])[0]; if (tree) src.push({ id: 'leaves', x: tree[0].x, z: tree[0].z, y: 13, ref: 11 });
  let best = null; for (let i = 0; i < 60 && !best; i++) { const a = Math.random() * 6.283, r = 16 + Math.random() * 12, x = centre.x + Math.sin(a) * r, z = centre.z + Math.cos(a) * r;
    if (nearRiver(x, z)[1] > 13 && all.every(([s, q]) => Math.hypot(s.c.x - x, s.c.z - z) > q * .85)) best = { x, z }; }
  if (!best) best = { x: centre.x + 14, z: centre.z }; post.position.set(best.x, GY, best.z); src.push({ id: 'bird', x: best.x, z: best.z, y: 12, ref: 10 });
  if (src.length < 3) { const dx = best.x - centre.x, dz = best.z - centre.z, q = Math.hypot(dx, dz) || 1, m = keepOut({ x: centre.x - dx / q * 20, z: centre.z - dz / q * 20 }); src.push({ id: 'cricket', x: m.x, z: m.z, y: 1, ref: 10 }); bug.position.set(m.x, GY + 1.2, m.z); }
  // the next brief is whatever the tape has least of; at an instrument, the instrument
  const count = id => TRACKS.filter(t => t.of === id).length, order = src.slice().sort((a, b) => (b.id === at) - (a.id === at) || count(a.id) - count(b.id) || Math.random() - .5);
  brief = null; let first = null; for (const want of order) { for (const less of src.slice().sort(() => Math.random() - .5)) { if (less === want) continue; brief = { want, less }; first = first || brief; for (let k = 0; k < 6; k++) { if (solve()) return; wind.a += 1.05; } } } brief = first;
}

// ---------- sound: each source has its own line to the mic ----------
let bus = null; const voice = {};
function sound() {
  if (!ac) return null; if (bus && bus.ac === ac) return bus;
  const g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
  bus = { ac, mix: g(0), ear: g(.8), tape: g(2), room: g(1), tone: ac.createBiquadFilter(), dest: ac.createMediaStreamDestination(), next: 0, step: 0 };
  bus.tone.type = 'lowpass'; bus.tone.frequency.value = 12000; bus.mix.connect(bus.ear).connect(ac.destination); bus.mix.connect(bus.tape).connect(bus.dest); bus.out = g(1); bus.tape.connect(bus.out);
  // the site's own strings reach the tape through here, so where the mic stands is what you get
  bus.room.connect(bus.tone).connect(bus.dest); bus.tone.connect(bus.out); bus.room.stream = bus.dest.stream; bus.room.tap = bus.out; // the desk listens at bus.out
  const n = ac.sampleRate * 4, nb = ac.createBuffer(1, n, ac.sampleRate), d = nb.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * .6 + (Math.random() * 2 - 1) * .4; d[i] = p; }
  const noise = (f, q, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), o = g(0), k = g(v); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(k).connect(o).connect(bus.mix); s.start(0, Math.random() * 3); return o; };
  voice.river = noise(720, .5, 1.1); const top = noise(1700, 1.4, .8); voice.river2 = top; const lfo = ac.createOscillator(), lg = g(.25); lfo.frequency.value = 2.3; lfo.connect(lg).connect(top.gain); lfo.start(); voice.leaves = noise(3400, .6, .55); { const l = ac.createOscillator(), k = g(.3), n = voice.leaves, o = g(.7); n.disconnect(); n.connect(o).connect(bus.mix); l.frequency.value = .37; l.connect(k).connect(o.gain); l.start(); } voice.wind = noise(210, .5, 1.8);
  return bus;
}
function line(id) { if (!voice[id]) { voice[id] = ac.createGain(); voice[id].gain.value = 0; voice[id].connect(bus.mix); } return voice[id]; }
const BASE = { maple: 130.81, nomex: 196, hurdy: 98, metal: 261.63, santoor: 293.66, stone: 110, solar: 392, diy: 327, pedals: 164.8 }, STEP = [1, 1.5, 1.25, 2, 1.5, 5 / 3, 1.25, 1.125];
function play(id, t, k) {
  const o = line(id), f = (BASE[id] || 196) * STEP[k % 8];
  if (id === 'bird') { if (k % 4) return; const go = calm ? 0 : 1; post.userData.sing = go * performance.now(); [[0, .22, 2500, 2500], [.27, .09, 3750, 3750], [.4, .08, 3100, 3100], [.52, .3, 3700, 2700]].forEach(([at, d, a, b]) => { const q = ac.createOscillator(), g = ac.createGain(); q.frequency.setValueAtTime(a, t + at); q.frequency.linearRampToValueAtTime(b, t + at + d); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(.3, t + at + .02); g.gain.linearRampToValueAtTime(0, t + at + d); q.connect(g).connect(o); q.start(t + at); q.stop(t + at + d + .02); }); return; }
  if (id === 'cricket') { if (k % 2) return; for (let i = 0; i < 4; i++) { const q = ac.createOscillator(), g = ac.createGain(), at = t + i * .045; q.frequency.value = 4186; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.2, at + .008); g.gain.linearRampToValueAtTime(0, at + .034); q.connect(g).connect(o); q.start(at); q.stop(at + .04); } return; }
  if (id === 'hurdy') { if (k % 4) return; for (const [h, v] of [[1, .12], [1.5, .08], [2, .05]]) { const q = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); q.type = 'sawtooth'; q.frequency.value = 98 * h * (1 + Math.random() * .003); l.frequency.value = 1100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(0, t + 2.1); q.connect(l).connect(g).connect(o); q.start(t); q.stop(t + 2.2); } return; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = ks(f, id === 'stone' ? .3 : 1); g.gain.value = .75; s.connect(g).connect(o); s.start(t);
}
const busy = id => REC.on && ((screen === 'sit' && SC.at === id) || (screen === 'pedals' && id === 'pedals')); // you are playing it yourself now
function listen() {
  if (!bus) return; const t = ac.currentTime, on = placing || (REC.on && spot), set = (n, v) => n && n.gain.setTargetAtTime(v, t, .07);
  set(bus.mix, on ? 1 : 0); set(bus.ear, muted ? 0 : .8); const heard = {};
  if (on) { for (const s of src) heard[s.id] = hear(s, mic); while (bus.next < t + .35) { if (bus.next < t) bus.next = t + .05; for (const s of src) if (s.id !== 'river' && s.id !== 'leaves' && !busy(s.id)) play(s.id, bus.next, bus.step); bus.next += .52; bus.step++; } }
  for (const id in voice) if (id !== 'wind' && id !== 'river2') set(voice[id], (heard[id] || 0) ** 1.4 * (id === 'river' ? .5 : .8)); set(voice.river2, (heard.river || 0) ** 1.6 * .5); set(voice.wind, on ? windy(mic) ** 1.5 * .8 : 0);
  if (REC.on && spot) { // how far the mic is from what you are playing right now
    const at = roomFor(), b = at && blocks().find(([s]) => s.id === at), v = b ? hear({ x: b[0].c.x, z: b[0].c.z, y: 7, r: b[1] * .7, ref: 14 }, mic) : hear({ x: H.x, z: H.z, y: 8, r: 3, ref: 16 }, mic);
    set(bus.room, .3 + 1.3 * v); bus.tone.frequency.setTargetAtTime(1200 + 12000 * v, t, .1); }
}
setInterval(listen, 90);

// ---------- the mic game ----------
const mg = document.createElement('div'); mg.id = 'mg'; mg.hidden = true; mg.setAttribute('role', 'dialog'); mg.setAttribute('aria-label', 'Place the microphone');
mg.innerHTML = `<div class="hd"><div class="br"><b id="mgb"></b><span id="mgs"></span></div><button id="mgx" aria-label="Close without recording">✕</button></div><div id="mgl"></div>
<button class="aim" id="mga" aria-label="Turn the microphone. Left and right arrow keys turn it."><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-6 7 6 7M19 7l6 7-6 7M3 14h22"/></svg></button>
<div class="ft"><div class="ck">${[0, 1, 2].map(i => `<div id="ck${i}"><span></span><i><b></b><u></u></i></div>`).join('')}</div><div class="hh"><span>Mic height</span>${['Low', 'Middle', 'High'].map((n, i) => `<button data-h="${i}">${n}</button>`).join('')}</div><button class="go" id="mgr">● Record</button></div>`;
document.body.append(mg);
const el = i => document.getElementById(i), eye = new T.PerspectiveCamera(36, 1, 2, 9000), look = V(0, 0, 0), from = { p: V(0, 0, 0), q: new T.Quaternion(), u: 1 };
let moved = false, won = false, begin = null, last = null;
const real = ren.render.bind(ren); let cut0 = 60;
ren.render = (s, c) => { if (placing) { if (c === cam) { frame(); real(s, eye); } } else { if (post.visible) hop(); real(s, c); } };
function hop() { if (!bird) return; const a = (performance.now() - (post.userData.sing || -9e9)) / 1000; bird.position.y = 9 + (a < .85 ? Math.abs(Math.sin(a * 16)) * .5 : 0); bird.rotation.x = a < .85 ? -.2 : 0; }
const box = () => { const r = ren.domElement.getBoundingClientRect(); return r.width ? r : { left: 0, top: 0, width: innerWidth, height: innerHeight }; };
function aimCam() {
  const r = box(), ft = mg.querySelector('.ft').offsetHeight, hd = mg.querySelector('.hd').offsetHeight + 12, th = Math.tan(18 * Math.PI / 180), free = Math.max(140, r.height - ft - hd);
  eye.aspect = r.width / r.height; const d = Math.max((REACH + 5) / (th * eye.aspect), (REACH * .92 + 4) * r.height / (free * th)), out = Math.hypot(centre.x, centre.z), a = out < 25 ? 0 : Math.atan2(-centre.x, -centre.z), e = 1.02;
  look.set(centre.x, GY + 2, centre.z); eye.position.set(centre.x + Math.sin(a) * Math.cos(e) * d, GY + Math.sin(e) * d, centre.z + Math.cos(a) * Math.cos(e) * d); eye.lookAt(look);
  eye.setViewOffset(r.width, r.height, 0, (ft - hd) / 2, r.width, r.height); eye.updateProjectionMatrix();
}
const toPx = (x, y, z) => { const r = box(), v = V(x, y, z).project(eye); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; };
function ground(px, py) { const r = box(), v = V((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2, .5).unproject(eye).sub(eye.position).normalize(), k = (GY - eye.position.y) / Math.min(-.05, v.y); return [eye.position.x + v.x * k, eye.position.z + v.z * k]; }
function frame() {
  aimCam(); if (from.u < 1) { from.u = Math.min(1, (performance.now() - from.t) / 700); const k = from.u * from.u * (3 - 2 * from.u), p = eye.position.clone(), q = eye.quaternion.clone(); eye.position.copy(from.p).lerp(p, k); eye.quaternion.copy(from.q).slerp(q, k); }
  eye.updateMatrixWorld(); hop(); setStand(); CUT.value = eye.position.distanceTo(look) + 10; // lift the treetops away
  const j = judge(mic), W = box().width, vals = [j.a, j.b, j.w], lim = [LOUD, SOFT, CALM];
  for (let i = 0; i < 3; i++) { const c = el('ck' + i); c.className = j.ok[i] ? 'ok' : ''; c.querySelector('b').style.width = vals[i] * 100 + '%'; c.querySelector('u').style.left = lim[i] * 100 + '%'; }
  src.forEach(s => { if (!s.lb) return; let x = s.x, z = s.z; if (s.id === 'river') { const [p] = nearRiver(mic.x, mic.z); x = p.x; z = p.z; } const q = toPx(x, GY + s.y + 5, z), w = s.lb.offsetWidth; s.lb.style.transform = `translate(${clamp(q[0] - w / 2, 6, W - w - 6)}px,${q[1] - 30}px)`; s.lb.querySelector('b').style.width = hear(s, mic) * 100 + '%'; });
  const p = toPx(mic.x + Math.sin(mic.a) * 20, GY + .5, mic.z + Math.cos(mic.a) * 20); el('mga').style.transform = `translate(${clamp(p[0], 30, W - 30)}px,${p[1]}px)`;
  // one hint at a time: the next thing to try
  const s = brief.want, tx = s.id === 'river' ? nearRiver(mic.x, mic.z)[0] : s, off = Math.abs(wrap(Math.atan2(tx.x - mic.x, tx.z - mic.z) - mic.a));
  const tip = j.ok.every(Boolean) ? 'That’s the spot. Record when you’re ready.' : !moved ? 'Drag to move the mic. Turn it with the round handle.' : !j.ok[0] ? (off > .8 ? 'Turn the mic toward ' + lower(s.id) + '.' : 'Closer. Drag the mic toward ' + lower(s.id) + '.') : !j.ok[1] ? 'Now turn its back to ' + lower(brief.less.id) + '.' : 'Too much wind. Lower the mic, or turn it.';
  if (el('mgs').textContent !== tip) el('mgs').textContent = tip;
  const w = j.ok.every(Boolean); if (w !== won) { won = w; mg.classList.toggle('win', w); el('mgr').textContent = w ? '● Record from here' : '● Record anyway'; if (w && ac && !muted) [523.25, 784.9].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1; o.frequency.value = f; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.0005, t + .5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); }); }
}
function heightBtns() { mg.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === mic.h)); }
function place(then) {
  audio(); sound(); begin = then; const was = spot && Math.hypot(spot.cx - H.x, spot.cz - H.z) < 6 && !roomFor(); setUp();
  if (was) keepOut(mic); else { const a = Math.random() * 6.283; mic.x = centre.x + Math.sin(a) * 9; mic.z = centre.z + Math.cos(a) * 9; mic.a = Math.random() * 6.283; mic.h = 1; keepOut(mic); }
  if (judge(mic).ok.every(Boolean)) mic.a += Math.PI; // a new take always needs a fresh ear
  H.key = {}; H.to = H.f = H.st = null; const pad = el('stick'); if (pad) pad.style.display = 'none';
  el('mgb').textContent = 'Catch ' + lower(brief.want.id) + '. Keep ' + lower(brief.less.id) + ' quiet.'; const sh = id => NAME[id];
  [sh(brief.want.id) + ' loud', sh(brief.less.id) + ' soft', 'Little wind'].forEach((t, i) => el('ck' + i).firstChild.textContent = t);
  const L = el('mgl'); L.textContent = ''; src.forEach(s => { const d = document.createElement('div'); d.className = 'lb' + (s === brief.want ? ' want' : ''); d.textContent = NAME[s.id]; d.insertAdjacentHTML('beforeend', '<i><b></b></i>'); L.append(d); s.lb = d; });
  won = null; moved = false; from.p.copy(cam.position); from.q.copy(cam.quaternion); from.u = calm ? 1 : 0; from.t = performance.now(); last = document.activeElement;
  cut0 = CUT.value; placing = true; document.body.classList.add('mic'); note8.hidden = true; heightBtns(); setStand(); stand.visible = heart.visible = post.visible = true; sheet(false); mg.hidden = false; el('mgr').focus({ preventScroll: true }); dress();
}
function leave() { placing = false; CUT.value = cut0; document.body.classList.remove('mic'); heart.visible = false; mg.hidden = true; dress(); if (last && last.isConnected) last.focus({ preventScroll: true }); }
el('mgx').onclick = () => { leave(); stand.visible = post.visible = false; spot = null; begin = null; };
el('mgr').onclick = () => { const j = judge(mic); spot = { cx: H.x, cz: H.z, of: brief.want.id, good: j.ok.filter(Boolean).length }; const f = begin; begin = null; leave(); if (f) f(); dress(); };
mg.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { mic.h = +b.dataset.h; moved = true; heightBtns(); });
let grab = null;
mg.addEventListener('pointerdown', e => { if (e.target.closest('.ft,.hd')) return; e.preventDefault(); grab = { id: e.pointerId, turn: !!e.target.closest('.aim'), at: ground(e.clientX, e.clientY) }; mg.setPointerCapture(e.pointerId); });
mg.addEventListener('pointermove', e => { if (!grab || grab.id !== e.pointerId) return; moved = true; const g = ground(e.clientX, e.clientY); if (grab.turn) mic.a = Math.atan2(g[0] - mic.x, g[1] - mic.z); else { mic.x += g[0] - grab.at[0]; mic.z += g[1] - grab.at[1]; keepOut(mic); } grab.at = g; });
for (const n of ['pointerup', 'pointercancel']) mg.addEventListener(n, e => { if (grab && grab.id === e.pointerId) grab = null; });
addEventListener('keydown', e => { if (!placing) return; e.stopImmediatePropagation(); const k = e.key; if (k === 'Escape') { el('mgx').click(); return; } if (!k.startsWith('Arrow')) return; e.preventDefault(); moved = true;
  if (document.activeElement === el('mga') || e.shiftKey) { mic.a += k === 'ArrowLeft' || k === 'ArrowUp' ? .14 : -.14; return; } const a = Math.atan2(eye.position.x - look.x, eye.position.z - look.z), s = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; mic.x += (s[0] * Math.cos(a) + s[1] * Math.sin(a)) * 1.6; mic.z += (-s[0] * Math.sin(a) + s[1] * Math.cos(a)) * 1.6; keepOut(mic); }, true);

// ---------- takes are kept in this browser, so a reload does not lose them ----------
// Each take is stored as it is made and removed when it is deleted. Nothing leaves the device.
const shelf = (() => {
  let db = null, works = true, faders = 0; const known = new Set();
  const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('field8', 1); q.onupgradeneeded = () => { q.result.createObjectStore('takes', { keyPath: 'id' }); q.result.createObjectStore('mix'); }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); }));
  const run = async (store, how, job) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(store, how), q = job(t.objectStore(store)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  return {
    get works() { return works; },
    async load() { try { const all = (await run('takes', 'readonly', s => s.getAll())).sort((a, b) => a.when - b.when), mix = await run('mix', 'readonly', s => s.get('faders')) || {}; for (const r of all.slice(8)) known.add(r.id); return all.slice(0, 8).map(r => { known.add(r.id); const { data, type, ...t } = r; return Object.assign(t, { blob: new Blob([data], { type }), fader: mix[r.id] || null }); }); } catch (e) { works = false; return []; } },
    async add(t) { try { if (!t.id) { t.when = Date.now(); t.id = t.when + '-' + Math.random().toString(36).slice(2, 8); } const r = { id: t.id, when: t.when, of: t.of ?? null, name: t.name || '', place: t.place || '', good: t.good || 0, ext: t.ext, sec: t.sec || 0, pk: t.pk || null, type: t.blob.type, data: await t.blob.arrayBuffer() }; if (!TRACKS.includes(t)) return true; await run('takes', 'readwrite', s => s.put(r)); known.add(t.id); works = true; if (!TRACKS.includes(t)) { known.delete(t.id); await run('takes', 'readwrite', s => s.delete(t.id)); return true; } /* deleted while it was being saved: do not let it come back */ try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} return true; } catch (e) { works = false; return false; } },
    async clear() { known.clear(); try { await run('takes', 'readwrite', s => s.clear()); await run('mix', 'readwrite', s => s.clear()); works = true; } catch (e) { works = false; } },
    prune(list) { const here = new Set(list.map(t => t.id)); for (const id of [...known]) if (!here.has(id)) { known.delete(id); run('takes', 'readwrite', s => s.delete(id)).catch(() => {}); } },
    mix(list, vol, mute) { clearTimeout(faders); faders = setTimeout(() => { const m = {}; list.forEach((t, i) => { if (t.id) m[t.id] = [mute[i] ?? vol[i], mute[i] != null]; }); run('mix', 'readwrite', s => s.put(m, 'faders')).catch(() => {}); }, 300); },
    get says() { return works ? 'Takes stay in this browser until you delete them.' : 'This browser can’t keep takes. Email them before you leave the page.'; }
  };
})();

// ---------- recording: place the mic first, every time ----------
const take0 = takeRec;
// a take with no make-believe mic: forget the last spot, or its neighbors would go on playing into every take after it
function plain() { if (!REC.on) { spot = null; if (window.DESK) window.DESK.placed = false; stand.visible = post.visible = false; const at = screen === 'pedals' ? 'pedals' : screen === 'sit' ? SC.at : null; tag = at && NAME[at] ? { of: at, good: 0 } : window.WILDS && window.WILDS.on ? { of: 'wild-' + window.WILDS.on, good: 0 } : null; } take0(); }
takeRec = () => {
  if (REC.on) { take0(); setTimeout(() => { if (!REC.on) { stand.visible = post.visible = false; dress(); } }, 60); return; }
  if (window.DESK && (window.DESK.input === 'mic' || !window.DESK.set.place)) { plain(); return; } // straight to the tape: only what you play
  if (TRACKS.length >= 8 && !(window.DESK && window.DESK.punching)) { sheet(true); if (window.DESK) { window.DESK.tab('tape'); window.DESK.say('The tape is full. Blend the tracks into one to keep going.'); } return; }
  place(() => { sound(); REC.dest = bus.room; fxWired = null; if (window.DESK) window.DESK.placed = true; tag = { of: spot.of, good: spot.good }; take0(); listen(); if (!REC.on) { stand.visible = post.visible = false; } });
};
let tag = null;
function named() { TRACKS.forEach((t, i) => { if (t.of === undefined) { Object.assign(t, tag && i === TRACKS.length - 1 ? tag : { of: null, good: 0 }); peaks(t); if (tag) { tag = null; done8(); } } }); }
async function peaks(t) { const was = t.blob; try { const b = t.buf || await ac.decodeAudioData(await t.blob.arrayBuffer()), d = b.getChannelData(0), n = 120, k = Math.max(1, Math.floor(d.length / n)); let top = .02; t.pk = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * k; j < (i + 1) * k; j += 8) m = Math.max(m, Math.abs(d[j] || 0)); top = Math.max(top, m); return m; }).map(v => v / top); t.sec = b.duration; } catch (e) { t.pk = Array(120).fill(.3); } if (window.DESK) window.DESK.draw(); if (!f8s.hidden && el('f8c')) lanes(); if (TRACKS.includes(t)) { await shelf.add(t); if (!TRACKS.includes(t)) shelf.prune(TRACKS); if (!shelf.works) { note8.hidden = false; note8.firstChild && (note8.firstChild.textContent = shelf.says); } } }

// ---------- the Field-8 in your hand: eight faders, anywhere in the field ----------
const f8 = document.createElement('button'); f8.id = 'f8'; f8.hidden = true; const ICON = '<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="1" y="1" width="62" height="32" rx="4" fill="#24473a" stroke="#0c1c15" stroke-width="2"/><rect x="6" y="6" width="28" height="12" fill="#071018"/><path d="M8 9h22M8 12h16M8 15h20" stroke="#7fe0a2" stroke-width="1.6"/><circle cx="43" cy="12" r="5" fill="#d63a2e"/><circle cx="55" cy="12" r="3.6" fill="#8d8f8c"/>' + Array.from({ length: 8 }, (_, i) => `<rect x="${7 + i * 6.5}" y="${22 + (i * 5) % 4}" width="4.4" height="5" fill="${i % 2 ? '#f6c531' : '#f2e8cf'}"/>`).join('') + '</svg>'; document.body.append(f8);
const f8s = document.createElement('section'); f8s.id = 'f8s'; f8s.hidden = true; f8s.setAttribute('role', 'dialog'); f8s.setAttribute('aria-label', 'Field-8 mixer'); document.body.append(f8s);
let sel = 0; const quiet = {};
f8.onclick = () => { audio(); if (!has) { carry(true); face(); } sheet(true); };
function face() { const show = HERE.includes(screen) && screen !== 'recorder' && !(screen === 'field' && SC.menu); f8.hidden = !show; f8.classList.toggle('off', !has); const t = has ? 'Mixer' : 'Take the Field-8'; if (f8.dataset.t !== t) { f8.dataset.t = t; f8.innerHTML = ICON + t; } }
function sheet(v) { if (v && window.DESK) { window.DESK.open(true); return; } if (v) { sel = clamp(sel, 0, Math.max(0, TRACKS.length - 1)); draw(); f8s.hidden = false; lanes(); el('f8x').focus({ preventScroll: true }); } else if (!f8s.hidden) { f8s.hidden = true; } }
const label = (t, i) => t && t.name ? t.name : t && t.of ? NAME[t.of] : 'Track ' + (i + 1);
function lanes() {
  const c = el('f8c'); if (!c) return; const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; const x = c.getContext('2d'); x.scale(r, r); const lh = h / 8;
  for (let i = 0; i < 8; i++) { const y = i * lh, t = TRACKS[i], v = VOL[i]; x.fillStyle = i === sel && t ? '#22392f' : i % 2 ? '#0c1822' : '#101f2a'; x.fillRect(0, y, w, lh - 1); x.fillStyle = t ? '#f7f3e8' : '#62747b'; x.font = '700 13px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillText(i + 1 + (t ? '  ' + label(t, i) : ''), 8, y + lh / 2);
    if (t && t.pk) { const x0 = 118, W = w - x0 - 34, n = t.pk.length; x.fillStyle = quiet[i] != null ? '#55645d' : '#7fe0a2'; t.pk.forEach((p, k) => { const b = Math.max(1, p * (lh - 5) * (.25 + .75 * v)); x.fillRect(x0 + k / n * W, y + lh / 2 - b / 2, Math.max(1, W / n * .65), b); }); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(w - 26 + k * 9, y + lh / 2, 3, 0, 7); x.fillStyle = k < t.good ? '#f6c531' : '#33444c'; x.fill(); } } }
}
function draw() {
  const n = TRACKS.length, t = TRACKS[sel], on = playing.length > 0;
  f8s.innerHTML = `<header><h2>Field-8</h2><button id="f8x" aria-label="Close the mixer">✕</button></header><canvas id="f8c" role="img" aria-label="${n} of 8 tracks recorded"></canvas>${n ? `<p class="kp">${shelf.says}</p>` : ''}
<div class="f8r">${VOL.map((v, i) => `<div><label><input type="range" min="0" max="100" value="${Math.round((quiet[i] ?? v) * 100)}" data-v="${i}" aria-label="Track ${i + 1} loudness"></label><button data-t="${i}" class="${i < n ? 'full' : ''}${i === sel && t ? ' sel' : ''}${quiet[i] != null ? ' mut' : ''}" ${i < n ? '' : 'disabled'} aria-label="Track ${i + 1}">${i + 1}</button></div>`).join('')}</div>
${t ? `<p>${label(t, sel)}${t.sec ? ', ' + Math.round(t.sec) + ' seconds' : ''}. ${['Mic missed all three marks.', 'Mic made 1 of 3 marks.', 'Mic made 2 of 3 marks.', 'Perfect mic spot.'][t.good]}</p><div class="f8t" style="margin-bottom:8px"><button id="f8o">Hear it</button><button id="f8m">${quiet[sel] != null ? 'Unmute' : 'Mute'}</button><button id="f8v">Save</button><button id="f8d">Delete</button></div><button id="f8e" class="em">Email to myself</button>` : '<p>No tracks yet. Press Record, place the mic, and catch the first one.</p>'}
<div class="f8t"><button class="rd" id="f8r" ${n >= 8 ? 'disabled' : ''}>${n >= 8 ? 'Tape is full' : '● Record'}</button>${n ? `<button id="f8p">${on ? '■ Stop' : '▶ Play all'}</button>` : ''}<button class="tx" id="f8b">Put it back on the table</button></div>`;
  const click = (i, f) => { const b = el(i); if (b) b.onclick = f; }, again = id => { draw(); lanes(); const b = el(id) || el('f8x'); b.focus({ preventScroll: true }); };
  click('f8x', () => { sheet(false); f8.focus({ preventScroll: true }); }); click('f8r', () => { sheet(false); takeRec(); });
  const roll = list => { playTracks(list); playing.forEach(a => a.addEventListener('ended', () => { playing = playing.filter(b => b !== a); if (!playing.length && !f8s.hidden) again('f8p'); })); };
  click('f8p', () => { if (playing.length) hush(); else roll(TRACKS); again('f8p'); }); click('f8o', () => { roll([t]); again('f8o'); });
  click('f8m', () => { if (quiet[sel] != null) { const v = quiet[sel]; delete quiet[sel]; setVol(sel, v); } else { quiet[sel] = VOL[sel]; setVol(sel, 0); } if (kept) shelf.mix(TRACKS, VOL, quiet); again('f8m'); });
  click('f8v', async e => { const b = e.currentTarget; try { await saveFile(label(t, sel) + ' ' + (sel + 1) + '.' + t.ext, t.blob); } catch (x) { b.textContent = 'Not saved'; } });
  click('f8d', e => { const b = e.currentTarget; if (b.textContent === 'Delete') { b.textContent = 'Delete it?'; return; } hush(); const keep = VOL.map((v, i) => quiet[i] ?? v); URL.revokeObjectURL(t.url); TRACKS.splice(sel, 1); keep.splice(sel, 1); keep.push(1); const m = Object.keys(quiet).map(Number).filter(i => i !== sel).map(i => i > sel ? i - 1 : i); for (const k in quiet) delete quiet[k]; keep.forEach((v, i) => { if (m.includes(i)) { quiet[i] = v; setVol(i, 0); } else setVol(i, v); }); sel = Math.max(0, Math.min(sel, TRACKS.length - 1)); render(); again('f8x'); });
  click('f8e', () => { hush(); mail('one'); });
  click('f8b', () => { sheet(false); carry(false); face(); });
  f8s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sel = +b.dataset.t; draw(); lanes(); f8s.querySelector(`[data-t="${sel}"]`).focus({ preventScroll: true }); });
  f8s.querySelectorAll('[data-v]').forEach(f => f.oninput = () => { const i = +f.dataset.v; if (quiet[i] != null) { delete quiet[i]; f8s.querySelector(`[data-t="${i}"]`).classList.remove('mut'); } setVol(i, f.value / 100); lanes(); if (kept) shelf.mix(TRACKS, VOL, quiet); });
}
// ---------- email: the recordings, as sound files any phone can play ----------
// There is no server here. On a phone the share menu hands the files to Mail; without one, they are saved and an email opens to attach them to.
async function decode(t) { return ac.decodeAudioData(await t.blob.arrayBuffer()); }
function wav(b, name) { // 16 bit WAV; one channel when both sides are the same
  const L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L; let two = false, top = 1; for (let i = 0; i < L.length; i++) { if (!two && Math.abs(L[i] - R[i]) > .001) two = true; top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); }
  const c = two ? 2 : 1, n = L.length, v = new DataView(new ArrayBuffer(44 + n * c * 2)), s = (o, x) => { for (let i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true); v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * c * 2, true);
  for (let i = 0, o = 44; i < n; i++) { v.setInt16(o, L[i] / top * 32767, true); o += 2; if (two) { v.setInt16(o, R[i] / top * 32767, true); o += 2; } }
  return new File([v], name, { type: 'audio/wav' });
}
async function mixed(parts, small) { // parts: [buffer, loudness]; all of them together at their fader levels
  const sec = Math.max(...parts.map(p => p[0].duration)), rate = small ? 22050 : ac.sampleRate, O = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(small ? 1 : 2, Math.ceil(sec * rate), rate);
  for (const [b, v] of parts) { const s = O.createBufferSource(), g = O.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(O.destination); s.start(); } return O.startRendering();
}
const MB = 1048576, ROOM = 18 * MB;
async function pack_(what) {
  const file = (t, i) => 'Field-8 ' + (i + 1) + ' ' + label(t, i) + '.wav';
  if (what === 'mix' && window.DESK) { const b = await window.DESK.bounce(); let f = wav(b, 'Field-8 mix.wav'); if (f.size > ROOM) f = wav(await mixed([[b, 1]], true), 'Field-8 mix.wav'); return [f]; }
  if (what === 'mix') { const p = []; for (let i = 0; i < TRACKS.length; i++) p.push([await decode(TRACKS[i]), VOL[i]]); let f = wav(await mixed(p), 'Field-8 mix.wav'); if (f.size > ROOM) f = wav(await mixed(p, true), 'Field-8 mix.wav'); return [f]; }
  const L = what === 'one' ? [[TRACKS[sel], sel]] : TRACKS.map((t, i) => [t, i]), out = []; for (const [t, i] of L) out.push([wav(await decode(t), file(t, i)), t, i]);
  if (out.reduce((a, q) => a + q[0].size, 0) > ROOM) for (const q of out) q[0] = wav(await mixed([[await decode(q[1]), 1]], true), file(q[1], q[2]));
  return out.map(q => q[0]);
}
let turn = 0;
function mail(what) {
  const me = ++turn, t = TRACKS[sel], n = TRACKS.length; let addr = ''; try { addr = localStorage.getItem('field8-email') || ''; } catch (e) {}
  f8s.innerHTML = `<header><h2>Email to myself</h2><button id="f8x" aria-label="Back to the mixer">✕</button></header><div class="f8w">${[['one', 'Just ' + label(t, sel)], ['mix', 'The whole mix'], ['all', 'Every track']].filter(w => n > 1 || w[0] === 'one').map(([k, x]) => `<button data-w="${k}" aria-pressed="${k === what}">${x}</button>`).join('')}</div><p id="f8q" role="status">Getting the sound ready…</p><div id="f8g"></div>`;
  f8s.hidden = false; el('f8x').onclick = () => { turn++; if (window.DESK) { f8s.hidden = true; window.DESK.open(true); return; } draw(); lanes(); el('f8x').focus({ preventScroll: true }); }; el('f8x').focus({ preventScroll: true });
  f8s.querySelectorAll('[data-w]').forEach(b => b.onclick = () => mail(b.dataset.w));
  pack_(what).then(files => { if (me !== turn || !el('f8g')) return;
    const size = files.reduce((a, f) => a + f.size, 0), big = Math.max(.1, size / MB).toFixed(1) + ' MB', q = el('f8q'), g = el('f8g'), many = files.length > 1 ? files.length + ' files' : '1 file';
    const keep = async () => { for (const f of files) { await saveFile(f.name, f); await new Promise(r => setTimeout(r, 350)); } };
    const byHand = () => { q.textContent = many + ', ' + big + '. This saves ' + (files.length > 1 ? 'them' : 'it') + ' to your device and opens an email. Attach ' + (files.length > 1 ? 'them' : 'it') + ' there, then send.';
      g.innerHTML = '<label class="ad">Your email<input id="f8a" type="email" autocomplete="email" inputmode="email"></label><button class="rd" id="f8z">Save and open email</button>'; el('f8a').value = addr;
      el('f8z').onclick = async () => { const to = el('f8a').value.trim(); if (!/^[^\s@?&]+@[^\s@?&]+$/.test(to)) { q.textContent = 'Type your email address first.'; el('f8a').focus(); return; } try { localStorage.setItem('field8-email', to); } catch (e) {}
        try { await keep(); const a = document.createElement('a'); a.href = 'mailto:' + encodeURIComponent(to).replace('%40', '@') + '?subject=' + encodeURIComponent('My Field-8 recordings') + '&body=' + encodeURIComponent('Recorded in the open field, proteinmonochord.net\n\nAttach: ' + files.map(f => f.name).join(', ')); a.click(); q.textContent = 'Saved. Attach ' + files.map(f => f.name).join(', ') + ' to the email, then send it.'; } catch (e) { q.textContent = 'The file could not be saved here.'; } }; };
    let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files })); } catch (e) {}
    if (!can) { byHand(); return; }
    q.textContent = many + ', ' + big + '. Choose Mail in the menu that opens. The recording is already attached: add your address and send.';
    g.innerHTML = '<button class="rd" id="f8z">Open my email</button><button class="tx" id="f8k">Save to this device instead</button>';
    el('f8z').onclick = () => navigator.share({ files, title: 'My Field-8 recordings' }).then(() => { if (me === turn) q.textContent = 'Handed over to the app you chose.'; }, e => { if (e.name !== 'AbortError' && me === turn) byHand(); });
    el('f8k').onclick = () => keep().then(() => { q.textContent = 'Saved.'; }, () => { q.textContent = 'The file could not be saved here.'; });
  }, () => { if (me === turn && el('f8q')) el('f8q').textContent = 'This recording could not be read. Try Save in the mixer.'; });
}
// a small note when a take is done, with email one tap away
const note8 = document.createElement('div'); note8.id = 'f8n'; note8.hidden = true; note8.setAttribute('role', 'status'); document.body.append(note8); let noteT = 0;
function done8() { const i = TRACKS.length - 1; clearTimeout(noteT); note8.innerHTML = '<span></span><button>Email it</button>'; note8.firstChild.textContent = label(TRACKS[i], i) + ' is on track ' + (i + 1) + '.'; note8.hidden = false; note8.lastChild.onclick = () => { note8.hidden = true; sel = i; mail('one'); }; noteT = setTimeout(() => { note8.hidden = true; }, 9000); }
f8s.addEventListener('keydown', e => { if (e.key === 'Escape') { sheet(false); f8.focus({ preventScroll: true }); } e.stopPropagation(); });
addEventListener('resize', () => { if (!f8s.hidden) lanes(); });

const render0 = render;
render = () => { render0(); if (kept) { shelf.prune(TRACKS); shelf.mix(TRACKS, VOL, quiet); } document.body.dataset.at = screen; if (HERE.includes(screen) || REC.on) { el('rec').hidden = false; el('trk').hidden = !TRACKS.length && !REC.on; document.body.classList.toggle('tk', !el('trk').hidden); } named(); face(); dress(); if (!f8s.hidden) { if (f8.hidden) sheet(false); else if (el('f8c')) { draw(); lanes(); } } };
let kept = false;
shelf.load().then(list => { const fresh = TRACKS.splice(0); list = list.slice(0, 8 - fresh.length); list.forEach(t => { t.url = URL.createObjectURL(t.blob); t.of = t.of ?? null; if (!t.name || !/^(memo|r-)/.test(t.of || '')) delete t.name; TRACKS.push(t); }); TRACKS.push(...fresh);
  if (window.DESK) window.DESK.mix(); else list.forEach((t, i) => { if (t.fader) { if (t.fader[1]) quiet[i] = t.fader[0]; setVol(i, t.fader[1] ? 0 : t.fader[0]); } }); kept = true; if (list.length && !placing) render(); });
window.PORTABLE = { get placing() { return placing; }, get brief() { return brief; }, mic, judge: () => judge(mic), solve, src: () => src, get carried() { return has; }, NAME, wav, peaks, label, get shelf() { return shelf; }, get bus() { return bus; }, sound, clearTag() { tag = null; }, noteTake: done8, raw: () => plain(), mail(what, i) { sel = clamp(i || 0, 0, TRACKS.length - 1); mail(what); }, putBack() { carry(false); face(); }, hear, nearRiver, blocks };
render();
})();
