import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
env.allowLocalModels = false;
const MODEL = 'Xenova/clip-vit-base-patch32', DIM = 512;
const HOLD = 0.80, BLOCK = 0.92;          // copy calibrated values from eval/results.txt (and set the same on the server)
const DEFAULT_API = '';                    // optional: paste your tunnel URL here
let proc, model, V, meta, recalls, loadP = null;
const $ = s => document.querySelector(s);
const state = { mode: 'local' };

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag); Object.assign(n, props);
  for (const k of kids) n.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return n;
}
function setStatus(kind, text) { $('#dot').className = 'dot ' + kind; $('#status').textContent = text; }
function setBar(pct) { const b = $('#bar'); b.style.display = pct == null ? 'none' : 'block'; if (pct != null) b.firstElementChild.style.width = pct + '%'; }

function load() {
  return loadP ??= (async () => {
    try {
      setStatus('loading', 'Loading model...');
      const progress_callback = p => { if (p.status === 'progress') { setBar(p.progress); setStatus('loading', `Downloading ${p.file.split('/').pop()}: ${Math.round(p.progress)}%`); } };
      proc = await AutoProcessor.from_pretrained(MODEL, { progress_callback });
      model = await CLIPVisionModelWithProjection.from_pretrained(MODEL, { progress_callback });
      const [m, r] = await Promise.all([fetch('index/meta.json'), fetch('index/recalls.json')].map(p => p.then(x => x.json())));
      meta = m; recalls = Object.fromEntries(r.map(x => [x.id, x]));
      V = new Float32Array(await (await fetch('index/vectors.f32')).arrayBuffer());
      setBar(null); setStatus('ok', `Model ready. ${meta.length} recall photos indexed. Runs in your browser.`);
    } catch (e) { loadP = null; setBar(null); setStatus('err', 'Model failed to load: ' + e.message); throw e; }
  })();
}
function decide(s0) { return s0 >= BLOCK ? 'block' : s0 >= HOLD ? 'hold' : 'allow'; }

async function checkLocal(file) {
  await load();
  const { image_embeds } = await model(await proc(await RawImage.fromBlob(file)));
  const q = image_embeds.normalize().data, best = new Map();
  for (let i = 0; i < meta.length; i++) {
    let s = 0; for (let d = 0, o = i * DIM; d < DIM; d++) s += V[o + d] * q[d];
    if (s > (best.get(meta[i].recall_id) ?? -1)) best.set(meta[i].recall_id, s);
  }
  const matches = [...best].sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, s]) => s >= HOLD - 0.1)
    .map(([id, s]) => ({ ...recalls[id], recall_id: id, score: +s.toFixed(3) }));
  return { action: decide(matches[0]?.score ?? 0), matches, mode: 'on-device' };
}
async function checkServer(file, api) {
  const fd = new FormData(); fd.append('images', file);
  const r = await fetch(`${api}/v1/check`, { method: 'POST', body: fd });
  if (!r.ok) throw new Error('server ' + r.status);
  return { ...(await r.json()), mode: 'server API' };
}
async function check(file) {
  const t0 = performance.now(); let res, note = '';
  const api = ($('#api').value.trim() || DEFAULT_API).replace(/\/$/, '');
  localStorage.setItem('rg_api', $('#api').value.trim());
  if (state.mode === 'api' && api) {
    try { res = await checkServer(file, api); }
    catch { note = 'Server offline, showing on-device result.'; }
  } else if (state.mode === 'api') note = 'No API URL set, showing on-device result.';
  res ??= await checkLocal(file);
  res.ms = Math.round(performance.now() - t0); res.note2 = note; return res;
}

const COPY = {
  allow: ['Allow', 'No close match to an official recall photo.', 'No match does not mean safe.'],
  hold: ['Hold for review', 'Possible match to an official recall.', 'A human must confirm the model and batch.'],
  block: ['Block pending review', 'Very close visual match to an official recall photo.', 'Still a similarity match; a human must confirm the model and batch.'],
};
function renderVerdict(box, res, marketplace = false) {
  box.className = 'verdict ' + res.action; box.replaceChildren();
  const [badge, line, sub] = COPY[res.action];
  const headline = marketplace ? (res.action === 'allow' ? 'Listing published' : 'Listing held for review') : line;
  box.append(el('span', { className: 'badge' }, badge), el('h3', {}, headline), el('p', {}, marketplace ? line : sub));
  if (marketplace) box.append(el('p', {}, sub));
  for (const m of res.matches) {
    const card = el('div', { className: 'match' }, el('b', {}, m.title || m.recall_id),
      `${m.authority} recall ${m.recall_id}${m.date ? ' · ' + String(m.date).slice(0, 10) : ''} · similarity ${m.score}`);
    const meter = el('div', { className: 'meter' }, el('div')); meter.firstChild.style.width = Math.min(100, m.score * 100) + '%';
    card.append(meter);
    if (m.notice_url) card.append(el('a', { href: m.notice_url, target: '_blank', rel: 'noopener' }, 'Official notice'));
    box.append(card);
  }
  box.append(el('div', { className: 'meta' }, `Mode: ${res.mode} · ${res.ms} ms · thresholds hold ${HOLD}, block ${BLOCK}${res.note2 ? ' · ' + res.note2 : ''}`));
}
function renderBusy(box) { box.className = 'verdict empty'; box.textContent = 'Checking...'; }
function renderErr(box, e) { box.className = 'verdict empty'; box.textContent = 'Error: ' + e.message; }

async function runMain(file) {
  const url = URL.createObjectURL(file);
  $('#dropmsg').replaceChildren(el('img', { src: url, alt: 'selected photo' }));
  renderBusy($('#verdict'));
  try { renderVerdict($('#verdict'), await check(file)); } catch (e) { renderErr($('#verdict'), e); }
}
// controls
for (const b of document.querySelectorAll('#modes button')) b.addEventListener('click', () => {
  state.mode = b.dataset.mode;
  document.querySelectorAll('#modes button').forEach(x => x.classList.toggle('on', x === b));
  $('#apibox').hidden = state.mode !== 'api';
});
$('#api').value = new URLSearchParams(location.search).get('api') || localStorage.getItem('rg_api') || '';
if ($('#api').value || DEFAULT_API) document.querySelector('#modes [data-mode=api]').click();
$('#file').addEventListener('change', e => e.target.files[0] && runMain(e.target.files[0]));
const drop = $('#drop');
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) runMain(e.dataTransfer.files[0]); });
$('#preload').addEventListener('click', () => load().catch(() => {}));
$('#publish').addEventListener('click', async () => {
  const f = $('#mfile').files[0], box = $('#mverdict');
  if (!f) { renderErr(box, new Error('choose a photo first')); return; }
  renderBusy(box);
  try { renderVerdict(box, await check(f), true); } catch (e) { renderErr(box, e); }
});
// samples
fetch('samples/samples.json').then(r => r.json()).then(list => {
  const box = $('#samples');
  for (const s of list) {
    const b = el('button', { type: 'button', title: s.title }, el('img', { src: 'samples/' + s.file, alt: s.title, loading: 'lazy' }));
    b.addEventListener('click', async () => {
      const blob = await (await fetch('samples/' + s.file)).blob();
      $('#sampletag').textContent = s.kind === 'indexed' ? 'Sample: a photo that is in the recall index (should match).' : 'Sample: a recall photo held out of the index (similar products may still match).';
      runMain(new File([blob], s.file, { type: 'image/jpeg' }));
    });
    box.append(b);
  }
}).catch(() => {});

// Indian notices
fetch('index/india_notices.json').then(r => r.json()).then(all => {
  let f = '';
  const draw = () => {
    const q = $('#nq').value.trim().toLowerCase();
    const list = all.filter(n => (!f || n.authority === f) && (!q || JSON.stringify(n).toLowerCase().includes(q)));
    const box = $('#nlist'); box.replaceChildren();
    for (const n of list.slice(0, 30)) {
      const c = el('div', { className: 'match' }, el('b', {}, n.title),
        `${n.authority} · ${n.date || 'date not stated'}${n.brand ? ' · brand: ' + n.brand : ''}${n.standard ? ' · ' + n.standard : ''}${n.batch_or_dom ? ' · ' + n.batch_or_dom : ''}`);
      if (n.note) c.append(el('div', { className: 'meta' }, n.note));
      c.append(el('br'), el('a', { href: n.notice_url, target: '_blank', rel: 'noopener' }, 'Official source'));
      box.append(c);
    }
    $('#ncount').textContent = `${list.length} of ${all.length} notices` + (list.length > 30 ? ' (showing 30)' : '');
  };
  $('#nq').addEventListener('input', draw);
  document.querySelectorAll('#nfilter button').forEach(b => b.addEventListener('click', () => {
    f = b.dataset.f; document.querySelectorAll('#nfilter button').forEach(x => x.classList.toggle('on', x === b)); draw(); }));
  draw();
}).catch(() => { const s = $('#nlist'); if (s) s.textContent = 'Indian notices file not found.'; });
