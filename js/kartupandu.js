// Tampilan chat terpandu: pilihan dan aset di tiap pertanyaan, ringkasan dengan batas biaya, dan kartu kerja yang mengikuti timnya sampai videonya jadi. Aturannya di js/pandu.js.
import { ambil, tim } from './simpan.js';
import { alurKini, langkahKini, pegangan, ringkasan, alamatFormulir, batalAlur } from './pandu.js';
import { isiSekali, tanyaSekali, jalan, sedangSekali, hentikanSekali, kiraSisa } from './sekali.js';
import { videoJadi, alamatVideo, langkahVideo, rakit } from './studio.js';
import { panelBahan } from './kartubahan.js';
import { barisFoto } from './kartuwajah.js';
import { titipFoto, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { gambarFoto } from './foto.js';
import { tersambung, uang, KATEGORI } from './provider.js';
import { sambungDulu } from './sambung.js';
import { tulisan } from './ucap.js';
import { peganganNaskah as nk } from './layarnaskah.js';
import { peganganPpt as pt } from './layarppt.js';
import { JENIS_PPT } from './bacappt.js';
import { berikutNaskah } from './naskahku.js';
import { JENIS_FILE } from './bacafile.js';
import { el, alat, tombol } from './ui.js';

const SISI = 1920;
let sibuk = 0, mencari = '', gagalCari = ['', ''], salah = ''; // foto yang sedang disiapkan, topik yang sedang dicari, dan pesan kesalahannya

export const menuAwal = (aksi) => el('div', { class: 'menuchat' }, [['klaper', 'Bikin video baru', 'Aku tanya satu per satu, kamu tinggal jawab', () => aksi.alur('baru')], ['pensil', 'Ubah video', 'Musik, teks, cerita, atau bentuk layarnya', () => aksi.alur('ubah')], ['rol', 'Lanjut episode', 'Tokoh dan suaranya tetap sama', () => aksi.alur('lanjut')], ['naskah', 'Pakai naskahku', 'Word, PDF, atau teks dipecah jadi episode', () => aksi.alur('naskah')], ['layar', 'Presentasi jadi video', 'PowerPoint atau PDF, bisa dibawakan tokoh 3D', () => aksi.alur('ppt')], ['gunting', 'Edit videoku', 'Masukkan videomu sendiri, aku yang menyusun', () => aksi.edit()]]
  .map(([ikon, nama, ket, f]) => el('button', { type: 'button', onclick: f }, alat(ikon), el('span', {}, el('b', {}, nama), el('small', {}, ket)))));

// Tombol dan isian untuk pertanyaan yang sedang berjalan. aksi = { jawab(v, opsi), ubah(id), mulai(s), segar() }
export function isiLangkah(aksi) {
  const a = alurKini(), s = langkahKini(), d = pegangan().d(); if (a.di === 'cek') return ringkas(aksi, a); if (!s) return null;
  const pilihan = s.opsi?.(d) || [], berikon = s.besar || pilihan.length > 1 && pilihan.every((x) => x[2]), lanjut = (teks, utama, mati = false) => tombol(teks, () => aksi.jawab(''), utama ? 'utama' : 'biasa', { id: 'pd-lanjut', disabled: mati });
  const isi = [];
  if (pilihan.length) isi.push(s.proyek ? el('div', { class: 'opsiproyek' }, pilihan.map(([v, n, , foto, ket]) => el('button', { type: 'button', onclick: () => aksi.jawab(v) }, foto ? gambarFoto(foto) : alat('rol'), el('span', {}, el('b', {}, n), ket ? el('small', {}, ket) : null))))
    : el('div', { class: s.rupa ? 'opsi berupa' : berikon ? 'opsi berikon' : 'opsi' }, pilihan.map(([v, n, ikon]) => el('button', { type: 'button', class: 'biasa', 'data-v': v, onclick: () => aksi.jawab(v) }, s.rupa ? s.rupa(v) : berikon ? alat(ikon) : null, el('span', {}, n)))));
  else if (s.opsi && s.proyek) isi.push(el('p', {}, 'Belum ada proyek yang bisa dipilih.'), tombol('Bikin video baru', () => aksi.alur('baru'), 'utama'));
  if (s.foto) {
    const ada = masihTitip(s.foto.ids(d)), ids = s.foto.ids(d); ids.filter((x) => !ada.includes(x)).forEach((x) => s.foto.buang(d, x));
    isi.push(barisFoto(s.foto.ids(d), { id: 'pd-foto', nama: s.nama.toLowerCase(), sibuk: sibuk > 0, maks: s.foto.maks, tambah: () => pilihFoto((l) => tambahFoto(s, l, aksi), true), buang: (i) => { const x = s.foto.ids(d)[i]; s.foto.buang(d, x); buangTitipan([x]); pegangan().simpan(); aksi.segar(); } }));
    if (sibuk) isi.push(el('p', { role: 'status' }, `Menyiapkan ${sibuk} foto.`)); if (salah) isi.push(el('p', { role: 'status', class: 'salah' }, salah));
    const n = s.foto.ids(d).length; if (n) isi.push(el('div', { class: 'aksi' }, lanjut(n < s.foto.min ? `Kurang ${s.foto.min - n} foto lagi` : 'Lanjut', true, sibuk > 0 || n < s.foto.min)));
  }
  if (s.bahan) { const p = (d.proyek || d.untuk) && ambil(d.proyek || d.untuk); isi.push(panelBahan(p ? { p } : { id: d.proyek === undefined ? 'baru' : 'momen', l: d.bahan, simpan: (l) => { d.bahan = l; pegangan().simpan(); } }, true), el('div', { class: 'aksi' }, lanjut('Lanjut', true))); }
  if (s.artikel) isi.push(...artikel(s, d, aksi));
  if (s.file) isi.push(el('div', { class: 'aksi' }, tombol('Pilih file naskah', () => pilihNaskah(aksi.file), aksi.sibuk() ? 'biasa' : 'utama', { id: 'pd-file', disabled: aksi.sibuk() }), nk.adaTeks() ? tombol(`Pakai yang tadi: ${nk.sebut()}`, () => aksi.jawab({ teks: d.teks, nama: d.nama }), 'biasa', { id: 'pd-tadi' }) : null));
  if (s.pecah) isi.push(...bagian(d, aksi));
  if (s.fileppt) isi.push(pt.kerja() ? el('p', { role: 'status', id: 'pp-kerja' }, pt.kerja()) : null, pt.gagal() ? el('p', { class: 'salah', role: 'alert' }, pt.gagal()) : null, el('div', { class: 'aksi' }, tombol('Pilih PowerPoint atau PDF', () => pilihPpt(aksi.fileppt), aksi.sibuk() || pt.kerja() ? 'biasa' : 'utama', { id: 'pd-fileppt', disabled: aksi.sibuk() || !!pt.kerja() }), pt.ada() && !pt.kerja() ? tombol(`Pakai yang tadi: ${pt.sebut()}`, () => aksi.jawab(''), 'biasa', { id: 'pd-tadi' }) : null));
  const kecil = [s.lewati ? tombol(s.lewati, () => aksi.jawab('', { lewat: true }), s.ketik && !pilihan.length ? 'biasa' : 'tautan', { id: 'pd-lewati' }) : null, s.semua ? tombol(s.semua, () => aksi.jawab('', { lewat: true, semua: true }), 'tautan') : null].filter(Boolean);
  if (kecil.length) isi.push(el('div', { class: 'aksi' }, kecil));
  return el('div', { class: 'langkahchat' }, isi);
}
export function pilihPpt(f) { const x = el('input', { type: 'file', accept: JENIS_PPT, multiple: true }); x.onchange = () => { if (x.files.length) f([...x.files]); }; x.click(); }
export function pilihNaskah(f) { const x = el('input', { type: 'file', accept: `${JENIS_FILE},${JENIS_PPT}` }); x.onchange = () => { if (x.files[0]) f(x.files[0]); }; x.click(); }
// Naskah dibagi jadi episode. Isinya sama dengan halaman #/naskah, termasuk mengganti judul, menggabung, membelah, dan melewati kalimat.
let semuaEpisode = false; const SEBAGIAN = 5;
function bagian(d, aksi) {
  const m = tim().pilih.penulis, mulai = () => { semuaEpisode = false; nk.pecah().then(() => { if (nk.d().peta) document.querySelector('.obrolan > :last-child')?.scrollIntoView({ block: 'start' }); }); }, sendiri = (kelas = 'biasa') => tombol('Bagi tanpa AI', nk.bagiSendiri, kelas, { id: 'pd-sendiri' });
  if (nk.kerja()) return [el('p', { role: 'status', id: 'nk-kerja' }, nk.kerja()), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('div', { class: 'aksi' }, tombol('Berhenti', nk.henti))];
  if (d.peta) {
    const n = nk.jumlah(), t = nk.tokoh(), banyak = d.episode?.length || n, lebih = banyak > SEBAGIAN + 1 && !semuaEpisode;
    return [el('p', { role: 'status' }, el('b', {}, `Jadinya ${n} episode${nk.lama()}.`), t.length ? ` Tokohnya: ${t.slice(0, 6).map((x) => x.nama).join(', ')}.` : ''), nk.daftar(lebih ? SEBAGIAN : undefined), el('div', { class: 'aksi' }, tombol('Cocok, lanjut', () => aksi.jawab(''), 'utama', { id: 'pd-lanjut', disabled: !n }), lebih ? tombol('Lihat semua episode', () => { semuaEpisode = true; aksi.segar(); }, 'biasa', { id: 'pd-semuaep' }) : null, tombol('Bagi ulang', mulai, 'tautan'))];
  }
  if (!tersambung(m.prov)) return [el('p', {}, 'Untuk ini AI-nya perlu tersambung dulu, sekali saja. Setelah itu kamu kembali ke sini dan isianmu tetap ada.'), el('div', { class: 'aksi' }, tombol('Sambungkan AI', () => sambungDulu({ jenis: 'buka', ke: '#/tanya' }), 'utama'))];
  return [nk.gagal() ? el('p', { class: 'salah', role: 'alert' }, nk.gagal()) : el('p', { class: 'petunjuk' }, `Tulisannya dibaca ${m.nama}, ${KATEGORI[m.kat][0].toLowerCase()}. Kata-katanya tidak diubah.`), el('div', { class: 'aksi' }, tombol(nk.gagal() ? 'Coba lagi' : 'Bagi naskahku', mulai, 'utama', { id: 'pd-bagi' }), nk.gagal() ? sendiri() : null)];
}
async function tambahFoto(s, files, aksi) {
  const d = pegangan().d(), muat = files.slice(0, s.foto.maks - s.foto.ids(d).length); sibuk = muat.length; salah = ''; aksi.segar();
  for (const f of muat) { try { s.foto.tambah(d, await titipFoto(f, SISI)); } catch (x) { salah = `Ada foto yang tidak bisa dibuka. ${x.kind ? x.message : ''}`; if (!x.kind) console.warn(x); } sibuk--; pegangan().simpan(); }
  sibuk = 0; if (!salah && files.length > muat.length) salah = `Paling banyak ${s.foto.maks} foto, jadi ${files.length - muat.length} foto tidak masuk.`; aksi.segar();
}
// Artikel Wikipedia dicari begitu pertanyaannya muncul.
function artikel(s, d, aksi) {
  const topik = String(d.topik).trim().replace(/\s+/g, ' ');
  if (d.dicari !== topik) {
    // Gagal = berhenti dan menunggu ketukan pengguna. Tidak pernah mencoba terus sendiri.
    if (gagalCari[0] === topik) return [el('p', { class: 'salah', role: 'alert' }, gagalCari[1]), el('div', { class: 'aksi' }, tombol('Coba lagi', () => { gagalCari = ['', '']; aksi.segar(); }, 'utama'), tombol('Pakai materiku', () => { gagalCari = ['', '']; aksi.ubah('cara'); }))];
    if (mencari !== topik) { mencari = topik; pegangan().cari().catch((x) => { gagalCari = [topik, x.kind ? x.message : 'Wikipedia belum bisa dibuka. Cek internet, lalu coba lagi.']; if (!x.kind && !['TimeoutError', 'TypeError'].includes(x.name)) console.warn(x); }).finally(() => { mencari = ''; aksi.segar(); }); }
    return [el('p', { role: 'status' }, 'Mencari artikel di Wikipedia.'), el('i', { class: 'jalan', 'aria-hidden': 'true' })];
  }
  if (!d.hasil.length) return [el('p', { class: 'salah', role: 'status' }, 'Belum ada artikelnya. Ganti kata topiknya, atau pakai materimu sendiri.'), el('div', { class: 'aksi' }, tombol('Ganti topik', () => aksi.ubah('topik'), 'utama'), tombol('Pakai materiku', () => aksi.ubah('cara')))];
  const ya = tombol('Pakai yang dicentang', () => aksi.jawab(''), 'utama', { id: 'pd-lanjut', disabled: !d.hasil.some((x) => x.pilih) });
  return [el('div', { class: 'artikelchat' }, d.hasil.map((x, i) => el('label', {}, el('input', { type: 'checkbox', id: `pd-as${i}`, checked: x.pilih, onchange: (y) => { if (y.target.checked && d.hasil.filter((z) => z.pilih).length >= 3) { y.target.checked = false; return; } x.pilih = y.target.checked; pegangan().simpan(); ya.disabled = !d.hasil.some((z) => z.pilih); } }), el('span', {}, el('b', {}, x.judul), el('small', {}, x.ringkas))))), el('div', { class: 'aksi' }, ya)];
}
// Ringkasan presentasi: tanpa batas biaya Sekali jalan, karena yang bisa berbayar hanya suaranya dan harganya sudah tertulis.
function ringkasPpt(aksi) {
  if (!pt.terbuka() && !pt.kerja()) { pt.bukaLagi().then((ada) => { if (!ada) aksi.ubah('ppt'); else aksi.segar(); }, () => aksi.ubah('ppt')); return el('div', { class: 'langkahchat' }, el('p', { role: 'status' }, 'Membuka presentasimu lagi.')); }
  const kerja = pt.kerja(); return el('div', { class: 'langkahchat' }, el('dl', { class: 'ringkaschat' }, ringkasan().map(([id, nama, nilai]) => el('div', {}, el('dt', {}, nama), el('dd', {}, nilai), kerja ? null : tombol('Ubah', () => aksi.ubah(id), 'tautan', { 'aria-label': `Ubah ${nama}` })))), el('p', { class: 'petunjuk' }, pt.ringkas()),
    kerja ? [el('p', { role: 'status', id: 'pp-kerja' }, kerja), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('div', { class: 'aksi' }, tombol('Berhenti', pt.henti))] : [pt.gagal() ? el('p', { class: 'salah', role: 'alert' }, pt.gagal()) : null, el('div', { class: 'aksi' }, tombol('Jadikan video', aksi.jadippt, 'utama', { id: 'pd-jadippt' }), el('a', { class: 'biasa', href: '#/ppt' }, 'Lihat dan atur tiap slide'))]);
}
function ringkas(aksi, a) {
  if (a.jenis === 'ppt') return ringkasPpt(aksi);
  const h = pegangan(), siap = tersambung(tim().pilih.penulis.prov), pesan = el('p', { role: 'status', class: 'salah' }, salah); salah = '';
  return el('div', { class: 'langkahchat' }, el('dl', { class: 'ringkaschat' }, ringkasan().map(([id, nama, nilai]) => el('div', {}, el('dt', {}, nama), el('dd', {}, nilai), tombol('Ubah', () => aksi.ubah(id), 'tautan', { 'aria-label': `Ubah ${nama}` })))),
    a.jenis === 'prewed' && h.d().hasil !== 'kartun' ? el('p', {}, 'Pemerannya orang rekaan. Mau memakai wajah kalian sendiri? Itu perlu persetujuan, jadi diisi di ', el('a', { href: alamatFormulir(), onclick: () => batalAlur() }, 'formulirnya'), '.') : null,
    siap ? isiSekali({ kira: h.kira, mulai: (s) => aksi.mulai(s), dihitung: () => aksi.turun() }) : el('div', { class: 'aksi' }, el('p', {}, 'Tinggal satu hal: sambungkan AI-nya sekali saja. Setelah itu kamu kembali ke sini dan isianmu tetap ada.'), tombol('Sambungkan AI', () => sambungDulu({ jenis: 'buka', ke: '#/tanya' }), 'utama')),
    pesan, el('p', { class: 'petunjuk' }, 'Mau mengatur lebih rinci? ', el('a', { href: alamatFormulir(), onclick: () => batalAlur() }, a.jenis === 'lanjutan' ? 'Buka episodenya' : 'Buka formulir lengkap')));
}
export const pesanSalah = (t) => { salah = t; };

// ---------- Kartu kerja ----------
const MANUSIA = ['fakta', 'ragu', 'wajah', 'rekam', 'suara', 'pelukis', 'periksa', 'macet', 'browser'];
let luar = null; // { kerja(id), galat(id) } dari js/app.js
export const pasangKerja = (x) => { luar = x; };
// [keadaan, tulisannya]. Yang berubah hanya tulisannya = kartunya tidak digambar ulang.
export function keadaan(p, e) {
  const k = luar.kerja(e.id), h = e.sekali?.henti;
  if (sedangSekali(e) || k) return ['jalan', k?.teks || 'Menyiapkan langkah berikutnya'];
  if (videoJadi(p, e)) return ['jadi', ''];
  if (h) return [h.kenapa === 'galat' ? `galat${luar.galat(e.id)?.teks || ''}` : h.kenapa, h.teks || ''];
  return [e.sekali ? 'putus' : e.videoOk ? 'dulu' : e.cerita ? 'biasa' : 'kosong', ''];
}
export function kartuKerja(p, e, aksi) {
  const [k, teks] = keadaan(p, e), s = e.sekali, buka = (t = 'Buka episodenya', kelas = 'tautan') => el('a', { class: kelas, href: `#/p/${p.id}/${e.id}` }, t), lagi = () => { jalan(p, e); aksi.segar(); aksi.turun(); }, biaya = s?.batas ? el('p', { class: 'petunjuk', 'data-biaya': '' }, `Sudah memakai ${uang(s.pakai) || '$0'} dari batas ${uang(s.batas)}.`) : null, kotak = (...isi) => el('div', { class: `kartukerja k-${k.startsWith('galat') ? 'galat' : k}`, /* awalan k-: nama keadaannya sama dengan nama gaya lain */ 'data-k': k }, isi);
  if (k === 'jalan') return kotak(el('p', { role: 'status', 'data-teks': '' }, teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), biaya, el('div', { class: 'aksi' }, tombol('Berhenti', () => { hentikanSekali(e); aksi.segar(); aksi.turun(); }), buka('Lihat episodenya')), el('p', { class: 'petunjuk' }, 'Kamu boleh pindah halaman, asal Jadiin tetap terbuka.'));
  if (k === 'jadi') {
    const l = langkahVideo(p, e); // tombol simpan dan bagikannya sama dengan tahap Video, termasuk galeri di Android
    const n = berikutNaskah(p, e); // naskah pengguna: episode berikutnya sudah menunggu
    return kotak(el('video', { src: alamatVideo(e), controls: true, playsinline: true, preload: 'metadata', 'aria-label': `Video ${e.cerita.judul}`, onloadedmetadata: () => aksi.turun() }), el('p', {}, el('b', {}, 'Videomu sudah jadi. '), l.teks),
      el('div', { class: 'aksi' }, l.tombol.slice(0, -1), tombol('Ubah videonya', () => aksi.alur('ubah', p, e)), n ? tombol(`Lanjut episode ${p.episode.indexOf(n) + 1}`, () => aksi.lanjutan(p, n)) : tombol(p.templat ? 'Versi baru' : 'Lanjut episode', () => aksi.alur('lanjut', p))));
  }
  if (k === 'cerita') {
    const ya = tombol('Cocok, kerjakan sampai jadi', () => { s.cerita = false; lagi(); }, 'utama', { id: 'kerjacocok' });
    kiraSisa(p, e).then((x) => { const n = x.some(([, b]) => b === null) ? 0 : x.reduce((t, [, b]) => t + b, 0); if (n) ya.textContent = `Cocok, kerjakan sampai jadi (±${uang(n)})`; }).catch(() => {});
    return kotak(el('h3', {}, e.cerita.judul), el('ol', { class: 'ceritachat' }, e.cerita.adegan.map((a) => el('li', {}, tulisan(a).trim() || a.gambar))), el('div', { class: 'aksi' }, ya, tombol('Minta diubah', () => aksi.revisi(p, e)), buka('Ubah per adegan')));
  }
  if (k === 'batas') return kotak(el('p', {}, el('b', {}, 'Berhenti di batas biaya. '), teks), el('div', { class: 'aksi' }, tombol('Ubah batasnya', () => tanyaSekali({ p, e }), 'utama'), buka()));
  if (k === 'dulu') return kotak(el('p', {}, 'Videonya sudah pernah jadi. Kalau filenya hilang, bisa dibuat lagi gratis.'), el('div', { class: 'aksi' }, tombol('Buat lagi videonya', () => { rakit(p, e); aksi.segar(); }, 'utama'), tombol('Ubah videonya', () => aksi.alur('ubah', p, e)), buka()));
  if (k === 'biasa' || k === 'kosong') return kotak(el('p', {}, 'Dilanjutkan per tahap di halaman episodenya.'), el('div', { class: 'aksi' }, buka('Buka episodenya', 'utama')));
  const galat = k.startsWith('galat') ? luar.galat(e.id)?.teks || 'Ada yang gagal.' : '', sendiri = MANUSIA.includes(k), lanjut = tombol('Lanjutkan', lagi, sendiri ? 'biasa' : 'utama', { id: 'kerjalanjut' });
  return kotak(el('p', { class: galat ? 'salah' : undefined }, galat || teks || (k === 'putus' ? 'Halamannya sempat tertutup sebelum selesai. Yang sudah jadi tetap tersimpan.' : 'Dihentikan. Yang sudah jadi tetap tersimpan.')), biaya,
    el('div', { class: 'aksi' }, sendiri ? [buka('Buka episodenya', 'utama'), lanjut] : [lanjut, buka()]));
}
// Dipanggil tiap sebentar: kartunya diganti hanya kalau keadaannya berubah, supaya fokus dan videonya tidak terganggu.
export function segarkanKerja(akar, aksi) {
  for (const x of akar.querySelectorAll('[data-kerja]')) {
    const [pid, eid] = x.dataset.kerja.split('/'), p = ambil(pid), e = p?.episode.find((y) => y.id === eid); if (!e) { x.replaceChildren(el('p', { class: 'petunjuk' }, 'Episode ini sudah dihapus.')); delete x.dataset.kerja; continue; }
    const [k, teks] = keadaan(p, e), kini = x.firstElementChild;
    if (kini?.dataset.k !== k) { x.replaceChildren(kartuKerja(p, e, aksi)); if (k === 'cerita') x.scrollIntoView({ block: 'start' }); else if (x.parentElement === akar.lastElementChild) aksi.turun(); } else if (k === 'jalan') { const t = kini.querySelector('[data-teks]'), b = kini.querySelector('[data-biaya]'); if (t.textContent !== teks) t.textContent = teks; if (b && e.sekali) b.textContent = `Sudah memakai ${uang(e.sekali.pakai) || '$0'} dari batas ${uang(e.sekali.batas)}.`; }
  }
}
