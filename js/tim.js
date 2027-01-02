// Layar Tim & provider: tugas -> provider -> model.
import { jumlahGambar, jumlahDetail } from './zaman.js';
import { kunci, tim, simpanTim } from './simpan.js';
import { TUGAS, PROV, KATEGORI, SARAN, SUARA_GRATIS, mesinBibir, uang, tersambung, tes, login, daftar, daftarTerbuka, lupakanDaftar, lengkapiHarga } from './provider.js';
import { ukuranDurasi } from './durasi.js';
import { hargaSatu } from './pelukis.js';
import { pilihDetik } from './gerak.js';
import { memakai as saldoGratis } from './gratis.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tanyaDulu } from './ui.js';

const lihat = { tugas: 'penulis', prov: null, cari: '', bebas: false, semua: false, isiKunci: false };
let kabar = { teks: '', salah: false }, giliran = 0, gambarLayar = () => {};
export const bukaTugas = (tugas) => Object.assign(lihat, { tugas, prov: null, cari: '', semua: false, isiKunci: false });
export const beriKabar = (teks, salah = false) => { kabar = { teks, salah }; };

const ringkas = (m, prov) => ({ prov, id: m.id, nama: m.nama, kat: m.kat, harga: m.harga, pikir: m.pikir, biaya: m.biaya, maks: m.maks, r1k: m.r1k, lihat: m.lihat, detik: m.detik, sekali: m.sekali });
// Chat Produser bukan bagian dari biaya video, jadi menggantinya tidak melepas paket.
export function pakai(tugas, prov, m) { const t = tim(); if (tugas !== 'produser') delete t.paket; t.pilih[tugas] = ringkas(m, prov); return simpanTim(t); }

// ---------- Paket Praktis ----------
// Model tiap tugas kami yang tentukan. Total = satu video 45 detik dengan dua tokoh baru.
export const PAKET = [
  ['gratis', 'Gratis', 'Naskah dan suara dari model gratis. Gambarnya otomatis selama ada saldo gratis Pollinations, atau kamu buat di ChatGPT atau Gemini.'],
  ['hemat', 'Hemat', 'Naskah, pengecekan, gambar, dan suara semuanya otomatis. Videonya gambar bergerak.'],
  ['bagus', 'Bagus', 'Seperti Hemat, ditambah tiga adegan jadi video AI: dua beraksi, satu saat tokohnya bicara dengan bibir yang mengikuti suaranya.'],
];
const banyakGambar = () => ukuranDurasi(45).adegan + 2;
// Biaya video adegan: satu adegan aksi ±6,5 detik, satu ucapan ±5 detik.
async function hargaKlip(m, aksi, bicara) {
  if (!m.biaya || !m.detik) return null;
  const b = bicara ? await mesinBibir().catch(() => null) : null;
  return (m.biaya * pilihDetik(6.5, m.detik) + (m.sekali || 0)) * (b ? aksi : aksi + bicara) + (b ? b.biaya * 5 * bicara : 0);
}
export const hargaBicara = async () => { const b = await mesinBibir(tim().bibirRingan).catch(() => null); return b?.biaya ? b.biaya * 6 : null; };
export async function isiPaket(id) {
  const ambil = (tugas, prov = 'openrouter') => daftar(prov, tugas), bawaan = async (tugas) => ringkas((await ambil(tugas, 'jadiin'))[0], 'jadiin'), or = (m) => ringkas(m, 'openrouter');
  const [tulis, periksa, gambar, suara, video] = await Promise.all([ambil('penulis'), ambil('pemeriksa'), ambil('pelukis'), ambil('narator'), id === 'bagus' ? ambil('video').then((l) => l.find((m) => m.saran && m.biaya)) : bawaan('video')]);
  const saran = (tugas, l) => l.find((m) => m.saran), gratis = id === 'gratis', cari = {
    penulis: gratis ? tulis.find((m) => m.gratisan) : saran('penulis', tulis), pemeriksa: gratis ? periksa.find((m) => m.kat === 0) : saran('pemeriksa', periksa),
    pelukis: gratis ? null : saran('pelukis', gambar), narator: suara.find((m) => m.id === SUARA_GRATIS) || (gratis ? suara.find((m) => m.kat === 0) : null) };
  if (!cari.penulis) throw new Error('Model Penulis untuk paket ini sedang tidak tersedia di OpenRouter. Coba lagi nanti, atau pilih lewat Atur sendiri.');
  if (!gratis && !cari.pelukis) throw new Error('Model gambar untuk paket ini sedang tidak tersedia di OpenRouter. Coba lagi nanti, atau pilih lewat Atur sendiri.');
  if (!video) throw new Error('Model video untuk paket ini sedang tidak tersedia di OpenRouter. Pilih paket Hemat dulu.');
  const pilih = { video: id === 'bagus' ? or(video) : video };
  for (const [t, m] of Object.entries(cari)) pilih[t] = m ? or(m) : await bawaan(t);
  const produser = tim().pilih.produser; pilih.produser = gratis && produser.kat > 0 ? await bawaan('produser') : produser; // pilihan sendiri tetap, asal paket Gratis tetap gratis
  if (gratis && saldoGratis()) pilih.pelukis = tim().pilih.pelukis; // tetap memakai gambar otomatis yang sudah dipilih
  return { pilih, total: (pilih.penulis.biaya || 0) + (pilih.pemeriksa.biaya || 0) + (gratis ? 0 : pilih.pelukis.biaya || 0) * banyakGambar() + (pilih.narator.biaya || 0) + (id === 'bagus' ? await hargaKlip(video, 2, 1) : 0) };
}
export async function pasangPaket(id) {
  const { pilih, total } = await isiPaket(id), t = tim();
  Object.assign(t, { cara: 'praktis', paket: id, versi: SARAN.versi, total, pilih });
  if (!simpanTim(t)) throw new Error('Pilihanmu belum bisa disimpan.');
}
// Pilihan Jadiin berubah: tim Praktis ikut, asal biayanya tidak naik. Kalau naik, pengguna yang memutuskan di layar Tim.
export async function segarkanPaket() {
  const t = tim();
  if (t.cara !== 'praktis' || !t.paket || t.versi === SARAN.versi || !tersambung('openrouter')) return;
  try { const { total } = await isiPaket(t.paket); if (total <= (t.total || 0) * 1.05 + 1e-6) await pasangPaket(t.paket); } catch {}
}
// Perkiraan biaya satu video dengan tim sekarang. null = ada yang harganya tidak diketahui.
export async function kiraVideo(durasi = 45, tokohBaru = 2, gerak = 'gambar', bicara = false, sunyi = false) {
  const n = ukuranDurasi(durasi).adegan, klip = gerak === 'video' ? n : gerak === 'semi' ? (n >= 6 ? 3 : 2) : 0, ucap = !bicara ? 0 : gerak === 'video' ? Math.round(n / 3) : klip > 2 ? 1 : 0;
  const p = tim().pilih, h = await hargaSatu().catch(() => null), l = [['penulis', p.penulis.biaya], ['pemeriksa', p.pemeriksa.biaya], ...(sunyi ? [] : [['narator', p.narator.biaya]]), ['pelukis', h && h * (n + tokohBaru)], ...(klip && p.video.prov === 'openrouter' ? [['video', await hargaKlip(p.video, klip - ucap, ucap)]] : [])];
  return l.some(([t, x]) => p[t].kat > 0 && !x) ? null : l.reduce((s, [t, x]) => s + (p[t].kat > 0 ? x : 0), 0);
}
// Prewedding: n kehidupan. Film realistis: semua adegan jadi video, kecuali yang diisi rekaman sendiri dan gambar detail di Komposisi film. Kartun: semua pertemuan kecuali yang terakhir, ditambah pernikahannya, jadi video.
export async function kiraPrewed(n, gerak, wajah = 2, rekam = false, laga = false, luas = false) {
  const gambar = jumlahGambar(n, rekam, laga, luas), klip = gerak === 'video' ? gambar - (luas ? jumlahDetail(n, rekam) : 0) : gerak === 'semi' ? n : 0, p = tim().pilih, h = await hargaSatu().catch(() => null), l = [['penulis', p.penulis.biaya], ['pemeriksa', p.pemeriksa.biaya], ['pelukis', h && h * (gambar + wajah)], ...(laga ? [['narator', p.narator.biaya]] : []), ...(klip && p.video.prov === 'openrouter' ? [['video', await hargaKlip(p.video, klip, 0)]] : [])];
  return l.some(([t, x]) => p[t].kat > 0 && !x) ? null : l.reduce((s, [t, x]) => s + (p[t].kat > 0 ? x : 0), 0);
}
// Iklan produk: n adegan, tanpa gambar tokoh.
export async function kiraIklan(n, gerak) {
  const klip = gerak === 'video' ? n : gerak === 'semi' ? (n >= 6 ? 3 : 2) : 0, p = tim().pilih, h = await hargaSatu().catch(() => null), l = [['penulis', p.penulis.biaya], ['pemeriksa', p.pemeriksa.biaya], ['narator', p.narator.biaya], ['pelukis', h && h * n], ...(klip && p.video.prov === 'openrouter' ? [['video', await hargaKlip(p.video, klip, 0)]] : [])];
  return l.some(([t, x]) => p[t].kat > 0 && !x) ? null : l.reduce((s, [t, x]) => s + (p[t].kat > 0 ? x : 0), 0);
}
// Video momen dari foto sendiri: hanya Penulis dan Narator yang bekerja.
export async function kiraAlbum() {
  const p = tim().pilih, l = ['penulis', 'narator'];
  return l.some((t) => p[t].kat > 0 && !p[t].biaya) ? null : l.reduce((s, t) => s + (p[t].kat > 0 ? p[t].biaya : 0), 0);
}
// Model yang dipakai bermasalah: tawarkan satu pengganti yang sudah dites. Tidak pernah pindah sendiri.
export async function pengganti(tugas) {
  const kini = tim().pilih[tugas];
  if (!tersambung('openrouter') || !SARAN.model[tugas]) return null;
  const l = await daftar('openrouter', tugas), m = SARAN.model[tugas].map((id) => l.find((x) => x.id === id)).find((x) => x && !(kini.prov === 'openrouter' && kini.id === x.id));
  return m ? { nama: m.nama, harga: m.harga, kat: m.kat, pasang: () => pakai(tugas, 'openrouter', m) } : null;
}

// Praktis dengan provider lain: satu provider untuk semua yang bisa ia kerjakan. Video tetap gambar bergerak (gratis) karena video AI mahal.
export async function susunPraktis(prov) {
  const t = tim();
  t.cara = 'praktis'; delete t.paket;
  for (const tugas of Object.keys(TUGAS)) {
    const p = tugas !== 'video' && PROV[prov].bisa.includes(tugas) ? prov : 'jadiin';
    if (p === 'jadiin' && tugas === 'penulis') continue;
    if (tugas === 'produser') { t.pilih.produser = ringkas((await daftar('jadiin', tugas))[0], 'jadiin'); continue; } // ikut Penulis
    let m = null;
    if (tugas === 'pemeriksa') { // yang gratis dan bisa melihat gambar, kalau ada; selain itu ikut Penulis
      m = (await daftar(p, tugas).catch(() => [])).find((x) => x.kat < 2);
      t.pilih.pemeriksa = m ? ringkas(m, p) : ringkas((await daftar('jadiin', tugas))[0], 'jadiin');
      continue;
    }
    try { m = (await daftar(p, tugas))[0]; } catch (e) { if (tugas === 'penulis') throw e; }
    if (!m) { if (tugas === 'penulis') throw new Error(`${PROV[prov].nama} tidak punya model yang cocok untuk Penulis.`); m = (await daftar('jadiin', tugas))[0]; t.pilih[tugas] = ringkas(m, 'jadiin'); } else t.pilih[tugas] = ringkas(m, p);
  }
  if (!simpanTim(t)) throw new Error('Pilihanmu belum bisa disimpan.');
}

// Setelah provider baru tersambung: kalau Penulis belum punya provider yang jalan, pakai yang ini, asal tidak berbayar.
export async function setelahSambung(prov) {
  lupakanDaftar(prov);
  lihat.prov = prov; lihat.isiKunci = false;
  if (!PROV[prov].bisa.includes(lihat.tugas)) lihat.tugas = PROV[prov].bisa[0];
  if (PROV[prov].nanti) { beriKabar(`Kunci ${PROV[prov].nama} tersimpan. Belum dipakai: sambungannya masih kami siapkan.`); return; }
  let teks = await tes(prov);
  if (tim().cara === 'praktis' && prov === 'openrouter') {
    if (!tersambung(tim().pilih.penulis.prov) || tim().pilih.penulis.prov === 'openrouter' && !tim().paket) { await pasangPaket('gratis'); teks += ' Timmu memakai paket Gratis. Pilih paket lain kalau mau semuanya otomatis.'; }
  } else if (tim().cara === 'praktis') { await susunPraktis(prov); teks += ' Timmu sekarang memakai provider ini.'; }
  else if (PROV[prov].bisa.includes('penulis') && !tersambung(tim().pilih.penulis.prov)) {
    const m = (await daftar(prov, 'penulis')).find((x, i) => (prov === 'openrouter' ? x.gratisan : !i));
    if (m && m.kat < 2) { pakai('penulis', prov, m); teks += ` Penulis sekarang memakai ${m.nama}.`; } else teks += ' Pilih modelnya di daftar.';
  }
  beriKabar(teks);
}
export async function kerjakan(tugas) {
  beriKabar('Sebentar, sedang dicek.'); gambarLayar();
  try { await tugas(); } catch (e) { beriKabar(e.kind || e.message ? e.message : 'Ada yang salah. Coba lagi.', true); }
  gambarLayar();
}

export const statusProv = (id) => ({ bawaan: 'Bawaan', pc: 'Khusus versi PC' }[PROV[id].cara] || (tersambung(id) ? 'Tersambung' : PROV[id].cara === 'login' ? 'Login' : 'Isi kunci'));

export function sambungan(id) {
  const p = PROV[id];
  if (p.cara === 'bawaan') return null;
  if (p.cara === 'pc') return el('p', {}, 'Login dengan langganan ChatGPT direncanakan untuk versi PC, karena aturannya butuh app yang berjalan di komputermu.');
  const pranala = (url, teks) => el('a', { href: url, target: '_blank', rel: 'noopener' }, teks);
  if (tersambung(id)) {
    return el('div', { class: 'sambung' }, el('div', { class: 'aksi' },
      p.nanti ? null : tombol('Tes sambungan', () => kerjakan(async () => { beriKabar(await tes(id)); })),
      tombol('Putuskan', () => tanyaDulu(`Putuskan ${p.nama}? Kuncinya dihapus dari perangkat ini.`, 'Putuskan', () => { kunci.isi(id, ''); lupakanDaftar(id); beriKabar(`${p.nama} diputus. Untuk mematikan kuncinya sepenuhnya, hapus juga di situs ${p.nama}.`); gambarLayar(); }))),
      p.nanti ? el('p', {}, 'Belum dipakai. Sambungannya masih kami siapkan.') : null);
  }
  const buka = p.cara === 'kunci' || lihat.isiKunci;
  const masuk = el('input', { id: 'kunci', type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: p.awalan ? `${p.awalan}...` : '' });
  const simpanKunci = () => {
    const v = masuk.value.trim();
    const salah = !v ? 'Kuncinya masih kosong.' : /[^\x21-\x7e]/.test(v) ? 'Kunci tidak boleh berisi spasi atau huruf khusus.' : p.awalan && !v.startsWith(p.awalan) ? `Kunci ${p.nama} harus berawalan ${p.awalan}.` : '';
    if (salah) { beriKabar(salah, true); gambarLayar(); document.getElementById('kunci')?.focus(); return; }
    kerjakan(async () => {
      if (!kunci.isi(id, v)) throw new Error('Browser menolak menyimpan. Matikan mode penyamaran, lalu coba lagi.');
      try { await setelahSambung(id); } catch (e) { if (e.kind === 'key') kunci.isi(id, ''); throw e; }
    });
  };
  masuk.onkeydown = (e) => { if (e.key === 'Enter') simpanKunci(); };
  return el('div', { class: 'sambung' },
    p.cara === 'login' ? el('div', { class: 'aksi' }, tombol(`Login ke ${p.nama}`, () => kerjakan(() => login(id)), 'utama'), buka ? null : tombol('Isi kunci sendiri', () => { lihat.isiKunci = true; gambarLayar(); document.getElementById('kunci').focus(); })) : null,
    buka ? el('div', {}, el('label', { for: 'kunci' }, `Kunci ${p.nama}`), el('div', { class: 'isian' }, masuk, tombol('Simpan', simpanKunci, p.cara === 'login' ? 'biasa' : 'utama')),
      el('p', {}, 'Kunci adalah kata sandi khusus untuk app. Ambil di ', pranala(p.ambil, new URL(p.ambil).host), '. Hanya disimpan di perangkat ini.')) : null);
}

function barisModel(m, prov, tugas) {
  const kini = tim().pilih[tugas], ket = [m.tanda, m.ket, m.gratisan && !m.tanda && 'Pilihan kami untuk yang gratis'].filter(Boolean).join('. '), cap = m.saran ? 'Saran Jadiin' : m.dites === false ? 'Belum dites' : m.dites ? 'Sudah dites' : '';
  return el('label', { class: 'baris' }, el('input', { type: 'radio', name: 'model', value: m.id, checked: kini.prov === prov && kini.id === m.id, disabled: !tersambung(prov) || tugas === 'video' && prov !== 'jadiin' && (prov !== 'openrouter' || !m.biaya),
    onchange: () => { beriKabar(pakai(tugas, prov, m) ? `${TUGAS[tugas].nama} memakai ${m.nama}.` : 'Pilihanmu belum bisa disimpan.'); gambarLayar(); } }),
  el('span', {}, m.nama, cap ? ' ' : null, cap ? el('i', { class: m.saran ? 'cap saran' : 'cap' }, cap) : null, ket ? el('small', {}, ket) : null), el('em', { 'data-id': m.id }, m.harga));
}
async function isiModel(kotak, prov, tugas) {
  const g = ++giliran, p = PROV[prov];
  if (p.nanti || p.cara === 'pc' || (!tersambung(prov) && !daftarTerbuka(prov))) { kotak.replaceChildren(el('p', { class: 'catatan' }, p.cara === 'pc' ? '' : p.nanti ? 'Belum bisa dipakai. Daftar modelnya menyusul.' : 'Daftar modelnya muncul setelah tersambung.')); return; }
  const tunggu = setTimeout(() => { if (g === giliran) kotak.replaceChildren(el('p', { class: 'catatan' }, `Mengambil daftar model ${p.nama}.`)); }, 150);
  let l;
  try { l = await daftar(prov, tugas); } catch (e) {
    clearTimeout(tunggu);
    if (g === giliran) kotak.replaceChildren(el('p', { class: 'salah' }, e.kind ? e.message : 'Daftar model gagal dibaca.'), tombol('Coba lagi', () => isiModel(kotak, prov, tugas)));
    return;
  }
  clearTimeout(tunggu);
  if (g !== giliran) return;
  const q = lihat.cari.toLowerCase(), isi = l.filter((m) => (!lihat.bebas || m.kat < 2) && `${m.nama} ${m.id}`.toLowerCase().includes(q));
  const kini = tim().pilih[tugas], bagian = [];
  if (kini.prov === prov && tersambung(prov) && !l.some((m) => m.id === kini.id)) bagian.push(el('p', { class: 'salah' }, `${kini.nama} sudah tidak ada di ${p.nama}. Pilih model lain.`));
  KATEGORI.forEach(([nama, ket], k) => {
    const m = isi.filter((x) => x.kat === k), maks = lihat.semua || q ? 1e9 : 8;
    if (!m.length) return;
    // Model yang sedang dipakai selalu terlihat.
    const tampil = m.filter((x, i) => i < maks || (kini.prov === prov && x.id === kini.id));
    bagian.push(...(m[0].id === 'ikut' ? [] : [el('h3', { class: `k${k}` }, nama), el('p', {}, ket)]), ...tampil.map((x) => barisModel(x, prov, tugas)));
    if (tampil.length < m.length) bagian.push(tombol(`Tampilkan ${m.length - tampil.length} lagi`, () => { lihat.semua = true; isiModel(kotak, prov, tugas); }, 'tautan'));
  });
  if (!isi.length) bagian.push(el('p', { class: 'catatan' }, l.length ? 'Tidak ada model yang cocok dengan pencarianmu.' : `${p.nama} tidak punya model untuk tugas ini.`));
  if (prov === 'openrouter' && tugas === 'pelukis') bagian.push(el('p', { class: 'catatan' }, 'Harga adalah perkiraan untuk satu gambar. "cek harga" berarti biayanya dihitung per pemakaian. ', el('a', { href: p.harga, target: '_blank', rel: 'noopener' }, 'Lihat harga resminya')));
  else if (l.some((m) => m.harga === 'cek harga')) bagian.push(el('p', { class: 'catatan' }, `${p.nama} tidak mengirim harga di daftarnya. `, el('a', { href: p.harga, target: '_blank', rel: 'noopener' }, 'Lihat harga resminya')));
  if (['penulis', 'pemeriksa', 'narator', 'produser'].includes(tugas) && l.some((m) => m.harga.startsWith('±'))) bagian.push(el('p', { class: 'catatan' }, `Tanda ± berarti perkiraan untuk satu ${tugas === 'produser' ? 'pertanyaan' : 'cerita'}.` + (tugas !== 'narator' ? ' Model yang berpikir panjang bisa lebih mahal.' : '')));
  kotak.replaceChildren(...bagian);
  kembalikanFokus();
  if (prov === 'openrouter' && tugas === 'pelukis') {
    const ada = new Map([...kotak.querySelectorAll('em[data-id]')].map((x) => [x.dataset.id, x]));
    lengkapiHarga(isi.filter((m) => ada.has(m.id)), (m) => { ada.get(m.id).textContent = m.harga; });
  }
}

function sendiri() {
  const t = tim(), bisa = Object.keys(PROV).filter((id) => PROV[id].bisa.includes(lihat.tugas));
  if (!bisa.includes(lihat.prov)) lihat.prov = t.pilih[lihat.tugas].prov;
  const kotak = el('div', { id: 'model' }), segarkan = () => isiModel(kotak, lihat.prov, lihat.tugas);
  segarkan();
  return [
    el('div', { class: 'tugas' }, Object.entries(TUGAS).map(([id, x]) => el('button', { type: 'button', 'aria-pressed': String(id === lihat.tugas), onclick: () => { Object.assign(lihat, { tugas: id, prov: null, cari: '', semua: false, isiKunci: false }); beriKabar(''); gambarLayar(); } }, alat(x.ikon), el('b', {}, x.nama), el('small', {}, t.pilih[id].nama)))),
    el('div', { class: 'prov' }, bisa.map((id) => el('button', { type: 'button', class: tersambung(id) ? 'on' : '', 'aria-pressed': String(id === lihat.prov), onclick: () => { Object.assign(lihat, { prov: id, cari: '', semua: false, isiKunci: false }); beriKabar(''); gambarLayar(); } }, PROV[id].nama, el('small', {}, statusProv(id))))),
    el('div', { class: 'model' }, pesan(), sambungan(lihat.prov),
      lihat.tugas === 'video' && lihat.prov !== 'jadiin' ? el('p', { class: 'catatan' }, 'Daftar ini hanya berisi model yang bisa memulai video dari gambarmu, tegak maupun mendatar. ' + (lihat.prov === 'openrouter' ? 'Bibir tokoh yang bicara selalu memakai HeyGen Avatar, karena model lain bibirnya tidak pas di tes kami.' : 'Belum bisa dipakai langsung dari sini. Pakai OpenRouter, atau buat videonya di Google Flow lalu masukkan di tahap Video.')) : null,
      PROV[lihat.prov].cara === 'pc' || PROV[lihat.prov].nanti ? null : el('div', { class: 'saring' }, el('input', { type: 'search', 'aria-label': 'Cari model', placeholder: 'Cari model', value: lihat.cari, oninput: (e) => { lihat.cari = e.target.value; segarkan(); } }),
        el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: lihat.bebas, onchange: (e) => { lihat.bebas = e.target.checked; segarkan(); } }), el('span', {}), 'Tanpa isi saldo')), kotak),
  ];
}
export const pesan = () => el('p', { role: 'status', class: kabar.salah ? 'salah' : 'kabar', hidden: !kabar.teks }, kabar.teks);

const ISI = new Map(); // paket -> janji isinya, supaya totalnya bisa ditampilkan sebelum dipilih
export const intipPaket = (id) => { if (!ISI.has(id)) { const j = isiPaket(id); j.catch(() => ISI.delete(id)); ISI.set(id, j); } return ISI.get(id); };
export function pilihPaket() {
  const t = tim(), siap = tersambung('openrouter');
  return el('div', { class: 'paket', role: 'group', 'aria-label': 'Paket' }, PAKET.map(([id, nama, ket]) => {
    const harga = el('em', {}, '');
    intipPaket(id).then(({ total }) => { harga.textContent = total ? `±${uang(total)} per video` : '$0'; }).catch(() => {});
    return el('button', { type: 'button', disabled: !siap, 'aria-pressed': String(t.paket === id), onclick: () => kerjakan(async () => { await pasangPaket(id); beriKabar(`Timmu memakai paket ${nama}.`); }) }, el('b', {}, nama), harga, el('span', {}, ket));
  }));
}
function praktis() {
  const t = tim(), bisa = Object.keys(PROV).filter((id) => PROV[id].bisa.includes('penulis') && PROV[id].cara !== 'pc').sort((a, b) => (b === 'openrouter') - (a === 'openrouter'));
  const id = bisa.includes(lihat.prov) ? lihat.prov : t.paket || !tersambung(t.pilih.penulis.prov) ? 'openrouter' : t.pilih.penulis.prov, or = id === 'openrouter';
  lihat.prov = id;
  const dipakai = t.pilih.penulis.prov === id && !t.paket;
  return [
    el('div', { class: 'prov' }, bisa.map((x) => el('button', { type: 'button', class: tersambung(x) ? 'on' : '', 'aria-pressed': String(x === id), onclick: () => { lihat.prov = x; lihat.isiKunci = false; beriKabar(''); gambarLayar(); } }, PROV[x].nama, el('small', {}, statusProv(x))))),
    el('div', { class: 'model' }, pesan(),
      or && !tersambung(id) ? el('p', {}, 'Login sekali, lalu semua tugas terisi dengan model yang sudah kami tes.') : null, sambungan(id),
      or ? [pilihPaket(), t.paket && t.versi !== SARAN.versi ? el('p', { class: 'k1' }, 'Ada susunan baru untuk paketmu, tapi biayanya naik. Ketuk paketnya lagi kalau mau memakainya.') : null,
        el('p', { class: 'catatan' }, 'Perkiraan untuk video 45 detik dengan dua tokoh baru. Hemat dan Bagus memakai saldo OpenRouter-mu, dan harga tiap video adegan tampil dulu sebelum dibuat.')]
        : tersambung(id) && !dipakai ? tombol(`Pakai ${PROV[id].nama} untuk semua`, () => kerjakan(async () => { await susunPraktis(id); beriKabar(`Timmu sekarang memakai ${PROV[id].nama}.`); }), 'utama') : null,
      el('h2', {}, 'Timmu sekarang'),
      Object.entries(TUGAS).map(([k, x]) => el('div', { class: 'baris' }, alat(x.ikon), el('span', {}, x.nama, el('small', {}, `${t.pilih[k].nama}, ${PROV[t.pilih[k].prov].nama}`)), (() => { const m = t.pilih[k].id === 'ikut' ? t.pilih.penulis : t.pilih[k]; return el('em', { class: `k${m.kat}` }, KATEGORI[m.kat][0], el('small', {}, t.pilih[k].harga)); })())),
      el('p', { class: 'catatan' }, 'Mengedit video dan musiknya dikerjakan Jadiin sendiri di perangkatmu, tanpa biaya.')),
  ];
}

// Layar digambar ulang setelah tiap pilihan; kembalikan fokus supaya pemakai keyboard tidak terlempar ke atas.
export const pakaiLayar = (ulang) => { const a = document.activeElement; fokus = a?.closest('.tim') ? tanda(a) : ''; gambarLayar = ulang; };
const tanda = (e) => `${e.tagName}|${e.type === 'radio' ? e.name + e.value : ''}|${e.firstChild?.textContent || ''}${e.children[1]?.textContent || ''}`;
let fokus = '';
export function kembalikanFokus() {
  if (!fokus || (document.activeElement && document.activeElement !== document.body && document.activeElement.id !== 'layar')) return;
  const e = [...document.querySelectorAll('.tim button, .tim input')].find((x) => tanda(x) === fokus);
  if (e) { fokus = ''; e.focus({ preventScroll: true }); }
}
// Tempat asal pengguna, supaya bisa kembali ke pekerjaannya. Disimpan karena login memuat ulang halaman.
const ASAL = 'jadiin.asal';
export const catatAsal = (h) => { try { if (h) sesi.setItem(ASAL, h); else sesi.removeItem(ASAL); } catch {} };
function kembali() {
  let h = '';
  try { h = sesi.getItem(ASAL) || ''; } catch {}
  return h ? el('div', { class: 'bilah' }, el('div', { class: 'aksi' }, el('a', { class: tersambung(tim().pilih.penulis.prov) ? 'utama' : 'biasa', href: h }, h === '#/' ? 'Kembali ke idemu' : 'Kembali ke episode'))) : null;
}
export function layarTim(layar, ulang) {
  pakaiLayar(ulang);
  document.title = 'Tim & provider - Jadiin';
  const cara = tim().cara, ganti = (c) => { const t = tim(); t.cara = c; simpanTim(t); lihat.prov = null; beriKabar(''); gambarLayar(); };
  layar.replaceChildren(el('section', { class: `tim ${cara}` },
    el('header', {}, el('div', {}, el('h1', {}, 'Tim & provider'), el('p', {}, cara === 'praktis' ? 'Kami yang memilihkan model terbaik untuk tiap tugas.' : 'Pilih sendiri modelnya. Hanya yang cocok untuk tugasnya yang tampil.', ' ', el('a', { href: cara === 'praktis' ? '#/panduan' : '#/panduan/model' }, 'Bingung? Buka panduan'))),
      el('div', { class: 'segmen' }, [['praktis', 'Praktis'], ['sendiri', 'Atur sendiri']].map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'cara', checked: cara === v, onchange: () => ganti(v) }), el('span', {}, n))))),
    ...(cara === 'praktis' ? praktis() : sendiri()), kembali()));
  kembalikanFokus();
  const strip = layar.querySelector('.prov'), kini = strip.querySelector('[aria-pressed=true]');
  if (kini) strip.scrollLeft = kini.offsetLeft - strip.offsetLeft - 16;
}
