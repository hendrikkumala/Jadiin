// Semua data di perangkat. Awalan "jadiin." wajib: alamat ini dipakai bersama Gaby.
// Proyek: { id, nama, jenis, durasi, gaya, gayaTeks, tokoh: [{ nama, ciri, ciri_en, kunci_en, dari }], foto: { <nama huruf kecil>: { id, dari } }, episode: [...] }
// Episode: { id, ide, ideas, pilih, cerita, setuju, karakterOk, gambarOk, suaraOk, videoOk, film: { musik, teks, judul }, biaya }.
// p.gerak & e.gerak = 'gambar' | 'semi' | 'video' (js/gerak.js); p.tinggi = { <nama huruf kecil>: 5–100 }, ukuran tokoh pilihan pengguna (js/tinggi.js).
// Adegan: cerita.adegan[i].foto = id gambar, .suara = { id, detik, kata, teks }; berkasnya di js/foto.js. Suara narator proyek: p.narator = { model, suara, acuan }.
const PROYEK = 'jadiin.projects', LAMA = 'jadiin.projects.v1', TIM = 'jadiin.tim', KUNCI = 'jadiin.key.', OBROLAN = 'jadiin.obrolan';
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } };

// Proyek versi pertama = satu cerita. Sekarang cerita itu menjadi episode 1; alamat proyeknya tetap.
function rapi(p) {
  if (Array.isArray(p.episode)) { p.foto ||= {}; return p; }
  const { id, dibuat, diubah, jenis, durasi, gaya, gayaTeks, ide, ideas, pilih, cerita, setuju } = p;
  const e = { id: `${id}e`, dibuat, ide: ide || '', ideas: ideas || [], pilih: pilih ?? null, cerita: cerita || null, setuju: !!setuju };
  return { id, dibuat, diubah, nama: '', jenis, durasi, gaya, gayaTeks: gayaTeks || '', tokoh: setuju && cerita ? cerita.karakter.map((k) => ({ ...k, dari: e.id })) : [], foto: {}, episode: [e] };
}
function baca(teks) {
  try { const a = JSON.parse(teks); return Array.isArray(a) ? a.filter((p) => p && p.id) : []; } catch { return []; }
}
const mentah = baca(get(PROYEK));
if (mentah.some((p) => !p.episode) && !get(LAMA)) set(LAMA, JSON.stringify(mentah)); // salinan aman sebelum bentuknya berubah
let list = mentah.map(rapi);

export const semua = () => [...list].sort((a, b) => b.diubah - a.diubah);
export const ambil = (id) => list.find((p) => p.id === id);
const tulis = () => set(PROYEK, JSON.stringify(list));
export function simpan(p, e) {
  let kini = ambil(p.id);
  if (!kini) { list.push(p); kini = p; }
  // Tab lain bisa sudah memuat ulang daftar: ganti hanya episode ini, jangan menimpa yang lain.
  if (e && kini !== p) { const i = kini.episode.findIndex((x) => x.id === e.id); if (i >= 0) kini.episode[i] = e; kini.foto = { ...kini.foto, ...p.foto }; kini.narator = p.narator || kini.narator; kini.tinggi = { ...kini.tinggi, ...p.tinggi }; kini.gerak = p.gerak || kini.gerak; }
  kini.diubah = Date.now();
  return tulis();
}
export function hapus(id) { list = list.filter((p) => p.id !== id); return tulis(); }
export const buatId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const episodeBaru = (ide = '') => ({ id: buatId(), dibuat: Date.now(), ide, ideas: [], pilih: null, cerita: null, setuju: false });

// Kunci per provider. Google memakai nama lama "gemini" supaya kunci yang sudah tersimpan tetap terbaca.
const nama = (prov) => KUNCI + (prov === 'google' ? 'gemini' : prov);
export const kunci = { ambil: (prov) => get(nama(prov)) || '', isi: (prov, v) => set(nama(prov), v) };

// Susunan tim: { cara: 'praktis' | 'sendiri', pilih: { penulis: { prov, id, nama, kat, harga }, ... } }
const BAWAAN = {
  penulis: { prov: 'google', id: 'auto', nama: 'Gemini Flash otomatis', kat: 0, harga: 'tergantung akun' },
  pelukis: { prov: 'jadiin', id: 'sendiri', nama: 'Gambar sendiri', kat: 0, harga: '$0' },
  video: { prov: 'jadiin', id: 'gerak', nama: 'Gambar bergerak', kat: 0, harga: '$0' },
  narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' },
};
export function tim() {
  let t = {};
  try { t = JSON.parse(get(TIM)) || {}; } catch {}
  if (t.pilih?.pelukis?.id === 'koleksi') delete t.pilih.pelukis; // koleksi belum ada; dulu sempat bisa dipilih
  return { cara: t.cara === 'praktis' ? 'praktis' : 'sendiri', pilih: { ...BAWAAN, ...t.pilih } };
}
export const simpanTim = (t) => set(TIM, JSON.stringify(t));

export const obrolan = { baca: () => baca2(get(OBROLAN)), simpan: (a) => set(OBROLAN, a.length ? JSON.stringify(a.slice(-40)) : '') };
function baca2(t) { try { const a = JSON.parse(t); return Array.isArray(a) ? a : []; } catch { return []; } }

// Tab lain bisa mengubah proyek; pakai yang terbaru.
window.addEventListener('storage', (e) => { if (e.key === PROYEK) list = baca(e.newValue).map(rapi); });
