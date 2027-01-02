// Panel "Bahan sendiri": di halaman Buat, di Buku proyek, dan pilihannya di tiap adegan. Aturan isinya di js/bahan.js.
import { simpan, tim } from './simpan.js';
import { gambarFoto, hapusFoto } from './foto.js';
import { tersambung } from './provider.js';
import { tokohTetap } from './penulis.js';
import { IZIN, KET_IZIN, titipFoto, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { barisFoto } from './kartuwajah.js';
import { RUPA, labelRupa, MAKS_BAHAN, MAKS_TOKOH, MAKS_ADEGAN, bahan, alatBahan, fotoBahan, maksFoto, terpakai, masukkan, keluarkan, bahanBaru, bacaBahan } from './bahan.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

// Formulir yang sedang diisi. Tetap ada walau layarnya digambar ulang.
let isian = null; // { untuk, b, lama, izin, pesan, galat, sibuk, baru: [id foto yang belum disimpan] }
const kecil = (t) => String(t || '').trim().toLowerCase();
const tutup = () => { if (isian) { isian.ctl?.abort(); buangTitipan(isian.baru); } isian = null; };

// tuan = { p } untuk proyek yang sudah ada, atau { l, simpan } untuk isian proyek baru.
export function panelBahan(tuan, terbuka = false) {
  const p = tuan.p || null, id = p ? p.id : tuan.id || 'baru', kotak = el('div', { class: 'isibahan' }), semua = () => (p ? bahan(p) : tuan.l);
  if (isian && isian.untuk !== id) tutup();
  if (!p) tuan.l.forEach((b) => { b.foto = masihTitip(b.foto || []); if (!b.foto.length) b.asli = false; }); // foto titipan dibersihkan setelah sehari
  const segarkan = () => { if (kotak.isConnected) { isi(); kotak.querySelectorAll('textarea').forEach(tumbuh); const n = document.getElementById('jumlahbahan'); if (n) n.textContent = ringkas(); } };
  const ringkas = () => (semua().length ? semua().map((b) => b.nama).join(', ') : 'Tokoh, lokasi, baju, atau benda dari fotomu. Kosong berarti dikarang timmu.');
  const buka = (b, lama = null) => { tutup(); isian = { untuk: id, b, lama, izin: !!b.asli, pesan: '', baru: [], sibuk: false }; segarkan(); kotak.querySelector('.formbahan')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };

  function isi() {
    const l = semua(), penuh = l.length >= MAKS_BAHAN;
    kotak.replaceChildren(...[
      l.length ? el('ul', { class: 'daftarbahan' }, l.filter((b) => b.id !== isian?.lama?.id).map(baris)) : null,
      isian ? formulir() : penuh ? el('p', { class: 'petunjuk' }, `Sudah ${MAKS_BAHAN} bahan. Hapus satu kalau mau menambah.`)
        : el('div', { class: 'rupa' }, RUPA.map(([j, nama, ikon]) => el('button', { type: 'button', onclick: () => buka(bahanBaru(j)), disabled: j === 'tokoh' && l.filter((b) => b.jenis === 'tokoh').length >= MAKS_TOKOH }, alat(ikon), el('span', {}, nama)))),
    ].filter(Boolean));
  }
  function baris(b) {
    const foto = fotoBahan(p, b)[0];
    return el('li', {}, foto ? gambarFoto(foto, b.nama) : alat(RUPA.find(([j]) => j === b.jenis)[2], { class: 'polos' }),
      el('div', {}, el('b', {}, b.nama), el('small', {}, `${labelRupa(b.jenis)}${b.untuk ? `, dipakai ${b.untuk}` : b.asli ? ', wajah asli' : ''}`), el('p', {}, b.teks)),
      isian ? null : el('div', { class: 'kecil' }, tombol('Ubah', () => buka({ ...b, foto: [...fotoBahan(p, b)] }, b), 'tautan', { 'aria-label': `Ubah ${b.nama}` }), tombol('Hapus', () => buang(b), 'tautan', { 'aria-label': `Hapus ${b.nama}` })));
  }
  function buang(b) {
    const f = () => { if (p) keluarkan(p, b); else { buangTitipan(b.foto || []); tuan.simpan(tuan.l = tuan.l.filter((x) => x.id !== b.id)); } segarkan(); };
    if (p && terpakai(p, b)) tanyaDulu(b.jenis === 'tokoh' ? `Hapus ${b.nama} dari bahan? Tokohnya tetap ada di episode yang sudah dibuat.` : `Hapus ${b.nama}? Gambar adegan yang sudah jadi tidak berubah.`, 'Hapus', f); else f();
  }
  function formulir() {
    const s = isian, b = s.b, [, namaRupa, , contoh] = RUPA.find(([j]) => j === b.jenis), kunci = !!s.lama && terpakai(p, s.lama) && b.jenis === 'tokoh';
    const nama = el('input', { id: 'bh-nama', class: 'isi', maxlength: 40, value: b.nama, placeholder: contoh.nama, disabled: kunci, oninput: () => { b.nama = nama.value; } });
    const ket = el('textarea', { id: 'bh-teks', rows: 2, maxlength: 500, value: b.teks, placeholder: contoh.teks, oninput: () => { b.teks = ket.value; b.en = b.kunci = ''; tumbuh(ket); } });
    const orang = b.jenis === 'baju' ? [...new Set([...semua().filter((x) => x.jenis === 'tokoh').map((x) => x.nama), ...(p ? tokohTetap(p, {}).map((k) => k.nama) : [])])] : [];
    const untuk = orang.length ? el('select', { id: 'bh-untuk', onchange: () => { b.untuk = untuk.value; } }, el('option', { value: '' }, 'Terserah ceritanya'), orang.map((n) => el('option', { value: n }, n))) : null;
    if (untuk) untuk.value = b.untuk || '';
    const pesan = el('p', { id: 'bh-pesan', role: 'status', class: s.galat ? 'salah' : 'petunjuk' }, s.pesan);
    const sambung = s.galat && !tersambung(tim().pilih.penulis.prov) ? el('a', { class: 'tautan', href: '#/tim' }, 'Pilih timmu dulu') : null;
    return el('div', { class: 'formbahan' }, el('h3', {}, s.lama ? `Ubah ${s.lama.nama}` : `${namaRupa} baru`),
      el('div', { class: 'gambarbahan' }, barisFoto(b.foto, { id: 'bh-foto', nama: b.nama || namaRupa.toLowerCase(), sibuk: s.sibuk, maks: maksFoto(b), tambah: () => pilihFoto(baca), buang: (i) => { const x = b.foto[i]; b.foto = b.foto.filter((y) => y !== x); if (s.baru.includes(x)) { s.baru = s.baru.filter((y) => y !== x); buangTitipan([x]); } if (!b.foto.length) { b.asli = false; s.izin = false; } s.pesan = ''; segarkan(); } }),
        el('p', { class: 'petunjuk' }, b.jenis === 'tokoh' ? 'Foto orang, hewan, boneka, atau gambar buatanmu. Tanpa gambar juga bisa.' : `Foto ${namaRupa.toLowerCase()}nya, sebaiknya tanpa wajah orang. Tanpa gambar juga bisa.`)),
      pesan, sambung,
      el('label', { for: 'bh-nama' }, 'Nama'), nama, kunci ? el('p', { class: 'petunjuk' }, 'Namanya sudah dipakai di naskah, jadi tidak bisa diganti.') : null,
      el('label', { for: 'bh-teks' }, 'Seperti apa'), ket,
      untuk ? [el('label', { for: 'bh-untuk' }, 'Dipakai siapa'), untuk] : null,
      b.asli ? [el('label', { class: 'izin' }, el('input', { id: 'bh-izin', type: 'checkbox', checked: s.izin, onchange: (x) => { s.izin = x.target.checked; } }), el('span', {}, IZIN)), el('p', { class: 'petunjuk' }, KET_IZIN)] : null,
      el('div', { class: 'aksi' }, tombol('Simpan', simpanIsian, 'biasa', { disabled: s.sibuk, id: 'bh-simpan' }), tombol('Batal', () => { tutup(); segarkan(); }, 'tautan')));
  }
  async function baca(file) {
    const s = isian, b = s.b, catat = (pesan, galat) => { s.pesan = pesan; s.galat = !!galat; s.sibuk = false; };
    if (!tersambung(tim().pilih.penulis.prov)) { catat('Gambarnya perlu dilihat AI dulu, jadi timmu harus tersambung. Tanpa gambar juga bisa: tulis cirinya.', true); segarkan(); return; }
    s.sibuk = true; s.galat = false; s.pesan = 'Pemeriksa sedang melihat gambarnya.'; s.ctl = new AbortController(); segarkan();
    try {
      const x = await bacaBahan(file, b.jenis, { signal: s.ctl.signal, tagih: () => {}, kabar: () => {} }, b.asli && b.foto.length > 0);
      if (isian !== s) return;
      if (x.pakai) { const id = await titipFoto(file); if (isian !== s) { buangTitipan([id]); return; } s.baru.push(id); b.foto = [...b.foto, id].slice(0, x.asli ? 3 : 1); }
      if (!b.asli || !b.teks) Object.assign(b, { teks: x.teks, en: x.en, kunci: x.kunci });
      b.asli = x.asli;
      catat(!x.pakai ? `Ada wajah orang di foto itu, jadi hanya keterangan ${labelRupa(b.jenis).toLowerCase()}nya yang dipakai. Supaya lebih persis, pakai foto tanpa wajah.` : x.asli ? 'Fotonya bagus. Tambah dari sudut lain supaya makin mirip, boleh dilewati.' : 'Cirinya sudah ditulis di bawah. Ubah kalau ada yang kurang pas.');
    } catch (x) { if (isian !== s || x.kind === 'stop') return; if (!x.kind) console.warn(x); catat(x.kind ? x.message : 'Gambarnya belum bisa dibaca. Coba lagi.', true); }
    segarkan();
    if (!b.nama) document.getElementById('bh-nama')?.focus({ preventScroll: true });
  }
  function simpanIsian() {
    const s = isian, b = s.b, salah = (t, ke) => { s.pesan = t; s.galat = true; segarkan(); document.getElementById(ke)?.focus({ preventScroll: true }); };
    b.nama = b.nama.trim().replace(/\s+/g, ' '); b.teks = b.teks.trim();
    if (!b.nama) return salah('Beri nama dulu, supaya timmu tahu harus menyebutnya apa.', 'bh-nama');
    if (semua().some((x) => x.id !== b.id && kecil(x.nama) === kecil(b.nama)) || !s.lama && p && b.jenis === 'tokoh' && tokohTetap(p, {}).some((k) => kecil(k.nama) === kecil(b.nama))) return salah(`Nama ${b.nama} sudah dipakai. Pakai nama lain.`, 'bh-nama');
    if (b.teks.length < 5) return salah('Tulis cirinya, atau masukkan gambarnya.', 'bh-teks');
    if (b.asli && !s.izin) return salah('Centang dulu persetujuannya.', 'bh-izin');
    const pakai = b.foto, buangan = s.lama ? fotoBahan(p, s.lama).filter((x) => !pakai.includes(x)) : [];
    if (p) {
      masukkan(p, [b]);
      if (!simpan(p)) return salah('Penyimpanan perangkat penuh, jadi belum tersimpan.', 'bh-simpan');
      lunas(pakai); hapusFoto(buangan);
    } else { const l = tuan.l; tuan.simpan(tuan.l = s.lama ? l.map((x) => (x.id === b.id ? b : x)) : [...l, b]); buangTitipan(buangan); }
    buangTitipan(s.baru.filter((x) => !pakai.includes(x)));
    isian = null; segarkan();
    return undefined;
  }
  isi();
  return el('div', { class: 'bahan' }, terbuka ? kotak : el('details', { open: !!isian || semua().length > 0 }, el('summary', {}, alat('manekin'), el('span', {}, el('b', {}, 'Bahan sendiri'), el('small', { id: 'jumlahbahan' }, ringkas()))), kotak));
}

// Di papan adegan: bahan mana yang terlihat di adegan ini. Yang dipilih pengguna dipakai saat gambarnya dibuat ulang.
export function pilihBahan(p, e, a, berubah = () => {}) {
  const l = alatBahan(p), ke = el('a', { href: `#/p/${p.id}/buku` }, l.length ? 'Tambah atau ubah bahan' : 'Tambah lokasi, baju, atau benda');
  if (!l.length) return el('p', { class: 'siapa' }, 'Mau tempat atau benda tertentu? ', ke);
  const kotak = el('div', { class: 'pilihbahan' }), pesan = el('p', { role: 'status', class: 'petunjuk' });
  const gambar = () => kotak.replaceChildren(...l.map((b) => {
    const ada = (a.bahan || []).includes(b.id), t = el('button', { type: 'button', 'aria-pressed': String(ada), onclick: () => ganti(b, !ada) }, b.foto?.length ? gambarFoto(b.foto[0]) : alat(RUPA.find(([j]) => j === b.jenis)[2], { class: 'polos' }), el('span', {}, b.nama));
    t.dataset.b = b.id;
    return t;
  }));
  function ganti(b, ya) {
    // Satu adegan hanya punya satu tempat, jadi lokasi yang baru menggantikan yang lama.
    const lain = (a.bahan || []).filter((x) => x !== b.id && !(ya && b.jenis === 'lokasi' && l.find((y) => y.id === x)?.jenis === 'lokasi'));
    if (ya && lain.length >= MAKS_ADEGAN) { pesan.textContent = `Paling banyak ${MAKS_ADEGAN} bahan di satu adegan, supaya gambarnya tidak kacau.`; return; }
    a.bahan = ya ? [...lain, b.id] : lain;
    simpan(p, e); gambar(); berubah();
    pesan.textContent = a.foto ? 'Gambar ulang adegan ini supaya perubahannya terlihat.' : '';
    kotak.querySelector(`[data-b="${b.id}"]`)?.focus({ preventScroll: true });
  }
  gambar();
  return el('div', { class: 'bahanadegan' }, el('h3', {}, 'Bahan di adegan ini'), kotak, pesan, el('p', { class: 'siapa' }, ke));
}
