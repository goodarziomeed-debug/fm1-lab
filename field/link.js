// ---------- the live link: every M-VAVE instrument becomes part of the field, by cable or by Bluetooth ----------
// Load this last. Needs a browser with Web MIDI (cable) or Web Bluetooth. Delete the file, and its name in index.html, to undo it all.
//   any MIDI controller      its keys and pads play the instrument you walk up to; its faders are the Field-8's eight tracks
//   SMK-37, SMK-25            keys, pads, sliders            SMC-PAD   pads play; its 8 knobs (CC 30 to 37) are the eight tracks
//   SMC-Mixer (DAW mode)      faders, mute, solo, pan by the knobs, play, stop, record; its lights show mute, solo and record
//   Chocolate foot switches   A record, B play and stop, C mute the newest track, D the Field-8; in the board game each presses the orange button
//   a Saba Touch board        its shapes are the shapes of the game; tap your own shape for the button at the bottom
//   an FM-1 with FM-1 LAB    also turns into that instrument: its sound, its tuning and its picture; its pedals feel the field's weather
(() => {
const W = window.WILDS, K = window.DESK, F = window.FIELD, P = window.WP; if (!W || !K || !F || !F.hero) return;
const el = i => document.getElementById(i), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HDR = [0xF0, 0x7D, 0x46, 0x4C];
const OK = !!navigator.requestMIDIAccess, POL = document.permissionsPolicy || document.featurePolicy, BOXED = self !== top && !(POL && POL.allowsFeature('midi')); // inside another page the browser keeps MIDI away
// ---- where each thing in the field lives on the FM-1: the place and the instrument, by the names it has there
const wild = 'Wild instruments', AT = { rattles: ['Shona mbira', 'Hosho'], gender: ['Javanese gamelan', 'Gender barung'], windharp: ['The overtone series', 'Long bowed string'], whistle: ['The overtone series', 'Overtone pipes'],
 winddrum: [wild, 'Frame drums'], windgamelan: ['Javanese gamelan', 'Bonang'], windxylo: ['Chopi timbila', 'Timbila'],
 maple: ['Monochords', 'Maple monochord'], metal: ['Monochords', 'Metal monochord'], hurdy: ['Monochords', 'Buzzing bridge'], santoor: ['Kashmir', 'Santoor'], stone: [wild, 'Ringing stones'],
 solar: ['Monochords', 'Movable bridges'], diy: ['Monochords', 'Little Canon'], nomex: ['Monochords', 'Moving bridges'] };
const home = id => AT[id] || (W.ST[id] ? [wild, W.ST[id].o.n] : null), nameOf = id => W.ST[id] ? W.ST[id].o.n : (F.spots.find(s => s[0] === id) || [0, id])[1];
// ---- what you are standing at: { id, wild } or null
function here() {
 if (W.on) return { id: W.on, wild: true };
 if (screen === 'sit') { const id = SC.at || 'maple'; return AT[id] ? { id } : null; }
 if (screen !== 'roam' || K.isOpen || (window.PLEIN && window.PLEIN.on)) return null;
 const h = F.hero(); let b = null, bd = 40; for (const k in W.ST) { const d = Math.hypot(W.ST[k].x - h.x, W.ST[k].z - h.z); if (d < bd) { bd = d; b = k; } }
 return b ? { id: b, wild: true } : AT[h.near] ? { id: h.near } : null;
}
// ---- the cable
// a Bluetooth instrument looks like a pair of ports. What it sends: a time, then messages, each with a time before its status byte, SysEx in pieces
const BS = '03b80e5a-ede8-4b33-a751-6ce34ec4c700', BC = '7772e5db-3868-4112-a1a9-f2669d106bf3', AIR = !!navigator.bluetooth, air = new Map();
function unair(d, st, emit) { // d: one packet; st: { run, sx } kept between packets
 const need = b => { const h = b & 0xF0; return h === 0xC0 || h === 0xD0 || b === 0xF1 || b === 0xF3 ? 1 : b >= 0xF4 ? 0 : b === 0xF2 ? 2 : 2; }; let i = 1;
 while (i < d.length) {
  if (st.sx) { while (i < d.length && !(d[i] & 0x80)) st.sx.push(d[i++]); if (i >= d.length) return; if (d[i] === 0xF7 || d[i + 1] === 0xF7) { i += d[i] === 0xF7 ? 1 : 2; st.sx.push(0xF7); const m = st.sx; st.sx = null; if (m.length < 65536) emit(m); continue; } if (d[i + 1] >= 0xF8) { emit([d[i + 1]]); i += 2; continue; } st.sx = null; }
  if (d[i] & 0x80) { i++; if (i >= d.length) return; } // the time
  if (d[i] & 0x80) { const b = d[i++]; if (b === 0xF0) { st.sx = [b]; continue; } if (b >= 0xF8) { emit([b]); continue; } if (b >= 0xF0) { const n = need(b); emit([b, ...d.slice(i, i + n)]); i += n; st.run = 0; continue; } st.run = b; }
  if (!st.run) { i++; continue; } const n = need(st.run); if (i + n > d.length) return; const m = [st.run, ...d.slice(i, i + n)]; if (m.some((v, k) => k && v & 0x80)) { i++; continue; } emit(m); i += n;
 }
}
function onair(m) { const t = Date.now() & 8191, h = 0x80 | t >> 7, l = 0x80 | t & 127; if (m[0] !== 0xF0) return [[h, l, ...m]]; const o = [], b = [...m]; let first = true; while (b.length) { const c = b.splice(0, first ? 18 : 19); o.push(first ? [h, l, ...c] : [h, ...c]); first = false; } const z = o[o.length - 1]; if (z.length < 20) z.splice(z.length - 1, 0, l); else { z.pop(); o.push([h, l, 0xF7]); } return o; }
async function wireless() {
 audio(); let d; try { d = await navigator.bluetooth.requestDevice({ filters: [{ services: [BS] }, ...['SMK', 'SMC', 'FM-1', 'FM1', 'FootCtrl', 'M-VAVE', 'Melodee'].map(namePrefix => ({ namePrefix }))], optionalServices: [BS] }); } catch (e) { return panel(e.name === 'NotFoundError' ? '' : 'Bluetooth is off, or the browser may not use it.'); }
 const name = d.name || 'Bluetooth instrument', port = { name, state: 'disconnected', air: true, onmidimessage: null, send(a) { for (const c of onair(a)) q = q.then(() => port.ch && port.ch.writeValueWithoutResponse(Uint8Array.from(c))).catch(() => {}); } }; let q = Promise.resolve(), tries = 0;
 const link = async () => { const g = await d.gatt.connect(), c = await (await g.getPrimaryService(BS)).getCharacteristic(BC), st = {}; c.addEventListener('characteristicvaluechanged', e => { const v = e.target.value; unair([...new Uint8Array(v.buffer, v.byteOffset, v.byteLength)], st, m => port.onmidimessage && port.onmidimessage({ data: m })); }); await c.startNotifications(); port.ch = c; port.state = 'connected'; tries = 0; air.set(d.id, port); plug(); tell(`${name} is here`); };
 const old = air.get(d.id); if (old && old.state === 'connected') return panel();
 if (!d.linked) { d.linked = true; d.addEventListener('gattserverdisconnected', () => { const p = air.get(d.id); if (p) { p.state = 'disconnected'; p.ch = null; } plug(); again(); }); }
 const again = () => { if (tries++ < 5) setTimeout(() => (d.relink || link)().catch(again), 1500 * tries); }; d.relink = link;
 panel(`Connecting to ${esc(name)}…`); try { await link(); panel(); } catch (e) { panel(`${esc(name)} did not answer. Switch its Bluetooth on, and off in other apps, then try again.`); }
}
const ins = () => [...(midi ? midi.inputs.values() : []), ...air.values()].filter(p => p.state === 'connected'), outs = () => [...(midi ? midi.outputs.values() : []), ...air.values()].filter(p => p.state === 'connected');
const kind = n => /saba/i.test(n) ? 'saba' : /mixer/i.test(n) ? 'mixer' : /smc.?pad/i.test(n) ? 'pad' : /smk/i.test(n) ? 'keys' : /footctrl|choco/i.test(n) ? 'foot' : /fm-?1|melodee/i.test(n) ? 'fm' : '';
let midi = null, fm = null, sel = 0, count = 12, sentAt = null, at = null, since = 0, sky = '', last = 0; const seen = new Set();
const out = (port, a) => { try { port.send(a); } catch (e) {} }, lab = (cmd, a = []) => fm && out(fm.out, [...HDR, cmd, ...a.map(v => v & 127), 0xF7]);
let toastT = 0; function tell(t) { if (!el('lk').hidden) return; const b = el('lkt'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('on'), 3200); }
let map = {}; try { map = JSON.parse(localStorage.getItem('field-link')) || {}; } catch (e) {} const keep = () => { try { localStorage.setItem('field-link', JSON.stringify(map)); } catch (e) {} };
let loud = true; // the game's own sound, when an FM-1 LAB is there to make one
function fader(i, v) { if (i < 0 || i > 7) return; const t = TRACKS[i]; F.fader(i, v); if (!t) { if (!seen.has(i)) { seen.add(i); tell(`Fader ${i + 1}: track ${i + 1} is still empty`); } return; } K.chan(t).vol = v; K.mix(); if (K.isOpen) K.draw(); }
// ---- the SMC-Mixer: buttons are notes (record 0, solo 8, mute 16, select 24, and 91 to 95), knobs CC 16 to 23 with a sign, lights are notes sent back
const strip = (i, f) => { const t = TRACKS[i]; if (!t) return tell(`Track ${i + 1} is still empty`); const h = K.chan(t); f(h, t); K.mix(); if (K.isOpen) K.draw(); };
const roll = () => { audio(); if (REC.on) return; K.rolling ? (K.halt(), K.draw()) : TRACKS.length ? K.play() : tell('Nothing recorded yet'); }, record = () => { audio(); takeRec(); };
function mixer(n) { if (n >= 8 && n < 16) strip(n - 8, h => h.solo = !h.solo); else if (n >= 16 && n < 24) strip(n - 16, h => h.mute = !h.mute); else if (n < 8 || n === 95) record(); else if (n === 94) roll(); else if (n === 93) { if (REC.on) record(); else if (K.rolling) roll(); } }
let lit = ''; function lights() { const P = outs().filter(o => kind(o.name) === 'mixer'); if (!P.length) { lit = ''; return; } const a = []; for (let i = 0; i < 8; i++) { const h = TRACKS[i] && K.chan(TRACKS[i]); a.push([8 + i, h && h.solo], [16 + i, h && h.mute]); } a.push([95, REC.on], [94, K.rolling]); const s = P.length + a.map(x => x[1] ? 1 : 0).join(''); if (s === lit) return; lit = s; for (const o of P) for (const [n, v] of a) out(o, [0x90, n, v ? 127 : 0]); }
// ---- the foot switches: program 0 to 3, or controls 0 to 3, by the way they are set
function foot(i) { if (screen === 'game') { const b = playing() && M.querySelector('button.go'); if (b) b.click(); return; } if (i % 4 === 0) record(); else if (i % 4 === 1) roll(); else if (i % 4 === 2) { if (TRACKS.length) strip(TRACKS.length - 1, h => { h.mute = !h.mute; }); } else K.open(!K.isOpen); }
const ccs = name => map[name] || (map[name] = []);
function control(name, cc, v) {
 const k = kind(name); if (k === 'mixer' && cc >= 16 && cc < 24) return strip(cc - 16, h => { h.pan = clamp(h.pan + (v & 63) * (v & 64 ? -1 : 1) / 32, -1, 1); if (Math.abs(h.pan) < .02) h.pan = 0; }); if (k === 'pad' && cc >= 30 && cc < 38) return fader(cc - 30, v / 127); if (k === 'foot') return cc < 4 ? foot(cc) : undefined;
 if (cc === 1 || cc === 2 || cc === 11 || cc === 64 || cc === 32 || cc === 0 || cc > 119) return; const L = ccs(name); let i = L.indexOf(cc); if (i < 0) { if (L.length >= 8) return; i = L.push(cc) - 1; keep(); tell(`That is now fader ${i + 1}`); if (!el('lk').hidden) panel(); } fader(i, v / 127); }
const held = new Map(); // what a controller's key plays on the FM-1, until it is let go
function release(name, ch, n) { const k = name + ch + '/' + n; if (held.has(k)) { if (fm) out(fm.out, [0x80, held.get(k), 0]); held.delete(k); } }
function play(name, ch, n, v) {
 if (screen === 'game') { if (saba(name) || !playing()) return; const b = [...document.querySelectorAll('.pads [data-n]')]; if (b.length) { const c = b[(((n - 60) % b.length) + b.length) % b.length]; c.onpointerdown ? c.onpointerdown(new PointerEvent('pointerdown')) : c.click(); } return; }
 if (saba(name) && fm) out(fm.out, [0x90, n, v]);
 const h = here(); if (!h) return; audio();
 if (h.wild && !W.on) W.open(h.id); const N = h.wild ? W.pads.length : 12; if (!N) return;
 // an FM-1 LAB sends the tuning's degree, 60 the root; pads usually start at 36; keyboards at a C
 const base = fm && name === fm.name ? 60 : ch === 9 || n < 48 ? 36 : 48; let i = n - base; const step = fm && name === fm.name ? Math.max(1, count) : N; while (i < 0) i += step; if (i >= N) i %= N;
 const quiet = fm && !loud && !REC.on;
 if (fm && name !== fm.name && !saba(name) && at === sentAt) { const k = name + ch + '/' + n; let j = n - base; while (j < 0) j += Math.max(1, count); if (ch === 9 || h.wild) j = i; held.set(k, 60 + j); out(fm.out, [0x90, 60 + j, v]); }
 if (h.wild) { if (quiet) { W.strike(i); const b = document.querySelectorAll('#wpp button')[i]; if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); } } else W.hit(i, .35 + .65 * v / 127); }
 else if (!quiet) F.note(i);
}
// ---- the Saba Touch board: it says which places the finger fits best; the game knows where a step may go. Shapes are its own, in its order
const saba = n => kind(n) === 'saba', playing = () => screen === 'game' && R && !R.auto;
function reach(t, x, y) { if (inPoly(x, y, t.p)) return 0; let b = 1e9; const p = t.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const u = p[i] - p[j], v = p[i + 1] - p[j + 1], k = clamp(((x - p[j]) * u + (y - p[j + 1]) * v) / (u * u + v * v || 1), 0, 1); b = Math.min(b, Math.hypot(x - p[j] - k * u, y - p[j + 1] - k * v)); } return b; }
function fitting(a, L) { // a: shape, then 3 places across and 3 down, 1.1 mm apart, each with how well it fits; L: the shapes that may be meant
 const at3 = o => [0, 1, 2].map(k => ({ v: ((a[o + 3 * k] << 7 | a[o + 3 * k + 1]) + .5) * 2.75 - 220, s: a[o + 3 * k + 2] / 127 })), xs = at3(3), ys = at3(12);
 let r = null; for (const i of L) for (const x of xs) for (const y of ys) { const d = reach(TL[i], x.v, y.v) / 2.5, w = (2 - x.s - y.s) * 40 + d + .008 * Math.hypot(TL[i].c[0] - x.v, TL[i].c[1] - y.v); if (!r || w < r.w) r = { w, d, i }; } return r;
}
function touched(a) {
 if (!playing()) return; audio(); const me = R.pos[R.p], b = M.querySelector('button.go');
 if (R.step === 'walk' && R.left) { const r = fitting(a, TL[me].a); if (r.w < 9) stepTo(r.i); else tell('One step at a time: tap an orange shape'); }
 else if (b && fitting(a, [me]).w < 6) b.click(); else if (b) tell('Tap your own shape to go on');
}
function sysex(port, d) {
 if (d[1] === 0x7D && d[2] === 0x53 && d[3] === 0x41) { if (d[4] === 1 && d.length === 26) touched(d.slice(4, -1)); return; }
 if (d[1] !== 0x7D || d[2] !== 0x46 || d[3] !== 0x4C) return; const c = d[4], a = d.slice(5, -1), v14 = i => (a[i] | a[i + 1] << 7) - 8192;
 if (c === 63 && a[0] === 0 && a[1]) { const o = outs().find(q => q.name === port.name && !!q.air === !!port.air); if (o && !fm) { fm = { name: port.name, in: port, out: o }; loud = false; sentAt = null; lab(27); lab(22, [3]); tell('FM-1 LAB is in the field'); if (!el('lk').hidden) panel(); } }
 else if (c === 63 && a[0] === 1) { if (a[1] === 0) { count = a[2] || 12; tell(`On your FM-1: ${nameOf(at)}`); } else if (a[1] === 2) { tell('Stop the FM-1’s song and walk up again'); sentAt = null; at = null; } }
 else if (c === 27) sel = a[0]; else if (c === 24) sel = a[2];
 else if (c === 23 && a[0] === 0 && a[1] === LEVEL) fader(sel, clamp(v14(2) / 127, 0, 1));
 else if (c === 32 && a[1] === LEVEL) fader(a[0], clamp(v14(2) / 127, 0, 1));
}
const LEVEL = 0;
function hear(port, e) {
 const d = e.data, st = d[0] & 0xF0, ch = d[0] & 15, k = kind(port.name), on = st === 0x90 && d[2] > 0, off = st === 0x80 || st === 0x90 && !d[2]; if (d[0] === 0xF0) return sysex(port, [...d]); if (d[0] > 0xF0) return;
 if (k === 'mixer' && (on || off)) { if (on) mixer(d[1]); return; }
 if (k === 'foot' && st === 0xC0) return foot(d[1]);
 if (off) { if (fm && k === 'saba') out(fm.out, [0x80, d[1], 0]); return release(port.name, ch, d[1]); }
 if (on) play(port.name, ch, d[1], d[2]); else if (st === 0xB0) { if (!fm || port.name !== fm.name) control(port.name, d[1], d[2]); } else if (st === 0xE0 && k === 'mixer') fader(ch, (d[1] | d[2] << 7) / 16256);
}
function plug() { for (const p of ins()) p.onmidimessage = e => hear(p, e); if (fm && !outs().includes(fm.out)) { fm = null; loud = true; sentAt = null; held.clear(); } if (!fm) for (const o of outs()) if (!o.air && !/saba|mixer|smc|smk|footctrl/i.test(o.name)) out(o, [...HDR, 63, 0, 0xF7]); lit = ''; if (!el('lk').hidden) panel(); }
async function connect() {
 audio(); let sys = true; try { midi = await navigator.requestMIDIAccess({ sysex: true }); } catch (e) { sys = false; try { midi = await navigator.requestMIDIAccess(); } catch (f) { midi = null; } }
 if (midi) { midi.onstatechange = plug; plug(); } panel(midi ? sys ? '' : 'Without that permission an FM-1 plays as a plain keyboard.' : 'The browser said no. Allow MIDI for this page and try again.');
}
// ---- what the field tells the FM-1
setInterval(() => { const n = Date.now(), h = here(), id = h && h.id; if (id !== at) { at = id; since = n; } lights(); if (!midi) return;
 if (fm && at && at !== sentAt && n - since > 350) { const q = home(at); sentAt = at; if (q) lab(63, [1, ...[...q[0]].map(c => c.charCodeAt(0)), 1, ...[...q[1]].map(c => c.charCodeAt(0))]); }
 if (fm && n - last > 900) { last = n; lab(25); const w = P && [P.L.wind, P.W.dir, P.W.rain, P.W.sun].map(v => Math.round(clamp(v || 0, 0, 100))), s = String(w); if (w && s !== sky) { sky = s; lab(63, [2, ...w]); } } }, 150);
// ---- the panel
const css = document.createElement('style'); css.textContent = `#lk{position:fixed;inset:0;z-index:43;background:rgba(16,28,22,.6);display:grid;align-items:end;justify-items:center;font:600 17px/1.4 system-ui,sans-serif}#lk[hidden]{display:none}#lk .in{width:100%;max-width:560px;max-height:92dvh;overflow:auto;background:#1c3229;color:#f7f3e8;border-radius:20px 20px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));display:grid;gap:10px;text-align:left}#lk header{display:flex;align-items:center}#lk h2{flex:1;margin:0;color:#f6c531;text-shadow:none;font:700 27px Gelasio,Georgia,serif}#lk p{margin:0;color:#f7f3e8;text-shadow:none}#lk button{width:auto;min-height:48px;border-radius:12px;font:700 17px/1.2 system-ui,sans-serif;padding:10px 14px;background:#f4ecd8;color:#2a1c0e}#lk button.go{background:#ff8c28;color:#1c2821}#lk :focus-visible{outline:3px solid #ff8c28;outline-offset:2px}
#lkt{position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 118px);z-index:44;text-align:center;font:700 19px/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s}#lkt.on{opacity:1}#lkt:not(:empty){margin:0 auto;width:fit-content;max-width:calc(100% - 28px);background:#fdf8e6;color:#2a1c0e;border-radius:14px;padding:12px 18px;box-shadow:0 3px 14px rgba(0,0,0,.25)}`; document.head.append(css);
const lk = document.createElement('div'); lk.id = 'lk'; lk.hidden = true; lk.setAttribute('role', 'dialog'); lk.setAttribute('aria-label', 'Connect a synth'); document.body.append(lk);
const tt = document.createElement('div'); tt.id = 'lkt'; tt.setAttribute('role', 'status'); document.body.append(tt);
const JOB = { fm: p => fm && fm.name === p.name ? 'turns into the instrument you walk up to. Its track levels are faders 1 to 4.' : p.air ? 'plays the instrument you walk up to. With a cable and FM-1 LAB on it, it also turns into it.' : 'plays the instrument you walk up to. With FM-1 LAB on it, it also turns into it.', keys: () => 'keys and pads play the instrument you walk up to. Move each slider once, from left to right: they are the tracks.', pad: () => 'pads play the instrument you walk up to. The knobs are the eight tracks.', mixer: () => 'faders, mute, solo and pan for the eight tracks, and play, stop and record. Keep it in DAW mode.', foot: () => 'A records, B plays and stops, C mutes the newest track, D opens the Field-8. In the board game, any of them presses the orange button.', saba: () => 'tap a shape to walk there in the board game. In the field its shapes play.', '': () => 'keys play the instrument you walk up to. Move each fader once, from left to right: they are the tracks.' };
function panel(note) {
 const L = ins(), names = L.map(p => p.name), mapped = names.filter(n => (map[n] || []).length), seenN = new Set(), rows = L.filter(p => { const k = kind(p.name) || p.name; if (seenN.has(k + !!p.air)) return false; seenN.add(k + !!p.air); return true; });
 lk.innerHTML = `<div class="in"><header><h2>Connect a synth</h2><button id="lkx" aria-label="Close">✕</button></header>${
  !OK && !AIR ? '<p>This browser can’t reach instruments. On an iPhone or iPad no ordinary browser can. Use Chrome on an Android phone or a computer.</p>'
  : BOXED ? '<p>Instruments only work when the field has the page to itself.</p><button id="lko" class="go">Open the field on its own page</button>'
  : `${rows.length ? rows.map(p => `<p><b>${esc(p.name)}</b>${p.air ? ' (Bluetooth)' : ''}: ${JOB[kind(p.name)](p)}</p>`).join('') : `<p>${midi ? 'Nothing is plugged in yet. Connect the USB cable, and it will show up here.' : 'Every M-VAVE keyboard, pad, mixer, foot switch and synth can join, several at once. Use a USB cable, with a hub for more than one, or Bluetooth.'}</p>`}${
   OK && !midi ? '<button id="lkc" class="go">Connect by cable</button>' : ''}${AIR ? `<button id="lkw"${midi || !OK ? ' class="go"' : ''}>${air.size ? 'Add another by Bluetooth' : 'Connect by Bluetooth'}</button>` : ''}${fm ? `<button id="lks">Sound from the game too: ${loud ? 'on' : 'off'}</button>` : ''}${mapped.length ? '<button id="lkf">Forget the faders</button>' : ''}`}${note ? `<p role="status">${note}</p>` : ''}</div>`;
 lk.hidden = false; const c = (i, f) => { if (el(i)) el(i).onclick = f; }; c('lkx', () => { lk.hidden = true; }); c('lkc', connect); c('lkw', wireless); c('lko', () => window.open(location.href, '_blank')); c('lks', () => { loud = !loud; panel(); }); c('lkf', () => { mapped.forEach(n => delete map[n]); keep(); panel(); });
 (el('lkc') || el('lkw') || el('lko') || el('lkx')).focus({ preventScroll: true });
}
lk.addEventListener('pointerdown', e => { if (e.target === lk) lk.hidden = true; }); lk.addEventListener('keydown', e => { if (e.key === 'Escape') lk.hidden = true; e.stopPropagation(); });
// ---- a button on the first screen
const f0 = SC.field; SC.field = () => { f0(); const c = M.querySelector('.col'); if (!c || el('lkb')) return; const b = document.createElement('button'); b.id = 'lkb'; b.textContent = 'Connect a synth'; b.onclick = () => panel(); const h = document.createElement('button'); h.id = 'lkh'; h.textContent = 'Saba at home'; h.onclick = () => window.open('https://fm1.proteinmonochord.net/saba/', '_blank'); c.prepend(b, h); }; if (screen === 'field') render();
window.LINK = { fitting, unair, onair, air, plug, hear, kind, panel, here, home, get fm() { return fm; }, get midi() { return midi; } };
})();
