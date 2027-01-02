// Layar isian Ucapan & momen: acaranya, untuk siapa, maunya seperti apa, kartu penutupnya, dan gambarnya dari foto sendiri atau digambar AI.
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { PILIHAN_MOMEN, NADA, ACARA, BATAS_FOTO, HIAS, momenOf, namaMomen, salamMomen, hiasanMomen, bertahun, tahunMomen, labelTahun, rayaUltah, berkasFoto } from './momen.js';
import { panelBahan } from './kartubahan.js';
import { masukkan, berkasBahan } from './bahan.js';
import { susunAlbum, bahanIde } from './naskahmomen.js';
import { kotakMau, lupakanIde, ambilBiayaIde } from './kotakmau.js';
import { larangan } from './mau.js';
import { SUASANA } from './musik.js';
import { GAYA } from './gaya.js';
import { kolomDurasi, ukuranDurasi } from './durasi.js';
import { LAMA_SALAM, NAMA_HIAS } from './salam.js';
import { ambilFoto, gambarFoto } from './foto.js';
import { titipFoto, titipBerkas, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { tersambung, uang } from './provider.js';
import { kiraVideo, kiraAlbum } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { sesi } from './perangkat.js';
import { ukurVideo, potret } from './gerak.js';
import { el, alat, tombol, tumbuh, lipat } from './ui.js';

// Contoh isian, supaya jelas bahwa maunya bebas.
const CONTOH = {
  ultah: 'Dia suka jerapah dan baru bisa naik sepeda. Semoga makin berani. Jangan ada badut.', anniv: 'Dulu ketemu di kereta. Sekarang anaknya sudah tiga. Terima kasih sudah selalu sabar.', lebaran: 'Tahun ini tidak bisa pulang. Ceritakan rindunya lewat telepon dengan Ibu.',
  imlek: 'Kuda yang lelah berlari setahun menyerahkan tongkatnya ke kambing kecil.', tahunbaru: 'Tanpa kembang api. Sekeluarga duduk di tepi pantai, menunggu matahari pertama.', natal: 'Kakek menyalakan lampu rumah satu per satu sambil menunggu cucunya datang.',
  kenangan: 'Perpisahan setelah lima tahun sekantor. Dia selalu bawa gorengan tiap Jumat.', bebas: 'Ucapan terima kasih untuk guru yang pensiun. Lucu, tapi akhirnya bikin terharu.',
};
const DRAF = 'jadiin.draf.momen', SISI = 1920, [MIN, MAKS] = BATAS_FOTO;
const awal = () => ({ proyek: '', jenis: 'ultah', sumber: 'foto', untuk: '', dari: '', angka: '', tahun: '', acara: '', cerita: '', hias: null, musik: null, besar: '', kecil: '', usul: null, ciri: '', nada: 'haru', gaya: '3d', durasi: '30', layar: '', foto: [], suara: '', bahan: [] });
let d = awal(), sibuk = 0;
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const alamat = () => `#/momen${d.proyek ? `/${d.proyek}` : ''}`, album = () => d.sumber === 'foto', rapi = (t) => String(t ?? '').trim().replace(/\s+/g, ' ');
const lamaAlbum = () => Math.round(d.foto.length * 4.8 + LAMA_SALAM);

// Isian jadi data episode. hias dan musik null = belum dipilih: ikut ceritanya kalau ada yang ditulis, selain itu bawaan acaranya.
const musikBawaan = () => (rayaUltah(d) ? 'ultah' : momenOf(d.jenis)[4]);
function dataMomen(sendiri) {
  const cerita = d.cerita.trim(), ikut = !sendiri && (!!cerita || d.jenis === 'bebas'), tahun = bertahun(d.jenis) ? Number(d.tahun) || tahunMomen(d.jenis) : 0;
  return { jenis: d.jenis, untuk: rapi(d.untuk), dari: rapi(d.dari), angka: ['ultah', 'anniv'].includes(d.jenis) ? d.angka : '', acara: d.jenis === 'bebas' ? rapi(d.acara) : '', ...(tahun && { tahun }), cerita, ciri: album() ? '' : rapi(d.ciri), nada: d.nada, musik: d.musik ?? (larangan(cerita).musik ? 'tanpa' : musikBawaan()), hias: d.hias ?? momenOf(d.jenis)[5], ...(rapi(d.besar) && { besar: rapi(d.besar) }), ...(rapi(d.kecil) && { kecil: rapi(d.kecil) }),
    ...(ikut && (d.hias === null || d.musik === null && !rayaUltah(d)) && { ikut: { ...(d.hias === null && { hias: true }), ...(d.musik === null && !rayaUltah(d) && { musik: true }) } }), ...(d.suara === 'teks' && { sunyi: true }), ...(album() && { album: true, foto: d.foto.map((f) => ({ id: f.id, ket: rapi(f.ket), ...(f.video && { video: f.video }) })) }) };
}
// Ide yang dipilih mengisi kartunya, kecuali kolom yang sudah ditulis sendiri oleh pengguna.
function pakaiIde(x) {
  const bebas = (k, kosong) => d[k] === kosong || !!d.usul && d[k] === d.usul[k];
  if (bebas('besar', '')) d.besar = x.besar;
  if (bebas('kecil', '')) d.kecil = x.kecil;
  if (bebas('hias', null)) d.hias = x.hias === 'tanpa' ? '' : x.hias || null;
  if (bebas('musik', null)) d.musik = x.musik || null;
  d.usul = { besar: d.besar, kecil: d.kecil, hias: d.hias, musik: d.musik }; simpanDraf();
}
function buangUsul() { if (d.usul) for (const k of ['besar', 'kecil', 'hias', 'musik']) if (d[k] === d.usul[k]) d[k] = ['hias', 'musik'].includes(k) ? null : ''; d.usul = null; lupakanIde('momen'); }

// Mengembalikan [pesan, id isian yang salah], atau null kalau sudah lengkap.
function kurang(sendiri) {
  if (!rapi(d.untuk)) return ['Isi dulu videonya untuk siapa.', 'mo-untuk'];
  if (d.jenis === 'bebas' && !rapi(d.acara) && !rapi(d.cerita)) return ['Tulis dulu acaranya atau maumu seperti apa.', 'mo-acara'];
  if (d.angka && !/^\d{1,3}$/.test(d.angka)) return ['Tulis angkanya saja, misalnya 7.', 'mo-angka'];
  if (!album()) return null;
  if (d.foto.length < MIN) return [`Masukkan paling sedikit ${MIN} foto.`, 'mo-foto'];
  const i = sendiri ? d.foto.findIndex((f) => rapi(f.ket).length < 3) : -1;
  return i < 0 ? null : [`Tulis dulu kalimat untuk foto ${i + 1}.`, `mk${i}`];
}
// sendiri = kalimat tiap foto sudah ditulis pengguna, jadi tidak butuh AI.
function mulai(app, pesan, sendiri) {
  const k = kurang(sendiri);
  if (k) { pesan.textContent = k[0]; document.getElementById(k[1])?.focus(); return; }
  if (!sendiri && !tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
  const m = dataMomen(sendiri);
  const lama = d.proyek && ambil(d.proyek), e = { ...episodeBaru(namaMomen(m)), gerak: 'gambar', momen: m }, biaya = ambilBiayaIde(); if (biaya) e.biaya = biaya;
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: namaMomen(m), templat: 'momen', ...(album() && { album: true }), jenis: momenOf(d.jenis)[3], durasi: d.durasi, gaya: d.gaya, gayaTeks: '', gerak: 'gambar', ucap: false, ...(d.layar && { bentuk: d.layar }), tokoh: [], foto: {}, episode: [] };
  if (sendiri) { e.cerita = susunAlbum(e, m.foto.map((f) => f.ket)); if (m.sunyi) e.sunyi = e.suaraOk = true; }
  if (!lama && !album()) masukkan(p, d.bahan);
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  const ids = berkasFoto(d.foto); if (album()) lunas(ids); else if (ids.length) buangTitipan(ids);
  if (!lama) (album() ? buangTitipan : lunas)(berkasBahan(d.bahan));
  d = awal(); simpanDraf(); lupakanIde('momen');
  app.mulai(p, e, sendiri);
}
const filmnya = (f) => f.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(f.name || '');
// Video tampil apa adanya, mulai sedikit ke dalam karena awal rekaman biasanya masih goyang. Gambar kecilnya diambil dari bagian itu.
async function titipVideo(f) { const { detik } = await ukurVideo(f), mulai = Math.round(Math.min(1, Math.max(0, (detik - 5) / 2)) * 10) / 10, id = await titipFoto(await potret(f, mulai + 0.1), SISI); return { id, video: { id: await titipBerkas(f), detik, mulai, bunyi: true } }; }
async function tambah(files, ulang) {
  const muat = files.slice(0, MAKS - d.foto.length), salah = [];
  sibuk = muat.length; ulang();
  for (const f of muat) { try { d.foto.push({ ...(filmnya(f) ? await titipVideo(f) : { id: await titipFoto(f, SISI) }), ket: '' }); } catch (x) { salah.push(x); } sibuk--; simpanDraf(); ulang(); }
  const s = document.getElementById('mo-kabar');
  if (s) { s.className = salah.length ? 'salah' : ''; s.textContent = salah.length ? `${salah.length} foto tidak bisa dibuka. ${salah[0].kind ? salah[0].message : ''}` : files.length > muat.length ? `Paling banyak ${MAKS} foto, jadi ${files.length - muat.length} foto tidak masuk.` : ''; }
}
function daftarFoto(ulang, hitung) {
  const pindah = (i, ke) => { const [f] = d.foto.splice(i, 1); d.foto.splice(ke, 0, f); simpanDraf(); ulang(); document.getElementById(`mk${ke}`)?.closest('li').scrollIntoView({ block: 'nearest' }); };
  return [d.foto.length ? el('ol', { class: 'fotomomen' }, d.foto.map((f, i) => {
    const ket = el('textarea', { id: `mk${i}`, rows: 2, maxlength: 200, value: f.ket, placeholder: ['Pertama kali kamu bisa naik sepeda', 'Liburan ke Bandung, hujan seharian', 'Kamu tertidur di pangkuan Nenek'][i % 3], 'aria-label': `Keterangan foto ${i + 1}`, oninput: () => { f.ket = ket.value; tumbuh(ket); simpanDraf(); hitung(); } });
    return el('li', {}, el('figure', {}, gambarFoto(f.id, `Foto ${i + 1}`), el('b', {}, String(i + 1)), f.video ? el('small', {}, `Video ${Math.round(f.video.detik)} dtk`) : null), el('div', {}, ket, el('div', { class: 'kecil' }, i ? tombol('Naik', () => pindah(i, i - 1), 'tautan', { 'aria-label': `Naikkan foto ${i + 1}` }) : null, i < d.foto.length - 1 ? tombol('Turun', () => pindah(i, i + 1), 'tautan', { 'aria-label': `Turunkan foto ${i + 1}` }) : null, tombol('Hapus', () => { d.foto.splice(i, 1); buangTitipan(berkasFoto([f])); simpanDraf(); ulang(); }, 'tautan', { 'aria-label': `Hapus foto ${i + 1}` }))));
  })) : null,
  d.foto.length < MAKS ? el('button', { type: 'button', id: 'mo-foto', class: d.foto.length ? 'tambahfoto lebar' : 'tambahfoto lebar awal', disabled: sibuk > 0, onclick: () => pilihFoto((l) => tambah(l, ulang), true, true) }, alat('kamera'), el('span', {}, el('b', {}, sibuk ? `Menyiapkan ${sibuk} file` : d.foto.length ? 'Tambah foto atau video' : 'Pilih foto atau video'), d.foto.length ? `${d.foto.length} dari paling banyak ${MAKS}` : `${MIN} sampai ${MAKS} foto atau video, bisa dipilih sekaligus`)) : null,
  el('p', { id: 'mo-kabar', role: 'status' }), el('p', { class: 'petunjuk' }, 'Foto dan videonya tidak dikirim ke AI dan tetap di perangkat ini. Penulis hanya membaca keterangan yang kamu tulis.')];
}
const untukSiapa = () => ({ anniv: 'Rani & Dimas', lebaran: 'Keluarga besar Rahmat', imlek: 'Keluarga besar Tan', tahunbaru: 'Pelanggan Toko Sari', natal: 'Keluarga Simanjuntak' }[d.jenis] || 'Kirana');
// Isian awal di halaman depan.
export function awalMomen(ulang) {
  if (d.proyek) { buangTitipan(berkasFoto(d.foto)); d = awal(); simpanDraf(); }
  const untuk = el('input', { id: 'mo-untuk', class: 'isi', maxlength: 40, autocomplete: 'off', value: d.untuk, placeholder: untukSiapa(), oninput: () => { d.untuk = untuk.value; simpanDraf(); } });
  const acara = el('select', { id: 'mo-acaranya', class: 'kotakpilih', onchange: () => { buangUsul(); d.jenis = acara.value; simpanDraf(); ulang(); document.getElementById('mo-acaranya')?.focus({ preventScroll: true }); } }, PILIHAN_MOMEN.map(([v, n]) => el('option', { value: v }, n)));
  acara.value = d.jenis;
  return { teks: 'Lanjut isi ucapannya', isi: [el('div', {}, el('label', { for: 'mo-acaranya' }, 'Acaranya'), acara), el('div', {}, el('label', { for: 'mo-untuk' }, 'Untuk siapa'), untuk)] };
}
// Draf kosong, atau isian episode terakhir kalau membuat versi baru dari proyek p.
function muat(p, ulang = () => {}) {
  const m = p?.episode.findLast((e) => e.momen)?.momen;
  if (d.foto.length) buangTitipan(berkasFoto(d.foto));
  if (d.bahan.length) buangTitipan(berkasBahan(d.bahan));
  d = { ...awal(), proyek: p?.id || '', ...(m && { jenis: m.jenis === 'ucapan' ? 'bebas' : m.jenis, untuk: m.untuk, dari: m.dari, angka: m.angka, tahun: m.tahun ? String(m.tahun) : '', acara: m.acara, cerita: m.cerita, besar: m.besar || '', kecil: m.kecil || '', hias: m.hias === undefined || m.ikut?.hias ? null : m.hias, musik: m.hias === undefined || m.ikut?.musik ? null : m.musik, ciri: m.ciri, nada: m.nada, suara: m.sunyi ? 'teks' : '' }), ...(p && { sumber: p.album ? 'foto' : 'ai', gaya: p.gaya, durasi: p.durasi, layar: p.bentuk || '' }) };
  simpanDraf(); lupakanIde('momen');
  // Versi baru memakai salinan fotonya, jadi menghapus versi lama tidak menghapus yang ini.
  if (p?.album && m?.foto) return (async () => { for (const f of m.foto) { const b = await ambilFoto(f.id).catch(() => null); if (!b || d.proyek !== p.id) continue; const v = f.video && await ambilFoto(f.video.id).catch(() => null); d.foto.push({ id: await titipFoto(b, SISI), ket: f.ket, ...(v && { video: { ...f.video, id: await titipBerkas(v) } }) }); } simpanDraf(); ulang(); })();
}
// Pegangan untuk chat Produser (js/pandu.js): draf, pemeriksaan, dan cara mulai yang sama dengan formulir ini.
export const peganganMomen = { muat, d: () => d, simpan: simpanDraf, kurang: () => kurang(false), mulai: (app, pesan) => mulai(app, pesan, false), kira: () => (album() ? kiraAlbum() : kiraVideo(d.durasi, d.proyek ? 0 : 1, 'gambar', false, d.suara === 'teks')) };
// app = { mulai(p, e, sendiri), ulang() }
export function layarMomen(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'momen' ? lama : null, ulang = app.ulang;
  if ((d.proyek || '') !== (p?.id || '')) muat(p, ulang);
  const ada = masihTitip(berkasFoto(d.foto)); d.foto = d.foto.filter((f) => berkasFoto([f]).every((id) => ada.includes(id)));
  document.title = 'Ucapan & momen - Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa' });
  const hitung = () => {
    pesan.textContent = '';
    const teks = album() ? (d.foto.length < MIN ? `Masukkan ${MIN} foto atau lebih.` : `Videonya kira-kira ${lamaAlbum()} detik.`) : `Videonya kira-kira ${Math.round(Number(d.durasi) + LAMA_SALAM)} detik, dari ${ukuranDurasi(d.durasi).adegan} gambar.`;
    kira.textContent = teks;
    if (tersambung(tim().pilih.penulis.prov)) (album() ? kiraAlbum() : kiraVideo(d.durasi, p ? 0 : 1, 'gambar', false, d.suara === 'teks')).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${teks} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const isi = (f, attr) => { const t = el('input', { id: `mo-${f}`, class: 'isi', autocomplete: 'off', value: d[f], oninput: () => { d[f] = t.value; simpanDraf(); hitung(); }, ...attr }); return t; };
  const area = (f, attr) => { const t = el('textarea', { id: `mo-${f}`, value: d[f], oninput: () => { d[f] = t.value; tumbuh(t); simpanDraf(); }, ...attr }); return t; };
  const pilih = (f, judul, opsi) => { const s = el('select', { id: `mo-${f}`, onchange: () => { d[f] = s.value; simpanDraf(); hitung(); } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = d[f]; return el('label', {}, judul, s); };
  const segmen = (f, judul, opsi, ganti) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `mo-${f}`, value: v, checked: d[f] === v, onchange: () => { d[f] = v; simpanDraf(); if (ganti) { ulang(); document.querySelector(`[name=mo-${f}]:checked`)?.focus({ preventScroll: true }); } } }), el('span', {}, n)))), opsi[0][2] && ganti ? el('p', {}, opsi.find(([v]) => v === d[f])[2]) : null);
  const pilihTahun = () => { const y = tahunMomen(d.jenis), kini = Number(d.tahun) || y, l = [...new Set([y, y + 1, y + 2, kini])].sort(), s = el('select', { id: 'mo-tahun', onchange: () => { d.tahun = s.value; simpanDraf(); segarkanKartu(); } }, l.map((t) => el('option', { value: String(t) }, labelTahun(d.jenis, t)))); s.value = String(kini); return s; };
  // Kartu penutup dan musik: terisi sendiri dari acaranya, tapi semuanya bisa diubah.
  const kartunya = el('div', { class: 'kartumomen' });
  function segarkanKartu() {
    const m = dataMomen(), s = salamMomen({ ...m, besar: '', kecil: '', untuk: m.untuk || untukSiapa() }), ikut = !!d.cerita.trim() || d.jenis === 'bebas', hias = hiasanMomen({ ...m, hias: undefined }), nama = (v) => NAMA_HIAS[v] || 'Tanpa hiasan', musik = Object.fromEntries([...SUASANA, ['tanpa', 'Tanpa musik']]);
    const pilihan = (f, judul, bawaan, opsi, turut = ikut) => { const x = el('select', { id: `mo-${f}`, onchange: () => { d[f] = x.value === 'auto' ? null : x.value === 'kosong' ? '' : x.value; simpanDraf(); segarkanKartu(); document.getElementById(`mo-${f}`)?.focus({ preventScroll: true }); } }, el('option', { value: 'auto' }, turut ? 'Ikut ceritanya' : `Bawaan (${bawaan})`), opsi.map(([v, n]) => el('option', { value: v }, n))); x.value = d[f] === null ? 'auto' : d[f] || 'kosong'; return el('div', {}, el('label', { for: `mo-${f}` }, judul), x); };
    const tulis = (f, judul, maks, contoh) => el('div', {}, el('label', { for: `mo-${f}` }, judul), isi(f, { maxlength: maks, placeholder: contoh })), larang = larangan(d.cerita).hias;
    kartunya.replaceChildren(lipat('Kartu penutup dan musik', 'kartumomen', tulis('besar', 'Tulisan besar', 60, ikut ? 'Ditulis mengikuti ceritanya' : s.besar), tulis('kecil', 'Tulisan kecil', 80, ikut ? 'Ditulis mengikuti ceritanya' : s.kecil || 'Boleh kosong'),
      el('div', { class: 'duaisi' }, pilihan('hias', 'Hiasan', nama(hias), [...HIAS.filter((h) => !larang.includes(h)).map((h) => [h, NAMA_HIAS[h]]), ['kosong', 'Tanpa hiasan']]), pilihan('musik', 'Musik', dataMomen().musik === 'ultah' ? 'Ultah' : musik[dataMomen().musik], Object.entries(musik), ikut && !rayaUltah(d))), el('p', { class: 'petunjuk' }, 'Hiasan dan musiknya dibuat di perangkatmu, tanpa biaya. Masih bisa diubah di tahap Video.')));
  }
  segarkanKartu();
  const kotak = (f, judul, attr) => el('div', {}, el('label', { for: `mo-${f}` }, judul), isi(f, attr)), pasangan = d.jenis === 'anniv';
  layar.replaceChildren(el('section', { class: 'prewed momen adabilah' },
    el('header', {}, alat(momenOf(d.jenis)[2]), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Ucapan & momen'), el('p', {}, 'Pilih acaranya, lalu tulis maumu. Cerita, kartu penutup, hiasan, dan musiknya mengikuti.'), el('a', { class: 'tautan', href: '#/panduan/momen' }, 'Lihat caranya'))),
    el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Acaranya'), PILIHAN_MOMEN.map(([v, n, i, , , , ket]) => el('label', {}, el('input', { type: 'radio', name: 'mo-jenis', value: v, checked: d.jenis === v, onchange: () => { buangUsul(); d.jenis = v; simpanDraf(); ulang(); document.querySelector('[name=mo-jenis]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'ceritapw' }, el('h2', {}, 'Untuk siapa'),
        el('div', { class: 'duaisi' }, kotak('untuk', 'Untuk', { maxlength: 40, placeholder: untukSiapa() }), kotak('dari', 'Dari', { maxlength: 40, placeholder: pasangan ? 'Anak-anak' : d.jenis === 'tahunbaru' ? 'Toko Sari' : 'Ayah dan Ibu' }),
          d.jenis === 'ultah' ? kotak('angka', 'Ulang tahun ke', { maxlength: 3, inputmode: 'numeric', placeholder: '7' }) : pasangan ? kotak('angka', 'Tahun ke', { maxlength: 3, inputmode: 'numeric', placeholder: '25' }) : d.jenis === 'bebas' ? kotak('acara', 'Acaranya', { maxlength: 40, list: 'daftaracara', placeholder: 'Wisuda, hari guru, buka toko' }) : bertahun(d.jenis) ? el('div', {}, el('label', { for: 'mo-tahun' }, 'Tahunnya'), pilihTahun()) : null),
        el('p', { class: 'petunjuk' }, 'Boleh satu orang, sekeluarga besar, atau pelanggan tokomu.'),
        el('datalist', { id: 'daftaracara' }, ACARA.map((a) => el('option', { value: a }))),
        kotakMau({ kunci: 'momen', id: 'mo-cerita', bantu: 'Tulis bebas: kejadiannya, pesanmu, yang harus ada, dan yang jangan ada.', contoh: CONTOH[d.jenis], nilai: d.cerita, tulis: (v) => { const isi = !!d.cerita.trim(), larang = larangan(d.cerita).hias.join(); d.cerita = v; simpanDraf(); if (isi !== !!v.trim() || larang !== larangan(v).hias.join()) segarkanKartu(); },
          bahan: () => (d.jenis === 'bebas' && !rapi(d.acara) && !rapi(d.cerita) ? { kurang: ['Tulis dulu acaranya atau maumu sedikit.', 'mo-acara'] } : bahanIde(dataMomen())), pakai: pakaiIde, ke: alamat, ulang }),
        segmen('nada', 'Nadanya', NADA.map(([v, n]) => [v, n])),
        segmen('suara', 'Suaranya', [['', 'Dibacakan narator'], ['teks', 'Teks saja']], true),
        kartunya, el('p', { class: 'petunjuk' }, 'Nama dan ceritanya dikirim ke Penulis untuk disusun jadi naskah.')),
      el('div', { class: 'pasangan' }, p ? null : segmen('sumber', 'Gambarnya', [['foto', 'Foto sendiri', 'Foto keluargamu tampil apa adanya, dengan musik. Paling pribadi, dan tanpa biaya gambar.'], ['ai', 'Digambar AI', 'Penulis membuat ceritanya, lalu tiap adegan digambar sebagai kartun.']], true),
        album() ? daftarFoto(ulang, hitung) : [el('label', { for: 'mo-ciri' }, 'Ciri orangnya, kalau mau mirip'), area('ciri', { rows: 2, maxlength: 400, placeholder: pasangan ? 'Rani berhijab dan mungil, Dimas tinggi berkacamata' : 'Anak perempuan 7 tahun, rambut dikepang dua, gigi depannya ompong' }),
          panelBahan(p ? { p } : { id: 'momen', l: d.bahan, simpan: (l) => { d.bahan = l; simpanDraf(); } }), el('p', { class: 'petunjuk' }, 'Ada tempat atau barang yang harus muncul, misalnya toko, rumah, atau mobilnya? Masukkan fotonya di Bahan sendiri supaya dicontoh Pelukis.')],
        p ? null : el('div', { class: 'kotak' }, el('div', { class: 'atur' }, album() ? null : [pilih('gaya', 'Gaya gambar', GAYA.filter(([g]) => g !== 'nyata')), kolomDurasi({ id: 'mo-durasi', nilai: d.durasi, ubah: (v) => { d.durasi = v; simpanDraf(); hitung(); } })], pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk TV']]))))),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: sibuk > 0 }), album() ? tombol('Pakai kalimatku sendiri', () => mulai(app, pesan, true), 'biasa', { disabled: sibuk > 0 }) : null))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
}
