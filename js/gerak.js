// Gerakan: gambar bergerak, semi video (2–3 adegan paling seru), atau full video.
// Adegan video: adegan.vid = ditandai, .rencana = { awal, gerak: [per kalimat], teks: narasi saat disusun }, .video = { id, detik, foto, mulai, besar, potong }, .awal = gambarnya dibuat sebagai momen sebelum aksi.
import { jadwalKata, pecahKata, AWAL, bingkai, pasangGambar, lamaTampil } from './film.js';
import { tinggiKalimat } from './tinggi.js';

export const GERAK = [
  ['gambar', 'Gambar bergerak', 'Semua adegan digerakkan app dari gambarnya. Gratis, tanpa langkah tambahan.'],
  ['semi', 'Semi video', 'Adegan paling seru jadi video sungguhan, sisanya gambar bergerak. Videonya kamu buat di Google Flow atau app lain, lalu masukkan di tahap Video.'],
  ['video', 'Full video', 'Semua adegan jadi video sungguhan. Paling hidup, tapi tiap adegan perlu kamu buat di Google Flow atau app lain, lalu masukkan di tahap Video.'],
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
  return m === 'video' || m === 'semi' && (sudahDipilih(e) ? !!a.vid : bawaan(e.cerita.adegan.length).includes(e.cerita.adegan.indexOf(a)));
}
export function tandai(p, e, a, ya) { const l = e.cerita.adegan, kini = l.map((x) => jadiVideo(p, e, x)); l.forEach((x, i) => { x.vid = kini[i]; }); a.vid = ya; e.videoOk = 0; }
export const adeganVideo = (p, e) => (e.cerita?.adegan || []).filter((a) => jadiVideo(p, e, a));
export const adaRencana = (a) => a.rencana?.teks === a.narasi;
export const perluRencana = (p, e) => modeGerak(p, e) === 'semi' && !sudahDipilih(e) || adeganVideo(p, e).some((a) => !adaRencana(a));

export const kalimat = (t) => t.trim().split(/(?<=[.!?…]["”']?)\s+/).filter(Boolean);
// Lama adegan di film, dan pilihan durasi terdekat di app pembuat video.
export function lamaVideo(a) { const d = AWAL + (a.suara?.detik || pecahKata(a.narasi).length / 2) + 1; return { pilih: [4, 6, 8, 10].find((x) => x >= d - 0.6) || 15 }; }
const angka = (x) => String(Math.round(x * 2) / 2);
export function perintahVideo(p, e, a) {
  const { pilih } = lamaVideo(a), k = kalimat(a.narasi), r = adaRencana(a) ? a.rencana.gerak : [];
  let gerak = r.join(' ') || a.aksi_en || '';
  if (r.length && r.length === k.length && a.suara) {
    // Gerakan dipasang di detik kalimatnya dibacakan. Yang mulainya hampir bersamaan digabung.
    const w = jadwalKata(a.narasi, a.suara.kata, { dari: 0, sampai: a.suara.detik }), nol = w[0].dari, l = [];
    let n = 0;
    k.forEach((x, i) => { const t = i ? AWAL + (w[Math.min(n, w.length - 1)].dari - nol) : 0, y = l.at(-1); n += pecahKata(x).length; if (y && t - y.t < 0.75) y.isi += ` ${r[i]}`; else l.push({ t, isi: r[i] }); });
    gerak = l.map((x, i) => `From ${angka(x.t)} to ${i < l.length - 1 ? angka(l[i + 1].t) : pilih} seconds: ${x.isi}`).join('\n');
  }
  return `Animate this picture into one continuous ${pilih} second shot, vertical 9:16. Start exactly from the picture.
${gerak}
The last action keeps going until the end of the clip, do not reset or undo it.
Keep every character exactly the same as in the picture: face, body shape, size, clothes and colors. ${tinggiKalimat(p, e, a)}
Keep the same place, light and art style. Slow gentle camera, no cuts. Nobody talks. No text, no captions, no logo.`.replace(/ +\n/g, '\n');
}

// File video dari pengguna: dicek dulu bisa dibuka browser ini.
export function ukurVideo(blob) {
  const salah = (t) => Object.assign(new Error(t), { kind: 'rusak' });
  return new Promise((ok, no) => {
    if (blob.size > 150e6) { no(salah('Videonya terlalu besar. Maksimal 150 MB per adegan.')); return; }
    const v = document.createElement('video'), u = URL.createObjectURL(blob), selesai = (f, x) => { clearTimeout(t); URL.revokeObjectURL(u); v.removeAttribute('src'); f(x); }, t = setTimeout(() => selesai(no, salah('Videonya tidak bisa dibuka. Pakai MP4.')), 15000);
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = () => (v.videoWidth && v.duration > 1 && v.duration < 120 ? selesai(ok, { detik: v.duration, w: v.videoWidth, h: v.videoHeight }) : selesai(no, salah('Videonya harus berisi gambar dan panjangnya 1 sampai 120 detik.')));
    v.onerror = () => selesai(no, salah('File itu tidak bisa dibaca sebagai video. Pakai MP4.'));
    v.src = u;
  });
}
// Beberapa potret dari bagian video yang benar-benar dipakai, untuk Pemeriksa.
export async function bingkaiKlip(blob, a, n) {
  const v = document.createElement('video'), u = URL.createObjectURL(blob), k = document.createElement('canvas'), out = [], tunggu = (nama, f) => new Promise((ok, no) => { const t = setTimeout(() => no(Object.assign(new Error('Videonya terlalu lama dibuka. Coba lagi.'), { kind: 'rusak' })), 15000); v[nama] = () => { clearTimeout(t); ok(); }; v.onerror = () => { clearTimeout(t); no(Object.assign(new Error('Videonya tidak bisa dibaca browser ini.'), { kind: 'rusak' })); }; f?.(); });
  k.width = 576; k.height = 1024;
  try {
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    await tunggu('onloadeddata', () => { v.src = u; });
    const { mulai = 0 } = a.video, lama = lamaTampil(a.video, AWAL + (a.suara?.detik || pecahKata(a.narasi).length / 2) + 1);
    for (let i = 0; i < n; i++) { await tunggu('onseeked', () => { v.currentTime = mulai + 0.05 + (lama - 0.1) * i / (n - 1); }); pasangGambar(k.getContext('2d'), v, k.width, k.height, bingkai(a.video)); out.push(k.toDataURL('image/jpeg', 0.8)); }
  } finally { v.removeAttribute('src'); URL.revokeObjectURL(u); }
  return out;
}
