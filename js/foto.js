// Gambar disimpan di IndexedDB perangkat ini (localStorage terlalu kecil). Proyek hanya menyimpan id gambarnya.
import { buatId } from './simpan.js';
import { diApk, simpanKeHp, unduhWeb } from './perangkat.js';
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
  return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(gagal('Ruang penyimpanan perangkat penuh, jadi filenya belum tersimpan.')); });
}

export async function bacaGambar(blob) {
  try { return await createImageBitmap(blob); } catch { throw Object.assign(new Error('File itu tidak bisa dibaca sebagai gambar. Pakai JPG, PNG, atau WebP.'), { kind: 'rusak' }); }
}
export const jadiBlob = (kanvas, mutu = 0.88) => new Promise((ok, no) => kanvas.toBlob((b) => (b ? ok(b) : no(gagal('Gambarnya gagal diolah. Coba lagi.'))), 'image/jpeg', mutu));
// Dikecilkan dulu supaya puluhan episode tetap muat.
async function kecilkan(blob, sisi) {
  const b = await bacaGambar(blob), s = Math.min(1, sisi / Math.max(b.width, b.height)), k = document.createElement('canvas');
  k.width = Math.round(b.width * s); k.height = Math.round(b.height * s);
  const c = k.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.drawImage(b, 0, 0, k.width, k.height); b.close();
  return jadiBlob(k);
}

// Salinan kecil untuk ditunjukkan ke Pemeriksa: cukup jelas, tapi hemat.
export async function kecilkanData(sumber, sisi = 1024) {
  const b = sumber instanceof Blob ? await bacaGambar(sumber) : sumber, s = Math.min(1, sisi / Math.max(b.width, b.height)), k = document.createElement('canvas');
  k.width = Math.round(b.width * s); k.height = Math.round(b.height * s);
  k.getContext('2d').drawImage(b, 0, 0, k.width, k.height); b.close?.();
  return k.toDataURL('image/jpeg', 0.82);
}

const alamat = new Map(); // id -> Promise<blob: url | ''>
export async function simpanFoto(blob, sisi = SISI) {
  const kecil = await kecilkan(blob, sisi), id = buatId();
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
  urlFoto(id).then((u) => { if (u) g.src = u; else g.replaceWith(el('span', { class: 'hilang' }, 'Gambarnya hilang dari perangkat ini. Buat lagi.')); });
  return g;
}
export async function unduhBlob(blob, nama) {
  if (diApk) return simpanKeHp(blob, nama);
  const u = URL.createObjectURL(blob); unduhWeb(u, nama); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
export async function unduhFoto(id, nama) {
  const u = await urlFoto(id);
  if (!u) return;
  const berkas = `${nama.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.jpg`;
  if (diApk) await simpanKeHp(await ambilFoto(id), berkas); else unduhWeb(u, berkas);
}
// Gambar tokoh tanpa latar putih di sekelilingnya, supaya tingginya bisa dibandingkan.
export function guntingPutih(id) {
  const k = document.createElement('canvas');
  ambilFoto(id).then(async (blob) => {
    if (!blob) return;
    const b = await bacaGambar(blob), s = Math.min(1, 480 / b.height), w = k.width = Math.round(b.width * s), h = k.height = Math.round(b.height * s), c = k.getContext('2d', { willReadFrequently: true });
    c.drawImage(b, 0, 0, w, h); b.close();
    const d = c.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 1], d[i + 2]) < 225) { const x = (i / 4) % w, y = Math.floor(i / 4 / w); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return;
    const isi = c.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    k.width = isi.width; k.height = isi.height; c.putImageData(isi, 0, 0);
  }).catch(() => {});
  return k;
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
