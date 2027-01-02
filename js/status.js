// Status proyek dihitung dari data, bukan ditebak AI. Dipakai layar Proyek dan Produser.
import { ukuranDurasi } from './durasi.js';
import { namaJenis } from './jeniscerita.js';
import { labelGaya } from './gaya.js';
import { adeganVideo } from './gerak.js';
import { tulisan } from './ucap.js';
import { suaraSiap, suaraDisetujui } from './kartusuara.js';
import { semua } from './simpan.js';
import { bisu, aksi } from './zaman.js';
import { momen, album, tanpaIde, momenOf } from './momen.js';
import { edukasi, bentukOf, untukOf } from './edukasi.js';
import { iklan, suasanaOf } from './iklan.js';
import { ulasan, bentukUlas } from './ulas.js';

export const jenisOf = namaJenis;
export const nomor = (p, e) => p.episode.indexOf(e) + 1;
export const judulEp = (p, e) => e.cerita?.judul || (e.pilih !== null && e.ideas[e.pilih]?.judul) || e.ide.slice(0, 60) || `Episode ${nomor(p, e)}`;
// Proyek yang belum diberi nama memakai nama tokoh utamanya, supaya tidak tertukar dengan judul episodenya.
const utama = (p) => p.tokoh[0]?.nama || p.episode.find((e) => e.cerita)?.cerita.karakter[0]?.nama || '';
export function namaBawaan(p) {
  const n = utama(p);
  if (!n) return 'Proyek baru';
  const kembar = semua().filter((x) => !x.nama && x.dibuat < p.dibuat && utama(x) === n).length;
  return `Serial ${n}${kembar ? ` ${kembar + 1}` : ''}`;
}
export const namaProyek = (p) => p.nama || namaBawaan(p);
export const sebutan = (p, e) => { if (tanpaIde(e) && p.episode.length === 1) return judulEp(p, e); const j = judulEp(p, e), n = `Episode ${nomor(p, e)}`; return j === n ? n : `${n}: ${j}`; };
export const tokohLengkap = (p, e) => !!e.cerita && e.cerita.karakter.every((k) => p.foto[k.nama.toLowerCase()]);
// Suara dianggap ada hanya kalau isinya dan pembicaranya masih sama dengan naskahnya.
export const bersuara = (a) => (!a.narasi.trim() ? true : !!a.suara && a.suara.teks === tulisan(a)); // adegan boleh tanpa kalimat: hanya gambar dan musiknya
export const sudahSuara = (e) => (e.cerita?.adegan || []).filter(bersuara).length;
export const sudahGambar = (e) => (e.cerita?.adegan || []).filter((a) => a.foto).length;
// [status, yang perlu dilakukan pengguna]
export function status(p, e, bekerja = false) {
  if (bekerja) return ['Tim sedang bekerja', 'Tunggu sampai selesai'];
  if (e.gambarOk) {
    const hening = bisu(e) || !!e.sunyi;
    if (!e.videoOk && !hening && sudahSuara(e) < e.cerita.adegan.length && !suaraDisetujui(p, e)) return ['Suara tokoh belum disetujui', 'Dengarkan contohnya di tahap Karakter, lalu setujui'];
    const baca = e.cerita.adegan.filter((a) => !a.babak || a.narasi.trim()), semua = baca.length, n = hening ? semua : baca.filter(bersuara).length;
    const klip = adeganVideo(p, e).filter((a) => !a.video).length;
    if ((e.suaraOk || hening) && n === semua) return e.videoOk ? ['Video selesai', ''] : ['Siap jadi video', klip ? `Buat atau masukkan ${klip} video adegan, lalu buat videonya` : 'Buat videonya'];
    return n === semua ? ['Suara siap dicek', 'Dengarkan suaranya, lalu setujui'] : n ? [`Suara ${n} dari ${semua} adegan`, 'Lengkapi suaranya'] : [album(e) ? 'Naskah disetujui' : 'Gambar disetujui', 'Buat suaranya'];
  }
  if (e.karakterOk && e.cerita.adegan.every((a) => a.foto || a.rekam) && e.cerita.adegan.some((a) => !a.foto)) return ['Menunggu rekaman kalian', `Masukkan ${e.cerita.adegan.filter((a) => a.rekam && !a.video).length} rekaman`];
  if (e.karakterOk) { const n = sudahGambar(e), semua = e.cerita.adegan.length; return n < semua ? [`Gambar ${n} dari ${semua} adegan`, 'Lengkapi gambar adegannya'] : ['Gambar siap dicek', 'Cek gambarnya, lalu setujui']; }
  if (e.setuju) return !tokohLengkap(p, e) ? ['Naskah disetujui', 'Buat gambar tokohnya'] : suaraSiap(p, e) ? ['Karakter siap dicek', 'Cek tokohnya, lalu setujui'] : ['Wajah tokoh sudah ada', 'Buat contoh suara tokohnya'];
  if (e.cerita) return ['Naskah siap dicek', 'Baca naskahnya, lalu setujui'];
  if (e.naskah) return ['Naskahmu siap disusun', 'Susun adegannya'];
  if (e.pilih !== null || tanpaIde(e)) return ['Naskah belum jadi', 'Minta Penulis menyusun naskah'];
  if (e.ideas.length) return ['Pilih idenya', 'Pilih satu dari tiga cerita'];
  return ['Belum ada ide', 'Buat idenya'];
}
export const pending = (p, bekerja) => p.episode.find((e) => status(p, e, bekerja(e.id))[1]);
export function ringkas(p, bekerja) {
  const n = p.episode.length, ok = p.episode.filter((e) => status(p, e)[0] === 'Video selesai').length, t = pending(p, bekerja);
  return !n ? 'Belum ada episode' : `${n} episode, ${ok} sudah jadi video. ${t ? `Episode ${nomor(p, t)}: ${status(p, t, bekerja(t.id))[0].toLowerCase()}` : 'Tidak ada yang menunggu'}`;
}
export const rincian = (p) => (p.templat === 'ulasan' ? ((m) => `${{ banding: 'Perbandingan', bebas: 'Review bebas' }[m?.bentuk] || bentukUlas(m?.bentuk)[1]}, ${p.album ? 'foto sendiri' : labelGaya(p.gaya, p.gayaTeks)}${m?.bentuk === 'peringkat' ? '' : `, ${p.durasi} detik`}${p.bentuk === 'datar' ? ', layar mendatar' : ''}`)(p.episode.findLast(ulasan)?.ulas) : p.templat === 'iklan' ? `Iklan produk, ${suasanaOf(p.episode.findLast(iklan)?.iklan.suasana)[1].toLowerCase()}, ${p.episode.findLast(iklan)?.iklan.lama || 30} detik${p.bentuk === 'datar' ? ', layar mendatar' : ''}` : p.templat === 'momen' ? `${momenOf(p.episode.findLast(momen)?.momen.jenis)[1]}, ${p.album ? 'foto sendiri' : `${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik`}` : p.templat === 'edukasi' ? ((d) => `Edukasi, ${bentukOf(d?.bentuk)[1].toLowerCase()}, untuk ${untukOf(d?.untuk)[1].toLowerCase()}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik${p.bentuk === 'datar' ? ', layar mendatar' : ''}`)(p.episode.findLast(edukasi)?.edu) : p.templat ? p.episode.findLast(momen) ? `Prewedding, ${momenOf(p.episode.findLast(momen).momen.jenis)[1].toLowerCase()}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik` : `Prewedding, ${p.episode.some(aksi) ? 'Aksi romantis' : labelGaya(p.gaya, p.gayaTeks)}` : `${jenisOf(p)}, ${labelGaya(p.gaya, p.gayaTeks)}, ${p.durasi} detik (${ukuranDurasi(p.durasi).adegan} adegan) per episode${p.bentuk === 'datar' ? ', layar mendatar' : ''}`);
