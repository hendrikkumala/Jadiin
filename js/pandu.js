// Chat terpandu Produser: pertanyaan satu per satu sampai videonya bisa dikerjakan. Tanpa AI, jadi gratis dan jalan walau AI belum tersambung. (Permintaan pemilik, 2 Januari 2027)
// Jawabannya mengisi DRAF YANG SAMA dengan formulirnya (pegangan di js/layar*.js), dan dimulai dengan pemeriksaan yang sama. Jadi aturan di formulir berlaku juga di sini.
// Jenis video atau isian baru: tambahkan pertanyaannya di LANGKAH. Tampilannya di js/kartupandu.js.
// Satu langkah = { id, nama, tanya, opsi(d), ketik: { contoh, min, maks }, foto, bahan, artikel, file (naskah dari file), pecah (naskah dibagi jadi episode), lewati, kalau(d), ada(d), isi(d, v) → pesan kalau salah, nilai(d), diam = tidak ditanyakan, hanya bisa diubah di ringkasan, beda = ditanyakan saat membuat versi baru }.
import { semua, ambil, buatId, tim } from './simpan.js';
import { JENIS, JENIS_SENDIRI } from './jeniscerita.js';
import { GAYA, SENDIRI } from './gaya.js';
import { PILIHAN_DURASI, durasiSah } from './durasi.js';
import { SUASANA_IKLAN, BATAS_PRODUK } from './iklan.js';
import { PILIHAN_MOMEN, NADA, BATAS_FOTO, momenOf, rayaUltah } from './momen.js';
import { SUASANA } from './musik.js';
import { BENTUK_ULAS, MAKS_FOTO_ULAS } from './ulas.js';
import { BENTUK, UNTUK, MAKS_SUMBER, MAKS_MATERI } from './edukasi.js';
import { SUASANA_PW, GAUN, BATAS, BATAS_AKSI, angkaTahun } from './zaman.js';
import { peganganIklan } from './layariklan.js';
import { peganganMomen } from './layarmomen.js';
import { peganganUlas } from './layarulas.js';
import { peganganEdukasi } from './layaredukasi.js';
import { peganganPrewed, TEMPLAT_PW } from './layarprewed.js';
import { peganganNaskah } from './layarnaskah.js';
import { peganganPpt } from './layarppt.js';
import { MODEL } from './presentasi.js';
import { LATAR } from './latar.js';
import { TOKOH, NAMA_TOKOH } from './tokoh.js';
import { naskahMenunggu } from './naskahku.js';
import { GERAK } from './gerak.js';
import { kiraVideo } from './tim.js';
import { tokohBicara } from './ucap.js';
import { pilihanUbah, opsiUbah } from './perintah.js';
import { namaProyek, sebutan, ringkas } from './status.js';
import { sesi } from './perangkat.js';

let app = null, menyalin = null; // app = { cerita: pegangan halaman depan (js/app.js), bekerja, segar }. menyalin = foto versi lama sedang disalin
export const pasangPandu = (x) => { app = x; peganganNaskah.pasang(x.segar); peganganPpt.pasang(x.segar); };

const rapi = (t) => String(t ?? '').trim().replace(/\s+/g, ' '), nama = (l, v) => l.find(([x]) => x === v)?.[1] || '', opsi = (l) => l.map(([v, n, i]) => [v, n, /^[a-z]+$/.test(i || '') ? i : '']);
// Isian tulisan yang disimpan apa adanya.
const tulis = (k, contoh, { min = 1, maks = 200, kurang = '' } = {}) => ({ ketik: { contoh, maks }, isi: (d, v) => { const t = String(v ?? '').trim(); if (t && t.length < min) return kurang || `Terlalu pendek. Tulis paling sedikit ${min} huruf.`; d[k] = t.slice(0, maks); return ''; }, nilai: (d) => rapi(d[k]), ada: (d) => !!rapi(d[k]) });
const pilih = (k, l, lain = {}) => ({ opsi: () => opsi(l), isi: (d, v) => { d[k] = v; return ''; }, nilai: (d) => nama(l, d[k]), ada: () => true, ...lain });
const durasi = (k = 'durasi', batas = 90) => ({ id: 'durasi', nama: 'Durasi', tanya: 'Berapa lama videonya? Pilih, atau tulis angkanya sendiri.', opsi: () => PILIHAN_DURASI.filter((v) => Number(v) <= batas).map((v) => [v, `${v} detik`]), ketik: { contoh: '30', maks: 9 }, isi: (d, v) => { const n = String(v).replace(/\D/g, ''); if (!durasiSah(n) || Number(n) > 90) return 'Tulis angka dari 10 sampai 90.'; d[k] = n; return ''; }, nilai: (d) => `${d[k]} detik`, ada: () => true });
const layar = { id: 'layar', nama: 'Layar', tanya: 'Bentuk layarnya?', diam: true, ...pilih('layar', [['', 'Tegak, untuk TikTok dan Reels'], ['datar', 'Mendatar, untuk YouTube dan TV']]) };
const gaya = (l = GAYA) => ({ id: 'gaya', nama: 'Gaya gambar', tanya: 'Gambarnya mau seperti apa?', ...pilih('gaya', l) });
const gayaBebas = { id: 'gaya', nama: 'Gaya gambar', tanya: 'Gambarnya mau seperti apa? Pilih, atau tulis sendiri.', opsi: () => GAYA.map(([v, n]) => [v, n]), ketik: { contoh: 'Boneka kain flanel', maks: 150 }, isi: (d, v) => { const ada = GAYA.some(([x]) => x === v); d.gaya = ada ? v : SENDIRI; d.gayaTeks = ada ? '' : rapi(v); return ''; }, nilai: (d) => (d.gaya === SENDIRI ? d.gayaTeks : nama(GAYA, d.gaya)), ada: (d) => d.gaya !== SENDIRI || !!rapi(d.gayaTeks) };
// Foto disimpan sebagai titipan, sama seperti di formulir. baca(d) = daftar { id }.
const foto = (baca, min, maks) => ({ foto: { min, maks, ids: (d) => baca(d).map((f) => f.id), tambah: (d, id) => { if (baca(d).length < maks) baca(d).push({ id, ...(maks > 5 && { ket: '' }) }); }, buang: (d, id) => { const l = baca(d), i = l.findIndex((f) => f.id === id); if (i >= 0) l.splice(i, 1); } }, isi: (d) => (baca(d).length < min ? `Masukkan paling sedikit ${min} foto.` : ''), nilai: (d) => (baca(d).length ? `${baca(d).length} foto` : ''), ada: (d) => baca(d).length >= min });

const CERITA = () => [
  { id: 'ide', nama: 'Idenya', tanya: (d) => (d.untuk ? `Episode berikutnya tentang apa? Tokoh dan suaranya tetap sama.` : 'Ceritanya tentang apa? Satu kalimat juga cukup.'), ...tulis('ide', 'Kucing takut air harus menyeberang sungai', { min: 5, maks: 1000 }), lewati: 'Carikan idenya', nilai: (d) => rapi(d.ide) || 'Dicarikan timmu', ada: () => true },
  { id: 'jenis', nama: 'Jenisnya', tanya: 'Ceritanya mau dibawa ke mana? Pilih, atau tulis sendiri.', kalau: (d) => !d.untuk, opsi: () => JENIS.filter(([v]) => v !== JENIS_SENDIRI).map(([v, n]) => [v, n]), ketik: { contoh: 'Komedi detektif di pasar malam', maks: 120 }, isi: (d, v) => { const ada = JENIS.some(([x]) => x === v); d.jenis = ada ? v : JENIS_SENDIRI; d.jenisTeks = ada ? '' : rapi(v); return ''; }, nilai: (d) => (d.jenis === JENIS_SENDIRI ? d.jenisTeks || 'Custom' : nama(JENIS, d.jenis)), ada: () => true },
  { ...gayaBebas, kalau: (d) => !d.untuk },
  { ...durasi(), kalau: (d) => !d.untuk },
  { id: 'bahan', nama: 'Aset sendiri', tanya: 'Punya tokoh, lokasi, baju, atau benda sendiri? Masukkan fotonya atau tulis cirinya. Kalau tidak ada, timmu yang mengarang.', bahan: true, isi: () => '', nilai: (d) => (d.untuk ? '' : d.bahan.map((b) => b.nama).join(', ')) || 'Dikarang timmu', ada: () => true },
  { ...layar, kalau: (d) => !d.untuk },
];
// Naskah milik pengguna (js/layarnaskah.js). "d" = draf halaman #/naskah, jadi bisa dilanjutkan di sana kapan saja.
const nk = peganganNaskah, ulangBagi = (x) => ({ ...x, isi: (d, v) => { const s = x.isi(d, v); if (!s) d.episode = null; return s; } }), tanpaVideo = () => tim().pilih.video.prov === 'jadiin';
const NASKAH = () => [
  { id: 'naskah', nama: 'Naskahnya', tanya: 'Kirim naskahmu: Word, PDF, atau teks. Bisa juga ditempel di kolom tulis. Filenya dibaca di perangkatmu.', file: true, ketik: { contoh: 'Tempel naskahmu di sini', maks: 150000 }, isi: (d, v) => nk.masuk(v), nilai: () => nk.sebut(), ada: () => nk.adaTeks() },
  ulangBagi({ id: 'persis', nama: 'Kata-katanya', tanya: () => `${nk.kenal()} Kata-katanya dibacakan persis, atau boleh diringkas?`, opsi: () => [['ya', 'Persis naskahku'], ['ringkas', 'Boleh diringkas']], isi: (d, v) => { d.persis = v !== 'ringkas'; return ''; }, nilai: (d) => (d.persis ? 'Persis naskahku' : 'Boleh diringkas'), ada: () => true }),
  gayaBebas,
  { id: 'gerak', nama: 'Gerakan', tanya: () => `Gambarnya digerakkan app, atau jadi video sungguhan?${tanpaVideo() ? ' Yang bervideo butuh pembuat video di timmu.' : ''}`, opsi: () => GERAK.map(([v, n]) => [v, n]), isi: (d, v) => { d.gerak = v; return ''; }, nilai: () => nama(GERAK, nk.gerak()), ada: () => true },
  ulangBagi({ ...durasi(), nama: 'Tiap episode', tanya: 'Tiap episode kira-kira berapa lama? Pilih, atau tulis angkanya sendiri.' }),
  { id: 'bicara', nama: 'Suara', tanya: 'Ada dialognya. Tokohnya ikut bicara, atau semuanya dibacakan narator?', kalau: () => nk.dialog(), opsi: () => [['tokoh', 'Narator dan tokoh'], ['narator', 'Narator saja']], isi: (d, v) => { d.bicara = v; return ''; }, nilai: () => (nk.bicara() === 'tokoh' ? 'Narator dan tokoh' : 'Narator saja'), ada: () => true },
  { id: 'mau', nama: 'Maunya', tanya: 'Ada keinginan khusus untuk gambarnya? Boleh juga yang tidak boleh ada.', ...tulis('mau', 'Latarnya desa di pegunungan, suasananya hangat. Jangan ada hantu.', { maks: 500 }), lewati: 'Lewati', ada: () => true },
  { id: 'bahan', nama: 'Aset sendiri', tanya: 'Punya foto tokoh, lokasi, baju, atau bendanya? Masukkan supaya dicontoh. Kalau tidak ada, timmu yang mengarang.', bahan: true, isi: () => '', nilai: (d) => d.bahan.map((b) => b.nama).join(', ') || 'Dikarang timmu', ada: () => true },
  layar,
  { id: 'bagi', nama: 'Episodenya', tanya: 'Sekarang naskahmu dibagi jadi episode. Kamu cek dulu sebelum lanjut.', pecah: true, isi: (d) => (d.peta ? '' : 'Bagi dulu naskahnya.'), nilai: (d) => (d.peta ? `${nk.jumlah()} episode, mulai dari "${nk.pertama()}"` : ''), ada: (d) => !!d.peta },
];
// Presentasi jadi video (js/layarppt.js). "d" = draf halaman #/ppt. Hasilnya editan di Edit video, bukan proyek.
const pt = peganganPpt, PPT = () => [
  { id: 'ppt', nama: 'Presentasinya', tanya: 'Kirim PowerPoint (.pptx) atau PDF-nya. Filenya dibaca di perangkatmu.', fileppt: true, isi: () => (pt.ada() ? '' : 'Pilih dulu filenya.'), nilai: () => pt.sebut(), ada: () => pt.ada() },
  { id: 'model', nama: 'Modelnya', tanya: () => `${pt.sebut() ? `${pt.sebut()} sudah kubaca. ` : ''}Mau jadi video seperti apa?`, ...pilih('model', MODEL.map(([v, n]) => [v, n]), { ikon: true }), opsi: () => [['asli', 'Slide asli', 'layar'], ['latar', 'Latar baru', 'rol'], ['tokoh', 'Dibawakan tokoh', 'manekin']] },
  { id: 'tokoh', nama: 'Tokohnya', tanya: 'Siapa yang membawakan? Mulutnya bergerak mengikuti suara, gratis. Tokoh buatanmu sendiri bisa dipasang di halaman lengkapnya.', kalau: (d) => d.model === 'tokoh', opsi: () => TOKOH, rupa: pt.muka, isi: (d, v) => { if (v !== 'custom' && !NAMA_TOKOH[v]) return 'Pilih satu tokoh.'; d.tokoh = v; return ''; }, nilai: (d) => (d.tokoh === 'custom' ? 'Tokohmu sendiri' : NAMA_TOKOH[d.tokoh] || ''), ada: () => true },
  { id: 'latar', nama: 'Latarnya', tanya: 'Latarnya mau di mana?', kalau: () => pt.butuhLatar(), diam: pt.d().model === 'asli', opsi: () => LATAR, rupa: pt.rupaLatar, isi: (d, v) => { if (!nama(LATAR, v)) return 'Pilih satu latar.'; pt.pilihLatar(v); return ''; }, nilai: () => nama(LATAR, pt.latar()) || 'Punyamu sendiri', ada: () => true },
  { id: 'suara', nama: 'Suaranya', tanya: 'Dibacakan narator AI, atau cukup teks dan musik?', ...pilih('suara', [['teks', 'Teks saja'], ['ai', 'Narator AI']]), nilai: (d) => ({ teks: 'Teks saja', ai: 'Narator AI', rekam: 'Suaramu sendiri' })[d.suara] },
  { ...layar, id: 'bentuk', diam: false, tanya: 'Bentuk layarnya?', ...pilih('bentuk', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk YouTube']]) },
];
// Episode naskah yang sudah ada tapi adegannya belum disusun.
const judulTunggu = (p, e) => `${p.episode.indexOf(e) + 1}. ${e.ideas[e.pilih]?.judul || sebutan(p, e)}`;
const LANJUTAN = () => { const p = ambil(alur.p); return [{ id: 'episode', nama: 'Episode', tanya: 'Episode yang mana?', diam: true, opsi: () => (p?.episode || []).filter((e) => e.naskah && !e.cerita).slice(0, 20).map((e) => [e.id, judulTunggu(p, e)]), isi: (d, v) => { d.e = v; return ''; }, nilai: (d) => { const e = p?.episode.find((x) => x.id === d.e); return e ? judulTunggu(p, e) : ''; }, ada: (d) => !!p?.episode.some((x) => x.id === d.e && !x.cerita) }]; };
const peganganLanjutan = {
  d: () => alur.d, simpan: () => catat(), kira: () => { const p = ambil(alur.p); return kiraVideo(p.durasi, 0, p.gerak || 'gambar', tokohBicara(p)); },
  kurang: () => (ambil(alur.p)?.episode.some((x) => x.id === alur.d.e && !x.cerita) ? null : ['Episode ini sudah disusun. Buka lewat menu Proyek.']),
  mulai: (x) => { const p = ambil(alur.p); x.mulai(p, p.episode.find((y) => y.id === alur.d.e)); },
};
const IKLAN = () => [
  { id: 'foto', nama: 'Foto produk', tanya: `Kirim foto produkmu dulu, paling banyak ${BATAS_PRODUK}. Foto depan yang labelnya jelas paling bagus.`, ...foto((d) => d.foto, 1, BATAS_PRODUK) },
  { id: 'nama', nama: 'Nama produk', tanya: 'Apa nama produknya?', ...tulis('nama', 'Embun Pagi', { maks: 40 }) },
  { id: 'apa', nama: 'Produknya', tanya: 'Produk apa itu?', ...tulis('apa', 'Air minum kemasan', { maks: 60 }) },
  { id: 'unggul', nama: 'Kelebihan', tanya: 'Apa kelebihannya? Tulis yang benar saja, karena timmu tidak akan menambah janji lain.', ...tulis('unggul', 'Dingin lebih lama, tutupnya tidak bocor', { maks: 300 }), lewati: 'Lewati', ada: () => true },
  { id: 'suasana', nama: 'Suasana', tanya: 'Suasananya yang mana?', ...pilih('suasana', SUASANA_IKLAN) },
  { id: 'mau', nama: 'Maunya', tanya: (d) => (d.suasana === 'bebas' ? 'Ceritakan maunya seperti apa.' : 'Ada keinginan khusus? Misalnya kejadian, tempat, atau yang tidak boleh ada.'), beda: true, ...tulis('mau', 'Anak kos kepanasan di atap rumah. Jangan ada kolam renang.', { maks: 1000 }), lewati: (d) => (d.suasana === 'bebas' ? '' : 'Lewati'), ada: (d) => d.suasana !== 'bebas' || !!rapi(d.mau) },
  { id: 'orang', nama: 'Pemeran', tanya: 'Mau ada orangnya? Orangnya rekaan, jadi aman dipakai.', ...pilih('orang', [['ya', 'Ada pemerannya'], ['tidak', 'Produknya saja']]) },
  durasi('lama', 60),
  { id: 'ajakan', nama: 'Ajakan', tanya: 'Di akhir video, penonton diajak apa?', ...tulis('ajakan', 'Pesan di WhatsApp', { maks: 40 }), lewati: 'Lewati', ada: () => true },
  { id: 'slogan', nama: 'Slogan', tanya: 'Apa slogannya?', diam: true, ...tulis('slogan', 'Segarnya sampai sore', { maks: 60 }), lewati: 'Buatkan timku', ada: () => true }, layar,
];
const UCAPAN = (d) => [
  { id: 'jenis', nama: 'Acaranya', tanya: 'Ucapan untuk acara apa?', ...pilih('jenis', PILIHAN_MOMEN) },
  { id: 'acara', nama: 'Nama acara', tanya: 'Acara apa itu?', kalau: () => d.jenis === 'bebas', ...tulis('acara', 'Wisuda', { maks: 40 }) },
  { id: 'untuk', nama: 'Untuk', tanya: 'Videonya untuk siapa?', ...tulis('untuk', 'Kirana', { maks: 40 }) },
  { id: 'angka', nama: 'Yang ke', tanya: 'Yang ke berapa? Tulis angkanya saja.', kalau: () => ['ultah', 'anniv'].includes(d.jenis), ketik: { contoh: '7', maks: 3 }, isi: (x, v) => { const t = rapi(v); if (t && !/^\d{1,3}$/.test(t)) return 'Tulis angkanya saja, misalnya 7.'; x.angka = t; return ''; }, nilai: (x) => x.angka, lewati: 'Lewati', ada: () => true },
  { id: 'dari', nama: 'Dari', tanya: 'Dari siapa?', ...tulis('dari', 'Ayah dan Ibu', { maks: 40 }), lewati: 'Lewati', ada: () => true },
  { id: 'sumber', nama: 'Gambarnya', tanya: 'Gambarnya dari mana?', kalau: () => !d.proyek, ...pilih('sumber', [['foto', 'Foto kami sendiri', 'bingkai'], ['ai', 'Digambar AI', 'tongkat']]) },
  { id: 'foto', nama: 'Foto', tanya: `Kirim ${BATAS_FOTO[0]} sampai ${BATAS_FOTO[1]} foto, urut dari yang pertama muncul. Fotonya tetap di perangkatmu, tidak dikirim ke AI.`, kalau: () => d.sumber === 'foto', ...foto((x) => x.foto, ...BATAS_FOTO) },
  ...d.foto.map((f, i) => ({ id: `ket${i}`, nama: `Foto ${i + 1}`, gambar: f.id, tanya: `Foto ${i + 1} dari ${d.foto.length}: ini tentang apa?`, kalau: () => d.sumber === 'foto', ketik: { contoh: ['Pertama kali kamu bisa naik sepeda', 'Liburan ke Bandung, hujan seharian', 'Kamu tertidur di pangkuan Nenek'][i % 3], maks: 200 }, isi: (x, v) => { if (x.foto[i]) x.foto[i].ket = rapi(v); return ''; }, nilai: (x) => x.foto[i]?.ket || '', lewati: 'Lewati', semua: 'Lewati semua foto', ada: () => true })),
  { id: 'cerita', nama: 'Maunya', tanya: 'Ada cerita atau pesan khusus? Boleh juga yang tidak boleh ada.', beda: true, ...tulis('cerita', 'Dia suka jerapah dan baru bisa naik sepeda. Jangan ada badut.', { maks: 1500 }), lewati: 'Lewati', ada: () => true },
  { id: 'ciri', nama: 'Orangnya', tanya: (x) => `${rapi(x.untuk) || 'Orangnya'} seperti apa? Supaya gambarnya mirip.`, kalau: () => d.sumber !== 'foto', ...tulis('ciri', 'Anak 7 tahun, rambut ikal sebahu, kacamata merah', { maks: 300 }), lewati: 'Lewati', ada: () => true },
  { id: 'bahan', nama: 'Aset sendiri', tanya: 'Ada tempat atau barang yang harus muncul, misalnya toko, rumah, atau mobilnya? Masukkan fotonya supaya dicontoh. Kalau tidak ada, lanjut saja.', bahan: true, kalau: () => d.sumber !== 'foto', isi: () => '', nilai: (x) => ((x.proyek ? ambil(x.proyek)?.bahan : x.bahan) || []).map((b) => b.nama).join(', ') || 'Dikarang timmu', ada: () => true },
  { id: 'nada', nama: 'Nadanya', tanya: 'Nadanya mau bagaimana?', ...pilih('nada', NADA) },
  { id: 'suara', nama: 'Suaranya', tanya: 'Kalimatnya dibacakan narator, atau tampil sebagai teks saja?', ...pilih('suara', [['', 'Dibacakan narator'], ['teks', 'Teks saja']]) },
  { id: 'musik', nama: 'Musik', tanya: 'Musiknya yang mana?', diam: true, opsi: () => opsi([...SUASANA, ['tanpa', 'Tanpa musik']]), isi: (x, v) => { x.musik = v; return ''; }, nilai: (x) => nama([...SUASANA, ['tanpa', 'Tanpa musik']], x.musik ?? (rayaUltah(x) ? 'ultah' : momenOf(x.jenis)[4])) + (x.musik === null && x.cerita && !rayaUltah(x) ? ', boleh berubah ikut cerita' : ''), ada: () => true },
  { ...gaya(), kalau: () => d.sumber !== 'foto' && !d.proyek }, { ...durasi(), kalau: () => d.sumber !== 'foto' && !d.proyek }, { ...layar, kalau: () => !d.proyek },
];
const pisahNama = (v) => String(v).split(/\s*[,;\n]\s*/).map((x) => rapi(x.replace(/^\d+[.)]\s*/, ''))).filter(Boolean);
function ULAS(d) {
  const satu = d.bentuk === 'review', dua = d.bentuk === 'banding', urut = d.bentuk === 'peringkat', n = satu ? 1 : dua ? 2 : urut ? Number(d.jumlah) : Math.max(1, d.benda.filter((b) => rapi(b.nama)).length), sebut = (i) => rapi(d.benda[i].nama) || `nomor ${i + 1}`, l = Array.from({ length: n }, (_, i) => i);
  const benda = (i, k, contoh, maks) => ({ ketik: { contoh, maks }, isi: (x, v) => { x.benda[i][k] = String(v ?? '').trim().slice(0, maks); return ''; }, nilai: (x) => rapi(x.benda[i][k]), ada: (x) => k !== 'nama' || !!rapi(x.benda[i].nama) });
  return [
    { id: 'bentuk', nama: 'Bentuknya', tanya: 'Mau review, membandingkan dua hal, atau peringkat?', ...pilih('bentuk', BENTUK_ULAS) },
    { id: 'topik', nama: 'Topiknya', tanya: urut ? 'Peringkat tentang apa?' : 'Videonya membahas apa?', kalau: () => !satu && !dua, ...tulis('topik', urut ? 'Camilan buat begadang' : 'Mitos atau fakta soal kopi', { maks: 60 }) },
    { id: 'jumlah', nama: 'Jumlahnya', tanya: 'Tiga atau lima terbaik?', kalau: () => urut, ...pilih('jumlah', [['3', 'Tiga'], ['5', 'Lima']]) },
    ...(satu || dua ? l.map((i) => ({ id: `nama${i}`, nama: dua ? (i ? 'Lawannya' : 'Yang pertama') : 'Yang direview', tanya: satu ? 'Apa yang mau direview?' : i ? `${sebut(0)} dilawan dengan apa?` : 'Yang pertama apa?', ...benda(i, 'nama', satu ? 'Tumbler bambu' : i ? 'Mobil' : 'Kereta', 40) }))
      : [{ id: 'daftar', nama: 'Isinya', tanya: urut ? `Sebutkan ${n} isinya, mulai dari nomor satu. Pisahkan dengan koma.` : 'Apa saja yang dibahas? Pisahkan dengan koma.', ketik: { contoh: urut ? 'Kacang rebus, pisang goreng, jagung bakar' : 'Kopi hitam, kopi susu', maks: 240 }, isi: (x, v) => { const m = pisahNama(v); if (urut && m.length !== n) return `Sebutkan tepat ${n}, dipisah koma.`; if (new Set(m.map((y) => y.toLowerCase())).size !== m.length) return 'Namanya tidak boleh sama.'; x.benda.forEach((b, i) => { b.nama = (m[i] || '').slice(0, 40); }); return ''; }, nilai: (x) => x.benda.map((b) => rapi(b.nama)).filter(Boolean).join(', '), ada: (x) => x.benda.slice(0, n).every((b) => rapi(b.nama)) }]),
    ...(satu || dua ? l.flatMap((i) => [{ id: `suka${i}`, nama: `Kelebihan ${sebut(i)}`, tanya: `Apa yang bagus dari ${sebut(i)}? Timmu hanya memakai yang kamu tulis.`, ...benda(i, 'suka', 'Es batunya awet, tidak bocor di tas', 300), lewati: 'Lewati' }, satu ? { id: `kurang${i}`, nama: `Kekurangan ${sebut(i)}`, tanya: `Apa yang kurang dari ${sebut(i)}? Review yang jujur lebih dipercaya.`, ...benda(i, 'kurang', 'Berat, dan tutupnya susah dicuci', 300), lewati: 'Lewati' } : null]).filter(Boolean) : []),
    { id: 'pemenang', nama: 'Pemenangnya', tanya: 'Menurutmu siapa yang menang?', kalau: () => dua, opsi: () => [['1', sebut(0)], ['2', sebut(1)], ['seri', 'Seri'], ['', 'Biar timku yang menilai']], isi: (x, v) => { x.pemenang = v; return ''; }, nilai: (x) => ({ 1: sebut(0), 2: sebut(1), seri: 'Seri' })[x.pemenang] || 'Timmu yang menilai', ada: () => true },
    { id: 'sumber', nama: 'Gambarnya', tanya: 'Gambarnya dari mana?', kalau: () => !d.proyek, ...pilih('sumber', [['foto', 'Foto sendiri', 'bingkai'], ['ai', 'Digambar AI', 'tongkat']]) },
    ...l.map((i) => ({ id: `foto${i}`, nama: `Foto ${sebut(i)}`, tanya: `Kirim foto ${sebut(i)}, paling banyak ${MAKS_FOTO_ULAS}.`, kalau: () => d.sumber === 'foto', ...foto((x) => x.benda[i].foto, 1, MAKS_FOTO_ULAS) })),
    { id: 'mau', nama: 'Maunya', tanya: 'Ada gaya atau arahan khusus?', beda: true, ...tulis('mau', 'Seperti cerita ke teman. Mulai dari kekurangannya dulu.', { maks: 1000 }), lewati: 'Lewati', ada: (x) => x.bentuk !== 'bebas' || !!rapi(x.mau) || !!rapi(x.topik) },
    { ...gaya(), diam: true, kalau: () => d.sumber !== 'foto' && !d.proyek }, { ...durasi(), kalau: () => !d.proyek }, { ...layar, kalau: () => !d.proyek }];
}
const EDUKASI = (d) => [
  { id: 'topik', nama: 'Topiknya', tanya: 'Mau mengajarkan apa? Tulis topik atau pertanyaannya.', ...tulis('topik', 'Kenapa kalau bergadang jadi susah fokus', { min: 3, maks: 100 }) },
  { id: 'bentuk', nama: 'Bentuknya', tanya: 'Dibawakan seperti apa?', ...pilih('bentuk', BENTUK) },
  { id: 'untuk', nama: 'Penontonnya', tanya: 'Untuk siapa?', ...pilih('untuk', UNTUK) },
  { id: 'cara', nama: 'Sumbernya', tanya: 'Faktanya dari mana? Penulis hanya boleh memakai sumber ini, supaya tidak mengarang.', ...pilih('cara', [['wiki', 'Carikan di Wikipedia', 'lup'], ['sendiri', 'Materiku sendiri', 'buku']]) },
  { id: 'artikel', nama: 'Artikelnya', tanya: 'Ini artikel yang kutemukan. Buang yang tidak nyambung.', kalau: () => d.cara === 'wiki', artikel: true, isi: (x) => (x.hasil?.some((y) => y.pilih) ? '' : 'Pilih paling sedikit satu artikel.'), nilai: (x) => (x.hasil || []).filter((y) => y.pilih).map((y) => y.judul).join(', '), ada: (x) => x.dicari === rapi(x.topik) && !!x.hasil?.some((y) => y.pilih) },
  { id: 'materi', nama: 'Materinya', tanya: 'Tempel materinya di sini, paling sedikit beberapa kalimat.', kalau: () => d.cara !== 'wiki', ...tulis('materi', 'Tempel isi buku atau catatanmu', { min: 120, maks: MAKS_MATERI, kurang: 'Terlalu pendek. Tempel paling sedikit beberapa kalimat.' }), nilai: (x) => `${rapi(x.materi).length} huruf`, ada: (x) => rapi(x.materi).length >= 120 },
  { id: 'asal', nama: 'Asal materi', tanya: 'Materinya dari mana? Ini ditulis di akhir video.', kalau: () => d.cara !== 'wiki', ...tulis('dari', 'Buku IPA kelas 5', { maks: 80 }) },
  { id: 'cerita', nama: 'Maunya', tanya: (x) => (x.bentuk === 'bebas' ? 'Ceritakan maunya seperti apa.' : 'Ada keinginan khusus untuk ceritanya?'), beda: true, ...tulis('cerita', 'Sel darah putih yang jadi satpam di badan Bimo', { maks: 1500 }), lewati: (x) => (x.bentuk === 'bebas' ? '' : 'Lewati'), ada: (x) => x.bentuk !== 'bebas' || !!rapi(x.cerita) },
  { ...gaya(), kalau: () => !d.proyek }, { ...durasi(), kalau: () => !d.proyek }, { ...layar, kalau: () => !d.proyek },
];
function PREWED(d) {
  const lama = !!d.untuk, kisah = ['temu', 'kisah'].includes(d.templat), laga = d.templat === 'aksi', [a, b] = d.orang, film = d.hasil !== 'kartun', n = [rapi(a.nama) || 'Orang pertama', rapi(b.nama) || 'orang kedua'], maks = laga ? BATAS_AKSI : BATAS[1];
  const ciri = (i) => ({ id: `ciri${i}`, nama: `Ciri ${n[i]}`, tanya: `${n[i]} seperti apa? Umur, rambut, wajah, kacamata, dan yang khas.`, kalau: () => !lama && !film, ketik: { contoh: i ? 'Akhir 20-an, kacamata bulat, rambut pendek berombak' : 'Akhir 20-an, rambut sebahu dengan poni, tahi lalat di bawah mata', maks: 600 }, isi: (x, v) => { const t = rapi(v); if (t.length < 15) return 'Tulis sedikit lebih lengkap: umur, rambut, dan wajahnya.'; x.orang[i].ciri = t; return ''; }, nilai: (x) => rapi(x.orang[i].ciri), ada: (x) => rapi(x.orang[i].ciri).length >= 15 });
  return [
    { id: 'templat', nama: 'Kisahnya', tanya: 'Kisahnya mau yang mana?', kalau: () => !lama, opsi: () => opsi(TEMPLAT_PW), isi: (x, v) => { peganganPrewed.ganti(v); return ''; }, nilai: (x) => nama(TEMPLAT_PW, x.templat), ada: () => true },
    { id: 'nama', nama: 'Nama kalian', tanya: 'Siapa nama kalian berdua?', kalau: () => !lama, ketik: { contoh: 'Sekar dan Raka', maks: 60 }, isi: (x, v) => { const l = String(v).split(/\s*(?:,|&|\+|\bdan\b|\bsama\b)\s*/i).map(rapi).filter(Boolean); if (l.length !== 2) return 'Tulis dua nama, misalnya Sekar dan Raka.'; if (l[0].toLowerCase() === l[1].toLowerCase()) return 'Namanya sama. Bedakan sedikit supaya tidak tertukar.'; x.orang[0].nama = l[0].slice(0, 24); x.orang[1].nama = l[1].slice(0, 24); return ''; }, nilai: (x) => x.orang.map((o) => rapi(o.nama)).filter(Boolean).join(' dan '), ada: (x) => x.orang.every((o) => rapi(o.nama)) },
    { id: 'jk', nama: 'Siapa siapa', tanya: 'Biar gambarnya tidak tertukar, yang mana?', kalau: () => !lama, opsi: () => [['p', `${n[0]} perempuan, ${n[1]} laki-laki`], ['l', `${n[0]} laki-laki, ${n[1]} perempuan`]], isi: (x, v) => { x.orang[0].jk = v; x.orang[1].jk = v === 'p' ? 'l' : 'p'; return ''; }, nilai: (x) => x.orang.map((o) => `${rapi(o.nama)} ${o.jk === 'p' ? 'perempuan' : 'laki-laki'}`).join(', '), ada: () => true },
    { id: 'hasil', nama: 'Hasilnya', tanya: 'Hasilnya kartun yang mirip kalian, atau seperti film dengan pemeran rekaan?', kalau: () => !lama && !laga, opsi: () => [['kartun', 'Kartun yang mirip kalian'], [kisah ? 'nyata' : 'film', kisah ? 'Seperti foto, pemeran rekaan' : 'Film realistis, pemeran rekaan']], isi: (x, v) => { x.hasil = v; x.rekam = false; return ''; }, nilai: (x) => (x.hasil === 'kartun' ? 'Kartun' : 'Seperti film, pemeran rekaan'), ada: () => true },
    ciri(0), ciri(1),
    { id: 'zaman', nama: 'Kehidupannya', tanya: 'Lewat kehidupan mana saja? Pakai contoh ini, atau tulis tempat dan tahunnya, dipisah koma.', kalau: () => !kisah, opsi: (x) => [['contoh', x.zaman.map((z) => `${z.tempat.split(',')[0]} ${z.tahun}`).join(', ')]], ketik: { contoh: 'Majapahit 1350, Paris 1889, Jakarta 2026', maks: 300 }, isi: (x, v) => { if (v === 'contoh') return ''; const l = pisahNama(v).map((t) => { const m = /(\d{1,4}\s*(?:sm|bc)?)\s*$/i.exec(t); return m && angkaTahun(m[1]) !== null ? { tempat: rapi(t.slice(0, m.index).replace(/\btahun\s*$/i, '')), tahun: rapi(m[1]) } : null; }); if (l.some((z) => !z?.tempat)) return 'Tulis tempat lalu tahunnya, misalnya Paris 1889, Jakarta 2026.'; if (l.length < BATAS[0] || l.length > maks) return `Tulis ${BATAS[0]} sampai ${maks} kehidupan.`; x.zaman = l; return ''; }, nilai: (x) => x.zaman.map((z) => `${z.tempat} ${z.tahun}`).join(', '), ada: (x) => x.zaman.length >= BATAS[0] && x.zaman.length <= maks },
    { id: 'suasana', nama: 'Suasana', tanya: 'Suasananya?', kalau: () => !kisah && !laga, ...pilih('suasana', SUASANA_PW.filter(([v]) => v !== 'sendiri')) },
    { id: 'cerita', nama: 'Kisah kalian', tanya: kisah ? (d.templat === 'temu' ? 'Ceritakan kisah kalian: ketemu di mana, apa yang membuat dekat, dan bagaimana sepakat menikah.' : 'Ceritakan maunya seperti apa.') : 'Ada kenangan atau keinginan khusus yang mau dimasukkan?', beda: true, ...tulis('cerita', 'Kenal di kereta malam ke Solo karena salah duduk', { min: kisah ? 10 : 1, maks: 1500 }), lewati: kisah ? '' : 'Lewati', ada: (x) => !kisah || rapi(x.cerita).length >= 10 },
    { ...durasi(), kalau: () => kisah && !lama }, { id: 'gaun', nama: 'Baju pengantin', tanya: 'Baju pengantinnya?', diam: true, kalau: () => !kisah, ...pilih('gaun', GAUN.filter(([v]) => v !== 'sendiri')) }, { ...layar, kalau: () => !lama },
  ];
}

// ---------- Bukan membuat video baru ----------
export { naskahMenunggu };
const proyekOpsi = (saring) => semua().filter(saring).slice(0, 12).map((p) => [p.id, namaProyek(p), '', p.episode.flatMap((e) => e.cerita?.adegan || []).find((a) => a.foto)?.foto || '', ringkas(p, app.bekerja)]);
export const BARU = [['cerita', 'Cerita', 'lampu'], ['momen', 'Ucapan & momen', 'kado'], ['ulas', 'Review & banding', 'timbangan'], ['edukasi', 'Edukasi & sejarah', 'papan'], ['iklan', 'Iklan produk', 'botol'], ['prewed', 'Prewedding', 'cincin'], ['naskah', 'Naskahku sendiri', 'naskah'], ['ppt', 'Presentasiku', 'layar']];
const KHUSUS = {
  baru: () => [{ id: 'jenis', tanya: 'Mau bikin video apa? Aku tanya satu per satu, kamu tinggal jawab.', opsi: () => BARU, besar: true, isi: (d, v) => { d.jenis = v; return ''; }, nilai: (d) => nama(BARU, d.jenis) }],
  lanjut: () => [{ id: 'proyek', tanya: 'Mau melanjutkan yang mana?', opsi: () => proyekOpsi(() => true), proyek: true, isi: (d, v) => { d.p = v; return ''; }, nilai: (d) => namaProyek(ambil(d.p)) }],
  ubah: (d) => { const p = ambil(d.p), e = p?.episode.find((x) => x.id === d.e); return [
    { id: 'proyek', tanya: 'Video mana yang mau diubah?', opsi: () => proyekOpsi((x) => x.episode.some((y) => y.cerita)), proyek: true, isi: (x, v) => { x.p = v; const l = ambil(v)?.episode.filter((y) => y.cerita) || []; x.e = l.length === 1 ? l[0].id : ''; return ''; }, nilai: (x) => namaProyek(ambil(x.p)) },
    { id: 'episode', tanya: 'Episode yang mana?', kalau: () => !!p && p.episode.filter((x) => x.cerita).length > 1, opsi: () => p.episode.filter((x) => x.cerita).slice(-12).reverse().map((x) => [x.id, sebutan(p, x)]), isi: (x, v) => { x.e = v; return ''; }, nilai: () => (e ? sebutan(p, e) : '') },
    { id: 'apa', tanya: 'Apa yang mau diubah?', opsi: () => (e ? pilihanUbah(p, e) : []), isi: (x, v) => { x.apa = v; return ''; }, nilai: (x) => (e ? pilihanUbah(p, e).find(([v]) => v === x.apa)?.[1] || '' : '') },
    { id: 'nilai', tanya: () => ({ naskah: 'Apa yang mau diubah di ceritanya?', judulvideo: 'Judul barunya apa?' }[d.apa] || 'Jadi yang mana?'), kalau: () => d.apa !== 'sekali', opsi: () => (e ? opsiUbah(d.apa, p, e) : []), ...(['naskah', 'judulvideo'].includes(d.apa) && { ketik: { contoh: d.apa === 'naskah' ? 'Oyen jangan menangis, bikin lebih lucu' : 'Oyen Jadi Berani', maks: 400 } }), isi: (x, v) => { x.ke = rapi(v); return x.ke.length < 2 ? 'Tulis dulu perubahannya.' : ''; }, nilai: (x) => x.ke }]; },
  revisi: () => [{ id: 'catatan', tanya: 'Apa yang mau diubah di ceritanya? Tulis biasa saja.', ketik: { contoh: 'Bikin lebih lucu, dan Oyen jangan menangis', maks: 600 }, isi: (d, v) => { d.catatan = rapi(v); return d.catatan.length < 4 ? 'Tulis sedikit lebih jelas.' : ''; }, nilai: (d) => d.catatan }],
};
const LANGKAH = { cerita: CERITA, iklan: IKLAN, momen: UCAPAN, ulas: ULAS, edukasi: EDUKASI, prewed: PREWED, naskah: NASKAH, ppt: PPT, lanjutan: LANJUTAN };
export const buatVideo = (jenis) => Object.hasOwn(LANGKAH, jenis);
const TEMPLAT = { momen: 'momen', iklan: 'iklan', edukasi: 'edukasi', ulasan: 'ulas', prewedding: 'prewed' };
export const jenisProyek = (p) => TEMPLAT[p?.templat] || 'cerita';

// ---------- Mesinnya ----------
// alur = { id, jenis, di: id langkah | 'cek', p: proyek yang dilanjutkan, versi: versi baru dari template, lewat: [id yang tidak perlu ditanya], d: isian untuk yang bukan membuat video, kembaliKeCek }
const KUNCI = 'jadiin.alur';
let alur = null; try { alur = JSON.parse(sesi.getItem(KUNCI)); } catch {}
const catat = () => { try { if (alur) sesi.setItem(KUNCI, JSON.stringify(alur)); else sesi.removeItem(KUNCI); } catch {} };
export const alurKini = () => alur;
export const batalAlur = () => { alur = null; catat(); };
export const pegangan = (jenis = alur?.jenis) => ({ cerita: app.cerita, iklan: peganganIklan, momen: peganganMomen, ulas: peganganUlas, edukasi: peganganEdukasi, prewed: peganganPrewed, naskah: peganganNaskah, ppt: peganganPpt, lanjutan: peganganLanjutan }[jenis] || { d: () => alur.d, simpan: catat });
const nilai = (f, d) => (typeof f === 'function' ? f(d) : f);
export function langkahnya() { if (!alur) return []; const d = pegangan().d(); return (LANGKAH[alur.jenis] || KHUSUS[alur.jenis])(d).filter((x) => !x.kalau || x.kalau(d)).map((x) => ({ ...x, tanya: nilai(x.tanya, d), lewati: nilai(x.lewati, d) })); }
export const langkahKini = () => langkahnya().find((x) => x.id === alur?.di) || null;
const ditanya = (x) => !x.diam && !alur.lewat.includes(x.id) && (!alur.versi || x.beda);
// Langkah berikutnya: pertanyaan selanjutnya, lalu yang wajib tapi masih kosong, lalu ringkasan.
function maju() {
  const l = langkahnya(), d = pegangan().d(), i = l.findIndex((x) => x.id === alur.di), n = alur.kembaliKeCek ? null : l.slice(i + 1).find(ditanya);
  const kosong = n ? null : l.find((x) => x.ada && !x.ada(d) && !(x.foto && menyalin)); alur.di = (n || kosong)?.id || 'cek'; catat();
}
export function mulaiAlur(jenis, { p = null, awal = {}, d = {} } = {}) {
  alur = { id: buatId(), jenis, di: '', p: p?.id || '', versi: !!p?.templat, lewat: [], d }; const h = pegangan(), x = h.d();
  if (buatVideo(jenis)) { if (h.muat && (x.proyek || x.untuk || '') !== alur.p) { const j = h.muat(p); if (j?.finally) { menyalin = j; j.catch((y) => console.warn(y)).finally(() => { menyalin = null; app.segar(); }); } } const y = h.d(); for (const [k, v] of Object.entries(awal)) { const s = langkahnya().find((z) => z.id === k); if (s && v && !s.isi(y, v)) alur.lewat.push(k); } h.simpan(); }
  else for (const k of Object.keys(awal)) { const s = langkahnya().find((z) => z.id === k); if (s && !s.isi(alur.d, awal[k])) alur.lewat.push(k); }
  maju(); return pertanyaan();
}
// Pesan yang ditulis ke obrolan. Tombolnya digambar dari langkahnya, bukan disimpan.
export function pertanyaan() {
  const s = langkahKini(), l = langkahnya().filter(ditanya);
  return { dari: 'produser', alur: alur.id, langkah: alur.di, teks: s ? s.tanya : `Sudah lengkap. Ini ringkasannya, cek dulu sebelum mulai.`, ...(s?.gambar && { foto: [s.gambar] }), ...(s && l.length > 1 && !alur.kembaliKeCek && l.some((x) => x.id === s.id) && { ke: [l.findIndex((x) => x.id === s.id) + 1, l.length] }) };
}
// Hasil: { salah } atau { label } untuk ditulis sebagai jawaban pengguna. selesai = bukan alur membuat video dan sudah tidak ada pertanyaan.
export function jawab(v, { lewat = false, semua: semuanya = false } = {}) {
  const s = langkahKini(), h = pegangan(), d = h.d(); if (!s) return { salah: 'Pertanyaannya sudah lewat.' };
  if (!lewat && s.ketik && !s.opsi && !String(v).trim()) return { salah: 'Tulis dulu jawabannya.' };
  const salah = s.isi(d, lewat ? '' : v); if (salah) return { salah };
  h.simpan(); const ids = s.foto?.ids(d), label = semuanya ? s.semua : lewat ? s.lewati : s.nilai(h.d()) || 'Lanjut';
  if (semuanya) alur.lewat.push(...langkahnya().filter((x) => x.semua).map((x) => x.id));
  maju();
  return { label, ...(ids?.length && { foto: ids }), selesai: !buatVideo(alur.jenis) && alur.di === 'cek' };
}
export function ubahLangkah(id) { alur.di = id; alur.kembaliKeCek = true; catat(); return pertanyaan(); }
export const bisaKembali = () => { const l = langkahnya().filter(ditanya), i = l.findIndex((x) => x.id === alur?.di); return !!alur && (alur.di === 'cek' ? l.length > 0 : i > 0); };
export function kembali() { const l = langkahnya().filter(ditanya), i = alur.di === 'cek' ? l.length : l.findIndex((x) => x.id === alur.di); alur.di = l[i - 1].id; catat(); return pertanyaan(); }
export const ringkasan = () => { const d = pegangan().d(); return langkahnya().map((x) => [x.id, x.nama, x.nilai(d)]).filter(([, n, v]) => n && v); };
export const alamatFormulir = () => { const d = pegangan().d(); return alur.jenis === 'lanjutan' ? `#/p/${alur.p}/${d.e}` : alur.jenis === 'cerita' ? '#/' : `#/${alur.jenis}${d.proyek || d.untuk ? `/${d.proyek || d.untuk}` : ''}`; };
// Membuat proyeknya lewat formulirnya sendiri. Hasil: { p, e } atau { salah }.
export async function jadikan() {
  await menyalin; const h = pegangan(), pesan = { textContent: '' }, k = h.kurang(); let hasil = null; if (k) return { salah: k[0] };
  await h.mulai({ mulai: (p, e) => { hasil = { p, e }; }, ulang() {} }, pesan);
  if (!hasil) return { salah: pesan.textContent || h.galat?.() || 'Belum bisa dimulai. Coba lagi.' };
  batalAlur(); return hasil;
}

// ---------- Tanpa AI: "bikin video ..." ----------
// Menambah kata: tambahkan contohnya di tes/t52.js.
const ACARA_KATA = [['ultah', /\b(ulang tahun|ultah|birthday)\b/], ['anniv', /\b(anniv|anniversary|ulang tahun pernikahan)\b/], ['lebaran', /\b(lebaran|idul ?fitri|hari raya)\b/], ['imlek', /\bimlek\b/], ['tahunbaru', /\btahun baru\b/], ['natal', /\bnatal\b/]];
const tebakGaya = (q) => GAYA.find(([v, n]) => q.includes(n.toLowerCase()) || (v.length > 3 || v === '3d') && new RegExp(`\\b${v}\\b`).test(q))?.[0];
// "aku punya naskah, jadiin kartun 45 detik": pengguna sudah punya naskahnya. "Bikin naskah tentang kucing" bukan, karena itu minta dituliskan.
const NASKAHNYA = '(?:naskah|skrip|script|skenario|dokumen|file (?:word|pdf|docx?))(?:ku|nya)?', PUNYA = new RegExp(`\\b(?:punya|siapin|siapkan)\\s+(?:[a-z]+\\s+){0,2}${NASKAHNYA}\\b|\\bdari\\s+${NASKAHNYA}\\b|\\b(?:upload|unggah|masukin|masukkan|kirim|pakai|pake)\\s+(?:[a-z]+\\s+)?${NASKAHNYA}\\b|\\b(?:jadiin|jadikan|ubah|buat|bikin)\\s+${NASKAHNYA}\\s+(?:[a-z]+\\s+){0,3}(?:jadi\\s+)?(?:video|film|kartun|animasi)\\b`);
// Tulisan jenis lain hanya dianggap naskah kalau ia memang mau dijadikan video, atau sudah ada di Word atau PDF.
const TULISAN = /\b(?:punya|ada|dari)\s+(?:[a-z]+\s+){0,2}(?:tulisan|cerpen|novel|artikel|makalah)(?:ku|nya)?\b/, DIFILE = /\b(?:udah|sudah|punya|ada)\b.*\b(?:di|dalam|bentuk|format)\s+(?:file\s+)?(?:ms\s+|google\s+)?(?:word|docs?|docx|pdf)\b/, JADIVIDEO = /\b(?:video|konten|film|animasi|kartun|jadiin|jadikan)\b/;
export const punyaNaskah = (teks) => { const q = rapi(teks).toLowerCase(); return (PUNYA.test(q) || DIFILE.test(q) || TULISAN.test(q) && JADIVIDEO.test(q)) && !/^(berapa|kenapa|mengapa|gimana|bagaimana|apa|kapan|di ?mana|siapa)\b/.test(q); };
// Pilihan yang sudah disebut di kalimatnya, supaya tidak ditanyakan lagi. Sisanya yang berarti jadi "Maunya". Menambah kata: tambahkan contohnya di tes/t65.js.
export function maunyaNaskah(teks) {
  const t = rapi(teks), q = t.toLowerCase(), menit = /\b(1|satu|se)\s*menit\b/.test(q) ? '60' : '', detik = /\b(\d{2})\s*(?:detik|dtk)\b/.exec(q)?.[1] || menit, g = tebakGaya(q);
  const hasil = { ...(/\b(persis|apa adanya|(jangan|tanpa|tidak|nggak|gak)\s+(di)?(ubah|ganti|ringkas|potong)\w*)\b/.test(q) ? { persis: 'ya' } : /\b(ringkas\w*|diringkas|singkat\w*|padat\w*|dipadatkan|pendekin|dipendekkan)\b/.test(q) ? { persis: 'ringkas' } : {}), ...(g && { gaya: g }), ...(/\bfull\s*video\b|\b(semua|semuanya|penuh)\s+(jadi\s+)?video\b/.test(q) ? { gerak: 'video' } : /\bsemi(\s*video)?\b/.test(q) ? { gerak: 'semi' } : /\bgambar\s*(bergerak|bercerita|saja|aja|doang)\b|\bbergambar\b/.test(q) ? { gerak: 'gambar' } : {}), ...(detik && durasiSah(detik) && { durasi: detik }), ...(/\bnarator\s+(saja|aja|doang)\b/.test(q) ? { bicara: 'narator' } : /\btokoh\w*\s+(ikut\s+)?(bicara|ngomong)\b/.test(q) ? { bicara: 'tokoh' } : {}), ...(/\b(mendatar|landscape|horizontal|youtube(?!\s*short)|16:9)\b/.test(q) && { layar: 'datar' }) };
  const sisa = (x) => x.toLowerCase().replace(new RegExp(NASKAHNYA, 'g'), ' ').replace(/\b(boneka 3d|tanah liat|buku dongeng|film lukisan|seperti foto|kartun cerah|kartun|anime|komik|pixel|3d|full|semi|video\w*|gambar (bergerak|bercerita|saja|aja|doang)|bergambar|persis|apa adanya|(jangan|tanpa) (di)?(ubah|ganti|ringkas|potong)\w*|boleh|di?ringkas|narator (saja|aja|doang)|tokohnya (ikut )?(bicara|ngomong)|\d+|satu|detik|dtk|menit|mendatar|landscape|youtube|tegak|tiktok|reels|shorts?)\b/g, ' ').replace(/\b(tolong|coba|bro|bang|kak|min|aku|gue|gw|saya|ku|mau|pengen|ingin|bisa|ini|itu|nih|dong|ya|deh|sih|udah|sudah|punya|ada|sendiri|upload|unggah|masukin|masukkan|kirim|pakai|pake|bikin\w*|buat\w*|jadi\w*|ubah|dari|yang|dan|sama|lalu|terus|tiap|per|episode\w*|pecah\w*|bagi|adegan\w*|gaya\w*|suara\w*|kira-kira|sekitar|film|animasi|cerita\w*|word|pdf|docx?|file|untuk|buat|ke|di|lama\w*|panjang\w*|kata\w*|dengan|pakai)\b/g, ' ').split(/[^\p{L}]+/u).filter((y) => y.length > 2).length;
  const mau = t.split(/\s*[,;\n]+\s*|(?<=[.!])\s+/).filter((x) => sisa(x) >= 2 && !DIFILE.test(x.toLowerCase()) && !TULISAN.test(x.toLowerCase()) && !/\b(?:enaknya|diapain|diapakan|gimana|bagaimana)\b/i.test(x)).join(', '); // per potongan kalimat: "kartun 45 detik, latarnya desa di gunung" → "Latarnya desa di gunung"
  return { ...hasil, ...(mau && { mau: (mau.charAt(0).toUpperCase() + mau.slice(1)).slice(0, 500) }) };
}
// "ppt-ku jadiin video, dibawakan kapibara, latarnya sawah": pengguna punya presentasinya. Menambah kata: tambahkan contohnya di tes/t68.js.
const PRESENTASI = /\b(ppt|pptx|power ?point|presentasi(?:ku|nya)?|slide(?:ku|nya|s)?|pitch ?deck|canva|google slides?)\b/;
export const punyaPpt = (teks) => { const q = rapi(teks).toLowerCase(); return PRESENTASI.test(q) && /\b(video|jadiin|jadikan|ubah|masukin|masukkan|upload|unggah|punya|pakai|pake|kirim|bikinin|animasi)\b/.test(q) && !/^(berapa|kenapa|mengapa|gimana|bagaimana|apa|kapan|di ?mana|siapa)\b/.test(q) && !/\?$/.test(q) && !/\b(bikin|buat|buatin|buatkan)\w*\s+(ppt|power ?point|presentasi|slide)\b(?!.*\bvideo\b)/.test(q); };
const SEBUT_LATAR = [['kotagunung', /kota\s+(?:di\s+)?(?:pe)?gunung\w*|pegunungan kota/], ['gunung', /gunung|pegunungan/], ['kota', /kota|gedung/], ['pantai', /pantai|laut|senja/], ['sawah', /sawah|desa/], ['awan', /langit|awan/], ['angkasa', /angkasa|luar angkasa|galaksi|bintang/], ['kelas', /kelas|papan tulis|sekolah/], ['studio', /studio|panggung/], ['gelombang', /gelombang|abstrak/]], SEBUT_TOKOH = [['buguru', /\b(bu|ibu) guru\b|guru (perempuan|wanita|berhijab)|hijab/], ['burunghantu', /burung hantu/], ['kapibara', /kapibara|capybara|kapybara/], ['wisuda', /wisuda\w*|sarjana/], ['tukang', /tukang|kuli|pekerja/], ['robot-biru', /robot biru/], ['robot-hijau', /robot hijau/], ['robot-oranye', /robot/], ['guru', /guru|dosen/]];
export function maunyaPpt(teks) {
  const q = rapi(teks).toLowerCase(), tk = SEBUT_TOKOH.find(([, r]) => r.test(q))?.[0] || TOKOH.find(([v]) => !v.startsWith('robot') && new RegExp(`\\b${v}\\b`).test(q))?.[0], lt = /\b(latar\w*|background|backgroundnya|di|suasana)\b/.test(q) && SEBUT_LATAR.find(([, r]) => new RegExp(`\\b(?:latar\\w*|background\\w*|di|suasana)\\s+(?:[a-z]+\\s+){0,2}?(?:${r.source})`).test(q))?.[0];
  return { ...(tk || /\b(tokoh|karakter|dibawain|dibawakan|pembawa acara|presenter)\b/.test(q) ? { model: 'tokoh' } : lt ? { model: 'latar' } : /\b(apa adanya|slide asli\w*|jangan (di)?(ubah|ganti))\b/.test(q) ? { model: 'asli' } : {}), ...(tk && { tokoh: tk }), ...(lt && { latar: lt }), ...(/\b(tanpa (suara|narator)|teks (saja|aja|doang))\b/.test(q) ? { suara: 'teks' } : /\b(narator|dibacain|dibacakan|suara (ai|narator)|pakai suara|pake suara)\b/.test(q) ? { suara: 'ai' } : {}), ...(/\b(mendatar|landscape|horizontal|youtube(?!\s*short)|16:9)\b/.test(q) ? { bentuk: 'datar' } : {}) };
}
export function tebakBaru(teks) {
  const t = rapi(teks), q = t.toLowerCase(); if (punyaPpt(t)) return { jenis: 'ppt', awal: maunyaPpt(t) }; if (punyaNaskah(t)) return { jenis: 'naskah', awal: maunyaNaskah(t) }; if (/\?$/.test(t) || !/^(tolong |coba |bro,? |aku |gue |gw |saya |mau |pengen |ingin |bisa )*(bikin|bikinin|buat|buatin|buatkan|bikinkan)\b/.test(q)) return null;
  const isi = rapi(t.replace(/^.*?\b(bikin|bikinin|buat|buatin|buatkan|bikinkan)(kan|in)?\b\s*/i, '').replace(/^(aku |gue |saya |dong |sebuah |satu |1 )+/i, '')), detik = /\b(\d{2})\s*(detik|dtk|s)\b/i.exec(isi)?.[1], lama = detik && durasiSah(detik) ? { durasi: detik } : {};
  if (/\b(iklan|promosi|jualan)\b/.test(q)) { const n = rapi(isi.replace(/\b(video|iklan|promosi|jualan|untuk|buat|produk|\d{2}\s*(detik|dtk))\b/gi, ' ')); return { jenis: 'iklan', awal: { ...(n.length > 2 && n.length <= 40 && /^[A-Z]/.test(n) && { nama: n }), ...lama } }; }
  if (/\b(prewed|prewedding|pra-?nikah)\b/.test(q)) return { jenis: 'prewed', awal: {} };
  const acara = ACARA_KATA.toReversed().find(([, r]) => r.test(q)); if (acara || /\b(ucapan|selamat)\b/.test(q)) { const u = /\buntuk\s+([\p{L}][\p{L} ]{1,30})$/iu.exec(isi.replace(/,.*$/, ''))?.[1]; return { jenis: 'momen', awal: { ...(acara && { jenis: acara[0] }), ...(u && { untuk: rapi(u) }) } }; }
  if (/\b(review|ulasan|bandingkan|perbandingan|versus|vs|peringkat)\b/.test(q)) return { jenis: 'ulas', awal: { ...(/\b(vs|versus|bandingkan|perbandingan)\b/.test(q) ? { bentuk: 'banding' } : /peringkat/.test(q) ? { bentuk: 'peringkat' } : { bentuk: 'review' }), ...lama } };
  if (/\b(edukasi|sejarah|penjelasan|belajar)\b/.test(q)) { const n = rapi(isi.replace(/^(video )?(edukasi|penjelasan|belajar)?\s*(tentang|soal|mengenai)?\s*/i, '').replace(/,?\s*\d{2}\s*(detik|dtk)\b.*$/i, '')); return { jenis: 'edukasi', awal: { ...(n.length > 3 && { topik: n }), ...(/sejarah/.test(q) && { bentuk: 'sejarah' }), ...lama } }; }
  if (!/\b(video|cerita|film|kartun|animasi)\b/.test(q)) return null;
  const g = tebakGaya(q), ide = rapi(isi.replace(/^(video|cerita|film|animasi)\s*(pendek|anak)?\s*(baru)?\s*(tentang|soal|mengenai)?\s*/i, '').replace(/,?\s*\b\d{2}\s*(detik|dtk)\b/i, '').replace(/,\s*(gaya\s+)?(kartun|anime|boneka 3d|3d|komik|pixel|tanah liat|buku dongeng|film lukisan)[\p{L} ]*$/iu, '').replace(/^[\s,]+|[\s,]+$/g, ''));
  return { jenis: 'cerita', awal: { ...(ide.length >= 5 && { ide: ide.charAt(0).toUpperCase() + ide.slice(1) }), ...(g && { gaya: g }), ...lama } };
}
