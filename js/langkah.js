// Bilah langkah berikutnya: satu tombol utama yang selalu ada di bawah layar episode, supaya pengguna tidak perlu mencari-cari.
import { otomatis as lukisSendiri, fotoTokoh, potretSendiri, perintahAdegan, bergambar } from './pelukis.js';
import { otomatis as bacaSendiri } from './narator.js';
import { perluRencana } from './gerak.js';
import { koreksi, semuaTemuan, perluDilihat, perluUlang } from './pemeriksa.js';
import { perluSuara, adaContoh, buatContoh, suaraDisetujui, setujuiSuara } from './kartusuara.js';
import { tokohLengkap, sudahSuara, bersuara } from './status.js';
import { tombolBacakan, langkahVideo } from './studio.js';
import { susun, tombolRekam } from './klip.js';
import { hargaCerita } from './narator.js';
import { bilahGratis, sisaGratis, keOtomatis } from './gratis.js';
import { simpan } from './simpan.js';
import { jejak } from './buku.js';
import { salin as salinTeks } from './perangkat.js';
import { bukaTugas } from './tim.js';
import { el, alat, tombol } from './ui.js';
import { prewed, nyata, bisu, aksi, urutanGambar, contohBaju } from './zaman.js';
import { momen, album, tanpaIde } from './momen.js';
import { edukasi, perluFakta, penutupPerlu, nilaiFakta } from './edukasi.js';
import { ulasan, raguUlas } from './ulas.js';
import { iklan, fotoProduk, gambarOrang } from './iklan.js';

export const NAMA = ['Ide', 'Cerita', 'Karakter', 'Gambar', 'Suara', 'Video'];
export const tahapnya = (e) => NAMA.map((n, i) => [i, i ? n : album(e) && !ulasan(e) ? 'Foto' : tanpaIde(e) ? 'Data' : n]).filter(([i]) => (i === 4 ? !bisu(e) : i === 2 ? !album(e) && !iklan(e) && !ulasan(e) : !album(e) || i < 2 || i > 3)); // kartun dan film realistis tanpa narator; album tidak digambar; iklan tanpa tahap Karakter
let app = null; // { setujui, mintaIde, tombolGambar, pilihFile, ke, buka, segarkan, catatan }
export const pasangLangkah = (x) => { app = x; };

export const suaraBeres = (e) => bisu(e) || !!e.suaraOk && (!!e.sunyi || sudahSuara(e) === e.cerita.adegan.length);
export const tahapKini = (e) => (e.gambarOk ? (suaraBeres(e) ? 5 : 4) : e.karakterOk ? 3 : e.setuju ? 2 : e.cerita || e.pilih !== null ? 1 : 0);
const disetujui = (e, n) => [true, e.setuju, e.karakterOk, e.gambarOk, suaraBeres(e), false][n];
export function setujuiKarakter(p, e) { e.karakterOk = true; setujuiSuara(p, e); jejak(p, `Wajah ${e.cerita.karakter.map((x) => x.nama).join(', ')} disetujui`); simpan(p, e); }
// Tahap berikutnya setelah tahap n disetujui: yang sudah beres dilewati.
function sesudah(p, e, n) {
  if (album(e)) return suaraBeres(e) ? 5 : 4;
  if (n === 1 && !(tokohLengkap(p, e) && suaraDisetujui(p, e))) return 2;
  if (n <= 2 && !e.gambarOk) return 3;
  return n <= 3 && !suaraBeres(e) ? 4 : 5;
}

// ---------- Menggambar sendiri di ChatGPT atau Gemini: dituntun satu gambar demi satu gambar ----------
const disalin = new Set(); // perintah yang sudah disalin
function pandu(p, e, b, nama, perintah, ke, lampiran) {
  const oto = keOtomatis(), l = panduan(p, e, b, nama, perintah, ke, lampiran);
  if (oto) l.tombol.push(oto);
  return l;
}
function panduan(p, e, b, nama, perintah, ke, lampiran) {
  const isinya = perintah(), sudah = disalin.has(isinya), galat = el('span', { class: 'k1' });
  const salin = async () => { try { await salinTeks(isinya); disalin.add(isinya); app.segarkan(p, e); } catch { galat.textContent = ' Belum bisa disalin. Ketuk sekali lagi.'; } };
  return sudah ? { teks: [el('b', {}, ke), ` Tempel di ChatGPT atau Gemini${lampiran ? `, lampirkan gambar ${lampiran}` : ''}. Simpan gambarnya, lalu masukkan ke sini.`, galat], tombol: [tombol(`Masukkan gambar ${nama}`, () => app.pilihFile(p, e, b), 'utama'), tombol('Salin lagi', salin)] }
    : { teks: [el('b', {}, ke), ` Salin perintah untuk ${nama}, lalu buat gambarnya di ChatGPT atau Gemini.`, galat], tombol: [tombol(`Salin perintah ${nama}`, salin, 'utama'), tombol('Sudah punya gambarnya', () => app.pilihFile(p, e, b))] };
}

// Film realistis hanya memakai gambar dari Pelukis: foto orang asli tidak boleh jadi pemeran atau digerakkan AI.
const butuhPelukis = () => { const oto = keOtomatis(); return { teks: 'Pemeran dan adegan film realistis selalu digambar AI. Pilih dulu Pelukisnya di Tim & provider.', tombol: [el('a', { class: 'utama', href: '#/tim', onclick: () => bukaTugas('pelukis') }, 'Pilih Pelukis'), ...(oto ? [oto] : [])] }; };

function isi(p, e, { lihat, kini, g }) {
  const c = e.cerita, setuju = (f) => tombol(`${NAMA[lihat]}nya oke, lanjut ke ${NAMA[sesudah(p, e, lihat)]}`, f, 'utama');
  const ya = (f) => setuju(() => { f(); simpan(p, e); app.ke(e, null); });
  if (!c) {
    if (g) return null; // pesannya sudah membawa tombol "Coba lagi"
    if (tanpaIde(e)) return { teks: 'Naskahnya belum sempat dibuat.', tombol: [tombol('Buat naskah', () => app.mintaCerita(p, e), 'utama')] };
    if (e.naskah) return { teks: e.naskah.persis ? 'Kalimatnya tidak diubah. Penulis hanya membaginya jadi adegan dan menggambarkan isinya.' : 'Penulis memadatkan bagian ini supaya muat, lalu membaginya jadi adegan.', tombol: [tombol('Susun adegannya', () => app.mintaCerita(p, e), 'utama')] };
    return e.ideas.length ? null : { teks: 'Idenya belum sempat dibuat.', tombol: [tombol('Buat ide', () => app.mintaIde(p, e), 'utama')] };
  }
  if (lihat < 5 && disetujui(e, lihat)) return { teks: `${NAMA[lihat]} sudah disetujui.`, tombol: [tombol(`Lanjut ke ${NAMA[kini]}`, () => app.ke(e, null), 'utama')] };
  const cocok = lihat === 1 && edukasi(e) ? c.adegan.filter((a) => nilaiFakta(e, a)[0] === 'cocok').length : 0;
  if (lihat === 1) return { teks: ulasan(e) ? (raguUlas(e).length ? 'Ada yang tidak cocok dengan catatanmu. Buka adegan yang bertanda, lalu betulkan.' : 'Baca isinya. Pastikan kelebihan, kekurangan, dan angkanya benar menurutmu.') : album(e) ? 'Baca kalimat tiap fotonya, lalu perbaiki yang kurang pas.' : iklan(e) ? 'Baca kalimat dan kejadian tiap adegannya. Pastikan semua yang ditulis tentang produkmu benar.' : e.edu ? (perluFakta(e).length || penutupPerlu(e) ? `${[perluFakta(e).length && `${perluFakta(e).length} adegan`, penutupPerlu(e) && 'kartu penutup'].filter(Boolean).join(' dan ')} belum terbukti dari sumbernya. Betulkan dulu yang bertanda.` : [el('b', {}, `${cocok} adegan cocok dengan sumbernya${cocok < c.adegan.length ? `, ${c.adegan.length - cocok} hanya cerita` : ''}.`), ' Pemeriksa bisa salah, jadi kamu yang memutuskan. ', tombol('Kartu penutup', () => document.querySelector('.ringkasfakta')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 'tautan')]) : momen(e) ? 'Baca dulu sampai pas untuk orangnya. Memperbaiki naskah jauh lebih murah daripada memperbaiki gambar.' : prewed(e) ? `Cek kejadian, baju, dan ${aksi(e) ? 'kalimat naratornya' : 'teksnya'}. Memperbaiki naskah jauh lebih murah daripada memperbaiki gambar.` : 'Baca ceritanya sampai pas. Memperbaiki naskah jauh lebih murah daripada memperbaiki gambar.', tombol: [setuju(() => app.setujui(p, e))] };
  if (lihat === 2) {
    const belum = c.karakter.filter((x) => !fotoTokoh(p, x.nama)), suara = bacaSendiri(p) ? perluSuara(e).filter((s) => !adaContoh(p, s)) : [], n = c.karakter.length, tanya = belum.length && bilahGratis(`#/p/${p.id}/${e.id}`);
    if (tanya) return tanya;
    if (belum.length && lukisSendiri()) return { teks: `${nyata(p) ? 'Dua pemeran rekaan digambar sekali, lalu dipakai di semua kehidupan.' : prewed(e) ? 'Wajah kalian digambar sekali, lalu dipakai di semua kehidupan.' : 'Tokohnya digambar sekali, lalu dipakai di semua adegan dan episode.'}${sisaGratis(belum.length)}`, tombol: [app.tombolGambar(belum.length > 1 ? `Gambar ${belum.length} tokoh` : `Gambar ${belum[0].nama}`, p, e, belum.map((x) => `t${x.nama}`), 'utama')] };
    if (belum.length && nyata(p)) return butuhPelukis();
    if (belum.length) return pandu(p, e, `t${belum[0].nama}`, belum[0].nama, () => potretSendiri(p, belum[0], app.catatan(e.id + `t${belum[0].nama}`)).perintah, `Tokoh ${n - belum.length + 1} dari ${n}.`, potretSendiri(p, belum[0]).lampiran.map(([s]) => s).join(' dan '));
    if (suara.length) { const h = hargaCerita(p); return { teks: 'Wajahnya sudah ada. Sekarang suaranya, dipakai di semua episode.', tombol: [tombol(`${suara.length > 1 ? `Buat ${suara.length} contoh suara` : `Buat contoh suara ${suara[0] || 'narator'}`}${h ? ` (paling banyak ${h})` : ''}`, () => buatContoh(p, e, suara), 'utama')] }; }
    const bicara = perluSuara(e).length && bacaSendiri(p);
    return { teks: nyata(p) ? 'Sudah cocok? Pemeran ini dipakai di semua kehidupan. Kalau belum, tulis yang perlu diubah, lalu gambar ulang.' : prewed(e) ? 'Sudah mirip kalian? Wajah ini dipakai di semua kehidupan. Kalau belum, tulis yang perlu diubah, lalu gambar ulang.' : `Pastikan wajah${bicara ? ' dan suaranya' : 'nya'} sudah cocok, karena dipakai di semua adegan dan episode.`, tombol: [ya(() => setujuiKarakter(p, e))] };
  }
  const belumI = (cek) => c.adegan.map((a, i) => (cek(a) ? -1 : i)).filter((i) => i >= 0), n = c.adegan.length;
  if (lihat === 3) {
    const belum = belumI((a) => a.foto || a.rekam), rekam = c.adegan.filter((a) => a.rekam), kosong = rekam.filter((a) => !a.video), m = n - rekam.length, tanya = belum.length && bilahGratis(`#/p/${p.id}/${e.id}`);
    if (tanya) return tanya;
    if (belum.length && lukisSendiri()) return { teks: `${belum.length === m ? iklan(e) ? 'Satu foto untuk tiap adegan. Pemeriksa langsung mencocokkan labelnya dengan foto aslimu.' : 'Satu gambar untuk tiap adegan. Pemeriksa langsung mengeceknya.' : `${m - belum.length} dari ${m} adegan sudah bergambar.`}${sisaGratis(belum.length)}`, tombol: [app.tombolGambar(belum.length === m ? 'Gambar semua' : `Gambar ${belum.length} sisanya`, p, e, belum.map((i) => `a${i}`), 'utama')] };
    if (belum.length && nyata(p)) return butuhPelukis();
    if (!lukisSendiri() && perluRencana(p, e)) return { teks: 'Penulis menyusun dulu gerakan tiap adegan yang akan jadi video.', tombol: [tombol('Susun gerakan', () => susun(p, e), 'utama')] };
    if (belum.length) {
      const i = belum.includes(app.buka.get(e.id) || 0) ? app.buka.get(e.id) || 0 : prewed(e) ? urutanGambar(c, belum)[0] : belum[0], a = c.adegan[i], temu = contohBaju(e, a);
      return pandu(p, e, `a${i}`, `adegan ${i + 1}`, () => perintahAdegan(p, e, a, app.catatan(`${e.id}a${i}`), false, koreksi(p, e, i)), `${n - belum.length} dari ${n} adegan sudah bergambar.`, [...(a.produk && fotoProduk(e).length ? ['foto produkmu'] : []), ...(iklan(e) && gambarOrang(c, a)?.foto ? [`adegan ${c.adegan.indexOf(gambarOrang(c, a)) + 1}`] : []), ...a.siapa.filter((s) => fotoTokoh(p, s)), ...bergambar(p, a).map((b) => b.nama), ...(temu?.foto ? [`adegan ${c.adegan.indexOf(temu) + 1}`] : [])].join(' dan '));
    }
    if (kosong.length) {
      const a = kosong.includes(c.adegan[app.buka.get(e.id)]) ? c.adegan[app.buka.get(e.id)] : kosong[0], i = c.adegan.indexOf(a);
      return { teks: [el('b', {}, `Rekaman ${rekam.length - kosong.length + 1} dari ${rekam.length}.`), ` ${a.gambar}`], tombol: [tombolRekam(p, e, a, 'utama', `Masukkan rekaman adegan ${i + 1}`)] };
    }
    const cek = perluDilihat(p, e) ? [] : [...new Set(semuaTemuan(p, e).filter((x) => x.berat).map((x) => x.i))], berat = cek.length, yang = berat === 1 ? `adegan ${cek[0] + 1}` : `${berat} adegan`;
    const ulang = berat && lukisSendiri() ? perluUlang(p, e) : [], ok = ya(() => { e.gambarOk = true; });
    if (ulang.length) { ok.className = 'biasa'; return { teks: `Pemeriksa menandai ${yang}. Perbaiki, atau lanjut kalau menurutmu sudah pas.`, tombol: [app.tombolGambar(`Perbaiki ${ulang.length === 1 ? `adegan ${ulang[0] + 1}` : `${ulang.length} adegan`}`, p, e, ulang.map((i) => `a${i}`), 'utama'), ok] }; }
    return { teks: berat ? `Pemeriksa menandai ${yang}. Lihat dulu sebelum lanjut.` : iklan(e) ? 'Baca label di tiap gambar. Kalau ada huruf yang salah atau yang aneh, gambar ulang adegan itu saja.' : `Semua adegan sudah ${rekam.length ? 'terisi' : 'bergambar'}. Kalau ada yang aneh, gambar ulang adegan itu saja.`, tombol: [ok] };
  }
  if (lihat === 4) {
    if (!suaraDisetujui(p, e)) return { teks: 'Suara tokohnya belum disetujui. Dengarkan contohnya dulu.', tombol: [tombol('Buka tahap Karakter', () => app.ke(e, 2), 'utama')] };
    const belum = belumI(bersuara), teksSaja = aksi(e) || e.momen || album(e) || iklan(e) || ulasan(e) ? tombol('Teks saja, tanpa narator', () => { e.sunyi = e.suaraOk = true; if (e.momen) e.momen.sunyi = true; simpan(p, e); app.ke(e, null); }) : null, kata = c.adegan.filter((a) => a.narasi.trim()).length;
    if (belum.length && bacaSendiri(p)) return { teks: belum.length === kata ? (aksi(e) ? `Narator membacakan ${kata} adegan dengan perasaan. Lama tiap adegan mengikuti suaranya.` : 'Narator membacakan semua adegan.') : `${kata - belum.length} dari ${kata} adegan sudah bersuara.`, tombol: [tombolBacakan(p, e, belum), teksSaja].filter(Boolean) };
    if (belum.length) return { teks: `Rekam atau masukkan suara tiap adegan. ${kata - belum.length} dari ${kata} sudah.`, tombol: [tombol(`Buka adegan ${belum[0] + 1}`, () => { app.buka.set(e.id, belum[0]); app.ke(e, 4); document.querySelector('.periksa')?.scrollIntoView({ block: 'start' }); }, 'utama'), teksSaja].filter(Boolean) };
    return { teks: aksi(e) ? 'Dengarkan dulu. Lama tiap adegan mengikuti suara ini.' : 'Dengarkan dulu. Kalau suaranya diganti nanti, video tokoh yang bicara harus dibuat ulang.', tombol: [ya(() => { e.suaraOk = true; })] };
  }
  return langkahVideo(p, e);
}
// Selama tim bekerja, bilahnya berisi kabar pekerjaannya.
export function bilah(p, e, x) {
  const pita = (siapa, teks, henti) => el('div', { class: 'bilah' }, el('div', { class: 'pita-kerja' }, alat(siapa), el('p', { role: 'status' }, teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), tombol('Berhenti', henti)), app.sekali.info(e));
  if (x.k) return x.k.sedang ? pita(x.k.siapa, x.k.teks, () => app.sekali.hentikan(e)) : null;
  if (app.sekali.jalan(e)) return pita('klaper', 'Menyiapkan langkah berikutnya', () => app.sekali.hentikan(e));
  const l = app.sekali.bilah(p, e, isi(p, e, x), x.lihat, x.kini);
  if (l?.tunggu) return el('div', { class: 'bilah' }, el('div', { class: 'pita-kerja' }, l.teks[0], el('p', { role: 'status' }, l.teks[1]), el('i', { class: 'jalan', 'aria-hidden': 'true' })));
  return l && el('div', { class: 'bilah', role: 'region', 'aria-label': 'Langkah berikutnya' }, l.teks ? el('p', {}, l.teks) : null, l.tombol.length ? el('div', { class: 'aksi' }, l.tombol) : null);
}
