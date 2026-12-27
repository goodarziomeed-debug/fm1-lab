// The Field-8's sound engine: eight tracks, the four Protein Pedals, the weather and the tape, all counted in frames of 48000 a second.
// The same code runs live (as an AudioWorklet) and for the mixdown (as a plain class), so the file sounds like what you heard.
(() => {
const CH = 96000, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
// ---- the pedals and the weather Station, with the real circuits' numbers (from the Protein Pedals)
const VANE = [33, 6.57, 8.2, .891, 1, .688, 2.2, 1.41, 3.9, 3.14, 16, 14.12, 120, 42.12, 64.9, 21.88];
const cell = v => { const mA = clamp(v / 11 - .019, 1e-6, .39); return 1 / (1 / 1000 + 1 / (.1 + 2.46 * mA ** -.7)); };
const par = (a, b) => a * b / (a + b);
const hz = r => { const T = [[0, 7.93], [10, 5.54], [30, 3.39], [100, 1.38]]; for (let i = 1; i < 4; i++) if (r <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return mix(a[1], b[1], (r - a[0]) / (b[0] - a[0])); } return 1.38; };
const KNOBS = {
 drive: { p: 100, v: r => 1 + 470 / (4.7 + r) }, muffle: { p: 100, v: r => r },
 sweep: { p: 25, v: r => Math.sqrt((.1 + 1 / (r + .22)) / 47) / (2 * Math.PI * 22e-6) }, amount: { p: 100, v: r => r / (r + 4.7) },
 tspeed: { p: 100, v: hz }, depth: { p: 100, v: r => 1 - (r + 3.3) / (r + 25.3) },
 espeed: { p: 50, v: r => (11.5 * (2.7 + r) + 30) / 1000 }, repeats: { p: 100, v: r => .2128 * (1 + 27 / (10 + r)) } };
const FX0 = () => ({ to: 'mic', on: { drive: false, wah: false, tremolo: true, echo: true }, pos: { drive: .08, muffle: .08, sweep: .08, amount: .95, tspeed: .08, depth: .75, espeed: .08, repeats: .45 },
 src: { drive: 'wind', muffle: null, sweep: 'compass', amount: null, tspeed: 'sun', depth: 'rain', espeed: 'wind', repeats: null }, w: { wind: 22, dir: 3, rain: 0, sun: 60 } });

class Biquad { constructor() { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; }
 low(f, q, sr) { const w = 2 * Math.PI * Math.min(f, sr * .45) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al; this.b0 = this.b2 = (1 - c) / 2 / a0; this.b1 = (1 - c) / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0; }
 band(f, q, sr) { const w = 2 * Math.PI * Math.min(f, sr * .45) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al; this.b0 = al / a0; this.b1 = 0; this.b2 = -al / a0; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0; }
 run(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; } }

class Chain { // one side's worth of pedals
 constructor(sr) { this.sr = sr; this.mf = new Biquad(); this.bp = new Biquad(); this.lp = new Biquad(); this.lp.low(3200, .7, sr); this.d = new Float32Array(Math.ceil(sr * 1.4)); this.w = 0; this.px = 0; }
 set(p) { this.mf.low(p.tone, .7, this.sr); this.bp.band(p.sweep, 2.4, this.sr); }
 run(x, p, lfo) {
  if (p.md > .0005) { let s = 0; for (let i = 1; i <= 4; i++) s += Math.tanh((this.px + (x - this.px) * i / 4) * .5 * p.gain); this.px = x; x = mix(x, this.mf.run(s * .25) * .8, p.md); } else this.px = x;
  if (p.mw > .0005) x = mix(x, this.bp.run(x) * 2.6 + x * p.clean, p.mw);
  if (p.mt > .0005) x *= mix(1, 1 - p.depth / 2 + p.depth / 2 * lfo, p.mt);
  const D = this.d, L = D.length; let r = this.w - p.delay * this.sr; if (r < 0) r += L; const i = r | 0, e = this.lp.run(mix(D[i], D[(i + 1) % L], r - i));
  let q = x * p.me + e * p.rep; if (Math.abs(q) < 1e-9) q = 0; D[this.w] = q; if (++this.w === L) this.w = 0;
  return x + e * .6;
 } }

class Engine {
 constructor(sr) { this.sr = sr; this.pos = 0; this.playing = false; this.rec = null; this.monitor = false; this.gain = 4; this.fx = FX0(); this.tracks = Array.from({ length: 8 }, () => ({ on: false, start: 0, len: 0, vol: .8, pan: 0, mute: false, g: 0, ch: new Map(), pk: 0 }));
  this.L = new Chain(sr); this.R = new Chain(sr); this.p = { md: 0, mw: 0, mt: 0, me: 0, gain: 4, tone: 4000, sweep: 600, clean: .5, depth: 0, delay: .1, rep: .3 }; this.val = {}; this.push = {}; for (const k in KNOBS) { this.val[k] = KNOBS[k].v(KNOBS[k].p); this.push[k] = 0; }
  this.l = { wind: 22, rainV: 0, tip: 1.2 }; this.t = 0; this.ph = 0; this.duck = 1; this.mon = 0; this.inPk = 0; this.outPk = 0; this.miss = 0; this.howl = 0; this.cal = null; this.post = () => {}; }
 // weather in, knob values out: the same sums as the pedals page, stepped a few hundred times a second
 step(dt) { const f = this.fx, W = f.w, l = this.l; this.t += dt; const gust = W.wind * (1 + .3 * Math.sin(this.t * .53) + .22 * Math.sin(this.t * 1.37 + 2)); l.wind += (gust - l.wind) * Math.min(1, dt / 1.1);
  l.rainV *= Math.exp(-dt / 5); if (W.rain > 0) { l.tip -= dt * 8 / (.2794 / W.rain * 3600); if (l.tip <= 0) { l.tip = 1; l.rainV += (7.8 - l.rainV) * .32; } } else l.tip = .12;
  const w = Math.max(0, l.wind) / 2.4, R = { wind: cell(7.8 * .022 * w / (1 + .022 * w)), compass: cell(9 * VANE[W.dir] / (22 + VANE[W.dir])), rain: cell(l.rainV), sun: cell(W.sun * 1000 * 75e-9 * 470) }, q = Math.min(1, dt * 9);
  for (const k in KNOBS) { const K = KNOBS[k], c = K.p * (1 - f.pos[k]) + .01, r = f.src[k] ? par(c, R[f.src[k]]) : c; this.val[k] += (K.v(r) - this.val[k]) * q; this.push[k] += (1 - r / K.p - this.push[k]) * q; }
  const p = this.p, v = this.val, m = Math.min(1, dt * 40), s = (n, x) => { p[n] += (x - p[n]) * m; }; s('md', +f.on.drive); s('mw', +f.on.wah); s('mt', +f.on.tremolo); s('me', +f.on.echo);
  s('gain', v.drive); s('tone', mix(500, 7500, clamp(v.muffle / 70, 0, 1))); s('sweep', v.sweep); s('clean', v.amount * .8); s('depth', clamp(v.depth * 1.05, 0, .95)); p.delay += (v.espeed - p.delay) * Math.min(1, dt * 8); s('rep', Math.min(.82, v.repeats) * p.me);
  this.L.set(p); this.R.set(p); }
 track(i, t) { Object.assign(this.tracks[i], t); }
 chunk(i, n, a) { this.tracks[i].ch.set(n, a); }
 clear(i) { if (i == null) this.tracks.forEach(t => t.ch.clear()); else this.tracks[i].ch.clear(); }
 has(i, n) { return this.tracks[i].ch.has(n); }
 process(inp, L, R) { const n = L.length, T = this.tracks, fx = this.fx, to = fx.to, sr = this.sr; this.step(n / sr);
  const dl = Math.PI * 2 * this.val.tspeed / sr, rs = 1 - Math.exp(-n / sr * 60);
  for (const t of T) { t.gl = t.g; t.g += ((t.mute || !t.on ? 0 : t.vol) - t.g) * rs; const a = (t.pan + 1) * Math.PI / 4; t.l = Math.cos(a) * Math.SQRT2; t.r = Math.sin(a) * Math.SQRT2; }
  const rec = this.rec, mg = this.monitor ? 1 : 0;
  for (let k = 0; k < n; k++) { let l = 0, r = 0;
   this.ph += dl; if (this.ph > 6.283185307179586) this.ph -= 6.283185307179586; const lfo = Math.sin(this.ph); let used = false;
   for (let i = 0; i < 8; i++) { const t = T[i]; let x = 0;
    if (this.playing && t.on && !(rec && rec.i === i)) { const q = this.pos - t.start; if (q >= 0 && q < t.len) { const c = (q / CH) | 0, b = t.cc === c && t.cb ? t.cb : (t.cc = c, t.cb = t.ch.get(c)); if (b) x = b[q - c * CH] / 32768; else this.miss++; } }
    if (to === i) { x = this.L.run(x, this.p, lfo); used = true; }
    x *= t.gl + (t.g - t.gl) * k / n; const a = x < 0 ? -x : x; if (a > t.pk) t.pk = a; l += x * t.l; r += x * t.r; }
   if (to === 'all') { l = this.L.run(l, this.p, lfo); r = this.R.run(r, this.p, lfo); used = true; }
   let m = inp ? inp[k] * this.gain : 0; if (this.cal) { this.calStep(inp ? inp[k] : 0); }
   if (to === 'mic') { m = this.L.run(m, this.p, lfo); used = true; } if (!used) this.L.run(0, this.p, lfo);
   if (m > .8 || m < -.8) { const s = m < 0 ? -1 : 1; m = s * (.8 + .2 * Math.tanh((m * s - .8) / .2)); } const am = m < 0 ? -m : m; if (am > this.inPk) this.inPk = am;
   if (rec) { rec.b[rec.n++] = Math.round(clamp(m, -1, 1) * 32767); if (rec.n === CH) { this.post({ chunk: rec.b, k: rec.k++, n: CH }, [rec.b.buffer]); rec.b = new Int16Array(CH); rec.n = 0; } }
   this.mon += (mg - this.mon) * .002; l += m * this.mon; r += m * this.mon;
   if (this.cal) { l = r = this.calOut; }
   const pk = Math.max(l < 0 ? -l : l, r < 0 ? -r : r) * this.duck; if (pk > .89) this.duck *= .89 / pk; else this.duck += (1 - this.duck) * .00012; l = clamp(l * this.duck, -1, 1); r = clamp(r * this.duck, -1, 1);
   if (pk > this.outPk) this.outPk = pk; L[k] = l; R[k] = r; if (this.playing) this.pos++; } }
 begin(i) { this.rec = { i, b: new Int16Array(CH), n: 0, k: 0, at: this.pos }; }
 end() { const r = this.rec; if (!r) return null; this.rec = null; const b = r.b.slice(0, r.n); this.post({ chunk: b, k: r.k, n: r.n, last: true, at: r.at, len: r.k * CH + r.n }, [b.buffer]); }
 // six short chirps out, and what the mic hears, to measure the trip there and back
 calStart() { const c = Engine.chirp(this.sr); this.cal = { c, f: 0, gap: Math.round(this.sr * .7), n: 6, buf: new Float32Array(Math.round(this.sr * .7) * 6) }; this.calOut = 0; }
 calStep(x) { const c = this.cal; c.buf[c.f] = x; const q = c.f % c.gap; this.calOut = q < c.c.length ? c.c[q] * .7 : 0; if (++c.f === c.buf.length) { this.cal = null; this.calOut = 0; this.post({ cal: c.buf, gap: c.gap }, [c.buf.buffer]); } }
 static chirp(sr) { const n = Math.round(sr * .03), a = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; a[i] = Math.sin(2 * Math.PI * (700 * t + (3800 - 700) / (2 * .03) * t * t)) * Math.sin(Math.PI * i / n) ** 2; } return a; }
}
Engine.CH = CH; Engine.FX0 = FX0; Engine.KNOBS = KNOBS; globalThis.Field8Engine = Engine;

if (typeof registerProcessor === 'function') registerProcessor('field8', class extends AudioWorkletProcessor {
 constructor() { super(); const e = this.e = new Engine(sampleRate); e.post = (m, t) => this.port.postMessage(m, t); this.n = 0;
  this.port.onmessage = ({ data: d }) => { const E = this.e; if (d.fx) E.fx = d.fx; if (d.track) E.track(d.i, d.track); if (d.pcm) E.chunk(d.i, d.k, d.pcm); if (d.drop) { E.clear(d.i); E.tracks.forEach(t => { t.cc = -1; t.cb = null; }); }
   if ('monitor' in d) { E.monitor = d.monitor; E.howl = 0; } if (d.gain) E.gain = d.gain; if ('pos' in d) { E.pos = d.pos; E.tracks.forEach(t => { t.cc = -1; t.cb = null; }); }
   if ('play' in d) E.playing = d.play; if ('begin' in d) { E.begin(d.begin); E.playing = true; } if (d.end) { E.end(); E.playing = false; } if (d.cal) E.calStart(); }; }
 process(i, o) { const e = this.e, x = i[0] && i[0][0], O = o[0]; e.process(x, O[0], O[1] || new Float32Array(O[0].length)); this.n += O[0].length;
  // a howl is loud and does not let up: stop listening to ourselves before it hurts
  if (e.monitor && e.inPk > .93) { e.howl += O[0].length; if (e.howl > sampleRate * .7) { e.monitor = false; e.howl = 0; this.port.postMessage({ howl: 1 }); } } else e.howl = Math.max(0, e.howl - O[0].length * .5);
  if (this.n >= 2400) { this.n = 0; const at = Math.floor(e.pos / CH); for (const t of e.tracks) { const c = Math.floor((e.pos - t.start) / CH); for (const k of t.ch.keys()) if (k < c - 1) t.ch.delete(k); }
   this.port.postMessage({ tick: 1, pos: e.pos, playing: e.playing, rec: e.rec ? e.rec.k * CH + e.rec.n : -1, inPk: e.inPk, outPk: e.outPk, tr: e.tracks.map(t => t.pk), push: e.push, wind: e.l.wind, miss: e.miss }); e.inPk = 0; e.outPk = 0; e.tracks.forEach(t => t.pk = 0); }
  return true; }
});
})();
