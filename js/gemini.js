const REST = 'https://generativelanguage.googleapis.com/v1beta';
const CADANGAN = ['gemini-flash-latest', 'gemini-flash-lite-latest'];
const gagal = (kind, message) => Object.assign(new Error(message), { kind });
// Skema biasa (JSON Schema) -> bentuk milik Gemini.
const skema = (s) => ({ type: s.type.toUpperCase(), ...(s.enum && { enum: s.enum }), ...(s.items && { items: skema(s.items) }),
  ...(s.properties && { properties: Object.fromEntries(Object.entries(s.properties).map(([k, v]) => [k, skema(v)])), required: s.required }) });
let cache = { key: '', models: null };

// Pilih model dari daftar akun, bukan nama tetap: Google rutin memensiunkan model lama.
// Hanya Flash / Flash-Lite versi stabil (yang biasanya punya jatah gratis), terbaru dulu.
async function models(key, signal) {
  if (cache.key === key && cache.models) return cache.models;
  const res = await fetch(`${REST}/models?pageSize=1000`, { headers: { 'x-goog-api-key': key }, signal });
  if (res.status === 400 || res.status === 401 || res.status === 403) throw gagal('key', 'Kunci Gemini ditolak. Cek lagi di Tim & provider.');
  if (!res.ok) return CADANGAN;
  const names = ((await res.json()).models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''));
  const pick = (re) => names.map((n) => [n, n.match(re)]).filter(([, m]) => m)
    .sort((a, b) => parseFloat(b[1][1]) - parseFloat(a[1][1])).map(([n]) => n);
  const flash = pick(/^gemini-(\d+(?:\.\d+)?)-flash$/), lite = pick(/^gemini-(\d+(?:\.\d+)?)-flash-lite$/);
  const out = [...flash.slice(0, 2), ...lite.slice(0, 2), ...CADANGAN.filter((n) => names.includes(n))];
  cache = { key, models: out.length ? out : CADANGAN };
  return cache.models;
}

export async function tanya(prompt, schema, { key, signal, suhu = 0.9, model: pilih = 'auto', gambar = [] }) {
  if (!key) throw gagal('key', 'Google belum tersambung. Isi kuncinya di Tim & provider.');
  let last = null;
  try {
    for (const model of pilih === 'auto' ? await models(key, signal) : [pilih]) {
      const waktu = AbortSignal.timeout(120000), limit = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
      let res;
      try {
        res = await fetch(`${REST}/models/${model}:generateContent`, {
          method: 'POST', signal: limit,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [...gambar.map((g) => ({ inlineData: { mimeType: 'image/jpeg', data: g.split(',')[1] } })), { text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', responseSchema: skema(schema), temperature: suhu },
          }),
        });
      } catch (e) {
        if (signal.aborted) throw e;
        last = waktu.aborted ? gagal('lama', 'Gemini terlalu lama menjawab. Coba lagi.') : gagal('jaringan', 'Tidak bisa menghubungi Gemini. Cek internet, lalu coba lagi.');
        if (last.kind === 'jaringan') throw last;
        continue;
      }
      if (!res.ok) {
        const info = (await res.json().catch(() => ({}))).error?.message || '';
        if (res.status === 401 || res.status === 403 || /api key/i.test(info)) throw gagal('key', 'Kunci Gemini ditolak. Cek lagi di Tim & provider.');
        last = res.status === 429 ? gagal('model', 'Jatah Gemini sedang habis. Tunggu sebentar, atau pilih model lain.')
          : res.status === 404 ? gagal('model', 'Model Gemini ini sudah tidak tersedia. Pilih model lain.')
          : gagal('sibuk', `Gemini sedang bermasalah (${res.status}). Coba lagi sebentar.`);
        continue; // model lain punya jatah sendiri
      }
      const data = await res.json(), c = data.candidates?.[0];
      if (data.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST/.test(c?.finishReason || '')) {
        throw gagal('ditolak', 'Gemini menolak ide ini karena aturan keamanannya. Coba ubah idenya.');
      }
      const text = (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
      try { return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { last = gagal('rusak', 'Jawaban Gemini terpotong. Coba lagi.'); }
    }
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e.kind) throw e;
    throw gagal('jaringan', 'Tidak bisa menghubungi Gemini. Cek internet, lalu coba lagi.');
  }
  throw last || gagal('sibuk', 'Tidak ada model Gemini yang bisa dipakai kunci ini.');
}
