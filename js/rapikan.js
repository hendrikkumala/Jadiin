// Rapikan otomatis di Edit video (permintaan pemilik, 2 Januari 2027): jeda diam dan "eee" dibuang, gambarnya mendekat di kalimat penting, subtitle menyala, musik pelan masuk.
// Semuanya dihitung di perangkat, tanpa AI. Yang dari AI hanya ucapannya (E.ucap, js/subtitle.js), untuk tahu mana "eee" dan mana kalimat penting.
// Di tes suara asli, waktu per kata dari pendengar gratis meleset sampai 0,3 detik dan kadang menelan jeda di belakangnya. Karena itu TITIK POTONGNYA SELALU DARI GELOMBANG SUARANYA, bukan dari waktu katanya.
// Hasilnya rancangan biasa (js/chatedit.js): dilihat dulu, dipakai kalau disetujui, dan satu Batal mengembalikan semuanya.
import { ambilSuara } from './filmedit.js';
import { kecilkan } from './subtitle.js';
import { SUB, kalimatSub, belumDidengar } from './takarir.js';
import { buatId } from './simpan.js';
import { foto, pulih, posisi, mediaOf, lamaEdit, lamaUtama, belah, klipDi, tambahLagu, MAKS_POTONG } from './editan.js';

export const JEDA = [['', 'Biarkan'], ['santai', 'Santai'], ['pas', 'Pas'], ['cepat', 'Rapat']], ATUR_RAPI = { jeda: 'pas', gumam: true, dekat: true, sub: true, musik: true };
// [jeda terpendek yang dibuang, yang disisakan], dalam detik. Selalu ada sisa, supaya bicaranya tidak terdengar tersambung paksa.
const UKUR = { santai: [0.9, 0.42], pas: [0.5, 0.22], cepat: [0.3, 0.1] }, HZ = 16000, H = 160, DT = 0.01;
const jepit = (x, a, z) => Math.min(z, Math.max(a, x)), bulat = (x) => Math.round(x * 1000) / 1000, henti = (signal) => { if (signal?.aborted) throw Object.assign(new Error('Dihentikan.'), { kind: 'stop' }); };
// "eh, emm, hmm, um, ehm": hanya gumaman utuh. "eh kamu" tetap menyisakan "kamu".
export const gumaman = (teks) => /^(?:e+h*m*|a{2,}h*|u+h*m+|u+h+|h+m+|m{2,})$/i.test(String(teks).replace(/[^\p{L}]/gu, ''));

// ---------- Membaca gelombang suaranya ----------
// Kerasnya suara tiap 10 milidetik, dalam desibel.
export function kerasnya(d) { const n = Math.floor(d.length / H), e = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = i * H; j < (i + 1) * H; j++) s += d[j] * d[j]; e[i] = 10 * Math.log10(s / H + 1e-9); } return e; }
// Batas antara bicara dan sunyi, dari rekamannya sendiri. null = tidak bisa dibedakan, misalnya ada musik atau jalan ramai di latarnya.
export function ambang(e) { const s = [...e].sort((a, b) => a - b), dasar = s[Math.floor(s.length * 0.04)], bicara = s[Math.floor(s.length * 0.88)]; return !s.length || bicara < -55 || bicara - dasar < 13 ? null : Math.min(Math.max(dasar + 0.35 * (bicara - dasar), bicara - 30), bicara - 9); }
// Bagian yang sunyi: [[dari, sampai]] dalam detik. Bunyi klik yang sangat pendek di tengahnya tidak dihitung bicara.
export function sunyi(e, batas, min) {
  const l = []; let a = -1; for (let i = 0; i <= e.length; i++) { const ya = i < e.length && e[i] < batas; if (ya && a < 0) a = i; else if (!ya && a >= 0) { l.push([a, i]); a = -1; } }
  const g = []; for (const x of l) { const y = g.at(-1); if (y && x[0] - y[1] <= 5 && Math.max(...e.subarray(y[1], x[0])) < batas + 12 && (x[1] - x[0] > 8 || y[1] - y[0] > 8)) y[1] = x[1]; else g.push([...x]); }
  return g.filter(([p, q]) => (q - p) * DT >= min).map(([p, q]) => [p * DT, q * DT]);
}
// Warna bunyi: tenaga di 12 pita nada. Gumaman panjang warnanya hampir tidak berubah, kata biasa berubah terus.
const PITA = [100, 300, 500, 700, 900, 1200, 1500, 1900, 2400, 3000, 3800, 5000, 7000], N = 512, JENDELA = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= N; L <<= 1) { const a = -2 * Math.PI / L; for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + L / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
}
function berubah(d) { // seberapa berubah warnanya dibanding 20 milidetik sebelumnya
  const n = Math.max(0, Math.floor((d.length - N) / H) + 1), w = [], re = new Float32Array(N), im = new Float32Array(N), pita = PITA.map((f) => Math.round(f / HZ * N));
  for (let i = 0; i < n; i++) { for (let j = 0; j < N; j++) { re[j] = d[i * H + j] * JENDELA[j]; im[j] = 0; } fft(re, im); const b = pita.slice(1).map((z, k) => { let s = 1e-9; for (let j = pita[k]; j < z; j++) s += re[j] * re[j] + im[j] * im[j]; return 10 * Math.log10(s); }), r = b.reduce((x, y) => x + y, 0) / b.length; w.push(b.map((x) => x - r)); }
  return w.map((b, i) => (i < 2 ? 9 : Math.sqrt(b.reduce((s, x, k) => s + (x - w[i - 2][k]) ** 2, 0) / b.length)));
}
// Mencari letak satu gumaman di sekitar waktu yang ditulis pendengar. d = suaranya mulai detik t0. Hasil: [dari, sampai] di file, atau null kalau menempel ke kata lain dan tidak bisa dipisahkan dengan bersih.
export function letakGumam(d, t0, batas, [teks, p, q]) {
  const e = kerasnya(d), b = berubah(d), n = b.length, tengah = (p + q) / 2, dengung = /m/i.test(teks), diam = (i) => i < 0 || i >= e.length || e[i] < batas; let l = [], a = -1;
  const halus = (i) => !diam(i) && [b[i - 1], b[i], b[i + 1]].filter(Number.isFinite).sort((x, y) => x - y)[1] < 2.6;
  for (let i = 0; i <= n; i++) { const ya = i < n && halus(i); if (ya && a < 0) a = i; else if (!ya && a >= 0) { if (i - a >= 6) l.push([a, i]); a = -1; } }
  if (dengung) l = l.reduce((g, x) => { const y = g.at(-1); if (y && x[0] - y[1] <= 10 && !e.subarray(y[1], x[0]).some((v) => v < batas)) y[1] = x[1]; else g.push([...x]); return g; }, []); // "e" lalu "mmm"
  const calon = l.filter(([x, y]) => y - x >= 12 && y - x <= 160).map(([x, y]) => {
    const isi = e.subarray(x, y).reduce((s, v) => s + v, 0) / (y - x), tepi = (i, arah, jauh) => { let kecil = i, k = i; for (let j = 0; j <= jauh; j++, k += arah) { if (diam(k)) return [k - (arah > 0 ? 0 : -1), true]; if (e[k] < e[kecil]) kecil = k; } return [kecil, false, isi - e[kecil]]; };
    const [k1, s1, c1] = tepi(x, -1, 12), [k2, s2, c2] = tepi(y - 1, 1, 18); return { dari: t0 + k1 * DT, sampai: t0 + k2 * DT, bersih: (s1 || s2) && (s1 || c1 >= 3) && (s2 || c2 >= 3), nilai: (y - x) * DT + 0.3 * s1 + 0.3 * s2 - 0.6 * Math.abs(t0 + (x + y) / 2 * DT - tengah) };
  }).filter((x) => x.bersih && x.sampai - x.dari >= 0.14 && x.dari < q + 0.5 && x.sampai > p - 0.4).sort((x, y) => y.nilai - x.nilai);
  return calon.length ? [bulat(calon[0].dari), bulat(calon[0].sampai)] : null;
}
async function suara16(f, m, a, z) { const b = await ambilSuara(f, m, a, z); return b ? kecilkan(b) : new Float32Array(0); }
// Satu file: kerasnya dari detik `dari` sampai `sampai`, dibaca semenit-semenit supaya memori HP lega.
async function bacaKeras(f, m, dari, sampai, { signal, kabar }) { const l = []; for (let t = dari; t < sampai - 0.02; t += 60) { henti(signal); kabar?.((t - dari) / (sampai - dari)); const z = Math.min(sampai, t + 60), e = kerasnya(await suara16(f, m, t, z)), n = Math.round((z - t) / DT), isi = new Float32Array(n).fill(-90); isi.set(e.subarray(0, n)); l.push(isi); } const e = new Float32Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; l.forEach((x) => { e.set(x, i); i += x.length; }); return e; }

// Tempat sunyi terpanjang di sekitar detik t garis waktu: [dari, sampai], atau null kalau tidak ada. Dipakai untuk memotong di antara dua kalimat tanpa memotong kata.
export async function sunyiDekat(f, E, t, jauh = 0.7) {
  const p = klipDi(E, t), m = p && mediaOf(E, p.k); if (!m?.bunyi || !(p.k.keras > 0)) return null; const x = p.k.dari + (t - p.mulai) * p.k.laju, a = Math.max(p.k.dari, x - 5), z = Math.min(p.k.sampai, x + 5); if (z - a < 1) return null; const e = kerasnya(await suara16(f, m, a, z)), b = ambang(e); if (b === null) return null;
  const l = sunyi(e, b, 0.08).map(([q, r]) => [q + a, r + a]).filter(([q, r]) => r > x - jauh && q < x + jauh).sort((q, r) => r[1] - r[0] - q[1] + q[0])[0]; return l ? l.map((y) => p.mulai + (y - p.k.dari) / p.k.laju) : null;
}

// ---------- Menentukan yang dibuang ----------
// Waktu kata dirapatkan ke bunyinya, supaya subtitlenya tidak ikut hilang bersama jeda yang tertelan. bunyi = [[dari, sampai]] yang benar-benar bersuara.
export function rapatkan(kata, bunyi) {
  let lalu = 0; return kata.map(([teks, p, q]) => {
    const butuh = Math.min(0.08, Math.max(0.01, q - p)), b = bunyi.find(([a, z]) => Math.min(z, q) - Math.max(a, p) >= butuh) || bunyi.reduce((x, y) => { const j = ([a, z]) => (p < a ? a - p : p > z ? p - z : 0); return !x || j(y) < j(x) - 1e-6 ? y : x; }, null);
    if (b) { if (p >= b[1]) { q = b[1]; p = Math.max(b[0], q - 0.12); } else if (q <= b[0]) { p = b[0]; q = Math.min(b[1], p + 0.12); } else { p = Math.max(p, b[0]); q = Math.min(q, b[1]); } }
    p = Math.max(p, lalu); lalu = p; return [teks, bulat(p), bulat(Math.max(p + 0.04, q))];
  });
}
// diam & gumam = [[dari, sampai]] di file. Hasil: [{ dari, sampai, gumam }] yang dibuang dari potongan a sampai z, dengan sisa jeda yang wajar. jaga = bagian yang tidak boleh dibuang.
export function tentukan(a, z, diam, gumam, cara, jaga = []) {
  const [min, sisa] = UKUR[cara] || [Infinity, 0.24], l = [...(cara || gumam.length ? diam : []).map(([p, q]) => ({ p, q, diam: true })), ...gumam.map(([p, q]) => ({ p, q, g: 1 }))].map((x) => ({ ...x, p: Math.max(a, x.p), q: Math.min(z, x.q) })).filter((x) => x.q - x.p > 0.02).sort((x, y) => x.p - y.p || x.q - y.q), kel = [];
  for (const x of l) { const y = kel.at(-1); if (y && x.p <= y.q + 0.03 && (cara || !x.diam === !y.akhirDiam)) { if (x.q > y.q) y.akhirDiam = !!x.diam; y.q = Math.max(y.q, x.q); y.g += x.g || 0; y.kanan = x.diam ? x.q - x.p : y.q > x.q ? y.kanan : 0; } else kel.push({ p: x.p, q: x.q, g: x.g || 0, kiri: x.diam ? x.q - x.p : 0, kanan: x.diam ? x.q - x.p : 0, akhirDiam: !!x.diam }); }
  const hasil = []; for (const x of kel) {
    const awal = x.p <= a + 0.12, akhir = x.q >= z - 0.12; if (!x.g && x.q - x.p < (cara && (awal || akhir) ? Math.min(min, 0.4) : min)) continue; // ujung potongan boleh lebih rapat
    const dari = awal ? a : x.p + Math.min(x.kiri, sisa * (akhir ? 1.1 : 0.55)), sampai = akhir ? z : x.q - Math.min(x.kanan, sisa * 0.45 + 0.03); if (sampai - dari < 0.08 || awal && akhir || jaga.some(([p, q]) => Math.min(q, sampai) - Math.max(p, dari) > 0.1)) continue;
    hasil.push({ dari: bulat(dari), sampai: bulat(sampai), gumam: x.g });
  }
  // Potongan yang terlalu pendek terlihat seperti kedipan: jeda terkecil di sebelahnya dibiarkan, kecuali isinya gumaman.
  for (let i = 0; i < hasil.length - 1;) { const isi = hasil[i + 1].dari - hasil[i].sampai; if (isi >= 0.4) { i++; continue; } const k = [hasil[i], hasil[i + 1]].filter((x) => !x.gumam).sort((x, y) => x.sampai - x.dari - y.sampai + y.dari)[0]; if (!k) { i++; continue; } hasil.splice(hasil.indexOf(k), 1); i = Math.max(0, i - 1); }
  return hasil;
}
// Membuang semuanya sekaligus dari garis waktu. potong = Map id potongan -> [{ dari, sampai }]. Teks, stiker, suara, dan efek ikut bergeser ke tempat yang sama. asal (boleh kosong) = Map id potongan -> id aslinya, ikut diisi. Hasil: detik yang hilang.
export function buangBagian(E, potong, asal = null) {
  const ruas = [], baru = []; let t = 0, kini = 0;
  for (const p of posisi(E)) {
    const { k } = p, l = potong.get(k.id) || [], isi = []; let a = k.dari; for (const x of l) { isi.push([a, x.dari, 1], [x.dari, x.sampai, 0]); a = x.sampai; } isi.push([a, k.sampai, 1]); let no = 0;
    for (const [x, y, ya] of isi) { const n = (y - x) / k.laju; if (n <= 1e-6) continue; ruas.push([t, t + n, kini, ya]); t += n; if (!ya) continue; kini += n; const id = no ? buatId() : k.id; if (asal?.has(k.id)) asal.set(id, asal.get(k.id)); baru.push({ ...structuredClone(k), id, dari: bulat(x), sampai: bulat(y), sambung: no ? '' : k.sambung }); no++; }
  }
  const peta = (x) => { const r = ruas.find(([, z]) => x < z - 1e-6) || ruas.at(-1); return !r ? x : r[3] ? r[2] + Math.max(0, x - r[0]) : r[2]; }; E.utama = baru;
  for (const j of ['efek', 'teks', 'atas', 'suara', 'lagu']) for (const x of E[j]) { if (x.penuh) continue; const m = peta(x.mulai), z = peta(x.mulai + x.lama); if (j === 'efek' || j === 'teks' && !x.waktu) x.lama = bulat(Math.max(z - m, Math.min(x.lama, 2.4))); x.mulai = bulat(Math.min(m, Math.max(0, kini - 0.1))); if (['efek', 'teks', 'atas'].includes(j) && x.mulai + x.lama > kini) x.lama = bulat(Math.max(0.1, kini - x.mulai)); }
  return t - kini;
}

// ---------- Gambar mendekat ----------
const TEKAN = /\b(penting\w*|rahasia\w*|ingat|jangan|wajib|gratis|ternyata|kuncinya|hati-hati|stop|salah|terbaik|paling|percaya|cuma|untung|rugi)\b/i;
export const nilaiKalimat = (t) => (TEKAN.test(t) ? 2 : 0) + (/\d/.test(t) ? 1 : 0) + (/[!?]["”']?$/.test(t.trim()) ? 1 : 0);
// Di kalimat penting gambarnya mendekat, dan di sambungan bekas potongan gambarnya sedikit berganti jarak, supaya lompatannya terlihat disengaja. asal = Map id potongan -> id potongan aslinya sebelum dirapikan. Hasil: berapa kali mendekat.
export function dekatkan(E, asal) {
  const kal = kalimatSub(E), boleh = (k) => asal.has(k.id) && mediaOf(E, k)?.jenis === 'video', lama = lamaUtama(E), pilih = [];
  for (const k of kal.filter((y) => y.sampai - y.dari >= 0.7 && y.sampai - y.dari <= 6).map((y) => [nilaiKalimat(y.teks), y]).filter(([n]) => n).sort((x, y) => y[0] - x[0] || x[1].dari - y[1].dari)) { if (pilih.length >= Math.max(1, Math.round(lama / 7))) break; if (pilih.every((y) => Math.abs(y.dari - k[1].dari) >= 5)) pilih.push(k[1]); }
  const tepi = (t) => { const p = klipDi(E, t); if (!p || t - p.mulai < 0.5 || p.akhir - t < 0.5) return; const id = belah(E, 'utama', p.k.id, t); if (id && asal.has(p.k.id)) asal.set(id, asal.get(p.k.id)); };
  pilih.forEach((y) => { const n = kal[kal.indexOf(y) + 1]; tepi(Math.max(0, y.dari - 0.04)); tepi(n && n.dari - y.sampai < 1 ? (y.sampai + n.dari) / 2 : y.sampai + 0.12); });
  let hitung = 0, dekat = false, sejak = 0, lalu = null; const pas = (k, z) => { k.besar = bulat(jepit(k.besar * z, 0.2, 4)); k.y = bulat(jepit(k.y + 0.1 * (z - 1), -1, 1)); }; // sedikit ke atas, tempat wajah biasanya berada
  for (const p of posisi(E)) { const { k } = p; if (!boleh(k)) { lalu = null; dekat = false; continue; } const penting = pilih.some((y) => p.mulai >= y.dari - 0.52 && p.akhir <= y.sampai + 0.9 && p.mulai < y.sampai - 0.1);
    if (!penting && lalu && asal.get(lalu.id) === asal.get(k.id) && Math.abs(lalu.sampai - k.dari) > 0.05 && p.mulai - sejak >= 2.4) { dekat = !dekat; sejak = p.mulai; if (dekat) hitung++; } if (penting) { pas(k, 1.26); if (!lalu?.penting) hitung++; dekat = false; sejak = p.mulai; } else if (dekat) pas(k, 1.12); lalu = { ...k, penting }; }
  return hitung;
}

// ---------- Semuanya ----------
// Hasil: { baru: isi editannya, rapi: { jeda, gumam, hemat, dekat, awal }, tolak: [alasan] }. E sendiri tidak diubah.
export async function rapikan(f, E, atur, { signal, kabar = () => {} } = {}) {
  const W = { ...E }, tolak = [], ramai = []; pulih(W, foto(E)); const awal = lamaUtama(W), tahu = (id) => !!E.ucap?.[id], pos = posisi(W), potong = new Map(), asal = new Map(), media = [...new Set(W.utama.map((k) => k.media))].map((id) => E.media.find((m) => m.id === id)).filter((m) => m?.bunyi);
  const lain = [...W.suara, ...W.atas.filter((x) => mediaOf(W, x)?.bunyi)].filter((x) => x.keras > 0).map((x) => [x.mulai, x.mulai + x.lama]); let jeda = 0, gumam = 0, nempel = 0, adaSuara = false;
  for (const [no, m] of media.entries()) {
    const klip = pos.filter((p) => p.k.media === m.id && p.k.keras > 0); if (!klip.length) continue; let kata = E.ucap?.[m.id]?.kata || [];
    const dipakai = klip.filter((p) => !tahu(m.id) || kata.some(([, a, z]) => (a + z) / 2 > p.k.dari && (a + z) / 2 < p.k.sampai)); if (!dipakai.length) continue; adaSuara = true; // potongan tanpa orang bicara dibiarkan
    const t0 = Math.max(0, Math.floor(Math.min(...dipakai.map((p) => p.k.dari)) * 100) / 100), t1 = Math.min(m.detik, Math.max(...dipakai.map((p) => p.k.sampai))), e = await bacaKeras(f, m, t0, t1, { signal, kabar: (n) => kabar(`Mencari jeda${media.length > 1 ? ` di video ${no + 1} dari ${media.length}` : ''}, ${Math.round(n * 100)}%`) }), batas = ambang(e);
    dipakai.forEach((p) => asal.set(p.k.id, p.k.id)); if (batas === null) { ramai.push(m.nama); continue; }
    const diam = sunyi(e, batas, 0.12).map(([a, z]) => [bulat(a + t0), bulat(z + t0)]), buang = []; if (atur.gumam) for (const [i, k] of kata.entries()) { if (!gumaman(k[0]) || k[2] < t0 || k[1] > t1) continue; henti(signal); const a = Math.max(t0, k[1] - 0.6), z = Math.min(t1, k[2] + 0.9), g = letakGumam(await suara16(f, m, a, z), a, batas, k); if (g && !buang.some(([p, q]) => p < g[1] && q > g[0])) buang.push(g); else nempel++; }
    // Yang dikira sunyi padahal di dalamnya ada beberapa kata = orangnya berbisik, jadi dibiarkan.
    const aman = diam.filter(([a, z]) => kata.filter(([t, p, q]) => !gumaman(t) && q - p > 0.1 && p > a + 0.15 && q < z - 0.15).length < 2);
    for (const p of dipakai) { const jaga = lain.map(([a, z]) => [p.k.dari + (a - p.mulai) * p.k.laju, p.k.dari + (z - p.mulai) * p.k.laju]), l = tentukan(p.k.dari, p.k.sampai, aman, buang, atur.jeda, jaga); if (l.length) potong.set(p.k.id, l); }
    if (tahu(m.id)) { const isi = [...diam, ...buang].sort((x, y) => x[0] - y[0]), bunyi = []; let a = t0; for (const [p, q] of isi) { if (p - a > 0.05) bunyi.push([a, p]); a = Math.max(a, q); } if (t1 - a > 0.05) bunyi.push([a, t1]); const di = kata.filter((k) => k[2] >= t0 && k[1] <= t1 && !(atur.gumam && gumaman(k[0]))); W.ucap = { ...W.ucap, [m.id]: { ...E.ucap[m.id], kata: [...kata.filter((k) => k[2] < t0), ...rapatkan(di, bunyi), ...kata.filter((k) => k[1] > t1)] } }; }
  }
  const lebih = [...potong.values()].reduce((n, l) => n + l.length, 0) + W.utama.length - (MAKS_POTONG - 60); if (lebih > 0) { const kecil = new Set([...potong.values()].flat().sort((x, y) => x.sampai - x.dari - y.sampai + y.dari).slice(0, lebih)); for (const [id, l] of potong) potong.set(id, l.filter((x) => !kecil.has(x))); tolak.push('Jedanya banyak sekali, jadi hanya yang paling panjang yang kubuang.'); }
  for (const l of potong.values()) for (const x of l) if (x.gumam) gumam += x.gumam; else jeda++;
  const hemat = potong.size ? buangBagian(W, potong, asal) : 0;
  const dekat = atur.dekat && adaSuara ? dekatkan(W, asal) : 0;
  if (atur.sub && !W.sub?.nyala) { if (W.sub) W.sub.nyala = true; else if (kalimatSub(W).length) W.sub = { ...SUB, ...(W.bentuk && { y: 0.86 }) }; }
  if (atur.musik && !W.lagu.length && lamaEdit(W) > 3) tambahLagu(W, { musik: 'santai' }).keras = 0.16;
  if (ramai.length) tolak.push(`Jeda di "${ramai.slice(0, 2).join('" dan "')}" tidak terdengar jelas, mungkin karena ada musik atau suara ramai di latarnya, jadi kubiarkan.`);
  if (nempel) tolak.push(`${nempel} gumaman menempel ke kata lain, jadi suaranya kubiarkan supaya katanya tidak ikut terpotong.`);
  return { baru: foto(W), rapi: { jeda, gumam, hemat, dekat, awal, ada: adaSuara }, tolak };
}
// Perlu mendengarkan ucapannya dulu? Membuang jeda saja tidak perlu.
export const perluUcapan = (E, a) => (a.gumam || a.dekat || a.sub) && belumDidengar(E).length > 0;

// ---------- Dari kalimat pengguna ----------
// "rapikan videoku", "buang jedanya", "hapus eee-nya". Hasil: { atur, sisa } atau null. sisa = masih ada permintaan lain untuk Produser. Menambah kata: tambahkan contohnya di tes/t59.js.
export function mauRapi(q) {
  const t = ` ${q.toLowerCase().replace(/["“”']/g, '')} `; if (/\?\s*$/.test(t)) return null;
  const BUANG = '(?:buang\\w*|hapus\\w*|hilang\\w*|potong\\w*|bersih\\w*|pangkas\\w*|cut)', tolak = (w) => new RegExp(`\\b(?:jangan|tanpa|nggak usah|gak usah|tidak usah|ga usah|nggak pakai|gak pakai|gak pake|ga pake)\\b[^,.]{0,24}\\b(?:${w})`).test(t);
  const J = '(?:jeda\\w*|hening\\w*|diam(?:nya|-diam\\w*)?|sunyi\\w*|bagian (?:yang )?kosong\\w*)', G = '(?:e{2,}h?m*\\w{0,3}|e+m{1,}(?:-?nya)?|eh+m*(?:-?nya)?|u+m+(?:-?nya)?|h+m{2,}\\w{0,3}|gumam\\w*)';
  const semua = /\brapi(?:h)?(?:kan|in|hin)?(?:lah)?\b(?!\s+(?:\w+\s+)?(?:teks|tulisan|judul|stiker|urutan)\w*\b|\s+subtitle\w*\b)/.test(t) && !tolak('rapi\\w*'), jeda = new RegExp(`\\b${BUANG}\\b[^,.]{0,34}\\b${J}\\b`).test(t) && !tolak(`${BUANG}\\b[^,.]{0,20}\\b${J}|${J}`), gumam = new RegExp(`\\b${BUANG}\\b[^,.]{0,40}\\b${G}\\b`).test(t) && !tolak(`${BUANG}\\b[^,.]{0,20}\\b${G}|${G}`); if (!semua && !jeda && !gumam) return null;
  const cara = /\b(rapat|cepat|cepet|ngebut|padat)\b/.test(t) ? 'cepat' : /\b(sedikit|dikit|santai|jangan terlalu|secukupnya)\b/.test(t) && !/\b(?:musik|lagu)\w*\s+(?:yang\s+)?santai/.test(t) ? 'santai' : 'pas', sebut = (w) => new RegExp(`\\b(?:${w})`).test(t);
  const atur = semua ? { jeda: tolak('jeda|potong') ? '' : cara, gumam: !tolak(G), dekat: !tolak('zoom|dekat|mendekat'), sub: !tolak('sub ?title|subtitel|takarir|teks'), musik: !tolak('musik|lagu|backsound') } : { jeda: jeda ? cara : '', gumam, dekat: sebut('zoom|mendekat|didekatkan') && !tolak('zoom|mendekat'), sub: sebut('sub ?title|subtitel|takarir') && !tolak('sub ?title|subtitel|takarir'), musik: false };
  const sisa = /\b(judul\w*|tulis\w*|teks\w*|stiker\w*|efek\w*|narator\w*|bacakan|filter\w*|detik|menit|irama|transisi|sambungan\w*|percepat|perlambat|bagian waktu|warna\w*|kuning|putih|hijau|biru|merah|logo|gaya)\b/.test(t) || /\b(?:musik|lagu|backsound)\w*\s+(?:yang\s+)?(?!pelan|latar|santai|dan|juga)\w{3,}/.test(t) && !tolak('musik|lagu|backsound') || !semua && /\b(musik|lagu|backsound)/.test(t) && !tolak('musik|lagu|backsound');
  return { atur, sisa };
}
