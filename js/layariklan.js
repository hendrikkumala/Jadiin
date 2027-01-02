// Layar isian Iklan produk: foto produknya, suasana, pemeran, dan ajakannya.
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { SUASANA_IKLAN, BATAS_PRODUK, janji } from './iklan.js';
import { PILIHAN_DURASI, kolomDurasi, ukuranIklanDetik } from './durasi.js';
import { ambilFoto, gambarFoto } from './foto.js';
import { titipFoto, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { barisFoto, saranMesin } from './kartuwajah.js';
import { tersambung, uang, MESIN_PRODUK } from './provider.js';
import { kiraIklan } from './tim.js';
import { bahanIdeIklan } from './naskahiklan.js';
import { kotakMau, lupakanIde, ambilBiayaIde } from './kotakmau.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tumbuh } from './ui.js';

// Contoh di kotak "Maunya seperti apa?".
const MAUNYA = { segar: 'Anak kos kepanasan di atap rumah, lalu hujan buatan sendiri. Jangan ada kolam renang.', lezat: 'Dari tangan ibu di dapur subuh sampai rebutan di meja makan', mewah: 'Seperti mencuri permata di museum tengah malam', alami: 'Satu hari di kebun, dari embun sampai matahari terbenam', bebas: 'Film detektif tahun 50-an, yang dicari ternyata produkku. Tanpa orang lari.' };
const DRAF = 'jadiin.draf.iklan', SISI = 1600;
const awal = () => ({ proyek: '', suasana: 'segar', nama: '', apa: '', unggul: '', mau: '', slogan: '', ajakan: '', orang: 'ya', gerak: 'semi', lama: '30', layar: '', foto: [] });
let d = awal(), sibuk = 0;
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const alamat = () => `#/iklan${d.proyek ? `/${d.proyek}` : ''}`, rapi = (t) => String(t).trim().replace(/\s+/g, ' ');

const kurang = () => (!d.foto.length ? ['Masukkan dulu foto produknya.', 'ik-foto'] : !rapi(d.nama) ? ['Isi dulu nama produknya.', 'ik-nama'] : !rapi(d.apa) ? ['Isi dulu produknya apa, misalnya Air minum kemasan.', 'ik-apa'] : d.suasana === 'bebas' && !rapi(d.mau) ? ['Tulis dulu maunya seperti apa, atau ketuk Carikan ide.', 'ik-mau'] : null);
function mulai(app, pesan) {
  const k = kurang();
  if (k) { pesan.textContent = k[0]; document.getElementById(k[1])?.focus(); return; }
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
  const m = { nama: rapi(d.nama), apa: rapi(d.apa), unggul: d.unggul.trim(), slogan: rapi(d.slogan), ajakan: rapi(d.ajakan), suasana: d.suasana, ...(d.mau.trim() && { mau: d.mau.trim().slice(0, 1000) }), orang: d.orang === 'ya', lama: Number(d.lama), foto: d.foto.map((f) => f.id), ciri_en: '', label: '' };
  const lama = d.proyek && ambil(d.proyek), judul = `Iklan ${m.nama}`, e = { ...episodeBaru(judul), gerak: d.gerak, iklan: m }, biaya = ambilBiayaIde(); if (biaya) e.biaya = biaya;
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: judul, templat: 'iklan', jenis: 'inspiratif', durasi: '30', gaya: 'nyata', gayaTeks: '', gerak: d.gerak, ucap: false, ...(d.layar && { bentuk: d.layar }), tokoh: [], foto: {}, episode: [] };
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  lunas(m.foto); d = awal(); simpanDraf(); lupakanIde('iklan');
  app.mulai(p, e);
}
async function tambah(files, ulang) {
  const muat = files.slice(0, BATAS_PRODUK - d.foto.length); let salah = null;
  sibuk = muat.length; ulang();
  for (const f of muat) { try { d.foto.push({ id: await titipFoto(f, SISI) }); } catch (x) { salah = x; } sibuk--; simpanDraf(); }
  sibuk = 0; ulang();
  const s = document.getElementById('ik-kabar');
  if (s && salah) { s.className = 'salah'; s.textContent = `Fotonya tidak bisa dibuka. ${salah.kind ? salah.message : ''}`; }
}
// Isian awal di halaman depan. Sisanya diisi di halaman ini, dengan data yang sama.
export function awalIklan(ulang) {
  if (d.proyek) { buangTitipan(d.foto.map((f) => f.id)); d = awal(); simpanDraf(); }
  const ada = masihTitip(d.foto.map((f) => f.id)), nama = el('input', { id: 'ik-nama', class: 'isi', maxlength: 40, autocomplete: 'off', value: d.nama, placeholder: 'Embun Pagi', oninput: () => { d.nama = nama.value; simpanDraf(); } });
  d.foto = d.foto.filter((f) => ada.includes(f.id));
  return { teks: 'Lanjut isi data iklan', siap: () => sibuk === 0, isi: [
    el('div', { class: 'barisfoto' }, d.foto.map((f, i) => el('figure', {}, gambarFoto(f.id, `Foto produk ${i + 1}`))), d.foto.length < BATAS_PRODUK ? el('button', { type: 'button', id: 'ik-foto', class: 'tambahfoto', disabled: sibuk > 0, onclick: () => pilihFoto((l) => tambah(l, ulang), true) }, alat('kamera'), sibuk ? 'Menyiapkan' : d.foto.length ? 'Tambah' : 'Foto produk') : null),
    el('div', {}, el('label', { for: 'ik-nama' }, 'Nama produknya'), nama, el('p', { id: 'ik-kabar', role: 'status' }))] };
}
// Draf kosong, atau isian episode terakhir kalau membuat versi baru dari proyek p.
function muat(p, ulang = () => {}) {
  const e = p?.episode.findLast((x) => x.iklan), m = e?.iklan;
  if (d.foto.length) buangTitipan(d.foto.map((f) => f.id));
  d = { ...awal(), proyek: p?.id || '', ...(m && { suasana: m.suasana, nama: m.nama, apa: m.apa, unggul: m.unggul, mau: m.mau || '', slogan: m.slogan, ajakan: m.ajakan, orang: m.orang ? 'ya' : 'tidak', lama: String(m.lama), gerak: e.gerak || 'semi' }), ...(p && { layar: p.bentuk || '' }) };
  simpanDraf(); lupakanIde('iklan');
  if (m) return (async () => { for (const f of m.foto) { const b = await ambilFoto(f).catch(() => null); if (!b || d.proyek !== p.id) continue; d.foto.push({ id: await titipFoto(b, SISI) }); } simpanDraf(); ulang(); })();
}
// Pegangan untuk chat Produser (js/pandu.js): draf, pemeriksaan, dan cara mulai yang sama dengan formulir ini.
export const peganganIklan = { muat, d: () => d, simpan: simpanDraf, kurang, mulai, kira: () => kiraIklan(ukuranIklanDetik(Number(d.lama)).adegan, d.gerak) };
// app = { mulai(p, e), ulang() }
export function layarIklan(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'iklan' ? lama : null, ulang = app.ulang;
  if ((d.proyek || '') !== (p?.id || '')) muat(p, ulang);
  const ada = masihTitip(d.foto.map((f) => f.id)); d.foto = d.foto.filter((f) => ada.includes(f.id));
  document.title = 'Iklan produk - Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa' }), awas = el('p', { class: 'petunjuk awas', role: 'status' });
  const hitung = () => {
    pesan.textContent = '';
    const j = [...new Set(janji(`${d.unggul} ${d.mau} ${d.slogan}`))]; awas.hidden = !j.length; awas.textContent = j.length ? `Pastikan ini benar dan ada buktinya: ${j.join(', ')}. Iklan yang berlebihan bisa ditolak atau dilaporkan.` : '';
    const n = ukuranIklanDetik(d.lama).adegan, teks = `Videonya kira-kira ${d.lama} detik, dari ${n} gambar.`;
    kira.textContent = teks;
    if (tersambung(tim().pilih.penulis.prov)) kiraIklan(n, d.gerak).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${teks} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const isi = (f, attr) => { const t = el('input', { id: `ik-${f}`, class: 'isi', autocomplete: 'off', value: d[f], oninput: () => { d[f] = t.value; simpanDraf(); hitung(); }, ...attr }); return t; };
  const kotak = (f, judul, attr) => el('div', {}, el('label', { for: `ik-${f}` }, judul), isi(f, attr));
  const pilih = (f, judul, opsi) => { const s = el('select', { id: `ik-${f}`, onchange: () => { d[f] = s.value; simpanDraf(); hitung(); } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = d[f]; return el('label', {}, judul, s); };
  const segmen = (f, judul, opsi) => { const ket = el('p', {}, opsi.find(([v]) => v === d[f])[2]); return el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n, k]) => el('label', {}, el('input', { type: 'radio', name: `ik-${f}`, value: v, checked: d[f] === v, onchange: () => { d[f] = v; ket.textContent = k; simpanDraf(); hitung(); } }), el('span', {}, n)))), ket); };
  const unggul = el('textarea', { id: 'ik-unggul', rows: 3, maxlength: 500, value: d.unggul, placeholder: { segar: 'Dingin dan ringan, enak diminum habis olahraga', lezat: 'Dipanggang tiap pagi, renyah di luar dan lembut di dalam', mewah: 'Wanginya kayu dan jeruk, tahan sampai malam', alami: 'Dibuat tangan dari daun sereh, tanpa pewarna', bebas: 'Biji kopinya dari kebun sendiri, disangrai pelan' }[d.suasana], oninput: () => { d.unggul = unggul.value; tumbuh(unggul); simpanDraf(); hitung(); } });
  layar.replaceChildren(el('section', { class: 'prewed momen iklan adabilah' },
    el('header', {}, alat('botol'), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Iklan produk'), el('p', {}, 'Cukup foto produknya dengan HP. Timmu menulis, memotret, dan merekam iklannya.'), el('a', { class: 'tautan', href: '#/panduan/iklan' }, 'Lihat caranya'))),
    el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Suasana iklannya'), SUASANA_IKLAN.map(([v, n, i, ket]) => el('label', {}, el('input', { type: 'radio', name: 'ik-suasana', value: v, checked: d.suasana === v, onchange: () => { d.suasana = v; lupakanIde('iklan'); simpanDraf(); ulang(); document.querySelector('[name=ik-suasana]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'ceritapw' }, el('h2', {}, 'Produknya'),
        barisFoto(d.foto.map((f) => f.id), { id: 'ik-foto', nama: 'produk', sibuk: sibuk > 0, maks: BATAS_PRODUK, tambah: () => pilihFoto((l) => tambah(l, ulang), true), buang: (i) => { const [f] = d.foto.splice(i, 1); buangTitipan([f.id]); simpanDraf(); ulang(); } }),
        el('p', { id: 'ik-kabar', role: 'status' }), el('p', { class: 'petunjuk' }, 'Satu foto utuh dari depan, dan satu foto dekat labelnya. Cahaya terang dan tidak buram, supaya tulisannya disalin dengan benar. Fotonya dikirim ke provider AI pilihanmu.'),
        el('div', { class: 'duaisi' }, kotak('nama', 'Nama produk', { maxlength: 40, placeholder: 'Embun Pagi' }), kotak('apa', 'Produknya apa', { maxlength: 40, placeholder: { segar: 'Air minum kemasan', lezat: 'Roti sobek', mewah: 'Parfum', alami: 'Sabun batang', bebas: 'Kopi bubuk' }[d.suasana] })),
        el('label', { for: 'ik-unggul' }, 'Yang membuatnya disukai'), unggul, awas),
      el('div', { class: 'pasangan' },
        kotakMau({ kunci: 'iklan', id: 'ik-mau', bantu: d.suasana === 'bebas' ? 'Konsep, dunia, dan kejadiannya bebas. Tulis juga yang jangan ada.' : 'Boleh kosong. Tulis konsepnya, yang harus ada, atau yang jangan ada.', contoh: MAUNYA[d.suasana], nilai: d.mau, tulis: (v) => { d.mau = v; simpanDraf(); hitung(); }, bahan: () => (!rapi(d.nama) ? { kurang: ['Isi dulu nama produknya.', 'ik-nama'] } : !rapi(d.apa) ? { kurang: ['Isi dulu produknya apa.', 'ik-apa'] } : bahanIdeIklan({ nama: rapi(d.nama), apa: rapi(d.apa), unggul: d.unggul.trim(), suasana: d.suasana, lama: d.lama, orang: d.orang === 'ya' })), ke: alamat, ulang }),
        el('div', { class: 'duaisi' }, kotak('slogan', 'Slogan, kalau ada', { maxlength: 60, placeholder: 'Segarnya kerasa' }), kotak('ajakan', 'Ajakan di akhir', { maxlength: 36, placeholder: 'Pesan di WhatsApp' })),
        segmen('orang', 'Pemerannya', [['ya', 'Ada orangnya', 'Satu pemeran dewasa rekaan AI, orang yang sama di semua adegan.'], ['tidak', 'Produk saja', 'Hanya produk dan suasananya. Paling aman untuk label yang tulisannya kecil.']]),
        segmen('gerak', 'Gerakannya', [['gambar', 'Gambar', 'Fotonya digerakkan app, ditambah cipratan air dan musik. Paling hemat.'], ['semi', 'Semi video', 'Dua atau tiga adegan jadi video sungguhan. Paling pas untuk iklan pendek.'], ['video', 'Full video', 'Semua adegan jadi video sungguhan. Paling hidup dan paling mahal.']]),
        el('div', { class: 'kotak' }, el('div', { class: 'atur' }, kolomDurasi({ id: 'ik-lama', judul: 'Panjangnya', nilai: d.lama, pilihan: PILIHAN_DURASI.filter((x) => x !== '90'), ubah: (v) => { d.lama = v; simpanDraf(); hitung(); } }), p ? null : pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk TV']]))),
        saranMesin(ulang, { mesin: MESIN_PRODUK, apa: 'tulisan di label paling tepat', cadangan: 'GPT Image 2.6 Flare', risiko: 'tulisan di labelnya bisa salah' }))),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: sibuk > 0 })))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
}
