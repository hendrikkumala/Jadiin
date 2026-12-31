// Bagian aplikasi Android dengan jembatan tiruan (yang asli diuji di tes/apk.js): login, galeri, bagikan, salin, cadangan, kabar versi baru.
const { siap } = require('./siap.js'); const fs = require('fs'); (async () => {
  const x = await siap(2, { lipatan: true, awal: () => {
    const T = window.TIRUAN = { berkas: {}, log: [], dengar: {} }, P = (f) => async (o) => { T.log.push([f, o]); return T[f]?.(o); };
    T.mulai = ({ nama, mime }) => { if (T.penuh) throw new Error('penuh'); const id = `b${Object.keys(T.berkas).length}`; T.berkas[id] = { nama, mime, isi: [] }; return { id }; };
    T.tulis = ({ id, data }) => { T.berkas[id].isi.push(data); }; T.selesai = ({ id }) => ({ uri: `content://${id}` });
    const dengar = (n, f) => { T.dengar[n] = f; return Promise.resolve(); };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { Perangkat: { addListener: dengar, ...Object.fromEntries(['buka', 'mulai', 'tulis', 'selesai', 'batal', 'bagikan', 'salin', 'layar'].map((f) => [f, P(f)])) }, App: { addListener: dengar, minimizeApp: P('minimizeApp'), getInfo: async () => ({ version: '1.0.7', build: '7' }) } } };
  } }), { p, U, proyek, b, m } = x; let g = 0; const ok = (n, v) => { if (!v) g++; console.log(v ? 'ok  ' : 'FAIL', n); };
  const log = (f) => p.evaluate((f) => window.TIRUAN.log.filter((l) => l[0] === f).map((l) => l[1]), f);
  m.rilis = 9; await p.goto(U); await p.evaluate(() => { for (const k in localStorage) if (k.startsWith('jadiin.')) localStorage.removeItem(k); }); await p.reload();
  await p.waitForSelector('.pembaruan'); ok('ada versi baru: diberi tahu', (await p.getAttribute('.pembaruan a', 'href')).endsWith('/apk-terbaru/Jadiin.apk')); await p.click('text=Nanti saja'); await p.reload(); await p.waitForTimeout(400); ok('nanti saja: tidak ditanya lagi', await p.locator('.pembaruan:visible').count() === 0);
  // Login dibuka di browser HP, lalu kembali lewat tautan jadiin://
  await p.evaluate(() => window.TIRUAN.dengar.login({ url: 'jadiin://login?code=ASING' })); await p.waitForTimeout(300); ok('tautan tanpa login berjalan diabaikan', !p.url().includes('code') && !m.tukar);
  await p.fill('#ide', 'Kucing takut air'); await p.click('button:text-is("Jadiin")'); await p.click('text=Login ke OpenRouter, lalu lanjut'); await p.waitForFunction(() => window.TIRUAN.log.some((l) => l[0] === 'buka'));
  const u = new URL((await log('buka'))[0].url); ok('login dibuka di browser HP', u.host === 'openrouter.ai' && u.searchParams.get('callback_url') === 'https://hendrikkumala.github.io/Jadiin/masuk-app.html' && p.url().startsWith(U));
  await p.evaluate(() => window.TIRUAN.dengar.login({ url: 'jadiin://login?code=KODE&lain=1' })); await p.waitForSelector('.ide article', { timeout: 20000 }); ok('kembali dari login: ide langsung dikerjakan', m.tukar.code === 'KODE' && m.calls.at(-1).t.includes('Kucing takut air'));
  // Gambar, video, dan cadangan
  await proyek({ prov: 'openrouter', id: 'fish-audio/s3-pro:free', nama: 'Fish', kat: 0, harga: '$0' }); await p.click('text=Buat semua suara'); await p.click('text=Suaranya oke', { timeout: 20000 }); await p.click('text=Buat video');
  await p.waitForSelector('.bilah >> text=sudah ada di galeri', { timeout: 60000 }); const v = await p.evaluate(() => { const b = Object.values(window.TIRUAN.berkas).at(-1), t = b.isi.map(atob).join(''); return { nama: b.nama, mime: b.mime, awal: t.slice(4, 8), n: t.length, layar: window.TIRUAN.log.filter((l) => l[0] === 'layar').map((l) => l[1].nyala).join() }; });
  ok(`video utuh masuk galeri (${v.n} byte)`, v.nama === 'oyen-dan-sungai-deras.mp4' && v.mime === 'video/mp4' && v.awal === 'ftyp' && v.n > 50000); ok('layar menyala selama membuat video', v.layar === 'true,false');
  await p.click('.bilah >> text=Bagikan'); const s = (await log('bagikan'))[0]; ok('bagikan bersama caption', s.uri === 'content://b0' && s.teks === 'Cap\n#a');
  if (!await p.locator('text=Salin caption').isVisible()) await p.click('summary:has-text("Caption")'); await p.click('text=Salin caption'); await p.waitForSelector('text=Caption tersalin'); ok('salin lewat HP', (await log('salin'))[0].teks === 'Cap\n#a');
  await p.evaluate(() => { window.TIRUAN.penuh = true; }); await p.click('.tabvideo button:has-text("Musik")'); await p.selectOption('#musik', 'tanpa'); await p.click('text=Buat ulang video'); await p.waitForSelector('.bilah >> text=belum masuk galeri', { timeout: 60000 }); await p.evaluate(() => { window.TIRUAN.penuh = false; }); await p.click('text=Simpan ke galeri'); await p.waitForSelector('.bilah >> text=sudah ada di galeri'); ok('penyimpanan sempat penuh: bisa disimpan lagi', true);
  await p.goto(U + '#/proyek'); await p.click('text=Simpan semua'); await p.waitForSelector('text=Kirim ke Google Drive'); const z = await p.evaluate(() => { const b = Object.values(window.TIRUAN.berkas).at(-1); return { nama: b.nama, awal: atob(b.isi[0]).slice(0, 2), t: b.isi.map(atob).join('') }; }); ok('cadangan ke folder Download, tanpa kunci', /^jadiin-semua-.+\.zip$/.test(z.nama) && z.awal === 'PK' && !z.t.includes('RAHASIA')); ok('kalimatnya untuk aplikasi', (await p.innerText('.cadangan')).includes('di aplikasi ini'));
  // Tombol kembali HP
  await p.goto(U + '#/p/px/e1'); await p.waitForSelector('.tahap'); await p.evaluate(() => window.TIRUAN.dengar.backButton({ canGoBack: true })); await p.waitForSelector('.folder'); ok('tombol kembali: ke layar sebelumnya', true);
  await p.menu('Buat'); await p.waitForSelector('#ide'); await p.evaluate(() => window.TIRUAN.dengar.backButton({ canGoBack: true })); ok('di layar depan: aplikasi diperkecil', (await log('minimizeApp')).length === 1);
  await p.goto(U + '#/panduan'); await p.waitForSelector('text=versi 1.0.7'); ok('versi tampil di Panduan', true);
  console.log(m.errs.join()); if (m.errs.length) g++; console.log('GAGAL', g); await b.close();
  // Halaman perantara di browser HP
  const y = await require('./mock.js').mulai(), q = y.p; await q.goto(U + 'masuk-app.html?code=A%26B&state=s&jahat=1', { waitUntil: 'commit' }); await q.waitForSelector('#buka[href*=code]'); ok('halaman perantara meneruskan kodenya saja', await q.getAttribute('#buka', 'href') === 'jadiin://login?code=A%26B&state=s' && !q.url().includes('code')); await y.b.close(); if (g) process.exit(1);
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exit(1); });
