// Satu kode untuk web dan aplikasi Android. Di aplikasi, hal yang tidak bisa dilakukan halaman web dikerjakan PerangkatPlugin.java.
import { el } from './ui.js';

const C = window.Capacitor, P = C?.isNativePlatform?.() ? C.Plugins : null;
export const diApk = !!P?.Perangkat;
export const tempat = diApk ? 'aplikasi' : 'browser';
// Yang perlu tetap ada selama pengguna login di situs provider. Android boleh menutup aplikasi di belakang layar, jadi di sana dipakai penyimpanan tetap.
export const sesi = diApk ? localStorage : sessionStorage;

export async function salin(teks) { if (diApk) await P.Perangkat.salin({ teks }); else await navigator.clipboard.writeText(teks); }
export const bukaBrowser = (url) => P.Perangkat.buka({ url });
export const layarNyala = (nyala) => { if (diApk) P.Perangkat.layar({ nyala }).catch(() => {}); };

const POTONG = 3 * 512 * 1024; // kelipatan 3, supaya potongan base64 tidak berisi pengisi di tengah
const base64 = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(b); });
// Video dan gambar masuk galeri, lainnya ke folder Download, semuanya di map "Jadiin". Hasil: alamat berkas untuk bagikan().
export async function simpanKeHp(blob, nama) {
  const { id } = await P.Perangkat.mulai({ nama, mime: blob.type || 'application/octet-stream' });
  try { for (let i = 0; i < blob.size; i += POTONG) await P.Perangkat.tulis({ id, data: await base64(blob.slice(i, i + POTONG)) }); } catch (x) { P.Perangkat.batal({ id }).catch(() => {}); throw x; }
  return (await P.Perangkat.selesai({ id })).uri;
}
export const bagikan = (uri, mime, teks = '') => P.Perangkat.bagikan({ uri, mime, teks });
export const unduhWeb = (url, nama) => el('a', { href: url, download: nama }).click();

// ---------- Versi ----------
export const APK = 'https://github.com/hendrikkumala/Jadiin/releases/download/apk-terbaru/Jadiin.apk';
let rilis = null;
// Nomor APK terbaru di GitHub, atau 0 kalau belum ada.
export const rilisTerbaru = () => (rilis ||= fetch('https://api.github.com/repos/hendrikkumala/Jadiin/releases/tags/apk-terbaru', { signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.json() : null)).then((r) => (r?.assets?.some((a) => a.name === 'Jadiin.apk') ? Number(/#(\d+)/.exec(r.name)?.[1]) || 0 : 0)).catch(() => { rilis = null; return 0; }));
export const versiIni = () => P.App.getInfo().then((x) => ({ nama: x.version, nomor: Number(x.build) || 0 }));
const NANTI = 'jadiin.update.nanti';
export function kartuUpdate() {
  if (!diApk) return null;
  const k = el('div', { class: 'laporan pembaruan', hidden: true });
  Promise.all([rilisTerbaru(), versiIni()]).then(([baru, ini]) => {
    if (baru <= ini.nomor || localStorage.getItem(NANTI) === String(baru)) return;
    k.append(el('div', {}, el('h2', {}, 'Ada versi baru'), el('p', {}, 'Unduh, lalu buka filenya untuk memasang. Proyekmu tetap ada.'), el('div', { class: 'aksi' },
      el('a', { class: 'biasa', href: APK, target: '_blank', rel: 'noopener' }, 'Unduh versi baru'), el('button', { type: 'button', class: 'tautan', onclick: () => { localStorage.setItem(NANTI, String(baru)); k.remove(); } }, 'Nanti saja'))));
    k.hidden = false;
  }).catch(() => {});
  return k;
}

// ---------- Login dan tombol kembali ----------
if (diApk) {
  // Halamannya dimuat ulang dengan kode login di alamatnya, jadi sisanya sama persis dengan di web.
  P.Perangkat.addListener('login', ({ url }) => {
    const dari = new URLSearchParams(url.split('?')[1] || ''), q = new URLSearchParams();
    for (const n of ['code', 'state', 'error']) if (dari.has(n)) q.set(n, dari.get(n));
    // Tautan yang datang tanpa login yang sedang berjalan diabaikan, supaya pekerjaan tidak terputus.
    if ((q.has('code') || q.has('error')) && sesi.getItem('jadiin.login')) location.replace(`${location.pathname}?${q}#/tim`);
  });
  P.App.addListener('backButton', ({ canGoBack }) => {
    const d = document.querySelector('dialog[open]');
    if (d) d.close('batal'); else if (canGoBack && !/^(#\/)?$/.test(location.hash)) history.back(); else P.App.minimizeApp();
  });
}
