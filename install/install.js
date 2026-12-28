// SPDX-License-Identifier: GPL-3.0-only
// One button that puts FM-1 LAB on an FM-1, from Chrome. The update itself is Melodee's own web installer code, unchanged in lib/
// (Kerem Kilic, Leo Kuroshita, Charles Vestal; GPL-3.0 and MPL-2.0, see the notes in each file). This file only drives it.
import { productOf, logicalImage, sha256hex } from './lib/fm1pkg.js';
import { MELODEE_LOADER } from './lib/fm1ota.js';
import { SteadyUpdater } from './lib/install/transfer.js';
import { hold } from './lib/install/keepalive.js';
import { describeDevice, progressModel, remaining, afterFailure } from './lib/install/progress.js';
import { BackupConnection, captureBackup } from './lib/fm1backup.js';
import { installResources } from './lib/fm1res.js';
const FW = ['fm1-lab-7.fwsc', '', 'FM-1_91061'], RES = ['fm1-lab-7-res.bin'], $ = i => document.getElementById(i), sleep = ms => new Promise(r => setTimeout(r, ms)), isLoader = id => /^ota-/i.test(id.model), err = (code, m = '') => Object.assign(new Error(m), { code });
const SUM = { fw: 'fad3f8f10008e8038b31375b20d63938be7384caf7bcb8e1dd3bab0fcc773a42', res: '26721f0df4116955b411830125d8d3a72efff7c47f0303c0482593332d141979' };
let busy = false, access = null, image = null, region = null, skip = false;
const show = (state, title, text = '', button = '') => { document.body.dataset.state = state; $('title').textContent = title; $('text').textContent = text; $('go').textContent = button; $('go').hidden = !button; $('skip').hidden = true; if (button && state !== 'start') $('go').focus({ preventScroll: true }); };
const bar = p => { p = Math.max(0, Math.min(100, Math.floor(p))); $('bar').hidden = false; $('fill').style.width = p + '%'; $('pct').textContent = p + '%'; $('bar').setAttribute('aria-valuenow', p); document.title = p + '% · FM-1 LAB'; };
const get = async (u, sum) => { let r; try { r = await fetch(u, { cache: 'no-cache' }); } catch { throw err('fetch'); } if (!r.ok) throw err('fetch'); const b = new Uint8Array(await r.arrayBuffer()); if (await sha256hex(b) !== sum) throw err('fetch'); return b; };
async function files() { if (image) return; const [f, r] = await Promise.all([get(FW[0], SUM.fw), get(RES[0], SUM.res)]); if (productOf(f) !== FW[2]) throw err('fetch'); image = logicalImage(f); region = r; }
async function midi() { if (access) return; if (!navigator.requestMIDIAccess) throw err('nomidi'); try { access = await navigator.requestMIDIAccess({ sysex: true }); } catch { throw err('denied'); } }
async function backup(up) {
  const dev = await up.find(id => !isLoader(id)); if (!dev) throw err('notfound'); const { input, output } = dev.link; dev.link.close(); const c = new BackupConnection(input, output);
  try { const f = await captureBackup((r, o) => c.request(r, o), dev.id.text, (a, b) => bar(100 * a / Math.max(1, b))); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(f)], { type: 'application/json' })); a.download = `FM-1 songs and sounds ${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); await sleep(600); }
  catch (e) { throw err('backup', e.message); } finally { c.close(); }
}
async function resources(up) { // the picture font, the factory sounds: after the firmware, by the editor's own command
  for (let i = 0; i < 24; i++) { const dev = await up.find(id => id.model === 'FM-1'); if (dev) { const { input, output } = dev.link; dev.link.close(); const c = new BackupConnection(input, output); try { return await installResources((r, o) => c.request(r, o), region, (a, b) => bar(100 * a / b)); } finally { c.close(); } } await sleep(500); } throw err('noanswer');
}
async function run() {
  if (busy) return; busy = true; let release = null, phase = 'start', wrote = false; $('bar').hidden = true;
  try {
    show('work', 'Looking for your FM-1…', 'If Chrome asks about MIDI devices, press Allow.'); await midi(); await files();
    release = await hold({ leaveText: 'The FM-1 is still being updated.' }); if (!release) throw err('busy');
    const up = new SteadyUpdater(access, () => {}); let dev = await up.find(); for (let i = 0; !dev && i < 4; i++) { await sleep(700); dev = await up.find(); } if (!dev) throw err('notfound'); dev.link.close();
    const d = describeDevice(dev.id, FW[2]), resume = d.kind === 'loader'; if (d.kind === 'stock' || d.kind === 'open' || d.kind === 'other' || d.kind === 'model') throw err('stock', dev.id.text); if (resume && dev.id.text !== MELODEE_LOADER) throw err('wrongloader', dev.id.text);
    if (!resume && !skip) { show('work', 'Saving your songs first…', 'A copy goes into your Downloads folder.'); await backup(up); }
    const pm = progressModel(image, resume); let t0 = 0; show('work', 'Installing…', 'About three minutes. Leave it plugged in and switched on.'); bar(0);
    const step = (k, n, b) => { b = b ?? n * 512; if (k === 'verify') bar(pm.verify(b)); else if (k === 'loader') { phase = 'staged'; } else if (k === 'write') { phase = 'staged'; t0 = t0 || Date.now(); bar(pm.writing(b)); const s = remaining(b, pm.write, Date.now() - t0); if (s != null) $('text').textContent = (s < 60 ? 'Less than a minute left.' : `About ${Math.ceil(s / 60)} minutes left.`) + ' Leave it plugged in and switched on.'; } else if (k === 'reboot') { bar(99); $('title').textContent = 'Restarting the FM-1…'; $('text').textContent = 'Its screen goes dark for a moment. That is normal.'; } };
    if (resume) { phase = 'staged'; if (!await up.resume(image, step, FW[2], MELODEE_LOADER)) throw err('stopped'); } else await up.install(image, FW[2], step, MELODEE_LOADER);
    wrote = true; phase = 'done'; show('work', 'Adding the sounds and letters…', 'Nearly there. Leave it plugged in.'); bar(0); await resources(up);
    bar(100); document.title = 'Done · FM-1 LAB'; $('bar').hidden = true; show('done', 'Done. Your FM-1 is ready.', 'It now runs FM-1 LAB. You can unplug it, or leave it in and open the field to play them together.'); $('field').hidden = false;
  } catch (e) { console.error(e); $('bar').hidden = true; document.title = 'FM-1 LAB'; fault(e, wrote, afterFailure(e && e.code, phase)); }
  finally { if (release) release(); busy = false; skip = false; }
}
function fault(e, wrote, left) {
  const c = e && e.code, safe = ' Nothing was changed on it.', Q = {
    nomidi: ['Open this page in Chrome', 'This browser cannot talk to the FM-1. Google Chrome on a computer can.', ''],
    denied: ['Chrome needs your OK', 'Press the button again and choose Allow. If Chrome does not ask, click the icon at the left end of the address bar, and allow MIDI devices.', 'Try again'],
    fetch: ['The download did not finish', 'Check the internet connection.' + safe, 'Try again'], busy: ['It is open in another tab', 'Close the other installer tab, then try again.', 'Try again'],
    notfound: ['I can’t see your FM-1 yet', 'Check that it is switched on and plugged in with a cable that carries data. Quit music apps and Terminal.', 'Look again'],
    stock: ['One step before this', 'This FM-1 runs other firmware. Install the official Melodee first, then come back here. It adds the safety net that lets a broken update be repaired.', ''],
    wrongloader: ['Another update is unfinished', 'This FM-1 is waiting for a different installer. Finish that one first.' + safe, ''],
    backup: ['I couldn’t save your songs', 'Stop anything that is playing on the FM-1, then try again.' + safe, 'Try again'] };
  if (wrote && c === 'noanswer') left = 'restart'; else if (wrote) { show('stop', 'FM-1 LAB is on, but some sounds are missing', 'It works already. Press the button to add the rest.', 'Finish'); skip = true; $('go').dataset.only = 'res'; return; }
  if (left === 'paused') return show('stop', 'It stopped halfway, and can be finished', 'Unplug the USB cable, plug it back in, and press the button. If the FM-1 stays dark, switch it off, then hold OCT − alone while you switch it on.', 'Finish the update');
  if (left === 'restart') { show('stop', 'Switch the FM-1 off and on', 'The update was written, but the FM-1 did not answer afterwards. Switch it off and on, wait until it starts, then press the button. If it stays dark, reload this page, switch the FM-1 off, and hold OCT − alone while you switch it on.', 'It’s on again'); $('go').dataset.only = 'res'; return; }
  const q = Q[c] || ['It stopped before changing anything', 'Unplug the FM-1, plug it back in, and try again.' + safe, 'Try again']; show('stop', ...q); $('melodee').hidden = c !== 'stock'; $('skip').hidden = c !== 'backup';
}
$('go').onclick = async () => {
  $('melodee').hidden = true; if ($('go').dataset.only !== 'res') return run(); if (busy) return; busy = true; delete $('go').dataset.only; let rel = null;
  try { show('work', 'Adding the sounds and letters…', 'Leave it plugged in.'); await midi(); await files(); rel = await hold(); if (!rel) throw err('busy'); await resources(new SteadyUpdater(access, () => {})); $('bar').hidden = true; show('done', 'Done. Your FM-1 is ready.', 'It now runs FM-1 LAB.'); $('field').hidden = false; }
  catch (e) { console.error(e); $('bar').hidden = true; fault(e, true); } finally { if (rel) rel(); busy = false; skip = false; }
};
$('skip').onclick = () => { skip = true; run(); };
if (!navigator.requestMIDIAccess) fault(err('nomidi')); else $('go').disabled = false;
