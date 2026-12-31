// Menu Jenis dan bahan sendiri: tokoh, lokasi, baju, dan benda dari pengguna dipakai Penulis dan Pelukis. node tes/t30.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  m.katalog = KATALOG; m.saldo = { total_credits: 5, total_usage: 0 };
  const foto = async (nama) => { await p.waitForTimeout(200); n++; await p.screenshot({ path: `${S}/cek/bahan-${ukuran}-${String(n).padStart(2, '0')}.png`, fullPage: true }); ok(`${nama}: tidak ada yang melebar`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); };
  const utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 40000 }), data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]);
  const pilih = async (file) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#bh-foto')]); await f.setFiles(`${D}/${file}`); };
  const pesan = (t) => p.waitForFunction((t) => new RegExp(t).test(document.querySelector('#bh-pesan')?.textContent || ''), t);
  const isiFoto = () => p.evaluate(async () => { const [b] = await indexedDB.databases(); if (!b) return []; const d = await new Promise((ok) => { const r = indexedDB.open(b.name); r.onsuccess = () => ok(r.result); }), t = d.objectStoreNames[0]; return new Promise((ok) => { const r = d.transaction(t).objectStore(t).getAllKeys(); r.onsuccess = () => { ok(r.result); d.close(); }; }); });

  // ---------- Menu Jenis ----------
  await p.goto(U); await p.waitForSelector('#ide');
  const jenis = await p.locator('#atur .pil span').allTextContents(), kini = () => p.evaluate(() => document.querySelector('[name=jenis]:checked').value); ok('jenis baru ada', ['Romantis', 'Aksi', 'Horor'].every((j) => jenis.includes(j)));
  ok('kartu Prewedding di depan sudah tidak ada', await p.locator('a[href="#/prewed"]').count() === 0);
  await p.atur(() => p.click('#atur .pil >> text=Romantis')); ok('pilihannya tertulis di bawah ide', /^Romantis, /.test(await p.innerText('#ringkasatur'))); await p.poster('prewed'); await p.click('.kotak .utama'); await p.waitForSelector('section.prewed'); ok('Prewedding dibuka dari posternya', new URL(p.url()).hash === '#/prewed');
  await p.goBack(); await p.waitForSelector('.poster'); ok('kembali: posternya masih terpilih', await p.getAttribute('.poster [data-v=prewed]', 'aria-pressed') === 'true'); await p.poster('cerita'); await p.waitForSelector('#ide'); ok('jenis cerita sebelumnya tidak hilang', await kini() === 'romantis');
  await p.atur(() => p.click('#atur .pil >> text=Horor')); ok('jenis ceritanya diganti', await kini() === 'horor');

  // ---------- Mengisi bahan ----------
  await p.fill('#ide', 'Tiga sahabat mencari lampu yang hilang'); await p.click('#ubah'); ok('bahan terlipat, bisa dilewati', !(await p.locator('.rupa').isVisible()) && /dikarang timmu/.test(await p.innerText('.bahan')));
  await p.click('.bahan summary'); await p.waitForSelector('.rupa'); await foto('empat pilihan bahan');
  await p.click('.rupa button:has-text("Lokasi")'); await p.waitForSelector('.formbahan'); ok('satu tombol utama saja', await p.locator('#atur .utama:visible').count() === 1);
  await p.click('#bh-simpan'); ok('nama kosong: diberi tahu', /Beri nama/.test(await p.innerText('#bh-pesan')));
  await p.fill('#bh-nama', 'Warung Bu Tini'); await p.click('#bh-simpan'); ok('tanpa ciri: diberi tahu', /Tulis cirinya/.test(await p.innerText('#bh-pesan')));
  await pilih('fx-a.jpg'); await pesan('timmu harus tersambung'); ok('belum tersambung: gambarnya tidak dikirim', !(m.cek || []).length && await p.locator('.formbahan a[href="#/tim"]').count() === 1);
  await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-uji'; }); await p.evaluate(async () => { await (await import('/js/tim.js')).pasangPaket('hemat'); });
  m.bahanLihat = { cocok: false }; await pilih('fx-a.jpg'); await pesan('tidak terlihat jelas'); ok('gambar yang tidak cocok ditolak', await p.locator('.barisfoto figure').count() === 0);
  m.bahanLihat = null; await pilih('fx-a.jpg'); await pesan('sudah ditulis'); ok('cirinya terisi dari gambar', /Warung kayu biru/.test(await p.inputValue('#bh-teks'))); await foto('formulir lokasi'); await p.click('#bh-simpan'); await p.waitForSelector('.daftarbahan li');
  await p.click('.rupa button:has-text("Tokoh")'); await p.fill('#bh-nama', 'Kiko');
  for (const [ciri, t] of [[{ wajah: 0 }, 'tidak terlihat'], [{ wajah: 3 }, 'lebih dari satu'], [{ rupa: 'orang', dewasa: false }, 'hanya untuk orang dewasa'], [{ rupa: 'orang', media: true }, 'film, TV'], [{ milik: true }, 'ada pemiliknya'], [{ jelas: false }, 'kurang jelas']]) { m.ciri = ciri; await pilih('fx-t.jpg'); await pesan(t); ok(`tokoh ditolak: ${t}`, await p.locator('.barisfoto figure').count() === 0); }
  m.ciri = null; await pilih('fx-t.jpg'); await pesan('sudah ditulis'); ok('gambar kartun tidak minta persetujuan', await p.locator('#bh-izin').count() === 0); await p.click('#bh-simpan'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 2);
  await p.click('.rupa button:has-text("Tokoh")'); await p.fill('#bh-nama', 'kiko'); await p.fill('#bh-teks', 'Kucing hitam kurus'); await p.click('#bh-simpan'); ok('nama kembar ditolak', /sudah dipakai/.test(await p.innerText('#bh-pesan')));
  await p.fill('#bh-nama', 'Raka'); m.ciri = { rupa: 'orang', ciri: 'Laki-laki akhir 20-an, wajah oval, rambut hitam pendek.', ciri_en: 'man in his late 20s, oval face, short black hair', kunci_en: 'short black hair' }; await pilih('fx-t.jpg'); await pesan('Fotonya bagus');
  ok('foto orang: minta persetujuan', /artis/.test(await p.innerText('.formbahan'))); await p.fill('#bh-teks', 'Laki-laki akhir 20-an, rambut hitam pendek'); await p.click('#bh-simpan'); ok('belum setuju: tidak disimpan', /persetujuannya/.test(await p.innerText('#bh-pesan'))); await p.check('#bh-izin'); await foto('formulir wajah asli'); await p.click('#bh-simpan'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 3);
  await p.click('.rupa button:has-text("Baju")'); await p.fill('#bh-nama', 'Kemeja batik'); m.bahanLihat = { wajah: 1, ket: 'Kemeja batik cokelat lengan panjang.', ket_en: 'brown batik long sleeve shirt' }; await pilih('fx-a.jpg'); await pesan('Ada wajah orang'); ok('foto baju berwajah: hanya cirinya yang dipakai', await p.locator('.barisfoto figure').count() === 0 && /batik cokelat/.test(await p.inputValue('#bh-teks')));
  await p.selectOption('#bh-untuk', 'Raka'); await p.click('#bh-simpan'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 4); m.bahanLihat = m.ciri = null;
  await p.click('.rupa button:has-text("Benda")'); await p.fill('#bh-nama', 'Lampu tua'); await p.fill('#bh-teks', 'Lampu minyak kuningan'); await p.click('#bh-simpan'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 5); await foto('lima bahan');
  const kunci = await isiFoto(); ok('hanya gambar yang dipakai yang tersimpan', kunci.length === 3);
  await p.click('#atur .utama'); await p.reload(); await p.waitForSelector('#ubah'); ok('jumlah bahannya tertulis di bawah ide', /5 bahan/.test(await p.innerText('#ringkasatur')), await p.innerText('#ringkasatur')); await p.click('#ubah'); await p.waitForSelector('.daftarbahan li'); ok('dimuat ulang: bahannya masih ada', await p.locator('.daftarbahan li').count() === 5 && (await isiFoto()).length === 3);

  // ---------- Dipakai Penulis ----------
  let kali = 0; const susun = (c, lengkap) => ({ ...c, karakter: [{ ...c.karakter[0], nama: 'Kiko', ciri: 'diubah AI', ciri_en: 'changed by AI' }, { ...c.karakter[0], nama: 'Raka' }], adegan: c.adegan.map((a, i) => ({ ...a, siapa: i % 2 ? ['Raka'] : ['Kiko'], bahan: i === 0 ? ['warung bu tini', 'Tidak Ada'] : i === 1 && lengkap ? ['Lampu tua'] : [] })) });
  m.naskah = (c) => susun(c, ++kali > 1);
  await p.click('#atur .utama'); await p.click('.kotak .utama'); await p.waitForSelector('.ide .utama'); const ide = m.calls.at(-1).t; ok('Pencari ide membaca bahannya', /Warung Bu Tini/.test(ide) && /Kiko/.test(ide) && /Tokoh dari pengguna/.test(ide) && /horor suasana/.test(ide));
  let d = await data(); ok('foto orang pindah ke wajah sendiri, dengan izinnya', d.wajah.raka.length === 1 && d.izin > 0 && d.bahan.find((b) => b.nama === 'Raka').foto.length === 0 && d.bahan.length === 5);
  await p.locator('.ide .utama').first().click(); await p.waitForSelector('.bilah .utama', { timeout: 20000 }); await p.waitForFunction(() => /Ceritanya oke/.test(document.querySelector('.bilah .utama')?.textContent || ''));
  const tulis = m.calls.filter((c) => /PENULIS naskah/.test(c.t)); ok('bahan yang terlupa diminta lagi', tulis.length === 2 && /belum dipakai, padahal diminta pengguna: Lampu tua/.test(tulis[1].t) && /"bahan": nama bahan/.test(tulis[0].t) && /wajah orang sungguhan/.test(tulis[0].t));
  d = await data(); let c = d.episode[0].cerita; const id = (nama) => d.bahan.find((b) => b.nama === nama).id;
  ok('ciri dari pengguna tidak bisa diubah AI', c.karakter[0].ciri === 'Kelinci putih bertelinga panjang, memakai rompi biru.' && /white rabbit/.test(c.karakter[0].ciri_en)); ok('ciri yang ditulis sendiri dilengkapi Penulis', c.karakter[1].ciri === 'Laki-laki akhir 20-an, rambut hitam pendek' && !!c.karakter[1].ciri_en);
  ok('bahan tercatat di adegannya', c.adegan[0].bahan.join() === id('Warung Bu Tini') && c.adegan[1].bahan.join() === id('Lampu tua')); ok('ditandai dibuat dengan AI', c.tagar.includes('#dibuatdenganAI'));

  // ---------- Dipakai Pelukis ----------
  await utama(); await tunggu('Gambar 2 tokoh'); ok('foto aslinya tampil di Karakter', await p.locator('.aslinya .barisfoto figure').count() === 1); await utama(); await p.waitForFunction(() => document.querySelectorAll('.potret article>figure img:not(.hilang)').length >= 2, null, { timeout: 20000 });
  const isi = (l) => l.js.prompt, acuan = (l) => (l.js.input_references || []).length, kiko = m.lukis.find((l) => /white rabbit/.test(isi(l))), raka = m.lukis.find((l) => /real grown adult/.test(isi(l)));
  ok('tokoh dari gambar pengguna: gambarnya dicontoh', acuan(kiko) === 1 && /character made by the user/.test(isi(kiko))); ok('wajah asli: fotonya dicontoh, bajunya ikut', acuan(raka) === 1 && /Keep the facial identity unchanged/.test(isi(raka)) && /Wearing brown batik long sleeve shirt/.test(isi(raka)));
  await foto('karakter'); m.lukis = []; await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), e = l[0].episode[0]; e.karakterOk = true; localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await tunggu('Gambar semua'); await utama(); await tunggu('Gambarnya oke');
  const a1 = m.lukis.find((l) => /The place is exactly the one in reference image 2/.test(isi(l))), a2 = m.lukis.find((l) => /This object is visible and important: translated look/.test(isi(l)));
  ok('lokasi: gambarnya ikut dikirim', !!a1 && acuan(a1) === 2 && /blue wooden food stall/.test(isi(a1))); ok('benda tanpa gambar: cirinya ditulis dalam bahasa Inggris', !!a2 && acuan(a2) === 1 && !/kuningan/.test(isi(a2)));

  // ---------- Diatur per adegan ----------
  await p.locator('.adegan > button').nth(2).click(); ok('adegan 3 belum memakai bahan', await p.locator('.pilihbahan [aria-pressed=true]').count() === 0); await p.click('.alatgambar summary:has-text("Lainnya")'); await p.click('.pilihbahan button:has-text("Warung")'); await p.click('.pilihbahan button:has-text("Lampu")'); ok('dipilih, dan diberi tahu perlu digambar ulang', await p.locator('.pilihbahan [aria-pressed=true]').count() === 2 && /Gambar ulang/.test(await p.innerText('.bahanadegan'))); await foto('bahan per adegan');
  m.lukis = []; await p.click('.alatgambar >> text=/^Gambar ulang/'); await p.waitForFunction(() => document.querySelector('.bilah .utama')?.textContent.includes('Gambarnya oke')); await p.waitForTimeout(500); ok('gambar ulang memakai pilihan barunya', m.lukis.length >= 1 && acuan(m.lukis[0]) === 2 && /exactly the one in reference image 2/.test(isi(m.lukis[0])) && /This object is visible/.test(isi(m.lukis[0])));
  // Model yang hanya menerima satu contoh: tokoh dan benda dijajarkan, tempatnya ditulis.
  const satu = await p.evaluate(async () => { const { perintahAdegan, bergambar } = await import('/js/pelukis.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], a = e.cerita.adegan[2]; p.bahan.find((b) => b.nama === 'Lampu tua').foto = ['x']; return [bergambar(p, a).length, perintahAdegan(p, e, a, '', true), perintahAdegan(p, e, a, '', false, '', 2)]; });
  ok('satu lembar: benda disebut urutannya, tempat hanya ditulis', satu[0] === 2 && /item 2 from the left/.test(satu[1]) && /The place is small blue/.test(satu[1])); ok('contoh tidak muat semua: sisanya ditulis', /one in reference image 2/.test(satu[2]) && !/reference image 3/.test(satu[2]));

  const beda = await p.evaluate(async () => { const { lukis } = await import('/js/film.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], g = document.createElement('canvas'); g.width = 90; g.height = 160; const hitung = (p, t) => { const k = document.createElement('canvas'); k.width = 270; k.height = 480; const c = k.getContext('2d'); lukis(c, { p, e: p.episode[0], atur: {}, babak: [{ mulai: 0, lama: 9, ganti: null, potong: [] }], gambar: [g], klip: [], debu: [], durasi: 9 }, t, 270, 480); return c.getImageData(0, 415, 270, 34).data.filter((x, i) => i % 4 === 0 && x > 200).length; }; return [hitung(p, 8.5), hitung(p, 3), hitung({ ...p, wajah: {} }, 8.5)]; });
  ok('film cerita dengan wajah asli ditandai di akhir', beda[0] > 60 && !beda[1] && !beda[2]);

  // ---------- Buku proyek ----------
  await p.goto(`${U}#/p/${d.id}/buku`); await p.waitForSelector('.bab .daftarbahan'); ok('bahan ada di Buku proyek', await p.locator('.daftarbahan li').count() === 5); await foto('buku proyek');
  await p.click('[aria-label="Ubah Kiko"]'); ok('nama yang sudah dipakai naskah terkunci', await p.isDisabled('#bh-nama')); await p.click('.formbahan >> text=Batal');
  await p.click('.rupa button:has-text("Benda")'); await p.fill('#bh-nama', 'Payung'); await p.fill('#bh-teks', 'Payung merah besar'); await p.click('#bh-simpan'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 6);
  await p.click('[aria-label="Hapus Warung Bu Tini"]'); await p.click('#yakin-ya'); await p.waitForFunction(() => document.querySelectorAll('.daftarbahan li').length === 5); d = await data(); ok('dihapus juga dari adegan dan perangkat', d.episode[0].cerita.adegan.every((a) => (a.bahan || []).length < 2) && !JSON.stringify(d).includes('Warung Bu Tini'));

  // ---------- Cadangan ----------
  const hasil = await p.evaluate(async () => { const { buatCadangan, pulihkan } = await import('/js/cadangan.js'), l = JSON.parse(localStorage['jadiin.projects']), { blob, hilang } = await buatCadangan(l), [q] = await pulihkan(new File([blob], 'x.zip')); return { hilang, q }; });
  ok('cadangan membawa bahan dan fotonya', hasil.hilang === 0 && hasil.q.bahan.length === 5 && hasil.q.bahan.find((b) => b.nama === 'Kiko').foto.length === 1 && hasil.q.wajah.raka.length === 1 && hasil.q.episode[0].cerita.adegan[1].bahan.length === 1);
  await p.goto(`${U}#/p/${d.id}`); await p.reload(); const sebelum = (await isiFoto()).length; await p.click('summary:has-text("Cadangan dan lainnya")'); await p.click('text=Hapus proyek'); await p.click('#yakin-ya'); await p.waitForTimeout(500);
  ok('hapus proyek ikut menghapus fotonya', (await isiFoto()).length < sebelum && !(await data())?.bahan?.some((b) => b.foto.includes(d.bahan.find((y) => y.nama === 'Kiko').foto[0])));
  await selesai();
})().catch((e) => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
