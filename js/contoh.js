// Contoh hasil untuk pengunjung baru: potongan pendek video yang benar-benar dibuat di app ini. Semua tokoh dan pemerannya karangan.
import { el, alat, tombol } from './ui.js';

// file = aset/film/<file>.mp4 dan .webp; ke = halaman templatenya; isi = isian di halaman Buat
export const CONTOH = [
  { file: 'contoh', judul: 'Bersin Gembul', jenis: 'Cerita anak', ket: 'Boneka 3D, tokohnya ikut bicara, bibirnya digerakkan AI.', isi: { jenis: 'anak', gaya: '3d', gerak: 'semi', ide: 'Gajah kecil yang bersinnya terlalu kencang, tapi hari ini bersinnya justru dibutuhkan orang sekampung' } },
  { file: 'contoh-edukasi', judul: 'Otakmu Lembur', jenis: 'Video edukasi', ket: 'Bahaya bergadang, diceritakan otaknya sendiri. Faktanya dicocokkan dengan sumber.', ke: '#/edukasi' },
  { file: 'contoh-iklan', judul: 'Kebun Pagi', jenis: 'Iklan produk', ket: 'Dari foto botol jadi iklan dengan air memercik. Satu label yang miring dirapikan sendiri.', ke: '#/iklan' },
  { file: 'contoh-momen', judul: 'Ulang tahun Kirana', jenis: 'Video momen', ket: 'Ucapan dari orang tua, digambar AI, lengkap dengan kartu penutup.', ke: '#/momen' },
  { file: 'contoh-aksi', judul: 'Pita Merah', jenis: 'Aksi romantis', ket: 'Film laga lintas zaman. Kedua pemerannya orang rekaan.', ke: '#/prewed' },
  { file: 'contoh-prewed', judul: 'Nadia dan Bima', jenis: 'Prewedding kartun', ket: 'Bertemu lagi di setiap kehidupan, sampai menikah.', ke: '#/prewed' },
];
let main = null; // video yang sedang diputar; hanya satu yang berbunyi
function kartu(c, pakai) {
  const kotak = el('div', { class: 'bingkaicontoh' }), awal = () => kotak.replaceChildren(el('button', { type: 'button', 'aria-label': `Putar contoh ${c.judul}`, onclick: putar }, el('img', { src: `aset/film/${c.file}.webp`, alt: '', loading: 'lazy' }), alat('putar')));
  function putar() {
    main?.();
    const v = el('video', { src: `aset/film/${c.file}.mp4`, poster: `aset/film/${c.file}.webp`, controls: true, playsinline: true, 'aria-label': `Video contoh ${c.judul}` });
    v.onended = () => { if (main === tutup) main = null; awal(); };
    const tutup = () => { v.pause(); awal(); };
    main = tutup; kotak.replaceChildren(v); v.play().catch(() => {});
  }
  awal();
  return el('figure', { class: 'contohku' }, kotak, el('figcaption', {}, el('small', {}, c.jenis), el('b', {}, c.judul), el('p', {}, c.ket), tombol('Buat seperti ini', () => { main?.(); main = null; pakai(c); }, 'biasa', { 'aria-label': `Buat seperti ${c.judul}` })));
}
export const barisContoh = (pakai) => el('div', { class: 'deretcontoh' }, el('h2', {}, 'Contoh hasilnya'), el('p', {}, 'Semuanya dibuat di Jadiin. Ketuk untuk memutar.'), el('div', { class: 'geserc', tabindex: '0', role: 'group', 'aria-label': 'Daftar contoh' }, CONTOH.map((c) => kartu(c, pakai))));
export function layarContoh(layar, pakai) {
  document.title = 'Contoh hasil - Jadiin';
  layar.replaceChildren(el('section', { class: 'contohsemua' }, el('header', {}, el('div', {}, el('a', { class: 'balik', href: '#/' }, 'Kembali'), el('h1', {}, 'Contoh hasil'), el('p', {}, 'Semuanya dibuat di Jadiin. Tokoh dan pemerannya karangan.'))), el('div', { class: 'gridcontoh' }, CONTOH.map((c) => kartu(c, pakai)))));
}
