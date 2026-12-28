import { semua, ambil, simpan, hapus, buatId, episodeBaru, tim } from './simpan.js';
import { GAYA, SENDIRI } from './gaya.js';
import { JENIS, DURASI, cariIde, tulisCerita, tokohTetap, lama, hitungKata, naskahTeks } from './penulis.js';
import { status, nomor, judulEp, namaProyek, sebutan, ringkas, pending, rincian } from './status.js';
import { KATEGORI, tersambung, selesaiLogin } from './provider.js';
import { layarProduser, lihatDulu } from './produser.js';
import { layarTim, setelahSambung, beriKabar } from './tim.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

const layar = document.getElementById('layar');
const TAHAP = [['lampu', 'Ide'], ['naskah', 'Cerita'], ['manekin', 'Karakter'], ['kamera', 'Gambar'], ['mik', 'Suara'], ['klaper', 'Video']];
const kerja = new Map(); // id episode -> { ctl, siapa, teks }
const galat = new Map(); // id episode -> { teks, ulang, tim }
const buka = new Map(); // id episode -> adegan yang sedang dibuka
const bekerja = (id) => kerja.has(id);
const tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

// Isian layar depan disimpan sementara, supaya tidak hilang saat pindah halaman untuk login.
const DRAF = 'jadiin.draf', draf = { ide: '', jenis: 'anak', durasi: '45', gaya: 'kartun', gayaTeks: '' };
try { Object.assign(draf, JSON.parse(sessionStorage.getItem(DRAF))); } catch {}
const simpanDraf = () => { try { sessionStorage.setItem(DRAF, JSON.stringify(draf)); } catch {} };

const drafEp = new Map(); // id proyek -> ide episode yang sedang diketik
const alamat = (p, e) => `#/p/${p.id}/${e.id}`;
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
    const e = episodeBaru(pakaiIde ? draf.ide.trim() : '');
    const p = { id: buatId(), dibuat: Date.now(), nama: '', jenis: draf.jenis, durasi: draf.durasi, gaya: draf.gaya, gayaTeks: draf.gayaTeks.trim(), tokoh: [], episode: [e] };
    if (!simpan(p)) { pesan.textContent = 'Penyimpanan browser penuh atau dimatikan, jadi proyek belum bisa dibuat.'; return; }
    draf.ide = ''; simpanDraf();
    location.hash = alamat(p, e);
    mintaIde(p, e);
  };
  const akhir = semua()[0], ep = akhir && (pending(akhir, bekerja) || akhir.episode.at(-1));
  layar.replaceChildren(el('section', { class: 'depan' },
    el('div', { class: 'tulis' }, el('h1', {}, el('label', { for: 'ide' }, 'Ceritakan idemu.')),
      el('div', { class: 'kotak' }, ide,
        el('div', { id: 'gaya-sendiri', class: 'gaya', hidden: draf.gaya !== SENDIRI }, el('label', { for: 'gt' }, 'Gaya gambarmu'), el('input', { id: 'gt', maxlength: 150, value: draf.gayaTeks, placeholder: 'boneka kain flanel', oninput: (e) => { draf.gayaTeks = e.target.value; simpanDraf(); } })),
        el('div', { class: 'atur' }, pilihan('jenis', 'Jenis', JENIS), pilihan('gaya', 'Gaya', [...GAYA, [SENDIRI, 'Tulis sendiri']]), pilihan('durasi', 'Durasi', Object.keys(DURASI).map((d) => [d, `${d} detik`])))),
      pesan, el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false))), siapaPenulis()),
    ep ? el('a', { class: 'lanjut', href: alamat(akhir, ep) },
      ep.cerita ? el('div', { class: 'pita' }, ep.cerita.adegan.slice(0, 4).map(lembar)) : null,
      el('div', {}, el('h2', {}, `Lanjutkan ${namaProyek(akhir)}`), el('p', {}, `Episode ${nomor(akhir, ep)}. ${status(ep, bekerja(ep.id))[0]}.`)))
      : el('figure', { class: 'lanjut contoh' }, el('div', { class: 'pita' }, [1, 2, 3, 4].map((n) => el('img', { src: `aset/film/f${n}.webp`, alt: '' }))), el('figcaption', {}, 'Contoh suasana cerita misteri. Proyekmu nanti muncul di sini.'))));
}

// ---------- Proyek ----------
function semuaProyek() {
  document.title = 'Proyek - Jadiin';
  const list = semua();
  if (!list.length) { layar.replaceChildren(el('section', { class: 'kosong' }, alat('rol'), el('h1', {}, 'Belum ada proyek'), el('p', {}, 'Satu proyek berisi satu serial: tokohnya tetap, episodenya bisa banyak.'), el('a', { class: 'utama', href: '#/' }, 'Mulai dari ide'))); return; }
  layar.replaceChildren(el('section', {}, el('header', {}, el('h1', {}, 'Proyek'), el('a', { class: 'utama', href: '#/' }, 'Proyek baru')),
    el('div', { class: 'daftar' }, list.map((p) => el('a', { class: 'proyek', href: `#/p/${p.id}` }, el('span', {}, el('b', {}, namaProyek(p)), ringkas(p, bekerja)), el('time', {}, tanggal(p.diubah)))))));
}
function satuProyek(p) {
  document.title = `${namaProyek(p)} - Jadiin`;
  lihatDulu(p);
  const nama = el('input', { id: 'nama', maxlength: 60, value: p.nama, placeholder: namaProyek(p), onchange: () => { p.nama = nama.value.trim(); simpan(p); document.title = `${namaProyek(p)} - Jadiin`; } });
  const n = p.episode.length + 1, tokoh = tokohTetap(p, {}), pesan = el('p', { role: 'status', class: 'salah' });
  const ide = el('textarea', { id: 'ide-ep', rows: 3, maxlength: 1000, value: drafEp.get(p.id) || '', placeholder: 'Oyen harus berenang karena perahunya bocor', oninput: () => { drafEp.set(p.id, ide.value); pesan.textContent = ''; tumbuh(ide); } });
  const mulai = (pakaiIde) => {
    if (pakaiIde && ide.value.trim().length < 5) { pesan.textContent = 'Tulis idenya dulu, atau ketuk Carikan ide.'; ide.focus(); return; }
    if (!tersambung(tim().pilih.penulis.prov)) { keTim('Sambungkan dulu satu provider untuk Penulis. Idemu tetap tersimpan.'); return; }
    const e = episodeBaru(pakaiIde ? ide.value.trim() : '');
    p.episode.push(e);
    if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan browser penuh, jadi episodenya belum bisa dibuat.'; return; }
    drafEp.delete(p.id);
    location.hash = alamat(p, e);
    mintaIde(p, e);
  };
  layar.replaceChildren(el('section', { class: 'serial' },
    el('header', {}, el('div', {}, el('a', { class: 'balik', href: '#/proyek' }, 'Semua proyek'), el('h1', {}, el('label', { for: 'nama', class: 'sr' }, 'Nama proyek'), nama), el('p', {}, rincian(p))), el('a', { class: 'biasa', href: '#/tanya' }, 'Tanya Produser')),
    el('div', { class: 'daftar' }, el('h2', {}, 'Episode'), p.episode.map((e, i) => { const [s, perlu] = status(e, bekerja(e.id)); return el('div', { class: 'proyek' }, el('b', { class: 'no' }, String(i + 1)),
      el('a', { href: alamat(p, e) }, el('b', {}, judulEp(p, e)), el('span', { class: e.setuju ? 'k0' : 'k1' }, s), perlu && !bekerja(e.id) ? `. ${perlu}.` : null),
      tombol('Hapus', () => tanyaDulu(`Hapus "${sebutan(p, e)}"? Ini tidak bisa dibatalkan.`, 'Hapus', () => { kerja.get(e.id)?.ctl.abort(); galat.delete(e.id); p.episode = p.episode.filter((x) => x !== e); simpan(p); gambarUlang(); }), 'tautan', { 'aria-label': `Hapus ${sebutan(p, e)}` })); })),
    el('div', { class: 'tambah' }, el('h2', {}, el('label', { for: 'ide-ep' }, `Ide untuk episode ${n}`)), ide, pesan, el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false))), siapaPenulis()),
    el('div', { class: 'tokoh' }, el('h2', {}, 'Tokoh tetap'), tokoh.length ? [el('p', {}, 'Dipakai lagi di episode berikutnya, dengan ciri yang sama.'), tokoh.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`))] : el('p', {}, 'Muncul setelah naskah pertama jadi.')),
    el('div', {}, tombol('Hapus proyek', () => tanyaDulu(`Hapus "${namaProyek(p)}" dan semua episodenya? Ini tidak bisa dibatalkan.`, 'Hapus', () => { p.episode.forEach((e) => { kerja.get(e.id)?.ctl.abort(); galat.delete(e.id); }); hapus(p.id); location.hash = '#/proyek'; }), 'tautan'))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}

// ---------- Kerja tim ----------
async function jalankan(p, e, siapa, teks, tugas) {
  if (kerja.has(e.id)) return;
  if (!tersambung(tim().pilih.penulis.prov)) { keTim('Sambungkan dulu satu provider untuk Penulis.'); return; }
  const ctl = new AbortController(), k = { ctl, siapa, teks }, disini = () => location.hash === alamat(p, e);
  galat.delete(e.id); kerja.set(e.id, k); gambarUlang(true);
  // Dipanggil saat harus menunggu, misalnya model gratis sedang penuh.
  const kabar = (t) => { k.teks = t; if (disini()) { const s = layar.querySelector('.kerja [role=status]'); if (s) s.textContent = t; } };
  try {
    await tugas({ signal: ctl.signal, kabar });
    if (ambil(p.id)?.episode.some((x) => x.id === e.id) && !simpan(p, e)) galat.set(e.id, { teks: 'Hasilnya belum tersimpan karena penyimpanan browser penuh. Salin naskahnya dulu.' });
  } catch (x) {
    galat.set(e.id, { teks: x.kind ? x.message : 'Ada yang salah. Coba lagi.', tim: x.kind === 'key' || x.kind === 'model' || x.kind === 'lama', ulang: () => jalankan(p, e, siapa, teks, tugas) });
  }
  kerja.delete(e.id);
  // Jangan menggambar ulang layar lain: pengguna mungkin sedang mengetik di sana.
  if (disini()) gambarUlang(true);
}
const mintaIde = (p, e) => jalankan(p, e, 'lampu', 'Pencari ide sedang menyiapkan tiga versi cerita', async (o) => { e.ideas = await cariIde(p, e, o); e.pilih = null; });
const mintaCerita = (p, e, catatan) => jalankan(p, e, 'naskah', catatan ? 'Penulis sedang memperbaiki naskah' : 'Penulis sedang menyusun naskah', async (o) => { e.cerita = await tulisCerita(p, e, o, catatan); e.setuju = false; buka.set(e.id, 0); });
function setujui(p, e) {
  e.setuju = true;
  const lain = p.tokoh.filter((k) => k.dari !== e.id), ada = new Set(lain.map((k) => k.nama.toLowerCase()));
  p.tokoh = [...lain, ...e.cerita.karakter.filter((k) => !ada.has(k.nama.toLowerCase())).map((k) => ({ ...k, dari: e.id }))];
  simpan(p, e); gambarUlang(true);
}

// ---------- Papan adegan ----------
function episode(p, e) {
  document.title = `${sebutan(p, e)} - Jadiin`;
  lihatDulu(p, e);
  const k = kerja.get(e.id), g = galat.get(e.id), kini = e.setuju ? 2 : e.cerita || e.pilih !== null ? 1 : 0, isi = [];
  if (k) {
    isi.push(el('div', { class: 'kerja' }, alat(k.siapa), el('p', { role: 'status' }, k.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('p', {}, 'Biarkan halaman ini terbuka sampai selesai.'), tombol('Berhenti', () => k.ctl.abort())));
  } else {
    if (g) isi.push(el('div', { class: 'galat' }, el('p', { role: 'alert' }, g.teks), el('div', { class: 'aksi' }, g.ulang ? tombol('Coba lagi', g.ulang, 'utama') : null, g.tim ? el('a', { class: 'biasa', href: '#/tim' }, 'Buka Tim & provider') : null)));
    if (e.cerita) isi.push(...papan(p, e));
    else if (e.ideas.length) isi.push(...pilihIde(p, e));
    else if (!g) isi.push(el('p', {}, 'Idenya belum sempat dibuat.'), el('div', { class: 'aksi' }, tombol('Buat ide', () => mintaIde(p, e), 'utama')));
  }
  layar.replaceChildren(el('section', { class: 'proyekku' },
    el('header', {}, el('div', {}, el('a', { class: 'balik', href: `#/p/${p.id}` }, namaProyek(p)), el('h1', {}, sebutan(p, e))),
      e.cerita && !k ? (e.setuju ? el('strong', { class: 'k0' }, 'Naskah disetujui') : tombol('Setujui naskah', () => setujui(p, e), 'utama')) : null),
    el('ol', { class: 'tahap', 'aria-label': 'Tahap' }, TAHAP.map(([ikon, nama], i) => el('li', { class: i === kini ? 'kini' : i > kini ? 'nanti' : 'ok', 'aria-current': i === kini ? 'step' : undefined }, alat(ikon), nama))),
    ...isi.filter(Boolean)));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}
function pilihIde(p, e) {
  return [el('h2', {}, 'Pilih satu cerita'),
    el('div', { class: 'ide' }, e.ideas.map((i, n) => el('article', {}, el('h3', {}, i.judul), el('p', {}, i.cerita), i.kejutan ? el('p', { class: 'kejutan' }, i.kejutan) : null, tombol('Pilih ini', () => { e.pilih = n; simpan(p, e); mintaCerita(p, e); }, 'utama')))),
    el('div', { class: 'aksi' }, tombol('Cari tiga ide lain', () => mintaIde(p, e))), siapaPenulis()];
}
function papan(p, ep) {
  const c = ep.cerita, adegan = c.adegan, detik = (a) => Math.max(1, Math.round(hitungKata(a.narasi) / 2.2));
  let n = Math.min(buka.get(ep.id) || 0, adegan.length - 1), t;
  const simpanNanti = () => { clearTimeout(t); t = setTimeout(() => simpan(p, ep), 400); };
  const isian = (o, f, attr) => { const e = el('textarea', { ...attr, value: o[f], oninput: () => { o[f] = e.value; tumbuh(e); simpanNanti(); hitung(); }, onchange: () => simpan(p, ep) }); return e; };
  const besar = el('p', {}), teks = el('span', {}), nomor = el('b', {}), judul = el('h2', {}), gambar = el('p', {}), siapa = el('p', {}), waktu = el('span', {});
  const narasi = el('textarea', { id: 'narasi', rows: 4, oninput: () => { adegan[n].narasi = narasi.value; teks.textContent = narasi.value; tumbuh(narasi); simpanNanti(); hitung(); }, onchange: () => simpan(p, ep) });
  const kartu = adegan.map((a, i) => el('button', { type: 'button', onclick: () => buat(i) }, lembar(a, i), el('small', {})));
  const klip = adegan.map((a, i) => el('button', { type: 'button', 'aria-label': `Buka adegan ${i + 1}`, onclick: () => buat(i) }, String(i + 1)));
  const lanjut = tombol('Adegan berikutnya', () => buat((n + 1) % adegan.length));
  function hitung() {
    adegan.forEach((a, i) => { kartu[i].lastChild.textContent = `${i + 1}. ${detik(a)} detik`; klip[i].style.flexGrow = detik(a); });
    waktu.textContent = `Kira-kira ${lama(c)} detik kalau dibacakan. Targetnya ${p.durasi} detik.`;
  }
  function buat(i) {
    n = i; buka.set(ep.id, i);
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
    ep.setuju ? el('div', { class: 'kabar' }, el('p', {}, 'Tahap Karakter sedang dibangun. Sementara itu, naskahnya sudah bisa kamu salin dan pakai.'), el('a', { href: `#/p/${p.id}` }, 'Buat episode berikutnya')) : null,
    el('div', { class: 'papan' },
      el('figure', { class: 'layar' }, nomor, besar, el('figcaption', {}, teks)),
      el('div', { class: 'adegan' }, kartu),
      el('div', { class: 'periksa' }, judul, el('label', { for: 'narasi' }, 'Narasi'), narasi, el('h3', {}, 'Yang terlihat'), gambar, el('h3', {}, 'Tokoh di adegan ini'), siapa, lanjut),
      el('div', { class: 'waktu' }, el('div', { class: 'klip' }, klip), el('p', {}, waktu))),
    el('div', { class: 'bawah' },
      el('div', {}, el('h2', {}, c.karakter.length > 1 ? 'Para tokoh' : 'Tokohnya'), c.karakter.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)),
        c.cek.length ? [el('h2', {}, 'Cek dulu faktanya'), el('p', {}, 'AI bisa salah. Pastikan ini benar sebelum diunggah:'), el('ul', {}, c.cek.map((x) => el('li', {}, x)))] : null),
      el('div', {}, el('h2', {}, 'Untuk unggahan'), isian(c, 'caption', { rows: 3, 'aria-label': 'Caption' }), el('p', {}, c.tagar.join(' ')), el('div', { class: 'aksi' }, tombol('Salin naskah', salin)), pesan),
      el('div', {}, el('h2', {}, el('label', { for: 'catatan' }, 'Mau diubah Penulis?')), catatan, el('div', { class: 'aksi' }, tombol('Minta perbaikan', () => { if (catatan.value.trim()) mintaCerita(p, ep, catatan.value.trim()); else catatan.focus(); }),
        tombol('Ganti ide', () => tanyaDulu('Ganti ide? Naskah yang ini akan dihapus.', 'Ganti ide', () => { ep.pilih = null; ep.cerita = null; ep.setuju = false; simpan(p, ep); gambarUlang(true); }))), siapaPenulis())),
  ];
}

// ---------- Pindah layar ----------
function gambarUlang(keAtas = false) {
  const [, l1, id, eid] = location.hash.split('/'), p = l1 === 'p' && ambil(id), e = p && p.episode.find((x) => x.id === eid);
  const l = l1 === 'tim' || l1 === 'tanya' ? l1 : ['p', 'proyek', 'papan'].includes(l1) ? 'proyek' : 'depan';
  if (l === 'tim') layarTim(layar, () => { if (location.hash === '#/tim') gambarUlang(); });
  else if (l === 'tanya') layarProduser(layar, bekerja);
  else if (e) episode(p, e); else if (p) satuProyek(p); else if (l === 'proyek') semuaProyek(); else depan();
  document.querySelectorAll('.nav a').forEach((a) => { if (a.dataset.l === l) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keAtas) { if (l !== 'tanya') scrollTo(0, 0); layar.focus({ preventScroll: true }); }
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
