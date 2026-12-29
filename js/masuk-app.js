// Login dari aplikasi Android berakhir di halaman ini, lalu kodenya diteruskan ke aplikasi. Kodenya hanya bisa dipakai aplikasi yang memulai login (PKCE).
const dari = new URLSearchParams(location.search), q = new URLSearchParams();
for (const n of ['code', 'state', 'error']) if (dari.has(n)) q.set(n, dari.get(n));
history.replaceState(null, '', location.pathname);
const tuju = `jadiin://login?${q}`;
document.getElementById('buka').href = tuju;
if (q.has('error')) document.querySelector('h1').textContent = 'Login dibatalkan';
if (q.size) location.href = tuju; // sebagian browser menunggu ketukan, karena itu tombolnya tetap ada
