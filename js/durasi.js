// Durasi video: satu tempat untuk semua formulir, Penulis, dan perkiraan biaya.
// Proyek menyimpan p.durasi sebagai teks detiknya ('45', '37'); iklan menyimpan e.iklan.lama sebagai angka.
import { el } from './ui.js';

export const PILIHAN_DURASI = ['15', '30', '45', '60', '90'], DETIK_MIN = 10, DETIK_MAKS = 90;
export const durasiSah = (d) => /^\d{2}$/.test(String(d)) && Number(d) >= DETIK_MIN && Number(d) <= DETIK_MAKS;

// Diukur dari video asli (1 Jan 2027, suara gratis): 2 kata per detik, jeda 0,9 detik per adegan, dan 1 detik di akhir.
const KATA_PER_DETIK = 2, JEDA = 0.9, EKOR = 1;
// Jumlah adegan dan kata supaya videonya benar-benar selama itu. Paling sedikit 3 adegan: pembuka, isi, dan akhirnya.
export function ukuranDurasi(d) {
  const n = durasiSah(d) ? Number(d) : 45, adegan = Math.max(3, Math.round(1 + n / 7.5));
  return { adegan, kata: Math.round((n - EKOR - JEDA * adegan) * KATA_PER_DETIK) };
}
export const detikAdegan = (kata) => kata / KATA_PER_DETIK + JEDA;
export const detikNaskah = (kata, adegan) => Math.round(kata / KATA_PER_DETIK + JEDA * adegan + EKOR);
// Iklan dipotong lebih cepat dan kata-katanya lebih sedikit. 15 dan 30 detik memakai ukuran yang sudah dites asli.
export function ukuranIklanDetik(d) {
  const n = durasiSah(d) ? Number(d) : 30;
  return { adegan: n < 30 ? Math.max(3, Math.round(n / 3.75)) : Math.round(2 + n / 5), kata: Math.round(n * 1.6) };
}

// Kolom formulir: pilihan siap pakai, dan Custom yang membuka kotak angka di sebelahnya.
export function kolomDurasi({ id, judul = 'Durasi', nilai, ubah, pilihan = PILIHAN_DURASI }) {
  let sah = durasiSah(nilai) ? String(nilai) : '45';
  const isi = el('input', { id: `${id}-detik`, type: 'number', inputmode: 'numeric', min: DETIK_MIN, max: DETIK_MAKS, step: 1, autocomplete: 'off', value: sah,
    oninput: () => { if (durasiSah(isi.value)) { sah = isi.value; ubah(sah); } },
    onchange: () => { const n = Math.round(Number(isi.value)); if (isi.value.trim() && Number.isFinite(n)) sah = String(Math.min(DETIK_MAKS, Math.max(DETIK_MIN, n))); isi.value = sah; ubah(sah); } });
  const kotak = el('label', { class: 'detiksendiri' }, `Detik (${DETIK_MIN}–${DETIK_MAKS})`, isi);
  const s = el('select', { id, onchange: () => { if (s.value === 'sendiri') { isi.value = sah; s.closest('label').after(kotak); isi.focus({ preventScroll: true }); isi.select(); return; } kotak.remove(); sah = s.value; ubah(sah); } }, pilihan.map((d) => el('option', { value: d }, `${d} detik`)), el('option', { value: 'sendiri' }, 'Custom'));
  const bebas = !pilihan.includes(sah); s.value = bebas ? 'sendiri' : sah;
  return [el('label', {}, judul, s), bebas ? kotak : null];
}
