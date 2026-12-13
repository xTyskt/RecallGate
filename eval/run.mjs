import fs from 'node:fs'; import sharp from 'sharp';
import { embedBuffer } from '../lib/embed.mjs'; import { search } from '../lib/index.mjs';
const recalls = JSON.parse(fs.readFileSync('data/recalls.json'));
const negs = JSON.parse(fs.readFileSync('data/negatives.json'));
const AUG = {
  clean: b => b,
  crop: async b => { const m = await sharp(b).metadata();
    return sharp(b).extract({ left: Math.round(m.width * .15), top: Math.round(m.height * .15),
      width: Math.round(m.width * .7), height: Math.round(m.height * .7) }).toBuffer(); },
  blur_jpeg: b => sharp(b).blur(2).jpeg({ quality: 25 }).toBuffer(),
  dark_rot: b => sharp(b).modulate({ brightness: 0.7 }).rotate(12, { background: '#888888' }).toBuffer(),
  gray_small: b => sharp(b).grayscale().resize(160).jpeg({ quality: 40 }).toBuffer(),
};
const N = +process.env.EVAL_N || 150;   // cap so the run finishes fast; report the real n
const multi = recalls.filter(r => r.local_images.length >= 2).slice(0, N);
for (const [name, fn] of Object.entries(AUG)) {
  let r1 = 0, r5 = 0;
  for (const r of multi) {
    const f = r.local_images[0];
    const top = search(await embedBuffer(await fn(fs.readFileSync(f))), 5, f).map(x => x[0]);
    if (top[0] === r.id) r1++; if (top.includes(r.id)) r5++;
  }
  console.log(name, 'recall@1', (r1 / multi.length).toFixed(3), 'recall@5', (r5 / multi.length).toFixed(3), 'n', multi.length);
}
const negScores = [];
for (const r of negs) negScores.push(search(await embedBuffer(fs.readFileSync(r.local_images[0])), 1)[0][1]);
for (const t of [0.7, 0.75, 0.8, 0.85, 0.9, 0.92, 0.95])
  console.log('threshold', t, 'false-positive rate', (negScores.filter(s => s >= t).length / negScores.length).toFixed(3), 'n', negScores.length);
