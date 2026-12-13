import express from 'express'; import multer from 'multer'; import cors from 'cors'; import fs from 'node:fs';
import { embedBuffer } from '../lib/embed.mjs';
import { search } from '../lib/index.mjs';
const HOLD = +process.env.HOLD || 0.80, BLOCK = +process.env.BLOCK || 0.92;   // calibrate with eval
const recalls = Object.fromEntries(JSON.parse(fs.readFileSync('index/recalls.json')).map(r => [r.id, r]));
const app = express();
app.use(cors({ origin: process.env.ALLOW_ORIGIN ? process.env.ALLOW_ORIGIN.split(',') : true }));
const up = multer({ limits: { fileSize: 8e6, files: 5 } });
app.get('/health', (_, res) => res.json({ ok: true, records: Object.keys(recalls).length }));
app.post('/v1/check', up.array('images', 5), async (req, res) => {
  try {
    if (process.env.API_KEY && req.get('x-api-key') !== process.env.API_KEY) return res.status(401).json({ error: 'bad key' });
    if (!req.files?.length) return res.status(400).json({ error: 'no images' });
    const hits = new Map();
    for (const f of req.files)
      for (const [id, s] of search(await embedBuffer(f.buffer), 3)) hits.set(id, Math.max(s, hits.get(id) ?? 0));
    const matches = [...hits].sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, s]) => s >= HOLD - 0.1)
      .map(([id, s]) => ({ recall_id: id, authority: recalls[id].authority, score: +s.toFixed(3),
        title: recalls[id].title, notice_url: recalls[id].notice_url }));
    const top = matches[0]?.score ?? 0;
    const action = top >= BLOCK ? 'block' : top >= HOLD ? 'hold' : 'allow';
    res.json({ action, matches, thresholds: { HOLD, BLOCK }, note: 'Visual similarity is a signal, not proof of a recalled batch. No match does not mean safe.' });
  } catch (e) { console.error(e); res.status(500).json({ error: 'check failed' }); }
});
app.listen(process.env.PORT || 8787, () => console.log('RecallGate on', process.env.PORT || 8787));
