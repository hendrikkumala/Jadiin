// Template Video momen: ulang tahun, anniversary, Lebaran, kenang-kenangan, dan ucapan lain. Penulisnya di js/naskahmomen.js, layarnya di js/layarmomen.js.
// Proyek: p.templat = 'momen', p.album = true kalau gambarnya foto milik pengguna.
// Episode: e.momen = { jenis, untuk, dari, angka, acara, cerita, ciri, nada, musik, album, foto: [{ id, ket }] }. Tidak ada tahap Ide; album juga tanpa tahap Karakter dan Gambar.
// Foto album tampil apa adanya dan TIDAK PERNAH dikirim ke AI: Penulis hanya menerima keterangan yang ditulis pengguna.
import { prewed } from './zaman.js';
import { iklan } from './iklan.js';
import { edukasi } from './edukasi.js';

// [id, nama, icon, jenis cerita, musik, hiasan kartu, ajakan]
export const MOMEN = [
  ['ultah', 'Ulang tahun', 'kado', 'lucu', 'ceria', 'konfeti', 'Anak, orang tua, atau teman'],
  ['anniv', 'Anniversary', 'cincin', 'romantis', 'romantis', 'kelopak', 'Perjalanan kalian berdua'],
  ['lebaran', 'Lebaran', 'lentera', 'inspiratif', 'hangat', 'kilau', 'Maaf lahir batin sekeluarga'],
  ['kenangan', 'Kenang-kenangan', 'bingkai', 'inspiratif', 'hangat', 'bokeh', 'Keluarga, liburan, perpisahan'],
  ['ucapan', 'Ucapan lain', 'percik', 'inspiratif', 'ceria', 'konfeti', 'Wisuda, kelahiran, Natal, dan lainnya'],
];
export const NADA = [['haru', 'Hangat', 'hangat dan tulus, menyentuh tanpa cengeng'], ['lucu', 'Lucu', 'lucu dan akrab, seperti bercanda dengan orang tersayang, tanpa menyindir'], ['puitis', 'Puitis', 'puitis tapi sederhana, kalimatnya pendek dan indah']];
export const ACARA = ['Wisuda', 'Kelahiran', 'Pernikahan', 'Pindah rumah', 'Hari Ibu', 'Hari Ayah', 'Natal', 'Tahun Baru', 'Imlek', 'Nyepi', 'Waisak', 'Pensiun', 'Lekas sembuh'];
export const BATAS_FOTO = [3, 12];
export const momenOf = (id) => MOMEN.find(([m]) => m === id) || MOMEN[0];
export const momen = (e) => !!e?.momen, album = (e) => e?.momen?.album === true;
export const tanpaIde = (e) => prewed(e) || momen(e) || iklan(e) || edukasi(e); // isinya dari formulir, jadi tidak lewat tahap Ide
export const fotoAlbum = (e) => (album(e) ? e.momen.foto.map((f) => f.id) : []);

const besar = (t) => t.charAt(0).toUpperCase() + t.slice(1), gabung = (...l) => l.filter(Boolean).join(', ');
export function namaMomen(m) {
  const nama = { ultah: 'Ulang tahun', anniv: 'Anniversary', lebaran: 'Lebaran', kenangan: 'Kenangan', ucapan: besar(m.acara || 'Ucapan') }[m.jenis];
  return `${nama} ${m.untuk}`.trim().slice(0, 60);
}
// Tulisan di kartu ucapan. Pengguna bisa mengubahnya di tahap Video.
export function salamMomen(m) {
  const dari = m.dari ? `dari ${m.dari}` : '', n = m.angka;
  const [atas, bawah] = {
    ultah: [`Selamat ulang tahun, ${m.untuk}`, gabung(n && `yang ke-${n}`, dari)],
    anniv: [`Selamat hari jadi, ${m.untuk}`, gabung(n && `${n} tahun bersama`, dari)],
    lebaran: ['Selamat Idul Fitri', gabung('mohon maaf lahir dan batin', dari)],
    kenangan: [`Untuk ${m.untuk}`, gabung('terima kasih untuk semua kenangannya', dari)],
    ucapan: [/^selamat|^lekas|^turut/i.test(m.acara) ? `${besar(m.acara)}, ${m.untuk}` : `Selamat ${m.acara || ''}, ${m.untuk}`.replace(' ,', ','), dari],
  }[m.jenis];
  return { besar: atas.slice(0, 60), kecil: besar(bawah).slice(0, 80), hias: momenOf(m.jenis)[5] };
}
