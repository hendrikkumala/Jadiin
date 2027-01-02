// Mesin Edit video: membaca file pengguna, melukis semua layer, mencampur suaranya, memutar pratinjau, dan membuat MP4. Semuanya di perangkat, tanpa biaya.
// Pratinjau dan file akhir memakai lukisEdit() dan campur() yang sama, jadi hasilnya selalu sama. Datanya di js/editan.js.
// Suara dicampur sepotong-sepotong dan MP4-nya langsung ditulis ke penyimpanan, supaya video beberapa menit tidak memenuhi memori HP.
import { ambilFoto, simpanBerkas, bacaGambar, hapusFoto, urlFoto } from './foto.js';
import { layarNyala } from './perangkat.js';
import { buatMusik, lamaBar } from './musik.js';
import { pembuatMp4, gemakan, jadwalKata, pecahKata } from './film.js';
import { pasangGambar, kabur } from './bentuk.js';
import { denganGerak, lukisEfek, bunyiEfek, muatEfek } from './efek.js';
import { kameraGambar, denganKamera } from './kamera.js';
import { lukisFilter } from './filmiklan.js';
import { lukisPotong, muatTeks, baris, HURUF } from './gayateks.js';
import { buatId } from './simpan.js';
import { layerKini } from './geraklayer.js';
import { tanpaLatar } from './hijau.js';
import { subKini } from './takarir.js';
import { muatBuatan, lukisLatarUtama, lukisBuatan, gerakTokoh } from './buatan.js';
import { FPS, LONGGAR, diDalam, posisi, lamaEdit, lamaItem, mediaOf } from './editan.js';

export const HZ = 48000, MAKS_FILE = 1.5e9;
const gagal = (kind, message) => Object.assign(new Error(message), { kind }), pustaka = () => import('../pustaka/mediabunny.min.mjs');
const jepit = (x, a = 0, z = 1) => Math.min(z, Math.max(a, x)), halus = (x) => { const t = jepit(x); return t * t * (3 - 2 * t); };
const Luring = () => window.OfflineAudioContext || window.webkitOfflineAudioContext;
const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };

// ---------- Membaca file pengguna ----------
const TINGGI = 96, GAMBAR = /\.(jpe?g|png|webp|avif|heic|heif|gif|bmp)$/i, BUNYI = /\.(mp3|m4a|aac|wav|ogg|opus|flac|oga)$/i;
const jenisFile = (f) => (f.type.startsWith('image/') || GAMBAR.test(f.name || '') ? 'foto' : f.type.startsWith('audio/') || BUNYI.test(f.name || '') ? 'suara' : 'video');
const jadiBlob = (k, tipe, mutu) => new Promise((ok, no) => k.toBlob((b) => (b ? ok(b) : no(gagal('rusak', 'Gambarnya gagal diolah. Coba lagi.'))), tipe, mutu));
async function cekRuang(f) {
  if (f.size > MAKS_FILE) throw gagal('rusak', `"${f.name}" terlalu besar. Paling besar 1,5 GB per file.`);
  const r = await navigator.storage?.estimate?.().catch(() => null), sisa = r?.quota ? r.quota - r.usage : Infinity;
  if (f.size * 1.1 > sisa) throw gagal('simpan', `Ruang di perangkat ini tidak cukup untuk "${f.name}". Hapus file yang tidak dipakai dulu.`);
  navigator.storage?.persist?.().catch(() => {});
}
// Hasil: satu media untuk E.media. Kalau gagal di tengah jalan, file yang sempat tersimpan dibuang lagi.
export async function bacaMedia(f) {
  const nama = String(f.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 60) || 'File', jenis = jenisFile(f), simpan = [];
  await cekRuang(f);
  try { const m = jenis === 'foto' ? await bacaFoto(f, simpan) : await bacaFilm(f, jenis, simpan); return { id: buatId(), nama, ...m }; } catch (x) { hapusFoto(simpan); throw x; }
}
async function bacaFoto(f, simpan) {
  const b = await bacaGambar(f), s = Math.min(1, 2160 / Math.max(b.width, b.height)), k = kanvas(b.width * s, b.height * s), bening = /png|webp|gif|avif/.test(f.type) || /\.(png|webp|gif|avif)$/i.test(f.name || '');
  k.getContext('2d').drawImage(b, 0, 0, k.width, k.height); b.close();
  const berkas = await simpanBerkas(bening ? await jadiBlob(k, 'image/webp', 0.92) : await jadiBlob(k, 'image/jpeg', 0.9)); simpan.push(berkas); // logo dan stiker tetap tembus pandang
  const tw = Math.round(jepit(TINGGI * k.width / k.height, 40, 240)), u = kanvas(tw, TINGGI), c = u.getContext('2d'); c.fillStyle = '#303336'; c.fillRect(0, 0, tw, TINGGI); pasangGambar(c, k, tw, TINGGI, { z: 1, x: 0, y: 0 });
  const id = await simpanBerkas(await jadiBlob(u, 'image/jpeg', 0.75)); simpan.push(id);
  return { jenis: 'foto', berkas, detik: 0, w: k.width, h: k.height, bunyi: false, strip: { id, n: 1, w: tw, h: TINGGI } };
}
async function bacaFilm(f, jenis, simpan) {
  const M = await pustaka(), masuk = new M.Input({ source: new M.BlobSource(f), formats: M.ALL_FORMATS }), TIDAK = `"${f.name}" tidak bisa dibaca. Pakai MP4, MOV, atau WebM untuk video, dan MP3, M4A, atau WAV untuk suara.`;
  try {
    const v = jenis === 'video' ? await masuk.getPrimaryVideoTrack().catch(() => { throw gagal('rusak', TIDAK); }) : null, s = await masuk.getPrimaryAudioTrack().catch(() => null), bunyi = !!s && await s.canDecode().catch(() => false);
    if (!v) { if (!bunyi) throw gagal('rusak', TIDAK); const g = await gelombang(M, s), berkas = await simpanBerkas(f); return { jenis: 'suara', berkas, w: 0, h: 0, bunyi: true, ...g }; }
    if (!('VideoDecoder' in window)) throw gagal('browser', 'Browser ini belum bisa mengolah video. Buka Jadiin di Chrome atau Safari versi terbaru.');
    if (!(await v.canDecode().catch(() => false))) throw gagal('rusak', `"${f.name}" memakai format yang tidak bisa dibuka perangkat ini. Di pengaturan kamera HP, pilih "Paling kompatibel" atau H.264, atau ubah dulu jadi MP4 biasa.`);
    const nol = await v.getFirstTimestamp(), detik = Math.round((await v.computeDuration() - nol) * 1000) / 1000, w = v.displayWidth, h = v.displayHeight;
    if (!(detik >= 0.2) || !w || !h) throw gagal('rusak', `"${f.name}" terlalu pendek atau kosong.`);
    const tw = Math.round(jepit(TINGGI * w / h, 40, 200)), n = Math.round(jepit(detik * 1.5, 3, 40)), u = kanvas(tw * n, TINGGI), c = u.getContext('2d'); let i = 0;
    for await (const x of new M.CanvasSink(v, { width: tw, height: TINGGI, fit: 'cover', poolSize: 1 }).canvasesAtTimestamps(Array.from({ length: n }, (_, j) => nol + (j + 0.5) / n * detik))) { if (x) c.drawImage(x.canvas, i * tw, 0); i++; }
    const berkas = await simpanBerkas(f); simpan.push(berkas); const id = await simpanBerkas(await jadiBlob(u, 'image/jpeg', 0.72)); simpan.push(id);
    return { jenis: 'video', berkas, detik, w, h, bunyi, strip: { id, n, w: tw, h: TINGGI } };
  } finally { masuk.dispose(); }
}
async function gelombang(M, s) {
  const detik = await s.computeDuration(), n = Math.round(jepit(detik * 5, 40, 2400)), l = Array(n).fill(0);
  if (!(detik >= 0.2)) throw gagal('rusak', 'File suaranya terlalu pendek.');
  for await (const { buffer, timestamp } of new M.AudioBufferSink(s).buffers()) { const d = buffer.getChannelData(0), i = jepit(Math.floor(timestamp / detik * n), 0, n - 1); let p = l[i]; for (let j = 0; j < d.length; j += 12) p = Math.max(p, Math.abs(d[j])); l[i] = p; }
  const t = Math.max(...l); if (t < 0.002) throw gagal('rusak', 'File itu tidak berisi suara.');
  for (let i = 1; i < n; i++) if (!l[i]) l[i] = l[i - 1]; // potongan suara yang lebih panjang dari satu batang
  return { detik: Math.round(detik * 1000) / 1000, bentuk: l.map((v) => Math.min(9, Math.round(v / t * 9))).join('') };
}

// ---------- File yang sedang dipakai ----------
// Satu perkakas = satu editan yang sedang dibuka atau dibuat jadi MP4. Ditutup dengan tutup().
export function perkakas(E) {
  const sumber = new Map(), foto = new Map(), strip = new Map(), simpanan = new Map();
  const f = { E, foto, strip, simpanan, alat: {}, bingkai: () => null,
    sumber(m) {
      if (!sumber.has(m.id)) sumber.set(m.id, (async () => {
        const blob = await ambilFoto(m.berkas); if (!blob) throw gagal('simpan', `"${m.nama}" hilang dari perangkat ini. Hapus dari editan, lalu masukkan lagi.`);
        const M = await pustaka(), masuk = new M.Input({ source: new M.BlobSource(blob), formats: M.ALL_FORMATS }), v = m.jenis === 'video' ? await masuk.getPrimaryVideoTrack() : null, s = m.bunyi ? await masuk.getPrimaryAudioTrack() : null;
        return { M, masuk, blob, v, s, nol: v ? await v.getFirstTimestamp() : Math.max(0, await s?.getFirstTimestamp() || 0) };
      })());
      return sumber.get(m.id);
    },
    // Foto dan cuplikan dibaca sekali. Yang hilang dibiarkan kosong, supaya editannya tetap bisa dibuka.
    async muat() {
      await Promise.all(E.media.flatMap((m) => [m.jenis === 'foto' && !(m.buat && m.buat.apa !== 'tokoh') && !foto.has(m.id) && ambilFoto(m.berkas).then(async (b) => { if (b) foto.set(m.id, await bacaGambar(b)); }), m.strip && !strip.has(m.id) && ambilFoto(m.strip.id).then(async (b) => { if (b) strip.set(m.id, await bacaGambar(b)); })].filter(Boolean)).map((x) => x.catch(() => {})));
      await Promise.all(E.media.filter((m) => m.buat).map((m) => muatBuatan(f, m).catch((x) => console.warn(x)))); await muatTeks(); if (E.efek.some((x) => ['percik', 'tetes', 'embun'].includes(x.efek))) await muatEfek();
    },
    tutup() { sumber.forEach((x) => x.then((y) => y.masuk.dispose()).catch(() => {})); foto.forEach((b) => b.close()); strip.forEach((b) => b.close()); [sumber, foto, strip, simpanan].forEach((m) => m.clear()); },
  };
  return f;
}
// Hasil hitungan yang mahal disimpan beberapa saja.
async function sekali(f, kunci, buat, maks = 8) { if (!f.simpanan.has(kunci)) { if (f.simpanan.size >= maks) f.simpanan.delete(f.simpanan.keys().next().value); f.simpanan.set(kunci, buat()); } try { return await f.simpanan.get(kunci); } catch (x) { f.simpanan.delete(kunci); throw x; } }

// ---------- Melukis satu bingkai ----------
const KAGET = ['getar', 'kejut', 'hentak', 'kedip', 'bayang', 'statik', 'kilat', 'percik'], LAMA_SAMBUNG = { pudar: 0.5, geser: 0.4, hitam: 0.3 }, TENANG = { z: 1, x: 0, y: 0 };
// Efek yang mengagetkan diulang tiap kira-kira empat detik selama layernya. Nomor 1 dipakai supaya kuatnya bisa naik dan turun pelan-pelan.
const potongEfek = (x) => { const n = KAGET.includes(x.efek) ? Math.max(1, Math.round(x.lama / 4)) : 1; return Array.from({ length: n }, (_, i) => ({ mulai: x.mulai + i * x.lama / n, lama: x.lama / n })); };
const efekKini = (x, t) => { const l = potongEfek(x), b = l[jepit(Math.floor((t - x.mulai) / l[0].lama), 0, l.length - 1)]; return { efek: [null, { id: x.efek, kuat: x.kuat }], babak: [b, b] }; };
const detikFile = (x, m, mulai, t) => jepit(x.dari + (t - mulai) * (x.laju || 1), 0, Math.max(0, (m.detik || 0) - 0.02));
// Selama videonya belum siap dibuka, dipakai cuplikan kecilnya.
function cuplikan(f, m, s) {
  const g = f.strip.get(m.id); if (!g || !m.strip) return null;
  const k = f.alat[`c${m.strip.w}`] ||= kanvas(m.strip.w, m.strip.h), i = jepit(Math.floor(s / (m.detik || 1) * m.strip.n), 0, m.strip.n - 1);
  k.getContext('2d').drawImage(g, i * m.strip.w, 0, m.strip.w, m.strip.h, 0, 0, k.width, k.height); return k;
}
export const gambarLayer = (f, x, t) => { const m = mediaOf(f.E, x); return m && gambarnya(f, x, m, detikFile(x, m, x.mulai, t)); }; // untuk membaca warna latarnya
const gambarnya = (f, x, m, s) => (m.jenis === 'foto' ? f.foto.get(m.id) : f.bingkai(x, m, s) || cuplikan(f, m, s));
function lukisKlip(c, f, p, t, w, h) {
  const { k } = p, m = mediaOf(f.E, k); if (m?.buat?.apa === 'latar') { const q = k.kamera ? kameraGambar(k.kamera, { mulai: p.mulai, lama: p.lama }, Math.min(t, p.akhir)) : TENANG; denganKamera(c, q, w, h, () => { c.save(); c.translate(w / 2 + k.x * w, h / 2 + k.y * h); c.scale(q.z * k.besar, q.z * k.besar); c.translate(-w / 2, -h / 2); lukisLatarUtama(c, f, m, t, w, h); c.restore(); }); return; }
  const g = m && gambarnya(f, k, m, detikFile(k, m, p.mulai, Math.min(t, p.akhir - 0.02))); if (!g) return;
  const kam = k.kamera ? kameraGambar(k.kamera, { mulai: p.mulai, lama: p.lama }, Math.min(t, p.akhir)) : TENANG, miring = k.putar % 180 !== 0, W = miring ? h : w, H = miring ? w : h;
  if (k.pas === 'muat') { c.imageSmoothingQuality = 'low'; c.drawImage(kabur(g, w, h), 0, 0, w, h); c.imageSmoothingQuality = 'high'; }
  denganKamera(c, kam, w, h, () => {
    c.save(); c.translate(w / 2 + k.x * w, h / 2 + k.y * h); if (k.putar) c.rotate(k.putar * Math.PI / 180); c.translate(-W / 2, -H / 2);
    if (k.pas === 'muat') { const lw = g.videoWidth || g.width, lh = g.videoHeight || g.height, s = Math.min(W / lw, H / lh) * kam.z * k.besar; c.drawImage(g, (W - lw * s) / 2, (H - lh * s) / 2, lw * s, lh * s); } else pasangGambar(c, g, W, H, { ...kam, z: kam.z * k.besar });
    c.restore();
  });
}
function lukisUtama(c, f, l, t, w, h) {
  let i = l.findIndex((p) => t < p.akhir - LONGGAR); if (i < 0) i = l.length - 1;
  const p = l[i]; if (!p) return;
  const d = t - p.mulai, cara = i ? p.k.sambung : '', n = Math.min(LAMA_SAMBUNG[cara] || 0, p.lama * 0.6), u = n ? d / n : 1;
  if (u < 1 && cara === 'pudar') { lukisKlip(c, f, l[i - 1], t, w, h); c.globalAlpha = halus(u); lukisKlip(c, f, p, t, w, h); c.globalAlpha = 1; } else if (u < 1 && cara === 'geser') {
    const X = w * halus(u); c.save(); c.translate(-X, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); lukisKlip(c, f, l[i - 1], t, w, h); c.restore();
    c.save(); c.translate(w - X, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); lukisKlip(c, f, p, t, w, h); c.restore();
  } else lukisKlip(c, f, p, t, w, h);
  if (p.k.filter) { f.saring ||= { atur: {} }; f.saring.atur.filter = p.k.filter; lukisFilter(c, f.saring, t, w, h); }
  const gelap = Math.max(cara === 'hitam' && u < 1 ? 1 - u : 0, l[i + 1]?.k.sambung === 'hitam' ? 1 - (p.akhir - t) / Math.min(LAMA_SAMBUNG.hitam, p.lama * 0.4) : 0);
  if (gelap > 0) { c.globalAlpha = halus(gelap); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
}
// Kotak layer di atas video: { x, y, w, h } dalam titik layar. Dipakai juga untuk menyentuh dan menggesernya.
export function kotakAtas(E, x, w, h) { const m = mediaOf(E, x), W = x.besar * w, H = x.sudut === 'lingkaran' ? W : W * (m?.h || 1) / (m?.w || 1); return { x: x.x * w - W / 2, y: x.y * h - H / 2, w: W, h: H }; }
function lukisAtas(c, f, x, t, w, h) {
  const m = mediaOf(f.E, x), buat = m?.buat && m.buat.apa !== 'tokoh'; let g = m && !buat && gambarnya(f, x, m, detikFile(x, m, x.mulai, t)); if (!g && !buat) return; let y = layerKini(x, t); if (m.buat?.apa === 'tokoh' && !f.dijeda) { const q = gerakTokoh(f, t, m, x); y = { ...y, x: y.x + q.x, y: y.y + q.y, besar: y.besar * q.besar, putar: (y.putar || 0) + q.putar }; }
  const k = kotakAtas(f.E, y, w, h), u = f.dijeda ? 1 : halus(Math.min(t - x.mulai + 0.03, x.mulai + x.lama - t) / Math.min(0.3, x.lama / 3)), r = x.sudut === 'lingkaran' ? k.w / 2 : x.sudut === 'bulat' ? Math.min(k.w, k.h) * 0.09 : 0;
  if (x.hijau?.warna && f.polos !== x.id) g = tanpaLatar(f.alat, g, x.hijau, k.w);
  c.save(); c.globalAlpha = jepit(y.bening) * (x.masuk === 'pudar' ? u : 1); if (x.masuk === 'geser') c.translate((1 - u) * (y.x < 0.5 ? -(k.x + k.w) : w - k.x), 0);
  c.translate(k.x + k.w / 2, k.y + k.h / 2); if (y.putar) c.rotate(y.putar * Math.PI / 180); if (x.masuk === 'pop' && !f.dijeda) { const v = jepit(Math.min(t - x.mulai + 0.03, x.mulai + x.lama - t) / Math.min(0.34, x.lama / 3)) - 1, s = Math.max(0.01, 1 + 1.7 * v ** 3 + 0.7 * v ** 2); c.scale(s, s); } c.translate(-k.w / 2, -k.h / 2); if (buat) { lukisBuatan(c, f, m, { t, lokal: t - x.mulai + (x.dari || 0), lama: x.lama + (x.dari || 0), k, x }); c.restore(); return; } if (r) { c.beginPath(); c.roundRect(0, 0, k.w, k.h, r); c.clip(); } else { c.beginPath(); c.rect(0, 0, k.w, k.h); c.clip(); }
  pasangGambar(c, g, k.w, k.h, TENANG); c.restore();
}
const hurufTeks = (x, w, h) => (w <= h ? w * 0.078 : h * 0.074) * x.besar, lebarTeks = (w, h) => w * (w <= h ? 0.88 : 0.8);
// Kata terpanjang selalu muat di layar.
function ukurTeks(c, x, w, h) { const kata = pecahKata(x.isi), maks = lebarTeks(w, h); let px = hurufTeks(x, w, h); c.font = HURUF(px); px *= Math.min(1, maks / Math.max(1, ...kata.map((k) => c.measureText(k).width))); c.font = HURUF(px); return { kata, px, maks }; }
let pengukur = null;
export function kotakTeks(x, w, h) { const c = pengukur ||= kanvas(4, 4).getContext('2d'); if (!x.isi.trim()) return { x: x.x * w - 40, y: x.y * h - 20, w: 80, h: 40 }; const { kata, px, maks } = ukurTeks(c, x, w, h), l = x.gaya === 'satu' ? [{ lebar: Math.min(maks, px * 6) }] : baris(c, kata, maks), W = Math.max(...l.map((r) => r.lebar)) + px * 0.7, H = l.length * px * 1.34 + px * 0.4; return { x: x.x * w - W / 2, y: x.y * h - H / 2 - (x.gaya === 'satu' ? 0 : px * 0.34), w: W, h: H }; } // garis bawah hurufnya ada di titik tengah, jadi kotaknya sedikit naik
function lukisTeks(c, asal, t, w, h) {
  if (!asal.isi.trim()) return; const x = layerKini(asal, t);
  const { kata, px, maks } = ukurTeks(c, x, w, h), akhir = x.mulai + x.lama; let l;
  if (x.waktu?.length === kata.length) l = kata.map((teks, i) => ({ teks, dari: x.mulai + x.waktu[i][0], sampai: x.mulai + x.waktu[i][1] })); else if (x.kata || x.gaya === 'satu') l = jadwalKata(x.isi, null, { dari: x.mulai + 0.05, sampai: x.mulai + Math.max(0.3, x.lama * 0.94) }); else { l = kata.map((teks) => ({ teks, dari: x.mulai, sampai: akhir })); l.semua = true; }
  const naik = x.gaya === 'satu' ? 0 : px * 0.34; c.save(); c.globalAlpha = halus((akhir - t) / Math.min(0.18, x.lama / 4)) * jepit(x.bening); c.translate(x.x * w, x.y * h - naik); if (x.putar) c.rotate(x.putar * Math.PI / 180); lukisPotong(c, { gayaTeks: x.gaya, warnaTeks: x.warna }, l, t, 0, naik, px, maks); c.restore();
}
// Subtitle otomatis. Kalau di waktu yang sama ada tulisan lain di tempatnya, ia pindah ke tempat kosong terdekat, supaya tidak pernah bertumpuk.
const potongSub = (E, t) => { const l = subKini(E); let a = 0, z = l.length - 1, n = -1; while (a <= z) { const i = a + z >> 1; if (l[i].dari <= t + 0.03) { n = i; a = i + 1; } else z = i - 1; } return n >= 0 && t < l[n].sampai ? l[n] : null; };
export function kotakSub(E, t, w, h) {
  const p = E.sub && potongSub(E, t); if (!p) return null; const isi = p.kata.map((k) => k.teks).join(' '), x = { ...E.sub, isi }, k = kotakTeks(x, w, h), lain = E.teks.filter((y) => y.mulai < p.sampai && y.mulai + y.lama > p.dari && y.isi.trim()).map((y) => kotakTeks(layerKini(y, Math.min(Math.max(p.dari, y.mulai), y.mulai + y.lama)), w, h)), beda = k.y - E.sub.y * h;
  const bebas = (y) => { const a = y * h + beda; return a > h * 0.03 && a + k.h < h * 0.985 && !lain.some((q) => a < q.y + q.h + h * 0.008 && a + k.h + h * 0.008 > q.y); }; let y = E.sub.y; if (!bebas(y)) y = [0.04, -0.04, 0.08, -0.08, 0.12, -0.12, 0.17, -0.17, 0.23, -0.23, 0.3, -0.3].map((d) => E.sub.y + d).find(bebas) ?? y; return { ...k, y: y * h + beda, letak: y, p };
}
function lukisSub(c, f, t, w, h) {
  const { E } = f, k = E.sub?.nyala && kotakSub(E, t, w, h); if (!k) return; const s = E.sub, { p } = k, { px, maks } = ukurTeks(c, { ...s, isi: p.kata.map((y) => y.teks).join(' ') }, w, h), l = p.kata.map((y) => ({ ...y })); if (!s.kata && s.gaya !== 'satu') l.semua = true; lukisPotong(c, { gayaTeks: s.gaya, warnaTeks: s.warna }, l, t, s.x * w, k.letak * h, px, maks);
}
export const tampak = (x, t) => diDalam(t, x.mulai, x.mulai + x.lama);
export function lukisEdit(c, f, t, w, h) {
  const { E } = f, l = posisi(E), ef = E.efek.filter((x) => tampak(x, t)).map((x) => [x, efekKini(x, t)]);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  ef.reduce((isi, [, x]) => () => denganGerak(c, x, 1, t, w, h, isi), () => lukisUtama(c, f, l, t, w, h))();
  E.atas.forEach((x) => { if (tampak(x, t)) lukisAtas(c, f, x, t, w, h); });
  for (const [x, y] of ef) lukisEfek(c, y, 1, t, w, h, KAGET.includes(x.efek) || f.dijeda ? 1 : Math.max(0.02, halus(Math.min(t - x.mulai + 0.05, x.mulai + x.lama - t) / Math.min(0.5, x.lama / 3))));
  E.teks.forEach((x) => { if (tampak(x, t)) lukisTeks(c, x, t, w, h); }); lukisSub(c, f, t, w, h);
}

// Satu lembar berisi beberapa cuplikan bernomor dari satu file, untuk ditunjukkan ke AI kalau pengguna mengizinkan: { data: 'data:image/jpeg;base64,...', detik: [waktu tiap cuplikan] }.
export async function lembarCuplikan(f, m) {
  const r = m.w / m.h, T = r < 1 ? 300 : 190, W = Math.round(T * jepit(r, 0.4, 2.4)), n = m.jenis === 'foto' ? 1 : Math.round(jepit(m.detik / 10, 3, 9)), kolom = Math.min(n, r < 1 ? 5 : 3), k = kanvas(W * kolom, T * Math.ceil(n / kolom)), c = k.getContext('2d'), detik = Array.from({ length: n }, (_, i) => Math.round((i + 0.5) / n * m.detik * 10) / 10); let i = 0;
  const taruh = (g) => { const x = i % kolom * W, y = Math.floor(i / kolom) * T; if (g) { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, W, T); c.clip(); pasangGambar(c, g, W, T, TENANG); c.restore(); } c.fillStyle = '#000'; c.fillRect(x, y, 34, 34); c.fillStyle = '#fff'; c.font = '700 24px Archivo, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x + 17, y + 18); i++; };
  if (m.jenis === 'foto') { await f.muat(); const g = f.foto.get(m.id) || await ambilFoto(m.berkas).then((b) => b && bacaGambar(b)); taruh(g); } else { const { M, v, nol } = await f.sumber(m); for await (const x of new M.CanvasSink(v, { width: W, height: T, fit: 'cover', poolSize: 1 }).canvasesAtTimestamps(detik.map((d) => nol + d))) taruh(x?.canvas); }
  return { data: k.toDataURL('image/jpeg', 0.72), detik };
}

// ---------- Mencampur suara ----------
// Suara file dari detik a sampai b, jadi satu potong utuh.
export async function ambilSuara(f, m, a, b) {
  const { M, s, nol } = await f.sumber(m); if (!s) return null;
  a = Math.max(0, a); b = Math.min(m.detik, b); if (b - a < 0.005) return null;
  let buf = null;
  for await (const { buffer, timestamp } of new M.AudioBufferSink(s).buffers(nol + a, nol + b)) {
    const hz = buffer.sampleRate; buf ||= new (Luring())(1, 1, HZ).createBuffer(Math.min(2, buffer.numberOfChannels), Math.ceil((b - a) * hz), hz);
    const ke = Math.round((timestamp - nol - a) * hz), lewati = Math.max(0, -ke); if (ke >= buf.length || lewati >= buffer.length) continue;
    for (let i = 0; i < buf.numberOfChannels; i++) buf.getChannelData(i).set(buffer.getChannelData(i).subarray(lewati, Math.min(buffer.length, buf.length - ke)), ke + lewati);
  }
  return buf;
}
// Dipercepat atau diperlambat tanpa mengubah tinggi nadanya: potongan pendek disusun ulang, tiap sambungannya dicari yang paling mulus.
export function regangkan(kanal, laju) {
  const N = 2048, H = N / 2, CARI = 480, n = Math.max(1, Math.floor(kanal[0].length / laju)), out = kanal.map(() => new Float32Array(n + N)), a = kanal[0], jendela = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); let lalu = 0;
  for (let k = 0; k * H < n; k++) {
    const tuju = Math.round(k * H * laju), mau = lalu + H; let p = tuju;
    if (k) { let terbaik = -Infinity; for (let g = -CARI; g <= CARI; g += 6) { const q = tuju + g; if (q < 0) continue; let s = 0, e = 1e-6; for (let i = 0; i < H; i += 8) { const x = a[q - H + i] || 0; s += x * (a[mau - H + i] || 0); e += x * x; } const v = s / Math.sqrt(e); if (v > terbaik) { terbaik = v; p = q; } } }
    kanal.forEach((d, j) => { const o = out[j], z = k * H; for (let i = k ? 0 : H; i < N; i++) o[z + i - H] += (d[p + i - H] || 0) * jendela[i]; });
    lalu = p;
  }
  return out.map((o) => o.subarray(0, n));
}
const jadiBuf = (kanal, hz) => { const b = new (Luring())(1, 1, HZ).createBuffer(kanal.length, Math.max(1, kanal[0].length), hz); kanal.forEach((d, i) => b.getChannelData(i).set(d)); return b; };
const teregang = (f, m, a, b, laju) => sekali(f, `r${m.id}|${a}|${b}|${laju}`, async () => { const s = await ambilSuara(f, m, a, b); return s && jadiBuf(regangkan(Array.from({ length: s.numberOfChannels }, (_, i) => s.getChannelData(i)), laju), s.sampleRate); });
// Musik buatan app. Yang panjang dibuat sekali beberapa bar, lalu diulang tepat di ketukannya.
const musikApp = (f, suasana, lama) => {
  const bar = lamaBar(suasana), penuh = lama <= 90 ? lama : Math.round(64 / bar) * bar + 1.6, maju = lama <= 90 ? Infinity : penuh - 1.6;
  return sekali(f, `m${suasana}|${penuh.toFixed(2)}`, async () => { const [l, r] = buatMusik(suasana, penuh, HZ, f.E.id), c = new (Luring())(2, l.length, HZ), s = c.createBufferSource(), g = c.createGain(); s.buffer = jadiBuf([l, r], HZ); g.connect(c.destination); gemakan(c, s, g, suasana); s.start(0); return { buf: await c.startRendering(), maju }; });
};
const BERBUNYI = ['hentak', 'kilat', 'hujan', 'percik'];
const suaraEfek = (f, x) => sekali(f, `e${x.efek}|${x.kuat}|${Math.min(60, x.lama)}`, async () => {
  const lama = Math.min(60, x.lama), c = new (Luring())(1, Math.ceil((lama + 0.01) * HZ), HZ), babak = potongEfek({ ...x, mulai: 0, lama }), pasang = (b, v) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(c.destination); return [s, g]; };
  bunyiEfek(c, { efek: babak.map(() => ({ id: x.efek, kuat: x.kuat })), babak, durasi: lama }, pasang, HZ); return c.startRendering();
});
// Lagu mengecil pelan-pelan di sekitar suara yang bicara.
const redup = (E) => { const l = E.suara.filter((x) => x.keras > 0).map((x) => [x.mulai - 0.1, x.mulai + x.lama + 0.15]); return (t) => l.reduce((v, [a, z]) => Math.min(v, t >= a && t <= z ? 0.32 : 0.32 + 0.68 * halus(Math.min(Math.abs(t - a), Math.abs(t - z)) / 0.35)), 1); };
// Semua suara dari detik `dari` selama `lama`, siap diputar atau ditulis ke file.
export async function campur(f, dari, lama) {
  const { E } = f, n = Math.max(1, Math.round(lama * HZ)), c = new (Luring())(2, n, HZ), habis = dari + lama, kerja = [], kecil = redup(E);
  // buka(a, z) → { buf, geser }: suara untuk detik film a sampai z, mulai dari detik `geser` di buf.
  const pasang = (mulai, akhir, keras, buka, { masuk = 0.012, keluar = 0.012, amplop = null } = {}) => {
    const a = Math.max(mulai, dari), z = Math.min(akhir, habis); if (z - a < 0.002 || !(keras > 0)) return;
    kerja.push((async () => {
      const x = await buka(a, z); if (!x?.buf) return;
      const s = c.createBufferSource(), g = c.createGain(), v = (t) => keras * jepit((t - mulai) / masuk) * jepit((akhir - t) / keluar) * (amplop ? amplop(t) : 1); s.buffer = x.buf;
      const titik = new Set([a, z]); for (const t of [mulai + masuk, akhir - keluar]) if (t > a && t < z) titik.add(t); if (amplop) for (let t = Math.ceil(a * 20) / 20; t < z; t += 0.05) titik.add(t);
      [...titik].sort((p, q) => p - q).forEach((t, i) => (i ? g.gain.linearRampToValueAtTime(v(t), t - dari) : g.gain.setValueAtTime(v(t), t - dari)));
      s.connect(g).connect(c.destination); s.start(a - dari, x.geser || 0, z - a);
    })());
  };
  const dariFile = (x, m, mulai, akhir, keras, lain) => { if (!m?.bunyi) return; const laju = x.laju || 1; pasang(mulai, akhir, keras, async (a, z) => (laju === 1 ? { buf: await ambilSuara(f, m, x.dari + a - mulai, x.dari + z - mulai + 0.02) } : { buf: await teregang(f, m, x.dari, x.dari + (akhir - mulai) * laju, laju), geser: a - mulai }), lain); };
  posisi(E).forEach((p) => dariFile(p.k, mediaOf(E, p.k), p.mulai, p.akhir, p.k.keras));
  E.atas.forEach((x) => dariFile(x, mediaOf(E, x), x.mulai, x.mulai + x.lama, x.keras)); E.suara.forEach((x) => dariFile(x, mediaOf(E, x), x.mulai, x.mulai + x.lama, x.keras));
  for (const x of E.lagu) {
    const panjang = lamaItem(E, 'lagu', x), akhir = x.mulai + panjang, tutup = Math.min(1.5, panjang / 4), amplop = (t) => jepit((akhir - t) / tutup) * (x.redup ? kecil(t) : 1);
    if (x.musik) { if (x.mulai >= habis || akhir <= dari || !(x.keras > 0)) continue; const { buf, maju } = await musikApp(f, x.musik, panjang); for (let t = x.mulai; t < Math.min(akhir, habis); t += maju) pasang(t, Math.min(akhir, t + buf.duration), x.keras, async (a) => ({ buf, geser: a - t }), { amplop }); continue; }
    const m = mediaOf(E, x), isi = m ? m.detik - x.dari : 0, lipat = Math.min(1.2, isi / 4); if (isi < 0.3) continue;
    for (let t = x.mulai, i = 0; t < Math.min(akhir, habis); t += isi - lipat, i++) { const z = Math.min(akhir, t + isi); dariFile(x, m, t, z, x.keras, { masuk: i ? lipat : 0.03, keluar: z < akhir ? lipat : 0.02, amplop }); }
  }
  for (const x of E.efek) if (BERBUNYI.includes(x.efek)) pasang(x.mulai, Math.min(x.mulai + x.lama, x.mulai + 60), 2.4, async (a) => ({ buf: await suaraEfek(f, x), geser: a - x.mulai }));
  await Promise.all(kerja);
  const out = await c.startRendering();
  for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > 0.72) d[i] = Math.sign(d[i]) * (0.72 + 0.26 * Math.tanh((v - 0.72) / 0.26)); } } // yang terlalu keras dilunakkan, tidak pecah
  return out;
}

// ---------- Pratinjau ----------
// kabar: { detak(t): tiap bingkai, berhenti(): selesai atau dijeda, tunggu(bool): sedang menyiapkan suara, salah(x) }
export function pemutar(E, k, kabar) {
  const c = k.getContext('2d', { alpha: false }), f = perkakas(E), elemen = new Map(); let t = 0, jalan = null, nomor = 0, ac = null, minta = 0, tutup = false;
  f.bingkai = (x) => { const e = elemen.get(x.id); return e && e.v.readyState > 1 && e.v.videoWidth ? e.v : null; };
  // Selama dijeda, semua layer tampil penuh walau baru akan muncul, supaya tidak dikira hilang saat diatur.
  const lukis = () => { if (tutup) return; f.dijeda = !jalan; lukisEdit(c, f, t, k.width, k.height); }, segar = () => { if (!minta && !jalan) minta = requestAnimationFrame(() => { minta = 0; lukis(); }); };
  const lepas = (e) => { e.batal = true; e.v.onseeked = e.v.onloadeddata = null; e.v.pause(); e.v.removeAttribute('src'); e.v.load(); };
  function bukaElemen(x, m) { const v = document.createElement('video'), e = { v, mau: null }; v.muted = true; v.playsInline = true; v.preload = 'auto'; elemen.set(x.id, e); v.onloadeddata = () => { if (e.mau !== null) cari(e, e.mau); segar(); }; v.onseeked = () => { if (e.lagi !== undefined) { const s = e.lagi; e.lagi = undefined; cari(e, s); } segar(); }; urlFoto(m.berkas).then((u) => { if (!e.batal && u) v.src = u; }); return e; }
  // Menggeser cepat hanya mencari tempat yang terakhir diminta.
  const cari = (e, s) => { e.mau = s; if (e.v.readyState < 1) return; if (e.v.seeking) { e.lagi = s; return; } if (Math.abs(e.v.currentTime - s) > 0.012) e.v.currentTime = s; };
  function sinkron() {
    const butuh = new Map(), l = posisi(E), ke = (x, m, mulai, akhir) => { if (m?.jenis === 'video') butuh.set(x.id, { x, m, mulai, akhir }); };
    l.forEach((p, i) => { const lalu = l[i + 1]?.k.sambung && t >= p.akhir && t < p.akhir + 0.6; if (t > p.mulai - 2.5 && t < p.akhir - LONGGAR || lalu) ke(p.k, mediaOf(E, p.k), p.mulai, p.akhir); });
    if (l.length && t >= l.at(-1).akhir - LONGGAR) ke(l.at(-1).k, mediaOf(E, l.at(-1).k), l.at(-1).mulai, l.at(-1).akhir);
    E.atas.forEach((x) => { if (t > x.mulai - 2 && t < x.mulai + x.lama) ke(x, mediaOf(E, x), x.mulai, x.mulai + x.lama); });
    for (const [id, e] of elemen) if (!butuh.has(id)) { lepas(e); elemen.delete(id); }
    for (const [id, { x, m, mulai, akhir }] of butuh) {
      const e = elemen.get(id) || bukaElemen(x, m), s = detikFile(x, m, mulai, jepit(t, mulai, akhir - 0.02)) + 0.004, main = !!jalan && diDalam(t, mulai, akhir), laju = x.laju || 1;
      if (!main) { if (!e.v.paused) e.v.pause(); cari(e, s); continue; }
      if (e.v.playbackRate !== laju) e.v.playbackRate = laju;
      if (Math.abs(e.v.currentTime - s) > 0.28 * Math.max(1, laju)) cari(e, s + 0.05); if (e.v.paused && e.v.readyState > 1) e.v.play().catch(() => {});
    }
  }
  function berhenti() { nomor++; if (!jalan) return; const j = jalan; jalan = null; cancelAnimationFrame(j.raf); j.suara.forEach((s) => { try { s.stop(); } catch {} }); sinkron(); segar(); kabar.berhenti?.(); }
  async function putar() {
    const ujung = lamaEdit(E); if (!(ujung > 0) || tutup) return; berhenti(); if (t >= ujung - 0.06) t = 0;
    const ini = ++nomor, nol = t; ac ||= new (window.AudioContext || window.webkitAudioContext)({ sampleRate: HZ }); kabar.tunggu?.(true);
    let isi; try { await ac.resume(); isi = await campur(f, nol, Math.min(1.5, ujung - nol)); } catch (x) { if (ini === nomor) { kabar.tunggu?.(false); kabar.salah?.(x); } return; }
    if (ini !== nomor) return; kabar.tunggu?.(false);
    const mulai = ac.currentTime + 0.05, j = jalan = { raf: 0, suara: new Set() }, kini = () => nol + Math.max(0, ac.currentTime - mulai - (ac.outputLatency || 0));
    const jadwal = (b, di) => { const s = ac.createBufferSource(), w = mulai + di - nol, telat = Math.max(0, ac.currentTime + 0.005 - w); s.buffer = b; s.connect(ac.destination); s.onended = () => j.suara.delete(s); j.suara.add(s); if (telat < b.duration) s.start(w + telat, telat); };
    jadwal(isi, nol);
    (async () => { for (let a = nol + 1.5; a < ujung && ini === nomor;) { if (a - kini() > 7) { await new Promise((ok) => setTimeout(ok, 250)); continue; } const n = Math.min(4, ujung - a), b = await campur(f, a, n); if (ini === nomor) jadwal(b, a); a += n; } })().catch((x) => { if (ini === nomor) { berhenti(); kabar.salah?.(x); } });
    const detak = () => { if (ini !== nomor) return; t = Math.min(ujung, kini()); sinkron(); lukis(); kabar.detak?.(t); if (t >= ujung - 0.001) { t = ujung; berhenti(); return; } j.raf = requestAnimationFrame(detak); };
    detak();
  }
  const sembunyi = () => { if (document.hidden) berhenti(); }; document.addEventListener('visibilitychange', sembunyi);
  return {
    f, get t() { return t; }, get jalan() { return !!jalan; }, putar, berhenti, segar() { sinkron(); segar(); },
    ke(x) { if (jalan) berhenti(); t = jepit(x, 0, lamaEdit(E)); sinkron(); segar(); },
    istirahat() { berhenti(); elemen.forEach(lepas); elemen.clear(); }, // selama MP4 dibuat, pratinjaunya melepas videonya supaya memori HP lega
    async muat() { await f.muat(); sinkron(); segar(); }, ukuran(w, h) { if (k.width !== w || k.height !== h) { k.width = w; k.height = h; } segar(); },
    tutup() { berhenti(); tutup = true; cancelAnimationFrame(minta); document.removeEventListener('visibilitychange', sembunyi); elemen.forEach(lepas); elemen.clear(); f.tutup(); ac?.close().catch(() => {}); },
  };
}

// ---------- File MP4 ----------
const SEMENTARA = 'edit-', gudang = async () => { try { return await navigator.storage.getDirectory(); } catch { return null; } };
// Hasil sebelumnya dibuang; videonya bisa dibuat lagi kapan saja.
export async function sapuHasil() { const d = await gudang(); if (!d?.keys) return; const l = []; for await (const n of d.keys()) if (n.startsWith(SEMENTARA)) l.push(n); for (const n of l) await d.removeEntry(n).catch(() => {}); }
export async function buatEdit(E, { signal, kabar }) {
  const ujung = lamaEdit(E); if (!(ujung >= 0.2)) throw gagal('rusak', 'Editannya masih kosong. Masukkan video atau foto dulu.');
  const { M, w, h, laju, codec } = await pembuatMp4(E), f = perkakas(E), alir = new Map(), henti = () => { if (signal.aborted) throw gagal('stop', 'Dihentikan.'); };
  const besar = ujung * (laju + 160000) / 8, sisa = await navigator.storage?.estimate?.().then((r) => r.quota - r.usage).catch(() => Infinity); if (besar * 1.15 > sisa) throw gagal('simpan', `Butuh ruang kosong sekitar ${Math.ceil(besar * 1.15 / 1e6)} MB untuk membuat videonya. Hapus file yang tidak dipakai dulu.`);
  await sapuHasil(); const d = await gudang(), nama = `${SEMENTARA}${E.id}-${Date.now()}.mp4`, berkas = await d?.getFileHandle(nama, { create: true }).catch(() => null), pena = await berkas?.createWritable?.().catch(() => null), target = pena ? new M.StreamTarget(pena, { chunked: true }) : new M.BufferTarget();
  const k = kanvas(w, h), c = k.getContext('2d', { alpha: false }), out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: pena ? false : 'in-memory' }), target });
  const gambar = new M.CanvasSource(k, { codec, quality: new M.Quality({ bitrate: laju }), keyFrameInterval: 2 }), suara = new M.AudioBufferSource({ codec: 'aac', quality: new M.Quality({ bitrate: 160000 }) });
  out.addVideoTrack(gambar, { frameRate: FPS }); out.addAudioTrack(suara); let kunciLayar = null; layarNyala(true);
  try { kunciLayar = await navigator.wakeLock?.request('screen'); } catch {}
  try {
    await f.muat(); await out.start(); f.bingkai = (x) => alir.get(x.id)?.gambar || null;
    const n = Math.ceil(ujung * FPS), daftar = [...posisi(E).map((p) => ({ x: p.k, mulai: p.mulai, akhir: p.akhir })), ...E.atas.map((x) => ({ x, mulai: x.mulai, akhir: x.mulai + x.lama }))].map((y) => ({ ...y, m: mediaOf(E, y.x) })).filter((y) => y.m?.jenis === 'video' && y.mulai < ujung);
    const buka = async ({ x, m, mulai, akhir }) => { const { v, nol } = await f.sumber(m), s = Math.min(1, 1920 / Math.max(m.w, m.h)), waktu = []; for (let i = Math.max(0, Math.floor(mulai * FPS) - 1); i < n && i / FPS < akhir; i++) if (diDalam(i / FPS, mulai, akhir)) waktu.push(nol + detikFile(x, m, mulai, i / FPS)); return new M.CanvasSink(v, { poolSize: 2, ...(s < 1 && { width: Math.round(m.w * s), height: Math.round(m.h * s), fit: 'fill' }) }).canvasesAtTimestamps(waktu); };
    const bunyi = (async () => { for (let a = 0; a < ujung - 1e-6; a += 10) { henti(); await suara.add(await campur(f, a, Math.min(10, ujung - a))); } suara.close(); })(); bunyi.catch(() => {});
    for (let i = 0, lalu = -1; i < n; i++) {
      henti(); const t = i / FPS;
      for (const y of daftar) {
        const e = alir.get(y.x.id);
        if (diDalam(t, y.mulai, y.akhir)) { const z = e || { baca: await buka(y), gambar: null }; if (!e) alir.set(y.x.id, z); z.gambar = (await z.baca.next()).value?.canvas || z.gambar; } else if (e && t > y.akhir + 0.7) { e.baca.return?.(); alir.delete(y.x.id); } // gambar terakhirnya masih dipakai sebentar untuk sambungan
      }
      lukisEdit(c, f, t, w, h); await gambar.add(t, 1 / FPS);
      const persen = Math.floor(i / n * 100); if (persen !== lalu) { lalu = persen; kabar(persen); await new Promise((ok) => setTimeout(ok)); }
    }
    gambar.close(); await bunyi; await out.finalize();
    const blob = pena ? new File([await berkas.getFile()], nama, { type: 'video/mp4' }) : new Blob([target.buffer], { type: 'video/mp4' });
    return { blob, w, h, detik: ujung };
  } catch (x) { await out.cancel().catch(() => {}); await pena?.abort?.().catch(() => {}); if (berkas) d.removeEntry(nama).catch(() => {}); if (x.kind) throw x; console.warn(x); throw gagal('browser', 'Videonya gagal dibuat di perangkat ini. Tutup app lain, lalu coba lagi.'); } finally { alir.forEach((e) => e.baca.return?.()); f.tutup(); kunciLayar?.release().catch(() => {}); layarNyala(false); }
}
