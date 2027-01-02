// Wajah sendiri: foto orang dewasa yang sudah setuju, dipakai untuk membuat "foto pemeran" yang lalu dicontoh di semua adegan.
// p.wajah = { <nama huruf kecil>: [id foto, paling banyak 3] }, p.izin = kapan persetujuannya dicentang. Daftarnya boleh kosong: fotonya sudah dihapus pengguna, tapi pemerannya tetap orang itu.
import { simpanFoto, simpanBerkas, hapusFoto } from './foto.js';
import { el } from './ui.js';

export const MAKS_FOTO = 3;
const kunci = (nama) => String(nama).trim().toLowerCase();
export const fotoAsli = (p, nama) => p.wajah?.[kunci(nama)] || [];
export const asli = (p, nama) => Array.isArray(p.wajah?.[kunci(nama)]);
export const berwajah = (p) => Object.keys(p.wajah || {}).length > 0;
export const semuaWajah = (p) => Object.values(p.wajah || {}).flat();
export const TANDA_AI = 'Video ini dibuat dengan AI';
export const IZIN = 'Orang di foto ini sudah dewasa, dan setuju wajahnya dipakai AI di video ini.';
export const KET_IZIN = 'Jangan memakai foto artis atau orang yang tidak memberi izin. Fotonya disimpan di perangkat ini, dan dikirim ke provider AI pilihanmu saat gambar dan videonya dibuat. Di akhir video tertulis bahwa videonya dibuat dengan AI.';

// Foto yang sudah masuk ke formulir tapi proyeknya belum jadi. Dicatat supaya tidak tertinggal di perangkat kalau formulirnya ditinggalkan.
const TITIP = 'jadiin.titipan', SEHARI = 864e5;
const baca = () => { try { return JSON.parse(localStorage.getItem(TITIP)) || {}; } catch { return {}; } };
const tulis = (o) => { try { if (Object.keys(o).length) localStorage.setItem(TITIP, JSON.stringify(o)); else localStorage.removeItem(TITIP); } catch {} };
export async function titipFoto(file, sisi) { const id = await simpanFoto(file, sisi); tulis({ ...baca(), [id]: Date.now() }); return id; } // disimpan ulang sebagai JPG, jadi lokasi dan data kameranya ikut hilang
export async function titipBerkas(blob) { const id = await simpanBerkas(blob); tulis({ ...baca(), [id]: Date.now() }); return id; } // video dari pengguna, disimpan apa adanya
export const titipkan = (ids) => { const o = baca(); ids.filter(Boolean).forEach((id) => { o[id] = Date.now(); }); tulis(o); }; // file yang sudah disimpan sendiri
export const lunas = (ids) => { const o = baca(); ids.forEach((id) => { delete o[id]; }); tulis(o); };
export const buangTitipan = (ids) => { lunas(ids); return hapusFoto(ids); };
export const masihTitip = (ids) => { const o = baca(); return ids.filter((id) => o[id]); };
export const sapuTitipan = () => buangTitipan(Object.entries(baca()).filter(([, t]) => !(Date.now() - t < SEHARI)).map(([id]) => id));

export function pilihFoto(f, banyak = false, video = false) {
  const i = el('input', { type: 'file', accept: video ? 'image/*,video/*' : 'image/*', multiple: banyak });
  i.onchange = () => { if (i.files[0]) f(banyak ? [...i.files] : i.files[0]); };
  i.click();
}
