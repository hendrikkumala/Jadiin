// Subtitle otomatis di Edit video: menyusun tulisannya dari ucapan yang sudah didengarkan. Tanpa AI dan tanpa tampilan. Yang mendengarkan: js/subtitle.js.
//   E.ucap = { <id media>: { dari, sampai, kata: [[kata, mulai, habis]] } } waktu di filenya, bukan di garis waktu. dari & sampai = bagian yang sudah didengarkan.
//   E.sub  = { nyala, gaya, warna, besar, x, y, kata } tampilannya. nyala = false hanya menyembunyikan, ucapannya tetap ada (permintaan pemilik: bisa dinyalakan dan dimatikan).
// Karena waktunya milik filenya, subtitle ikut sendiri saat videonya dipotong, dipindah, atau dipercepat, tanpa didengarkan ulang.
import { posisi, mediaOf } from './editan.js';
import { potongTeks, jadwalKata, pecahKata } from './film.js';

export const SUB = { nyala: true, gaya: 'tebal', warna: 'kuning', besar: 1, x: 0.5, y: 0.8, kata: true };
// Semua yang berbunyi dan mungkin berisi orang bicara. Lagu tidak ikut, supaya liriknya tidak jadi subtitle. Rekaman suara didahulukan kalau bertumpuk.
const sumber = (E) => [...E.suara.map((x) => ({ x, mulai: x.mulai, lama: x.lama })), ...posisi(E).map((p) => ({ x: p.k, mulai: p.mulai, lama: p.lama })), ...E.atas.map((x) => ({ x, mulai: x.mulai, lama: x.lama }))].filter((s) => s.x.keras > 0 && mediaOf(E, s.x)?.bunyi).map((s) => ({ ...s, m: mediaOf(E, s.x), a: s.x.dari, z: s.x.dari + s.lama * (s.x.laju || 1) }));
// Bagian file yang dipakai tapi belum didengarkan: [{ m, dari, sampai }]. File yang tidak panjang didengarkan utuh, supaya memanjangkannya nanti tidak perlu mengirim lagi.
export function belumDidengar(E) {
  const l = new Map(); for (const s of sumber(E)) { const u = E.ucap?.[s.m.id]; if (u && u.dari <= s.a + 0.3 && u.sampai >= s.z - 0.3) continue; const y = l.get(s.m.id) || { m: s.m, dari: s.a, sampai: s.z }; y.dari = Math.min(y.dari, s.a, u?.dari ?? Infinity); y.sampai = Math.max(y.sampai, s.z, u?.sampai ?? 0); l.set(s.m.id, y); }
  return [...l.values()].map((y) => (y.m.detik <= 300 ? { m: y.m, dari: 0, sampai: y.m.detik } : { m: y.m, dari: Math.max(0, y.dari - 5), sampai: Math.min(y.m.detik, y.sampai + 5) }));
}
const SELESAI = /[.!?…]["”']?$/;
// Kalimat di garis waktu: [{ dari, sampai, teks, media, a, b, kata: [{ teks, dari, sampai }] }]. a..b = nomor katanya di E.ucap.
export function kalimatSub(E) {
  const hasil = [], penuh = E.teks.filter((x) => x.waktu).map((x) => [x.mulai, x.mulai + x.lama]); // kalimat narator yang sudah ditulis di layar tidak diulang
  // Potongan yang bersebelahan dari file yang sama dibaca sebagai satu rangkaian, jadi kalimat yang jedanya dibuang tetap satu kalimat.
  const rangkai = []; for (const s of sumber(E)) { const r = rangkai.at(-1), y = r?.at(-1); if (y && y.m === s.m && Math.abs(y.mulai + y.lama - s.mulai) < 0.01 && s.a >= y.z - 0.01) r.push(s); else rangkai.push([s]); }
  for (const r of rangkai) {
    const u = E.ucap?.[r[0].m.id]?.kata; if (!u?.length) continue; let l = null; const baru = [];
    for (const s of r) { const laju = s.x.laju || 1; u.forEach(([teks, p, q], i) => { const tengah = (p + q) / 2; if (tengah < s.a || tengah > s.z || l && i <= l.b) return; const k = { teks, dari: s.mulai + Math.max(0, p - s.a) / laju, sampai: s.mulai + Math.min(s.lama, (q - s.a) / laju) }; if (!l || l.b !== i - 1 || k.dari - l.sampai > 1.1 || SELESAI.test(l.kata.at(-1).teks) || l.kata.length >= 24) { l = { media: s.m.id, a: i, b: i, dari: k.dari, sampai: k.sampai, kata: [] }; baru.push(l); } l.kata.push(k); l.b = i; l.sampai = k.sampai; }); }
    baru.forEach((y) => { if (!penuh.some(([p, q]) => Math.min(q, y.sampai) - Math.max(p, y.dari) > 0.2)) hasil.push({ ...y, teks: y.kata.map((k) => k.teks).join(' ') }); }); baru.forEach((y) => penuh.push([y.dari, y.sampai]));
  }
  return hasil.sort((p, q) => p.dari - q.dari);
}
// Potongan yang tampil bergantian: [{ kata, dari, sampai, no }]. no = nomor kalimatnya.
export function potonganSub(E) {
  const l = kalimatSub(E).flatMap((y, no) => potongTeks(y.kata).map((kata) => ({ kata, dari: kata[0].dari, sampai: kata.at(-1).sampai, no })));
  l.forEach((x, i) => { const n = l[i + 1]; x.sampai = n && n.dari - x.sampai < 0.6 ? Math.max(x.dari + 0.05, n.dari) : x.sampai + 0.3; }); return l;
}
// Memperbaiki satu kalimat. Waktunya tetap, hanya katanya yang berganti; kosong = kalimatnya tidak ditampilkan.
export function ubahKalimat(E, y, teks) {
  const u = E.ucap[y.media], lama = u.kata.slice(y.a, y.b + 1), dari = lama[0][1], sampai = lama.at(-1)[2], baru = teks.trim() ? pecahKata(teks) : [], kata = baru.length === lama.length ? baru.map((t, i) => [t, lama[i][1], lama[i][2]]) : baru.length ? jadwalKata(teks, null, { dari, sampai }).map((k) => [k.teks, Math.round(k.dari * 1000) / 1000, Math.round(k.sampai * 1000) / 1000]) : [];
  E.ucap = { ...E.ucap, [y.media]: { ...u, kata: [...u.kata.slice(0, y.a), ...kata, ...u.kata.slice(y.b + 1)] } };
}
// Dihitung ulang hanya kalau isinya berubah, karena dipanggil tiap bingkai.
const ingat = new WeakMap();
export function subKini(E) {
  if (!E.ucap || !E.sub) return []; const kunci = JSON.stringify([E.utama.map((k) => [k.media, k.dari, k.sampai, k.laju, k.keras > 0]), E.suara.map((x) => [x.media, x.mulai, x.lama, x.dari, x.keras > 0]), E.atas.map((x) => [x.media, x.mulai, x.lama, x.dari, x.laju, x.keras > 0]), E.teks.map((x) => (x.waktu ? [x.mulai, x.lama] : 0))]), y = ingat.get(E); if (y && y.ucap === E.ucap && y.kunci === kunci) return y.l;
  const l = potonganSub(E); ingat.set(E, { ucap: E.ucap, kunci, l }); return l;
}
// Kalimat yang diucapkan di satu file, dengan detik di filenya: [{ dari, sampai, teks }].
export function ucapanFile(E, id) {
  const hasil = []; let l = null; for (const [teks, a, z] of E.ucap?.[id]?.kata || []) { if (!l || a - l.sampai > 1.1 || SELESAI.test(l.teks) || l.n >= 24) { l = { dari: a, sampai: z, teks, n: 1 }; hasil.push(l); } else { l.teks += ` ${teks}`; l.sampai = z; l.n++; } } return hasil;
}
