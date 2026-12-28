// Status proyek dihitung dari data, bukan ditebak AI. Dipakai layar Proyek dan Produser.
import { JENIS, DURASI } from './penulis.js';
import { labelGaya } from './gaya.js';

export const jenisOf = (p) => (JENIS.find((j) => j[0] === p.jenis) || JENIS[0])[1];
export const nomor = (p, e) => p.episode.indexOf(e) + 1;
export const judulEp = (p, e) => e.cerita?.judul || (e.pilih !== null && e.ideas[e.pilih]?.judul) || e.ide.slice(0, 60) || `Episode ${nomor(p, e)}`;
export const namaProyek = (p) => p.nama || (p.episode[0] ? judulEp(p, p.episode[0]) : 'Proyek baru');
export const sebutan = (p, e) => { const j = judulEp(p, e), n = `Episode ${nomor(p, e)}`; return j === n ? n : `${n}: ${j}`; };
// [status, yang perlu dilakukan pengguna]
export function status(e, bekerja = false) {
  if (bekerja) return ['Tim sedang bekerja', 'Tunggu sampai selesai'];
  if (e.setuju) return ['Naskah disetujui', '']; // tahap berikutnya belum tersedia
  if (e.cerita) return ['Naskah siap dicek', 'Baca naskahnya, lalu setujui'];
  if (e.pilih !== null) return ['Naskah belum jadi', 'Minta Penulis menyusun naskah'];
  if (e.ideas.length) return ['Pilih idenya', 'Pilih satu dari tiga cerita'];
  return ['Belum ada ide', 'Buat idenya'];
}
export const pending = (p, bekerja) => p.episode.find((e) => status(e, bekerja(e.id))[1]);
export function ringkas(p, bekerja) {
  const n = p.episode.length, ok = p.episode.filter((e) => e.setuju).length, t = pending(p, bekerja);
  return !n ? 'Belum ada episode' : `${n} episode, ${ok} disetujui. ${t ? `Episode ${nomor(p, t)}: ${status(t, bekerja(t.id))[0].toLowerCase()}` : 'Tidak ada yang menunggu'}`;
}
export const rincian = (p) => `${jenisOf(p)}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik (${DURASI[p.durasi].adegan} adegan) per episode`;
