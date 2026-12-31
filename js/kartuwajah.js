// Tampilan untuk wajah sendiri: deretan fotonya dan saran model. Datanya di js/wajah.js.
import { gambarFoto, hapusFoto } from './foto.js';
import { simpan, tim } from './simpan.js';
import { daftar, tersambung, uang, MESIN_WAJAH } from './provider.js';
import { pakai } from './tim.js';
import { MAKS_FOTO, fotoAsli, titipFoto, lunas, pilihFoto } from './wajah.js';
import { bacaCiri } from './prewed.js';
import { bacaBahan } from './bahan.js';
import { el, tombol, tanyaDulu } from './ui.js';

// Deretan foto kecil dengan tombol tambah. sibuk = fotonya sedang diperiksa.
export function barisFoto(ids, { id, nama = '', sibuk = false, mati = false, maks = MAKS_FOTO, tambah, buang }) {
  return el('div', { class: 'barisfoto' }, ids.map((id, i) => el('figure', {}, gambarFoto(id, `Foto ${nama || 'orang ini'} ${i + 1}`), mati ? null : tombol('Hapus', () => buang(i), 'tautan', { 'aria-label': `Hapus foto ${i + 1}`, disabled: sibuk }))),
    ids.length < maks && !mati ? el('button', { type: 'button', id, class: 'tambahfoto', onclick: tambah, disabled: sibuk }, el('img', { src: 'aset/alat/kamera.webp', alt: '' }), sibuk ? 'Memeriksa' : ids.length ? 'Tambah' : 'Pilih foto') : null);
}
// Model gambarnya bukan yang paling mirip untuk wajah asli atau produk asli: ditawari, dengan harganya. Tidak pernah pindah sendiri.
export function saranMesin(ulang, { mesin = MESIN_WAJAH, apa = 'wajah asli paling mirip', cadangan = 'FLUX 3.1', risiko = 'hasilnya bisa kurang mirip' } = {}) {
  const pendek = (n) => n.replace(/^[^:]+: /, ''), kini = tim().pilih.pelukis, kotak = el('div', { class: 'tawar', hidden: true });
  if (kini.prov === 'openrouter' && kini.id === mesin) return null;
  if (!tersambung('openrouter')) { kotak.append(el('p', {}, `Di tes kami, ${apa} memakai ${cadangan} dari OpenRouter. Dengan Pelukis lain ${risiko}.`)); kotak.hidden = false; return kotak; }
  daftar('openrouter', 'pelukis').then((l) => {
    const m = l.find((x) => x.id === mesin);
    if (!m) return;
    kotak.append(el('p', {}, `Di tes kami, ${apa} memakai ${pendek(m.nama)}, ±${uang(m.biaya)} per gambar. Pelukismu sekarang ${pendek(kini.nama)}.`), tombol(`Pakai ${pendek(m.nama)}`, () => { pakai('pelukis', 'openrouter', m); ulang(); }));
    kotak.hidden = false;
  }).catch(() => {});
  return kotak;
}
// Di tahap Karakter: foto aslinya, supaya kemiripannya bisa dibandingkan. app = { jalankan, gambarUlang }
export function fotoMilik(p, e, nama, k, app) {
  const n = nama.toLowerCase(), ids = fotoAsli(p, nama), jk = p.pasangan?.find((o) => o.nama === nama)?.jk || 'l';
  const ubah = (l) => { p.wajah = { ...p.wajah, [n]: l }; return simpan(p, e); };
  return el('div', { class: 'aslinya' }, el('p', {}, el('b', {}, 'Foto aslinya')),
    barisFoto(ids, { id: `fa-${n}`, nama, mati: !!k,
      tambah: () => pilihFoto((file) => app.jalankan(p, e, 'lup', `Memeriksa foto ${nama}`, async (o) => {
        if (p.pasangan) await bacaCiri(file, jk, o, true); else await bacaBahan(file, 'tokoh', o, true);
        const id = await titipFoto(file);
        if (!ubah([...fotoAsli(p, nama), id])) { hapusFoto([id]); throw Object.assign(new Error('Penyimpanan perangkat penuh, jadi fotonya belum tersimpan.'), { kind: 'simpan' }); }
        lunas([id]);
      })),
      buang: (i) => tanyaDulu(`Hapus foto ${nama} yang ini dari perangkat? Gambar pemerannya tetap ada.`, 'Hapus', () => { const id = ids[i]; if (ubah(ids.filter((x) => x !== id))) hapusFoto([id]); app.gambarUlang(); }) }),
    k ? null : el('p', { class: 'petunjuk' }, ids.length ? 'Belum mirip? Ganti dengan foto yang lebih terang dan menghadap depan, lalu gambar ulang. Fotonya harus orang yang sama.' : 'Fotonya sudah dihapus. Gambar ulang memakai gambar pemeran yang ada.'));
}
