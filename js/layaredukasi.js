// Layar isian Video edukasi: topik, bentuk, untuk siapa, dan sumber faktanya (Wikipedia atau materi sendiri).
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { BENTUK, UNTUK, MAKS_SUMBER, MAKS_MATERI, namaEdu, bahanIdeEdu } from './edukasi.js';
import { kotakMau, lupakanIde, ambilBiayaIde } from './kotakmau.js';
import { cariArtikel, ambilArtikel } from './naskahedukasi.js';
import { LAMA_EDU } from './filmedukasi.js';
import { GAYA } from './gaya.js';
import { kolomDurasi } from './durasi.js';
import { tersambung, uang } from './provider.js';
import { kiraVideo } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { tokohBicara } from './ucap.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tumbuh } from './ui.js';

const DRAF = 'jadiin.draf.edukasi';
const awal = () => ({ proyek: '', topik: '', bentuk: 'kenapa', untuk: 'umum', cerita: '', cara: 'wiki', materi: '', dari: '', hasil: null, dicari: '', gaya: '3d', durasi: '45', layar: '', gerak: '', bicara: 'tokoh' });
let d = awal(), sibuk = null; // sibuk = { ctl, teks } selama mengambil dari Wikipedia
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const alamat = () => `#/edukasi${d.proyek ? `/${d.proyek}` : ''}`, rapi = (t) => String(t).trim().replace(/\s+/g, ' ');
// Contoh di kotak "Maunya seperti apa?".
const MAUNYA = { fakta: 'Dua kucing adu pintar di warung kopi, yang kalah mentraktir. Jangan ada hujan.', kenapa: 'Sel darah putih yang jadi satpam di badan Bimo', cara: 'Nenek mengajari robot yang ceroboh, gagal dua kali dulu', sejarah: 'Kakek dan cucunya naik becak yang bisa pindah zaman', bebas: 'Kuis tebak-tebakan tiga babak, dipandu burung hantu yang galak' };
const USUL = ['Kenapa langit berwarna biru', 'Fungsi vitamin C', 'Kenapa kucing suka tidur', 'Sejarah becak'];
const wiki = () => d.cara === 'wiki', sudahCari = () => !!d.hasil && d.dicari === rapi(d.topik), dipilih = () => (sudahCari() ? d.hasil.filter((x) => x.pilih) : []);
const gerakan = () => d.gerak || (tim().pilih.video.prov === 'jadiin' ? 'gambar' : 'semi');
const perluCari = () => wiki() && !sudahCari();

// Mengembalikan [pesan, id isian yang salah], atau null kalau sudah lengkap.
function kurang() {
  if (rapi(d.topik).length < 3) return ['Tulis dulu topiknya, misalnya Fungsi vitamin C.', 'ed-topik'];
  if (d.bentuk === 'bebas' && !rapi(d.cerita)) return ['Tulis dulu maunya seperti apa, atau ketuk Carikan ide.', 'ed-cerita'];
  if (wiki()) return !sudahCari() ? null : !d.hasil.length ? ['Belum ada artikelnya. Ganti kata topiknya, atau pilih Materi sendiri.', 'ed-topik'] : !dipilih().length ? ['Pilih paling sedikit satu artikel.', 'as0'] : null;
  if (rapi(d.materi).length < 120) return ['Tempel dulu materinya, paling sedikit beberapa kalimat.', 'ed-materi'];
  return rapi(d.dari) ? null : ['Tulis materinya dari mana, misalnya nama buku atau situsnya.', 'ed-dari'];
}
async function denganWiki(teks, ulang, f) {
  const ini = sibuk = { ctl: new AbortController(), teks };
  ulang();
  let salah = '';
  try { await f(AbortSignal.any ? AbortSignal.any([ini.ctl.signal, AbortSignal.timeout(30000)]) : ini.ctl.signal); } catch (x) { salah = x.kind ? x.message : 'Ada yang salah. Coba lagi.'; if (!x.kind) console.warn(x); }
  if (sibuk !== ini) return false; // sudah dihentikan atau pindah halaman
  sibuk = null; simpanDraf(); ulang(); gagalWiki = salah;
  if (salah) { const s = document.getElementById('ed-kabar'); if (s) s.textContent = salah; }
  return !salah;
}
async function mulai(app, pesan) {
  const k = kurang();
  if (k) { pesan.textContent = k[0]; document.getElementById(k[1])?.focus(); return; }
  if (perluCari()) {
    const topik = rapi(d.topik);
    if (await denganWiki('Mencari artikel di Wikipedia', app.ulang, async (s) => { d.hasil = await cariArtikel(topik, s); d.dicari = topik; })) document.getElementById('ed-sumber')?.scrollIntoView({ block: 'center' });
    return;
  }
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
  let sumber = [{ judul: rapi(d.dari).slice(0, 80), url: '', teks: d.materi.trim().slice(0, MAKS_MATERI) }];
  if (wiki()) {
    const l = dipilih().slice(0, MAKS_SUMBER);
    if (!await denganWiki(`Membaca ${l.length > 1 ? `${l.length} artikel` : 'artikelnya'}`, app.ulang, async (s) => { for (const x of l) x.teks ||= await ambilArtikel(x.judul, d.topik, s); })) return;
    sumber = l.map(({ judul, url, teks }) => ({ judul, url, teks }));
  }
  const edu = { topik: rapi(d.topik).slice(0, 100), untuk: d.untuk, bentuk: d.bentuk, cerita: d.cerita.trim().slice(0, 1500), ...(!wiki() && { sendiri: true }), sumber };
  const lama = d.proyek && ambil(d.proyek), e = { ...episodeBaru(namaEdu(edu)), gerak: gerakan(), edu }, biaya = ambilBiayaIde(); if (biaya) e.biaya = biaya;
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: namaEdu(edu), templat: 'edukasi', jenis: d.untuk === 'anak' ? 'anak' : 'fakta', durasi: d.durasi, gaya: d.gaya, gayaTeks: '', gerak: gerakan(), ucap: d.bicara === 'tokoh', ...(d.layar && { bentuk: d.layar }), tokoh: [], foto: {}, episode: [] };
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); const s = document.getElementById('ed-kabar'); if (s) s.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  d = awal(); simpanDraf(); lupakanIde('edukasi');
  app.mulai(p, e);
}
// Isian awal di halaman depan. "Cari sumbernya" di sana langsung mencari begitu halaman ini terbuka.
let langsungCari = false;
export function awalEdukasi() {
  if (d.proyek) { d = awal(); simpanDraf(); }
  const lanjut = document.createTextNode(''), tulis = () => { lanjut.data = perluCari() ? 'Cari sumbernya' : 'Lanjut isi datanya'; };
  const topik = el('textarea', { id: 'ed-topik', rows: 1, maxlength: 100, value: d.topik, placeholder: 'Kenapa kalau bergadang jadi susah fokus', 'aria-label': 'Topiknya apa?', enterkeyhint: 'search', oninput: () => { d.topik = topik.value.replace(/\n/g, ' '); simpanDraf(); tulis(); }, onkeydown: (x) => { if (x.key === 'Enter') { x.preventDefault(); topik.closest('.kotak').parentNode.querySelector('.utama').click(); } } });
  tulis();
  return { teks: lanjut, isi: [topik], ket: 'Faktanya diambil dari Wikipedia atau materimu sendiri', kurang: () => (rapi(d.topik).length < 3 ? ['Tulis dulu topiknya, misalnya Fungsi vitamin C.', 'ed-topik'] : null), pergi: () => { langsungCari = perluCari(); } };
}
// Draf kosong, atau isian episode terakhir kalau membuat versi baru dari proyek p.
function muat(p, ulang = () => {}) {
  const m = p?.episode.findLast((e) => e.edu)?.edu;
  sibuk?.ctl.abort(); sibuk = null;
  d = { ...awal(), proyek: p?.id || '', ...(m && { bentuk: m.bentuk, ...(m.bentuk === 'bebas' && { cerita: m.cerita }), untuk: m.untuk, cara: m.sendiri ? 'sendiri' : 'wiki', ...(m.sendiri && { dari: m.sumber[0].judul }) }), ...(p && { gaya: p.gaya, durasi: p.durasi, layar: p.bentuk || '', gerak: p.gerak || '', bicara: tokohBicara(p) ? 'tokoh' : 'narator' }) };
  simpanDraf(); lupakanIde('edukasi');
}
// Pegangan untuk chat Produser (js/pandu.js): draf, pemeriksaan, dan cara mulai yang sama dengan formulir ini.
let gagalWiki = ''; // kesalahan Wikipedia terakhir, karena chat tidak punya tempat pesan formulir
async function cariSumber() { const topik = rapi(d.topik); d.hasil = await cariArtikel(topik, AbortSignal.timeout(30000)); d.dicari = topik; simpanDraf(); return d.hasil; }
export const peganganEdukasi = { muat, d: () => d, simpan: simpanDraf, kurang, mulai, cari: cariSumber, galat: () => gagalWiki, kira: () => kiraVideo(d.durasi, d.proyek ? 0 : 2, gerakan(), d.bicara === 'tokoh') };
// app = { mulai(p, e), ulang() }
export function layarEdukasi(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'edukasi' ? lama : null, ulang = app.ulang;
  if ((d.proyek || '') !== (p?.id || '')) muat(p, ulang);
  document.title = 'Edukasi & sejarah - Jadiin';
  const pesan = el('p', { id: 'ed-kabar', role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa' }), tunggu = !!sibuk;
  const utama = tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: tunggu });
  const hitung = () => {
    pesan.textContent = ''; utama.textContent = perluCari() ? 'Cari sumbernya' : 'Jadiin';
    const s = document.getElementById('ed-hasil'); if (s) s.hidden = !sudahCari();
    if (sibuk) { kira.textContent = `${sibuk.teks}.`; return; }
    const teks = perluCari() ? 'Faktanya diambil dari Wikipedia. Kamu yang memilih artikelnya.' : `Videonya kira-kira ${Math.round(Number(d.durasi) + LAMA_EDU)} detik, termasuk kartu penutupnya.`;
    kira.textContent = teks;
    if (!perluCari() && tersambung(tim().pilih.penulis.prov)) kiraVideo(d.durasi, p ? 0 : 2, gerakan(), d.bicara === 'tokoh').then((h) => { if (h !== null && kira.isConnected && !perluCari() && !sibuk) kira.textContent = `${teks} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const isi = (f, attr) => { const t = el('input', { id: `ed-${f}`, class: 'isi', autocomplete: 'off', disabled: tunggu, value: d[f], oninput: () => { d[f] = t.value; simpanDraf(); hitung(); }, ...attr }); return t; };
  const area = (f, attr) => { const t = el('textarea', { id: `ed-${f}`, disabled: tunggu, value: d[f], oninput: () => { d[f] = t.value; tumbuh(t); simpanDraf(); hitung(); }, ...attr }); return t; };
  const pilih = (f, judul, opsi, nilai = d[f]) => { const s = el('select', { id: `ed-${f}`, onchange: () => { d[f] = s.value; simpanDraf(); hitung(); } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = nilai; return el('label', {}, judul, s); };
  const segmen = (f, judul, opsi, ganti) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `ed-${f}`, value: v, checked: d[f] === v, disabled: tunggu, onchange: () => { d[f] = v; simpanDraf(); hitung(); if (ganti) { ulang(); document.querySelector(`[name=ed-${f}]:checked`)?.focus({ preventScroll: true }); } } }), el('span', {}, n)))));
  const topik = isi('topik', { maxlength: 100, placeholder: 'Kenapa kalau bergadang jadi susah fokus', enterkeyhint: 'search' });
  const hasil = el('div', { id: 'ed-hasil', hidden: !sudahCari() }, !d.hasil ? null : !d.hasil.length ? el('p', { class: 'petunjuk awas' }, 'Wikipedia tidak punya artikel yang cocok. Coba kata yang lebih umum, misalnya "Tidur" atau "Vitamin C", atau pilih "Materi sendiri".') : [
    el('fieldset', { class: 'pilihartikel' }, el('legend', {}, 'Artikel yang dipakai'), d.hasil.map((x, i) => el('div', {}, el('label', {}, el('input', { type: 'checkbox', id: `as${i}`, checked: x.pilih, disabled: tunggu, onchange: (y) => { if (y.target.checked && dipilih().length >= MAKS_SUMBER) { y.target.checked = false; pesan.textContent = `Paling banyak ${MAKS_SUMBER} artikel.`; return; } x.pilih = y.target.checked; simpanDraf(); hitung(); } }), el('span', {}, el('b', {}, x.judul), el('small', {}, x.ringkas))), el('a', { class: 'tautan', href: x.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Baca artikel ${x.judul}` }, 'Baca')))),
    el('p', { class: 'petunjuk' }, 'Buang yang tidak nyambung dengan topikmu. Penulis hanya boleh memakai isi artikel yang dicentang.')]);
  layar.replaceChildren(el('section', { class: 'prewed momen edukasi adabilah' },
    el('header', {}, alat('papan'), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Edukasi & sejarah'), el('p', {}, 'Ilmu yang seru ditonton. Tiap kalimatnya dicocokkan dengan sumber.'), el('a', { class: 'tautan', href: '#/panduan/edukasi' }, 'Lihat caranya'))),
    el('div', { class: 'topikedu' }, el('label', { for: 'ed-topik' }, 'Topiknya apa?'), topik,
      rapi(d.topik) || tunggu ? null : el('div', { class: 'usul' }, el('span', {}, 'Contoh:'), USUL.map((u) => tombol(u, () => { d.topik = u; simpanDraf(); ulang(); }, 'tautan')))),
    el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Bentuknya'), BENTUK.map(([v, n, i, ket]) => el('label', {}, el('input', { type: 'radio', name: 'ed-bentuk', value: v, checked: d.bentuk === v, disabled: tunggu, onchange: () => { d.bentuk = v; lupakanIde('edukasi'); simpanDraf(); ulang(); document.querySelector('[name=ed-bentuk]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'ceritapw', id: 'ed-sumber' }, el('h2', {}, 'Sumber faktanya'),
        segmen('cara', 'Diambil dari', [['wiki', 'Wikipedia'], ['sendiri', 'Materi sendiri']], true),
        wiki() ? [hasil, sudahCari() ? null : el('p', { class: 'petunjuk' }, 'Ketuk "Cari sumbernya", lalu pilih artikel yang cocok. Faktanya hanya diambil dari sana, jadi AI tidak mengarang.')] : [
          el('label', { for: 'ed-materi' }, 'Tempel materinya'), area('materi', { rows: 6, maxlength: MAKS_MATERI, placeholder: 'Isi buku pelajaran, catatan guru, atau artikel yang kamu percaya' }),
          el('label', { for: 'ed-dari' }, 'Materinya dari mana'), isi('dari', { maxlength: 80, placeholder: 'Buku IPA kelas 5' }), el('p', { class: 'petunjuk' }, 'Namanya tertulis di kartu penutup. Materinya dikirim ke Penulis dan Pemeriksa, dan hanya isinya yang boleh dipakai.')]),
      el('div', { class: 'pasangan' },
        kotakMau({ kunci: 'edukasi', id: 'ed-cerita', bantu: d.bentuk === 'bebas' ? 'Bentuk, tokoh, dan jalan ceritanya bebas. Tulis juga yang jangan ada.' : 'Boleh kosong. Tulis tokohnya, ceritanya, atau yang jangan ada.', contoh: MAUNYA[d.bentuk], nilai: d.cerita, tulis: (v) => { d.cerita = v; simpanDraf(); hitung(); }, bahan: () => (rapi(d.topik).length < 3 ? { kurang: ['Tulis dulu topiknya.', 'ed-topik'] } : bahanIdeEdu({ ...d, topik: rapi(d.topik).slice(0, 100) })), ke: alamat, ulang }),
        segmen('untuk', 'Untuk siapa', UNTUK.map(([v, n]) => [v, n])),
        p ? null : el('div', { class: 'kotak' }, el('div', { class: 'atur' }, pilih('gaya', 'Gaya gambar', GAYA.filter(([g]) => g !== 'nyata')), kolomDurasi({ id: 'ed-durasi', nilai: d.durasi, ubah: (v) => { d.durasi = v; simpanDraf(); hitung(); } }), pilih('gerak', 'Gerakan', [['gambar', 'Gambar bergerak'], ['semi', 'Semi video'], ['video', 'Full video']], gerakan()), pilih('bicara', 'Suara', [['tokoh', 'Narator dan tokoh'], ['narator', 'Narator saja']]), pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk TV']]))))),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, utama, tunggu ? tombol('Batal', () => { sibuk?.ctl.abort(); sibuk = null; ulang(); }) : null))));
  topik.onkeydown = (x) => { if (x.key === 'Enter' && perluCari()) { x.preventDefault(); mulai(app, pesan); } };
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
  if (langsungCari) { langsungCari = false; if (perluCari() && !sibuk) mulai(app, pesan); }
}
