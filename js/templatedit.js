// Template di Edit video (permintaan pemilik, 2 Januari 2027): pilih gayanya, masukkan beberapa video atau foto, jadi video yang berganti tepat di ketukan musik.
// Semuanya dihitung di perangkat, tanpa AI dan tanpa biaya. Hasilnya rancangan biasa (js/chatedit.js), jadi dilihat dulu dan satu Batal mengembalikannya. Semua isinya tetap bisa diubah sesudahnya.
// Template baru: tambahkan satu baris di TEMPLAT, dan contohnya di tes/t60.js.
//   pola  = panjang tiap potongan dalam ketukan, diulang sampai bahannya habis. tutup = ketukan potongan terakhir.
//   cara  = sambungan bergantian, foto = gerak kamera foto bergantian, dekat = besar bergantian untuk video, filter = filter semua potongan.
//   kolom = [kode, judul kolom, contoh isi]. Yang dikosongkan tidak ditulis di layar.
import { buatId } from './simpan.js';
import { foto, pulih, posisi, lamaUtama, lamaKlip, klipBaru, tambahTeks, tambahEfek, LAMA_FOTO, MAKS_FOTO } from './editan.js';
import { ketukanEdit } from './irama.js';
import { pasangStiker } from './stiker.js';

export const TEMPLAT = [
  { id: 'liburan', nama: 'Liburan', ket: 'Ceria, potongannya cepat lalu melambat', ikon: 'lokasi', musik: 'ceria', pola: [4, 2, 2, 4, 2, 2], tutup: 6, cara: ['', '', 'geser', ''], foto: ['pelan', 'naik', 'pelan', 'kejar'], dekat: [1, 1.12], filter: 'hangat', kolom: [['judul', 'Judul', 'Liburan ke Bromo'], ['tutup', 'Tulisan di akhir', 'Sampai jumpa lagi']] },
  { id: 'jualan', nama: 'Jualan', ket: 'Nama barang, harga, lalu ajakan membeli', ikon: 'botol', musik: 'energik', pola: [4, 4, 2, 2, 4, 4], tutup: 8, cara: ['', '', 'geser', ''], foto: ['pelan', 'dekat', 'pelan', 'naik'], dekat: [1, 1.18], filter: '', kolom: [['judul', 'Nama barang', 'Keripik Pisang Madu'], ['lebih', 'Kelebihannya', 'Renyah, tanpa pengawet'], ['harga', 'Harga', 'Rp15.000'], ['tutup', 'Ajakan di akhir', 'Pesan lewat WhatsApp']] },
  { id: 'sebelum', nama: 'Sebelum & sesudah', ket: 'Separuh file pertama sebelum, sisanya sesudah', ikon: 'timbangan', musik: 'megah', pola: [4], tutup: 8, cara: [''], foto: ['pelan'], dekat: [1], filter: '', min: 2, kolom: [['satu', 'Label pertama', 'Sebelum'], ['dua', 'Label kedua', 'Sesudah'], ['judul', 'Judul', 'Renovasi dapur mama']] },
  { id: 'kenangan', nama: 'Kenangan', ket: 'Pelan dan lembut, gambarnya memudar', ikon: 'bingkai', musik: 'romantis', pola: [4, 4, 4, 2, 2], tutup: 6, cara: ['pudar'], foto: ['pelan', 'naik'], dekat: [1], filter: 'film', kolom: [['judul', 'Judul', 'Sepuluh tahun bersama'], ['tutup', 'Tulisan di akhir', 'Terima kasih sudah bertahan']] },
  { id: 'hentak', nama: 'Hentakan', ket: 'Sangat cepat, untuk olahraga, motor, atau tari', ikon: 'laju', musik: 'energik', pola: [2, 1, 1, 2, 2, 1, 1, 2], tutup: 4, cara: [''], foto: ['dekat', 'pelan', 'goyang', 'pelan'], dekat: [1, 1.25, 1.1], filter: 'dingin', kolom: [['judul', 'Judul', 'Latihan hari ke-30'], ['tutup', 'Tulisan di akhir', 'Lanjut besok']] },
  { id: 'ultah', nama: 'Ulang tahun', ket: 'Lagu ulang tahun dan konfeti', ikon: 'kado', musik: 'ultah', pola: [3, 3, 3, 3], tutup: 6, cara: ['', 'geser'], foto: ['pelan', 'naik'], dekat: [1, 1.1], filter: 'hangat', kolom: [['judul', 'Judul', 'Selamat ulang tahun, Nina'], ['tutup', 'Tulisan di akhir', 'Semoga sehat selalu']] },
];
export const templatnya = (id) => TEMPLAT.find((t) => t.id === id) || null;
const bulat = (x) => Math.round(x * 1000) / 1000, jepit = (x, a, z) => Math.min(z, Math.max(a, x)), MAKS_DETIK = 40;

// ---------- Memilih bagian yang layak ----------
// Dari cuplikan kecil yang sudah ada: bagian yang gelap, buram, atau goyang dihindari. Hasil: nilai tiap cuplikan, makin besar makin jelas.
export function nilaiCuplik(g, s) {
  const k = document.createElement('canvas'); k.width = s.n * 24; k.height = 32; const c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(g, 0, 0, k.width, k.height); const d = c.getImageData(0, 0, k.width, k.height).data, T = (x, y) => { const i = (y * k.width + x) * 4; return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; };
  return Array.from({ length: s.n }, (_, i) => { let tepi = 0, terang = 0, n = 0; for (let y = 0; y < 31; y++) for (let x = i * 24; x < i * 24 + 23; x++) { const v = T(x, y); tepi += Math.abs(v - T(x + 1, y)) + Math.abs(v - T(x, y + 1)); terang += v; n++; } terang /= n; return tepi / n * (terang < 24 || terang > 242 ? 0.2 : 1); });
}
// Jendela sepanjang `lama` detik untuk pemakaian ke-`ke` dari `kali`, di sekitar tempatnya, di bagian yang paling jelas.
export function jendela(m, lama, ke, kali, nilai, [dari, sampai] = [0, m.detik]) {
  const ruang = sampai - dari - lama; if (ruang <= 0.02) return bulat(dari); const a = dari + ruang * (kali > 1 ? ke / kali : 0.1), z = dari + ruang * (kali > 1 ? (ke + 1) / kali : 0.9); if (!nilai?.length) return bulat((a + z) / 2);
  let baik = (a + z) / 2, skor = -1; for (let i = 0; i <= 12; i++) { const t = a + (z - a) * i / 12, p = Math.floor(t / m.detik * nilai.length), q = Math.min(nilai.length - 1, Math.floor((t + lama) / m.detik * nilai.length)); let s = Infinity; for (let j = p; j <= q; j++) s = Math.min(s, nilai[j]); s -= Math.abs(i - 6) * 0.02 * s; if (s > skor) { skor = s; baik = t; } } return bulat(baik);
}

// ---------- Menyusun ----------
// Berapa ketukan tiap potongan. Semua file dipakai; yang sedikit tampil lebih dari sekali, kecuali foto.
export function bagiKetuk(t, bahan, ketuk) {
  const n = bahan.length, paling = Math.max(n, Math.min(t.id === 'sebelum' ? n : 8, bahan.reduce((s, x) => s + (x.jenis === 'foto' ? 1 : Math.max(1, Math.min(4, Math.floor(x.pakai / (ketuk * 5))))), 0))), urut = []; for (let i = 0; i < paling; i++) urut.push(i % n); // video yang panjang boleh tampil lagi dengan bagian lain
  const isi = []; for (let i = 0, kali = new Map(); i < urut.length; i++) { const b = bahan[urut[i]], k = kali.get(urut[i]) || 0; if (k && b.jenis === 'foto') continue; kali.set(urut[i], k + 1); isi.push({ b, ke: k }); }
  let l = isi.map((x, i) => ({ ...x, n: i === isi.length - 1 ? t.tutup : t.pola[i % t.pola.length] })); const total = () => l.reduce((s, x) => s + x.n, 0) * ketuk;
  while (total() > MAKS_DETIK && l.some((x) => x.n > 1)) l = l.map((x) => ({ ...x, n: Math.max(1, Math.round(x.n / 2)) })); return l;
}
const gayaJudul = { liburan: { gaya: 'kotak', warna: 'kuning', besar: 1.35, pola: 'naik' }, jualan: { gaya: 'kotak', warna: 'kuning', besar: 1.3, pola: 'jatuh' }, sebelum: { gaya: 'tebal', warna: 'putih', besar: 1.1 }, kenangan: { gaya: 'elegan', warna: 'putih', besar: 1.35 }, hentak: { gaya: 'tebal', warna: 'hijau', besar: 1.5 }, ultah: { gaya: 'kotak', warna: 'merah', besar: 1.3, pola: 'naik' } };
// Isi editan yang baru. ketuk = { lama, awal }, nilai = Map id media -> nilai cuplikannya, stiker = media stikernya atau null. E sendiri tidak diubah.
export function susunTemplat(E, id, isian, { ketuk, nilai = new Map(), stiker = null, bunyi = false }) {
  const t = templatnya(id), W = { ...E }; pulih(W, foto(E)); const rentang = new Map(), urut = []; for (const k of W.utama) { const r = rentang.get(k.media); if (r) { r[0] = Math.min(r[0], k.dari); r[1] = Math.max(r[1], k.sampai); } else { rentang.set(k.media, [k.dari, k.sampai]); urut.push(k.media); } } // yang sudah dipotong pengguna tidak diambil bagian buangannya
  const bahan = urut.map((i) => E.media.find((m) => m.id === i)).filter(Boolean).map((m) => ({ m, jenis: m.jenis, rentang: m.jenis === 'foto' ? null : rentang.get(m.id), pakai: m.jenis === 'foto' ? LAMA_FOTO : rentang.get(m.id)[1] - rentang.get(m.id)[0] })).filter((b) => b.pakai >= 0.3); if (!bahan.length) return null;
  const l = bagiKetuk(t, bahan, ketuk.lama), kali = new Map(); l.forEach((x) => kali.set(x.b, (kali.get(x.b) || 0) + 1)); let no = 0, kini = 0, hitung = ketuk.awal > 0.05 ? ketuk.awal : 0;
  W.utama = l.map((x, i) => {
    const { m } = x.b, akhir = hitung + x.n * ketuk.lama; hitung = akhir; const mau = akhir - kini, k = { ...klipBaru(W, m), id: buatId() }, habis = x.b.rentang || [0, MAKS_FOTO]; let lama = Math.min(mau, habis[1] - habis[0]); // bahannya kependekan: diperlambat dulu, baru dipendekkan
    if (m.jenis === 'foto') { k.dari = 0; k.sampai = bulat(mau); k.kamera = t.foto[no++ % t.foto.length]; } else { k.laju = lama < mau - 0.002 ? jepit(Math.floor(lama / mau * 1000) / 1000, 0.5, 1) : 1; lama = Math.min(mau * k.laju, habis[1] - habis[0]); k.dari = jendela(m, lama, x.ke, kali.get(x.b), nilai.get(m.id), habis); k.sampai = bulat(k.dari + lama); k.besar = k.pas === 'isi' ? t.dekat[i % t.dekat.length] : 1; k.keras = bunyi ? 1 : 0; }
    k.filter = t.filter; k.sambung = i ? t.cara[(i - 1) % t.cara.length] : ''; kini = bulat(kini + lamaKlip(k)); return k;
  });
  W.teks = []; W.efek = []; W.atas = []; const pos = posisi(W), habis = lamaUtama(W), isi = (k) => String(isian?.[k] ?? '').replace(/\s+/g, ' ').trim().slice(0, 80), tulis = (teks, a, z, lain = {}) => (teks ? tambahTeks(W, bulat(a), teks, { lama: bulat(Math.max(0.5, Math.min(z, habis) - a)), ...(W.bentuk && { y: 0.8 }), ...gayaJudul[id], ...lain }) : null), y = (v) => (W.bentuk ? Math.min(0.84, v + 0.06) : v), efek = (e, a, lama, kuat = 2) => Object.assign(tambahEfek(W, e, bulat(a)), { lama: bulat(Math.min(lama, habis - a)), kuat }), akhir = pos.at(-1), ruas = (p, q) => [pos[Math.min(p, pos.length - 1)].mulai, pos[Math.min(q, pos.length - 1)].akhir];
  const buka = () => { let z = 0; for (const p of pos) { z = p.akhir; if (z >= 2) break; } return pos.length > 1 && z > akhir.mulai ? akhir.mulai : Math.min(z, 4.5); };
  if (id === 'sebelum') {
    const n = Math.max(1, Math.floor(bahan.length / 2)), batas = pos.find((p, i) => i && !bahan.slice(0, n).some((b) => b.m.id === p.k.media)) || akhir; tulis(isi('satu') || 'Sebelum', 0, batas.mulai, { y: 0.15, besar: 1.25, gaya: 'kotak', warna: 'merah' }); tulis(isi('dua') || 'Sesudah', batas.mulai, habis, { y: 0.15, besar: 1.25, gaya: 'kotak', warna: 'hijau' }); tulis(isi('judul'), 0, habis, { y: y(0.8) }); if (batas.mulai > 0.3) efek('hentak', batas.mulai, 1.2); efek('kilau', batas.mulai, habis - batas.mulai, 1);
  } else {
    tulis(isi('judul'), 0, buka(), { y: y(id === 'kenangan' ? 0.5 : id === 'jualan' ? 0.2 : 0.74) }); const mulaiTutup = habis - Math.min(akhir.lama, 4); if (pos.length > 1) tulis(isi('tutup'), mulaiTutup, habis, { y: y(id === 'kenangan' ? 0.5 : 0.74), ...(id === 'jualan' && { warna: 'hijau', besar: 1.2, pola: 'naik' }) });
    if (id === 'jualan') { const a = buka(), tengah = Math.max(a + 0.01, (a + mulaiTutup) / 2), dekat = pos.reduce((x, p) => (Math.abs(p.mulai - tengah) < Math.abs(x - tengah) ? p.mulai : x), a); if (mulaiTutup - a > 1) { const dua = isi('lebih') && isi('harga') && dekat - a > 0.8 && mulaiTutup - dekat > 0.8; if (isi('lebih')) tulis(isi('lebih'), a, dua ? dekat : mulaiTutup, { gaya: 'tebal', besar: 1.1, y: y(dua || !isi('harga') ? 0.76 : 0.6), pola: undefined }); if (isi('harga')) { tulis(isi('harga'), dua ? dekat : a, mulaiTutup, { gaya: 'sorot', besar: 1.7, warna: 'kuning', y: y(0.76), pola: undefined }); if (stiker) pasangStiker(W, stiker, dua ? dekat : a, { x: 0.8, y: 0.2, lama: bulat(mulaiTutup - (dua ? dekat : a)) }); } } }
    if (id === 'kenangan') efek('bokeh', 0, habis, 1); if (id === 'ultah') { efek('konfeti', 0, Math.min(6, habis)); if (habis > 12) efek('konfeti', mulaiTutup, habis - mulaiTutup); } if (id === 'hentak') for (const i of [0, 4, 8]) if (pos[i] && pos[i].lama > 0.5) efek('hentak', pos[i].mulai, pos[i].lama, 1); if (id === 'liburan') efek('cahaya', ...[0, Math.min(habis, ruas(0, 1)[1])], 1);
  }
  W.teks.forEach((x) => { if (x.pola === undefined) delete x.pola; }); return foto(W);
}
// Lagu pengguna yang sudah ada tetap dipakai dan ketukannya dicari; kalau belum ada, musik templatenya dipasang.
export async function pakaiTemplat(f, E, id, isian, { stiker = null, bunyi = false } = {}) {
  const t = templatnya(id), W = { ...E }, tolak = [], nilai = new Map(); pulih(W, foto(E)); await f.muat(); const sendiri = W.lagu.find((x) => x.media && x.keras > 0);
  W.lagu = sendiri ? [{ ...sendiri, mulai: 0, penuh: true }] : [{ id: W.lagu.find((x) => x.musik)?.id || buatId(), musik: t.musik, mulai: 0, lama: 30, dari: 0, keras: bunyi ? 0.35 : 0.8, penuh: true, redup: true }]; if (!bunyi && sendiri) W.lagu[0].keras = Math.max(0.7, sendiri.keras);
  for (const m of E.media) { const g = f.strip.get(m.id); if (g && m.jenis === 'video') nilai.set(m.id, nilaiCuplik(g, m.strip)); }
  let k = await ketukanEdit(f, { ...W, utama: W.utama }).catch(() => null); if (!k || k.kenapa) { tolak.push('Irama lagunya tidak cukup jelas, jadi potongannya kubuat rata tiap setengah detik.'); k = { lama: 0.5, awal: 0, tebak: true }; }
  // Panjang lagu ulang tahun menentukan temponya, jadi dihitung sampai panjang video dan temponya cocok.
  let baru = null, pas = k; for (let i = 0; i < (W.lagu[0].musik === 'ultah' ? 4 : 1); i++) { baru = susunTemplat(W, id, isian, { ketuk: pas, nilai, stiker, bunyi }); if (!baru) return null; const Z = { ...W }; pulih(Z, baru); const q = W.lagu[0].musik === 'ultah' ? await ketukanEdit(f, Z) : pas; if (q.kenapa || Math.abs(q.lama - pas.lama) < 0.002) break; pas = q; }
  while (pas.lama < 0.3) pas = { ...pas, lama: pas.lama * 2 }; const Z = { ...W }; pulih(Z, baru); return { baru, tolak, pas: k.tebak ? 0 : Math.max(0, Z.utama.length - 1), ketuk: pas.lama, templat: t.nama };
}

// ---------- Dari kalimat pengguna ----------
// "pakai template liburan judul Bromo 2027": { id, isian }. '' = templatenya belum disebut. null = bukan soal template.
const SEBUT = { liburan: /\b(liburan|travel\w*|jalan-jalan|wisata|piknik)\b/, jualan: /\b(jualan|dagang\w*|promo\w*|produk|barang|iklan)\b/, sebelum: /\b(before|after|sebelum|sesudah)\b/, kenangan: /\b(kenangan|nostalgia|memori|romantis|album)\b/, hentak: /\b(hentak\w*|cepat|gym|olahraga|motor|dance|tari\w*|hype)\b/, ultah: /\b(ultah|ulang ?tahun|birthday)\b/ };
export function mauTemplat(q) {
  const t = q.toLowerCase(); if (!/\b(template\w*|templat(?:nya)?|tema(?:nya)?)\b/.test(t) || /\?\s*$/.test(t) || /\b(jangan|tanpa|hapus|lepas)\b/.test(t)) return null;
  const judul = /\bjudul(?:nya)?\s+["“']?([^"”',.]{2,60})/i.exec(q)?.[1].trim(), harga = /\b(?:harga(?:nya)?\s+)((?:rp\.?\s?)?\d[\d.,]*(?:\s?(?:ribu|rb|juta|jt|k))?)/i.exec(q)?.[1]; return { id: Object.keys(SEBUT).find((k) => SEBUT[k].test(t.replace(/\bjudul.*$/, ''))) || Object.keys(SEBUT).find((k) => SEBUT[k].test(t)) || '', isian: { ...(judul && { judul }), ...(harga && { harga }) } };
}
export const kurangBahan = (E, id) => { const t = templatnya(id), n = new Set(E.utama.map((k) => k.media)).size; return n < (t?.min || 1) ? `Template ${t.nama} butuh paling sedikit ${t.min || 1} video atau foto.` : ''; };
