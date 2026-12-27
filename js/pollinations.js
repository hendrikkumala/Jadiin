const BASE = 'https://gen.pollinations.ai';
export const DEFAULT_TEXT = 'tongyi-mai/z-image-turbo';
export const DEFAULT_REF = 'black-forest-labs/flux.2-klein-4b';

const fail = (kind, message) => Object.assign(new Error(message), { kind });

export function wait(ms, signal) {
  return new Promise((ok, no) => {
    const stop = () => { clearTimeout(t); no(fail('stop', 'Dihentikan.')); };
    const t = setTimeout(() => { signal?.removeEventListener('abort', stop); ok(); }, ms);
    if (signal?.aborted) stop(); else signal?.addEventListener('abort', stop, { once: true });
  });
}

// Harga satu model: 0 = gratis, null = tidak diketahui.
function priceOf(m) {
  const nums = Object.entries(m.pricing || {})
    .filter(([k]) => k !== 'currency')
    .map(([, v]) => (v === null || v === '' || typeof v === 'object' ? NaN : Number(v)))
    .filter(Number.isFinite);
  if (nums.length) return Math.max(...nums);
  return m.free === true ? 0 : null;
}

export async function listModels() {
  const res = await fetch(`${BASE}/image/models`);
  if (!res.ok) throw fail('list', `Daftar mesin gagal dimuat (${res.status}).`);
  const raw = await res.json();
  const rows = Array.isArray(raw) ? raw : raw.data || raw.models || [];
  return rows.map((m) => (typeof m === 'string' ? { id: m } : m)).map((m) => {
    const out = m.output_modalities;
    return {
      id: m.id || m.name,
      image: !out || out.includes('image'),
      ref: (m.input_modalities || []).includes('image'),
      price: priceOf(m),
      paid: m.paid_only === true,
    };
  }).filter((m) => m.id && m.image);
}

async function problem(res) {
  let text = '';
  try {
    const raw = await res.text();
    try { const j = JSON.parse(raw); text = j.error?.message || j.message || (typeof j.error === 'string' ? j.error : ''); } catch { text = raw; }
  } catch {}
  // Jangan pernah menampilkan kunci kalau server memantulkannya.
  text = String(text).replace(/sk_[\w-]+/g, 'sk_***').slice(0, 200);
  if (res.status === 401) return fail('key', 'Kunci ditolak. Pastikan kuncinya berawalan sk_ dan masih aktif.');
  if (res.status === 402) return fail('saldo', 'Saldo Pollinations tidak cukup untuk mesin ini. Pilih mesin yang gratis.');
  if (res.status === 403) return fail('key', `Kunci ini tidak diizinkan memakai mesin itu. ${text}`);
  return fail('lain', `Gagal (${res.status}). ${text}`);
}

async function send(url, init, { signal, onWait }) {
  for (let n = 0; ; n++) {
    const limit = new AbortController();
    const stop = () => limit.abort();
    if (signal?.aborted) throw fail('stop', 'Dihentikan.');
    signal?.addEventListener('abort', stop, { once: true });
    const timer = setTimeout(stop, 180000);
    let res;
    try {
      res = await fetch(url, { ...init, signal: limit.signal });
      if (res.ok) return /^image\//.test(res.headers.get('content-type') || '') ? await res.blob() : await res.json();
    } catch (e) {
      if (signal?.aborted) throw fail('stop', 'Dihentikan.');
      if (limit.signal.aborted) throw fail('lama', 'Terlalu lama tidak dijawab. Coba lagi.');
      throw fail('jaringan', 'Tidak bisa menghubungi Pollinations. Cek internet, lalu coba lagi.');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
    if (res.status !== 429) throw await problem(res);
    if (n >= 3) throw fail('jatah', 'Jatah Pollinations sedang habis. Coba lagi nanti.');
    const sec = Math.min(65, Math.max(3, Number(res.headers.get('retry-after')) || 20));
    onWait?.(sec);
    await wait(sec * 1000, signal);
  }
}

export async function fromText(prompt, { key, model, seed, ...opt }) {
  const q = new URLSearchParams({ model, width: '1024', height: '1024', seed: String(seed) });
  const out = await send(`${BASE}/image/${encodeURIComponent(prompt)}?${q}`, { headers: { Authorization: `Bearer ${key}` } }, opt);
  if (!(out instanceof Blob)) throw fail('lain', 'Balasannya bukan gambar.');
  return out;
}

export async function fromReference(prompt, blob, { key, model, seed, ...opt }) {
  const body = new FormData();
  const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
  body.append('image', blob, `karakter.${ext}`);
  body.append('prompt', prompt);
  body.append('model', model);
  body.append('size', '1024x1024');
  body.append('seed', String(seed));
  body.append('response_format', 'b64_json');
  const out = await send(`${BASE}/v1/images/edits`, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body }, opt);
  if (out instanceof Blob) return out;
  const b64 = out?.data?.[0]?.b64_json;
  if (!b64) throw fail('lain', 'Balasannya tidak berisi gambar.');
  const bytes = Uint8Array.from(atob(b64.replace(/^data:[^,]*,/, '')), (c) => c.charCodeAt(0));
  const type = bytes[0] === 0x89 ? 'image/png' : bytes[0] === 0x52 ? 'image/webp' : 'image/jpeg';
  return new Blob([bytes], { type });
}
