// Layar isian Review & banding: bentuknya, yang dibahas, maunya seperti apa, sumber datanya, dan gambarnya dari foto sendiri atau digambar AI.
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { BENTUK_ULAS, MAKS_BENDA, MAKS_FOTO_ULAS, MAKS_DATA, bentukUlas, kerangka, namaUlas } from './ulas.js';
import { bahanIdeUlas } from './naskahulas.js';
import { kotakMau, lupakanIde, ambilBiayaIde } from './kotakmau.js';
import { janji } from './iklan.js';
import { GAYA } from './gaya.js';
import { kolomDurasi, ukuranDurasi } from './durasi.js';
import { LAMA_ULAS } from './filmulas.js';
import { ambilFoto } from './foto.js';
import { titipFoto, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { barisFoto } from './kartuwajah.js';
import { tersambung, uang } from './provider.js';
import { kiraIklan, kiraAlbum } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tumbuh, lipat } from './ui.js';

const DRAF = 'jadiin.draf.ulas', SISI = 1920, JUMLAH = { review: 1, banding: 2 };
const kosongan = () => ({ nama: '', suka: '', kurang: '', foto: [] });
const awal = () => ({ proyek: '', bentuk: 'review', topik: '', mau: '', jumlah: '3', benda: Array.from({ length: MAKS_BENDA }, kosongan), poin: '', nilai: '', pemenang: '', data: '', asal: '', sumber: 'foto', gaya: 'nyata', durasi: '30', layar: '' });
let d = awal(), sibuk = null; // sibuk = [nomor benda, sisa foto] yang sedang disiapkan
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; d.benda = Array.from({ length: MAKS_BENDA }, (_, i) => ({ ...kosongan(), ...d.benda?.[i] })); } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const alamat = () => `#/ulas${d.proyek ? `/${d.proyek}` : ''}`, album = () => d.sumber === 'foto', rapi = (t) => String(t ?? '').trim().replace(/\s+/g, ' '), semuaFoto = () => d.benda.flatMap((b) => b.foto.map((f) => f.id));
// Yang tampil di formulir. Custom: kotak terakhir yang kosong selalu tersedia, jadi jumlahnya bebas.
const tampil = () => (d.bentuk === 'peringkat' ? Number(d.jumlah) : d.bentuk === 'bebas' ? Math.min(MAKS_BENDA, Math.max(1, d.benda.findLastIndex((b) => rapi(b.nama) || b.foto.length) + 2)) : JUMLAH[d.bentuk]);
function terpakai() { const l = d.benda.slice(0, tampil()); return d.bentuk === 'bebas' ? l.filter((b) => rapi(b.nama)) : l; }
function dataUlas() {
  const banding = d.bentuk === 'banding';
  return { bentuk: d.bentuk, topik: ['peringkat', 'bebas'].includes(d.bentuk) ? rapi(d.topik) : '', mau: d.mau.trim(), benda: terpakai().map((b) => ({ nama: rapi(b.nama), suka: b.suka.trim(), kurang: d.bentuk === 'review' ? b.kurang.trim() : '', foto: album() ? b.foto.map((f) => f.id) : [] })), poin: banding ? rapi(d.poin) : '', nilai: d.bentuk === 'review' ? d.nilai : '', pemenang: banding ? d.pemenang : '', data: d.data.trim(), asal: rapi(d.asal), album: album() };
}
const CONTOH = { review: ['Tumbler bambu', 'Es batunya awet, tidak bocor di tas', 'Berat, dan tutupnya susah dicuci'], banding: [['Kereta', 'Duduk santai, sampai di tengah kota'], ['Mobil', 'Bebas berhenti, muat banyak barang']], peringkat: ['Camilan buat begadang', ['Kacang rebus', 'Pisang goreng', 'Keripik singkong', 'Jagung bakar', 'Roti bakar']], bebas: ['Mitos atau fakta soal kopi', 'Kopi hitam'] };
const MAUNYA = { review: 'Seperti cerita ke teman. Mulai dari kekurangannya dulu, biar jujur.', banding: 'Buat yang mau mudik pertama kali bareng anak kecil. Jangan ada macet.', peringkat: 'Seru seperti acara penghargaan, alasannya lucu tapi masuk akal.', bebas: 'Tiga mitos dibantah satu per satu, lalu saran minum yang benar.' };

function kurang() {
  const m = dataUlas();
  if (d.bentuk === 'peringkat' && !m.topik) return ['Tulis dulu peringkatnya tentang apa.', 'ul-topik'];
  if (d.bentuk === 'bebas' && !m.topik && !m.mau) return ['Tulis dulu videonya membahas apa.', 'ul-topik'];
  if (!m.benda.length) return ['Tulis dulu satu hal yang dibahas.', 'ul-nama0'];
  const i = m.benda.findIndex((b) => !b.nama); if (i >= 0) return [d.bentuk === 'review' ? 'Tulis dulu apa yang direview.' : `Isi dulu nama nomor ${i + 1}.`, `ul-nama${i}`];
  const sama = m.benda.findIndex((b, j) => m.benda.findIndex((x) => x.nama.toLowerCase() === b.nama.toLowerCase()) !== j); if (sama >= 0) return ['Namanya tidak boleh sama.', `ul-nama${sama}`];
  if (m.data && !m.asal) return ['Tulis asal datanya, misalnya nama situs atau tahun tesnya.', 'ul-asal'];
  const f = album() ? m.benda.findIndex((b) => !b.foto.length) : -1;
  return f < 0 ? null : [`Masukkan paling sedikit satu foto ${m.benda[f].nama}.`, `ul-foto${d.benda.findIndex((b) => rapi(b.nama) === m.benda[f].nama)}`];
}
function mulai(app, pesan) {
  const k = kurang();
  if (k) { pesan.textContent = k[0]; const x = document.getElementById(k[1]), l = x?.closest('details'); if (l) l.open = true; x?.focus(); return; }
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
  const m = dataUlas(), lama = d.proyek && ambil(d.proyek), e = { ...episodeBaru(namaUlas(m)), gerak: 'gambar', ulas: m }, biaya = ambilBiayaIde(); if (biaya) e.biaya = biaya;
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: namaUlas(m), templat: 'ulasan', ...(album() && { album: true }), jenis: 'fakta', durasi: d.durasi, gaya: d.gaya, gayaTeks: '', gerak: 'gambar', ucap: false, ...(d.layar && { bentuk: d.layar }), tokoh: [], foto: {}, episode: [] };
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  const dipakai = m.benda.flatMap((b) => b.foto), sisa = semuaFoto().filter((id) => !dipakai.includes(id)); lunas(dipakai); if (sisa.length) buangTitipan(sisa);
  d = awal(); simpanDraf(); lupakanIde('ulas');
  app.mulai(p, e);
}
async function tambah(i, files, ulang) {
  const b = d.benda[i], muat = files.slice(0, MAKS_FOTO_ULAS - b.foto.length); let salah = null;
  sibuk = [i, muat.length]; ulang();
  for (const f of muat) { try { b.foto.push({ id: await titipFoto(f, SISI) }); } catch (x) { salah = x; } sibuk[1]--; simpanDraf(); }
  sibuk = null; ulang();
  const s = document.getElementById('ul-kabar');
  if (s && salah) { s.className = 'salah'; s.textContent = `Ada foto yang tidak bisa dibuka. ${salah.kind ? salah.message : ''}`; }
}
// Isian awal di halaman depan.
export function awalUlas(ulang) {
  if (d.proyek) { buangTitipan(semuaFoto()); d = awal(); simpanDraf(); }
  const b = el('select', { id: 'ul-bentuknya', class: 'kotakpilih', onchange: () => { d.bentuk = b.value; lupakanIde('ulas'); simpanDraf(); ulang(); document.getElementById('ul-bentuknya')?.focus({ preventScroll: true }); } }, BENTUK_ULAS.map(([v, n]) => el('option', { value: v }, n))); b.value = d.bentuk;
  const isi = (id, nilai, contoh, tulis) => { const t = el('input', { id, class: 'isi', maxlength: 60, autocomplete: 'off', value: nilai, placeholder: contoh, oninput: () => { tulis(t.value); simpanDraf(); } }); return t; }, nama = (i, contoh) => isi(`ul-nama${i}`, d.benda[i].nama, contoh, (v) => { d.benda[i].nama = v.slice(0, 40); });
  const kotak = (id, judul, x) => el('div', {}, el('label', { for: id }, judul), x), bentuk = kotak('ul-bentuknya', 'Bentuknya', b);
  return { teks: 'Lanjut isi ulasannya', isi: d.bentuk === 'banding' ? [bentuk, kotak('ul-nama0', 'Yang pertama', nama(0, CONTOH.banding[0][0])), kotak('ul-nama1', 'Lawannya', nama(1, CONTOH.banding[1][0]))] : d.bentuk === 'review' ? [bentuk, kotak('ul-nama0', 'Yang direview', nama(0, CONTOH.review[0]))] : [bentuk, kotak('ul-topik', d.bentuk === 'peringkat' ? 'Peringkat apa' : 'Membahas apa', isi('ul-topik', d.topik, CONTOH[d.bentuk][0], (v) => { d.topik = v; }))] };
}
// Draf kosong, atau isian episode terakhir kalau membuat versi baru dari proyek p.
function muat(p, ulang = () => {}) {
  const m = p?.episode.findLast((e) => e.ulas)?.ulas; if (semuaFoto().length) buangTitipan(semuaFoto());
  d = { ...awal(), proyek: p?.id || '', ...(m && { bentuk: m.bentuk, topik: m.topik, mau: m.mau, jumlah: String(m.benda.length > 3 ? 5 : 3), poin: m.poin, nilai: m.nilai, pemenang: m.pemenang, data: m.data, asal: m.asal }), ...(p && { sumber: p.album ? 'foto' : 'ai', gaya: p.gaya, durasi: p.durasi, layar: p.bentuk || '' }) };
  m?.benda.forEach((b, i) => { d.benda[i] = { nama: b.nama, suka: b.suka, kurang: b.kurang, foto: [] }; }); simpanDraf(); lupakanIde('ulas');
  // Versi baru memakai salinan fotonya, jadi menghapus versi lama tidak menghapus yang ini.
  if (p?.album && m) return (async () => { for (const [i, b] of m.benda.entries()) for (const f of b.foto) { const x = await ambilFoto(f).catch(() => null); if (!x || d.proyek !== p.id) continue; d.benda[i].foto.push({ id: await titipFoto(x, SISI) }); } simpanDraf(); ulang(); })();
}
// Pegangan untuk chat Produser (js/pandu.js): draf, pemeriksaan, dan cara mulai yang sama dengan formulir ini.
export const peganganUlas = { muat, d: () => d, simpan: simpanDraf, kurang, mulai, kira: () => { const m = dataUlas(); return album() ? kiraAlbum() : kiraIklan((kerangka(m, ukuranDurasi(d.durasi).adegan) || { length: ukuranDurasi(d.durasi).adegan }).length, 'gambar'); } };
// app = { mulai(p, e), ulang() }
export function layarUlas(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'ulasan' ? lama : null, ulang = app.ulang;
  if ((d.proyek || '') !== (p?.id || '')) muat(p, ulang);
  const ada = masihTitip(semuaFoto()); d.benda.forEach((b) => { b.foto = b.foto.filter((f) => ada.includes(f.id)); });
  document.title = 'Review & banding - Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa' }), awas = el('p', { class: 'petunjuk awas', role: 'status' });
  const hitung = () => {
    pesan.textContent = ''; const j = [...new Set(janji(d.benda.map((b) => `${b.suka} ${b.kurang}`).join(' ')))]; awas.hidden = !j.length; awas.textContent = j.length ? `Pastikan ini benar dan ada buktinya: ${j.join(', ')}.` : '';
    const m = dataUlas(), n = d.bentuk === 'peringkat' ? Number(d.jumlah) : kerangka({ ...m, benda: m.benda.length ? m.benda : [kosongan(), kosongan()] }, ukuranDurasi(d.durasi).adegan)?.length || ukuranDurasi(d.durasi).adegan, lamanya = Math.round((d.bentuk === 'peringkat' ? n * 6.2 : Number(d.durasi)) + LAMA_ULAS), teks = `Videonya kira-kira ${lamanya} detik, ${n} adegan.`;
    kira.textContent = teks;
    if (tersambung(tim().pilih.penulis.prov)) (album() ? kiraAlbum() : kiraIklan(n, 'gambar')).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${teks} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const isi = (idnya, baca, tulis, attr) => { const t = el('input', { id: `ul-${idnya}`, class: 'isi', autocomplete: 'off', value: baca, oninput: () => { tulis(t.value); simpanDraf(); hitung(); }, ...attr }); return t; };
  const area = (idnya, baca, tulis, attr) => { const t = el('textarea', { id: `ul-${idnya}`, rows: 2, maxlength: 600, value: baca, oninput: () => { tulis(t.value); tumbuh(t); simpanDraf(); hitung(); }, ...attr }); return t; };
  const kotak = (idnya, judul, x) => el('div', {}, el('label', { for: `ul-${idnya}` }, judul), x);
  const pilih = (f, judul, opsi, lanjut) => { const s = el('select', { id: `ul-${f}`, onchange: () => { d[f] = s.value; simpanDraf(); hitung(); lanjut?.(); } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = d[f]; return el('label', {}, judul, s); };
  const segmen = (f, judul, opsi) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `ul-${f}`, value: v, checked: d[f] === v, onchange: () => { d[f] = v; simpanDraf(); ulang(); document.querySelector(`[name=ul-${f}]:checked`)?.focus({ preventScroll: true }); } }), el('span', {}, n)))), opsi[0][2] ? el('p', {}, opsi.find(([v]) => v === d[f])[2]) : null);
  const nama = (i, contoh) => isi(`nama${i}`, d.benda[i].nama, (v) => { const dulu = tampil(); d.benda[i].nama = v; if (tampil() !== dulu) { simpanDraf(); gambarUlangNama(i); } }, { maxlength: 40, placeholder: contoh });
  // Custom: kotak baru muncul saat yang terakhir diisi, dan kursornya tetap di tempatnya.
  const gambarUlangNama = (i) => { const x = document.getElementById(`ul-nama${i}`), di = x?.selectionStart; ulang(); const y = document.getElementById(`ul-nama${i}`); y?.focus({ preventScroll: true }); y?.setSelectionRange(di, di); };
  const suka = (i, contoh, baris = 2) => area(`suka${i}`, d.benda[i].suka, (v) => { d.benda[i].suka = v; }, { rows: baris, placeholder: contoh });
  const C = CONTOH[d.bentuk], fotonya = (i) => (album() ? barisFoto(d.benda[i].foto.map((f) => f.id), { id: `ul-foto${i}`, nama: rapi(d.benda[i].nama) || `nomor ${i + 1}`, sibuk: !!sibuk, maks: MAKS_FOTO_ULAS, tambah: () => pilihFoto((l) => tambah(i, l, ulang), true), buang: (k) => { const [f] = d.benda[i].foto.splice(k, 1); buangTitipan([f.id]); simpanDraf(); ulang(); } }) : null);
  const bendanya = d.bentuk === 'review' ? [kotak('nama0', 'Yang direview', nama(0, C[0])), fotonya(0), kotak('suka0', 'Yang kamu suka', suka(0, C[1])), kotak('kurang0', 'Yang kurang', area('kurang0', d.benda[0].kurang, (v) => { d.benda[0].kurang = v; }, { placeholder: C[2] })), el('div', { class: 'satupilih' }, pilih('nilai', 'Nilaimu', [['', 'Tanpa nilai'], ...Array.from({ length: 10 }, (_, i) => [String(10 - i), `${10 - i} dari 10`])]))]
    : d.bentuk === 'banding' ? [[0, 1].map((i) => el('div', { class: 'bendaulas' }, kotak(`nama${i}`, i ? 'Lawannya' : 'Yang pertama', nama(i, C[i][0])), fotonya(i), kotak(`suka${i}`, 'Catatanmu', suka(i, C[i][1])))), kotak('poin', 'Poin yang dibandingkan, kalau sudah ada', isi('poin', d.poin, (v) => { d.poin = v; }, { maxlength: 160, placeholder: 'Ongkos, kenyamanan, waktu' })), el('div', { class: 'satupilih' }, pilih('pemenang', 'Pemenangnya', [['', 'Dihitung dari poinnya'], ['0', rapi(d.benda[0].nama) || 'Yang pertama'], ['1', rapi(d.benda[1].nama) || 'Lawannya'], ['seri', 'Tergantung kebutuhan']]))]
      : [kotak('topik', d.bentuk === 'peringkat' ? 'Peringkat apa' : 'Membahas apa', isi('topik', d.topik, (v) => { d.topik = v; }, { maxlength: 60, placeholder: C[0] })), d.bentuk === 'peringkat' ? segmen('jumlah', 'Jumlahnya', [['3', '3 terbaik'], ['5', '5 terbaik']]) : null,
        ...Array.from({ length: tampil() }, (_, i) => el('div', { class: 'bendaulas' }, kotak(`nama${i}`, d.bentuk === 'peringkat' ? (i ? `Nomor ${i + 1}` : 'Nomor 1, juaranya') : i ? `Yang dibahas juga (${i + 1})` : 'Yang dibahas', nama(i, d.bentuk === 'peringkat' ? C[1][i] : i ? 'Boleh kosong' : C[1])), fotonya(i), kotak(`suka${i}`, d.bentuk === 'peringkat' ? 'Alasannya' : 'Catatanmu', suka(i, d.bentuk === 'peringkat' ? 'Boleh kosong, atau tulis alasanmu' : 'Yang harus disebut tentang ini', 1))))];
  layar.replaceChildren(el('section', { class: 'prewed momen ulasan adabilah' },
    el('header', {}, alat(bentukUlas(d.bentuk)[2]), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Review & banding'), el('p', {}, 'Barang, makanan, tempat, film, kota, apa saja. Kamu yang menilai, timmu yang membuat videonya.'), el('a', { class: 'tautan', href: '#/panduan/ulas' }, 'Lihat caranya'))),
    el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Bentuknya'), BENTUK_ULAS.map(([v, n, i, ket]) => el('label', {}, el('input', { type: 'radio', name: 'ul-bentuk', value: v, checked: d.bentuk === v, onchange: () => { d.bentuk = v; lupakanIde('ulas'); simpanDraf(); ulang(); document.querySelector('[name=ul-bentuk]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'ceritapw' }, el('h2', {}, 'Yang dibahas'), bendanya, el('p', { id: 'ul-kabar', role: 'status' }), awas,
        el('p', { class: 'petunjuk' }, 'Harga, angka, dan pengalaman memakainya hanya diambil dari tulisanmu. Yang kosong tidak dikarang.')),
      el('div', { class: 'pasangan' },
        kotakMau({ kunci: 'ulas', id: 'ul-mau', bantu: 'Tulis bebas: gayanya, untuk siapa, yang harus ada, dan yang jangan ada.', contoh: MAUNYA[d.bentuk], nilai: d.mau, tulis: (v) => { d.mau = v; simpanDraf(); }, bahan: () => { const m = dataUlas(); return m.benda.every((b) => b.nama) && m.benda.length ? bahanIdeUlas(m) : { kurang: ['Tulis dulu nama yang dibahas.', `ul-nama${Math.max(0, d.benda.findIndex((b) => !rapi(b.nama)))}`] }; }, ke: alamat, ulang }),
        lipat('Data atau sumber', 'dataulas', kotak('data', 'Tempel datanya', area('data', d.data, (v) => { d.data = v; }, { rows: 4, maxlength: MAKS_DATA, placeholder: 'Harga, ukuran, atau hasil tes dari situs resminya' })), kotak('asal', 'Asal datanya', isi('asal', d.asal, (v) => { d.asal = v; }, { maxlength: 80, placeholder: 'Situs resminya, Januari 2027' })), el('p', { class: 'petunjuk' }, 'Asalnya ditulis di kartu penutup video.')),
        p ? null : segmen('sumber', 'Gambarnya', [['foto', 'Foto sendiri', 'Fotomu tampil apa adanya dan tidak dikirim ke AI. Paling jujur untuk review, dan tanpa biaya gambar.'], ['ai', 'Digambar AI', 'Untuk hal yang tidak punya foto. Di kartu penutup tertulis bahwa gambarnya ilustrasi AI.']]),
        album() ? el('p', { class: 'petunjuk' }, 'Pakai foto yang kamu ambil sendiri, bukan dari internet.') : null,
        p ? null : el('div', { class: 'kotak' }, el('div', { class: 'atur' }, album() ? null : pilih('gaya', 'Gaya gambar', [...GAYA.filter(([g]) => g === 'nyata'), ...GAYA.filter(([g]) => g !== 'nyata')]), d.bentuk === 'peringkat' ? null : kolomDurasi({ id: 'ul-durasi', nilai: d.durasi, ubah: (v) => { d.durasi = v; simpanDraf(); hitung(); } }), pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk TV']]))),
        el('p', { class: 'petunjuk' }, 'Tulisanmu dikirim ke Penulis untuk disusun jadi naskah.'))),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: !!sibuk })))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
}
