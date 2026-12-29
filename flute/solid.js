// Solid parts from a design, and the STL / 3MF / zip writers. Every part is one closed solid.
import Module from './manifold.js';
import wasm64 from './manifold-wasm.js';
import { boreAt } from './flute.js';
let M, SEG = 96;
export async function start() {
  const b = atob(wasm64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  M = await Module({ wasmBinary: u, locateFile: f => f }); M.setup(); return M;
}
export function build(d, o) {
  const { Manifold } = M, bin = [], k = m => (bin.push(m), m);
  const { g, L, pos, dia, thumb } = d, seg = SEG;
  const cyl = (z0, z1, r, r2 = r) => k(k(Manifold.cylinder(z1 - z0, r, r2, seg)).translate([0, 0, z0]));
  const box = (x, y0, y1, z0, z1) => k(k(Manifold.cube([2 * x, y1 - y0, z1 - z0])).translate([-x, y0, z0]));
  const rev = pts => k(Manifold.revolve([pts], seg)); // pts [r, z], anticlockwise
  const turned = (zs, rs) => rev([[0, zs[0]], ...rs.map((r, i) => [r, zs[i]]), [0, zs[zs.length - 1]]]);
  const cut = (a, ...b) => k(Manifold.difference([a, ...b])), add = (...a) => k(Manifold.union(a)), meet = (a, b) => k(Manifold.intersection(a, b));
  const prism = (pts, x) => { // pts [y, z], reaching x either side
    let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
    return k(k(k(Manifold.extrude([a > 0 ? pts : pts.slice().reverse()], 2 * x)).translate([0, 0, -x])).transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1]));
  };
  const drill = (z, r, len, deg = 0, sx = 1) => k(k(k(k(Manifold.cylinder(len, r, r, 64)).scale([1, sx, 1])).rotate([-90, 0, 0])).rotate([0, 0, deg]).translate([0, 0, z]));
  const br = g.br, w = g.wall, tr = br + Math.max(2.2, 0.62 * w), fit = o.fit, out = z => boreAt(g, L, z) + w;
  const ring = tr + fit + 3.4, js = g.jz - g.sock, parts = [];
  const e = 0.02;

  // --- head ---
  let head;
  if (!g.side) {
    const ho = br + 5.5, B = g.beak, FL = g.floor, WH = g.wh, W = g.ww / 2, CUT = g.cut;
    const hr = Math.max(ring, ho);
    head = turned([-B, js - (hr - ho) - 1, js - 1, g.jz], [ho, ho, hr, hr]);
    let cav = cut(cyl(-B - 1, g.jz + 1, br), box(br + 1, FL + WH, br + 2, -B - 2, 0));
    cav = add(cav, box(W, FL - 0.6, FL + WH, -B - 1, e));
    const edge = FL + 0.4 * WH;                         // the lip sits a little above the windway floor
    cav = cut(cav, prism([[edge, CUT], [br + 1, CUT], [br + 1, CUT + (br + 1 - edge) * 8.9]], br + 1));
    head = cut(head, cav, box(W, FL, ho + 4, 0, CUT));
    const tip = edge + 0.4, top = ho + 4;               // 0.4 mm blunt lip, printable
    head = cut(head, prism([[tip, CUT - e], [top, CUT - e], [top, CUT + (top - tip) / Math.tan(20 * Math.PI / 180)]], W));
    head = cut(head, cyl(js, g.jz + 1, tr + fit));
    const lo = prism([[-ho - 8, -B - 1], [1.5 * br / 7, -B - 1], [-ho - 0.5, -0.29 * B], [-ho - 8, -0.29 * B]], ho + 8);
    const up = prism([[ho + 8, -B - 1], [FL + WH + 2.6, -B - 1], [ho + 0.1, -0.24 * B], [ho + 8, -0.24 * B]], ho + 8);
    const pin = k(k(k(Manifold.cylinder(4 * ho, 1.05, 1.05, 24, true)).rotate([0, 90, 0])).translate([0, -0.46 * br, -7]));
    head = cut(head, lo, up, pin);
    const block = cut(cyl(-B, 0, br - 0.08), box(br + 1, FL, br + 2, -B - 1, 1), lo, pin);
    parts.push({ name: 'head', m: head, z0: -B, z1: g.jz }, { name: 'block', m: block, z0: -B, z1: 0, inner: true });
  } else {
    const ho = br + w, hr = Math.max(ring, ho), top = -g.cork - br - 3, cz = -g.cork + br / 3 - br; // 45° cone inside, prints without support
    head = turned([top, top + 1.5, js - (hr - ho) - 1, js - 1, g.jz], [ho - 1.5, ho, ho, hr, hr]);
    head = cut(head, add(cyl(cz + br, g.jz + 1, br), cyl(cz, cz + br + e, 0.01, br)), cyl(js, g.jz + 1, tr + fit));
    head = cut(head, drill(0, g.eh / 2, ho + 5, 0, g.ew / g.eh));
    parts.push({ name: 'head', m: head, z0: top, z1: g.jz });
  }

  // --- body, in as many pieces as the printer needs ---
  const free = z => pos.every((p, i) => Math.abs(p - z) > 1e9 || p + dia[i] / 2 + 3 < z - g.sock - 2.5 || p - dia[i] / 2 - 3 > z);
  const joints = [g.jz]; let warn = '';
  for (let guard = 0; guard < 6; guard++) {
    const a = joints[joints.length - 1];
    if (L - (a - g.sock) <= o.bed) break;
    let z = a - g.sock + o.bed, best = 0;
    for (; z > a + g.sock + 12; z -= 0.5) if (z < L - 15 && free(z)) { best = z; break; }
    if (!best) { warn = `The body is ${(L - a + g.sock).toFixed(0)} mm long and no gap between the holes is wide enough for a joint on a ${o.bed} mm printer.`; break; }
    joints.push(best);
  }
  joints.push(L);
  for (let i = 0; i < joints.length - 1; i++) {
    const a = joints[i], b = joints[i + 1], last = i === joints.length - 2, rT = i ? out(a) - w + Math.max(2.2, 0.62 * w) : tr, bT = z => boreAt(g, L, z);
    const zs = [a - g.sock + 0.2, a - g.sock + 1, a, a], rs = [rT - 0.6, rT, rT, out(a)];
    if (last) { zs.push(b - 14, b - 12, b); rs.push(out(b - 14), out(b) + 1.6, out(b) + 1.6); }
    else { const r2 = boreAt(g, L, b) + Math.max(2.2, 0.62 * w) + fit + 3.4, s = b - g.sock; zs.push(s - 2 - (r2 - out(s)), s - 2, b); rs.push(out(s), Math.max(r2, out(s)), Math.max(r2, out(s))); }
    let m = turned(zs, rs);
    const bz = [a - g.sock - 1, ...(i ? [] : [g.jz]), b + 1], inside = turned(bz, bz.map(z => bT(Math.min(z, L))));
    const tools = [inside];
    const gz = a - g.sock * 0.62, gd = cut(cyl(gz, gz + 2.4, rT + 3), cyl(gz - 1, gz + 4, rT - 1.35));
    if (o.oring && rT - 1.35 - bT(gz) > 0.75) tools.push(gd);
    if (!last) tools.push(cyl(b - g.sock, b + 1, boreAt(g, L, b) + Math.max(2.2, 0.62 * w) + fit));
    pos.forEach((p, j) => { if (p > a && p < b) tools.push(drill(p, dia[j] / 2, out(p) + 6, j === thumb ? 180 : j === 0 && pos.length >= 7 ? -18 : 0)); });
    m = cut(m, ...tools);
    parts.push({ name: joints.length > 2 ? `body ${i + 1}` : 'body', m, z0: a - g.sock, z1: b });
  }
  // --- meshes ---
  const res = parts.map(p => {
    const mesh = p.m.getMesh(), np = mesh.numProp, n = mesh.vertProperties.length / np, v = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) v[3 * i + j] = mesh.vertProperties[np * i + j];
    const info = { name: p.name, inner: !!p.inner, v, t: new Uint32Array(mesh.triVerts), cm3: p.m.volume() / 1000, status: p.m.status(), pieces: 0 };
    const dec = p.m.decompose(); info.pieces = dec.length; dec.forEach(x => x.delete());
    return info;
  });
  bin.forEach(m => { try { m.delete(); } catch { } });
  return { parts: res, warn, joints };
}
// Standing on the print bed, open end down
export function onBed(p) {
  const v = new Float32Array(p.v.length); let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < v.length; i += 3) { v[i] = p.v[i]; v[i + 1] = -p.v[i + 1]; v[i + 2] = -p.v[i + 2]; lo = Math.min(lo, v[i + 2]); }
  for (let i = 0; i < v.length; i += 3) { v[i + 2] -= lo; hi = Math.max(hi, v[i + 2]); x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]); }
  return { ...p, v, h: hi, x0, x1, y0, y1 };
}
export function stl(p) {
  const n = p.t.length / 3, buf = new ArrayBuffer(84 + 50 * n), dv = new DataView(buf); dv.setUint32(80, n, true);
  for (let i = 0, q = 84; i < n; i++, q += 50) {
    const P = [0, 1, 2].map(j => { const a = 3 * p.t[3 * i + j]; return [p.v[a], p.v[a + 1], p.v[a + 2]]; });
    const u = P[1].map((x, j) => x - P[0][j]), w = P[2].map((x, j) => x - P[0][j]);
    let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...N) || 1;
    [...N.map(x => x / l), ...P.flat()].forEach((x, j) => dv.setFloat32(q + 4 * j, x, true));
  }
  return new Uint8Array(buf);
}
const crcT = Uint32Array.from({ length: 256 }, (_, i) => { for (let j = 0; j < 8; j++) i = i & 1 ? 0xEDB88320 ^ (i >>> 1) : i >>> 1; return i; });
const crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
export async function zip(files) { // [{name, data}]
  const enc = new TextEncoder(), out = [], dir = []; let at = 0;
  for (const f of files) {
    const raw = typeof f.data === 'string' ? enc.encode(f.data) : f.data, name = enc.encode(f.name), c = crc(raw); let body = raw, how = 0;
    if (self.CompressionStream) try { body = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); how = 8; } catch { body = raw; }
    const h = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [8, how, 2], [12, 0x5C21, 2], [14, c, 4], [18, body.length, 4], [22, raw.length, 4], [26, name.length, 2]].forEach(([o, v, s]) => s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
    const d = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [10, how, 2], [14, 0x5C21, 2], [16, c, 4], [20, body.length, 4], [24, raw.length, 4], [28, name.length, 2], [42, at, 4]].forEach(([o, v, s]) => s === 4 ? d.setUint32(o, v, true) : d.setUint16(o, v, true));
    out.push(new Uint8Array(h.buffer), name, body); dir.push(new Uint8Array(d.buffer), name); at += 30 + name.length + body.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, new Uint8Array(e.buffer)]);
}
export async function threemf(parts, title) { // all parts side by side on one plate
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), P = parts.map(onBed); let x = 0, objs = '', items = '';
  P.forEach((p, i) => {
    const v = [], t = []; for (let j = 0; j < p.v.length; j += 3) v.push(`<vertex x="${+p.v[j].toFixed(4)}" y="${+p.v[j + 1].toFixed(4)}" z="${+p.v[j + 2].toFixed(4)}"/>`);
    for (let j = 0; j < p.t.length; j += 3) t.push(`<triangle v1="${p.t[j]}" v2="${p.t[j + 1]}" v3="${p.t[j + 2]}"/>`);
    objs += `<object id="${i + 1}" type="model" name="${esc(p.name)}"><mesh><vertices>${v.join('')}</vertices><triangles>${t.join('')}</triangles></mesh></object>`;
    items += `<item objectid="${i + 1}" transform="1 0 0 0 1 0 0 0 1 ${(x - p.x0 + 20).toFixed(2)} 40 0"/>`; x += p.x1 - p.x0 + 12;
  });
  const X = '<?xml version="1.0" encoding="UTF-8"?>\n';
  return zip([
    { name: '[Content_Types].xml', data: X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>' },
    { name: '_rels/.rels', data: X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>' },
    { name: '3D/3dmodel.model', data: X + `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${esc(title)}</metadata><resources>${objs}</resources><build>${items}</build></model>` }]);
}
