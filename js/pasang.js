// Web Jadiin bisa dipasang seperti aplikasi: ikonnya ada di layar utama dan terbuka tanpa bilah browser. Di aplikasi Android (APK) semua ini tidak dipakai.
import { diApk } from './perangkat.js';
import { el, tombol } from './ui.js';

let tawaran = null; const tunggu = new Set();
export const terpasang = () => diApk || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; tunggu.forEach((f) => f()); });
addEventListener('appinstalled', () => { tawaran = null; tunggu.forEach((f) => f()); });
// Tautan "Pasang di perangkat ini": hanya muncul kalau browsernya memang bisa.
export function tautanPasang() {
  const t = tombol('Pasang di perangkat ini', async () => { const x = tawaran; if (!x) return; tawaran = null; x.prompt(); await x.userChoice.catch(() => {}); segar(); }, 'tautan', { hidden: true, id: 'pasang' }), segar = () => { t.hidden = !tawaran || terpasang(); if (!t.isConnected && lahir) tunggu.delete(segar); }; let lahir = false;
  tunggu.add(segar); segar(); requestAnimationFrame(() => { lahir = true; }); return t;
}
const apel = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
// Untuk halaman Panduan. iPhone tidak punya tombol otomatis, jadi caranya ditulis.
export const caraPasang = () => (terpasang() ? null : apel ? el('div', {}, el('h2', {}, 'Pasang di iPhone atau iPad'), el('p', {}, 'Buka Jadiin di Safari, ketuk tombol Bagikan, lalu pilih "Tambahkan ke Layar Utama".')) : tautanPasang());
// Halaman yang pernah dibuka tetap bisa dibuka tanpa internet (sw.js). Membuat video dengan AI tetap butuh internet.
if (!diApk && location.protocol === 'https:' && 'serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch((x) => console.warn(x)); });
