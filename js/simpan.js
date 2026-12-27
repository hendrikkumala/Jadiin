// Semua data di perangkat. Awalan "jadiin." wajib: alamat ini dipakai bersama Gaby.
const PROYEK = 'jadiin.projects', TIM = 'jadiin.tim', KUNCI = 'jadiin.key.';
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } };

let list = [];
try { const a = JSON.parse(get(PROYEK)); if (Array.isArray(a)) list = a.filter((p) => p && p.id); } catch {}

export const semua = () => [...list].sort((a, b) => b.diubah - a.diubah);
export const ambil = (id) => list.find((p) => p.id === id);
const tulis = () => set(PROYEK, JSON.stringify(list));
export function simpan(p) {
  p.diubah = Date.now();
  if (!ambil(p.id)) list.push(p);
  return tulis();
}
export function hapus(id) { list = list.filter((p) => p.id !== id); return tulis(); }
export const buatId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Kunci per provider. Google memakai nama lama "gemini" supaya kunci yang sudah tersimpan tetap terbaca.
const nama = (prov) => KUNCI + (prov === 'google' ? 'gemini' : prov);
export const kunci = { ambil: (prov) => get(nama(prov)) || '', isi: (prov, v) => set(nama(prov), v) };

// Susunan tim: { cara: 'praktis' | 'sendiri', pilih: { penulis: { prov, id, nama, kat, harga }, ... } }
const BAWAAN = {
  penulis: { prov: 'google', id: 'auto', nama: 'Gemini Flash otomatis', kat: 0, harga: 'tergantung akun' },
  pelukis: { prov: 'jadiin', id: 'sendiri', nama: 'Gambar sendiri', kat: 0, harga: '$0' },
  video: { prov: 'jadiin', id: 'gerak', nama: 'Gambar bergerak', kat: 0, harga: '$0' },
  narator: { prov: 'jadiin', id: 'rekam', nama: 'Rekam suara sendiri', kat: 0, harga: '$0' },
};
export function tim() {
  let t = {};
  try { t = JSON.parse(get(TIM)) || {}; } catch {}
  return { cara: t.cara === 'praktis' ? 'praktis' : 'sendiri', pilih: { ...BAWAAN, ...t.pilih } };
}
export const simpanTim = (t) => set(TIM, JSON.stringify(t));

// Tab lain bisa mengubah proyek; pakai yang terbaru.
window.addEventListener('storage', (e) => {
  if (e.key === PROYEK) try { list = JSON.parse(e.newValue) || []; } catch {}
});
