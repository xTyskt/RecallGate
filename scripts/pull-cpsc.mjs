// Downloads recall records + photos from the CPSC public API and writes data/recalls.json
import fs from 'node:fs/promises';
const API = 'https://www.saferproducts.gov/RestWebServices/Recall';
const raw = await (await fetch(`${API}?format=json&RecallDateStart=2018-01-01`)).json();
console.log('records', raw.length, 'keys:', Object.keys(raw[0]));
const KEEP = /(child|infant|baby|toddler|toy|crib|sleep|stroller|high chair|dresser|furniture|heater|charger|battery|power bank|scooter|hoverboard|fan|lamp|cooker|blender|kettle|magnet)/i;
const MAX = +process.env.MAX_RECALLS || 1500;
const recs = raw
  .filter(r => r.Images?.length && KEEP.test(`${r.Title} ${(r.Products || []).map(p => p.Name).join(' ')}`))
  .slice(0, MAX)
  .map(r => ({ id: `CPSC-${r.RecallNumber}`, authority: 'CPSC', jurisdiction: 'US', date: r.RecallDate,
    title: r.Title, products: (r.Products || []).map(p => ({ name: p.Name })),
    image_urls: r.Images.map(i => i.URL).slice(0, 2), notice_url: r.URL, local_images: [] }));
await fs.mkdir('data/images', { recursive: true });
async function grab(rec) {
  for (const [i, u] of rec.image_urls.entries()) {
    try {
      const res = await fetch(u); if (!res.ok) continue;
      const f = `data/images/${rec.id}_${i}.jpg`;
      await fs.writeFile(f, Buffer.from(await res.arrayBuffer())); rec.local_images.push(f);
    } catch {}
  }
}
for (let i = 0; i < recs.length; i += 6) { await Promise.all(recs.slice(i, i + 6).map(grab)); process.stdout.write('.'); }
const ok = recs.filter(r => r.local_images.length);
const neg = ok.filter((_, i) => i % 10 === 0);   // never indexed; used as negatives
const idx = ok.filter((_, i) => i % 10 !== 0);
await fs.writeFile('data/recalls.json', JSON.stringify(idx));
await fs.writeFile('data/negatives.json', JSON.stringify(neg));
console.log('\nindexed recalls', idx.length, 'negatives', neg.length);
