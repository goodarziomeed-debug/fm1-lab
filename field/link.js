// ---------- the live link: a synth or controller on the cable becomes part of the field ----------
// Load this last. Needs a browser with Web MIDI. Delete the file, and its name in index.html, to undo it all.
//   any MIDI controller      its keys and pads play the instrument you walk up to; its faders are the Field-8's eight tracks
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
let midi = null, fm = null, sel = 0, count = 12, sentAt = null, at = null, since = 0, sky = '', last = 0; const seen = new Set();
const out = (port, a) => { try { port.send(a); } catch (e) {} }, lab = (cmd, a = []) => fm && out(fm.out, [...HDR, cmd, ...a.map(v => v & 127), 0xF7]);
let toastT = 0; function tell(t) { const b = el('lkt'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('on'), 3200); }
let map = {}; try { map = JSON.parse(localStorage.getItem('field-link')) || {}; } catch (e) {} const keep = () => { try { localStorage.setItem('field-link', JSON.stringify(map)); } catch (e) {} };
let loud = true; // the game's own sound, when an FM-1 LAB is there to make one
function fader(i, v) { if (i < 0 || i > 7) return; const t = TRACKS[i]; F.fader(i, v); if (!t) { if (!seen.has(i)) { seen.add(i); tell(`Fader ${i + 1}: track ${i + 1} is still empty`); } return; } K.chan(t).vol = v; K.mix(); if (K.isOpen) K.draw(); }
const ccs = name => map[name] || (map[name] = []);
function control(name, cc, v) { if (cc === 1 || cc === 2 || cc === 11 || cc === 64 || cc === 32 || cc === 0 || cc > 119) return; const L = ccs(name); let i = L.indexOf(cc); if (i < 0) { if (L.length >= 8) return; i = L.push(cc) - 1; keep(); tell(`That is now fader ${i + 1}`); if (!el('lk').hidden) panel(); } fader(i, v / 127); }
function play(name, ch, n, v) {
 if (screen === 'game') { if (saba(name) || !playing()) return; const b = [...document.querySelectorAll('.pads [data-n]')]; if (b.length) { const c = b[(((n - 60) % b.length) + b.length) % b.length]; c.onpointerdown ? c.onpointerdown(new PointerEvent('pointerdown')) : c.click(); } return; }
 if (saba(name) && fm) out(fm.out, [0x90, n, v]);
 const h = here(); if (!h) return; audio();
 if (h.wild && !W.on) W.open(h.id); const N = h.wild ? W.pads.length : 12; if (!N) return;
 // an FM-1 LAB sends the tuning's degree, 60 the root; pads usually start at 36; keyboards at a C
 const base = fm && name === fm.name ? 60 : ch === 9 || n < 48 ? 36 : 48; let i = n - base; const step = fm && name === fm.name ? Math.max(1, count) : N; while (i < 0) i += step; if (i >= N) i %= N;
 const quiet = fm && name === fm.name && !loud && !(REC.on);
 if (h.wild) { if (quiet) { W.strike(i); const b = document.querySelectorAll('#wpp button')[i]; if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); } } else W.hit(i, .35 + .65 * v / 127); }
 else if (!quiet) F.note(i);
}
// ---- the Saba Touch board: it says which places the finger fits best; the game knows where a step may go. Shapes are its own, in its order
const saba = n => /saba/i.test(n), playing = () => screen === 'game' && R && !R.auto;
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
 if (c === 63 && a[0] === 0 && a[1]) { const o = [...midi.outputs.values()].find(q => q.name === port.name); if (o && !fm) { fm = { name: port.name, in: port, out: o }; loud = false; sentAt = null; lab(27); lab(22, [3]); tell('FM-1 LAB is in the field'); if (!el('lk').hidden) panel(); } }
 else if (c === 63 && a[0] === 1) { if (a[1] === 0) { count = a[2] || 12; tell(`On your FM-1: ${nameOf(at)}`); } else if (a[1] === 2) { tell('Stop the FM-1’s song and walk up again'); sentAt = null; at = null; } }
 else if (c === 27) sel = a[0]; else if (c === 24) sel = a[2];
 else if (c === 23 && a[0] === 0 && a[1] === LEVEL) fader(sel, clamp(v14(2) / 127, 0, 1));
 else if (c === 32 && a[1] === LEVEL) fader(a[0], clamp(v14(2) / 127, 0, 1));
}
const LEVEL = 0;
function hear(port, e) { const d = e.data, st = d[0] & 0xF0, ch = d[0] & 15; if (d[0] === 0xF0) return sysex(port, d); if (fm && saba(port.name) && (st === 0x80 || st === 0x90 && !d[2])) return out(fm.out, [0x80, d[1], 0]); if (st === 0x90 && d[2]) play(port.name, ch, d[1], d[2]); else if (st === 0xB0) { if (!fm || port.name !== fm.name) control(port.name, d[1], d[2]); } else if (st === 0xE0 && /mix/i.test(port.name)) fader(ch, (d[1] | d[2] << 7) / 16383); }
function plug() { for (const p of midi.inputs.values()) p.onmidimessage = e => hear(p, e); if (fm && ![...midi.outputs.values()].some(o => o === fm.out && o.state === 'connected')) { fm = null; loud = true; sentAt = null; } if (!fm) for (const o of midi.outputs.values()) out(o, [...HDR, 63, 0, 0xF7]); if (!el('lk').hidden) panel(); }
async function connect() {
 audio(); let sys = true; try { midi = await navigator.requestMIDIAccess({ sysex: true }); } catch (e) { sys = false; try { midi = await navigator.requestMIDIAccess(); } catch (f) { midi = null; } }
 if (midi) { midi.onstatechange = plug; plug(); } panel(midi ? sys ? '' : 'Without that permission an FM-1 plays as a plain keyboard.' : 'The browser said no. Allow MIDI for this page and try again.');
}
// ---- what the field tells the FM-1
setInterval(() => { const n = Date.now(), h = here(), id = h && h.id; if (id !== at) { at = id; since = n; } if (!midi) return;
 if (fm && at && at !== sentAt && n - since > 350) { const q = home(at); sentAt = at; if (q) lab(63, [1, ...[...q[0]].map(c => c.charCodeAt(0)), 1, ...[...q[1]].map(c => c.charCodeAt(0))]); }
 if (fm && n - last > 900) { last = n; lab(25); const w = P && [P.L.wind, P.W.dir, P.W.rain, P.W.sun].map(v => Math.round(clamp(v || 0, 0, 100))), s = String(w); if (w && s !== sky) { sky = s; lab(63, [2, ...w]); } } }, 150);
// ---- the panel
const css = document.createElement('style'); css.textContent = `#lk{position:fixed;inset:0;z-index:43;background:rgba(16,28,22,.6);display:grid;align-items:end;justify-items:center;font:600 17px/1.4 system-ui,sans-serif}#lk[hidden]{display:none}#lk .in{width:100%;max-width:560px;max-height:92dvh;overflow:auto;background:#1c3229;color:#f7f3e8;border-radius:20px 20px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));display:grid;gap:10px;text-align:left}#lk header{display:flex;align-items:center}#lk h2{flex:1;margin:0;color:#f6c531;text-shadow:none;font:700 27px Gelasio,Georgia,serif}#lk p{margin:0;color:#f7f3e8;text-shadow:none}#lk button{width:auto;min-height:48px;border-radius:12px;font:700 17px/1.2 system-ui,sans-serif;padding:10px 14px;background:#f4ecd8;color:#2a1c0e}#lk button.go{background:#ff8c28;color:#1c2821}#lk :focus-visible{outline:3px solid #ff8c28;outline-offset:2px}
#lkt{position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 118px);z-index:44;text-align:center;font:700 19px/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s}#lkt.on{opacity:1}#lkt:not(:empty){margin:0 auto;width:fit-content;max-width:calc(100% - 28px);background:#fdf8e6;color:#2a1c0e;border-radius:14px;padding:12px 18px;box-shadow:0 3px 14px rgba(0,0,0,.25)}`; document.head.append(css);
const lk = document.createElement('div'); lk.id = 'lk'; lk.hidden = true; lk.setAttribute('role', 'dialog'); lk.setAttribute('aria-label', 'Connect a synth'); document.body.append(lk);
const tt = document.createElement('div'); tt.id = 'lkt'; tt.setAttribute('role', 'status'); document.body.append(tt);
function panel(note) {
 const names = midi ? [...midi.inputs.values()].filter(p => p.state === 'connected').map(p => p.name) : [], q = s => esc(s), mapped = names.filter(n => (map[n] || []).length);
 lk.innerHTML = `<div class="in"><header><h2>Connect a synth</h2><button id="lkx" aria-label="Close">✕</button></header>${
  !OK ? '<p>This browser can’t reach MIDI devices. On an iPhone or iPad no ordinary browser can. Use Chrome on an Android phone or a computer.</p>'
  : BOXED ? '<p>MIDI only works when the field has the page to itself.</p><button id="lko" class="go">Open the field on its own page</button>'
  : !midi ? '<p>Plug an FM-1, a keyboard, pads or a mixer into this phone or computer with a USB cable. Its keys play the instrument you walk up to, and its faders are the eight tracks of the recorder.</p><p>An FM-1 with FM-1 LAB turns into that instrument.</p><button id="lkc" class="go">Connect</button>'
  : names.length ? `<p>Connected: ${names.map(q).join(', ')}.</p>${fm ? '<p>Your FM-1 becomes whatever you walk up to. The levels of its tracks 1 to 4 are faders 1 to 4.</p>' : ''}<p>Walk up to an instrument and play.</p>${names.some(n => !fm || n !== fm.name) ? '<p>Faders: move each one once, from left to right. The first is track 1.</p>' : ''}${fm ? `<button id="lks">Sound from the game too: ${loud ? 'on' : 'off'}</button>` : ''}${mapped.length ? '<button id="lkf">Forget the faders</button>' : ''}`
  : '<p>Nothing is plugged in yet. Connect the USB cable, and it will show up here.</p>'}${note ? `<p>${note}</p>` : ''}</div>`;
 lk.hidden = false; el('lkx').onclick = () => { lk.hidden = true; }; if (el('lkc')) el('lkc').onclick = connect; if (el('lko')) el('lko').onclick = () => window.open(location.href, '_blank'); if (el('lks')) el('lks').onclick = () => { loud = !loud; panel(); }; if (el('lkf')) el('lkf').onclick = () => { mapped.forEach(n => delete map[n]); keep(); panel(); };
 (el('lkc') || el('lko') || el('lkx')).focus({ preventScroll: true });
}
lk.addEventListener('pointerdown', e => { if (e.target === lk) lk.hidden = true; }); lk.addEventListener('keydown', e => { if (e.key === 'Escape') lk.hidden = true; e.stopPropagation(); });
// ---- a button on the first screen
const f0 = SC.field; SC.field = () => { f0(); const c = M.querySelector('.col'); if (!c || el('lkb')) return; const b = document.createElement('button'); b.id = 'lkb'; b.textContent = 'Connect a synth'; b.onclick = () => panel(); c.prepend(b); }; if (screen === 'field') render();
window.LINK = { fitting, panel, here, home, get fm() { return fm; }, get midi() { return midi; } };
})();
