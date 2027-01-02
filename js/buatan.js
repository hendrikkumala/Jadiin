// Gambar buatan app di Edit video: latar bergerak, papan isi, dan tokoh pembawa acara. Di editan, semuanya media "foto" biasa dengan tambahan "buat", jadi bisa dipotong, digeser, dan disalin seperti foto.
//   m.buat = { apa: 'latar', id, benih, warna } | { apa: 'papan', judul, poin, ... } (js/papan.js) | { apa: 'pembawa', id, cermin, atas, sapa } (js/tokoh.js) | { apa: 'tokoh' } = gambar tokoh yang diberi gerak halus.
// m.berkas tetap berisi satu gambar diamnya, dipakai untuk cuplikan kecil dan cadangan kalau gambarnya dibuka tanpa mesin ini.
import { lukisLatar, NAMA_LATAR } from './latar.js';
import { lukisPapan } from './papan.js';
import { lukisTokoh, sahTokoh, muatTokoh, gerakGambar } from './tokoh.js';
import { acaraGerak } from './geraktokoh.js';
import { ambilFoto, bacaGambar } from './foto.js';

export const HZ_MULUT = 20; // m.mulut pada media suara: keras suaranya tiap 1/20 detik, 0-9
// Keras suara yang sedang terdengar di detik t, 0 sampai 1, untuk mulut dan gerak tokohnya. Lagu tidak dihitung.
export function kerasSuara(E, t) {
  let v = 0; for (const x of E.suara) { if (t < x.mulai || t >= x.mulai + x.lama || !(x.keras > 0)) continue; const m = E.media.find((y) => y.id === x.media), s = x.dari + t - x.mulai; if (!m) continue; if (m.mulut) { const i = s * HZ_MULUT - 0.5, a = Math.floor(i), b = (n) => Number(m.mulut[Math.max(0, Math.min(m.mulut.length - 1, n))]) / 9; v = Math.max(v, b(a) + (b(a + 1) - b(a)) * (i - a)); } else if (m.bentuk) v = Math.max(v, Number(m.bentuk[Math.min(m.bentuk.length - 1, Math.floor(s / (m.detik || 1) * m.bentuk.length))]) / 9 * (0.55 + 0.45 * Math.sin(s * 24))); } return v;
}
// Dari gelombang suaranya (AudioBuffer) jadi deretan angka 0-9.
export function ukurMulut(buf) { const d = buf.getChannelData(0), n = Math.max(1, Math.ceil(buf.duration * HZ_MULUT)), w = buf.sampleRate / HZ_MULUT, l = Array.from({ length: n }, (_, i) => { let s = 0, k = 0; for (let j = Math.floor(i * w); j < Math.min(d.length, (i + 1) * w); j += 4) { s += d[j] * d[j]; k++; } return Math.sqrt(s / (k || 1)); }), urut = [...l].sort((a, b) => a - b), atas = urut[Math.floor(n * 0.93)] || 1e-6; return l.map((v) => Math.min(9, Math.round(Math.max(0, v / atas - 0.08) * 9.5))).join('').slice(0, 20000); }

// Yang perlu dibuka sebelum melukis: gambar di papan dan bagian tokohnya.
export async function muatBuatan(f, m) { if (m.buat.apa === 'pembawa') await muatTokoh(m.buat.id); else if (m.buat.apa === 'papan' && m.buat.gambar && !f.foto.has(`isi-${m.id}`)) { const b = await ambilFoto(m.buat.gambar); if (b) f.foto.set(`isi-${m.id}`, await bacaGambar(b)); } }
// Latar sebagai video utama: memenuhi layar apa pun bentuknya, dan waktunya waktu film supaya tetap menyambung walau dipotong per slide.
export const lukisLatarUtama = (c, f, m, t, w, h) => lukisLatar(c, f.alat, m.buat, t, w, h);
// Layer di atas video. c sudah di pojok kiri atas kotaknya, k = ukuran kotaknya di layar. lokal = detik sejak isinya mulai.
// Jadwal gerak satu tokoh, dihitung ulang hanya kalau suara, papan, atau letaknya berubah.
function jadwal(f, m, x) {
  const { E } = f, kunci = `${x.id}|${x.mulai}|${x.lama}|${x.x}|${m.buat.sapa}|${E.suara.map((q) => `${q.media}${q.mulai},${q.dari},${q.lama},${q.keras > 0}`).join()}|${E.atas.map((q) => `${q.id}${q.mulai},${q.x},${q.media}`).join()}|${Object.keys(E.ucap || {}).length}`, l = f.alat.jadwal ||= new Map();
  if (l.get(x.id)?.kunci !== kunci) l.set(x.id, { kunci, A: acaraGerak(E, x, m.buat.sapa === true) }); return l.get(x.id).A;
}
export function lukisBuatan(c, f, m, { t, lokal, lama, k, x }) {
  const d = m.buat; if (d.apa === 'papan') lukisPapan(c, d, f.foto.get(`isi-${m.id}`), lokal, lama, k.w, f.dijeda); else if (d.apa === 'pembawa') lukisTokoh(c, d, t, kerasSuara(f.E, t), k.w, jadwal(f, m, x));
  else { const w = Math.max(2, Math.round(k.w)), h = Math.max(2, Math.round(k.h)), g = f.alat.latarKecil ||= document.createElement('canvas'); if (g.width !== w || g.height !== h) { g.width = w; g.height = h; } lukisLatar(g.getContext('2d'), f.alat, d, t, w, h); c.drawImage(g, 0, 0, k.w, k.h); }
}
// Tokoh dari gambar tidak punya sendi, jadi seluruh gambarnya yang condong, bergeser, dan melompat kecil mengikuti kalimatnya.
export const gerakTokoh = (f, t, m, x) => gerakGambar(t, kerasSuara(f.E, t), jadwal(f, m, x));
// Dari file cadangan: hanya isian yang dikenal.
const T = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''), W = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : '#ff6b2b'), N = (v, a, z, b) => (Number.isFinite(v) ? Math.min(z, Math.max(a, v)) : b);
export function sahBuat(b) {
  if (!b || typeof b !== 'object') return null; if (b.apa === 'latar') return Object.hasOwn(NAMA_LATAR, String(b.id)) ? { apa: 'latar', id: b.id, benih: Math.round(N(b.benih, 0, 1e6, 7)), warna: W(b.warna) } : null;
  if (b.apa === 'pembawa') return { apa: 'pembawa', id: sahTokoh(b.id), cermin: b.cermin === true, atas: b.atas === true, sapa: b.sapa === true }; if (b.apa === 'tokoh') return { apa: 'tokoh' };
  if (b.apa !== 'papan') return null; const poin = (Array.isArray(b.poin) ? b.poin : []).slice(0, 12).map((x) => T(x, 400)).filter(Boolean); return { apa: 'papan', judul: T(b.judul, 200), poin, bab: T(b.bab, 60), warna: W(b.warna), gelap: b.gelap !== false, datar: b.datar === true, nomor: b.nomor === true, pembuka: b.pembuka === true, utuh: b.utuh === true, dari: Math.round(N(b.dari, 0, 200, 0)), besar: N(b.besar, 0.5, 1, 1), rasio: N(b.rasio, 0.1, 10, 1.6), gambar: typeof b.gambar === 'string' && /^[\w-]{1,60}$/.test(b.gambar) ? b.gambar : '', waktu: (Array.isArray(b.waktu) ? b.waktu : []).slice(0, 12).map((v) => N(v, 0, 600, 0)) };
}
