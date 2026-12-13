export function recallGate({ url, apiKey }) {
  return { async check(buffers) {
    const fd = new FormData();
    buffers.forEach((b, i) => fd.append('images', new Blob([b]), `img${i}.jpg`));
    const r = await fetch(`${url}/v1/check`, { method: 'POST', headers: apiKey ? { 'x-api-key': apiKey } : {}, body: fd });
    if (!r.ok) throw new Error(`recallgate ${r.status}`);
    return r.json();
  } };
}
