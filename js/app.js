import { semua, ambil, simpan, hapus, buatId, episodeBaru, tim } from './simpan.js';
import { GAYA, SENDIRI } from './gaya.js';
import { JENIS, DURASI, cariIde, tulisCerita, susunGerak, tokohTetap, lama, hitungKata, naskahTeks } from './penulis.js';
import { pasangStudio, hentikan, batalRekam, atasSuara, alatSuara, layarVideo } from './studio.js';
import { status, nomor, judulEp, namaProyek, sebutan, ringkas, pending, rincian, tokohLengkap, sudahGambar, sudahSuara, bersuara } from './status.js';
import { otomatis, fotoTokoh, perintahTokoh, perintahAdegan, pakaiAwal, hargaSatu, kiraKira, lukis } from './pelukis.js';
import { simpanFoto, ambilFoto, hapusFoto, gambarFoto, unduhFoto, guntingPutih } from './foto.js';
import { GERAK, modeGerak, jadiVideo, adaRencana, sudahDipilih, perluRencana } from './gerak.js';
import { pasangKlip, pilihGerak, tandaVideo, susun } from './klip.js';
import { tinggi } from './tinggi.js';
import { KATEGORI, tersambung, selesaiLogin, uang } from './provider.js';
import { layarProduser, lihatDulu } from './produser.js';
import { layarTim, setelahSambung, beriKabar, bukaTugas } from './tim.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

const layar = document.getElementById('layar');
const TAHAP = [['lampu', 'Ide'], ['naskah', 'Cerita'], ['manekin', 'Karakter'], ['kamera', 'Gambar'], ['mik', 'Suara'], ['klaper', 'Video']];
const kerja = new Map(); // id episode -> { ctl, siapa, teks }
const galat = new Map(); // id episode -> { teks, ulang, tim }
const buka = new Map(); // id episode -> adegan yang sedang dibuka
const lihatTahap = new Map(); // id episode -> tahap yang sedang dilihat (1 Cerita, 2 Karakter, 3 Gambar, 4 Suara, 5 Video)
const catatanGambar = new Map(); // id episode + bagian -> catatan untuk Pelukis
const bekerja = (id) => kerja.has(id);
const tanggal = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

// Isian layar depan disimpan sementara, supaya tidak hilang saat pindah halaman untuk login.
const DRAF = 'jadiin.draf', draf = { ide: '', jenis: 'anak', durasi: '45', gaya: 'kartun', gayaTeks: '', gerak: 'gambar' };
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
const lembar = (a, i) => el('span', { class: a.foto ? 'bk foto' : 'bk' }, a.foto ? gambarFoto(a.foto) : null, el('b', {}, String(i + 1)), a.foto ? null : el('span', {}, a.gambar || a.narasi));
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
    const p = { id: buatId(), dibuat: Date.now(), nama: '', jenis: draf.jenis, durasi: draf.durasi, gaya: draf.gaya, gayaTeks: draf.gayaTeks.trim(), gerak: draf.gerak, tokoh: [], foto: {}, episode: [e] };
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
        el('div', { class: 'atur' }, pilihan('jenis', 'Jenis', JENIS), pilihan('gaya', 'Gaya', [...GAYA, [SENDIRI, 'Tulis sendiri']]), pilihan('durasi', 'Durasi', Object.keys(DURASI).map((d) => [d, `${d} detik`])), pilihan('gerak', 'Gerakan', GERAK))),
      pesan, el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false))), siapaPenulis()),
    ep ? el('a', { class: 'lanjut', href: alamat(akhir, ep) },
      ep.cerita ? el('div', { class: 'pita' }, ep.cerita.adegan.slice(0, 4).map(lembar)) : null,
      el('div', {}, el('h2', {}, `Lanjutkan ${namaProyek(akhir)}`), el('p', {}, `Episode ${nomor(akhir, ep)}. ${status(akhir, ep, bekerja(ep.id))[0]}.`)))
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
    el('div', { class: 'daftar' }, el('h2', {}, 'Episode'), p.episode.map((e, i) => { const [s, perlu] = status(p, e, bekerja(e.id)); return el('div', { class: 'proyek' }, el('b', { class: 'no' }, String(i + 1)),
      el('a', { href: alamat(p, e) }, el('b', {}, judulEp(p, e)), el('span', { class: s === 'Video selesai' ? 'k0' : 'k1' }, s), perlu && !bekerja(e.id) ? `. ${perlu}.` : null),
      tombol('Hapus', () => tanyaDulu(`Hapus "${sebutan(p, e)}"? Ini tidak bisa dibatalkan.`, 'Hapus', () => { kerja.get(e.id)?.ctl.abort(); galat.delete(e.id); hapusFoto(fotoAdegan(e)); p.episode = p.episode.filter((x) => x !== e); simpan(p); gambarUlang(); }), 'tautan', { 'aria-label': `Hapus ${sebutan(p, e)}` })); })),
    el('div', { class: 'tambah' }, el('h2', {}, el('label', { for: 'ide-ep' }, `Ide untuk episode ${n}`)), ide, pesan, el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false))), siapaPenulis()),
    el('div', { class: 'tokoh' }, el('h2', {}, 'Tokoh tetap'), tokoh.length ? [el('p', {}, 'Dipakai lagi di episode berikutnya, dengan ciri yang sama.'), tokoh.map((k) => el('div', { class: 'orang' }, fotoTokoh(p, k.nama) ? gambarFoto(fotoTokoh(p, k.nama).id) : null, el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)))] : el('p', {}, 'Muncul setelah naskah pertama jadi.')),
    el('div', {}, tombol('Hapus proyek', () => tanyaDulu(`Hapus "${namaProyek(p)}" dan semua episodenya? Ini tidak bisa dibatalkan.`, 'Hapus', () => { p.episode.forEach((e) => { kerja.get(e.id)?.ctl.abort(); galat.delete(e.id); }); hapusFoto([...p.episode.flatMap(fotoAdegan), ...Object.values(p.foto).map((f) => f.id), p.narator?.acuan?.id]); hapus(p.id); location.hash = '#/proyek'; }), 'tautan'))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}

// ---------- Kerja tim ----------
const fotoAdegan = (e) => (e.cerita?.adegan || []).flatMap((a) => [a.foto, a.suara?.id, a.video?.id]).filter(Boolean); // gambar, suara, dan video
// sedang: Set berisi bagian yang sedang digambar. Kalau ada, layarnya tetap tampil selama tim bekerja.
async function jalankan(p, e, siapa, teks, tugas, sedang = null, peran = sedang ? 'pelukis' : 'penulis') {
  if (kerja.has(e.id)) return;
  if (!sedang && !tersambung(tim().pilih.penulis.prov)) { keTim('Sambungkan dulu satu provider untuk Penulis.'); return; }
  const ctl = new AbortController(), k = { ctl, siapa, teks, sedang }, disini = () => location.hash === alamat(p, e);
  galat.delete(e.id); kerja.set(e.id, k); gambarUlang(!sedang);
  // Dipanggil saat harus menunggu, misalnya model gratis sedang penuh.
  const kabar = (t) => { k.teks = t; if (disini()) { const s = layar.querySelector('.kerja [role=status]'); if (s) s.textContent = t; } };
  try {
    await tugas({ signal: ctl.signal, kabar, segar: () => { if (disini()) gambarUlang(); } });
    if (ambil(p.id)?.episode.some((x) => x.id === e.id) && !simpan(p, e)) galat.set(e.id, { teks: 'Hasilnya belum tersimpan karena penyimpanan browser penuh. Salin naskahnya dulu.' });
  } catch (x) {
    galat.set(e.id, { teks: x.kind ? x.message : 'Ada yang salah. Coba lagi.', tim: ['key', 'model', 'lama', 'saldo', 'jatah'].includes(x.kind), peran, ulang: sedang ? null : () => jalankan(p, e, siapa, teks, tugas) });
  }
  kerja.delete(e.id);
  // Jangan menggambar ulang layar lain: pengguna mungkin sedang mengetik di sana.
  if (disini()) gambarUlang(!sedang);
}
const mintaIde = (p, e) => jalankan(p, e, 'lampu', 'Pencari ide sedang menyiapkan tiga versi cerita', async (o) => { e.ideas = await cariIde(p, e, o); e.pilih = null; });
const mintaCerita = (p, e, catatan) => jalankan(p, e, 'naskah', catatan ? 'Penulis sedang memperbaiki naskah' : 'Penulis sedang menyusun naskah', async (o) => { 
  const lama = e.cerita?.adegan || [], baru = await tulisCerita(p, e, o, catatan);
  // Adegan yang gambarannya tidak berubah tetap memakai gambarnya; sisanya dibuang.
  baru.adegan.forEach((a) => { const s = lama.find((x) => x.foto && x.gambar === a.gambar && x.siapa.join() === a.siapa.join()); if (s) { Object.assign(a, { foto: s.foto, awal: s.awal, vid: s.vid, rencana: s.rencana, video: s.video }); s.foto = s.video = null; } });
  baru.adegan.forEach((a) => { const s = lama.find((x) => bersuara(x) && x.narasi === a.narasi); if (s) { a.suara = s.suara; s.suara = null; } });
  hapusFoto(lama.flatMap((a) => [a.foto, a.suara?.id, a.video?.id]));
  Object.assign(e, { cerita: baru, setuju: false, karakterOk: false, gambarOk: false, suaraOk: false, videoOk: 0 }); buka.set(e.id, 0); lihatTahap.delete(e.id);
});
function setujui(p, e) {
  e.setuju = true;
  const lain = p.tokoh.filter((k) => k.dari !== e.id), ada = new Set(lain.map((k) => k.nama.toLowerCase()));
  p.tokoh = [...lain, ...e.cerita.karakter.filter((k) => !ada.has(k.nama.toLowerCase())).map((k) => ({ ...k, dari: e.id }))];
  e.karakterOk = tokohLengkap(p, e); // semua tokohnya sudah disetujui di episode lain
  lihatTahap.delete(e.id);
  simpan(p, e); gambarUlang(true);
}

pasangStudio({ jalankan, galat, gambarUlang: () => gambarUlang() });
pasangKlip({ jalankan, galat, gambarUlang: () => gambarUlang() });

// ---------- Pelukis ----------
// Satu bagian = satu tokoh ('t' + nama) atau satu adegan ('a' + nomor).
function pasang(p, e, b, id) {
  let lama;
  if (b[0] === 't') { const n = b.slice(1).toLowerCase(); lama = p.foto[n]?.id; p.foto[n] = { id, dari: e.id }; } else { const a = e.cerita.adegan[b.slice(1)]; lama = a.foto; a.foto = id; a.awal = pakaiAwal(p, e, a); e.gambarOk = false; e.videoOk = 0; }
  if (!simpan(p, e)) throw Object.assign(new Error('Penyimpanan browser penuh, jadi gambarnya belum tersimpan.'), { kind: 'simpan' });
  hapusFoto([lama]);
}
const ambilWajib = async (id, nama) => { const b = id && await ambilFoto(id); if (!b) throw Object.assign(new Error(`Gambar ${nama} belum ada. Buat dulu di tahap Karakter.`), { kind: 'tokoh' }); return b; };
async function satuGambar(p, e, b, o) {
  const catatan = catatanGambar.get(e.id + b) || '';
  let hasil;
  if (b[0] === 't') {
    const k = e.cerita.karakter.find((x) => x.nama === b.slice(1)), f = catatan && fotoTokoh(p, k.nama), contoh = f && await ambilFoto(f.id);
    hasil = await lukis(() => perintahTokoh(p, k, catatan, !!contoh), contoh ? [contoh] : [], { ...o, tegak: false });
  } else {
    const a = e.cerita.adegan[b.slice(1)], contoh = await Promise.all(a.siapa.map((n) => ambilWajib(fotoTokoh(p, n)?.id, n)));
    hasil = await lukis((satu) => perintahAdegan(p, e, a, catatan, satu), contoh, o);
  }
  e.biaya = (e.biaya || 0) + hasil.biaya; // sudah ditagih, jadi dicatat walau penyimpanannya gagal
  pasang(p, e, b, await simpanFoto(hasil.blob));
  catatanGambar.delete(e.id + b);
}
function gambarkan(p, e, bagian) {
  const sedang = new Set(), antre = [...bagian], semua = bagian.length;
  return jalankan(p, e, 'kamera', semua > 1 ? `Pelukis menggambar 1 dari ${semua}` : 'Pelukis sedang menggambar', async (o) => {
    // Adegan yang akan jadi video butuh rencana gerakan dulu, karena gambarnya adalah momen sebelum aksinya.
    const adegan = bagian.filter((b) => b[0] === 'a').map((b) => e.cerita.adegan[b.slice(1)]);
    if (adegan.length && (modeGerak(p, e) === 'semi' && !sudahDipilih(e) || adegan.some((a) => jadiVideo(p, e, a) && !adaRencana(a)))) {
      const teks = kerja.get(e.id).teks;
      o.kabar('Penulis menyusun gerakan tiap adegan');
      await susunGerak(p, e, o); simpan(p, e);
      o.kabar(teks);
    }
    let jadi = 0, salah = null;
    const pekerja = async () => {
      while (antre.length && !o.signal.aborted && !salah?.henti) {
        const b = antre.shift();
        sedang.add(b); o.segar();
        try { await satuGambar(p, e, b, o); jadi++; } catch (x) { salah = Object.assign(x, { henti: !['ditolak', 'rusak', 'sibuk', 'lama'].includes(x.kind) }); }
        sedang.delete(b);
        if (semua > 1) o.kabar(`Pelukis menggambar, ${jadi} dari ${semua} jadi`);
        o.segar();
      }
    };
    await Promise.all([pekerja(), pekerja()]); // dua sekaligus: cepat, tapi tidak membanjiri provider
    if (salah) throw Object.assign(new Error(semua > 1 ? `${jadi} dari ${semua} gambar jadi. ${salah.message}` : salah.message), { kind: salah.kind || 'rusak' });
  }, sedang);
}
function pilihFile(p, e, b) {
  const f = el('input', { type: 'file', accept: 'image/*' });
  f.onchange = async () => {
    if (!f.files[0]) return;
    galat.delete(e.id);
    try { pasang(p, e, b, await simpanFoto(f.files[0])); } catch (x) { galat.set(e.id, { teks: x.kind ? x.message : 'Gambarnya gagal dimasukkan. Coba lagi.' }); }
    if (location.hash === alamat(p, e)) gambarUlang();
  };
  f.click();
}
function siapaPelukis(p, e) {
  const m = tim().pilih.pelukis, oto = otomatis(), harga = el('span', {});
  if (oto) hargaSatu().then((h) => { harga.textContent = h ? ` Perkiraan ${kiraKira(h, 1)} per gambar.` : m.kat === 2 ? ' Harga per gambarnya tidak pasti, cek dulu di situs providernya.' : ''; });
  return el('p', { class: 'siapa' }, m.prov !== 'jadiin' && !oto ? 'Pelukis belum tersambung. ' : `Pelukis: ${m.nama}, `, m.prov !== 'jadiin' && !oto ? null : [el('b', { class: `k${m.kat}` }, KATEGORI[m.kat][0].toLowerCase()), '.', harga, ' '],
    el('a', { href: '#/tim', onclick: () => bukaTugas('pelukis') }, m.prov !== 'jadiin' && !oto ? 'Sambungkan' : 'Ganti'), e.biaya ? `. Episode ini sudah memakai ${uang(e.biaya)} untuk gambar.` : null);
}
// Tombol yang selalu menyebut perkiraan biayanya sebelum diketuk.
function tombolGambar(teks, p, e, bagian, kelas) {
  const t = tombol(teks, () => gambarkan(p, e, bagian), kelas);
  hargaSatu().then((h) => { if (h) t.textContent = `${teks} (${kiraKira(h, bagian.length)})`; });
  return t;
}
function alatGambar(p, e, b, punya, nama, prompt) {
  const pesan = el('p', { role: 'status' }), kunciC = e.id + b, catatan = el('textarea', { id: `c-${b}`, rows: 2, maxlength: 300, value: catatanGambar.get(kunciC) || '', placeholder: b[0] === 't' ? 'Syalnya warna biru' : 'Wajahnya lebih kaget', oninput: () => { catatanGambar.set(kunciC, catatan.value); tumbuh(catatan); } });
  const salin = async () => { try { await navigator.clipboard.writeText(prompt(catatan.value)); pesan.textContent = 'Perintah tersalin. Tempel di ChatGPT atau Gemini.'; } catch { pesan.textContent = 'Browser menolak menyalin.'; } };
  const oto = otomatis(), masuk = tombol(punya ? 'Ganti dari perangkat' : 'Masukkan gambar', () => pilihFile(p, e, b));
  return el('div', { class: 'alatgambar' }, punya || !oto ? [el('label', { for: `c-${b}` }, 'Mau diubah apa?'), catatan] : null,
    el('div', { class: 'aksi' }, oto ? [tombolGambar(punya ? 'Gambar ulang' : 'Gambar', p, e, [b], punya ? 'biasa' : 'utama'), masuk] : [tombol('Salin perintah', salin, punya ? 'biasa' : 'utama'), masuk]),
    el('div', { class: 'kecil' }, oto ? tombol('Salin perintah', salin, 'tautan') : null, punya ? tombol('Simpan ke perangkat', () => unduhFoto(punya, nama), 'tautan') : null), pesan);
}
const CARA_SENDIRI = 'Salin perintahnya, tempel di ChatGPT atau Gemini, simpan hasilnya, lalu masukkan ke sini. Gratis, tergantung jatah akunmu di sana.';
// Tokoh dijajarkan sesuai tingginya. Angkanya dikirim ke Pelukis di setiap adegan.
function jajaran(p, e, k) {
  const l = e.cerita.karakter.map((x) => [x, fotoTokoh(p, x.nama)]).filter(([, f]) => f);
  if (l.length < 2) return null;
  return el('div', { class: 'jajaran' }, el('h2', {}, 'Perbandingan tinggi'), el('p', {}, 'Ukuran ini dipakai di semua adegan. Geser kalau belum pas.'),
    el('div', { class: 'barisan' }, l.map(([x, f]) => {
      const t = tinggi(p, x) || 100, g = el('div', { class: 'sosok' }, guntingPutih(f.id)), id = `t-${x.nama}`;
      g.firstChild.style.height = `${t}%`;
      const s = el('input', { id, type: 'range', min: 10, max: 100, step: 5, value: t, disabled: !!k, 'aria-valuetext': `${t} persen`, oninput: () => { g.firstChild.style.height = `${s.value}%`; s.setAttribute('aria-valuetext', `${s.value} persen`); }, onchange: () => { p.tinggi = { ...p.tinggi, [x.nama.toLowerCase()]: Number(s.value) }; simpan(p, e); } });
      return el('div', {}, g, el('label', { for: id }, x.nama), s);
    })));
}
function layarTokoh(p, e, k) {
  const l = e.cerita.karakter, belum = l.filter((x) => !fotoTokoh(p, x.nama));
  return [
    el('div', { class: 'atas' }, el('div', {}, el('h2', {}, l.length > 1 ? 'Kenalan dulu dengan tokohnya' : 'Kenalan dulu dengan tokohmu'), el('p', {}, `Gambar ini jadi contoh untuk semua adegan dan episode, supaya wajahnya tidak berubah. ${otomatis() ? '' : CARA_SENDIRI}`), siapaPelukis(p, e)),
      otomatis() && !k && belum.length > 1 ? tombolGambar(`Gambar ${belum.length} tokoh`, p, e, belum.map((x) => `t${x.nama}`), 'utama') : null),
    el('div', { class: 'potret' }, l.map((x) => {
      const f = fotoTokoh(p, x.nama), b = `t${x.nama}`, sibuk = k?.sedang?.has(b);
      return el('article', {}, el('figure', { class: sibuk ? 'sibuk' : '' }, f ? gambarFoto(f.id, x.nama) : el('p', {}, sibuk ? 'Sedang digambar' : 'Belum ada gambar')),
        el('div', {}, el('h3', {}, x.nama), el('p', {}, x.ciri), f && f.dari !== e.id ? el('p', { class: 'k0' }, 'Sudah dipakai di episode lain') : null, k ? null : alatGambar(p, e, b, f?.id, x.nama, (c) => perintahTokoh(p, x, c, false))));
    })),
    jajaran(p, e, k),
  ];
}

// ---------- Papan adegan ----------
function episode(p, e) {
  document.title = `${sebutan(p, e)} - Jadiin`;
  lihatDulu(p, e);
  const k = kerja.get(e.id), g = galat.get(e.id), kini = e.gambarOk ? (e.suaraOk && sudahSuara(e) === e.cerita.adegan.length ? 5 : 4) : e.karakterOk ? 3 : e.setuju ? 2 : e.cerita || e.pilih !== null ? 1 : 0, isi = [];
  const lihat = Math.min(lihatTahap.get(e.id) ?? 9, kini), penuh = k && !k.sedang;
  if (k?.sedang) isi.push(el('div', { class: 'pita-kerja' }, alat(k.siapa), el('p', { role: 'status' }, k.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), tombol('Berhenti', () => k.ctl.abort())));
  if (penuh) {
    isi.push(el('div', { class: 'kerja' }, alat(k.siapa), el('p', { role: 'status' }, k.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('p', {}, 'Biarkan halaman ini terbuka sampai selesai.'), tombol('Berhenti', () => k.ctl.abort())));
  } else {
    if (g) isi.push(el('div', { class: 'galat' }, el('p', { role: 'alert' }, g.teks), el('div', { class: 'aksi' }, g.ulang ? tombol('Coba lagi', g.ulang, 'utama') : null, g.tim ? el('a', { class: 'biasa', href: '#/tim', onclick: () => bukaTugas(g.peran || 'penulis') }, 'Buka Tim & provider') : null)));
    if (e.cerita && lihat === 2) isi.push(...layarTokoh(p, e, k));
    else if (e.cerita && lihat === 5) isi.push(...layarVideo(p, e, k));
    else if (e.cerita) isi.push(...papan(p, e, { 3: 'gambar', 4: 'suara' }[lihat], k));
    else if (e.ideas.length) isi.push(...pilihIde(p, e));
    else if (!g) isi.push(el('p', {}, 'Idenya belum sempat dibuat.'), el('div', { class: 'aksi' }, tombol('Buat ide', () => mintaIde(p, e), 'utama')));
  }
  layar.replaceChildren(el('section', { class: 'proyekku' },
    el('header', {}, el('div', {}, el('a', { class: 'balik', href: `#/p/${p.id}` }, namaProyek(p)), el('h1', {}, sebutan(p, e))),
      e.cerita && !k ? persetujuan(p, e, lihat) : null),
    el('ol', { class: 'tahap', 'aria-label': 'Tahap' }, TAHAP.map(([ikon, nama], i) => el('li', { class: i === 5 && e.videoOk && i === kini ? 'ok' : i === kini ? 'kini' : i > kini ? 'nanti' : 'ok', 'aria-current': i === kini ? 'step' : undefined }, e.cerita && !penuh && i > 0 && i <= kini
      ? el('button', { type: 'button', 'aria-pressed': String(i === lihat), onclick: () => { lihatTahap.set(e.id, i); gambarUlang(true); } }, alat(ikon), nama) : el('span', {}, alat(ikon), nama)))),
    ...isi.filter(Boolean)));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}
function persetujuan(p, e, lihat) {
  const oke = (t) => el('strong', { class: 'k0' }, t), ya = (teks, f) => tombol(teks, () => { f(); lihatTahap.delete(e.id); simpan(p, e); gambarUlang(true); }, 'utama');
  if (lihat === 1) return e.setuju ? oke('Naskah disetujui') : tombol('Setujui naskah', () => setujui(p, e), 'utama');
  if (lihat === 2) return e.karakterOk ? oke('Karakter disetujui') : tokohLengkap(p, e) ? ya('Setujui karakter', () => { e.karakterOk = true; }) : null;
  if (lihat === 5) return e.videoOk ? oke('Video selesai') : null;
  if (lihat === 4) return e.suaraOk && sudahSuara(e) === e.cerita.adegan.length ? oke('Suara disetujui') : sudahSuara(e) === e.cerita.adegan.length ? ya('Setujui suara', () => { e.suaraOk = true; }) : null;
  return e.gambarOk ? oke('Gambar disetujui') : sudahGambar(e) === e.cerita.adegan.length ? ya('Setujui gambar', () => { e.gambarOk = true; }) : null;
}
function pilihIde(p, e) {
  return [el('h2', {}, 'Pilih satu cerita'),
    el('div', { class: 'ide' }, e.ideas.map((i, n) => el('article', {}, el('h3', {}, i.judul), el('p', {}, i.cerita), i.kejutan ? el('p', { class: 'kejutan' }, i.kejutan) : null, tombol('Pilih ini', () => { e.pilih = n; simpan(p, e); mintaCerita(p, e); }, 'utama')))),
    el('div', { class: 'aksi' }, tombol('Cari tiga ide lain', () => mintaIde(p, e))), siapaPenulis()];
}
// mode 'gambar' atau 'suara': papan yang sama, tapi panel kanannya untuk Pelukis atau Narator dan bagian bawahnya kosong.
function papan(p, ep, mode = '', k = null) {
  const modeGambar = mode === 'gambar', modeSuara = mode === 'suara';
  const c = ep.cerita, adegan = c.adegan, detik = (a) => Math.max(1, Math.round(bersuara(a) ? a.suara.detik + 0.75 : hitungKata(a.narasi) / 2.2));
  let n = Math.min(buka.get(ep.id) || 0, adegan.length - 1), t;
  const simpanNanti = () => { clearTimeout(t); t = setTimeout(() => simpan(p, ep), 400); };
  const isian = (o, f, attr) => { const e = el('textarea', { ...attr, value: o[f], oninput: () => { o[f] = e.value; tumbuh(e); simpanNanti(); hitung(); }, onchange: () => simpan(p, ep) }); return e; };
  const besar = el('p', {}), teks = el('span', {}), nomor = el('b', {}), kanvas = el('div', { class: 'gb' }), alatnya = el('div', {}), judul = el('h2', {}), gambar = el('p', {}), siapa = el('p', {}), waktu = el('span', {});
  const narasi = el('textarea', { id: 'narasi', rows: 4, oninput: () => {
    const a = adegan[n], dulu = bersuara(a);
    a.narasi = narasi.value; teks.textContent = narasi.value; tumbuh(narasi); simpanNanti(); hitung();
    if (!modeSuara || k || bersuara(a) === dulu) return;
    // Suaranya baru saja jadi basi (atau cocok lagi): judul dan tombolnya ikut berubah, kursor tetap di tempatnya.
    const [d, s] = [narasi.selectionStart, narasi.selectionEnd];
    clearTimeout(t); simpan(p, ep); gambarUlang();
    const baru = document.getElementById('narasi');
    baru?.focus({ preventScroll: true }); baru?.setSelectionRange(d, s);
  }, onchange: () => simpan(p, ep) });
  const kartu = adegan.map((a, i) => el('button', { type: 'button', class: k?.sedang?.has((modeSuara ? 's' : 'a') + i) ? 'sibuk' : undefined, onclick: () => buat(i) }, lembar(a, i), modeGambar && jadiVideo(p, ep, a) ? el('i', { class: 'capvideo' }, 'Video') : null, el('small', {})));
  const klip = adegan.map((a, i) => el('button', { type: 'button', 'aria-label': `Buka adegan ${i + 1}`, onclick: () => buat(i) }, String(i + 1)));
  const lanjut = tombol('Adegan berikutnya', () => buat((n + 1) % adegan.length));
  function hitung() {
    adegan.forEach((a, i) => { kartu[i].lastChild.textContent = modeSuara && !bersuara(a) ? `${i + 1}. Belum bersuara` : `${i + 1}. ${detik(a)} detik`; klip[i].style.flexGrow = detik(a); });
    waktu.textContent = adegan.every(bersuara) ? `Videonya ${adegan.reduce((n, a) => n + detik(a), 0)} detik. Targetnya ${p.durasi} detik.` : `Kira-kira ${lama(c)} detik kalau dibacakan. Targetnya ${p.durasi} detik.`;
  }
  function buat(i) {
    n = i; buka.set(ep.id, i);
    const a = adegan[i];
    judul.textContent = `Adegan ${i + 1}`; nomor.textContent = i + 1; besar.textContent = a.gambar; teks.textContent = a.narasi; narasi.value = a.narasi; kanvas.replaceChildren(...(a.foto ? [gambarFoto(a.foto, a.gambar)] : [])); kanvas.parentNode?.classList.toggle('foto', !!a.foto);
    batalRekam();
    if (modeGambar) alatnya.replaceChildren(...alatAdegan(a, i));
    if (modeSuara) alatnya.replaceChildren(...alatSuara(p, ep, a, i, k));
    gambar.textContent = a.gambar || 'Belum ada.';
    siapa.textContent = a.siapa.length ? a.siapa.join(', ') : 'Tidak ada tokoh';
    [kartu, klip].forEach((l) => l.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i))));
    lanjut.textContent = i === adegan.length - 1 ? 'Kembali ke adegan 1' : 'Adegan berikutnya';
    if (kartu[i].isConnected) { tumbuh(narasi); const d = kartu[i].parentNode; d.scrollTo({ left: kartu[i].offsetLeft - d.offsetLeft - 40, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  function alatAdegan(a, i) {
    if (k) return k.sedang.has(`a${i}`) ? [el('p', {}, 'Adegan ini sedang digambar.')] : [];
    const tokoh = a.siapa.map((s) => [s, fotoTokoh(p, s)]).filter(([, f]) => f);
    return [tandaVideo(p, ep, a, k), alatGambar(p, ep, `a${i}`, a.foto, `${c.judul} ${i + 1}`, (x) => perintahAdegan(p, ep, a, x)),
      !otomatis() && tokoh.length ? el('div', {}, el('p', {}, 'Lampirkan juga gambar tokohnya, urutannya seperti ini:'), el('div', { class: 'kecil' }, tokoh.map(([s, f]) => tombol(`Simpan gambar ${s}`, () => unduhFoto(f.id, s), 'tautan')))) : null].filter(Boolean);
  }
  const lembaran = el('figure', { class: 'layar' }, kanvas, nomor, besar, el('figcaption', {}, teks));
  hitung(); buat(n);
  const catatan = el('textarea', { id: 'catatan', rows: 3, maxlength: 500, placeholder: 'Akhirnya dibuat lebih lucu', oninput: () => tumbuh(catatan) }), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await navigator.clipboard.writeText(naskahTeks(c)); pesan.textContent = 'Naskah tersalin.'; } catch { pesan.textContent = 'Browser menolak menyalin. Blok tulisannya, lalu salin sendiri.'; } };
  const belum = adegan.map((a, i) => (a.foto ? null : `a${i}`)).filter(Boolean), adaGambar = belum.length < adegan.length;
  const yakinkan = (teks, ya, f) => (adaGambar ? tanyaDulu(teks, ya, f) : f());
  return [
    modeSuara ? atasSuara(p, ep, k) : modeGambar ? el('div', { class: 'atas' }, el('div', {}, el('h2', {}, belum.length ? `${adegan.length - belum.length} dari ${adegan.length} adegan sudah bergambar` : 'Semua adegan sudah bergambar'), otomatis() ? null : el('p', {}, CARA_SENDIRI), siapaPelukis(p, ep), pilihGerak(p, ep, k)),
      otomatis() && !k && belum.length ? tombolGambar(belum.length === adegan.length ? 'Gambar semua' : `Gambar ${belum.length} sisanya`, p, ep, belum, 'utama') : !otomatis() && !k && perluRencana(p, ep) ? tombol('Susun gerakan', () => susun(p, ep), 'utama') : null) : null,
    el('div', { class: 'papan' },
      lembaran,
      el('div', { class: 'adegan' }, kartu),
      el('div', { class: 'periksa' }, judul, modeGambar ? null : [el('label', { for: 'narasi' }, 'Narasi'), narasi], modeSuara ? null : [el('h3', {}, 'Yang terlihat'), gambar, el('h3', {}, 'Tokoh di adegan ini'), siapa], mode ? alatnya : null, lanjut),
      el('div', { class: 'waktu' }, el('div', { class: 'klip' }, klip), el('p', {}, waktu))),
    mode ? null : el('div', { class: 'bawah' },
      el('div', {}, el('h2', {}, c.karakter.length > 1 ? 'Para tokoh' : 'Tokohnya'), c.karakter.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)),
        c.cek.length ? [el('h2', {}, 'Cek dulu faktanya'), el('p', {}, 'AI bisa salah. Pastikan ini benar sebelum diunggah:'), el('ul', {}, c.cek.map((x) => el('li', {}, x)))] : null),
      el('div', {}, el('h2', {}, 'Untuk unggahan'), isian(c, 'caption', { rows: 3, 'aria-label': 'Caption' }), el('p', {}, c.tagar.join(' ')), el('div', { class: 'aksi' }, tombol('Salin naskah', salin)), pesan),
      el('div', {}, el('h2', {}, el('label', { for: 'catatan' }, 'Mau diubah Penulis?')), catatan, el('div', { class: 'aksi' }, tombol('Minta perbaikan', () => { const t = catatan.value.trim(); if (t) yakinkan('Perbaiki naskah? Adegan yang berubah perlu digambar ulang.', 'Perbaiki', () => mintaCerita(p, ep, t)); else catatan.focus(); }),
        tombol('Ganti ide', () => tanyaDulu(`Ganti ide? Naskah${adaGambar ? ' dan gambar' : ''} yang ini akan dihapus.`, 'Ganti ide', () => { hapusFoto(fotoAdegan(ep)); Object.assign(ep, { pilih: null, cerita: null, setuju: false, karakterOk: false, gambarOk: false, suaraOk: false, videoOk: 0 }); lihatTahap.delete(ep.id); simpan(p, ep); gambarUlang(true); }))), siapaPenulis())),
  ];
}

// ---------- Pindah layar ----------
function gambarUlang(keAtas = false) {
  hentikan(); batalRekam();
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
