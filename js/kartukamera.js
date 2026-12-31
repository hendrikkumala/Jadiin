// Tab Kamera di tahap Video: gerak kamera otomatis atau dipilih per adegan. Tiap kotaknya memutar geraknya di atas gambar adegannya sendiri. Aturannya di js/kamera.js.
import { simpan } from './simpan.js';
import { ambilFoto, bacaGambar, gambarFoto } from './foto.js';
import { KAMERA, NAMA_KAMERA, modeKamera, kameraSemua, kameraOtomatis, kameraTerkunci, aturKamera, sahKamera } from './kamera.js';
import { putarContoh, LEBAR, TINGGI } from './kartuefek.js';
import { jadiVideo, bibirBasi } from './gerak.js';
import { el } from './ui.js';

const PILIH = [['otomatis', 'Otomatis'], ['sendiri', 'Atur sendiri'], ['tanpa', 'Tenang']];
const KET = { putar: 'Seperempat putaran, cocok untuk laga dan puncak cerita.', kejar: 'Ikut lari bersama tokohnya.', dekat: 'Tiba-tiba mendekat ke wajah, cocok untuk kaget dan lucu.', naik: 'Dari bawah ke atas, cocok untuk pemandangan dan penutup.', goyang: 'Seperti kamera dipegang tangan, cocok untuk tegang dan horor.', pelan: 'Mendekat halus, cocok untuk sedih dan romantis.', '': 'Bergerak halus seperti biasa.' };
let ingat = { id: '', i: 0 }; // adegan yang sedang diatur, tetap sama walau layarnya digambar ulang

// Di kartu video adegan, sebelum videonya dibuat: geraknya ikut masuk ke perintah video.
export function pilihKameraKlip(p, e, i, berubah) {
  const kini = kameraSemua(p, e)[i], id = `kamera-${i}`, s = el('select', { id, onchange: () => { aturKamera(p, e, i, s.value); simpan(p, e); berubah(); document.getElementById(id)?.focus({ preventScroll: true }); } }, KAMERA.map(([v, n]) => el('option', { value: v }, n)));
  s.value = kini;
  return el('div', { class: 'kameraklip' }, el('label', { for: id }, 'Gerak kamera'), s);
}
export const kameraBeda = (p, e, i) => { const v = e.cerita.adegan[i].video, kini = kameraSemua(p, e)[i]; return v?.kamera !== undefined && v.kamera !== kini ? NAMA_KAMERA[kini] : ''; };

// berubah() = pilihannya sudah tersimpan, pratinjau perlu digambar lagi. keAdegan = { lompat(i), putar(i) } dari pratinjau.
export function pilihKamera(p, e, { berubah, keAdegan }) {
  const l = e.cerita.adegan, kotak = el('div', { class: 'isiefek' }), mode = () => modeKamera(e);
  if (ingat.id !== e.id || !l[ingat.i]) ingat = { id: e.id, i: 0 };
  const catat = () => { simpan(p, e); berubah(); };
  function ganti(m) {
    // Mulai dari pilihan otomatisnya, jadi pengguna tinggal mengubah yang kurang cocok.
    if (m === 'sendiri' && !l.some((a) => a.kamera)) { const awal = kameraOtomatis(p, e); l.forEach((a, i) => { a.kamera = awal[i]; }); }
    e.film.kamera = m; isi(); catat(); document.querySelector('[name=kamera]:checked')?.focus({ preventScroll: true });
  }
  function ringkas() {
    const x = kameraSemua(p, e).map((y, i) => y && [i, y]).filter(Boolean);
    return x.length ? el('ul', { class: 'daftarefek' }, x.map(([i, y]) => el('li', {}, el('button', { type: 'button', onclick: () => keAdegan.putar(i) }, el('b', {}, `Adegan ${i + 1}`), ' ', NAMA_KAMERA[y])))) : el('p', {}, 'Ceritanya tenang, jadi kameranya bergerak halus saja. Pilih "Atur sendiri" kalau mau lebih ramai.');
  }
  function atur() {
    const i = ingat.i, a = l[i], x = sahKamera(a.kamera), daftar = [];
    const strip = el('div', { class: 'stripefek', role: 'group', 'aria-label': 'Pilih adegan' }, l.map((y, n) => { const nama = kameraTerkunci(p, e, y) ? 'Bicara' : NAMA_KAMERA[sahKamera(y.kamera)]; return el('button', { type: 'button', 'aria-pressed': String(n === i), 'aria-label': `Adegan ${n + 1}, ${nama}`, onclick: () => { ingat.i = n; keAdegan.lompat(n); const kiri = strip.scrollLeft; isi(); kotak.querySelector('.stripefek').scrollLeft = kiri; kotak.querySelector('.stripefek [aria-pressed=true]').focus({ preventScroll: true }); } }, gambarFoto(y.foto), el('b', {}, String(n + 1)), el('span', {}, nama)); }));
    if (kameraTerkunci(p, e, a)) return [strip, el('p', {}, `Di adegan ${i + 1} tokohnya bicara ke penonton, jadi kameranya tetap tenang supaya bibirnya pas.`)];
    const kisi = el('div', { class: 'kisiefek', role: 'group', 'aria-label': `Gerak kamera adegan ${i + 1}` }, KAMERA.map(([id, n]) => { const k = el('canvas', { width: LEBAR * 2, height: TINGGI * 2, 'aria-hidden': 'true' }), b = el('button', { type: 'button', 'aria-pressed': String(x === id), onclick: () => { a.kamera = id; isi(); kotak.querySelector(`[data-k="${id}"]`)?.focus({ preventScroll: true }); catat(); keAdegan.lompat(i); } }, k, el('span', {}, n)); b.dataset.k = id; daftar.push({ kanvas: k, kamera: id }); return b; }));
    ambilFoto(a.foto).then((b) => b && bacaGambar(b)).then((g) => { if (g) putarContoh(kisi, daftar, g); }).catch(() => {});
    const jadi = a.video && !bibirBasi(a) && jadiVideo(p, e, a);
    return [strip, kisi, el('p', {}, KET[x]), jadi ? el('p', {}, kameraBeda(p, e, i) ? 'Video adegan ini dibuat dengan gerak yang lain. Buat ulang videonya di tab Adegan supaya ikut berubah.' : 'Video adegan ini sudah jadi, jadi geraknya sudah ada di dalam videonya.') : jadiVideo(p, e, a) ? el('p', {}, 'Contoh di atas versi gambar bergerak. Di video AI, kameranya bergerak sungguhan di dalam adegannya.') : null];
  }
  function isi() {
    kotak.replaceChildren(...[el('fieldset', { class: 'pilihgerak' }, el('legend', {}, 'Gerak kamera'), el('div', { class: 'segmen' }, PILIH.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'kamera', value: v, checked: v === mode(), onchange: () => ganti(v) }), el('span', {}, n))))),
      el('p', {}, { otomatis: 'Dipilih dari isi cerita tiap adegan. Gerak yang ramai selalu diselingi yang tenang. Tanpa biaya tambahan.', sendiri: 'Pilih adegannya, lalu ketuk geraknya.', tanpa: 'Semua adegan bergerak halus.' }[mode()]), ...(mode() === 'otomatis' ? [ringkas()] : mode() === 'sendiri' ? atur() : [])].filter(Boolean));
  }
  isi();
  return kotak;
}
