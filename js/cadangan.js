// Cadangan proyek: satu file .zip berisi proyek.json dan semua gambar, suara, serta videonya. Kunci API tidak pernah ikut.
import { rapiKeadaan } from './keadaan.js';
import { semua, simpan, hapus, buatId } from './simpan.js';
import { ambilFoto, simpanBerkas, hapusFoto } from './foto.js';
import { GAYA, SENDIRI, FILM } from './gaya.js';
import { durasiSah } from './durasi.js';
import { JENIS, JENIS_SENDIRI } from './jeniscerita.js';
import { BATAS, SUASANA_PW, BENDA, EFEK, GAUN } from './zaman.js';
import { MAKS_FOTO } from './wajah.js';
import { RUPA, MAKS_BAHAN, MAKS_ADEGAN } from './bahan.js';
import { sahEfek } from './efek.js';
import { sahKamera } from './kamera.js';
import { sahCahaya } from './cahaya.js';
import { MOMEN, NADA, BATAS_FOTO } from './momen.js';
import { GAYA_TEKS, WARNA_TEKS, UKURAN_TEKS, LETAK_TEKS, LETAK_MIN, LETAK_MAKS } from './gayateks.js';
import { GAYA_SAMPUL, LETAK } from './sampul.js';
import { HIAS } from './salam.js';
import { ambilEdit, simpanEdit, hapusEdit, sahEdit, berkasEdit } from './editan.js';
import { BAGIAN } from './lagu.js';
import { SUASANA_IKLAN, BATAS_PRODUK } from './iklan.js';
import { FILTER, HIAS_IKLAN } from './filmiklan.js';
import { BENTUK_ULAS, JENIS_ULAS, MAKS_BENDA, MAKS_FOTO_ULAS, MAKS_DATA } from './ulas.js';
import { BENTUK as BENTUK_EDU, UNTUK, MAKS_SUMBER, MAKS_MATERI } from './edukasi.js';

const gagal = (message) => Object.assign(new Error(message), { kind: 'cadangan' });
// Semua id berkas di satu proyek, lewat fungsi ganti(id) -> id baru.
function berkas(p, ganti) {
  const g = (o, k) => { if (o?.[k]) o[k] = ganti(o[k]); };
  Object.values(p.foto).forEach((f) => g(f, 'id'));
  g(p.narator?.acuan, 'id');
  Object.values(p.wajah || {}).forEach((l) => l.forEach((_, i) => { l[i] = ganti(l[i]); }));
  (p.bahan || []).forEach((b) => b.foto.forEach((_, i) => { b.foto[i] = ganti(b.foto[i]); }));
  Object.values(p.suara || {}).forEach((s) => g(s.acuan, 'id'));
  p.episode.forEach((e) => { g(e.film?.lagu, 'id'); (e.momen?.foto || []).forEach((f) => { g(f, 'id'); g(f.video, 'id'); }); (e.ulas?.benda || []).forEach((b) => { b.foto = b.foto.map(ganti); }); const l = e.iklan?.foto || []; l.forEach((x, i) => { l[i] = ganti(x); }); });
  p.episode.forEach((e) => e.cerita?.adegan.forEach((a) => { g(a, 'foto'); g(a.suara, 'id'); g(a.video, 'id'); g(a.video, 'foto'); g(a.lihat, 'foto'); g(a.tugas, 'foto'); g(a.wajah, 'foto'); g(a, 'biar'); }));
}

// ---------- ZIP tanpa kompresi (isinya sudah JPG, MP3, dan MP4) ----------
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const angka = (...l) => { const b = new Uint8Array(l.reduce((n, [, u]) => n + u, 0)), v = new DataView(b.buffer); let i = 0; for (const [x, u] of l) { if (u === 2) v.setUint16(i, x, true); else v.setUint32(i, x, true); i += u; } return b; };
async function buatZip(isi) {
  const badan = [], daftar = [], sandi = new TextEncoder();
  let letak = 0;
  for (const [nama, blob] of isi) {
    const n = sandi.encode(nama), crc = crc32(new Uint8Array(await blob.arrayBuffer()));
    const inti = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [blob.size, 4], [blob.size, 4], [n.length, 2], [0, 2]];
    const kepala = angka([0x04034b50, 4], ...inti);
    badan.push(kepala, n, blob);
    daftar.push(angka([0x02014b50, 4], [20, 2], ...inti, [0, 2], [0, 2], [0, 2], [0, 4], [letak, 4]), n);
    letak += kepala.length + n.length + blob.size;
    if (letak > 1.9e9) throw gagal('Cadangannya terlalu besar. Simpan proyeknya satu per satu.');
  }
  const besar = daftar.reduce((n, b) => n + b.length, 0);
  return new Blob([...badan, ...daftar, angka([0x06054b50, 4], [0, 2], [0, 2], [isi.length, 2], [isi.length, 2], [besar, 4], [letak, 4], [0, 2])], { type: 'application/zip' });
}
async function bacaZip(file) {
  const rusak = () => gagal('File ini bukan cadangan Jadiin, atau filenya rusak.');
  const ambil = async (a, b) => new DataView(await file.slice(a, b).arrayBuffer());
  const mulai = Math.max(0, file.size - 65557), ekor = await ambil(mulai, file.size);
  let i = ekor.byteLength - 22;
  while (i >= 0 && ekor.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw rusak();
  const n = ekor.getUint16(i + 10, true), besar = ekor.getUint32(i + 12, true), letak = ekor.getUint32(i + 16, true), d = await ambil(letak, letak + besar), isi = new Map();
  try {
    for (let k = 0, o = 0; k < n; k++) {
      if (d.getUint32(o, true) !== 0x02014b50 || d.getUint16(o + 10, true) !== 0) throw 0;
      const crc = d.getUint32(o + 16, true), ukuran = d.getUint32(o + 24, true), pn = d.getUint16(o + 28, true), px = d.getUint16(o + 30, true), pc = d.getUint16(o + 32, true), awal = d.getUint32(o + 42, true);
      const nama = new TextDecoder().decode(new Uint8Array(d.buffer, o + 46, pn)), h = await ambil(awal, awal + 30), dari = awal + 30 + h.getUint16(26, true) + h.getUint16(28, true);
      if (dari + ukuran > file.size) throw 0;
      isi.set(nama, { crc, blob: file.slice(dari, dari + ukuran) });
      o += 46 + pn + px + pc;
    }
  } catch { throw rusak(); }
  return isi;
}

// ---------- Simpan ----------
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
export async function buatCadangan(proyek, kabar = () => {}, edit = []) {
  const id = new Set(), jenis = {}, isi = [];
  proyek.forEach((p) => berkas(p, (x) => { id.add(x); return x; })); edit.forEach((E) => berkasEdit(E).forEach((x) => id.add(x)));
  let hilang = 0, n = 0;
  for (const x of id) {
    const b = await ambilFoto(x);
    kabar(`Mengemas ${++n} dari ${id.size} berkas`);
    if (!b) { hilang++; continue; }
    jenis[x] = b.type;
    isi.push([`berkas/${x}.${EXT[b.type.split(';')[0]] || 'bin'}`, b]);
  }
  isi.unshift(['proyek.json', new Blob([JSON.stringify({ app: 'jadiin', versi: 1, dibuat: Date.now(), jenis, proyek, ...(edit.length && { edit }) })])]);
  return { blob: await buatZip(isi), hilang };
}

// ---------- Pulihkan ----------
// File datang dari luar, jadi hanya isian yang dikenal dan bentuknya benar yang diambil.
const T = (v, n = 4000) => (typeof v === 'string' ? v.slice(0, n) : ''), N = (v, a = 0, b = 1e15) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a), L = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []), O = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), ID = (v) => (/^[\w-]{1,40}$/.test(v) ? v : ''), MODE = (v) => (['gambar', 'semi', 'video'].includes(v) ? v : undefined);
const teksL = (v, n = 20) => L(v, n).map((x) => T(x)).filter(Boolean);
const tokoh = (k) => ({ nama: T(k.nama, 80), ciri: T(k.ciri), ciri_en: T(k.ciri_en), kunci_en: T(k.kunci_en), tinggi: N(k.tinggi, 0, 100), ...(T(k.sifat) && { sifat: T(k.sifat, 300) }), ...(T(k.cara) && { cara: T(k.cara, 300) }), ...(T(k.suara) && { suara: T(k.suara, 200) }), ...(k.dari && { dari: ID(k.dari) }) });
const mesinS = (m) => ({ prov: T(m.prov, 20), id: T(m.id, 120), nama: T(m.nama, 120), kat: N(m.kat, 0, 2), ...(m.biaya >= 0 && { biaya: N(m.biaya, 0, 100) }) });
const kartuS = (n) => ({ ...(T(n.arah) && { arah: T(n.arah, 200) }), ...(T(n.suara) && { suara: T(n.suara, 120) }), ...(ID(O(n.acuan).id) && { acuan: { id: n.acuan.id, teks: T(n.acuan.teks) } }), ...(typeof n.ok === 'boolean' && { ok: n.ok }) });
const naratorS = (n) => ({ model: T(n.model, 120), ...kartuS(n), ...(n.tetap === true && { tetap: true }), ...(O(n.m).id && { m: mesinS(O(n.m)) }) });
const nama2 = (o, f, n = 40) => Object.fromEntries(Object.entries(O(o)).slice(0, n).map(([k, v]) => [T(k, 80), f(O(v))]));
const butir = (l, n) => L(l, n).map(O).map((x) => ({ id: ID(x.id) || buatId(), teks: T(x.teks, 400) })).filter((x) => x.teks);
function bukuS(b) {
  const usul = L(b.usul, 40).map(O).filter((u) => ['ingatan', 'tokoh', 'dunia', 'catatan', 'aturan'].includes(u.jenis)).map((u) => ({ id: ID(u.id) || buatId(), jenis: u.jenis, ep: ID(u.ep), ...(u.selera === true && { selera: true }), ...Object.fromEntries(['teks', 'akibat', 'nama', 'sifat', 'cara', 'ket', 'en'].filter((k) => T(u[k])).map((k) => [k, T(u[k], 400)])) })).filter((u) => (['tokoh', 'dunia'].includes(u.jenis) ? u.nama : u.teks));
  return { tokoh: nama2(b.tokoh, (x) => ({ sifat: T(x.sifat, 300), cara: T(x.cara, 300) })), dunia: L(b.dunia, 40).map(O).map((x) => ({ id: ID(x.id) || buatId(), nama: T(x.nama, 80), ket: T(x.ket, 400), en: T(x.en, 400), ...(ID(x.oto) && { oto: x.oto }) })).filter((x) => x.nama), ingatan: nama2(b.ingatan, (x) => ({ teks: T(x.teks, 500), akibat: T(x.akibat, 400), ...(x.tangan === true && { tangan: true }) }), 300),
    aturan: butir(b.aturan, 15), catatan: butir(b.catatan, 40), riwayat: L(b.riwayat, 100).map(O).map((x) => ({ t: N(x.t), teks: T(x.teks, 200) })), usul, ...(L(b.selera).length && { selera: L(b.selera, 30).map(O).map((x) => ({ t: N(x.t), ep: ID(x.ep), teks: T(x.teks, 120), ...(x.tolak === true && { tolak: true }) })).filter((x) => x.teks) }), ...(L(b.buang).length && { buang: teksL(b.buang, 40) }), dicatat: Object.fromEntries(Object.entries(O(b.dicatat)).slice(0, 300).map(([k, v]) => [T(k, 40), T(v, 6000)])) };
}
const letak = (x) => ({ benda: T(x.benda, 80), letak: T(x.letak, 20), rinci_en: T(x.rinci_en, 400) });
const catat = (v) => ({ saat: L(v.saat, 8).map(O).map(letak), akhir: L(v.akhir, 8).map(O).map(letak), waktu: T(v.waktu, 20), teks: T(v.teks) });
const lihat = (v) => ({ sig: T(v.sig, 20000), foto: ID(v.foto), terlihat: T(v.terlihat, 600), benda: L(v.benda, 8).map(O).map((x) => ({ letak: T(x.letak, 20), jumlah: N(x.jumlah, 0, 99) })), tokoh: L(v.tokoh, 8).map((x) => N(x, 0, 99)), ...(Array.isArray(v.dua) && { dua: teksL(v.dua, 2), tinggi: T(v.tinggi, 40) }), ...(typeof v.mulut === 'boolean' && { mulut: v.mulut }), ...(Array.isArray(v.larang) && { larang: teksL(v.larang, 8) }), ...(Array.isArray(v.keadaan) && { keadaan: teksL(v.keadaan, 3) }), ...(Array.isArray(v.kepala) && v.kepala.length === 2 && { kepala: v.kepala.map((x) => N(x, 0, 1)) }), waktu: T(v.waktu, 20), tulisan: T(v.tulisan, 200), janggal: T(v.janggal, 400), cocok: v.cocok !== false, alasan: T(v.alasan, 600) });
const masalah = (v) => L(v, 40).map(O).map((x) => ({ i: N(x.i, 0, 50), masalah: T(x.masalah, 600) }));
const tilik = (v) => ({ sig: T(v.sig, 20000), tokoh: L(v.tokoh, 2).map((x) => N(x, 0, 99)), utama: N(v.utama, 0, 99), dewasa: v.dewasa !== false, baju: teksL(v.baju, 2), sama: v.sama !== false, asing: T(v.asing, 400), tulisan: T(v.tulisan, 200), janggal: T(v.janggal, 400) });
const tilikU = (v) => ({ sig: T(v.sig, 20000), ...(Array.isArray(v.sisi) ? { belah: v.belah !== false, sisi: teksL(v.sisi, 2) } : { ada: v.ada !== false }), larang: teksL(v.larang, 20), tulisan: T(v.tulisan, 200), janggal: T(v.janggal, 400) });
const tilikI = (v) => ({ sig: T(v.sig, 20000), produk: v.produk === true, jumlah: N(v.jumlah, 0, 99), baca: T(v.baca, 200), label: T(v.label, 20), bentuk: T(v.bentuk, 20), ...(['atas', 'tengah', 'bawah'].includes(v.letak) && { letak: v.letak }), orang: N(v.orang, 0, 99), dewasa: v.dewasa !== false, tulisan: T(v.tulisan, 200), janggal: T(v.janggal, 400) });
const tiga = (v) => (typeof v === 'boolean' ? v : null), faktaS = (f) => ({ no: N(f.no, 0, MAKS_SUMBER), kutip: T(f.kutip, 1500), klaim: tiga(f.klaim), ok: tiga(f.ok), alasan: T(f.alasan, 300), teks: T(f.teks) });
const BABAK = ['luas', 'dia1', 'dia2', 'detail', 'temu', 'dekat', 'nikah'];
function adegan(a) {
  const s = O(a.suara), v = O(a.video), r = O(a.rencana), j = O(a.tugas), w = O(a.wajah);
  const ucap = L(a.ucap, 12).map(O).map((x) => ({ siapa: T(x.siapa, 80), teks: T(x.teks) })).filter((x) => x.teks);
  return { narasi: T(a.narasi), ...(ucap.some((x) => x.siapa) && { ucap }), gambar: T(a.gambar), latar_en: T(a.latar_en), aksi_en: T(a.aksi_en || a.pose_en), siapa: teksL(a.siapa, 8), ...(sahEfek(a.efek) && { efek: sahEfek(a.efek) }), ...(sahKamera(a.kamera) && { kamera: a.kamera }), ...(sahCahaya(a.cahaya) && { cahaya: a.cahaya }), ...(sahCahaya(a.sinar) && { sinar: a.sinar }), ...(Array.isArray(a.bahan) && { bahan: L(a.bahan, MAKS_ADEGAN).map(ID).filter(Boolean) }), ...(ID(a.foto) && { foto: a.foto }), ...(a.awal && { awal: true }), ...(typeof a.vid === 'boolean' && { vid: a.vid }), ...(a.cara === 'bicara' && { cara: 'bicara' }), ...(a.ke > 0 && { ke: N(a.ke, 0, 1e4) }), ...(BABAK.includes(a.babak) && { zaman: N(a.zaman, 0, BATAS[1]), babak: a.babak, detik: N(a.detik, 0.5, 20), ...(a.rekam === true && { rekam: true }), ...(a.aksi && { aksi: { tekan: T(O(a.aksi).tekan, 40), rasa: T(O(a.aksi).rasa, 60), bunyi: T(O(a.aksi).bunyi, 200), kuat: O(a.aksi).kuat === true } }), ...(a.tilik && { tilik: tilik(O(a.tilik)) }) }), ...(!BABAK.includes(a.babak) && a.rekam === true && ID(v.id) && { rekam: true }), ...(typeof a.produk === 'boolean' && { produk: a.produk, orang: a.orang === true, ...(a.tilik && { tilik: tilikI(O(a.tilik)) }) }),
    ...(/^[\w-]{1,120}$/.test(j.id) && ID(j.foto) && { tugas: { id: j.id, cara: j.cara === 'bicara' ? 'bicara' : 'aksi', foto: j.foto, waktu: N(j.waktu), ...(typeof j.kamera === 'string' && { kamera: sahKamera(j.kamera) }), ...(j.cara === 'bicara' && { di: N(j.di, -5, 300), nada: N(j.nada, 0, 300) }) } }),
    ...(ID(w.foto) && L(w.kotak, 4).filter(Number.isFinite).length === 4 && { wajah: { foto: w.foto, siapa: T(w.siapa, 80), kotak: w.kotak.slice(0, 4).map((x) => N(x, 0, 1)) } }),
    ...(T(O(a.papan).besar) && { papan: { besar: T(a.papan.besar, 28), kecil: T(a.papan.kecil, 48), ...(['atas', 'bawah'].includes(a.papan.letak) && { letak: a.papan.letak }) } }), ...(a.fakta && { fakta: faktaS(O(a.fakta)) }),
    ...(rapiKeadaan(O(a.keadaan).isi).length && { keadaan: { teks: T(O(a.keadaan).teks), isi: rapiKeadaan(O(a.keadaan).isi) } }), ...(a.catat && { catat: catat(O(a.catat)) }), ...(a.lihat && { lihat: lihat(O(a.lihat)) }), ...(ID(a.biar) && { biar: a.biar }), ...((r.teks || (a.babak || typeof a.produk === 'boolean') && r.gerak) && { rencana: { awal: T(r.awal), gerak: teksL(r.gerak), teks: T(r.teks) } }),
    ...(ID(s.id) && s.detik > 0 && { suara: { id: s.id, detik: N(s.detik, 0.1, 300), kata: Array.isArray(s.kata) ? L(s.kata, 400).filter((k) => Array.isArray(k) && typeof k[0] === 'string' && Number.isFinite(k[1]) && Number.isFinite(k[2])).map((k) => k.slice(0, 3)) : null, teks: T(s.teks) } }),
    ...(ID(v.id) && v.detik > 0 && { video: { id: v.id, detik: N(v.detik, 0.5, 120), foto: ID(v.foto), mulai: N(v.mulai, 0, 119), besar: N(v.besar, 1, 1.5), potong: ['bawah', 'atas'].includes(v.potong) ? v.potong : 'rata', ...(Number.isFinite(v.di) && { di: N(v.di, -5, 300), nada: N(v.nada, 0, 300) }), ...(typeof v.kamera === 'string' && { kamera: sahKamera(v.kamera) }), ...(typeof v.bunyi === 'boolean' && { bunyi: v.bunyi }), ...(v.lihat && { lihat: { sig: T(O(v.lihat).sig, 20000), masalah: teksL(O(v.lihat).masalah, 5) } }) } }) };
}
// Prewedding: isian dan zamannya harus lengkap, karena filmnya disusun dari sana.
function isianPw(v) { const zaman = L(v.zaman, BATAS[1]).map(O).map((z) => ({ tempat: T(z.tempat, 60), tahun: T(z.tahun, 8) })); return zaman.length < BATAS[0] ? null : { zaman, suasana: SUASANA_PW.some(([s]) => s === v.suasana) ? v.suasana : SUASANA_PW[0][0], tanggal: /^\d{4}-\d\d-\d\d$/.test(v.tanggal) ? v.tanggal : '', cerita: T(v.cerita, 1000), ...(T(v.suasanaTeks) && { suasanaTeks: T(v.suasanaTeks, 120) }), ...(T(v.gaunTeks) && { gaunTeks: T(v.gaunTeks, 200) }), ...(T(v.bendaTeks) && { bendaTeks: T(v.bendaTeks, 60) }), ...(v.rekam === true && { rekam: true }), ...(v.komposisi === true && v.aksi !== true && { komposisi: true }), ...(GAUN.some(([g]) => g === v.gaun) && { gaun: v.gaun }), ...(v.aksi === true && { aksi: true, benda: BENDA.some(([b]) => b === v.benda) ? v.benda : BENDA[0][0] }) }; }
const dua = (l, n) => [T(L(l, 2)[0], n), T(L(l, 2)[1], n)];
function zamanPw(c, pw) { const zaman = L(c.zaman, BATAS[1] + 1).map(O).map((z) => ({ atas: T(z.atas, 40), nama: T(z.nama, 40), tahun: T(z.tahun, 8), ...(EFEK.includes(z.efek) && { efek: z.efek }), baju: dua(z.baju, 1200), baju_id: dua(z.baju_id, 300) })); return zaman.length === pw.zaman.length + 1 ? { zaman, penutup: [0, 1, 2, 3].map((i) => T(L(c.penutup, 4)[i], 50)) } : null; }
const PILIH = (l, v) => l.some(([x]) => x === v);
function momenS(m) {
  if (!MOMEN.some(([j]) => j === m.jenis) || !T(m.untuk)) return null;
  const foto = L(m.foto, BATAS_FOTO[1]).map(O).map((f) => ({ id: ID(f.id), ket: T(f.ket, 200), ...(ID(O(f.video).id) && f.video.detik > 0 && { video: { id: f.video.id, detik: N(f.video.detik, 0.5, 120), mulai: N(f.video.mulai, 0, 119), bunyi: f.video.bunyi === true } }) })).filter((f) => f.id);
  return { jenis: m.jenis, untuk: T(m.untuk, 60), dari: T(m.dari, 40), ...(/^\d{4}-\d\d-\d\d$/.test(m.tanggal) && { tanggal: m.tanggal }), angka: /^\d{1,3}$/.test(m.angka) ? m.angka : '', acara: T(m.acara, 40), cerita: T(m.cerita, 1000), ciri: T(m.ciri, 400), nada: PILIH(NADA, m.nada) ? m.nada : NADA[0][0], musik: T(m.musik, 20), ...(m.tahun > 2000 && { tahun: N(m.tahun, 2000, 2100) }), ...(typeof m.hias === 'string' && { hias: HIAS.includes(m.hias) ? m.hias : '' }), ...(T(m.besar) && { besar: T(m.besar, 60) }), ...(T(m.kecil) && { kecil: T(m.kecil, 80) }), ...(m.sunyi === true && { sunyi: true }), ...(m.ikut && { ikut: { ...(O(m.ikut).hias === true && { hias: true }), ...(O(m.ikut).musik === true && { musik: true }) } }), ...(m.album === true && { album: true, foto }) };
}
function iklanS(m) {
  const foto = L(m.foto, BATAS_PRODUK).map(ID).filter(Boolean);
  return !T(m.nama) || !PILIH(SUASANA_IKLAN, m.suasana) ? null : { nama: T(m.nama, 40), apa: T(m.apa, 40), unggul: T(m.unggul, 500), slogan: T(m.slogan, 60), ajakan: T(m.ajakan, 40), suasana: m.suasana, ...(T(m.mau) && { mau: T(m.mau, 1000) }), orang: m.orang === true, lama: durasiSah(m.lama) ? Number(m.lama) : 30, foto, ciri_en: T(m.ciri_en, 400), label: T(m.label, 600), ...(m.buram === true && { buram: true }) };
}
// Review & banding: nomor bendanya dipakai di adegan, jadi yang namanya kosong membatalkan semuanya.
function ulasS(m) {
  const benda = L(m.benda, MAKS_BENDA).map(O).map((b) => ({ nama: T(b.nama, 40), suka: T(b.suka, 600), kurang: T(b.kurang, 600), foto: L(b.foto, MAKS_FOTO_ULAS).map(ID).filter(Boolean) })), perlu = { banding: 2, peringkat: 3 }[m.bentuk] || 1;
  return !PILIH(BENTUK_ULAS, m.bentuk) || benda.length < perlu || m.bentuk === 'banding' && benda.length > 2 || benda.some((b) => !b.nama) ? null : { bentuk: m.bentuk, topik: T(m.topik, 60), mau: T(m.mau, 1000), benda, poin: T(m.poin, 160), nilai: /^([1-9]|10)$/.test(m.nilai) ? m.nilai : '', pemenang: ['0', '1', 'seri'].includes(m.pemenang) ? m.pemenang : '', data: T(m.data, MAKS_DATA), asal: T(m.asal, 80), album: m.album === true };
}
const adeganU = (u, n) => { const benda = L(u.benda, 2).filter((b) => Number.isInteger(b) && b >= 0 && b < n); return { jenis: PILIH(JENIS_ULAS, u.jenis) ? u.jenis : 'info', benda: benda.length ? benda : [0], judul: T(u.judul, 60), isi: L(u.isi, 2).map((x) => T(x, 40)), ...(Array.isArray(u.sisi) && { sisi: L(u.sisi, 2).map((x) => T(x, 1200)) }), menang: [1, 2].includes(u.menang) ? u.menang : 0 }; };
// Alamat sumber dibuka pengguna dengan satu ketukan, jadi hanya Wikipedia yang diterima.
const alamatWiki = (u) => (/^https:\/\/id\.(m\.)?wikipedia\.org\/[^\s"'<>]{1,500}$/.test(u) ? u : '');
function eduS(m) {
  const sumber = L(m.sumber, MAKS_SUMBER).map(O).map((s) => ({ judul: T(s.judul, 200), url: alamatWiki(s.url), teks: T(s.teks, MAKS_MATERI) })).filter((s) => s.teks);
  return !T(m.topik) || !sumber.length ? null : { topik: T(m.topik, 100), untuk: PILIH(UNTUK, m.untuk) ? m.untuk : UNTUK[0][0], bentuk: PILIH(BENTUK_EDU, m.bentuk) ? m.bentuk : BENTUK_EDU[0][0], cerita: T(m.cerita, 1500), ...(m.sendiri === true && { sendiri: true }), sumber };
}
const salamE = (s) => ({ edu: true, besar: T(s.besar, 60), poin: L(s.poin, 3).map((x) => T(x, 70)).filter(Boolean), sehat: s.sehat === true, hias: '', ...(s.cek && { cek: { teks: T(O(s.cek).teks, 600), ok: O(s.cek).ok !== false, alasan: T(O(s.cek).alasan, 300) } }) });
function laguS(l) { return ID(l.id) && l.detik >= 3 ? { id: l.id, nama: T(l.nama, 60) || 'Lagu', detik: N(l.detik, 3, 36000), mulai: N(l.mulai, 0, 36000), bentuk: new RegExp(`^\\d{${BAGIAN}}$`).test(l.bentuk) ? l.bentuk : '5'.repeat(BAGIAN) } : null; }
const filmS = (f) => ({ musik: T(f.musik, 20), teks: !!f.teks, judul: !!f.judul, ...(['otomatis', 'sendiri', 'tanpa'].includes(f.efek) && { efek: f.efek }), ...(['otomatis', 'sendiri', 'tanpa'].includes(f.kamera) && { kamera: f.kamera }), ...(PILIH(GAYA_TEKS, f.gayaTeks) && { gayaTeks: f.gayaTeks }), ...(PILIH(WARNA_TEKS, f.warnaTeks) && { warnaTeks: f.warnaTeks }), ...(f.besarTeks && PILIH(UKURAN_TEKS, f.besarTeks) && { besarTeks: f.besarTeks }), ...(typeof f.letakTeks === 'number' && Number.isFinite(f.letakTeks) ? { letakTeks: N(f.letakTeks, LETAK_MIN, LETAK_MAKS) } : PILIH(LETAK_TEKS, f.letakTeks) ? { letakTeks: f.letakTeks } : {}), ...(f.bentuk === 'datar' && { bentuk: 'datar' }), ...(PILIH(FILTER, f.filter) && { filter: f.filter }), ...(f.papan === false && { papan: false }), ...(f.kerasMusik > 0 && { kerasMusik: N(f.kerasMusik, 0.1, 3) }), ...(laguS(O(f.lagu)) && { lagu: laguS(O(f.lagu)) }) });
const sampulS = (s) => ({ ...(Number.isInteger(s.adegan) && { adegan: N(s.adegan, 0, 40) }), ...(typeof s.teks === 'string' && { teks: T(s.teks, 80) }), ...(typeof s.kecil === 'string' && { kecil: T(s.kecil, 60) }), ...(PILIH(GAYA_SAMPUL, s.gaya) && { gaya: s.gaya }), ...(PILIH(WARNA_TEKS, s.warna) && { warna: s.warna }), ...(PILIH(LETAK, s.letak) && { letak: s.letak }), ...(s.besar >= 1 && { besar: N(s.besar, 1, 2) }), ...(s.kilas === true && { kilas: true }) });
const salamS = (s) => (s.ulas === true ? { ulas: true, besar: T(s.besar, 60), kecil: T(s.kecil, 110) } : s.edu === true ? salamE(s) : s.iklan === true ? { besar: T(s.besar, 60), kecil: T(s.kecil, 80), ajakan: T(s.ajakan, 40), hias: PILIH(HIAS_IKLAN, s.hias) ? s.hias : '', iklan: true } : { besar: T(s.besar, 60), kecil: T(s.kecil, 80), hias: HIAS.includes(s.hias) ? s.hias : '' });
function episode(e) {
  const pw = e.pw ? isianPw(O(e.pw)) : null, zp = pw && e.cerita ? zamanPw(O(e.cerita), pw) : null;
  const produk = !!e.iklan && O(O(e.cerita).produk), c = e.cerita && !(e.pw && !zp) && !(e.iklan && !iklanS(O(e.iklan))) && !(e.edu && !eduS(O(e.edu))) && !(e.ulas && !ulasS(O(e.ulas))) && L(e.cerita.adegan, 40).map(O).map((a) => ({ ...adegan(a), ...(e.ulas && { ulas: adeganU(O(a.ulas), L(O(e.ulas).benda, MAKS_BENDA).length), ...(a.tilik && { tilik: tilikU(O(a.tilik)) }) }) })).filter((a) => (zp ? a.babak && a.zaman < zp.zaman.length : (a.narasi || a.gambar || a.foto) && !a.babak && !!produk === (typeof a.produk === 'boolean'))), f = O(e.film), m = e.momen ? momenS(O(e.momen)) : null, jual = e.iklan ? iklanS(O(e.iklan)) : null, edu = e.edu ? eduS(O(e.edu)) : null, ulas = e.ulas ? ulasS(O(e.ulas)) : null, ideas = L(e.ideas, 9).map(O).map((i) => ({ judul: T(i.judul, 200), cerita: T(i.cerita), kejutan: T(i.kejutan) })), ada = c?.length > 0;
  return { id: ID(e.id) || buatId(), dibuat: N(e.dibuat), ide: T(e.ide), ideas, pilih: Number.isInteger(e.pilih) && ideas[e.pilih] ? e.pilih : null, setuju: ada && !!e.setuju, karakterOk: ada && !!e.karakterOk, gambarOk: ada && !!e.gambarOk, suaraOk: ada && !!e.suaraOk, videoOk: ada ? N(e.videoOk) : 0, biaya: N(e.biaya, 0, 1e4), ...(MODE(e.gerak) && { gerak: e.gerak }), ...(Array.isArray(O(e.naskah).isi) && { naskah: { persis: e.naskah.persis !== false, isi: L(e.naskah.isi, 3000).filter(Array.isArray).map(([s, t, j]) => [T(s, 60), T(t, 2000), ['b', 'p', 'x'].includes(j) ? j : 'b']).filter(([, t]) => t) } }), ...(pw && { pw }), ...(m && { momen: m }), ...(jual && { iklan: jual }), ...(edu && { edu }), ...(ulas && { ulas }), ...(ada && (pw?.aksi || m || jual || ulas) && e.sunyi === true && { sunyi: true }),
    ...(ada && f.musik && { film: filmS(f) }), ...(ada && e.sampul && { sampul: sampulS(O(e.sampul)) }),
    cerita: ada ? { ...zp, judul: T(e.cerita.judul, 200), karakter: L(e.cerita.karakter, 6).map(O).map(tokoh).filter((k) => k.nama), adegan: c, caption: T(e.cerita.caption), tagar: teksL(e.cerita.tagar), cek: teksL(e.cerita.cek), ...(ulas && Array.isArray(e.cerita.rupa) && { rupa: L(e.cerita.rupa, MAKS_BENDA).map((x) => T(x, 600)) }), ...(produk && { produk: { orang: T(produk.orang, 400), orang_en: T(produk.orang_en, 600), ...(T(produk.rasa_en) && { rasa_en: T(produk.rasa_en, 500) }), ...(T(produk.musik) && { musik: T(produk.musik, 20) }) } }), ...((T(O(e.cerita.salam).besar) || O(e.cerita.salam).iklan === true) && { salam: salamS(e.cerita.salam) }),
      ...(e.cerita.benda && { benda: L(e.cerita.benda, 8).map(O).map((b) => ({ nama: T(b.nama, 80), ciri_en: T(b.ciri_en, 400), tunggal: !!b.tunggal, tampak: L(b.tampak, 40).filter(Number.isFinite) })), mula: L(e.cerita.mula, 8).map(O).map(letak) }), ...(e.cerita.nyambung && { nyambung: { sudah: masalah(O(e.cerita.nyambung).sudah), sisa: masalah(O(e.cerita.nyambung).sisa) } }), ...(Array.isArray(e.cerita.buku) && { buku: L(e.cerita.buku, 6).map(O).map((x) => ({ i: N(x.i, 0, 50), masalah: T(x.masalah, 600), teks: T(x.teks) })) }) } : null };
}
// Foto wajah hanya ikut kalau persetujuannya pernah dicentang.
function wajahS(p) { const l = Object.entries(O(p.wajah)).slice(0, 8).filter(([k, v]) => k && Array.isArray(v)).map(([k, v]) => [T(k, 80), L(v, MAKS_FOTO).map(ID).filter(Boolean)]); return N(p.izin) && l.length ? { izin: N(p.izin), wajah: Object.fromEntries(l) } : {}; }
// Tokoh dengan wajah asli hanya diterima kalau persetujuannya ikut tersimpan.
const bahanS = (p) => L(p.bahan, MAKS_BAHAN).map(O).map((b) => ({ id: ID(b.id) || buatId(), jenis: RUPA.some(([j]) => j === b.jenis) ? b.jenis : '', nama: T(b.nama, 40), teks: T(b.teks, 500), en: T(b.en, 700), ...(T(b.kunci) && { kunci: T(b.kunci, 300) }), foto: L(b.foto, 1).map(ID).filter(Boolean), ...(b.asli === true && { asli: true }), ...(T(b.untuk) && { untuk: T(b.untuk, 80) }) })).filter((b) => b.jenis && b.nama && b.teks && (!b.asli || Array.isArray(wajahS(p).wajah?.[b.nama.toLowerCase()])));
function proyek(p) {
  const n = O(p.narator), rencana = L(p.rencana, 7).map(O).map((r) => ({ id: ID(r.id) || buatId(), judul: T(r.judul, 120), cerita: T(r.cerita, 600), kejutan: T(r.kejutan, 400), ...(ID(r.ep) && { ep: r.ep }) })).filter((r) => r.judul && r.cerita), pasangan = p.templat === 'prewedding' ? L(p.pasangan, 2).map(O).map((o) => ({ nama: T(o.nama, 24), jk: o.jk === 'l' ? 'l' : 'p', ciri: T(o.ciri, 600) })).filter((o) => o.nama) : [];
  return { id: ID(p.id) || buatId(), dibuat: N(p.dibuat), diubah: N(p.diubah), nama: T(p.nama, 60), jenis: JENIS.some((j) => j[0] === p.jenis) ? p.jenis : JENIS[0][0], ...(p.jenis === JENIS_SENDIRI && T(p.jenisTeks) && { jenisTeks: T(p.jenisTeks, 120) }), durasi: durasiSah(p.durasi) ? String(p.durasi) : '45', gaya: p.gaya === SENDIRI || GAYA.some((g) => g[0] === p.gaya) || p.gaya === FILM[0] && pasangan.length === 2 ? p.gaya : GAYA[0][0], gayaTeks: T(p.gayaTeks, 150),
    ...(MODE(p.gerak) && { gerak: p.gerak }), ...(pasangan.length === 2 && { templat: 'prewedding', pasangan }), ...(p.templat === 'iklan' && { templat: 'iklan' }), ...(p.templat === 'edukasi' && { templat: 'edukasi' }), ...(p.templat === 'ulasan' && { templat: 'ulasan', ...(p.album === true && { album: true }) }), ...(p.templat === 'momen' && { templat: 'momen', ...(p.album === true && { album: true }) }), ...(p.bentuk === 'datar' && { bentuk: 'datar' }), ...(rencana.length && { rencana }), ...wajahS(p), ...(Array.isArray(p.bahan) && { bahan: bahanS(p) }), tokoh: L(p.tokoh, 40).map(O).map(tokoh).filter((k) => k.nama),
    tinggi: Object.fromEntries(Object.entries(O(p.tinggi)).slice(0, 40).filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [T(k, 80), N(v, 5, 100)])),
    foto: Object.fromEntries(Object.entries(O(p.foto)).slice(0, 40).filter(([, f]) => ID(O(f).id)).map(([k, f]) => [T(k, 80), { id: f.id, dari: ID(f.dari) }])),
    ...(n.model && { narator: naratorS(n) }), ...(typeof p.ucap === 'boolean' && { ucap: p.ucap }), ...(p.suara && { suara: nama2(p.suara, kartuS) }), ...(p.buku && { buku: bukuS(O(p.buku)) }), episode: L(p.episode, 300).map(O).map(episode) };
}
export async function pulihkan(file, kabar = () => {}) {
  const zip = await bacaZip(file);
  let d;
  try { d = JSON.parse(await zip.get('proyek.json').blob.text()); if (d.app !== 'jadiin' || !Array.isArray(d.proyek)) throw 0; } catch { throw gagal('File ini bukan cadangan Jadiin, atau filenya rusak.'); }
  if (d.versi > 1) throw gagal('Cadangan ini dibuat Jadiin versi lebih baru. Muat ulang halaman, lalu coba lagi.');
  const l = d.proyek.slice(0, 500).map(O).map(proyek), edit = L(d.edit, 100).map((E) => sahEdit(E, T(O(O(E).bicara).narator?.model) ? naratorS(O(E.bicara.narator)) : null)).filter(Boolean), peta = new Map(), masuk = [], jenis = O(d.jenis); masuk.edit = [];
  if (!l.length && !edit.length) throw gagal('Cadangan ini kosong.');
  try {
    let n = 0;
    const isi = [...zip].filter(([k]) => k.startsWith('berkas/'));
    for (const [nama, { crc, blob }] of isi) {
      kabar(`Memulihkan ${++n} dari ${isi.length} berkas`);
      const lama = nama.slice(7).replace(/\.\w+$/, ''), b = await blob.arrayBuffer(), tipe = T(jenis[lama], 60);
      if (crc32(new Uint8Array(b)) !== crc) throw gagal('Filenya rusak, jadi tidak ada yang dipulihkan. Coba cadangan lain.');
      peta.set(lama, await simpanBerkas(new Blob([b], { type: /^(image|audio|video)\//.test(tipe) && !/svg/.test(tipe) ? tipe : 'application/octet-stream' })));
    }
    for (const p of l) {
      berkas(p, (x) => peta.get(x) || '');
      const sig = (o) => { if (o?.sig) o.sig = o.sig.replace(/[\w-]{8,40}/g, (x) => peta.get(x) || x); }; // tanda "sudah diperiksa" memuat id berkasnya
      p.episode.forEach((e) => e.cerita?.adegan.forEach((a) => { sig(a.lihat); sig(a.tilik); sig(a.video?.lihat); }));
      for (const [k, f] of Object.entries(p.foto)) if (!f.id) delete p.foto[k];
      for (const b of p.bahan || []) b.foto = b.foto.filter(Boolean);
      for (const e of p.episode) { if (e.momen?.foto) { e.momen.foto = e.momen.foto.filter((f) => f.id); e.momen.foto.forEach((f) => { if (f.video && !f.video.id) delete f.video; }); } (e.ulas?.benda || []).forEach((b) => { b.foto = b.foto.filter(Boolean); }); if (e.iklan) e.iklan.foto = e.iklan.foto.filter(Boolean); if (e.film?.lagu && !e.film.lagu.id) { delete e.film.lagu; if (e.film.musik === 'sendiri') e.film.musik = 'hangat'; } }
      for (const k of Object.keys(p.wajah || {})) p.wajah[k] = p.wajah[k].filter(Boolean);
      p.episode.forEach((e) => e.cerita?.adegan.forEach((a) => { if (!a.foto) delete a.foto; if (!a.suara?.id) delete a.suara; if (!a.video?.id) { delete a.video; if (a.rekam && !a.babak) { delete a.rekam; if (!e.momen?.album) delete a.foto; } } if (!a.lihat?.foto) delete a.lihat; if (!a.tugas?.foto) delete a.tugas; if (!a.wajah?.foto) delete a.wajah; if (!a.biar) delete a.biar; }));
      [p.narator, ...Object.values(p.suara || {})].forEach((s) => { if (s?.acuan && !s.acuan.id) { delete s.acuan; delete s.ok; } });
      // Proyek yang sudah ada tidak pernah ditimpa: yang dari cadangan masuk sebagai salinan.
      if (semua().some((x) => x.id === p.id)) { p.id = buatId(); p.nama = `${p.nama || p.episode[0]?.cerita?.judul || 'Proyek'}`.slice(0, 49) + ' (salinan)'; }
      masuk.push(p);
      if (!simpan(p)) throw gagal('Ruang penyimpanan perangkat penuh, jadi cadangannya belum dipulihkan.');
    }
    for (const E of edit) { // file yang hilang dari cadangannya ikut mengeluarkan potongan yang memakainya
      E.media = E.media.filter((m) => { m.berkas = peta.get(m.berkas) || ''; if (m.strip) { m.strip.id = peta.get(m.strip.id) || ''; if (!m.strip.id) delete m.strip; } if (m.buat?.gambar) m.buat.gambar = peta.get(m.buat.gambar) || ''; return m.berkas; });
      for (const j of ['utama', 'atas', 'suara', 'lagu']) E[j] = E[j].filter((x) => x.musik || E.media.some((m) => m.id === x.media));
      const a = E.bicara?.narator?.acuan; if (a) { a.id = peta.get(a.id) || ''; if (!a.id) delete E.bicara; }
      if (ambilEdit(E.id)) { E.id = buatId(); E.nama = `${E.nama || 'Editan'}`.slice(0, 49) + ' (salinan)'; }
      masuk.edit.push(E); if (!simpanEdit(E)) throw gagal('Ruang penyimpanan perangkat penuh, jadi cadangannya belum dipulihkan.');
    }
  } catch (x) { masuk.forEach((p) => hapus(p.id)); masuk.edit.forEach((E) => hapusEdit(E.id)); hapusFoto([...peta.values()]); throw x; }
  return masuk;
}
