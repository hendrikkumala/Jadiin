// Pilihan efek visual di tahap Video. Tiap kotaknya memutar efek itu di atas gambar adegannya sendiri. Efeknya ada di js/efek.js.
import { simpan } from './simpan.js';
import { ambilFoto, bacaGambar, gambarFoto } from './foto.js';
import { KELOMPOK, KUAT, NAMA_EFEK, efekOtomatis, sahEfek, denganGerak, lukisEfek, muatEfek } from './efek.js';
import { kameraGambar, denganKamera } from './kamera.js';
import { pasangGambar } from './bentuk.js';
import { el, tombol } from './ui.js';
import { rasaJenis } from './jeniscerita.js';

const PILIH = [['otomatis', 'Otomatis'], ['sendiri', 'Atur sendiri'], ['tanpa', 'Tanpa']], LAMA = 3.2;
export const LEBAR = 108, TINGGI = 144;
let ingat = { id: '', i: 0, kelompok: '' }; // adegan yang sedang diatur, tetap sama walau layarnya digambar ulang
const nama = (x) => (x ? `${NAMA_EFEK[x.id]}${x.kuat === 2 ? '' : `, ${KUAT[x.kuat - 1][1].toLowerCase()}`}` : 'Tanpa efek');

// Semua kotak digambar satu putaran yang sama, 20 kali per detik, dan hanya yang terlihat.
// tambah(c, d, t) = yang digambar di atas gambarnya, kalau contohnya bukan efek. awal = saat yang tampil sebelum bergerak.
export function putarContoh(kotak, daftar, gambar, tambah = null, awal = 1.62) {
  if (daftar.some((d) => d.efek?.id === 'percik')) muatEfek();
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches, mulai = performance.now();
  let lalu = -1;
  const satu = (d, t) => {
    const c = d.kanvas.getContext('2d', { alpha: false }), f = { efek: [d.efek], babak: [{ mulai: 0, lama: LAMA, ganti: 1.5 }] }, s = Math.max(LEBAR / gambar.width, TINGGI / gambar.height) * 1.04, W = gambar.width * s, H = gambar.height * s;
    c.setTransform(d.kanvas.width / LEBAR, 0, 0, d.kanvas.width / LEBAR, 0, 0); c.imageSmoothingQuality = 'high';
    if (d.kamera !== undefined) { const k = d.kamera ? kameraGambar(d.kamera, f.babak[0], t) : { z: 1.05 + 0.09 * t / LAMA, x: 0, y: 0 }; denganKamera(c, k, LEBAR, TINGGI, () => pasangGambar(c, gambar, LEBAR, TINGGI, { ...k, y: Math.max(-1, k.y - 0.5) })); return; } // kotaknya lebih pendek dari layar video, jadi bagian atasnya diutamakan
    denganGerak(c, f, 0, t, LEBAR, TINGGI, () => c.drawImage(gambar, (LEBAR - W) / 2, (TINGGI - H) * 0.35, W, H));
    if (tambah) { tambah(c, d, t); return; }
    // Efek yang menyalin gambarnya sendiri memakai ukuran asli kanvas, jadi skalanya dilepas dulu.
    c.setTransform(1, 0, 0, 1, 0, 0); if (d.efek) lukisEfek(c, f, 0, t, d.kanvas.width, d.kanvas.height);
  };
  const langkah = (kini) => {
    if (!kotak.isConnected) { gambar.close?.(); return; }
    if (lalu < 0) daftar.forEach((d) => satu(d, awal)); // semua langsung berisi, juga yang belum tergulir
    if (diam) return;
    const n = Math.floor((kini - mulai) / 50);
    if (n !== lalu && !document.hidden) { lalu = n; const t = (kini - mulai) / 1000 % LAMA; for (const d of daftar) { const r = d.kanvas.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && r.width) satu(d, t); } }
    requestAnimationFrame(langkah);
  };
  requestAnimationFrame(langkah);
}
// berubah() = pilihannya sudah tersimpan, pratinjau perlu digambar lagi. keAdegan(i) = pratinjau pindah ke adegan itu.
export function pilihEfek(p, e, { berubah, keAdegan }) {
  const l = e.cerita.adegan, kotak = el('div', { class: 'isiefek' }), mode = () => e.film.efek || 'tanpa';
  if (ingat.id !== e.id || !l[ingat.i]) ingat = { id: e.id, i: 0, kelompok: '' };
  const catat = () => { simpan(p, e); berubah(); };
  const segmen = (id, judul, opsi, nilai, f) => el('fieldset', { class: 'pilihgerak' }, judul ? el('legend', {}, judul) : null, el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: id, value: v, checked: v === nilai, onchange: () => { f(v); document.querySelector(`[name=${id}]:checked`)?.focus({ preventScroll: true }); } }), el('span', {}, n)))));
  function ganti(m) {
    // Mulai dari pilihan otomatisnya, jadi pengguna tinggal mengubah yang kurang cocok.
    if (m === 'sendiri' && !l.some((a) => a.efek)) { const awal = efekOtomatis(p, e); l.forEach((a, i) => { a.efek = awal[i]; }); }
    e.film.efek = m; isi(); catat();
  }
  function setel(i, efek) { l[i].efek = efek; isi(); catat(); keAdegan(i); }
  function ringkas() {
    const x = efekOtomatis(p, e).map((y, i) => y && [i, y]).filter(Boolean);
    return x.length ? el('ul', { class: 'daftarefek' }, x.map(([i, y]) => el('li', {}, el('button', { type: 'button', onclick: () => keAdegan(i) }, el('b', {}, `Adegan ${i + 1}`), ' ', nama(y))))) : el('p', {}, 'Tidak ada adegan yang butuh efek. Pilih "Atur sendiri" kalau tetap mau menambahkan.');
  }
  function atur() {
    const i = ingat.i, a = l[i], x = sahEfek(a.efek), kel = ingat.kelompok || KELOMPOK.find(([, , y]) => y.some(([id]) => id === x?.id))?.[0] || KELOMPOK.find(([id]) => id === rasaJenis(p))?.[0] || 'romantis', isiKel = KELOMPOK.find(([id]) => id === kel)[2];
    const daftar = [], contoh = (id, teks, efek) => { const k = el('canvas', { width: LEBAR * 2, height: TINGGI * 2, 'aria-hidden': 'true' }), b = el('button', { type: 'button', 'aria-pressed': String((x?.id || '') === id), onclick: () => { setel(i, efek); kotak.querySelector(`[data-e="${id}"]`)?.focus({ preventScroll: true }); } }, k, el('span', {}, teks)); b.dataset.e = id; daftar.push({ kanvas: k, efek }); return b; };
    const kisi = el('div', { class: 'kisiefek' }, contoh('', 'Tanpa efek', null), isiKel.map(([id, n]) => contoh(id, n, { id, kuat: x?.kuat || 2 })));
    ambilFoto(a.foto).then((b) => b && bacaGambar(b)).then((g) => { if (g) putarContoh(kisi, daftar, g); }).catch(() => {});
    const strip = el('div', { class: 'stripefek', role: 'group', 'aria-label': 'Pilih adegan' }, l.map((y, n) => el('button', { type: 'button', 'aria-pressed': String(n === i), 'aria-label': `Adegan ${n + 1}, ${nama(sahEfek(y.efek))}`, onclick: () => { ingat = { id: e.id, i: n, kelompok: '' }; const kiri = strip.scrollLeft; isi(); kotak.querySelector('.stripefek').scrollLeft = kiri; kotak.querySelector('.stripefek [aria-pressed=true]').focus({ preventScroll: true }); keAdegan(n); } }, gambarFoto(y.foto), el('b', {}, String(n + 1)), el('span', {}, y.efek ? NAMA_EFEK[y.efek.id] : 'Tanpa'))));
    return [strip, el('div', { class: 'tabefek', role: 'group', 'aria-label': 'Jenis efek' }, KELOMPOK.map(([id, n]) => el('button', { type: 'button', 'aria-pressed': String(id === kel), onclick: () => { ingat.kelompok = id; isi(); [...kotak.querySelectorAll('.tabefek button')].find((b) => b.getAttribute('aria-pressed') === 'true')?.focus({ preventScroll: true }); } }, n))), kisi,
      x ? segmen('kuatefek', `Kekuatan ${NAMA_EFEK[x.id].toLowerCase()} di adegan ${i + 1}`, KUAT.map(([v, n]) => [String(v), n]), String(x.kuat), (v) => setel(i, { id: x.id, kuat: Number(v) })) : null,
      x && l.length > 1 ? tombol('Pakai di semua adegan', () => { l.forEach((y) => { y.efek = { ...x }; }); isi(); catat(); }, 'tautan') : null];
  }
  function isi() {
    kotak.replaceChildren(...[segmen('efek', 'Efek visual', PILIH, mode(), ganti), el('p', {}, { otomatis: 'Dipilih dari isi cerita tiap adegan. Dibuat di perangkatmu, tanpa biaya.', sendiri: 'Pilih adegannya, lalu ketuk efeknya.', tanpa: 'Gambarnya tampil apa adanya.' }[mode()]), ...(mode() === 'otomatis' ? [ringkas()] : mode() === 'sendiri' ? atur() : [])].flat().filter(Boolean));
  }
  isi();
  return kotak;
}
