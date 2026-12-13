// Copies the index into web/index and makes small demo sample photos in web/samples
import fs from 'node:fs'; import sharp from 'sharp';
fs.mkdirSync('web/index', { recursive: true });
for (const f of fs.readdirSync('index')) fs.copyFileSync(`index/${f}`, `web/index/${f}`);
if (fs.existsSync('data/india_notices.json')) fs.copyFileSync('data/india_notices.json', 'web/index/india_notices.json');
fs.mkdirSync('web/samples', { recursive: true });
const recalls = JSON.parse(fs.readFileSync('data/recalls.json')).filter(r => r.local_images?.[0] && fs.existsSync(r.local_images[0]));
const negs = fs.existsSync('data/negatives.json') ? JSON.parse(fs.readFileSync('data/negatives.json')).filter(r => r.local_images?.[0] && fs.existsSync(r.local_images[0])) : [];
const pick = (arr, n) => arr.length <= n ? arr : Array.from({ length: n }, (_, i) => arr[Math.floor(i * arr.length / n)]);
const out = [];
for (const [kind, list, n] of [['indexed', recalls, 4], ['heldout', negs, 3]]) {
  for (const [i, r] of pick(list, n).entries()) {
    const file = `${kind}-${i + 1}.jpg`;
    await sharp(r.local_images[0]).resize(640, 640, { fit: 'inside' }).jpeg({ quality: 80 }).toFile(`web/samples/${file}`);
    out.push({ file, kind, title: r.title });
  }
}
fs.writeFileSync('web/samples/samples.json', JSON.stringify(out));
console.log('copied index and', out.length, 'samples. Sizes (MB):',
  fs.readdirSync('web/index').map(f => `${f} ${(fs.statSync('web/index/' + f).size / 1e6).toFixed(1)}`).join(', '));
