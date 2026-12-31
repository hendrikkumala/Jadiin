// Video momen: foto sendiri tampil apa adanya dan tidak pernah dikirim ke AI, kartu ucapan, kalimat sendiri, versi baru, cadangan. node tes/t32.js [lebarxtinggi]
const { mulai, S, U } = require('./mock.js'), fs = require('fs');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  const F = ['fx-a.jpg', 'fx-t.jpg', 'fx-a.jpg', 'fx-t.jpg'].map((f) => `${__dirname}/data/${f}`);
  const foto = async (nama) => { await p.waitForTimeout(350); n++; await p.screenshot({ path: `${S}/cek/momen-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), berkas = () => p.evaluate(() => new Promise((r) => { const q = indexedDB.open('jadiin-gambar', 1); q.onupgradeneeded = () => q.result.createObjectStore('foto'); q.onsuccess = () => { const g = q.result.transaction('foto').objectStore('foto').count(); g.onsuccess = () => { r(g.result); q.result.close(); }; }; }));
  const muat = async (l) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#mo-foto')]); await f.setFiles(l); await p.waitForFunction(() => !/Menyiapkan/.test(document.querySelector('#mo-foto')?.textContent || '')); };
  const diam = () => p.waitForSelector('.pita-kerja', { state: 'detached' });

  await p.goto(U); await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: { prov: 'openrouter', id: 'nvidia/nemotron:free', nama: 'Nemotron', kat: 0, harga: '$0' }, narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' } } }); }); await p.reload();
  ok('template ada di menu Jenis, bukan kartu di depan', await p.$$eval('#jenis optgroup', (l) => l.map((g) => g.label).join()) === 'Cerita,Untuk pasangan,Untuk orang tersayang,Untuk jualan,Untuk berbagi ilmu' && !await p.$('#layar a[href^="#/prewed"], #layar a[href^="#/momen"]'));
  await p.selectOption('#jenis', 'momen'); await p.waitForSelector('.momen');
  ok('dipilih dari menu Jenis, dan bisa kembali', await p.inputValue('#jenis') === 'momen' && new URL(p.url()).hash === '#/momen');
  ok('lima pilihan acara', await p.$$eval('.pilihmomen b', (l) => l.length) === 5);
  await foto('formulir kosong');

  // ---------- Foto sendiri ----------
  await p.click('.bilah .utama'); ok('nama wajib diisi', /untuk siapa/.test(await p.textContent('.bilah .salah')) && await p.evaluate(() => document.activeElement.id) === 'mo-untuk');
  await p.fill('#mo-untuk', 'Kirana'); await p.fill('#mo-dari', 'Ayah dan Ibu'); await p.fill('#mo-angka', '7'); await p.fill('#mo-cerita', 'Dia suka jerapah.');
  await p.click('.bilah .utama'); ok('minimal tiga foto', /paling sedikit 3/.test(await p.textContent('.bilah .salah')));
  await muat(F); ok('empat foto sekaligus', await p.$$eval('.fotomomen li', (l) => l.length) === 4);
  await p.fill('#mk0', 'Pertama naik sepeda'); await p.fill('#mk1', 'Di kebun binatang <b>x</b>');
  await p.click('.fotomomen li:nth-child(2) button:has-text("Naik")'); ok('urutannya bisa diubah, keterangannya ikut', await p.inputValue('#mk0') === 'Di kebun binatang <b>x</b>' && await p.inputValue('#mk1') === 'Pertama naik sepeda');
  await p.click('.fotomomen li:nth-child(4) button:has-text("Hapus")'); await p.waitForFunction(() => document.querySelectorAll('.fotomomen li').length === 3); ok('foto dihapus dari penyimpanan', await berkas() === 3);
  ok('dijelaskan fotonya tidak dikirim', /tidak dikirim ke AI/.test(await p.textContent('.momen')) && /dikirim ke Penulis/.test(await p.textContent('.ceritapw')));
  await p.reload(); await p.waitForSelector('.fotomomen li'); ok('isian tidak hilang saat dimuat ulang', await p.inputValue('#mo-untuk') === 'Kirana' && await p.$$eval('.fotomomen li', (l) => l.length) === 3);
  await foto('formulir terisi');
  await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam();
  let d = (await data())[0], e = d.episode[0], t = m.calls[0].t;
  ok('proyek momen dibuat', d.nama === 'Ulang tahun Kirana' && d.templat === 'momen' && d.album === true && e.momen.foto.length === 3 && await berkas() === 3);
  ok('Penulis hanya menerima keterangan', m.calls.length === 1 && /Pertama naik sepeda/.test(t) && /\(tidak ditulis\)/.test(t) && !JSON.stringify(m.calls[0].body).includes('base64') && !(m.cek || []).length && !(m.lukis || []).length);
  ok('satu kalimat per foto, urutannya sama', e.cerita.adegan.length === 3 && e.cerita.adegan.every((a, i) => a.foto === e.momen.foto[i].id && a.narasi.includes(`nomor ${i + 1}`)) && !e.cerita.karakter.length);
  ok('kartu ucapannya terisi', e.cerita.salam.besar === 'Selamat ulang tahun, Kirana' && e.cerita.salam.kecil === 'Yang ke-7, dari Ayah dan Ibu' && e.cerita.salam.hias === 'konfeti');
  ok('empat langkah saja', await p.$$eval('.tahap li', (l) => l.map((y) => y.textContent.replace(/\d+/g, '').trim()).join()) === 'Foto,Cerita,Suara,Video', await p.$$eval('.tahap li', (l) => l.map((y) => y.textContent).join()));
  await foto('tahap cerita');
  // Memperbaiki naskah tidak menghapus fotonya.
  const cat = await p.$('#catatan'); if (cat) { await p.fill('#catatan', 'lebih lucu'); await p.click('button:has-text("Minta perbaikan")'); if (await p.$('#yakin[open]')) await p.click('#yakin-ya'); await p.waitForTimeout(200); await diam(); ok('perbaikan membawa catatan, fotonya tetap', m.calls.length === 2 && /lebih lucu/.test(m.calls[1].t) && await berkas() === 3); } else ok('kotak catatan ada', false);
  await p.click('.bilah .utama'); await p.waitForTimeout(300);
  ok('setelah naskah disetujui langsung ke Suara', /Suara/.test(await p.textContent('.tahap [aria-current]')) && !(m.cek || []).length, await p.textContent('.tahap'));
  await foto('tahap suara');
  await p.click('text=Teks saja, tanpa narator'); await p.waitForSelector('.studio', { timeout: 20000 }); await p.waitForSelector('.tunggu', { state: 'detached', timeout: 60000 });
  await foto('tahap video');
  const film = await p.evaluate(async () => { const f = await import('/js/film.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], y = await f.siapkan(q, q.episode[0], {}); return { detik: y.durasi, babak: y.babak.map((b) => b.lama) }; }).catch((y) => ({ salah: String(y) }));
  ok(`panjangnya mengikuti lama membaca ${JSON.stringify(film)}`, film.detik > 10 && film.detik < 30 && film.babak.every((b) => b >= 2.6));
  await p.click('.studio button:has-text("Buat video"), .bilah .utama'); await p.waitForSelector('a:has-text("Simpan video")', { timeout: 90000 }); ok('videonya jadi', true);

  // ---------- Cadangan ----------
  const c = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'), q = M.semua(); const { blob, hilang } = await C.buatCadangan(q); const l = await C.pulihkan(blob); return { hilang, l }; });
  const b = c.l[0].episode[0]; ok('cadangan membawa foto, momen, dan kartunya', c.hilang === 0 && c.l[0].album === true && c.l[0].templat === 'momen' && b.sunyi === true && b.momen.foto.length === 3 && b.momen.foto.every((f, i) => f.id && f.id !== e.momen.foto[i].id && b.cerita.adegan[i].foto === f.id) && b.cerita.salam.besar === e.cerita.salam.besar && await berkas() === 6);

  // ---------- Versi baru memakai salinan fotonya ----------
  await p.goto(`${U}#/p/${d.id}`); await p.click('text=Versi baru'); await p.waitForFunction(() => document.querySelectorAll('.fotomomen li').length === 3);
  ok('isian lama terbawa', await p.inputValue('#mo-untuk') === 'Kirana' && await p.inputValue('#mo-angka') === '7' && !await p.$('#jenis') && await berkas() === 9);
  await p.fill('#mk2', ''); const sebelum = m.calls.length; await p.click('button:has-text("Pakai kalimatku sendiri")'); ok('kalimat kosong ditunjukkan', /foto 3/.test(await p.textContent('.bilah .salah')) && await p.evaluate(() => document.activeElement.id) === 'mk2');
  await p.fill('#mk2', 'Selamat ulang tahun, sayang.'); await p.click('button:has-text("Pakai kalimatku sendiri")'); await p.waitForSelector('.papan'); d = (await data()).find((q) => q.id === d.id);
  ok('kalimat sendiri tanpa AI', m.calls.length === sebelum && d.episode.length === 2 && d.episode[1].cerita.adegan[2].narasi === 'Selamat ulang tahun, sayang.');
  p.once('dialog', (y) => y.accept()); await p.goto(`${U}#/p/${d.id}`); await p.waitForSelector('.daftar .proyek'); await p.click('.daftar .proyek:nth-of-type(2) button:has-text("Hapus"), .daftar .proyek button:has-text("Hapus")'); await p.click('#yakin-ya'); await p.waitForTimeout(400);
  ok('menghapus versi lama tidak menghapus foto versi baru', await berkas() === 6 && (await data()).find((q) => q.id === d.id).episode.length === 1);

  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join());
  await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
