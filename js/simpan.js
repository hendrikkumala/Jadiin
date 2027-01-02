// Semua data di perangkat. Awalan "jadiin." wajib: alamat ini dipakai bersama Gaby.
// Proyek: { id, nama, jenis, durasi, gaya, gayaTeks, tokoh: [{ nama, ciri, ciri_en, kunci_en, dari }], foto: { <nama huruf kecil>: { id, dari } }, episode: [...] }
// Episode: { id, ide, ideas, pilih, cerita, setuju, karakterOk, gambarOk, suaraOk, videoOk, film: { musik, teks, judul }, biaya }.
// p.buku = buku proyek (js/buku.js), p.ucap = tokoh ikut bicara, adegan.ucap = dialognya (js/ucap.js), p.suara = kartu suara tiap tokoh (js/narator.js).
// p.gerak & e.gerak = 'gambar' | 'semi' | 'video' (js/gerak.js); p.tinggi = { <nama huruf kecil>: 5–100 }, ukuran tokoh pilihan pengguna (js/tinggi.js).
// Pemeriksa (js/pemeriksa.js): cerita.benda, .mula, .nyambung; adegan.catat, .lihat, .biar; adegan.video = { id, detik, foto, mulai, besar, potong, lihat, di, nada }.
// Video AI (js/video.js): adegan.cara, .tugas = pesanan yang sedang dibuat { id, cara, foto, waktu, di, nada }, .wajah = { foto, siapa, kotak }, .ke = nomor pesanan. Data baru wajib ditambahkan juga di js/cadangan.js.
// Template Prewedding: p.templat, p.pasangan, e.pw, cerita.zaman, cerita.penutup, dan adegan.zaman/.babak/.detik/.tilik dijelaskan di js/zaman.js.
// Bentuk layar p.bentuk (js/bentuk.js), sampul e.sampul (js/sampul.js), kartu ucapan cerita.salam (js/salam.js), lagu sendiri e.film.lagu (js/lagu.js), gaya teks e.film.gayaTeks & .warnaTeks (js/gayateks.js).
// Template Iklan: p.templat = 'iklan', e.iklan, cerita.produk, adegan.produk/.orang/.tilik, dan film.filter dijelaskan di js/iklan.js.
// Template Edukasi: p.templat = 'edukasi', e.edu, adegan.papan, adegan.fakta, dan kartu penutupnya dijelaskan di js/edukasi.js.
// Template Momen: p.templat = 'momen', p.album, dan e.momen dijelaskan di js/momen.js. Rencana konten p.rencana di js/rencana.js.
// Wajah sendiri: p.wajah dan p.izin dijelaskan di js/wajah.js.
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
  if (e && kini !== p) { const i = kini.episode.findIndex((x) => x.id === e.id); if (i >= 0) kini.episode[i] = e; kini.foto = { ...kini.foto, ...p.foto }; kini.narator = p.narator || kini.narator; kini.suara = { ...kini.suara, ...p.suara }; kini.buku = p.buku || kini.buku; kini.ucap = p.ucap ?? kini.ucap; kini.tinggi = { ...kini.tinggi, ...p.tinggi }; kini.gerak = p.gerak || kini.gerak; kini.wajah = p.wajah || kini.wajah; kini.izin = p.izin || kini.izin; kini.bahan = p.bahan || kini.bahan; kini.rencana = p.rencana || kini.rencana; }
  kini.diubah = Date.now();
  return tulis();
}
export function hapus(id) { list = list.filter((p) => p.id !== id); obrolan.simpan([], id); return tulis(); }
export const buatId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const episodeBaru = (ide = '') => ({ id: buatId(), dibuat: Date.now(), ide, ideas: [], pilih: null, cerita: null, setuju: false });

// Kunci per provider. Google memakai nama lama "gemini" supaya kunci yang sudah tersimpan tetap terbaca.
const nama = (prov) => KUNCI + (prov === 'google' ? 'gemini' : prov);
export const kunci = { ambil: (prov) => get(nama(prov)) || '', isi: (prov, v) => set(nama(prov), v) };

// Susunan tim: { cara: 'praktis' | 'sendiri', paket: 'gratis' | 'hemat' | 'bagus' (js/tim.js), versi & total: susunan saat paketnya dipasang, perbaiki: gambar yang tidak nyambung digambar ulang otomatis, sendiriGambar & izinBayar: pilihan di js/gratis.js, pilih: { penulis: { prov, id, nama, kat, harga }, ... } }
const BAWAAN = {
  penulis: { prov: 'google', id: 'auto', nama: 'Gemini Flash otomatis', kat: 0, harga: 'tergantung akun' },
  pemeriksa: { prov: 'jadiin', id: 'ikut', nama: 'Ikut Penulis', kat: 0, harga: 'ikut Penulis' },
  pelukis: { prov: 'jadiin', id: 'sendiri', nama: 'Gambar sendiri', kat: 0, harga: '$0' },
  video: { prov: 'jadiin', id: 'gerak', nama: 'Gambar bergerak', kat: 0, harga: '$0' },
  narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' },
  produser: { prov: 'jadiin', id: 'ikut', nama: 'Ikut Penulis', kat: 0, harga: 'ikut Penulis' },
};
// Pilihan awal untuk satu tugas.
export const polosTim = (tugas) => ({ ...BAWAAN[tugas] });
export function tim() {
  let t = {};
  try { t = JSON.parse(get(TIM)) || {}; } catch {}
  if (t.pilih?.pelukis?.id === 'koleksi') delete t.pilih.pelukis; // koleksi belum ada; dulu sempat bisa dipilih
  return { cara: t.cara === 'praktis' ? 'praktis' : 'sendiri', perbaiki: t.perbaiki !== false, ...(t.sendiriGambar && { sendiriGambar: true }), ...(t.izinBayar && { izinBayar: true }), ...(t.bibirRingan && { bibirRingan: true }), ...(t.paket && { paket: t.paket, versi: t.versi, total: t.total }), pilih: { ...BAWAAN, ...t.pilih } };
}
export const simpanTim = (t) => set(TIM, JSON.stringify(t));

// Kapan tiap proyek terakhir dicadangkan. Kosong kalau ada satu saja yang belum pernah.
const CADANGAN = 'jadiin.cadangan', isiCad = () => { try { return JSON.parse(get(CADANGAN)) || {}; } catch { return {}; } };
export const catatanCadangan = { baca: (l) => { const c = isiCad(), t = l.map((p) => c[p.id] || 0); return Math.min(...t) || 0; }, isi: (l) => { const c = isiCad(); l.forEach((p) => { c[p.id] = Date.now(); }); set(CADANGAN, JSON.stringify(Object.fromEntries(Object.entries(c).filter(([id]) => ambil(id))))); } };

// Obrolan dengan Produser: satu ruang untuk tiap proyek, '' = semua proyek. Bentuk lama (satu daftar) jadi ruang ''.
const MAKS_OBROLAN = 60, ruangnya = () => { try { const a = JSON.parse(get(OBROLAN)); return Array.isArray(a) ? { '': a } : a && typeof a === 'object' ? a : {}; } catch { return {}; } };
export const obrolan = {
  baca: (ruang = '') => { const o = ruangnya(); return Object.hasOwn(o, ruang) && Array.isArray(o[ruang]) ? o[ruang] : []; },
  simpan: (a, ruang = '') => {
    const o = ruangnya(); if (a.length) o[ruang] = a.slice(-MAKS_OBROLAN); else delete o[ruang];
    const tulis = () => set(OBROLAN, Object.keys(o).length ? JSON.stringify(o) : ''); if (tulis()) return true;
    for (const k of Object.keys(o)) if (k !== ruang) o[k] = o[k].slice(-15); // penyimpanan penuh: ruang lain dipendekkan dulu
    return tulis();
  },
};
// Episode yang terakhir dibuka, supaya Produser tetap tahu setelah app ditutup.
const TERAKHIR = 'jadiin.terakhir';
export const terakhir = { baca: () => { try { const x = JSON.parse(get(TERAKHIR)); return x?.p && ambil(x.p) ? { p: x.p, e: x.e || undefined } : null; } catch { return null; } }, simpan: (x) => set(TERAKHIR, JSON.stringify(x)) };

// Tab lain bisa mengubah proyek; pakai yang terbaru.
window.addEventListener('storage', (e) => { if (e.key === PROYEK) list = baca(e.newValue).map(rapi); });
