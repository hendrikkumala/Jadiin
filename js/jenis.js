// Menu Jenis: sama di halaman Buat dan di halaman tiap template, jadi pengguna selalu bisa pindah.
import { JENIS, TEMPLAT } from './penulis.js';
import { el } from './ui.js';

// ubah(v) dipanggil untuk jenis cerita biasa. Template langsung membuka halamannya sendiri.
export function menuJenis(nilai, ubah) {
  const o = ([v, n]) => el('option', { value: v }, n), s = el('select', { id: 'jenis' }, el('optgroup', { label: 'Cerita' }, JENIS.map(o)), [...new Set(TEMPLAT.map((t) => t[2]))].map((g) => el('optgroup', { label: g }, TEMPLAT.filter((t) => t[2] === g).map(o))));
  s.value = nilai;
  s.onchange = () => { const v = s.value; if (v === nilai) return; if (TEMPLAT.some(([t]) => t === v)) { s.value = nilai; location.hash = `#/${v}`; } else ubah(v); };
  return el('label', {}, 'Jenis', s);
}
