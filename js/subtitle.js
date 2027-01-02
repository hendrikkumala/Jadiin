// Mendengarkan ucapan di video pengguna untuk subtitle otomatis. Hanya suaranya yang dikirim, bukan gambarnya, dan hanya setelah pengguna mengetuk tombolnya.
// Tes asli 2 Januari 2027 (bahasa Indonesia santai, $0): Fish Audio Transcribe 2 Pro gratis, tulisannya hampir tanpa salah, waktu per kata meleset 0,03 detik, tetap benar di atas musik, dan video tanpa orang bicara tidak dikarang jadi kalimat.
import { kunci } from './simpan.js';
import { kepala, tersambung, uang } from './provider.js';
import { masalah, keB64 } from './pelukis.js';
import { jadiWav } from './narator.js';
import { jadwalKata, ukurSuara } from './film.js';
import { ambilSuara } from './filmedit.js';

const JENDELA = 110, HZ = 16000, gagal = (kind, message) => Object.assign(new Error(message), { kind });
// Yang gratis dulu. Cadangannya berbayar dan hanya dipakai kalau pengguna mengetuk tombolnya sendiri.
const PENDENGAR = [['fish-audio/transcribe-2-pro:free', 'Fish Audio'], ['openai/whisper-large-v3-turbo', 'Whisper']];
export const bisaDengar = () => tersambung('openrouter') && !!kunci.ambil('openrouter');
let daftar = null;
// [{ id, nama, harga per detik }] sesuai daftar harga OpenRouter sekarang. Yang harganya tidak diketahui tidak ditawarkan.
export async function pendengar() {
  daftar ||= fetch('https://openrouter.ai/api/v1/models?output_modalities=transcription', { signal: AbortSignal.timeout(15000) }).then((r) => r.json()).then((d) => d.data || []); daftar.catch(() => { daftar = null; });
  const l = await daftar.catch(() => []); return PENDENGAR.map(([id, nama]) => { const m = l.find((x) => x.id === id), h = m && Number(m.pricing?.prompt); return m && Number.isFinite(h) ? { id, nama, harga: h } : null; }).filter(Boolean);
}
export const biayaDengar = (p, detik) => (p.harga ? `±\u2060${uang(p.harga * detik)}` : 'gratis');
const bersih = (t) => String(t || '').replace(/<\|[^|]*\|>/g, ' ').replace(/\[[^\]]{0,40}\]|\((?:musik|music|tepuk tangan|applause|tertawa|laughter)[^)]*\)/gi, ' ').replace(/\s+/g, ' ').trim();

// Jadi satu kanal 16 kHz: cukup untuk didengarkan dan jauh lebih kecil untuk dikirim.
export async function kecilkan(buf) { const K = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new K(1, Math.max(1, Math.ceil(buf.duration * HZ)), HZ), s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); }
// Tempat paling sunyi di 20 detik terakhir, supaya jendelanya tidak memotong kata.
function celah(d) { const n = Math.round(HZ * 0.25), dari = Math.max(0, d.length - HZ * 20); let baik = d.length, kecil = Infinity; for (let i = dari; i + n <= d.length; i += n >> 1) { let s = 0; for (let j = i; j < i + n; j += 4) s += d[j] * d[j]; if (s < kecil) { kecil = s; baik = i + (n >> 1); } } return baik; }
async function kirim(d, p, signal) {
  const pcm = new Int16Array(d.length); for (let i = 0; i < d.length; i++) pcm[i] = Math.max(-1, Math.min(1, d[i])) * 32767;
  const data = (await keB64(jadiWav(new Blob([pcm]), HZ))).split(',')[1], waktu = AbortSignal.timeout(90000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  for (let i = 0; ; i++) {
    const r = await fetch('https://openrouter.ai/api/v1/audio/transcriptions', { method: 'POST', signal: batas, headers: { ...kepala('openrouter'), 'Content-Type': 'application/json' }, body: JSON.stringify({ model: p.id, input_audio: { data, format: 'wav' }, response_format: 'verbose_json', timestamp_granularities: ['word'] }) }).catch((x) => { if (signal.aborted) throw gagal('stop', 'Dihentikan.'); throw waktu.aborted ? gagal('lama', 'Terlalu lama mendengarkan. Coba lagi.') : gagal('jaringan', 'Tidak bisa menghubungi OpenRouter. Cek internet, lalu coba lagi.'); });
    if (r.ok) return r.json(); const info = (await r.text()).slice(0, 1500); if (i < 1 && [429, 500, 502, 503].includes(r.status)) { await new Promise((ok) => setTimeout(ok, 2500)); continue; } throw masalah('openrouter', r.status, info, 'suara');
  }
}
// Hasil: { kata: [[kata, mulai, habis]], biaya }. Kosong kalau tidak ada orang bicara.
export async function dengarkan(f, { m, dari, sampai }, p, { signal, kabar }) {
  const kata = []; let t = dari, biaya = 0;
  while (t < sampai - 0.2) {
    kabar(sampai - dari > JENDELA ? Math.round((t - dari) / (sampai - dari) * 100) : null); const buf = await ambilSuara(f, m, t, Math.min(sampai, t + JENDELA)); if (!buf) break; let d = await kecilkan(buf); if (t + JENDELA < sampai) d = d.subarray(0, celah(d)); const lama = d.length / HZ; if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    let keras = 0; for (let i = 0; i < d.length; i += 40) keras = Math.max(keras, Math.abs(d[i]));
    if (keras > 0.006) { // yang sunyi tidak perlu dikirim
      const h = await kirim(d, p, signal), teks = bersih(h.text), w = (h.words || []).map((x) => [String(x.word ?? x.text ?? ''), Number(x.start), Number(x.end)]).filter(([k, a, b]) => k.trim() && Number.isFinite(a) && b >= a && a <= lama + 0.5); biaya += Number(h.usage?.cost) || 0;
      if (/[\p{L}\p{N}]/u.test(teks)) { const u = w.length ? { dari: 0, sampai: lama } : ukurSuara({ duration: lama, sampleRate: HZ, getChannelData: () => d }); jadwalKata(teks, w, u).forEach((k) => kata.push([k.teks, Math.round((t + Math.max(0, k.dari)) * 1000) / 1000, Math.round((t + Math.min(lama, Math.max(k.dari + 0.04, k.sampai))) * 1000) / 1000])); }
    }
    t += Math.max(1, lama);
  }
  return { kata, biaya };
}
