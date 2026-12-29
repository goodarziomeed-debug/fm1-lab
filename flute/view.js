// Small WebGL viewer: drag to turn, wheel or pinch to zoom
const VS = `attribute vec3 p,n;uniform mat4 m;uniform mat3 r;uniform vec2 s;varying vec3 N;varying vec3 P;void main(){P=p;N=r*n;vec4 q=m*vec4(p,1.);gl_Position=vec4(q.xy*s,q.z*.001,1.);}`;
const FS = `precision mediump float;varying vec3 N;varying vec3 P;uniform vec3 c;uniform float cut;void main(){if(cut>.5&&P.x<0.)discard;vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float d=max(dot(n,normalize(vec3(.35,.75,.6))),0.),b=max(dot(n,normalize(vec3(-.7,-.2,.5))),0.);float s=pow(max(dot(n,normalize(vec3(.2,.5,.85))),0.),40.);gl_FragColor=vec4(c*(.34+.62*d+.16*b)*(gl_FrontFacing?1.:.72)+.28*s,1.);}`;
export function viewer(cv) {
  const gl = cv.getContext('webgl', { antialias: true }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.DEPTH_TEST);
  const U = n => gl.getUniformLocation(pr, n), ap = gl.getAttribLocation(pr, 'p'), an = gl.getAttribLocation(pr, 'n'), u = { m: U('m'), r: U('r'), s: U('s'), c: U('c'), cut: U('cut') };
  gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(an);
  let items = [], range = [0, 200], yaw = 0.35, pitch = 0.95, zoom = 1, opt = { cut: false, apart: false }, due = 0;
  const load = (v, t) => { // corner normals, sharp edges kept sharp
    const F = t.length / 3, fn = new Float32Array(F * 3), at = Array.from({ length: v.length / 3 }, () => []);
    for (let f = 0; f < F; f++) {
      const [a, b, c] = [0, 1, 2].map(j => 3 * t[3 * f + j]), x = [0, 1, 2].map(j => v[b + j] - v[a + j]), y = [0, 1, 2].map(j => v[c + j] - v[a + j]);
      fn.set([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], 3 * f); for (let j = 0; j < 3; j++) at[t[3 * f + j]].push(f);
    }
    const out = new Float32Array(F * 18), len = f => Math.hypot(fn[3 * f], fn[3 * f + 1], fn[3 * f + 2]) || 1;
    for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
      const i = t[3 * f + j]; let s = [0, 0, 0];
      for (const g of at[i]) if ((fn[3 * f] * fn[3 * g] + fn[3 * f + 1] * fn[3 * g + 1] + fn[3 * f + 2] * fn[3 * g + 2]) > 0.8 * len(f) * len(g)) s = s.map((q, k) => q + fn[3 * g + k]);
      const l = Math.hypot(...s) || 1; out.set([v[3 * i], v[3 * i + 1], v[3 * i + 2], s[0] / l, s[1] / l, s[2] / l], 18 * f + 6 * j);
    }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); return { b, n: F * 3 };
  };
  const draw = () => {
    due = 0; const q = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const roll = W / H > 1.5 ? -0.07 : -Math.atan2(H * .8, W), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    // flute axis z lies along the screen; pitch rolls it about its own axis, yaw swings it towards the eye
    const X = [0, 0, 1], Y = [sp, cp, 0], Z = [-cp, sp, 0]; // rows before yaw
    const a = X.map((x, i) => cy * x + sy * Z[i]), c = X.map((x, i) => -sy * x + cy * Z[i]), A = a.map((x, i) => cr * x - sr * Y[i]), B = a.map((x, i) => sr * x + cr * Y[i]);
    const span = range[1] - range[0] + (opt.apart ? 34 * (items.filter(i => !i.pad && !i.inner).length) : 0), mid = (range[0] + range[1]) / 2, ex = Math.abs(cy * cr) * span + 40, ey = Math.abs(cy * sr) * span + 44, sc = zoom * Math.min(W / ex, H / ey);
    gl.uniform2f(u.s, 2 * sc / W, 2 * sc / H); gl.uniformMatrix3fv(u.r, false, [A[0], B[0], c[0], A[1], B[1], c[1], A[2], B[2], c[2]]); gl.uniform1f(u.cut, opt.cut ? 1 : 0);
    const N = items.filter(i => !i.pad && !i.inner).length;
    for (const it of items) {
      if (it.pad && (it.off || opt.apart)) continue;
      const dz = -mid + (opt.apart ? (it.inner ? -N / 2 * 34 - 30 : (it.i - (N - 1) / 2) * 34) : 0);
      gl.uniformMatrix4fv(u.m, false, [A[0], B[0], -c[0], 0, A[1], B[1], -c[1], 0, A[2], B[2], -c[2], 0, A[2] * dz, B[2] * dz, -c[2] * dz, 1]);
      gl.uniform3fv(u.c, it.c); gl.bindBuffer(gl.ARRAY_BUFFER, it.b); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, it.n);
    }
  };
  const ask = () => { if (!due) due = requestAnimationFrame(draw); };
  const at = new Map(); let gap = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); at.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
  cv.addEventListener('pointermove', e => {
    const o = at.get(e.pointerId); if (!o) return; at.set(e.pointerId, [e.clientX, e.clientY]);
    if (at.size === 1) { yaw = Math.max(-1.5, Math.min(1.5, yaw + (e.clientX - o[0]) * .006)); pitch += (e.clientY - o[1]) * .009; }
    else { const [p, q] = [...at.values()], g = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) zoom = Math.max(.6, Math.min(8, zoom * g / gap)); gap = g; }
    ask();
  });
  for (const x of ['pointerup', 'pointercancel']) cv.addEventListener(x, e => { at.delete(e.pointerId); gap = 0; });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !cv.matches(':focus')) return; e.preventDefault(); zoom = Math.max(.6, Math.min(8, zoom * Math.exp(-e.deltaY * .0015))); ask(); }, { passive: false });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); yaw = Math.max(-1.5, Math.min(1.5, yaw + k[0])); pitch += k[1]; ask(); } });
  const size = new ResizeObserver(ask); size.observe(cv);
  return {
    show(parts, pads) {
      items.forEach(i => gl.deleteBuffer(i.b)); let i = 0;
      items = parts.map(p => ({ ...load(p.v, p.t), c: p.inner ? [.45, .74, .70] : p.name === 'head' ? [.90, .93, .99] : [.95, .73, .27], inner: p.inner, i: p.inner ? 0 : i++ }));
      items.push(...pads.map(p => ({ ...load(p.v, p.t), c: [1, .47, .36], pad: true, off: true })));
      range = parts.reduce((a, p) => { for (let j = 2; j < p.v.length; j += 3) { if (p.v[j] < a[0]) a[0] = p.v[j]; if (p.v[j] > a[1]) a[1] = p.v[j]; } return a; }, [1e9, -1e9]); ask();
    },
    fingers(open) { items.filter(i => i.pad).forEach((p, j) => { p.off = open === null || j < open; }); ask(); },
    set(o) { Object.assign(opt, o); ask(); }, zoom(f) { zoom = Math.max(.6, Math.min(8, zoom * f)); ask(); }, reset() { yaw = .35; pitch = .95; zoom = 1; ask(); }
  };
}
export function pad(z, r, out, back) { // a fingertip resting on a hole
  const v = [], t = [], n = 28, rows = [[1, 0], [1, .5], [.8, .9], [.45, 1.1]], s = back ? -1 : 1;
  rows.forEach(([a, h]) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * i / n; v.push(r * a * Math.cos(w), s * (out - .9 + h * 3), z + s * r * a * Math.sin(w)); } });
  v.push(0, s * (out + 2.6), z); const top = rows.length * n;
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; t.push(a, a + n, b, b, a + n, b + n); }
  for (let i = 0; i < n; i++) t.push((rows.length - 1) * n + i, top, (rows.length - 1) * n + (i + 1) % n);
  return { v: new Float32Array(v), t: new Uint32Array(t) };
}
