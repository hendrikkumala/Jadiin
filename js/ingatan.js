// Ingatan proyek yang tidak butuh AI, jadi gratis: catatan video dari template, selera pengguna yang berulang, dan obrolan lama yang nyambung. (Permintaan pemilik, 2 Januari 2027)
// p.buku.selera = [{ t, ep, teks, tolak }] permintaan perbaikan pengguna; yang berulang ditawarkan jadi aturan lewat p.buku.usul (selera: true).
import { buku, jejak, aturanTeks, serap, sidikNaskah, kata, nyambung, kutip } from './buku.js';
import { buatId } from './simpan.js';
import { prewed, aksi } from './zaman.js';
import { iklan, suasanaOf } from './iklan.js';
import { edukasi } from './edukasi.js';
import { ulasan, namaUlas } from './ulas.js';
import { tanpaIde, namaMomen } from './momen.js';

const rapi = (t) => String(t ?? '').trim().replace(/\s+/g, ' '), potong = (t, n) => { const x = rapi(t); return x.length <= n ? x : `${x.slice(0, n).replace(/\s+\S*$/, '')} ...`; }, titik = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

// ---------- Video dari template ----------
// Isinya diambil dari naskah dan formulirnya sendiri, jadi tidak mungkin mengarang.
function pokok(e) {
  const c = e.cerita, s = c.salam || {};
  if (prewed(e)) return [`${aksi(e) ? 'Prewedding laga' : 'Prewedding'}: ${e.pw.zaman.map((z) => `${z.tempat} ${z.tahun}`).join(', ')}`, `Pertemuannya: ${c.adegan.filter((a) => a.babak === 'temu').map((a) => potong(a.gambar, 70)).join('; ')}`];
  if (iklan(e)) return [`Iklan ${e.iklan.nama}, suasana ${suasanaOf(e.iklan.suasana)[1]}: ${c.judul}`, s.kecil && `Slogan: ${s.kecil}`];
  if (edukasi(e)) return [`Topik ${e.edu.topik}: ${c.judul}`, s.poin?.filter(Boolean).length && `Yang diajarkan: ${s.poin.filter(Boolean).join('; ')}`];
  if (ulasan(e)) return [`${namaUlas(e.ulas)}: ${c.judul}`, s.besar && `Putusan: ${[s.besar, s.kecil].filter(Boolean).join('. ')}`];
  const n = namaMomen(e.momen), u = e.momen.untuk;
  return [`${n}${u && !n.includes(u) ? ` untuk ${u}` : ''}: ${c.judul}`, s.besar && `Ucapannya: ${s.besar}`];
}
export function ringkasTemplat(e) {
  const kepala = pokok(e).filter(Boolean).map((x) => titik(potong(x, 190))).join(' '), isi = prewed(e) ? '' : potong(e.cerita.adegan.map((a) => a.narasi).filter(Boolean).join(' '), Math.max(0, 360 - kepala.length));
  return isi.length > 40 ? `${kepala} Isinya: ${isi}` : kepala;
}
// Semua episode yang sudah disetujui tapi belum tercatat, termasuk yang dibuat sebelum ada ingatan ini. Yang ditulis tangan pengguna tidak ditimpa.
export function catatTemplat(p) {
  const b = buku(p); let n = 0;
  for (const e of p.episode) {
    if (!tanpaIde(e) || !e.setuju || !e.cerita || b.dicatat[e.id] === sidikNaskah(e)) continue;
    if (!b.ingatan[e.id]?.tangan) { b.ingatan[e.id] = { teks: ringkasTemplat(e), akibat: '' }; jejak(p, `Dicatat otomatis: ${potong(b.ingatan[e.id].teks, 120)}`); }
    b.dicatat[e.id] = sidikNaskah(e); n++;
  }
  return n;
}
// Dipanggil sebelum Penulis bekerja dan saat Buku dibuka, supaya tidak ada yang tertinggal.
export const siapkanIngatan = (p) => { const a = serap(p), b = catatTemplat(p); return a + b > 0; };
// Untuk Penulis template. Versi pertama tanpa aturan = kosong, jadi perintahnya sama seperti sebelum ada ingatan.
export function ingatProyek(p, e) {
  if (!p?.buku) return '';
  const n = p.episode.indexOf(e), b = p.buku, lalu = p.episode.slice(0, n < 0 ? undefined : n).map((x, i) => [i + 1, b.ingatan?.[x.id]]).filter(([, x]) => x).slice(-6), aturan = aturanTeks(p), catatan = (b.catatan || []).slice(-8);
  return [aturan && `${aturan}\nAturan itu hanya soal selera. Larangan lain di perintah ini, misalnya larangan mengarang fakta, tetap berlaku.`,
    lalu.length ? `Yang SUDAH PERNAH dibuat di proyek ini. Yang sekarang harus terasa baru: kejadian, tempat, dan kalimat pembukanya jangan diulang. Nama, data, dan fakta dari pengguna tetap sama: ${kutip(lalu.map(([i, x]) => `${i}. ${x.teks}`).join('\n'))}` : '',
    catatan.length ? `Catatan pengguna, pakai kalau cocok: ${kutip(catatan.map((x) => `- ${x.teks}`).join('\n'))}` : ''].filter(Boolean).join('\n');
}

// ---------- Selera ----------
// Kata yang tidak menunjukkan selera. Menambah kata: tambahkan contohnya di tes/t51.js.
const UMUM = new Set('adegan adegannya cerita ceritanya kalimat kalimatnya narasi narasinya narator episode bagian gambar gambarnya naskah naskahnya video videonya tokoh tokohnya lebih jangan tanpa kurang kurangi terlalu hindari selalu harus pakai buat bikin jadi jadikan tolong yang dengan untuk supaya agar lagi saja juga sudah masih akan bisa tidak enggak nggak dong banget sekali sedikit semua ganti ubah tambah tambahkan hilangkan hapus lalu terus kalau karena pada dalam dari seperti sangat coba mohon awal akhir pertama terakhir kata ini itu ada biar sama'.split(' '));
const arah = (t) => (/\b(jangan|tanpa|terlalu|(di)?(kurangi|hindari|hilangkan|hapus)|(tidak|gak|nggak|enggak) (usah|perlu|mau|suka))\b/i.test(t) ? 'tanpa' : 'mau');
const inti = (p, t) => { const nama = new Set(p.tokoh.flatMap((k) => k.nama.toLowerCase().split(/\s+/))); return new Set([...kata(t)].map((w) => w.replace(/nya$/, '')).filter((w) => w.length > 3 && !UMUM.has(w) && !nama.has(w) && !/^\d+$/.test(w))); };
const mirip = (p, a, b) => arah(a) === arah(b) && nyambung(inti(p, a), inti(p, b)) > 0;
const aturanJelas = (t) => /^(jangan|selalu|harus|tanpa|lebih)\b/i.test(t); // kalimat yang paling enak jadi aturan
const bersihkan = (x) => rapi(x.replace(/^\s*(di )?adegan \d+\s*:?\s*/i, '').replace(/^\s*(dan|lalu|terus|tolong|coba|mohon|eh|bro)\s+/i, '').replace(/(\s+(lagi|ya|yah|dong|deh|nih|bro))+\s*$/i, ''));
// Permintaan perbaikan dari pengguna sendiri (bukan dari Pemeriksa). Kalau selera yang sama sudah pernah diminta, ditawarkan jadi aturan.
export function catatSelera(p, e, catatan) {
  const b = buku(p), t = Date.now(), klausa = rapi(catatan).split(/[.;!\n]+|,\s+|\s+dan\s+/).map(bersihkan).filter((x) => x.length > 3 && x.length <= 90 && inti(p, x).size);
  let tawar = '';
  for (const x of klausa.slice(0, 6)) {
    const dulu = b.selera.filter((y) => mirip(p, y.teks, x)), tolak = dulu.some((y) => y.tolak);
    if (dulu.length && !tolak && !b.aturan.some((y) => mirip(p, y.teks, x)) && !b.usul.some((y) => y.jenis === 'aturan' && mirip(p, y.teks, x))) { const pendek = [x, ...dulu.map((y) => y.teks)].sort((m, n) => aturanJelas(n) - aturanJelas(m) || m.length - n.length)[0]; tawar = pendek.charAt(0).toUpperCase() + pendek.slice(1); b.usul.push({ id: buatId(), jenis: 'aturan', ep: e.id, teks: tawar, selera: true }); }
  }
  b.selera = [...b.selera, ...klausa.slice(0, 6).map((teks) => ({ t, ep: e.id, teks, ...(b.selera.some((y) => y.tolak && mirip(p, y.teks, teks)) && { tolak: true }) }))].slice(-30);
  return tawar;
}
export const tawaranSelera = (p) => p.buku?.usul?.find((u) => u.jenis === 'aturan' && u.selera) || null;
export function tolakSelera(p, u) { const b = buku(p); b.usul = b.usul.filter((x) => x.id !== u.id); b.selera.forEach((y) => { if (mirip(p, y.teks, u.teks)) y.tolak = true; }); }

// ---------- Obrolan ----------
const baris = (x, n) => `${x.dari === 'kamu' ? 'Pengguna' : 'Produser'}: ${rapi(x.teks).replace(/<<<|>>>/g, '').slice(0, n)}${[...(x.perintah || []).filter((c) => c.sudah).map((c) => `Dijalankan pengguna: ${c.judul}. ${c.teks}`), ...(x.catat || []).filter((c) => c.sudah).map((c) => `Disimpan di buku: ${c.teks || c.ket}`)].map((t) => ` [${rapi(t).slice(0, 160)}]`).join('')}`;
// Delapan pesan terakhir utuh, ditambah paling banyak empat pesan lama yang kata-katanya nyambung dengan pertanyaannya.
export function obrolanUntukAi(chat, q) {
  const cari = kata(q), lama = chat.slice(0, -8).map((x, i) => [x, nyambung(kata(`${x.teks} ${(x.perintah || []).map((c) => c.judul).join(' ')}`), cari), i]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 4).sort((a, b) => a[2] - b[2]).map(([x]) => baris(x, 300));
  return { lama: lama.join('\n'), baru: chat.slice(-8).map((x) => baris(x, 600)).join('\n') };
}
