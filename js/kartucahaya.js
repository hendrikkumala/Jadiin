// Pilihan cahaya satu adegan di tahap Gambar. Aturannya di js/cahaya.js.
import { simpan } from './simpan.js';
import { CAHAYA, NAMA_CAHAYA, cahayaOtomatis, cahayaBasi, sahCahaya } from './cahaya.js';
import { el } from './ui.js';

const KET = { kota: 'Sinar bulan, lampu jalan kecil, dan pantulan di tanah.', kamar: 'Ruangan gelap dengan satu cahaya kecil, misalnya lampu meja atau layar HP.', alam: 'Sinar bulan, atau api kalau ada di ceritanya.', senja: 'Matahari rendah dari samping, bayangannya panjang.', siang: 'Terang, dengan arah cahaya dan bayangan yang jelas.', tegang: 'Satu cahaya kecil di wajah, sisanya gelap.', biasa: 'Tanpa pengaturan cahaya, rata seperti biasanya.' };

export function pilihCahaya(p, e, i, berubah = () => {}) {
  const a = e.cerita.adegan[i], oto = cahayaOtomatis(p, e)[i] || 'biasa', id = `cahaya-${i}`, ket = el('p', { class: 'petunjuk', id: `${id}-ket`, role: 'status' });
  const s = el('select', { id, 'aria-describedby': ket.id, onchange: () => { if (s.value) a.cahaya = s.value; else delete a.cahaya; simpan(p, e); isi(); berubah(); } }, el('option', { value: '' }, `Otomatis: ${NAMA_CAHAYA[oto]}`), CAHAYA.map(([v, n]) => el('option', { value: v }, n)));
  const isi = () => { const b = cahayaBasi(p, e, a); ket.textContent = `${KET[sahCahaya(a.cahaya) || oto]}${b === 'beda' ? ' Gambar ulang adegan ini supaya cahayanya ikut.' : b === 'lama' ? ' Gambar ini dibuat sebelum ada pilihan cahaya. Gambar ulang kalau mau memakainya.' : ''}`; };
  s.value = sahCahaya(a.cahaya); isi();
  return el('div', { class: 'cahayaku' }, el('div', { class: 'kameraklip' }, el('label', { for: id }, 'Cahaya'), s), ket);
}
