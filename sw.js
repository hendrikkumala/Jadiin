// Membuat Jadiin tetap terbuka tanpa internet. Selalu mengambil yang terbaru dulu; salinannya hanya dipakai kalau jaringannya mati, jadi versi lama tidak pernah menyangkut.
// Alamat hendrikkumala.github.io dipakai bersama Gaby: nama simpanannya wajib berawalan "jadiin", dan yang lain tidak boleh disentuh.
const SIMPANAN = 'jadiin-web-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('jadiin-web-') && k !== SIMPANAN) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url), dasar = new URL(self.registration.scope);
  if (q.method !== 'GET' || u.origin !== dasar.origin || !u.pathname.startsWith(dasar.pathname) || q.headers.has('range') || /\.(mp4|apk|zip)$|\/(android-app|tes|uji|sketsa)\//.test(u.pathname)) return;
  e.respondWith((async () => {
    const kunci = u.origin + u.pathname; // tanpa ?code=... dari login
    try { const r = await fetch(q); if (r.ok && r.type === 'basic') { const s = r.clone(); e.waitUntil(caches.open(SIMPANAN).then((c) => c.put(kunci, s)).catch(() => {})); } return r; } catch (x) {
      const c = await caches.open(SIMPANAN), ada = await c.match(kunci) || (q.mode === 'navigate' ? await c.match(dasar.href) || await c.match(`${dasar.href}index.html`) : null); if (ada) return ada; throw x;
    }
  })());
});
