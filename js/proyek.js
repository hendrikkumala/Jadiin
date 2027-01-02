// Layar Proyek: tiap proyek seperti folder yang berisi episode. Juga halaman satu proyek dan cadangannya.
import { semua, simpan, hapus, catatanCadangan } from './simpan.js';
import { status, judulEp, namaProyek, namaBawaan, sebutan, rincian, nomor } from './status.js';
import { tokohTetap } from './penulis.js';
import { fotoTokoh } from './pelukis.js';
import { gambarFoto, hapusFoto } from './foto.js';
import { semuaWajah } from './wajah.js';
import { berkasBahan } from './bahan.js';
import { buatCadangan, pulihkan } from './cadangan.js';
import { usulBaru } from './layarbuku.js';
import { lihatDulu } from './produser.js';
import { diApk, tempat, simpanKeHp, bagikan } from './perangkat.js';
import { el, alat, tombol, tanyaDulu, lipat } from './ui.js';
import { kotakRencana } from './rencana.js';
import { datar } from './bentuk.js';
import { semuaEdit, namaEdit } from './editan.js';
import { barisEdit } from './layaredit.js';

let app = null; // { bekerja, berhenti(e), fotoAdegan(e), episodeBaru(p), gambarUlang }
export const pasangProyek = (x) => { app = x; };
const alamat = (p, e) => `#/p/${p.id}/${e.id}`, tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

// Sampul = gambar adegan terbaru; kalau belum ada, wajah tokohnya.
function sampul(p) {
  const id = [...p.episode].reverse().flatMap((e) => (e.cerita?.adegan || []).map((a) => a.foto)).find(Boolean) || Object.values(p.foto)[0]?.id;
  return el('span', { class: id ? 'sampul' : 'sampul polos' }, id ? gambarFoto(id) : alat('rol'));
}
const beres = (p) => p.episode.filter((e) => status(p, e)[0] === 'Video selesai').length;
const hitungan = (p) => `${p.episode.length} episode${p.episode.length ? `, ${beres(p) === p.episode.length ? 'semua selesai' : `${beres(p)} selesai`}` : ''}`;
function barisEpisode(p, e, bisaHapus) {
  const [s, perlu] = status(p, e, app.bekerja(e.id));
  return el('div', { class: 'proyek' }, el('a', { href: alamat(p, e) }, el('b', { class: 'no' }, String(nomor(p, e))), el('span', {}, el('b', {}, judulEp(p, e)), el('span', { class: s === 'Video selesai' ? 'k0' : 'k1' }, s), perlu && !app.bekerja(e.id) ? `. ${perlu}.` : null)),
    bisaHapus ? tombol('Hapus', () => tanyaDulu(`Hapus "${sebutan(p, e)}"? Ini tidak bisa dibatalkan.`, 'Hapus', () => { app.berhenti(e); hapusFoto([...app.fotoAdegan(e), ...app.laguSisa([e])]); p.episode = p.episode.filter((x) => x !== e); simpan(p); app.gambarUlang(); }), 'tautan', { 'aria-label': `Hapus ${sebutan(p, e)}` }) : null);
}
const editan = () => { const l = semuaEdit(); return l.length ? el('div', { class: 'daftaredit' }, el('h2', {}, 'Edit video'), l.slice(0, 6).map((E) => el('div', {}, barisEdit(E))), el('a', { class: 'tautan', href: '#/edit' }, l.length > 6 ? `Lihat semua, ${l.length} editan` : 'Cadangkan atau hapus')) : null; };
const folder = new Map(); // id proyek -> terbuka atau tidak
export function semuaProyek(layar) {
  document.title = 'Proyek - Jadiin';
  const list = semua();
  if (!list.length) { layar.replaceChildren(el('section', { class: 'kosong' }, alat('rol'), el('h1', {}, 'Belum ada proyek'), el('p', {}, 'Satu proyek berisi satu serial: tokohnya tetap, episodenya bisa banyak.'), el('a', { class: 'utama', href: '#/' }, 'Mulai dari ide'), editan(), kotakCadangan(null))); return; }
  layar.replaceChildren(el('section', {}, el('header', {}, el('h1', {}, 'Proyek'), tombol('Proyek baru', () => app.episodeBaru(null), 'utama')),
    el('div', { class: 'rak' }, list.map((p, i) => el('details', { class: 'folder', open: folder.get(p.id) ?? i === 0, ontoggle: (x) => folder.set(p.id, x.target.open) },
      el('summary', {}, sampul(p), el('span', {}, el('b', {}, namaProyek(p)), `${hitungan(p)}. ${tanggal(p.diubah)}`)),
      el('div', { class: 'isifolder' }, p.episode.map((e) => barisEpisode(p, e)), el('div', { class: 'aksi' }, tombol(p.templat ? 'Versi baru' : 'Episode baru', () => app.episodeBaru(p)), el('a', { class: 'biasa', href: `#/p/${p.id}` }, 'Buka proyek')))))), editan(), kotakCadangan(list)));
}
// l = proyek yang dicadangkan; null = hanya memulihkan.
function kotakCadangan(l, satu = false) {
  const pesan = el('p', { role: 'status' }), t = l && catatanCadangan.baca(l), sibuk = (ya) => kotak.querySelectorAll('button').forEach((b) => { b.disabled = ya; });
  const kerjakan = async (f) => { sibuk(true); pesan.className = ''; pesan.textContent = 'Menyiapkan'; try { await f((x) => { pesan.textContent = x; }); } catch (x) { pesan.className = 'salah'; pesan.textContent = x.kind ? x.message : 'Ada yang salah. Coba lagi.'; if (!x.kind) console.warn(x); } sibuk(false); };
  const simpanFile = () => kerjakan(async (kabar) => {
    const { blob, hilang } = await buatCadangan(l, kabar), nama = `jadiin-${satu ? namaProyek(l[0]).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) : 'semua'}-${new Date().toLocaleDateString('sv-SE')}.zip`;
    let a;
    if (diApk) { kabar('Menyimpan file'); const uri = await simpanKeHp(blob, nama); a = tombol('Kirim ke Google Drive atau aplikasi lain', () => bagikan(uri, 'application/zip')); } else { const u = URL.createObjectURL(blob); a = el('a', { href: u, download: nama }, 'Unduh lagi'); a.click(); }
    catatanCadangan.isi(l);
    pesan.replaceChildren(`Cadangan ${(blob.size / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB sudah dibuat${diApk ? ' di folder Download, map Jadiin' : ''}. Simpan ${diApk ? 'juga' : 'filenya'} di Google Drive atau tempat aman lain. `, a, hilang ? `. ${hilang} berkas sudah hilang dari perangkat ini, jadi tidak ikut.` : '');
  });
  const ambilFile = () => { const f = el('input', { type: 'file', accept: '.zip,application/zip' }); f.onchange = () => { if (f.files[0]) kerjakan(async (kabar) => { const m = await pulihkan(f.files[0], kabar); app.gambarUlang(); const s = document.querySelector('.cadangan [role=status]'); if (s) s.textContent = `${m.length + m.edit.length} ${m.length ? 'proyek' : 'editan'} dipulihkan: ${[...m.map(namaProyek), ...m.edit.map(namaEdit)].join(', ')}.`; }); }; f.click(); };
  const kotak = el('div', { class: 'cadangan' }, el('h2', {}, 'Cadangan'),
    el('p', {}, l ? `${satu ? 'Naskah, tokoh, gambar, suara, dan video proyek ini' : 'Semua proyekmu'} hanya ada di ${tempat} ini. Simpan cadangan supaya tidak hilang. Kunci provider tidak ikut disimpan.` : 'Punya file cadangan Jadiin? Pulihkan di sini.'),
    l ? el('p', { class: t ? undefined : 'k1' }, t ? `Cadangan terakhir ${tanggal(t)}.` : 'Belum pernah dicadangkan.') : null,
    el('div', { class: 'aksi' }, l ? tombol(satu ? 'Simpan cadangan' : 'Simpan semua', simpanFile) : null, satu ? null : tombol('Pulihkan dari file', ambilFile)), pesan);
  return kotak;
}
export function satuProyek(layar, p) {
  document.title = `${namaProyek(p)} - Jadiin`;
  lihatDulu(p); folder.set(p.id, true);
  const nama = el('input', { id: 'nama', maxlength: 60, value: p.nama, placeholder: namaBawaan(p), onchange: () => { p.nama = nama.value.trim(); simpan(p); document.title = `${namaProyek(p)} - Jadiin`; } }), tokoh = tokohTetap(p, {});
  layar.replaceChildren(el('section', { class: `serial${datar(p) ? ' mendatar' : ''}` },
    el('header', {}, el('div', {}, el('a', { class: 'balik', href: '#/proyek' }, 'Semua proyek'), el('h1', {}, el('label', { for: 'nama', class: 'sr' }, 'Nama proyek'), nama), el('p', {}, rincian(p)))),
    el('div', { class: 'daftar' }, el('div', { class: 'judulbaris' }, el('h2', {}, 'Episode'), tombol(p.templat ? 'Versi baru' : 'Episode baru', () => app.episodeBaru(p), 'utama')), p.episode.length ? p.episode.map((e) => barisEpisode(p, e, true)) : el('p', {}, 'Belum ada episode.')),
    p.templat ? null : kotakRencana(p),
    p.album ? null : el('div', { class: 'tokoh' }, el('h2', {}, 'Tokoh tetap'), tokoh.length ? [el('p', {}, 'Dipakai lagi di episode berikutnya, dengan wajah dan suara yang sama.'), tokoh.map((k) => el('div', { class: 'orang' }, fotoTokoh(p, k.nama) ? gambarFoto(fotoTokoh(p, k.nama).id) : null, el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)))] : el('p', {}, 'Muncul setelah naskah pertama jadi.'),
      el('a', { class: 'kebuku', href: `#/p/${p.id}/buku` }, alat('buku'), el('span', {}, el('b', {}, 'Buku proyek'), usulBaru(p) ? `${usulBaru(p)} usulan menunggu kamu` : 'Yang diingat timmu tentang proyek ini'))),
    lipat('Cadangan dan lainnya', `lain${p.id}`, kotakCadangan([p], true), el('div', { class: 'aksi' }, el('a', { class: 'biasa', href: '#/tanya' }, 'Tanya Produser'),
      tombol('Hapus proyek', () => tanyaDulu(`Hapus "${namaProyek(p)}" dan semua episodenya? Ini tidak bisa dibatalkan.`, 'Hapus', () => { p.episode.forEach(app.berhenti); hapusFoto([...p.episode.flatMap(app.fotoAdegan), ...app.laguSisa(p.episode), ...Object.values(p.foto).map((f) => f.id), p.narator?.acuan?.id, ...semuaWajah(p), ...berkasBahan(p.bahan), ...Object.values(p.suara || {}).map((s) => s.acuan?.id)]); hapus(p.id); location.hash = '#/proyek'; }))))));
}
