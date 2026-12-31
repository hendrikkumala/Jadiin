// Lipatan "Detail", kembali dari Tim, langkah tahap lama, dan folder proyek.
const { siap } = require('./siap.js'); (async () => {
  const x = await siap(4, { lipatan: true }), { p, U, S, proyek, b, m } = x; let g = 0; const ok = (n, v) => { if (!v) g++; console.log(v ? 'ok  ' : 'FAIL', n); };
  const FISH = { prov: 'openrouter', id: 'fish-audio/s3-pro:free', nama: 'Fish', kat: 0, harga: '$0' }, utama = () => p.locator('#layar .utama:visible').allInnerTexts();
  await proyek(FISH, { gambarOk: false, biaya: 0.12 }); await p.waitForSelector('.bilah');
  ok('Detail tertutup dulu', await p.locator('.pilihgerak').isHidden() && !(await p.innerText('main')).includes('Pelukis:'));
  await p.click('text=Detail dan pengaturan'); ok('Detail berisi gerakan, model, dan biaya', await p.locator('.pilihgerak').isVisible() && /Pelukis:[^]*\$0,12/.test(await p.innerText('.lipat:has(.pilihgerak)')));
  await p.click('.pilihgerak >> text=Semi video'); ok('tetap terbuka setelah diganti', await p.locator('.pilihgerak').isVisible() && (await p.evaluate(() => JSON.parse(localStorage['jadiin.projects'])[0].episode[0].gerak)) === 'semi');
  ok('hanya satu tempat mengganti gerakan', await p.locator('.pilihgerak').count() === 1);
  await p.click('.pilihgerak >> text=Gambar bergerak');
  ok('langkah berikutnya di bawah', (await utama()).join() === 'Gambarnya oke, lanjut ke Suara' && (await p.innerText('.bilah')).includes('Semua adegan sudah bergambar'));
  await p.click('.lipat >> text=Ganti'); await p.waitForSelector('.tim'); await p.click('.bilah >> text=Kembali ke episode'); await p.waitForSelector('.papan'); ok('kembali ke tahap yang sama', (await p.innerText('.tahap [aria-pressed=true]')).trim() === 'Gambar');
  await p.menu('Produser'); await p.menu('Tim'); await p.waitForSelector('.tim'); ok('tidak dari episode: tanpa tombol kembali', await p.locator('.bilah').count() === 0); await p.goto(U + '#/p/px/e1'); await p.waitForSelector('.tahap');
  await p.click('.tahap >> text=Cerita'); ok('tahap lama: tinggal lanjut', (await utama()).join() === 'Lanjut ke Gambar' && (await p.innerText('.bilah')).includes('Cerita sudah disetujui')); await p.click('text=Lanjut ke Gambar'); ok('kembali ke tahap kini', (await p.innerText('.tahap [aria-pressed=true]')).trim() === 'Gambar');
  await p.click('text=Gambarnya oke'); await p.waitForSelector('.bilah >> text=Buat semua suara'); ok('langsung pindah ke Suara', (await p.innerText('.tahap [aria-pressed=true]')).trim() === 'Suara');
  // Dua proyek: foldernya, sampulnya, dan nama yang tidak lagi sama dengan judul episode.
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), a = l[0], c = (o) => JSON.parse(JSON.stringify(o)), e2 = { ...c(a.episode[0]), id: 'e2' }; e2.cerita.judul = 'Oyen Kedua'; const q = { ...c(a), id: 'q', nama: '', dibuat: 2, diubah: 9, foto: {}, episode: [{ ...c(a.episode[0]), id: 'q1', gambarOk: false }] }, r = { ...c(q), id: 'r', dibuat: 3, diubah: 5, episode: [{ id: 'r1', ide: 'Naga takut api', ideas: [], pilih: null, cerita: null }] }; a.episode.push(e2); localStorage['jadiin.projects'] = JSON.stringify([a, q, r]); });
  await p.goto(U + '#/proyek'); await p.reload(); await p.waitForSelector('.folder'); await p.waitForTimeout(300); await p.screenshot({ path: S + '/cek/folder.png', fullPage: true });
  ok('nama proyek beda dari judul episode', (await p.locator('.folder summary b').allInnerTexts()).sort().join('|') === 'Proyek baru|Seri Oyen|Serial Oyen');
  ok('hanya folder teratas yang terbuka', await p.locator('.folder[open]').count() === 1);
  ok('sampulnya gambar cerita', await p.locator('.folder .sampul img[src^=blob]').count() === 2);
  const seri = p.locator('.folder', { has: p.locator('summary b:text-is("Seri Oyen")') }); if (!await seri.evaluate((e) => e.open)) await seri.locator('summary').click();
  ok('dua episode di dalamnya', await seri.locator('.isifolder .proyek').count() === 2); await seri.locator('text=Oyen Kedua').click(); await p.waitForSelector('.tahap'); ok('langsung ke episodenya', (await p.innerText('h1')) === 'Episode 2: Oyen Kedua');
  await p.click('.balik'); await p.waitForSelector('.serial'); ok('halaman proyek: episode di atas, cadangan dilipat', await p.locator('.cadangan').isHidden() && await p.evaluate(() => document.querySelector('.serial .daftar').getBoundingClientRect().top < document.querySelector('.serial .tokoh').getBoundingClientRect().top + 1)); await p.screenshot({ path: S + '/cek/proyek1.png', fullPage: true });
  await p.click('text=Episode baru'); await p.waitForSelector('#untuk',{state:'attached'}); ok('proyeknya terpilih', await p.inputValue('#untuk') === 'px' && (await p.textContent('.ikut')).includes('Mengikuti proyeknya')); await p.click('#ubah'); await p.screenshot({ path: S + '/cek/untuk.png', fullPage: true });
  await p.selectOption('#untuk', ''); ok('ganti ke proyek baru: pilihannya lengkap lagi', await p.locator('.atur select').count() === 6 && await p.locator('#atur[open]').count() === 1); await p.click('#atur .utama');
  console.log(m.errs.join()); if (m.errs.length) g++; console.log('GAGAL', g); await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 500)); process.exit(1); });
