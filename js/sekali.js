// Sekali jalan: semua tahap dikerjakan berurutan sampai videonya jadi, dengan batas biaya dari pengguna.
// Ia hanya memanggil pekerjaan yang sama dengan tombol tiap tahap, jadi hasilnya tersimpan per tahap dan bisa dilanjutkan kapan saja.
// e.sekali = { batas: dolar, pakai: dolar yang sudah terpakai sejak dimulai, cerita: true = tunjukkan ceritanya dulu, henti: { kenapa, teks } | null }
// Aturan pemilik (1 Januari 2027): tidak pernah melewati batas, dan selalu berhenti untuk hal yang harus diputuskan manusia.
import { ambil, simpan, tim } from './simpan.js';
import { otomatis as lukisSendiri, hargaSatu, fotoTokoh } from './pelukis.js';
import { otomatis as bacaSendiri, mesinProyek } from './narator.js';
import { modeGerak, adeganVideo, perluRencana, sudahDipilih, bibirBasi, caraVideo } from './gerak.js';
import { hargaKlip, adaTugas } from './video.js';
import { semuaTemuan, perluDilihat } from './pemeriksa.js';
import { perluSuara, adaContoh, buatContoh, suaraDisetujui } from './kartusuara.js';
import { bersuara } from './status.js';
import { bacakan, rakit, pakaiGratis, siapkanFilm, videoJadi } from './studio.js';
import { susun, jadikan, videoAi } from './klip.js';
import { bilahGratis } from './gratis.js';
import { asli } from './wajah.js';
import { tanpaIde } from './momen.js';
import { edukasi, perluFakta, penutupPerlu } from './edukasi.js';
import { ulasan, raguUlas } from './ulas.js';
import { suaraBeres, setujuiKarakter } from './langkah.js';
import { bisaBuat } from './film.js';
import { kiraVideo, hargaBicara } from './tim.js';
import { akun, tersambung, uang } from './provider.js';
import { layarNyala } from './perangkat.js';
import { bukaTugas } from './tim.js';
import { el, tombol } from './ui.js';

let app = null; // { mintaIde, mintaCerita, gambarkan, sahkan, segar, galat, bekerja, batalkan }
export const pasangSekali = (x) => { app = x; };
const aktif = new Map(), tuntas = new Map(); // id episode yang sedang berjalan, dan yang baru selesai -> biayanya
export const sedangSekali = (e) => aktif.has(e.id);
const ULANG = 3; // gambar yang boleh diulang otomatis oleh Pemeriksa (MAKS_ULANG di js/app.js)

// ---------- Biaya ----------
// 0 = gratis atau memakai saldo gratis, null = harganya tidak diketahui.
const harga = (m) => (m.kat !== 2 ? 0 : m.biaya || null), jumlah = (...l) => (l.includes(null) ? null : l.reduce((a, b) => a + b, 0));
const kali = (h, n) => (n && h === null ? null : (h || 0) * n);
async function hargaGambar() { return tim().pilih.pelukis.kat !== 2 ? 0 : await hargaSatu().catch(() => null) || null; }
async function hargaVideo(e, l) {
  // Adegan bicara yang suaranya belum ada belum bisa dihitung pasti, jadi memakai perkiraan satu ucapan.
  const satu = async (a) => (adaTugas(a) ? 0 : a.cara === 'bicara' && caraVideo(a) !== 'bicara' ? hargaBicara() : (await hargaKlip(e, a)).biaya);
  return jumlah(...await Promise.all(l.map((a) => satu(a).catch(() => null))));
}
// Harga Pemeriksa itu untuk satu cerita utuh: sepertiganya untuk naskah, sisanya untuk melihat gambar.
const periksaNaskah = () => kali(harga(tim().pilih.pemeriksa), 0.3), periksaGambar = () => kali(harga(tim().pilih.pemeriksa), 0.7);
const nol = [0, 0], belumBersuara = (e) => e.cerita.adegan.map((a, i) => (bersuara(a) ? -1 : i)).filter((i) => i >= 0);
const klipBelum = (p, e) => adeganVideo(p, e).filter((a) => !a.rekam && (!a.video || bibirBasi(a)));
function hargaSuara(p, e) { const n = e.cerita.adegan.filter((a) => a.narasi.trim()).length, h = bacaSendiri(p) ? harga(mesinProyek(p)) : 0; return n ? kali(h, belumBersuara(e).length / n) : 0; }
// Yang masih harus dibayar dari tahap sekarang sampai selesai: [[nama, biasanya, paling banyak]].
export async function kiraSisa(p, e) {
  const c = e.cerita, h = await hargaGambar(), tokoh = e.karakterOk ? 0 : c.karakter.filter((x) => !fotoTokoh(p, x.nama)).length, adegan = e.gambarOk ? 0 : c.adegan.filter((a) => !a.foto && !a.rekam).length, l = [], n = tokoh + adegan;
  if (n) l.push([`${n} gambar`, jumlah(kali(h, n), adegan ? periksaGambar() : 0), jumlah(kali(h, n + (tim().perbaiki && adegan > 1 ? ULANG : 0)), adegan ? periksaGambar() : 0)]);
  if (!suaraBeres(e) && belumBersuara(e).length) { const s = hargaSuara(p, e); l.push(['suara', s, s]); }
  if (videoAi() && modeGerak(p, e) !== 'gambar') {
    const pasti = modeGerak(p, e) !== 'semi' || sudahDipilih(e), k = pasti ? klipBelum(p, e) : Array.from({ length: c.adegan.length >= 6 ? 3 : 2 }, () => ({ narasi: '' })), v = k.length ? await hargaVideo(e, k) : 0;
    if (k.length) l.push([`${k.length} video adegan`, v, v === null ? null : v * 1.15]);
  }
  return l;
}
const bulat = (x) => (x <= 0 ? 0 : x < 0.5 ? Math.ceil(x * 20 - 1e-9) / 20 : Math.ceil(x * 10 - 1e-9) / 10);

// ---------- Langkah berikutnya ----------
// { nama, kira: [biasanya, paling banyak], kerja } | { langsung } = persetujuan tanpa biaya | { henti } | { selesai }
const henti = (kenapa, teks = '') => ({ henti: { kenapa, teks } });
const sebut = (l) => (l.length === 1 ? `adegan ${l[0] + 1}` : `adegan ${l.slice(0, -1).map((i) => i + 1).join(', ')} dan ${l.at(-1) + 1}`);
async function berikut(p, e) {
  const c = e.cerita, s = e.sekali, P = tim().pilih, tulis = harga(P.penulis);
  if (!c) {
    if (!tanpaIde(e) && !e.ideas.length) return { nama: 'Mencari cerita', kira: [kali(tulis, 0.3), kali(tulis, 0.5)], kerja: () => app.mintaIde(p, e) };
    if (!tanpaIde(e) && e.pilih === null) { e.pilih = 0; simpan(p, e); } // yang pertama paling dekat dengan ide pengguna
    return { nama: 'Menulis naskah', kira: [jumlah(tulis, periksaNaskah()), jumlah(kali(tulis, 2), periksaNaskah())], kerja: () => app.mintaCerita(p, e) };
  }
  if (!e.setuju) {
    if (edukasi(e)) { const n = perluFakta(e).length; if (n || penutupPerlu(e)) return henti('fakta', `${n ? `${n} adegan` : 'Kartu penutupnya'} belum terbukti dari sumbernya. Betulkan dulu, supaya penontonmu tidak ikut salah.`); }
    if (ulasan(e)) { const r = raguUlas(e); if (r.length) return henti('ragu', `Ada yang tidak cocok dengan catatanmu: ${r[0][1]}. Betulkan dulu.`); }
    return s.cerita ? henti('cerita') : { langsung: () => app.sahkan(p, e) };
  }
  if (!e.karakterOk) {
    const belum = c.karakter.filter((x) => !fotoTokoh(p, x.nama));
    if (belum.length) {
      if (!lukisSendiri() || bilahGratis(`#/p/${p.id}/${e.id}`)) return henti('pelukis', 'Pilih dulu siapa yang menggambar.');
      const h = await hargaGambar(); return { nama: belum.length > 1 ? `Menggambar ${belum.length} tokoh` : `Menggambar ${belum[0].nama}`, kira: [kali(h, belum.length), kali(h, belum.length)], kerja: () => app.gambarkan(p, e, belum.map((x) => `t${x.nama}`)) };
    }
    const suara = bacaSendiri(p) ? perluSuara(e).filter((x) => !adaContoh(p, x)) : [];
    if (suara.length) { const h = harga(mesinProyek(p)); return { nama: `Membuat ${suara.length} contoh suara`, kira: [kali(h, 0.3), h], kerja: () => buatContoh(p, e, suara) }; }
    if (c.karakter.some((x) => asli(p, x.nama))) return henti('wajah', 'Wajah asli harus dilihat dan disetujui orangnya dulu.');
    return { langsung: () => setujuiKarakter(p, e) };
  }
  if (!e.gambarOk) {
    const belum = c.adegan.map((a, i) => (a.foto || a.rekam ? -1 : i)).filter((i) => i >= 0);
    if (belum.length) {
      if (!lukisSendiri() || bilahGratis(`#/p/${p.id}/${e.id}`)) return henti('pelukis', 'Pilih dulu siapa yang menggambar.');
      const h = await hargaGambar(), m = periksaGambar(); return { nama: `Menggambar ${belum.length} adegan`, kira: [jumlah(kali(h, belum.length), m), jumlah(kali(h, belum.length + (tim().perbaiki && belum.length > 1 ? ULANG : 0)), m)], kerja: () => app.gambarkan(p, e, belum.map((i) => `a${i}`)) };
    }
    if (c.adegan.some((a) => a.rekam && !a.video)) return henti('rekam', 'Rekaman kalian belum dimasukkan.');
    const berat = perluDilihat(p, e) ? [] : [...new Set(semuaTemuan(p, e).filter((x) => x.berat).map((x) => x.i))];
    if (berat.length) return henti('periksa', `Pemeriksa masih menandai ${sebut(berat)}. Perbaiki atau biarkan, lalu lanjutkan.`);
    return { langsung: () => { e.gambarOk = true; simpan(p, e); } };
  }
  if (!suaraBeres(e)) {
    if (!suaraDisetujui(p, e)) return henti('suara', 'Suara tokohnya belum disetujui. Dengarkan contohnya di tahap Karakter.');
    const belum = belumBersuara(e);
    if (belum.length) { if (!bacaSendiri(p)) return henti('suara', 'Suaranya kamu rekam sendiri. Masukkan dulu suara tiap adegan.'); const h = hargaSuara(p, e); return { nama: `Membacakan ${belum.length} adegan`, kira: [h, h === null ? null : h * 1.5], kerja: () => bacakan(p, e, belum) }; }
    return { langsung: () => { e.suaraOk = true; simpan(p, e); } };
  }
  if (!bisaBuat()) return henti('browser', 'Browser ini tidak bisa membuat file video. Buka Jadiin di Chrome terbaru.');
  siapkanFilm(p, e);
  if (videoAi() && modeGerak(p, e) !== 'gambar') {
    if (perluRencana(p, e)) return { nama: 'Menyusun gerakan', kira: [kali(tulis, 0.5), tulis], kerja: () => susun(p, e) };
    const pesan = adeganVideo(p, e).filter(adaTugas), belum = klipBelum(p, e);
    if (pesan.length) return { nama: `Mengambil ${pesan.length} video`, kira: nol, kerja: () => jadikan(p, e, pesan) };
    if (belum.length) { const h = await hargaVideo(e, belum); return { nama: `Membuat ${belum.length} video adegan`, kira: [h, h], kerja: () => jadikan(p, e, belum) }; }
  }
  return videoJadi(p, e) ? { selesai: true } : { nama: 'Merangkai videonya', kira: nol, kerja: () => rakit(p, e) };
}

// ---------- Menjalankan ----------
export async function jalan(p, e) {
  if (aktif.has(e.id) || app.bekerja(e.id)) return;
  const s = e.sekali, k = { henti: false }; let kunci = null, lalu = '';
  aktif.set(e.id, k); tuntas.delete(e.id); s.henti = null; app.galat.delete(e.id); simpan(p, e); app.segar(p, e);
  layarNyala(true); try { kunci = await navigator.wakeLock?.request('screen'); } catch {}
  const berhenti = (x) => { s.henti = x; };
  try {
    for (let i = 0; i < 60; i++) {
      if (!ambil(p.id)?.episode.some((x) => x.id === e.id)) return; // dihapus selagi berjalan
      if (k.henti) { berhenti({ kenapa: 'kamu', teks: '' }); break; }
      const l = await berikut(p, e);
      if (l.selesai) { tuntas.set(e.id, s.pakai); break; }
      if (l.henti) { berhenti(l.henti); break; }
      if (l.langsung) { l.langsung(); continue; }
      if (l.nama === lalu) { berhenti({ kenapa: 'macet', teks: `${l.nama} belum berhasil.` }); break; }
      const [biasa, paling] = l.kira, sisa = s.batas - s.pakai;
      if (biasa === null || paling === null) { berhenti({ kenapa: 'harga', teks: `${l.nama} memakai model yang harganya tidak diketahui. Pilih model lain, atau lanjutkan per tahap.` }); break; }
      if (paling > sisa + 1e-9) { berhenti({ kenapa: 'batas', teks: `${l.nama} bisa memakai sampai ${dolar(paling)}, sedangkan sisa batasmu ${dolar(Math.max(0, sisa))}.` }); break; }
      const dulu = e.biaya || 0; lalu = l.nama; k.nama = l.nama;
      await l.kerja();
      const nyata = Math.max(0, (e.biaya || 0) - dulu), gagal = app.galat.has(e.id);
      s.pakai += nyata || (gagal || semuaLapor() ? 0 : biasa); simpan(p, e); // provider selain OpenRouter tidak memberi tahu biayanya, jadi dihitung dari perkiraan
      if (gagal) { berhenti({ kenapa: 'galat', teks: '' }); break; }
    }
  } catch (x) { console.warn(x); berhenti({ kenapa: 'galat', teks: x.kind ? x.message : 'Ada yang salah. Coba lanjutkan sekali lagi.' }); }
  finally {
    aktif.delete(e.id); layarNyala(false); kunci?.release?.().catch(() => {});
    if (ambil(p.id)?.episode.some((x) => x.id === e.id)) { if (tuntas.has(e.id)) delete e.sekali; simpan(p, e); app.segar(p, e); }
    if (document.hidden) document.title = tuntas.has(e.id) ? 'Videomu sudah jadi - Jadiin' : 'Butuh kamu sebentar - Jadiin';
  }
}
const semuaLapor = () => Object.values(tim().pilih).every((m) => m.prov === 'openrouter' || m.kat !== 2);
// Menghentikan pekerjaan yang sedang berjalan, dan tidak memulai langkah berikutnya.
export function hentikanSekali(e) { const k = aktif.get(e.id); if (k) k.henti = true; app.batalkan(e); }

// ---------- Di layar episode ----------
// Dari chat: naskahnya diperbaiki Penulis, biayanya dihitung, lalu ceritanya ditunjukkan lagi.
export async function ulangCerita(p, e, catatan) {
  const s = e.sekali, dulu = e.biaya || 0; if (!s || app.bekerja(e.id)) return;
  s.henti = null; simpan(p, e);
  await app.mintaCerita(p, e, catatan);
  const gagal = app.galat.has(e.id); s.pakai += Math.max(0, (e.biaya || 0) - dulu) || (gagal || semuaLapor() ? 0 : harga(tim().pilih.penulis) || 0);
  s.cerita = true; s.henti = gagal ? { kenapa: 'galat', teks: '' } : { kenapa: 'cerita', teks: '' }; simpan(p, e); app.segar(p, e);
}
const dolar = (n) => (n >= 0.01 || !n ? `$${n.toFixed(2).replace('.', ',')}` : uang(n)), biayanya = (s) => (s.batas ? `Sudah memakai ${dolar(s.pakai)} dari batas ${dolar(s.batas)}.` : 'Tanpa biaya.');
export const infoSekali = (e) => (aktif.has(e.id) && e.sekali ? el('p', { class: 'infosekali' }, el('b', {}, 'Sekali jalan. '), biayanya(e.sekali)) : null);
// Mengubah bilah langkah berikutnya: l = { teks, tombol } dari tahapnya, lihat = tahap yang dibuka, kini = tahap sekarang.
export function bilahSekali(p, e, l, lihat, kini) {
  const s = e.sekali, mulaiLagi = () => jalan(p, e), lepas = () => { delete e.sekali; simpan(p, e); app.segar(p, e); };
  if (!l || lihat !== kini) return l;
  if (videoJadi(p, e)) return tuntas.has(e.id) ? { ...l, teks: [el('b', {}, `Videomu sudah jadi${tuntas.get(e.id) ? `, biayanya ${uang(tuntas.get(e.id))}` : ''}. `), l.teks] } : l;
  if (!s) return kini >= 1 && kini < 5 && e.cerita ? { ...l, teks: [l.teks, ' ', tombol('Sekali jalan saja', () => tanyaSekali({ p, e }), 'tautan', { id: 'mulaisekali' })] } : l;
  const h = s.henti || { kenapa: 'putus', teks: 'Halamannya sempat tertutup sebelum selesai.' };
  if (h.kenapa === 'cerita' && lihat === 1) {
    const ya = tombol('Cocok, kerjakan sampai jadi', () => { s.cerita = false; mulaiLagi(); }, 'utama', { id: 'lanjutsekali' });
    kiraSisa(p, e).then((x) => { const n = jumlah(0, ...x.map(([, b]) => b)); if (n) ya.textContent = `Cocok, kerjakan sampai jadi (±${uang(n)})`; }).catch(() => {});
    return { teks: 'Ini ceritanya. Baca dulu, ubah yang kurang pas, lalu timmu mengerjakan sisanya.', tombol: [ya, tombol('Per tahap saja', lepas)] };
  }
  const batas = h.kenapa === 'batas' || h.kenapa === 'harga', lanjut = tombol(h.kenapa === 'batas' ? 'Ubah batasnya' : 'Lanjutkan sekali jalan', () => (h.kenapa === 'batas' ? tanyaSekali({ p, e }) : mulaiLagi()), 'tautan', { id: 'lanjutsekali' });
  return { ...l, teks: [h.teks ? [el('b', {}, batas ? 'Berhenti di batas biaya. ' : 'Sekali jalan berhenti. '), h.teks, ' '] : [l.teks, ' '], lanjut, ' ', tombol('Per tahap saja', lepas, 'tautan')] };
}

// ---------- Biaya dan batasnya, sebelum mulai ----------
// Yang baru: { durasi, ..., mulai: (s) => ... } atau { kira: () => Promise<dolar>, mulai }. Dari episode: { p, e }.
export function tanyaSekali(opsi) {
  document.getElementById('sekali')?.remove();
  const tutup = () => d.close(), d = el('dialog', { id: 'sekali', 'aria-labelledby': 'sekali-judul', onclose: () => d.remove(), onclick: (x) => { if (x.target === d) tutup(); } });
  d.append(isiSekali({ ...opsi, tutup })); document.body.append(d); d.showModal();
}
// tutup = ditampilkan sebagai dialog. Tanpa itu, isinya ditaruh langsung di chat Produser.
export function isiSekali({ p = null, e = null, durasi = '45', tokohBaru = 2, gerak = 'gambar', bicara = false, kira = null, mulai = null, tutup = null, dihitung = () => {} }) {
  const baru = !e, rinci = el('p', { class: 'petunjuk' }), total = el('p', { class: 'totalsekali', role: 'status' }, 'Menghitung perkiraannya.'), awas = el('ul', { class: 'awassekali' }), pesan = el('p', { role: 'status', class: 'salah' });
  const batas = el('input', { id: 'batassekali', class: 'isi', type: 'number', inputmode: 'decimal', min: 0.01, max: 50, step: 'any', autocomplete: 'off', oninput: () => periksa() }), kotak = el('div', { class: 'bataskotak', hidden: true }, el('label', { for: 'batassekali' }, baru ? 'Batas biaya, dalam dolar' : 'Batas biaya untuk sisanya, dalam dolar'), batas, el('p', { class: 'petunjuk' }, 'Timmu berhenti sebelum batas ini terlewati.'));
  let cerita = true, biasa = 0, siap = false;
  const ya = tombol('Mulai', () => {
    const n = Number(String(batas.value).replace(',', '.')); if (biasa > 0 && !(n >= 0.01 && n <= 50)) { pesan.textContent = 'Isi batas biayanya antara $0,01 dan $50.'; batas.focus(); return; }
    const s = { batas: biasa > 0 ? n + (e?.sekali?.pakai || 0) : 0, pakai: e?.sekali?.pakai || 0, cerita: baru && cerita, henti: null }; tutup?.();
    if (baru) mulai(s); else { e.sekali = s; jalan(p, e); }
  }, 'utama', { id: 'yasekali', disabled: true });
  const periksa = () => { const n = Number(String(batas.value).replace(',', '.')); pesan.textContent = siap && biasa > 0 && n > 0 && n < biasa ? 'Batas ini di bawah perkiraannya, jadi timmu mungkin berhenti sebelum selesai.' : ''; };
  const segmen = baru ? el('fieldset', { class: 'pilihgerak' }, el('legend', {}, 'Setelah ceritanya selesai ditulis'), el('div', { class: 'segmen' }, [[true, 'Tunjukkan dulu'], [false, 'Langsung sampai jadi']].map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'ceritasekali', value: String(v), checked: cerita === v, onchange: () => { cerita = v; } }), el('span', {}, n)))), el('p', {}, 'Naskah hampir gratis, gambar dan video tidak. Jadi lebih aman membaca ceritanya dulu.')) : null;
  const d = el('div', { class: tutup ? 'isisekali' : 'isisekali dichat' },
    tutup ? el('h2', { id: 'sekali-judul' }, 'Sekali jalan') : null, el('p', {}, baru ? 'Timmu mengerjakan semuanya berurutan, dari cerita sampai videonya jadi. Biarkan Jadiin tetap terbuka.' : 'Timmu mengerjakan sisanya berurutan sampai videonya jadi. Biarkan Jadiin tetap terbuka.'),
    el('div', { class: 'duasekali' }, el('div', {}, total, rinci, kotak, pesan), el('div', {}, segmen, awas)), el('div', { class: 'aksi' }, tutup ? tombol('Batal', tutup) : null, ya));
  const hitung = async () => {
    siap = false; ya.disabled = true;
    const h = await hargaGambar(), l = baru ? [['', kira ? await kira().catch(() => null) : await kiraVideo(durasi, tokohBaru, gerak, bicara), 0]] : await kiraSisa(p, e).catch(() => [['', null, null]]);
    if (tutup && !d.isConnected) return;
    const n = jumlah(0, ...l.map(([, b]) => b)), paling = baru ? (n === null ? null : n * 1.1 + (tim().perbaiki ? kali(h, ULANG) : 0)) : jumlah(0, ...l.map(([, , b]) => b));
    awas.replaceChildren(...halangan(p, e, hitung).map((x) => el('li', {}, x)));
    if (n === null || paling === null) { total.textContent = 'Harga salah satu modelmu tidak diketahui, jadi biayanya tidak bisa dijaga. Pilih model lain di Tim & provider, atau kerjakan per tahap.'; kotak.hidden = true; return; }
    biasa = n; siap = true; ya.disabled = false; total.textContent = n ? `Perkiraannya ±${uang(n)}` : 'Timmu gratis, jadi tidak ada biaya.'; rinci.textContent = baru ? '' : l.filter(([t]) => t).map(([t, b]) => `${t} ${b ? `±${uang(b)}` : '$0'}`).join(', '); rinci.hidden = !rinci.textContent;
    kotak.hidden = !n; if (n && !batas.value) batas.value = String(bulat(paling)); periksa();
    if (n && Object.values(tim().pilih).some((m) => m.prov === 'openrouter' && m.kat === 2)) akun().then((a) => { if (a.saldo !== null && a.saldo < n ) awas.prepend(el('li', {}, `Saldo OpenRouter-mu ${uang(Math.max(0, a.saldo))}, kurang dari perkiraannya. Isi dulu supaya tidak berhenti di tengah.`)); }).catch(() => {});
  };
  hitung().finally(dihitung);
  return d;
}
// Yang pasti membuatnya berhenti di tengah, diberi tahu sebelum mulai.
function halangan(p, e, hitung) {
  const l = [], t = tim().pilih, c = e?.cerita, perluGambar = !c || !e.gambarOk;
  if (perluGambar && !lukisSendiri()) l.push(['Gambarnya belum otomatis, jadi nanti berhenti untuk memilih siapa yang menggambar. ', el('a', { href: '#/tim', onclick: () => { document.getElementById('sekali')?.close(); bukaTugas('pelukis'); } }, 'Pilih Pelukis')]);
  if (t.narator.prov === 'jadiin' && !(e && suaraBeres(e))) l.push(['Suaranya masih direkam sendiri, jadi nanti berhenti di tahap Suara. ', tersambung('openrouter') ? tombol('Pakai suara gratis', async (x) => { x.target.disabled = true; try { await pakaiGratis(); } catch (y) { if (!y.kind) console.warn(y); } hitung(); }, 'tautan', { id: 'suaragratis' }) : null]);
  if (c && !e.karakterOk && c.karakter.some((x) => asli(p, x.nama))) l.push(['Wajah asli harus disetujui orangnya dulu, jadi nanti berhenti di tahap Karakter.']);
  if (c && c.adegan.some((a) => a.rekam && !a.video)) l.push(['Rekaman kalian harus dimasukkan sendiri di tahap Gambar.']);
  if (!bisaBuat()) l.push(['Browser ini tidak bisa membuat file video. Buka Jadiin di Chrome terbaru.']);
  return l;
}
