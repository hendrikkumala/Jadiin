// Editor: menggabungkan gambar, suara, teks, dan musik jadi satu video. Semuanya dikerjakan di perangkat, tanpa biaya.
// siapkan() menyusun filmnya sekali; lukis() dipakai pratinjau dan file akhir, jadi hasilnya selalu sama.
import { ambilFoto, bacaGambar } from './foto.js';
import { diApk, layarNyala } from './perangkat.js';
import { buatMusik, buatDesir, buatDentum, acakan } from './musik.js';
import { prewed, nyata, aksi } from './zaman.js';
import { waktuAksi, hentakan, sapuan, jalanAksi, kameraAksi, warnaAksi, butiran, butirFilm, sapuSemua, judulZaman, teksAksi, penutupAksi, muatHuruf } from './filmaksi.js';
import { berwajah, TANDA_AI } from './wajah.js';
import { efekAdegan, kunciBunyi, bunyiEfek, denganGerak, lukisEfek, muatEfek } from './efek.js';
import { kameraSemua, kameraGambar, denganKamera } from './kamera.js';
import { waktuZaman, tukarWaktu, lukisKartu, lukisPenutup, kameraZaman, teksZaman } from './filmzaman.js';
import { ukuranFilm, datar, pasangGambar, pasangLuas } from './bentuk.js';
import { takarir, kartuJudul, muatTeks } from './gayateks.js';
import { ambilLagu } from './lagu.js';
import { LAMA_SALAM, lukisSalam } from './salam.js';
import { LAMA_EDU, lukisPapan, lukisTutupEdu } from './filmedukasi.js';
import { sampul, lukisSampul, KILAS } from './sampul.js';
import { iklan } from './iklan.js';
import { duaSisi } from './ulas.js';
import { LAMA_ULAS, lukisDua, lukisUlas, lukisTutupUlas } from './filmulas.js';
import { LAMA_TUTUP, PUDAR_IKLAN, keKetukan, kameraIklan, berfilter, lukisFilter, lukisPenutupIklan } from './filmiklan.js';
export { pasangGambar };

export const AWAL = 0.3, CEPAT = 1.2; // CEPAT = video adegan prewedding boleh dipercepat sedikit supaya kejadiannya selesai
const HZ = 48000, SELA = 0.45, PUDAR = 0.35, AKHIR = 1.6;
const gagal = (kind, message) => Object.assign(new Error(message), { kind });

// ---------- Suara ----------
export async function bacaSuara(blob) {
  const K = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try { return await new K(1, 1, HZ).decodeAudioData(await blob.arrayBuffer()); } catch { throw gagal('rusak', 'File suaranya tidak bisa dibaca. Pakai MP3, WAV, atau M4A.'); }
}
// Bagian yang benar-benar berisi suara, dan keras rata-ratanya.
export function ukurSuara(buf) {
  const d = buf.getChannelData(0), jendela = Math.round(buf.sampleRate * 0.02), k = [];
  for (let i = 0; i < d.length; i += jendela) { let s = 0; const a = Math.min(d.length, i + jendela); for (let j = i; j < a; j++) s += d[j] * d[j]; k.push(Math.sqrt(s / (a - i))); }
  const batas = Math.max(0.004, Math.max(0, ...k) * 0.05), ada = k.map((x) => x > batas), a = ada.indexOf(true), z = ada.lastIndexOf(true);
  if (a < 0) return { dari: 0, sampai: buf.duration, keras: 0 };
  const isi = k.filter((x) => x > batas);
  return { dari: Math.max(0, a * 0.02 - 0.04), sampai: Math.min(buf.duration, z * 0.02 + 0.08), keras: Math.sqrt(isi.reduce((n, x) => n + x * x, 0) / isi.length) };
}

// ---------- Teks yang mengikuti suara ----------
const huruf = (t) => (t.match(/[\p{L}\p{N}]/gu) || []).length;
// Tanda yang tidak dibaca (misalnya "–") ditempel ke kata sebelumnya.
export const pecahKata = (t) => t.trim().split(/\s+/).reduce((l, x) => { if (huruf(x) || !l.length) l.push(x); else l[l.length - 1] += ` ${x}`; return l; }, []);
// waktu = [[kata, dari, sampai]] dari provider. Jumlah katanya bisa beda dengan naskah ("7" dibaca "tujuh"), jadi dicocokkan lewat jumlah huruf.
export function jadwalKata(narasi, waktu, { dari, sampai }) {
  const kata = pecahKata(narasi);
  const w = waktu?.length ? waktu.map(([t, a, b]) => [Math.max(1, huruf(t)), a, b]) : null;
  if (w && w.length === kata.length) return kata.map((teks, i) => ({ teks, dari: w[i][1], sampai: w[i][2] }));
  if (w) {
    const jumlah = w.reduce((n, x) => n + x[0], 0), semua = kata.reduce((n, x) => n + Math.max(1, huruf(x)), 0);
    const pada = (h, tepi) => { let n = 0; for (const [b, a, z] of w) { if (h < n + b || (tepi && h <= n + b)) return a + (z - a) * (h - n) / b; n += b; } return w.at(-1)[2]; };
    let n = 0;
    return kata.map((teks) => { const a = n / semua * jumlah; n += Math.max(1, huruf(teks)); return { teks, dari: pada(a), sampai: pada(n / semua * jumlah, true) }; });
  }
  // Tanpa waktu dari provider: dibagi menurut panjang kata dan jeda tanda baca.
  const berat = kata.map((t, i) => [huruf(t) + 1.5, i === kata.length - 1 ? 0 : /[.!?…]["”']?$/.test(t) ? 6 : /[,;:]["”']?$/.test(t) ? 3 : 0]), total = berat.reduce((n, [a, b]) => n + a + b, 0), s = (sampai - dari) / total;
  let t = dari;
  return kata.map((teks, i) => { const k = { teks, dari: t, sampai: t + berat[i][0] * s }; t = k.sampai + berat[i][1] * s; return k; });
}
// Tanpa waktu dari provider, kalimatnya dijatuhkan di jeda yang terdengar di rekaman. Diukur di 168 kata: meleset 0,08 detik.
export function jadwalSuara(narasi, waktu, buf, u) {
  if (waktu?.length) return jadwalKata(narasi, waktu, u);
  const w = jadwalKata(narasi, null, u), d = buf.getChannelData(0), J = 0.02, n = Math.round(buf.sampleRate * J), k = [];
  for (let i = Math.floor(u.dari / J); i <= Math.ceil(u.sampai / J); i++) { let s = 0; for (let j = i * n; j < Math.min(d.length, (i + 1) * n); j++) s += d[j] * d[j]; k.push(Math.sqrt(s / n)); }
  const batas = Math.max(0.004, Math.max(...k) * 0.05), diam = [], nol = Math.floor(u.dari / J);
  for (let i = 0, m = -1; i < k.length; i++) if (k[i] <= batas) { if (m < 0) m = i; } else { if (m > 4 && i - m >= 7) diam.push([(m + nol) * J, (i + nol) * J]); m = -1; }
  const tanda = w.map((x, i) => (i < w.length - 1 && /[.!?…,;:]["”']?$/.test(x.teks) ? i : -1)).filter((i) => i >= 0), N = tanda.length, M = diam.length;
  // Tiap jeda di teks dipasangkan urut dengan jeda di rekaman, dengan total geseran paling kecil. Jeda boleh tidak berpasangan.
  const lewat = (j) => Math.min(0.6, diam[j][1] - diam[j][0]), C = [Array(M + 1).fill(0)], asal = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
  for (let j = 1; j <= M; j++) { C[0][j] = C[0][j - 1] + lewat(j - 1); asal[0][j] = 2; }
  for (let i = 1; i <= N; i++) { C[i] = [C[i - 1][0] + 0.6]; asal[i][0] = 1; for (let j = 1; j <= M; j++) { const o = [C[i - 1][j - 1] + Math.abs(diam[j - 1][0] - w[tanda[i - 1]].sampai) * 0.7, C[i - 1][j] + 0.6, C[i][j - 1] + lewat(j - 1)], q = Math.min(...o); C[i][j] = q; asal[i][j] = o.indexOf(q); } }
  const pas = [[w.length - 1, [u.sampai, u.sampai]]], out = [];
  for (let i = N, j = M; i || j;) { const q = asal[i][j]; if (q === 0) pas.unshift([tanda[i - 1], diam[j - 1]]); if (q !== 2) i--; if (q !== 1) j--; }
  let a = 0, dari = u.dari;
  for (const [i, [x, y]] of pas) { out.push(...jadwalKata(w.slice(a, i + 1).map((q) => q.teks).join(' '), null, { dari, sampai: x })); a = i + 1; dari = y; }
  return out;
}
// Kata yang menempel ke kata sesudahnya; potongan teks tidak boleh berakhir di sini.
const NEMPEL = /^(di|ke|dari|dan|atau|yang|tapi|untuk|demi|pada|dengan|tanpa|seperti|sebuah|seekor|seorang|satu|si|sang|para|tidak|tak|bukan|belum|sudah|akan|sedang|sangat|lebih|paling|hanya|cuma|malah|bahkan|lalu|agar|supaya|karena|kalau|saat|ketika|sambil|oleh|dalam|ini:)$/i;
const TUTUP = /[.!?…]["”']?$/, KOMA = /[,;:]["”']?$/;
// Membagi satu kalimat jadi potongan yang enak dibaca: 2–4 kata, tidak menggantung. Semua pembagian dicoba, dipilih yang nilainya paling baik.
export function potongTeks(kata) {
  const n = kata.length, biaya = [0], asal = [0];
  for (let j = 1; j <= n; j++) {
    biaya[j] = Infinity;
    for (let i = Math.max(0, j - 5); i < j; i++) {
      const k = kata.slice(i, j).map((x) => x.teks), huruf = k.join(' ').length, akhir = k.at(-1);
      let b = biaya[i] + 1 + ((huruf - 17) / 9) ** 2 + (huruf > 28 && k.length > 1 ? 40 : 0);
      if (j < n && (NEMPEL.test(akhir) || /^\p{Lu}[\p{L}]*$/u.test(akhir) && /^\p{Lu}/u.test(kata[j].teks))) b += 6; // termasuk nama dua kata
      if (k.slice(0, -1).some((x) => TUTUP.test(x))) b += 9; // dua kalimat jangan dicampur
      if (k.slice(0, -1).some((x) => KOMA.test(x))) b += 2;
      if (j < n && (TUTUP.test(akhir) || KOMA.test(akhir))) b -= 0.6;
      if (b < biaya[j]) { biaya[j] = b; asal[j] = i; }
    }
  }
  const l = [];
  for (let j = n; j > 0; j = asal[j]) l.unshift(kata.slice(asal[j], j));
  return l;
}

// ---------- Menyusun ----------
// video = [{ id, detik } | null] per adegan: adegan itu memakai video, bukan gambar yang digerakkan.
// Tanpa narator: teksnya tampil secepat orang membaca dalam hati.
function bacaDiamDiam(teks) {
  if (!teks.trim()) return null;
  const u = { dari: 0, sampai: Math.max(1.4, pecahKata(teks).length * 0.38 + 0.3), keras: 0 };
  return { u, kata: jadwalKata(teks, null, u) };
}
export async function siapkan(p, e, atur, video = []) {
  const a = e.cerita.adegan, zaman = prewed(e), laga = aksi(e), jual = iklan(e), pudar = jual ? PUDAR_IKLAN : PUDAR;
  const [gambar, suara, klip] = await Promise.all([
    Promise.all(a.map(async (x, i) => { const b = await ambilFoto(x.foto); if (!b) throw gagal('simpan', `Gambar adegan ${i + 1} hilang dari perangkat ini. Buat lagi di tahap Gambar.`); return bacaGambar(b); })),
    Promise.all(a.map(async (x, i) => { if (zaman && !laga || e.sunyi || !x.narasi.trim()) return null; const b = await ambilFoto(x.suara?.id); if (!b) throw gagal('simpan', `Suara adegan ${i + 1} hilang dari perangkat ini. Buat lagi di tahap Suara.`); return bacaSuara(b); })),
    Promise.all(a.map(async (x, i) => { if (!video[i]) return null; const b = await ambilFoto(video[i].id); if (!b) throw gagal('simpan', `Video adegan ${i + 1} hilang dari perangkat ini. Masukkan lagi.`); return b; })),
  ]);
  let t = 0;
  const ucapan = laga && suara.map((s, i) => { if (!s) return bacaDiamDiam(a[i].narasi); const u = ukurSuara(s); return { u, kata: jadwalSuara(a[i].narasi, a[i].suara.kata, s, u) }; });
  const pw = laga ? waktuAksi(e, ucapan) : zaman ? waktuZaman(e) : null, babak = pw ? pw.babak : a.map((x, i) => {
    const diam = suara[i] ? null : bacaDiamDiam(x.narasi) || { u: { dari: 0, sampai: 2.6, keras: 0 }, kata: [] }; // foto dengan teks saja
    if (diam && diam.u.sampai < 2.6) diam.u.sampai = 2.6;
    const u = diam ? diam.u : ukurSuara(suara[i]), bicara = u.sampai - u.dari, mulai = t, ucap = mulai + (jual ? 0.16 : AWAL);
    const kata = (diam ? diam.kata : jadwalSuara(x.narasi, x.suara.kata, suara[i], u)).map((k) => ({ ...k, dari: ucap + k.dari - u.dari, sampai: ucap + k.sampai - u.dari }));
    const lama = jual ? Math.max(1.4, keKetukan(ucap + bicara + (i === a.length - 1 ? 0.3 : 0.16)) - mulai) : AWAL + bicara + (i === a.length - 1 ? AKHIR : SELA + (/[!?…]$/.test(x.narasi.trim()) ? 0.25 : i % 2 ? 0.1 : 0));
    t += lama;
    // Kamera mendekat di pergantian kalimat paling tengah, supaya satu gambar terasa seperti dua pengambilan.
    const tengah = kata.slice(0, -1).map((k, j) => [Math.abs((kata[j + 1].dari - ucap) / bicara - 0.52) + (/[.!?…,]["”']?$/.test(k.teks) ? 0 : 0.3), kata[j + 1].dari]).sort((q, z) => q[0] - z[0])[0];
    return { mulai, lama, ucap, bicara, u, kata, potong: potongTeks(kata), ganti: !jual && bicara > 3.4 && tengah ? tengah[1] - 0.12 : null };
  });
  const salam = !pw && e.cerita.salam?.besar ? { mulai: t, lama: jual ? LAMA_TUTUP : e.cerita.salam.ulas ? LAMA_ULAS : e.cerita.salam.edu ? LAMA_EDU : LAMA_SALAM } : null;
  const f = { p, e, atur, babak, gambar, salam, durasi: pw ? pw.durasi : t + (salam?.lama || 0), get judul() { return e.cerita.judul; }, penutup: pw?.penutup, silang: pw?.silang || [], tukar: (t) => saatnya(f, t), nyata: zaman && nyata(p), laga, jual, pudar };
  if (laga) { f.kilat = pw.kilat; f.hentak = hentakan(f); f.sapuan = sapuan(f); }
  const sedikit = !laga && klip.filter(Boolean).length <= 6; // lebih dari itu, HP tidak sanggup membuka semuanya sekaligus: dibuka saat hampir tampil
  // Aksi romantis: tiap kelebatan di pembuka punya elemen videonya sendiri, ditaruh sesudah semua adegan. i = nomor adegannya.
  const semua = [...klip.map((blob, i) => ({ blob, i })), ...(f.kilat || []).map((k) => ({ blob: klip[k.i], i: k.i, kilat: k }))];
  f.klip = semua.map(({ blob, i, kilat }) => {
    if (!blob) return null;
    const v = document.createElement('video');
    const url = URL.createObjectURL(blob);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; if (sedikit) v.src = url;
    // Video yang kependekan diperlambat sedikit, lalu bingkai terakhirnya ditahan.
    const b = babak[i], x = video[i], sela = zaman ? 0 : jual && salam && i === a.length - 1 ? salam.lama : pudar, habis = b.mulai + b.lama + sela; // iklan: video terakhirnya terus berjalan di belakang kartu penutup
    if (laga) {
      const nol = kilat ? kilat.mulai : b.mulai, lama = kilat ? kilat.lama : b.lama, kuat = !kilat && !!a[i].aksi?.kuat;
      return { blob, v, url, sedikit, i, atur: x, detik: x.detik, nol, dari: nol, sampai: nol + lama, get laju() { return lajuKlip(this.atur, lama, a[i].rekam ? 1 : CEPAT); },
        posisi(t) { const s = this.atur.mulai || 0; return kilat ? Math.max(s, s + (x.detik - s) * 0.4) + t - nol : s + lama * this.laju * jalanAksi(kuat, (t - nol) / lama)[0]; }, lajuKini(t) { return kilat ? 1 : this.laju * jalanAksi(kuat, (t - nol) / lama)[1]; } };
    }
    if (x.di === undefined) return { blob, v, url, sedikit, atur: x, detik: x.detik, nol: b.mulai, dari: b.mulai, sampai: habis, get laju() { return lajuKlip(this.atur, b.lama + sela, !a[i].rekam && (jual || zaman) ? CEPAT : 1); } };
    // Video bicara dipasang tepat di atas ucapannya, tanpa diperlambat, supaya bibirnya pas. Sebelum dan sesudahnya memakai gambar adegannya.
    const nol = b.ucap + x.di - b.u.dari, akhir = nol + x.detik;
    b.ganti = null;
    return { blob, v, url, sedikit, atur: x, detik: x.detik, nol, dari: nol - b.mulai < 0.45 ? b.mulai : nol, sampai: habis - akhir < 0.9 ? habis : akhir, laju: 1 };
  });
  f.mentah = [suara, laga ? await Promise.all(klip.map((b, i) => (b && !a[i].rekam ? bacaSuara(b).catch(() => null) : null))) : await Promise.all(klip.map((b, i) => (b && a[i].rekam && video[i].bunyi ? ambilLagu({ ...video[i], mulai: video[i].mulai || 0 }, babak[i].lama).catch(() => null) : null)))];
  await pasangEfek(f);
  f.debu = (() => { const r = acakan(e.id); return Array.from({ length: 18 }, () => ({ x: r(), y: r(), z: 0.3 + r() * 0.7, f: r() * 6.28 })); })();
  await muatTeks();
  if (laga) await muatHuruf();
  return f;
}
export const kunciMusik = (a) => JSON.stringify([a.musik, a.kerasMusik || 2, a.musik === 'sendiri' && a.lagu && [a.lagu.id, a.lagu.mulai || 0]]);
const bunyinya = (f) => kunciBunyi(f.efek) + kunciMusik(f.atur);
// Efek dan musik dibaca ulang setiap pilihannya berubah. Suaranya hanya dicampur lagi kalau bunyinya ikut berubah.
export async function pasangEfek(f) {
  f.efek = f.laga ? [] : efekAdegan(f.p, f.e);
  f.kamera = kameraSemua(f.p, f.e);
  if (f.jual || f.efek.some((x) => x?.id === 'percik')) await muatEfek();
  const kunci = bunyinya(f);
  if (f.kunciBunyi === kunci) return;
  const m = f.atur.musik, l = m === 'sendiri' && f.atur.lagu, bagian = l ? `${l.id} ${l.mulai || 0}` : '';
  if (l && f.lagu?.bagian !== bagian) f.lagu = { bagian, ...(await ambilLagu(l, f.durasi)) };
  const s = await campur(f, ...f.mentah); // kalau pilihannya berubah lagi sementara ini, yang terakhir yang dipakai
  if (bunyinya(f) === kunci) { f.suara = s; f.kunciBunyi = kunci; } else await pasangEfek(f);
}
// Potongan pilihan pengguna: video = { detik, mulai, besar: 1–1,5, potong: 'rata' | 'bawah' | 'atas' }.
const lajuKlip = (v, lama, maks = 1) => Math.min(maks, Math.max(0.6, (v.detik - (v.mulai || 0)) / lama));
export const lamaTampil = (v, lama, maks = 1) => Math.min(v.detik - (v.mulai || 0) - 0.05, lama * lajuKlip(v, lama, maks));
export const bingkai = (v) => ({ z: v.besar || 1, x: 0, y: { bawah: -1, atas: 1 }[v.potong] || 0 }); // y -1 = tepi bawah yang terpotong
export function buang(f) { f.gambar.forEach((g) => g.close()); f.klip.forEach((k) => { if (k) { k.v.pause(); k.v.removeAttribute('src'); k.v.load(); URL.revokeObjectURL(k.url); } }); }
const saatnya = (f, t) => tukarWaktu(f.silang, t); // Komposisi film: dua adegan sendirinya tampil bergantian
const tampakKlip = (f, i, t) => !!f.klip[i] && t >= f.klip[i].dari && t < f.klip[i].sampai;
const detikKlip = (f, i, t) => (f.klip[i].posisi ? Math.min(f.klip[i].detik - 0.05, Math.max(0, f.klip[i].posisi(t))) : Math.min(f.klip[i].detik - 0.05, (f.klip[i].atur.mulai || 0) + Math.max(0, (t - f.klip[i].nol) * f.klip[i].laju)));
// Pratinjau: elemen video mengikuti posisi film. segar dipanggil begitu bingkainya siap.
export function sinkron(f, t, jalan, segar) {
  t = saatnya(f, t);
  f.klip.forEach((k, i) => {
    if (!k) return;
    if (!k.sedikit) {
      const dekat = t > k.dari - (f.laga ? 2.6 : 5) && t < k.sampai + 0.5;
      if (dekat && !k.v.src) k.v.src = k.url; else if (!dekat && k.v.src) { k.v.onseeked = k.v.onloadeddata = null; k.v.pause(); k.v.removeAttribute('src'); k.v.load(); }
      if (!dekat) return;
    }
    const v = k.v, ke = tampakKlip(f, i, t) ? detikKlip(f, i, t) : null, main = jalan && ke !== null && ke < k.detik - 0.06;
    v.onseeked = v.onloadeddata = ke === null ? null : segar;
    if (ke !== null && Math.abs(v.currentTime - ke) > (main ? (k.atur.di === undefined ? 0.3 : 0.12) : 0.03)) v.currentTime = ke;
    const laju = k.lajuKini ? k.lajuKini(t) : k.laju;
    if (main && Math.abs(v.playbackRate - laju) > 0.01) v.playbackRate = laju;
    if (main && v.paused) { v.play().catch(() => {}); } else if (!main && !v.paused) v.pause();
  });
}
async function campur(f, suara, bunyi = []) {
  const n = Math.ceil(f.durasi * HZ), K = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new K(2, n, HZ), rata = c.createDynamicsCompressor();
  Object.entries({ threshold: -16, knee: 12, ratio: 3, attack: 0.004, release: 0.18 }).forEach(([k, v]) => { rata[k].value = v; });
  rata.connect(c.destination);
  const pasang = (buf, volume) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = volume; s.connect(g).connect(rata); return [s, g]; };
  if (!f.penutup || f.laga) f.babak.forEach((b, i) => { if (!suara[i]) return; const [s] = pasang(suara[i], b.u.keras ? Math.min(6, 0.16 / b.u.keras) : 1); s.start(b.ucap, b.u.dari, b.bicara); });
  if (f.laga) bunyiAksi(c, f, bunyi, pasang); else { bunyiEfek(c, f, pasang, HZ); bunyiAsli(f, bunyi, suara, pasang); }
  const milik = f.atur.musik === 'sendiri' ? f.lagu : null;
  if (milik || f.atur.musik && !['tanpa', 'sendiri'].includes(f.atur.musik)) {
    // Musik mengecil saat narator bicara, naik lagi di sela-selanya.
    const g = c.createGain(), K = [0, 0.55, 1, 1.7][f.atur.kerasMusik] || 1; g.gain.value = 0.34 * K; g.connect(rata);
    if (milik) laguSendiri(c, f, milik, g); else musikJadiin(c, f, g);
    if (f.laga) { g.gain.value = 0.5 * K; f.babak.forEach((b, i) => { if (!suara[i]) return; g.gain.setTargetAtTime(0.24 * K, Math.max(0, b.ucap - 0.15), 0.1); g.gain.setTargetAtTime(0.5 * K, b.ucap + b.bicara, 0.22); }); } else if (f.penutup || f.e.sunyi) g.gain.value = 0.7 * K; // tanpa narator, musiknya di depan
    else f.babak.forEach((b, i) => { g.gain.setTargetAtTime(0.17 * K, Math.max(0, b.ucap - 0.12), 0.08); g.gain.setTargetAtTime((i === f.babak.length - 1 ? 0.45 : 0.32) * K, b.ucap + b.bicara, i === f.babak.length - 1 ? 0.3 : 0.15); });
    // Bunyi angin halus di tiap pergantian adegan.
    const d = buatDesir(HZ), w = c.createBuffer(1, d.length, HZ);
    w.getChannelData(0).set(d);
    if (!f.laga) (f.penutup ? [...f.babak.filter((b) => b.kartu).map((b) => b.kartu), f.penutup] : f.babak.slice(1)).forEach((b) => pasang(w, 0.16)[0].start(Math.max(0, b.mulai - 0.22)));
  }
  const out = await c.startRendering();
  let puncak = 1e-6;
  for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) puncak = Math.max(puncak, Math.abs(d[i])); }
  if (f.laga) { // kerasnya disamakan dengan video lain di Reels dan TikTok; puncak hentakannya dilunakkan, bukan dipotong
    let n = 0, s = 0;
    for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i += 7) { s += d[i] * d[i]; n++; } }
    const v = Math.min(6, 0.15 / Math.sqrt(s / n || 1));
    for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = 0.86 * Math.tanh(d[i] * v / 0.86); }
    return out;
  }
  const v = Math.min(4, 0.76 / puncak);
  for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= v; }
  return out;
}

// Suara asli dari video pengguna: pelan di bawah narator, jelas kalau tidak ada yang bicara.
function bunyiAsli(f, bunyi, suara, pasang) {
  f.babak.forEach((b, i) => { const x = bunyi[i]; if (!x?.buf) return; const v = Math.min(5, (suara[i] ? 0.035 : 0.11) / (x.keras || 1)), lama = Math.min(b.lama, x.buf.duration), [s, g] = pasang(x.buf, 0); g.gain.setValueAtTime(0, b.mulai); g.gain.linearRampToValueAtTime(v, b.mulai + 0.15); g.gain.setValueAtTime(v, Math.max(b.mulai + 0.16, b.mulai + lama - 0.25)); g.gain.linearRampToValueAtTime(0, b.mulai + lama); s.start(b.mulai, 0, lama); });
}

// Musik buatan app: sedikit ruang gema, dan lekukan di nada bicara supaya tidak berebut dengan narator.
function musikJadiin(c, f, g) {
  const [l, r] = buatMusik(f.atur.musik, f.durasi, HZ, f.e.id, f.laga ? tenagaAksi(f) : f.jual && f.salam ? tenagaIklan(f) : null), m = c.createBuffer(2, l.length, HZ), s = c.createBufferSource();
  m.getChannelData(0).set(l); m.getChannelData(1).set(r); s.buffer = m;
  gemakan(c, s, g, f.atur.musik); s.start(0);
}
export function gemakan(c, s, g, suasana) {
  const redup = c.createBiquadFilter(), lekuk = c.createBiquadFilter(), gema = c.createConvolver(), basah = c.createGain(), ekor = c.createBuffer(2, HZ * 1.5, HZ), derau = acakan('gema');
  redup.type = 'lowpass'; redup.frequency.value = suasana === 'energik' ? 9500 : 5200; lekuk.type = 'peaking'; lekuk.frequency.value = 2100; lekuk.Q.value = 0.8; lekuk.gain.value = -5; basah.gain.value = 0.55;
  for (let k = 0; k < 2; k++) { const d = ekor.getChannelData(k); let l = 0; for (let i = 0; i < d.length; i++) { l += 0.35 * (derau() * 2 - 1 - l); d[i] = l * Math.exp(-i / HZ * 4.2); } }
  gema.buffer = ekor; s.connect(redup).connect(lekuk).connect(g); lekuk.connect(gema).connect(basah).connect(g);
}
// Lagu pengguna diputar apa adanya, hanya disamakan kerasnya. Yang lebih pendek dari filmnya diulang dengan sambungan yang halus.
function laguSendiri(c, f, { buf, keras }, g) {
  const v = Math.min(8, 0.125 / (keras || 1)), n = buf.duration, sambung = Math.min(1.2, n / 3);
  for (let t = 0; t < f.durasi - 0.05; t += n - sambung) {
    const s = c.createBufferSource(), a = c.createGain(), akhir = Math.min(f.durasi, t + n), pudar = akhir === f.durasi ? Math.min(1.6, n / 2) : sambung; s.buffer = buf;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + (t ? sambung : 0.04)); a.gain.setValueAtTime(v, Math.max(t + sambung, akhir - pudar)); a.gain.linearRampToValueAtTime(0, akhir);
    s.connect(a).connect(g); s.start(t); if (akhir === f.durasi) break;
  }
}
// Hentakan, sapuan kain, dan bunyi asli klipnya (pedang, kuda, hujan), jatuh bersamaan dengan gambarnya.
function bunyiAksi(c, f, bunyi, pasang) {
  const jadi = (d) => { const b = c.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); return b; }, dentum = jadi(buatDentum(HZ)), desir = jadi(buatDesir(HZ));
  f.hentak.forEach(([t, g]) => { pasang(dentum, 0.42 * g)[0].start(Math.max(0, t)); pasang(desir, 0.12 * g)[0].start(Math.max(0, t - 0.3)); });
  f.sapuan.forEach((t) => { const [s] = pasang(desir, 0.34); s.playbackRate.value = 0.75; s.start(Math.max(0, t - 0.42)); pasang(dentum, 0.26)[0].start(t); });
  f.babak.forEach((b, i) => {
    const s = bunyi[i], k = f.klip[i]; if (!s || !k) return;
    const d = s.getChannelData(0); let puncak = 0;
    for (let n = 0; n < d.length; n += 5) puncak = Math.max(puncak, Math.abs(d[n]));
    if (puncak < 0.004) return;
    const kuat = f.e.cerita.adegan[i].aksi?.kuat, bagi = kuat ? [0, 0.5, 1] : [0, 1];
    bagi.slice(1).forEach((z, n) => {
      const t0 = b.mulai + bagi[n] * b.lama, t1 = b.mulai + z * b.lama, [src, g] = pasang(s, 0), laju = k.lajuKini(t0 + 0.01), v = Math.min(6, 0.42 / puncak) * (kuat ? 0.8 : 0.3) * (b.bicara ? 0.6 : 1);
      src.playbackRate.value = laju; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.03); g.gain.setValueAtTime(v, t1 - 0.08); g.gain.linearRampToValueAtTime(0, t1);
      src.start(t0, k.posisi(t0)); src.stop(t1);
    });
  });
}
// Iklan: musiknya menahan napas satu bar tepat sebelum kartu penutup, lalu meledak lagi bersama nama produknya.
const tenagaIklan = (f) => (t) => (t < f.salam.mulai && t > f.salam.mulai - 2 ? 0.3 : 0.9);
// Seberapa ramai musiknya: genderang penuh di adegan yang berbenturan, lembut saat mereka berdua.
function tenagaAksi(f) {
  const l = f.e.cerita.adegan;
  return (t) => { if (t >= f.penutup.mulai) return 0.1; if (t < f.babak[0].mulai) return 1; const i = f.babak.findIndex((b) => t < b.mulai + b.lama), a = l[i]; return a.aksi?.kuat ? 1 : a.babak === 'nikah' ? 0.75 : a.babak === 'dia1' ? 0.5 : 0.25; };
}

// ---------- Melukis satu bingkai ----------
const halus = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const kepalaGambar = (a) => (a.lihat?.foto === a.foto && a.lihat.kepala || (a.wajah?.foto === a.foto ? [a.wajah.kotak[1], a.wajah.kotak[3]] : null));
function kamera(f, i, t) {
  if (f.kamera?.[i]) return kameraGambar(f.kamera[i], f.babak[i], t, kepalaGambar(f.e.cerita.adegan[i]));
  const b = f.babak[i], u = Math.min(1.1, Math.max(0, (t - b.mulai) / b.lama)), g = b.ganti ? halus((t - b.ganti) / 0.5) : 0;
  // Bergantian: mendekat, geser ke samping, menjauh, naik. y positif = gambar bergeser ke atas, supaya wajah tidak tertutup teks.
  const [z, x, y] = [[1.05 + 0.09 * u, 0, 0.3 * u], [1.17, 0.8 - 1.6 * u, 0.3], [1.2 - 0.12 * u, 0, 0.3], [1.17, 0, 0.9 - 0.8 * u]][i % 4];
  const dekat = b.ganti === null ? 0 : i % 2 ? 1 - g : g; // adegan genap mendekat, adegan ganjil membuka
  return { z: z * (1 + 0.2 * dekat), x: x * (1 - 0.6 * dekat), y: y * (1 - dekat) + 0.75 * dekat };
}
// Foto keluarga: kameranya hanya bergerak pelan, supaya tidak ada wajah yang keluar layar.
function kameraAlbum(f, i, t) { const b = f.babak[i], u = Math.min(1.1, Math.max(0, (t - b.mulai) / b.lama)); return { z: i % 2 ? 1.09 - 0.07 * u : 1.02 + 0.07 * u, x: 0, y: -0.2 }; }
const pasang = (c, f, g, w, h, k) => (f.p.album || datar(f.atur) || datar(f.p) ? pasangLuas(c, g, w, h, k, !!f.p.album) : pasangGambar(c, g, w, h, k));
function gambarBabak(c, f, i, t, w, h) {
  if (duaSisi(f.e.cerita.adegan[i])) { denganGerak(c, f, i, t, w, h, () => lukisDua(c, f, i, t, w, h)); return; }
  const v = tampakKlip(f, i, t) && (f.ekspor?.[i] || f.klip[i].v.readyState > 1 && f.klip[i].v);
  const k = v ? bingkai(f.klip[i].atur) : f.p.album ? kameraAlbum(f, i, t) : f.jual ? kameraIklan(f.babak[i], i, t, i === f.babak.length - 1) : kamera(f, i, t);
  denganGerak(c, f, i, t, w, h, () => denganKamera(c, k, w, h, () => pasang(c, f, v || f.gambar[i], w, h, k)));
}
// Video dengan wajah asli selalu ditandai di akhir, termasuk cerita biasa.
function tandaAi(c, f, t, w, h) {
  const m = halus((t - f.durasi + 2.4) / 0.4); if (m <= 0) return;
  c.save(); c.globalAlpha = m; const W = Math.min(w, h), y = h * (w > h ? 0.95 : 0.9); c.font = `600 ${W * 0.032}px Archivo, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = W * 0.009; c.strokeStyle = '#17120e'; c.strokeText(TANDA_AI, w / 2, y); c.fillStyle = '#fff'; c.fillText(TANDA_AI, w / 2, y); c.restore();
}
export function lukis(c, f, t, w, h) {
  if (f.e.sampul?.kilas && t >= f.durasi - KILAS) { const s = sampul(f.p, f.e); lukisSampul(c, f.gambar[s.adegan], s, w, h, berwajah(f.p)); return; }
  t = saatnya(f, t);
  let i = f.babak.findIndex((b) => t < b.mulai + b.lama);
  if (i < 0) i = f.babak.length - 1;
  if (f.laga) { lukisAksi(c, f, i, t, w, h); return; }
  if (f.penutup) { lukisZaman(c, f, i, t, w, h); return; }
  if (f.jual && f.salam && t >= f.salam.mulai) { c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; gambarBabak(c, f, i, t, w, h); lukisFilter(c, f, t, w, h); lukisPenutupIklan(c, f, t, w, h); return; }
  if (f.salam && t >= f.salam.mulai) { if (t < f.salam.mulai + 0.5) { c.globalAlpha = 1; gambarBabak(c, f, i, t, w, h); } (f.e.cerita.salam.ulas ? lukisTutupUlas : f.e.cerita.salam.edu ? lukisTutupEdu : lukisSalam)(c, f, t, w, h); if (berwajah(f.p)) tandaAi(c, f, t, w, h); return; }
  const b = f.babak[i], x = i ? (t - b.mulai) / f.pudar : 1;
  c.globalAlpha = 1; c.imageSmoothingQuality = 'high';
  if (x < 1) { gambarBabak(c, f, i - 1, t, w, h); c.globalAlpha = halus(x); }
  gambarBabak(c, f, i, t, w, h);
  // Butir cahaya melayang tipis, supaya adegan yang diam tetap terasa hidup.
  c.fillStyle = '#fff8dc';
  if (!f.jual && !tampakKlip(f, i, t)) for (const d of f.debu) {
    const X = ((d.x + 0.02 * Math.sin(t * 0.6 + d.f)) % 1) * w, Y = (((d.y - t * 0.018 * d.z) % 1) + 1) % 1 * h;
    c.globalAlpha = 0.28 * d.z * (0.6 + 0.4 * Math.sin(t * 1.3 + d.f)); c.beginPath(); c.arc(X, Y, Math.min(w, h) * 0.0045 * d.z, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
  if (berfilter(f.atur)) lukisFilter(c, f, t, w, h);
  lukisEfek(c, f, i, t, w, h, x < 1 ? halus(x) : 1);
  if (f.atur.teks) takarir(c, f, t, w, h);
  if (f.e.ulas) lukisUlas(c, f, i, t, w, h);
  if (f.e.edu) lukisPapan(c, f, i, t, w, h, (x) => (tampakKlip(f, i, x) ? { ...bingkai(f.klip[i].atur), klip: true } : kamera(f, i, x)));
  if (f.atur.judul) kartuJudul(c, f, t, w, h);
  if (berwajah(f.p)) tandaAi(c, f, t, w, h);
}

function lukisZaman(c, f, i, t, w, h) {
  const b = f.babak[i], a = f.e.cerita.adegan[i], v = tampakKlip(f, i, t) && (f.ekspor?.[i] || f.klip[i].v.readyState > 1 && f.klip[i].v);
  c.globalAlpha = 1; c.imageSmoothingQuality = 'high';
  if (t >= f.penutup.mulai) { lukisPenutup(c, f.e, f.penutup, t, w, h, f.p); return; }
  if (t < b.mulai) { lukisKartu(c, f.e, b.kartu, t, w, h); return; }
  denganGerak(c, f, i, t, w, h, () => pasang(c, f, v || f.gambar[i], w, h, v ? bingkai(f.klip[i].atur) : kameraZaman(a, (t - b.mulai) / b.lama)));
  if (f.nyata) warnaFilm(c, f, w, h);
  lukisEfek(c, f, i, t, w, h);
  if (f.atur.teks) teksZaman(c, a.narasi, b, t, w, h);
}
// Satu nada warna untuk semuanya, supaya rekaman HP dan adegan AI terasa dari film yang sama.
function warnaFilm(c, f, w, h, hangat = true) {
  if (hangat) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,186,120,.2)'; c.fillRect(0, 0, w, h); c.restore(); }
  c.fillStyle = f.tepi ||= (() => { const g = c.createRadialGradient(0, 0, 0.62, 0, 0, 1.12); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(1, 'rgba(10,6,4,.26)'); return g; })();
  c.save(); c.translate(w / 2, h / 2); c.scale(w / 2, h / 2); c.fillRect(-1, -1, 2, 2); c.restore();
}
function lukisAksi(c, f, i, t, w, h) {
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high';
  if (t >= f.penutup.mulai) penutupAksi(c, f, t, w, h);
  else {
    const l = f.e.cerita.adegan, n = t < f.babak[0].mulai ? Math.max(0, f.kilat.findLastIndex((k) => t >= k.mulai)) : -1, ke = n < 0 ? i : f.kilat[n].i, slot = n < 0 ? i : l.length + n, a = l[ke];
    const v = tampakKlip(f, slot, t) && (f.ekspor?.[slot] || f.klip[slot].v.readyState > 1 && f.klip[slot].v), k = kameraAksi(f, ke, t, !!v), b = v ? bingkai(f.klip[slot].atur) : { z: 1, y: 0 }, cam = { z: k.z * b.z, x: k.x, y: b.y || k.y }, g = v || f.gambar[ke];
    pasang(c, f, g, w, h, cam);
    if (k.sinar > 0.12) { c.globalAlpha = Math.min(0.35, k.sinar); pasang(c, f, g, w, h, { ...cam, z: cam.z * 1.06 }); c.globalAlpha = 1; }
    warnaAksi(c, f, t, w, h, k.sinar); warnaFilm(c, f, w, h, false);
    if (!a.rekam) butiran(c, f, f.e.cerita.zaman[a.zaman].efek, t, w, h);
    butirFilm(c, f, t, w, h);
    if (n < 0) judulZaman(c, f, i, t, w, h);
    if (f.atur.teks) teksAksi(c, f, t, w, h);
  }
  sapuSemua(c, f, t, w, h);
}

// ---------- File MP4 ----------
export const TIDAK_BISA = diApk ? 'HP ini belum bisa membuat video. Perbarui "Android System WebView" di Play Store, lalu buka Jadiin lagi.' : 'Browser ini belum bisa membuat video. Buka Jadiin di Chrome atau Safari versi terbaru.';
export const bisaBuat = () => 'VideoEncoder' in window;
// Pembuat MP4 dan ukuran paling tajam yang sanggup dibuat perangkat ini: { M, w, h, laju, codec }.
export async function pembuatMp4(atur) {
  if (!bisaBuat()) throw gagal('browser', TIDAK_BISA);
  const M = await import('../pustaka/mediabunny.min.mjs');
  if (!(await M.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: HZ }).catch(() => false))) {
    globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')] = new URL('../pustaka/aac-encoder.worker.js', import.meta.url).href;
    (await import('../pustaka/aac-encoder.min.mjs')).registerAacEncoder();
  }
  for (const [w, h, laju] of ukuranFilm(atur)) {
    const codec = await M.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9'], { width: w, height: h, quality: new M.Quality({ bitrate: laju }) }).catch(() => null);
    if (codec) return { M, w, h, laju, codec };
  }
  throw gagal('browser', TIDAK_BISA);
}
export async function buatVideo(f, { signal, kabar }) {
  const { M, w, h, laju, codec } = await pembuatMp4(f.atur), k = document.createElement('canvas'), FPS = 30;
  k.width = w; k.height = h;
  const c = k.getContext('2d', { alpha: false }), target = new M.BufferTarget(), out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const gambar = new M.CanvasSource(k, { codec, quality: new M.Quality({ bitrate: laju }), keyFrameInterval: 2 }), suara = new M.AudioBufferSource({ codec: 'aac', quality: new M.Quality({ bitrate: 160000 }) });
  out.addVideoTrack(gambar, { frameRate: FPS }); out.addAudioTrack(suara);
  let kunciLayar = null, masuk = [];
  layarNyala(true);
  try { kunciLayar = await navigator.wakeLock?.request('screen'); } catch {}
  try {
    await out.start();
    const n = Math.ceil(f.durasi * FPS), baca = [];
    f.ekspor = [];
    for (const [i, x] of f.klip.entries()) {
      if (!x) continue;
      const m = new M.Input({ source: new M.BlobSource(x.blob), formats: M.ALL_FORMATS }), jalur = await m.getPrimaryVideoTrack().catch(() => null);
      masuk.push(m);
      if (!jalur || !(await jalur.canDecode())) throw gagal('rusak', `Video adegan ${(x.i ?? i) + 1} tidak bisa dibaca di perangkat ini. Masukkan lagi sebagai MP4, atau keluarkan videonya.`);
      const nol = await jalur.getFirstTimestamp(), waktu = Array.from({ length: n }, (_, j) => saatnya(f, j / FPS)).filter((t) => tampakKlip(f, i, t)).map((t) => nol + detikKlip(f, i, t));
      baca[i] = new M.CanvasSink(jalur, { poolSize: 3 }).canvasesAtTimestamps(waktu);
    }
    const audio = suara.add(f.suara).then(() => suara.close());
    audio.catch(() => {});
    for (let i = 0, lalu = -1; i < n; i++) {
      if (signal.aborted) throw gagal('stop', 'Dihentikan.');
      for (const j in baca) if (tampakKlip(f, j, saatnya(f, i / FPS))) f.ekspor[j] = (await baca[j].next()).value?.canvas || f.ekspor[j]; else if (i / FPS >= f.klip[j].sampai) { baca[j].return?.(); delete baca[j]; } // dekodernya dilepas, supaya HP tidak membuka belasan sekaligus
      lukis(c, f, i / FPS, w, h);
      await gambar.add(i / FPS, 1 / FPS);
      const persen = Math.floor(i / n * 100);
      if (persen !== lalu) { lalu = persen; kabar(persen); await new Promise((ok) => setTimeout(ok)); } // beri layar kesempatan bergerak
    }
    gambar.close(); await audio; await out.finalize();
    return { blob: new Blob([target.buffer], { type: 'video/mp4' }), w, h, codec };
  } catch (x) { await out.cancel().catch(() => {}); if (x.kind) throw x; console.warn(x); throw gagal('browser', 'Videonya gagal dibuat di perangkat ini. Tutup app lain, lalu coba lagi.'); } finally { f.ekspor = null; masuk.forEach((m) => m.dispose()); kunciLayar?.release().catch(() => {}); layarNyala(false); }
}
