import { semua, ambil, simpan, hapus, buatId, kunci } from './simpan.js';
import { GAYA, SENDIRI, labelGaya } from './gaya.js';
import { JENIS, DURASI, cariIde, tulisCerita, lama, naskahTeks } from './penulis.js';

const layar = document.getElementById('layar'), atur = document.getElementById('atur'), yakin = document.getElementById('yakin');
const TAHAP = [['ide', 'Ide'], ['cerita', 'Cerita'], ['karakter', 'Karakter'], ['gambar', 'Gambar'], ['suara', 'Suara'], ['video', 'Video']];
const kerja = new Map(); // id proyek -> { ctl, siapa, teks }
const galat = new Map(); // id proyek -> { teks, ulang, kunci }
const draf = { ide: '', jenis: 'anak', durasi: '45', gaya: 'kartun', gayaTeks: '' };

// Isi selalu lewat textContent, jadi teks dari AI tidak pernah dibaca sebagai HTML.
function el(tag, attr = {}, ...isi) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) e[k] = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...isi.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}
const gambar = (n, attr = {}) => el('img', { src: `aset/ikon/${n}.webp`, alt: '', ...attr });
const tombol = (teks, onclick, kelas = 'lebar') => el('button', { type: 'button', class: `tombol ${kelas}`, onclick }, el('span', {}, teks));
const status = (p) => (p.setuju ? 'Naskah disetujui' : p.cerita ? 'Naskah siap dicek' : p.ideas?.length ? 'Pilih idenya' : 'Belum ada ide');

// ---------- Layar depan ----------
function pilihan(nama, judul, opsi) {
  return el('fieldset', {}, el('legend', {}, judul), el('div', { class: 'pilih' }, opsi.map(([v, label]) => el('label', {},
    el('input', { type: 'radio', name: nama, value: v, checked: draf[nama] === v, onchange: () => { draf[nama] = v; const s = document.getElementById('gaya-sendiri'); if (s) s.hidden = draf.gaya !== SENDIRI; } }), el('span', {}, label)))));
}
function depan() {
  document.title = 'Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' });
  const ide = el('textarea', { id: 'ide', rows: 3, maxlength: 1000, value: draf.ide, placeholder: 'Kucing yang takut air harus menyeberang sungai', oninput: () => { draf.ide = ide.value; } });
  const mulai = (pakaiIde) => {
    pesan.textContent = '';
    if (pakaiIde && draf.ide.trim().length < 5) { pesan.textContent = 'Tulis idemu dulu, atau ketuk Carikan ide.'; ide.focus(); return; }
    if (draf.gaya === SENDIRI && !draf.gayaTeks.trim()) { pesan.textContent = 'Tulis dulu gaya gambarnya.'; return; }
    if (!kunci.gemini()) { bukaAtur('Isi kunci Gemini dulu supaya tim bisa bekerja.'); return; }
    const p = { id: buatId(), dibuat: Date.now(), ide: pakaiIde ? draf.ide.trim() : '', jenis: draf.jenis, durasi: draf.durasi, gaya: draf.gaya, gayaTeks: draf.gayaTeks.trim(), ideas: [], pilih: null, cerita: null, setuju: false };
    if (!simpan(p)) { pesan.textContent = 'Penyimpanan browser penuh atau dimatikan, jadi proyek belum bisa dibuat.'; return; }
    draf.ide = '';
    location.hash = `#/p/${p.id}`;
    mintaIde(p);
  };
  const list = semua();
  layar.replaceChildren(
    el('header', { class: 'depan' }, el('div', {}, el('h1', {}, 'Jadiin'), el('p', {}, 'Punya ide? Ceritakan di sini, timmu yang garap.')), gambar('karakter', { class: 'maskot' }),
      el('button', { type: 'button', class: 'ikon roda', 'aria-label': 'Pengaturan', onclick: () => bukaAtur() }, gambar('roda'))),
    el('label', { for: 'ide' }, 'Idemu'), ide,
    pilihan('jenis', 'Jenis cerita', JENIS), pilihan('gaya', 'Gaya gambar', [...GAYA, [SENDIRI, 'Tulis sendiri']]),
    el('div', { id: 'gaya-sendiri', hidden: draf.gaya !== SENDIRI }, el('label', { for: 'gt' }, 'Gaya gambarmu'), el('input', { id: 'gt', maxlength: 150, value: draf.gayaTeks, placeholder: 'boneka kain flanel', oninput: (e) => { draf.gayaTeks = e.target.value; } })),
    pilihan('durasi', 'Panjang video', Object.keys(DURASI).map((d) => [d, `${d} detik`])),
    pesan, tombol('Jadiin!', () => mulai(true)), tombol('Carikan ide buatku', () => mulai(false), 'lebar kuning'),
    el('h2', {}, 'Proyekku'),
    list.length ? el('div', {}, list.map((p) => el('div', { class: 'proyek' },
      el('a', { href: `#/p/${p.id}` }, gambar('proyek'), el('span', {}, el('span', { class: 'judul' }, namaProyek(p)), el('span', { class: 'kecil' }, kerja.has(p.id) ? 'Tim sedang bekerja' : status(p)))),
      el('button', { type: 'button', class: 'ikon', 'aria-label': `Hapus ${namaProyek(p)}`, onclick: () => tanyaHapus(p) }, gambar('sampah')))))
      : el('p', {}, 'Cerita pertamamu akan tersimpan di sini.'),
  );
}
const namaProyek = (p) => p.cerita?.judul || (p.pilih !== null && p.ideas[p.pilih]?.judul) || p.ide.slice(0, 60) || `Ide ${(JENIS.find((j) => j[0] === p.jenis) || JENIS[0])[1].toLowerCase()}`;

function tanya(teks, ya) {
  document.getElementById('yakin-teks').textContent = teks;
  yakin.returnValue = 'batal';
  yakin.onclose = () => { if (yakin.returnValue === 'ya') ya(); };
  yakin.showModal();
}
const tanyaHapus = (p) => tanya(`Hapus "${namaProyek(p)}"? Ini tidak bisa dibatalkan.`, () => {
  kerja.get(p.id)?.ctl.abort(); galat.delete(p.id); hapus(p.id); gambarUlang();
});

// ---------- Kerja tim ----------
async function jalankan(p, siapa, teks, tugas) {
  if (kerja.has(p.id)) return;
  if (!kunci.gemini()) { bukaAtur('Isi kunci Gemini dulu supaya tim bisa bekerja.'); return; }
  const ctl = new AbortController();
  galat.delete(p.id); kerja.set(p.id, { ctl, siapa, teks }); gambarUlang(true);
  try {
    await tugas({ key: kunci.gemini(), signal: ctl.signal });
    if (ambil(p.id) && !simpan(p)) galat.set(p.id, { teks: 'Hasilnya belum tersimpan karena penyimpanan browser penuh. Salin naskahnya dulu.' });
  } catch (e) {
    galat.set(p.id, { teks: e.kind ? e.message : 'Ada yang salah. Coba lagi.', kunci: e.kind === 'key', ulang: () => jalankan(p, siapa, teks, tugas) });
  }
  kerja.delete(p.id);
  const di = location.hash;
  if (di === `#/p/${p.id}` || !di.startsWith('#/p/')) gambarUlang(di.startsWith('#/p/'));
}
const mintaIde = (p) => jalankan(p, 'ide', 'Pencari ide sedang menyiapkan tiga versi cerita', async (o) => { p.ideas = await cariIde(p, o); p.pilih = null; });
const mintaCerita = (p, catatan) => jalankan(p, 'cerita', catatan ? 'Penulis sedang memperbaiki naskah' : 'Penulis sedang menyusun naskah', async (o) => { p.cerita = await tulisCerita(p, o, catatan); p.setuju = false; });

// ---------- Layar proyek ----------
function proyek(p) {
  document.title = `${namaProyek(p)} - Jadiin`;
  const k = kerja.get(p.id), g = galat.get(p.id);
  const kini = p.setuju ? 2 : p.cerita || p.pilih !== null ? 1 : 0;
  const isi = [];
  if (k) {
    isi.push(el('div', { class: 'kerja' }, gambar(k.siapa), el('p', { role: 'status' }, k.teks), el('p', { class: 'kecil' }, 'Biarkan halaman ini terbuka sampai selesai.'), el('button', { type: 'button', class: 'tautan', onclick: () => k.ctl.abort() }, 'Berhenti')));
  } else {
    if (g) isi.push(el('p', { role: 'alert', class: 'salah' }, g.teks), g.kunci ? tombol('Buka Pengaturan', () => bukaAtur(), 'lebar kuning') : g.ulang ? tombol('Coba lagi', g.ulang, 'lebar kuning') : null);
    if (p.cerita) isi.push(...naskah(p));
    else if (p.ideas.length) isi.push(...pilihIde(p));
    else if (!g) isi.push(el('p', {}, 'Idenya belum sempat dibuat.'), tombol('Buat ide', () => mintaIde(p)));
  }
  layar.replaceChildren(
    el('header', { class: 'atas' }, el('a', { class: 'ikon', href: '#/', 'aria-label': 'Kembali ke depan' }, gambar('panah')), el('h1', {}, namaProyek(p)),
      el('button', { type: 'button', class: 'ikon roda', 'aria-label': 'Pengaturan', onclick: () => bukaAtur() }, gambar('roda'))),
    el('ol', { class: 'tahap', 'aria-label': 'Tahap' }, TAHAP.map(([ikon, nama], i) => el('li', { class: i === kini ? 'kini' : i > kini ? 'nanti' : 'beres', 'aria-current': i === kini ? 'step' : undefined },
      gambar(ikon), i < kini ? gambar('centang', { class: 'cek', alt: 'selesai' }) : null, nama))),
    el('p', { class: 'kecil' }, `${(JENIS.find((j) => j[0] === p.jenis) || JENIS[0])[1]}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik`),
    ...isi.filter(Boolean),
  );
}

function pilihIde(p) {
  return [el('h2', {}, 'Pilih satu cerita'),
    ...p.ideas.map((i, n) => el('article', { class: 'ide' }, el('h3', {}, i.judul), el('p', {}, i.cerita), i.kejutan ? el('p', { class: 'kejutan' }, i.kejutan) : null,
      tombol('Pilih ini', () => { p.pilih = n; simpan(p); mintaCerita(p); }, 'kecil'))),
    tombol('Cari tiga ide lain', () => mintaIde(p), 'lebar kuning')];
}

function naskah(p) {
  const c = p.cerita, waktu = el('span', {}, '');
  const hitung = () => { waktu.textContent = `Kira-kira ${lama(c)} detik kalau dibacakan.`; };
  hitung();
  let t;
  const ubah = () => { hitung(); clearTimeout(t); t = setTimeout(() => simpan(p), 400); };
  const kotak = (o, f, label, rows) => el('textarea', { class: 'isi', rows, 'aria-label': label, value: o[f], oninput: (e) => { o[f] = e.target.value; ubah(); }, onchange: () => simpan(p) });
  const catatan = el('textarea', { id: 'catatan', rows: 2, maxlength: 500, placeholder: 'Akhirnya dibuat lebih lucu' });
  const pesan = el('p', { role: 'status', class: 'kecil' });
  return [
    p.setuju ? el('p', { class: 'kejutan' }, 'Naskah disetujui. Tahap Karakter sedang dibangun, jadi berhenti di sini dulu. Naskahnya sudah bisa kamu salin dan pakai.') : el('h2', {}, 'Cek naskahnya'),
    el('p', { class: 'kecil' }, 'Ketuk tulisannya untuk mengubah. ', waktu),
    el('section', { class: 'naskah' }, el('h3', {}, c.karakter.length > 1 ? 'Para tokoh' : 'Tokohnya'), ...c.karakter.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)),
      ...c.adegan.map((a, i) => el('div', { class: 'adegan' }, el('h3', {}, `Adegan ${i + 1}`), kotak(a, 'narasi', `Narasi adegan ${i + 1}`, 3), el('p', { class: 'kecil' }, `Gambar: ${a.gambar}`))),
      el('div', { class: 'adegan' }, el('h3', {}, 'Untuk unggahan'), kotak(c, 'caption', 'Caption', 3), el('p', { class: 'kecil' }, c.tagar.join(' ')))),
    c.cek.length ? el('div', {}, el('h2', {}, 'Cek dulu faktanya'), el('p', {}, 'AI bisa salah. Pastikan ini benar sebelum diunggah:'), el('ul', {}, c.cek.map((x) => el('li', {}, x)))) : null,
    p.setuju ? null : tombol('Setuju!', () => { p.setuju = true; simpan(p); gambarUlang(true); }),
    el('div', { class: 'baris' }, tombol('Salin naskah', async () => { try { await navigator.clipboard.writeText(naskahTeks(c)); pesan.textContent = 'Naskah tersalin.'; } catch { pesan.textContent = 'Browser menolak menyalin. Blok tulisannya lalu salin manual.'; } }, 'kecil'),
      tombol('Ganti ide', () => tanya('Ganti ide? Naskah yang ini akan dihapus.', () => { p.pilih = null; p.cerita = null; p.setuju = false; simpan(p); gambarUlang(true); }), 'kecil')),
    pesan,
    el('label', { for: 'catatan' }, 'Mau diubah penulis?'), catatan,
    tombol('Minta perbaikan', () => { if (catatan.value.trim()) mintaCerita(p, catatan.value.trim()); else { pesan.textContent = ''; catatan.focus(); } }, 'lebar kuning'),
  ];
}

// ---------- Pengaturan ----------
const kg = document.getElementById('k-gemini'), kp = document.getElementById('k-gambar'), ap = document.getElementById('atur-pesan');
function bukaAtur(pesan = '') {
  ap.textContent = pesan;
  for (const [i, ada] of [[kg, kunci.gemini()], [kp, kunci.gambar()]]) { i.value = ''; i.placeholder = ada ? 'Sudah tersimpan' : 'Belum diisi'; }
  if (!atur.open) atur.showModal();
}
document.getElementById('atur-simpan').onclick = () => {
  const a = kg.value.trim(), b = kp.value.trim();
  if (!a && !b) { ap.textContent = 'Belum ada kunci baru yang diisi.'; return; }
  if (/\s/.test(a + b)) { ap.textContent = 'Kunci tidak boleh berisi spasi.'; return; }
  if (b && !b.startsWith('sk_')) { ap.textContent = 'Kunci Pollinations harus berawalan sk_.'; return; }
  const ok = (!a || kunci.setGemini(a)) && (!b || kunci.setGambar(b));
  if (!ok) { ap.textContent = 'Browser menolak menyimpan. Matikan mode penyamaran, lalu coba lagi.'; return; }
  bukaAtur('Kunci tersimpan di perangkat ini.');
};
document.getElementById('atur-hapus').onclick = () => { kunci.setGemini(''); kunci.setGambar(''); bukaAtur('Semua kunci dihapus.'); };
[kg, kp].forEach((i) => { i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('atur-simpan').click(); } }; });

// ---------- Pindah layar ----------
function gambarUlang(keAtas = false) {
  const id = location.hash.match(/^#\/p\/(\w+)$/)?.[1], p = id && ambil(id);
  if (p) proyek(p); else depan();
  if (keAtas) { scrollTo(0, 0); layar.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => gambarUlang(true));
gambarUlang();
