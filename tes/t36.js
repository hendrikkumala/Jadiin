// Tutorial bergambar di halaman Panduan, tautannya, dan letak teks di gambar produk. node tes/t36.js [lebarxtinggi]
const { mulai, S, U } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x;
  const lebar = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.goto(U); await p.click('a[href="#/panduan"]'); await p.waitForSelector('.pilihtutorial'); ok('halaman depan menuju Panduan', new URL(p.url()).hash === '#/panduan');
  const kartu = await p.$$eval('.pilihtutorial a', (l) => l.map((a) => [a.getAttribute('href'), a.querySelector('b').textContent])); ok('sembilan tutorial di atas cara menyambungkan AI', kartu.length === 9 && await p.evaluate(() => document.querySelector('.pilihtutorial').getBoundingClientRect().top < document.querySelector('.jalur').getBoundingClientRect().top), kartu.join(' | '));
  ok('Panduan tidak melebar, cara gratis tetap terbuka', await lebar() <= 0 && await p.$eval('.jalur [aria-current]', (a) => a.getAttribute('href')) === '#/panduan/gratis'); await p.screenshot({ path: `${S}/cek/panduan-${ukuran}.png` });
  // Tiap jenis video di halaman depan punya tutorial dan contoh videonya.
  const jenis = await p.evaluate(async () => { const { POSTER } = await import('/js/poster.js'), { CONTOH } = await import('/js/contoh.js'), { TUTORIAL } = await import('/js/tutorial.js'); return POSTER.filter(([v]) => !TUTORIAL[v || 'mulai'] || !CONTOH.some((c) => (c.ke || '#/') === (v ? `#/${v}` : '#/'))).map(([, n]) => n); }); ok('tiap poster punya tutorial dan contoh video', !jenis.length, jenis.join());
  for (const [href, judul] of kartu) {
    await p.click(`.pilihtutorial a[href="${href}"]`); await p.waitForSelector('.tutorial');
    // Gambarnya dimuat saat terlihat, jadi digulir dulu.
    const r = await p.evaluate(async () => { const l = [...document.querySelectorAll('.langkahfoto li')], buruk = []; for (const li of l) { li.scrollIntoView(); const g = li.querySelector('img'); for (let i = 0; i < 100 && !g.complete; i++) await new Promise((s) => setTimeout(s, 30)); if (g.naturalWidth !== 560 || g.naturalHeight !== 700 || !g.alt) buruk.push(g.getAttribute('src')); } scrollTo(0, 0); const f = async (u) => (await fetch(u, { method: 'HEAD' })).status, v = document.querySelector('.tutorial video'); return { n: l.length, buruk, no: l.map((li) => li.querySelector('.no').textContent).join(), film: [await f(v.getAttribute('src')), await f(v.poster)].join(), ikon: [...document.querySelectorAll('.tutorial header img')].every((g) => g.naturalWidth > 0), h1: document.querySelector('h1').textContent, ke: document.querySelector('.ringkastutorial .utama').getAttribute('href'), utama: document.querySelectorAll('.tutorial .utama').length }; });
    ok(`${judul}: ${r.n} langkah, semua fotonya ada`, r.n >= 5 && !r.buruk.length && r.no === Array.from({ length: r.n }, (_, i) => i + 1).join(), r.buruk.join() || r.no);
    ok(`${judul}: judul, ikon, dan filmnya ada, tidak melebar`, r.h1 === judul && r.film === '200,200' && r.ikon && r.utama === 1 && await lebar() <= 0, JSON.stringify(r)); await p.screenshot({ path: `${S}/cek/tutorial-${href.split('/').pop()}-${ukuran}.png` });
    await p.click('.ringkastutorial .utama'); await p.waitForTimeout(250); ok(`${judul}: tombolnya membuka tempat mulainya`, new URL(p.url()).hash === r.ke && await p.$eval('#layar', (e) => e.children.length > 0));
    await p.goto(`${U}#/panduan`); await p.waitForSelector('.pilihtutorial');
  }
  for (const j of ['prewed', 'ulas', 'momen', 'edukasi', 'edit', 'naskah']) { await p.goto(`${U}#/${j}`); await p.click('header >> text=Lihat caranya'); await p.waitForSelector('.tutorial'); if (new URL(p.url()).hash !== `#/panduan/${j}`) ok(`"Lihat caranya" di ${j}`, false); }
  // Contoh yang mendatar tidak terpotong.
  await p.goto(`${U}#/contoh`); await p.waitForSelector('.contohku.datar'); const bentuk = await p.evaluate(() => { const r = document.querySelector('.contohku.datar .bingkaicontoh').getBoundingClientRect(), t = document.querySelector('.contohku:not(.datar) .bingkaicontoh').getBoundingClientRect(); return [r.width / r.height, t.width / t.height, document.querySelectorAll('.contohku').length]; }); ok(`contoh mendatar 16:9, yang lain tegak (${bentuk.map((x) => x.toFixed(2))})`, Math.abs(bentuk[0] - 16 / 9) < 0.03 && Math.abs(bentuk[1] - 9 / 16) < 0.02 && await lebar() <= 0); await p.waitForTimeout(400); await p.screenshot({ path: `${S}/cek/contoh-${ukuran}.png`, fullPage: true });
  await p.goto(`${U}#/iklan`); await p.waitForSelector('.iklan'); await p.click('text=Lihat caranya'); await p.waitForSelector('.tutorial'); ok('"Lihat caranya" di formulir iklan membuka tutorialnya', await p.textContent('h1') === 'Iklan produk'); await p.click('.tutorial .balik'); await p.waitForSelector('.pilihtutorial');
  for (const j of ['praktis', 'api', 'model']) { await p.goto(`${U}#/panduan/${j}`); await p.waitForTimeout(200); if (await p.$eval('.jalur [aria-current]', (a) => a.getAttribute('href')) !== `#/panduan/${j}`) ok(`jalur ${j}`, false); }
  await p.goto(`${U}#/panduan/constructor`); await p.waitForTimeout(200); ok('alamat ngawur kembali ke Panduan biasa', await p.$eval('.jalur [aria-current]', (a) => a.getAttribute('href')) === '#/panduan/gratis');
  const letak = await p.evaluate(async () => { const { teksDiAtas } = await import('/js/iklan.js'); return [{ produk: true, orang: false }, { produk: true, orang: true, tilik: { letak: 'bawah' } }, { produk: true, orang: true, tilik: { letak: 'atas' } }, { produk: false, orang: true }, undefined].map(teksDiAtas).join(); });
  ok('teks pindah ke atas hanya kalau labelnya di bawah', letak === 'true,true,false,false,false', letak);
  ok('tidak ada galat, tidak menghubungi AI', !m.errs.length && !m.calls.length, m.errs.join());
  // Produser tahu tutorialnya dan memberi tombolnya.
  await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: { prov: 'openrouter', id: 'nvidia/nemotron:free', nama: 'Nemotron', kat: 0, harga: '$0' } } }); }); await p.goto(`${U}#/tanya`); await p.reload();
  m.prod = { jawaban: 'Ikuti tutorialnya.', tombol: ['TUTORIAL_IKLAN', 'TUTORIAL_PREWED', 'NGAWUR'], catat: [] }; await p.fill('#tanya', 'Cara bikin iklan botol gimana?'); await p.press('#tanya', 'Enter'); await p.waitForSelector('.produser a[href="#/panduan/iklan"]');
  ok('Produser memberi tombol tutorial', /IKLAN PRODUK/.test(m.calls.at(-1).t) && await p.locator('.produser >> nth=-1').locator('a').count() === 2); await p.click('.produser a[href="#/panduan/iklan"]'); await p.waitForSelector('.tutorial');
  ok('tombolnya membuka tutorial iklan', await p.textContent('h1') === 'Iklan produk' && !m.errs.length, m.errs.join());
  // Folder gambar baru harus ikut masuk ke aplikasi Android dan memicu perakitannya.
  const fs = require('fs'), akar = `${__dirname}/..`, folder = [...new Set(fs.readdirSync(`${akar}/js`).flatMap((f) => [...fs.readFileSync(`${akar}/js/${f}`, 'utf8').matchAll(/['"`(]aset\/(\w+)\//g)].map((x) => x[1])))], salin = fs.readFileSync(`${akar}/android-app/scripts/salin-web.mjs`, 'utf8'), rakit = fs.readFileSync(`${akar}/.github/workflows/apk.yml`, 'utf8'), lupa = folder.filter((f) => !salin.includes(`'aset/${f}'`) || !rakit.includes(`'aset/${f}/**'`));
  ok(`semua folder gambar ikut ke APK: ${folder}`, folder.length >= 4 && !lupa.length, lupa.join());
  await selesai();
})();
