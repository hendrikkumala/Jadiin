// Perintah lewat chat Produser. AI (atau pembaca kata di bawah) hanya mengusulkan; yang dijalankan hanya yang ada di daftar ini, setelah pengguna mengetuk "Jalankan".
// Aturan pemilik (1 Januari 2027): perubahannya ditunjukkan dulu, yang memakai biaya menyebut biayanya, dan menghapus tidak pernah bisa lewat chat.
import { ambil, simpan, tim } from './simpan.js';
import { SUASANA } from './musik.js';
import { GAYA_TEKS, WARNA_TEKS, UKURAN_TEKS, LETAK_TEKS } from './gayateks.js';
import { FILTER } from './filmiklan.js';
import { punyaKamera } from './kamera.js';
import { prewed, aksi } from './zaman.js';
import { iklan } from './iklan.js';
import { duaSisi } from './ulas.js';
import { KATEGORI } from './provider.js';
import { sebutan, namaProyek, nomor } from './status.js';

let app = null; // { bekerja, siapkanFilm, rancanganFilm, videoJadi, revisi, sekali, alur }
export const pasangPerintah = (x) => { app = x; };

const NYALA = [[true, 'Nyala'], [false, 'Mati']], rapi = (t, maks = 300) => String(t ?? '').replace(/<<<|>>>/g, '').replace(/\s+/g, ' ').trim().slice(0, maks);
// Salinan episode dengan pengaturan filmnya. Mengusulkan tidak boleh mengubah data: yang belum sampai tahap Video baru dapat pengaturan saat perintahnya dijalankan.
const intip = (p, e) => (e.film ? e : { ...e, film: app.rancanganFilm(p, e) });
// Satu pengaturan film: bawaannya tidak disimpan kalau memang begitu cara tab Video menyimpannya.
const film = (kunci, bawaan, buang = false) => ({ baca: (p, e) => e.film[kunci] ?? bawaan, isi: (p, e, v) => { if (buang && v === bawaan) delete e.film[kunci]; else e.film[kunci] = v; } });
const tulisannya = (e) => (prewed(e) ? 'Prewedding punya gaya tulisannya sendiri.' : '');
const otomatisLetak = (e) => !!iklan(e) || e.cerita.adegan.some(duaSisi); // letaknya berganti sendiri per adegan
// kode: { nama, opsi(p, e) = [[nilai, nama]], tolak(p, e) = alasan kalau tidak berlaku di jenis video itu, baca, isi }
const ATUR = {
  musik: { nama: 'Musik', opsi: (p, e) => [...SUASANA, ['tanpa', 'Tanpa musik'], ...(e?.film?.lagu ? [['sendiri', 'Lagumu sendiri']] : [])], ...film('musik', 'santai') },
  kerasmusik: { nama: 'Keras musik', opsi: () => [[1, 'Pelan'], [2, 'Sedang'], [3, 'Keras']], ...film('kerasMusik', 2) },
  teks: { nama: 'Teks di video', opsi: () => NYALA, ...film('teks', true) },
  judul: { nama: 'Judul di awal', opsi: () => NYALA, tolak: (p, e) => (prewed(e) || iklan(e) ? 'Jenis video ini tidak memakai judul di awal.' : ''), ...film('judul', true) },
  gayateks: { nama: 'Gaya teks', opsi: () => GAYA_TEKS, tolak: (p, e) => tulisannya(e), ...film('gayaTeks', 'tebal') },
  warnateks: { nama: 'Warna teks', opsi: () => WARNA_TEKS, tolak: (p, e) => tulisannya(e), ...film('warnaTeks', 'kuning') },
  ukuranteks: { nama: 'Ukuran teks', opsi: () => UKURAN_TEKS, tolak: (p, e) => (aksi(e) ? '' : tulisannya(e)), ...film('besarTeks', '', true) },
  letakteks: { nama: 'Letak teks', opsi: (p, e) => (e && otomatisLetak(e) ? [['', 'Otomatis'], ...LETAK_TEKS] : [['', 'Bawah'], ...LETAK_TEKS.slice(1)]), tolak: (p, e) => tulisannya(e), ...film('letakTeks', '', true), baca: (p, e) => (e.film.letakTeks === 'bawah' && !otomatisLetak(e) ? '' : e.film.letakTeks ?? '') },
  efek: { nama: 'Efek', opsi: () => [['otomatis', 'Otomatis'], ['tanpa', 'Tanpa efek']], tolak: (p, e) => (aksi(e) ? 'Aksi romantis memakai efeknya sendiri.' : ''), ...film('efek', 'tanpa') },
  kamera: { nama: 'Gerak kamera', opsi: () => [['otomatis', 'Otomatis'], ['tanpa', 'Tenang']], tolak: (p, e) => (punyaKamera(p, e) ? '' : 'Kamera di jenis video ini selalu tenang, supaya wajah dan labelnya tidak berubah.'), ...film('kamera', 'tanpa') },
  layar: { nama: 'Bentuk layar', opsi: () => [['', 'Tegak'], ['datar', 'Mendatar']], ...film('bentuk', '') },
  filter: { nama: 'Filter film', opsi: () => FILTER, tolak: (p, e) => (iklan(e) || p.gaya === 'nyata' ? '' : 'Filter film hanya ada di Iklan produk dan gaya seperti asli.'), ...film('filter', 'tanpa') },
  judulvideo: { nama: 'Judul video', bebas: 60, tolak: (p, e) => (prewed(e) ? 'Judul Prewedding mengikuti nama kalian.' : ''), baca: (p, e) => e.cerita.judul, isi: (p, e, v) => { e.cerita.judul = v; } },
};
// Yang membuka layar atau memanggil tim. Tidak ada yang menghapus.
const KERJA = { naskah: 'Ubah naskah', sekali: 'Kerjakan sampai jadi', episodebaru: 'Episode baru', proyekbaru: 'Video cerita baru', iklanbaru: 'Iklan baru', ucapanbaru: 'Video ucapan baru', reviewbaru: 'Review baru', edukasibaru: 'Video edukasi baru', preweddingbaru: 'Prewedding baru', naskahbaru: 'Video dari naskahmu', presentasibaru: 'Video dari presentasimu', namaproyek: 'Nama proyek' };
// Video baru dibuat lewat tanya jawab di chat (js/pandu.js): [jenisnya, pertanyaan yang sudah terjawab oleh "ke"].
const ALUR = { proyekbaru: ['cerita', 'ide'], iklanbaru: ['iklan', 'nama'], ucapanbaru: ['momen', 'untuk'], reviewbaru: ['ulas', 'nama0'], edukasibaru: ['edukasi', 'topik'], preweddingbaru: ['prewed', 'nama'], naskahbaru: ['naskah', 'mau'], presentasibaru: ['ppt', 'mau'] };
// Untuk "Ubah video" di chat: yang berlaku di episode itu, lalu pilihannya.
export const pilihanUbah = (p, e) => { const x = intip(p, e); return [['naskah', 'Ceritanya'], ...Object.entries(ATUR).filter(([, a]) => !a.tolak?.(p, x)).map(([k, a]) => [k, a.nama]), ['sekali', KERJA.sekali]]; };
export const opsiUbah = (k, p, e) => (Object.hasOwn(ATUR, k) && ATUR[k].opsi ? ATUR[k].opsi(p, intip(p, e)).map(([, n]) => [n, n]) : []);
export const KODE = [...Object.keys(ATUR), ...Object.keys(KERJA)];

// Kata yang dipakai orang, selain nama pilihannya sendiri.
const LAIN = { mati: false, matikan: false, off: false, tidak: false, hilang: false, hilangkan: false, false: false, nyala: true, nyalakan: true, on: true, ya: true, true: true, landscape: 'datar', horizontal: 'datar', portrait: '', vertikal: '', normal: '', stabilo: 'sorot', pink: 'merah', tenang: 'tanpa', kosong: 'tanpa', none: 'tanpa' };
function cariNilai(opsi, ke) {
  const k = rapi(ke).toLowerCase(), ada = opsi.find(([v, n]) => (v !== '' && String(v).toLowerCase() === k) || n.toLowerCase() === k) || opsi.find(([, n]) => k.length > 2 && (n.toLowerCase().startsWith(k) || k.startsWith(n.toLowerCase())));
  if (ada) return ada;
  if (Object.hasOwn(LAIN, k)) { const v = LAIN[k], x = opsi.find(([y]) => y === v) || (v === false ? opsi.find(([y]) => y === 'tanpa') : v === true ? opsi.find(([y]) => y === 'otomatis') : null); if (x) return x; }
  const l = sebutPilihan(opsi, k); return l.length === 1 ? l[0] : undefined;
}
const namaNilai = (a, p, e, v) => (a.bebas ? `"${v}"` : a.opsi(p, e).find(([x]) => x === v)?.[1] || (typeof v === 'number' ? 'Custom' : 'Pilihanmu sendiri'));

// ---------- Memeriksa usulan ----------
// l = [{ kode: 'P1' | 'P1E2' | '', ubah, ke }]. Hasil: siap = yang bisa dijalankan, tolak = alasan untuk yang lain.
// konteks = episode yang terakhir dibuka, dipakai kalau AI lupa menulis kodenya.
export function periksa(l, urut, konteks) {
  const siap = [], tolak = [];
  for (const x of (Array.isArray(l) ? l : []).slice(0, 5)) {
    const ubah = String(x?.ubah || '').trim().toLowerCase(), m = /^P(\d+)(?:E(\d+))?$/.exec(String(x?.kode || '').trim().toUpperCase()), lupa = !m && !String(x?.kode || '').trim(), p = m ? urut[m[1] - 1] : lupa ? urut.find((y) => y.id === konteks?.p) || urut[0] : null, e = !p ? null : m ? (m[2] ? p.episode[m[2] - 1] : null) : p.episode.find((y) => y.id === konteks?.e) || p.episode.at(-1), ke = rapi(x?.ke);
    const r = satu(ubah, p, e, ke, !!(m && m[2])); if (typeof r === 'string') { if (r && !tolak.includes(r)) tolak.push(r); } else if (!siap.some((y) => y.ubah === r.ubah && y.p === r.p && String(y.e) === String(r.e))) siap.push(r);
  }
  return { siap, tolak };
}
function satu(ubah, p, e, ke, sebutEpisode) {
  if (Object.hasOwn(ALUR, ubah)) return { ubah, ke, judul: KERJA[ubah], teks: `${ke.length > 2 ? `"${ke}". ` : ''}Aku tanya sisanya satu per satu di sini. Belum ada biaya sampai kamu ketuk Mulai.`, e: [] };
  if (!p) return 'Proyeknya tidak ketemu. Sebut nama proyeknya.';
  if (sebutEpisode && !e) return `Episode itu tidak ada di ${namaProyek(p)}.`;
  if (ubah === 'namaproyek') { const baru = ke.slice(0, 60); return !baru ? 'Sebutkan nama barunya.' : baru === namaProyek(p) ? 'Nama proyeknya memang sudah itu.' : { ubah, p: p.id, e: [], ke: baru, judul: KERJA[ubah], teks: `"${namaProyek(p)}" jadi "${baru}".` }; }
  if (ubah === 'episodebaru') return p.templat ? { ubah, p: p.id, e: [], ke: '', judul: `${KERJA[ubah]}, ${namaProyek(p)}`, teks: 'Versi baru dari proyek ini. Belum ada biaya sampai kamu ketuk Mulai.' } : { ubah, p: p.id, e: [], ke, judul: `${KERJA[ubah]}, ${namaProyek(p)}`, teks: `${ke ? `"${ke}". ` : ''}Tokoh dan suaranya tetap sama. Belum ada biaya sampai kamu ketuk Mulai.` };
  if (ubah === 'naskah' || ubah === 'sekali') {
    e ||= p.episode.at(-1); if (!e?.cerita) return 'Ceritanya belum ditulis, jadi belum bisa dikerjakan lewat sini.';
    const di = tempat(p, [e]);
    if (ubah === 'sekali') return app.videoJadi(p, e) ? 'Videonya sudah jadi.' : { ubah, p: p.id, e: [e.id], ke: '', judul: `${KERJA[ubah]}, ${di}`, teks: 'Perkiraan dan batas biayanya ditunjukkan dulu sebelum mulai.' };
    if (ke.length < 4) return 'Sebutkan apa yang mau diubah di naskahnya.';
    const m = tim().pilih.penulis, gambar = e.cerita.adegan.some((a) => a.foto), klip = e.cerita.adegan.some((a) => a.video);
    return { ubah, p: p.id, e: [e.id], ke, judul: `${KERJA[ubah]}, ${di}`, teks: `"${ke}". Ditulis ulang oleh ${m.nama}, ${m.kat === 0 ? 'gratis' : m.harga || KATEGORI[m.kat][0].toLowerCase()}.${gambar || klip ? ` ${klip ? 'Gambar dan video AI' : 'Gambar'} di adegan yang berubah harus dibuat lagi${klip ? ', dan itu memakai biaya' : ''}.` : ''}${e.setuju ? ' Naskahnya perlu kamu setujui lagi.' : ''}` };
  }
  const a = Object.hasOwn(ATUR, ubah) ? ATUR[ubah] : null; if (!a) return 'Yang itu belum bisa kuubah dari sini.';
  const semua = (e ? [e] : p.episode).filter((x) => x.cerita).map((x) => intip(p, x)), l = semua.filter((x) => !a.tolak?.(p, x));
  if (!semua.length) return 'Ceritanya belum ditulis, jadi belum ada yang bisa diatur.';
  if (!l.length) return a.tolak(p, semua[0]);
  let nilai, nama;
  if (a.bebas) { nilai = ke.slice(0, a.bebas); if (!nilai) return `Sebutkan ${a.nama.toLowerCase()} yang baru.`; nama = `"${nilai}"`; } else {
    const o = cariNilai(a.opsi(p, l[0]), ke); if (!o) return `Pilihan ${a.nama.toLowerCase()}: ${a.opsi(p, l[0]).map(([, n]) => n).join(', ')}.`; [nilai, nama] = o;
  }
  const bisa = l.filter((x) => a.bebas || a.opsi(p, x).some(([v]) => v === nilai)), beda = bisa.filter((x) => a.baca(p, x) !== nilai); if (!beda.length) return `${a.nama} memang sudah ${nama}.`;
  return { ubah, p: p.id, e: beda.map((x) => x.id), ke: nilai, judul: `${a.nama}, ${tempat(p, beda)}`, teks: beda.length === 1 ? `${namaNilai(a, p, beda[0], a.baca(p, beda[0]))} jadi ${nama}.` : `Jadi ${nama} di ${beda.length} episode.`, ulang: beda.some((x) => x.videoOk) };
}
const tempat = (p, l) => (l.length > 1 ? `${namaProyek(p)}, ${l.length} episode` : p.episode.length > 1 ? `${namaProyek(p)}, ${sebutan(p, p.episode.find((e) => e.id === l[0].id))}` : namaProyek(p));

// ---------- Menjalankan ----------
export const pengaturan = (c) => Object.hasOwn(ATUR, c.ubah) || c.ubah === 'namaproyek'; // gratis, langsung, dan bisa dibatalkan
const milik = (c) => { const p = ambil(c.p); return [p, p ? c.e.map((id) => p.episode.find((x) => x.id === id)).filter(Boolean) : []]; };
// Hasil: kalimat untuk pengguna kalau gagal, kosong kalau berhasil.
export function jalankan(c) {
  if (Object.hasOwn(ALUR, c.ubah)) { const [jenis, k] = ALUR[c.ubah]; app.alur(jenis, { awal: c.ke.length > 2 ? { [k]: c.ke } : {} }); return ''; }
  const [p, l] = milik(c); if (!p || c.e.length && !l.length) return 'Proyek atau episodenya sudah tidak ada.';
  if (c.ubah === 'episodebaru') { app.alur('lanjut', { awal: { proyek: p.id }, ide: c.ke }); return ''; }
  if (l.some((e) => app.bekerja(e.id))) return 'Timnya sedang bekerja di episode itu. Tunggu selesai, lalu coba lagi.';
  if (c.ubah === 'naskah') { app.revisi(p, l[0], c.ke); return ''; }
  if (c.ubah === 'sekali') { app.sekali(p, l[0]); return ''; }
  if (c.ubah === 'namaproyek') { c.lama = { nama: p.nama }; p.nama = c.ke; } else {
    const a = ATUR[c.ubah]; c.lama = {};
    for (const e of l) { if (!e.cerita) continue; app.siapkanFilm(p, e); c.lama[e.id] = a.baca(p, e); a.isi(p, e, c.ke); }
  }
  if (!simpan(p)) { kembalikan(c, p, l); return 'Penyimpanan perangkat penuh, jadi belum berubah.'; }
  c.sudah = true; return '';
}
function kembalikan(c, p, l) { if (c.ubah === 'namaproyek') p.nama = c.lama.nama; else for (const e of l) if (Object.hasOwn(c.lama, e.id)) ATUR[c.ubah].isi(p, e, c.lama[e.id]); }
export function batalkan(c) {
  const [p, l] = milik(c); if (!p || !c.lama) return 'Proyek atau episodenya sudah tidak ada.';
  if (c.ubah === 'namaproyek' ? p.nama !== c.ke : l.some((e) => e.film && ATUR[c.ubah].baca(p, e) !== c.ke)) return 'Sudah diubah lagi setelah itu, jadi tidak kukembalikan.';
  if (l.some((e) => app.bekerja(e.id))) return 'Timnya sedang bekerja di episode itu. Tunggu selesai, lalu coba lagi.';
  kembalikan(c, p, l); simpan(p); c.sudah = false; delete c.lama; return '';
}

// ---------- Untuk AI ----------
export const daftarPerintah = () => `${Object.entries(ATUR).map(([k, a]) => `"${k}" (${a.nama.toLowerCase()}): ${a.bebas ? 'tulisan barunya' : a.opsi().map(([, n]) => n).join(', ')}`).join('; ')}; "naskah": catatan untuk memperbaiki cerita yang sudah ada; "sekali": kerjakan semua tahap sampai video jadi, "ke" kosong; "namaproyek": nama barunya; untuk video BARU, "kode" kosong: "proyekbaru" (cerita) ide videonya, "iklanbaru" nama produknya, "ucapanbaru" untuk siapa, "reviewbaru" yang direview, "edukasibaru" topiknya, "preweddingbaru" nama pasangannya, "naskahbaru" gaya atau maunya, dipakai kalau pengguna SUDAH punya naskah sendiri dan mau dijadikan video, "presentasibaru" tokoh, latar, atau maunya, dipakai kalau pengguna SUDAH punya PowerPoint atau presentasi dan mau dijadikan video; "episodebaru": ide episodenya, dipakai kalau pengguna minta lanjutan atau sambungan cerita ("lanjutin", "terus sekarang dia ke ..."), bukan "naskah"`;
export function pengaturanKini(p, urut) {
  const l = p.episode.filter((e) => e.cerita && e.film).slice(-4); if (!l.length) return '';
  return l.map((e) => `P${urut.indexOf(p) + 1}E${nomor(p, e)}: ${Object.entries(ATUR).filter(([k, a]) => k !== 'judulvideo' && !a.tolak?.(p, e)).map(([, a]) => `${a.nama.toLowerCase()} ${namaNilai(a, p, e, a.baca(p, e))}`).join(', ')}`).join('\n');
}

// ---------- Tanpa AI ----------
// Perintah yang kata-katanya jelas dibaca langsung di perangkat: gratis, seketika, dan jalan walau belum ada AI yang tersambung.
// Ragu sedikit saja = kosong, lalu ditanyakan ke AI. Menambah kata: tambahkan juga contohnya di tes/t49.js.
const KERJAKAN = /\b(ganti|gantikan|ubah|jadikan|jadiin|bikin|buat|pakai|pasang|besarkan|besarin|perbesar|gedein|kecilkan|kecilin|perkecil|matikan|matiin|nyalakan|nyalain|tampilkan|hilangkan|hilangin|hapus|naikkan|naikin|turunkan|turunin|pelankan|pelanin|keraskan|kerasin|lebih|tanpa)\b/;
const MATI = /\b(matikan|matiin|hilangkan|hilangin|hapus|tanpa)\b/, HIDUP = /\b(nyalakan|nyalain|tampilkan)\b/, BESAR = /\b(besarkan|besarin|perbesar|gedein|lebih besar)\b/, KECIL = /\b(kecilkan|kecilin|perkecil|lebih kecil)\b/;
const BUKAN = /\?|\b(kenapa|mengapa|apakah|apa|bagaimana|gimana|catat|jangan|bukan|kecuali|kalau|adegan|cerita|ceritanya|naskah|naskahnya|narasi|ide|proyek|gambar|gambarnya|tokoh|tokohnya|wajah|suara|suaranya|judul|judulnya|sampul|baru|tentang|sebelum|setelah)\b/;
const sebutPilihan = (opsi, q) => opsi.filter(([, n]) => new RegExp(`(^|[^\\p{L}])${n.toLowerCase()}([^\\p{L}]|$)`, 'u').test(q));
export function tebak(teks, urut, konteks) {
  let q = ` ${rapi(teks, 200).toLowerCase()} `; if (!urut.length || q.length > 130) return [];
  // Proyek yang disebut, atau yang terakhir dibuka. Namanya dibuang dulu, karena bisa berisi kata perintah.
  const disebut = urut.filter((p) => namaProyek(p).length > 3 && q.includes(namaProyek(p).toLowerCase())), p = disebut.length === 1 ? disebut[0] : disebut.length ? null : urut.find((x) => x.id === konteks?.p) || urut[0];
  if (!p) return []; if (disebut.length) q = q.replace(namaProyek(p).toLowerCase(), ' ');
  const no = [...q.matchAll(/\bepisode (?:ke-?)?(\d+)\b/g)].map((x) => Number(x[1])), semua = /\bsemua episode\b/.test(q); if (BUKAN.test(q) || !KERJAKAN.test(q) || no.length > 1) return [];
  const e = semua ? null : no.length ? p.episode[no[0] - 1] : disebut.length ? p.episode.at(-1) : p.episode.find((x) => x.id === konteks?.e) || p.episode.at(-1), asli = e || p.episode.find((x) => x.cerita); if (!asli?.cerita) return [];
  const contoh = intip(p, asli), kode = `P${urut.indexOf(p) + 1}${semua ? '' : `E${no[0] || nomor(p, e)}`}`, out = [];
  for (const potong of q.split(/\s(?:dan|lalu|terus|sama)\s|[,.;]\s/).filter((x) => x.trim())) {
    const r = satuPerintah(` ${potong} `, p, contoh); if (!r) return []; // satu saja tidak jelas = semuanya ditanyakan ke AI
    out.push({ kode, ubah: r[0], ke: ATUR[r[0]].opsi(p, contoh).find(([x]) => x === r[1])?.[1] ?? String(r[1]) });
  }
  return out;
}
function satuPerintah(q, p, e) {
  const musik = /\b(musik|musiknya|backsound|backsoundnya|lagu|lagunya)\b/.test(q), tulis = /\b(subtitle|subtitlenya|teks|teksnya|tulisan|tulisannya)\b/.test(q), efek = /\b(efek|efeknya)\b/.test(q), kamera = /\b(kamera|kameranya)\b/.test(q), layar = /\b(layar|layarnya|video|videonya)\b/.test(q) && /\b(mendatar|landscape|tegak|portrait)\b/.test(q);
  if ([musik, tulis, efek, kamera, layar].filter(Boolean).length !== 1) return null;
  if (musik) {
    const l = sebutPilihan(SUASANA, q); if (l.length) return l.length === 1 ? ['musik', l[0][0]] : null;
    return MATI.test(q) ? ['musik', 'tanpa'] : /\b(pelan|pelankan|pelanin)\b/.test(q) || KECIL.test(q) ? ['kerasmusik', 1] : /\b(keras|keraskan|kerasin)\b/.test(q) || BESAR.test(q) ? ['kerasmusik', 3] : null;
  }
  if (tulis) {
    const w = /\bwarna/.test(q) ? sebutPilihan(WARNA_TEKS, q) : [], g = /\b(gaya|gayanya|model|modelnya|font|fontnya)\b/.test(q) ? sebutPilihan(GAYA_TEKS, q) : [], ukuran = ATUR.ukuranteks.baca(p, e);
    if (w.length + g.length) return w.length + g.length > 1 ? null : w.length ? ['warnateks', w[0][0]] : ['gayateks', g[0][0]];
    if (BESAR.test(q)) return ['ukuranteks', ukuran === 'kecil' ? '' : 'besar']; if (KECIL.test(q)) return ['ukuranteks', ukuran === 'besar' ? '' : 'kecil'];
    if (/\b(naikkan|naikin|agak naik|lebih naik|ke atas)\b/.test(q)) return ['letakteks', ATUR.letakteks.baca(p, e) === 'naik' ? 'tengah' : 'naik']; if (/\b(ke tengah|hampir tengah)\b/.test(q)) return ['letakteks', 'tengah']; if (/\b(turunkan|turunin|ke bawah)\b/.test(q)) return ['letakteks', otomatisLetak(e) ? 'bawah' : ''];
    return MATI.test(q) ? ['teks', false] : HIDUP.test(q) ? ['teks', true] : null;
  }
  if (efek) return MATI.test(q) ? ['efek', 'tanpa'] : /\botomatis\b/.test(q) || HIDUP.test(q) ? ['efek', 'otomatis'] : null;
  if (kamera) return MATI.test(q) || /\btenang\b/.test(q) ? ['kamera', 'tanpa'] : /\botomatis\b/.test(q) ? ['kamera', 'otomatis'] : null;
  return ['layar', /\b(mendatar|landscape)\b/.test(q) ? 'datar' : ''];
}
