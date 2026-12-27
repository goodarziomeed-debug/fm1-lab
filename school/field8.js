// ---------- the Field-8 in the plein air school: carry it through the forest and the Vermont woods ----------
// Cargo loads this file on /?plein-air. The Field-8 takes the place of the school's own tape machine; the school's mixer stays. It changes none of the school's files:
// it listens to what the school is sounding, asks where you are, and keeps its own eight tracks.
// Everything it draws lives in a sealed layer (a shadow root), so the school's pop-up rules never touch it.
// To undo: take the one script line out of Cargo.
(() => {
if (window.__field8) return; window.__field8 = 1;
// ---------- the school's words about its old tape recorder, said of the Field-8 instead: on the page and aloud ----------
const WORDS = [
  [/Open it from the little tape recorder at the top left\./g, 'Open it from the little mixer at the top left.'],
  [/The tape recorder in the corner records what you hear\./g, 'The Field-8 records what you hear.'],
  [/Four tape recorders are hidden in the forest, and each one you find[\s\S]*?learn the tape loop\./g, 'Tap the Field-8, press Record, and place the microphone. It keeps what you hear on eight tracks while your other takes play along, and you can email your takes to yourself.'],
  [/Open the mixer with the tape machine at the top left/g, 'Open the mixer at the top left'],
  [/The tape machine in the middle of the desk is your recorder:[\s\S]*?the Master does not\./g, 'The Field-8 is your recorder. Tap it, press Record, place the microphone, and tap it again to stop. It keeps eight tracks, and you can email them to yourself. Faders change what it hears; the Master does not.'],
  [/Tap ▤ Arrange above the tape machine/g, 'Tap ▤ Tracks above the mixer'],
  [/Along the bottom: ◀◀ ▶ ■ ● ▶▶ run the recorder \(and the board game’s tile recording\)\. Your SMC-Mixer’s transport and Chocolate Plus pedals press the same keys\./g, 'Your SMC-Mixer’s transport and Chocolate Plus pedals run the Field-8: record, play and stop. While you record a tile in the board game, they run that.'],
  [/ Bring two tape recorders and they teach you the tape loop\./g, ''], [/Bring in the tape machine’s takes and the board game/g, 'Bring in your Field-8 takes and the board game'], [/record on the tape machine or play the board game first/g, 'record on the Field-8 or play the board game first'],
  [/Put the last on the tape/g, 'Put the last on the Field-8'], [/^On the tape$/g, 'On the Field-8'], [/Your voice is on tape\./g, 'Your voice is recorded.'], [/(Open|Minimize) the mixer and tape machine/g, '$1 the mixer'],
  [/Record a little piece here with the tape, and it keeps the name of this place\./g, 'Record a little piece here with the Field-8, and it keeps the name of this place.']];
const reword = t => { if (!/tape/i.test(t) && !/Along the bottom: ◀◀/.test(t)) return t; for (const [a, b] of WORDS) t = t.replace(a, b); return t; };
const rewordIn = n => { if (n.nodeType === 3) { const t = reword(n.data); if (t !== n.data) n.data = t; } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|CANVAS|IFRAME)$/.test(n.tagName)) { const w = document.createTreeWalker(n, 4); let q; while ((q = w.nextNode())) if (q.data.length < 4000 && !/^(SCRIPT|STYLE)$/.test(q.parentNode.tagName)) { const t = reword(q.data); if (t !== q.data) q.data = t; } } };
if (!/(^|[?&])plein-air/.test(location.search) && !/still/.test(location.hash) && !window.__gi) { // you can also step in from the front page without a reload
  const t = setInterval(() => { if (window.__gi) { clearInterval(t); start(); } }, 1500); return; }
const wait = setInterval(() => { if (window.__gi && window.__walk) { clearInterval(wait); start(); } }, 500);

function start() {
const raf = window.requestAnimationFrame.bind(window); // kept from the start: the school holds its own frames while you are in the woods
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = document.documentElement, G = window.__gi;

// ---------- the sealed layer ----------
const host = document.createElement('div'); host.id = 'field8'; host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483500'; document.body.append(host);
const root = host.attachShadow({ mode: 'open' }), el = i => root.getElementById(i);
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown', 'keyup']) host.addEventListener(t, e => e.stopPropagation());
const css = document.createElement('style'); css.textContent = `
*{box-sizing:border-box}button{border:0;border-radius:14px;background:#efeadf;color:#1c2821;cursor:pointer;touch-action:manipulation}button:disabled{opacity:.4}
#f8{position:fixed;right:calc(10px + var(--ttmenu,0px) + env(safe-area-inset-right,0px));bottom:max(calc(var(--ttdesk,0px) + 50px),174px);width:76px;padding:7px 6px 6px;border-radius:12px;background:#1c3229;color:#f6c531;font:700 13px/1.15 system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.5)}
@media(min-width:821px){#f8{bottom:max(calc(var(--ttdesk,0px) + 66px),174px)}}
#f8.up{right:calc(156px + var(--ttmenu,0px) + env(safe-area-inset-right,0px));bottom:calc(var(--ttdesk,0px) + 50px)}
#f8[hidden],#f8s[hidden],#mg[hidden],#f8n[hidden]{display:none}#f8 svg{display:block;width:100%;height:auto;margin-bottom:4px}#f8.on{background:#d63a2e;color:#fff}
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
#mg .lb.want{background:#ff8c28;color:#1c2821}#mg .lb.want i b{background:#1c2821}
#mg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
@media(max-height:620px){#f8s canvas{height:110px}.f8r input{height:80px}#mg .hh,#mg .ck{margin-bottom:6px}#mg .br span{display:none}}`; root.append(css);

// ---------- where you are, in either world ----------
// Both worlds are measured the same way here: you at the middle, thirty steps to the edge of what the mic can reach.
const REACH = 30, inWoods = () => { const f = document.querySelector('iframe[name=ttwoods]'); return f && f.contentWindow && f.contentWindow.__woods ? f.contentWindow : null; };
const look = w => { try { return w.__f8 || (w.__f8 = w.eval('({trees,BR,INSTR,CH,FOLK,YURT,PLACES,me,Sound})')); } catch (e) { return null; } };
const riverX = z => -3.6 + Math.sin(z * .28) * .9 + Math.sin(z * .11) * .6; // the forest's river, as the school draws it
const TITLE = { bowls: 'Singing bowls', fokker: 'Fokker organ', boo: 'Boo', gong: 'Gong' };
const nice = s => { s = String(s).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
let trunks = null;
function forestTrees() { // trunks, read out of the scene once
  if (trunks) return trunks; trunks = []; const m = new G.T.Matrix4(), p = new G.T.Vector3(), q = new G.T.Quaternion(), s = new G.T.Vector3();
  try { G.scene.traverse(o => { if (!o.isInstancedMesh || !/Cylinder/.test(o.geometry.type || '')) return; const n = o.instanceMatrix.count; for (let i = 0; i < n && trunks.length < 900; i++) { o.getMatrixAt(i, m); m.decompose(p, q, s); if (s.y > 1 && s.y < 12 && s.x < .5) trunks.push([p.x, p.z, s.y]); } }); } catch (e) {} return trunks;
}
function survey() { // everything near you, in steps from where you stand
  const w = inWoods(), S = w && look(w), out = { woods: !!S, src: [], trees: [], line: [], solid: [] };
  if (S) { const k = REACH / 16, cx = S.me.x, cz = S.me.z, put = (x, z) => [(x - cx) * k, (z - cz) * k], near = (x, z, r) => Math.hypot(x - cx, z - cz) < r;
    out.half = 4.4; out.place = S.PLACES.map(p => [p.name, Math.hypot(p.x - cx, p.z - cz)]).sort((a, b) => a[1] - b[1])[0]; out.place = out.place ? out.place[0] : 'The Vermont woods'; out.face = Math.PI - S.me.yaw;
    S.trees.forEach(t => { if (near(t.x, t.z, 26)) out.trees.push([...put(t.x, t.z), (t.k === 'pine' ? 5.2 : 4.2) * (t.s || 1), 'rgb(' + t.c.map(v => clamp(v * 235, 0, 255) | 0) + ')', t.k]); });
    S.BR.forEach(p => { if (near(p[0], p[1], 60)) out.line.push(put(p[0], p[1])); });
    S.INSTR.forEach(o => { if (near(o.x, o.z, 14)) { const [x, z] = put(o.x, o.z); out.src.push({ id: 'i:' + o.name, name: o.name, say: 'the ' + o.name, x, z, y: 6, r: 2, ref: 12, f: 196, kind: 'string' }); } });
    S.CH.forEach((c, i) => { if (near(c.x, c.z, 14)) { const [x, z] = put(c.x, c.z); out.src.push({ id: 'chime' + i, name: 'Wind chimes', say: 'the wind chimes', x, z, y: 10, r: 2, ref: 12, f: 523, kind: 'bell' }); } });
    if (near(S.YURT.x, S.YURT.z, 24)) { const [x, z] = put(S.YURT.x, S.YURT.z); if (Math.hypot(x, z) > 11) out.solid.push([x, z, S.YURT.R * k, 'yurt']); }
  } else { const walk = G.walker || window.__walk, on = walk && walk.walking, cx = on ? walk.me.position.x : 0, cz = on ? walk.me.position.z : 1.2, k = REACH / 4.2, put = (x, z) => [(x - cx) * k, (z - cz) * k], near = (x, z, r) => Math.hypot(x - cx, z - cz) < r;
    out.half = 5.6; out.place = 'The forest'; out.face = on ? walk.me.rotation.y + Math.PI / 2 : Math.PI;
    if (Math.abs(cz) < 40 && Math.abs(cx - riverX(cz)) < 14) for (let z = cz - 16; z <= cz + 16; z += .5) out.line.push(put(riverX(z), z));
    forestTrees().forEach(t => { if (near(t[0], t[1], 7)) out.trees.push([...put(t[0], t[1]), 3.6 + t[2] * .55, ['#4f7a34', '#6a8f3a', '#3f6a3a', '#a8742c'][Math.abs(t[0] * 97 | 0) % 4], 't']); });
    try { window.__eco.actors.forEach(a => { const p = a.g ? a.g.position : a.home; if (a.state !== 'home' || !near(p.x, p.z, 3.8)) return; let n = ''; try { const e = window.__eco.entity(a); n = e && (e.title || e.name) || ''; } catch (e) {} n = nice(n || TITLE[a.kind] || a.kind).slice(0, 22); const [x, z] = put(p.x, p.z); out.src.push({ id: 'e:' + a.kind, name: n, say: 'the ' + n.toLowerCase().replace(/^the /, ''), x, z, y: 6, r: 2.5, ref: 12, f: a.fam === 'gamelan' ? 261 : 147, kind: /gong|bowl|bell|gamelan/.test(a.kind + a.fam) ? 'bell' : 'string' }); }); } catch (e) {}
    try { const l = window.__world.camps.map(c => [c, Math.hypot(c.x - cx, c.z - cz)]).sort((a, b) => a[1] - b[1])[0]; if (l && l[1] < 12) out.place = l[0].name; } catch (e) {}
    if (Math.hypot(cx, cz) < 4) { const [x, z] = put(0, 0); if (Math.hypot(x, z) < 34) out.src.push({ id: 'canons', name: 'The canons', say: 'the canons', x, z, y: 6, r: 6, ref: 12, f: 110, kind: 'string' }); }
  }
  out.src = out.src.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)).slice(0, 2); return out;
}
// what the school is sounding right now, as a stream
let forestTap = null;
function worldStream() { const w = inWoods(), S = w && look(w); if (S) { try { return S.Sound.tap(); } catch (e) { return null; } }
  try { if (!G.soundOn.enabled) G.soundOn(true); G.outNode(); const A = G.audio(); if (!A) return null; if (!forestTap || forestTap.context !== A) { forestTap = A.createMediaStreamDestination(); (A.__mix || G.outNode()).connect(forestTap); if (A.state === 'suspended') A.resume(); } return forestTap.stream; } catch (e) { return null; } }

// ---------- the mic ----------
let land = null, src = [], brief = null, placing = false, wind = 0, spot = null; const mic = { x: 0, z: 0, a: 0, h: 1 }, TALL = [3, 8, 14];
const nearRiver = (x, z) => { let b = null, bd = 1e9; const L = land.line; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], dx = L[i + 1][0] - ax, dz = L[i + 1][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; b = { x: px, z: pz }; } } return [b, bd]; };
function hear(s, m) { let x = s.x, z = s.z, near = s.r || 0; if (s.id === 'river') { const [p] = nearRiver(m.x, m.z); x = p.x; z = p.z; near = land.half; } const dx = x - m.x, dz = z - m.z, flat = Math.max(0, Math.hypot(dx, dz) - near), d = Math.hypot(flat, s.y - TALL[m.h]), front = .5 + .5 * Math.cos(Math.atan2(dx, dz) - m.a); return clamp((.06 + .94 * front) / (1 + (d / s.ref) ** 2) * 1.12, 0, 1); }
const windy = m => clamp([.1, .24, .42][m.h] * (.55 + .9 * (.5 + .5 * Math.cos(wind - m.a))), 0, 1), LOUD = .5, SOFT = .2, CALM = .32;
const judge = m => { const a = hear(brief.want, m), b = hear(brief.less, m), w = windy(m); return { a, b, w, ok: [a >= LOUD, b <= SOFT, w <= CALM] }; };
function keepOut(m) { const push = (x, z, r) => { const dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz); if (d < r) { m.x = x + (d ? dx / d : 1) * r; m.z = z + (d ? dz / d : 0) * r; } }; for (const [x, z, r] of land.solid) push(x, z, r + 1.5); for (const s of src) if (s.r) push(s.x, s.z, s.r + 1.5); if (land.line.length) { const [p, d] = nearRiver(m.x, m.z); if (p && d < land.half + 1.5) push(p.x, p.z, land.half + 1.5); } const d = Math.hypot(m.x, m.z); if (d > REACH) { m.x *= REACH / d; m.z *= REACH / d; } return m; }
function solve() { for (let r = 0; r <= REACH; r += 5) for (let k = 0, n = r ? 14 : 1; k < n; k++) for (let h = 0; h < 3; h++) for (let j = 0; j < 16; j++) { const q = k / n * TAU, m = keepOut({ x: Math.sin(q) * r, z: Math.cos(q) * r, a: j / 16 * TAU, h }); if (judge(m).ok.every(Boolean)) return m; } return null; }
function setUp() {
  land = survey(); src = land.src; wind = Math.random() * TAU;
  if (land.line.length && nearRiver(0, 0)[1] < REACH + 6) src.push({ id: 'river', name: land.woods ? 'Brook' : 'River', say: land.woods ? 'the brook' : 'the river', x: 0, z: 0, y: 0, ref: 12 });
  const tree = land.trees.filter(t => { const d = Math.hypot(t[0], t[1]); return d > 9 && d < 25; }).sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]))[0]; if (tree) src.push({ id: 'leaves', name: 'Leaves', say: 'the leaves', x: tree[0], z: tree[1], y: 13, ref: 11 });
  const free = () => { for (let i = 0; i < 80; i++) { const a = Math.random() * TAU, r = 14 + Math.random() * 12, x = Math.sin(a) * r, z = Math.cos(a) * r; if (land.line.length && nearRiver(x, z)[1] < land.half + 4) continue; if (land.solid.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + 4) || src.some(s => s.id !== 'river' && Math.hypot(s.x - x, s.z - z) < 13)) continue; return [x, z]; } return [Math.random() * 10 - 20, 14]; };
  { const [x, z] = free(); src.push({ id: 'bird', name: 'Bird', say: 'the bird', x, z, y: 12, ref: 10 }); } if (src.length < 3) { const [x, z] = free(); src.push({ id: 'cricket', name: 'Cricket', say: 'the cricket', x, z, y: 1, ref: 10 }); }
  const count = id => TRACKS.filter(t => t.of === id).length, order = src.slice().sort((a, b) => count(a.id) - count(b.id) || Math.random() - .5); let first = null; brief = null;
  for (const want of order) for (const less of src.slice().sort(() => Math.random() - .5)) { if (less === want) continue; brief = { want, less }; first = first || brief; for (let k = 0; k < 6; k++) { if (solve()) return; wind += 1.05; } } brief = first;
}

// ---------- sound ----------
let ac = null, bus = null, worldIn = null; const voice = {}, KS = {};
function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; }
function string(f, r) { const k = f.toFixed(1) + '/' + r; if (KS[k]) return KS[k]; const sr = ac.sampleRate, n = Math.floor(sr * 2.2 * r), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.max(4, Math.round(sr / f)), q = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p = p * .5 + (Math.random() * 2 - 1) * .5; q[i] = p; } const damp = Math.pow(.001, 1 / (f * 3 * r)); for (let i = 0, j = 0; i < n; i++) { const m = (j + 1) % N, y = q[j]; d[i] = y * Math.min(1, (n - i) / 2000); q[j] = damp * (y + q[m]) / 2; j = m; } return KS[k] = b; }
function sound() {
  audio(); if (bus) return bus; const g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
  bus = { mix: g(0), ear: g(.7), tape: g(2), room: g(1), tone: ac.createBiquadFilter(), dest: ac.createMediaStreamDestination(), play: g(1), next: 0, step: 0 }; bus.tone.type = 'lowpass'; bus.tone.frequency.value = 12000;
  bus.mix.connect(bus.ear).connect(ac.destination); bus.mix.connect(bus.tape).connect(bus.dest); bus.room.connect(bus.tone).connect(bus.dest); bus.play.connect(ac.destination);
  const n = ac.sampleRate * 4, nb = ac.createBuffer(1, n, ac.sampleRate), d = nb.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * .6 + (Math.random() * 2 - 1) * .4; d[i] = p; }
  const noise = (f, q, v, sway) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), k = g(v), o = g(0); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(k).connect(o).connect(bus.mix); s.start(0, Math.random() * 3); if (sway) { const l = ac.createOscillator(), a = g(v * .45); l.frequency.value = sway; l.connect(a).connect(k.gain); l.start(); } return o; };
  voice.river = noise(720, .5, 1.1); voice.river2 = noise(1700, 1.4, .7, 2.3); voice.leaves = noise(3400, .6, .5, .37); voice.wind = noise(210, .5, 1.8); return bus;
}
const line = id => { if (!voice[id]) { voice[id] = ac.createGain(); voice[id].gain.value = 0; voice[id].connect(bus.mix); } return voice[id]; }, STEP = [1, 1.5, 1.25, 2, 1.5, 5 / 3, 1.25, 1.125]; let sang = -9e9;
const blip = (o, f0, f1, at, d, v) => { const q = ac.createOscillator(), g = ac.createGain(); q.frequency.setValueAtTime(f0, at); q.frequency.linearRampToValueAtTime(f1, at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.min(.02, d * .3)); g.gain.linearRampToValueAtTime(0, at + d); q.connect(g).connect(o); q.start(at); q.stop(at + d + .02); };
function play(s, t, k) { const o = line(s.id);
  if (s.id === 'bird') { if (k % 4) return; sang = performance.now(); [[0, .22, 2500, 2500], [.27, .09, 3750, 3750], [.4, .08, 3100, 3100], [.52, .3, 3700, 2700]].forEach(([a, d, x, y]) => blip(o, x, y, t + a, d, .3)); return; }
  if (s.id === 'cricket') { if (k % 2) return; for (let i = 0; i < 4; i++) blip(o, 4186, 4186, t + i * .045, .034, .2); return; }
  const f = s.f * STEP[k % 8]; if (s.kind === 'bell') { if (k % 2) return; [[1, .3, 2.6], [2.01, .16, 1.8], [2.76, .1, 1.1], [5.4, .05, .5]].forEach(([h, v, d]) => { const q = ac.createOscillator(), g = ac.createGain(); q.frequency.value = f * h; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0004, t + d); q.connect(g).connect(o); q.start(t); q.stop(t + d + .05); }); return; }
  const b = ac.createBufferSource(), g = ac.createGain(); b.buffer = string(f, 1); g.gain.value = .8; b.connect(g).connect(o); b.start(t); }
function listen() { if (!bus) return; const t = ac.currentTime, on = placing || (REC.on && spot), set = (n, v) => n && n.gain.setTargetAtTime(v, t, .07), heard = {}; set(bus.mix, on ? 1 : 0);
  if (on) { for (const s of src) heard[s.id] = hear(s, mic); while (bus.next < t + .35) { if (bus.next < t) bus.next = t + .05; for (const s of src) if (s.id !== 'river' && s.id !== 'leaves') play(s, bus.next, bus.step); bus.next += .52; bus.step++; } }
  for (const id in voice) if (id !== 'wind' && id !== 'river2') set(voice[id], (heard[id] || 0) ** 1.4 * (id === 'river' ? .5 : .8)); set(voice.river2, (heard.river || 0) ** 1.6 * .5); set(voice.wind, on ? windy(mic) ** 1.5 * .8 : 0);
  if (REC.on && spot) { const v = hear({ x: 0, z: 0, y: 8, r: 3, ref: 16 }, mic); set(bus.room, .3 + 1.1 * v); bus.tone.frequency.setTargetAtTime(1400 + 12000 * v, t, .1); } }
setInterval(listen, 90);

// ---------- the mic game: a painted map of what is around you, seen from the treetops ----------
const mg = document.createElement('div'); mg.id = 'mg'; mg.hidden = true; mg.setAttribute('role', 'dialog'); mg.setAttribute('aria-label', 'Place the microphone');
mg.innerHTML = `<canvas id="mgc"></canvas><div id="mgl"></div><div class="hd"><div class="br"><b id="mgb"></b><span id="mgs"></span></div><button id="mgx" aria-label="Close without recording">✕</button></div>
<button class="aim" id="mga" aria-label="Turn the microphone. Left and right arrow keys turn it."><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-6 7 6 7M19 7l6 7-6 7M3 14h22"/></svg></button>
<div class="ft"><div class="ck">${[0, 1, 2].map(i => `<div id="ck${i}"><span></span><i><b></b><u></u></i></div>`).join('')}</div><div class="hh"><span>Mic height</span>${['Low', 'Middle', 'High'].map((n, i) => `<button data-h="${i}">${n}</button>`).join('')}</div><button class="go" id="mgr">● Record</button></div>`; root.append(mg);
let moved = false, won = null, begin = null, V = { s: 1, x: 0, y: 0 }, ground = null, gkey = '';
function fit() { const w = innerWidth, h = innerHeight, top = mg.querySelector('.hd').offsetHeight + 16, bot = mg.querySelector('.ft').offsetHeight + 8, s = Math.min((w - 20) / (REACH * 2 + 4), (h - top - bot) / (REACH * 2 + 2)); V = { s: Math.max(3.2, s), x: w / 2, y: top + (h - top - bot) / 2 }; }
const px = (x, z) => [V.x + x * V.s, V.y + z * V.s], un = (X, Y) => [(X - V.x) / V.s, (Y - V.y) / V.s];
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
function paint(r) { // the ground, painted once
  const w = innerWidth, h = innerHeight, k = [w, h, r, V.s, V.y].join(); if (ground && gkey === k) return; gkey = k; ground = document.createElement('canvas'); ground.width = w * r; ground.height = h * r; const c = ground.getContext('2d'); c.scale(r, r); const W = land.woods;
  c.fillStyle = W ? '#8a8a45' : '#5d7a3a'; c.fillRect(0, 0, w, h); const leaf = W ? ['#c8782e', '#d9a23c', '#a65a2a', '#9b9a4c', '#77803a'] : ['#6d8c44', '#527034', '#7c9a4e', '#a8752f', '#486630'];
  for (let i = 0; i < w * h / 210; i++) { c.fillStyle = leaf[rnd(i) * 5 | 0]; c.globalAlpha = .5; c.save(); c.translate(rnd(i + .3) * w, rnd(i + .7) * h); c.rotate(rnd(i + .1) * 6); c.beginPath(); c.ellipse(0, 0, 3 + rnd(i + .5) * 4, 1.6 + rnd(i + .9) * 1.6, 0, 0, TAU); c.fill(); c.restore(); } c.globalAlpha = 1;
  if (land.line.length > 1) for (const [wd, col] of [[land.half * 2 + 3, '#b89a68'], [land.half * 2, '#3f7f98'], [land.half * 1.2, '#5597ab']]) { c.strokeStyle = col; c.lineWidth = wd * V.s; c.lineJoin = c.lineCap = 'round'; c.beginPath(); land.line.forEach(([x, z], i) => { const p = px(x, z); i ? c.lineTo(...p) : c.moveTo(...p); }); c.stroke(); }
  for (const [x, z, q] of land.solid) { const [X, Y] = px(x, z), R = q * V.s; c.fillStyle = 'rgba(30,25,10,.3)'; c.beginPath(); c.arc(X + 6, Y + 8, R, 0, TAU); c.fill(); c.fillStyle = '#efe3c6'; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); c.strokeStyle = '#b79a66'; c.lineWidth = 1.5; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(i / 18 * TAU) * R, Y + Math.sin(i / 18 * TAU) * R); c.stroke(); } c.fillStyle = '#5a4a30'; c.beginPath(); c.arc(X, Y, R * .18, 0, TAU); c.fill(); }
}
function crown(c, t, i) { const [X, Y] = px(t[0], t[1]), R = t[2] * V.s, near = Math.hypot(t[0] - mic.x, t[1] - mic.z) < t[2] + 5 || Math.hypot(t[0], t[1]) < t[2] + 4 || src.some(s => s.id !== 'leaves' && s.id !== 'river' && Math.hypot(t[0] - s.x, t[1] - s.z) < t[2] + 4); if (X < -R || Y < -R || X > innerWidth + R || Y > innerHeight + R) return;
  c.fillStyle = '#4a3420'; c.beginPath(); c.arc(X, Y, Math.max(2.5, R * .13), 0, TAU); c.fill(); c.globalAlpha = near ? .22 : .9; c.fillStyle = 'rgba(20,25,10,.35)'; c.beginPath(); c.arc(X + 5, Y + 7, R, 0, TAU); c.fill(); c.fillStyle = t[3]; const n = t[4] === 'pine' || t[4] === 'hemlock' || t[4] === 'spruce' ? 11 : 6; c.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU + rnd(i) * 6, q = R * (n > 6 ? (k % 2 ? .78 : 1) : .62); if (n > 6) k ? c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q) : c.moveTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); else { c.moveTo(X + Math.cos(a) * q * .7 + R * .55, Y + Math.sin(a) * q * .7); c.arc(X + Math.cos(a) * q * .7, Y + Math.sin(a) * q * .7, R * .55, 0, TAU); } } c.fill(); c.fillStyle = 'rgba(255,255,220,.16)'; c.beginPath(); c.arc(X - R * .25, Y - R * .3, R * .38, 0, TAU); c.fill(); c.globalAlpha = 1; }
function frame() {
  if (!placing) return; raf(frame); const cv = el('mgc'), r = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; fit(); if (cv.width !== (w * r | 0) || cv.height !== (h * r | 0)) { cv.width = w * r; cv.height = h * r; } const c = cv.getContext('2d'), now = performance.now(); c.setTransform(1, 0, 0, 1, 0, 0); paint(r); c.drawImage(ground, 0, 0); c.scale(r, r);
  if (land.line.length) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.setLineDash([10, 26]); c.lineDashOffset = calm ? 0 : -now / 40; c.beginPath(); land.line.forEach(([x, z], i) => { const p = px(x, z); i ? c.lineTo(...p) : c.moveTo(...p); }); c.stroke(); c.setLineDash([]); }
  { const [X, Y] = px(0, 0); c.strokeStyle = 'rgba(255,250,225,.55)'; c.lineWidth = 2; c.setLineDash([3, 8]); c.beginPath(); c.arc(X, Y, REACH * V.s, 0, TAU); c.stroke(); c.setLineDash([]); }
  land.trees.forEach((t, i) => crown(c, t, i));
  // the heart the mic hears with
  { const [X, Y] = px(mic.x, mic.z), R = 17 * V.s; c.fillStyle = 'rgba(255,140,40,.42)'; c.strokeStyle = 'rgba(255,214,150,.9)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = R * (.5 + .5 * Math.cos(a)); c[i ? 'lineTo' : 'moveTo'](X + Math.sin(a + mic.a) * q, Y + Math.cos(a + mic.a) * q); } c.fill(); c.stroke(); }
  const sing = (now - sang) / 1000; for (const s of src) { if (s.id === 'river' || s.id === 'leaves') continue; const [X, Y] = px(s.x, s.z), u = V.s; c.fillStyle = 'rgba(20,25,10,.35)'; c.beginPath(); c.ellipse(X + 3, Y + 4, u * 2, u * 1.6, 0, 0, TAU); c.fill();
    if (s.id === 'bird') { const hop = !calm && sing < .85 ? Math.abs(Math.sin(sing * 16)) * 4 : 0; c.fillStyle = '#c8322a'; c.beginPath(); c.ellipse(X, Y - hop, u * 1.9, u * 1.2, .5, 0, TAU); c.fill(); c.beginPath(); c.arc(X + u * 1.5, Y + u * .7 - hop, u * .85, 0, TAU); c.fill(); c.fillStyle = '#e6a23a'; c.beginPath(); c.moveTo(X + u * 2.2, Y + u * .7 - hop); c.lineTo(X + u * 3, Y + u * 1.15 - hop); c.lineTo(X + u * 2.1, Y + u * 1.3 - hop); c.fill(); if (!calm && sing < .85) { c.strokeStyle = 'rgba(255,248,210,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, u * (3 + sing * 6), 0, TAU); c.stroke(); } }
    else if (s.id === 'cricket') { c.fillStyle = '#2f4d1c'; c.beginPath(); c.ellipse(X, Y, u * 1.4, u * .6, .4, 0, TAU); c.fill(); c.strokeStyle = '#2f4d1c'; c.lineWidth = 2; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X, Y); c.lineTo(X - u * .4, Y + q * u * 1.6); c.lineTo(X - u * 1.6, Y + q * u * 1.1); c.stroke(); } }
    else { const R = Math.max(2.6, s.r) * u; c.fillStyle = s.kind === 'bell' ? '#c9973a' : '#d9b071'; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); c.strokeStyle = '#5a3f24'; c.lineWidth = 2; c.stroke(); if (s.kind === 'bell') { c.beginPath(); c.arc(X, Y, R * .4, 0, TAU); c.stroke(); } else for (let i = -2; i < 3; i++) { c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + i * R * .28, Y - R * .8); c.lineTo(X + i * R * .28, Y + R * .8); c.stroke(); } } }
  { const [X, Y] = px(0, 0), u = V.s, a = land.face || 0; c.save(); c.translate(X, Y); c.rotate(-a); c.fillStyle = 'rgba(20,25,10,.35)'; c.beginPath(); c.ellipse(4, 4, u * 2.1, u * 1.5, 0, 0, TAU); c.fill(); c.fillStyle = '#3e6b8c'; c.beginPath(); c.ellipse(0, 0, u * 2.1, u * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = '#e8b48f'; c.beginPath(); c.arc(0, 0, u * 1.05, 0, TAU); c.fill(); c.fillStyle = '#1b1d1f'; c.beginPath(); c.arc(-u * 1.1, 0, u * .5, 0, TAU); c.arc(u * 1.1, 0, u * .5, 0, TAU); c.fill(); c.strokeStyle = '#1b1d1f'; c.lineWidth = u * .35; c.beginPath(); c.moveTo(-u * 1.1, 0); c.lineTo(u * 1.1, 0); c.stroke(); c.fillStyle = '#1c3229'; c.fillRect(u * 1.7, -u * .2, u * 1.6, u * 1.2); c.fillStyle = '#d63a2e'; c.beginPath(); c.arc(u * 2.7, u * .4, u * .28, 0, TAU); c.fill(); c.restore(); }
  { const [X, Y] = px(mic.x, mic.z), u = V.s; c.save(); c.translate(X, Y); c.rotate(-mic.a); c.strokeStyle = '#24282b'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = i * 2.094 + .5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(q) * u * 2, Math.sin(q) * u * 2); c.stroke(); } c.fillStyle = '#1b1d1f'; c.fillRect(-u * .5, -u * 1.4, u, u * 2.6); c.fillStyle = '#f6c531'; c.beginPath(); c.arc(0, u * 1.5, u * (.95 + mic.h * .18), 0, TAU); c.fill(); c.strokeStyle = '#1b1d1f'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
  const j = judge(mic), vals = [j.a, j.b, j.w], lim = [LOUD, SOFT, CALM]; for (let i = 0; i < 3; i++) { const k = el('ck' + i); k.className = j.ok[i] ? 'ok' : ''; k.querySelector('b').style.width = vals[i] * 100 + '%'; k.querySelector('u').style.left = lim[i] * 100 + '%'; }
  for (const s of src) { let x = s.x, z = s.z; if (s.id === 'river') { const [p] = nearRiver(mic.x, mic.z); x = p.x; z = p.z; } const p = px(x, z), W = s.lb.offsetWidth; s.lb.style.transform = `translate(${clamp(p[0] - W / 2, 6, w - W - 6)}px,${p[1] - V.s * 3 - 34}px)`; s.lb.querySelector('b').style.width = hear(s, mic) * 100 + '%'; }
  { const p = px(mic.x + Math.sin(mic.a) * 20, mic.z + Math.cos(mic.a) * 20); el('mga').style.transform = `translate(${clamp(p[0], 32, w - 32)}px,${clamp(p[1], 40, h - mg.querySelector('.ft').offsetHeight - 30)}px)`; }
  const q = brief.want, tx = q.id === 'river' ? nearRiver(mic.x, mic.z)[0] : q, off = Math.abs(wrap(Math.atan2(tx.x - mic.x, tx.z - mic.z) - mic.a)), all = j.ok.every(Boolean), tip = all ? 'That’s the spot. Record when you’re ready.' : !moved ? 'Drag to move the mic. Turn it with the round handle.' : !j.ok[0] ? (off > .8 ? 'Turn the mic toward ' + q.say + '.' : 'Closer. Drag the mic toward ' + q.say + '.') : !j.ok[1] ? 'Now turn its back to ' + brief.less.say + '.' : 'Too much wind. Lower the mic, or turn it.';
  if (el('mgs').textContent !== tip) el('mgs').textContent = tip; if (all !== won) { won = all; mg.classList.toggle('win', all); el('mgr').textContent = all ? '● Record from here' : '● Record anyway'; if (all) [523.25, 784.9].forEach((f, i) => blip(ac.destination, f, f, ac.currentTime + i * .1, .4, .08)); }
}
const heights = () => mg.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === mic.h));
function place(then) { sound(); worldStream(); begin = then; setUp(); ground = null; const a = Math.random() * TAU; mic.x = Math.sin(a) * 9; mic.z = Math.cos(a) * 9; mic.a = Math.random() * TAU; mic.h = 1; keepOut(mic); if (judge(mic).ok.every(Boolean)) mic.a += Math.PI;
  el('mgb').textContent = 'Catch ' + brief.want.say + '. Keep ' + brief.less.say + ' quiet.'; [brief.want.name + ' loud', brief.less.name + ' soft', 'Little wind'].forEach((t, i) => { el('ck' + i).firstChild.textContent = t; });
  const L = el('mgl'); L.textContent = ''; for (const s of src) { const d = document.createElement('div'); d.className = 'lb' + (s === brief.want ? ' want' : ''); d.textContent = s.name; d.insertAdjacentHTML('beforeend', '<i><b></b></i>'); L.append(d); s.lb = d; }
  moved = false; won = null; heights(); note.hidden = true; sheet(false); placing = true; f8.hidden = true; mg.hidden = false; el('mgr').focus({ preventScroll: true }); raf(frame); }
function leave() { placing = false; mg.hidden = true; face(); }
el('mgx').onclick = () => { leave(); spot = null; begin = null; f8.focus({ preventScroll: true }); };
el('mgr').onclick = () => { const j = judge(mic); spot = { of: brief.want.id, name: brief.want.name, place: land.place, good: j.ok.filter(Boolean).length }; const f = begin; begin = null; leave(); if (f) f(); };
mg.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { mic.h = +b.dataset.h; moved = true; heights(); }; });
let grab = null; mg.addEventListener('pointerdown', e => { if (e.target.closest('.ft,.hd')) return; e.preventDefault(); grab = { id: e.pointerId, turn: !!e.target.closest('.aim'), at: un(e.clientX, e.clientY) }; mg.setPointerCapture(e.pointerId); });
mg.addEventListener('pointermove', e => { if (!grab || grab.id !== e.pointerId) return; moved = true; const g = un(e.clientX, e.clientY); if (grab.turn) mic.a = Math.atan2(g[0] - mic.x, g[1] - mic.z); else { mic.x += g[0] - grab.at[0]; mic.z += g[1] - grab.at[1]; keepOut(mic); } grab.at = g; });
for (const n of ['pointerup', 'pointercancel']) mg.addEventListener(n, e => { if (grab && grab.id === e.pointerId) grab = null; });
addEventListener('keydown', e => { if (!placing) return; const k = e.key; if (k === 'Escape') { e.stopImmediatePropagation(); el('mgx').click(); return; } if (!k.startsWith('Arrow')) return; e.stopImmediatePropagation(); e.preventDefault(); moved = true; if (root.activeElement === el('mga') || e.shiftKey) { mic.a += k === 'ArrowLeft' || k === 'ArrowUp' ? .14 : -.14; return; } mic.x += { ArrowLeft: -1.6, ArrowRight: 1.6 }[k] || 0; mic.z += { ArrowUp: -1.6, ArrowDown: 1.6 }[k] || 0; keepOut(mic); }, true);

// ---------- takes are kept in this browser, so a reload does not lose them ----------
// Each take is stored as it is made and removed when it is deleted. Nothing leaves the device.
const shelf = (() => {
  let db = null, works = true, faders = 0; const known = new Set();
  const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('field8-school', 1); q.onupgradeneeded = () => { q.result.createObjectStore('takes', { keyPath: 'id' }); q.result.createObjectStore('mix'); }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); }));
  const run = async (store, how, job) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(store, how), q = job(t.objectStore(store)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  return {
    get works() { return works; },
    async load() { try { const all = (await run('takes', 'readonly', s => s.getAll())).sort((a, b) => a.when - b.when).slice(0, 8), mix = await run('mix', 'readonly', s => s.get('faders')) || {}; return all.map(r => { known.add(r.id); const { data, type, ...t } = r; return Object.assign(t, { blob: new Blob([data], { type }), fader: mix[r.id] || null }); }); } catch (e) { works = false; return []; } },
    async add(t) { try { if (!t.id) { t.when = Date.now(); t.id = t.when + '-' + Math.random().toString(36).slice(2, 8); } const r = { id: t.id, when: t.when, of: t.of ?? null, name: t.name || '', place: t.place || '', good: t.good || 0, ext: t.ext, sec: t.sec || 0, pk: t.pk || null, type: t.blob.type, data: await t.blob.arrayBuffer() }; await run('takes', 'readwrite', s => s.put(r)); known.add(t.id); works = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} return true; } catch (e) { works = false; return false; } },
    prune(list) { const here = new Set(list.map(t => t.id)); for (const id of [...known]) if (!here.has(id)) { known.delete(id); run('takes', 'readwrite', s => s.delete(id)).catch(() => {}); } },
    mix(list, vol, mute) { clearTimeout(faders); faders = setTimeout(() => { const m = {}; list.forEach((t, i) => { if (t.id) m[t.id] = [mute[i] ?? vol[i], mute[i] != null]; }); run('mix', 'readwrite', s => s.put(m, 'faders')).catch(() => {}); }, 300); },
    get says() { return works ? 'Takes stay in this browser until you delete them.' : 'This browser can’t keep takes. Email them before you leave the page.'; }
  };
})();

// ---------- eight tracks ----------
const TRACKS = [], REC = { on: false }, VOL = Array(8).fill(1), quiet = {}; let playing = [], sel = 0;
function hush() { playing.forEach(p => { try { p.s.onended = null; p.s.stop(); } catch (e) {} }); playing = []; }
function roll(list, end) { hush(); sound(); const t0 = ac.currentTime + .05; playing = list.filter(t => t.buf).map(t => { const s = ac.createBufferSource(), g = ac.createGain(), p = { s, g, t }; s.buffer = t.buf; g.gain.value = VOL[TRACKS.indexOf(t)]; s.connect(g).connect(bus.play); s.start(t0); s.onended = () => { playing = playing.filter(q => q !== p); if (!playing.length && end) end(); }; return p; }); }
// a take brought back from the shelf is unpacked only when it is wanted, to spare the memory of phones
async function need(list) { for (const t of list) if (!t.buf) try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = ac || new O(1, 1, 44100), d = await t.blob.arrayBuffer(); t.buf = await new Promise((ok, no) => { const p = c.decodeAudioData(d, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) {} }
const setVol = (i, v) => { VOL[i] = v; playing.forEach(p => { if (TRACKS.indexOf(p.t) === i) p.g.gain.value = v; }); };
const label = (t, i) => (t && t.name) || 'Track ' + (i + 1);
function record() { if (REC.on) { stop(); return; } if (TRACKS.length >= 8) { sheet(true); return; } need(TRACKS); place(roller); }
function roller() { sound(); const st = worldStream(); if (worldIn) { try { worldIn.disconnect(); } catch (e) {} worldIn = null; } if (st) try { worldIn = ac.createMediaStreamSource(st); worldIn.connect(bus.room); } catch (e) {}
  const m = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(x => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)); let r; try { r = new MediaRecorder(bus.dest.stream, m ? { mimeType: m } : undefined); } catch (e) { say('This browser cannot record here.'); spot = null; return; }
  const ch = [], at = spot; r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); }; r.onstop = async () => { const blob = new Blob(ch, { type: r.mimeType || m || 'audio/webm' }); try { const buf = await ac.decodeAudioData(await blob.arrayBuffer()), t = Object.assign({ blob, buf, ext: /mp4/.test(blob.type) ? 'm4a' : 'webm' }, at); peaks(t); TRACKS.push(t); shelf.add(t).then(ok => { if (!TRACKS.includes(t)) shelf.prune(TRACKS); else if (!ok) say(shelf.says, true); }); sel = TRACKS.length - 1; share(); say(t.name + ' is on track ' + TRACKS.length + '.', true); } catch (e) { say('That take did not keep. Try again.'); } face(); };
  roll(TRACKS); REC.r = r; REC.on = true; REC.t = performance.now(); r.start(); listen(); face(); }
function stop() { REC.on = false; hush(); spot = null; try { REC.r.stop(); } catch (e) {} if (worldIn) { try { worldIn.disconnect(); } catch (e) {} worldIn = null; } listen(); face(); }
function peaks(t) { const d = t.buf.getChannelData(0), n = 120, k = Math.max(1, Math.floor(d.length / n)); let top = .02; t.pk = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * k; j < (i + 1) * k; j += 8) m = Math.max(m, Math.abs(d[j] || 0)); top = Math.max(top, m); return m; }).map(v => v / top); t.sec = t.buf.duration; }

// ---------- the unit, the note and the mixer ----------
const f8 = document.createElement('button'); f8.id = 'f8'; f8.hidden = true; root.append(f8); const ICON = '<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="1" y="1" width="62" height="32" rx="4" fill="#24473a" stroke="#0c1c15" stroke-width="2"/><rect x="6" y="6" width="28" height="12" fill="#071018"/><path d="M8 9h22M8 12h16M8 15h20" stroke="#7fe0a2" stroke-width="1.6"/><circle cx="43" cy="12" r="5" fill="#d63a2e"/><circle cx="55" cy="12" r="3.6" fill="#8d8f8c"/>' + Array.from({ length: 8 }, (_, i) => `<rect x="${7 + i * 6.5}" y="${22 + (i * 5) % 4}" width="4.4" height="5" fill="${i % 2 ? '#f6c531' : '#f2e8cf'}"/>`).join('') + '</svg>';
const f8s = document.createElement('section'); f8s.id = 'f8s'; f8s.hidden = true; f8s.setAttribute('role', 'dialog'); f8s.setAttribute('aria-label', 'Field-8 mixer'); root.append(f8s);
const note = document.createElement('div'); note.id = 'f8n'; note.hidden = true; note.setAttribute('role', 'status'); root.append(note); let noteT = 0;
function say(t, mailIt) { clearTimeout(noteT); note.innerHTML = '<span></span>' + (mailIt ? '<button>Email it</button>' : ''); note.firstChild.textContent = t; note.hidden = false; if (mailIt) note.lastChild.onclick = () => { note.hidden = true; mail('one'); }; noteT = setTimeout(() => { note.hidden = true; }, 9000); }
// it waits out of sight while the school's opening plays, exactly as the school's own tape machine does
const ready = () => !H.classList.contains('pm-tuning') && !(H.classList.contains('tt-gen-calm') && !H.classList.contains('tt-gen-mix')) && !document.getElementById('joined');
let shown = ''; function face() { const s = REC.on ? Math.floor((performance.now() - REC.t) / 1000) : 0, t = REC.on ? '■ Stop ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : 'Field-8'; f8.hidden = placing || !f8s.hidden || (!REC.on && !ready()); f8.classList.toggle('on', REC.on); f8.classList.toggle('up', !H.classList.contains('ttrig-min')); if (shown !== t) { shown = t; f8.innerHTML = ICON + t; f8.setAttribute('aria-label', REC.on ? 'Stop recording' : 'Open the Field-8'); } }
f8.onclick = () => { audio(); if (REC.on) stop(); else sheet(true); }; setInterval(face, 400);
function sheet(v) { if (v) { sel = clamp(sel, 0, Math.max(0, TRACKS.length - 1)); note.hidden = true; draw(); f8s.hidden = false; lanes(); face(); el('f8x').focus({ preventScroll: true }); } else { f8s.hidden = true; turn++; face(); } }
function lanes() {
  const c = el('f8c'); if (!c) return; const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); c.width = w * r; c.height = h * r; const x = c.getContext('2d'); x.scale(r, r); const lh = h / 8;
  for (let i = 0; i < 8; i++) { const y = i * lh, t = TRACKS[i], v = VOL[i]; x.fillStyle = i === sel && t ? '#22392f' : i % 2 ? '#0c1822' : '#101f2a'; x.fillRect(0, y, w, lh - 1); x.fillStyle = t ? '#f7f3e8' : '#62747b'; x.font = '700 13px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillText(i + 1 + (t ? '  ' + label(t, i) : ''), 8, y + lh / 2);
    if (t && t.pk) { const x0 = 118, W = w - x0 - 34, n = t.pk.length; x.fillStyle = quiet[i] != null ? '#55645d' : '#7fe0a2'; t.pk.forEach((p, k) => { const b = Math.max(1, p * (lh - 5) * (.25 + .75 * v)); x.fillRect(x0 + k / n * W, y + lh / 2 - b / 2, Math.max(1, W / n * .65), b); }); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(w - 26 + k * 9, y + lh / 2, 3, 0, 7); x.fillStyle = k < t.good ? '#f6c531' : '#33444c'; x.fill(); } } }
}

function draw() {
  const n = TRACKS.length, t = TRACKS[sel], on = playing.length > 0;
  f8s.innerHTML = `<header><h2>Field-8</h2><button id="f8x" aria-label="Close the mixer">✕</button></header><canvas id="f8c" role="img" aria-label="${n} of 8 tracks recorded"></canvas>${n ? `<p class="kp">${shelf.says}</p>` : ''}
<div class="f8r">${VOL.map((v, i) => `<div><label><input type="range" min="0" max="100" value="${Math.round((quiet[i] ?? v) * 100)}" data-v="${i}" aria-label="Track ${i + 1} loudness"></label><button data-t="${i}" class="${i < n ? 'full' : ''}${i === sel && t ? ' sel' : ''}${quiet[i] != null ? ' mut' : ''}" ${i < n ? '' : 'disabled'} aria-label="Track ${i + 1}">${i + 1}</button></div>`).join('')}</div>
${t ? `<p id="f8i"></p><div class="f8t" style="margin-bottom:8px"><button id="f8o">Hear it</button><button id="f8m">${quiet[sel] != null ? 'Unmute' : 'Mute'}</button><button id="f8v">Save</button><button id="f8d">Delete</button></div><button id="f8e" class="em">Email to myself</button>` : '<p>No tracks yet. Press Record, place the mic, and catch the first one.</p>'}
<div class="f8t"><button class="rd" id="f8r" ${n >= 8 ? 'disabled' : ''}>${n >= 8 ? 'Tape is full' : '● Record'}</button>${n ? `<button id="f8p">${on ? '■ Stop' : '▶ Play all'}</button>` : ''}</div>`;
  if (t) el('f8i').textContent = t.name + ', ' + Math.round(t.sec) + ' seconds, ' + t.place + '. ' + ['Mic missed all three marks.', 'Mic made 1 of 3 marks.', 'Mic made 2 of 3 marks.', 'Perfect mic spot.'][t.good];
  const click = (i, f) => { const b = el(i); if (b) b.onclick = f; }, again = id => { draw(); lanes(); (el(id) || el('f8x')).focus({ preventScroll: true }); }, over = () => { if (!f8s.hidden && el('f8c')) again('f8p'); };
  click('f8x', () => { sheet(false); f8.focus({ preventScroll: true }); }); click('f8r', () => { hush(); sheet(false); record(); });
  click('f8p', async () => { if (playing.length) hush(); else { sound(); await need(TRACKS); if (f8s.hidden || placing) return; roll(TRACKS, over); } again('f8p'); }); click('f8o', async () => { sound(); await need([t]); if (f8s.hidden || placing) return; roll([t], over); again('f8o'); });
  click('f8m', () => { if (quiet[sel] != null) { const v = quiet[sel]; delete quiet[sel]; setVol(sel, v); } else { quiet[sel] = VOL[sel]; setVol(sel, 0); } shelf.mix(TRACKS, VOL, quiet); again('f8m'); });
  click('f8v', () => saveFile(t.name + ' ' + (sel + 1) + '.' + t.ext, t.blob)); click('f8e', () => { hush(); mail('one'); });
  click('f8d', e => { const b = e.currentTarget; if (b.textContent === 'Delete') { b.textContent = 'Delete it?'; return; } hush(); const keep = VOL.map((v, i) => quiet[i] ?? v), m = Object.keys(quiet).map(Number).filter(i => i !== sel).map(i => i > sel ? i - 1 : i); TRACKS.splice(sel, 1); keep.splice(sel, 1); keep.push(1); for (const k in quiet) delete quiet[k]; keep.forEach((v, i) => { if (m.includes(i)) { quiet[i] = v; setVol(i, 0); } else setVol(i, v); }); sel = clamp(sel, 0, Math.max(0, TRACKS.length - 1)); shelf.prune(TRACKS); shelf.mix(TRACKS, VOL, quiet); share(); again('f8x'); });
  f8s.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { sel = +b.dataset.t; draw(); lanes(); f8s.querySelector(`[data-t="${sel}"]`).focus({ preventScroll: true }); }; });
  f8s.querySelectorAll('[data-v]').forEach(f => { f.oninput = () => { const i = +f.dataset.v; if (quiet[i] != null) { delete quiet[i]; f8s.querySelector(`[data-t="${i}"]`).classList.remove('mut'); } setVol(i, f.value / 100); lanes(); shelf.mix(TRACKS, VOL, quiet); }; });
}
async function saveFile(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }

// ---------- email ----------
async function decode(t) { await need([t]); return t.buf; }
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
  if (what === 'mix') { const p = []; for (let i = 0; i < TRACKS.length; i++) p.push([await decode(TRACKS[i]), VOL[i]]); let f = wav(await mixed(p), 'Field-8 mix.wav'); if (f.size > ROOM) f = wav(await mixed(p, true), 'Field-8 mix.wav'); return [f]; }
  const L = what === 'one' ? [[TRACKS[sel], sel]] : TRACKS.map((t, i) => [t, i]), out = []; for (const [t, i] of L) out.push([wav(await decode(t), file(t, i)), t, i]);
  if (out.reduce((a, q) => a + q[0].size, 0) > ROOM) for (const q of out) q[0] = wav(await mixed([[await decode(q[1]), 1]], true), file(q[1], q[2]));
  return out.map(q => q[0]);
}
let turn = 0;
function mail(what) {
  const me = ++turn, t = TRACKS[sel], n = TRACKS.length; let addr = ''; try { addr = localStorage.getItem('field8-email') || ''; } catch (e) {}
  f8s.innerHTML = `<header><h2>Email to myself</h2><button id="f8x" aria-label="Back to the mixer">✕</button></header><div class="f8w">${[['one', 'Just ' + label(t, sel)], ['mix', 'The whole mix'], ['all', 'Every track']].filter(w => n > 1 || w[0] === 'one').map(([k, x]) => `<button data-w="${k}" aria-pressed="${k === what}">${x}</button>`).join('')}</div><p id="f8q" role="status">Getting the sound ready…</p><div id="f8g"></div>`;
  f8s.hidden = false; el('f8x').onclick = () => { turn++; draw(); lanes(); el('f8x').focus({ preventScroll: true }); }; el('f8x').focus({ preventScroll: true });
  f8s.querySelectorAll('[data-w]').forEach(b => b.onclick = () => mail(b.dataset.w));
  pack_(what).then(files => { if (me !== turn || !el('f8g')) return;
    const size = files.reduce((a, f) => a + f.size, 0), big = Math.max(.1, size / MB).toFixed(1) + ' MB', q = el('f8q'), g = el('f8g'), many = files.length > 1 ? files.length + ' files' : '1 file';
    const keep = async () => { for (const f of files) { await saveFile(f.name, f); await new Promise(r => setTimeout(r, 350)); } };
    const byHand = () => { q.textContent = many + ', ' + big + '. This saves ' + (files.length > 1 ? 'them' : 'it') + ' to your device and opens an email. Attach ' + (files.length > 1 ? 'them' : 'it') + ' there, then send.';
      g.innerHTML = '<label class="ad">Your email<input id="f8a" type="email" autocomplete="email" inputmode="email"></label><button class="rd" id="f8z">Save and open email</button>'; el('f8a').value = addr;
      el('f8z').onclick = async () => { const to = el('f8a').value.trim(); if (!/^[^\s@?&]+@[^\s@?&]+$/.test(to)) { q.textContent = 'Type your email address first.'; el('f8a').focus(); return; } try { localStorage.setItem('field8-email', to); } catch (e) {}
        try { await keep(); const a = document.createElement('a'); a.href = 'mailto:' + encodeURIComponent(to).replace('%40', '@') + '?subject=' + encodeURIComponent('My Field-8 recordings') + '&body=' + encodeURIComponent('Recorded in the plein air school, proteinmonochord.net\n\nAttach: ' + files.map(f => f.name).join(', ')); a.click(); q.textContent = 'Saved. Attach ' + files.map(f => f.name).join(', ') + ' to the email, then send it.'; } catch (e) { q.textContent = 'The file could not be saved here.'; } }; };
    let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files })); } catch (e) {}
    if (!can) { byHand(); return; }
    q.textContent = many + ', ' + big + '. Choose Mail in the menu that opens. The recording is already attached: add your address and send.';
    g.innerHTML = '<button class="rd" id="f8z">Open my email</button><button class="tx" id="f8k">Save to this device instead</button>';
    el('f8z').onclick = () => navigator.share({ files, title: 'My Field-8 recordings' }).then(() => { if (me === turn) q.textContent = 'Handed over to the app you chose.'; }, e => { if (e.name !== 'AbortError' && me === turn) byHand(); });
    el('f8k').onclick = () => keep().then(() => { q.textContent = 'Saved.'; }, () => { q.textContent = 'The file could not be saved here.'; });
  }, () => { if (me === turn && el('f8q')) el('f8q').textContent = 'This recording could not be read. Try Save in the mixer.'; });
}

f8s.addEventListener('keydown', e => { if (e.key === 'Escape') { sheet(false); f8.focus({ preventScroll: true }); } });
addEventListener('resize', () => { if (!f8s.hidden && el('f8c')) lanes(); });
window.FIELD8 = { stream: worldStream, mic, record, solve, survey, get placing() { return placing; }, get brief() { return brief; }, get src() { return src; }, get on() { return REC.on; }, tracks: TRACKS, el, judge: () => judge(mic) };
shelf.load().then(list => { const fresh = TRACKS.splice(0); list = list.slice(0, 8 - fresh.length); TRACKS.push(...list, ...fresh); list.forEach((t, i) => { if (t.fader) { if (t.fader[1]) quiet[i] = t.fader[0]; setVol(i, t.fader[1] ? 0 : t.fader[0]); } }); if (list.length && !f8s.hidden && el('f8c')) { draw(); lanes(); } });
tapeAway();
face();

// ---------- the old tape machine, put away ----------
// Its engine stays, silent, because the board, the groovebox and the Tracks page keep sounds in it. What you see and press is the Field-8.
function tapeAway() {
  const st = document.createElement('style'); st.textContent = `html:not(.f8-tracks) #ttrigbar{display:none!important}
html:not(.ttrig-min):not(.f8-tracks) #ttrigtab,html:not(.ttrig-min):not(.f8-tracks) #f8door{display:block!important}
#ttrigtab{right:calc(var(--ttmenu,0px) + 124px)!important}
html.ttrig-min #f8door,html.f8-tracks #f8door{display:none!important}
#f8door{position:fixed!important;right:calc(var(--ttmenu,0px) + 228px)!important;bottom:calc(var(--ttdesk,0px) + env(safe-area-inset-bottom,0px))!important;z-index:2147483001!important;min-height:40px!important;padding:0 14px!important;border:1px solid rgba(0,0,0,.5)!important;border-bottom:0!important;border-radius:8px 8px 0 0!important;background:rgba(40,46,52,.92)!important;color:#e8e3d6!important;font:14px "Times New Roman",Times,serif!important}
html.tt-gen-calm:not(.tt-gen-mix) #f8door{display:none!important}`; document.head.append(st);
  new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') rewordIn(m.target); else m.addedNodes.forEach(rewordIn); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); rewordIn(document.body);
  if (window.__voice && !window.__voice.f8) { const v = window.__voice, say0 = v.say; v.f8 = 1; v.say = (t, ...a) => say0(typeof t === 'string' ? reword(t) : t, ...a); }
  // the icon at the top left opens the mixer, so it looks like one
  const icon = document.getElementById('ttrigicon'), door = [...document.querySelectorAll('#ttrigrow button')].find(b => /Tracks/.test(b.textContent)), tab = document.getElementById('ttrigtab');
  if (icon) icon.innerHTML = '<svg viewBox="0 0 72 58" aria-hidden="true"><rect x="1" y="1" width="70" height="56" rx="7" fill="#2e3439" stroke="#c9c6bd" stroke-width="2"/>' + [[14, 30], [25, 18], [36, 25], [47, 13], [58, 21]].map(([x, y], i) => `<path d="M${x} 9v40" stroke="#0f1214" stroke-width="3" stroke-linecap="round"/><rect x="${x - 4.5}" y="${y}" width="9" height="12" rx="2" fill="${i === 4 ? '#c0392b' : '#e8e3d6'}"/><path d="M${x - 3} ${y + 6}h6" stroke="#2e3439" stroke-width="1.4"/>`).join('') + '</svg>';
  const rig = window.__rig; if (rig) { const s0 = rig.state, m0 = rig.set; rig.state = (p, q, t) => { s0(p, q, t); if (icon && icon.title !== 'Open the mixer') { icon.title = 'Open the mixer'; icon.setAttribute('aria-label', 'Open the mixer'); } };
    rig.set = (m, hand) => { m0(m, hand); if (!m && hand && tab && !tab.hidden) tab.focus({ preventScroll: true }); }; if (tab) { tab.title = 'Minimize the mixer'; tab.setAttribute('aria-label', 'Minimize the mixer'); } }
  if (door) { door.id = 'f8door'; document.body.append(door); door.addEventListener('click', () => need(TRACKS).then(share), true); }
  setInterval(() => { const on = !!(window.__daw && window.__daw.active); if (H.classList.contains('f8-tracks') !== on) { H.classList.toggle('f8-tracks', on); if (on) need(TRACKS).then(share); }
    if (on) for (const t of window.__daw.tracks) { const m = /^Tape take (\d+)$/.exec(t.name || ''); if (!m) continue; const s = window.__tape.tracks[m[1] - 1], mine = s && s.f8 && TRACKS.find(q => q.buf === s.buf), was = t.name; t.name = mine ? mine.name : 'Take ' + m[1]; // the takes keep the names the Field-8 gave them
      document.querySelectorAll('[data-ttp=daw]').forEach(pg => { const w = document.createTreeWalker(pg, 4); let q; while ((q = w.nextNode())) if (q.data === was) q.data = t.name; pg.querySelectorAll('input').forEach(i => { if (i.value === was) i.value = t.name; }); }); } }, 200);
  // the keys, the pedals and the desk's transport run the Field-8, unless the Tracks page or a board game is using them
  const X = window.__transport; if (X) { const taken = () => (window.__daw && window.__daw.active) || (window.__game && window.__game.active), keep = {}; for (const k of ['record', 'play', 'stop', 'playStop', 'rewind', 'ff', 'show']) keep[k] = X[k];
    const mine = { record: () => { if (!placing) record(); }, play: () => { if (!REC.on && !placing && TRACKS.length) { sound(); need(TRACKS).then(() => roll(TRACKS)); } }, stop: () => { if (REC.on) stop(); else hush(); }, playStop: () => { if (REC.on || playing.length) mine.stop(); else mine.play(); }, rewind() {}, ff() {}, show: () => sheet(true) };
    for (const k in mine) X[k] = (...a) => (taken() ? keep[k](...a) : mine[k]()); }
  const old = window.__tape; if (old) { old.record = () => { if (!placing) record(); }; old.isRecording = () => REC.on; const leave0 = old.leaveOnBoard;
    old.leaveOnBoard = (buf, i) => { leave0(buf, i); const tr = old.tracks[i]; if (TRACKS.length < 8) { tr.f8 = true; const t = { buf, blob: wav(buf, 'room.wav'), ext: 'wav', of: 'room', name: 'The room', place: 'Sitting in a room', good: 0 }; peaks(t); TRACKS.push(t); sel = TRACKS.length - 1; shelf.add(t); } }; }
  // the four recorders that lay hidden in the leaves are no longer needed
  try { const w = window.__walk, n = (JSON.parse(localStorage.getItem('tt-tapes') || '[]') || []).length; if (n < 4) w.unlockAll(); } catch (e) {}
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && /Record a take here/.test(b.textContent)) setTimeout(() => { if (!REC.on && !placing) record(); }, 80); }, true);
  // in the Vermont woods, the Tape panel becomes the woods' own mixer
  setInterval(() => { const c = document.getElementById('ttgen-center'); if (c && !c.hidden && !c.f8 && rig) { c.f8 = 1; if (!rig.min) rig.set(true); } }, 400); // the mixer folds away when the Center greets you, as it did with the tape machine
  setInterval(() => { const w = inWoods(), d = w && w.document, box = d && d.getElementById('tape'); if (!box || box.f8) return; box.f8 = 1; const $ = i => d.getElementById(i), hide = n => { if (n) n.style.display = 'none'; };
    box.setAttribute('aria-label', 'Mixer'); const h = box.querySelector('b'); if (h) h.textContent = 'The woods’ mixer'; hide($('tRec')); hide($('tTakes')); const sm = box.querySelector('small'); if (sm) sm.textContent = 'What you hear here is what the Field-8 records.'; const b = $('bTape'); if (b) { b.textContent = 'Mixer'; b.addEventListener('click', () => { if (innerWidth < 700 && rig && !rig.min && !box.hidden) rig.set(true); }); } // one mixer at a time on a phone
    const go = $('sGo'), sr = $('sRec'); if (sr) { const lab = () => { const t = REC.on ? '■ Stop' : '● Record'; if (sr.textContent !== t) sr.textContent = t; }; sr.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); if (REC.on) stop(); else { if (go && /Start/.test(go.textContent)) go.click(); record(); } setTimeout(lab, 50); }, true); w.setInterval(lab, 250); }
    new w.MutationObserver(l => l.forEach(m => m.addedNodes.forEach(rewordIn))).observe(d.body, { childList: true, subtree: true }); }, 400);
}
// takes from the Field-8 are lent to the old engine, so the groovebox and the Tracks page can use them
function share() { const old = window.__tape; if (!old) return; for (const s of old.tracks) if (s.f8) { s.buf = null; s.f8 = false; } for (const t of TRACKS) { if (!t.buf) continue; const s = old.tracks.find(q => !q.buf); if (!s) break; s.buf = t.buf; s.when = t.when || Date.now(); s.where = t.place; s.f8 = true; } }
}
})();
