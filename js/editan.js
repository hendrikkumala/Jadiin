// Edit video: data satu editan dan semua aturannya. Tanpa tampilan dan tanpa membuka file, jadi mudah dites. (Permintaan pemilik, 2 Januari 2027)
// Editan: { id, nama, dibuat, diubah, bentuk: '' | 'datar', media: [], utama: [], atas: [], teks: [], suara: [], lagu: [], efek: [], bicara }
//   media  = { id, jenis: 'video' | 'foto' | 'suara', nama, berkas, detik, w, h, bunyi, strip: { id, n, w, h }, bentuk }. berkas & strip.id = id di js/foto.js. strip = cuplikan kecil berjajar, bentuk = tinggi gelombang suara (0-9), isi = [[detik, yang terlihat]] dari AI, kalau pengguna mengizinkan (js/chatedit.js).
//   media juga bisa punya buat (latar bergerak, papan isi, robot: js/buatan.js) dan mulut (keras suaranya tiap 1/20 detik).
//   utama  = video utama, urut dan tanpa celah: { id, media, dari, sampai, laju, keras, pas: 'isi' | 'muat', besar, x, y, putar, filter, kamera, sambung }. dari & sampai = detik di filenya.
//   atas   = video atau foto di atasnya:        { id, media, mulai, lama, dari, laju, keras, x, y, besar, bening, sudut, masuk }. x, y = titik tengah (0-1), besar = bagian lebar layar. Bisa ditambah putar, pola, jalur, hidup (js/geraklayer.js) dan hijau (js/hijau.js).
//   teks   = { id, isi, mulai, lama, x, y, besar, gaya, warna, kata: bool, waktu: [[dari, sampai]] per kata, kalau dari narator }
//   suara  = { id, media, mulai, lama, dari, keras }
//   lagu   = { id, media | musik, mulai, lama, dari, keras, penuh: mengikuti panjang video, redup: mengecil saat ada suara }
//   efek   = { id, efek, kuat, mulai, lama }
//   ucap & sub = ucapan yang sudah didengarkan dan tampilan subtitle-nya (js/takarir.js). teks juga bisa punya putar, pola, jalur, dan hidup.
// Semua waktu dalam detik. bicara = { narator } suara AI yang dipakai editan ini (js/narator.js).
import { buatId } from './simpan.js';
import { NAMA_EFEK } from './efek.js';
import { GAYA_TEKS, WARNA_TEKS } from './gayateks.js';
import { sahKamera } from './kamera.js';
import { SUASANA } from './musik.js';
import { sahBuat } from './buatan.js';
import { belahJalur, geserJalur, skalaJalur, sahGerak } from './geraklayer.js';

export const FPS = 30, MAKS = 600, WAJAR = 360, MIN = 0.1, LAMA_FOTO = 4, MAKS_FOTO = 60, MAKS_ISI = 60, MAKS_POTONG = 600; // WAJAR = yang sudah diuji; lebih dari itu butuh HP yang kuat
// Waktu dibulatkan ke seperseribu detik, jadi "sudah mulai" dan "belum habis" diberi kelonggaran yang sama di semua tempat.
export const LONGGAR = 0.002, diDalam = (t, mulai, akhir) => t >= mulai - LONGGAR && t < akhir - LONGGAR;
export const LAYER = ['efek', 'teks', 'atas', 'utama', 'suara', 'lagu'], BEBAS = ['efek', 'teks', 'atas', 'suara', 'lagu'];
export const SAMBUNG = [['', 'Langsung'], ['pudar', 'Memudar'], ['hitam', 'Lewat hitam'], ['geser', 'Geser']], SUDUT = [['', 'Kotak'], ['bulat', 'Bulat'], ['lingkaran', 'Lingkaran']], MASUK = [['', 'Langsung'], ['pudar', 'Memudar'], ['geser', 'Geser'], ['pop', 'Membal']];
const jepit = (x, a, z) => Math.min(z, Math.max(a, x)), bulat = (x) => Math.round(x * 1000) / 1000, KUNCI = 'jadiin.edit'; // awalan "jadiin." wajib

// ---------- Menyimpan ----------
const baca = (t) => { try { const a = JSON.parse(t); return Array.isArray(a) ? a.filter((E) => E?.id && Array.isArray(E.utama)) : []; } catch { return []; } };
let daftar = baca((() => { try { return localStorage.getItem(KUNCI); } catch { return ''; } })());
const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(daftar)); return true; } catch { return false; } };
export const semuaEdit = () => [...daftar].sort((a, b) => b.diubah - a.diubah);
export const ambilEdit = (id) => daftar.find((E) => E.id === id) || null;
export function simpanEdit(E) { const i = daftar.findIndex((x) => x.id === E.id); E.diubah = Date.now(); if (i < 0) daftar.push(E); else daftar[i] = E; return tulis(); }
export function hapusEdit(id) { daftar = daftar.filter((E) => E.id !== id); return tulis(); }
globalThis.addEventListener?.('storage', (e) => { if (e.key === KUNCI) daftar = baca(e.newValue); });
export const editBaru = (nama = '') => ({ id: buatId(), nama, dibuat: Date.now(), diubah: Date.now(), bentuk: '', media: [], utama: [], atas: [], teks: [], suara: [], lagu: [], efek: [] });
export const namaEdit = (E) => E.nama || 'Editan tanpa nama';
export const berkasEdit = (E) => [...E.media.flatMap((m) => [m.berkas, m.strip?.id, m.buat?.gambar]), E.bicara?.narator?.acuan?.id].filter(Boolean);

// Yang boleh dihapus bersama editan ini: file yang tidak dipakai editan lain (beberapa short memakai file yang sama, js/shortedit.js).
export const berkasLepas = (E, l = berkasEdit(E)) => { const lain = new Set(daftar.filter((x) => x.id !== E.id).flatMap(berkasEdit)); return l.filter((id) => id && !lain.has(id)); };

// ---------- Membaca ----------
export const mediaOf = (E, x) => E.media.find((m) => m.id === x?.media) || null;
export const lamaKlip = (k) => (k.sampai - k.dari) / k.laju;
// Letak tiap video utama di garis waktu: [{ k, mulai, lama, akhir }].
export function posisi(E) { let t = 0; return E.utama.map((k) => { const lama = lamaKlip(k), p = { k, mulai: t, lama, akhir: t + lama }; t += lama; return p; }); }
export const lamaUtama = (E) => E.utama.reduce((n, k) => n + lamaKlip(k), 0);
// Panjang videonya mengikuti video utama. Tanpa video utama: sampai layer terakhir.
export const lamaEdit = (E) => lamaUtama(E) || Math.min(MAKS, Math.max(0, ...['efek', 'teks', 'atas', 'suara', 'lagu'].flatMap((j) => E[j].filter((x) => !x.penuh).map((x) => x.mulai + x.lama))));
export const lamaItem = (E, j, x) => (j === 'sub' ? lamaEdit(E) : j === 'utama' ? lamaKlip(x) : x.penuh ? Math.max(MIN, lamaEdit(E) - x.mulai) : x.lama);
export const mulaiItem = (E, j, x) => (j === 'sub' ? 0 : j === 'utama' ? posisi(E).find((p) => p.k === x)?.mulai ?? 0 : x.mulai);
export const itemOf = (E, j, id) => (j === 'sub' ? E.sub : E[j]?.find((x) => x.id === id)) || null;
export const klipDi = (E, t) => { const l = posisi(E); return l.find((p) => t < p.akhir - LONGGAR) || l.at(-1) || null; };
// Layer yang bertumpuk waktunya ditaruh di baris berbeda. Hasil: Map id -> nomor baris, dan jumlah barisnya.
export function baris(E, j) {
  const akhir = [], m = new Map();
  for (const x of [...E[j]].sort((a, b) => a.mulai - b.mulai)) { let i = akhir.findIndex((z) => z <= x.mulai + 1e-4); if (i < 0) i = akhir.length; akhir[i] = x.mulai + lamaItem(E, j, x); m.set(x.id, i); }
  return { m, n: Math.max(1, akhir.length) };
}
// Kalimat yang bisa dibaca untuk sebuah layer.
export const sebutItem = (E, j, x) => (j === 'sub' ? 'Subtitle' : j === 'teks' ? x.isi || 'Teks' : j === 'efek' ? NAMA_EFEK[x.efek] : x.musik ? `Musik ${(SUASANA.find(([v]) => v === x.musik) || [, 'app'])[1]}` : mediaOf(E, x)?.nama || 'File');
// Tepi yang enak ditempeli saat menggeser: awal, akhir, sambungan, dan tepi layer lain.
export const tempelan = (E, kecuali = '') => [...new Set([0, ...posisi(E).map((p) => p.akhir), ...BEBAS.flatMap((j) => E[j].filter((x) => x.id !== kecuali && !x.penuh).flatMap((x) => [x.mulai, x.mulai + x.lama]))].map(bulat))];
export function tempel(t, titik, batas) { let hasil = t, d = batas; for (const x of titik) if (Math.abs(x - t) < d) { d = Math.abs(x - t); hasil = x; } return hasil; }

// ---------- Layer ikut video utamanya ----------
// Kalau video utama dipotong, dipindah, atau dihapus, layer di atasnya tetap menempel ke gambar yang sama. Lagu tidak ikut.
const IKUT = ['efek', 'teks', 'atas', 'suara'];
export function denganIkut(E, ubah) {
  const dulu = posisi(E), jangkar = IKUT.flatMap((j) => E[j].map((x) => { const p = dulu.find((q) => x.mulai < q.akhir - 1e-4); return { x, id: p?.k.id, asal: p ? p.k.dari + (x.mulai - p.mulai) * p.k.laju : 0, t: x.mulai }; })), hasil = ubah();
  const kini = posisi(E), habis = lamaUtama(E);
  for (const { x, id, asal, t } of jangkar) { const p = kini.find((q) => q.k.id === id); if (p) x.mulai = bulat(p.mulai + jepit((asal - p.k.dari) / p.k.laju, 0, Math.max(0, p.lama - MIN))); else if (habis) x.mulai = bulat(jepit(t, 0, Math.max(0, habis - MIN))); }
  return hasil;
}

// ---------- Menambah ----------
const bawaanUtama = { laju: 1, keras: 1, pas: 'isi', besar: 1, x: 0, y: 0, putar: 0, filter: '', kamera: '', sambung: '' };
export const rasioLayar = (E) => (E.bentuk === 'datar' ? 16 / 9 : 9 / 16);
// Yang bentuknya jauh beda dari layarnya ditampilkan utuh, supaya isinya tidak terpotong habis.
export const pasOtomatis = (E, m) => { const r = m.w / m.h / rasioLayar(E); return r > 1.3 || r < 1 / 1.3 ? 'muat' : 'isi'; };
export const klipBaru = (E, m) => ({ id: buatId(), media: m.id, dari: 0, sampai: m.jenis === 'foto' ? LAMA_FOTO : m.detik, ...bawaanUtama, pas: pasOtomatis(E, m), ...(m.jenis === 'foto' && { kamera: 'pelan' }) });
export function tambahUtama(E, m, ke = E.utama.length) {
  const k = klipBaru(E, m);
  if (lamaUtama(E) + lamaKlip(k) > MAKS) { k.sampai = Math.max(0, MAKS - lamaUtama(E)); if (k.sampai < MIN) return null; }
  denganIkut(E, () => E.utama.splice(ke, 0, k)); return k;
}
const ruangSisa = (E, t, mau) => { const n = lamaEdit(E); return bulat(n > t + MIN ? Math.min(mau, n - t) : mau); };
export function tambahAtas(E, m, t) { const x = { id: buatId(), media: m.id, mulai: bulat(t), lama: ruangSisa(E, t, m.jenis === 'foto' ? LAMA_FOTO : m.detik), dari: 0, laju: 1, keras: m.jenis === 'foto' ? 0 : 1, x: 0.74, y: 0.2, besar: E.bentuk === 'datar' ? 0.26 : 0.38, bening: 1, sudut: 'bulat', masuk: 'pudar' }; E.atas.push(x); return x; }
export function tambahTeks(E, t, isi = '', lain = {}) { const x = { id: buatId(), isi, mulai: bulat(t), lama: ruangSisa(E, t, 3), x: 0.5, y: 0.76, besar: 1, gaya: 'tebal', warna: 'kuning', kata: false, ...lain }; E.teks.push(x); return x; }
export function tambahSuara(E, m, t) { const x = { id: buatId(), media: m.id, mulai: bulat(t), lama: bulat(m.detik), dari: 0, keras: 1 }; E.suara.push(x); return x; }
export function tambahLagu(E, { m = null, musik = '' }, t = 0) { const x = { id: buatId(), ...(m ? { media: m.id } : { musik }), mulai: bulat(t), lama: bulat(m ? m.detik : lamaEdit(E) || 30), dari: 0, keras: 0.5, penuh: true, redup: true }; E.lagu.push(x); return x; }
export function tambahEfek(E, efek, t) { const x = { id: buatId(), efek, kuat: 2, mulai: bulat(t), lama: ruangSisa(E, t, 4) }; E.efek.push(x); return x; }

// ---------- Mengubah ----------
const punyaFile = (E, x) => { const m = mediaOf(E, x); return m && m.jenis !== 'foto' ? m : null; };
// Membelah di detik t. Hasil: id bagian kanannya, atau '' kalau terlalu dekat ke tepi.
export function belah(E, j, id, t) {
  const x = itemOf(E, j, id); if (!x) return '';
  const mulai = mulaiItem(E, j, x), lama = lamaItem(E, j, x), d = t - mulai; if (d < MIN || lama - d < MIN) return '';
  const y = { ...structuredClone(x), id: buatId() }; belahJalur(x, y, d);
  if (j === 'utama') { const s = bulat(x.dari + d * x.laju); x.sampai = s; y.dari = s; y.sambung = ''; if (mediaOf(E, x)?.jenis === 'foto') { y.sampai = bulat(y.sampai - s); y.dari = 0; } E.utama.splice(E.utama.indexOf(x) + 1, 0, y); return y.id; }
  x.lama = bulat(d); delete x.penuh; y.mulai = bulat(t); y.lama = bulat(lama - d);
  if ('dari' in x && !x.musik && (punyaFile(E, x) || mediaOf(E, x)?.buat)) y.dari = bulat(x.dari + d * (x.laju || 1)); // papan dan tokoh juga melanjutkan geraknya
  E[j].push(y); return y.id;
}
// Menggeser ujung potongan sejauh d detik di garis waktu. sisi = 'kiri' | 'kanan'.
export function tarik(E, j, id, sisi, d) {
  const x = itemOf(E, j, id); if (!x) return;
  const m = punyaFile(E, x);
  if (j === 'utama') {
    denganIkut(E, () => {
      const lain = lamaUtama(E) - lamaKlip(x), batas = Math.min(m ? m.detik : MAKS_FOTO, x.dari + (MAKS - lain) * x.laju);
      if (sisi === 'kanan') x.sampai = bulat(jepit(x.sampai + d * x.laju, x.dari + MIN * x.laju, batas));
      else if (m) x.dari = bulat(jepit(x.dari + d * x.laju, 0, x.sampai - MIN * x.laju));
      else x.sampai = bulat(jepit(x.sampai - d, MIN, batas));
    });
    return;
  }
  const laju = x.laju || 1, lama = lamaItem(E, j, x); delete x.penuh; x.lama = lama;
  const ulang = j === 'lagu'; // lagu yang lebih pendek dari videonya diulang, jadi boleh ditarik sepanjang apa pun
  if (sisi === 'kanan') x.lama = bulat(jepit(lama + d, MIN, m && !ulang ? (m.detik - x.dari) / laju : MAKS - x.mulai));
  else { const g = jepit(d, Math.max(-x.mulai, m && !ulang ? -x.dari / laju : -MAKS), lama - MIN); x.mulai = bulat(x.mulai + g); x.lama = bulat(lama - g); geserJalur(x, g); if (m) x.dari = bulat(Math.max(0, x.dari + g * laju)); }
}
export function geser(E, j, id, mulai) { const x = itemOf(E, j, id); if (x && j !== 'utama') x.mulai = bulat(jepit(mulai, 0, Math.max(0, (lamaEdit(E) || MAKS) - MIN))); }
export function urutkan(E, id, ke) { const i = E.utama.findIndex((k) => k.id === id); if (i < 0) return; denganIkut(E, () => { const [k] = E.utama.splice(i, 1); E.utama.splice(jepit(ke, 0, E.utama.length), 0, k); }); if (E.utama[0]) E.utama[0].sambung = ''; }
export function buang(E, j, id) { if (j === 'sub') { delete E.sub; return; } const l = E[j], i = l.findIndex((x) => x.id === id); if (i < 0) return; if (j === 'utama') { denganIkut(E, () => l.splice(i, 1)); if (l[0]) l[0].sambung = ''; } else l.splice(i, 1); }
export function salin(E, j, id) {
  const x = itemOf(E, j, id); if (!x) return ''; const y = { ...structuredClone(x), id: buatId() };
  if (j === 'utama') { if (lamaUtama(E) + lamaKlip(x) > MAKS) return ''; denganIkut(E, () => E.utama.splice(E.utama.indexOf(x) + 1, 0, y)); return y.id; }
  const lama = lamaItem(E, j, x), n = lamaEdit(E); y.mulai = bulat(x.mulai + lama < n - MIN ? x.mulai + lama : x.mulai); E[j].push(y); return y.id;
}
export function aturLaju(E, j, id, laju) {
  const x = itemOf(E, j, id); if (!x) return; laju = jepit(laju, 0.25, 4);
  if (j === 'utama') denganIkut(E, () => { const lain = lamaUtama(E) - lamaKlip(x); if (lain + (x.sampai - x.dari) / laju <= MAKS) x.laju = laju; }); else { const s = (x.laju || 1) / laju; x.lama = bulat(Math.max(MIN, x.lama * s)); skalaJalur(x, s); x.laju = laju; }
}
export function aturBentuk(E, bentuk) { E.bentuk = bentuk; E.utama.forEach((k) => { const m = mediaOf(E, k); if (m) k.pas = pasOtomatis(E, m); }); E.atas.forEach((x) => { x.besar = bulat(jepit(x.besar * (bentuk === 'datar' ? 0.7 : 1.43), 0.1, 1)); }); }
// Batal dan ulang: salinan isi editannya, tanpa daftar medianya (filenya tetap ada).
const ISI = ['nama', 'bentuk', ...LAYER, 'sub', 'ucap'];
export const foto = (E) => JSON.stringify(ISI.map((k) => E[k]));
export function pulih(E, s) { JSON.parse(s).forEach((v, i) => { E[ISI[i]] = v; }); }

// ---------- Dari file cadangan ----------
// Datang dari luar, jadi hanya isian yang dikenal dan bentuknya benar yang diambil.
const T = (v, n = 200) => (typeof v === 'string' ? v.slice(0, n) : ''), N = (v, a, z, b = a) => (Number.isFinite(v) ? jepit(v, a, z) : b), L = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []).filter((x) => x && typeof x === 'object'), ID = (v) => (typeof v === 'string' && /^[\w-]{1,60}$/.test(v) ? v : ''), ada = (l, v) => l.some(([x]) => x === v);
export function sahEdit(E, narator = null) {
  if (!E || typeof E !== 'object') return null;
  const media = L(E.media, 400).map((m) => ({ id: ID(m.id), jenis: ['video', 'foto', 'suara'].includes(m.jenis) ? m.jenis : '', nama: T(m.nama, 80), berkas: ID(m.berkas), detik: N(m.detik, 0, 36000), w: N(m.w, 0, 20000), h: N(m.h, 0, 20000), bunyi: m.bunyi === true, ...(ID(m.strip?.id) && { strip: { id: m.strip.id, n: Math.round(N(m.strip.n, 1, 60)), w: N(m.strip.w, 1, 2000), h: N(m.strip.h, 1, 2000) } }), ...(/^\d{1,4000}$/.test(m.bentuk) && { bentuk: m.bentuk }), ...(/^\d{1,20000}$/.test(m.mulut) && { mulut: m.mulut }), ...(m.jenis === 'foto' && sahBuat(m.buat) && { buat: sahBuat(m.buat) }), ...(typeof m.stiker === 'string' && /^[a-z]{2,20}$/.test(m.stiker) && { stiker: m.stiker }), ...(Array.isArray(m.isi) && { isi: m.isi.slice(0, 12).filter(Array.isArray).map(([t, k]) => [N(t, 0, 36000), T(k, 160)]) }) })).filter((m) => m.id && m.jenis && m.berkas);
  const s = E.sub && typeof E.sub === 'object' ? E.sub : null, ucap = Object.fromEntries(media.map((m) => [m.id, E.ucap && Object.hasOwn(E.ucap, m.id) ? E.ucap[m.id] : null]).filter(([, u]) => u && Array.isArray(u.kata)).map(([id, u]) => [id, { dari: N(u.dari, 0, 36000), sampai: N(u.sampai, 0, 36000), kata: u.kata.slice(0, 20000).filter(Array.isArray).map((k) => [T(k[0], 60), N(k[1], 0, 36000), N(k[2], 0, 36000)]).filter((k) => k[0]) }]));
  const punya = (x, ...jenis) => media.some((m) => m.id === x.media && jenis.includes(m.jenis)), dasar = (x) => ({ id: ID(x.id) || buatId() }), waktu = (x) => ({ mulai: N(x.mulai, 0, MAKS), lama: N(x.lama, MIN, MAKS, 3) });
  return {
    id: ID(E.id) || buatId(), nama: T(E.nama, 60), dibuat: N(E.dibuat, 0, 1e15), diubah: Date.now(), bentuk: E.bentuk === 'datar' ? 'datar' : '', media,
    utama: L(E.utama, MAKS_POTONG).filter((x) => punya(x, 'video', 'foto')).map((x) => { const m = media.find((y) => y.id === x.media), habis = m.jenis === 'foto' ? MAKS_FOTO : Math.max(MIN, m.detik), dari = N(x.dari, 0, habis - MIN); return { ...dasar(x), media: x.media, dari, sampai: Math.max(dari + MIN, N(x.sampai, 0, habis, habis)), laju: N(x.laju, 0.25, 4, 1), keras: N(x.keras, 0, 2, 1), pas: x.pas === 'muat' ? 'muat' : 'isi', besar: N(x.besar, 0.2, 4, 1), x: N(x.x, -1, 1, 0), y: N(x.y, -1, 1, 0), putar: [0, 90, 180, 270].includes(x.putar) ? x.putar : 0, filter: ['film', 'dingin', 'hangat'].includes(x.filter) ? x.filter : '', kamera: sahKamera(x.kamera), sambung: ada(SAMBUNG, x.sambung) ? x.sambung : '' }; }),
    atas: L(E.atas, MAKS_ISI * 4).filter((x) => punya(x, 'video', 'foto')).map((x) => ({ ...dasar(x), media: x.media, ...waktu(x), dari: N(x.dari, 0, 36000), laju: N(x.laju, 0.25, 4, 1), keras: N(x.keras, 0, 2, 1), x: N(x.x, 0, 1, 0.5), y: N(x.y, 0, 1, 0.5), besar: N(x.besar, 0.08, 1.5, 0.38), bening: N(x.bening, 0.05, 1, 1), sudut: ada(SUDUT, x.sudut) ? x.sudut : '', masuk: ada(MASUK, x.masuk) ? x.masuk : '', ...sahGerak(x), ...(/^#[0-9a-f]{6}$/i.test(x.hijau?.warna) && { hijau: { warna: x.hijau.warna, kuat: N(x.hijau.kuat, 0, 1, 0.45) } }) })),
    teks: L(E.teks, MAKS_ISI * 5).map((x) => ({ ...dasar(x), isi: T(x.isi, 300), ...waktu(x), x: N(x.x, 0, 1, 0.5), y: N(x.y, 0, 1, 0.76), besar: N(x.besar, 0.4, 3, 1), gaya: ada(GAYA_TEKS, x.gaya) ? x.gaya : 'tebal', warna: ada(WARNA_TEKS, x.warna) ? x.warna : 'kuning', kata: x.kata === true, ...(Array.isArray(x.waktu) && { waktu: x.waktu.slice(0, 60).map((w) => [N(w?.[0], 0, MAKS), N(w?.[1], 0, MAKS)]) }), ...sahGerak(x) })),
    suara: L(E.suara, MAKS_ISI * 2).filter((x) => punya(x, 'suara', 'video')).map((x) => ({ ...dasar(x), media: x.media, ...waktu(x), dari: N(x.dari, 0, 36000), keras: N(x.keras, 0, 2, 1) })),
    lagu: L(E.lagu, MAKS_ISI).filter((x) => punya(x, 'suara', 'video') || ada(SUASANA, x.musik)).map((x) => ({ ...dasar(x), ...(ada(SUASANA, x.musik) ? { musik: x.musik } : { media: x.media }), ...waktu(x), dari: N(x.dari, 0, 36000), keras: N(x.keras, 0, 2, 0.5), ...(x.penuh === true && { penuh: true }), redup: x.redup !== false })),
    efek: L(E.efek, MAKS_ISI).filter((x) => typeof x.efek === 'string' && Object.hasOwn(NAMA_EFEK, x.efek)).map((x) => ({ ...dasar(x), efek: x.efek, kuat: [1, 2, 3].includes(x.kuat) ? x.kuat : 2, ...waktu(x) })),
    ...(narator && { bicara: { narator } }), ...(Object.keys(ucap).length && { ucap }),
    ...(s && { sub: { nyala: s.nyala !== false, gaya: ada(GAYA_TEKS, s.gaya) ? s.gaya : 'tebal', warna: ada(WARNA_TEKS, s.warna) ? s.warna : 'kuning', besar: N(s.besar, 0.4, 3, 1), x: N(s.x, 0, 1, 0.5), y: N(s.y, 0, 1, 0.8), kata: s.kata !== false } }),
  };
}
