// Tokoh pembawa acara untuk presentasi (js/presentasi.js): 30 tokoh siap pakai yang mulutnya mengikuti suara, tanpa AI. (Permintaan pemilik, 3 Januari 2027: "karakter dibikin template yang banyak, kalau mau custom baru gambar pakai AI")
// Tiap tokoh satu lembar (aset/tokoh/<id>.webp, dibuat aset/tokoh.py) berisi badan, lengan atas, lengan bawah, empat bentuk tangan, kepala dari delapan arah, mulut setengah dan terbuka untuk tiap arah, dan mata terpejam. Letaknya di js/petatokoh.js.
// Kapan ia bergerak dan bagaimana: js/geraktokoh.js. Di sini hanya melukisnya. Robot: mata dan mulutnya digambar di layar wajahnya.
// Tokoh baru: rupanya di aset/tokoh.py, namanya di GRUP_TOKOH, lalu python aset/petatokoh.py dan node tes/tokohkecil.js.
import { PETA } from './petatokoh.js';
import { sikapTokoh, SIKAP_DIAM } from './geraktokoh.js';

export const GRUP_TOKOH = [
  ['Hewan', [['kucing', 'Kucing'], ['anjing', 'Anjing'], ['kapibara', 'Kapibara'], ['panda', 'Panda'], ['kelinci', 'Kelinci'], ['rubah', 'Rubah'], ['beruang', 'Beruang'], ['singa', 'Singa'], ['harimau', 'Harimau'], ['koala', 'Koala'], ['gajah', 'Gajah'], ['pinguin', 'Pinguin'], ['bebek', 'Bebek'], ['burunghantu', 'Burung hantu'], ['monyet', 'Monyet'], ['babi', 'Babi'], ['sapi', 'Sapi'], ['katak', 'Katak']]],
  ['Orang', [['guru', 'Pak guru'], ['buguru', 'Bu guru'], ['dokter', 'Dokter'], ['pengusaha', 'Pengusaha'], ['koki', 'Koki'], ['siswa', 'Siswa'], ['siswi', 'Siswi'], ['tukang', 'Tukang'], ['wisuda', 'Wisudawan']]],
  ['Robot', [['robot-oranye', 'Robot oranye'], ['robot-biru', 'Robot biru'], ['robot-hijau', 'Robot hijau']]],
], TOKOH = GRUP_TOKOH.flatMap(([, l]) => l);
export const PANGGUNG = { w: 752, h: 800 }; // ukuran kotaknya; badannya tepat di tengah, jadi kedua tangannya punya ruang yang sama
export const NAMA_TOKOH = Object.fromEntries(TOKOH), KECIL = { w: 96, h: 120, kolom: 10 }; // aset/tokoh/kecil.webp: semua tokoh berjajar, urutannya sama dengan TOKOH
const WARNA = { 'robot-oranye': '#ff7a3c', 'robot-biru': '#4f8dff', 'robot-hijau': '#37d67a' }, robot = (id) => Object.hasOwn(WARNA, id), jepit = (x, a = 0, z = 1) => Math.min(z, Math.max(a, x)), simpan = new Map(), siap = new Map();
export const sahTokoh = (v) => (Object.hasOwn(NAMA_TOKOH, String(v)) ? v : 'kucing');
const buka = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Object.assign(new Error('Gambar tokohnya belum bisa dibuka. Cek internet, lalu coba lagi.'), { kind: 'jaringan' })); i.src = new URL(`../aset/tokoh/${n}.webp`, import.meta.url).href; });
export function muatTokoh(v) { const k = sahTokoh(v); if (!simpan.has(k)) simpan.set(k, buka(k).then((i) => { siap.set(k, i); return i; }).catch((x) => { simpan.delete(k); throw x; })); return simpan.get(k); }
// Sendi dalam titik panggung, sama dengan letak di aset/tokoh.py (160 titik per satuan).
const BAHU = [80, 466], BAHU_ROBOT = [122, 466], SIKU = 73.6, TELAPAK = 67.2, LEHER = [376, 389], KAKI = [376, 738], TENGAH = 376, D = Math.PI / 180, LAYAR = { x: 262, y: 194, w: 231, h: 148 };
function wajah(c, warna, t, v, merem) {
  const { x, y, w, h } = LAYAR, tutup = merem ? 0.08 : 1, lirik = Math.sin(t * 0.55) * 6, mx = x + w / 2 + lirik, my = y + h * 0.37; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34); c.clip(); c.fillStyle = warna; c.shadowColor = warna; c.shadowBlur = 16;
  for (const s of [-1, 1]) { const ew = 25, eh = Math.max(4, 42 * tutup * (1 - v * 0.14)); c.beginPath(); c.roundRect(mx + s * 44 - ew / 2, my - eh / 2, ew, eh, Math.min(ew, eh) / 2); c.fill(); }
  const by = y + h * 0.74; if (v < 0.07) { c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = warna; c.beginPath(); c.moveTo(mx - 27, by - 5); c.quadraticCurveTo(mx, by + 13, mx + 27, by - 5); c.stroke(); } else { const bh = 9 + v * 33, bw = 62 - v * 14; c.beginPath(); c.roundRect(mx - bw / 2, by - bh / 2, bw, bh, [bh * 0.34, bh * 0.34, bh * 0.5, bh * 0.5]); c.fill(); if (v > 0.35) { c.shadowBlur = 0; c.fillStyle = 'rgba(6,8,16,.62)'; c.beginPath(); c.roundRect(mx - bw / 2 + 7, by - bh / 2 + 6, bw - 14, bh - 12, bh * 0.32); c.fill(); } }
  c.restore(); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34); c.clip(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.32, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
}
// c sudah dipindah ke pojok kiri atas tokohnya, w = lebarnya di layar. d = { id, cermin }. t = detik film, v = keras suaranya 0-1, A = jadwal geraknya dari acaraGerak(); tanpa jadwal = sikap diam melambai.
export function lukisTokoh(c, d, t, v, w, A = null) {
  const id = sahTokoh(d.id), g = siap.get(id), peta = PETA[id]; if (!g || !peta) return; const [q, l] = peta, s = A ? sikapTokoh(A, t, v) : SIKAP_DIAM, rb = robot(id), bagian = (n, x = 0, y = 0) => { const b = l[n]; if (b) c.drawImage(g, b[0], b[1], b[2], b[3], x - b[4] / q, y - b[5] / q, b[2] / q, b[3] / q); };
  c.save(); c.scale(w / PANGGUNG.w, w / PANGGUNG.w); if (d.cermin) { c.translate(PANGGUNG.w, 0); c.scale(-1, 1); } c.imageSmoothingQuality = 'high'; const layang = rb ? Math.sin(t * 1.5) * 7 : 0, naik = s.naik + layang;
  // Bayangan di lantai (robot: cahaya), mengecil saat ia terangkat.
  c.save(); c.translate(KAKI[0] + s.geser * 0.6, rb ? 748 : KAKI[1]); c.scale((rb ? 128 : 178) * (1 - Math.max(0, naik) * 0.008), rb ? 24 : 25); const b = c.createRadialGradient(0, 0, 0, 0, 0, 1); if (rb) { c.globalCompositeOperation = 'lighter'; b.addColorStop(0, `${WARNA[id]}66`); b.addColorStop(1, `${WARNA[id]}00`); } else { b.addColorStop(0, 'rgba(0,0,0,.34)'); b.addColorStop(0.6, 'rgba(0,0,0,.14)'); b.addColorStop(1, 'rgba(0,0,0,0)'); } c.fillStyle = b; c.fillRect(-1, -1, 2, 2); c.restore();
  // Seluruh badan bertumpu di kakinya: condong, bergeser, dan bernapas.
  const napas = Math.sin(t * 1.9) * 0.006 + v * 0.005; c.translate(KAKI[0] + s.geser, KAKI[1] - naik); c.rotate(s.condong * D); c.scale(1 - napas * 0.6, 1 + napas); c.translate(-KAKI[0], -KAKI[1]); bagian('badan');
  const angkat = Math.sin(t * 1.9) * 1.4 + Math.max(0, s.naik) * 0.5, keBahu = (sisi) => { c.translate(TENGAH, 0); if (sisi < 0) c.scale(-1, 1); const [x, y] = rb ? BAHU_ROBOT : BAHU; c.translate(-x, y - angkat); if (rb) c.scale(1.22, 1.22); };
  for (const [sisi, a] of [[1, s.kiri], [-1, s.kanan]]) { c.save(); keBahu(sisi); c.rotate(a.bahu * D); bagian('lengan'); c.restore(); }
  c.save(); c.translate(...LEHER); c.rotate((s.kepala.miring - s.condong * 0.45) * D); c.translate(-LEHER[0], -LEHER[1]); kepala(c, bagian, s, t, v, rb ? WARNA[id] : ''); c.restore();
  for (const [sisi, a] of [[1, s.kiri], [-1, s.kanan]]) { c.save(); keBahu(sisi); c.rotate(a.bahu * D); c.translate(0, SIKU); c.rotate(a.siku * D); c.save(); c.scale(1 + (1 - a.pendek) * 0.25, a.pendek); bagian('hasta'); c.restore(); c.translate(0, TELAPAK * a.pendek); c.rotate(a.gelang * D); const z = 1 + (1 - a.pendek) * 0.45; c.scale(a.balik ? -z : z, z); bagian(a.bentuk); c.restore(); }
  c.restore();
}
// Kepalanya digambar dari arah yang paling dekat, lalu digeser sedikit supaya perpindahannya terasa menyambung. y = ke kiri layar, p = ke atas; satu langkah kira-kira 11 derajat.
const batas = (x, a, z) => Math.min(z, Math.max(a, x)), lembut = (x) => { const u = batas((x - 0.41) / 0.18, 0, 1); return u * u * (3 - 2 * u); };
function kepala(c, bagian, s, t, v, warna) {
  const y = batas(s.kepala.y, -2, 2), p = batas(s.kepala.p, -1, 2), tegak = Math.abs(p) > Math.abs(y) * 0.9, n = tegak ? p : y, a = Math.floor(n), f = lembut(n - a), nama = (i) => (!i ? '0' : tegak ? i < 0 ? 'b' : `a${i}` : i > 0 ? `l${i}` : `r${-i}`), mulut = v < 0.1 ? '' : v < 0.44 ? 'm1' : 'm2';
  const satu = (i, alpha) => { if (alpha <= 0.01 || i > 2 || i < (tegak ? -1 : -2)) return; const sisa = n - i, k = nama(i); c.save(); c.globalAlpha *= alpha; c.translate(tegak ? -y * 6 : -sisa * 15, tegak ? -sisa * 13 : -p * 8); bagian(k); if (warna) { const gy = tegak ? 0 : i * 11.5 * D, gp = tegak ? i * 10.5 * D : 0, X = -Math.sin(gy) * 0.71 * 160, Y = -(0.8 * Math.cos(gp) + 0.71 * Math.sin(gp) - 0.8) * 160, cx = LAYAR.x + LAYAR.w / 2, cy = LAYAR.y + LAYAR.h / 2; c.translate(cx + X, cy + Y); c.scale(Math.cos(gy), Math.cos(gp)); c.translate(-cx, -cy); wajah(c, warna, t, v, s.kedip); } else if (mulut) bagian(k + mulut); if (!warna && !i && s.kedip) bagian('kedip'); c.restore(); };
  satu(a, 1); if (f > 0.01) satu(a + 1, f);
}
// Gerak untuk tokoh dari gambar: condong, bergeser, manggut, dan melompat kecil dengan jadwal yang sama. Hasil: { x, y, putar, besar } untuk layernya.
export function gerakGambar(t, v, A) { const s = sikapTokoh(A, t, v); return { x: s.geser * 0.0011, y: Math.sin(t * 1.6) * 0.003 - s.naik * 0.0007 - v * 0.005 + Math.max(0, -s.kepala.p) * 0.005, putar: s.condong * 1.25 + s.kepala.miring * 0.45 + s.kepala.y * 0.7, besar: 1 + v * 0.01 + s.naik * 0.0006 }; }
