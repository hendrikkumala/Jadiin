// Tampilan pilihan gerakan dan video per adegan. Aturannya di js/gerak.js.
import { simpan } from './simpan.js';
import { GERAK, modeGerak, aturGerak, jadiVideo, tandai, adeganVideo, perluRencana, adaRencana, lamaVideo, perintahVideo, ukurVideo } from './gerak.js';
import { susunGerak } from './penulis.js';
import { periksaVideo, videoDilihat, bisaLihat } from './pemeriksa.js';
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
      if (await bisaLihat()) { cek(p, e, a); return; }
    } catch (x) { app.galat.set(e.id, { teks: x.kind ? x.message : 'Videonya gagal dimasukkan. Coba lagi.' }); }
    app.gambarUlang();
  };
  f.click();
}
const cek = (p, e, a) => app.jalankan(p, e, 'lup', `Pemeriksa menonton video adegan ${e.cerita.adegan.indexOf(a) + 1}`, (o) => periksaVideo(p, e, a, o), new Set(['p']), 'pemeriksa');
// Memotong awal yang kosong dan pinggir yang salah, tanpa app lain. film = { lompat(i), putar(i), berubah() } dari pratinjau.
function aturKlip(p, e, a, i, film) {
  const v = a.video, akhir = Math.max(0, Math.floor((v.detik - 2) * 10) / 10), jam = (x) => `${Number(x).toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik`, persen = (x) => `${Math.round(x * 100)}%`;
  let t;
  const ubah = (o) => { Object.assign(v, o); e.videoOk = 0; film.lompat(i); clearTimeout(t); t = setTimeout(() => simpan(p, e), 300); };
  const geser = (nama, isi, min, max, step, nilai, tulis, f) => { const id = `${nama}-${i}`, n = el('output', { for: id }, tulis(nilai)), s = el('input', { id, type: 'range', min, max, step, value: nilai, 'aria-valuetext': tulis(nilai), oninput: () => { n.textContent = tulis(s.value); s.setAttribute('aria-valuetext', tulis(s.value)); f(Number(s.value)); }, onchange: () => { simpan(p, e); film.berubah(); } }); return el('div', { class: 'geser' }, el('label', { for: id }, isi), n, s); };
  const potong = el('div', { class: 'potong', hidden: (v.besar || 1) <= 1 }, el('p', { id: `ptg-${i}` }, 'Yang dibuang'), el('div', { class: 'segmen', role: 'group', 'aria-labelledby': `ptg-${i}` }, [['rata', 'Semua sisi'], ['bawah', 'Bawah'], ['atas', 'Atas']].map(([x, n]) => el('label', {}, el('input', { type: 'radio', name: `potong-${i}`, checked: (v.potong || 'rata') === x, onchange: () => { ubah({ potong: x }); simpan(p, e); film.berubah(); } }), el('span', {}, n)))));
  return el('details', { class: 'aturklip', open: terbuka.has(v.id), ontoggle: (x) => { if (x.target.open) terbuka.add(v.id); else terbuka.delete(v.id); } }, el('summary', {}, 'Atur potongan'),
    geser('mulai', 'Mulai dari detik', 0, akhir, 0.1, Math.min(akhir, v.mulai || 0), jam, (x) => ubah({ mulai: x })),
    geser('besar', 'Perbesar', 1, 1.5, 0.01, v.besar || 1, persen, (x) => { ubah({ besar: x }); potong.hidden = x <= 1; }), potong,
    el('div', { class: 'aksi' }, tombol('Putar adegan ini', () => film.putar(i))));
}
const terbuka = new Set(); // pengaturan potongan yang sedang dibuka
function satu(p, e, a, film) {
  const i = e.cerita.adegan.indexOf(a), { pilih } = lamaVideo(a), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await navigator.clipboard.writeText(perintahVideo(p, e, a)); pesan.textContent = `Perintah adegan ${i + 1} tersalin.`; } catch { pesan.textContent = 'Browser menolak menyalin.'; } };
  // Potongannya diubah = hasil pemeriksaan lama tidak berlaku lagi.
  const hasil = el('div', { class: 'hasilcek' }), cekLagi = tombol('Periksa video', () => cek(p, e, a), 'tautan');
  const tulisHasil = () => { const sudah = a.video && videoDilihat(a), l = sudah ? a.video.lihat.masalah : []; cekLagi.hidden = !!sudah; hasil.replaceChildren(...(l.length ? [el('ul', { class: 'temuan' }, l.map((x) => el('li', {}, x)))] : sudah ? [el('p', {}, 'Pemeriksa tidak menemukan yang janggal.')] : [])); };
  tulisHasil();
  const atur = a.video && aturKlip(p, e, a, i, { ...film, berubah: () => { tulisHasil(); film.berubah(); } });
  return el('article', {}, el('figure', {}, gambarFoto(a.foto)),
    el('div', {}, el('h3', {}, `Adegan ${i + 1}`), el('p', { class: a.video ? 'k0' : undefined }, a.video ? `Video ${Math.round(a.video.detik)} detik sudah masuk` : `Butuh video ${pilih} detik`),
      a.video ? hasil : null,
      a.video && a.video.foto !== a.foto ? el('p', { class: 'k1' }, 'Gambarnya sudah diganti sejak video ini dibuat.') : null,
      el('div', { class: 'aksi' }, a.video ? null : [tombol('Simpan gambar', () => unduhFoto(a.foto, `${e.cerita.judul} ${i + 1}`)), tombol('Salin perintah', salin)], tombol(a.video ? 'Ganti video' : 'Masukkan video', () => masukkan(p, e, a))),
      atur,
      a.video ? el('div', { class: 'kecil' }, cekLagi, tombol('Salin perintah', salin, 'tautan'), tombol('Simpan gambar', () => unduhFoto(a.foto, `${e.cerita.judul} ${i + 1}`), 'tautan'), tombol('Hapus video', () => tanyaDulu(`Hapus video adegan ${i + 1}? Adegannya kembali memakai gambar bergerak.`, 'Hapus', () => { const id = a.video.id; delete a.video; e.videoOk = 0; simpan(p, e); hapusFoto([id]); app.gambarUlang(); }), 'tautan')) : null, pesan));
}
// Di tahap Video.
export function daftarVideo(p, e, k, film) {
  const l = adeganVideo(p, e), ada = l.filter((a) => a.video).length;
  if (k || modeGerak(p, e) === 'gambar') return null;
  if (perluRencana(p, e)) return el('div', { class: 'klipku' }, el('h2', {}, 'Siapkan adegan videonya'), el('p', {}, 'Penulis menyusun gerakan yang pas dengan narasinya, supaya kamu tinggal menyalin perintahnya.'), el('div', { class: 'aksi' }, tombol('Susun gerakan', () => susun(p, e), 'utama')));
  if (!l.length) return el('div', { class: 'klipku' }, el('p', {}, 'Belum ada adegan yang ditandai jadi video. Tandai di tahap Gambar.'));
  return el('div', { class: 'klipku' }, el('h2', {}, ada === l.length ? 'Semua video adegan sudah masuk' : `${ada} dari ${l.length} video adegan sudah masuk`),
    ada === l.length ? null : [el('ol', {}, el('li', {}, 'Simpan gambarnya dan salin perintahnya.'), el('li', {}, 'Buka ', el('a', { href: 'https://labs.google/fx/tools/flow', target: '_blank', rel: 'noopener' }, 'Google Flow'), ', jadikan gambar itu bingkai awal, lalu tempel perintahnya. Pilih tegak (9:16).'), el('li', {}, 'Unduh hasilnya, lalu masukkan ke sini.')),
      el('p', {}, 'Suara bawaan videonya dimatikan. Adegan yang belum ada videonya tetap memakai gambar bergerak.')],
    l.map((a) => satu(p, e, a, film)));
}
