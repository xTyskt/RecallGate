import fs from 'node:fs';
const DIM = 512;
export const meta = JSON.parse(fs.readFileSync('index/meta.json'));
const raw = fs.readFileSync('index/vectors.f32');
const V = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
export function search(q, k = 5, skipFile = null) {
  const best = new Map();
  for (let i = 0; i < meta.length; i++) {
    if (skipFile && meta[i].file === skipFile) continue;
    let s = 0;
    for (let d = 0, o = i * DIM; d < DIM; d++) s += V[o + d] * q[d];
    const id = meta[i].recall_id;
    if (s > (best.get(id) ?? -1)) best.set(id, s);
  }
  return [...best].sort((a, b) => b[1] - a[1]).slice(0, k);
}
