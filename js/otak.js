// Mengirim pertanyaan ke model yang dipilih di Tim & provider. Tidak pernah pindah sendiri ke model berbayar.
import { kunci, tim } from './simpan.js';
import { PROV, kepala, gagal, daftar } from './provider.js';
import { tanya as tanyaGemini } from './gemini.js';

const CHAT = { openrouter: 'https://openrouter.ai/api/v1/chat/completions', pollinations: 'https://gen.pollinations.ai/v1/chat/completions', openai: 'https://api.openai.com/v1/chat/completions' };

// Pemeriksa dan Produser memakai model Penulis kecuali dipilihkan sendiri di Tim & provider.
export const pakaiPenulis = () => tim().pilih.pemeriksa.prov === 'jadiin';
export const modelPeran = (peran) => { const p = tim().pilih; return p[peran] && p[peran].prov !== 'jadiin' ? p[peran] : p.penulis; };

// gambar = [data:image/jpeg;base64,...]
function isiPesan(prov, model, prompt, schema, pikir, gambar, jatah) {
  const isi = (g) => (prov === 'claude' ? { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: g.split(',')[1] } } : { type: 'image_url', image_url: { url: g } });
  const messages = [{ role: 'user', content: gambar.length ? [...gambar.map(isi), { type: 'text', text: prompt }] : prompt }];
  if (prov === 'claude') return { model, max_tokens: 16000, messages, output_config: { format: { type: 'json_schema', schema } } };
  return { model, messages, response_format: { type: 'json_schema', json_schema: { name: 'jawaban', strict: true, schema } },
    // OpenRouter menahan saldo sebesar max_tokens, jadi dibatasi; provider yang tidak mendukung bentuk jawaban dilewati.
    ...(prov === 'openrouter' ? { max_tokens: jatah, provider: { require_parameters: true }, ...(pikir && { reasoning: pikir === 'mati' ? { enabled: false } : { effort: 'low' } }) } : {}) };
}
function masalah(prov, status, info, gratis, siapa) {
  const n = PROV[prov].nama;
  if (status === 401) return gagal('key', `${n} menolak kuncinya. Sambungkan lagi di Tim & provider.`);
  if (/data policy|privacy/i.test(info)) return gagal('model', 'OpenRouter butuh izin untuk model gratis. Nyalakan di openrouter.ai/settings/privacy, lalu coba lagi.');
  if (status === 402 || /insufficient_quota|credit balance/i.test(info)) return gagal('model', `Saldo ${n} tidak cukup untuk model ini. Isi saldo, atau pilih model lain.`);
  if (status === 429 && /per-day/i.test(info)) return gagal('model', `Jatah gratis harian ${n} sudah habis. Coba lagi besok, atau pilih model lain.`);
  if (status === 429 && gratis) return gagal('model', 'Model gratis ini sedang penuh dipakai banyak orang. Coba lagi beberapa menit lagi, atau pilih model lain.');
  if (status === 429) return gagal('model', `Jatah ${n} untuk model ini sedang habis. Tunggu sebentar, atau pilih model lain.`);
  if (status === 403) return gagal('model', `Akun ${n} belum boleh memakai model ini. Pilih model lain.`);
  if (status === 404) return gagal('model', `Model ini tidak tersedia di ${n}. Pilih model lain.`);
  if (status === 400) return gagal('model', `Model ini tidak cocok untuk ${siapa}. Pilih model lain di ${n}.`);
  return gagal('sibuk', `${n} sedang bermasalah (${status}). Coba lagi sebentar.`);
}

const tidur = (ms, signal) => new Promise((ok) => { const t = setTimeout(ok, ms); signal.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true }); });
const JEDA = [4000, 10000]; // model gratis yang penuh biasanya lega lagi dalam hitungan detik

// peran: 'penulis', 'pemeriksa', atau 'produser'. tagih(dolar) dipanggil kalau provider memberi tahu biayanya.
// jatah: panjang jawaban paling banyak, termasuk berpikirnya; naskah laga butuh lebih dari 12.000.
// pikir: 'tanpa' = selalu langsung jawab, 'mati' = langsung jawab di model gratis, 'singkat' = berpikir sebentar. kabar(teks) dipanggil saat harus menunggu.
export async function tanya(prompt, schema, { signal, suhu, pikir = 'singkat', kabar = () => {}, tagih = () => {}, peran = 'penulis', gambar = [], jatah = 12000 }) {
  const { prov, id, kat, pikir: bisaPikir } = modelPeran(peran), key = kunci.ambil(prov), n = PROV[prov]?.nama || prov;
  if (!key) throw gagal('key', `${n} belum tersambung. Sambungkan dulu di Tim & provider.`);
  if (prov === 'google') return tanyaGemini(prompt, schema, { key, signal, suhu, model: id, gambar });
  const waktu = AbortSignal.timeout(180000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  let data, cara = false;
  if (prov === 'openrouter') {
    const bisa = bisaPikir ?? (await daftar(prov, 'penulis').catch(() => [])).find((m) => m.id === id)?.pikir;
    // Model gratis lambat saat berpikir, jadi "mati" hanya dipakai di sana; model berbayar yang cepat boleh berpikir singkat.
    if (bisa) cara = pikir === 'tanpa' || pikir === 'mati' && kat === 0 ? 'mati' : 'singkat';
  }
  const kirim = async () => {
    const res = await fetch(CHAT[prov] || 'https://api.anthropic.com/v1/messages', { method: 'POST', signal: batas, headers: { 'Content-Type': 'application/json', ...kepala(prov, key) }, body: JSON.stringify(isiPesan(prov, id, prompt, schema, cara, gambar, jatah)) });
    const teks = await res.text();
    try { data = JSON.parse(teks); } catch { data = {}; }
    return !res.ok || data.error ? { status: res.ok ? Number(data.error.code) || 500 : res.status, info: JSON.stringify(data.error || teks).slice(0, 2000) } : null;
  };
  try {
    let salah = await kirim();
    if (salah?.status === 400 && cara === 'mati' && /reasoning/i.test(salah.info)) { cara = 'singkat'; salah = await kirim(); }
    for (let i = 0; salah?.status === 429 && kat === 0 && !/per-day/i.test(salah.info) && i < JEDA.length; i++) {
      kabar('Model gratisnya sedang penuh. Mencoba lagi sebentar');
      await tidur(JEDA[i], signal);
      if (signal.aborted) throw 0;
      salah = await kirim();
    }
    if (salah) throw masalah(prov, salah.status, salah.info, kat === 0, { pemeriksa: 'Pemeriksa', produser: 'Produser' }[peran] || 'Penulis');
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e.kind) throw e;
    throw waktu.aborted ? gagal('lama', `${n} terlalu lama menjawab. Coba lagi, atau pilih model yang lebih cepat.`) : gagal('jaringan', `Tidak bisa menghubungi ${n}. Cek internet, lalu coba lagi.`);
  }
  tagih(Number(data.usage?.cost) || 0);
  const c = data.choices?.[0], akhir = data.stop_reason || c?.finish_reason;
  if (akhir === 'refusal' || akhir === 'content_filter' || c?.message?.refusal) throw gagal('ditolak', `${n} menolak ide ini karena aturan keamanannya. Coba ubah idenya.`);
  const isi = prov === 'claude' ? (data.content || []).filter((b) => b.type === 'text').at(-1)?.text : c?.message?.content;
  try {
    if (['max_tokens', 'length', 'schema_enforcement_failed'].includes(akhir)) throw 0;
    const out = JSON.parse(String(isi).replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
    if (!out || typeof out !== 'object') throw 0;
    return out;
  } catch { throw gagal('rusak', `Jawaban ${n} tidak lengkap. Coba lagi, atau pilih model lain.`); }
}
