// Poster jenis video di halaman depan. Menambah template: tambah barisnya di sini, lalu buat halaman isiannya.
import { awalIklan } from './layariklan.js';
import { awalEdukasi } from './layaredukasi.js';
import { awalMomen } from './layarmomen.js';
import { awalUlas } from './layarulas.js';
import { awalPrewed } from './layarprewed.js';
import { el } from './ui.js';

// [id, nama, gambar di aset/film, isian awal]. Template yang punya isian awal melanjutkannya di halamannya sendiri (#/<id>).
export const POSTER = [
  ['', 'Cerita', 'contoh', null],
  ['momen', 'Ucapan & momen', 'contoh-momen', awalMomen],
  ['ulas', 'Review & banding', 'contoh-ulasan', awalUlas],
  ['edukasi', 'Edukasi & sejarah', 'contoh-edukasi', awalEdukasi],
  ['iklan', 'Iklan produk', 'contoh-iklan', awalIklan],
  ['prewed', 'Prewedding', 'contoh-prewed', awalPrewed],
  ['ppt', 'Presentasi', 'contoh-ppt', () => ({ teks: 'Buka Presentasi', isi: [el('p', {}, 'Punya PowerPoint atau PDF? Slidenya jadi video: tampil apa adanya, pindah ke latar bergerak, atau dibawakan tokoh 3D. Bisa tanpa AI, jadi gratis.')] })],
  ['edit', 'Edit video', 'contoh-edit', () => ({ teks: 'Buka Edit video', isi: [el('p', {}, 'Punya video sendiri? Gabungkan jadi satu, lalu tambahkan lagu, teks, dan efek. Kerjakan sendiri, atau tulis maumu ke Produser. Filenya tetap di perangkatmu.')] })],
];
export const posterOf = (id) => POSTER.find(([v]) => v === id) || POSTER[0];
export function barisPoster(kini, pilih) {
  const b = el('div', { class: 'poster', role: 'group', 'aria-label': 'Jenis video' }, POSTER.map(([v, nama, gambar]) => el('button', { type: 'button', 'data-v': v || 'cerita', 'aria-pressed': String(v === kini), onclick: () => { if (v !== kini) pilih(v); } }, el('img', { src: `aset/film/${gambar}.webp`, alt: '', width: 540, height: 960 }), el('b', {}, nama))));
  return b;
}
