// Lapor masalah: pengguna menulis apa yang terjadi, app menambahkan keterangan perangkat dan pesan kesalahan terakhir, lalu dikirim
// lewat WhatsApp atau email milik pengguna sendiri. Tidak ada server. Semua yang dikirim diperlihatkan dulu.
// Tidak pernah ikut: kunci API, cerita, naskah, gambar, foto, dan video.
import { ambil, tim } from './simpan.js';
import { prewed, nyata, aksi, komposisi } from './zaman.js';
import { NAMA, tahapKini, tahapnya } from './langkah.js';
import { diApk, versiIni, salin, sesi } from './perangkat.js';
import { el, alat, tombol, tumbuh } from './ui.js';

// Kontak khusus Jadiin, terlihat oleh semua pengguna. wa = nomor dengan kode negara tanpa tanda tambah, contoh 6281234567890. Kosong = laporannya disalin.
export const KONTAK = { wa: '', email: 'admin.app898@gmail.com' };

// ---------- Catatan kesalahan terakhir ----------
const SIMPAN = 'jadiin.galat', DARI = 'jadiin.lapor.dari', MAKS = 5;
// Kunci, isi file, dan deretan huruf panjang dibuang, di mana pun letaknya.
export const sensor = (t) => String(t ?? '').replace(/\b(?:data|blob):[^\s"')]+/gi, '[file]').replace(/\bbearer\s+\S+/gi, '[kunci]').replace(/\b(?:sk|pk|rk|gsk|AIza|AQ)[-_.]?[A-Za-z0-9][\w.-]{12,}/g, '[kunci]').replace(/([?&](?:key|token|code|state)=)[^&\s]+/gi, '$1[kunci]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/[A-Za-z0-9+/_=-]{48,}/g, '[kode]').replace(/\s+/g, ' ').trim().slice(0, 220);
export const galatTerakhir = () => { try { const l = JSON.parse(localStorage.getItem(SIMPAN)); return Array.isArray(l) ? l.filter((x) => x && typeof x.teks === 'string').slice(-MAKS) : []; } catch { return []; } };
// x = pesan yang dilihat pengguna, atau Error yang tidak terduga (nama berkas dan barisnya ikut dicatat).
export function catatGalat(x) {
  if (!x || x.name === 'AbortError' || x.kind === 'stop') return;
  const letak = x instanceof Error && !x.kind ? /(js\/[\w-]+\.js:\d+)/.exec(x.stack || '')?.[1] : '', teks = sensor(x instanceof Error && !x.kind ? `${x.name}: ${x.message}${letak ? ` (${letak})` : ''}` : x.message || x);
  const l = galatTerakhir(); if (!teks || /ResizeObserver/.test(teks)) return;
  const sama = l.findIndex((y) => y.teks === teks); if (sama >= 0) l.splice(sama, 1);
  try { localStorage.setItem(SIMPAN, JSON.stringify([...l, { kapan: Date.now(), di: tempatnya(location.hash), teks }].slice(-MAKS))); } catch {}
}
addEventListener('error', (x) => catatGalat(x.error || x.message));
addEventListener('unhandledrejection', (x) => catatGalat(x.reason));
// Kesalahan yang tidak terduga di app selalu lewat console.warn(x), sedangkan pengguna hanya melihat "Ada yang salah". Sebab aslinya dicatat dari sini.
const warn = console.warn; console.warn = (...l) => { l.forEach((x) => { if (x instanceof Error) catatGalat(x); }); warn.apply(console, l); };

// ---------- Keterangan ----------
const LAYAR = { '': 'Halaman depan', p: 'Halaman proyek', proyek: 'Daftar proyek', tim: 'Tim & provider', tanya: 'Produser', panduan: 'Panduan', sambung: 'Menyambungkan AI', contoh: 'Contoh hasil', prewed: 'Formulir Prewedding', momen: 'Formulir Ucapan & momen', iklan: 'Formulir Iklan produk', edukasi: 'Formulir Edukasi & sejarah', ulas: 'Formulir Review & banding', edit: 'Edit video', naskah: 'Naskah sendiri', ppt: 'Presentasi', privasi: 'Privasi', aturan: 'Aturan pakai', lapor: 'Lapor masalah' };
const jenisnya = (p, e) => (prewed(e) ? `Prewedding ${aksi(e) ? 'Aksi romantis' : nyata(p) ? 'Film realistis' : 'Kartun'}${komposisi(e) ? ', Komposisi film' : ''}` : e.iklan ? 'Iklan produk' : e.edu ? 'Edukasi & sejarah' : e.ulas ? 'Review & banding' : e.momen ? p.templat === 'prewedding' ? 'Prewedding, kisah sendiri' : 'Ucapan & momen' : 'Cerita');
// Hanya jenis video dan tahapnya. Judul dan nama tokoh tidak disebut.
export function tempatnya(hash) {
  const [, l = '', id, eid] = String(hash).split('/'), p = l === 'p' && ambil(id), e = p && p.episode.find((x) => x.id === eid);
  return e ? `${jenisnya(p, e)}, tahap ${tahapnya(e).find(([i]) => i === tahapKini(e))?.[1] || NAMA[tahapKini(e)]}` : LAYAR[l] || LAYAR[''];
}
const jam = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function perangkat() {
  const u = navigator.userAgentData, ua = navigator.userAgent, h = await u?.getHighEntropyValues?.(['model', 'platformVersion']).catch(() => null);
  const an = /Android ([\d.]+)(?:; ([^;)]+?))?(?: Build\/[^;)]*)?[;)]/.exec(ua), ios = /(iPhone|iPad).*? OS (\d+)_(\d+)/.exec(ua), versi = Number.parseInt(h?.platformVersion, 10);
  const model = h?.model || (an?.[2] && an[2] !== 'K' && an[2] !== 'wv' ? an[2] : ios?.[1] || ''), sistem = an ? `Android ${h?.platform === 'Android' && versi ? versi : an[1]}` : ios ? `iOS ${ios[2]}.${ios[3]}` : /Windows/.test(ua) ? `Windows ${versi >= 13 ? 11 : 10}` : /Mac/.test(ua) ? 'Mac' : /Linux|CrOS/.test(ua) ? 'Linux' : 'tidak dikenal';
  const di = [[/Instagram/, 'browser di dalam Instagram'], [/FBAN|FBAV/, 'browser di dalam Facebook'], [/TikTok|musical_ly|BytedanceWebview/i, 'browser di dalam TikTok'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'], [/EdgA?\/(\d+)/, 'Edge'], [/OPR\/(\d+)/, 'Opera'], [/Firefox\/(\d+)/, 'Firefox'], [/CriOS\/(\d+)/, 'Chrome'], [/Chrome\/(\d+)/, diApk ? 'WebView' : 'Chrome'], [/Version\/(\d+).*Safari/, 'Safari']].find(([p]) => p.test(ua)), no = di?.[0].exec(ua)?.[1];
  return [model, sistem, di ? `${di[1]}${no ? ` ${no}` : ''}` : '', `layar ${innerWidth}x${innerHeight}`].filter(Boolean).join(', ');
}
async function versinya() {
  if (diApk) { const v = await versiIni().catch(() => null); return `Aplikasi Android ${v?.nama || ''}`.trim(); }
  const t = Date.parse(document.lastModified); // GitHub Pages memberi waktu terbitnya
  return `Web${Number.isFinite(t) ? `, terbitan ${jam(t)}` : ''}`;
}
async function kemampuan() {
  const s = await navigator.storage?.estimate?.().catch(() => null), sisa = s?.quota ? Math.max(0, s.quota - (s.usage || 0)) / 1e9 : 0;
  return [`Pembuat video: ${typeof VideoEncoder === 'undefined' ? 'tidak ada di browser ini' : 'ada'}`, sisa ? `sisa penyimpanan ${sisa < 10 ? sisa.toFixed(1).replace('.', ',') : Math.round(sisa)} GB` : '', navigator.onLine ? '' : 'sedang tidak ada internet'].filter(Boolean).join(', ');
}
function timnya() {
  const t = tim(), n = (k) => t.pilih[k]?.nama || '-';
  return `${t.paket ? `paket ${t.paket.replace(/^./, (x) => x.toUpperCase())}` : 'Atur sendiri'}. Penulis ${n('penulis')}, Pelukis ${n('pelukis')}, Narator ${n('narator')}, Video ${n('video')}, Produser ${n('produser')}`;
}
// Keterangan yang ikut dikirim, persis seperti yang diperlihatkan.
export async function keterangan(dari = '') {
  const [v, h, k] = await Promise.all([versinya(), perangkat(), kemampuan()]), g = galatTerakhir();
  return [`Di: ${tempatnya(dari)}`, `Versi: ${v}`, `Perangkat: ${h}`, k, `Tim: ${timnya()}`, ...(g.length ? ['Pesan kesalahan terakhir:', ...[...g].reverse().map((x) => `- ${jam(x.kapan)}, ${x.di}: ${x.teks}`)] : ['Tidak ada pesan kesalahan yang tercatat.'])].map((x) => x.slice(0, 420)).join('\n');
}
export const susunLaporan = (cerita, ket) => `LAPORAN JADIIN\n\nYang terjadi: ${cerita.trim().slice(0, 1000)}${ket ? `\n\n${ket}` : ''}`;

// ---------- Layarnya ----------
export const catatDariLapor = (hash) => { try { sesi.setItem(DARI, hash); } catch {} };
export const tautanLapor = (teks = 'Lapor masalah', kelas = 'tautan') => el('a', { class: kelas, href: '#/lapor' }, teks);
let tulisan = '', ikut = true;
export function layarLapor(layar) {
  document.title = 'Lapor masalah - Jadiin';
  const dari = sesi.getItem(DARI) || '', pesan = el('p', { role: 'status', class: 'salah' }), isi = el('pre', { class: 'isilaporan', tabindex: '0', 'aria-label': 'Keterangan yang ikut dikirim' }, 'Mengumpulkan keterangannya.');
  let ket = '';
  const teks = () => susunLaporan(cerita.value, ikut ? ket : ''), kosong = () => { if (cerita.value.trim().length >= 5) return false; kabar('Tulis dulu apa yang terjadi.', true); cerita.focus(); return true; };
  const kabar = (t, salah = false) => { pesan.className = salah ? 'salah' : 'k0'; pesan.textContent = t; };
  const cerita = el('textarea', { id: 'lp-cerita', rows: 4, maxlength: 1000, value: tulisan, placeholder: 'Videonya berhenti di tengah waktu dibuat. Sudah kucoba dua kali.', oninput: () => { tulisan = cerita.value; kabar(''); tumbuh(cerita); pasangTautan(); } });
  const wa = el('a', { class: 'utama', id: 'lp-wa', target: '_blank', rel: 'noopener' }, 'Kirim lewat WhatsApp'), surat = el('a', { class: KONTAK.wa ? 'biasa' : 'utama', id: 'lp-email', target: '_blank', rel: 'noopener' }, 'Kirim lewat email');
  function pasangTautan() { wa.href = `https://wa.me/${KONTAK.wa}?text=${encodeURIComponent(teks())}`; surat.href = `mailto:${KONTAK.email}?subject=${encodeURIComponent('Laporan Jadiin')}&body=${encodeURIComponent(teks())}`; }
  wa.onclick = (x) => { if (kosong()) { x.preventDefault(); return; } pasangTautan(); kabar('Laporannya sudah terisi di WhatsApp. Lampirkan foto layarnya kalau ada, lalu ketuk kirim.'); };
  surat.onclick = (x) => { if (kosong()) { x.preventDefault(); return; } pasangTautan(); kabar('Laporannya sudah terisi di emailmu. Lampirkan foto layarnya kalau ada, lalu kirim.'); };
  const salinkan = async () => { if (kosong()) return; try { await salin(teks()); kabar('Laporannya tersalin. Tempel di chat, lalu kirim.'); } catch { kabar('Belum bisa disalin. Blok tulisan di bawah, lalu salin sendiri.', true); } };
  const ada = KONTAK.wa || KONTAK.email, pilih = el('input', { type: 'checkbox', id: 'lp-ikut', checked: ikut, onchange: () => { ikut = pilih.checked; isi.hidden = !ikut; pasangTautan(); } });
  isi.hidden = !ikut;
  layar.replaceChildren(el('section', { class: 'lapor adabilah' },
    el('header', {}, alat('amplop'), el('div', {}, el('a', { class: 'balik', href: dari || '#/' }, 'Kembali'), el('h1', {}, 'Lapor masalah'), el('p', {}, 'Ada yang macet, rusak, atau membingungkan? Ceritakan singkat saja.'))),
    el('div', { class: 'isilapor' },
      el('div', {}, el('label', { for: 'lp-cerita' }, 'Apa yang terjadi?'), cerita, el('p', { class: 'petunjuk' }, 'Sebut apa yang kamu ketuk terakhir, dan apa yang seharusnya terjadi.')),
      el('div', {}, el('label', { class: 'saklar' }, pilih, el('span', {}), el('span', { class: 'ket' }, 'Sertakan keterangan ini supaya cepat ditemukan')), isi, el('p', { class: 'petunjuk' }, 'Hanya yang tertulis di atas yang dikirim. Kunci API, cerita, gambar, foto, dan videomu tidak ikut.'))),
    el('div', { class: 'bilah' }, el('div', {}, pesan), el('div', { class: 'aksi' }, KONTAK.wa ? wa : null, KONTAK.email ? surat : null, tombol(ada ? 'Salin laporannya' : 'Salin laporan', salinkan, ada ? 'biasa' : 'utama', { id: 'lp-salin' })))));
  tumbuh(cerita); pasangTautan();
  keterangan(dari).then((t) => { ket = t; isi.textContent = t; pasangTautan(); }).catch(() => { isi.textContent = 'Keterangannya gagal dikumpulkan. Laporanmu tetap bisa dikirim.'; });
}
