// Layar isian Video momen: acaranya, untuk siapa, dan gambarnya dari foto sendiri atau digambar AI.
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { MOMEN, NADA, ACARA, BATAS_FOTO, momenOf, namaMomen } from './momen.js';
import { susunAlbum } from './naskahmomen.js';
import { GAYA } from './gaya.js';
import { DURASI } from './penulis.js';
import { LAMA_SALAM } from './salam.js';
import { ambilFoto, gambarFoto } from './foto.js';
import { titipFoto, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { tersambung, uang } from './provider.js';
import { kiraVideo, kiraAlbum } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tumbuh } from './ui.js';

const DRAF = 'jadiin.draf.momen', SISI = 1920, [MIN, MAKS] = BATAS_FOTO;
const awal = () => ({ proyek: '', jenis: 'ultah', sumber: 'foto', untuk: '', dari: '', angka: '', acara: '', cerita: '', ciri: '', nada: 'haru', gaya: '3d', durasi: '30', layar: '', foto: [] });
let d = awal(), sibuk = 0;
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const alamat = () => `#/momen${d.proyek ? `/${d.proyek}` : ''}`, album = () => d.sumber === 'foto', rapi = (t) => String(t).trim().replace(/\s+/g, ' ');
const lamaAlbum = () => Math.round(d.foto.length * 4.8 + LAMA_SALAM);

// Mengembalikan [pesan, id isian yang salah], atau null kalau sudah lengkap.
function kurang(sendiri) {
  if (!rapi(d.untuk)) return ['Isi dulu videonya untuk siapa.', 'mo-untuk'];
  if (d.jenis === 'ucapan' && !rapi(d.acara)) return ['Isi dulu acaranya, misalnya Wisuda.', 'mo-acara'];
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
  const m = { jenis: d.jenis, untuk: rapi(d.untuk), dari: rapi(d.dari), angka: ['ultah', 'anniv'].includes(d.jenis) ? d.angka : '', acara: d.jenis === 'ucapan' ? rapi(d.acara) : '', cerita: d.cerita.trim(), ciri: album() ? '' : rapi(d.ciri), nada: d.nada, musik: d.jenis === 'ultah' && d.nada !== 'lucu' ? 'hangat' : momenOf(d.jenis)[4], ...(album() && { album: true, foto: d.foto.map((f) => ({ id: f.id, ket: rapi(f.ket) })) }) };
  const lama = d.proyek && ambil(d.proyek), e = { ...episodeBaru(namaMomen(m)), gerak: 'gambar', momen: m };
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: namaMomen(m), templat: 'momen', ...(album() && { album: true }), jenis: momenOf(d.jenis)[3], durasi: d.durasi, gaya: d.gaya, gayaTeks: '', gerak: 'gambar', ucap: false, ...(d.layar && { bentuk: d.layar }), tokoh: [], foto: {}, episode: [] };
  if (sendiri) e.cerita = susunAlbum(e, m.foto.map((f) => f.ket));
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  const ids = d.foto.map((f) => f.id); if (album()) lunas(ids); else if (ids.length) buangTitipan(ids);
  d = awal(); simpanDraf();
  app.mulai(p, e, sendiri);
}
async function tambah(files, ulang) {
  const muat = files.slice(0, MAKS - d.foto.length), salah = [];
  sibuk = muat.length; ulang();
  for (const f of muat) { try { d.foto.push({ id: await titipFoto(f, SISI), ket: '' }); } catch (x) { salah.push(x); } sibuk--; simpanDraf(); ulang(); }
  const s = document.getElementById('mo-kabar');
  if (s) { s.className = salah.length ? 'salah' : ''; s.textContent = salah.length ? `${salah.length} foto tidak bisa dibuka. ${salah[0].kind ? salah[0].message : ''}` : files.length > muat.length ? `Paling banyak ${MAKS} foto, jadi ${files.length - muat.length} foto tidak masuk.` : ''; }
}
function daftarFoto(ulang, hitung) {
  const pindah = (i, ke) => { const [f] = d.foto.splice(i, 1); d.foto.splice(ke, 0, f); simpanDraf(); ulang(); document.getElementById(`mk${ke}`)?.closest('li').scrollIntoView({ block: 'nearest' }); };
  return [d.foto.length ? el('ol', { class: 'fotomomen' }, d.foto.map((f, i) => {
    const ket = el('textarea', { id: `mk${i}`, rows: 2, maxlength: 200, value: f.ket, placeholder: ['Pertama kali kamu bisa naik sepeda', 'Liburan ke Bandung, hujan seharian', 'Kamu tertidur di pangkuan Nenek'][i % 3], 'aria-label': `Keterangan foto ${i + 1}`, oninput: () => { f.ket = ket.value; tumbuh(ket); simpanDraf(); hitung(); } });
    return el('li', {}, el('figure', {}, gambarFoto(f.id, `Foto ${i + 1}`), el('b', {}, String(i + 1))), el('div', {}, ket, el('div', { class: 'kecil' }, i ? tombol('Naik', () => pindah(i, i - 1), 'tautan', { 'aria-label': `Naikkan foto ${i + 1}` }) : null, i < d.foto.length - 1 ? tombol('Turun', () => pindah(i, i + 1), 'tautan', { 'aria-label': `Turunkan foto ${i + 1}` }) : null, tombol('Hapus', () => { d.foto.splice(i, 1); buangTitipan([f.id]); simpanDraf(); ulang(); }, 'tautan', { 'aria-label': `Hapus foto ${i + 1}` }))));
  })) : null,
  d.foto.length < MAKS ? el('button', { type: 'button', id: 'mo-foto', class: d.foto.length ? 'tambahfoto lebar' : 'tambahfoto lebar awal', disabled: sibuk > 0, onclick: () => pilihFoto((l) => tambah(l, ulang), true) }, alat('kamera'), el('span', {}, el('b', {}, sibuk ? `Menyiapkan ${sibuk} foto` : d.foto.length ? 'Tambah foto' : 'Pilih foto'), d.foto.length ? `${d.foto.length} dari paling banyak ${MAKS}` : `${MIN} sampai ${MAKS} foto, bisa dipilih sekaligus`)) : null,
  el('p', { id: 'mo-kabar', role: 'status' }), el('p', { class: 'petunjuk' }, 'Fotonya tidak dikirim ke AI dan tetap di perangkat ini. Penulis hanya membaca keterangan yang kamu tulis.')];
}
// Isian awal di halaman depan.
export function awalMomen(ulang) {
  if (d.proyek) { buangTitipan(d.foto.map((f) => f.id)); d = awal(); simpanDraf(); }
  const untuk = el('input', { id: 'mo-untuk', class: 'isi', maxlength: 40, autocomplete: 'off', value: d.untuk, placeholder: d.jenis === 'anniv' ? 'Rani & Dimas' : d.jenis === 'lebaran' ? 'Keluarga besar Rahmat' : 'Kirana', oninput: () => { d.untuk = untuk.value; simpanDraf(); } });
  const acara = el('select', { id: 'mo-acaranya', class: 'kotakpilih', onchange: () => { d.jenis = acara.value; simpanDraf(); ulang(); document.getElementById('mo-acaranya')?.focus({ preventScroll: true }); } }, MOMEN.map(([v, n]) => el('option', { value: v }, n)));
  acara.value = d.jenis;
  return { teks: 'Lanjut isi ucapannya', isi: [el('div', {}, el('label', { for: 'mo-acaranya' }, 'Acaranya'), acara), el('div', {}, el('label', { for: 'mo-untuk' }, 'Untuk siapa'), untuk)] };
}
// app = { mulai(p, e, sendiri), ulang() }
export function layarMomen(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'momen' ? lama : null, ulang = app.ulang;
  if ((d.proyek || '') !== (p?.id || '')) {
    const m = p?.episode.findLast((e) => e.momen)?.momen;
    if (d.foto.length) buangTitipan(d.foto.map((f) => f.id));
    d = { ...awal(), proyek: p?.id || '', ...(m && { jenis: m.jenis, untuk: m.untuk, dari: m.dari, angka: m.angka, acara: m.acara, cerita: m.cerita, ciri: m.ciri, nada: m.nada }), ...(p && { sumber: p.album ? 'foto' : 'ai', gaya: p.gaya, durasi: p.durasi, layar: p.bentuk || '' }) };
    simpanDraf();
    // Versi baru memakai salinan fotonya, jadi menghapus versi lama tidak menghapus yang ini.
    if (p?.album && m?.foto) (async () => { for (const f of m.foto) { const b = await ambilFoto(f.id).catch(() => null); if (!b || d.proyek !== p.id) continue; d.foto.push({ id: await titipFoto(b, SISI), ket: f.ket }); } simpanDraf(); ulang(); })();
  }
  const ada = masihTitip(d.foto.map((f) => f.id)); d.foto = d.foto.filter((f) => ada.includes(f.id));
  document.title = 'Video momen - Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa' });
  const hitung = () => {
    pesan.textContent = '';
    const teks = album() ? (d.foto.length < MIN ? `Masukkan ${MIN} foto atau lebih.` : `Videonya kira-kira ${lamaAlbum()} detik.`) : `Videonya kira-kira ${Math.round(Number(d.durasi) + LAMA_SALAM)} detik, dari ${DURASI[d.durasi].adegan} gambar.`;
    kira.textContent = teks;
    if (tersambung(tim().pilih.penulis.prov)) (album() ? kiraAlbum() : kiraVideo(d.durasi, p ? 0 : 1)).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${teks} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const isi = (f, attr) => { const t = el('input', { id: `mo-${f}`, class: 'isi', autocomplete: 'off', value: d[f], oninput: () => { d[f] = t.value; simpanDraf(); hitung(); }, ...attr }); return t; };
  const area = (f, attr) => { const t = el('textarea', { id: `mo-${f}`, value: d[f], oninput: () => { d[f] = t.value; tumbuh(t); simpanDraf(); }, ...attr }); return t; };
  const pilih = (f, judul, opsi) => { const s = el('select', { id: `mo-${f}`, onchange: () => { d[f] = s.value; simpanDraf(); hitung(); } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = d[f]; return el('label', {}, judul, s); };
  const segmen = (f, judul, opsi, ganti) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `mo-${f}`, value: v, checked: d[f] === v, onchange: () => { d[f] = v; simpanDraf(); if (ganti) { ulang(); document.querySelector(`[name=mo-${f}]:checked`)?.focus({ preventScroll: true }); } } }), el('span', {}, n)))), opsi[0][2] && ganti ? el('p', {}, opsi.find(([v]) => v === d[f])[2]) : null);
  const kotak = (f, judul, attr) => el('div', {}, el('label', { for: `mo-${f}` }, judul), isi(f, attr)), pasangan = d.jenis === 'anniv';
  layar.replaceChildren(el('section', { class: 'prewed momen adabilah' },
    el('header', {}, alat(momenOf(d.jenis)[2]), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Video momen'), el('p', {}, 'Ucapan yang terasa pribadi, lengkap dengan kartu penutup dan musiknya.'))),
    el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Acaranya'), MOMEN.map(([v, n, i, , , , ket]) => el('label', {}, el('input', { type: 'radio', name: 'mo-jenis', value: v, checked: d.jenis === v, onchange: () => { d.jenis = v; simpanDraf(); ulang(); document.querySelector('[name=mo-jenis]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'ceritapw' }, el('h2', {}, 'Untuk siapa'),
        el('div', { class: 'duaisi' }, kotak('untuk', 'Untuk', { maxlength: 40, placeholder: pasangan ? 'Rani & Dimas' : d.jenis === 'lebaran' ? 'Keluarga besar Rahmat' : 'Kirana' }), kotak('dari', 'Dari', { maxlength: 40, placeholder: pasangan ? 'Anak-anak' : 'Ayah dan Ibu' }),
          d.jenis === 'ultah' ? kotak('angka', 'Ulang tahun ke', { maxlength: 3, inputmode: 'numeric', placeholder: '7' }) : pasangan ? kotak('angka', 'Tahun ke', { maxlength: 3, inputmode: 'numeric', placeholder: '25' }) : d.jenis === 'ucapan' ? kotak('acara', 'Acaranya', { maxlength: 40, list: 'daftaracara', placeholder: 'Wisuda' }) : null),
        el('datalist', { id: 'daftaracara' }, ACARA.map((a) => el('option', { value: a }))),
        el('label', { for: 'mo-cerita' }, 'Cerita atau pesanmu, kalau ada'), area('cerita', { rows: 3, maxlength: 800, placeholder: pasangan ? 'Dulu ketemu di kereta. Sekarang anaknya sudah tiga. Terima kasih sudah selalu sabar.' : 'Dia suka jerapah dan baru bisa naik sepeda. Semoga makin berani.' }),
        segmen('nada', 'Nadanya', NADA.map(([v, n]) => [v, n])),
        el('p', { class: 'petunjuk' }, 'Nama dan ceritanya dikirim ke Penulis untuk disusun jadi naskah.')),
      el('div', { class: 'pasangan' }, p ? null : segmen('sumber', 'Gambarnya', [['foto', 'Foto sendiri', 'Foto keluargamu tampil apa adanya, dengan musik dan narator. Paling pribadi, dan tanpa biaya gambar.'], ['ai', 'Digambar AI', 'Penulis membuat ceritanya, lalu tiap adegan digambar sebagai kartun.']], true),
        album() ? daftarFoto(ulang, hitung) : [el('label', { for: 'mo-ciri' }, 'Ciri orangnya, kalau mau mirip'), area('ciri', { rows: 2, maxlength: 400, placeholder: pasangan ? 'Rani berhijab dan mungil, Dimas tinggi berkacamata' : 'Anak perempuan 7 tahun, rambut dikepang dua, gigi depannya ompong' })],
        p ? null : el('div', { class: 'kotak' }, el('div', { class: 'atur' }, album() ? null : [pilih('gaya', 'Gaya gambar', GAYA.filter(([g]) => g !== 'nyata')), pilih('durasi', 'Durasi', Object.keys(DURASI).map((n) => [n, `${n} detik`]))], pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk TV']]))))),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: sibuk > 0 }), album() ? tombol('Pakai kalimatku sendiri', () => mulai(app, pesan, true), 'biasa', { disabled: sibuk > 0 }) : null))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
}
