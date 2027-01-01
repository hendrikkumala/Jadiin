// Sampul video: satu gambar adegan dengan judul besar. Digambar di perangkat, tanpa biaya.
//   e.sampul = { adegan, teks, kecil, gaya, warna, letak, besar, kilas }. Yang kosong memakai bawaannya.
import { iklan, suasanaOf } from './iklan.js';
import { datar, pasangGambar, kabur } from './bentuk.js';
import { HURUF, SERIF, WARNA_TEKS } from './gayateks.js';
import { berwajah } from './wajah.js';
import { rasaJenis } from './jeniscerita.js';

export const GAYA_SAMPUL = [['tebal', 'Tebal'], ['poster', 'Poster'], ['label', 'Label'], ['elegan', 'Elegan']], LETAK = [['atas', 'Atas'], ['tengah', 'Tengah'], ['bawah', 'Bawah']];
export const KILAS = 0.5; // lama sampul tampil di akhir video, kalau diminta
const salah1 = (l, v) => (l.some(([x]) => x === v) ? v : l[0][0]);
// Bawaan: adegan pertama yang ada tokohnya, judul ceritanya, dan nomor episodenya kalau proyeknya sudah berseri.
export function sampul(p, e) {
  const s = e.sampul || {}, l = e.cerita.adegan, n = p.episode.indexOf(e) + 1;
  return {
    adegan: l[s.adegan]?.foto ? s.adegan : l[0]?.babak === 'luas' ? Math.max(0, l.findIndex((a) => a.foto && a.babak === 'temu')) : iklan(e) ? Math.max(0, l.findLastIndex((a) => a.foto)) : Math.max(0, l.findIndex((a) => a.foto && a.siapa?.length)), teks: s.teks ?? (iklan(e) && e.cerita.salam?.kecil || e.cerita.judul), kecil: s.kecil ?? (p.episode.length > 1 && !p.templat ? `Episode ${n}` : ''),
    gaya: s.gaya ? salah1(GAYA_SAMPUL, s.gaya) : iklan(e) ? suasanaOf(e.iklan.suasana)[5] : e.edu || e.ulas ? 'tebal' : p.templat || rasaJenis(p) === 'romantis' || e.cerita.salam ? 'elegan' : 'tebal', warna: salah1(WARNA_TEKS, s.warna), letak: s.letak ? salah1(LETAK, s.letak) : 'bawah', besar: Math.min(2, Math.max(1, Number(s.besar) || 1)), kilas: !!s.kilas,
  };
}
export const kunciSampul = (p, e) => (e.sampul?.kilas ? JSON.stringify(sampul(p, e)) : '');
export const ukuranSampul = (e) => (datar(e.film) ? [1920, 1080] : [1080, 1920]);

// Pembagian baris dengan huruf paling besar yang masih muat, tapi panjang barisnya tetap seimbang.
function susun(c, teks, huruf, W, H, besar, jarak, maks = 4) {
  const kata = teks.split(/\s+/).filter(Boolean), N = kata.length;
  c.font = huruf(100);
  const lebar = (a, z) => c.measureText(kata.slice(a, z).join(' ')).width;
  let baik = null;
  for (let n = 1; n <= Math.min(maks, N); n++) {
    const coba = (a, sisa) => { // baris terlebarnya sependek mungkin, lalu yang paling rata
      if (sisa === 1) return { l: [[a, N]], x: lebar(a, N), r: lebar(a, N) ** 2 };
      let m = null;
      for (let z = a + 1; z <= N - sisa + 1; z++) { const d = coba(z, sisa - 1), k = lebar(a, z), x = Math.max(k, d.x), r = d.r + k * k; if (!m || x < m.x - 0.01 || x < m.x + 0.01 && r < m.r) m = { l: [[a, z], ...d.l], x, r }; }
      return m;
    };
    const { l, x } = coba(0, n), px = Math.min(besar, W / x * 100, H / (n * jarak)), pendek = Math.min(...l.map(([a, z]) => lebar(a, z))), nilai = px * (1 - 0.4 * (1 - pendek / x));
    if (!baik || nilai > baik.nilai) baik = { nilai, px, l: l.map(([a, z]) => kata.slice(a, z).join(' ')), T: px * jarak, tinggi: n * px * jarak };
  }
  return baik;
}
const gelap = (c, x0, y0, x1, y1, w, h, kuat) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(9,7,7,0)'); g.addColorStop(0.55, `rgba(9,7,7,${kuat * 0.62})`); g.addColorStop(1, `rgba(9,7,7,${kuat})`); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const spasi = (c, teks, x, y, jarak) => { for (const h of teks) { c.fillText(h, x, y); x += c.measureText(h).width + jarak; } return x; };
const lebarSpasi = (c, teks, jarak) => [...teks].reduce((n, h) => n + c.measureText(h).width + jarak, -jarak);

export function lukisSampul(c, g, s, w, h, ai = false) {
  const lebar = w > h, U = Math.min(w, h) / 1080, warna = (WARNA_TEKS.find(([v]) => v === s.warna) || WARNA_TEKS[0])[2], potret = lebar && g.width / g.height < 1.15;
  c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; c.lineJoin = 'round';
  // Gambar tegak di sampul mendatar ditaruh di kanan, dan judulnya mendapat tempat sendiri di kiri.
  if (potret) {
    const pw = Math.round(h * 0.86), x = w - pw; c.drawImage(kabur(g, w, h), 0, 0, w, h);
    c.save(); c.beginPath(); c.rect(x, 0, pw, h); c.clip(); c.translate(x, 0); pasangGambar(c, g, pw, h, { z: s.besar, x: 0, y: -0.45 }); c.restore();
    const t = c.createLinearGradient(x, 0, x + pw * 0.34, 0); t.addColorStop(0, 'rgba(14,11,12,.72)'); t.addColorStop(1, 'rgba(14,11,12,0)'); c.fillStyle = t; c.fillRect(x, 0, pw * 0.34, h);
  } else pasangGambar(c, g, w, h, { z: s.besar, x: 0, y: s.letak === 'atas' ? 0.3 : -0.3 });
  // Daerah judul. Di profil TikTok dan Instagram sampul tegak dipotong jadi 3:4, jadi judulnya selalu di dalam potongan itu.
  const D = lebar ? (potret ? { x: 90 * U, w: w - h * 0.86 - 160 * U, atas: 90 * U, bawah: h - 90 * U } : { x: 90 * U, w: w - 180 * U, atas: 80 * U, bawah: h - 80 * U }) : { x: 70 * U, w: w - 140 * U, atas: h / 2 - w * 2 / 3 + 70 * U, bawah: h / 2 + w * 2 / 3 - (ai ? 112 : 70) * U };
  const kiri = potret || s.gaya === 'poster', tengah = potret ? D.x : kiri ? D.x : w / 2, H = (D.bawah - D.atas) * (potret ? 0.8 : lebar ? 0.62 : 0.5), teks = s.teks.trim();
  if (!potret) { const k = { label: 0.4, tebal: 0.6 }[s.gaya] || 0.74; if (s.letak === 'bawah') gelap(c, 0, h * (lebar ? 0.25 : 0.42), 0, D.bawah, w, h, k); else if (s.letak === 'atas') gelap(c, 0, h * (lebar ? 0.8 : 0.58), 0, D.atas, w, h, k); else { c.fillStyle = `rgba(9,7,7,${k * 0.5})`; c.fillRect(0, 0, w, h); } }
  const huruf = { tebal: (px) => HURUF(px, 900), poster: (px) => HURUF(px, 800), label: (px) => HURUF(px, 800), elegan: SERIF }[s.gaya], jarak = { tebal: 1.04, poster: 1.08, label: 1.34, elegan: 1.16 }[s.gaya];
  const pk = 46 * U, kecil = s.kecil.trim(), adaKecil = kecil ? pk * (s.gaya === 'elegan' ? 2.5 : 1.75) : 0, W = D.w * (s.gaya === 'label' ? 0.88 : 1);
  const x = teks ? susun(c, s.gaya === 'tebal' ? teks.toUpperCase() : teks, huruf, W, H - adaKecil, (s.gaya === 'elegan' ? 176 : 206) * U * (potret ? 0.86 : 1), jarak) : { px: 0, l: [], T: 0, tinggi: 0 };
  const total = x.tinggi + adaKecil;
  let y = s.letak === 'atas' ? D.atas : s.letak === 'bawah' ? D.bawah - total : (D.atas + D.bawah - total) / 2;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const mulaiX = (l) => (kiri ? tengah : tengah - l / 2);
  if (kecil && s.gaya !== 'elegan') {
    c.font = HURUF(pk, 700);
    const T = kecil.toUpperCase(), L = lebarSpasi(c, T, pk * 0.1);
    if (s.gaya === 'poster') { c.fillStyle = warna; c.fillRect(tengah, y + pk * 0.2, 9 * U, pk * 0.98); spasi(c, T, tengah + 30 * U, y + pk, pk * 0.1); } else { const X = mulaiX(L + pk * 0.9); c.fillStyle = warna; c.beginPath(); c.roundRect(X, y, L + pk * 0.9, pk * 1.42, pk * 0.3); c.fill(); c.fillStyle = '#1b0d05'; spasi(c, T, X + pk * 0.45, y + pk * 1.05, pk * 0.1); }
    y += adaKecil;
  }
  c.font = huruf(x.px);
  if (s.gaya === 'tebal') {
    // Baris terpanjang yang menyala: biasanya berisi kata yang paling menarik.
    const lebarnya = x.l.map((t) => c.measureText(t).width), nyala = x.l.length > 1 ? lebarnya.indexOf(Math.max(...lebarnya)) : 0;
    for (const lapis of [0, 1]) x.l.forEach((t, i) => { const X = mulaiX(lebarnya[i]), Y = y + x.T * i + x.px * 0.86; if (!lapis) { c.lineWidth = x.px * 0.17; c.strokeStyle = '#120d0b'; c.strokeText(t, X, Y + x.px * 0.03); } else { c.fillStyle = i === nyala ? warna : '#fff'; c.fillText(t, X, Y); } });
  } else if (s.gaya === 'poster') { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26 * U; x.l.forEach((t, i) => { c.fillStyle = '#fff'; c.fillText(t, tengah, y + x.T * i + x.px * 0.86); }); } else if (s.gaya === 'label') {
    const L = Math.max(...x.l.map((t) => c.measureText(t).width)), cx = kiri ? tengah + L / 2 + x.px * 0.3 : tengah, cy = y + x.tinggi / 2; c.translate(cx, cy); c.rotate(-0.035); c.translate(-cx, -cy);
    x.l.forEach((t, i) => { const l = c.measureText(t).width, X = kiri ? tengah : tengah - l / 2 - x.px * 0.3, Y = y + x.T * i; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(X + 6 * U, Y + 10 * U, l + x.px * 0.6, x.T * 0.95, x.px * 0.16); c.fill(); c.fillStyle = i % 2 ? '#fff' : warna; c.beginPath(); c.roundRect(X, Y, l + x.px * 0.6, x.T * 0.95, x.px * 0.16); c.fill(); c.fillStyle = '#1b0d05'; c.fillText(t, X + x.px * 0.3, Y + x.px * 0.99); });
  } else {
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30 * U;
    x.l.forEach((t, i) => { c.fillStyle = '#fffaf1'; c.fillText(t, mulaiX(c.measureText(t).width), y + x.T * i + x.px * 0.86); });
    if (kecil) { const Y = y + x.tinggi + pk * 0.75; c.shadowBlur = 0; c.fillStyle = warna; c.fillRect(mulaiX(150 * U), Y, 150 * U, 4 * U); c.shadowBlur = 20 * U; c.font = HURUF(pk, 500); c.fillStyle = '#f5ead9'; c.fillText(kecil, mulaiX(c.measureText(kecil).width), Y + pk * 1.5); }
  }
  c.restore();
  if (ai) {
    const X = lebar ? w - 150 * U : w / 2, Y = lebar ? 62 * U : h / 2 + w * 2 / 3 - 44 * U;
    c.save(); c.font = HURUF(27 * U, 600); c.textAlign = 'center'; c.textBaseline = 'middle'; const L = c.measureText('Dibuat dengan AI').width + 40 * U;
    c.fillStyle = 'rgba(12,9,9,.62)'; c.beginPath(); c.roundRect(X - L / 2, Y - 24 * U, L, 48 * U, 24 * U); c.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillText('Dibuat dengan AI', X, Y + 2 * U); c.restore();
  }
}
export const sampulAi = berwajah;
