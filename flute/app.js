import { NOTE, midiHz, parseScale, parseScl, design, calibrate, boreAt } from './flute.js';
import { viewer, pad } from './view.js';
const $ = id => document.getElementById(id);
const PRE = [
  ['Rast', '200 350 500 700 900 1050'], ['Bayati', '150 300 500 700 800 1000'],
  ['Equal Seven', '1\\7 2\\7 3\\7 4\\7 5\\7 6\\7'], ['Harmonic, overtones 8 to 14', '9/8 10/8 11/8 12/8 13/8 14/8'],
  ['Mirror, the Harmonic scale inverted', '14/13 14/12 14/11 14/10 14/9 14/8'], ['Porcupine, 22 equal steps', '3\\22 6\\22 9\\22 12\\22 15\\22 18\\22'],
  ['Neutral, 17 equal steps', '3\\17 5\\17 7\\17 10\\17 13\\17 15\\17'], ['Major in 19 equal steps', '3\\19 6\\19 8\\19 11\\19 14\\19 17\\19'],
  ['Major in 31 equal steps', '5\\31 10\\31 13\\31 18\\31 23\\31 28\\31'], ['Just major', '9/8 5/4 4/3 3/2 5/3 15/8'],
  ['Five equal steps', '1\\5 2\\5 3\\5 4\\5'], ['Ordinary major, to compare', '200 400 500 700 900 1100']];
const BASE = { kind: 'fipple', midi: 74, a4: 440, text: PRE[0][1], edo: 22, bore: null, taper: null, wall: 4, reach: 25, thumb: false, bed: 250, fit: 0.15, oring: true, dia: null, cal: 0 };
const KEY = 'flute-maker-1';
let s = { ...BASE }, past = [], D = null, B = null, S = null, V = null, pressed = null, dl = null, timer = 0, busy = 0;
const boreOf = () => s.bore ?? Math.round(28 * (587.33 / midiHz(s.midi, s.a4)) ** 0.6) / 2;
const taperOf = () => s.taper ?? (s.kind === 'side' ? 100 : 82);
const say = t => { $('said').textContent = t; };
const scale = () => parseScale(s.text);
const sign = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } };
const store = () => ({ s, past: past.slice(-20) });
window.claude?.hot?.snapshot?.(store);

function change(o, soon) { // every edit goes through here
  past.push(JSON.stringify(s)); if (past.length > 60) past.shift();
  s = { ...s, ...o }; keep(); draw(); clearTimeout(timer); timer = setTimeout(work, soon ? 0 : 220);
}
function draw() { // controls from state
  const set = (id, v) => { const e = $(id); if (document.activeElement !== e) e.value = v; };
  const i = PRE.findIndex(p => p[1] === s.text.trim()); $('preset').value = i < 0 ? 'x' : i; set('notes', s.text);
  set('a4', s.a4); $('base').value = s.midi; set('bed', s.bed); set('bore', boreOf()); set('wall', s.wall); set('taper', taperOf()); set('fit', s.fit);
  $('reach').value = s.reach; $('reach-o').textContent = s.reach + ' mm'; $('thumb').checked = s.thumb; $('oring').checked = s.oring;
  $('k-f').checked = s.kind === 'fipple'; $('k-s').checked = s.kind === 'side'; $('edo').value = s.edo; $('edo-o').textContent = s.edo;
  [...$('base').options].forEach(o => { o.textContent = `${NOTE[o.value % 12]}${Math.floor(o.value / 12) - 1}, ${midiHz(+o.value, s.a4).toFixed(0)} Hz`; });
  const on = new Set(scale().notes.map(n => n.c * s.edo / 1200).filter(k => Math.abs(k - Math.round(k)) < 0.004 * s.edo / 12).map(Math.round));
  $('steps').replaceChildren(...Array.from({ length: s.edo }, (_, j) => { const b = document.createElement('button'), k = j + 1; b.textContent = k; b.setAttribute('aria-pressed', on.has(k)); b.setAttribute('aria-label', `Step ${k} of ${s.edo}, ${Math.round(1200 * k / s.edo)} cents`); b.dataset.k = k; return b; }));
  $('undo').disabled = !past.length; $('auto').disabled = !s.dia; $('uncal').hidden = !s.cal;
  $('cal').textContent = s.cal ? `Correction on: the mouth end now counts as ${Math.abs(s.cal).toFixed(1)} mm ${s.cal > 0 ? 'longer' : 'shorter'}.` : '';
}
function work() {
  const { notes, bad } = scale(), msg = [];
  if (bad.length) msg.push(`Can't read ${bad.slice(0, 3).map(b => `“${b}”`).join(', ')}. Use cents, ratios or steps.`);
  let use = notes;
  if (notes.length > 8) { msg.push(`That's ${notes.length} notes. Only the lowest 8 get a hole.`); use = notes.slice(0, 8); }
  if (!use.length) msg.push('Add at least one note.');
  if (use.some(n => n.c > 1900)) { msg.push('Notes more than 1900 cents up are left out.'); use = use.filter(n => n.c <= 1900); }
  $('bad').replaceChildren(...msg.map(li)); if (!use.length) return block();
  if (s.dia && s.dia.length !== use.length) s.dia = null;
  const bore = Math.min(30, Math.max(8, +boreOf() || 14));
  D = design({ kind: s.kind, f0: midiHz(s.midi, s.a4), cents: use.map(n => n.c), bore, taper: Math.min(110, Math.max(65, taperOf())) / 100, wall: Math.min(7, Math.max(2.5, s.wall)), thumb: s.thumb, reach: s.reach, dia: s.dia, cal: s.cal });
  D.names = use.map(n => n.t); pressed = null; table(); keys();
  const w = [...D.warn]; B = null;
  if (S && !D.fatal) try {
    B = S.build(D, { bed: Math.max(80, s.bed), fit: s.fit, oring: s.oring }); if (B.warn) w.push(B.warn);
    if (B.parts.some(p => p.pieces !== 1 || p.status !== 'NoError')) { w.push('These settings break a part into loose pieces. Try a thicker wall or smaller holes.'); B = null; }
  } catch (e) { console.error(e); w.push('The 3D model could not be built with these settings.'); }
  $('warn').replaceChildren(...w.map(li)); show(w);
}
const li = t => { const e = document.createElement('li'); e.textContent = t; return e; };
function block() { D = B = null; show([]); $('sum').textContent = 'Waiting for a scale'; $('keys').replaceChildren(); $('holes').replaceChildren(); }
function show(w) {
  ['d-3mf', 'd-stl'].forEach(i => $(i).disabled = !B); $('d-csv').disabled = !D; $('play').disabled = !D;
  if (!D) return;
  const long = D.L + (D.g.side ? D.g.cork + D.g.br + 3 : D.g.beak);
  $('sum').textContent = `${NOTE[s.midi % 12]}${Math.floor(s.midi / 12) - 1}, ${D.cents.length} ${D.cents.length === 1 ? 'hole' : 'holes'}, ${(long / 10).toFixed(1)} cm (${(long / 25.4).toFixed(1)} in) long` + (B ? `, ${B.parts.length} parts` : '');
  $('wait').textContent = B ? '' : !S ? $('wait').textContent : (w[0] || '');
  if (V) { V.show(B ? B.parts : [], B ? D.pos.map((z, i) => pad(z, D.dia[i] / 2 + 2, boreAt(D.g, D.L, z) + D.g.wall, i === D.thumb)) : []); }
  if (B) how();
}
function table() {
  $('holes').replaceChildren(...D.pos.map((z, i) => {
    const tr = document.createElement('tr'), oct = D.second[i + 1], cell = t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); return td; };
    cell(`${i + 1}${i === D.thumb ? ', thumb' : ''}`); cell(D.cents[i].toFixed(Number.isInteger(+D.cents[i].toFixed(3)) ? 0 : 1)); cell((D.f0 * 2 ** (D.cents[i] / 1200)).toFixed(1)); cell((D.L - z).toFixed(1));
    const inp = document.createElement('input'); inp.type = 'number'; inp.id = 'size-' + (i + 1); inp.min = 2; inp.max = 14; inp.step = 0.1; inp.value = D.dia[i].toFixed(1); inp.setAttribute('aria-label', `Size of hole ${i + 1} in millimeters`); inp.dataset.i = i; cell('').append(inp);
    cell(Number.isFinite(oct) && Math.abs(oct) < 100 ? sign(Math.round(oct)) : '–'); return tr;
  }));
}
function near(c) { const n = s.midi + Math.round(c / 100), d = Math.round(c - 100 * Math.round(c / 100)); return NOTE[n % 12] + (d ? ' ' + sign(d) : ''); }
function keys() {
  $('keys').replaceChildren(...[0, ...D.cents].map((c, i) => {
    const b = document.createElement('button'), t = document.createElement('b'), n = document.createElement('span'); t.textContent = Math.round(c); n.textContent = near(c);
    b.append(t, n); b.setAttribute('aria-pressed', pressed === i); b.setAttribute('aria-label', `Play ${Math.round(c)} cents, near ${near(c)}`); b.dataset.i = i; return b;
  }));
}
// --- sound ---
let ac = null, live = null, runs = [];
function hush() { runs.forEach(clearTimeout); runs = []; if (live) { try { live.gain.cancelScheduledValues(0); live.gain.value = 0; } catch { } live = null; } }
function tone(i, len) {
  pressed = i; [...$('keys').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); V?.fingers(i);
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.()?.catch?.(() => { });
    const t = ac.currentTime + .01, f = D.f0 * 2 ** (i ? D.cents[i - 1] / 1200 : 0), g = ac.createGain(); g.connect(ac.destination); live = g;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .035); g.gain.setValueAtTime(.2, t + len - .08); g.gain.linearRampToValueAtTime(0, t + len);
    for (const [m, a] of [[1, 1], [2, .2], [3, .07]]) { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = f * m; h.gain.value = a; o.connect(h).connect(g); o.start(t); o.stop(t + len + .05); }
  } catch { say('Sound is not available in this browser.'); }
}
$('keys').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hush(); tone(+b.dataset.i, .9); } });
$('play').addEventListener('click', () => { hush(); const n = D.cents.length + 1; for (let i = 0; i < n; i++) runs.push(setTimeout(() => tone(i, i === n - 1 ? .9 : .42), i * 430)); });
// --- printing notes ---
function how() {
  const r = D.g.br + Math.max(2.2, .62 * D.g.wall), sock = B.parts.map(p => p.name), grams = B.parts.reduce((a, p) => a + p.cm3, 0) * 1.25, body = sock.filter(n => n.startsWith('body')).length;
  const groove = r - 1.35 - boreAt(D.g, D.L, D.g.jz - D.g.sock * .62) > .75;
  const L = [`Print every part standing up, as it sits in the file. Use 0.12 mm layers, 4 walls and no supports. About ${Math.round(grams)} g if solid.`,
    'PETG or nylon stands up to breath and washing better than PLA. For many copies, send the STL files to an MJF or SLS nylon service.',
    'Clean the holes with a drill bit of the listed size, turned by hand. Smooth the inside of the tube.'];
  if (!D.g.side) L.push(`Slide the block into the mouth end, flat side up, until it is flush. Hold it with a 2 mm pin, about ${Math.round(2 * D.g.br + 11)} mm long.`, 'Leave the sharp lip in the window alone. It makes the sound.');
  else L.push('Blow across the oval hole, as on a concert flute. The closed end is part of the head, so there is no cork to set.');
  L.push(s.oring && groove ? `Fit a ${(2 * (r - 1.35) - .5).toFixed(0)} × 1.8 mm O-ring in ${body > 1 ? 'each' : 'the'} groove, with a little cork grease. Pull the joint out slightly to lower the pitch.` : 'Wrap the joint with waxed thread until it is snug. Pull it out slightly to lower the pitch.');
  $('how').replaceChildren(...L.map(li));
}
// --- downloads ---
const slug = () => { const i = PRE.findIndex(p => p[1] === s.text.trim()), n = i < 0 ? 'custom' : PRE[i][0].split(',')[0]; return `flute_${NOTE[s.midi % 12].replace('♯', 'sharp').replace('♭', 'flat')}${Math.floor(s.midi / 12) - 1}_${n.replace(/\W+/g, '_')}`; };
const csv = () => ['hole,note,cents,hz,center_from_open_end_mm,diameter_mm,side', ...D.pos.map((z, i) => [i + 1, D.names[i], D.cents[i].toFixed(2), (D.f0 * 2 ** (D.cents[i] / 1200)).toFixed(2), (D.L - z).toFixed(2), D.dia[i].toFixed(1), i === D.thumb ? 'back' : 'front'].join(',')), '', `lowest note Hz,${D.f0.toFixed(2)}`, `mouth edge to open end mm,${D.L.toFixed(2)}`, `bore mm,${(2 * D.g.br).toFixed(2)}`, `bore at open end mm,${(2 * D.g.foot).toFixed(2)}`, `wall mm,${D.g.wall}`].join('\r\n');
async function save(filename, make) {
  if (busy) return; busy = 1; say('Making the file…');
  try {
    if (!dl && !window.claude) { // on an ordinary website
      const d = await make(), a = document.createElement('a'); a.href = URL.createObjectURL(d instanceof Blob ? d : new Blob([d])); a.download = filename;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say(`Saved ${filename}`); return;
    }
    if (!dl) { say('Downloads are not available in this view. Open the page signed in to Claude and try again.'); return; }
    await dl.save({ filename, data: await make() }); say(`Saved ${filename}`);
  } catch (e) { console.warn(e); say(/declin|cancel|denied|abort/i.test(`${e?.code} ${e?.message}`) ? 'Download cancelled.' : `The download did not go through. ${e?.message || ''}`); } finally { busy = 0; }
}
$('d-3mf').addEventListener('click', () => save(slug() + '.3mf', () => S.threemf(B.parts, slug())));
$('d-stl').addEventListener('click', () => save(slug() + '_stl.zip', () => S.zip([...B.parts.map(p => ({ name: `${slug()}_${p.name.replace(' ', '_')}.stl`, data: S.stl(S.onBed(p)) })), { name: `${slug()}_holes.csv`, data: csv() }])));
$('d-csv').addEventListener('click', () => save(slug() + '_holes.csv', () => new Blob([csv()], { type: 'text/csv' })));
// --- controls ---
$('preset').append(...PRE.map((p, i) => new Option(p[0], i)), new Option('Your own', 'x'));
$('base').append(...Array.from({ length: 20 }, (_, i) => new Option('', 62 + i)));
$('preset').addEventListener('change', e => { const p = PRE[e.target.value]; if (!p) return; const m = p[1].match(/\\(\d+)/); change({ text: p[1], dia: null, ...(m ? { edo: +m[1] } : {}) }, 1); });
$('notes').addEventListener('input', e => change({ text: e.target.value, dia: null }));
$('edo').addEventListener('input', e => { const n = +e.target.value; change({ edo: n }); });
$('steps').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k, on = [...$('steps').querySelectorAll('[aria-pressed=true]')].map(x => +x.dataset.k), next = on.includes(k) ? on.filter(x => x !== k) : [...on, k];
  if (!next.length) return; change({ text: next.sort((a, b) => a - b).map(x => `${x}\\${s.edo}`).join(' '), dia: null }); $('steps').children[k - 1].focus();
});
const num = (id, key, lo, hi) => $(id).addEventListener('change', e => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) { const c = Math.min(hi, Math.max(lo, v)); e.target.value = c; change({ [key]: c, ...(key === 'bore' || key === 'wall' ? { dia: null } : {}) }); } else { e.target.value = ''; e.target.blur(); change({ [key]: BASE[key] }); } });
num('a4', 'a4', 380, 480); num('bed', 'bed', 100, 600); num('bore', 'bore', 8, 30); num('wall', 'wall', 2.5, 7); num('taper', 'taper', 65, 110); num('fit', 'fit', 0, .6);
$('base').addEventListener('change', e => change({ midi: +e.target.value, dia: null, bore: null, reach: +e.target.value < 69 ? 30 : 25 }));
$('reach').addEventListener('input', e => change({ reach: +e.target.value, dia: null }));
$('thumb').addEventListener('change', e => change({ thumb: e.target.checked, dia: null }));
$('oring').addEventListener('change', e => change({ oring: e.target.checked }));
for (const k of ['k-f', 'k-s']) $(k).addEventListener('change', e => change({ kind: e.target.value, taper: null, dia: null, cal: 0 }));
$('holes').addEventListener('change', e => { const v = parseFloat(e.target.value); if (!D || !Number.isFinite(v)) return; const dia = D.dia.slice(); dia[+e.target.dataset.i] = Math.min(1.5 * D.g.br, Math.max(2, v)); change({ dia }, 1); });
$('auto').addEventListener('click', () => change({ dia: null }, 1));
$('fresh').addEventListener('click', () => change({ ...BASE, text: s.text, edo: s.edo }, 1));
$('undo').addEventListener('click', () => { if (!past.length) return; s = JSON.parse(past.pop()); keep(); document.activeElement?.blur?.(); draw(); work(); });
$('scl').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const r = parseScl(await f.text()); if (!r) { $('bad').replaceChildren(li(`${f.name} doesn't look like a Scala scale file.`)); return; } const m = parseScale(r.notes.join(' ')); change({ text: r.notes.filter((_, i, a) => !(i === a.length - 1 && m.notes.length > 6 && a[i] === '2/1')).join(' '), dia: null }, 1); });
$('fix').addEventListener('click', () => {
  const v = parseFloat($('heard').value); if (!D || !(v > 0)) { $('cal').textContent = 'Type the pitch your tuner showed, in Hz.'; return; }
  const c = calibrate(D, v, s.cal); if (c === null || Math.abs(1200 * Math.log2(v / D.f0)) > 250) { $('cal').textContent = `That is too far from ${D.f0.toFixed(1)} Hz to be a small error. Check for leaks and that every hole is covered.`; return; }
  $('heard').value = ''; change({ cal: c, dia: D.dia.slice() }, 1);
});
$('uncal').addEventListener('click', () => change({ cal: 0 }, 1));
const tog = (id, key) => $(id).addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); V?.set({ [key]: on }); });
tog('v-cut', 'cut'); tog('v-apart', 'apart'); $('v-in').addEventListener('click', () => V?.zoom(1.3)); $('v-out').addEventListener('click', () => V?.zoom(1 / 1.3));
// --- start ---
async function boot(d) {
  let old = d?.s; past = d?.past || []; if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch { }
  if (old && typeof old === 'object') for (const k in BASE) if (old[k] !== undefined && (BASE[k] === null || typeof old[k] === typeof BASE[k])) s[k] = old[k];
  V = viewer($('cv')); draw(); work();
  try { const m = await import('./solid.js'); await m.start(); S = m; $('wait').textContent = V ? '' : 'This browser cannot show 3D, but the files still download.'; work(); }
  catch (e) { console.error(e); $('wait').textContent = 'The 3D engine did not load. The hole chart below still works.'; }
}
window.claude?.use?.('downloads').then(x => { dl = x; }).catch(() => { });
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
