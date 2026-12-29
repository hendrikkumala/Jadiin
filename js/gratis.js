// Gambar otomatis di paket Gratis, dibayar saldo gratis (Quest) akun Pollinations milik pengguna.
// Aturannya: saldo dicek sebelum tiap gambar, berhenti begitu saldo gratisnya habis, dan saldo berbayar tidak disentuh tanpa izin.
// Pollinations tidak menulis saldo mana yang dipotong lebih dulu, karena itu akun yang juga punya saldo berbayar ditanya sekali.
import { tim, simpanTim, polosTim } from './simpan.js';
import { gagal, daftar, tersambung, login, uang, saldoPollinations } from './provider.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol, tanyaDulu } from './ui.js';

export const HADIAH = 'https://enter.pollinations.ai/quests';
// Dua gambar dikerjakan bersamaan, dan angka di Pollinations bisa telat turun. Jadi yang sedang dipakai dihitung juga di sini.
let terbang = 0, sisa = Infinity, akhir = 0;
let saldo = null, waktu = 0, salah = '', janji = null, sibuk = '', galat = '', app = { ulang() {}, segar() {} };
export const pasangGratis = (x) => { app = x; };

export const memakai = () => { const m = tim().pilih.pelukis; return m.prov === 'pollinations' && m.kat === 1; };
const biaya = () => tim().pilih.pelukis.biaya || 0.001;
const paketGratis = () => tim().paket === 'gratis';

function cekSaldo() {
  return (janji ||= saldoPollinations().then((s) => { if (!terbang && Date.now() - akhir > 10000) sisa = Infinity; saldo = { ...s, gratis: Math.min(s.gratis, sisa) }; salah = ''; }, (x) => { saldo = null; salah = x.kind || 'jaringan'; throw x; }).finally(() => { waktu = Date.now(); janji = null; }));
}
// Saldo berbayarnya tidak mungkin terpotong, jadi gambarnya dicatat $0.
export const pastiGratis = () => !!saldo && (!saldo.bayar || saldo.hanyaGratis);
export const lupakanSaldo = () => { saldo = null; salah = ''; waktu = 0; if (!terbang) sisa = Infinity; };
const habis = () => (saldo.terkunci ? 'Saldo gratis Pollinations-mu masih dikunci mereka sampai pembelian pertama.' : `Saldo gratis Pollinations-mu ${saldo.gratis > 0 ? `tinggal ${uang(saldo.gratis)}` : 'habis'}.`);
const cukup = () => !saldo.terkunci && saldo.gratis >= biaya() - 1e-9;
// Dipanggil Pelukis sebelum tiap gambar. Hasilnya dipanggil setelah selesai: true kalau jelas ditolak, jadi tidak ditagih.
export async function jagaSaldo() {
  await cekSaldo();
  if (!saldo.tampak) throw gagal('key', 'Pollinations tidak memberi tahu saldomu, jadi gambarnya belum dibuat. Login lagi, dan biarkan izin melihat saldo tetap menyala.');
  if (!cukup()) throw gagal('saldo', `${habis()} Sisa gambarnya bisa kamu buat sendiri di ChatGPT atau Gemini.`);
  if (perluIzin()) throw gagal('izin', 'Akun Pollinations-mu juga punya saldo berbayar. Ketuk tombol gambarnya lagi untuk memberi izin.');
  const harga = biaya();
  sisa = saldo.gratis -= harga; terbang++; akhir = Date.now();
  waktu = 0; // setelah gambar ini saldonya berubah, jadi angka di layar diambil ulang
  return (ditolak) => { terbang--; akhir = Date.now(); if (ditolak) sisa += harga; };
}
const perluIzin = () => saldo.bayar > 0 && !saldo.hanyaGratis && !tim().izinBayar;
// Dipanggil saat tombol gambar diketuk.
export async function izinDulu(lanjut) {
  if (!memakai()) { lanjut(); return; }
  try { await cekSaldo(); } catch { lanjut(); return; } // masalahnya dijelaskan Pelukis
  if (!saldo.tampak || !cukup() || !perluIzin()) { lanjut(); return; }
  tanyaDulu(`Akun Pollinations-mu juga punya saldo berbayar ${uang(saldo.bayar)}. Mereka tidak menjamin saldo gratis yang dipotong lebih dulu. Lanjut menggambar?`, 'Lanjut', () => { const t = tim(); t.izinBayar = true; simpanTim(t); lanjut(); });
}

// ---------- Pilihan di bilah bawah ----------
async function pasangOtomatis() {
  sibuk = 'Menyiapkan gambar otomatis'; galat = ''; app.ulang();
  try {
    const m = (await daftar('pollinations', 'pelukis')).filter((x) => x.kat === 1 && x.biaya).sort((a, b) => !!b.saran - !!a.saran)[0];
    if (!m) throw gagal('model', 'Pollinations sedang tidak punya model gambar yang menerima saldo gratis.');
    const t = tim();
    delete t.sendiriGambar;
    t.pilih.pelukis = { prov: 'pollinations', id: m.id, nama: m.nama, kat: m.kat, harga: m.harga, biaya: m.biaya };
    if (!simpanTim(t)) throw gagal('simpan', 'Pilihanmu belum bisa disimpan.');
    await cekSaldo().catch(() => {});
  } catch (x) { galat = x.kind ? x.message : 'Belum berhasil. Coba lagi.'; }
  sibuk = ''; app.ulang();
}
function buatSendiri() {
  const t = tim();
  t.sendiriGambar = true; t.pilih.pelukis = polosTim('pelukis'); galat = '';
  simpanTim(t); app.ulang();
}
const masuk = () => { login('pollinations').catch(() => { galat = 'Login belum bisa dibuka. Coba lagi.'; app.ulang(); }); };
const otomatis = () => (tersambung('pollinations') ? pasangOtomatis() : masuk());
const pesanGalat = () => (galat ? el('span', { class: 'k1' }, ` ${galat}`) : null);
// Bilah yang menggantikan langkah menggambar, kalau ada yang harus dipilih atau dibereskan dulu. null = lanjut seperti biasa.
export function bilahGratis(ke) {
  if (sibuk) return { teks: [alat('kamera'), sibuk], tombol: [], tunggu: true };
  if (!memakai()) {
    if (!paketGratis() || tim().sendiriGambar || tim().pilih.pelukis.prov !== 'jadiin') return null;
    return { teks: [el('b', {}, 'Gambarnya mau dibuat siapa?'), ' Otomatis memakai saldo gratis akun Pollinations-mu, tanpa isi saldo. Atau buat sendiri di ChatGPT atau Gemini.', pesanGalat()],
      tombol: [tombol('Gambar otomatis', otomatis, 'utama'), tombol('Buat sendiri', buatSendiri)] };
  }
  const sendiri = (kelas) => tombol('Buat sendiri', buatSendiri, kelas);
  if (!tersambung('pollinations')) return { teks: ['Pollinations belum tersambung.', pesanGalat()], tombol: [tombol('Login ke Pollinations', masuk, 'utama'), sendiri()] };
  if (!janji && Date.now() - waktu > 30000) cekSaldo().catch(() => {}).then(() => app.segar(ke));
  if (salah === 'key' || saldo && !saldo.tampak) return { teks: [salah ? 'Login Pollinations-mu sudah berakhir.' : 'Jadiin belum boleh melihat saldo Pollinations-mu. Login lagi, dan biarkan izin itu menyala.', pesanGalat()], tombol: [tombol('Login lagi', masuk, 'utama'), sendiri()] };
  if (!saldo || cukup()) return null;
  return { teks: [el('b', {}, habis()), saldo.terkunci ? ' Gambarnya tetap bisa kamu buat sendiri, gratis.' : ' Ambil hadiah di halaman Quest mereka, atau buat gambarnya sendiri.'],
    tombol: [sendiri('utama'), saldo.terkunci ? null : el('a', { class: 'biasa', href: HADIAH, target: '_blank', rel: 'noopener' }, 'Lihat hadiahnya'), tombol('Cek lagi', () => { lupakanSaldo(); app.ulang(); })] };
}
// Kalimat kecil di atas tombol gambar: sisa saldo gratis, atau jalan untuk pindah ke otomatis.
export function sisaGratis(perlu) {
  if (!memakai() || !saldo?.tampak) return '';
  const n = Math.floor(saldo.gratis / biaya() + 1e-6);
  return n < perlu ? ` Saldo gratismu cukup untuk ${n} dari ${perlu} gambar. Sisanya bisa kamu buat sendiri.` : ` Saldo gratismu ${uang(saldo.gratis)}, cukup untuk sekitar ${n} gambar.`;
}
export const keOtomatis = () => (paketGratis() && tim().sendiriGambar ? tombol('Gambar otomatis saja', otomatis, 'tautan') : null);

// Kembali dari login. Mengembalikan alamat episodenya, atau '' kalau loginnya bukan untuk ini.
export function asalLogin() { try { const s = JSON.parse(sesi.getItem('jadiin.login')); return s.prov === 'pollinations' && s.balik.startsWith('#/p/') ? s.balik : ''; } catch { return ''; } }
export async function setelahLogin(ok, pesan = '') { if (ok) { lupakanSaldo(); await pasangOtomatis(); } else { galat = pesan; app.ulang(); } }
