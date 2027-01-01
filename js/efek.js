// Efek visual di atas adegan: kelopak, konfeti, hentakan, kabut, hujan, dan lain-lain. Digambar di perangkat, tanpa biaya dan tanpa AI.
// Semuanya fungsi dari waktu film, jadi pratinjau dan file akhir selalu sama.
//   e.film.efek = 'otomatis' | 'sendiri' | 'tanpa' (kosong = proyek lama, tanpa efek). Pilihan sendiri: adegan.efek = { id, kuat: 1 | 2 | 3 } atau null.
import { acakan, buatDentum, buatPercik } from './musik.js';
import { larangan, mauDari } from './mau.js';
import { rasaJenis } from './jeniscerita.js';

export const KELOMPOK = [
  ['romantis', 'Romantis', [['kelopak', 'Kelopak bunga'], ['bokeh', 'Cahaya lembut'], ['kunang', 'Kunang-kunang'], ['hati', 'Hati']]],
  ['lucu', 'Lucu', [['getar', 'Layar bergetar'], ['kejut', 'Garis kejut'], ['konfeti', 'Konfeti']]],
  ['aksi', 'Aksi', [['hentak', 'Hentakan'], ['garis', 'Garis cepat'], ['bara', 'Bara api'], ['debu', 'Debu']]],
  ['segar', 'Segar', [['percik', 'Cipratan air'], ['tetes', 'Tetes di lensa'], ['embun', 'Embun dingin']]],
  ['horor', 'Horor', [['kabut', 'Kabut'], ['kedip', 'Lampu berkedip'], ['bayang', 'Bayangan'], ['statik', 'Gangguan TV'], ['kilat', 'Kilat']]],
  ['suasana', 'Suasana', [['hujan', 'Hujan'], ['salju', 'Salju'], ['daun', 'Daun gugur'], ['cahaya', 'Sinar matahari'], ['kilau', 'Kilau ajaib'], ['gelembung', 'Gelembung']]],
  ['perayaan', 'Perayaan', [['kembangapi', 'Kembang api'], ['lampion', 'Lampion']]],
];
export const NAMA_EFEK = Object.fromEntries(KELOMPOK.flatMap(([, , l]) => l));
export const KUAT = [[1, 'Ringan'], [2, 'Sedang'], [3, 'Kuat']];
const KEJUTAN = ['getar', 'kejut', 'hentak', 'kedip', 'bayang', 'statik', 'kilat']; // tidak boleh dua adegan berturut-turut
const BERBUNYI = ['hentak', 'kilat', 'hujan', 'percik'];

// ---------- Dipilih otomatis ----------
// Aturan biasa dari kata di naskah, bukan AI. Yang pertama cocok dipakai.
const CUACA = [
  [/\b(petir|guntur|halilintar|lightning|thunder)/i, 'kilat'], [/\b(hujan|gerimis|badai|rain(ing|y|s)?|storm|drizzle)\b/i, 'hujan'], [/\b(salju|bersalju|snow(y|ing|flakes)?)\b/i, 'salju'],
  [/\b(kebakaran|api unggun|berapi|lahar|flames?|bonfire|burning|lava)\b/i, 'bara'], [/\b(kabut|berkabut|fog(gy)?|mist(y)?)\b/i, 'kabut'], [/\b(kunang-kunang|firefl(y|ies))\b/i, 'kunang'],
  [/\b(daun gugur|musim gugur|autumn|falling leaves)\b/i, 'daun'], [/\b(sakura|bunga bermekaran|blossoms?|petals)\b/i, 'kelopak'], [/\b(bawah air|dasar laut|menyelam|underwater|seabed)\b/i, 'gelembung'],
  [/\b(juara|pesta|ulang tahun|perayaan|hore+|confetti|birthday|celebrat\w+)\b/i, 'konfeti'], [/\b(ajaib|sihir|peri|mantra|magic(al)?|fairy|spell)\b/i, 'kilau'],
];
const BENTUR = /\b(menabrak|tabrak\w*|terjatuh|jatuh|terpeleset|terpental|tersandung|gedebuk|brak|bruk|meledak|ledakan|menghantam|memukul|pukulan|menendang|crash\w*|explo\w+|slips?|trips?|falls?|hits?|punch\w*|kicks?)\b/i;
const CEPAT = /\b(lari|berlari|mengejar|kejar\w*|dikejar|melompat|melesat|ngebut|menyelamatkan|run(s|ning)?|chas\w+|leap\w*|jump\w*|sprint\w*|speed\w*|race\w*)\b/i;
const MALAM = /\b(malam|gelap|night|dark|moonlight)\b/i, LAMPU = /\b(lampu|senter|lilin|lamp|lantern|bulb|flashlight|candle)\b/i, SOSOK = /\b(bayangan|sosok|cermin|shadow|figure|mirror|silhouette)\b/i, LAYAR = /\b(televisi|tv|radio|kamera|rekaman|ponsel|screen|television|recording)\b/i;
const teksnya = (a) => [a.narasi, a.gambar, a.latar_en, a.aksi_en].filter(Boolean).join(' ');
function pilihSatu(jenis, a, i, n) {
  const t = teksnya(a), cuaca = CUACA.find(([r]) => r.test(t))?.[1], akhir = i === n - 1;
  if (jenis === 'horor') return SOSOK.test(t) && ['bayang', 2] || LAYAR.test(t) && ['statik', 2] || LAMPU.test(t) && ['kedip', 2] || cuaca && [cuaca, 2] || (akhir ? ['bayang', 2] : ['kabut', i % 2 ? 1 : 2]);
  if (jenis === 'aksi') return BENTUR.test(t) && ['hentak', 2] || CEPAT.test(t) && ['garis', 2] || cuaca && [cuaca, 2] || ['debu', 1];
  if (cuaca) return [cuaca, cuaca === 'konfeti' ? 2 : 1];
  if (jenis === 'lucu' || jenis === 'olahraga') return BENTUR.test(t) && ['getar', 2] || /!/.test(a.narasi || '') && ['kejut', 1] || null;
  if (jenis === 'romantis') return akhir ? ['kelopak', 2] : MALAM.test(t) ? (i % 2 ? ['kunang', 2] : ['bokeh', 2]) : i % 2 ? null : ['bokeh', 1];
  if (jenis === 'misteri') return MALAM.test(t) ? ['kabut', 1] : null;
  return null;
}
// Iklan: sedikit saja, supaya produknya tetap terasa difoto. Cipratan hanya di adegan yang memang berair, dan tidak dua kali berturut-turut.
const BERAIR = /\b(splash\w*|pour\w*|water|wave|droplets?|spray\w*|ice|wet|rain)\b/i;
function efekIklan(e) {
  const l = e.cerita.adegan, s = e.iklan.suasana, larang = larangan(e.iklan.mau), kering = /\bair\b|cipratan|basah/i.test(larang.isi); let lalu = '';
  return l.map((a, i) => {
    const akhir = i === l.length - 1, x = s === 'segar' || s === 'bebas' ? (kering || !BERAIR.test(`${a.latar_en} ${a.aksi_en}`) || akhir ? null : lalu === 'percik' ? ['tetes', 1] : ['percik', 2]) : s === 'alami' ? (i % 3 ? null : ['cahaya', 1]) : null;
    lalu = x?.[0] || '';
    return x && { id: x[0], kuat: x[1] };
  });
}
export function efekOtomatis(p, e) {
  if (e.iklan) return efekIklan(e);
  const l = e.cerita.adegan, larang = larangan(mauDari(e)).hias, jenis = rasaJenis(p); let lalu = null;
  return l.map((a, i) => {
    const pw = !!e.pw, x = pw ? (a.babak === 'nikah' ? ['kelopak', 2] : pilihSatu('', a, i, l.length)) : pilihSatu(jenis, a, i, l.length);
    // Efek yang mengagetkan diselingi adegan tenang, supaya tetap terasa.
    const y = x && KEJUTAN.includes(x[0]) && KEJUTAN.includes(lalu) ? (jenis === 'horor' ? ['kabut', 1] : jenis === 'aksi' ? ['debu', 1] : null) : x;
    if (y && larang.includes(y[0])) { lalu = ''; return null; } // pengguna menulis tidak mau yang ini
    lalu = y?.[0];
    return y && { id: y[0], kuat: y[1] };
  });
}
export const sahEfek = (x) => (x && NAMA_EFEK[x.id] ? { id: x.id, kuat: [1, 2, 3].includes(x.kuat) ? x.kuat : 2 } : null);
export const efekAdegan = (p, e) => { const m = e.film?.efek; return m === 'otomatis' ? efekOtomatis(p, e) : e.cerita.adegan.map((a) => (m === 'sendiri' ? sahEfek(a.efek) : null)); };
export const kunciEfek = (l) => JSON.stringify(l.map((x) => x && [x.id, x.kuat]));
export const kunciBunyi = (l) => JSON.stringify(l.map((x) => (x && BERBUNYI.includes(x.id) ? [x.id, x.kuat] : 0)));

// ---------- Alat gambar ----------
const TAU = 6.2832, jepit = (x) => Math.min(1, Math.max(0, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); }, putar = (x, n = 1) => ((x % n) + n) % n;
const DASAR = [0, 0.55, 1, 1.5];
const simpanan = {};
const sprit = (nama, w, h, isi) => (simpanan[nama] ||= (() => { const k = document.createElement('canvas'); k.width = w; k.height = h; isi(k.getContext('2d'), w, h); return k; })());
// Kabur = rata-rata banyak salinan yang digeser sedikit. Tidak memakai filter kanvas, karena Safari belum punya.
const kabur = (nama, asal, r) => sprit(`${nama}kabur`, asal.width, asal.height, (g, w, h) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / 40; for (let i = 0; i < 40; i++) { const R = r * Math.sqrt((i + 0.5) / 40), u = i * 2.4; g.drawImage(asal, w * 0.18 + R * Math.cos(u), h * 0.18 + R * Math.sin(u), w * 0.64, h * 0.64); } });
const cahaya = (nama, tepi) => sprit(nama, 64, 64, (g) => { const x = g.createRadialGradient(32, 32, 0, 32, 32, 32); tepi.forEach(([p, w]) => x.addColorStop(p, w)); g.fillStyle = x; g.fillRect(0, 0, 64, 64); });
// Membesarkan gambar kecil jadi selayar penuh itu mahal di HP murah. Yang diam dibesarkan sekali lalu disimpan; yang bergerak disusun dulu di kanvas kecil.
const besar = new Map();
function pas(g, nama, w, h) {
  const W = Math.round(w), H = Math.round(h), kunci = `${nama} ${W}x${H}`;
  if (!besar.has(kunci)) { if (besar.size > 5) besar.delete(besar.keys().next().value); const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').drawImage(g, 0, 0, W, H); besar.set(kunci, k); }
  return besar.get(kunci);
}
let alas = null;
function diKecil(c, w, h, isi) {
  const W = Math.round(Math.min(w, Math.max(200, w / 4))), H = Math.round(h * W / w);
  alas ||= document.createElement('canvas'); alas.width = W; alas.height = H; isi(alas.getContext('2d'), W, H);
  c.globalAlpha = 1; c.drawImage(alas, 0, 0, w, h);
}
const titik = {};
// Yang belakangan lebih dekat ke lensa, jadi digambar paling atas.
const taburan = (nama, n) => (titik[nama] ||= (() => { const r = acakan(`efek${nama}`); return Array.from({ length: n }, () => ({ x: r(), y: r(), z: r(), s: r(), f: r() * TAU, p: 0.6 + r() })).sort((a, b) => a.z - b.z); })());
const banyak = (l, k, dari) => { const n = Math.min(l.length, Math.round(dari * k)), langkah = l.length / n; return Array.from({ length: n }, (_, i) => l[Math.floor(i * langkah)]); };
const acak = (n, m = 0) => { const s = Math.sin(n * 127.1 + m * 311.7) * 43758.5453; return s - Math.floor(s); };
const tempel = (c, g, x, y, w, h = w) => c.drawImage(g, x - w / 2, y - h / 2, w, h);
function helai(c, g, x, y, r, rot, miring, a) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, miring); c.globalAlpha = a; c.drawImage(g, -r, -r, r * 2, r * 2); c.restore(); }
function tepiGelap(c, w, h, a, dari = 0.45) {
  const g = sprit(`tepi${dari}`, 90, 160, (k, W, H) => { k.scale(W / 2, H / 2); const x = k.createRadialGradient(1, 1, dari, 1, 1, 1.32); x.addColorStop(0, 'rgba(3,4,8,0)'); x.addColorStop(1, 'rgba(3,4,8,1)'); k.fillStyle = x; k.fillRect(0, 0, 2, 2); });
  c.globalAlpha = jepit(a); c.drawImage(pas(g, `tepi${dari}`, w, h), 0, 0);
}
function tepiDingin(c, w, h, a) {
  const g = sprit('tepidingin', 90, 160, (k, W, H) => { k.scale(W / 2, H / 2); const x = k.createRadialGradient(1, 1, 0.62, 1, 1, 1.4); x.addColorStop(0, 'rgba(226,242,252,0)'); x.addColorStop(1, 'rgba(226,242,252,1)'); k.fillStyle = x; k.fillRect(0, 0, 2, 2); });
  c.globalAlpha = jepit(a); c.drawImage(pas(g, 'tepidingin', w, h), 0, 0);
}
const warnai = (c, w, h, warna, a, cara = 'multiply') => { c.globalCompositeOperation = cara; c.globalAlpha = jepit(a); c.fillStyle = warna; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; };

// ---------- Kapan efek yang mengagetkan muncul ----------
export function saat(b, kuat) {
  const tengah = b.ganti ?? b.mulai + b.lama * 0.55;
  return kuat === 1 ? [tengah] : [b.mulai + 0.25, tengah].filter((x, i, l) => !i || x - l[0] > 1);
}
// Berapa detik sejak kejutan terakhir di adegan ini. Besar sekali kalau belum ada.
const sejak = (b, kuat, t) => { const l = saat(b, kuat).filter((x) => t >= x); return l.length ? t - l.at(-1) : 99; };

// Gerakan gambarnya: { z, x, y, r } dengan x dan y dalam bagian lebar layar. Pembesarannya selalu cukup menutup tepi yang tergeser.
export function gerakEfek(f, i, t) {
  const ef = f.efek?.[i];
  if (!ef || !['getar', 'hentak', 'kejut', 'kilat'].includes(ef.id)) return null;
  const k = DASAR[ef.kuat], u = sejak(f.babak[i], ef.kuat, t), g = ef.id === 'kilat' ? 0.25 * k * Math.exp(-u * 4) : ef.id === 'kejut' ? 0.3 * k * Math.exp(-u * 6) : k * Math.exp(-u * (ef.id === 'getar' ? 3.4 : 5));
  if (g < 0.004) return null;
  const punch = ef.id === 'hentak' ? 0.14 * g * jepit(u / 0.05) : 0;
  return { z: 1 + 0.075 * g + punch, x: 0.016 * g * Math.sin(u * 61), y: 0.016 * g * Math.cos(u * 53 + 1), r: 0.008 * g * Math.sin(u * 47 + 2) };
}
export function denganGerak(c, f, i, t, w, h, gambar) {
  const g = gerakEfek(f, i, t);
  if (!g) { gambar(); return; }
  c.save(); c.translate(w / 2 + g.x * Math.min(w, h), h / 2 + g.y * Math.min(w, h)); c.rotate(g.r); c.scale(g.z, g.z); c.translate(-w / 2, -h / 2); gambar(); c.restore();
}

// ---------- Efeknya ----------
// Tiap fungsi: (c, w, h, t, k, u, pd): t = waktu film, k = kekuatan (0,55 sampai 1,5, mengecil saat masuk dan keluar), u = detik sejak kejutan terakhir,
// pd = sisi pendek layar, ukuran untuk semua benda supaya sama besarnya di layar tegak dan mendatar.
const kelopak = (nama, terang, gelap) => sprit(nama, 64, 64, (g) => {
  const x = g.createLinearGradient(8, 20, 56, 46); x.addColorStop(0, terang); x.addColorStop(0.55, gelap[0]); x.addColorStop(1, gelap[1]);
  g.fillStyle = x; g.beginPath(); g.moveTo(5, 34); g.bezierCurveTo(14, 8, 42, 6, 57, 24); g.quadraticCurveTo(52, 30, 59, 36); g.bezierCurveTo(44, 56, 16, 56, 5, 34); g.fill();
  g.strokeStyle = 'rgba(190,70,100,.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(9, 34); g.quadraticCurveTo(30, 26, 50, 30); g.stroke();
});
const daun = (nama, a, b) => sprit(nama, 64, 64, (g) => {
  const x = g.createLinearGradient(6, 12, 58, 52); x.addColorStop(0, a); x.addColorStop(1, b); g.fillStyle = x;
  g.beginPath(); g.moveTo(3, 34); g.bezierCurveTo(16, 10, 40, 8, 60, 28); g.bezierCurveTo(44, 54, 18, 54, 3, 34); g.fill();
  g.strokeStyle = 'rgba(70,28,8,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(1, 35); g.quadraticCurveTo(28, 28, 58, 29); g.stroke();
  g.lineWidth = 0.9; for (let i = 0; i < 4; i++) { const X = 14 + i * 10; g.beginPath(); g.moveTo(X, 32); g.lineTo(X + 8, 20 + i); g.moveTo(X, 32); g.lineTo(X + 7, 44 - i); g.stroke(); }
});
function berguguran(c, w, h, t, k, l, gambar, buram, { n, cepat, besar }) {
  for (const [j, d] of banyak(l, k, n).entries()) {
    const dekat = d.z > 0.88, v = (0.07 + 0.1 * d.z) * cepat * (dekat ? 1.7 : 1), X = (putar(d.x + (0.02 + 0.05 * d.s) * t + 0.035 * Math.sin(t * 1.3 * d.p + d.f), 1.2) - 0.1) * w, Y = (putar(d.y + v * t, 1.2) - 0.1) * h;
    const R = Math.min(w, h) * besar * (dekat ? 3 : 0.5 + 0.8 * d.z);
    helai(c, (dekat ? buram : gambar)[j % gambar.length], X, Y, R, t * d.p * 0.8 + d.f, 0.3 + 0.7 * Math.abs(Math.sin(t * d.p * 0.9 + d.f)), dekat ? 0.62 : 0.95);
  }
}
let suaraKabut = null;
function awan() { // derau halus yang tepi kiri dan kanannya menyambung
  return suaraKabut ||= sprit('awan', 256, 256, (g, W, H) => {
    const d = g.createImageData(W, H), kisi = (n, b) => { const r = acakan(`awan${b}`), q = Array.from({ length: n * (n + 1) }, r); return (x, y) => { const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), a = halus(X - i), z = halus(Y - j), v = (p, s) => q[(s % (n + 1)) * n + (p % n)]; return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - z) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * z; }; }, l = [[4, 0.5], [8, 0.27], [16, 0.15], [32, 0.08]].map(([n, b]) => [kisi(n, n), b]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = l.reduce((s, [q, b]) => s + b * q(x / W, y / H), 0), o = (y * W + x) * 4; d.data[o] = 214; d.data[o + 1] = 222; d.data[o + 2] = 234; d.data[o + 3] = 255 * jepit((v - 0.36) * 2.6) * halus(y / H * 2.2) * halus((1 - y / H) * 5); }
    g.putImageData(d, 0, 0);
  });
}
function berkabut(asli, lebarAsli, tinggiAsli, t, lapis) {
  diKecil(asli, lebarAsli, tinggiAsli, (c, w, h) => { for (const [geser, atas, tinggi, lebar, a] of lapis) { const W = Math.round(w * lebar), x = -Math.round(putar(geser * t, 1) * W); c.globalAlpha = jepit(a); for (let X = x; X < w; X += W) c.drawImage(awan(), X, h * atas, W, h * tinggi); } });
}
// Air: bentuknya disusun dari gumpalan yang menyatu, lalu diberi cahaya menurut kemiringan permukaannya, jadi mengilap seperti air sungguhan.
// isi(taruh) memanggil taruh(x, y, jari-jari) dalam bagian lebar gambar.
function air(nama, W, H, isi) {
  return sprit(nama, W, H, (g) => {
    const t = new Float32Array(W * H), d = g.createImageData(W, H), batas = 0.34;
    isi((x, y, r) => { const X = x * W, Y = y * W, R = r * W * 1.9, a = Math.max(0, Math.floor(Y - R)), z = Math.min(H - 1, Math.ceil(Y + R)), q = Math.max(0, Math.floor(X - R)), p = Math.min(W - 1, Math.ceil(X + R)); for (let j = a; j <= z; j++) for (let i = q; i <= p; i++) { const u = 1 - ((i - X) ** 2 + (j - Y) ** 2) / (R * R); if (u > 0) t[j * W + i] += u * u * u; } });
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const o = j * W + i, v = t[o]; if (v < batas * 0.8) continue;
      const tebal = Math.min(1, (v - batas) * 1.7), gx = Math.min(1.4, t[o + 1]) - Math.min(1.4, t[o - 1]), gy = Math.min(1.4, t[o + W]) - Math.min(1.4, t[o - W]), n = Math.hypot(gx, gy) * W / 26, cahayaKe = (gx * 0.55 + gy * 0.83) * W / 26;
      const tepi = jepit(1 - tebal * 1.5), kilap = jepit(cahayaKe * 1.5 - 0.35) ** 2 * 1.5, gelap = jepit(-cahayaKe * 1.1), dalam = 0.13 + 0.1 * jepit(n), A = jepit((v - batas * 0.8) / (batas * 0.35));
      const terang = 150 + 105 * jepit(kilap + 0.45 * tepi) - 118 * gelap, k = o * 4;
      d.data[k] = terang * 0.93; d.data[k + 1] = terang * 0.985; d.data[k + 2] = Math.min(255, terang * 1.03); d.data[k + 3] = 255 * A * jepit(dalam + kilap * 0.95 + gelap * 0.5 + tepi * 0.36);
    }
    g.putImageData(d, 0, 0);
  });
}
// Cipratan besar: rekaman air di latar hitam, 14 gambar berurutan di satu lembar (7 x 2, masing-masing 360 x 630).
// Bagian terangnya menambah cahaya, salinan gelapnya memberi tepi supaya tetap terlihat di depan langit yang putih.
let lembarAir = null, memuatAir = null;
export const muatEfek = () => (memuatAir ||= (async () => {
  const g = new Image(); g.src = 'aset/efek/percik.webp'; await g.decode();
  const k = document.createElement('canvas'); k.width = g.width; k.height = g.height; const q = k.getContext('2d');
  q.fillStyle = '#fff'; q.fillRect(0, 0, k.width, k.height); q.globalCompositeOperation = 'difference'; q.globalAlpha = 0.42; q.drawImage(g, 0, 0);
  lembarAir = { terang: g, gelap: k };
})().catch(() => { memuatAir = null; })); // gagal dimuat = hanya butirannya yang tampil
const butirAir = (n) => air(`butirair${n}`, 72, 72, (taruh) => { const r = acakan(`butirair${n}`); taruh(0.5, 0.52, 0.2 + 0.02 * n); taruh(0.5 + (r() - 0.5) * 0.24, 0.42 + r() * 0.2, 0.13); taruh(0.5 + (r() - 0.5) * 0.3, 0.6, 0.1); });
// Tetes yang menempel di kaca lensa: pemandangan di belakangnya terbalik dan mengecil, seperti tetes air sungguhan.
let kacaKecil = null, satuTetes = null;
function tetesLensa(c, w, h, daftar) {
  const W = 180, H = Math.round(180 * h / w), T = 96;
  if (!kacaKecil) { kacaKecil = document.createElement('canvas'); satuTetes = document.createElement('canvas'); satuTetes.width = satuTetes.height = T; }
  if (kacaKecil.width !== W || kacaKecil.height !== H) { kacaKecil.width = W; kacaKecil.height = H; }
  const g = kacaKecil.getContext('2d'), q = satuTetes.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(c.canvas, 0, 0, w, h, 0, 0, W, H);
  daftar.forEach(({ x, y, r, a, n = 0, panjang = 1 }) => {
    if (a < 0.02) return;
    const topeng = sprit(`topeng${n % 3}`, T, T, (k) => { const z = acakan(`topeng${n % 3}`); k.fillStyle = '#fff'; k.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * TAU, R = 43 + 2.6 * Math.sin(u * 2 + n) + 1.8 * Math.sin(u * 3 + z() * 0.1); k.lineTo(48 + Math.cos(u) * R, 48 + Math.sin(u) * R); } k.fill(); });
    const L = Math.min(W, W * 0.62), J = Math.min(H, L), sx = Math.min(W - L, Math.max(0, x / w * W - L / 2)), sy = Math.min(H - J, Math.max(0, y / h * H - J / 2));
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(topeng, 0, 0);
    q.globalCompositeOperation = 'source-in'; q.setTransform(-1, 0, 0, -1, T, T); q.drawImage(kacaKecil, sx, sy, L, J, 0, 0, T, T); q.setTransform(1, 0, 0, 1, 0, 0);
    // Pinggirnya gelap di atas dan terang di bawah, dengan satu kilap kecil.
    q.globalCompositeOperation = 'source-atop'; q.drawImage(sprit('bayangtetes', T, T, (k) => { const x = k.createRadialGradient(48, 56, 22, 48, 48, 46); x.addColorStop(0, 'rgba(8,16,24,0)'); x.addColorStop(0.72, 'rgba(8,16,24,.12)'); x.addColorStop(1, 'rgba(8,16,24,.62)'); k.fillStyle = x; k.fillRect(0, 0, T, T); const y = k.createRadialGradient(48, 76, 2, 48, 72, 32); y.addColorStop(0, 'rgba(255,255,255,.42)'); y.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = y; k.fillRect(0, 0, T, T); const z = k.createRadialGradient(33, 27, 0, 33, 27, 9); z.addColorStop(0, 'rgba(255,255,255,.95)'); z.addColorStop(0.5, 'rgba(255,255,255,.6)'); z.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = z; k.fillRect(20, 14, 26, 26); }), 0, 0);
    c.globalAlpha = jepit(a); c.drawImage(satuTetes, x - r, y - r * panjang, r * 2, r * 2 * panjang);
  });
  c.globalAlpha = 1;
}
const LUKIS = {
  percik(c, w, h, t, k, u, pd) {
    if (u < 0 || u > 2.6) return;
    const benih = Math.round((t - u) * 20), kiri = acak(benih, 1) > 0.5, pinggir = kiri ? 0 : 1, arah = kiri ? 1 : -1;
    if (lembarAir && u < 0.95) {
      const n = Math.min(13, Math.floor(u / 0.95 * 14)), z = (0.62 + 0.62 * (1 - (1 - jepit(u / 0.5)) ** 3)) * (0.7 + 0.3 * k), L = Math.max(w, pd) * (w > h ? 0.62 : 1.18) * z, T = L * 630 / 360, sumber = [360 * (n % 7), 630 * Math.floor(n / 7), 360, 630];
      c.save(); c.translate(pinggir * w, h * 1.02); c.scale(arah, 1); c.imageSmoothingQuality = 'high'; const a = jepit(u / 0.04) * (1 - halus((u - 0.42) / 0.53));
      c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.drawImage(lembarAir.gelap, ...sumber, pd * 0.004, pd * 0.004 - T, L, T);
      c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, a * 1.1); c.drawImage(lembarAir.terang, ...sumber, 0, -T, L, T); c.restore();
    }
    // Butirannya terlempar lebih jauh lalu jatuh, memanjang mengikuti kecepatannya.
    for (const [j, d] of banyak(taburan('percik', 150), k, 40).entries()) {
      const a = 0.25 + 1.15 * d.x, v = (0.75 + 1.9 * d.s) * pd * 1.55, s = u - 0.06 * d.y, vx = arah * Math.cos(a) * v, vy0 = -Math.sin(a) * v, g = pd * 3.1, dekat = d.z > 0.9; if (s <= 0 || s > 1.25) continue;
      const X = pinggir * w + vx * s * (1 - 0.18 * s), Y = h * (1 - 0.22 * d.y) + vy0 * s + g * s * s / 2, vy = vy0 + g * s; if (Y > h * 1.1 && vy > 0 || X < -pd * 0.1 || X > w + pd * 0.1) continue;
      const R = pd * (dekat ? 0.03 + 0.02 * d.s : 0.0045 + 0.015 * d.z * d.z), laju = Math.hypot(vx, vy) / pd; c.save(); c.translate(X, Y); c.rotate(Math.atan2(vy, vx)); c.globalAlpha = jepit(s / 0.04) * jepit((1.25 - s) * 3) * (dekat ? 0.62 : 1); c.drawImage(butirAir(j % 3), -R * (1.2 + laju * 0.5), -R * 1.2, R * (2.4 + laju), R * 2.4); c.restore();
    }
    // Beberapa menempel di lensa, turun sedikit, lalu hilang.
    const n = Math.round(9 * k); tetesLensa(c, w, h, Array.from({ length: n }, (_, j) => { const s = u - 0.16 - 0.3 * acak(benih + j, 2), x = pinggir + arah * acak(benih + j, 3) ** 1.4 * 0.95, r = pd * (0.009 + 0.034 * acak(benih + j, 4) ** 2); return { x: x * w, y: h * (0.12 + 0.8 * acak(benih + j, 5)) + (r > pd * 0.022 ? pd * 0.09 * s * s : 0), r: r * (0.7 + 0.3 * jepit(s / 0.08)), a: s <= 0 ? 0 : jepit(s / 0.05) * (1 - halus((s - 1.2) / 0.9)), n: j, panjang: r > pd * 0.022 ? 1.14 : 1 }; }));
  },
  tetes(c, w, h, t, k, u, pd) {
    const l = []; for (const [j, d] of banyak(taburan('tetes', 46), k, 20).entries()) {
      const s = t * 0.17 * d.p + d.s, m = Math.floor(s), q = (s - m) / (0.17 * d.p), umur = 1 / (0.17 * d.p), r = pd * (0.008 + 0.044 * d.z ** 3), lari = r > pd * 0.024 ? pd * 0.075 * Math.max(0, q - 1.4) ** 1.5 : 0, X = acak(j, m), tepi = Math.abs(X - 0.5) > 0.24 || r < pd * 0.02;
      l.push({ x: (tepi ? X : X < 0.5 ? X * 0.5 : 1 - (1 - X) * 0.5) * w, y: acak(j, m + 50) * h + lari, r: r * jepit(0.6 + q * 3), a: jepit(q / 0.08) * jepit((umur - q) * 1.6), n: j, panjang: lari > 0 ? 1.2 : 1 });
    }
    tetesLensa(c, w, h, l);
  },
  embun(c, w, h, t, k, u, pd) {
    const lebar = w > h, nama = lebar ? 'embundatar' : 'embuntegak', g = sprit(nama, lebar ? 640 : 360, lebar ? 360 : 640, (q, W, H) => { const r = acakan('embun'); for (let i = 0; i < 1500; i++) { const x = r(), y = r(), pinggir = Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5) * 0.98) * 2; if (r() > jepit((pinggir - 0.5) * 2.2)) continue; const R = 1.6 + 6.5 * r() ** 4 * (0.5 + pinggir); q.globalAlpha = 0.55 + 0.45 * r(); q.drawImage(butirAir(i % 3), x * W - R * 1.6, y * H - R * 1.6, R * 3.2, R * 3.4); } });
    tepiDingin(c, w, h, 0.42 * k); c.globalAlpha = jepit(0.62 + 0.3 * k); c.drawImage(pas(g, nama, w, h), 0, 0);
    berkabut(c, w, h, t, [[0.016, 0.66, 0.42, 1.9, 0.3 * k], [-0.022, 0.78, 0.32, 1.5, 0.34 * k]]);
    tetesLensa(c, w, h, banyak(taburan('embunlari', 14), k, 5).map((d, j) => { const s = putar(t * 0.12 * d.p + d.s, 1), X = d.x < 0.5 ? d.x * 0.3 : 1 - (1 - d.x) * 0.3; return { x: (X + 0.004 * Math.sin(s * 40)) * w, y: (0.1 + s * 0.95) * h, r: pd * (0.011 + 0.009 * d.z), a: jepit(s * 8) * jepit((1 - s) * 8), n: j, panjang: 1.35 }; }));
  },
  kelopak(c, w, h, t, k) {
    const g = [kelopak('kelopak1', '#fff1f4', ['#ffc9d6', '#f59ab4']), kelopak('kelopak2', '#ffe3ea', ['#fbb0c3', '#e97f9f'])];
    berguguran(c, w, h, t, k, taburan('kelopak', 60), g, g.map((x, i) => kabur(`kelopak${i}`, x, 9)), { n: 28, cepat: 1, besar: 0.027 });
  },
  daun(c, w, h, t, k) {
    const g = [daun('daun1', '#f0a23c', '#c4551d'), daun('daun2', '#e2702a', '#97301a'), daun('daun3', '#f3c451', '#cf7f22')];
    berguguran(c, w, h, t, k, taburan('daun', 54), g, g.map((x, i) => kabur(`daun${i}`, x, 9)), { n: 24, cepat: 1.15, besar: 0.033 });
  },
  bokeh(c, w, h, t, k, u, pd) {
    const warna = ['255,176,84', '255,132,110', '255,206,130', '255,140,160'], g = warna.map((x, i) => sprit(`bokeh${i}`, 96, 96, (q) => { const s = q.createRadialGradient(48, 48, 0, 48, 48, 46); s.addColorStop(0, `rgba(${x},.5)`); s.addColorStop(0.7, `rgba(${x},.56)`); s.addColorStop(0.84, `rgba(${x},.62)`); s.addColorStop(1, `rgba(${x},0)`); q.fillStyle = s; q.fillRect(0, 0, 96, 96); }));
    c.globalCompositeOperation = 'screen';
    for (const [j, d] of banyak(taburan('bokeh', 50), k, 24).entries()) {
      const X = putar(d.x + 0.03 * Math.sin(t * 0.35 * d.p + d.f), 1), Y = putar(d.y - 0.016 * d.p * t, 1.2) - 0.1, jauh = Math.hypot(X - 0.5, (Y - 0.45) * 0.9);
      c.globalAlpha = jepit(3.4 * jepit(jauh - 0.17) * (0.6 + 0.4 * Math.sin(t * 0.9 * d.p + d.f)) * Math.min(1.2, k + 0.2)); tempel(c, g[j % 4], X * w, Y * h, pd * (0.09 + 0.25 * d.z * d.z));
    }
  },
  kunang(c, w, h, t, k, u, pd) {
    const g = cahaya('kunang', [[0, 'rgba(255,255,225,1)'], [0.1, 'rgba(240,255,150,.9)'], [0.32, 'rgba(190,235,70,.28)'], [1, 'rgba(150,220,40,0)']]);
    c.globalCompositeOperation = 'lighter';
    for (const d of banyak(taburan('kunang', 60), k, 28)) {
      const X = putar(d.x + 0.07 * Math.sin(t * 0.5 * d.p + d.f) + 0.03 * Math.sin(t * 1.3 * d.p + d.f * 2), 1), Y = 0.2 + 0.78 * putar(d.y + 0.04 * Math.sin(t * 0.7 * d.p + d.f * 3) - 0.008 * t, 1), nyala = Math.max(0, Math.sin(t * 1.5 * d.p + d.f)) ** 1.6;
      c.globalAlpha = nyala; tempel(c, g, X * w, Y * h, pd * (0.06 + 0.13 * d.z * d.z));
    }
  },
  hati(c, w, h, t, k, u, pd) {
    const g = ['#ff5c7f', '#ff8aa3', '#e83e68'].map((x, i) => sprit(`hati${i}`, 64, 64, (q) => { q.beginPath(); q.moveTo(32, 56); q.bezierCurveTo(4, 36, 6, 10, 22, 10); q.bezierCurveTo(28, 10, 32, 16, 32, 20); q.bezierCurveTo(32, 16, 36, 10, 42, 10); q.bezierCurveTo(58, 10, 60, 36, 32, 56); const s = q.createRadialGradient(22, 20, 2, 32, 32, 34); s.addColorStop(0, '#ffe2e8'); s.addColorStop(0.35, x); s.addColorStop(1, '#b9234c'); q.fillStyle = s; q.fill(); })), buram = g.map((x, i) => kabur(`hati${i}`, x, 8));
    for (const [j, d] of banyak(taburan('hati', 40), k, 16).entries()) {
      const naik = putar(d.y + (0.09 + 0.08 * d.z) * d.p * t, 1.15), Y = 1.08 - naik, dekat = d.z > 0.85, R = pd * (dekat ? 0.085 : 0.022 + 0.03 * d.z);
      helai(c, (dekat ? buram : g)[j % 3], (putar(d.x, 1) + 0.035 * Math.sin(t * 1.2 * d.p + d.f)) * w, Y * h, R * (1 + 0.06 * Math.sin(t * 5 + d.f)), 0.3 * Math.sin(t * 0.9 * d.p + d.f), 1, jepit(naik * 6) * jepit((1.05 - naik) * 3) * (dekat ? 0.55 : 0.92));
    }
  },
  konfeti(c, w, h, t, k, u, pd) {
    const warna = [['#ff5a4e', '#b92f28'], ['#ffd23f', '#c99712'], ['#35c48d', '#1b8259'], ['#4aa3ff', '#2466b0'], ['#ff8ac2', '#bf4d86']];
    for (const [j, d] of banyak(taburan('konfeti', 110), k, 54).entries()) {
      const X = (putar(d.x + 0.05 * Math.sin(t * 1.7 * d.p + d.f), 1.1) - 0.05) * w, Y = (putar(d.y + (0.2 + 0.2 * d.z) * t, 1.15) - 0.08) * h, m = Math.cos(t * 5 * d.p + d.f), R = pd * (0.01 + 0.014 * d.z);
      c.save(); c.translate(X, Y); c.rotate(t * 1.8 * d.p + d.f); c.scale(1, Math.max(0.12, Math.abs(m))); c.fillStyle = warna[j % 5][m > 0 ? 0 : 1];
      if (j % 4 === 3) { c.beginPath(); c.arc(0, 0, R * 0.8, 0, TAU); c.fill(); } else c.fillRect(-R, -R * 0.62, R * 2, R * 1.24);
      c.restore();
    }
  },
  kejut(c, w, h, t, k, u) {
    if (u > 0.85) return;
    const masuk = jepit(u / 0.08), keluar = 1 - halus((u - 0.55) / 0.3), n = 30 + Math.round(k * 16), fase = Math.floor(t * 12), jauh = Math.hypot(w, h) * 0.62;
    c.translate(w / 2, h * 0.44); c.globalAlpha = keluar;
    for (let j = 0; j < n; j++) {
      const a = (j + acak(j, fase) * 0.7) / n * TAU, dalam = (0.82 - 0.3 * jepit(k * 0.6) + 0.3 * acak(j, fase + 9)) * (1.5 - 0.5 * masuk), lebar = 0.012 + 0.024 * acak(j, 3);
      const R = Math.min(w * 0.5 / Math.abs(Math.cos(a) || 1e-6), h * 0.5 / Math.abs(Math.sin(a) || 1e-6)) * dalam;
      c.fillStyle = j % 3 ? 'rgba(255,255,255,.95)' : 'rgba(23,18,14,.9)'; c.beginPath(); c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(a - lebar) * jauh, Math.sin(a - lebar) * jauh); c.lineTo(Math.cos(a + lebar) * jauh, Math.sin(a + lebar) * jauh); c.fill();
    }
  },
  getar() {},
  hentak(c, w, h, t, k, u) {
    const g = k * Math.exp(-u * 7); if (g < 0.03) return;
    // Gambarnya sendiri ditumpuk membesar, jadi seperti kabur ke arah penonton.
    for (const z of [1.035, 1.075, 1.12]) { const s = 1 + (z - 1) * Math.min(1.4, g); c.globalAlpha = jepit(0.3 * g); c.drawImage(c.canvas, w / 2 - w * s / 2, h / 2 - h * s / 2, w * s, h * s); }
    warnai(c, w, h, '#ffe9c4', 0.55 * g * jepit(1 - u * 6), 'overlay');
  },
  garis(c, w, h, t, k, u, pd) {
    const g = sprit('garis', 256, 8, (q) => { const x = q.createLinearGradient(0, 0, 256, 0); x.addColorStop(0, 'rgba(255,255,255,0)'); x.addColorStop(0.15, 'rgba(255,255,255,1)'); x.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = x; q.beginPath(); q.moveTo(0, 4); q.quadraticCurveTo(40, 0, 256, 3.4); q.lineTo(256, 4.6); q.quadraticCurveTo(40, 8, 0, 4); q.fill(); });
    c.translate(w / 2, h / 2); c.rotate(-0.1); c.translate(-w / 2, -h / 2);
    for (const d of banyak(taburan('garis', 110), k, 56)) {
      const L = w * (0.35 + 0.8 * d.s), X = w * 1.15 - putar(d.x + (2.2 + 1.6 * d.z) * t / 1.9, 1) * (w * 1.3 + L), y = putar(d.y + Math.floor(t * (2.2 + 1.6 * d.z) / 1.9 + d.x) * 0.37, 1), sisi = Math.abs(y - 0.45) * 2;
      c.globalAlpha = jepit((0.12 + 0.75 * sisi) * (0.4 + 0.6 * d.z)); c.drawImage(g, X, (y * 1.2 - 0.1) * h, L, pd * (0.007 + 0.042 * d.z ** 3));
    }
  },
  bara(c, w, h, t, k, u, pd) {
    const g = cahaya('bara', [[0, 'rgba(255,224,170,1)'], [0.12, 'rgba(255,160,70,.8)'], [0.4, 'rgba(255,95,25,.22)'], [1, 'rgba(255,70,10,0)']]);
    warnai(c, w, h, '#ff7a2a', 0.22 * k, 'soft-light'); c.globalCompositeOperation = 'lighter';
    for (const d of banyak(taburan('bara', 130), k, 64)) {
      const dekat = d.z > 0.9, X = putar(d.x + (0.05 * d.s + 0.02) * t + 0.03 * Math.sin(t * 1.9 * d.p + d.f), 1), Y = putar(d.y - (0.13 + 0.12 * d.z) * (dekat ? 1.8 : 1) * t, 1.1), R = pd * (dekat ? 0.14 + 0.08 * d.s : 0.016 + 0.045 * d.z * d.z);
      c.globalAlpha = jepit((dekat ? 0.3 : 1) * (0.6 + 0.4 * Math.sin(t * 7 * d.p + d.f)) * jepit(Y * 3)); tempel(c, g, X * w, Y * h, R, R * 1.25);
    }
  },
  debu(c, w, h, t, k, u, pd) {
    const g = sprit('debu', 128, 128, (q) => { const r = acakan('debu'); for (let i = 0; i < 26; i++) { const X = 64 + (r() - 0.5) * 62, Y = 64 + (r() - 0.5) * 46, R = 14 + r() * 20, x = q.createRadialGradient(X, Y, 0, X, Y, R); x.addColorStop(0, 'rgba(226,192,146,.13)'); x.addColorStop(1, 'rgba(210,170,120,0)'); q.fillStyle = x; q.fillRect(0, 0, 128, 128); } }), pasir = cahaya('pasir', [[0, 'rgba(240,222,190,1)'], [0.4, 'rgba(230,205,165,.6)'], [1, 'rgba(220,190,150,0)']]);
    diKecil(c, w, h, (c, w, h) => { for (const d of banyak(taburan('debu', 34), k, 15)) { const X = putar(d.x - (0.05 + 0.06 * d.s) * t, 1.6) - 0.3, Y = 0.72 + 0.32 * d.y, S = w * (0.55 + 0.5 * d.z) * (1 + 0.06 * Math.sin(t * 0.8 + d.f)); c.globalAlpha = jepit(0.8 * (0.6 + 0.4 * d.p) * Math.min(1.2, k + 0.25)); tempel(c, g, X * w, Y * h, S, S * 0.7); } });
    for (const d of banyak(taburan('pasir', 90), k, 40)) { const X = putar(d.x - (0.18 + 0.3 * d.z) * t, 1), Y = putar(d.y + 0.03 * Math.sin(t * 2.1 * d.p + d.f), 1); c.globalAlpha = jepit(0.35 + 0.5 * Y); tempel(c, pasir, X * w, Y * h, pd * (0.006 + 0.012 * d.z * d.z)); }
  },
  kabut(c, w, h, t, k) {
    warnai(c, w, h, '#8f9db4', 0.22 * k); berkabut(c, w, h, t, [[0.02, 0.18, 0.95, 2.6, 0.5 * k], [-0.034, 0.4, 0.75, 1.9, 0.72 * k], [0.05, 0.62, 0.5, 1.5, 0.6 * k]]); tepiGelap(c, w, h, 0.4 * k, 0.5);
  },
  // Paling banyak tiga kedipan per detik dan tidak pernah hitam penuh, supaya aman untuk mata yang peka.
  kedip(c, w, h, t, k) {
    const s = putar(t, 3.1), gelap = [[0.35, 0.1, 0.6], [0.72, 0.2, 1], [1.95, 0.08, 0.5], [2.35, 0.34, 0.9]].reduce((n, [a, l, g]) => (s >= a && s < a + l + 0.06 ? Math.max(n, g * jepit((s - a) / 0.03) * jepit((a + l + 0.06 - s) / 0.05)) : n), 0);
    warnai(c, w, h, '#4a5468', 0.3 * k + 0.55 * gelap * Math.min(1, k + 0.2)); tepiGelap(c, w, h, (0.5 + 0.35 * gelap) * k, 0.35);
  },
  bayang(c, w, h, t, k, u) {
    // Hanya bayangan lembut dari bentuknya yang digambar; bentuk aslinya sengaja di luar kanvas.
    const g = sprit('sosok', 240, 440, (q) => {
      q.shadowColor = '#020306'; q.shadowBlur = 13; q.shadowOffsetX = 1000; q.translate(-1000, 0); q.scale(2.5, 2.5); q.beginPath(); q.ellipse(48, 27, 12, 16, 0, 0, TAU); q.moveTo(40, 34); q.lineTo(39.5, 48); q.bezierCurveTo(35, 52, 21, 53, 17, 66); q.bezierCurveTo(12, 92, 11, 124, 14, 200); q.lineTo(82, 200); q.bezierCurveTo(85, 124, 84, 92, 79, 66); q.bezierCurveTo(75, 53, 61, 52, 56.5, 48); q.lineTo(56, 34); q.fill();
    });
    warnai(c, w, h, '#6b7690', 0.3 * k);
    if (u < 1) { const x = 1.35 - 1.7 * u; c.globalAlpha = jepit(0.93 * Math.min(1, k + 0.15) * jepit(4 * Math.min(u, 1 - u))); const L = Math.min(w, h * 9 / 16); c.drawImage(g, x * w - L * 0.37, h * (0.24 + 0.007 * Math.sin(u * 22)), L * 0.74, L * 0.74 * 440 / 240); }
    tepiGelap(c, w, h, k * (0.78 + 0.16 * Math.sin(t * 1.7)), 0.28);
  },
  statik(c, w, h, t, k, u, pd) {
    const N = sprit('derau', 180, 320, (q, W, H) => { const r = acakan('derau'), d = q.createImageData(W, H); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); }), n = Math.floor(t * 18), parah = u < 0.45 ? 1 - u / 0.45 : 0;
    if (parah) {
      const s = pd * 0.012 * k; c.globalCompositeOperation = 'lighten'; c.globalAlpha = 0.5; c.drawImage(c.canvas, s, 0, w, h); c.drawImage(c.canvas, -s, 0, w, h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      for (let j = 0; j < 4 + 4 * k; j++) { const y = acak(j, n) * h, T = h * (0.012 + 0.06 * acak(j, n + 5)), g = (acak(j, n + 11) - 0.5) * w * 0.3 * k * parah; c.drawImage(c.canvas, 0, y, w, T, g, y, w, T); }
    }
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = jepit(0.2 * k + 0.2 * parah); const D = pas(N, 'derau', pd * 0.7, pd * 0.7 * 16 / 9), x = Math.round(acak(n) * w * 0.4), y = Math.round(acak(n, 2) * h * 0.4); for (let X = -x; X < w; X += D.width) for (let Y = -y; Y < h; Y += D.height) c.drawImage(D, X, Y); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#000'; c.globalAlpha = jepit(0.16 * k); const L = h / 160; for (let Y = 0; Y < h; Y += L) c.fillRect(0, Y, w, L * 0.45);
    const pita = putar(t * 0.23, 1.3) - 0.15, g = c.createLinearGradient(0, (pita - 0.07) * h, 0, (pita + 0.07) * h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = jepit(k); c.fillStyle = g; c.fillRect(0, (pita - 0.07) * h, w, h * 0.14);
    tepiGelap(c, w, h, 0.55 * k, 0.5);
  },
  kilat(c, w, h, t, k, u) {
    const s = u < 0.32 ? jepit(u / 0.03) * Math.exp(-u * 11) : 0.75 * jepit((u - 0.32) / 0.03) * Math.exp(-(u - 0.32) * 5);
    warnai(c, w, h, '#6d7da6', 0.42 * k * (1 - 0.8 * jepit(s))); if (s > 0.01) { warnai(c, w, h, '#cfdcff', 0.62 * Math.min(1.2, k) * s, 'screen'); warnai(c, w, h, '#f4f7ff', 0.5 * Math.min(1.2, k) * s, 'soft-light'); }
    tepiGelap(c, w, h, 0.45 * k * (1 - jepit(s)), 0.45);
  },
  hujan(c, w, h, t, k, u, pd) {
    warnai(c, w, h, '#8a9ab5', 0.3 * k);
    const g = sprit('tetes', 8, 128, (q) => { const x = q.createLinearGradient(0, 0, 0, 128); x.addColorStop(0, 'rgba(225,235,255,0)'); x.addColorStop(0.8, 'rgba(230,240,255,.85)'); x.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = x; q.beginPath(); q.moveTo(4, 0); q.lineTo(6.4, 122); q.arc(4, 122, 2.4, 0, Math.PI); q.lineTo(1.6, 122); q.fill(); }), miring = 0.13;
    c.translate(w * 0.06, 0); c.rotate(miring);
    for (const d of banyak(taburan('hujan', 280), k, 160)) { const v = 1.5 + 1.3 * d.z, P = h * (0.045 + 0.1 * d.z), siklus = Math.floor(d.y + v * t / 1.25), X = putar(d.x + siklus * 0.317, 1) * w * 1.4 - w * 0.06, Y = putar(d.y + v * t / 1.25, 1) * (h * 1.3) - P; c.globalAlpha = jepit(0.2 + 0.4 * d.z); c.drawImage(g, X, Y - h * 0.12, pd * (0.0035 + 0.0055 * d.z * d.z), P); }
  },
  salju(c, w, h, t, k, u, pd) {
    const g = cahaya('salju', [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.9)'], [0.75, 'rgba(240,246,255,.35)'], [1, 'rgba(235,243,255,0)']]), buram = cahaya('saljukabur', [[0, 'rgba(255,255,255,.55)'], [0.5, 'rgba(250,252,255,.34)'], [1, 'rgba(240,246,255,0)']]);
    warnai(c, w, h, '#c3d2ea', 0.24 * k);
    for (const d of banyak(taburan('salju', 170), k, 84)) { const dekat = d.z > 0.92, X = (putar(d.x + 0.02 * t + (0.02 + 0.03 * d.s) * Math.sin(t * 0.8 * d.p + d.f), 1.1) - 0.05) * w, Y = (putar(d.y + (0.07 + 0.14 * d.z) * (dekat ? 1.7 : 1) * t, 1.1) - 0.05) * h; c.globalAlpha = dekat ? 0.75 : 0.55 + 0.45 * d.z; tempel(c, dekat ? buram : g, X, Y, pd * (dekat ? 0.1 + 0.05 * d.s : 0.008 + 0.024 * d.z * d.z)); }
  },
  cahaya(c, w, h, t, k, u, pd) {
    const g = [0, 1].map((n) => sprit(`sinar${n}`, 135, 240, (q, W, H) => { const r = acakan(`sinar${n}`); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = 0.62 + (i + r() * 0.8) * 0.14, b = 0.02 + r() * 0.05, X = -24, Y = -30, J = 330; for (let s = 0; s < 8; s++) { const L = b * (1 - s / 9), x = q.createRadialGradient(X, Y, 20, X, Y, J); x.addColorStop(0, 'rgba(255,190,96,.13)'); x.addColorStop(0.45, 'rgba(255,170,74,.05)'); x.addColorStop(0.95, 'rgba(255,160,60,0)'); q.fillStyle = x; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + Math.cos(a - L) * J, Y + Math.sin(a - L) * J); q.lineTo(X + Math.cos(a + L) * J, Y + Math.sin(a + L) * J); q.fill(); } } })), d0 = cahaya('butir', [[0, 'rgba(255,246,220,1)'], [0.3, 'rgba(255,236,190,.5)'], [1, 'rgba(255,226,170,0)']]);
    warnai(c, w, h, '#ffbe6a', 0.2 * k, 'soft-light'); c.globalCompositeOperation = 'screen'; c.globalAlpha = jepit(k * (0.62 + 0.2 * Math.sin(t * 0.7))); c.drawImage(pas(g[0], 'sinar0', w, h), 0, 0); c.globalAlpha = jepit(k * (0.5 - 0.22 * Math.sin(t * 0.53 + 1))); c.drawImage(pas(g[1], 'sinar1', w * 1.08, h), Math.round(-w * 0.04), 0);
    for (const d of banyak(taburan('butir', 70), k, 34)) { const X = putar(d.x + 0.015 * t + 0.03 * Math.sin(t * 0.4 * d.p + d.f), 1), Y = putar(d.y - 0.012 * d.p * t + 0.02 * Math.sin(t * 0.6 + d.f), 1); c.globalAlpha = jepit((0.35 + 0.5 * Math.sin(t * 1.1 * d.p + d.f)) * (1.25 - 0.8 * Y)); tempel(c, d0, X * w, Y * h, pd * (0.012 + 0.036 * d.z * d.z)); }
  },
  // Kembang api: lima titik yang bergantian. Tanpa menerangi seluruh layar, supaya tidak pernah terasa seperti kilatan.
  kembangapi(c, w, h, t, k, u, pd) {
    const W = ['255,206,120', '255,120,84', '126,214,232', '255,150,190', '236,240,255'], api = W.map((x, i) => cahaya(`api${i}`, [[0, 'rgba(255,255,255,1)'], [0.18, `rgba(${x},.95)`], [0.5, `rgba(${x},.28)`], [1, `rgba(${x},0)`]]));
    const mendatar = w > h, n = Math.round(3 + 2 * Math.min(1, k)); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const P = 2.9, s = t / P + j / n + 0.28, ke = Math.floor(s), x = (s - ke) * P, acakj = (m) => acak(j * 7 + ke * 13, m), X = (0.14 + 0.72 * ((j / n + 0.37 * acakj(1)) % 1)) * w, Y = ((mendatar ? 0.14 : 0.1) + (mendatar ? 0.28 : 0.27) * acakj(2)) * h, g = Math.floor(acakj(3) * W.length), R = pd * (0.24 + 0.16 * acakj(4)) * (0.8 + 0.2 * k);
      if (x < 0.62) { // naik dulu, meninggalkan jejak
        const v = halus(x / 0.62), y = h * 0.72 + (Y - h * 0.72) * v; c.globalAlpha = 0.75 * (1 - v * 0.55); c.strokeStyle = `rgb(${W[0]})`; c.lineWidth = pd * 0.004; c.beginPath(); c.moveTo(X, y + pd * 0.09 * (1 - v)); c.lineTo(X, y); c.stroke(); tempel(c, api[0], X, y, pd * 0.03); continue;
      }
      const a = x - 0.62, hidup = jepit(1 - a / 2.1), sebar = 1 - Math.exp(-a * 3.1), sebar0 = 1 - Math.exp(-Math.max(0, a - 0.2) * 3.1), jatuh = pd * 0.05 * a * a, N = 64;
      c.globalAlpha = 0.32 * hidup * hidup; tempel(c, api[g], X, Y, R * 2.3);
      c.lineWidth = pd * 0.0068 * (0.45 + 0.55 * hidup);
      for (let q = 0; q < N; q++) {
        const sudut = q * 2.39996, r = R * (q % 3 ? 1 : 0.6) * (0.9 + 0.2 * acak(q, j + ke)), co = Math.cos(sudut), si = Math.sin(sudut), x1 = X + co * r * sebar, y1 = Y + si * r * sebar + jatuh, kerlip = hidup > 0.45 ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(a * 17 + q * 1.9));
        c.globalAlpha = Math.min(1, hidup * 1.5) * kerlip; c.strokeStyle = `rgb(${W[q % 3 ? g : (g + 1) % W.length]})`; c.beginPath(); c.moveTo(X + co * r * sebar0, Y + si * r * sebar0 + jatuh * 0.8); c.lineTo(x1, y1); c.stroke();
        if (q % 2) tempel(c, api[q % 3 ? g : (g + 1) % W.length], x1, y1, pd * 0.046 * (0.5 + 0.5 * hidup));
      }
    }
  },
  // Lampion kertas yang terangkat pelan, menyala dari dalam.
  lampion(c, w, h, t, k, u, pd) {
    const buat = (nama, a, b) => sprit(nama, 160, 220, (g) => {
      const nyala = g.createRadialGradient(80, 92, 20, 80, 92, 80); nyala.addColorStop(0, 'rgba(255,120,50,.5)'); nyala.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = nyala; g.fillRect(0, 12, 160, 160);
      g.save(); g.beginPath(); g.ellipse(80, 92, 52, 42, 0, 0, TAU); g.clip(); const isi = g.createRadialGradient(80, 104, 4, 80, 92, 56); isi.addColorStop(0, '#ffd28a'); isi.addColorStop(0.35, a); isi.addColorStop(1, b); g.fillStyle = isi; g.fillRect(20, 40, 120, 110);
      g.strokeStyle = 'rgba(120,10,0,.34)'; g.lineWidth = 1.6; for (const x of [12, 26, 39, 49]) { g.beginPath(); g.ellipse(80, 92, x, 44, 0, 0, TAU); g.stroke(); } g.restore();
      const emas = g.createLinearGradient(56, 0, 104, 0); emas.addColorStop(0, '#a8701c'); emas.addColorStop(0.45, '#ffe09a'); emas.addColorStop(1, '#a8701c'); g.fillStyle = emas; g.fillRect(58, 45, 44, 9); g.fillRect(58, 130, 44, 9);
      g.strokeStyle = '#d9a248'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 45); g.lineTo(80, 22); g.stroke(); g.strokeStyle = '#ff9a3c'; g.lineWidth = 1.7; for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(80 + i * 1.6, 139); g.lineTo(80 + i * 2.6, 186 + (i % 2) * 4); g.stroke(); }
    });
    const g = [buat('lampion1', '#ff5a2a', '#b3140a'), buat('lampion2', '#ff7a30', '#c42a0c')], buram = g.map((x, i) => kabur(`lampion${i + 1}`, x, 9));
    for (const [j, d] of banyak(taburan('lampion', 34), k, 15).entries()) {
      const dekat = d.z > 0.9, S = pd * (dekat ? 0.34 : 0.075 + 0.13 * d.z), Y = (1.16 - putar(((j * 0.5698 + 0.1 * d.y) % 1) * 1.32 + (0.028 + 0.04 * d.z) * t, 1.32)) * h, X = (((j * 0.7549 + 0.11) % 1) * 0.94 + 0.03 + 0.03 * (d.x - 0.5) + 0.018 * Math.sin(t * 0.6 * d.p + d.f)) * w; // disebar rata supaya tidak menggerombol
      c.save(); c.translate(X, Y); c.rotate(0.07 * Math.sin(t * 0.8 * d.p + d.f)); c.globalAlpha = dekat ? 0.55 : 0.62 + 0.38 * d.z; c.drawImage((dekat ? buram : g)[j % 2], -S / 2, -S * 0.42, S, S * 1.375); c.restore();
    }
  },
  kilau(c, w, h, t, k, u, pd) {
    const g = sprit('kilau', 96, 96, (q) => { q.globalCompositeOperation = 'lighter'; const x = q.createRadialGradient(48, 48, 0, 48, 48, 46); x.addColorStop(0, 'rgba(255,240,190,.8)'); x.addColorStop(0.2, 'rgba(255,214,120,.25)'); x.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = x; q.fillRect(0, 0, 96, 96); q.fillStyle = 'rgba(255,252,235,1)'; q.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? 5 : 46, a = i * Math.PI / 4; q.lineTo(48 + Math.cos(a) * R, 48 + Math.sin(a) * R); } q.fill(); });
    c.globalCompositeOperation = 'screen';
    for (const [j, d] of banyak(taburan('kilau', 56), k, 26).entries()) { const s = t * 0.55 * d.p + d.s, n = Math.floor(s), u = s - n, b = Math.sin(Math.PI * u), R = pd * (0.025 + 0.085 * d.z * d.z) * (0.4 + 0.6 * b); c.globalAlpha = b; c.save(); c.translate(acak(j, n) * w, (acak(j, n + 40) - 0.03 * u) * h); c.rotate(0.35 * (u - 0.5)); c.drawImage(g, -R, -R, R * 2, R * 2); c.restore(); }
  },
  gelembung(c, w, h, t, k, u, pd) {
    const g = sprit('gelembung', 96, 96, (q) => { const x = q.createRadialGradient(48, 48, 26, 48, 48, 45); x.addColorStop(0, 'rgba(210,240,255,.04)'); x.addColorStop(0.75, 'rgba(210,240,255,.22)'); x.addColorStop(0.94, 'rgba(240,252,255,.85)'); x.addColorStop(1, 'rgba(240,252,255,0)'); q.fillStyle = x; q.beginPath(); q.arc(48, 48, 45, 0, TAU); q.fill(); const s = q.createRadialGradient(33, 30, 0, 33, 30, 12); s.addColorStop(0, 'rgba(255,255,255,.95)'); s.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = s; q.fillRect(16, 14, 34, 34); });
    warnai(c, w, h, '#a6d8ea', 0.16 * k);
    for (const d of banyak(taburan('gelembung', 54), k, 24)) { const Y = 1.08 - putar(d.y + (0.07 + 0.1 * d.z) * d.p * t, 1.16), S = pd * (0.022 + 0.12 * d.z * d.z); c.globalAlpha = 0.9; tempel(c, g, (d.x + 0.022 * Math.sin(t * 2.2 * d.p + d.f)) * w, Y * h, S * (1 + 0.05 * Math.sin(t * 4 + d.f)), S * (1 - 0.05 * Math.sin(t * 4 + d.f))); }
  },
};
// x = seberapa jauh adegan ini sudah menggantikan adegan sebelumnya (0 sampai 1). Efek yang sama di dua adegan berturut-turut tidak terputus.
export function lukisEfek(c, f, i, t, w, h, x = 1) {
  const kini = f.efek?.[i], lalu = i && x < 1 ? f.efek?.[i - 1] : null, satu = (ef, ke, kuat) => {
    if (!ef || !LUKIS[ef.id] || kuat < 0.02) return;
    c.save(); c.globalAlpha = 1; c.imageSmoothingQuality = 'low'; LUKIS[ef.id](c, w, h, t, kuat, ef.id === 'percik' ? t - f.babak[ke].mulai : sejak(f.babak[ke], ef.kuat, t), Math.min(w, h)); c.restore();
  };
  if (kini && lalu && kini.id === lalu.id) { satu(kini, i, DASAR[lalu.kuat] * (1 - x) + DASAR[kini.kuat] * x); return; }
  if (lalu) satu(lalu, i - 1, DASAR[lalu.kuat] * (1 - x));
  if (kini) satu(kini, i, DASAR[kini.kuat] * (i ? x : 1));
}

// ---------- Bunyinya ----------
// Hanya hentakan, kilat, hujan, dan cipratan air. Pelan, supaya kalimatnya tetap jelas.
export function bunyiEfek(c, f, pasang, HZ) {
  const l = f.efek || [], buat = (d) => { const b = c.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); return b; };
  if (!l.some((x) => x && BERBUNYI.includes(x.id))) return;
  const dentum = buat(buatDentum(HZ)), r = acakan('hujan'), basah = new Float32Array(HZ * 3), guntur = new Float32Array(HZ * 2.6);
  for (let i = 0, a = 0, b = 0; i < basah.length; i++) { const v = r() * 2 - 1; a += 0.42 * (v - a); b += 0.03 * (a - b); basah[i] = (a - b) * 0.9; }
  for (let i = 0, n = HZ * 0.05; i < n; i++) { const x = i / n; basah[i] = basah[i] * x + basah[basah.length - n + i | 0] * (1 - x); }
  for (let i = 0, a = 0, b = 0; i < guntur.length; i++) { const s = i / HZ, v = r() * 2 - 1; a += 0.02 * (v - a); b += 0.05 * (a - b); guntur[i] = b * 9 * Math.min(1, s / 0.04) * Math.exp(-s * 1.7) * (1 + 0.5 * Math.sin(s * 19) * Math.sin(s * 7)); }
  const cipratannya = l.some((x) => x?.id === 'percik') && buat(buatPercik(HZ));
  const airnya = buat(basah.subarray(0, Math.floor(HZ * 2.95))), gemuruh = buat(guntur);
  const ke = (t) => (f.tukar ? f.tukar(t) : t); // adegan yang dipotong berselang-seling: bunyinya ikut pindah
  l.forEach((x, i) => {
    const b = f.babak[i], k = x && DASAR[x.kuat]; if (!x) return;
    if (x.id === 'hujan') { const [s, g] = pasang(airnya, 0), v = 0.05 * k, z = Math.min(f.durasi, b.mulai + b.lama + 0.3); s.loop = true; g.gain.setValueAtTime(0, b.mulai); g.gain.linearRampToValueAtTime(v, b.mulai + 0.4); g.gain.setValueAtTime(v, Math.max(b.mulai + 0.4, z - 0.4)); g.gain.linearRampToValueAtTime(0, z); s.start(b.mulai); s.stop(z); }
    if (x.id === 'hentak') saat(b, x.kuat).forEach((t) => pasang(dentum, 0.3 * k)[0].start(ke(t)));
    if (x.id === 'percik') { const [s] = pasang(cipratannya, 0.34 * k); s.playbackRate.value = [1, 0.9, 1.1][i % 3]; s.start(Math.max(0, ke(b.mulai) - 0.04)); }
    if (x.id === 'kilat') saat(b, x.kuat).forEach((t) => pasang(gemuruh, 0.3 * k)[0].start(ke(t) + 0.12));
  });
}
