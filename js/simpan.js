// Semua data di perangkat. Awalan "jadiin." wajib: alamat ini dipakai bersama Gaby.
const PROYEK = 'jadiin.projects', GEMINI = 'jadiin.key.gemini', GAMBAR = 'jadiin.key.pollinations';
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

export const kunci = {
  gemini: () => get(GEMINI) || '', gambar: () => get(GAMBAR) || '',
  setGemini: (v) => set(GEMINI, v), setGambar: (v) => set(GAMBAR, v),
};
// Tab lain bisa mengubah proyek; pakai yang terbaru.
window.addEventListener('storage', (e) => {
  if (e.key === PROYEK) try { list = JSON.parse(e.newValue) || []; } catch {}
});
