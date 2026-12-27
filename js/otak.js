// Mengirim pertanyaan ke model yang dipilih di Tim & provider. Tidak pernah pindah sendiri ke model berbayar.
import { kunci, tim } from './simpan.js';
import { PROV, kepala, gagal } from './provider.js';
import { tanya as tanyaGemini } from './gemini.js';

const CHAT = { openrouter: 'https://openrouter.ai/api/v1/chat/completions', pollinations: 'https://gen.pollinations.ai/v1/chat/completions', openai: 'https://api.openai.com/v1/chat/completions' };

function isiPesan(prov, model, prompt, schema) {
  const messages = [{ role: 'user', content: prompt }];
  if (prov === 'claude') return { model, max_tokens: 16000, messages, output_config: { format: { type: 'json_schema', schema } } };
  return { model, messages, response_format: { type: 'json_schema', json_schema: { name: 'jawaban', strict: true, schema } },
    // OpenRouter menahan saldo sebesar max_tokens, jadi dibatasi; provider yang tidak mendukung bentuk jawaban dilewati.
    ...(prov === 'openrouter' ? { max_tokens: 12000, provider: { require_parameters: true } } : {}) };
}
function masalah(prov, status, info) {
  const n = PROV[prov].nama;
  if (status === 401) return gagal('key', `${n} menolak kuncinya. Sambungkan lagi di Tim & provider.`);
  if (/data policy|privacy/i.test(info)) return gagal('model', 'OpenRouter butuh izin untuk model gratis. Nyalakan di openrouter.ai/settings/privacy, lalu coba lagi.');
  if (status === 402 || /insufficient_quota|credit balance/i.test(info)) return gagal('model', `Saldo ${n} tidak cukup untuk model ini. Isi saldo, atau pilih model lain.`);
  if (status === 429) return gagal('model', `Jatah ${n} untuk model ini sedang habis. Tunggu sebentar, atau pilih model lain.`);
  if (status === 403) return gagal('model', `Akun ${n} belum boleh memakai model ini. Pilih model lain.`);
  if (status === 404) return gagal('model', `Model ini tidak tersedia di ${n}. Pilih model lain.`);
  if (status === 400) return gagal('model', `Model ini tidak cocok untuk Penulis. Pilih model lain di ${n}.`);
  return gagal('sibuk', `${n} sedang bermasalah (${status}). Coba lagi sebentar.`);
}

export async function tanya(prompt, schema, { signal, suhu }) {
  const { prov, id } = tim().pilih.penulis, key = kunci.ambil(prov), n = PROV[prov]?.nama || prov;
  if (!key) throw gagal('key', `${n} belum tersambung. Sambungkan dulu di Tim & provider.`);
  if (prov === 'google') return tanyaGemini(prompt, schema, { key, signal, suhu, model: id });
  const waktu = AbortSignal.timeout(180000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  let data;
  try {
    const res = await fetch(CHAT[prov] || 'https://api.anthropic.com/v1/messages', { method: 'POST', signal: batas, headers: { 'Content-Type': 'application/json', ...kepala(prov, key) }, body: JSON.stringify(isiPesan(prov, id, prompt, schema)) });
    const teks = await res.text();
    try { data = JSON.parse(teks); } catch { data = {}; }
    if (!res.ok || data.error) throw masalah(prov, res.ok ? Number(data.error.code) || 500 : res.status, JSON.stringify(data.error || teks).slice(0, 2000));
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e.kind) throw e;
    throw waktu.aborted ? gagal('lama', `${n} terlalu lama menjawab. Coba lagi, atau pilih model yang lebih cepat.`) : gagal('jaringan', `Tidak bisa menghubungi ${n}. Cek internet, lalu coba lagi.`);
  }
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
