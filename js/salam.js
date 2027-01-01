// Kartu ucapan di akhir video, dipakai template Ucapan & momen. hias '' = tanpa hiasan. e.cerita.salam = { besar, kecil, hias }
import { kabur } from './bentuk.js';
import { baris, HURUF, SERIF } from './gayateks.js';
import { lukisEfek } from './efek.js';
import { HIAS } from './momen.js';

export { HIAS };
export const LAMA_SALAM = 3.6, NAMA_HIAS = { konfeti: 'Konfeti', kelopak: 'Kelopak', kilau: 'Kilau', bokeh: 'Lampu', lampion: 'Lampion', kembangapi: 'Kembang api', salju: 'Salju' };
const halus = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export function lukisSalam(c, f, t, w, h) {
  const { besar, kecil, hias } = f.e.cerita.salam, u = t - f.salam.mulai, datar = w > h, S = Math.min(w, h), g = f.gambar.at(-1);
  c.save(); c.globalAlpha *= halus(u / 0.5);
  // Latarnya bergerak pelan supaya tidak terasa seperti layar mati.
  const z = 1.06 + 0.03 * u / f.salam.lama; c.imageSmoothingQuality = 'low'; c.drawImage(kabur(g, w, h), w / 2 - w * z / 2, h / 2 - h * z / 2, w * z, h * z);
  c.restore();
  if (HIAS.includes(hias)) lukisEfek(c, { efek: [{ id: hias, kuat: 2 }], babak: [{ mulai: f.salam.mulai, lama: f.salam.lama }] }, 0, t, w, h, halus(u / 0.6));
  c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = S * 0.02;
  const maks = datar ? w * 0.7 : w * 0.84, kata = besar.split(/\s+/).filter(Boolean);
  let px = S * 0.112, l = [];
  for (; px > S * 0.05; px *= 0.93) { c.font = SERIF(px); l = baris(c, kata, maks); if (l.length <= 3 && l.every((r) => r.lebar <= maks)) break; }
  const pk = S * 0.043; c.font = HURUF(pk, 500);
  const k = kecil ? baris(c, kecil.split(/\s+/), maks) : [], T = px * 1.2, garis = S * 0.06, tinggi = l.length * T + (k.length ? garis * 2 + k.length * pk * 1.4 : 0);
  let y = h / 2 - tinggi / 2 + px * 0.86;
  c.font = SERIF(px); c.fillStyle = '#fffaf1';
  l.forEach((r, j) => { const m = halus((u - 0.35 - j * 0.16) / 0.6); c.globalAlpha = m; r.forEach(({ k: x, x: X }) => c.fillText(x, w / 2 - r.lebar / 2 + X, y + j * T + (1 - m) * px * 0.2)); });
  if (k.length) {
    const m = halus((u - 0.9) / 0.6); y += (l.length - 1) * T + garis + px * 0.1;
    c.globalAlpha = m; c.fillStyle = '#f2c98a'; c.fillRect(w / 2 - S * 0.09 * m, y, S * 0.18 * m, Math.max(2, S * 0.0035));
    y += garis * 0.75 + pk * 0.8; c.font = HURUF(pk, 500); c.fillStyle = '#f3e6d3'; k.forEach((r, j) => r.forEach(({ k: x, x: X }) => c.fillText(x, w / 2 - r.lebar / 2 + X, y + j * pk * 1.4)));
  }
  c.restore();
}
