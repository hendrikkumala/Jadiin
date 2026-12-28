// Tampilan pilihan gerakan dan video per adegan. Aturannya di js/gerak.js.
import { simpan } from './simpan.js';
import { GERAK, modeGerak, aturGerak, jadiVideo, tandai, adeganVideo, perluRencana, adaRencana, lamaVideo, perintahVideo, ukurVideo } from './gerak.js';
import { susunGerak } from './penulis.js';
import { simpanBerkas, hapusFoto, gambarFoto, unduhFoto } from './foto.js';
import { el, tombol, tanyaDulu } from './ui.js';

let app = null; // { jalankan, gambarUlang, galat }
export const pasangKlip = (x) => { app = x; };
const gagal = (message) => Object.assign(new Error(message), { kind: 'simpan' });

export function pilihGerak(p, e, k) {
  const kini = modeGerak(p, e);
  return el('fieldset', { class: 'pilihgerak', disabled: !!k }, el('legend', {}, 'Gerakan'),
    el('div', { class: 'segmen' }, GERAK.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'gerak', value: v, checked: v === kini, onchange: () => { aturGerak(p, e, v); simpan(p, e); app.gambarUlang(); document.querySelector('.pilihgerak :checked')?.focus({ preventScroll: true }); } }), el('span', {}, n)))),
    el('p', {}, GERAK.find(([v]) => v === kini)[2]));
}
export const susun = (p, e) => app.jalankan(p, e, 'naskah', 'Penulis menyusun gerakan tiap adegan', (o) => susunGerak(p, e, o), new Set(['g']), 'penulis');
// Di tahap Gambar: menandai adegan mana yang jadi video.
export function tandaVideo(p, e, a, k) {
  const m = modeGerak(p, e), ya = jadiVideo(p, e, a);
  if (m === 'gambar' || k) return null;
  return el('div', { class: 'tandavideo' },
    m === 'semi' ? el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: ya, onchange: (x) => { tandai(p, e, a, x.target.checked); simpan(p, e); app.gambarUlang(); document.querySelector('.tandavideo input')?.focus({ preventScroll: true }); } }), el('span', {}), 'Jadikan video') : null,
    ya && a.foto && !a.awal && !a.video ? el('p', { class: 'k1' }, 'Gambar ini belum dibuat untuk video. Gambar ulang supaya dimulai dari momen sebelum aksinya.') : null);
}

function masukkan(p, e, a) {
  const f = el('input', { type: 'file', accept: 'video/*' });
  f.onchange = async () => {
    const blob = f.files[0];
    if (!blob) return;
    app.galat.delete(e.id);
    try {
      const { detik } = await ukurVideo(blob), lama = a.video, id = await simpanBerkas(blob), dulu = e.videoOk;
      a.video = { id, detik, foto: a.foto }; e.videoOk = 0;
      if (!simpan(p, e)) { a.video = lama; e.videoOk = dulu; hapusFoto([id]); throw gagal('Penyimpanan browser penuh, jadi videonya belum tersimpan.'); }
      hapusFoto([lama?.id]);
    } catch (x) { app.galat.set(e.id, { teks: x.kind ? x.message : 'Videonya gagal dimasukkan. Coba lagi.' }); }
    app.gambarUlang();
  };
  f.click();
}
function satu(p, e, a) {
  const i = e.cerita.adegan.indexOf(a), { pilih } = lamaVideo(a), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await navigator.clipboard.writeText(perintahVideo(p, e, a)); pesan.textContent = `Perintah adegan ${i + 1} tersalin.`; } catch { pesan.textContent = 'Browser menolak menyalin.'; } };
  return el('article', {}, el('figure', {}, gambarFoto(a.foto)),
    el('div', {}, el('h3', {}, `Adegan ${i + 1}`), el('p', { class: a.video ? 'k0' : undefined }, a.video ? `Video ${Math.round(a.video.detik)} detik sudah masuk` : `Butuh video ${pilih} detik`),
      a.video && a.video.foto !== a.foto ? el('p', { class: 'k1' }, 'Gambarnya sudah diganti sejak video ini dibuat.') : null,
      el('div', { class: 'aksi' }, a.video ? null : [tombol('Simpan gambar', () => unduhFoto(a.foto, `${e.cerita.judul} ${i + 1}`)), tombol('Salin perintah', salin)], tombol(a.video ? 'Ganti video' : 'Masukkan video', () => masukkan(p, e, a))),
      a.video ? el('div', { class: 'kecil' }, tombol('Salin perintah', salin, 'tautan'), tombol('Simpan gambar', () => unduhFoto(a.foto, `${e.cerita.judul} ${i + 1}`), 'tautan'), tombol('Hapus video', () => tanyaDulu(`Hapus video adegan ${i + 1}? Adegannya kembali memakai gambar bergerak.`, 'Hapus', () => { const id = a.video.id; delete a.video; e.videoOk = 0; simpan(p, e); hapusFoto([id]); app.gambarUlang(); }), 'tautan')) : null, pesan));
}
// Di tahap Video.
export function daftarVideo(p, e, k) {
  const l = adeganVideo(p, e), ada = l.filter((a) => a.video).length;
  if (k || modeGerak(p, e) === 'gambar') return null;
  if (perluRencana(p, e)) return el('div', { class: 'klipku' }, el('h2', {}, 'Siapkan adegan videonya'), el('p', {}, 'Penulis menyusun gerakan yang pas dengan narasinya, supaya kamu tinggal menyalin perintahnya.'), el('div', { class: 'aksi' }, tombol('Susun gerakan', () => susun(p, e), 'utama')));
  if (!l.length) return el('div', { class: 'klipku' }, el('p', {}, 'Belum ada adegan yang ditandai jadi video. Tandai di tahap Gambar.'));
  return el('div', { class: 'klipku' }, el('h2', {}, ada === l.length ? 'Semua video adegan sudah masuk' : `${ada} dari ${l.length} video adegan sudah masuk`),
    ada === l.length ? null : [el('ol', {}, el('li', {}, 'Simpan gambarnya dan salin perintahnya.'), el('li', {}, 'Buka ', el('a', { href: 'https://labs.google/fx/tools/flow', target: '_blank', rel: 'noopener' }, 'Google Flow'), ', jadikan gambar itu bingkai awal, lalu tempel perintahnya. Pilih tegak (9:16).'), el('li', {}, 'Unduh hasilnya, lalu masukkan ke sini.')),
      el('p', {}, 'Suara bawaan videonya dimatikan. Adegan yang belum ada videonya tetap memakai gambar bergerak.')],
    l.map((a) => satu(p, e, a)));
}
