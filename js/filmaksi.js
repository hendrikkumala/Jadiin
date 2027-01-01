// Film "Aksi romantis": pembuka berkelebat, kain yang menyapu layar di tiap pergantian kehidupan, hentakan, bara, kelopak, dan teks narator.
// Semuanya digambar di kanvas, jadi pratinjau dan file akhirnya sama. Tidak memakai c.filter karena Safari tidak mendukungnya.
import { besarTeks } from './gayateks.js';
import { LAMA_AKSI, bendaDari } from './zaman.js';
import { acakan } from './musik.js';
import { berwajah, TANDA_AI } from './wajah.js';
import { ruang } from './bentuk.js';

const TERANG = '#fbf4ea', REDUP = '#f0dfc8', EMAS = '#ffcf7d', SAPU = 0.38, AWALAN = 0.35, SISA = 0.5;
const jepit = (x) => Math.min(1, Math.max(0, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); };
const JUDUL = (px) => `400 ${px}px Marcellus, Georgia, serif`, TEKS = (px, tebal = 620) => `${tebal} ${px}px Archivo, system-ui, sans-serif`;
export const muatHuruf = () => Promise.all(['400 90px Marcellus', '620 60px Archivo', '750 60px Archivo'].map((x) => document.fonts?.load(x, 'Aa').catch(() => {})));

// Kalimat pertama video dibacakan selama pembukanya, jadi tidak ikut dihitung sebagai lama adegan 1.
const pertama = (a) => a.zaman === 0 && a.babak === 'dia1';
const lamaPembuka = (a) => { const l = a.narasi.trim().split(/(?<=[.!?…]["”']?)\s+/); return Math.min(6.5, Math.max(2.4, (a.suara?.detik || 0) * l[0].length / Math.max(1, a.narasi.trim().length))); };
// Lama satu adegan: sepanjang kalimatnya, tapi tidak lebih pendek dari lama dasarnya.
export const lamaBabak = (a) => { const bicara = (a.suara?.detik || 0) - (pertama(a) && a.suara ? lamaPembuka(a) : 0); return Math.max(a.detik, bicara > 0 ? AWALAN + bicara + SISA : 0); };
// Perkiraan lama seluruh filmnya, sebelum atau sesudah ada suaranya.
export const lamaFilm = (e) => { const a = e.cerita.adegan; return (a[0].suara?.detik ? lamaPembuka(a[0]) : LAMA_AKSI.pembuka) + a.reduce((n, x) => n + lamaBabak(x), 0) + LAMA_AKSI.penutup; };
// suara[i] = { u: { dari, sampai, keras }, kata: [{ teks, dari, sampai }] } dalam detik rekamannya, atau null kalau adegannya tanpa kalimat.
// Kalimat pertama video adalah pembukanya: dibacakan selama potongan adegan berkelebat.
const perKalimat = (kata) => kata.reduce((l, k) => { if (!l.length || /[.!?…]["”']?$/.test(l.at(-1).at(-1).teks)) l.push([]); l.at(-1).push(k); return l; }, []);
export function waktuAksi(e, suara) {
  const l = e.cerita.adegan, babak = [], s0 = suara[0];
  let t = 0, batas = 0;
  if (s0) {
    const k = perKalimat(s0.kata)[1]?.[0];
    t = Math.min(6.5, Math.max(2.4, 0.15 + (k ? k.dari - s0.u.dari - 0.12 : s0.u.sampai - s0.u.dari + 0.25)));
    batas = t;
  }
  l.forEach((a, i) => {
    const s = suara[i], bicara = s ? s.u.sampai - s.u.dari : 0, ucap = !i ? 0.15 : t + AWALAN + (a.zaman !== l[i - 1].zaman ? 0.15 : 0);
    const lama = Math.max(a.detik, s ? ucap + bicara + SISA - t : 0);
    const kata = (s?.kata || []).map((k) => ({ ...k, dari: ucap + k.dari - s.u.dari, sampai: ucap + k.sampai - s.u.dari }));
    babak.push({ mulai: t, lama, ucap, bicara, u: s?.u, kata, kalimat: perKalimat(kata), potong: [], ganti: null, baru: a.zaman !== l[i - 1]?.zaman });
    t += lama;
  });
  // Pembuka: enam kelebatan dari adegan yang paling seru di belakang. Pernikahannya tidak dibocorkan.
  const akhir = l.length - 1, urut = [...l.keys()].filter((i) => i > 1 && i < akhir), nilai = (i) => (l[i].aksi?.kuat ? 2 : 0) + (l[i].babak === 'temu' ? 1 : 0), pilih = urut.sort((a, b) => nilai(b) - nilai(a) || a - b).slice(0, 6).sort((a, b) => a - b);
  // Diselang-seling supaya zamannya berganti-ganti.
  const acak = [0, 3, 1, 4, 2, 5].map((k) => pilih[k]).filter((x) => x !== undefined), kilat = batas ? acak.map((i, n) => ({ i, mulai: batas * n / acak.length, lama: batas / acak.length })) : [];
  return { babak, kilat, penutup: { mulai: t, lama: LAMA_AKSI.penutup }, durasi: t + LAMA_AKSI.penutup };
}
// Titik hentakan: [detik, kuat]. Dipakai gambar dan suaranya, supaya jatuhnya bersamaan.
export function hentakan(f) {
  const l = f.e.cerita.adegan, out = f.kilat.map((k, n) => [k.mulai, n ? 0.65 : 0.8]);
  f.babak.forEach((b, i) => { const a = l[i]; if (a.aksi?.kuat) out.push([b.mulai + 0.02, 0.6], [b.mulai + b.lama * 0.5, 1]); });
  return out;
}
export const sapuan = (f) => [...f.babak.filter((b) => b.baru && b.mulai > 0.5).map((b) => b.mulai), f.penutup.mulai];
// Adegan aksi mulai cepat lalu melambat di puncaknya. Hasil: [detik klip terpakai sampai u (0-1), laju saat itu relatif].
export const jalanAksi = (kuat, u) => (!kuat ? [u, 1] : u < 0.5 ? [u * 1.28, 1.28] : [0.64 + (u - 0.5) * 0.72, 0.72]);

// ---------- Gambar ----------
// Kamera: bergerak pelan, lalu mendekat sekali di tengah adegan pertemuan seolah pindah kamera.
// klip = adegannya video sungguhan, jadi kameranya sudah bergerak sendiri dan gambarnya tidak diperbesar mendadak.
export function kameraAksi(f, i, t, klip = false) {
  const b = f.babak[i], a = f.e.cerita.adegan[i], u = jepit((t - b.mulai) / b.lama), kilat = t < f.babak[0].mulai;
  let z = 1.02 + (klip ? 0.025 : 0.07) * u, x = 0, y = -0.15;
  if (kilat) z = 1.12;
  else if ((a.babak === 'temu' || a.babak === 'dekat') && !a.rekam && !klip && u >= 0.56) { z = 1.3 + 0.12 * (u - 0.56) / 0.44; y = -0.45; }
  // Dipegang tangan, bukan robot.
  x += 0.2 * Math.sin(t * 1.13 + i) + 0.09 * Math.sin(t * 2.71 + i * 2); y += 0.1 * Math.sin(t * 0.93 + i * 3) + 0.04 * Math.sin(t * 2.37);
  let sinar = 0;
  for (const [h, g] of f.hentak) { const e = t - h; if (e > -0.001 && e < 0.5) { const r = Math.exp(-e * 9) * g; z += 0.05 * r; x += 0.5 * r * Math.sin(e * 75 + h); y += 0.35 * r * Math.cos(e * 88 + h); if (e < 0.14) sinar = Math.max(sinar, 0.55 * g * (1 - e / 0.14)); } }
  return { z: Math.max(1.02, z), x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), sinar };
}
const kecil = (f, nama, w, h) => { f.alat ||= {}; if (!f.alat[nama]) { const k = document.createElement('canvas'); k.width = w; k.height = h; f.alat[nama] = k.getContext('2d', { willReadFrequently: nama === 'sutra' }); } return f.alat[nama]; };
// Rasa rekaman film: cahaya meluber hangat dari bagian terang, bayangan sejuk dan tidak hitam pekat, sorot lampu yang bergeser, lalu butiran film.
// Salinan kecilnya dibesarkan lagi, jadi otomatis kabur.
export function warnaAksi(c, f, t, w, h, sinar) {
  const k = kecil(f, 'cahaya', 68, 120);
  k.globalCompositeOperation = 'copy'; k.imageSmoothingQuality = 'high'; k.drawImage(c.canvas, 0, 0, w, h, 0, 0, 68, 120);
  // Nada hangatnya dititipkan di salinan kecil, jadi seluruh layar cukup dicampur sekali.
  const s = kecil(f, 'nada', 68, 120); s.globalAlpha = 1; s.drawImage(k.canvas, 0, 0); s.globalAlpha = 0.4; s.fillStyle = '#e8b48a'; s.fillRect(0, 0, 68, 120);
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.2; c.drawImage(s.canvas, 0, 0, w, h);
  k.globalCompositeOperation = 'multiply'; k.drawImage(k.canvas, 0, 0); k.drawImage(k.canvas, 0, 0); k.fillStyle = '#ffc9a0'; k.fillRect(0, 0, 68, 120);
  // Sorot hangat dari luar bingkai, bergeser pelan seperti lensa yang kena matahari. Digabung di salinan kecil supaya ringan.
  const L = kecil(f, 'sorot', 64, 64), sorot = 0.46 + 0.16 * Math.sin(t * 0.7);
  if (!f.sorot) { const g = L.createRadialGradient(32, 32, 0, 32, 32, 32); [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,150,80,${a})`)); L.fillStyle = g; L.fillRect(0, 0, 64, 64); f.sorot = true; }
  k.globalCompositeOperation = 'screen'; k.globalAlpha = sorot; k.drawImage(L.canvas, 68 * (-0.75 + 0.18 * Math.sin(t * 0.31)), 120 * (-0.4 + 0.05 * Math.cos(t * 0.23)), 102, 102); k.globalAlpha = 1;
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.36 + 0.05 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 5.9 + 1); c.drawImage(k.canvas, 0, 0, w, h);
  // Satu campuran untuk dua hal: bayangan terangkat ke biru, bagian terang turun ke kuning gading.
  c.globalCompositeOperation = 'exclusion'; c.globalAlpha = 1; c.fillStyle = '#03060a'; c.fillRect(0, 0, w, h);
  if (sinar > 0.01) { c.globalCompositeOperation = 'color-dodge'; c.globalAlpha = jepit(sinar * 0.7); c.fillStyle = '#6e5a40'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'screen'; c.globalAlpha = jepit(sinar * 0.45); c.fillStyle = '#ffd6a0'; c.fillRect(0, 0, w, h); }
  c.restore();
}
// Butiran film, berganti 24 kali per detik.
export function butirFilm(c, f, t, w, h) {
  const N = 256, sisi = Math.max(64, Math.round(N * 1.7 * Math.min(w, h) / 1080));
  if (f.pola?.sisi !== sisi) {
    const k = kecil(f, 'film', N, N), r = acakan('film'), d = k.createImageData(N, N), u = document.createElement('canvas'), g = u.getContext('2d');
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 105; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v + (r() - 0.5) * 26; d.data[i + 3] = 255; }
    k.putImageData(d, 0, 0); u.width = u.height = sisi; g.drawImage(k.canvas, 0, 0, sisi, sisi);
    f.pola = { sisi, isi: c.createPattern(u, 'repeat') }; // sudah seukuran layar, jadi tiap bingkai tinggal ditempel
  }
  const n = Math.floor(t * 24), x = n * 163 % sisi, y = n * 97 % sisi;
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.1; c.imageSmoothingEnabled = false; c.translate(-x, -y); c.fillStyle = f.pola.isi; c.fillRect(x, y, w, h); c.restore();
}
function butir(f) { const r = acakan(`${f.e.id}aksi`), satu = () => ({ x: r(), y: r(), v: 0.07 + r() * 0.1, s: r() * 0.1 - 0.02, z: 0.4 + r() * 0.6, f: r() * 6.28, p: 1.5 + r() * 2.5 }); return Array.from({ length: 40 }, satu); }
export function butiran(c, f, efek, t, w, h, kuat = 1) {
  if (efek !== 'bara' && efek !== 'kelopak') return;
  f.butir ||= butir(f);
  const S = Math.min(w, h);
  c.save();
  if (efek === 'bara') {
    c.globalCompositeOperation = 'lighter';
    const k = kecil(f, 'bara', 48, 48);
    if (!f.bara) { const g = k.createRadialGradient(24, 24, 0, 24, 24, 24); [[0, 'rgba(255,214,150,1)'], [0.12, 'rgba(255,160,70,.75)'], [0.4, 'rgba(255,95,25,.2)'], [1, 'rgba(255,70,10,0)']].forEach((x) => g.addColorStop(...x)); k.fillStyle = g; k.fillRect(0, 0, 48, 48); f.bara = true; }
    // Kebanyakan kecil dan jauh. Beberapa dekat lensa, jadi besar dan kabur.
    f.butir.forEach((d, n) => {
      const dekat = n % 9 === 0, X = ((d.x + d.s * t * 0.6 + 0.02 * Math.sin(t * 2 + d.f)) % 1 + 1) % 1 * w, Y = ((d.y - d.v * t * (dekat ? 2.4 : 1.5)) % 1.1 + 1.1) % 1.1 * h, R = S * (dekat ? 0.05 + 0.03 * d.z : 0.004 + 0.009 * d.z * d.z);
      c.globalAlpha = jepit(kuat * (dekat ? 0.13 : 0.62) * (0.6 + 0.4 * Math.sin(t * 7 + d.f)) * Math.min(1, Y / (h * 0.3)));
      c.drawImage(k.canvas, X - R, Y - R * 1.25, R * 2, R * 2.5);
    });
  } else for (const d of f.butir.slice(0, 18)) {
    const X = (((d.x + (d.s + 0.05) * t + 0.03 * Math.sin(t * 1.6 + d.f)) % 1.1 + 1.1) % 1.1 - 0.05) * w, Y = (((d.y + d.v * t) % 1.1 + 1.1) % 1.1 - 0.05) * h, R = S * 0.013 * (0.6 + d.z);
    c.save(); c.translate(X, Y); c.rotate(t * d.p + d.f); c.scale(1, 0.35 + 0.45 * Math.abs(Math.sin(t * d.p * 0.8 + d.f))); c.globalAlpha = 0.8 * kuat; c.fillStyle = d.z > 0.7 ? '#f8d2d8' : '#f2bcc6';
    c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(0, -R * 1.05, R, 0); c.quadraticCurveTo(0, R * 0.8, -R, 0); c.fill(); c.restore();
  }
  c.restore();
}
// Kain sutra yang menyapu layar dari kiri. u = 0 sampai 1. Dihitung kecil lalu dibesarkan.
export function sapu(c, f, u, ke, w, h) {
  const W = 162, H = 288, k = kecil(f, 'sutra', W, H), d = f.alat.gambar ||= k.createImageData(W, H), p = d.data, [mr, mg, mb] = bendaDari(f.e.pw)[3], depan = -0.12 + u * 2.5, ekor = depan - 1.38, fase = ke * 2.1;
  for (let j = 0, n = 0; j < H; j++) {
    const y = j / H, tepi = 0.035 * Math.sin(y * 7 + fase), lipat = 1.7 * Math.sin(y * 5 + fase + u * 5);
    for (let i = 0; i < W; i++, n += 4) {
      const x = i / W, s = (x * 0.72 + y * 0.4) / 1.12 + tepi + 0.02 * Math.sin(x * 9 - fase * 2), a = jepit((depan - s) * 40) * jepit((s - ekor) * 40);
      p[n + 3] = a * 255;
      if (!a) continue;
      const g = 0.5 + 0.5 * Math.sin(s * 26 + lipat + 1.1 * Math.sin(x * 4 - y * 3 + u * 7)), kilap = g ** 9 * 75, D = (depan - s) * 14, E = (s - ekor) * 14, L = 0.3 + 0.62 * g + 0.25 * (Math.exp(-D * D) + Math.exp(-E * E));
      p[n] = mr * L + kilap; p[n + 1] = mg * L + kilap * 0.85; p[n + 2] = mb * L + kilap * 0.8;
    }
  }
  k.putImageData(d, 0, 0); c.save(); c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(k.canvas, 0, 0, w, h); c.restore();
}
export function sapuSemua(c, f, t, w, h) { f.sapuan.forEach((s, n) => { const u = (t - s + SAPU) / (2 * SAPU); if (u > 0 && u < 1) sapu(c, f, u, n, w, h); }); }

// ---------- Tulisan ----------
// naik = sejauh apa lembarnya digeser ke atas di layar mendatar (lihat bentuk.js).
function skala(c, w, h, naik, f) { ruang(c, w, h, naik, (lebar) => { c.textAlign = 'center'; c.textBaseline = 'alphabetic'; f(lebar, w > h); }); }
function gelap(c, atas, bawah, kuat, alfa, balik) { const g = c.createLinearGradient(0, atas, 0, bawah); g.addColorStop(balik ? 1 : 0, 'rgba(8,6,6,0)'); g.addColorStop(balik ? 0 : 1, `rgba(8,6,6,${kuat})`); c.globalAlpha = jepit(alfa); c.fillStyle = g; c.fillRect(-1000, atas, 3080, bawah - atas); }
function muat(c, teks, y, px, huruf, warna, alfa) { if (!teks || alfa <= 0) return; c.font = huruf(px); const k = Math.min(1, 940 / c.measureText(teks).width); if (k < 1) c.font = huruf(px * k); c.globalAlpha = jepit(alfa); c.fillStyle = warna; c.fillText(teks, 540, y); }
// "Kehidupan kedua / Jepang, 1336" di atas gambar pertamanya, tanpa layar hitam.
// Letaknya di antara wajah dan narasi: wajah selalu di paruh atas, jadi judul di atas pernah menutupinya.
export function judulZaman(c, f, i, t, w, h) {
  const a = f.e.cerita.adegan[i], z = f.e.cerita.zaman[a.zaman], b = f.babak.find((x, n) => f.e.cerita.adegan[n].zaman === a.zaman), u = t - b.mulai;
  if (!z.atas || u < 0 || u > 3.1) return;
  const alfa = Math.min((u - 0.3) / 0.35, (3.05 - u) / 0.4);
  if (alfa <= 0) return;
  skala(c, w, h, 560, (lebar, datar) => {
    gelap(c, 860, datar ? 1640 : 1920, 0.5, alfa); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 24 * Math.min(w, h) / 1080;
    muat(c, z.atas, 1150, 44, (x) => TEKS(x, 450), REDUP, alfa); muat(c, [z.nama, z.tahun].filter(Boolean).join(', '), 1268, 112, JUDUL, TERANG, alfa);
  });
}
const polos = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
// Satu kalimat tampil utuh selama diucapkan; kata pentingnya berwarna emas.
export function teksAksi(c, f, t, w, h) {
  const n = f.babak.findIndex((x, i) => x.kata.length && t >= x.ucap - 0.06 && t < x.ucap + x.bicara + 0.4 && (i === 0 || t >= x.mulai)), b = f.babak[n];
  if (!b) return;
  const k = b.kalimat.findLastIndex((l) => t >= l[0].dari - 0.06), l = b.kalimat[k];
  if (!l) return;
  const akhir = (b.kalimat[k + 1]?.[0].dari ?? l.at(-1).sampai + 0.4) - 0.04, alfa = Math.min((t - l[0].dari + 0.06) / 0.18, (akhir - t) / 0.16);
  if (alfa <= 0) return;
  const tekan = (f.e.cerita.adegan[n].aksi?.tekan || '').split(/\s+/).map(polos).filter(Boolean), kata = l.map((x) => x.teks), dari = tekan.length ? kata.findIndex((_, i) => tekan.every((x, j) => polos(kata[i + j] || '') === x)) : -1;
  skala(c, w, h, 545, (luas, datar) => {
    const maks = 888 * Math.min(1.5, luas);
    const m = besarTeks(f.atur); gelap(c, 1160, datar ? 1625 : 1920, 0.74, alfa); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18 * Math.min(w, h) / 1080; c.font = TEKS(62 * m); c.textAlign = 'left';
    const lebar = (a, z) => c.measureText(kata.slice(a, z).join(' ')).width, spasi = c.measureText(' ').width, baris = [];
    // Baris sesedikit mungkin, lalu dirapatkan selama jumlahnya tetap, supaya panjangnya seimbang dan tidak ada kata yang sendirian.
    const susun = (batas) => { const l = []; for (let a = 0; a < kata.length;) { let z = a + 1; while (z < kata.length && lebar(a, z + 1) <= batas) z++; l.push([a, z]); a = z; } return l; }, simpan = f.alat.baris ||= new Map(), kunci = `${m}|${maks}${kata.join(' ')}`;
    if (!simpan.has(kunci)) { let l = susun(maks); for (let m = maks - 28; m > 200; m -= 28) { const x = susun(m); if (x.length > l.length || x.some(([a, z]) => lebar(a, z) > maks)) break; l = x; } simpan.set(kunci, l); }
    baris.push(...simpan.get(kunci));
    baris.forEach(([a, z], j) => {
      let x = 540 - lebar(a, z) / 2; const y = 1500 - (baris.length - 1 - j) * 77 * m + (baris.length > 2 ? 77 : 0);
      for (let i = a; i < z; i++) { c.globalAlpha = jepit(alfa); c.fillStyle = dari >= 0 && i >= dari && i < dari + tekan.length ? EMAS : TERANG; c.fillText(kata[i], x, y); x += c.measureText(kata[i]).width + spasi; }
    });
  });
}
export function penutupAksi(c, f, t, w, h) {
  const [kecil1, besar, nama, tanggal] = f.e.cerita.penutup, u = t - f.penutup.mulai, habis = jepit((f.penutup.lama - u) / 0.45), muncul = (v) => halus((u - v) / 0.6) * habis;
  c.globalAlpha = 1; c.fillStyle = '#0d0a0a'; c.fillRect(0, 0, w, h);
  butiran(c, f, 'bara', t, w, h, 0.8 * habis);
  skala(c, w, h, 500, (lebar, datar) => { muat(c, besar, 860, 150, JUDUL, TERANG, muncul(0.25)); muat(c, kecil1, 960, 48, (x) => TEKS(x, 450), REDUP, muncul(0.5)); muat(c, nama, 1210, 76, JUDUL, EMAS, muncul(0.8)); muat(c, tanggal, 1286, 40, (x) => TEKS(x, 450), '#cdbfae', muncul(1)); if (berwajah(f.p)) muat(c, TANDA_AI, datar ? 1530 : 1770, 32, (x) => TEKS(x, 450), REDUP, muncul(0.5)); });
}
