// Prewedding: empat template, "Kisah kalian bertemu" dan Custom lewat cerita biasa dengan pasangannya sebagai tokoh, serta suasana, benda, dan baju yang ditulis sendiri. node tes/t42.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0; m.katalog = KATALOG;
  const foto = async (nama) => { await p.waitForTimeout(300); n++; await p.screenshot({ path: `${S}/cek/kisah-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 40000 }), pesan = () => p.innerText('.bilah');
  const templat = (v) => p.click(`[name=templatpw][value=${v}] + span`);
  await p.goto(U); await p.evaluate(() => { const or = (id, nama, biaya) => ({ prov: 'openrouter', id, nama, kat: 2, harga: 'x', biaya, lihat: true }); localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: or('a/b', 'Penulis', 0.001), pemeriksa: or('a/b', 'Mata', 0.001), pelukis: or('black-forest-labs/flux-3-image-klein', 'FLUX', 0.009), narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' } } }); }); await p.reload();

  // ---------- Dari halaman depan ----------
  await p.poster('prewed'); ok('empat pilihan kisah di depan', await p.$$eval('#pw-templatnya option', (l) => l.map((o) => o.textContent).join()) === 'Beberapa kehidupan,Aksi romantis,Kisah kalian bertemu,Custom');
  await p.selectOption('#pw-templatnya', 'temu'); await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'Raka'); await foto('halaman depan'); await p.click('.kotak .utama'); await p.waitForSelector('section.prewed');
  ok('pilihan dan nama terbawa', await p.isChecked('[name=templatpw][value=temu]') && await p.inputValue('#pn1') === 'Raka' && /Gimana kalian bertemu/.test(await p.innerText('.ceritapw')));
  ok('tanpa isian zaman', await p.locator('.zamanpw, #pw-suasana, #pw-gaun, #pw-benda').count() === 0 && await p.locator('#pw-durasi, #pw-nada').count() === 2);

  // ---------- Yang wajib ----------
  await utama(); ok('ciri kartunnya diminta', /Ciri Sekar belum cukup/.test(await pesan()));
  await p.fill('#pc0', 'Akhir 20-an, berhijab krem, wajah bulat'); await p.fill('#pc1', 'Akhir 20-an, kacamata bulat, rambut pendek'); await utama(); ok('kisahnya diminta', /Tulis dulu kisah kalian/.test(await pesan()) && await p.evaluate(() => document.activeElement.id) === 'pw-cerita');
  await p.fill('#pw-cerita', 'Kenal di kereta malam karena salah duduk. Tanpa hujan.'); await p.fill('#pw-tanggal', '2027-06-12'); await p.selectOption('#pw-durasi', '30');
  await p.click('[data-cari=prewed]'); await p.waitForSelector('.tigaide li'); const cari = m.calls.at(-1).t; ok('ide untuk kisah nyata: hanya cara menceritakannya', /kisah nyata satu pasangan/.test(cari) && /hanya CARA menceritakannya/.test(cari) && /<<<Sekar dan Raka>>>/.test(cari) && /salah duduk/.test(cari)); await foto('formulir kisah dan tiga ide');
  await p.click('.tigaide li:nth-child(1) button'); ok('ide terpilih, larangannya ikut', /Tanpa hujan/.test(await p.inputValue('#pw-cerita')));
  await p.waitForFunction(() => /\$/.test(document.querySelector('#kirapw').textContent)); ok('lama dan biayanya tertulis', /34 detik, dari 5 adegan\. Kira-kira \$0,0/.test(await p.innerText('#kirapw')), await p.innerText('#kirapw'));

  // ---------- Naskah ----------
  m.naskah = (y) => ({ ...y, karakter: ['Sekar', 'Raka'].map((nama) => ({ ...y.karakter[0], nama })), adegan: y.adegan.map((a, i) => ({ ...a, siapa: i % 2 ? ['Sekar'] : ['Sekar', 'Raka'], latar_en: `night train carriage ${i}, warm lamps. Rain on the window.` })) });
  m.calls.length = 0; await utama(); await p.waitForSelector('.papan'); await tunggu('Ceritanya oke'); const t = m.calls[0].t; let [d] = await data(), e = d.episode[0];
  ok('proyeknya prewedding, pasangannya jadi tokoh terkunci', d.templat === 'prewedding' && d.pasangan.length === 2 && d.jenis === 'romantis' && e.momen.jenis === 'temu' && !e.pw && d.bahan.map((b) => b.nama).join() === 'Sekar,Raka' && /^Perempuan dewasa\. Akhir 20-an, berhijab/.test(d.bahan[0].teks));
  ok('Penulis diberi aturan kisah nyata', /Ini VIDEO PREWEDDING pasangan <<<Sekar & Raka>>>/.test(t) && /KISAH NYATA/.test(t) && /Mereka menikah 12 Juni 2027/.test(t) && /MENGALAHKAN/.test(t) && !/VIDEO UCAPAN/.test(t) && !/"kartu_kecil"/.test(t));
  ok('ciri dari pengguna tidak berubah', e.cerita.karakter.length === 2 && /berhijab krem/.test(e.cerita.karakter[0].ciri));
  ok('hujan dibuang dari kalimat untuk Pelukis', e.cerita.adegan.every((a) => !/\brain/i.test(a.latar_en) && /night train/.test(a.latar_en)));
  ok('kartu: kalimat dari Penulis, nama dan tanggal dari app', e.cerita.salam.besar === 'Kartu dari Penulis' && e.cerita.salam.kecil === 'Sekar & Raka, 12 Juni 2027', JSON.stringify(e.cerita.salam));
  ok('tahapnya seperti cerita biasa', /Data.*Cerita.*Karakter.*Gambar.*Suara.*Video/s.test(await p.$$eval('.tahap li', (l) => l.map((y) => y.textContent).join(' '))), await p.$$eval('.tahap li', (l) => l.map((y) => y.textContent).join(' ')));
  await foto('naskah');

  // ---------- Gambar ----------
  await utama(); await tunggu('Gambar 2 tokoh'); m.lukis = []; await utama(); await tunggu('Karakternya oke'); ok('tokoh digambar utuh dengan bajunya', m.lukis.length === 2 && m.lukis.every((l) => /Character reference picture/.test(l.js.prompt) && /Full body/.test(l.js.prompt))); await foto('karakter');
  m.lukis = []; await utama(); await tunggu('Gambar semua'); await utama(); await tunggu('Gambarnya oke'); ok('bajunya boleh berganti, orangnya tetap', m.lukis.length >= 5 && m.lukis.every((l) => /Both are grown adults/.test(l.js.prompt) && /unless the action describes other clothes/.test(l.js.prompt)));
  // ---------- Cadangan ----------
  const pulih = await p.evaluate(async () => { const { buatCadangan, pulihkan } = await import('/js/cadangan.js'), l = JSON.parse(localStorage['jadiin.projects']); const z = await buatCadangan(l); await pulihkan(new File([z.blob || z], 'x.zip')); return JSON.parse(localStorage['jadiin.projects']).find((y) => y.id !== l[0].id); });
  ok('cadangan membawa kisahnya', pulih?.templat === 'prewedding' && pulih.episode[0].momen?.jenis === 'temu' && pulih.episode[0].momen.tanggal === '2027-06-12' && pulih.bahan?.length === 2, JSON.stringify(pulih || {}).slice(0, 300));
  await p.evaluate((id) => { const l = JSON.parse(localStorage['jadiin.projects']); localStorage['jadiin.projects'] = JSON.stringify(l.filter((y) => y.id === id)); }, d.id); await p.goto(U); await p.reload();

  // ---------- Versi baru dan Custom ----------
  await p.goto(`${U}#/p/${d.id}`); await p.waitForTimeout(200); ok('nama templatnya di halaman proyek', /Prewedding, kisah kalian bertemu/i.test(await p.innerText('#layar')), (await p.innerText('#layar')).slice(0, 200));
  await p.goto(`${U}#/prewed/${d.id}`); await p.waitForSelector('section.prewed'); ok('versi baru: hanya dua kisah, isiannya terbawa', await p.$$eval('[name=templatpw]', (l) => l.map((y) => y.value).join()) === 'temu,kisah' && /salah duduk/.test(await p.inputValue('#pw-cerita')) && await p.inputValue('#pw-tanggal') === '2027-06-12' && await p.isDisabled('#pn0'));
  await templat('kisah'); await p.fill('#pw-cerita', 'Jadi astronot yang buka warung di bulan'); m.calls.length = 0; await utama(); await tunggu('Ceritanya oke'); [d] = await data(); e = d.episode[1];
  ok('Custom: cerita rekaan, wajahnya tetap', d.episode.length === 2 && e.momen.jenis === 'kisah' && /cerita REKAAN/.test(m.calls[0].t) && /buka warung di bulan/.test(m.calls[0].t) && e.cerita.karakter.some((k) => /berhijab krem/.test(k.ciri)));

  // ---------- Seperti foto, dengan wajah sendiri ----------
  await p.goto(U + '#/prewed'); await p.waitForSelector('section.prewed'); await templat('kisah'); await p.fill('#pn0', 'Mira'); await p.fill('#pn1', 'Bima'); await p.click('[name=hasilpw][value=nyata] + span'); ok('wajahnya dipilih per orang, gaya gambarnya hilang', await p.locator('[name=wajah0]').count() === 2 && await p.locator('#pw-gaya, #pc0').count() === 0);
  await p.click('[name=wajah1][value=foto] + span'); await p.fill('#pw-cerita', 'Road trip naik mobil tua'); await utama(); ok('wajah asli tetap butuh izin', /persetujuan untuk foto Bima/.test(await pesan()));
  await p.check('#pi1'); m.ciri = { jelas: true, media: false }; const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#pf1')]); await f.setFiles(`${D}/fx-t.jpg`); await p.waitForSelector('.barisfoto figure'); await foto('seperti foto');
  m.naskah = (y) => ({ ...y, karakter: ['Mira', 'Bima'].map((nama) => ({ ...y.karakter[0], nama })), adegan: y.adegan.map((a) => ({ ...a, siapa: ['Mira', 'Bima'] })) });
  await utama(); await tunggu('Ceritanya oke'); d = (await data()).find((y) => /Bima/.test(y.nama)); ok('izin dan fotonya tersimpan, hanya untuk Bima', d.gaya === 'nyata' && !!d.izin && Object.keys(d.wajah).join() === 'bima' && d.bahan.find((b) => b.nama === 'Bima').asli && !d.bahan.find((b) => b.nama === 'Mira').asli);
  ok('tandanya ikut di tagar', d.episode[0].cerita.tagar.includes('#dibuatdenganAI'));
  await utama(); await tunggu('Gambar 2 tokoh'); m.lukis = []; await utama(); await tunggu('Karakternya oke'); const asli = m.lukis.find((l) => /real grown adult/.test(l.js.prompt)); ok('wajah Bima dicontoh, Mira rekaan', !!asli && asli.js.input_references?.length === 1 && m.lukis.filter((l) => !/real grown adult/.test(l.js.prompt)).length === 1);

  // ---------- Tulis sendiri di lintas zaman dan laga ----------
  m.naskah = null; await p.goto(U + '#/prewed'); await p.waitForSelector('section.prewed'); await templat('zaman'); await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'Raka'); await p.fill('#pc0', 'Akhir 20-an, rambut sebahu'); await p.fill('#pc1', 'Akhir 20-an, rambut pendek');
  await p.selectOption('#pw-suasana', 'sendiri'); ok('kotaknya muncul dan langsung bisa diketik', await p.evaluate(() => document.activeElement.id) === 'pw-suasanaTeks'); await utama(); ok('yang kosong diingatkan', /Tulis dulu suasananya/.test(await pesan()));
  await p.fill('#pw-suasanaTeks', 'Misteri yang manis'); await p.selectOption('#pw-gaun', 'sendiri'); await p.fill('#pw-gaunTeks', 'Baju bodo merah marun'); await p.fill('#pw-cerita', 'Ketemu di pasar. Jangan ada bunga.'); await foto('tulis sendiri'); m.calls.length = 0; await utama(); await tunggu('Ceritanya oke');
  const z = m.calls.find((c) => /PENULIS PREWEDDING/.test(c.t)).t; ok('tulisannya sampai ke Penulis', /Suasana: ditentukan pengguna: <<<Misteri yang manis>>>/.test(z) && /<<<Baju bodo merah marun>>>/.test(z) && /CATATAN DARI PASANGANNYA.*Ketemu di pasar/.test(z) && /TIDAK dimaui \(kelopak bunga\)/.test(z));
  await p.goto(U + '#/prewed'); await p.waitForSelector('section.prewed'); await templat('aksi'); await p.selectOption('#pw-benda', 'sendiri'); await p.fill('#pw-bendaTeks', 'payung hijau tua'); ok('suasana tidak ditanya di laga', await p.locator('#pw-suasana').count() === 0);
  const b = await p.evaluate(async () => { const { bendaDari, penutupBawaan } = await import('/js/zaman.js'), q = (bendaTeks) => bendaDari({ benda: 'sendiri', bendaTeks }); return [q('payung hijau tua'), q('syal merah muda')[3], q('merah delima')[3], bendaDari({ benda: 'syal' })[1], penutupBawaan({ pasangan: [{ nama: 'A' }, { nama: 'B' }] }, { pw: { aksi: true, benda: 'sendiri', bendaTeks: 'payung hijau tua', zaman: [1, 2, 3].map((i) => ({ tahun: `${i}00` })), tanggal: '' } })[1]]; });
  ok('warna kainnya mengikuti bendanya', b[0][1] === 'payung hijau tua' && b[0][3].join() === '28,122,84' && b[1].join() === '214,96,130' && b[2].join() === '200,22,30' && b[3] === 'Syal merah' && b[4] === 'Payung hijau tua', JSON.stringify(b));
  await foto('laga, benda sendiri');
  await selesai();
})().catch((e) => { console.log('ERR', e.stack || e); process.exit(1); });
