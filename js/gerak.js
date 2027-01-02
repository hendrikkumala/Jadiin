// Gerakan: gambar bergerak, semi video (2–3 adegan paling seru), atau full video.
// Adegan video: adegan.vid = ditandai, .rencana = { awal, gerak: [per kalimat], teks: narasi saat disusun }, .video = { id, detik, foto, mulai, besar, potong, di, nada }, .awal = gambarnya dibuat sebagai momen sebelum aksi.
// .cara = 'aksi' atau 'bicara' (bibir tokohnya mengikuti suara). Video bicara: di = detik suara saat videonya mulai, nada = panjang suara saat dibuat; suaranya diganti = bibirnya tidak pas lagi.
import { jadwalKata, pecahKata, AWAL, bingkai, pasangGambar, lamaTampil, CEPAT } from './film.js';
import { tinggiKalimat } from './tinggi.js';
import { bertokoh, tulisan } from './ucap.js';
import { perintahKlip, aksi, komposisi } from './zaman.js';
import { lamaBabak } from './filmaksi.js';
import { datar } from './bentuk.js';
import { iklan, adeganIklan, perintahKlipIklan } from './iklan.js';
import { kameraAdegan, kalimatKamera } from './kamera.js';
import { cahayaHidup } from './cahaya.js';

export const GERAK = [
  ['gambar', 'Gambar bergerak', 'Semua adegan digerakkan app dari gambarnya. Gratis, tanpa langkah tambahan.'],
  ['semi', 'Semi video', 'Dua atau tiga adegan jadi video sungguhan, sisanya gambar bergerak. Videonya dibuat AI dengan harga yang tampil dulu, atau kamu buat sendiri di Google Flow.'],
  ['video', 'Full video', 'Semua adegan jadi video sungguhan. Paling hidup, dan paling mahal kalau semuanya dibuat AI.'],
];
export const modeGerak = (p, e) => e.gerak || p.gerak || 'gambar';
// Pilihan disimpan per episode, supaya episode lama tidak ikut berubah; episode baru mengikuti pilihan terakhir.
export function aturGerak(p, e, mode) { p.episode.forEach((x) => { x.gerak ||= p.gerak || 'gambar'; }); e.gerak = p.gerak = mode; e.videoOk = 0; }
export const jumlahSemi = (e) => (e.cerita.adegan.length >= 6 ? 3 : 2);
export const sudahDipilih = (e) => e.cerita.adegan.some((a) => typeof a.vid === 'boolean');
// Sebelum Penulis memilih: pembuka, sepertiga cerita, dan puncak sebelum akhir.
const bawaan = (n) => (n >= 6 ? [0, Math.floor(n / 3), n - 2] : [0, Math.max(1, n - 2)]);
export function jadiVideo(p, e, a) {
  const m = modeGerak(p, e);
  return !!a.rekam || m === 'video' && (a.babak !== 'detail' || !!a.vid) || m === 'semi' && (sudahDipilih(e) ? !!a.vid : bawaan(e.cerita.adegan.length).includes(e.cerita.adegan.indexOf(a)));
}
export function tandai(p, e, a, ya) { const l = e.cerita.adegan, kini = l.map((x) => jadiVideo(p, e, x)); l.forEach((x, i) => { x.vid = kini[i]; }); a.vid = ya; e.videoOk = 0; }
export const adeganVideo = (p, e) => (e.cerita?.adegan || []).filter((a) => jadiVideo(p, e, a));
export const adaRencana = (a) => !!a.rekam || (a.babak || adeganIklan(a) ? !!a.rencana : a.rencana?.teks === a.narasi); // teks prewedding dan iklan boleh diubah tanpa menyusun gerakan lagi
export const perluRencana = (p, e) => modeGerak(p, e) === 'semi' && !sudahDipilih(e) || adeganVideo(p, e).some((a) => !adaRencana(a));

export const kalimat = (t) => t.trim().split(/(?<=[.!?…]["”']?)\s+/).filter(Boolean);
// Lama adegan di film, dan pilihan durasi terdekat di app pembuat video.
// punya = durasi yang disediakan model AI. Di film, video boleh diperlambat sedikit, jadi tidak perlu membayar durasi yang lebih panjang.
export const pilihDetik = (d, punya) => punya.find((x) => x >= d * 0.65) || punya.at(-1);
const lamaAdegan = (a) => (a.aksi ? lamaBabak(a) : a.detik) || AWAL + (a.suara?.detik || pecahKata(a.narasi).length / 2) + 1; // prewedding: lamanya sudah ditentukan
export function lamaVideo(a, punya) { const d = lamaAdegan(a); return { pilih: punya ? pilihDetik(d, punya) : [4, 6, 8, 10].find((x) => x >= d - 0.6) || 15, perlu: d }; }

// ---------- Adegan bicara ----------
// Satu video hanya menggerakkan satu mulut: ucapan tokoh yang paling panjang di adegan itu.
export const pembicaraUtama = (a) => (bertokoh(a) ? a.ucap.map((x, i) => ({ ...x, i })).filter((x) => x.siapa).sort((x, y) => y.teks.length - x.teks.length)[0] : null);
export function bagianBicara(a) {
  const x = pembicaraUtama(a), s = a.suara;
  if (!x || !s || s.teks !== tulisan(a) || !s.kata?.length && a.ucap.length > 1) return null; // tanpa waktu per kata, awal ucapannya tidak diketahui
  const w = jadwalKata(a.narasi, s.kata, { dari: 0, sampai: s.detik }), n = a.ucap.slice(0, x.i).reduce((t, y) => t + pecahKata(y.teks).length, 0), z = n + pecahKata(x.teks).length - 1;
  if (!w[n] || !w[z] || w[z].sampai - w[n].dari < 0.5) return null;
  return { siapa: x.siapa, dari: w[n].dari, sampai: w[z].sampai, batasDari: w[n - 1]?.sampai ?? 0, batasSampai: w[z + 1]?.dari ?? s.detik, pertama: x.i === 0, terakhir: x.i === a.ucap.length - 1 };
}
export const caraVideo = (a) => (a.cara === 'bicara' && bagianBicara(a) ? 'bicara' : 'aksi');
export const bibirBasi = (a) => a.video?.nada !== undefined && a.video.nada !== a.suara?.detik;

const angka = (x) => String(Math.round(x * 2) / 2);
// Siapa yang mengucapkan tiap kalimat narasinya ('' = narator). Kosong kalau tidak bisa dipasangkan.
const pengucap = (a) => { const l = (a.ucap || []).flatMap((u) => kalimat(u.teks).map(() => u.siapa)); return l.length === kalimat(a.narasi).length ? l : []; };
export function perintahVideo(p, e, a, detik) {
  if (a.babak) return perintahKlip(p, a, detik || lamaVideo(a).pilih, aksi(e), komposisi(e));
  if (iklan(e)) return perintahKlipIklan(p, e, a, detik || lamaVideo(a).pilih);
  const { pilih: biasa, perlu } = lamaVideo(a), pilih = detik || biasa, skala = Math.min(1, pilih / perlu), k = kalimat(a.narasi), r = adaRencana(a) ? a.rencana.gerak : [];
  const bicara = !!e.edu && a.ucap?.some((u) => u.siapa) && r.length === k.length && !!a.suara; // Edukasi: tokohnya yang menjelaskan, jadi mulutnya ikut bergerak
  let gerak = r.join(' ') || a.aksi_en || '', jadwal = [];
  if (r.length && r.length === k.length && a.suara) {
    // Gerakan dipasang di detik kalimatnya dibacakan. Yang mulainya hampir bersamaan digabung.
    const w = jadwalKata(a.narasi, a.suara.kata, { dari: 0, sampai: a.suara.detik }), nol = w[0].dari, l = [], siapa = bicara ? pengucap(a) : [];
    let n = 0;
    k.forEach((x, i) => { const t = i ? (AWAL + (w[Math.min(n, w.length - 1)].dari - nol)) * skala : 0, y = l.at(-1); n += pecahKata(x).length; if (y && t - y.t < 0.75) { y.isi += ` ${r[i]}`; if (siapa[i]) y.siapa.add(siapa[i]); } else l.push({ t, isi: r[i], siapa: new Set(siapa[i] ? [siapa[i]] : []) }); });
    jadwal = l; gerak = l.map((x, i) => `From ${angka(x.t)} to ${i < l.length - 1 ? angka(l[i + 1].t) : pilih} seconds: ${x.isi}${[...x.siapa].map((n) => ` ${n} is talking here, the mouth opens and closes naturally.`).join('')}`).join('\n');
  }
  const kamera = kalimatKamera(kameraAdegan(p, e, a), pilih, jadwal), cahaya = cahayaHidup(p, e, a);
  return `Animate this picture into one continuous ${pilih} second shot, ${datar(p) ? 'horizontal 16:9' : 'vertical 9:16'}. Start exactly from the picture.
${gerak}${kamera && `\n${kamera}`}${cahaya && `\n${cahaya}`}
The last action keeps going until the end of the clip, do not reset or undo it.
Keep every character exactly the same as in the picture: face, body shape, size, clothes and colors. ${tinggiKalimat(p, e, a)}
Keep the same place, light and art style. ${kamera ? 'No cuts.' : 'Slow gentle camera, no cuts.'} ${bicara ? 'Only the character said to be talking moves the mouth, everyone else keeps it still.' : 'Nobody talks.'} No text, no captions, no logo.`.replace(/ +\n/g, '\n');
}

// File video dari pengguna: dicek dulu bisa dibuka browser ini.
export function ukurVideo(blob) {
  const salah = (t) => Object.assign(new Error(t), { kind: 'rusak' });
  return new Promise((ok, no) => {
    if (blob.size > 150e6) { no(salah('Videonya terlalu besar. Maksimal 150 MB per adegan.')); return; }
    const v = document.createElement('video'), u = URL.createObjectURL(blob), selesai = (f, x) => { clearTimeout(t); v.onerror = v.onloadeddata = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); f(x); }, t = setTimeout(() => selesai(no, salah('Videonya tidak bisa dibuka. Pakai MP4.')), 15000);
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = () => (v.videoWidth && v.duration > 1 && v.duration < 120 ? selesai(ok, { detik: v.duration, w: v.videoWidth, h: v.videoHeight }) : selesai(no, salah('Videonya harus berisi gambar dan panjangnya 1 sampai 120 detik.')));
    v.onerror = () => selesai(no, salah('File itu tidak bisa dibaca sebagai video. Pakai MP4.'));
    v.src = u;
  });
}
// Satu potongan gambar dari video, untuk ditampilkan di papan adegan.
export async function potret(blob, detik) {
  const v = document.createElement('video'), u = URL.createObjectURL(blob), k = document.createElement('canvas'), tunggu = (nama) => new Promise((ok, no) => { const t = setTimeout(ok, 8000); v[nama] = () => { clearTimeout(t); ok(); }; v.onerror = () => { clearTimeout(t); no(Object.assign(new Error('Videonya tidak bisa dibaca browser ini. Pakai MP4.'), { kind: 'rusak' })); }; });
  try {
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    const siap = tunggu('onloadeddata'); v.src = u; await siap;
    const pindah = tunggu('onseeked'); v.currentTime = Math.max(0.05, detik); await pindah;
    const s = Math.min(1, 1536 / Math.max(v.videoWidth, v.videoHeight)); k.width = Math.round(v.videoWidth * s); k.height = Math.round(v.videoHeight * s);
    k.getContext('2d').drawImage(v, 0, 0, k.width, k.height);
    return await new Promise((ok) => k.toBlob(ok, 'image/jpeg', 0.88));
  } finally { v.onerror = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
}
// Beberapa potret dari bagian video yang benar-benar dipakai, untuk Pemeriksa.
export async function bingkaiKlip(blob, a, n, mendatar) {
  const v = document.createElement('video'), u = URL.createObjectURL(blob), k = document.createElement('canvas'), out = [], tunggu = (nama, f) => new Promise((ok, no) => { const t = setTimeout(() => no(Object.assign(new Error('Videonya terlalu lama dibuka. Coba lagi.'), { kind: 'rusak' })), 15000); v[nama] = () => { clearTimeout(t); ok(); }; v.onerror = () => { clearTimeout(t); no(Object.assign(new Error('Videonya tidak bisa dibaca browser ini.'), { kind: 'rusak' })); }; f?.(); });
  [k.width, k.height] = mendatar ? [1024, 576] : [576, 1024];
  try {
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    await tunggu('onloadeddata', () => { v.src = u; });
    const { mulai = 0 } = a.video, lama = lamaTampil(a.video, lamaAdegan(a), a.babak ? CEPAT : 1);
    for (let i = 0; i < n; i++) { await tunggu('onseeked', () => { v.currentTime = mulai + 0.05 + (lama - 0.1) * i / (n - 1); }); pasangGambar(k.getContext('2d'), v, k.width, k.height, bingkai(a.video)); out.push(k.toDataURL('image/jpeg', 0.8)); }
  } finally { v.onerror = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
  return out;
}
