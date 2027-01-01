// Template Review & banding: data, kerangka adegan, penjaga kejujuran, dan perintah gambarnya. Penulisnya di js/naskahulas.js, isiannya di js/layarulas.js, gambarnya di film di js/filmulas.js.
// Proyek: p.templat = 'ulasan', p.album = true kalau gambarnya foto milik pengguna: tampil apa adanya dan tidak pernah dikirim ke AI.
// Episode: e.ulas = { bentuk, topik, mau, benda: [{ nama, suka, kurang, foto: [id] }], poin, nilai, pemenang, data, asal, album }
//   suka dan kurang = catatan pengguna. nilai = '' atau 1 sampai 10 dari pengguna. pemenang: '' = dihitung dari poinnya, '0' atau '1' = pilihan pengguna, 'seri' = tergantung kebutuhan.
// Naskah: cerita.rupa = [ciri_en tiap benda]. adegan.ulas = { jenis, benda: [nomor], judul, isi: [teks, teks], sisi: [en, en], menang }. Dua benda = layar terbagi dua. menang: 0 = seri, 1 atau 2.
// Penutup: cerita.salam = { ulas: true, besar, kecil }. Skor dan daftarnya dihitung dari adegannya, jadi selalu cocok dengan videonya.
import { BINGKAI, datar } from './bentuk.js';
import { angkaAsing, janjiEdu } from './edukasi.js';

// [id, nama, icon, ajakan]
export const BENTUK_ULAS = [
  ['review', 'Review', 'bintang', 'Kelebihan, kekurangan, kesimpulan'],
  ['banding', 'A lawan B', 'timbangan', 'Layar terbagi dua, dibandingkan per poin'],
  ['peringkat', 'Peringkat', 'piala', '3 atau 5 terbaik, naik ke nomor satu'],
  ['bebas', 'Custom', 'pensil', 'Bentuknya kamu yang tentukan'],
];
// [id, nama untuk pengguna, arti untuk Penulis, panjang judul, panjang isi]
export const JENIS_ULAS = [
  ['buka', 'Pembuka', 'pembuka yang bikin penasaran, langsung ke pertanyaannya, belum menyebut hasilnya', 0, 0],
  ['plus', 'Kelebihan', 'SATU kelebihan', 30, 0], ['minus', 'Kekurangan', 'SATU kekurangan, jujur tapi tidak menjelekkan', 30, 0], ['info', 'Keterangan', 'satu hal penting tentang yang dibahas', 30, 0],
  ['poin', 'Perbandingan', 'membandingkan keduanya di SATU poin', 24, 28], ['urut', 'Peringkat', 'satu peserta peringkat dan alasan ia ada di posisi itu', 44, 0],
  ['simpul', 'Kesimpulan', 'kesimpulan yang adil: cocok untuk siapa', 0, 30],
];
export const MAKS_BENDA = 5, MAKS_FOTO_ULAS = 3, MAKS_DATA = 4000;
export const ulasan = (e) => !!e?.ulas;
export const bentukUlas = (id) => BENTUK_ULAS.find(([b]) => b === id) || BENTUK_ULAS[0];
export const jenisUlas = (id) => JENIS_ULAS.find(([j]) => j === id) || JENIS_ULAS[3];
const teks = (v) => String(v ?? '').trim(), besarkan = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const namaUlas = (m) => (m.bentuk === 'banding' ? `${m.benda[0].nama} atau ${m.benda[1].nama}` : m.bentuk === 'review' ? `Review ${m.benda[0].nama}` : besarkan(teks(m.topik))).slice(0, 60);
export const duaSisi = (a) => a?.ulas?.benda.length === 2;
// Perbandingan: teks yang diucapkan turun sedikit, supaya tidak menutupi wajah di sisi bawah.
export const teksRendah = (a) => duaSisi(a) && a.ulas.jenis !== 'buka';

// Susunan adegannya dihitung app, jadi videonya tidak pernah kehilangan kekurangan atau kesimpulannya. null = Penulis yang menyusun (Custom).
export function kerangka(m, n) {
  const satu = (jenis, ...benda) => ({ jenis, benda }), ulang = (k, f) => Array.from({ length: Math.max(0, k) }, (_, i) => f(i));
  if (m.bentuk === 'peringkat') return ulang(m.benda.length, (i) => satu('urut', m.benda.length - 1 - i));
  if (m.bentuk === 'banding') return [...(n > 3 ? [satu('buka', 0, 1)] : []), ...ulang(n > 3 ? n - 2 : n - 1, () => satu('poin', 0, 1)), satu('simpul', 0, 1)];
  if (m.bentuk !== 'review') return null;
  const { suka, kurang } = m.benda[0], isi = n > 3 ? n - 2 : n - 1, minus = !teks(kurang) ? 0 : !teks(suka) ? isi : Math.max(1, Math.round(isi / 3));
  return [...(n > 3 ? [satu('buka', 0)] : []), ...ulang(isi - minus, () => satu(teks(suka) ? 'plus' : 'info', 0)), ...ulang(minus, () => satu('minus', 0)), satu('simpul', 0)];
}

// ---------- Hasil, dihitung dari adegannya ----------
export function hasilBanding(e) {
  const l = e.cerita.adegan.filter((a) => a.ulas?.jenis === 'poin' && duaSisi(a)), skor = [1, 2].map((k) => l.filter((a) => a.ulas.menang === k).length), v = e.ulas.pemenang;
  return { skor, menang: v === '0' ? 1 : v === '1' ? 2 : v === 'seri' || skor[0] === skor[1] ? 0 : skor[0] > skor[1] ? 1 : 2 };
}
// Baris kartu penutup: [tanda, tulisan, keterangan di kanan].
export function barisUlas(e) {
  const m = e.ulas, nama = (k) => m.benda[k]?.nama || '', l = e.cerita.adegan.filter((a) => a.ulas);
  if (m.bentuk === 'peringkat') return m.benda.map((b, i) => [String(i + 1), b.nama, '']);
  if (m.bentuk === 'banding') return l.filter((a) => a.ulas.jenis === 'poin' && a.ulas.judul).map((a) => ['', a.ulas.judul, a.ulas.menang ? nama(a.ulas.benda[a.ulas.menang - 1]) : 'Seri']);
  return l.filter((a) => ['plus', 'minus', 'info', 'poin', 'urut'].includes(a.ulas.jenis) && a.ulas.judul).map((a) => [a.ulas.jenis === 'plus' ? '+' : a.ulas.jenis === 'minus' ? '-' : '', a.ulas.judul, a.ulas.jenis === 'poin' && a.ulas.menang ? nama(a.ulas.benda[a.ulas.menang - 1]) : '']).slice(0, 6);
}

// ---------- Penjaga kejujuran ----------
// Semua yang ditulis pengguna. Hanya dari sini angka, harga, dan pengalaman boleh diambil.
export const catatanUlas = (m) => [m.topik, m.mau, m.poin, m.data, m.nilai && `nilai ${m.nilai} dari 10`, ...m.benda.flatMap((b) => [b.nama, b.suka, b.kurang])].filter(Boolean).join('\n');
// "Sudah kupakai tiga bulan": pengalaman yang hanya boleh ditulis kalau pengguna yang menceritakannya.
const PAKAI = '(?:pakai|pake|coba|cobain|tes|uji|beli|rasakan|rasain|kunjungi|datangi|minum|makan|tonton|nonton|cicip|cicipi)';
const ALAMI = new RegExp(`(?<!\\p{L})(?:(?:aku|saya|gue|gua|kami)(?!\\p{L})[^.!?]{0,24}?(?<!\\p{L})(?:me|men|mem)?${PAKAI}(?!\\p{L})|ku${PAKAI}(?!\\p{L})|(?:setelah|sesudah|selama|sejak)\\s+(?:\\p{L}+\\s+){0,3}?(?:pemakaian|dipakai|dicoba|kupakai|kucoba))`, 'iu');
export const pengalaman = (t) => ALAMI.exec(t)?.[0] || '';
// "Belum ada catatannya" bukan urusan penonton. Tes asli 1 Januari 2027: Penulis mengatakannya di video saat satu sisi tidak punya catatan.
const HAMPA = /(?<!\p{L})(?:(?:belum|tidak|tak|nggak|gak|kurang)\s+(?:ada\s+|cukup\s+|punya\s+)?(?:catatan|data|info|informasi)|(?:catatan|data|info|informasi)(?:nya)?\s+(?:(?!yang)\p{L}+\s+){0,4}?(?:belum|tidak|tak|nggak|gak|kurang)(?!\p{L})|(?:belum|tidak|tak|nggak|gak)\s+(?:bisa|dapat)\s+(?:di)?banding)/iu;
export const hampa = (t) => HAMPA.exec(t)?.[0] || '';
const diLayar = (a) => [a.narasi, a.ulas?.judul, ...(a.ulas?.isi || [])].filter(Boolean).join(' ');
// Yang mencurigakan di satu adegan atau di kartu penutup: [pesan].
const NOMOR = /(?<!\p{L})(?:nomor|posisi|peringkat|urutan|juara)\s+(?:ke\s*-?\s*)?(?:[1-5]|satu|dua|tiga|empat|lima)(?![\p{L}\p{N}])/giu; // "nomor empat" bukan data
export function ragu(m, t) {
  const sumber = catatanUlas(m), asing = angkaAsing(t.replace(NOMOR, ' '), `${sumber}\n${m.benda.length}`), p = pengalaman(t), b = janjiEdu(t), h = hampa(t);
  return [asing.length && `angka ${asing.filter((n) => !asing.some((x) => x === n * 1e3 || x === n * 1e6)).map((n) => n.toLocaleString('id-ID')).join(' dan ')} tidak ada di catatanmu`, p && !pengalaman(sumber) && `"${p}" menceritakan pengalaman yang tidak kamu tulis`, b.length && `ada janji ${b.join(', ')}`, h && `"${h}" membicarakan catatanmu ke penonton`].filter(Boolean);
}
// [[nomor adegan, atau -1 untuk kartu penutup, pesan]]. Dihitung ulang tiap kali, jadi ikut berubah saat kalimatnya diedit.
export const raguUlas = (e) => [...e.cerita.adegan.map((a, i) => [i, ragu(e.ulas, diLayar(a))]), [-1, ragu(e.ulas, `${e.cerita.salam?.besar || ''} ${e.cerita.salam?.kecil || ''}`)]].filter(([, l]) => l.length).map(([i, l]) => [i, l.join('; ')]);

// ---------- Perintah gambar ----------
// Hasil tes 1 Januari 2027: satu gambar berisi dua sisi selalu terbelah tepat di tengah, jadi satu adegan cukup satu gambar.
const bersih = (t) => String(t || '').replace(/<<<|>>>/g, '').trim().replace(/[.\s]+$/, '');
export function perintahUlas(p, e, a, rasa, { koreksi = '', catatan = '' } = {}) {
  const u = a.ulas, lebar = datar(p), rupa = (n) => bersih(e.cerita.rupa?.[u.benda[n]]), sisi = (n) => [rupa(n), bersih(u.sisi?.[n])].filter(Boolean).join('. '), gaya = p.gaya === 'nyata' ? 'photorealistic photo, natural light, 50mm lens, true-to-life colors' : rasa;
  const jaga = `Any person is a fictional, clearly grown Indonesian adult with a natural face, unless the scene says otherwise. Plain unbranded objects. No text, letters, numbers, labels, logos, arrows, check marks or icons anywhere, no border around the picture.${koreksi}${catatan}`;
  if (duaSisi(a)) return `${BINGKAI(p)} split-screen comparison picture made of exactly two separate pictures ${lebar ? 'side by side with a perfectly straight vertical cut' : 'stacked with a perfectly straight horizontal cut'} in the exact middle of the frame. ${lebar ? 'LEFT' : 'TOP'} HALF: ${sisi(0)}. ${lebar ? 'RIGHT' : 'BOTTOM'} HALF: ${sisi(1)}. Place and time: ${bersih(a.latar_en)}. Each half is its own complete scene with its own background, the subject large and centered inside its half, nothing crosses the middle cut, and the two subjects never appear together in one half. Style: ${gaya}. ${jaga}`;
  return `${BINGKAI(p)} full-frame picture. Place and time: ${bersih(a.latar_en)}. Subject: ${sisi(0)}. The subject is large, sharp and easy to recognise, placed a little below the middle, with calm uncluttered space in the top quarter of the frame. Style: ${gaya}. One single picture that fills the whole frame edge to edge. ${jaga}`;
}
