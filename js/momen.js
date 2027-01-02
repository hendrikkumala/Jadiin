// Template Ucapan & momen: ulang tahun, anniversary, Lebaran, Imlek, Tahun Baru, Natal, kenang-kenangan, dan Custom. Penulisnya di js/naskahmomen.js, layarnya di js/layarmomen.js.
// Proyek: p.templat = 'momen', p.album = true kalau gambarnya foto milik pengguna.
// Episode: e.momen = { jenis, untuk, dari, angka, tahun, acara, cerita, ciri, nada, musik, hias, besar, kecil, album, foto: [{ id, ket }] }. Tidak ada tahap Ide; album juga tanpa tahap Karakter dan Gambar.
//   cerita = "Maunya seperti apa?" (js/mau.js), mengalahkan arahan acaranya. musik, hias = pilihan pengguna atau bawaan acara; hias '' = tanpa hiasan.
//   jenis 'temu' dan 'kisah' = Prewedding "Kisah kalian bertemu" dan Custom (p.templat = 'prewedding', js/layarprewed.js): untuk = nama keduanya, tanggal = tanggal menikah.
//   ikut = { hias, musik } yang true berarti dipilihkan Penulis mengikuti ceritanya. besar, kecil = tulisan kartu dari pengguna, kosong = ditulis Penulis.
// Foto album tampil apa adanya dan TIDAK PERNAH dikirim ke AI: Penulis hanya menerima keterangan yang ditulis pengguna.
import { prewed, tanggalTeks } from './zaman.js';
import { iklan } from './iklan.js';
import { edukasi } from './edukasi.js';
import { ulasan } from './ulas.js';
import { larangan } from './mau.js';

// [id, nama, icon, jenis cerita, musik, hiasan kartu, ajakan]. Isinya hanya bawaan: semuanya bisa diubah pengguna atau idenya.
export const MOMEN = [
  ['ultah', 'Ulang tahun', 'kado', 'lucu', 'ultah', 'konfeti', 'Anak, orang tua, atau teman'],
  ['anniv', 'Anniversary', 'cincin', 'romantis', 'romantis', 'kelopak', 'Perjalanan kalian berdua'],
  ['lebaran', 'Lebaran', 'lentera', 'inspiratif', 'hangat', 'kilau', 'Maaf lahir batin sekeluarga'],
  ['imlek', 'Imlek', 'lampion', 'inspiratif', 'imlek', 'lampion', 'Shio dan tahunnya otomatis'],
  ['tahunbaru', 'Tahun Baru', 'percik', 'inspiratif', 'energik', 'kembangapi', 'Untuk keluarga atau pelanggan'],
  ['natal', 'Natal', 'pohon', 'inspiratif', 'natal', 'salju', 'Damai dan hangat sekeluarga'],
  ['kenangan', 'Kenang-kenangan', 'bingkai', 'inspiratif', 'hangat', 'bokeh', 'Keluarga, liburan, perpisahan'],
  ['bebas', 'Custom', 'pensil', 'inspiratif', 'hangat', '', 'Acara dan isinya kamu yang tentukan'],
  ['temu', 'Kisah kalian bertemu', 'cincin', 'romantis', 'hangat', 'kelopak', ''], ['kisah', 'Kisah bebas', 'pensil', 'romantis', 'romantis', 'kilau', ''], // dipilih di formulir Prewedding
  ['ucapan', 'Ucapan lain', 'percik', 'inspiratif', 'ceria', 'konfeti', ''], // dari sebelum ada Custom, proyeknya tetap bisa dibuka
];
const LAMA = ['ucapan'], PASANGAN = ['temu', 'kisah'];
// Acara ulang tahun mendapat lagu ulang tahun, termasuk Custom yang menyebutnya (misalnya ulang tahun toko).
export const rayaUltah = (m) => m?.jenis === 'ultah' || ['bebas', 'ucapan'].includes(m?.jenis) && /\b(ulang tahun(?! pernikahan)|ultah|birthday)\b/i.test(`${m.acara || ''} ${m.cerita || ''}`);
export const berdua = (m) => PASANGAN.includes(m?.jenis);
export const PILIHAN_MOMEN = MOMEN.filter(([id]) => ![...LAMA, ...PASANGAN].includes(id));
export const NADA = [['haru', 'Hangat', 'hangat dan tulus, menyentuh tanpa cengeng'], ['lucu', 'Lucu', 'lucu dan akrab, seperti bercanda dengan orang tersayang, tanpa menyindir'], ['puitis', 'Puitis', 'puitis tapi sederhana, kalimatnya pendek dan indah']];
export const ACARA = ['Wisuda', 'Kelahiran', 'Pernikahan', 'Pindah rumah', 'Hari Ibu', 'Hari Ayah', 'Hari Guru', 'Buka toko', 'Nyepi', 'Waisak', 'Diwali', 'Pensiun', 'Lekas sembuh', 'Terima kasih pelanggan'];
export const BATAS_FOTO = [3, 12];
export const momenOf = (id) => MOMEN.find(([m]) => m === id) || MOMEN[0];
export const momen = (e) => !!e?.momen, album = (e) => e?.momen?.album === true || e?.ulas?.album === true;
export const tanpaIde = (e) => prewed(e) || momen(e) || iklan(e) || edukasi(e) || ulasan(e); // isinya dari formulir, jadi tidak lewat tahap Ide
// Isi album: { id, ket, video: { id, detik, mulai, bunyi } }. Yang punya video tampil sebagai video; id-nya potongan gambar dari video itu.
export const berkasFoto = (l) => l.flatMap((f) => [f.id, f.video?.id]).filter(Boolean);
export const fotoAlbum = (e) => (!album(e) ? [] : e.ulas ? e.ulas.benda.flatMap((b) => b.foto) : berkasFoto(e.momen.foto));

// ---------- Tahun dan shio, dihitung app supaya AI tidak salah ----------
const SHIO = ['Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular', 'Kuda', 'Kambing', 'Monyet', 'Ayam', 'Anjing', 'Babi'];
const TGL_IMLEK = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28', 2037: '02-15', 2038: '02-04', 2039: '01-24', 2040: '02-12' };
export const shio = (tahun) => SHIO[(((Number(tahun) - 4) % 12) + 12) % 12];
export const tglImlek = (tahun) => (TGL_IMLEK[tahun] ? new Date(`${tahun}-${TGL_IMLEK[tahun]}T00:00`) : null);
export const bertahun = (jenis) => jenis === 'imlek' || jenis === 'tahunbaru';
// Yang paling dekat: Imlek masih dirayakan sampai Cap Go Meh, Tahun Baru masih wajar diucapkan sepanjang Januari.
export function tahunMomen(jenis, kini = new Date()) {
  const y = kini.getFullYear();
  if (jenis === 'tahunbaru') return kini.getMonth() ? y + 1 : y;
  const t = tglImlek(y);
  return t && kini > t.getTime() + 15 * 864e5 || !t && kini.getMonth() > 1 ? y + 1 : y;
}
const tgl = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
export const labelTahun = (jenis, y) => (jenis === 'imlek' ? `${tglImlek(y) ? tgl(tglImlek(y)) : y}, tahun ${shio(y)}` : String(y));
// Shio yang disebut di tulisan tapi bukan tahun ini atau tahun sebelumnya.
export function salahTahun(m, t) {
  if (!bertahun(m.jenis) || !m.tahun) return '';
  const y = Number(m.tahun), boleh = [y - 1, y], asing = [...t.matchAll(/\b(20\d\d)\b/g)].map(([, x]) => x).filter((x) => !boleh.includes(Number(x)) && !`${m.cerita} ${m.besar || ''} ${m.kecil || ''}`.includes(x));
  const s = m.jenis === 'imlek' ? [...t.matchAll(new RegExp(`\\b(?:tahun|shio)\\s+(?:shio\\s+|si\\s+)?(${SHIO.join('|')}|Harimau)\\b`, 'gi'))].map(([, x]) => x).filter((x) => !boleh.some((b) => shio(b).toLowerCase() === (x.toLowerCase() === 'harimau' ? 'macan' : x.toLowerCase()))) : [];
  return s.length ? `shionya salah (${s[0]}): ${y} adalah tahun ${shio(y)}, sebelumnya ${shio(y - 1)}` : asing.length ? `tahunnya salah (${asing[0]}), seharusnya ${y}` : '';
}

const besar = (t) => t.charAt(0).toUpperCase() + t.slice(1), gabung = (...l) => l.filter(Boolean).join(', ');
export function namaMomen(m) {
  const nama = { ultah: 'Ulang tahun', anniv: 'Anniversary', lebaran: 'Lebaran', kenangan: 'Kenangan', imlek: `Imlek ${m.tahun || ''}`.trim(), tahunbaru: `Tahun Baru ${m.tahun || ''}`.trim(), natal: 'Natal', temu: 'Kisah', kisah: 'Prewedding', bebas: besar(m.acara || 'Ucapan'), ucapan: besar(m.acara || 'Ucapan') }[m.jenis];
  return `${nama} ${bertahun(m.jenis) ? 'untuk ' : ''}${m.untuk}`.trim().slice(0, 60);
}
// Tulisan di kartu ucapan: dari pengguna, dari Penulis (usul), atau bawaan acaranya. Pengguna bisa mengubahnya lagi di tahap Video.
export function salamMomen(m, usul = {}) {
  const dari = m.dari ? `dari ${m.dari}` : '', n = m.angka, umum = /^selamat|^lekas|^turut|^terima/i.test(m.acara || '') ? `${besar(m.acara)}, ${m.untuk}` : m.acara ? `Selamat ${m.acara}, ${m.untuk}` : `Untuk ${m.untuk}`;
  const [atas, bawah] = {
    ultah: [`Selamat ulang tahun, ${m.untuk}`, gabung(n && `yang ke-${n}`, dari)],
    anniv: [`Selamat hari jadi, ${m.untuk}`, gabung(n && `${n} tahun bersama`, dari)],
    lebaran: ['Selamat Idul Fitri', gabung('mohon maaf lahir dan batin', dari)],
    imlek: [`Selamat Imlek ${m.tahun || ''}`.trim(), gabung(m.tahun ? `selamat datang tahun ${shio(m.tahun)}` : `untuk ${m.untuk}`, dari)],
    tahunbaru: [`Selamat Tahun Baru ${m.tahun || ''}`.trim(), gabung(`untuk ${m.untuk}`, dari)],
    natal: ['Selamat Natal', gabung(`untuk ${m.untuk}`, dari)],
    kenangan: [`Untuk ${m.untuk}`, gabung('terima kasih untuk semua kenangannya', dari)],
    temu: [m.untuk, tanggalTeks(m.tanggal) || 'kami akan menikah'], kisah: [m.untuk, tanggalTeks(m.tanggal) || 'kami akan menikah'],
    bebas: [umum, dari], ucapan: [umum, dari],
  }[m.jenis];
  const pas = (t, maks) => { const x = String(t || '').trim().replace(/\s+/g, ' '); return x.length <= maks && !salahTahun(m, x) && !larangan(m.cerita).id?.test(x) ? x : ''; }; // kepanjangan atau salah tahun = bawaannya yang dipakai
  // Nama dan tanggal pasangannya ditulis app, bukan AI. Kalau Penulis membuat kalimat penutup, namanya pindah ke baris kecil.
  if (berdua(m)) { const b = m.besar || pas(usul.besar, 60); return { besar: b || atas.slice(0, 60), kecil: m.kecil || (b && !b.includes(m.untuk) ? gabung(m.untuk, tanggalTeks(m.tanggal)).slice(0, 80) : besar(bawah)), hias: hiasanMomen(m, usul.hias) }; }
  return { besar: m.besar || pas(usul.besar, 60) || atas.slice(0, 60), kecil: m.kecil || pas(usul.kecil, 80) || besar(bawah).slice(0, 80), hias: hiasanMomen(m, usul.hias) };
}
export const HIAS = ['konfeti', 'kelopak', 'kilau', 'bokeh', 'lampion', 'kembangapi', 'salju'];
// Yang dilarang pengguna tidak pernah dipakai, walau itu bawaan acaranya.
export function hiasanMomen(m, usul) {
  const { hias: larang } = larangan(m.cerita), bawaan = m.hias ?? momenOf(m.jenis)[5], h = m.ikut?.hias && (usul === '' || HIAS.includes(usul)) ? usul : bawaan;
  return !h || !larang.includes(h) ? h : ['bokeh', 'kilau', 'kelopak'].find((x) => !larang.includes(x)) || '';
}
