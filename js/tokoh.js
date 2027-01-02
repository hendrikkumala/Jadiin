// Tokoh pembawa acara untuk presentasi (js/presentasi.js): 30 tokoh siap pakai yang mulutnya mengikuti suara, tanpa AI. (Permintaan pemilik, 3 Januari 2027: "karakter dibikin template yang banyak, kalau mau custom baru gambar pakai AI")
// Tiap tokoh beberapa gambar (aset/tokoh, dibuat aset/tokoh.py) yang digerakkan di sini. Hewan dan orang: badan, tangan, kepala dengan tiga bentuk mulut, dan mata terpejam. Robot: mata dan mulutnya digambar di layar wajahnya.
// Tokoh baru: rupanya di aset/tokoh.py, namanya di GRUP_TOKOH, lalu buat ulang kecil.webp (aset/tokohkecil.py).
// keras(t) = keras suara 0-1 di detik itu, dari js/presentasi.js (media suara menyimpan "mulut").
export const GRUP_TOKOH = [
  ['Hewan', [['kucing', 'Kucing'], ['anjing', 'Anjing'], ['kapibara', 'Kapibara'], ['panda', 'Panda'], ['kelinci', 'Kelinci'], ['rubah', 'Rubah'], ['beruang', 'Beruang'], ['singa', 'Singa'], ['harimau', 'Harimau'], ['koala', 'Koala'], ['gajah', 'Gajah'], ['pinguin', 'Pinguin'], ['bebek', 'Bebek'], ['burunghantu', 'Burung hantu'], ['monyet', 'Monyet'], ['babi', 'Babi'], ['sapi', 'Sapi'], ['katak', 'Katak']]],
  ['Orang', [['guru', 'Pak guru'], ['buguru', 'Bu guru'], ['dokter', 'Dokter'], ['pengusaha', 'Pengusaha'], ['koki', 'Koki'], ['siswa', 'Siswa'], ['siswi', 'Siswi'], ['tukang', 'Tukang'], ['wisuda', 'Wisudawan']]],
  ['Robot', [['robot-oranye', 'Robot oranye'], ['robot-biru', 'Robot biru'], ['robot-hijau', 'Robot hijau']]],
], TOKOH = GRUP_TOKOH.flatMap(([, l]) => l), W = 640, H = 800;
export const NAMA_TOKOH = Object.fromEntries(TOKOH), KECIL = { w: 96, h: 120, kolom: 10 }; // aset/tokoh/kecil.webp: semua tokoh berjajar, urutannya sama dengan TOKOH
const WARNA = { 'robot-oranye': '#ff7a3c', 'robot-biru': '#4f8dff', 'robot-hijau': '#37d67a' }, robot = (id) => Object.hasOwn(WARNA, id), jepit = (x, a = 0, z = 1) => Math.min(z, Math.max(a, x)), simpan = new Map(), siap = new Map();
export const sahTokoh = (v) => (Object.hasOwn(NAMA_TOKOH, String(v)) ? v : 'kucing');
const buka = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Object.assign(new Error('Gambar tokohnya belum bisa dibuka. Cek internet, lalu coba lagi.'), { kind: 'jaringan' })); i.src = new URL(`../aset/tokoh/${n}.webp`, import.meta.url).href; });
export function muatTokoh(v) { const k = sahTokoh(v); if (!simpan.has(k)) simpan.set(k, Promise.all((robot(k) ? ['badan', 'tangan', 'kepala'] : ['badan', 'tangan', 'kepala', 'kepala1', 'kepala2', 'kedip']).map(async (n) => [n, await buka(`${k}-${n}`)])).then((l) => { siap.set(k, Object.fromEntries(l)); return siap.get(k); }).catch((x) => { simpan.delete(k); throw x; })); return simpan.get(k); }
// Titik putar di gambarnya (px dari 640 x 800), sama dengan letak di aset/tokoh.py.
const LEHER = [376, 372], BAHU = [251, 456], LEHER2 = [376, 396], BAHU2 = [282, 468], LAYAR = { x: 262, y: 194, w: 231, h: 148 };
function wajah(c, warna, t, v, tunjuk) {
  const { x, y, w, h } = LAYAR, kedip = (t * 1 + 0.6) % 3.7, tutup = kedip < 0.14 ? Math.abs(kedip / 0.07 - 1) : 1, lirik = Math.sin(t * 0.55) * 6 - tunjuk * 9, mx = x + w / 2 + lirik, my = y + h * 0.37; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34); c.clip(); c.fillStyle = warna; c.shadowColor = warna; c.shadowBlur = 16;
  for (const s of [-1, 1]) { const ew = 25, eh = Math.max(4, 42 * tutup * (1 - v * 0.14)); c.beginPath(); c.roundRect(mx + s * 44 - ew / 2, my - eh / 2, ew, eh, Math.min(ew, eh) / 2); c.fill(); }
  const by = y + h * 0.74; if (v < 0.07) { c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = warna; c.beginPath(); c.moveTo(mx - 27, by - 5); c.quadraticCurveTo(mx, by + 13, mx + 27, by - 5); c.stroke(); } else { const bh = 9 + v * 33, bw = 62 - v * 14; c.beginPath(); c.roundRect(mx - bw / 2, by - bh / 2, bw, bh, [bh * 0.34, bh * 0.34, bh * 0.5, bh * 0.5]); c.fill(); if (v > 0.35) { c.shadowBlur = 0; c.fillStyle = 'rgba(6,8,16,.62)'; c.beginPath(); c.roundRect(mx - bw / 2 + 7, by - bh / 2 + 6, bw - 14, bh - 12, bh * 0.32); c.fill(); } }
  c.restore(); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34); c.clip(); const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.32, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
}
// c sudah dipindah ke pojok kiri atas tokohnya, w = lebarnya di layar. d = { id, cermin, atas: menunjuk ke atas, sapa: melambai di awal }. t = detik film, lokal = detik sejak ia muncul, v = keras suaranya 0-1.
export function lukisTokoh(c, d, t, lokal, v, w) {
  const id = sahTokoh(d.id), g = siap.get(id); if (!g) return; const bicara = jepit(v * 1.25), sapa = d.sapa && lokal < 1.9 ? Math.min(1, lokal / 0.25, (1.9 - lokal) / 0.3) : 0, irama = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 0.37 + 1) * 0.5, tunjuk = jepit(0.35 + irama * 0.65) * (v > 0.03 || d.diam ? 1 : 0.75) * (1 - sapa);
  c.save(); c.scale(w / W, w / W); if (d.cermin) { c.translate(W, 0); c.scale(-1, 1); } c.imageSmoothingQuality = 'high'; (robot(id) ? robotnya : hidupnya)(c, d, g, { id, t, lokal, v, bicara, sapa, tunjuk }); c.restore();
}
function robotnya(c, d, g, { id, t, lokal, v, bicara, sapa, tunjuk }) {
  const warna = WARNA[id], naik = Math.sin(t * 1.5) * 7 - bicara * 5; c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `${warna}66`); q.addColorStop(1, `${warna}00`); c.translate(376, 748 - naik * 0.4); c.scale(128 - naik, 24); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore();
  c.translate(0, naik); const lengan = sapa * (0.5 + Math.sin(lokal * 11) * 0.24) + (1 - sapa) * ((d.atas ? 0.62 : 0.08) * tunjuk + (1 - tunjuk) * -0.62 + Math.sin(t * 2.1) * 0.035); c.save(); c.translate(...BAHU); c.rotate(lengan); c.translate(-BAHU[0], -BAHU[1]); c.drawImage(g.tangan, 0, 0, W, H); c.restore(); c.translate(376, 640); c.rotate(Math.sin(t * 0.8) * 0.012); c.translate(-376, -640); c.drawImage(g.badan, 0, 0, W, H);
  c.translate(...LEHER); c.rotate(Math.sin(t * 1.1 + 0.4) * 0.035 + bicara * Math.sin(t * 6.3) * 0.03 - tunjuk * 0.02); c.translate(-LEHER[0], -LEHER[1] - bicara * 3); c.drawImage(g.kepala, 0, 0, W, H); wajah(c, warna, t, v, tunjuk);
}
// Hewan dan orang: berdiri di lantai, badannya bernapas, kepalanya mengangguk, dan mulutnya berganti tiga bentuk mengikuti suara.
function hidupnya(c, d, g, { t, lokal, v, bicara, sapa, tunjuk }) {
  c.save(); c.translate(376, 738); c.scale(190, 26); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(0,0,0,.34)'); q.addColorStop(0.6, 'rgba(0,0,0,.14)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore();
  const napas = Math.sin(t * 1.9) * 0.006 + bicara * 0.006, loncat = d.sapa && lokal < 0.55 ? Math.sin(Math.max(0, lokal) / 0.55 * Math.PI) * 26 : 0; c.translate(376, 738 - loncat); c.rotate(Math.sin(t * 0.8) * 0.014); c.scale(1 - napas * 0.6, 1 + napas); c.translate(-376, -738);
  const lengan = sapa * (0.42 + Math.sin(lokal * 11) * 0.26) + (1 - sapa) * ((d.atas ? 0.5 : -0.02) * tunjuk + (1 - tunjuk) * -0.95 + Math.sin(t * 2.1) * 0.04 + bicara * Math.sin(t * 5.1) * 0.05); c.save(); c.translate(...BAHU2); c.rotate(lengan); c.translate(-BAHU2[0], -BAHU2[1]); c.drawImage(g.tangan, 0, 0, W, H); c.restore(); c.drawImage(g.badan, 0, 0, W, H);
  c.translate(...LEHER2); c.rotate(Math.sin(t * 1.1 + 0.4) * 0.04 + bicara * Math.sin(t * 6.3) * 0.028 - tunjuk * 0.03); c.translate(-LEHER2[0], -LEHER2[1] - bicara * 4); const kedip = (t + 0.6) % 3.7 < 0.13 && v < 0.4; c.drawImage(kedip ? g.kedip : v < 0.1 ? g.kepala : v < 0.44 ? g.kepala1 : g.kepala2, 0, 0, W, H);
}
// Gerak halus untuk tokoh dari gambar: bernapas, dan mengangguk kecil saat bicara. Hasil: { y, putar, besar } untuk layernya.
export const gerakGambar = (t, v) => ({ y: Math.sin(t * 1.6) * 0.004 - v * 0.008, putar: Math.sin(t * 0.9) * 0.7 + v * Math.sin(t * 6) * 0.9, besar: 1 + v * 0.012 });
