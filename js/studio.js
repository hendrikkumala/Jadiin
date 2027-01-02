// Layar tahap Suara dan Video. Suaranya dari js/narator.js, filmnya dari js/film.js.
import { barisSumber } from './edukasi.js';
import { iklan, suasanaOf } from './iklan.js';
import { ulasan, duaSisi } from './ulas.js';
import { simpan, tim, simpanTim } from './simpan.js';
import { KATEGORI, SUARA_GRATIS, tersambung, daftar, uang } from './provider.js';
import { mesinProyek, rekamSendiri, otomatis, hargaCerita, pilihanSuara, suaraProyek, suarakan, mulaiRekam, selesaiRekam } from './narator.js';
import { bacaDialog, catatanMesin, suaraDisetujui } from './kartusuara.js';
import { bertokoh, tulisan } from './ucap.js';
import { jejak } from './buku.js';
import { simpanBerkas, hapusFoto, urlFoto, gambarFoto } from './foto.js';
import { suasanaUntuk } from './musik.js';
import { siapkan, pasangEfek, kunciMusik, lukis, buatVideo, bisaBuat, TIDAK_BISA, bacaSuara, ukurSuara, sinkron, buang } from './film.js';
import { potonganFilm } from './filmzaman.js';
import { efekAdegan, kunciEfek } from './efek.js';
import { kameraSemua, punyaKamera } from './kamera.js';
import { alatVideo } from './kartuvideo.js';
import { kunciSampul } from './sampul.js';
import { datar, ukuranPratinjau } from './bentuk.js';
import { jadiVideo, bibirBasi } from './gerak.js';
import { daftarVideo, langkahKlip } from './klip.js';
import { diApk, simpanKeHp, bagikan, salin as salinTeks } from './perangkat.js';
import { hitungKata } from './penulis.js';
import { prewed, aksi, nyata } from './zaman.js';
import { bersuara } from './status.js';
import { bukaTugas } from './tim.js';
import { el, tombol, tanyaDulu, lipat } from './ui.js';
import { rasaJenis } from './jeniscerita.js';
import { larangan } from './mau.js';
import { mulaiEdit } from './layaredit.js';
import { berikutNaskah } from './naskahku.js';

const gagal = (kind, message) => Object.assign(new Error(message), { kind });
let app = null; // { jalankan, gambarUlang, galat, segarkan, episodeBaru }
export const pasangStudio = (x) => { app = x; };

// ---------- Memutar ----------
let pemutar = null; // hanya satu yang berbunyi
export function hentikan() { const x = pemutar; pemutar = null; x?.(); }
export function tombolPutar(teks, ids, kelas = 'biasa', dari = 0) {
  const t = tombol(teks, async () => {
    const lagi = t.dataset.main;
    hentikan();
    if (lagi) return;
    const a = new Audio();
    let i = 0;
    pemutar = () => { a.onended = null; a.pause(); delete t.dataset.main; t.textContent = teks; };
    t.dataset.main = '1'; t.textContent = 'Berhenti';
    const putar = async () => { const u = await urlFoto(ids[i]); if (!t.dataset.main) return; if (!u) { hentikan(); return; } a.src = u; if (dari) a.currentTime = dari; a.play().catch(hentikan); };
    a.onended = () => { if (++i < ids.length) putar(); else hentikan(); };
    putar();
  }, kelas);
  return t;
}

// ---------- Suara ----------
async function pasangSuara(p, e, i, blob, kata) {
  const a = e.cerita.adegan[i], u = ukurSuara(await bacaSuara(blob)), detik = u.sampai - u.dari;
  if (!u.keras) throw gagal('rusak', 'Suaranya kosong. Coba lagi.');
  if (kata !== undefined && hitungKata(a.narasi) / detik > 6.5) throw gagal('rusak', 'Suaranya terpotong. Coba lagi, atau pilih model lain.');
  // Suara gratis kadang mengulang-ulang kalimatnya. Angka dibaca lebih panjang dari satu kata.
  if (kata !== undefined && detik > 3 + hitungKata(a.narasi) * 0.85 + (a.narasi.match(/\d+/g) || []).length * 2) throw gagal('rusak', 'Suaranya mengulang-ulang kalimatnya. Coba lagi, atau pilih model lain.');
  const lama = a.suara?.id;
  a.suara = { id: await simpanBerkas(blob), detik, kata: kata || null, teks: tulisan(a) };
  e.suaraOk = false; e.videoOk = 0; delete e.sunyi; delete e.momen?.sunyi;
  if (!simpan(p, e)) throw gagal('simpan', 'Penyimpanan perangkat penuh, jadi suaranya belum tersimpan.');
  hapusFoto([lama]);
}
export function bacakan(p, e, nomor) {
  const sedang = new Set(), antre = [...nomor], semua = nomor.length, diulang = new Set();
  return app.jalankan(p, e, 'mik', semua > 1 ? `Narator membacakan 1 dari ${semua}` : 'Narator sedang membaca', async (o) => {
    let jadi = 0, salah = null;
    const satu = async () => {
      const i = antre.shift(), a = e.cerita.adegan[i]; let h = null;
      sedang.add(`s${i}`); o.segar();
      try {
        const dialog = bertokoh(a); h = dialog ? await bacaDialog(p, a, o) : await suarakan(p, a.narasi, { ...o, rasa: a.aksi?.rasa });
        e.biaya = (e.biaya || 0) + (h.biaya || 0);
        await pasangSuara(p, e, i, h.blob, h.kata);
        const n = suaraProyek(p);
        n.tetap = true; // mulai sekarang model suara proyek ini terkunci
        if (n.butuhAcuan && !n.acuan && !dialog) n.acuan = { id: await simpanBerkas(h.blob), teks: a.narasi };
        simpan(p, e);
        jadi++;
      } catch (x) {
        // Rusak dan gratis: diulang sekali sendiri. Yang berbayar menunggu pengguna.
        if (x.kind === 'rusak' && h?.biaya === 0 && !diulang.has(i) && !o.signal.aborted) { diulang.add(i); antre.push(i); }
        else salah = Object.assign(x, { henti: !['ditolak', 'rusak', 'sibuk', 'lama'].includes(x.kind) });
      }
      sedang.delete(`s${i}`);
      if (semua > 1) o.kabar(`Narator membacakan, ${jadi} dari ${semua} jadi`);
      o.segar();
    };
    const pekerja = async () => { while (antre.length && !o.signal.aborted && !salah?.henti) await satu(); };
    suaraProyek(p).butuhAcuan = !!(await pilihanSuara(p))?.acuan;
    // Mesin yang suaranya acak: rekaman pertama harus jadi dulu, karena dipakai sebagai contoh yang lain.
    while (suaraProyek(p).butuhAcuan && !suaraProyek(p).acuan && antre.some((i) => !bertokoh(e.cerita.adegan[i])) && antre.length && !o.signal.aborted && !salah?.henti) await satu();
    await Promise.all([pekerja(), pekerja()]);
    if (salah) throw gagal(salah.kind || 'rusak', semua > 1 ? `${jadi} dari ${semua} suara jadi. ${salah.message}` : salah.message);
  }, sedang, 'narator');
}
export async function pakaiGratis() {
  const m = (await daftar('openrouter', 'narator')).find((x) => x.id === SUARA_GRATIS);
  if (!m) throw gagal('model', 'Suara gratisnya sedang tidak tersedia. Pilih yang lain di Tim & provider.');
  const t = tim(); t.pilih.narator = { prov: 'openrouter', id: m.id, nama: m.nama, kat: m.kat, harga: m.harga, biaya: m.biaya };
  simpanTim(t);
}
// Tombol utama tahap Suara.
export function tombolBacakan(p, e, belum) {
  const h = hargaCerita(p), semua = belum.length === e.cerita.adegan.filter((a) => a.narasi.trim()).length;
  return tombol(`${semua ? 'Buat semua suara' : `Buat ${belum.length} sisanya`}${h && semua ? ` (${h})` : ''}`, () => bacakan(p, e, belum), 'utama');
}
export function siapaNarator(p, e) {
  const oto = otomatis(p), m = rekamSendiri() ? { nama: 'Suara sendiri', kat: 0 } : mesinProyek(p), putus = !rekamSendiri() && !oto;
  return el('p', { class: 'siapa' }, putus ? 'Narator belum tersambung. ' : `Narator: ${m.nama}, `, putus ? null : [el('b', { class: `k${m.kat}` }, KATEGORI[m.kat][0].toLowerCase()), hargaCerita(p) ? ` (${hargaCerita(p)} per cerita). ` : '. '],
    el('a', { href: '#/tim', onclick: () => bukaTugas('narator') }, putus ? 'Sambungkan' : 'Ganti'), e.biaya ? `. Episode ini sudah memakai ${uang(e.biaya)}.` : null);
}
export function atasSuara(p, e, k) {
  const l = e.cerita.adegan, a = l.filter((x) => x.narasi.trim()), belum = l.map((x, i) => (bersuara(x) ? -1 : i)).filter((i) => i >= 0), semua = a.map((x) => l.indexOf(x)), oto = otomatis(p), h = hargaCerita(p), siap = suaraDisetujui(p, e), pesan = el('p', { role: 'status', class: 'salah' });
  const pilih = el('div', { class: 'pilihsuara', hidden: true });
  if (oto && !k) {
    pilihanSuara(p).then((s) => {
      if (!s) return;
      const ulangi = () => bacakan(p, e, semua);
      if (s.daftar.length > 1 && !a.some(bertokoh)) {
        const l = el('select', { id: 'suara', onchange: () => { suaraProyek(p).suara = l.value; simpan(p, e); app.gambarUlang(); } }, s.daftar.map(([v, n]) => el('option', { value: v }, n)));
        l.value = s.kini;
        pilih.append(el('label', { for: 'suara' }, 'Suara'), l);
      }
      if (belum.length < a.length && !a.some(bertokoh)) pilih.append(tombol(s.acuan ? 'Cari suara lain' : 'Buat ulang semua', () => tanyaDulu(s.acuan ? 'Ganti suara narator? Semua adegan di episode ini dibacakan ulang, dan episode berikutnya memakai suara baru itu. Episode lama tidak berubah.' : `Bacakan ulang semua adegan${h ? ` (${h})` : ''}?`, 'Bacakan ulang', () => { if (s.acuan) { hapusFoto([suaraProyek(p).acuan?.id]); delete suaraProyek(p).acuan; jejak(p, 'Suara narator diganti'); } ulangi(); }), 'tautan'));
      pilih.hidden = !pilih.childElementCount;
    }).catch((x) => { pesan.textContent = x.kind ? x.message : 'Daftar suaranya gagal dibaca.'; });
  }
  const tawar = !oto && tersambung('openrouter') ? el('div', { class: 'tawar' }, el('p', {}, 'Mau dibacakan AI? Ada suara gratis yang bagus untuk bahasa Indonesia.'), tombol('Pakai suara gratis', async () => { try { await pakaiGratis(); app.gambarUlang(); } catch (x) { pesan.textContent = x.kind ? x.message : 'Daftar suaranya gagal dibaca. Coba lagi.'; } })) : null;
  return el('div', { class: 'atas' }, el('div', {}, el('h2', {}, e.sunyi ? 'Teks saja, tanpa narator' : belum.length ? `${a.length - belum.length} dari ${a.length} adegan sudah bersuara` : 'Semua adegan sudah bersuara'),
    oto ? null : el('p', {}, 'Rekam tiap adegan lewat mikrofon, atau masukkan file suara dari app lain. Gratis.'), siap ? null : el('p', { class: 'k1' }, 'Suara tokohnya belum disetujui. Dengarkan contohnya di tahap Karakter, lalu setujui.'), pilih, pesan, catatanMesin(p, e, k), tawar),
  !k && belum.length < a.length ? el('div', { class: 'aksi' }, tombolPutar('Dengarkan semua', a.filter(bersuara).map((x) => x.suara.id))) : null);
}
let merekam = null; // { e, i, mulai }
export function alatSuara(p, e, a, i, k) {
  if (k) return k.sedang.has(`s${i}`) ? [el('p', {}, 'Adegan ini sedang dibacakan.')] : [];
  if (!a.narasi.trim()) return [el('p', { class: 'petunjuk' }, 'Adegan ini tanpa kalimat, hanya musik dan bunyinya. Tulis kalimat di atas kalau mau dibacakan.')];
  const ada = !!a.suara, basi = ada && !bersuara(a), pesan = el('p', { role: 'status' });
  const masuk = async (blob) => { app.galat.delete(e.id); try { await pasangSuara(p, e, i, blob); } catch (x) { if (!x.kind) console.warn(x); app.galat.set(e.id, { teks: x.kind ? x.message : 'Suaranya gagal dimasukkan. Coba lagi.' }); } app.gambarUlang(); };
  const rekam = tombol(merekam ? 'Selesai merekam' : ada ? 'Rekam ulang' : 'Rekam', async () => {
    if (merekam) { merekam = null; const b = await selesaiRekam(); if (b) masuk(b); return; }
    hentikan();
    try { await mulaiRekam(); merekam = { id: e.id, i }; rekam.textContent = 'Selesai merekam'; rekam.classList.add('rekam'); pesan.textContent = 'Sedang merekam. Bacakan narasinya.'; } catch (x) { pesan.textContent = x.message; }
  });
  const file = tombol('Masukkan file suara', () => { const f = el('input', { type: 'file', accept: 'audio/*' }); f.onchange = () => { if (f.files[0]) masuk(f.files[0]); }; f.click(); }, 'tautan');
  return [el('div', { class: 'alatgambar' }, basi ? el('p', { class: 'k1' }, 'Narasinya berubah. Suaranya perlu dibuat ulang.') : null,
    el('div', { class: 'aksi' }, otomatis(p) ? tombol(ada ? 'Bacakan ulang' : 'Bacakan', () => bacakan(p, e, [i]), 'biasa', { disabled: !suaraDisetujui(p, e) }) : rekam, ada ? tombolPutar('Dengarkan', [a.suara.id]) : null),
    el('div', { class: 'kecil' }, otomatis(p) ? tombol('Rekam sendiri', async () => { const t = tim(); t.pilih.narator = { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' }; simpanTim(t); app.gambarUlang(); }, 'tautan') : null, file), pesan)];
}
// Pindah layar atau adegan saat merekam: mikrofon harus dimatikan.
export function batalRekam() { if (merekam) { merekam = null; selesaiRekam(); } }

// ---------- Video ----------
const jadi = new Map(); // id episode -> { url, blob, w, h, detik, kunci }. Hanya di memori: filenya besar dan bisa dibuat lagi gratis.
let film = null; // { kunci, janji }
const klipnya = (p, e) => e.cerita.adegan.map((a) => (jadiVideo(p, e, a) && !bibirBasi(a) && a.video) || null);
// Episode berikutnya memakai pilihan episode sebelumnya, supaya satu serial terlihat sama.
function filmAwal(p, e) {
  if (iklan(e)) return filmIklan(p, e);
  const lalu = p.episode.findLast((x) => x !== e && x.film && !!x.pw?.aksi === !!e.pw?.aksi), f = lalu?.film || {}, ikut = Object.fromEntries(['musik', 'lagu', 'kerasMusik', 'teks', 'judul', 'gayaTeks', 'warnaTeks', 'besarTeks', 'letakTeks', 'bentuk', 'papan'].filter((k) => f[k] !== undefined).map((k) => [k, k === 'lagu' ? { ...f.lagu } : f[k]]));
  if (lalu?.sampul && !e.sampul) { const { gaya, warna, letak, kilas } = lalu.sampul; e.sampul = JSON.parse(JSON.stringify({ gaya, warna, letak, kilas })); }
  return { musik: aksi(e) ? 'romantis' : prewed(e) ? (e.pw.suasana === 'lucu' ? 'ceria' : 'hangat') : e.momen?.musik || suasanaUntuk(rasaJenis(p)), teks: true, judul: !duaSisi(e.cerita.adegan[0]), ...(datar(p) && { bentuk: 'datar' }), ...(e.momen && { gayaTeks: 'elegan' }), ...ikut, ...(!aksi(e) && { efek: p.album || ulasan(e) || nyata(p) && prewed(e) ? 'tanpa' : 'otomatis' }), ...(punyaKamera(p, e) && { kamera: 'otomatis' }) };
}
// Iklan mengikuti suasananya. Versi berikutnya dengan suasana yang sama memakai pilihan versi sebelumnya.
function filmIklan(p, e) {
  const [id, , , , musik, gaya, warna] = suasanaOf(e.iklan.suasana), f = p.episode.findLast((x) => x !== e && x.film && x.iklan?.suasana === id)?.film || {};
  return { musik: larangan(e.iklan.mau).musik ? 'tanpa' : e.cerita.produk?.musik || musik, teks: true, gayaTeks: gaya, warnaTeks: warna, filter: { segar: 'dingin', lezat: 'hangat' }[id] || 'film', ...(datar(p) && { bentuk: 'datar' }), ...Object.fromEntries(['musik', 'kerasMusik', 'teks', 'gayaTeks', 'warnaTeks', 'besarTeks', 'letakTeks', 'filter', 'bentuk'].filter((k) => f[k] !== undefined).map((k) => [k, f[k]])), ...(f.lagu && { lagu: { ...f.lagu } }), judul: false, efek: 'otomatis' };
}
const kunciFilm = (p, e) => JSON.stringify([e.id, prewed(e) && [e.cerita.zaman.map((z) => [z.atas, z.nama, z.tahun]), e.cerita.penutup], !!e.sunyi, !!e.cerita.salam?.besar, e.cerita.judul, e.cerita.adegan.map((a) => [a.foto, a.suara?.id, a.narasi]), klipnya(p, e).map((v) => v?.id)]);
const kunciVideo = (p, e) => kunciFilm(p, e) + kunciMusik(e.film) + JSON.stringify([e.film.teks, e.film.judul, e.film.gayaTeks, e.film.warnaTeks, e.film.besarTeks || '', e.film.letakTeks || '', e.film.bentuk || '', e.film.filter || '', e.cerita.salam, ...(e.edu ? [e.film.papan !== false, e.cerita.adegan.map((a) => [a.papan, a.lihat?.kepala]), barisSumber(e)] : []), ...(e.ulas ? [e.film.papan !== false, e.ulas.pemenang, e.cerita.adegan.map((a) => a.ulas)] : [])]) + kunciSampul(p, e) + (aksi(e) || !e.film.efek ? '' : kunciEfek(efekAdegan(p, e))) + JSON.stringify([kameraSemua(p, e), klipnya(p, e)].reduce((k, l) => l.map((v, i) => (v ? [v.mulai || 0, v.besar || 1, v.potong || 'rata'] : k[i]))));
function ambilFilm(p, e) {
  const kunci = kunciFilm(p, e);
  if (film?.kunci !== kunci) {
    film?.janji.then(buang).catch(() => {});
    film = { kunci, janji: siapkan(p, e, e.film, klipnya(p, e)) };
    const ini = film;
    film.janji.catch(() => { if (film === ini) film = null; });
  }
  return film.janji.then(async (f) => { klipnya(p, e).forEach((v, i) => { if (f.klip[i] && v) f.klip[i].atur = v; }); Object.assign(f, { p, e, atur: e.film }); await pasangEfek(f); return f; });
}
const jam = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export function rakit(p, e) {
  hentikan();
  return app.jalankan(p, e, 'klaper', 'Editor menyiapkan video', async (o) => {
    const f = await ambilFilm(p, e), kunci = kunciVideo(p, e), h = await buatVideo(f, { signal: o.signal, kabar: (n) => o.kabar(`Editor membuat video, ${n}%`) });
    const lama = jadi.get(e.id);
    let uri = '';
    if (diApk) { o.kabar('Menyimpan ke galeri'); uri = await simpanKeHp(h.blob, namaFile(e)).catch((x) => { console.warn(x); return ''; }); }
    if (lama) URL.revokeObjectURL(lama.url);
    jadi.set(e.id, { ...h, uri, url: URL.createObjectURL(h.blob), detik: f.durasi, kunci });
    e.videoOk = Date.now();
  }, new Set(['v']), 'video');
}
const namaFile = (e) => `${e.cerita.judul.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'video'}${datar(e.film) ? '-mendatar' : ''}.mp4`;
const teksUnggah = (e) => `${e.cerita.caption}\n${e.cerita.tagar.join(' ')}`.trim();
const videoKini = (p, e) => { const h = jadi.get(e.id); return h?.kunci === kunciVideo(p, e) ? h : null; };
// Dipakai Sekali jalan.
export const siapkanFilm = (p, e) => { e.film ||= filmAwal(p, e); };
export const rancanganFilm = (p, e) => e.film || filmAwal(p, { ...e }); // tanpa menyimpannya di episode
export const alamatVideo = (e) => jadi.get(e.id)?.url || ''; // untuk ditonton di chat Produser
export const videoJadi = (p, e) => !!e.film && !!e.cerita && !!jadi.get(e.id) && !!videoKini(p, e);
// Naskah pengguna yang masih punya episode menunggu langsung ditawarkan; selain itu episode atau versi baru.
const tombolLanjut = (p, e) => { const x = berikutNaskah(p, e); return x ? tombol(`Lanjut episode ${p.episode.indexOf(x) + 1}`, () => { location.hash = `#/p/${p.id}/${x.id}`; }) : tombol(p.templat ? 'Versi baru' : 'Episode baru', () => app.episodeBaru(p)); };
// Langkah berikutnya di tahap Video: siapkan video adegan (boleh dilewati), gabungkan, lalu simpan.
export function langkahVideo(p, e) {
  if (!bisaBuat()) return null;
  e.film ||= filmAwal(p, e);
  const h = videoKini(p, e), klip = h ? null : langkahKlip(p, e), buat = (kelas, teks) => tombol(teks, () => rakit(p, e), kelas);
  if (h && diApk) {
    const lagi = tombolLanjut(p, e);
    if (h.uri) return { teks: 'Videonya sudah ada di galeri, album Jadiin.', tombol: [tombol('Bagikan', () => bagikan(h.uri, 'video/mp4', teksUnggah(e)), 'utama'), lagi] };
    const galat = el('span', { class: 'k1' });
    return { teks: ['Videonya belum masuk galeri.', galat], tombol: [tombol('Simpan ke galeri', () => simpanKeHp(h.blob, namaFile(e)).then((uri) => { h.uri = uri; app.segarkan(p, e); }).catch(() => { galat.textContent = ' Kosongkan sedikit penyimpanan HP, lalu coba lagi.'; }), 'utama'), lagi] };
  }
  if (h) {
    const file = new File([h.blob], namaFile(e), { type: 'video/mp4' }), bagi = !!navigator.canShare?.({ files: [file] });
    return { teks: 'Simpan sekarang, karena videonya hilang kalau halaman ditutup.', tombol: [el('a', { class: 'utama', href: h.url, download: namaFile(e) }, 'Simpan video'), bagi ? tombol('Bagikan', () => navigator.share({ files: [file], text: teksUnggah(e) }).catch(() => {})) : null, tombolLanjut(p, e)].filter(Boolean) };
  }
  if (klip) return { teks: klip.teks, tombol: [klip.tombol, buat('biasa', e.videoOk ? 'Buat ulang video' : 'Lewati, buat video')] };
  if (e.videoOk && !jadi.has(e.id)) return { teks: diApk ? 'Video ini sudah pernah dibuat. Kalau tidak ada di galeri, bisa dibuat lagi gratis.' : 'Video ini sudah pernah dibuat. Filenya tidak disimpan app, tapi bisa dibuat lagi gratis.', tombol: [buat('utama', 'Buat ulang video'), tombolLanjut(p, e)] };
  return { teks: jadi.has(e.id) ? 'Pilihannya berubah sejak video terakhir dibuat.' : `Dibuat di perangkatmu, tanpa biaya. Biarkan ${diApk ? 'Jadiin' : 'halaman ini'} terbuka sampai selesai.`, tombol: [buat('utama', jadi.has(e.id) || e.videoOk ? 'Buat ulang video' : 'Buat video')] };
}
export function layarVideo(p, e, k) {
  e.film ||= filmAwal(p, e);
  const [W, H] = ukuranPratinjau(e.film), kanvas = el('canvas', { width: W, height: H, role: 'img', 'aria-label': 'Pratinjau video' }), c = kanvas.getContext('2d', { alpha: false }), info = el('p', { class: 'tunggu', role: 'status' }, 'Menyiapkan pratinjau'), waktu = el('span', { class: 'jam' }, '0:00');
  const geser = el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: 0, disabled: true, 'aria-label': 'Posisi video' }), putar = tombol('Putar', () => (jalan ? hentikan() : mulai()), 'putarvideo', { disabled: true });
  // Garis waktu: potongan gambar selebar lamanya, dan jarumnya adalah geseran di atasnya.
  const potongan = el('div', { class: 'potongan', 'aria-hidden': 'true' });
  let ruas = [], kini = -1;
  const gambarRuas = () => { const l = [...potonganFilm(f).map(([m, i]) => [m, e.cerita.adegan[i], i]), ...(f.durasi - f.babak.at(-1).mulai - f.babak.at(-1).lama > 0.6 ? [[f.babak.at(-1).mulai + f.babak.at(-1).lama, null]] : [])]; ruas = l.map(([m]) => m); kini = -1; potongan.replaceChildren(...l.map(([m, a, i], x) => { const d = el('div', {}, a?.foto ? gambarFoto(a.foto) : null, el('b', { class: a ? undefined : 'tutup' }, a ? String(i + 1) : 'Akhir'), a && klipnya(p, e)[i] ? el('i', {}) : null); d.style.width = `${((ruas[x + 1] ?? f.durasi) - m) / f.durasi * 100}%`; return d; })); };
  let f = null, pos = 0, jalan = false, sampai = Infinity;
  const tampil = () => { if (f && kanvas.isConnected) { sinkron(f, pos, jalan, () => { if (!jalan) tampil(); }); lukis(c, f, Math.min(pos, f.durasi - 0.01), kanvas.width, kanvas.height); geser.value = pos; waktu.textContent = `${jam(pos)} / ${jam(f.durasi)}`; const n = ruas.findLastIndex((m) => pos >= m - 0.01); if (n !== kini) { potongan.children[kini]?.classList.remove('kini'); potongan.children[kini = n]?.classList.add('kini'); } } };
  // Tab Sampul menampilkan sampulnya di tempat video. Begitu videonya diputar atau digeser, videonya yang tampil lagi.
  const pajang = (x) => { if (x === tonton.children[1]) return; while (tonton.children[1]) tonton.lastChild.remove(); if (x) tonton.append(x); figur.hidden = !!x; };
  // Untuk pengaturan potongan video: pratinjau pindah ke adegan itu.
  const keAdegan = { lompat: (i) => { hentikan(); pajang(null); if (f) { pos = f.tukar(f.babak[i].mulai + (i ? 0.36 : 0.02)); tampil(); } }, putar: (i) => { if (!f) return; const s = f.silang.find((x) => x.i === i || x.i + 1 === i); pos = f.tukar(f.babak[i].mulai); mulai(s ? s.mulai + 4 * s.ruas : f.babak[i].mulai + f.babak[i].lama); kanvas.scrollIntoView({ block: 'nearest' }); }, akhir: () => { hentikan(); pajang(null); if (f) { pos = f.durasi - 0.1; tampil(); } }, berubah: () => hasil(), teks: () => { if (f && !jalan) { const b = f.babak.find((x) => pos < x.mulai + x.lama); pajang(null); if (!b?.kata?.length || pos < b.ucap + 0.2 || pos > b.ucap + b.bicara) pos = saatTeks(); tampil(); } } };
  // Adegan yang sedang dilihat, atau yang berikutnya, tepat saat tulisannya ada.
  const saatTeks = () => { const l = f.babak.filter((b) => b.kata?.length), b = l.find((x) => pos < x.mulai + x.lama) || l.at(-1); return b ? b.ucap + Math.min(0.6, b.bicara / 2) : pos; };
  let intipan = null;
  const intip = (k) => { intipan = k; if (!f || !k?.isConnected) return; const [w, h] = ukuranPratinjau(e.film); k.width = Math.round(w / 2); k.height = Math.round(h / 2); lukis(k.getContext('2d', { alpha: false }), f, saatTeks(), k.width, k.height); };
  async function mulai(akhir = Infinity) {
    hentikan(); pajang(null); sampai = akhir;
    if (pos >= f.durasi - 0.1) pos = 0;
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), s = ctx.createBufferSource();
    let raf = 0, t0 = 0;
    jalan = true; putar.textContent = 'Jeda'; putar.classList.add('jeda');
    pemutar = () => { jalan = false; cancelAnimationFrame(raf); try { s.stop(); } catch {} ctx.close(); putar.textContent = 'Putar'; putar.classList.remove('jeda'); sinkron(f, pos, false, () => tampil()); };
    s.buffer = f.suara; s.connect(ctx.destination);
    await ctx.resume();
    if (!jalan) return;
    const dari = pos;
    t0 = ctx.currentTime; s.start(0, dari);
    const langkah = () => { if (!jalan) return; pos = dari + ctx.currentTime - t0; if (pos >= f.durasi) { pos = f.durasi; tampil(); hentikan(); return; } if (pos >= sampai) { pos = sampai - 0.02; tampil(); hentikan(); return; } tampil(); raf = requestAnimationFrame(langkah); };
    langkah();
  }
  geser.oninput = () => { hentikan(); pajang(null); pos = Number(geser.value); tampil(); };
  // Dibaca lagi setiap suara atau lamanya berubah. Kalau gagal, pesannya tampil di atas pratinjau sampai pilihannya diganti.
  const muat = () => ambilFilm(p, e).then((x) => { const baru = !f; f = x; if (baru) pos = Math.min(0.9, f.durasi); pos = Math.min(pos, f.durasi); info.remove(); gambarRuas(); geser.max = f.durasi; geser.disabled = putar.disabled = !!k; tampil(); intip(intipan); }).catch((x) => { info.textContent = x.kind ? x.message : 'Pratinjaunya gagal disiapkan. Muat ulang halaman, lalu coba lagi.'; info.classList.add('salah'); figur.append(info); if (!x.kind) console.warn(x); });
  const suaraBaru = () => { hentikan(); hasil(); muat(); }, figur = el('figure', { class: datar(e.film) ? 'lebar' : '' }, kanvas, info);
  const layarBaru = () => { hentikan(); [kanvas.width, kanvas.height] = ukuranPratinjau(e.film); figur.classList.toggle('lebar', datar(e.film)); tampil(); hasil(); };
  const tonton = el('div', { class: 'tonton' }, figur), kotak = el('div', { class: 'hasil' }), cap = teksUnggah(e), pesan = el('p', { role: 'status' });
  let awal = true;
  function hasil() {
    const h = videoKini(p, e);
    if (!awal) app.segarkan(p, e); // tombol di bawah layar ikut berubah
    awal = false;
    if (k) { kotak.replaceChildren(); return; }
    if (!bisaBuat()) { kotak.replaceChildren(el('p', { class: 'salah' }, TIDAK_BISA)); return; }
    kotak.replaceChildren(...(h ? [el('h2', {}, 'Videomu jadi'), el('p', {}, `${h.w} x ${h.h}, ${Math.round(h.detik)} detik, ${(h.blob.size / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB.`), tombol('Buka di Edit video', (x) => keEditor(x.currentTarget, h.blob), 'tautan', { id: 'ke-editor' })] : []));
  }
  // Hasilnya jadi bahan di editor, misalnya digabung dengan rekaman sendiri. Yang di sini tetap ada.
  async function keEditor(t, blob) { t.disabled = true; const { E, salah } = await mulaiEdit([new File([blob], namaFile(e), { type: 'video/mp4' })], (x) => { t.textContent = x; }); if (!t.isConnected) return; if (!E) { t.disabled = false; t.textContent = salah; return; } location.hash = `#/edit/${E.id}`; }
  hasil(); muat();
  return { info: null, dasar: el('div', { class: 'kendali' }, putar, el('div', { class: 'garis' }, potongan, geser), waktu), isi: [el('div', { class: 'studio' }, tonton,
    el('div', { class: 'aturan' }, kotak,
      k ? daftarVideo(p, e, k, keAdegan) : alatVideo(p, e, { klip: () => daftarVideo(p, e, k, keAdegan), tampil, hasil, suara: suaraBaru, susun: suaraBaru, layar: layarBaru, keAdegan, pajang, tombolPutar, intip }),
      lipat('Caption untuk unggahan', `cap${e.id}`, el('p', {}, e.cerita.caption), el('p', {}, e.cerita.tagar.join(' ')), el('div', { class: 'aksi' }, tombol('Salin caption', async () => { try { await salinTeks(cap); pesan.textContent = 'Caption tersalin.'; } catch { pesan.textContent = 'Belum bisa disalin.'; } })), pesan)))] };
}
