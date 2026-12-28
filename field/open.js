// ---------- the front menu: /menu/ links straight to one thing here with /field/?open=... ----------
// walk, store, memo, mixer; an instrument (maple, santoor, pedals, rec ...); wild-drums and the other wild ones; score-city and the other scores and adventures.
// Load this last. To undo it all: take open.js out of the list in index.html, and the one line at the top of index.html that sends the front page to the menu.
(() => {
const f = SC.field; SC.field = () => { f(); const c = M.querySelector('.col'); if (c) { const g = document.createElement('button'); g.textContent = 'All sections'; g.onclick = () => { location.href = '../menu/'; }; c.prepend(g); } };
const w = new URLSearchParams(location.search).get('open'); if (w === null) { if (screen === 'field') render(); return; }
const hi = document.getElementById('hi8'); if (hi) hi.hidden = true;
const [k, id] = w.split('-'), spot = window.FIELD.spots.some(s => s[0] === w);
if (w === 'walk') go('roam'); else if (w === 'store') go('store');
else if (w === 'memo') window.REAL.open('memo');
else if (w === 'mixer') window.DESK.open(true);
else if (k === 'wild' && window.WILDS.ST[id]) window.WILDS.open(id);
else if (k === 'score' && window.PLEIN.GAMES.some(g => g.id === id)) window.PLEIN.open(id);
else if (spot) { SC.at = w; go(w === 'pedals' ? 'pedals' : w === 'rec' ? 'recorder' : 'sit'); }
else render();
})();
