import { semua, ambil, simpan, hapus, buatId, tim } from './simpan.js';
import { GAYA, SENDIRI, labelGaya } from './gaya.js';
import { JENIS, DURASI, cariIde, tulisCerita, lama, hitungKata, naskahTeks } from './penulis.js';
import { KATEGORI, tersambung, selesaiLogin } from './provider.js';
import { layarTim, setelahSambung, beriKabar } from './tim.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

const layar = document.getElementById('layar');
const TAHAP = [['lampu', 'Ide'], ['naskah', 'Cerita'], ['manekin', 'Karakter'], ['kamera', 'Gambar'], ['mik', 'Suara'], ['klaper', 'Video']];
const kerja = new Map(); // id proyek -> { ctl, siapa, teks }
const galat = new Map(); // id proyek -> { teks, ulang, tim }
const buka = new Map(); // id proyek -> adegan yang sedang dibuka
const jenisOf = (p) => (JENIS.find((j) => j[0] === p.jenis) || JENIS[0])[1];
const status = (p) => (p.setuju ? 'Naskah disetujui' : p.cerita ? 'Naskah siap dicek' : p.ideas?.length ? 'Pilih idenya' : 'Belum ada ide');
const namaProyek = (p) => p.cerita?.judul || (p.pilih !== null && p.ideas[p.pilih]?.judul) || p.ide.slice(0, 60) || `Ide ${jenisOf(p).toLowerCase()}`;
const tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

// Isian layar depan disimpan sementara, supaya tidak hilang saat pindah halaman untuk login.
const DRAF = 'jadiin.draf', draf = { ide: '', jenis: 'anak', durasi: '45', gaya: 'kartun', gayaTeks: '' };
try { Object.assign(draf, JSON.parse(sessionStorage.getItem(DRAF))); } catch {}
const simpanDraf = () => { try { sessionStorage.setItem(DRAF, JSON.stringify(draf)); } catch {} };

function keTim(teks) { beriKabar(teks, true); location.hash = '#/tim'; }
function siapaPenulis() {
  const p = tim().pilih.penulis, siap = tersambung(p.prov);
  return el('p', { class: 'siapa' }, siap ? `Penulis: ${p.nama}, ` : 'Penulis belum tersambung. ', siap ? el('b', { class: `k${p.kat}` }, `${KATEGORI[p.kat][0].toLowerCase()} (${p.harga})`) : null, siap ? '. ' : null, el('a', { href: '#/tim' }, siap ? 'Ganti' : 'Sambungkan'));
}

// ---------- Layar depan ----------
function pilihan(nama, judul, opsi) {
  const s = el('select', { onchange: () => { draf[nama] = s.value; simpanDraf(); const g = document.getElementById('gaya-sendiri'); g.hidden = draf.gaya !== SENDIRI; } }, opsi.map(([v, label]) => el('option', { value: v }, label)));
  s.value = draf[nama];
  return el('label', {}, judul, s);
}
const lembar = (a, i) => el('span', { class: 'bk' }, el('b', {}, String(i + 1)), el('span', {}, a.gambar || a.narasi));
function depan() {
  document.title = 'Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' });
  const ide = el('textarea', { id: 'ide', rows: 4, maxlength: 1000, value: draf.ide, placeholder: 'Kucing yang takut air harus menyeberang sungai', oninput: () => { draf.ide = ide.value; pesan.textContent = ''; simpanDraf(); } });
  const mulai = (pakaiIde) => {
    pesan.textContent = '';
    if (pakaiIde && draf.ide.trim().length < 5) { pesan.textContent = 'Tulis idemu dulu, atau ketuk Carikan ide.'; ide.focus(); return; }
    if (draf.gaya === SENDIRI && !draf.gayaTeks.trim()) { pesan.textContent = 'Tulis dulu gaya gambarnya.'; return; }
    if (!tersambung(tim().pilih.penulis.prov)) { keTim('Sambungkan dulu satu provider untuk Penulis. Idemu tetap tersimpan.'); return; }
    const p = { id: buatId(), dibuat: Date.now(), ide: pakaiIde ? draf.ide.trim() : '', jenis: draf.jenis, durasi: draf.durasi, gaya: draf.gaya, gayaTeks: draf.gayaTeks.trim(), ideas: [], pilih: null, cerita: null, setuju: false };
    if (!simpan(p)) { pesan.textContent = 'Penyimpanan browser penuh atau dimatikan, jadi proyek belum bisa dibuat.'; return; }
    draf.ide = ''; simpanDraf();
    location.hash = `#/p/${p.id}`;
    mintaIde(p);
  };
  const list = semua(), akhir = list[0];
  layar.replaceChildren(el('section', { class: 'depan' },
    el('div', { class: 'tulis' }, el('h1', {}, el('label', { for: 'ide' }, 'Ceritakan idemu.')),
      el('div', { class: 'kotak' }, ide,
        el('div', { id: 'gaya-sendiri', class: 'gaya', hidden: draf.gaya !== SENDIRI }, el('label', { for: 'gt' }, 'Gaya gambarmu'), el('input', { id: 'gt', maxlength: 150, value: draf.gayaTeks, placeholder: 'boneka kain flanel', oninput: (e) => { draf.gayaTeks = e.target.value; simpanDraf(); } })),
        el('div', { class: 'atur' }, pilihan('jenis', 'Jenis', JENIS), pilihan('gaya', 'Gaya', [...GAYA, [SENDIRI, 'Tulis sendiri']]), pilihan('durasi', 'Durasi', Object.keys(DURASI).map((d) => [d, `${d} detik`])))),
      pesan, el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false))), siapaPenulis()),
    akhir ? el('a', { class: 'lanjut', href: `#/p/${akhir.id}` },
      akhir.cerita ? el('div', { class: 'pita' }, akhir.cerita.adegan.slice(0, 4).map(lembar)) : null,
      el('div', {}, el('h2', {}, `Lanjutkan ${namaProyek(akhir)}`), el('p', {}, kerja.has(akhir.id) ? 'Tim sedang bekerja.' : `${status(akhir)}.`)))
      : el('figure', { class: 'lanjut contoh' }, el('div', { class: 'pita' }, [1, 2, 3, 4].map((n) => el('img', { src: `aset/film/f${n}.webp`, alt: '' }))), el('figcaption', {}, 'Contoh suasana cerita misteri. Proyekmu nanti muncul di sini.')),
    list.length ? el('div', { class: 'daftar' }, el('h2', {}, 'Proyekku'), list.map((p) => el('div', { class: 'proyek' },
      el('a', { href: `#/p/${p.id}` }, el('b', {}, namaProyek(p)), kerja.has(p.id) ? 'Tim sedang bekerja' : status(p)), el('time', {}, tanggal(p.diubah || p.dibuat)),
      tombol('Hapus', () => tanyaHapus(p), 'tautan', { 'aria-label': `Hapus ${namaProyek(p)}` })))) : null));
}
const tanyaHapus = (p) => tanyaDulu(`Hapus "${namaProyek(p)}"? Ini tidak bisa dibatalkan.`, 'Hapus', () => {
  kerja.get(p.id)?.ctl.abort(); galat.delete(p.id); hapus(p.id); gambarUlang();
});

// ---------- Kerja tim ----------
async function jalankan(p, siapa, teks, tugas) {
  if (kerja.has(p.id)) return;
  if (!tersambung(tim().pilih.penulis.prov)) { keTim('Sambungkan dulu satu provider untuk Penulis.'); return; }
  const ctl = new AbortController();
  galat.delete(p.id); kerja.set(p.id, { ctl, siapa, teks }); gambarUlang(true);
  try {
    await tugas({ signal: ctl.signal });
    if (ambil(p.id) && !simpan(p)) galat.set(p.id, { teks: 'Hasilnya belum tersimpan karena penyimpanan browser penuh. Salin naskahnya dulu.' });
  } catch (e) {
    galat.set(p.id, { teks: e.kind ? e.message : 'Ada yang salah. Coba lagi.', tim: e.kind === 'key' || e.kind === 'model', ulang: () => jalankan(p, siapa, teks, tugas) });
  }
  kerja.delete(p.id);
  // Jangan menggambar ulang layar lain: pengguna mungkin sedang mengetik di sana.
  if (location.hash === `#/p/${p.id}`) gambarUlang(true);
}
const mintaIde = (p) => jalankan(p, 'lampu', 'Pencari ide sedang menyiapkan tiga versi cerita', async (o) => { p.ideas = await cariIde(p, o); p.pilih = null; });
const mintaCerita = (p, catatan) => jalankan(p, 'naskah', catatan ? 'Penulis sedang memperbaiki naskah' : 'Penulis sedang menyusun naskah', async (o) => { p.cerita = await tulisCerita(p, o, catatan); p.setuju = false; buka.set(p.id, 0); });

// ---------- Papan adegan ----------
function papanKosong() {
  document.title = 'Papan adegan - Jadiin';
  layar.replaceChildren(el('section', { class: 'kosong' }, alat('rol'), el('h1', {}, 'Belum ada proyek'), el('p', {}, 'Tulis satu ide, lalu naskahnya tersusun per adegan di sini.'), el('a', { class: 'utama', href: '#/' }, 'Mulai dari ide')));
}
function proyek(p) {
  document.title = `${namaProyek(p)} - Jadiin`;
  const k = kerja.get(p.id), g = galat.get(p.id), kini = p.setuju ? 2 : p.cerita || p.pilih !== null ? 1 : 0, isi = [];
  if (k) {
    isi.push(el('div', { class: 'kerja' }, alat(k.siapa), el('p', { role: 'status' }, k.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('p', {}, 'Biarkan halaman ini terbuka sampai selesai.'), tombol('Berhenti', () => k.ctl.abort())));
  } else {
    if (g) isi.push(el('div', { class: 'galat' }, el('p', { role: 'alert' }, g.teks), el('div', { class: 'aksi' }, g.ulang ? tombol('Coba lagi', g.ulang, 'utama') : null, g.tim ? el('a', { class: 'biasa', href: '#/tim' }, 'Buka Tim & provider') : null)));
    if (p.cerita) isi.push(...papan(p));
    else if (p.ideas.length) isi.push(...pilihIde(p));
    else if (!g) isi.push(el('p', {}, 'Idenya belum sempat dibuat.'), el('div', { class: 'aksi' }, tombol('Buat ide', () => mintaIde(p), 'utama')));
  }
  layar.replaceChildren(el('section', { class: 'proyekku' },
    el('header', {}, el('div', {}, el('h1', {}, namaProyek(p)), el('p', {}, `${jenisOf(p)}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik`)),
      p.cerita && !k ? (p.setuju ? el('strong', { class: 'k0' }, 'Naskah disetujui') : tombol('Setujui naskah', () => { p.setuju = true; simpan(p); gambarUlang(true); }, 'utama')) : null),
    el('ol', { class: 'tahap', 'aria-label': 'Tahap' }, TAHAP.map(([ikon, nama], i) => el('li', { class: i === kini ? 'kini' : i > kini ? 'nanti' : 'ok', 'aria-current': i === kini ? 'step' : undefined }, alat(ikon), nama))),
    ...isi.filter(Boolean)));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}
function pilihIde(p) {
  return [el('h2', {}, 'Pilih satu cerita'),
    el('div', { class: 'ide' }, p.ideas.map((i, n) => el('article', {}, el('h3', {}, i.judul), el('p', {}, i.cerita), i.kejutan ? el('p', { class: 'kejutan' }, i.kejutan) : null, tombol('Pilih ini', () => { p.pilih = n; simpan(p); mintaCerita(p); }, 'utama')))),
    el('div', { class: 'aksi' }, tombol('Cari tiga ide lain', () => mintaIde(p))), siapaPenulis()];
}
function papan(p) {
  const c = p.cerita, adegan = c.adegan, detik = (a) => Math.max(1, Math.round(hitungKata(a.narasi) / 2.2));
  let n = Math.min(buka.get(p.id) || 0, adegan.length - 1), t;
  const simpanNanti = () => { clearTimeout(t); t = setTimeout(() => simpan(p), 400); };
  const isian = (o, f, attr) => { const e = el('textarea', { ...attr, value: o[f], oninput: () => { o[f] = e.value; tumbuh(e); simpanNanti(); hitung(); }, onchange: () => simpan(p) }); return e; };
  const besar = el('p', {}), teks = el('span', {}), nomor = el('b', {}), judul = el('h2', {}), gambar = el('p', {}), siapa = el('p', {}), waktu = el('span', {});
  const narasi = el('textarea', { id: 'narasi', rows: 4, oninput: () => { adegan[n].narasi = narasi.value; teks.textContent = narasi.value; tumbuh(narasi); simpanNanti(); hitung(); }, onchange: () => simpan(p) });
  const kartu = adegan.map((a, i) => el('button', { type: 'button', onclick: () => buat(i) }, lembar(a, i), el('small', {})));
  const klip = adegan.map((a, i) => el('button', { type: 'button', 'aria-label': `Buka adegan ${i + 1}`, onclick: () => buat(i) }, String(i + 1)));
  const lanjut = tombol('Adegan berikutnya', () => buat((n + 1) % adegan.length));
  function hitung() {
    adegan.forEach((a, i) => { kartu[i].lastChild.textContent = `${i + 1}. ${detik(a)} detik`; klip[i].style.flexGrow = detik(a); });
    waktu.textContent = `Kira-kira ${lama(c)} detik kalau dibacakan. Targetnya ${p.durasi} detik.`;
  }
  function buat(i) {
    n = i; buka.set(p.id, i);
    const a = adegan[i];
    judul.textContent = `Adegan ${i + 1}`; nomor.textContent = i + 1; besar.textContent = a.gambar; teks.textContent = a.narasi; narasi.value = a.narasi; gambar.textContent = a.gambar || 'Belum ada.';
    siapa.textContent = a.siapa.length ? a.siapa.join(', ') : 'Tidak ada tokoh';
    [kartu, klip].forEach((l) => l.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i))));
    lanjut.textContent = i === adegan.length - 1 ? 'Kembali ke adegan 1' : 'Adegan berikutnya';
    if (kartu[i].isConnected) { tumbuh(narasi); const d = kartu[i].parentNode; d.scrollTo({ left: kartu[i].offsetLeft - d.offsetLeft - 40, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  hitung(); buat(n);
  const catatan = el('textarea', { id: 'catatan', rows: 3, maxlength: 500, placeholder: 'Akhirnya dibuat lebih lucu', oninput: () => tumbuh(catatan) }), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await navigator.clipboard.writeText(naskahTeks(c)); pesan.textContent = 'Naskah tersalin.'; } catch { pesan.textContent = 'Browser menolak menyalin. Blok tulisannya, lalu salin sendiri.'; } };
  return [
    p.setuju ? el('p', { class: 'kabar' }, 'Tahap Karakter sedang dibangun. Sementara itu, naskahnya sudah bisa kamu salin dan pakai.') : null,
    el('div', { class: 'papan' },
      el('figure', { class: 'layar' }, nomor, besar, el('figcaption', {}, teks)),
      el('div', { class: 'adegan' }, kartu),
      el('div', { class: 'periksa' }, judul, el('label', { for: 'narasi' }, 'Narasi'), narasi, el('h3', {}, 'Yang terlihat'), gambar, el('h3', {}, 'Tokoh di adegan ini'), siapa, lanjut),
      el('div', { class: 'waktu' }, el('div', { class: 'klip' }, klip), el('p', {}, waktu))),
    el('div', { class: 'bawah' },
      el('div', {}, el('h2', {}, c.karakter.length > 1 ? 'Para tokoh' : 'Tokohnya'), c.karakter.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)),
        c.cek.length ? [el('h2', {}, 'Cek dulu faktanya'), el('p', {}, 'AI bisa salah. Pastikan ini benar sebelum diunggah:'), el('ul', {}, c.cek.map((x) => el('li', {}, x)))] : null),
      el('div', {}, el('h2', {}, 'Untuk unggahan'), isian(c, 'caption', { rows: 3, 'aria-label': 'Caption' }), el('p', {}, c.tagar.join(' ')), el('div', { class: 'aksi' }, tombol('Salin naskah', salin)), pesan),
      el('div', {}, el('h2', {}, el('label', { for: 'catatan' }, 'Mau diubah Penulis?')), catatan, el('div', { class: 'aksi' }, tombol('Minta perbaikan', () => { if (catatan.value.trim()) mintaCerita(p, catatan.value.trim()); else catatan.focus(); }),
        tombol('Ganti ide', () => tanyaDulu('Ganti ide? Naskah yang ini akan dihapus.', 'Ganti ide', () => { p.pilih = null; p.cerita = null; p.setuju = false; simpan(p); gambarUlang(true); }))), siapaPenulis())),
  ];
}

// ---------- Pindah layar ----------
function gambarUlang(keAtas = false) {
  let di = location.hash;
  if (di === '#/papan') { const p = semua()[0]; if (p) { di = `#/p/${p.id}`; history.replaceState(null, '', di); } }
  const id = di.match(/^#\/p\/(\w+)$/)?.[1], p = id && ambil(id), l = di === '#/tim' ? 'tim' : p || di === '#/papan' ? 'papan' : 'depan';
  if (l === 'tim') layarTim(layar, () => { if (location.hash === '#/tim') gambarUlang(); }); else if (p) proyek(p); else if (l === 'papan') papanKosong(); else depan();
  document.querySelectorAll('.nav a').forEach((a) => { if (a.dataset.l === l) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keAtas) { scrollTo(0, 0); layar.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => { if (location.hash !== '#/tim') beriKabar(''); gambarUlang(true); });
let lebar = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lebar) { lebar = innerWidth; layar.querySelectorAll('.proyekku textarea').forEach(tumbuh); } });

(async () => {
  try {
    const kembali = /[?&](code|error)=/.test(location.search);
    if (kembali) beriKabar('Menyelesaikan login.');
    const selesai = selesaiLogin();
    if (kembali && location.hash !== '#/tim') history.replaceState(null, '', '#/tim');
    gambarUlang();
    const prov = await selesai;
    if (prov) { await setelahSambung(prov); gambarUlang(); }
  } catch (e) { beriKabar(e.kind ? e.message : 'Login belum selesai. Coba lagi.', true); gambarUlang(); }
})();
