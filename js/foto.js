// Gambar disimpan di IndexedDB perangkat ini (localStorage terlalu kecil). Proyek hanya menyimpan id gambarnya.
import { buatId } from './simpan.js';
import { el } from './ui.js';

const DB = 'jadiin-gambar', TOKO = 'foto', SISI = 1536; // awalan "jadiin" wajib: alamat ini dipakai bersama Gaby
const gagal = (message) => Object.assign(new Error(message), { kind: 'simpan' });
let db = null;
function buka() {
  db ??= new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TOKO);
    r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
    r.onerror = r.onblocked = () => { db = null; no(gagal('Browser menolak menyimpan gambar. Matikan mode penyamaran, lalu coba lagi.')); };
  });
  return db;
}
async function kerja(cara, tugas) {
  const t = (await buka()).transaction(TOKO, cara), r = tugas(t.objectStore(TOKO));
  return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(gagal('Ruang penyimpanan browser penuh, jadi gambarnya belum tersimpan.')); });
}

export async function bacaGambar(blob) {
  try { return await createImageBitmap(blob); } catch { throw Object.assign(new Error('File itu tidak bisa dibaca sebagai gambar. Pakai JPG, PNG, atau WebP.'), { kind: 'rusak' }); }
}
export const jadiBlob = (kanvas) => new Promise((ok, no) => kanvas.toBlob((b) => (b ? ok(b) : no(gagal('Gambarnya gagal diolah. Coba lagi.'))), 'image/jpeg', 0.88));
// Dikecilkan dulu supaya puluhan episode tetap muat.
async function kecilkan(blob) {
  const b = await bacaGambar(blob), s = Math.min(1, SISI / Math.max(b.width, b.height)), k = document.createElement('canvas');
  k.width = Math.round(b.width * s); k.height = Math.round(b.height * s);
  const c = k.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.drawImage(b, 0, 0, k.width, k.height); b.close();
  return jadiBlob(k);
}

const alamat = new Map(); // id -> Promise<blob: url | ''>
export async function simpanFoto(blob) {
  const kecil = await kecilkan(blob), id = buatId();
  await kerja('readwrite', (t) => { t.put(kecil, id); });
  navigator.storage?.persist?.().catch(() => {}); // minta browser tidak menghapusnya diam-diam
  return id;
}
// Suara disimpan apa adanya di tempat yang sama.
export async function simpanBerkas(blob) { const id = buatId(); await kerja('readwrite', (t) => { t.put(blob, id); }); return id; }
export const ambilFoto = (id) => kerja('readonly', (t) => t.get(id));
export async function hapusFoto(ids) {
  const l = ids.filter(Boolean);
  if (!l.length) return;
  for (const id of l) { const u = alamat.get(id); alamat.delete(id); u?.then((x) => x && URL.revokeObjectURL(x)); }
  try { await kerja('readwrite', (t) => { l.forEach((id) => t.delete(id)); }); } catch {}
}
export function urlFoto(id) {
  if (!alamat.has(id)) alamat.set(id, ambilFoto(id).then((b) => (b ? URL.createObjectURL(b) : '')).catch(() => ''));
  return alamat.get(id);
}
export function gambarFoto(id, alt = '') {
  const g = el('img', { alt });
  urlFoto(id).then((u) => { if (u) g.src = u; else g.replaceWith(el('span', { class: 'hilang' }, 'Gambarnya hilang dari browser ini. Buat lagi.')); });
  return g;
}
export async function unduhFoto(id, nama) {
  const u = await urlFoto(id);
  if (u) el('a', { href: u, download: `${nama.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.jpg` }).click();
}
// Beberapa tokoh dijajarkan jadi satu lembar, untuk mesin yang hanya menerima satu gambar contoh.
export async function lembarAcuan(blobs) {
  const b = await Promise.all(blobs.map(bacaGambar)), k = document.createElement('canvas'), T = 768;
  const w = b.map((x) => Math.round((x.width / x.height) * T));
  k.width = w.reduce((a, x) => a + x, 0); k.height = T;
  const c = k.getContext('2d'); let x = 0;
  c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, T);
  b.forEach((g, i) => { c.drawImage(g, x, 0, w[i], T); x += w[i]; g.close(); });
  return jadiBlob(k);
}
