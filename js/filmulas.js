// Bagian film untuk template Review & banding: layar terbagi dua, tanda kelebihan dan kekurangan, nomor peringkat, dan kartu penutup berisi skor. Semuanya digambar app, jadi nama dan angkanya tidak pernah salah tulis.
import { HURUF, baris, warnaTeks } from './gayateks.js';
import { kabur } from './bentuk.js';
import { duaSisi, barisUlas, hasilBanding, jenisUlas } from './ulas.js';

export const LAMA_ULAS = 5.4;
const jepit = (x) => Math.min(1, Math.max(0, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); }, lompat = (x) => { const t = jepit(x) - 1; return 1 + t * t * (2.4 * t + 1.4); };
const GELAP = '#1b1a1c', HIJAU = '#5fe08d', MERAH = '#ff7a6b';
const tulis = (c, l, x, y, T, rata = 'left') => { c.textAlign = rata; l.forEach((r, j) => c.fillText(r.map((q) => q.k).join(' '), x, y + j * T)); };
// Huruf dikecilkan sampai muat: paling banyak n baris dan tidak ada yang lebih lebar dari maks.
function muat(c, t, px, tebal, maks, n, kecil = 0.55) { const kata = t.split(/\s+/).filter(Boolean); let p = px, l; for (; ; p *= 0.95) { c.font = HURUF(p, tebal); l = baris(c, kata, maks); if (p < px * kecil || l.length <= n && l.every((r) => r.lebar <= maks)) break; } return { px: p, l, lebar: Math.max(0, ...l.map((r) => r.lebar)), font: HURUF(p, tebal) }; }

// ---------- Layar terbagi dua ----------
// Tiap sisi bergerak sendiri, garis tengahnya diam. Gambarnya tegak = sisi atas dan bawah, mendatar = kiri dan kanan. Kalau layarnya beda bentuk, sisinya ikut dipindah.
const menangPada = (b) => b.ucap + b.bicara * 0.62;
export function lukisDua(c, f, i, t, w, h) {
  const a = f.e.cerita.adegan[i], g = f.gambar[i], b = f.babak[i], asal = g.width <= g.height, tegak = w <= h, u = jepit((t - b.mulai) / b.lama), W = g.width, H = g.height, menang = a.ulas.menang, m = menang ? halus((t - menangPada(b)) / 0.4) : 0;
  c.save(); const alfa = c.globalAlpha;
  for (const s of [0, 1]) {
    const [sx, sy, sw, sh] = asal ? [0, s * H / 2 + (s ? H * 0.004 : 0), W, H / 2 - H * 0.004] : [s * W / 2 + (s ? W * 0.004 : 0), 0, W / 2 - W * 0.004, H], [x, y, lw, lh] = tegak ? [0, s * h / 2, w, h / 2] : [s * w / 2, 0, w / 2, h];
    const z = Math.max(lw / sw, lh / sh) * (1.03 + 0.07 * (s ? 1 - u : u) + (menang === s + 1 ? 0.03 * m : 0)), pw = lw / z, ph = lh / z;
    c.globalAlpha = alfa; c.drawImage(g, sx + (sw - pw) / 2, sy + (sh - ph) * 0.46, pw, ph, x, y, lw, lh);
    if (menang && menang !== s + 1 && m > 0) { c.globalAlpha = alfa * 0.5 * m; c.fillStyle = '#121113'; c.fillRect(x, y, lw, lh); }
  }
  c.globalAlpha = alfa; const S = Math.min(w, h), G = S * 0.009; c.fillStyle = '#fff'; if (tegak) c.fillRect(0, h / 2 - G / 2, w, G); else c.fillRect(w / 2 - G / 2, 0, G, h);
  c.restore();
}

// ---------- Tulisan di layar ----------
// Layar tegak terbagi dua: semua tulisannya menempel di garis tengah. Di tes asli kepala orang hampir selalu ada di bagian atas tiap sisi, jadi dulu tertutup.
function kotak(c, x, y, W, H, S, garis) {
  const R = S * 0.03; c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.roundRect(x, y + S * 0.011, W, H, R); c.fill(); c.fillStyle = GELAP; c.beginPath(); c.roundRect(x, y, W, H, R); c.fill();
  if (garis) { c.lineWidth = S * 0.0075; c.strokeStyle = garis; c.beginPath(); c.roundRect(x + S * 0.008, y + S * 0.008, W - S * 0.016, H - S * 0.016, R * 0.78); c.stroke(); }
}
function bulat(c, x, y, r, warna, tanda, S) {
  c.fillStyle = warna; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.strokeStyle = GELAP; c.lineWidth = r * 0.28; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (tanda === 'cek') { c.moveTo(x - r * 0.42, y + r * 0.04); c.lineTo(x - r * 0.1, y + r * 0.36); c.lineTo(x + r * 0.46, y - r * 0.34); c.stroke(); }
  else if (tanda === '+' || tanda === '-') { c.moveTo(x - r * 0.46, y); c.lineTo(x + r * 0.46, y); if (tanda === '+') { c.moveTo(x, y - r * 0.46); c.lineTo(x, y + r * 0.46); } c.stroke(); }
  else { c.fillStyle = GELAP; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = HURUF(r * 1.25, 900); c.fillText(tanda, x, y + r * 0.45); }
}
// Muncul dengan sedikit pantulan dari titik x, y.
function muncul(c, u, x, y, f) { if (u <= 0) return; const m = Math.max(0.01, lompat(u / 0.34)); c.save(); c.globalAlpha *= Math.min(1, u / 0.12); c.translate(x, y); c.scale(m, m); f(); c.restore(); }
export function lukisUlas(c, f, i, t, w, h) {
  const a = f.e.cerita.adegan[i], x = a?.ulas; if (!x || f.atur.papan === false) return;
  const m = f.e.ulas, b = f.babak[i], S = Math.min(w, h), tegak = w <= h, warna = warnaTeks(f.atur), u = t - b.mulai - (i === 0 && f.atur.judul && x.jenis !== 'buka' ? Math.min(2, b.lama - 0.2) : 0), keluar = halus((t - b.mulai - b.lama + 0.18) / 0.18), nama = (k) => m.benda[x.benda[k]]?.nama || '', dua = duaSisi(a);
  c.save(); c.textBaseline = 'alphabetic'; c.globalAlpha *= 1 - keluar;
  if (dua && x.jenis === 'buka') {
    for (const k of [0, 1]) { const q = muat(c, nama(k), S * 0.1, 900, tegak ? w * 0.84 : w * 0.38, 2), T = q.px * 1.04, W = q.lebar + S * 0.09, H = q.l.length * T + S * 0.05, [X, Y] = tegak ? [w / 2, k ? h * 0.5 + S * 0.16 + H / 2 : h * 0.5 - S * 0.16 - H / 2] : [w * (k ? 0.75 : 0.25), h * 0.62]; muncul(c, u - 0.25 - k * 0.35, X, Y, () => { kotak(c, -W / 2, -H / 2, W, H, S); c.font = q.font; c.fillStyle = k ? warna : '#fff'; tulis(c, q.l, 0, -H / 2 + S * 0.025 + q.px * 0.82, T, 'center'); }); }
    muncul(c, u - 0.45, w / 2, h / 2, () => { const r = S * 0.088; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fill(); c.fillStyle = GELAP; c.beginPath(); c.arc(0, 0, r * 0.9, 0, 6.2832); c.fill(); c.fillStyle = warna; c.font = HURUF(r * 0.86, 900); c.textAlign = 'center'; c.fillText('VS', 0, r * 0.31); });
  } else if (dua) {
    const judul = x.judul || (x.jenis === 'simpul' ? 'Kesimpulan' : ''), { skor } = x.jenis === 'simpul' && m.bentuk === 'banding' ? hasilBanding(f.e) : {}, pusat = h * (tegak ? 0.5 : 0.05) + (tegak ? 0 : S * 0.05);
    if (judul) { const q = muat(c, judul, S * 0.062, 900, w * 0.7, 1, 0.5), W = q.lebar + S * 0.08, H = q.px * 1.62; muncul(c, u - 0.15, w / 2, pusat, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-W / 2, -H / 2 + S * 0.01, W, H, H / 2); c.fill(); c.fillStyle = warna; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, H / 2); c.fill(); c.fillStyle = GELAP; c.font = q.font; c.textAlign = 'center'; c.fillText(judul, 0, q.px * 0.35); }); }
    for (const k of [0, 1]) {
      const unggul = x.menang === k + 1 && t >= menangPada(b), maks = tegak ? w * 0.62 : w * 0.36, isi = x.isi?.[k] || '', qn = muat(c, nama(k), S * (isi ? 0.043 : 0.064), isi ? 700 : 900, maks, 1, 0.6), q = isi ? muat(c, isi, S * 0.066, 900, maks, 2) : null, T = (q?.px || 0) * 1.06, sk = skor ? `${skor[k]} poin` : '';
      c.font = HURUF(S * 0.04, 800); const ls = sk ? c.measureText(sk).width + S * 0.07 : 0, W = Math.max(qn.lebar + ls, q?.lebar || 0) + S * 0.075, H = S * 0.05 + qn.px * 1.1 + (q ? q.l.length * T + S * 0.008 : 0), [X, Y] = tegak ? [w * 0.045, k ? h * 0.5 + S * 0.078 : h * 0.5 - S * 0.078 - H] : [k ? w * 0.525 : w * 0.03, h * 0.17];
      muncul(c, u - 0.4 - k * 0.3, X, Y, () => {
        kotak(c, 0, 0, W, H, S, unggul ? HIJAU : ''); let y = S * 0.025 + qn.px * 0.86; c.font = qn.font; c.fillStyle = isi ? '#d9d4ce' : '#fff'; tulis(c, qn.l, S * 0.036, y, 0);
        if (sk) { c.font = HURUF(S * 0.04, 800); c.fillStyle = warna; c.textAlign = 'right'; c.fillText(sk, W - S * 0.036, y); }
        if (q) { y += S * 0.008 + q.px * 1.0; c.font = q.font; c.fillStyle = '#fff'; tulis(c, q.l, S * 0.036, y, T); }
        if (unggul) { const r = S * 0.041 * Math.max(0.01, lompat((t - menangPada(b)) / 0.34)); bulat(c, W, 0, r, HIJAU, 'cek', S); }
      });
    }
  } else if (x.jenis === 'urut') {
    const no = x.benda[0] + 1, juara = no === 1, r = S * (juara ? 0.125 : 0.105), q = muat(c, nama(0), S * (juara ? 0.088 : 0.078), 900, tegak ? w * 0.6 : w * 0.34, 2), k = x.judul ? muat(c, x.judul, S * 0.045, 650, tegak ? w * 0.6 : w * 0.34, 2) : null, T = q.px * 1.04, Tk = (k?.px || 0) * 1.25;
    const isi = Math.max(q.lebar, k?.lebar || 0), W = isi + r * 2 + S * 0.12, H = Math.max(r * 2 + S * 0.04, q.l.length * T + (k ? k.l.length * Tk + S * 0.012 : 0) + S * 0.06), X = tegak ? w / 2 : W / 2 + w * 0.03, Y = h * (tegak ? 0.075 : 0.06) + H / 2;
    muncul(c, u - 0.2, X, Y, () => { kotak(c, -W / 2, -H / 2, W, H, S, juara ? warna : ''); bulat(c, -W / 2 + r + S * 0.03, 0, r, warna, String(no), S); const X0 = -W / 2 + r * 2 + S * 0.065; let y = -(q.l.length * T + (k ? k.l.length * Tk + S * 0.012 : 0)) / 2 + q.px * 0.84; c.font = q.font; c.fillStyle = '#fff'; tulis(c, q.l, X0, y, T); if (k) { y += (q.l.length - 1) * T + S * 0.012 + k.px * 1.24; c.font = k.font; c.fillStyle = '#d9d4ce'; tulis(c, k.l, X0, y, Tk); } });
  } else if (x.judul) {
    const tanda = { plus: '+', minus: '-' }[x.jenis] || '', latar = x.jenis === 'plus' ? HIJAU : x.jenis === 'minus' ? MERAH : warna, r = tanda ? S * 0.055 : 0, q = muat(c, x.judul, S * 0.076, 900, tegak ? w * 0.64 : w * 0.34, 2), T = q.px * 1.06, kecil = tanda ? jenisUlas(x.jenis)[1] : '', pk = S * 0.036;
    const X0 = tanda ? r * 2 + S * 0.03 : 0, W = X0 + Math.max(q.lebar, kecil ? S * 0.2 : 0) + S * 0.085, H = q.l.length * T + (kecil ? pk * 1.3 : 0) + S * 0.058, X = tegak ? w / 2 : W / 2 + w * 0.03, Y = h * (tegak ? 0.085 : 0.06) + H / 2;
    muncul(c, u - 0.3, X, Y, () => { kotak(c, -W / 2, -H / 2, W, H, S); if (tanda) bulat(c, -W / 2 + r + S * 0.035, 0, r, latar, tanda, S); let y = -H / 2 + S * 0.029; const Xt = -W / 2 + X0 + S * 0.042; if (kecil) { y += pk; c.font = HURUF(pk, 700); c.fillStyle = latar; c.textAlign = 'left'; c.fillText(kecil, Xt, y); y += pk * 0.3; } c.font = q.font; c.fillStyle = '#fff'; tulis(c, q.l, Xt, y + q.px * 0.84, T); });
  }
  c.restore();
}

// ---------- Kartu penutup ----------
export function lukisTutupUlas(c, f, t, w, h) {
  const e = f.e, m = e.ulas, { besar, kecil } = e.cerita.salam, u = t - f.salam.mulai, S = Math.min(w, h), lebar = w > h, warna = warnaTeks(f.atur), g = f.gambar.at(-1), z = 1.06 + 0.03 * u / f.salam.lama, maks = lebar ? w * 0.7 : w * 0.84, rows = barisUlas(e), skor = m.bentuk === 'banding' ? hasilBanding(e) : null;
  c.save(); c.globalAlpha *= halus(u / 0.45); c.imageSmoothingQuality = 'low'; c.drawImage(kabur(g, w, h), w / 2 - w * z / 2, h / 2 - h * z / 2, w * z, h * z); c.fillStyle = 'rgba(18,17,19,.58)'; c.fillRect(0, 0, w, h); c.restore();
  const nilai = m.bentuk === 'review' && m.nilai ? Number(m.nilai) : 0, kaki = [m.asal && `Sumber: ${m.asal}`, !m.album && 'Gambar: ilustrasi AI'].filter(Boolean);
  const susun = (s) => {
    const q = { s, pn: S * 0.24 * s, pb: S * 0.064 * s, pk: S * 0.05 * s, pf: S * 0.033 * s, ps: S * 0.17 * s };
    q.judul = muat(c, besar, S * 0.104 * s, 900, maks, 3, 0.6); c.font = HURUF(q.pb, 700);
    q.rows = rows.map(([tanda, a, b]) => { c.font = HURUF(q.pb * 0.86, 800); const kb = b ? muat(c, b, q.pb * 0.86, 800, maks * 0.44, 1, 0.55) : null; const ka = muat(c, a, q.pb, 700, maks - (tanda ? q.pb * 1.9 : 0) - (kb ? kb.lebar + q.pb : 0), 2, 0.6); return { tanda, ka, kb, b, H: Math.max(q.pb * 1.62, ka.l.length * ka.px * 1.18 + q.pb * 0.4) }; });
    c.font = HURUF(q.pk, 600); q.kecil = kecil ? baris(c, kecil.split(/\s+/), maks) : []; c.font = HURUF(q.pf, 500); q.kaki = kaki.flatMap((x) => baris(c, x.split(/\s+/), maks));
    q.tinggi = (nilai ? q.pn * 1.02 : 0) + (skor ? q.ps * 1.5 : 0) + q.judul.l.length * q.judul.px * 1.06 + q.judul.px * 0.4 + q.rows.reduce((n, r) => n + r.H, 0) + (q.kecil.length ? q.pk * 0.7 + q.kecil.length * q.pk * 1.32 : 0) + (q.kaki.length ? q.pf * 1.4 + q.kaki.length * q.pf * 1.36 : 0); return q; };
  let s = 1, q = susun(1); while (s > 0.45 && q.tinggi > h * (lebar ? 0.88 : 0.74)) q = susun(s *= 0.94);
  const X = w / 2 - maks / 2; let y = h * (lebar ? 0.5 : 0.475) - q.tinggi / 2;
  c.save(); c.textBaseline = 'alphabetic';
  if (nilai) { const n = nilai * halus((u - 0.1) / 0.8), isi = (Number.isInteger(nilai) ? Math.round(n) : Math.round(n * 2) / 2).toLocaleString('id-ID', Number.isInteger(nilai) ? {} : { minimumFractionDigits: 1 }); c.globalAlpha = halus((u - 0.05) / 0.25); c.font = HURUF(q.pn, 900); c.fillStyle = warna; c.textAlign = 'left'; c.fillText(isi, X, y + q.pn * 0.82); const L = c.measureText(isi).width; c.font = HURUF(q.pn * 0.34, 800); c.fillStyle = '#d9d4ce'; c.fillText('/10', X + L + q.pn * 0.06, y + q.pn * 0.82); y += q.pn * 1.02; }
  if (skor) for (const k of [0, 1]) { // dua nama dengan skornya, yang menang menyala
    const unggul = skor.menang === k + 1, W = maks * 0.485, x0 = k ? X + maks - W : X, H = q.ps * 1.32, r = muat(c, m.benda[k].nama, q.ps * 0.32, 800, W - q.ps * 1.05, 2, 0.5); c.globalAlpha = halus((u - 0.1 - k * 0.12) / 0.25);
    kotak(c, x0, y, W, H, S, unggul ? HIJAU : ''); c.font = r.font; c.fillStyle = '#fff'; tulis(c, r.l, x0 + q.ps * 0.2, y + H / 2 - (r.l.length - 1) * r.px * 0.56 + r.px * 0.35, r.px * 1.12); c.font = HURUF(q.ps * 0.72, 900); c.fillStyle = unggul ? HIJAU : '#d9d4ce'; c.textAlign = 'right'; c.fillText(String(skor.skor[k]), x0 + W - q.ps * 0.2, y + H / 2 + q.ps * 0.26);
    if (k) y += q.ps * 1.5; }
  c.font = q.judul.font; c.fillStyle = '#fff'; c.textAlign = 'left'; q.judul.l.forEach((r, j) => { const n = (u - 0.2 - j * 0.1) / 0.4, Y = y + q.judul.px * 0.84 + j * q.judul.px * 1.06; c.globalAlpha = halus(n * 2); c.fillText(r.map((v) => v.k).join(' '), X, Y + (1 - lompat(n)) * q.judul.px * 0.4); });
  y += q.judul.l.length * q.judul.px * 1.06 + q.judul.px * 0.4;
  q.rows.forEach((r, j) => {
    // Peringkat dibuka dari bawah ke nomor satu, sisanya dari atas.
    const w0 = 0.55 + (m.bentuk === 'peringkat' ? q.rows.length - 1 - j : j) * 0.26, n = halus((u - w0) / 0.3), yt = y + r.H / 2; c.globalAlpha = n;
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(X, y + r.H - 1, maks * n, Math.max(1, S * 0.0015)); const geser = r.tanda ? q.pb * 1.9 : 0, R = q.pb * 0.62 * Math.max(0.01, lompat((u - w0) / 0.34));
    if (r.tanda) bulat(c, X + q.pb * 0.66, yt, R, r.tanda === '+' ? HIJAU : r.tanda === '-' ? MERAH : j ? '#d9d4ce' : warna, r.tanda, S);
    c.font = r.ka.font; c.fillStyle = '#fff'; tulis(c, r.ka.l, X + geser, yt - (r.ka.l.length - 1) * r.ka.px * 0.59 + r.ka.px * 0.35, r.ka.px * 1.18);
    if (r.kb) { c.font = r.kb.font; c.fillStyle = r.b === 'Seri' ? '#d9d4ce' : HIJAU; c.textAlign = 'right'; c.fillText(r.b, X + maks, yt + r.kb.px * 0.35); } y += r.H;
  });
  c.globalAlpha = halus((u - 0.7 - rows.length * 0.26) / 0.4); c.textAlign = 'left';
  if (q.kecil.length) { y += q.pk * 0.7; c.font = HURUF(q.pk, 600); c.fillStyle = '#f2eee9'; tulis(c, q.kecil, X, y + q.pk * 0.84, q.pk * 1.32); y += q.kecil.length * q.pk * 1.32; }
  if (q.kaki.length) { y += q.pf * 1.4; c.font = HURUF(q.pf, 500); c.fillStyle = '#bdb7b0'; tulis(c, q.kaki, X, y + q.pf * 0.84, q.pf * 1.36); }
  c.restore();
}
