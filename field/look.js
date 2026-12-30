// ---------- the menu's look. Loaded last. When a page is opened from the main menu, the meadow stays away: only the thing you came for floats on the moving colors ----------
// It is switched on by window.SITE in index.html. Walking in the open field never uses it. ?look=field turns it off.
(() => { if (!window.SITE) return;
const F = window.FILM, B = document.body, w = new URLSearchParams(location.search).get('open') || 'plans', id = w.split('-')[1], score = window.SCORES && window.SCORES.cover[id];
document.title = 'Protein Monochord';
// "The field" goes back to the menu here
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#fl')) { e.preventDefault(); e.stopImmediatePropagation(); location.href = '../menu/'; } }, true);
if (F && F.ren) { F.S.fog = null; F.ren.setClearColor(0, 0); F.S.background = null; }
const T = F && F.T, box = T && new T.Box3(), ctr = T && new T.Vector3(), siz = T && new T.Vector3(), info = new Map(), dir = T && new T.Vector3(), at = T && new T.Vector3();
const big = o => { if (info.has(o)) return info.get(o); box.setFromObject(o); box.getSize(siz); box.getCenter(ctr); const r = { m: Math.max(siz.x, siz.z), x: ctr.x, z: ctr.z, n: !Number.isFinite(siz.x) }; return r; };
const open_ = () => ['pg', 'wp', 'dk', 'rl'].find(c => B.classList.contains(c)); let was = false;
const scene = () => { const o = open_(); return o === 'pg' ? !(B.classList.contains('score8')) : o === 'wp' ? true : o ? false : ['sit'].includes(screen); };
const tidy = () => {
  const o = open_(); B.classList.toggle('score8', o === 'pg' && !!score); B.classList.toggle('table8', id === 'table'); const s = scene(); B.classList.toggle('scene8', !!s);
  if (o || !['field', 'roam', 'home', 'walk'].includes(screen)) was = true; else if (was) { was = false; location.href = '../menu/'; return; }
  document.querySelectorAll('button').forEach(b => { if (b.textContent.trim() === '✕') b.textContent = 'Back'; if (b.id === 'fl' && b.textContent !== '← Back') b.textContent = '← Back'; }); B.classList.toggle('list8', !s && !o);
  if (!s || !F) return; const { S, cam, GY } = F; cam.getWorldDirection(dir); const k = dir.y < -.02 ? (GY - cam.position.y) / dir.y : 60; at.copy(cam.position).addScaledVector(dir, Math.min(k, 400)); const river = o === 'pg' && /^(ears|river)$/.test(id), R = o === 'pg' ? 60 : o === 'wp' ? 45 : 34;
  S.children.forEach(c => { if (c.isLight) return; if (c.userData.off8 === undefined) c.userData.off8 = 0; let ok; if (c.name === 'stage8') ok = o === 'pg'; else if (o === 'pg' && id !== 'feet' && id !== 'chase') { const b = big(c); ok = river && !c.children.length && b.m > 900 && b.m < 1100; } else if (c.isInstancedMesh) ok = false; else { const b = big(c); if (b.m > 260) { ok = false; } else { ok = Math.hypot(b.x - at.x, b.z - at.z) < R + Math.min(20, b.m / 4); } if (b.n) ok = true; } c.layers.set(0); if (!ok) { c.traverse ? c.traverse(q => q.layers.set(5)) : 0; c.userData.off8 = 1; } else if (c.userData.off8) { c.traverse(q => q.layers.set(0)); c.userData.off8 = 0; } });
};
setInterval(tidy, 250); tidy();
})();
