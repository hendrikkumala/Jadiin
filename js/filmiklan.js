// Bagian film untuk template Iklan: potongan yang jatuh di ketukan musik, gerak kamera tangan, filter foto, dan kartu penutup.
import { butirFilm } from './filmaksi.js';
import { HURUF, SERIF, baris, warnaTeks, gayaTeks } from './gayateks.js';
import { lukisEfek } from './efek.js';
import { KETUK_ENERGIK } from './musik.js';

export const LAMA_TUTUP = 3.8, PUDAR_IKLAN = 0.1, HIAS_IKLAN = [['percik', 'Cipratan air'], ['bokeh', 'Lampu'], ['cahaya', 'Sinar'], ['', 'Tanpa']];
const halus = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }, lompat = (x) => { const t = Math.min(1, Math.max(0, x)) - 1; return 1 + t * t * (2.2 * t + 1.2); };
// Akhir adegan digeser ke ketukan berikutnya, supaya gambarnya berganti tepat di dentuman musik.
export const keKetukan = (t) => Math.ceil(t / KETUK_ENERGIK - 0.12) * KETUK_ENERGIK;

// ---------- Kamera ----------
// Gambar diam: mendekat cepat di awal, lalu bergerak pelan dengan goyangan kecil seperti dipegang tangan. Kecil saja, supaya labelnya tidak terpotong.
export function kameraIklan(b, i, t, akhir) {
  const s = Math.max(0, t - b.mulai), u = Math.min(1.2, s / b.lama), masuk = 1 - halus(s / 0.38), goyang = (a, f) => 0.05 * Math.sin(s * 1.7 * a + f + i) + 0.03 * Math.sin(s * 3.1 * a + f * 2 + i);
  if (akhir) return { z: 1.03 + 0.05 * s / (b.lama + LAMA_TUTUP) + 0.05 * masuk, x: goyang(0.6, 1) * 0.6, y: goyang(0.6, 2) * 0.6 };
  const [z, x, y] = [[1.05 + 0.07 * u, 0, 0], [1.13 - 0.06 * u, 0.3 - 0.5 * u, 0], [1.1, 0, 0.35 - 0.6 * u], [1.06 + 0.06 * u, -0.3 + 0.5 * u, 0]][i % 4];
  return { z: z + 0.09 * masuk, x: x + goyang(1, 1), y: y + goyang(1, 2) };
}

// ---------- Filter ----------
// Gambar AI ketahuan dari warnanya yang terlalu pekat, hitam yang terlalu pekat, dan permukaan yang terlalu mulus.
// Filternya menurunkan itu: warna dikurangi, bayangan diangkat, bagian terang dilunakkan dan sedikit meluber, lalu diberi butiran film.
export const FILTER = [['film', 'Film'], ['dingin', 'Dingin segar'], ['hangat', 'Hangat'], ['tanpa', 'Tanpa']];
const RASA = { // [pudar warna, nada bagian terang, nada bayangan, kuat kontras, warna luberan, gelapnya tepi]
  film: [0.17, '#fdf6ea', '#070a0e', 0.2, '#ffd9b5', 0.3], dingin: [0, '#f8fcff', '#081019', 0.16, '#e4f3ff', 0.1], hangat: [0.14, '#fff2de', '#0d0906', 0.2, '#ffc894', 0.26],
};
const kecil = (f, nama, w, h) => { f.alatFilter ||= {}; if (!f.alatFilter[nama]) { const k = document.createElement('canvas'); k.width = w; k.height = h; f.alatFilter[nama] = k.getContext('2d'); } return f.alatFilter[nama]; };
export const berfilter = (atur) => !!RASA[atur?.filter];
export function lukisFilter(c, f, t, w, h) {
  const r = RASA[f.atur.filter]; if (!r) return;
  const [pudar, terang, gelap, kontras, luber, tepi] = r, lebar = w > h, W = lebar ? 128 : 72, H = lebar ? 72 : 128, k = kecil(f, lebar ? 'datar' : 'tegak', W, H);
  k.globalCompositeOperation = 'copy'; k.globalAlpha = 1; k.imageSmoothingQuality = 'high'; k.drawImage(c.canvas, 0, 0, w, h, 0, 0, W, H);
  c.save(); c.globalAlpha = kontras; c.globalCompositeOperation = 'soft-light'; c.imageSmoothingQuality = 'high'; c.drawImage(k.canvas, 0, 0, w, h);
  // Hanya bagian yang paling terang yang tersisa, lalu dibesarkan lagi: jadi luberan cahaya yang lembut.
  k.globalCompositeOperation = 'multiply'; k.drawImage(k.canvas, 0, 0); k.drawImage(k.canvas, 0, 0); k.fillStyle = luber; k.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.17; c.drawImage(k.canvas, 0, 0, w, h);
  const isi = (cara, warna, a = 1) => { c.globalCompositeOperation = cara; c.globalAlpha = a; c.fillStyle = warna; c.fillRect(0, 0, w, h); };
  if (pudar) isi('saturation', '#808080', pudar); isi('multiply', terang); isi('screen', gelap); c.restore();
  const g = c.createRadialGradient(0, 0, 0.66, 0, 0, 1.3); g.addColorStop(0, 'rgba(6,8,12,0)'); g.addColorStop(1, `rgba(6,8,12,${tepi})`);
  c.save(); c.fillStyle = g; c.translate(w / 2, h / 2); c.scale(w / 2, h / 2); c.fillRect(-1, -1, 2, 2); c.restore();
  butirFilm(c, f, t, w, h);
}

// ---------- Kartu penutup ----------
// Produknya tetap terlihat tajam di tengah: nama dan slogan di atas, ajakan di bawah.
export function lukisPenutupIklan(c, f, t, w, h) {
  const { besar, kecil: slogan, ajakan = '', hias } = f.e.cerita.salam, u = t - f.salam.mulai, S = Math.min(w, h), lebar = w > h, elegan = gayaTeks(f.atur) === 'elegan', warna = warnaTeks(f.atur);
  const m = halus(u / 0.4), atas = c.createLinearGradient(0, 0, 0, h * (lebar ? 0.5 : 0.42)); atas.addColorStop(0, `rgba(5,9,14,${0.74 * m})`); atas.addColorStop(0.55, `rgba(5,9,14,${0.42 * m})`); atas.addColorStop(1, 'rgba(5,9,14,0)');
  c.save(); c.fillStyle = atas; c.fillRect(0, 0, w, h * 0.5);
  if (ajakan) { const b = c.createLinearGradient(0, h, 0, h * 0.68); b.addColorStop(0, `rgba(5,9,14,${0.72 * m})`); b.addColorStop(1, 'rgba(5,9,14,0)'); c.fillStyle = b; c.fillRect(0, h * 0.68, w, h * 0.32); }
  c.restore();
  if (hias) lukisEfek(c, { efek: [{ id: hias, kuat: 2 }], babak: [{ mulai: f.salam.mulai, lama: f.salam.lama }] }, 0, t, w, h, 1);
  const maks = lebar ? w * 0.72 : w * 0.86, tulis = (x) => (elegan ? SERIF(x) : HURUF(x, 900)), huruf = elegan ? besar : besar.toUpperCase();
  c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  let px = S * (elegan ? 0.15 : 0.165), l = [];
  for (; px > S * 0.055; px *= 0.94) { c.font = tulis(px); l = baris(c, huruf.split(/\s+/).filter(Boolean), maks); if (l.length <= 2 && l.every((r) => r.lebar <= maks)) break; }
  const T = px * (elegan ? 1.12 : 0.98); let y = h * (lebar ? 0.075 : 0.105) + px * 0.8, urut = 0;
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = S * 0.03; c.fillStyle = '#fff';
  l.forEach((r, j) => r.forEach(({ k: kata, x: X }) => {
    // Tiap kata naik dari balik garisnya sendiri.
    const n = elegan ? halus((u - 0.12 - 0.1 * urut) / 0.6) : lompat((u - 0.06 - 0.09 * urut) / 0.42), Y = y + j * T; urut++;
    c.save(); c.beginPath(); c.rect(0, Y - px * 1.05, w, px * 1.36); c.clip(); c.globalAlpha = Math.min(1, n * 1.6); c.fillText(kata, w / 2 - r.lebar / 2 + X, Y + (1 - n) * px * 1.1); c.restore();
  }));
  y += (l.length - 1) * T;
  if (slogan) {
    const n = halus((u - 0.45) / 0.5), p = S * 0.056, tb = elegan ? 500 : 700; c.font = HURUF(p, tb); const s = baris(c, slogan.split(/\s+/), maks); c.globalAlpha = n; y += p * 1.7;
    s.forEach((r, j) => r.forEach(({ k: kata, x: X }) => c.fillText(kata, w / 2 - r.lebar / 2 + X, y + j * p * 1.3 + (1 - n) * p * 0.6)));
  }
  if (ajakan) {
    const n = lompat((u - 0.85) / 0.45), napas = 1 + 0.018 * Math.sin(Math.max(0, u - 1.3) * 5.2); let p = S * 0.05; c.font = HURUF(p, 800);
    while (c.measureText(ajakan).width > maks - p * 2.4 && p > S * 0.028) { p *= 0.95; c.font = HURUF(p, 800); }
    const L = c.measureText(ajakan).width + p * 2.4, A = p * 2.35;
    c.translate(w / 2, h * (lebar ? 0.88 : 0.845)); c.scale(Math.max(0.001, n) * napas, Math.max(0.001, n) * napas); c.globalAlpha = Math.min(1, Math.max(0, n) * 1.4); c.shadowBlur = S * 0.025;
    c.fillStyle = warna; c.beginPath(); c.roundRect(-L / 2, -A / 2, L, A, A / 2); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#0b1118'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ajakan, 0, p * 0.04);
  }
  c.restore();
}
