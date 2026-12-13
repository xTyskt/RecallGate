import fs from 'node:fs/promises';
import { embedBuffer } from '../lib/embed.mjs';
const recalls = JSON.parse(await fs.readFile('data/recalls.json', 'utf8'));
const meta = [], vecs = [];
let n = 0;
for (const r of recalls) for (const f of r.local_images) {
  try { vecs.push(...await embedBuffer(await fs.readFile(f))); meta.push({ recall_id: r.id, file: f }); }
  catch (e) { console.warn('skip', f, e.message); }
  if (++n % 50 === 0) console.log('embedded', n);
}
await fs.mkdir('index', { recursive: true });
await fs.writeFile('index/meta.json', JSON.stringify(meta));
await fs.writeFile('index/vectors.f32', Buffer.from(new Float32Array(vecs).buffer));
await fs.writeFile('index/recalls.json', JSON.stringify(recalls.map(r => ({
  id: r.id, authority: r.authority, jurisdiction: r.jurisdiction, date: r.date, title: r.title, notice_url: r.notice_url }))));
console.log('rows', meta.length);
