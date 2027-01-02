// Layar Buku proyek. Aturan isinya di js/buku.js.
import { simpan, buatId, tim } from './simpan.js';
import { tersambung } from './provider.js';
import { tanpaIde } from './momen.js';
import { bukaRuang } from './produser.js';
import { siapkanIngatan, tawaranSelera, tolakSelera } from './ingatan.js';
import { buku, jejak, sifatTokoh, catatEpisode, sidikNaskah, usulTeks, USULAN, terima, buang, MAKS } from './buku.js';
import { namaProyek, judulEp, nomor } from './status.js';
import { tokohTetap } from './penulis.js';
import { fotoTokoh } from './pelukis.js';
import { gambarFoto } from './foto.js';
import { disetujui } from './narator.js';
import { tombolPutar } from './studio.js';
import { panelBahan } from './kartubahan.js';
import { el, alat, tombol, tumbuh } from './ui.js';

const mencatat = new Map(); // id episode -> 'jalan' atau pesan gagalnya
const disini = (p) => location.hash === `#/p/${p.id}/buku`;
export const usulBaru = (p) => p.buku?.usul?.length || 0;
export const belumDicatat = (p) => p.episode.filter((e) => e.setuju && e.cerita && !tanpaIde(e) && p.buku?.dicatat?.[e.id] !== sidikNaskah(e));

// Jalan di belakang layar setelah naskah disetujui. Gagal tidak apa-apa: bisa dicatat lagi dari sini.
export async function catat(p, e, selesai) {
  if (mencatat.get(e.id) === 'jalan' || !tersambung(tim().pilih.penulis.prov)) return;
  mencatat.set(e.id, 'jalan'); selesai();
  try { await catatEpisode(p, e, { signal: AbortSignal.timeout(120000), tagih: (n) => { if (n) e.biaya = (e.biaya || 0) + n; } }); mencatat.delete(e.id); simpan(p, e); } catch (x) { mencatat.set(e.id, x.kind && x.kind !== 'stop' ? x.message : 'Belum berhasil dicatat. Coba lagi.'); if (!x.kind) console.warn(x); }
  selesai();
}
// Baris kecil di papan adegan.
export function isiUsul(p, e) {
  const n = usulBaru(p), jalan = p.episode.some((x) => mencatat.get(x.id) === 'jalan'), lupa = !n && !jalan && belumDicatat(p).includes(e) && tersambung(tim().pilih.penulis.prov); // misalnya halaman ditutup sebelum selesai mencatat
  return lupa ? [alat('buku'), el('span', {}, 'Naskah episode ini belum dicatat di Buku proyek.'), el('a', { href: `#/p/${p.id}/buku` }, 'Catat')] : n || jalan ? [alat('buku'), el('span', {}, jalan ? 'Mencatat episode ini di Buku proyek.' : `Buku proyek: ${n} usulan menunggu kamu.`), jalan ? null : el('a', { href: `#/p/${p.id}/buku` }, 'Lihat')].filter(Boolean) : [];
}

// Selera yang sudah beberapa kali diminta: ditawarkan sekali, di tahap Cerita. ulang() = gambar ulang layarnya.
export function tawarSelera(p, ulang) {
  const u = tawaranSelera(p); if (!u) return null;
  const selesai = (f) => () => { f(p, u); simpan(p); ulang(); };
  return el('div', { class: 'tawar selera', role: 'status' }, el('p', {}, el('b', {}, `"${u.teks}"`), el('br'), 'Kamu sudah beberapa kali meminta ini. Ingat terus untuk proyek ini?'), el('div', { class: 'aksi' }, tombol('Ingat terus', selesai(terima)), tombol('Tidak usah', selesai(tolakSelera), 'tautan')));
}

export function layarBuku(layar, p, ulang) {
  if (siapkanIngatan(p)) simpan(p);
  document.title = `Buku ${namaProyek(p)} - Jadiin`;
  const b = buku(p), tokoh = tokohTetap(p, {}), segarkan = () => { if (disini(p)) ulang(); }, siap = tersambung(tim().pilih.penulis.prov);
  const isian = (nilai, ubah, attr = {}) => { const t = el('textarea', { rows: 1, maxlength: 300, value: nilai, ...attr, oninput: () => tumbuh(t), onchange: () => { ubah(t.value.trim()); simpan(p); } }); return t; };
  // Satu daftar yang bisa ditambah, diubah, dan dihapus.
  const daftar = (kunci, contoh) => {
    const baru = el('textarea', { id: `baru-${kunci}`, rows: 1, maxlength: 300, placeholder: contoh, 'aria-label': `Tambah ${USULAN[kunci].toLowerCase()}`, oninput: () => tumbuh(baru) });
    const tambah = () => { const v = baru.value.trim(); if (!v) { baru.focus(); return; } b[kunci].push({ id: buatId(), teks: v }); jejak(p, `${USULAN[kunci]} ditambah: ${v}`); simpan(p); segarkan(); document.getElementById(`baru-${kunci}`)?.focus({ preventScroll: true }); };
    return [b[kunci].map((x) => el('div', { class: 'butir' }, isian(x.teks, (v) => { if (v) { jejak(p, `${USULAN[kunci]} diubah: ${v}`); x.teks = v; } }, { 'aria-label': USULAN[kunci] }), hapus(() => { b[kunci] = b[kunci].filter((y) => y !== x); jejak(p, `${USULAN[kunci]} dihapus: ${x.teks}`); }, x.teks))),
      b[kunci].length < MAKS[kunci] ? el('div', { class: 'butir baru' }, baru, tombol('Tambah', tambah)) : null];
  };
  const hapus = (f, nama) => tombol('Hapus', () => { f(); simpan(p); segarkan(); }, 'tautan', { 'aria-label': `Hapus ${nama}` });
  const bagian = (judul, ket, ...isi) => el('section', { class: 'bab' }, el('h2', {}, judul), ket ? el('p', {}, ket) : null, isi);
  const belum = belumDicatat(p).filter((e) => mencatat.get(e.id) !== 'jalan'), jalan = p.episode.some((e) => mencatat.get(e.id) === 'jalan'), galat = belum.map((e) => mencatat.get(e.id)).find(Boolean);

  const usulan = b.usul.length || belum.length || jalan ? el('div', { class: 'usulan' }, alat('buku'), el('div', {},
    el('h2', {}, b.usul.length ? `${b.usul.length} usulan dari tim` : jalan ? 'Sedang mencatat' : 'Ada episode yang belum dicatat'),
    el('p', {}, b.usul.length ? 'Yang terjadi dan tempatnya sudah tercatat sendiri. Yang ini menunggu keputusanmu.' : jalan ? 'Isinya muncul di sini sebentar lagi.' : 'Tim membaca naskahnya, lalu mencatat apa yang perlu diingat.'),
    b.usul.length ? el('ul', { class: 'usul' }, b.usul.map((u) => el('li', {}, el('div', {}, el('b', {}, u.selera ? 'Sudah beberapa kali kamu minta. Ingat terus?' : USULAN[u.jenis]), el('span', {}, usulTeks(p, u))), el('div', { class: 'kecil' }, tombol('Terima', () => { terima(p, u); simpan(p); segarkan(); }, 'tautan ya', { 'aria-label': `Terima ${USULAN[u.jenis]}` }), tombol('Buang', () => { (u.selera ? tolakSelera : buang)(p, u); simpan(p); segarkan(); }, 'tautan', { 'aria-label': `Buang ${USULAN[u.jenis]}` }))))) : null,
    galat ? el('p', { class: 'salah' }, galat) : null,
    el('div', { class: 'aksi' }, b.usul.length > 1 ? tombol('Terima semua', () => { [...b.usul].forEach((u) => terima(p, u)); simpan(p); segarkan(); }, 'utama') : null,
      belum.length && siap ? tombol(belum.length > 1 ? `Catat ${belum.length} episode` : `Catat episode ${nomor(p, belum[0])}`, async () => { for (const e of belum) await catat(p, e, segarkan); }) : null))) : null;

  const orang = bagian('Tokoh', 'Wajah dan suaranya terkunci. AI tidak bisa menggantinya; hanya kamu, di tahap Karakter.', tokoh.length ? tokoh.map((k) => {
    const f = fotoTokoh(p, k.nama), s = sifatTokoh(p, k), n = k.nama.toLowerCase(), c = p.suara?.[n], ubah = (x) => (v) => { b.tokoh[n] = { ...sifatTokoh(p, k), [x]: v }; jejak(p, `${x === 'sifat' ? 'Sifat' : 'Cara bicara'} ${k.nama} diubah`); };
    return el('article', { class: 'tokohbuku' }, el('figure', {}, f ? gambarFoto(f.id, k.nama) : null), el('div', {}, el('h3', {}, k.nama), el('p', {}, k.ciri),
      el('label', {}, 'Sifat', isian(s.sifat, ubah('sifat'), { placeholder: 'ceroboh, baik hati' })), el('label', {}, 'Cara bicara', isian(s.cara, ubah('cara'), { placeholder: 'kalimat pendek, memanggil neneknya "Nek"' })),
      el('div', { class: 'kecil' }, c?.acuan ? [tombolPutar('Dengarkan suaranya', [c.acuan.id], 'tautan'), el('span', { class: disetujui(p, k.nama) ? 'k0' : 'k1' }, disetujui(p, k.nama) ? 'Suara terkunci' : 'Suara belum disetujui')] : el('span', {}, 'Belum punya suara sendiri'))));
  }) : el('p', {}, 'Muncul setelah naskah pertama jadi.'));
  const dunia = bagian('Dunia', 'Tempat dan benda yang muncul lagi, supaya bentuknya tetap sama.', b.dunia.map((x) => el('div', { class: 'butir dua' }, el('div', {}, isian(x.nama, (v) => { if (v) x.nama = v; delete x.oto; }, { 'aria-label': 'Nama tempat atau benda', class: 'nama', maxlength: 80 }), isian(x.ket, (v) => { x.ket = v; x.en = ''; delete x.oto; jejak(p, `${x.nama} diubah: ${v}`); }, { 'aria-label': `Keterangan ${x.nama}` })), hapus(() => { b.dunia = b.dunia.filter((y) => y !== x); b.buang = [...b.buang, x.nama.toLowerCase()].slice(-40); jejak(p, `${x.nama} dihapus`); }, x.nama))), (() => {
    const nama = el('input', { id: 'baru-dunia', class: 'isi', maxlength: 80, placeholder: 'Halaman rumah Nenek', 'aria-label': 'Nama tempat atau benda baru' }), ket = el('textarea', { rows: 1, maxlength: 300, placeholder: 'Ada pohon mangga besar dan tikar merah hijau', 'aria-label': 'Keterangannya', oninput: () => tumbuh(ket) });
    return el('div', { class: 'butir dua baru' }, el('div', {}, nama, ket), tombol('Tambah', () => { if (!nama.value.trim()) { nama.focus(); return; } b.dunia.push({ id: buatId(), nama: nama.value.trim(), ket: ket.value.trim(), en: '' }); jejak(p, `Dunia ditambah: ${nama.value.trim()}`); simpan(p); segarkan(); }));
  })());
  const cerita = p.episode.filter((e) => b.ingatan[e.id]);
  const ingatan = bagian(p.templat ? 'Yang sudah dibuat' : 'Ingatan cerita', p.templat ? 'Tercatat sendiri setelah naskahnya disetujui. Dibaca Penulis supaya yang berikutnya terasa baru.' : 'Tercatat sendiri setelah naskahnya disetujui. Dibaca Penulis sebelum menulis episode berikutnya.', cerita.length ? cerita.map((e) => { const x = b.ingatan[e.id]; return el('div', { class: 'butir dua ingat' }, el('b', { class: 'no' }, String(nomor(p, e))), el('div', {}, el('h3', {}, judulEp(p, e)), isian(x.teks, (v) => { if (v) { x.teks = v; x.tangan = true; } }, { 'aria-label': `Ringkasan episode ${nomor(p, e)}`, maxlength: 400 }), p.templat ? null : isian(x.akibat, (v) => { x.akibat = v; x.tangan = true; }, { 'aria-label': `Akibat episode ${nomor(p, e)}`, placeholder: 'Yang berubah setelah episode ini' }), el('div', { class: 'kecil' }, hapus(() => { delete b.ingatan[e.id]; jejak(p, `Ingatan episode ${nomor(p, e)} dihapus`); }, `ingatan episode ${nomor(p, e)}`)))); }) : el('p', {}, 'Terisi sendiri setelah naskah disetujui.'));
  const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  layar.replaceChildren(el('section', { class: 'buku' }, el('header', {}, el('div', {}, el('a', { class: 'balik', href: `#/p/${p.id}` }, namaProyek(p)), el('h1', {}, 'Buku proyek'), el('p', {}, 'Ingatan proyek ini, dibaca semua AI di timmu. Yang terjadi tercatat sendiri. Aturan, wajah, dan suara hanya kamu yang mengubah.')), el('a', { class: 'biasa', href: '#/tanya', onclick: () => bukaRuang(p.id) }, 'Tanya Produser')),
    usulan, el('div', { class: 'halaman' }, el('div', {}, orang, p.pasangan || p.album ? null : bagian('Bahan sendiri', 'Tokoh, lokasi, baju, dan benda dari kamu. Dipakai Penulis di episode berikutnya, dan bisa dipilih per adegan di tahap Gambar.', panelBahan({ p }, true)), ingatan), el('div', {},
      bagian('Aturan kamu', 'Wajib dipatuhi di semua episode. AI tidak bisa mengubahnya.', daftar('aturan', 'Jangan ada adegan yang menakutkan')), dunia,
      bagian('Catatan', 'Ide dan hal yang belum selesai.', daftar('catatan', 'Episode 3: Gembul ketemu teman baru')),
      b.riwayat.length ? el('details', { class: 'aturklip riwayat' }, el('summary', {}, 'Riwayat keputusan'), el('ol', {}, [...b.riwayat].reverse().map((x) => el('li', {}, el('time', {}, tgl(x.t)), el('span', {}, x.teks))))) : null))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}
