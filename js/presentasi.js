// Presentasi jadi editan: aturan menyusun waktu, papan isi, latar, tokoh, suara, dan subtitle dari slide. Tanpa tampilan dan tanpa AI, jadi mudah dites. (Permintaan pemilik, 3 Januari 2027)
// Hasilnya editan biasa (js/editan.js), jadi semuanya masih bisa diubah di Edit video.
// slide (kerja) = { no, pakai, judul, poin: [teks], catatan, kalimat, gambar: { berkas, rasio, utuh } | null, foto: id media slide aslinya, suara: [{ media, kata: [{ teks, dari, sampai }] }], adegan: { foto: media, video: media | '' } | null = gambar atau video yang memperagakan isinya }
// atur = { model: 'asli' | 'latar' | 'tokoh', bentuk: '' | 'datar', latar: [media] (satu, atau berganti tiap slide), tokoh: { media, buka: media klip bicara, tutup: media klip bicara } | null, musik, sub: bool, warna, gelap }
import { MAKS, mediaOf, lamaUtama, tambahUtama, tambahAtas, tambahSuara, tambahLagu, tambahTeks } from './editan.js';
import { LEBAR, bagiPoin, ukurPapan } from './papan.js';
import { buatId } from './simpan.js';
import { SUB } from './takarir.js';
import { hitungKata } from './kata.js';

export const MODEL = [['asli', 'Slide asli', 'Slide tampil apa adanya, diberi gerak dan musik'], ['latar', 'Latar baru', 'Isinya dipindah ke atas latar bergerak'], ['tokoh', 'Dibawakan tokoh', 'Ada tokoh yang menjelaskan isinya']];
export const MAKS_PAKAI = 60, JEDA_AWAL = 0.45, JEDA_AKHIR = 0.55;
const bulat = (x) => Math.round(x * 1000) / 1000, jepit = (x, a, z) => Math.min(z, Math.max(a, x)), rapi = (t) => String(t || '').replace(/\s+/g, ' ').trim(), titik = (t) => (/[.!?…:]$/.test(t) ? t : `${t}.`);
// ---------- Kalimat narator ----------
// Catatan pembicara dipakai apa adanya. Tanpa catatan, dibuat dari isi slidenya.
export const kalimatBawaan = (s) => rapi(s.catatan) || [s.judul, ...s.poin].map(rapi).filter(Boolean).map((t) => titik(t.replace(/^[-•*▪●◦–]\s*/, ''))).join(' ');
// Kalimat panjang dibagi per beberapa kalimat, karena satu permintaan suara dibatasi.
export function potongKalimat(teks, maks = 420) { const out = []; let b = ''; for (const k of rapi(teks).split(/(?<=[.!?…]["”')]*)\s+/)) { /* titik di dalam angka, misalnya 1.400, bukan akhir kalimat */ let u = k.trim(); while (u.length > maks) { let n = u.lastIndexOf(' ', maks); if (n < maks * 0.4) n = maks; if (b) { out.push(b); b = ''; } out.push(u.slice(0, n).trim()); u = u.slice(n).trim(); } if (b && b.length + u.length + 1 > maks) { out.push(b); b = u; } else b = b ? `${b} ${u}` : u; } if (b) out.push(b); return out.filter((t) => /[\p{L}\p{N}]/u.test(t)); }
// Detik untuk membaca tulisan di layar, kalau tidak ada suaranya.
export const lamaBaca = (...teks) => jepit(1.5 + teks.reduce((n, t) => n + hitungKata(t || ''), 0) * 0.36, 3.2, 16);

// ---------- Poin muncul saat dibahas ----------
const kataPenting = (t) => String(t).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]{3,}/gu)?.filter((k) => !/^(dan|yang|untuk|dari|dengan|atau|ini|itu|pada|kami|kita|anda|akan|bisa|juga|ada|tidak|lebih|the|and|for|with)$/.test(k)) || [];
// Hasil: detik tiap poin mulai dibahas, sejak suaranya mulai. Yang tidak ketemu ditaruh di antara tetangganya.
export function waktuPoin(poin, kata, lama) {
  const k = kata.map((x) => [kataPenting(x.teks)[0] || '', x.dari]), out = poin.map(() => null); let i0 = 0;
  poin.forEach((p, n) => { const mau = new Set(kataPenting(p)); if (!mau.size) return; const lebar = Math.max(6, hitungKata(p) + 4), perlu = Math.max(1, Math.ceil(Math.min(mau.size, 6) * 0.5)); let baik = -1, nilai = 0; for (let i = i0; i < k.length; i++) { if (!mau.has(k[i][0])) continue; const ada = new Set(); for (let j = i; j < Math.min(k.length, i + lebar); j++) if (mau.has(k[j][0])) ada.add(k[j][0]); if (ada.size > nilai) { nilai = ada.size; baik = i; if (ada.size === mau.size) break; } } if (baik >= 0 && nilai >= perlu) { let a = baik; while (a > i0 && a > baik - 2 && !/[.!?]$/.test(kata[a - 1].teks)) a--; out[n] = k[a][1]; i0 = baik + 1; } });
  const L = poin.map((p) => p.length + 12), tot = L.reduce((a, b) => a + b, 0); let jumlah = 0; const rata = L.map((l) => { const v = jumlah / tot; jumlah += l; return v; }); let lalu = -Infinity;
  for (let n = 0; n < out.length; n++) { if (out[n] === null || out[n] < lalu) { const b = out.slice(n + 1).find((v, j) => v !== null && v > Math.max(lalu, 0)), m = b === undefined ? poin.length : out.indexOf(b, n + 1), a = lalu === -Infinity ? rata[n] * lama * 0.9 : lalu, z = b ?? lama * 0.94; out[n] = lalu === -Infinity ? Math.min(a, z) : a + (z - a) / (m - n + 1); } lalu = out[n]; } return out.map(bulat);
}

// ---------- Menyusun editannya ----------
// Letak tiap bagian di layar, dalam bagian layar 0-1. besar = bagian lebar layar.
function tata(model, datar, sub) {
  const T = letak(model, datar, sub); T.adegan = datar ? { x: 0.5, y: sub ? 0.68 : 0.76, besar: 0.66, tinggi: 0.32 } : { x: 0.5, y: model === 'tokoh' ? 0.77 : sub ? 0.62 : 0.74, besar: 0.9, tinggi: 0.3 }; return T;
}
function letak(model, datar, sub) {
  if (model === 'tokoh') return datar ? { papan: { x: 0.36, y: 0.47, besar: 0.6, tinggi: sub ? 0.74 : 0.84 }, tokoh: { x: 0.85, y: 0.6, besar: 0.35 }, sub: 0.92 } : { papan: { x: 0.5, atas: 0.055, besar: 0.92, tinggi: sub ? 0.45 : 0.5 }, tokoh: { x: 0.5, y: 0.785, besar: 0.66 }, sub: 0.555 };
  return datar ? { papan: { x: 0.5, y: sub ? 0.45 : 0.5, besar: 0.84, tinggi: sub ? 0.74 : 0.86 }, sub: 0.92 } : { papan: { x: 0.5, y: sub ? 0.43 : 0.48, besar: 0.92, tinggi: sub ? 0.66 : 0.8 }, sub: 0.84 };
}
const GERAK_SLIDE = ['pelan', '', 'pelan', ''];
// Slide asli memenuhi layar hanya kalau bentuknya sama. Selain itu ditaruh di atas latar bergerak, supaya tidak ada pinggiran kosong.
export const slidePenuh = (rasio, datar) => Math.abs(rasio / (datar ? 16 / 9 : 9 / 16) - 1) < 0.06;
// Lama satu slide, dari suaranya atau dari banyaknya tulisan, dan papan-papan isinya.
function ukurSlide(E, s, i, n, atur) {
  const datar = atur.bentuk === 'datar', ganda = atur.model !== 'asli', suara = s.suara || [], panjang = suara.reduce((q, x) => q + mediaOf(E, x).detik, 0) + Math.max(0, suara.length - 1) * 0.12, ad = ganda && s.adegan && E.media.find((x) => x.id === s.adegan.foto) || null;
  const kelompok = ad ? kelompokkan({ ...s, gambar: null }, i, n, { bagian: 2, huruf: 130 }) : ganda ? kelompokkan(s, i, n, { bagian: atur.model === 'tokoh' && !datar ? 4 : 5, huruf: atur.model === 'tokoh' ? 210 : 300 }) : [{ poin: [] }], bisu = !suara.length;
  return { suara, panjang, ad, kelompok, bisu, lama: bisu ? kelompok.reduce((q, k) => q + (ganda ? lamaPapan(s, k) : 0), 0) || lamaBaca(s.judul, ...s.poin, s.kalimat && s.kalimat !== kalimatBawaan({ ...s, catatan: '' }) ? s.kalimat : '') : Math.max(3, panjang + JEDA_AWAL + JEDA_AKHIR) };
}
const lamaPapan = (s, k) => lamaBaca(k.judul ? s.judul : '', ...k.poin) + (k.gambar ? 0.8 : 0);
// Presentasi yang lebih dari 10 menit dibagi jadi beberapa video, selalu di antara dua slide.
export function bagiVideo(E, slides, atur) { const L = slides.filter((s) => s.pakai), out = []; let b = [], n = 0; L.forEach((s, i) => { const d = Math.min(MAKS, ukurSlide(E, s, i, L.length, atur).lama); if (b.length && (n + d > MAKS - 8 || b.length >= MAKS_PAKAI)) { out.push(b); b = []; n = 0; } b.push(s); n += d; }); if (b.length) out.push(b); return out; }
// Mengisi E dari slide. Media (latar, foto slide, suara, tokoh) sudah ada di E.media. Hasil: { lama, slide: [{ no, mulai, lama }] }.
export function susunPresentasi(E, slides, atur) {
  const datar = atur.bentuk === 'datar', L = slides.filter((s) => s.pakai), T = tata(atur.model, datar, atur.sub), hasil = [], W = datar ? 1920 : 1080, H = datar ? 1080 : 1920; E.bentuk = atur.bentuk || ''; E.utama = []; E.atas = []; E.teks = []; E.suara = []; E.lagu = []; E.efek = []; delete E.sub; E.ucap = {};
  const ganda = atur.model !== 'asli', penuh = !ganda && L.every((s) => { const m = E.media.find((x) => x.id === s.foto); return m && slidePenuh(m.w / m.h, datar); }); let t = 0;
  L.forEach((s, i) => {
    const { suara, panjang, ad, kelompok, bisu, lama } = ukurSlide(E, s, i, L.length, atur), semua = kelompok.flatMap((k) => k.poin);
    const sisa = MAKS - t; if (sisa < 1) return; const pakai = Math.min(lama, sisa), m = !penuh ? E.media.find((x) => x.id === atur.latar[i % atur.latar.length]) : E.media.find((x) => x.id === s.foto), klip = []; let n = pakai; // satu potongan foto paling lama 60 detik
    if (ad) { const v = s.adegan.video && E.media.find((x) => x.id === s.adegan.video), k = v && tambahUtama(E, v); if (k) { const laju = jepit(v.detik / pakai, 0.72, 1); Object.assign(k, { dari: 0, sampai: bulat(Math.min(v.detik, pakai * laju)), laju: bulat(laju), keras: 0, pas: 'isi' }); n -= (k.sampai - k.dari) / k.laju; klip.push(k); } if (n > 0.05) { const f = tambahUtama(E, ad); if (f) { Object.assign(f, { dari: 0, sampai: bulat(Math.min(n, ad.jenis === 'foto' ? 60 : ad.detik)), keras: 0, pas: 'isi', kamera: k ? 'pelan' : i % 2 ? 'dekat' : 'pelan', sambung: k ? 'pudar' : '' }); n -= f.sampai; klip.push(f); } } }
    while (n > 0.05) { const k = tambahUtama(E, m); if (!k) break; const q = m.jenis === 'foto' ? Math.min(n, 60) : Math.min(n, m.detik); k.dari = 0; k.sampai = bulat(q); k.keras = 0; k.kamera = penuh ? GERAK_SLIDE[i % 4] : ''; if (!penuh) k.pas = 'isi'; klip.push(k); n -= q; if (klip.length > 40) break; }
    if (klip[0] && i) klip[0].sambung = !penuh ? (atur.latar.length > 1 || ad || L[i - 1].adegan ? 'pudar' : '') : i % 3 === 2 ? 'geser' : 'pudar';
    // Suara slide ini, berurutan, dengan waktu tiap katanya.
    let a = t + JEDA_AWAL; const kata = []; for (const x of suara) { const md = mediaOf(E, x), y = tambahSuara(E, md, a); y.lama = bulat(md.detik); E.ucap[md.id] = { dari: 0, sampai: md.detik, kata: x.kata.map((k) => [k.teks, bulat(k.dari), bulat(k.sampai)]) }; x.kata.forEach((k) => kata.push({ teks: k.teks, dari: a - t + k.dari, sampai: a - t + k.sampai })); a = bulat(a + md.detik + 0.12); }
    if (ganda) {
      const P = ad ? T.adegan : T.papan, saat = bisu ? [] : waktuPoin(semua, kata, panjang).map((v) => Math.max(JEDA_AWAL, v - 0.12)); let p = 0, mulai = 0;
      kelompok.forEach((k, j) => {
        const pertama = p, habis = j === kelompok.length - 1 ? pakai : bisu ? mulai + lamaPapan(s, k) * pakai / lama : k.poin.length || kelompok[j + 1].poin.length ? Math.max(mulai + 1.2, (saat[p + k.poin.length] ?? pakai) - 0.35) : mulai + pakai / kelompok.length; p += k.poin.length; const d = bulat(Math.min(habis, pakai) - mulai); if (d < 0.5) return;
        const lokal = k.poin.map((_, q) => (bisu ? 0.55 + q * Math.min(1.15, Math.max(0.5, (d - 2) / Math.max(1, k.poin.length))) : Math.max(0.5 + q * 0.25, saat[pertama + q] - mulai))), buat = { apa: 'papan', judul: k.judul ? s.judul : '', poin: k.poin, bab: k.pembuka ? '' : k.bab, warna: atur.warna, gelap: atur.gelap !== false, datar: datar && atur.model !== 'tokoh', nomor: k.nomor === true, dari: k.dari || 0, pembuka: k.pembuka === true, waktu: lokal.map(bulat), ...(k.gambar && { gambar: k.gambar.berkas, rasio: k.gambar.rasio, utuh: k.gambar.utuh === true }) };
        const lbr = buat.datar ? LEBAR.datar : LEBAR.tegak, u = ukurPapan(buat, P.tinggi * H / (P.besar * W / lbr)); buat.besar = u.besar; const md = { ...atur.papanContoh, id: buatId(), nama: `Isi slide ${s.no}${kelompok.length > 1 ? `, bagian ${j + 1}` : ''}`, w: u.w, h: u.h, buat }; E.media.push(md); const tg = P.besar * W * u.h / u.w / H, x = tambahAtas(E, md, t + mulai); Object.assign(x, { lama: d, x: P.x, y: bulat(P.atas !== undefined ? P.atas + Math.max(tg, Math.min(P.tinggi, tg + 0.1)) / 2 : P.y), besar: P.besar, sudut: '', masuk: 'pudar', keras: 0 }); mulai = bulat(mulai + d);
      });
    } else { if (!penuh) { const md = E.media.find((x) => x.id === s.foto), r = md.h / md.w, besar = Math.min(0.94, 0.8 * H / (r * W)), x = tambahAtas(E, md, t); Object.assign(x, { lama: bulat(pakai), x: 0.5, y: datar ? (atur.sub ? 0.46 : 0.5) : 0.45, besar: bulat(besar), sudut: '', masuk: i % 2 ? 'pudar' : 'pop', keras: 0 }); }
      if (bisu && s.kalimat && s.kalimat !== kalimatBawaan({ ...s, catatan: '' })) { // slide asli tanpa suara: catatannya tampil bergantian di bawah slide
      const b = potongKalimat(s.kalimat, 70), q = (pakai - 0.5) / b.length; b.forEach((isi, j) => tambahTeks(E, bulat(t + 0.3 + j * q), isi, { lama: bulat(Math.max(0.8, q - 0.05)), y: datar ? 0.9 : 0.8, besar: 0.62, gaya: 'kotak', warna: 'putih' })); }
    }
    hasil.push({ no: s.no, mulai: t, lama: pakai, adegan: !!ad }); t = bulat(lamaUtama(E));
  });
  const habis = lamaUtama(E); if (atur.tokoh && atur.model === 'tokoh') {
    const taruh = (media, a, z, lain = {}) => { if (z - a < 0.3) return null; const md = E.media.find((m) => m.id === media), x = tambahAtas(E, md, a), r = md.h / md.w, b = Math.min(T.tokoh.besar, T.tokoh.besar * 1.064 / r), tg = b * W * r / H; Object.assign(x, { lama: bulat(z - a), x: T.tokoh.x, besar: bulat(b), y: bulat(datar ? 1 - tg / 2 - 0.01 : 0.985 - tg / 2), sudut: '', masuk: '', keras: 0, ...(atur.tokoh.hijau && { hijau: { ...atur.tokoh.hijau } }), ...lain }); return x; };
    // Klip bicara hanya di slide pertama dan terakhir. Di slide yang diperagakan, tokohnya sudah ada di gambarnya.
    const sibuk = hasil.filter((s) => s.adegan).map((s) => [s.mulai, s.mulai + s.lama]), { buka, tutup } = atur.tokoh, klip = (c, s) => { if (!c || !s || s.adegan) return; const a = bulat(s.mulai + c.mulai), z = Math.min(s.mulai + s.lama, a + mediaOf(E, { media: c.media }).detik); if (taruh(c.media, a, z)) sibuk.push([a, z]); };
    klip(buka, hasil[0]); if (hasil.length > 1) klip(tutup, hasil.at(-1)); let a = 0; for (const [b, c] of [...sibuk.sort((p, q) => p[0] - q[0]), [habis, habis]]) { taruh(atur.tokoh.media, a, b, a ? { dari: 3 } : {}); a = Math.max(a, c); } // dari 3 = sudah selesai menyapa
  }
  if (atur.musik && atur.musik !== 'tanpa') { const g = tambahLagu(E, atur.laguMedia ? { m: atur.laguMedia } : { musik: atur.musik }); g.keras = E.suara.length ? 0.4 : 0.75; }
  if (atur.sub && E.suara.length) E.sub = { ...SUB, nyala: true, gaya: 'kotak', warna: 'kuning', besar: atur.model === 'tokoh' ? 0.68 : 0.74, y: T.sub, kata: true };
  return { lama: habis, slide: hasil };
}
// Isi satu slide dibagi jadi beberapa papan. Slide pertama dan slide yang hanya berisi judul tampil sebagai pembuka yang besar.
export function kelompokkan(s, i, n, { bagian = 5, huruf = 300 } = {}) {
  const poin = s.poin.map(rapi).filter(Boolean), pendek = poin.length <= 2 && poin.join('').length < 110, bab = n > 2 && i ? `${i + 1} / ${n}` : '', g = s.gambar || null; if (!g && s.judul && (!poin.length || i === 0 && pendek)) return [{ judul: true, poin, pembuka: true, bab: '' }];
  if (!poin.length) return [{ judul: !!s.judul, poin: [], bab, gambar: g }]; const urut = poin.length > 1 && poin.every((t) => /^(\d{1,2}[.)]|langkah \d)/i.test(t)), l = bagiPoin(urut ? poin.map((t) => t.replace(/^\d{1,2}[.)]\s*/, '')) : poin, g ? Math.min(3, bagian) : bagian, g ? Math.min(170, huruf) : huruf); let dari = 0; return l.map((p, j) => { const x = { judul: true, poin: p, bab: l.length > 1 && bab ? `${bab}, bagian ${j + 1}` : bab, nomor: urut, dari, ...(j === 0 && g && { gambar: g }) }; dari += p.length; return x; });
}
// Perkiraan panjang videonya sebelum dibuat. Dengan suara: kira-kira 2,3 kata per detik.
export function kiraLama(slides, { suara, model }) { return slides.filter((s) => s.pakai).reduce((n, s, i, l) => n + (suara === 'teks' ? (model === 'asli' ? lamaBaca(s.judul, ...s.poin) : kelompokkan(s, i, l.length).reduce((a, k) => a + lamaBaca(k.judul ? s.judul : '', ...k.poin), 0)) : Math.max(3, hitungKata(s.kalimat || '') / 2.3 + JEDA_AWAL + JEDA_AKHIR)), 0); }
