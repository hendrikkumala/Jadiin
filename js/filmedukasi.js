// Bagian film untuk template Video edukasi: tulisan penting (angka atau istilah) dan kartu penutup berisi kesimpulan dan sumbernya. Semuanya digambar app, jadi angkanya tidak pernah salah tulis.
import { HURUF, baris, warnaTeks, letakTeks } from './gayateks.js';
import { kabur, bidikWajah } from './bentuk.js';
import { besarMiring } from './kamera.js';
import { angka, barisSumber, papanTahun, INFO_SEHAT } from './edukasi.js';

export const LAMA_EDU = 5.6;
const jepit = (x) => Math.min(1, Math.max(0, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); }, lompat = (x) => { const t = jepit(x) - 1; return 1 + t * t * (2.4 * t + 1.4); };
const polos = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
// Papannya muncul tepat saat angkanya atau istilahnya diucapkan. Kalau tidak ketemu, di sepertiga awal kalimatnya.
function waktuPapan(f, i) {
  const b = f.babak[i], { besar } = f.e.cerita.adegan[i].papan, [n] = angka(besar), kata = besar.split(/\s+/).map(polos).filter((x) => x.length > 2);
  const k = b.kata.find((x) => (n !== undefined ? angka(x.teks).has(n) : kata.includes(polos(x.teks))));
  const awal = i === 0 && f.atur.judul ? Math.min(2, b.lama - 0.2) + 0.12 : 0.25; // jangan bertabrakan dengan kartu judul
  return Math.max(b.mulai + awal, Math.min(k ? k.dari - 0.12 : b.ucap + b.bicara * 0.3, b.mulai + b.lama - 1.5));
}
// "7 jam" dihitung naik dari 0, supaya matanya ikut.
function hitungNaik(teks, u) {
  const m = /^(\D{0,3})(\d{1,3})(\D.*|)$/.exec(teks); if (!m || u >= 1 || Number(m[2]) < 3) return teks;
  return m[1] + Math.round(Number(m[2]) * halus(u)) + m[3];
}
// Papannya tidak boleh menutupi wajah. Letak kepala datang dari Pemeriksa Gambar, lalu dihitung letaknya di layar selama papannya tampil, karena kameranya bergerak.
// kamera(t) = { z, y, klip } pada detik itu. Belum diketahui letak kepalanya = di atas.
export const LETAK_PAPAN = [['', 'Otomatis'], ['atas', 'Atas'], ['bawah', 'Bawah']];
const ATAS = 0.09, BAWAH = 0.655;
function kepalaDiLayar(f, i, waktu, w, h, kamera) {
  const a = f.e.cerita.adegan[i], g = f.gambar[i], muka = a.wajah?.foto === a.foto ? a.wajah.kotak : null, isi = a.lihat?.foto === a.foto && a.lihat.kepala || (muka && [muka[1], muka[3]]);
  const l = waktu.map((t) => {
    const k = kamera(t); let [y0, y1] = isi || [], lw = g.width, lh = g.height;
    if (k.klip && f.klip[i].atur.di !== undefined && muka) { const r = bidikWajah(lw, lh, muka); [y0, y1] = [muka[1], muka[3]].map((y) => (y * lh - r.y) / r.h); lw = r.w; lh = r.h; } // gambar video bicara sudah didekatkan
    if (y0 === undefined) return null;
    const gh = lh * Math.max(w / lw, h / lh) * k.z; return [y0, y1].map((y) => 0.5 + (((h - gh) / 2 * (1 + k.y) + y * gh) / h - 0.5) * besarMiring(k, w, h));
  }).filter(Boolean);
  return l.length ? [Math.min(...l.map((x) => x[0])), Math.max(...l.map((x) => x[1]))] : null;
}
function letakPapan(f, i, waktu, w, h, H, kamera) {
  const { letak } = f.e.cerita.adegan[i].papan; if (letak) return letak;
  // Teks yang diucapkan digeser sendiri oleh pengguna: tulisan penting mengalah supaya tidak bertumpuk.
  const geser = f.atur.teks ? letakTeks(f.atur, w <= h) : null; if (geser !== null && geser < 0.74) return geser < 0.38 ? 'bawah' : 'atas';
  const k = w > h ? null : kepalaDiLayar(f, i, waktu, w, h, kamera); if (!k) return 'atas';
  const tutup = (a, z) => Math.max(0, Math.min(z, k[1]) - Math.max(a, k[0])), T = H / h, atas = tutup(ATAS, ATAS + T);
  return atas > 0.025 && tutup(BAWAH - T, BAWAH) < atas ? 'bawah' : 'atas';
}
export function lukisPapan(c, f, i, t, w, h, kamera) {
  const a = f.e.cerita.adegan[i]; if (f.atur.papan === false || !a?.papan?.besar) return;
  if (papanTahun(f.e, a)) { lukisTahun(c, f, i, t, w, h, kamera); return; }
  const b = f.babak[i], dari = waktuPapan(f, i), sampai = b.mulai + b.lama, u = t - dari; if (u <= 0 || t >= sampai) return;
  const lebar = w > h, S = Math.min(w, h), maks = lebar ? w * 0.27 : w * 0.74, { besar, kecil } = a.papan, keluar = halus((t - sampai + 0.2) / 0.2), m = lompat(u / 0.34);
  let px = S * (lebar ? 0.125 : 0.142); c.save(); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const kata = besar.split(/\s+/); let l;
  for (; ; px *= 0.94) { c.font = HURUF(px, 900); l = baris(c, kata, maks); if (px < S * 0.06 || l.length === 1 || l.length === 2 && px < S * 0.1 && l.every((r) => r.lebar <= maks)) break; }
  const pk = S * (lebar ? 0.042 : 0.047); c.font = HURUF(pk, 650); const k = kecil ? baris(c, kecil.split(/\s+/), Math.max(maks * 0.92, S * 0.42)) : [];
  const T = px * 1.04, Tk = pk * 1.26, isi = Math.max(...l.map((r) => r.lebar), ...k.map((r) => r.lebar)), W = isi + S * 0.105, H = l.length * T + (k.length ? k.length * Tk + pk * 0.36 : 0) + S * 0.062;
  const x = lebar ? w - W / 2 - w * 0.035 : w / 2, bawah = letakPapan(f, i, [dari, (dari + sampai) / 2, sampai], w, h, H, kamera) === 'bawah', y = bawah ? h * BAWAH - H / 2 : h * (lebar ? 0.07 : ATAS) + H / 2;
  c.translate(x, y); c.scale(Math.max(0.01, m), Math.max(0.01, m)); c.globalAlpha = Math.min(1, u / 0.12) * (1 - keluar);
  const R = S * 0.032; c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.roundRect(-W / 2, -H / 2 + S * 0.012, W, H, R); c.fill();
  c.fillStyle = '#1b1a1c'; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, R); c.fill();
  c.lineWidth = S * 0.0055; c.strokeStyle = warnaTeks(f.atur); c.beginPath(); c.roundRect(-W / 2 + S * 0.012, -H / 2 + S * 0.012, W - S * 0.024, H - S * 0.024, R * 0.68); c.stroke();
  // Selama menghitung naik, letak hurufnya memakai angka akhirnya supaya tidak bergeser.
  const tampil = hitungNaik(besar, u / 0.55); let Y = -H / 2 + S * 0.031 + px * 0.82; c.font = HURUF(px, 900); c.fillStyle = warnaTeks(f.atur); c.textAlign = 'center';
  if (l.length === 1) c.fillText(tampil, 0, Y); else l.forEach((r, j) => c.fillText(r.map((q) => q.k).join(' '), 0, Y + j * T));
  Y += (l.length - 1) * T + pk * 1.3 + px * 0.12; c.font = HURUF(pk, 650); c.fillStyle = '#fff'; k.forEach((r, j) => c.fillText(r.map((q) => q.k).join(' '), 0, Y + j * Tk));
  c.restore();
}

// Sejarah: tahunnya besar di layar selama adegannya, bergulir dari tahun sebelumnya, dengan garis waktu kecil di bawahnya.
const PISAH = /^(\D*)(\d{3,4})(\D*)$/;
function lukisTahun(c, f, i, t, w, h, kamera) {
  const l = f.e.cerita.adegan, { besar, kecil } = l[i].papan, daftar = l.map((_, j) => j).filter((j) => papanTahun(f.e, l[j])), k = daftar.indexOf(i), lalu = k ? l[daftar[k - 1]].papan.besar : '', nyambung = k > 0 && daftar[k - 1] === i - 1;
  const b = f.babak[i], dari = b.mulai + (i === 0 && f.atur.judul ? Math.min(2, b.lama - 0.2) + 0.12 : 0), sampai = b.mulai + b.lama, u = t - dari; if (u < 0 || t >= sampai) return;
  const lebar = w > h, S = Math.min(w, h), maks = lebar ? w * 0.4 : w * 0.84, gulir = halus((u - 0.12) / 0.8), putus = daftar[k + 1] !== i + 1, alfa = (nyambung ? 1 : halus(u / 0.3)) * (putus ? 1 - halus((t - sampai + 0.2) / 0.2) : 1);
  const x1 = PISAH.exec(besar), x0 = PISAH.exec(lalu), angkanya = x1 && x0; // keduanya berangka: angkanya bergulir. Selain itu tulisannya naik dari bawah.
  let px = S * (lebar ? 0.19 : 0.25); c.save(); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (c.font = HURUF(px, 900); px > S * 0.07 && c.measureText(besar).width > maks; px *= 0.94) c.font = HURUF(px * 0.94, 900);
  const pk = S * (lebar ? 0.044 : 0.052); c.font = HURUF(pk, 700); const baris2 = kecil ? baris(c, kecil.split(/\s+/), maks) : [], W = Math.min(maks, S * 0.62), H = px * 0.86 + S * 0.05 + baris2.length * pk * 1.24;
  const bawah = letakPapan(f, i, [dari, (dari + sampai) / 2, sampai], w, h, H, kamera) === 'bawah', y = bawah ? h * BAWAH - H : h * (lebar ? 0.07 : ATAS - 0.02), x = lebar ? w * 0.045 : w / 2, kiri = lebar ? x : x - W / 2;
  c.globalAlpha = alfa;
  // Dasar gelap yang memudar, supaya angkanya terbaca di gambar apa pun tanpa kotak.
  const y0 = bawah ? y - S * 0.14 : 0, y1 = y + H + S * (bawah ? 0.1 : 0.16), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, bawah ? 'rgba(10,9,11,0)' : 'rgba(10,9,11,.66)'); g.addColorStop(bawah ? 0.35 : 0.6, 'rgba(10,9,11,.58)'); g.addColorStop(1, 'rgba(10,9,11,0)'); c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0);
  const tulis = (s, Y, ukur, warna, a = 1) => { c.font = HURUF(ukur, ukur === px ? 900 : 700); c.textAlign = lebar ? 'left' : 'center'; c.globalAlpha = alfa * a; c.lineWidth = ukur * 0.07; c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeText(s, x, Y); c.fillStyle = warna; c.fillText(s, x, Y); };
  const dasar = y + px * 0.78;
  if (angkanya) tulis(x1[1] + Math.round(Number(x0[2]) + (Number(x1[2]) - Number(x0[2])) * gulir) + x1[3], dasar, px, '#fff');
  else { const m = halus(u / 0.45); if (nyambung && m < 1) tulis(lalu, dasar - m * px * 0.35, px, '#fff', 1 - m); tulis(besar, dasar + (1 - m) * px * 0.35, px, '#fff', k || u < 0.45 ? m : 1); }
  // Garis waktu: satu titik untuk tiap tahun di video ini.
  const warna = warnaTeks(f.atur), Y = dasar + S * 0.045, letak = (j) => (daftar.length > 1 ? j / (daftar.length - 1) : 0.5), maju = k ? letak(k - 1) + (letak(k) - letak(k - 1)) * gulir : letak(k), r = S * 0.0085;
  c.globalAlpha = alfa; c.fillStyle = 'rgba(255,255,255,.42)'; c.fillRect(kiri, Y - S * 0.002, W, S * 0.004); c.fillStyle = warna; c.fillRect(kiri, Y - S * 0.003, W * maju, S * 0.006);
  daftar.forEach((_, j) => { c.fillStyle = letak(j) <= maju + 0.001 ? warna : '#bdb8b4'; c.beginPath(); c.arc(kiri + W * letak(j), Y, r * (j === k ? 1 + 0.9 * halus((gulir - 0.7) / 0.3) : 1), 0, 6.2832); c.fill(); });
  baris2.forEach((q, j) => tulis(q.map((z) => z.k).join(' '), Y + S * 0.03 + pk * (0.84 + j * 1.24), pk, '#fff', nyambung ? halus((u - 0.35) / 0.3) : halus((u - 0.25) / 0.3)));
  c.restore();
}

// Kartu penutup: kesimpulan, dua atau tiga hal yang harus diingat, sumbernya, dan tanda info umum untuk topik kesehatan.
export function lukisTutupEdu(c, f, t, w, h) {
  const { besar, poin = [], sehat } = f.e.cerita.salam, u = t - f.salam.mulai, lebar = w > h, S = Math.min(w, h), warna = warnaTeks(f.atur), g = f.gambar.at(-1), z = 1.06 + 0.03 * u / f.salam.lama;
  c.save(); c.globalAlpha *= halus(u / 0.45); c.imageSmoothingQuality = 'low'; c.drawImage(kabur(g, w, h), w / 2 - w * z / 2, h / 2 - h * z / 2, w * z, h * z); c.fillStyle = 'rgba(18,17,19,.66)'; c.fillRect(0, 0, w, h); c.restore();
  const maks = lebar ? w * 0.68 : w * 0.82, isi = poin.filter(Boolean), dari = barisSumber(f.e), sumber = dari ? `Sumber: ${dari}` : '', susun = (s) => {
    const q = { px: S * 0.108 * s, pp: S * 0.06 * s, ps: S * 0.0365 * s }; c.font = HURUF(q.px, 900); q.judul = baris(c, besar.split(/\s+/).filter(Boolean), maks);
    c.font = HURUF(q.pp, 650); q.poin = isi.map((x) => baris(c, x.split(/\s+/), maks - q.pp * 2.15)); c.font = HURUF(q.ps, 500); q.sumber = sumber ? baris(c, sumber.split(/\s+/), maks) : [];
    q.tinggi = q.judul.length * q.px * 1.06 + (isi.length ? q.px * 0.42 : 0) + q.poin.reduce((n, l) => n + Math.max(q.pp * 1.72, l.length * q.pp * 1.24) + q.pp * 0.62, 0) + (sumber ? q.ps * 1.5 + q.sumber.length * q.ps * 1.36 : 0) + (sehat ? q.ps * 3.5 : 0); return q; };
  let s = 1, q = susun(1); while (s > 0.5 && (q.tinggi > h * (lebar ? 0.86 : 0.72) || q.judul.some((r) => r.lebar > maks))) q = susun(s *= 0.95);
  const kiri = w / 2 - maks / 2; let y = h * (lebar ? 0.5 : 0.48) - q.tinggi / 2;
  c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = HURUF(q.px, 900); c.fillStyle = '#fff';
  q.judul.forEach((r, j) => { const m = lompat((u - 0.12 - j * 0.1) / 0.4), Y = y + q.px * 0.84 + j * q.px * 1.06; c.save(); c.globalAlpha = halus((u - 0.12 - j * 0.1) / 0.2); c.translate(0, (1 - m) * q.px * 0.5); c.fillText(r.map((x) => x.k).join(' '), kiri, Y); c.restore(); });
  y += q.judul.length * q.px * 1.06 + (isi.length ? q.px * 0.42 : 0);
  q.poin.forEach((l, j) => {
    const w0 = 0.55 + j * 0.42, m = lompat((u - w0) / 0.36), tinggi = Math.max(q.pp * 1.72, l.length * q.pp * 1.24), r = q.pp * 0.82;
    if (u > w0) {
      c.save(); c.globalAlpha = halus((u - w0) / 0.18); c.fillStyle = warna; c.beginPath(); c.arc(kiri + r, y + tinggi / 2, Math.max(0.01, r * m), 0, 6.2832); c.fill(); c.fillStyle = '#1b1310'; c.textAlign = 'center'; c.font = HURUF(q.pp * 0.98, 900); c.fillText(String(j + 1), kiri + r, y + tinggi / 2 + q.pp * 0.35);
      c.textAlign = 'left'; c.font = HURUF(q.pp, 650); c.fillStyle = '#fff'; l.forEach((b, n) => c.fillText(b.map((x) => x.k).join(' '), kiri + q.pp * 2.15 + (1 - halus((u - w0) / 0.35)) * q.pp * 0.5, y + tinggi / 2 + (n - (l.length - 1) / 2) * q.pp * 1.24 + q.pp * 0.35)); c.restore();
    }
    y += tinggi + q.pp * 0.62;
  });
  const m = halus((u - 0.7 - isi.length * 0.42) / 0.4); c.globalAlpha = m;
  if (sumber) { y += q.ps * 0.5; c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(kiri, y, maks * m, Math.max(1, S * 0.002)); y += q.ps; c.font = HURUF(q.ps, 500); c.fillStyle = '#e3ded8'; q.sumber.forEach((r, j) => c.fillText(r.map((x) => x.k).join(' '), kiri, y + q.ps * 0.84 + j * q.ps * 1.36)); y += q.sumber.length * q.ps * 1.36; }
  if (sehat) { y += q.ps * 0.9; c.font = HURUF(q.ps, 700); const W = c.measureText(INFO_SEHAT).width + q.ps * 1.7, H = q.ps * 2.1; c.lineWidth = Math.max(1.5, S * 0.003); c.strokeStyle = warna; c.beginPath(); c.roundRect(kiri, y, W, H, H / 2); c.stroke(); c.fillStyle = '#fff'; c.fillText(INFO_SEHAT, kiri + q.ps * 0.85, y + H / 2 + q.ps * 0.35); }
  c.restore();
}
