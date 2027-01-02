import { keadaanTeks } from './keadaan.js';
import { semua, ambil, simpan, buatId, episodeBaru, tim, simpanTim } from './simpan.js';
import { GAYA, SENDIRI, labelGaya } from './gaya.js';
import { cariIde, tulisCerita, susunGerak, tokohTetap, lama, hitungKata, naskahTeks } from './penulis.js';
import { kolomDurasi, ukuranDurasi, detikAdegan } from './durasi.js';
import { pasangStudio, tombolPutar, hentikan, batalRekam, atasSuara, alatSuara, siapaNarator, layarVideo, siapkanFilm, rancanganFilm, videoJadi } from './studio.js';
import { status, nomor, jenisOf, namaProyek, sebutan, pending, rincian, tokohLengkap, sudahGambar, bersuara } from './status.js';
import { otomatis, fotoTokoh, perintahTokoh, potretSendiri, perintahAdegan, pakaiAwal, bergambar, hargaSatu, kiraKira, lukis } from './pelukis.js';
import { simpanFoto, ambilFoto, hapusFoto, gambarFoto, unduhFoto, guntingPutih } from './foto.js';
import { GERAK, modeGerak, jadiVideo, adaRencana, sudahDipilih } from './gerak.js';
import { layarAturan } from './privasi.js';
import { layarNaskah } from './layarnaskah.js';
import { layarPpt, tutupPpt } from './layarppt.js';
import { tulisDariNaskah } from './tulisnaskahku.js';
import { bukaIsi, berikutNaskah } from './naskahku.js';
import { tautanPasang } from './pasang.js';
import { pasangKlip, pilihGerak, tandaVideo, tombolRekam, tombolMilik, tombolLepas } from './klip.js';
import { pasangLangkah, bilah, tahapKini, tahapnya } from './langkah.js';
import { pasangSambung, sambungDulu, pasangLaluLanjut, layarSambung, adaRencana as adaTujuan, keAsal } from './sambung.js';
import { pasangProyek, semuaProyek, satuProyek } from './proyek.js';
import { pasangGratis, izinDulu, memakai as saldoGratis, asalLogin, setelahLogin } from './gratis.js';
import { sesi, salin as salinTeks, kartuUpdate } from './perangkat.js';
import { tinggi } from './tinggi.js';
import { siap as pemeriksaSiap, bisaLihat, periksaNaskah, periksaGambar, catatDulu, adaCatatan, perluDilihat, semuaTemuan, perluUlang, koreksi, letakTeks } from './pemeriksa.js';
import { KATEGORI, tersambung, selesaiLogin, uang, mesinBibir } from './provider.js';
import { tulisan, bacaTulisan, bertokoh, tokohBicara } from './ucap.js';
import { pasangKartu, kartuSuara, kartuNarator, suaraSiap, suaraDisetujui, catatanMesin } from './kartusuara.js';
import { cocokkan, jejak } from './buku.js';
import { layarBuku, catat, isiUsul, tawarSelera } from './layarbuku.js';
import { catatTemplat, catatSelera, siapkanIngatan } from './ingatan.js';
import { layarProduser, lihatDulu, bukaAlur, segarkanChat } from './produser.js';
import { pasangPandu } from './pandu.js';
import { pasangKerja } from './kartupandu.js';
import { pasangPerintah } from './perintah.js';
import { prewed, nyata, aksi, komposisi, tanpaWajah, NAMA_BABAK, urutanGambar, contohBaju, lamaPw } from './zaman.js';
import { lamaFilm, lamaBabak } from './filmaksi.js';
import { tulisZaman } from './prewed.js';
import { layarPrewed } from './layarprewed.js';
import { momen, album, tanpaIde, fotoAlbum } from './momen.js';
import { LETAK_PAPAN } from './filmedukasi.js';
import { edukasi, nilaiFakta, nilaiPenutup, perluFakta, penutupPerlu, sumberOf, namaSumber, barisSumber, papanBersih, INFO_SEHAT } from './edukasi.js';
import { tulisEdukasi, cekFakta } from './naskahedukasi.js';
import { layarEdukasi } from './layaredukasi.js';
import { LAMA_EDU } from './filmedukasi.js';
import { tulisAlbum } from './naskahmomen.js';
import { layarMomen } from './layarmomen.js';
import { iklan, fotoProduk, gambarOrang } from './iklan.js';
import { tulisIklan } from './naskahiklan.js';
import { layarIklan } from './layariklan.js';
import { ulasan, raguUlas } from './ulas.js';
import { tulisUlas } from './naskahulas.js';
import { layarUlas } from './layarulas.js';
import { layarEdit, tutupEdit } from './layaredit.js';
import { panelUlas, ringkasUlas } from './kartuulas.js';
import { LAMA_ULAS } from './filmulas.js';
import { LAMA_TUTUP } from './filmiklan.js';
import { barisPoster, posterOf } from './poster.js';
import { pasangRencana, sibukRencana, susunRencana } from './rencana.js';
import { pasangSekali, jalan as jalanSekali, sedangSekali, hentikanSekali, infoSekali, bilahSekali, tanyaSekali } from './sekali.js';
import { layarLapor, tautanLapor, catatGalat, catatDariLapor } from './lapor.js';
import { layarContoh } from './contoh.js';
import { laguDipakai } from './lagu.js';
import { LAMA_SALAM } from './salam.js';
import { asli, berwajah, fotoAsli, lunas, sapuTitipan } from './wajah.js';
import { cariTokoh, bajuTokoh, bahanAdegan, lengkapiBahan, masukkan, berkasBahan } from './bahan.js';
import { panelBahan, pilihBahan } from './kartubahan.js';
import { pilihCahaya } from './kartucahaya.js';
import { punyaCahaya, cahayaAdegan } from './cahaya.js';
import { fotoMilik, saranMesin } from './kartuwajah.js';
import { layarTim, setelahSambung, beriKabar, bukaTugas, kiraVideo, pengganti, segarkanPaket, catatAsal } from './tim.js';
import { layarPanduan } from './panduan.js';
import { el, alat, tombol, tanyaDulu, tumbuh, lipat } from './ui.js';
import { datar, RASIO } from './bentuk.js';
import { JENIS, JENIS_SENDIRI } from './jeniscerita.js';

const layar = document.getElementById('layar');
const IKON = ['lampu', 'naskah', 'manekin', 'kamera', 'mik', 'klaper']; // sejajar dengan NAMA di js/langkah.js
const kerja = new Map(); // id episode -> { ctl, siapa, teks }
const galat = new (class extends Map { set(id, g) { if (!g.stop) catatGalat(g.teks); return super.set(id, g); } })(); // id episode -> { teks, ulang, tim }; semuanya ikut tercatat untuk Lapor masalah
const buka = new Map(); // id episode -> adegan yang sedang dibuka
const lihatTahap = new Map(); // id episode -> tahap yang sedang dilihat (1 Cerita, 2 Karakter, 3 Gambar, 4 Suara, 5 Video)
const catatanGambar = new Map(); // id episode + bagian -> catatan untuk Pelukis
const bekerja = (id) => kerja.has(id);

// Isian layar depan disimpan sementara, supaya tidak hilang saat pindah halaman untuk login.
const DRAF = 'jadiin.draf', draf = { poster: '', untuk: '', ide: '', jenis: 'anak', jenisTeks: '', durasi: '45', gaya: 'kartun', gayaTeks: '', gerak: 'gambar', bicara: '', layar: '', bahan: [] };
try { Object.assign(draf, JSON.parse(sesi.getItem(DRAF))); } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(draf)); } catch {} };

const alamat = (p, e) => `#/p/${p.id}/${e.id}`;
// Dari layar pilih tim, langkah berikutnya menggantikan layar itu, supaya tombol Kembali di HP tidak kembali ke sana.
const pergi = (h) => { if (location.hash === '#/sambung') location.replace(h); else location.hash = h; };
function siapaPenulis() {
  const p = tim().pilih.penulis;
  if (!tersambung(p.prov)) return el('p', { class: 'siapa' }, 'Baru pertama kali? Setelah ini kamu memilih tim: gratis atau berbayar.');
  return el('p', { class: 'siapa' }, `Penulis: ${p.nama}, `, el('b', { class: `k${p.kat}` }, `${KATEGORI[p.kat][0].toLowerCase()} (${p.harga})`), '. ', el('a', { href: '#/tim', onclick: () => bukaTugas('penulis') }, 'Ganti'));
}
// Perkiraan satu video, ditulis sebelum pengguna mulai.
function kiraBiaya(durasi, tokohBaru) {
  const s = el('p', { class: 'siapa', id: 'kira' });
  if (tersambung(tim().pilih.penulis.prov)) kiraVideo(durasi, tokohBaru, draf.gerak, bicaraDraf() === 'tokoh').then((n) => { s.textContent = n === null ? '' : n && saldoGratis() && tim().paket === 'gratis' ? `Tim ini gratis. Gambarnya memakai ±${uang(n)} dari saldo gratis Pollinations-mu.` : n ? `Satu video ${durasi} detik kira-kira ${uang(n)} dari saldo providermu.` : 'Tim ini gratis.'; }).catch(() => {});
  return s;
}

// ---------- Layar depan ----------
const BICARA = [['narator', 'Narator saja'], ['tokoh', 'Narator dan tokoh']];
const bicaraDraf = () => draf.bicara || (draf.gerak === 'gambar' ? 'narator' : 'tokoh'); // video sungguhan lebih hidup kalau tokohnya bicara
let aturBuka = false; // panel "Atur videonya" sedang terbuka
function pilihan(nama, judul, opsi) {
  const s = el('select', { id: `at-${nama}`, onchange: () => { draf[nama] = s.value; simpanDraf(); const g = document.getElementById('gaya-sendiri'); g.hidden = draf.gaya !== SENDIRI; if (nama === 'gerak' && !draf.bicara) document.getElementById('bicara').value = bicaraDraf(); if (nama === 'gerak') draf.gerakku = true; simpanDraf(); aturBerubah(); } }, opsi.map(([v, label]) => el('option', { value: v }, label)));
  s.value = draf[nama];
  return el('label', {}, judul, s);
}
const labelDari = (l, v) => (l.find((x) => x[0] === v) || l[0])[1].toLowerCase();
// Satu baris yang menyebut semua pilihannya, supaya panelnya cukup dibuka kalau mau mengubah.
function ringkasAtur(p) {
  const isi = p ? [labelDari(GERAK, draf.gerak), labelDari(BICARA, bicaraDraf())] : [jenisOf(draf), labelGaya(draf.gaya, draf.gayaTeks.trim()), `${draf.durasi} detik`, draf.layar ? 'mendatar' : 'tegak'];
  if (!p && draf.gerak !== 'gambar') isi.push(labelDari(GERAK, draf.gerak));
  if (!p && draf.bahan.length) isi.push(`${draf.bahan.length} bahan sendiri`);
  const t = isi.join(', ');
  return t[0].toUpperCase() + t.slice(1);
}
function aturBerubah() { const t = document.getElementById('ringkasatur'); if (t) t.textContent = ringkasAtur(tujuan()); hitungLagi(); }
// Panel "Atur videonya": semua pilihan di satu tempat. Yang jarang diganti tidak memenuhi halaman depan.
function panelAtur(p, daftar) {
  const untuk = el('select', { id: 'untuk', onchange: () => { pilihTujuan(ambil(untuk.value)); draf.poster = ''; simpanDraf(); gambarUlang(); document.getElementById('untuk')?.focus({ preventScroll: true }); } }, el('option', { value: '' }, 'Proyek baru'), daftar.map((x) => el('option', { value: x.id }, `${namaProyek(x)}, episode ${x.episode.length + 1}`)));
  untuk.value = p ? p.id : '';
  const suara = el('select', { id: 'bicara', onchange: () => { draf.bicara = suara.value; simpanDraf(); aturBerubah(); } }, BICARA.map(([v, n]) => el('option', { value: v }, n)));
  suara.value = bicaraDraf();
  const d = el('dialog', { id: 'atur', 'aria-labelledby': 'atur-judul', onclose: () => { if (!d.isConnected) return; aturBuka = false; aturBerubah(); document.getElementById('ubah')?.focus({ preventScroll: true }); }, onclick: (x) => { if (x.target === d) d.close(); } },
    el('div', { class: 'isiatur' }, el('h2', { id: 'atur-judul' }, 'Atur videonya'),
      p ? el('p', { class: 'ikut' }, `Mengikuti proyeknya: ${rincian(p)}. Wajah dan suara tokohnya tetap sama.`)
        : el('fieldset', { class: 'pil' }, el('legend', {}, 'Jenis cerita'), JENIS.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'jenis', value: v, checked: draf.jenis === v, onchange: () => { draf.jenis = v; simpanDraf(); aturBerubah(); const s = document.getElementById('jenis-sendiri'); s.hidden = v !== JENIS_SENDIRI; if (!s.hidden) document.getElementById('jt').focus(); } }), el('span', {}, n))),
          el('div', { id: 'jenis-sendiri', class: 'gaya', hidden: draf.jenis !== JENIS_SENDIRI }, el('label', { for: 'jt' }, 'Jenis ceritamu'), el('input', { id: 'jt', class: 'isi', maxlength: 120, autocomplete: 'off', value: draf.jenisTeks, placeholder: 'Komedi detektif di pasar malam', oninput: (e) => { draf.jenisTeks = e.target.value; simpanDraf(); aturBerubah(); } }), el('p', { class: 'petunjuk' }, 'Boleh kosong, nanti mengikuti idemu. Musik dan suaranya ikut menyesuaikan.'))),
      el('div', { class: 'atur' }, p ? null : [pilihan('gaya', 'Gaya gambar', [...GAYA, [SENDIRI, 'Tulis sendiri']]), kolomDurasi({ id: 'at-durasi', nilai: draf.durasi, ubah: (v) => { draf.durasi = v; simpanDraf(); aturBerubah(); } })], pilihan('gerak', 'Gerakan', GERAK), el('label', {}, 'Suara', suara), p ? null : pilihan('layar', 'Layar', [['', 'Tegak'], ['datar', 'Mendatar']]), daftar.length ? el('label', {}, 'Untuk', untuk) : null),
      el('div', { id: 'gaya-sendiri', class: 'gaya', hidden: !!p || draf.gaya !== SENDIRI }, el('label', { for: 'gt' }, 'Gaya gambarmu'), el('input', { id: 'gt', maxlength: 150, value: draf.gayaTeks, placeholder: 'boneka kain flanel', oninput: (e) => { draf.gayaTeks = e.target.value; simpanDraf(); aturBerubah(); } })),
      panelBahan(p ? { p } : { l: draf.bahan, simpan: (l) => { draf.bahan = l; simpanDraf(); aturBerubah(); } })),
    el('div', { class: 'kakiatur' }, tombol('Selesai', () => d.close(), 'utama')));
  return d;
}
const lembar = (a, i) => el('span', { class: a.foto ? 'bk foto' : 'bk' }, a.foto ? gambarFoto(a.foto) : null, el('b', {}, String(i + 1)), a.foto ? null : el('span', {}, a.gambar || a.narasi));
// Gerakan yang belum dipilih pengguna mengikuti timnya: tim yang punya video AI langsung diajak memakainya.
const gerakBawaan = () => { if (!draf.gerakku) draf.gerak = tim().pilih.video.prov === 'jadiin' ? 'gambar' : 'semi'; };
const tujuan = () => (draf.untuk && ambil(draf.untuk)) || null; // proyek yang ditambah episodenya; null = proyek baru
const hitungLagi = () => { const p = tujuan(); document.getElementById('kira').replaceWith(kiraBiaya(p ? p.durasi : draf.durasi, p ? 0 : 2)); };
// Tokoh, gaya, dan durasi ikut proyeknya. Gerakan dan suara boleh dibedakan untuk episode ini.
function pilihTujuan(p) {
  Object.assign(draf, p ? { poster: '', untuk: p.id, gerak: p.gerak || 'gambar', gerakku: true, bicara: tokohBicara(p) ? 'tokoh' : 'narator' } : { untuk: '', gerakku: false, bicara: '' });
  simpanDraf();
}
const keEpisodeBaru = (p) => { if (p?.templat) { location.hash = `#/${{ momen: 'momen', iklan: 'iklan', edukasi: 'edukasi', ulasan: 'ulas' }[p.templat] || 'prewed'}/${p.id}`; return; } pilihTujuan(p); location.hash = '#/'; };
const proyekBaru = () => ({ id: buatId(), dibuat: Date.now(), nama: '', jenis: draf.jenis, ...(draf.jenis === JENIS_SENDIRI && draf.jenisTeks.trim() && { jenisTeks: draf.jenisTeks.trim() }), durasi: draf.durasi, gaya: draf.gaya, gayaTeks: draf.gayaTeks.trim(), gerak: draf.gerak, ucap: bicaraDraf() === 'tokoh', ...(draf.layar && { bentuk: draf.layar }), tokoh: [], foto: {}, episode: [] });
// Mengerjakan ide di layar depan. Mengembalikan pesan kalau belum bisa.
// sekali = setelan Sekali jalan, kalau dimulai dari sana.
function mulaiIde(pakaiIde, sekali = null) {
  const h = siapkanIde(pakaiIde, { jenis: 'mulai', pakaiIde }); if (typeof h === 'string') return h;
  pergi(alamat(h.p, h.e));
  if (sekali) { h.e.sekali = sekali; jalanSekali(h.p, h.e); } else mintaIde(h.p, h.e);
  return '';
}
// Membuat proyek atau episodenya saja: { p, e }, atau pesan kalau belum bisa. Dipakai juga oleh chat Produser.
function siapkanIde(pakaiIde, rencana) {
  const lama = tujuan();
  if (pakaiIde && draf.ide.trim().length < 5) return 'Tulis idemu dulu, atau ketuk Carikan ide.';
  if (!lama && draf.gaya === SENDIRI && !draf.gayaTeks.trim()) return 'Tulis dulu gaya gambarnya.';
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu(rencana); return ''; }
  gerakBawaan();
  const e = episodeBaru(pakaiIde ? draf.ide.trim() : ''), p = lama || proyekBaru();
  if (!lama && draf.bahan.length) masukkan(p, draf.bahan);
  if (lama) { lama.episode.forEach((x) => { x.gerak ||= lama.gerak || 'gambar'; }); e.gerak = lama.gerak = draf.gerak; lama.ucap = bicaraDraf() === 'tokoh'; }
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); return 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; }
  if (!lama) { lunas(berkasBahan(draf.bahan)); draf.bahan = []; }
  draf.ide = ''; pilihTujuan(null);
  return { p, e };
}
// Pegangan untuk chat Produser (js/pandu.js), sama seperti di formulir template.
const peganganCerita = {
  muat: (p) => { pilihTujuan(p); Object.assign(draf, { ide: '', poster: '' }); simpanDraf(); }, d: () => draf, simpan: simpanDraf,
  kurang: () => (!tujuan() && draf.gaya === SENDIRI && !draf.gayaTeks.trim() ? ['Tulis dulu gaya gambarnya.'] : null),
  kira: () => { const p = tujuan(); gerakBawaan(); return kiraVideo(p ? p.durasi : draf.durasi, p ? 0 : 2, draf.gerak, bicaraDraf() === 'tokoh'); },
  mulai: (x, pesan) => { const h = siapkanIde(draf.ide.trim().length >= 5, { jenis: 'buka', ke: '#/tanya' }); if (typeof h === 'string') pesan.textContent = h; else x.mulai(h.p, h.e); },
};
// Satu ide dari rencana seminggu langsung jadi episode: idenya sudah dipilih, jadi Penulis langsung menulis naskah.
function mulaiRencana(p, r) {
  const e = { ...episodeBaru(`${r.judul}. ${r.cerita}`), gerak: p.gerak || 'gambar', ideas: [{ judul: r.judul, cerita: r.cerita, kejutan: r.kejutan }], pilih: 0 };
  r.ep = e.id; p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); delete r.ep; return 'Penyimpanan perangkat penuh, jadi episodenya belum bisa dibuat.'; }
  pergi(alamat(p, e));
  mintaCerita(p, e);
  return '';
}
function rencanaDepan() {
  const topik = draf.ide.trim(), lama = tujuan();
  if (lama) { pilihTujuan(null); pergi(`#/p/${lama.id}`); if (!lama.rencana?.length) susunRencana(lama, topik); return ''; }
  if (draf.gaya === SENDIRI && !draf.gayaTeks.trim()) return 'Tulis dulu gaya gambarnya.';
  gerakBawaan();
  const p = proyekBaru();
  if (draf.bahan.length) masukkan(p, draf.bahan);
  if (!simpan(p)) return 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.';
  lunas(berkasBahan(draf.bahan)); draf.bahan = []; draf.ide = ''; pilihTujuan(null);
  pergi(`#/p/${p.id}`);
  susunRencana(p, topik);
  return '';
}
function pakaiContoh(c) {
  if (c.ke) { pergi(c.ke); return; }
  pilihTujuan(null); Object.assign(draf, c.isi, { gerakku: false, poster: '' }); simpanDraf();
  if (/^(#\/)?$/.test(location.hash)) gambarUlang(true); else pergi('#/');
  document.getElementById('ide')?.focus();
}
// Proyek terakhir, kecil saja: pintu masuknya kembali. Pengguna baru mendapat panduannya di tempat yang sama.
function lanjutkan() {
  const p = semua()[0];
  if (!p) return el('a', { class: 'lanjut', href: '#/panduan' }, alat('rambu'), el('span', {}, el('b', {}, 'Baru pertama kali?'), 'Tutorial bergambar, dari nol sampai video jadi'));
  const e = pending(p, bekerja) || p.episode.at(-1), foto = e?.cerita?.adegan.find((a) => a.foto)?.foto;
  return el('a', { class: 'lanjut', href: e ? alamat(p, e) : `#/p/${p.id}` }, foto ? gambarFoto(foto) : alat('rol'), el('span', {}, el('b', {}, `Lanjutkan ${namaProyek(p)}`),
    !e ? (p.rencana?.length ? 'Rencana seminggunya sudah siap' : 'Belum ada episode') : bekerja(e.id) ? 'Timmu sedang bekerja' : e.videoOk ? 'Videonya sudah jadi' : `${p.episode.length > 1 ? `Episode ${nomor(p, e)}, t` : 'T'}ahap ${tahapnya(e).find(([i]) => i === tahapKini(e))[1]}`));
}
function depan() {
  const p = tujuan(), daftar = semua().filter((x) => !x.templat); // proyek dari template punya halaman isiannya sendiri
  if (draf.untuk && !p) pilihTujuan(null);
  gerakBawaan();
  document.title = 'Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), awal = p ? null : posterOf(draf.poster)[3]?.(() => { if (/^(#\/)?$/.test(location.hash)) gambarUlang(); });
  const ganti = (v) => { draf.poster = v; simpanDraf(); gambarUlang(); document.querySelector('.poster [aria-pressed=true]')?.focus({ preventScroll: true }); };
  let kotak;
  if (awal) {
    const lanjut = () => { const k = awal.kurang?.(); if (k) { pesan.textContent = k[0]; document.getElementById(k[1])?.focus(); return; } awal.pergi?.(); location.hash = `#/${draf.poster}`; };
    kotak = el('div', { class: `kotak awal ${draf.poster}` }, el('div', { class: 'isiawal' }, awal.isi, awal.ket ? el('p', { class: 'petunjuk' }, awal.ket) : null), el('div', { class: 'aksi' }, tombol(awal.teks, lanjut, 'utama', { disabled: awal.siap?.() === false })));
    kotak.querySelectorAll('input').forEach((x) => { x.onkeydown = (y) => { if (y.key === 'Enter') lanjut(); }; });
  } else {
    const ide = el('textarea', { id: 'ide', rows: 1, maxlength: 1000, value: draf.ide, 'aria-label': 'Ceritakan idemu', placeholder: p ? 'Oyen harus berenang karena perahunya bocor' : 'Kucing yang takut air harus menyeberang sungai', oninput: () => { draf.ide = ide.value; pesan.textContent = ''; tumbuh(ide); simpanDraf(); } });
    const mulai = (pakaiIde) => { pesan.textContent = mulaiIde(pakaiIde); if (pesan.textContent.startsWith('Tulis idemu')) ide.focus(); };
    const mulaiSekali = () => {
      if (draf.ide.trim().length < 5) { pesan.textContent = 'Tulis idemu dulu, satu kalimat juga cukup.'; ide.focus(); return; }
      if (!p && draf.gaya === SENDIRI && !draf.gayaTeks.trim()) { pesan.textContent = 'Tulis dulu gaya gambarnya.'; return; }
      if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'mulai', pakaiIde: true, sekali: true }); return; }
      pesan.textContent = ''; gerakBawaan(); tanyaSekali({ durasi: p ? p.durasi : draf.durasi, tokohBaru: p ? 0 : 2, gerak: draf.gerak, bicara: bicaraDraf() === 'tokoh', mulai: (s) => { pesan.textContent = mulaiIde(true, s); } });
    };
    kotak = el('div', { class: 'kotak' }, ide, el('p', { class: 'ringkasatur' }, el('span', { id: 'ringkasatur' }, ringkasAtur(p)), tombol('Ubah', () => { aturBuka = true; panel.showModal(); panel.querySelectorAll('textarea').forEach(tumbuh); }, 'tautan', { id: 'ubah', 'aria-label': 'Ubah pengaturan videonya' })),
      el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(true), 'utama'), tombol('Carikan ide', () => mulai(false)), tombol('Sekali jalan', () => mulaiSekali(), 'biasa', { id: 'sekalijalan' })), p ? null : el('a', { class: 'punyanaskah', href: '#/naskah' }, alat('naskah'), el('span', {}, el('b', {}, 'Sudah punya naskah?'), 'Masukkan Word, PDF, atau teks. Langsung dipecah jadi episode dan adegan.')));
  }
  const panel = awal ? null : panelAtur(p, daftar);
  const foto = p ? p.episode.flatMap((e) => (e.cerita?.adegan || []).filter((a) => a.foto).slice(0, 2)).slice(-5) : [];
  layar.replaceChildren(el('section', { class: `depan${p ? ' lanjutan' : ''}` }, kartuUpdate(),
    el('header', {}, el('h1', {}, p ? `Episode baru, ${namaProyek(p)}` : 'Mau bikin video apa?'), p ? el('a', { class: 'balik', href: `#/p/${p.id}` }, 'Kembali ke proyek') : lanjutkan()),
    p ? (foto.length ? el('div', { class: 'cuplikan', 'aria-hidden': 'true' }, foto.map((a) => gambarFoto(a.foto))) : null) : barisPoster(draf.poster, ganti),
    kotak, pesan,
    el('div', { class: 'kaki' }, awal ? null : [siapaPenulis(), kiraBiaya(p ? p.durasi : draf.durasi, p ? 0 : 2)],
      el('nav', { class: 'pintas', 'aria-label': 'Pintasan' }, p ? null : tombol('Bikin lewat chat', () => bukaAlur('baru'), 'tautan'), el('a', { href: '#/panduan' }, 'Panduan'), awal ? null : tombol('Rencana seminggu', () => { pesan.textContent = rencanaDepan(); if (pesan.textContent) pesan.scrollIntoView({ block: 'center' }); }, 'tautan'), el('a', { href: '#/contoh' }, 'Contoh hasil'), tautanLapor('Lapor masalah', ''), p ? tombol('Bikin proyek baru', () => { pilihTujuan(null); gambarUlang(); }, 'tautan') : tautanPasang()), p ? null : el('p', { class: 'kecilkaki' }, el('a', { href: '#/privasi' }, 'Privasi'), el('a', { href: '#/aturan' }, 'Aturan pakai'))), panel));
  layar.querySelectorAll('.kotak textarea').forEach(tumbuh);
  const b = layar.querySelector('.poster'), t = b?.querySelector('[aria-pressed=true]');
  if (t) b.scrollLeft = t.offsetLeft - (b.clientWidth - t.offsetWidth) / 2;
  if (aturBuka && panel) panel.showModal(); else aturBuka = false;
}

// ---------- Kerja tim ----------
const fotoAdegan = (e) => [...(e.cerita?.adegan || []).flatMap((a) => [a.foto, a.suara?.id, a.video?.id]), ...fotoAlbum(e), ...fotoProduk(e)].filter(Boolean); // gambar, suara, dan video
const laguSisa = (l) => [...new Set(l.map((e) => e.film?.lagu?.id).filter(Boolean))].filter((id) => !laguDipakai(id, l)); // lagu yang hanya dipakai episode-episode ini
// sedang: Set berisi bagian yang sedang digambar. Kalau ada, layarnya tetap tampil selama tim bekerja.
async function jalankan(p, e, siapa, teks, tugas, sedang = null, peran = sedang ? 'pelukis' : 'penulis') {
  if (kerja.has(e.id)) return;
  if (!sedang && !tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat(p, e) }); return; }
  const ctl = new AbortController(), k = { ctl, siapa, teks, sedang }, disini = () => location.hash === alamat(p, e);
  galat.delete(e.id); kerja.set(e.id, k); if (disini()) gambarUlang(!sedang); // Sekali jalan terus bekerja walau pengguna sedang di layar lain
  // Dipanggil saat harus menunggu, misalnya model gratis sedang penuh.
  const kabar = (t) => { k.teks = t; if (disini()) { const s = layar.querySelector('.kerja [role=status], .pita-kerja [role=status]'); if (s) s.textContent = t; } };
  try {
    await tugas({ signal: ctl.signal, kabar, tagih: (n) => { if (n) e.biaya = (e.biaya || 0) + n; }, segar: () => { if (disini()) gambarUlang(); } });
    if (ambil(p.id)?.episode.some((x) => x.id === e.id) && !simpan(p, e)) galat.set(e.id, { teks: 'Hasilnya belum tersimpan karena penyimpanan perangkat penuh. Salin naskahnya dulu.' });
  } catch (x) {
    if (!x.kind) console.warn(x);
    galat.set(e.id, { teks: x.kind ? x.message : 'Ada yang salah. Coba lagi.', tim: ['key', 'model', 'lama', 'saldo', 'jatah'].includes(x.kind), jaminan: x.kind === 'jaminan', stop: x.kind === 'stop', peran, ulang: sedang ? null : () => jalankan(p, e, siapa, teks, tugas) });
  }
  kerja.delete(e.id);
  // Jangan menggambar ulang layar lain: pengguna mungkin sedang mengetik di sana.
  if (disini()) gambarUlang(!sedang);
}
const mintaIde = (p, e) => jalankan(p, e, 'lampu', 'Pencari ide sedang menyiapkan tiga versi cerita', async (o) => { e.ideas = await cariIde(p, e, o); e.pilih = null; });
const mintaCerita = (p, e, catatan) => jalankan(p, e, 'naskah', catatan ? 'Penulis sedang memperbaiki naskah' : e.naskah?.persis ? 'Penulis membagi naskahmu jadi adegan' : 'Penulis sedang menyusun naskah', async (o) => { 
  siapkanIngatan(p); // yang belum tercatat ikut dibaca Penulis
  const pw = prewed(e), dulu = e.cerita, lama = dulu?.adegan || [], baru = pw ? await tulisZaman(p, e, o, catatan, tokohTetap(p, e)) : ulasan(e) ? await tulisUlas(p, e, { ...o, ukuran: ukuranDurasi(p.durasi) }, catatan) : album(e) ? await tulisAlbum(e, o, catatan, p) : iklan(e) ? await tulisIklan(p, e, o, catatan) : edukasi(e) ? await tulisEdukasi(p, e, o, catatan) : e.naskah?.persis ? await tulisDariNaskah(p, e, o, catatan) : await tulisCerita(p, e, o, catatan);
  if (e.ulas?.album) hapusFoto(lama.map((a) => a.foto).filter(Boolean)); // gabungan fotonya selalu disusun ulang
  // Foto dan video album milik albumnya, jadi tidak ikut terhapus bersama naskah lama. Potongan yang sudah diatur pengguna tetap dipakai.
  if (album(e)) { const milik = new Map(lama.filter((a) => a.rekam && a.video).map((a) => [a.foto, a.video])); baru.adegan.forEach((a) => { if (a.rekam && milik.has(a.foto)) a.video = milik.get(a.foto); }); lama.forEach((a) => { a.foto = null; if (a.rekam) a.video = null; }); }
  // Video pengguna di adegan biasa tidak pernah hilang karena naskahnya ditulis ulang: tetap di adegan yang sama, atau di urutan yang sama.
  else if (!pw) lama.forEach((x, i) => { if (!x.rekam || !x.video) return; const a = baru.adegan.find((y) => !y.rekam && y.gambar === x.gambar) || [baru.adegan[i], ...baru.adegan].find((y) => y && !y.rekam); if (a) { Object.assign(a, { rekam: true, foto: x.foto, video: x.video }); x.foto = x.video = null; } });
  const bajunya = (c, a) => (pw ? JSON.stringify([a.zaman, a.babak, c.zaman[a.zaman].baju, a.latar_en, a.aksi_en]) : iklan(e) ? JSON.stringify([a.latar_en, a.aksi_en, a.produk, a.orang && c.produk.orang_en]) : ulasan(e) ? JSON.stringify([a.latar_en, a.ulas.sisi, a.ulas.benda, c.rupa]) : '');
  // Adegan yang gambarannya tidak berubah tetap memakai gambarnya; sisanya dibuang.
  baru.adegan.forEach((a) => { const s = lama.find((x) => (a.rekam ? a.babak && x.rekam && x.video && x.babak === a.babak && x.zaman === a.zaman : x.foto && !x.rekam && x.gambar === a.gambar && x.siapa.join() === a.siapa.join() && String(x.bahan || []) === String(a.bahan || []) && bajunya(dulu, x) === bajunya(baru, a))); if (s && a.rekam) { Object.assign(a, { foto: s.foto, video: s.video }); s.foto = s.video = null; } else if (s) { Object.assign(a, { foto: s.foto, ...(s.efek && { efek: s.efek }), ...(s.kamera && { kamera: s.kamera }), ...(s.cahaya && { cahaya: s.cahaya }), ...(s.sinar && { sinar: s.sinar }), awal: s.awal, vid: s.vid, cara: s.cara, rencana: s.rencana, video: s.video, ...((aksi(e) || iklan(e)) && a.rencana.gerak.join() !== s.rencana?.gerak.join() && { rencana: a.rencana, video: null }), ...(s.tilik && { tilik: s.tilik }) }); s.foto = null; if (a.video) s.video = null; } });
  if (!pw || aksi(e)) baru.adegan.forEach((a) => { const s = lama.find((x) => x.suara && bersuara(x) && tulisan(x) === tulisan(a)); if (s) { a.suara = s.suara; s.suara = null; } });
  hapusFoto(lama.flatMap((a) => [a.foto, a.suara?.id, a.video?.id]));
  Object.assign(e, { cerita: baru, setuju: false, karakterOk: false, gambarOk: false, suaraOk: false, videoOk: 0 }); delete e.sunyi; if (e.momen?.sunyi) e.sunyi = e.suaraOk = true; buka.set(e.id, 0); lihatTahap.delete(e.id);
  simpan(p, e); // naskahnya sudah aman walau pengecekan di bawah gagal
  if (pw || album(e) || iklan(e) || ulasan(e)) return; // kelengkapannya sudah dicek saat ditulis
  o.kabar('Pemeriksa mengecek apakah adegannya nyambung');
  try { await periksaSemua(p, e, o); } catch (x) { if (!x.kind) console.warn(x); }
});
// Dua pengecekan: letak benda antar adegan, lalu apakah naskahnya cocok dengan Buku proyek.
async function periksaSemua(p, e, o) {
  let salah = null;
  try { await periksaNaskah(p, e, o); } catch (x) { if (x.kind === 'stop') throw x; salah = x; }
  o.kabar?.('Pemeriksa mencocokkan naskah dengan Buku proyek');
  await cocokkan(p, e, o, tokohTetap(p, e));
  // Kalimat yang dibetulkan di atas dicocokkan lagi dengan sumbernya.
  if (edukasi(e)) await cekFakta(e, e.cerita, o);
  if (salah) throw salah;
}
const cekFaktanya = (p, e) => jalankan(p, e, 'lup', 'Pemeriksa mencocokkan kalimat dengan sumbernya', (o) => cekFakta(e, e.cerita, o), new Set(['p']), 'pemeriksa');
const cekNaskah = (p, e) => jalankan(p, e, 'lup', 'Pemeriksa mengecek apakah adegannya nyambung', (o) => periksaSemua(p, e, o), new Set(['p']), 'pemeriksa');
const cekGambar = (p, e) => jalankan(p, e, 'lup', 'Pemeriksa melihat gambarnya', (o) => periksaGambar(p, e, o), new Set(['p']), 'pemeriksa');
function setujui(p, e, yakin = false) {
  const n = perluFakta(e).length, tutup = penutupPerlu(e), r = ulasan(e) && !yakin ? raguUlas(e) : [];
  if (r.length) { tanyaDulu(`${r.length > 1 ? `Ada ${r.length} bagian yang` : 'Ada bagian yang'} tidak cocok dengan catatanmu: ${r[0][1]}. Tetap setujui?`, 'Tetap setujui', () => setujui(p, e, true)); return; }
  if (!yakin && (n || tutup)) { tanyaDulu(`${[n && `${n} adegan`, tutup && 'kartu penutup'].filter(Boolean).join(' dan ')} belum terbukti dari sumbernya. Kalau salah, penontonmu ikut salah. Tetap setujui?`, 'Tetap setujui', () => setujui(p, e, true)); return; }
  sahkan(p, e); gambarUlang(true);
}
function sahkan(p, e) {
  e.setuju = true;
  if (album(e)) e.karakterOk = e.gambarOk = true; // fotonya sudah ada
  const lain = p.tokoh.filter((k) => k.dari !== e.id), ada = new Set(lain.map((k) => k.nama.toLowerCase()));
  p.tokoh = [...lain, ...e.cerita.karakter.filter((k) => !ada.has(k.nama.toLowerCase())).map((k) => ({ ...k, dari: e.id }))];
  e.karakterOk = album(e) || tokohLengkap(p, e) && suaraDisetujui(p, e); // semua tokohnya sudah disetujui di episode lain
  lihatTahap.delete(e.id);
  jejak(p, `Naskah ${sebutan(p, e)} disetujui`);
  simpan(p, e);
  if (!tanpaIde(e)) catat(p, e, () => segarkanUsul(p)); else if (catatTemplat(p)) simpan(p);
}
// Pencatatan selesai di belakang layar: hanya baris kecilnya yang diganti, supaya tulisan atau suara yang sedang berjalan tidak terganggu.
function segarkanUsul(p) {
  const u = document.getElementById('usul');
  if (u?.dataset.p === p.id) { u.replaceChildren(...isiUsul(p, p.episode.find((e) => e.id === u.dataset.e))); u.hidden = !u.childElementCount; }
  if (location.hash === `#/p/${p.id}/buku` && !document.activeElement?.closest('textarea,input')) gambarUlang();
}

// Bilah di bawah layar diperbarui sendiri, tanpa menggambar ulang seluruh layar.
function segarkanBilah(p, e) {
  const lama = layar.querySelector('.proyekku .bilah'), baru = location.hash === alamat(p, e) ? isiBilah(p, e) : null;
  if (lama && baru) lama.replaceWith(baru);
}
const tahapDilihat = (e) => Math.min(lihatTahap.get(e.id) ?? 9, tahapKini(e));
const isiBilah = (p, e) => bilah(p, e, { lihat: tahapDilihat(e), kini: tahapKini(e), k: kerja.get(e.id), g: galat.get(e.id) });
// Setelah satu bagian terisi, buka bagian berikutnya yang masih kosong.
function bukaKosong(e, cek) {
  const l = e.cerita.adegan, dari = buka.get(e.id) || 0, i = [...l.keys()].map((n) => (dari + n) % l.length).find((n) => !cek(l[n]));
  if (i !== undefined) buka.set(e.id, i);
}
const keTahap = (e, n) => { if (n === null) lihatTahap.delete(e.id); else lihatTahap.set(e.id, n); gambarUlang(true); };
pasangLangkah({ setujui: (p, e) => setujui(p, e), mintaCerita: (p, e) => mintaCerita(p, e), mintaIde: (p, e) => mintaIde(p, e), tombolGambar: (...x) => tombolGambar(...x), pilihFile: (...x) => pilihFile(...x), ke: keTahap, buka, segarkan: segarkanBilah, catatan: (k) => catatanGambar.get(k) || '', sekali: { info: infoSekali, jalan: sedangSekali, hentikan: hentikanSekali, bilah: bilahSekali } });
pasangSekali({ mintaIde: (p, e) => mintaIde(p, e), mintaCerita: (p, e, catatan) => mintaCerita(p, e, catatan), gambarkan: (...x) => gambarkan(...x), sahkan: (p, e) => sahkan(p, e), segar: (p, e) => { if (location.hash === alamat(p, e)) gambarUlang(); }, galat, bekerja, batalkan: (e) => kerja.get(e.id)?.ctl.abort() });
pasangPandu({ cerita: peganganCerita, bekerja, segar: () => segarkanChat() });
pasangKerja({ kerja: (id) => kerja.get(id), galat: (id) => galat.get(id) });
pasangPerintah({
  bekerja, siapkanFilm, rancanganFilm, videoJadi,
  revisi: (p, e, catatan) => { catatSelera(p, e, catatan); simpan(p); pergi(alamat(p, e)); mintaCerita(p, e, catatan); },
  sekali: (p, e) => { pergi(alamat(p, e)); setTimeout(() => tanyaSekali({ p, e }), 80); },
  alur: (...x) => bukaAlur(...x),
});
pasangSambung((r) => { if (r.jenis !== 'mulai') pergi(r.ke); else if (r.sekali) { pergi('#/'); setTimeout(() => layar.querySelector('#sekalijalan')?.click(), 60); } else if (mulaiIde(r.pakaiIde)) pergi('#/'); });
pasangProyek({ bekerja, berhenti: (e) => { kerja.get(e.id)?.ctl.abort(); galat.delete(e.id); }, fotoAdegan, laguSisa, episodeBaru: keEpisodeBaru, gambarUlang: () => gambarUlang() });
pasangRencana({ gambarUlang: () => gambarUlang(), mulai: (p, r) => mulaiRencana(p, r), siapa: siapaPenulis });
pasangStudio({ jalankan, galat, gambarUlang: () => gambarUlang(), segarkan: segarkanBilah, episodeBaru: keEpisodeBaru });
pasangGratis({ ulang: () => { if (/^#\/p\//.test(location.hash)) { galat.delete(location.hash.split('/')[3]); gambarUlang(); } }, segar: (h) => { const [, , id, eid] = h.split('/'), p = location.hash === h && ambil(id), e = p && p.episode.find((x) => x.id === eid); if (e) segarkanBilah(p, e); } });
pasangKartu({ jalankan, gambarUlang: () => gambarUlang(), tombolPutar });
pasangKlip({ jalankan, galat, gambarUlang: () => gambarUlang() });

// ---------- Pelukis ----------
// Satu bagian = satu tokoh ('t' + nama) atau satu adegan ('a' + nomor).
function pasang(p, e, b, id) {
  let lama;
  if (b[0] === 't') { const n = b.slice(1).toLowerCase(); lama = p.foto[n]?.id; p.foto[n] = { id, dari: e.id }; } else { const a = e.cerita.adegan[b.slice(1)]; lama = a.foto; a.foto = id; a.awal = pakaiAwal(p, e, a); if (punyaCahaya(p, e)) a.sinar = cahayaAdegan(p, e, a) || 'biasa'; e.gambarOk = false; e.videoOk = 0; }
  if (!simpan(p, e)) throw Object.assign(new Error('Penyimpanan perangkat penuh, jadi gambarnya belum tersimpan.'), { kind: 'simpan' });
  hapusFoto([lama]);
}
const ambilWajib = async (id, nama) => { const b = id && await ambilFoto(id); if (!b) throw Object.assign(new Error(`Gambar ${nama} belum ada. Buat dulu di tahap Karakter.`), { kind: 'tokoh' }); return b; };
async function satuGambar(p, e, b, o) {
  const catatan = catatanGambar.get(e.id + b) || '';
  let hasil;
  if (b[0] === 't') {
    // Wajah sendiri selalu dibuat dari foto aslinya. Kalau fotonya sudah dihapus, dari gambar pemeran yang ada.
    const k = e.cerita.karakter.find((x) => x.nama === b.slice(1)), milik = asli(p, k.nama), lama = (catatan || milik) && fotoTokoh(p, k.nama)?.id;
    let contoh = milik ? (await Promise.all(fotoAsli(p, k.nama).map(ambilFoto))).filter(Boolean) : [];
    if (!contoh.length && lama) contoh = [await ambilFoto(lama)].filter(Boolean);
    if (milik && !contoh.length) throw Object.assign(new Error(`Foto ${k.nama} tidak ada lagi di perangkat ini. Tambahkan fotonya dulu.`), { kind: 'tokoh' });
    const milikku = !contoh.length && cariTokoh(p, k.nama)?.foto?.[0], dariBahan = milikku && await ambilFoto(milikku), baju = bajuTokoh(p, k.nama)?.foto?.[0], gbBaju = baju && await ambilFoto(baju);
    if (dariBahan) contoh = [dariBahan];
    const n = contoh.length;
    hasil = await lukis((satu, kirim) => perintahTokoh(p, k, catatan, n > 0, Math.min(n, kirim), { dariBahan: !!dariBahan, baju: gbBaju && !satu ? n + 1 : 0 }), gbBaju ? [...contoh, gbBaju] : contoh, { ...o, rasio: '1:1', cukupSatu: true });
  } else if (iklan(e)) {
    // Contohnya foto asli produknya, lalu gambar pemerannya di adegan lain.
    const i = Number(b.slice(1)), a = e.cerita.adegan[i], milik = a.produk ? await Promise.all(fotoProduk(e).map(ambilFoto)) : [], orang = gambarOrang(e.cerita, a)?.foto, gb = orang && await ambilFoto(orang);
    if (milik.some((x) => !x)) throw Object.assign(new Error('Foto produkmu tidak ada lagi di perangkat ini. Buat versi baru, lalu masukkan fotonya lagi.'), { kind: 'tokoh' });
    hasil = await lukis((satu, kirim) => perintahAdegan(p, e, a, catatan, satu, koreksi(p, e, i), kirim), [...milik, ...(gb ? [gb] : [])], { ...o, rasio: RASIO(p), cukupSatu: true, wajib: 1 });
  } else {
    const a = e.cerita.adegan[b.slice(1)], contoh = tanpaWajah(a) ? [] : await Promise.all(a.siapa.map((n) => ambilWajib(fotoTokoh(p, n)?.id, n)));
    const betul = koreksi(p, e, Number(b.slice(1))), temu = contohBaju(e, a)?.foto, baju = temu && await ambilFoto(temu);
    if (temu || a.babak) hasil = await lukis((satu) => perintahAdegan(p, e, a, catatan, satu || !!temu && !baju, betul), baju ? [...contoh, baju] : contoh, { ...o, rasio: RASIO(p), cukupSatu: !!temu });
    else {
      const l = bergambar(p, a), g = await Promise.all(l.map((b) => ambilWajib(b.foto[0], b.nama)));
      hasil = await lukis((satu, kirim) => perintahAdegan(p, e, a, catatan, satu, betul, kirim), [...contoh, ...g], { ...o, rasio: RASIO(p), wajib: contoh.length, lembar: [...contoh, ...g.filter((_, i) => l[i].jenis !== 'lokasi')] });
    }
  }
  e.biaya = (e.biaya || 0) + hasil.biaya; // sudah ditagih, jadi dicatat walau penyimpanannya gagal
  pasang(p, e, b, await simpanFoto(hasil.blob));
  catatanGambar.delete(e.id + b);
}
const MAKS_ULANG = 3; // paling banyak gambar yang diulang otomatis setelah dicek Pemeriksa
function gambarkan(p, e, bagian) {
  const sedang = new Set(), urut = (l) => (prewed(e) && l[0]?.[0] === 'a' ? urutanGambar(e.cerita, l.map((b) => Number(b.slice(1)))).map((i) => `a${i}`) : l), antre = urut([...bagian]);
  // Prewedding: gambar sendirinya menunggu gambar pertemuan zaman itu, karena bajunya dicontoh dari sana.
  // Iklan: adegan yang ada orangnya menunggu gambar pertama pemerannya.
  const menunggu = (b) => { const a = b[0] === 'a' && e.cerita.adegan[b.slice(1)], t = a && (contohBaju(e, a) || gambarOrang(e.cerita, a)); return !!t && sedang.has(`a${e.cerita.adegan.indexOf(t)}`); };
  let semua = bagian.length;
  return jalankan(p, e, 'kamera', semua > 1 ? `Pelukis menggambar 1 dari ${semua}` : 'Pelukis sedang menggambar', async (o) => {
    // Adegan yang akan jadi video butuh rencana gerakan dulu, karena gambarnya adalah momen sebelum aksinya.
    const adegan = bagian.filter((b) => b[0] === 'a').map((b) => e.cerita.adegan[b.slice(1)]);
    if (adegan.length) { const teks = kerja.get(e.id).teks; await catatDulu(p, e, o); o.kabar(teks); }
    // Bahan yang hanya ditulis diterjemahkan dulu untuk Pelukis. Gagal tidak apa-apa: tulisan aslinya tetap dikirim.
    try { await lengkapiBahan(p, [...new Set([...adegan.flatMap((a) => bahanAdegan(p, a)), ...bagian.filter((b) => b[0] === 't').map((b) => bajuTokoh(p, b.slice(1))).filter(Boolean)])], o); } catch (x) { if (x.kind === 'stop') throw x; }
    if (adegan.length && (modeGerak(p, e) === 'semi' && !sudahDipilih(e) || adegan.some((a) => jadiVideo(p, e, a) && !adaRencana(a)))) {
      const teks = kerja.get(e.id).teks;
      o.kabar('Penulis menyusun gerakan tiap adegan');
      await susunGerak(p, e, o); simpan(p, e);
      o.kabar(teks);
    }
    let jadi = 0, salah = null;
    const pekerja = async () => {
      while (antre.length && !o.signal.aborted && !salah?.henti) {
        const n = antre.findIndex((x) => !menunggu(x));
        if (n < 0) { await new Promise((ok) => setTimeout(ok, 250)); continue; }
        const [b] = antre.splice(n, 1);
        sedang.add(b); o.segar();
        try { await satuGambar(p, e, b, o); jadi++; } catch (x) { salah = Object.assign(x, { henti: !['ditolak', 'rusak', 'sibuk', 'lama'].includes(x.kind) }); }
        sedang.delete(b);
        if (semua > 1) o.kabar(`Pelukis menggambar, ${jadi} dari ${semua} jadi`);
        o.segar();
      }
    };
    const gambarSemua = async () => {
      jadi = 0;
      await Promise.all([pekerja(), pekerja()]); // dua sekaligus: cepat, tapi tidak membanjiri provider
      if (salah) throw Object.assign(new Error(semua > 1 ? `${jadi} dari ${semua} gambar jadi. ${salah.message}` : salah.message), { kind: salah.kind || 'rusak' });
    };
    await gambarSemua();
    // Setelah semua adegan bergambar: Pemeriksa melihat, dan yang tidak nyambung digambar ulang. Paling banyak dua putaran.
    if (!adegan.length || e.cerita.adegan.some((a) => !a.foto && !a.rekam) || !(await bisaLihat())) return;
    for (let putaran = 0, jatah = bagian.length > 1 && tim().perbaiki ? MAKS_ULANG : 0; ; putaran++) {
      simpan(p, e);
      await periksaGambar(p, e, o); o.segar();
      const ulang = putaran < 2 ? perluUlang(p, e).slice(0, jatah) : [];
      if (!ulang.length) return;
      jatah -= ulang.length; semua = ulang.length;
      antre.push(...urut(ulang.map((i) => `a${i}`)));
      o.kabar(`Pelukis memperbaiki adegan ${ulang.map((i) => i + 1).join(', ')}`);
      await gambarSemua();
    }
  }, sedang);
}
function pilihFile(p, e, b) {
  const f = el('input', { type: 'file', accept: 'image/*' });
  f.onchange = async () => {
    if (!f.files[0]) return;
    galat.delete(e.id);
    try { pasang(p, e, b, await simpanFoto(f.files[0])); if (b[0] === 'a') bukaKosong(e, (a) => a.foto); } catch (x) { if (!x.kind) console.warn(x); galat.set(e.id, { teks: x.kind ? x.message : 'Gambarnya gagal dimasukkan. Coba lagi.' }); }
    if (location.hash === alamat(p, e)) gambarUlang();
  };
  f.click();
}
function siapaPelukis(p, e) {
  const m = tim().pilih.pelukis, oto = otomatis(), harga = el('span', {});
  if (oto) hargaSatu().then((h) => { harga.textContent = h ? ` Perkiraan ${kiraKira(h, 1)} per gambar.` : m.kat === 2 ? ' Harga per gambarnya tidak pasti, cek dulu di situs providernya.' : ''; });
  return el('p', { class: 'siapa' }, m.prov !== 'jadiin' && !oto ? 'Pelukis belum tersambung. ' : `Pelukis: ${m.nama}, `, m.prov !== 'jadiin' && !oto ? null : [el('b', { class: `k${m.kat}` }, KATEGORI[m.kat][0].toLowerCase()), '.', harga, ' '],
    el('a', { href: '#/tim', onclick: () => bukaTugas('pelukis') }, m.prov !== 'jadiin' && !oto ? 'Sambungkan' : 'Ganti'), e.biaya ? `. Episode ini sudah memakai ${uang(e.biaya)}.` : null);
}
// Tombol yang selalu menyebut perkiraan biayanya sebelum diketuk.
function tombolGambar(teks, p, e, bagian, kelas) {
  const t = tombol(teks, () => izinDulu(() => gambarkan(p, e, bagian)), kelas);
  hargaSatu().then((h) => { if (h) t.textContent = `${teks} (${kiraKira(h, bagian.length)})`; });
  return t;
}
// samping = tombol di sebelahnya, lain = isi tambahan di balik "Lainnya".
function alatGambar(p, e, b, punya, nama, prompt, samping = null, lain = []) {
  const pesan = el('p', { role: 'status' }), kunciC = e.id + b, catatan = el('textarea', { id: `c-${b}`, rows: 1, maxlength: 300, value: catatanGambar.get(kunciC) || '', 'aria-label': 'Mau diubah apa?', placeholder: `Mau diubah apa? Contoh: ${b[0] === 't' ? (prewed(e) ? 'rambutnya lebih panjang' : 'syalnya warna biru') : iklan(e) ? 'airnya lebih banyak' : ulasan(e) ? 'ambil dari lebih dekat' : prewed(e) ? 'bajunya lebih terang' : 'wajahnya lebih kaget'}`, oninput: () => { catatanGambar.set(kunciC, catatan.value); tumbuh(catatan); } });
  const salin = async () => { try { await salinTeks(prompt(catatan.value)); pesan.textContent = 'Perintah tersalin. Tempel di ChatGPT atau Gemini.'; } catch { pesan.textContent = 'Belum bisa disalin.'; } };
  // Film realistis: gambar tidak bisa dimasukkan langsung. Wajah orang asli hanya lewat foto yang sudah dicek dan disetujui orangnya (js/wajah.js).
  const oto = otomatis(), masuk = nyata(p) ? null : tombol(punya ? 'Ganti dari perangkat' : 'Masukkan gambar', () => pilihFile(p, e, b));
  const simpanG = punya ? tombol('Simpan ke perangkat', () => unduhFoto(punya, nama), 'tautan') : null, kecil = [oto ? tombol('Salin perintah', salin, 'tautan') : null, oto && punya ? masuk : null, simpanG].filter(Boolean);
  if (oto && punya && masuk) masuk.className = 'tautan';
  const lainnya = lipat('Lainnya', `lain${e.id}${b[0] === 't' ? b : 'a'}`, nyata(p) && !oto ? simpanG && el('div', { class: 'kecil' }, simpanG) : kecil.length ? el('div', { class: 'kecil' }, kecil) : null, lain);
  if (nyata(p) && !oto) return el('div', { class: 'alatgambar' }, el('div', { class: 'aksi' }, samping, lainnya));
  return el('div', { class: 'alatgambar' }, punya || !oto ? catatan : null,
    el('div', { class: 'aksi' }, oto ? [tombolGambar(punya ? 'Gambar ulang' : 'Gambar', p, e, [b], 'biasa'), punya ? null : masuk] : [tombol('Salin perintah', salin), masuk], samping, lainnya), pesan);
}
// Tokoh dijajarkan sesuai tingginya. Angkanya dikirim ke Pelukis di setiap adegan.
function jajaran(p, e, k) {
  const l = e.cerita.karakter.map((x) => [x, fotoTokoh(p, x.nama)]).filter(([, f]) => f);
  if (l.length < 2 || prewed(e)) return null;
  return el('div', { class: 'jajaran' }, el('h2', {}, 'Perbandingan tinggi'), el('p', {}, 'Ukuran ini dipakai di semua adegan. Geser kalau belum pas.'),
    el('div', { class: 'barisan' }, l.map(([x, f]) => {
      const t = tinggi(p, x) || 100, g = el('div', { class: 'sosok' }, guntingPutih(f.id)), id = `t-${x.nama}`;
      g.firstChild.style.height = `${t}%`;
      const s = el('input', { id, type: 'range', min: 10, max: 100, step: 5, value: t, disabled: !!k, 'aria-valuetext': `${t} persen`, oninput: () => { g.firstChild.style.height = `${s.value}%`; s.setAttribute('aria-valuetext', `${s.value} persen`); }, onchange: () => { p.tinggi = { ...p.tinggi, [x.nama.toLowerCase()]: Number(s.value) }; simpan(p, e); } });
      return el('div', {}, g, el('label', { for: id }, x.nama), s);
    })));
}
function layarTokoh(p, e, k) {
  const l = e.cerita.karakter;
  return [
    el('div', { class: 'atas' }, el('div', {}, el('h2', {}, berwajah(p) && nyata(p) ? 'Wajahnya sudah mirip?' : nyata(p) ? 'Pemerannya sudah cocok?' : prewed(e) ? 'Sudah mirip kalian?' : l.length > 1 ? 'Kenalan dulu dengan tokohnya' : 'Kenalan dulu dengan tokohmu'), el('p', {}, berwajah(p) && nyata(p) ? 'Bandingkan dengan foto aslinya. Gambar ini dicontoh di semua adegan, jadi buat ulang sampai kamu puas.' : nyata(p) ? 'Dua orang rekaan ini memerankan kalian di semua kehidupan. Mereka bukan orang sungguhan.' : prewed(e) ? 'Wajah ini jadi contoh untuk semua kehidupan. Bajunya nanti mengikuti zamannya.' : `Gambar ini jadi contoh untuk semua adegan dan episode, supaya wajah${suaraDisetujui(p, e) && suaraSiap(p, e) ? '' : ' dan suara'}nya tidak berubah.`), catatanMesin(p, e, k)), berwajah(p) && !k ? saranMesin(() => gambarUlang()) : null),
    el('div', { class: 'potret' }, l.map((x) => {
      const f = fotoTokoh(p, x.nama), b = `t${x.nama}`, sibuk = k?.sedang?.has(b);
      return el('article', {}, el('figure', { class: sibuk ? 'sibuk' : '' }, f ? gambarFoto(f.id, x.nama) : el('p', {}, sibuk ? 'Sedang digambar' : 'Belum ada gambar')),
        el('div', {}, el('h3', {}, x.nama), asli(p, x.nama) ? fotoMilik(p, e, x.nama, k, { jalankan, gambarUlang: () => gambarUlang() }) : el('p', {}, x.ciri), f && f.dari !== e.id ? el('p', { class: 'k0' }, 'Sudah dipakai di episode lain') : null, k ? null : alatGambar(p, e, b, f?.id, x.nama, (c) => potretSendiri(p, x, c).perintah),
        e.cerita.adegan.some((a) => bertokoh(a) && a.ucap.some((u) => u.siapa === x.nama)) ? kartuSuara(p, e, x.nama, k) : null));
    }), kartuNarator(p, e, k)),
    jajaran(p, e, k),
  ];
}

// ---------- Hasil Pemeriksa ----------
function temuanBaris(p, e, i, l, lain) {
  return el('li', {}, tombol(`Adegan ${i + 1}`, () => { buka.set(e.id, i); gambarUlang(); }, 'tautan'), el('ul', { class: 'temuan' }, l.map((x) => el('li', { class: x.berat ? undefined : 'kecil' }, x.masalah))), lain || null);
}
const siapaPemeriksa = () => { const t = tim().pilih, m = t.pemeriksa; return el('p', { class: 'siapa' }, `Pemeriksa: ${m.prov === 'jadiin' ? `${t.penulis.nama}, sama dengan Penulis` : m.nama}. `, el('a', { href: '#/tim', onclick: () => bukaTugas('pemeriksa') }, 'Ganti')); };
function laporanGambar(p, e, k) {
  if (k || !sudahGambar(e) || !pemeriksaSiap()) return null;
  const kotak = (...isi) => el('div', { class: 'laporan' }, alat('lup'), el('div', {}, isi));
  if (perluDilihat(p, e)) return kotak(el('h2', {}, 'Gambarnya belum diperiksa'), el('p', {}, prewed(e) ? 'Pemeriksa melihat tiap gambar: orangnya lengkap, terlihat dewasa, dan baju serta bendanya cocok dengan tahunnya.' : ulasan(e) ? 'Pemeriksa memastikan tiap hal ada di sisi yang benar, dan tidak ada tulisan yang ngawur.' : iklan(e) ? 'Pemeriksa membandingkan produk di tiap gambar dengan foto aslimu: bentuknya, dan tulisan di labelnya.' : 'Pemeriksa melihat tiap gambar, lalu mencocokkan letak benda, jumlah tokoh, dan tingginya dengan adegan lain.'), el('div', { class: 'aksi' }, tombol('Periksa gambar', () => cekGambar(p, e))), siapaPemeriksa());
  const l = semuaTemuan(p, e), berat = [...new Set(l.filter((x) => x.berat).map((x) => x.i))], ringan = [...new Set(l.map((x) => x.i))].filter((i) => !berat.includes(i)), ulang = perluUlang(p, e);
  // Yang tidak nyambung tampil di atas papan; sisanya cukup di Detail.
  const penting = (x) => { if (berat.length) x.dataset.penting = '1'; return x; };
  const daftar = (n) => el('ol', { class: 'daftartemuan' }, n.map((i) => temuanBaris(p, e, i, l.filter((x) => x.i === i), el('div', { class: 'kecil' }, e.cerita.adegan[i].video ? el('span', {}, 'Sudah jadi video, jadi tidak diganti otomatis.') : null, tombol('Biarkan saja', () => { const a = e.cerita.adegan[i]; a.biar = a.foto; simpan(p, e); gambarUlang(); }, 'tautan', { 'aria-label': `Biarkan adegan ${i + 1}` })))));
  if (!l.length) return kotak(el('h2', {}, iklan(e) ? 'Produknya cocok dengan foto aslinya' : ulasan(e) ? 'Semua gambar sudah pas' : 'Semua gambar nyambung'), el('p', {}, iklan(e) ? 'Bentuk dan tulisan labelnya sudah dicek. Pemeriksa tidak selalu benar, jadi tetap baca labelnya sekali lagi sebelum setuju.' : prewed(e) ? 'Orang, baju, dan bendanya cocok dengan zamannya. Pemeriksa tidak selalu benar, jadi tetap lihat sekali lagi sebelum setuju.' : ulasan(e) ? 'Yang dibahas terlihat jelas dan sisinya tidak tertukar. Tetap lihat sekali lagi sebelum setuju.' : `Pemeriksa sudah mencocokkan ${e.cerita.benda.map((b) => b.nama.toLowerCase()).join(', ')}, serta jumlah dan tinggi tokohnya. Tetap lihat sekali lagi sebelum setuju.`), siapaPemeriksa());
  return penting(kotak(el('h2', {}, berat.length ? `${berat.length} adegan ${iklan(e) || ulasan(e) ? 'perlu diperbaiki' : 'tidak nyambung'}` : iklan(e) ? 'Produknya cocok dengan foto aslinya' : ulasan(e) ? 'Gambarnya sudah pas' : 'Adegannya nyambung'),
    berat.length ? daftar(berat) : null,
    ulang.length && !otomatis() ? el('p', {}, 'Salin perintah adegan itu lagi. Catatan perbaikannya sudah ikut di dalamnya.') : null,
    ringan.length ? el('details', { class: 'aturklip' }, el('summary', {}, `Catatan kecil di ${ringan.length} adegan`), daftar(ringan)) : null, siapaPemeriksa()));
}
function laporanNaskah(p, e, k) {
  const c = e.cerita, n = c.nyambung, lawan = (c.buku || []).filter((x) => c.adegan[x.i]?.narasi === x.teks);
  if (k || !pemeriksaSiap() || prewed(e) || album(e) || iklan(e) || ulasan(e)) return null;
  const kotak = (...isi) => el('div', { class: 'laporan' }, alat('lup'), el('div', {}, isi));
  if (!adaCatatan(c) || !n) return kotak(el('h2', {}, n ? 'Naskahnya berubah sejak diperiksa' : 'Naskahnya belum diperiksa'), el('p', {}, 'Pemeriksa mencari benda, tempat, atau waktu yang tidak nyambung antar adegan, lalu membetulkannya.'), el('div', { class: 'aksi' }, tombol('Periksa naskah', () => cekNaskah(p, e))), siapaPemeriksa());
  const daftar = (l) => el('ol', { class: 'daftartemuan' }, l.filter((x) => c.adegan[x.i]).map((x) => temuanBaris(p, e, x.i, [{ masalah: x.masalah, berat: true }])));
  const penting = (x) => { x.dataset.penting = '1'; return x; };
  if (lawan.length) return penting(kotak(el('h2', {}, 'Tidak cocok dengan Buku proyek'), daftar(lawan),
    el('div', { class: 'aksi' }, e.setuju ? null : tombol('Minta Penulis perbaiki', () => mintaCerita(p, e, lawan.map((x) => `Adegan ${x.i + 1}: ${x.masalah}`).join(' '))), tombol('Biarkan saja', () => { c.buku = []; simpan(p, e); gambarUlang(); }, 'tautan'), el('a', { class: 'tautan', href: `#/p/${p.id}/buku` }, 'Buka bukunya')), siapaPemeriksa()));
  return (n.sisa.length ? penting : (x) => x)(kotak(el('h2', {}, n.sisa.length ? 'Cek lagi bagian ini' : n.sudah.length ? `${n.sudah.length} bagian sudah dibetulkan` : 'Adegannya nyambung'),
    n.sisa.length ? daftar(n.sisa) : n.sudah.length ? daftar(n.sudah) : el('p', {}, `Pemeriksa mencatat letak ${c.benda.map((b) => b.nama.toLowerCase()).join(', ')} di tiap adegan. Tidak ada yang berpindah tanpa diceritakan.`), siapaPemeriksa()));
}
// Saklar perbaikan otomatis, dengan biaya terbanyaknya.
function saklarPerbaiki() {
  const isi = el('span', { class: 'ket' }, `Perbaiki otomatis yang tidak nyambung, paling banyak ${MAKS_ULANG} gambar`);
  hargaSatu().then((h) => { if (h) isi.textContent += ` (${kiraKira(h, MAKS_ULANG)})`; });
  return el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: tim().perbaiki, onchange: (x) => { const t = tim(); t.perbaiki = x.target.checked; simpanTim(t); } }), el('span', {}), isi);
}

// ---------- Papan adegan ----------
// Yang jarang dibutuhkan dikumpulkan di satu tempat, sama di semua tahap.
function detail(p, e, k, lihat, laporan) {
  if (!e.cerita) return null;
  const u = el('div', { id: 'usul', 'data-p': p.id, 'data-e': e.id }, isiUsul(p, e)); u.hidden = !u.childElementCount;
  const siapa = lihat === 2 || lihat === 3 ? siapaPelukis(p, e) : lihat === 4 ? siapaNarator(p, e) : [lihat === 1 ? siapaPenulis() : null, e.biaya ? el('p', { class: 'siapa' }, `Episode ini sudah memakai ${uang(e.biaya)}.`) : null];
  return lipat('Detail dan pengaturan', `detail${e.id}${lihat}`, album(e) || ulasan(e) ? null : pilihGerak(p, e, k), siapa, lihat === 3 && otomatis() && !k ? saklarPerbaiki() : null, laporan, e.setuju && !tanpaIde(e) ? u : null);
}
function episode(p, e) {
  document.title = `${sebutan(p, e)} - Jadiin`;
  lihatDulu(p, e);
  const k = kerja.get(e.id), g = galat.get(e.id), kini = tahapKini(e), lihat = tahapDilihat(e), penuh = k && !k.sedang, isi = [];
  let dasar = null, info = null; // dasar = deretan adegan atau garis waktu, menempel di atas tombol langkah berikutnya
  if (penuh) {
    isi.push(el('div', { class: 'kerja' }, alat(k.siapa), el('p', { role: 'status' }, k.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('p', {}, 'Biarkan halaman ini terbuka sampai selesai.'), infoSekali(e), tombol('Berhenti', () => hentikanSekali(e))));
  } else {
    if (g) isi.push(el('div', { class: 'galat' }, el('p', { role: 'alert' }, g.teks), el('div', { class: 'aksi' }, g.ulang ? tombol('Coba lagi', e.sekali ? () => jalanSekali(p, e) : g.ulang, e.cerita ? 'biasa' : 'utama') : null, tombolPengganti(p, e, g), g.tim && !(g.peran === 'pelukis' && saldoGratis()) ? el('a', { class: 'biasa', href: '#/tim', onclick: () => bukaTugas(g.peran || 'penulis') }, 'Buka Tim & provider') : null, g.stop ? null : tautanLapor('Laporkan'))));
    const laporan = !e.cerita ? null : lihat === 1 ? laporanNaskah(p, e, k) : lihat === 3 ? laporanGambar(p, e, k) : null, penting = laporan?.dataset.penting;
    if (penting) isi.push(laporan);
    const selera = e.cerita && lihat === 1 && !k ? tawarSelera(p, () => gambarUlang()) : null; if (selera) isi.push(selera);
    if (e.cerita && lihat === 2) isi.push(...layarTokoh(p, e, k));
    else if (e.cerita) { const x = lihat === 5 ? layarVideo(p, e, k) : papan(p, e, { 3: 'gambar', 4: 'suara' }[lihat], k); isi.push(...x.isi); ({ dasar, info } = x); }
    else if (e.naskah) isi.push(bacaNaskahku(e));
    else if (e.ideas.length) isi.push(...pilihIde(p, e));
    isi.push(detail(p, e, k, lihat, penting ? null : laporan));
  }
  const langkah = tahapnya(e), ke = langkah.findIndex(([i]) => i === lihat), bilahnya = isiBilah(p, e);
  layar.replaceChildren(el('section', { class: `proyekku episode adabilah t${e.cerita && !penuh ? lihat : 0}${datar(p) ? ' mendatar' : ''}${album(e) ? ' album' : ''}` }, [
    el('header', {}, el('a', { class: 'balik', href: `#/p/${p.id}`, 'aria-label': `Keluar ke ${namaProyek(p)}` }, 'Keluar'), el('div', {}, el('h1', {}, sebutan(p, e)), info), el('p', { class: 'dimana', 'aria-hidden': 'true' }, `${langkah[ke][1]}, ${ke + 1} dari ${langkah.length}`)),
    el('ol', { class: 'tahap', 'aria-label': 'Tahap' }, langkah.map(([i, nama]) => el('li', { class: i === 5 && e.videoOk && i === kini ? 'ok' : i === kini ? 'kini' : i > kini ? 'nanti' : 'ok', 'aria-current': i === kini ? 'step' : undefined }, e.cerita && !penuh && i > 0 && i <= kini
      ? el('button', { type: 'button', 'aria-pressed': String(i === lihat), onclick: () => keTahap(e, i) }, alat(IKON[i]), nama) : el('span', {}, alat(IKON[i]), nama)))),
    ...isi, dasar ? el('div', { class: 'dasar' }, dasar, bilahnya) : bilahnya].filter(Boolean)));
  layar.querySelectorAll('textarea').forEach(tumbuh);
}
// Modelnya bermasalah: tawarkan pengganti yang sudah dites, lengkap dengan harganya. Dipasang hanya kalau diketuk.
function tombolPengganti(p, e, g) {
  const t = tombol('', () => {}, 'biasa', { hidden: true }), peran = g.peran || 'penulis';
  if (g.jaminan) { mesinBibir(true).then((m) => { if (!m) return; t.textContent = `Pakai ${m.nama} (${m.harga})`; t.onclick = () => { simpanTim({ ...tim(), bibirRingan: true }); galat.delete(e.id); gambarUlang(); }; t.hidden = false; }).catch(() => {}); return t; }
  if (g.tim && !(peran === 'pelukis' && saldoGratis()) && ['penulis', 'pemeriksa', 'pelukis', 'video'].includes(peran)) pengganti(peran).then((m) => { if (!m) return; t.textContent = `Ganti ke ${m.nama} (${m.harga})`; t.onclick = () => { m.pasang(); galat.delete(e.id); if (g.ulang) g.ulang(); else gambarUlang(); }; t.hidden = false; }).catch(() => {});
  return t;
}
// Bagian naskah pengguna untuk episode yang adegannya belum disusun.
const bacaNaskahku = (e) => el('div', { class: 'naskahepisode' }, el('h2', {}, 'Bagian naskahmu untuk episode ini'), bukaIsi(e.naskah.isi).filter((x) => x.j !== 'x').reduce((l, x) => { const y = l.at(-1); if (y && y.j === 'b' && x.j === 'b' && y.siapa === x.siapa && y.teks.length < 260) y.teks += ` ${x.teks}`; else l.push(x); return l; }, []).map((x) => el('p', { class: x.j === 'p' ? 'petunjuk' : undefined }, x.siapa ? el('b', {}, `${x.siapa}: `) : null, x.j === 'p' ? `[${x.teks}]` : x.teks)));
function pilihIde(p, e) {
  return [el('h2', {}, 'Pilih satu cerita'),
    el('div', { class: 'ide' }, e.ideas.map((i, n) => el('article', {}, el('h3', {}, i.judul), el('p', {}, i.cerita), i.kejutan ? el('p', { class: 'kejutan' }, i.kejutan) : null, tombol('Pilih ini', () => { e.pilih = n; simpan(p, e); mintaCerita(p, e); }, 'utama')))),
    el('div', { class: 'aksi' }, tombol('Cari tiga ide lain', () => mintaIde(p, e))), siapaPenulis()];
}
// mode '' = daftar naskah yang dibaca dari atas ke bawah. 'gambar' dan 'suara' = satu adegan besar, deretan adegannya di bawah layar.
const sempit = matchMedia('(max-width:899px)');
let taruhPanel = null; // di HP, isian adegan berada di dalam kartu yang dibuka
sempit.addEventListener('change', () => taruhPanel?.());
function papan(p, ep, mode = '', k = null) {
  const modeGambar = mode === 'gambar', modeSuara = mode === 'suara';
  const dialog = ep.cerita.adegan.some(bertokoh) || tokohBicara(p), c = ep.cerita, adegan = c.adegan, pw = prewed(ep), laga = aksi(ep), detik = (a) => (laga ? Math.round(lamaBabak(a) * 10) / 10 : a.detik) || Math.max(ep.sunyi || !a.narasi.trim() ? 3 : 1, Math.round(a.suara && bersuara(a) ? a.suara.detik + 0.75 : detikAdegan(hitungKata(a.narasi)))), jual = iklan(ep), edu = edukasi(ep), ulas = ulasan(ep), ini = (l) => (ulas ? `Videonya kira-kira ${l + Math.round(LAMA_ULAS)} detik, termasuk kartu penutupnya.` : jual ? `Videonya kira-kira ${l + (c.salam?.besar ? Math.round(LAMA_TUTUP) : 0)} detik, termasuk kartu penutupnya.` : momen(ep) ? `Videonya kira-kira ${l + Math.round(LAMA_SALAM)} detik, termasuk kartu ucapannya.` : edu ? `Videonya kira-kira ${l + Math.round(LAMA_EDU)} detik, termasuk kartu penutupnya.` : '');
  let n = Math.min(buka.get(ep.id) || 0, adegan.length - 1), t;
  const simpanNanti = () => { clearTimeout(t); t = setTimeout(() => simpan(p, ep), 400); };
  const isian = (o, f, attr) => { const e = el('textarea', { ...attr, value: o[f], oninput: () => { o[f] = e.value; tumbuh(e); simpanNanti(); hitung(); }, onchange: () => simpan(p, ep) }); return e; };
  const besar = el('p', {}), teks = el('span', {}), nomor = el('b', {}), kanvas = el('div', { class: 'gb' }), alatnya = el('div', { class: 'alatnya' }), judul = el('h2', {}), gambar = el('p', {}), siapa = el('p', {}), benda = el('p', {}), judulBenda = el('h3', {}, 'Letak dan keadaan benda'), waktu = el('p', { class: 'waktu' }), baju = el('div', { class: 'bajupw' }), lamanya = el('small', {}), ucapan = el('div', { class: 'dialog' }), info = el('small', { class: 'infoep' });
  const narasi = el('textarea', { id: 'narasi', rows: 2, placeholder: laga || pw ? 'Boleh dikosongkan' : '', oninput: () => {
    const a = adegan[n], dulu = bersuara(a);
    if (pw) a.narasi = narasi.value; else bacaTulisan(a, narasi.value, c.karakter.map((x) => x.nama)); teks.textContent = a.narasi; tumbuh(narasi); simpanNanti(); if (!mode) isiKartu(n); hitung(); if (faktaku) isiFakta(p, ep, a, faktaku.querySelector('.isifakta'));
    if (!modeSuara || k || bersuara(a) === dulu) return;
    // Suaranya baru saja jadi basi (atau cocok lagi): judul dan tombolnya ikut berubah, kursor tetap di tempatnya.
    const [d, s] = [narasi.selectionStart, narasi.selectionEnd];
    clearTimeout(t); simpan(p, ep); gambarUlang();
    const baru = document.getElementById('narasi');
    baru?.focus({ preventScroll: true }); baru?.setSelectionRange(d, s);
  }, onchange: () => simpan(p, ep) });
  const kalimat = (a) => (bertokoh(a) ? a.ucap : [{ siapa: '', teks: a.narasi }]).filter((u) => u.teks.trim()).map((u) => [u.siapa || (bertokoh(a) ? 'Narator' : ''), u.teks]);
  const cek = new Set(modeGambar && !k && !perluDilihat(p, ep) ? semuaTemuan(p, ep).filter((x) => x.berat).map((x) => x.i) : []); // ditandai Pemeriksa
  const kartu = adegan.map((a, i) => (mode ? el('button', { type: 'button', class: k?.sedang?.has((modeSuara ? 's' : 'a') + i) ? 'sibuk' : undefined, onclick: () => buat(i) }, lembar(a, i), cek.has(i) ? el('i', { class: 'capvideo cek' }, 'Cek lagi') : modeGambar && jadiVideo(p, ep, a) ? el('i', { class: 'capvideo' }, 'Video') : modeSuara && !bersuara(a) ? el('i', { class: 'capvideo belum' }, 'Belum') : null, el('small', {}))
    : el('button', { type: 'button', onclick: () => buat(i) }, a.foto ? gambarFoto(a.foto) : null, el('b', {}, String(i + 1)), el('span', { class: 'kalimat' }), el('small', {}))));
  function isiKartu(i) { const l = kalimat(adegan[i]); kartu[i].querySelector('.kalimat').replaceChildren(...(l.length ? l.map(([s, x]) => el('span', {}, s ? el('i', {}, `${s}: `) : null, x)) : [el('span', { class: 'kosong' }, 'Tanpa kalimat, hanya gambar dan musik')])); }
  if (!mode) adegan.forEach((_, i) => isiKartu(i));
  const TANDA = { cocok: 'Cocok dengan sumber', cerita: 'Hanya cerita', basi: 'Belum dicek lagi', tanpa: 'Perlu dibetulkan' };
  const faktaku = edu && !mode ? el('div', { class: 'faktaku' }) : null, ulasku = ulas && !mode ? el('div', { class: 'faktaku' }) : null, tanda = () => { if (ulasku) { const l = raguUlas(ep).map(([i]) => i); kartu.forEach((x, i) => x.classList.toggle('perlucek', l.includes(i))); } if (faktaku) adegan.forEach((a, i) => { const [v] = nilaiFakta(ep, a); kartu[i].classList.toggle('perlucek', ['tanpa', 'basi'].includes(v)); kartu[i].lastChild.className = `tanda ${v}`; }); };
  function hitung() {
    tanda();
    const total = adegan.reduce((n, a) => n + detik(a), 0), lamaA = (a) => `${detik(a).toLocaleString('id-ID')} detik`;
    adegan.forEach((a, i) => { kartu[i].lastChild.textContent = faktaku ? TANDA[nilaiFakta(ep, a)[0]] : !mode ? `${pw ? `${namaBabak(a, c)}, ` : ''}${lamaA(a)}` : modeSuara && !bersuara(a) ? `${i + 1}. Belum bersuara` : `${i + 1}. ${lamaA(a)}`; if (mode) kartu[i].style.flexGrow = detik(a); });
    lamanya.textContent = lamaA(adegan[n]);
    const semua = laga ? Math.round(lamaFilm(ep)) : pw ? Math.round(lamaPw(c.zaman.length - 1, nyata(p), komposisi(ep), !!ep.pw.rekam)) : Number(ini(total).match(/\d+/)?.[0] || total);
    info.textContent = `${semua} detik, ${adegan.length} ${album(ep) && !ulas ? 'foto' : 'adegan'}`;
    waktu.textContent = laga ? `Videonya kira-kira ${semua} detik, mengikuti panjang suara naratornya.` : pw ? `Videonya ${semua} detik, termasuk kartu judul dan penutupnya.` : ini(total) || (adegan.every(bersuara) ? `Videonya ${total} detik.${ep.naskah?.persis ? '' : ` Targetnya ${p.durasi} detik.`}` : `Kira-kira ${lama(c)} detik kalau dibacakan.${ep.naskah?.persis ? ' Kalimatnya persis dari naskahmu.' : ` Targetnya ${p.durasi} detik.`}`);
  }
  function buat(i) {
    n = i; buka.set(ep.id, i);
    const a = adegan[i];
    if (kartu[i].isConnected) segarkanBilah(p, ep); // tombol di bawah layar mengikuti adegan yang dibuka
    judul.textContent = pw ? `Adegan ${i + 1}: ${namaBabak(a, c)}` : `Adegan ${i + 1}`; baju.replaceChildren(...(pw ? a.siapa.map((s) => el('p', {}, el('b', {}, s), `: ${c.zaman[a.zaman].baju_id[c.karakter.findIndex((x) => x.nama === s)]}`)) : [])); nomor.textContent = i + 1; besar.textContent = a.gambar; teks.textContent = a.narasi; narasi.value = tulisan(a); kanvas.replaceChildren(...(a.foto ? [gambarFoto(a.foto, a.gambar)] : [])); kanvas.parentNode?.classList.toggle('foto', !!a.foto);
    lamanya.textContent = `${detik(a).toLocaleString('id-ID')} detik`;
    batalRekam();
    gambar.textContent = a.gambar || 'Belum ada.';
    siapa.textContent = a.siapa.length ? a.siapa.join(', ') : 'Tidak ada tokoh';
    benda.textContent = [letakTeks(c, i), keadaanTeks(c.adegan[i])].filter(Boolean).join(', '); benda.hidden = !benda.textContent; judulBenda.hidden = benda.hidden;
    if (modeGambar) { ucapan.replaceChildren(...kalimat(a).map(([s, x]) => el('div', {}, s ? el('b', { class: s === c.karakter[0]?.nama ? 'satu' : undefined }, s) : null, el('p', {}, x)))); alatnya.replaceChildren(...alatAdegan(a, i)); alatnya.querySelectorAll('textarea').forEach(tumbuh); }
    if (modeSuara) alatnya.replaceChildren(...alatSuara(p, ep, a, i, k));
    if (ulasku) ulasku.replaceChildren(...panelUlas(p, ep, a, () => { simpanNanti(); hitung(); }));
    if (faktaku) faktaku.replaceChildren(...panelFakta(p, ep, a, () => { simpanNanti(); hitung(); }));
    kartu.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i)));
    if (!kartu[i].isConnected) return;
    taruhPanel?.(); tumbuh(narasi);
    const halus = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', d = kartu[i].parentNode;
    if (mode) d.scrollTo({ left: kartu[i].offsetLeft - d.offsetLeft - 40, behavior: halus }); else if (sempit.matches) kartu[i].scrollIntoView({ block: 'nearest' });
  }
  function alatAdegan(a, i) {
    if (a.rekam && !a.babak) return k ? [] : [el('div', { class: 'alatgambar' }, el('p', {}, `Videomu sendiri, ${Math.round(a.video?.detik || 0)} detik. Tetap di perangkat ini dan tidak dikirim ke AI. Bagian yang tampil dan suaranya diatur di tahap Video.`), el('div', { class: 'aksi' }, tombolRekam(p, ep, a, 'biasa', 'Ganti videoku'), tombolLepas(p, ep, a)))];
    if (a.rekam) return k ? [] : [el('div', { class: 'alatgambar' }, el('p', {}, `Direkam sendiri, ${lamaRekam(a)}. Rekamannya tetap di perangkat ini dan tidak dikirim ke AI.`), el('div', { class: 'aksi' }, tombolRekam(p, ep, a)))];
    if (k) return k.sedang.has(`a${i}`) ? [el('p', {}, 'Adegan ini sedang digambar.')] : [];
    const tokoh = (tanpaWajah(a) ? [] : a.siapa).map((s) => [s, fotoTokoh(p, s)]).filter(([, f]) => f);
    const contoh = !otomatis() && (tokoh.length || bergambar(p, a).length || jual && (a.produk || gambarOrang(c, a)?.foto)) ? el('div', {}, el('p', {}, 'Lampirkan juga gambar contohnya, urutannya seperti ini:'), el('div', { class: 'kecil' }, jual && a.produk ? fotoProduk(ep).map((f, n) => tombol(`Simpan foto produk ${n + 1}`, () => unduhFoto(f, `produk ${n + 1}`), 'tautan')) : null, jual && gambarOrang(c, a)?.foto ? tombol('Simpan gambar pemerannya', () => unduhFoto(gambarOrang(c, a).foto, 'pemeran'), 'tautan') : null, tokoh.map(([s, f]) => tombol(`Simpan gambar ${s}`, () => unduhFoto(f.id, s), 'tautan')), bergambar(p, a).map((b) => tombol(`Simpan gambar ${b.nama}`, () => unduhFoto(b.foto[0], b.nama), 'tautan')), contohBaju(ep, a)?.foto ? tombol('Simpan gambar pertemuannya', () => unduhFoto(contohBaju(ep, a).foto, `${c.judul} ${adegan.indexOf(contohBaju(ep, a)) + 1}`), 'tautan') : null)) : null;
    return [punyaCahaya(p, ep) ? pilihCahaya(p, ep, i) : null, alatGambar(p, ep, `a${i}`, a.foto, `${c.judul} ${i + 1}`, (x) => perintahAdegan(p, ep, a, x, false, koreksi(p, ep, i)), [tandaVideo(p, ep, a, k), pw || ulas ? null : tombolMilik(p, ep, a)], [pw || jual || ulas ? null : pilihBahan(p, ep, a, () => segarkanBilah(p, ep)), el('div', { class: 'terlihat' }, terlihat)]), contoh].filter(Boolean);
  }
  const terlihat = [el('h3', {}, album(ep) ? (ulas ? 'Foto di adegan ini' : 'Keterangan fotonya') : 'Yang terlihat'), gambar, pw ? [el('h3', {}, 'Bajunya'), baju] : album(ep) || jual || ulas ? null : [el('h3', {}, 'Tokoh di adegan ini'), siapa], judulBenda, benda];
  const lembaran = mode ? el('figure', { class: 'layar' }, kanvas, nomor, besar, el('figcaption', {}, teks)) : null;
  hitung(); buat(n);
  const catatan = el('textarea', { id: 'catatan', rows: 3, maxlength: 500, placeholder: jual ? 'Adegan 1 di lapangan basket' : ulas ? 'Pembukanya lebih bikin penasaran' : 'Akhirnya dibuat lebih lucu', oninput: () => tumbuh(catatan) }), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await salinTeks(naskahTeks(c)); pesan.textContent = 'Naskah tersalin.'; } catch { pesan.textContent = 'Belum bisa disalin. Blok tulisannya, lalu salin sendiri.'; } };
  const belum = adegan.map((a, i) => (a.foto ? null : `a${i}`)).filter(Boolean), adaGambar = belum.length < adegan.length;
  const yakinkan = (teks, ya, f) => (adaGambar ? tanyaDulu(teks, ya, f) : f());
  const label = modeGambar ? null : el('label', { for: 'narasi' }, laga ? 'Kalimat narator' : pw ? 'Teks di layar' : dialog ? 'Narasi dan dialog' : 'Narasi'), tulis = modeGambar ? null : [narasi, ulasku, dialog ? el('p', { class: 'petunjuk' }, `Awali baris dengan nama tokohnya, misalnya "${c.karakter[0].nama}: Halo!"`) : null, faktaku];
  // Penulis hanya mengubah adegan yang disebut di kotak perbaikan, jadi nomornya sudah ditulis di sana.
  const ulangi = mode ? null : tombol('Minta tulis ulang', () => { if (!catatan.value.trim()) catatan.value = `Adegan ${n + 1}: `; catatan.focus(); catatan.scrollIntoView({ block: 'center' }); tumbuh(catatan); });
  const panel = el('div', { class: 'periksa' }, el('div', { class: 'kepalaadegan' }, judul, label || lamanya), modeGambar ? ucapan : tulis, mode ? alatnya : el('div', { class: 'aksi' }, ulangi, edu || ulas ? lipat('Lainnya', `lain${ep.id}c`, el('div', { class: 'terlihat' }, terlihat)) : null), !mode && !edu && !ulas ? el('div', { class: 'terlihat' }, terlihat) : null);
  const deret = el('div', { class: mode ? 'adegan pitaadegan' : 'adegan naskahku' }, kartu), kisi = el('div', { class: 'papan' }, lembaran, mode ? null : deret, panel, modeSuara ? atasSuara(p, ep, k) : null);
  taruhPanel = mode ? null : () => { if (!kisi.isConnected && kisi.parentNode) return; if (sempit.matches) kartu[n].after(panel); else kisi.append(panel); };
  taruhPanel?.();
  return { info, dasar: mode ? deret : null, isi: [
    modeGambar && !k ? daftarRekam(p, ep) : null,
    kisi, waktu,
    mode ? null : el('div', { class: 'bawah' },
      pw ? kartuTeks(p, ep) : null, edukasi(ep) ? ringkasFakta(p, ep, buat) : null, ulas ? ringkasUlas(p, ep, buat, () => layar.querySelector('.faktaku')?.scrollIntoView({ block: 'center' })) : null,
      ulas || album(ep) || jual && !c.produk.orang && !c.cek.length ? null : el('div', {}, jual ? c.produk.orang ? [el('h2', {}, 'Pemerannya'), el('p', {}, c.produk.orang), el('p', { class: 'petunjuk' }, 'Orang rekaan, sama di semua adegan. Mau diganti? Tulis di kotak perbaikan.')] : null : el('h2', {}, c.karakter.length > 1 ? 'Para tokoh' : 'Tokohnya'), c.karakter.map((k) => el('p', {}, el('b', {}, k.nama), `: ${k.ciri}`)),
        c.cek?.length ? [el('h2', {}, 'Cek dulu faktanya'), el('p', {}, 'AI bisa salah. Pastikan ini benar sebelum diunggah:'), el('ul', {}, c.cek.map((x) => el('li', {}, x)))] : null),
      el('div', {}, el('h2', {}, 'Untuk unggahan'), isian(c, 'caption', { rows: 3, 'aria-label': 'Caption' }), el('p', {}, c.tagar.join(' ')), el('div', { class: 'aksi' }, tombol('Salin naskah', salin)), pesan),
      el('div', {}, el('h2', {}, el('label', { for: 'catatan' }, 'Mau diubah Penulis?')), catatan, el('div', { class: 'aksi' }, tombol('Minta perbaikan', () => { const t = catatan.value.trim(); if (t) yakinkan(album(ep) ? 'Perbaiki naskah? Kalimat yang berubah perlu dibacakan ulang.' : 'Perbaiki naskah? Adegan yang berubah perlu digambar ulang.', 'Perbaiki', () => { catatSelera(p, ep, t); simpan(p); mintaCerita(p, ep, t); }); else catatan.focus(); }),
        ep.naskah ? tombol('Susun ulang dari naskah', () => tanyaDulu(`Susun ulang adegannya dari naskah aslimu? Perubahanmu${adaGambar ? ' dan gambarnya' : ''} di episode ini akan dihapus.`, 'Susun ulang', () => { hapusFoto(fotoAdegan(ep)); Object.assign(ep, { cerita: null, setuju: false, karakterOk: false, gambarOk: false, suaraOk: false, videoOk: 0 }); lihatTahap.delete(ep.id); simpan(p, ep); mintaCerita(p, ep); })) : tanpaIde(ep) ? null : tombol('Ganti ide', () => tanyaDulu(`Ganti ide? Naskah${adaGambar ? ' dan gambar' : ''} yang ini akan dihapus.`, 'Ganti ide', () => { hapusFoto(fotoAdegan(ep)); Object.assign(ep, { pilih: null, cerita: null, setuju: false, karakterOk: false, gambarOk: false, suaraOk: false, videoOk: 0 }); lihatTahap.delete(ep.id); simpan(p, ep); gambarUlang(true); }))), siapaPenulis())),
  ].filter(Boolean) };
}

// Video edukasi: dari mana fakta adegan ini, dan tulisan penting yang digambar app di atas gambarnya.
function isiFakta(p, e, a, kotak) {
  const [n, ket] = nilaiFakta(e, a), f = a.fakta, s = f?.no && sumberOf(e, f.no), sumber = s && [el('blockquote', {}, f.kutip), el('p', { class: 'petunjuk' }, s.url ? el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, namaSumber(s)) : namaSumber(s))];
  kotak.className = `isifakta ${n}`;
  kotak.replaceChildren(...[
    el('p', {}, { cocok: 'Ada di sumbernya.', cerita: 'Hanya cerita, tidak ada fakta yang perlu dibuktikan.', basi: 'Belum dicek lagi. ', tanpa: 'Perlu dibetulkan. ' }[n] + (n === 'cerita' ? '' : ` ${ket}`)),
    n === 'cocok' || n === 'tanpa' && f?.kutip ? sumber : null, n === 'basi' ? tombol('Cocokkan lagi', () => cekFaktanya(p, e), 'biasa', { disabled: bekerja(e.id) }) : null].flat(2).filter(Boolean));
}
function panelFakta(p, e, a, ubah) {
  const kotak = el('div'), papan = { besar: a.papan?.besar || '', kecil: a.papan?.kecil || '', letak: a.papan?.letak || '' }, pasang = () => { const x = papanBersih(papan.besar, papan.kecil, papan.letak); if (x) a.papan = x; else delete a.papan; }, isi = (f, label, maks, contoh) => { const t = el('input', { type: 'text', class: 'isi', maxlength: maks, value: papan[f], placeholder: contoh, 'aria-label': label, autocomplete: 'off', oninput: () => { papan[f] = t.value; pasang(); ubah(); isiFakta(p, e, a, kotak); }, onchange: () => simpan(p, e) }); return t; };
  isiFakta(p, e, a, kotak);
  return [el('h3', {}, 'Tulisan di layar'), el('div', { class: 'duaisi' }, isi('besar', e.edu.bentuk === 'sejarah' ? 'Tahun besar di layar' : 'Tulisan besar di layar', 28, e.edu.bentuk === 'sejarah' ? '1936' : '7 jam'), isi('kecil', 'Penjelasan kecilnya', 48, e.edu.bentuk === 'sejarah' ? 'Becak mulai ramai' : 'tidur setiap malam')), el('h3', {}, 'Faktanya'), kotak, lipat('Letak tulisannya', `letak${e.id}`, el('p', { class: 'petunjuk' }, 'Ditulis oleh app, bukan AI. Boleh kosong.'),
    el('fieldset', { class: 'pilihgerak' }, el('legend', {}, 'Letaknya di layar'), el('div', { class: 'segmen' }, LETAK_PAPAN.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'letakpapan', value: v, checked: papan.letak === v, onchange: () => { papan.letak = v; pasang(); simpan(p, e); } }), el('span', {}, n)))), el('p', {}, 'Otomatis = dihindarkan dari wajah tokohnya.')))];
}
function ringkasFakta(p, e, buka1) {
  const perlu = perluFakta(e), tutup = penutupPerlu(e), s = e.cerita.salam, cocok = e.cerita.adegan.filter((a) => nilaiFakta(e, a)[0] === 'cocok').length, isian = (label, nilai, maks, f) => { const t = el('input', { type: 'text', class: 'isi', maxlength: maks, value: nilai, 'aria-label': label, autocomplete: 'off', onchange: () => { f(t.value.trim()); e.videoOk = 0; simpan(p, e); gambarUlang(); } }); return t; };
  return el('div', { class: 'ringkasfakta' }, el('h2', {}, 'Faktanya'),
    el('p', {}, `${cocok} adegan punya bukti dari sumbernya. ${perlu.length || tutup ? '' : 'Tidak ada yang perlu dibetulkan.'}`),
    perlu.length ? el('ul', { class: 'daftarperlu' }, perlu.map((i) => el('li', {}, tombol(`Adegan ${i + 1}`, () => { buka1(i); layar.querySelector('.faktaku')?.scrollIntoView({ block: 'center' }); }, 'tautan'), el('span', {}, nilaiFakta(e, e.cerita.adegan[i])[1])))) : null,
    el('h3', {}, 'Kartu penutup'), isian('Kesimpulan di kartu penutup', s.besar, 60, (v) => { s.besar = v || e.edu.topik.slice(0, 60); }), [0, 1, 2].map((i) => isian(`Hal yang harus diingat ${i + 1}`, s.poin[i] || '', 70, (v) => { const l = [0, 1, 2].map((n) => (n === i ? v : s.poin[n] || '')); s.poin = l.filter(Boolean); })),
    tutup ? el('p', { class: 'petunjuk awas' }, nilaiPenutup(e)[1]) : null, perlu.some((i) => nilaiFakta(e, e.cerita.adegan[i])[0] === 'basi') || tutup && nilaiPenutup(e)[0] === 'basi' ? el('div', { class: 'aksi' }, tombol('Cocokkan lagi', () => cekFaktanya(p, e), 'biasa', { disabled: bekerja(e.id) })) : null,
    el('p', { class: 'petunjuk' }, `Sumber: ${barisSumber(e)}.${s.sehat ? ` Karena topiknya kesehatan, kartu ini juga memuat tulisan "${INFO_SEHAT}".` : ''} Yang kamu ubah di sini langsung masuk ke video.`));
}

const namaBabak = (a, c) => (a.babak === 'nikah' ? (a.rekam ? 'Penutup' : 'Pernikahan') : `${c.zaman[a.zaman].nama}${NAMA_BABAK[a.babak] ? `, ${NAMA_BABAK[a.babak]}` : ''}`);
// Yang perlu direkam pasangannya, semuanya di satu tempat supaya bisa direkam sekali jalan.
const lamaRekam = (a) => (a.babak.startsWith('dia') ? '4 sampai 6 detik' : '7 sampai 10 detik');
function daftarRekam(p, e) {
  const l = e.cerita.adegan.filter((a) => a.rekam && a.babak);
  if (!l.length) return null;
  const pesan = el('span', { role: 'status' }), teks = `Rekaman untuk ${e.cerita.judul}\nHP ${datar(p) ? 'mendatar' : 'tegak'}, cahaya terang, pegang HP diam. Suaranya tidak dipakai.\n${l.map((a, i) => `${i + 1}. ${a.gambar} (${lamaRekam(a)})`).join('\n')}`;
  return el('details', { class: 'lipat rekampw', open: l.some((a) => !a.video) }, el('summary', {}, `Rekaman kalian, ${l.filter((a) => a.video).length} dari ${l.length} sudah masuk`), el('div', {},
    el('p', {}, `HP ${datar(p) ? 'mendatar' : 'tegak'}, cahaya terang, dan pegang HP diam. Minta tolong teman, atau sandarkan HP-nya. Suaranya tidak dipakai.`),
    el('ol', {}, l.map((a) => el('li', { class: a.video ? 'k0' : undefined }, tombol(`Adegan ${e.cerita.adegan.indexOf(a) + 1}`, () => { buka.set(e.id, e.cerita.adegan.indexOf(a)); gambarUlang(); }, 'tautan'), el('span', {}, a.gambar), el('small', {}, a.video ? 'Sudah masuk' : lamaRekam(a))))),
    el('div', { class: 'aksi' }, tombol('Salin daftarnya', async () => { try { await salinTeks(teks); pesan.textContent = 'Tersalin.'; } catch { pesan.textContent = 'Belum bisa disalin.'; } }), pesan)));
}

// Prewedding: tulisan di kartu judul dan penutupnya.
function kartuTeks(p, e) {
  const c = e.cerita, isian = (o, f, label, maks) => { const t = el('input', { class: 'isi', maxlength: maks, value: o[f], 'aria-label': label, oninput: () => { o[f] = t.value; }, onchange: () => { e.videoOk = 0; simpan(p, e); } }); return t; };
  return el('div', { class: 'kartuteks' }, el('h2', {}, aksi(e) ? 'Judul tiap kehidupan dan penutup' : 'Kartu judul dan penutup'),
    c.zaman.map((z, i) => (z.atas ? el('div', {}, isian(z, 'atas', `Baris atas kartu ${i + 1}`, 40), isian(z, 'nama', `Tempat di kartu ${i + 1}`, 40), isian(z, 'tahun', `Tahun di kartu ${i + 1}`, 8)) : null)),
    ['Baris kecil', 'Baris besar', 'Nama kalian', 'Tanggal'].map((n, i) => el('label', {}, n, isian(c.penutup, i, n, 50))));
}

// ---------- Pindah layar ----------
const ISIAN = { prewed: layarPrewed, momen: layarMomen, iklan: layarIklan, edukasi: layarEdukasi, ulas: layarUlas, naskah: layarNaskah, ppt: layarPpt };
function gambarUlang(keAtas = false) {
  hentikan(); batalRekam(); tutupEdit(); if (!location.hash.startsWith('#/ppt')) tutupPpt();
  const [, l1, id, eid] = location.hash.split('/'), p = l1 === 'p' && ambil(id), e = p && p.episode.find((x) => x.id === eid);
  const l = ['tim', 'tanya', 'panduan', 'sambung', 'prewed', 'momen', 'iklan', 'edukasi', 'ulas', 'edit', 'contoh', 'lapor', 'privasi', 'aturan', 'naskah', 'ppt'].includes(l1) ? l1 : ['p', 'proyek', 'papan'].includes(l1) ? 'proyek' : 'depan';
  if (!['depan', 'tim', 'sambung'].includes(l)) aturBuka = false; // panelnya hanya diingat selama pergi menyambungkan tim
  if (l === 'sambung' && !adaTujuan()) { location.replace('#/'); return; }
  if (l === 'sambung') layarSambung(layar, () => { if (location.hash === '#/sambung') gambarUlang(); });
  else if (l === 'tim') layarTim(layar, () => { if (location.hash === '#/tim') gambarUlang(); });
  else if (l === 'panduan') layarPanduan(layar, id, () => { if (location.hash.startsWith('#/panduan')) gambarUlang(); });
  else if (l === 'tanya') layarProduser(layar, bekerja);
  else if (ISIAN[l]) ISIAN[l](layar, id, { ulang: () => { if (location.hash.startsWith(`#/${l}`)) { const y = scrollY; gambarUlang(); scrollTo(0, y); } }, mulai: (p, e, sendiri) => { pergi(alamat(p, e)); if (!sendiri) mintaCerita(p, e); } });
  else if (l === 'edit') layarEdit(layar, id, { ulang: () => { if (location.hash === '#/edit') gambarUlang(); } });
  else if (l === 'contoh') layarContoh(layar, pakaiContoh);
  else if (l === 'lapor') layarLapor(layar);
  else if (l === 'privasi' || l === 'aturan') layarAturan(layar, l);
  else if (p && eid === 'buku') { lihatDulu(p); layarBuku(layar, p, () => gambarUlang()); } else if (e) episode(p, e); else if (p) { lihatDulu(p); satuProyek(layar, p); } else if (l === 'proyek') semuaProyek(layar); else depan();
  document.body.classList.toggle('fokus', !!e && eid !== 'buku' || !!layar.querySelector('.editku')); // di dalam episode, menu utama berganti jadi tahapnya
  document.querySelectorAll('.nav a').forEach((a) => { if (a.dataset.l === (['sambung', 'prewed', 'momen', 'iklan', 'edukasi', 'ulas', 'edit', 'contoh', 'naskah', 'ppt'].includes(l) ? 'depan' : l)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keAtas) { if (l !== 'tanya') scrollTo(0, 0); layar.focus({ preventScroll: true }); }
}
addEventListener('hashchange', (x) => {
  const dari = new URL(x.oldURL).hash, ke = location.hash, bantu = /^#\/(tim|panduan)/;
  // Masuk ke Tim & provider dari sebuah episode: di sana ada tombol untuk kembali.
  if (!bantu.test(ke)) catatAsal(''); else if (!bantu.test(dari)) catatAsal(/^#\/p\/[^/]+\/(?!buku$)./.test(dari) ? dari : dari === '#/sambung' ? keAsal() : draf.ide.trim() && /^(#\/)?$/.test(dari) ? '#/' : '');
  if (!/^#\/(tim|panduan|sambung)/.test(ke)) beriKabar('');
  if (ke === '#/lapor' && dari !== ke) catatDariLapor(dari);
  gambarUlang(true);
});
let lebar = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lebar) { lebar = innerWidth; layar.querySelectorAll('.proyekku textarea').forEach(tumbuh); } });

(async () => {
  const kembali = /[?&](code|error)=/.test(location.search), untuk = kembali ? asalLogin() : ''; // untuk = episode yang tadi memilih gambar otomatis
  try {
    sapuTitipan(); // sebelum layar pertama, supaya isian lama tidak menampilkan foto yang sedang dihapus
    if (kembali) beriKabar('Menyelesaikan login.');
    const selesai = selesaiLogin();
    if (kembali && !/^#\/(tim|panduan|sambung)/.test(location.hash)) history.replaceState(null, '', '#/tim');
    gambarUlang();
    if (untuk) { history.replaceState(null, '', location.pathname + untuk); gambarUlang(); }
    const prov = await selesai;
    if (untuk) { await setelahLogin(true); segarkanPaket(); return; }
    if (prov && location.hash === '#/sambung') await pasangLaluLanjut();
    else if (prov) { await setelahSambung(prov); gambarUlang(); }
    segarkanPaket();
  } catch (e) { const t = e.kind ? e.message : 'Login belum selesai. Coba lagi.'; if (untuk) setelahLogin(false, t); else { beriKabar(t, true); gambarUlang(); } }
})();
