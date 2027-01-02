// Bentuk tulisan yang mengikuti suara, dan judul di awal video.
//   e.film.gayaTeks = salah satu GAYA_TEKS (kosong = tebal), e.film.warnaTeks = salah satu WARNA_TEKS (kosong = kuning).
// Dipakai pratinjau, file akhir, dan contoh di kotak pilihannya, jadi yang terlihat selalu sama.
import { teksRendah } from './ulas.js';
import { teksDiAtas } from './iklan.js';

export const GAYA_TEKS = [['tebal', 'Tebal'], ['kotak', 'Kotak'], ['sorot', 'Stabilo'], ['karaoke', 'Karaoke'], ['satu', 'Satu kata'], ['elegan', 'Elegan']];
export const WARNA_TEKS = [['kuning', 'Kuning', '#ffd23f'], ['oranye', 'Oranye', '#ff8242'], ['hijau', 'Hijau', '#5fe08d'], ['biru', 'Biru', '#62c9ff'], ['merah', 'Merah muda', '#ff83a4'], ['putih', 'Putih', '#ffffff']];
// Ukuran dan letak teks yang diucapkan (f.besarTeks, f.letakTeks). Tanpa pilihan = Sedang, dan letaknya diatur app: di bawah, kecuali kalau harus menghindari label produk atau wajah.
// Letak = tinggi titik tengahnya di layar, 0 paling atas. Angka = digeser sendiri oleh pengguna.
export const UKURAN_TEKS = [['kecil', 'Kecil', 0.8], ['', 'Sedang', 1], ['besar', 'Besar', 1.28]], LETAK_TEKS = [['bawah', 'Bawah'], ['naik', 'Agak naik'], ['tengah', 'Hampir tengah']], LETAK_MIN = 0.14, LETAK_MAKS = 0.9;
const TITIK = { bawah: [0.76, 0.87], naik: [0.68, 0.75], tengah: [0.6, 0.62] };
export const besarTeks = (a) => (UKURAN_TEKS.find(([v]) => v && v === a?.besarTeks) || UKURAN_TEKS[1])[2];
export const letakTeks = (a, tegak = true) => (typeof a?.letakTeks === 'number' ? Math.min(LETAK_MAKS, Math.max(LETAK_MIN, a.letakTeks)) : Object.hasOwn(TITIK, a?.letakTeks || '') ? TITIK[a.letakTeks][tegak ? 0 : 1] : null);
export const gayaTeks = (a) => (GAYA_TEKS.some(([v]) => v === a?.gayaTeks) ? a.gayaTeks : 'tebal');
export const warnaTeks = (a) => (WARNA_TEKS.find(([v]) => v === a?.warnaTeks) || WARNA_TEKS[0])[2];
// Huruf tipis butuh warna yang lebih muda supaya tetap terbaca di atas gambar.
const muda = (warna) => `rgb(${[1, 3, 5].map((i) => { const v = parseInt(warna.slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.38); }).join()})`;

const GELAP = '#17120e';
const jepit = (x) => Math.min(1, Math.max(0, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); };
const pantul = (x) => { const t = jepit(x); return 1 + 1.7 * (t - 1) ** 3 + 0.7 * (t - 1) ** 2; };
export const HURUF = (px, tebal = 800) => `${tebal} ${px}px Archivo, system-ui, sans-serif`, SERIF = (px) => `400 ${px}px Marcellus, Georgia, serif`;
export const muatTeks = () => Promise.all([HURUF(60), HURUF(60, 700), HURUF(60, 900), SERIF(60)].map((x) => document.fonts?.load(x, 'Aa').catch(() => {})));

export function baris(c, teks, maks) { // [{ k, i, x, w }] per baris, x dari tepi kiri barisnya
  const penuh = c.measureText(teks.join(' ')).width;
  if (penuh > maks && penuh < maks * 1.9) { // dua baris yang seimbang, bukan satu kata tertinggal di bawah
    const lebar = teks.map((_, i) => Math.max(c.measureText(teks.slice(0, i).join(' ')).width, c.measureText(teks.slice(i).join(' ')).width));
    maks = Math.min(maks, Math.min(...lebar.slice(1)) + 1);
  }
  const spasi = c.measureText(' ').width, l = [[]];
  let x = 0;
  teks.forEach((k, i) => { const w = c.measureText(k).width; if (x && x + spasi + w > maks) { l.push([]); x = 0; } if (x) x += spasi; l.at(-1).push({ k, i, x, w }); x += w; l.at(-1).lebar = x; });
  return l;
}
const kotak = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

// kata = [{ teks, dari, sampai }] satu potong. px = tinggi huruf, maks = lebar paling panjang. Titik tengahnya sudah digeser ke (0, 0).
const GAYA = {
  tebal(c, kata, t, px, maks, warna) {
    c.font = HURUF(px);
    const l = baris(c, kata.map((k) => k.teks), maks);
    tiap(l, px * 1.16, ({ k, i }, X, Y) => { c.lineWidth = px * 0.24; c.strokeStyle = GELAP; c.strokeText(k, X, Y); c.fillStyle = aktif(kata, i, t) ? warna : '#fff'; c.fillText(k, X, Y); });
  },
  kotak(c, kata, t, px, maks, warna) {
    px *= 0.86; c.font = HURUF(px, 700);
    const l = baris(c, kata.map((k) => k.teks), maks - px), T = px * 1.52;
    l.forEach((r, j) => { c.fillStyle = 'rgba(20,18,18,.88)'; kotak(c, -r.lebar / 2 - px * 0.46, letak(l, j, T) - px * 1.08, r.lebar + px * 0.92, T + (j < l.length - 1 ? px * 0.2 : 0), px * 0.3); });
    tiap(l, T, ({ k, i, w }, X, Y) => {
      const a = !kata.semua && aktif(kata, i, t), m = a ? 0.9 + 0.1 * pantul((t - kata[i].dari + 0.03) / 0.12) : 1;
      if (a) { c.fillStyle = warna; const W = (w + px * 0.36) * m; kotak(c, X + w / 2 - W / 2, Y - px * 0.93, W, px * 1.22, px * 0.22); }
      c.fillStyle = a ? GELAP : kata.semua ? warna : '#fff'; c.fillText(k, X, Y);
    });
  },
  // Stabilo menyapu dari kiri ke kanan mengikuti kata yang diucapkan, dan tetap di sana.
  sorot(c, kata, t, px, maks, warna) {
    c.font = HURUF(px * 0.96); px *= 0.96;
    const l = baris(c, kata.map((k) => k.teks), maks), T = px * 1.34, spasi = c.measureText(' ').width;
    const isi = (warnanya, garis) => tiap(l, T, ({ k }, X, Y) => { if (garis) { c.lineWidth = px * 0.24; c.strokeStyle = GELAP; c.strokeText(k, X, Y); } c.fillStyle = warnanya; c.fillText(k, X, Y); });
    isi('#fff', true);
    c.save(); c.beginPath();
    tiap(l, T, ({ i, w }, X, Y, r, n) => { const u = lewat(kata, i, t); if (u > 0) { const kiri = X - (n ? spasi / 2 + 0.5 : px * 0.16), kanan = X + w + (n < r.length - 1 ? spasi / 2 + 0.5 : px * 0.16); c.rect(kiri, Y - px * 0.92, (kanan - kiri) * u, px * 1.2); } });
    c.clip(); c.fillStyle = warna; c.fillRect(-maks, -px * 9, maks * 2, px * 18); isi(GELAP, false); c.restore();
  },
  karaoke(c, kata, t, px, maks, warna) {
    c.font = HURUF(px);
    const l = baris(c, kata.map((k) => k.teks), maks);
    tiap(l, px * 1.16, ({ k, i, w }, X, Y) => {
      const u = lewat(kata, i, t);
      c.lineWidth = px * 0.22; c.strokeStyle = GELAP; c.strokeText(k, X, Y); c.fillStyle = '#d5d1cc'; c.fillText(k, X, Y);
      if (u > 0) { c.save(); c.beginPath(); c.rect(X - px * 0.1, Y - px * 1.2, (w + px * 0.1) * u, px * 1.8); c.clip(); c.fillStyle = warna; c.fillText(k, X, Y); c.restore(); }
    });
  },
  satu(c, kata, t, px, maks, warna) {
    let i = kata.findLastIndex((k) => t >= k.dari - 0.04); if (i < 0) i = 0;
    const k = kata[i], teks = k.teks.toUpperCase(), P = px * 1.62, m = 0.72 + 0.28 * pantul((t - k.dari + 0.04) / 0.14);
    c.font = HURUF(P, 900); const s = Math.min(1, maks / c.measureText(teks).width) * m;
    c.scale(s, s); c.textAlign = 'center'; c.lineWidth = P * 0.2; c.strokeStyle = GELAP; c.strokeText(teks, 0, P * 0.34);
    c.fillStyle = i % 2 && kata.length > 1 ? '#fff' : warna; c.fillText(teks, 0, P * 0.34);
  },
  elegan(c, kata, t, px, maks, warna) {
    px *= 0.94; c.font = SERIF(px);
    const l = baris(c, kata.map((k) => k.teks), maks);
    warna = muda(warna); c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = px * 0.4 * skala(c); c.shadowOffsetY = px * 0.04 * skala(c);
    // Bayangannya digambar dulu untuk semua kata, supaya cukup pekat di atas gambar yang terang.
    c.lineWidth = px * 0.17; c.strokeStyle = 'rgba(16,11,9,.5)'; tiap(l, px * 1.28, ({ k }, X, Y) => c.strokeText(k, X, Y));
    c.shadowBlur *= 0.4; tiap(l, px * 1.28, ({ k, i }, X, Y) => { const u = halus((t - kata[i].dari + 0.12) / 0.24); c.fillStyle = aktif(kata, i, t) ? warna : `rgba(255,255,255,${0.62 + 0.38 * u})`; c.fillText(k, X, Y); });
  },
};
const skala = (c) => Math.abs(c.getTransform().a) || 1; // bayangan kanvas tidak ikut membesar, jadi dihitung sendiri
const letak = (l, j, T) => (j - (l.length - 1) / 2) * T;
const tiap = (l, T, f) => l.forEach((r, j) => r.forEach((x, n) => f(x, x.x - r.lebar / 2, letak(l, j, T), r, n)));
// kata.semua = seluruh tulisannya tampil sekaligus, tanpa mengikuti suara (js/filmedit.js).
const aktif = (kata, i, t) => kata.semua || t >= kata[i].dari - 0.03 && t < (kata[i + 1]?.dari ?? kata[i].sampai + 0.2) - 0.03;
const lewat = (kata, i, t) => (kata.semua ? 1 : jepit((t - kata[i].dari + 0.03) / Math.max(0.08, kata[i].sampai - kata[i].dari)));

export function lukisPotong(c, atur, kata, t, x, y, px, maks) {
  const gaya = gayaTeks(atur), masuk = gaya === 'elegan' || gaya === 'satu' ? 1 : 0.86 + 0.14 * pantul((t - kata[0].dari + 0.06) / 0.16);
  c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round'; c.translate(x, y); c.scale(masuk, masuk);
  GAYA[gaya](c, kata, t, px, maks, warnaTeks(atur)); c.restore();
}
// Potongan yang sedang diucapkan di film.
export function takarir(c, f, t, w, h) {
  const i = f.babak.findIndex((x) => t < x.mulai + x.lama), b = f.babak[i];
  if (!b) return;
  const n = b.potong.findLastIndex((x) => t >= x[0].dari - 0.06), p = b.potong[n];
  if (!p || t > p.at(-1).sampai + 0.35 && !(b.potong[n + 1] && b.potong[n + 1][0].dari - p.at(-1).sampai < 0.5)) return;
  const a = f.e?.cerita?.adegan[i], tegak = w <= h, atas = teksDiAtas(a), m = besarTeks(f.atur), pilih = letakTeks(f.atur, tegak), maks = w * (tegak ? 0.8 : 0.72) * (m > 1 ? 1.1 : 1);
  let y = h * (pilih ?? (tegak ? (atas ? 0.155 : teksRendah(a) ? 0.81 : 0.76) : atas ? 0.16 : 0.87)), px = (tegak ? w * 0.078 : h * 0.074) * m;
  if (m !== 1 || pilih !== null) { // kata terpanjang tetap muat, dan semua barisnya tetap di dalam layar
    const kata = p.map((k) => k.teks); c.font = HURUF(px); px *= Math.min(1, maks / Math.max(...kata.map((k) => c.measureText(k).width))); c.font = HURUF(px);
    const H = Math.max(2, baris(c, kata, maks).length * 1.34) * px / 2 + h * 0.02; y = Math.min(h - H, Math.max(H, y));
  }
  lukisPotong(c, f.atur, p, t, w / 2, y, px, maks);
}
export function kartuJudul(c, f, t, w, h) {
  const mulai = 0.12, akhir = Math.min(2, f.babak[0].lama - 0.2); // cepat hilang: detik pertama biasanya berisi aksi
  if (t < mulai || t > akhir) return;
  // Di layar mendatar judulnya di kiri: di sebelah gambar yang tegak, atau di pojok atas gambar yang mendatar.
  const lebar = w > h, sisi = lebar && f.gambar[0].width / f.gambar[0].height < 1, elegan = gayaTeks(f.atur) === 'elegan', kata = f.judul.split(/\s+/), maks = lebar ? (sisi ? w * 0.215 : w * 0.46) : w * 0.72;
  let px = lebar ? h * (sisi ? 0.082 : 0.088) : w * 0.074;
  c.save(); for (; sisi && px > h * 0.04; px *= 0.94) { c.font = elegan ? SERIF(px * 1.16) : HURUF(px); if (kata.every((k) => c.measureText(k).width <= maks)) break; } c.restore();
  const keluar = halus((t - akhir + 0.25) / 0.25), warna = warnaTeks(f.atur);
  c.save();
  c.font = elegan ? SERIF(px * 1.16) : HURUF(px); c.textBaseline = 'middle'; c.textAlign = 'left';
  const l = baris(c, kata, maks), tinggi = px * (elegan ? 1.36 : 1.42);
  c.translate(sisi ? w * 0.137 : lebar ? w * 0.05 + px * 0.4 : w / 2, sisi ? h * 0.42 : lebar ? h * 0.12 + tinggi * (l.length - 1) / 2 : h * 0.135); const kiri = lebar && !sisi; if (!elegan) c.rotate(lebar ? -0.02 : -0.035); c.globalAlpha = 1 - keluar;
  l.forEach((r, j) => {
    const u = (t - mulai - j * 0.12) / (elegan ? 0.5 : 0.3), m = elegan ? 1 : pantul(u), y = letak(l, j, tinggi), W = r.lebar + px * 0.8;
    if (u <= 0 || m <= 0) return;
    c.save(); c.translate(kiri ? r.lebar / 2 : 0, y); c.scale(m, m);
    if (elegan) { c.globalAlpha *= halus(u); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = px * 0.5 * skala(c); c.fillStyle = j === l.length - 1 && l.length > 1 ? muda(warna) : '#fff'; for (let n = 0; n < 2; n++) r.forEach(({ k, x }) => c.fillText(k, x - r.lebar / 2, 0)); } else {
      c.fillStyle = '#0005'; kotak(c, -W / 2 + px * 0.06, -tinggi / 2 + px * 0.1, W, tinggi * 0.98, px * 0.22);
      c.fillStyle = warna; kotak(c, -W / 2, -tinggi / 2, W, tinggi * 0.98, px * 0.22);
      c.fillStyle = '#1b0d05'; r.forEach(({ k, x }) => c.fillText(k, x - r.lebar / 2, px * 0.05));
    }
    c.restore();
  });
  c.restore();
}
