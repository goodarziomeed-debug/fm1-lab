// Scales, acoustics and hole layout. Lengths in mm, z measured from the mouth hole towards the open end.
const C = 345, RHO = 1.19;
export const NOTE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const midiHz = (m, a4 = 440) => a4 * 2 ** ((m - 69) / 12);

// "150", "150.5" = cents; "9/8" = ratio; "7\\22" = 7 steps of 22 equal
export function parseNote(t, scala = false) {
  t = t.trim();
  let m;
  if ((m = t.match(/^(\d+)\s*\/\s*(\d+)$/))) return +m[2] ? 1200 * Math.log2(+m[1] / +m[2]) : NaN;
  if ((m = t.match(/^(\d+)\s*\\\s*(\d+)$/))) return +m[2] ? 1200 * +m[1] / +m[2] : NaN;
  if (scala && /^\d+$/.test(t)) return 1200 * Math.log2(+t);
  return /^\d*\.?\d+\.?$/.test(t) ? parseFloat(t) : NaN;
}
export function parseScale(text) {
  const bad = [], out = [];
  for (const t of text.replace(/\s*([\/\\])\s*/g, '$1').split(/[\s,;]+/).filter(Boolean)) {
    const c = parseNote(t);
    if (Number.isFinite(c)) out.push({ t, c }); else bad.push(t);
  }
  out.sort((a, b) => a.c - b.c);
  const notes = out.filter((n, i) => n.c > 0.5 && (i === 0 || n.c - out[i - 1].c > 0.5));
  return { notes, bad };
}
export function parseScl(text) { // Scala .scl file
  const lines = text.split(/\r?\n/).filter(l => !l.startsWith('!'));
  const n = parseInt(lines[1], 10);
  const notes = lines.slice(2).map(l => l.trim().split(/\s+/)[0]).filter(Boolean).slice(0, n || 99);
  if (!notes.length || notes.some(t => !Number.isFinite(parseNote(t, true)))) return null;
  return { name: (lines[0] || '').trim(), notes: notes.map(t => /^\d+$/.test(t) ? t + '/1' : t) };
}

// The instrument's fixed proportions, from its lowest note and bore
export function shape(o) {
  const br = o.bore / 2, side = o.kind === 'side', wall = o.wall;
  const s = br / 7, g = { side, br, wall, foot: br * o.taper };
  g.sock = Math.max(13, 20 * Math.min(1, s));
  g.jz = side ? Math.max(3.2 * br + g.sock, 45) : 9.3 * br; // where head meets body
  if (side) {
    g.ew = 1.5 * br; g.eh = 1.25 * br;                       // oval mouth hole, along and across
    g.ew = Math.min(12.5, Math.max(8, g.ew)); g.eh = Math.min(10.5, Math.max(7, g.eh));
    const A = Math.PI * g.ew * g.eh / 4 * 0.7, b = Math.sqrt(A / Math.PI); // lips cover about 30 %
    g.ec = Math.PI * br * br / A * (wall + 1.45 * b);
    g.cork = 1.8 * br;
  } else {
    g.floor = 0.7 * br; g.ww = 2 * Math.sqrt(br * br - g.floor * g.floor);
    g.wh = Math.min(1.4, Math.max(0.9, Math.sqrt(s))); g.cut = 4 * s ** 0.8; g.beak = 42 * Math.min(1.25, Math.max(0.8, s));
    g.ec = 2.3 * br * br / Math.sqrt(g.ww * g.cut);
  }
  g.ec += o.cal || 0;
  return g;
}
export const boreAt = (g, L, z) => z <= g.jz ? g.br : g.br + (g.foot - g.br) * Math.min(1, (z - g.jz) / (L - g.jz));

// Transmission line from the open end to the mouth. Returns an angle that is 0 when the flute sounds at f.
function phase(f, L, pos, dia, open, g) {
  const w = 2 * Math.PI * f, k = w / C;
  let r = boreAt(g, L, L) / 1000, S = Math.PI * r * r, z0 = RHO * C / S;
  let a = z0 * 0.25 * (k * r) ** 2, b = z0 * Math.tan(k * 0.6133 * r); // Z = a + ib
  const line = (len, zc, kk) => { // Z = zc (Z + i zc t) / (zc + i Z t)
    const t = Math.tan(kk * len / 1000), nr = a, ni = b + zc * t, dr = zc - b * t, di = a * t, m = dr * dr + di * di;
    a = zc * (nr * dr + ni * di) / m; b = zc * (ni * dr - nr * di) / m;
  };
  let x = L, i = 0;
  for (;;) {
    const to = i < pos.length ? pos[i] : 0;
    while (x - to > 1e-9) {
      const flat = x <= g.jz || g.foot === g.br, d = flat ? x - to : Math.min(6, x - to, x > g.jz ? x - g.jz : 1e9);
      r = boreAt(g, L, x - d / 2) / 1000; z0 = RHO * C / (Math.PI * r * r);
      line(d, z0, w / (C * (1 - 1.65e-3 / (r * Math.sqrt(f))))); x -= d;
    }
    if (i >= pos.length) break;
    const q = dia[i] / 2000, A = Math.PI * q * q, h = g.wall / 1000;
    let c = 0, e;
    if (i < open) { c = RHO * w * w / (2 * Math.PI * C); e = w * RHO * (h + q * 1.45) / A; }
    else e = -RHO * C * C / (w * A * h);
    const pr = a * c - b * e, pi = a * e + b * c, sr = a + c, si = b + e, m = sr * sr + si * si;
    a = (pr * sr + pi * si) / m; b = (pi * sr - pr * si) / m; i++;
  }
  r = g.br / 1000; z0 = RHO * C / (Math.PI * r * r);
  line(g.ec, z0, k);
  // angle of -(Z - z0)/(Z + z0)
  const nr = z0 - a, ni = -b, dr = a + z0, di = b;
  return Math.atan2(ni * dr - nr * di, nr * dr + ni * di);
}
export function sounding(guess, L, pos, dia, open, g) { // the frequency actually played, near guess
  const N = 24; let best = NaN, pf, pv;
  for (let i = 0; i <= N; i++) {
    const f = guess * (0.84 + 0.34 * i / N), v = phase(f, L, pos, dia, open, g);
    if (i && pv * v <= 0 && Math.abs(pv - v) < 2.5) {
      let p = pf, q = f, vp = pv;
      for (let j = 0; j < 26; j++) { const m = (p + q) / 2, vm = phase(m, L, pos, dia, open, g); if (vm * vp <= 0) q = m; else { p = m; vp = vm; } }
      if (!(Math.abs(Math.log(p / guess)) > Math.abs(Math.log(best / guess)))) best = p;
    }
    pf = f; pv = v;
  }
  return best;
}
export function place(f0, cents, dia, g, start) { // where each hole must go
  let L = start ? start.L : 500 * C / f0 - g.ec - 4, ok = false;
  const pos = start ? start.pos.slice() : cents.map(c => 500 * C / (f0 * 2 ** (c / 1200)) - g.ec - 14);
  for (let it = 0; it < 160; it++) {
    let move = 0;
    const step = (f, open) => { const d = phase(f, L, pos, dia, open, g) / (4 * Math.PI * f / C) * 1000; return Math.max(-12, Math.min(12, d)); };
    let d = step(f0, 0); L += d; move = Math.abs(d);
    for (let n = 1; n <= cents.length; n++) {
      d = 0.8 * step(f0 * 2 ** (cents[n - 1] / 1200), n);
      const was = pos[n - 1]; pos[n - 1] = Math.min(was + d, (n > 1 ? pos[n - 2] : L) - 1); move = Math.max(move, Math.abs(pos[n - 1] - was));
    }
    if (move < 1e-3) { ok = true; break; }
  }
  return { L, pos, ok };
}
function simplex(cost, x0, n) { // Nelder–Mead
  let S = [x0, ...x0.map((_, i) => x0.map((v, j) => j === i ? v + (i % 2 ? 1 : -1) : v))].map(x => ({ x, c: cost(x) }));
  for (let it = 0; it < n; it++) {
    S.sort((a, b) => a.c - b.c); const w = S[S.length - 1], m = x0.map((_, j) => S.slice(0, -1).reduce((s, p) => s + p.x[j], 0) / x0.length);
    const at = t => { const x = m.map((v, j) => v + t * (w.x[j] - v)); return { x, c: cost(x) }; };
    let r = at(-1);
    if (r.c < S[0].c) { const e = at(-2); if (e.c < r.c) r = e; }
    else if (r.c >= S[S.length - 2].c) { r = at(r.c < w.c ? -0.5 : 0.5); if (r.c >= w.c) { S = [S[0], ...S.slice(1).map(p => { const x = p.x.map((v, j) => (v + S[0].x[j]) / 2); return { x, c: cost(x) }; })]; continue; } }
    S[S.length - 1] = r;
  }
  return S.sort((a, b) => a.c - b.c)[0].x;
}
// o: {kind, f0, cents[], bore, taper, wall, thumb, reach, dia|null, cal}
export function design(o) {
  const g = shape(o), n = o.cents.length, dmin = 3, dmax = Math.min(11, 1.3 * g.foot);
  const thumb = o.thumb && n > 1 ? n - 1 : -1, lo = 16.5, hi = o.reach;
  const hand = n >= 6 ? 3 : -1; // gap index between the two hands (3 or 4 fingers below)
  const brk = n >= 7 ? 3 : n === 6 ? 2 : -1;
  const limits = i => i + 1 === thumb ? [3, 60] : i === brk ? [lo, hi + 18] : [lo, hi];
  let dia = o.dia;
  if (!dia) {
    const d0 = o.cents.map((_, i) => Math.min(dmax, Math.max(dmin, g.br * (i < n - 2 ? 0.86 : 0.74)))); let last = null;
    const clip = x => x.map(v => Math.min(dmax, Math.max(dmin, v)));
    if (n) {
      const cost = x => {
        const d = clip(x), p = place(o.f0, o.cents, d, g, last); if (p.ok) last = p; let c = p.ok ? 0 : 500;
        for (let i = 0; i < n - 1; i++) { const gap = p.pos[i] - p.pos[i + 1], [a, b] = limits(i); c += Math.max(0, a - gap) ** 2 * 3 + Math.max(0, gap - b) ** 2; }
        x.forEach((v, i) => { c += 0.3 * (v - d0[i]) ** 2 + 20 * (v - d[i]) ** 2; });
        return c;
      };
      dia = clip(simplex(cost, d0, 60 + 45 * n)).map(v => Math.round(v * 10) / 10);
    } else dia = [];
  }
  const { L, pos, ok } = place(o.f0, o.cents, dia, g);
  const all = [0, ...o.cents];
  const second = all.map((c, i) => { const f = 2 * o.f0 * 2 ** (c / 1200); return 1200 * Math.log2(sounding(f, L, pos, dia, i, g) / f); });
  const first = all.map((c, i) => { const f = o.f0 * 2 ** (c / 1200); return 1200 * Math.log2(sounding(f, L, pos, dia, i, g) / f); });
  const warn = [];
  if (!ok) warn.push('No layout found for these notes. Try a wider bore, larger holes or fewer notes.');
  for (let i = 0; i < n - 1; i++) {
    const gap = pos[i] - pos[i + 1], [a, b] = limits(i), pair = `Holes ${i + 1} and ${i + 2}`;
    if (i + 1 === thumb) continue;
    if (gap < (dia[i] + dia[i + 1]) / 2 + 2) warn.push(`${pair} run into each other. Move those notes further apart.`);
    else if (gap < a - 3) warn.push(`${pair} are only ${gap.toFixed(0)} mm apart, which is tight for two fingers.`);
    else if (gap > b + 3) warn.push(`${pair} are ${gap.toFixed(0)} mm apart, a long stretch. A higher lowest note brings them closer.`);
  }
  if (n && pos[n - 1] - dia[n - 1] / 2 < g.jz + 3) warn.push('The top hole lands on the head joint. Use fewer notes, a narrower bore or a lower lowest note.');
  if (n && L - pos[0] - dia[0] / 2 < 4) warn.push('Hole 1 is almost at the open end. The first step of the scale is too small to drill.');
  const fatal = !ok || !(L > g.jz + 20) || warn.some(w => /run into|lands on|too small/.test(w));
  return { g, L, pos, dia, first, second, warn, fatal, thumb, cents: o.cents, f0: o.f0 };
}
// Correct the model from a real print: the pitch heard with every hole covered
export function calibrate(d, heard, cal) {
  let a = -25, b = 60; const at = x => phase(heard, d.L, d.pos, d.dia, 0, { ...d.g, ec: d.g.ec + x });
  // a longer correction lowers the pitch, so the angle falls steadily through zero
  let va = at(a); for (let x = a + 1; x <= b; x++) { const v = at(x); if (va * v <= 0 && Math.abs(va - v) < 1) { let p = x - 1, q = x, vp = va; for (let i = 0; i < 30; i++) { const m = (p + q) / 2, vm = at(m); if (vm * vp <= 0) q = m; else { p = m; vp = vm; } } return cal + p; } va = v; }
  return null;
}
