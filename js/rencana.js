// Rencana konten: tujuh ide episode sekaligus, untuk seminggu.
//   p.rencana = [{ id, judul, cerita, kejutan, ep }], ep = id episode yang dibuat dari ide itu.
import { tanya } from './otak.js';
import { simpan, ambil, buatId, episodeBaru, tim } from './simpan.js';
import { serial, tokohTetap, DASAR, kutip } from './penulis.js';
import { jenisCerita } from './jeniscerita.js';
import { tersambung } from './provider.js';
import { sambungDulu } from './sambung.js';
import { status, nomor, judulEp } from './status.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

export const JUMLAH = 7;
const S = { type: 'string' }, SKEMA = { type: 'object', properties: { serial: S, ide: { type: 'array', items: { type: 'object', properties: { judul: S, cerita: S, kejutan: S }, required: ['judul', 'cerita', 'kejutan'], additionalProperties: false } } }, required: ['serial', 'ide'], additionalProperties: false };
const teks = (v) => String(v ?? '').trim(), sama = (a, b) => a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() === b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export async function tulisRencana(p, n, topik, opt) {
  const [, label, arah] = jenisCerita(p), e = episodeBaru(), tetap = tokohTetap(p, {}), seri = serial({ ...p, episode: [...p.episode, e] }, e), lama = [...p.episode.map((x) => judulEp(p, x)), ...(p.rencana || []).filter((r) => !p.episode.some((x) => x.id === r.ep)).map((r) => r.judul)];
  const out = await tanya(`Kamu PERENCANA KONTEN untuk serial video pendek (TikTok, Reels, Shorts). Susun TEPAT ${n} ide episode baru${n === JUMLAH ? ' untuk satu minggu, satu episode per hari' : ''}.
${topik ? `Topik atau idenya dari pengguna: ${kutip(topik)}` : p.episode.length ? 'Topiknya melanjutkan serial ini.' : 'Pengguna belum punya topik. Pilih satu dunia cerita yang segar.'}
Jenis: ${label} (${arah}). Lama tiap video: ${p.durasi} detik, jadi satu kejadian saja per episode.
${seri}
${tetap.length ? 'Pakai tokoh tetapnya.' : 'Ini serial baru: tentukan 1 atau 2 tokoh utama yang gampang diingat, lalu pakai tokoh yang SAMA, dengan nama yang sama, di semua episode. Sebut siapa mereka di "cerita" episode pertama.'}
${lama.length ? `Jangan mengulang ini: ${kutip(lama.join('; '))}.` : ''}
- Tiap episode bisa ditonton sendiri. Bedakan tempat, masalah, dan cara selesainya; jangan ada dua yang mirip.
- Episode pertama yang paling mengundang orang baru.
"serial": nama serialnya, 2 sampai 4 kata, tanpa kata "serial".
Isi tiap ide: "judul" (maks 7 kata), "cerita" (1–2 kalimat: siapa, mau apa, apa halangannya), "kejutan" (1 kalimat: hal di akhir yang bikin orang menonton lagi).
${DASAR}`, SKEMA, { ...opt, suhu: 1, pikir: 'mati' });
  const l = [];
  for (const x of out.ide || []) { const r = { id: buatId(), judul: teks(x.judul).slice(0, 120), cerita: teks(x.cerita).slice(0, 600), kejutan: teks(x.kejutan).slice(0, 400) }; if (r.judul && r.cerita && ![...lama, ...l.map((y) => y.judul)].some((j) => sama(j, r.judul))) l.push(r); }
  if (!l.length) throw Object.assign(new Error('Rencananya kosong. Coba lagi.'), { kind: 'rusak' });
  return { serial: teks(out.serial).slice(0, 60), ide: l.slice(0, n) };
}

// ---------- Layar ----------
let app = null; // { gambarUlang, mulai(p, ide) -> pesan kalau gagal, siapa() }
export const pasangRencana = (x) => { app = x; };
const kerja = new Map(), galat = new Map(), ingat = new Map(); // id proyek -> { ctl, satu } / pesan / topik yang ditulis
export const sibukRencana = (p) => kerja.has(p.id);
const segar = (p) => { if (location.hash === `#/p/${p.id}`) { const y = scrollY; app.gambarUlang(); scrollTo(0, y); } };
// satu = id ide yang diganti; kosong = tujuh ide baru.
export async function susunRencana(p, topik = '', satu = '') {
  if (kerja.has(p.id)) return;
  if (topik) ingat.set(p.id, topik);
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: `#/p/${p.id}` }); return; }
  const ctl = new AbortController(), k = { ctl, satu, teks: satu ? 'Mencari ide pengganti' : 'Penulis menyusun tujuh ide episode' };
  kerja.set(p.id, k); galat.delete(p.id); segar(p);
  const kabar = (t) => { k.teks = t; const s = document.querySelector('.rencana .pita-kerja [role=status]'); if (s && location.hash === `#/p/${p.id}`) s.textContent = t; };
  try {
    const { ide: l, serial } = await tulisRencana(p, satu ? 1 : JUMLAH, topik, { signal: ctl.signal, kabar, tagih() {} }), kini = ambil(p.id);
    if (kini) { if (!kini.nama && !kini.episode.length) kini.nama = serial; kini.rencana = satu ? (kini.rencana || []).map((r) => (r.id === satu ? l[0] : r)) : l; if (!simpan(kini)) galat.set(p.id, 'Penyimpanan perangkat penuh, jadi rencananya belum tersimpan.'); }
  } catch (x) { if (x.kind !== 'stop') galat.set(p.id, x.kind ? x.message : 'Ada yang salah. Coba lagi.'); if (!x.kind) console.warn(x); }
  kerja.delete(p.id); segar(p);
}
export function kotakRencana(p) {
  const k = kerja.get(p.id), l = p.rencana || [], pesan = el('p', { role: 'alert', class: 'salah' }, galat.get(p.id) || ''), topik = el('textarea', { id: 'topik', rows: 2, maxlength: 1000, value: ingat.get(p.id) || '', placeholder: 'Minggu ini tentang persiapan lomba 17 Agustus', oninput: () => { ingat.set(p.id, topik.value); tumbuh(topik); } });
  const pita = (t) => el('div', { class: 'pita-kerja' }, alat('kalender'), el('p', { role: 'status' }, t), el('i', { class: 'jalan', 'aria-hidden': 'true' }), tombol('Berhenti', () => k.ctl.abort()));
  const baru = () => susunRencana(p, topik.value.trim()), isian = [el('label', { for: 'topik' }, 'Topiknya, kalau sudah ada'), topik];
  const buat = (r) => { const s = app.mulai(p, r); if (s) pesan.textContent = s; };
  if (!l.length) return el('div', { class: 'rencana kosongan' }, el('div', { class: 'judulrencana' }, alat('kalender'), el('div', {}, el('h2', {}, 'Rencana seminggu'), el('p', {}, 'Tujuh ide episode sekaligus, dengan tokoh yang sama. Pilih yang mau dibuat duluan.'))), k ? pita(k.teks) : [...isian, pesan, el('div', { class: 'aksi' }, tombol('Buat 7 ide', baru, p.episode.length ? 'biasa' : 'utama')), app.siapa()]);
  const sisa = l.filter((r) => !p.episode.some((e) => e.id === r.ep));
  return el('div', { class: 'rencana' }, el('div', { class: 'judulrencana' }, alat('kalender'), el('div', {}, el('h2', {}, 'Rencana seminggu'), el('p', {}, sisa.length === l.length ? 'Pilih yang mau dibuat duluan.' : sisa.length ? `${l.length - sisa.length} dari ${l.length} ide sudah jadi episode.` : 'Semua idenya sudah jadi episode.'))),
    el('ol', {}, l.map((r, i) => {
      const e = p.episode.find((x) => x.id === r.ep);
      return el('li', { class: e ? 'sudah' : undefined }, el('b', { class: 'hari' }, 'Hari ', el('span', {}, String(i + 1))), el('div', {}, el('h3', {}, r.judul), el('p', {}, r.cerita), r.kejutan ? el('p', { class: 'kejutan' }, r.kejutan) : null,
        e ? el('a', { class: 'tautan', href: `#/p/${p.id}/${e.id}` }, `Episode ${nomor(p, e)}: ${status(p, e)[0].toLowerCase()}`)
          : k?.satu === r.id ? pita(k.teks) : el('div', { class: 'aksi' }, tombol('Buat episode ini', () => buat(r), 'biasa', { disabled: !!k }), tombol('Ganti ide', () => susunRencana(p, '', r.id), 'tautan', { disabled: !!k, 'aria-label': `Ganti ide ${r.judul}` }))));
    })), pesan,
    k && !k.satu ? pita(k.teks) : k ? null : el('details', { class: 'lipat', open: !sisa.length }, el('summary', {}, 'Susun tujuh ide baru'), el('div', {}, isian, el('div', { class: 'aksi' }, tombol('Buat 7 ide baru', () => (sisa.length ? tanyaDulu(`Ganti rencananya? ${sisa.length} ide yang belum dibuat akan hilang. Episode yang sudah ada tidak berubah.`, 'Ganti', baru) : baru()))), app.siapa())));
}
