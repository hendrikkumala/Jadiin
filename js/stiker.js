// Stiker di Edit video: gambarnya dirender sendiri (aset/studio.py), jadi bebas dipakai. Setelah dipilih ia jadi layer biasa di atas video: bisa digeser, dimiringkan, dan digerakkan.
import { bacaMedia } from './filmedit.js';
import { tambahAtas } from './editan.js';

export const STIKER = [['hati', 'Hati'], ['api', 'Api'], ['panah', 'Panah'], ['sorot', 'Lingkaran'], ['centang', 'Centang'], ['silang', 'Silang'], ['seru', 'Tanda seru'], ['tanya', 'Tanda tanya'], ['petir', 'Petir'], ['mahkota', 'Mahkota'], ['obrolan', 'Obrolan'], ['persen', 'Diskon'], ['baru', 'Baru']];
export const namaStiker = (id) => (STIKER.find(([v]) => v === id) || [, ''])[1];
// Filenya disalin ke editannya sekali, supaya ikut di cadangan dan tetap ada walau gambar di app diganti.
export async function ambilStiker(E, id) {
  const ada = E.media.find((m) => m.stiker === id); if (ada) return ada; if (!namaStiker(id)) return null;
  const r = await fetch(`aset/stiker/${id}.webp`).catch(() => null); if (!r?.ok) throw Object.assign(new Error('Stikernya belum bisa dibuka. Cek internet, lalu coba lagi.'), { kind: 'jaringan' });
  const m = { ...await bacaMedia(new File([await r.blob()], `${id}.webp`, { type: 'image/webp' })), nama: `Stiker ${namaStiker(id)}`, stiker: id }, lagi = E.media.find((x) => x.stiker === id); if (lagi) return lagi; E.media.push(m); return m;
}
export const pasangStiker = (E, m, t, lain = {}) => Object.assign(tambahAtas(E, m, t), { x: 0.5, y: 0.34, besar: E.bentuk === 'datar' ? 0.18 : 0.3, sudut: '', masuk: 'pop', hidup: 'denyut', ...lain });
