// Film prewedding: tanpa narator. Tiap kehidupan dibuka kartu hitam dengan benang merah yang makin dekat, dan terikat jadi hati di akhir.
import { LAMA, komposisi } from './zaman.js';
import { berwajah, TANDA_AI } from './wajah.js';
import { ruang } from './bentuk.js';

const LATAR = '#0c0b0b', TERANG = '#f6efe6', REDUP = '#cdbfae', BENANG = '#c8323c';
const jepit = (x) => Math.min(1, Math.max(0, x)), lepas = (x) => 1 - (1 - jepit(x)) ** 3;
const huruf = (px, tebal) => `${tebal} ${px}px Archivo, system-ui, sans-serif`;

// Urutan waktunya. mulai = saat gambarnya tampil; kartu = kartu judul tepat sebelum gambar itu.
export function waktuZaman(e) {
  const l = e.cerita.adegan, babak = [];
  let t = 0;
  l.forEach((a, i) => {
    const kartu = a.zaman !== l[i - 1]?.zaman && e.cerita.zaman[a.zaman].atas ? { mulai: t, lama: LAMA.kartu, zaman: a.zaman } : null;
    if (kartu) t += kartu.lama;
    babak.push({ mulai: t, lama: a.detik, kartu, ucap: t, bicara: 0, kata: [], potong: [], ganti: null });
    t += a.detik;
  });
  // Komposisi film: dua adegan sendirinya tampil bergantian, masing-masing dua potongan.
  const silang = komposisi(e) ? l.flatMap((a, i) => (a.babak === 'dia1' && l[i + 1]?.babak === 'dia2' && !a.rekam ? [{ i, mulai: babak[i].mulai, ruas: a.detik / 2 }] : [])) : [];
  return { babak, silang, penutup: { mulai: t, lama: LAMA.penutup }, durasi: t + LAMA.penutup };
}
// Waktu film -> waktu adegannya, dan sebaliknya (potongan kedua dan ketiga bertukar tempat, jadi rumusnya sama untuk dua arah).
export function tukarWaktu(silang = [], t) {
  const s = silang.find((x) => t >= x.mulai && t < x.mulai + 4 * x.ruas); if (!s) return t;
  const n = Math.min(3, Math.floor((t - s.mulai) / s.ruas)), sisa = t - s.mulai - n * s.ruas;
  return s.mulai + [0, 2, 1, 3][n] * s.ruas + sisa;
}
// Potongan yang benar-benar terlihat, urut waktu: [mulai, nomor adegan].
export function potonganFilm(f) {
  return f.babak.flatMap((b, i) => { const m = i ? b.mulai : 0, s = f.silang?.find((x) => x.i === i || x.i + 1 === i); return !s ? [[m, i]] : s.i === i ? [[m, i], [s.mulai + s.ruas, i + 1], [s.mulai + 2 * s.ruas, i], [s.mulai + 3 * s.ruas, i + 1]] : []; });
}

// ---------- Benang merah ----------
// Kurva bezier di kanvas 1080 x 1920, diubah jadi titik-titik supaya bisa digambar sebagian.
function titik(awal, ...l) {
  const out = [awal];
  for (const [x1, y1, x2, y2, x, y] of l) { const [x0, y0] = out.at(-1); for (let i = 1; i <= 24; i++) { const t = i / 24, u = 1 - t; out.push([u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x, u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y]); } }
  return out;
}
const KIRI = titik([0, 1190], [120, 1090, 220, 1290, 340, 1190], [460, 1090, 480, 1130, 540, 1190]), KANAN = titik([1080, 1190], [960, 1290, 860, 1090, 740, 1190], [620, 1290, 600, 1250, 540, 1190]);
const HATI = titik([540, 1190], [540, 1130, 470, 1080, 430, 1130], [390, 1190, 480, 1260, 540, 1310], [600, 1260, 690, 1190, 650, 1130], [610, 1080, 540, 1130, 540, 1190]);
// lebar = lebar layar dibanding lembarnya, supaya benangnya tetap datang dari tepi layar mendatar.
function garis(c, l, bagian, lebar = 1) {
  if (bagian <= 0) return;
  if (lebar > 1) l = l.map(([x, y]) => [540 + (x - 540) * lebar, y]);
  const jarak = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1]));
  let sisa = jarak.reduce((n, x) => n + x, 0) * jepit(bagian);
  c.beginPath(); c.moveTo(...l[0]);
  for (let i = 0; i < jarak.length && sisa > 0; i++) { const k = Math.min(1, sisa / jarak[i]), [x, y] = l[i], [X, Y] = l[i + 1]; c.lineTo(x + (X - x) * k, y + (Y - y) * k); sisa -= jarak[i]; }
  c.strokeStyle = BENANG; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
// Tulisan di tengah; yang terlalu panjang dikecilkan supaya tidak pernah terpotong.
function tengah(c, teks, y, px, tebal, warna, alfa) {
  if (!teks || alfa <= 0) return;
  c.font = huruf(px, tebal);
  const w = c.measureText(teks).width, k = Math.min(1, 930 / w);
  if (k < 1) c.font = huruf(px * k, tebal);
  c.globalAlpha = jepit(alfa); c.fillStyle = warna; c.fillText(teks, 540, y);
}
function kanvas(c, w, h, naik, kecil, f) { c.save(); c.globalAlpha = 1; c.fillStyle = LATAR; c.fillRect(0, 0, w, h); ruang(c, w, h, naik, (lebar) => { c.textAlign = 'center'; c.textBaseline = 'alphabetic'; f(lebar); }, kecil); c.restore(); }
const jumlah = (e) => e.cerita.zaman.filter((z) => z.atas).length;
export function lukisKartu(c, e, k, t, w, h) {
  const z = e.cerita.zaman[k.zaman], u = t - k.mulai, akhir = (k.lama - u) / 0.2, tampil = Math.min(u / 0.28, akhir);
  kanvas(c, w, h, 480, 1, (lebar) => {
    tengah(c, z.atas, 806, 46, 400, REDUP, tampil);
    tengah(c, [z.nama, z.tahun].filter(Boolean).join(', '), 916, 92, 650, TERANG, tampil);
    c.globalAlpha = jepit(akhir);
    const x = (k.zaman + lepas(u / 0.92)) / (jumlah(e) + 0.4);
    garis(c, KIRI, x, lebar); garis(c, KANAN, x, lebar);
  });
}
export function lukisPenutup(c, e, k, t, w, h, p) {
  const [atas, besar, nama, tanggal] = e.cerita.penutup, u = t - k.mulai, n = jumlah(e), dari = n / (n + 0.4), habis = jepit((k.lama - u) / 0.42), muncul = (v, l) => lepas((u - v) / l) * habis;
  kanvas(c, w, h, 558, 0.82, (lebar) => {
    tengah(c, atas, 690, 46, 400, REDUP, muncul(0.67, 0.58)); tengah(c, besar, 800, 92, 650, TERANG, muncul(0.67, 0.58));
    c.globalAlpha = habis;
    const x = dari + (1 - dari) * lepas(u / 0.42);
    garis(c, KIRI, x, lebar); garis(c, KANAN, x, lebar); garis(c, HATI, lepas((u - 0.17) / 1.4));
    tengah(c, nama, 1460, 64, 600, TERANG, muncul(1.4, 0.58)); tengah(c, tanggal, 1530, 40, 400, REDUP, muncul(1.6, 0.58));
    if (p && berwajah(p)) tengah(c, TANDA_AI, 1770, 32, 400, REDUP, muncul(0.67, 0.58));
  });
}

// ---------- Gambar dan teksnya ----------
const halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); };
export function kameraZaman(a, u) {
  const k = halus(u), cara = { dia1: a.zaman === 3 ? 'mundur' : 'masuk', dia2: ['kanan', 'kiri', 'kanan', 'masuk', 'kiri', 'kanan'][a.zaman % 6], detail: a.zaman % 2 ? 'kiri' : 'kanan' }[a.babak] || 'masuk';
  return { z: cara === 'masuk' ? 1.02 + 0.07 * k : cara === 'mundur' ? 1.1 - 0.07 * k : 1.09, x: cara === 'kiri' ? 1 - 2 * k : cara === 'kanan' ? 2 * k - 1 : 0, y: -0.3 };
}
export function teksZaman(c, teks, b, t, w, h) {
  const alfa = jepit((t - b.mulai - 0.35) / 0.4);
  if (!teks || alfa <= 0) return;
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, h * (w > h ? 0.6 : 0.677), 0, h);
  g.addColorStop(0, 'rgba(8,6,6,0)'); g.addColorStop(1, 'rgba(8,6,6,.72)'); c.fillStyle = g; c.fillRect(0, h * 0.6, w, h * 0.4);
  ruang(c, w, h, 640, (luas) => {
  c.font = huruf(60, 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14 * Math.min(w, h) / 1080; c.shadowOffsetY = 2;
  const maks = 900 * Math.min(1.5, luas), kata = teks.trim().split(/\s+/), lebar = (l) => c.measureText(l.join(' ')).width, baris = [];
  // Dua baris dibagi seimbang; yang lebih panjang mengalir biasa.
  if (lebar(kata) <= maks) baris.push(kata);
  else {
    const bagi = kata.slice(1).map((_, i) => [Math.max(lebar(kata.slice(0, i + 1)), lebar(kata.slice(i + 1))), i + 1]).sort((x, y) => x[0] - y[0])[0];
    if (bagi && bagi[0] <= maks) baris.push(kata.slice(0, bagi[1]), kata.slice(bagi[1]));
    else kata.forEach((k) => { if (baris.length && lebar([...baris.at(-1), k]) <= maks) baris.at(-1).push(k); else baris.push([k]); });
  }
  baris.forEach((l, i) => c.fillText(l.join(' '), 540, 1605 - (baris.length - 1 - i) * 75, maks + 60));
  });
  c.restore();
}
