// Keinginan bebas ("Maunya seperti apa?"), Carikan ide, dan template Ucapan & momen: Imlek, Tahun Baru, Natal, Custom. node tes/t40.js [lebarxtinggi]
const { mulai, S, U } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  const foto = async (nama) => { await p.waitForTimeout(300); n++; await p.screenshot({ path: `${S}/cek/ucapan-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), diam = () => p.waitForSelector('.pita-kerja', { state: 'detached' });
  await p.goto(U);

  // ---------- Aturan tanpa AI ----------
  const r = await p.evaluate(async () => {
    const A = await import('/js/mau.js'), M = await import('/js/momen.js'), L = (t) => A.larangan(t).kata.join();
    const imlek = (y) => { const f = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }), d = M.tglImlek(y); d.setHours(12); return f.format(d).replace(/[^\d/]/g, ''); };
    return {
      larang: [L('Tahun baru tanpa kembang api dan konfeti, tapi ada lampion'), L('jangan ada badut'), L('gak mau salju ya'), L('tidak harus ada salju'), L('jangan cuma lampion'), L('jangan lupa kue'), L('Malam penuh kembang api'), L('tidak boleh ada petasan; naga boleh'), L('nggak usah pakai balon'), L('tanpa musik')].join('|'),
      musik: A.larangan('tanpa musik').musik, bersih: [A.tanpaLarangan('A rooftop at night, fireworks burst above, city lights below', 'tanpa kembang api'), A.tanpaLarangan('Fireworks', 'tanpa kembang api'), A.tanpaLarangan('A snowy street', 'boleh salju')].join('|'),
      imlek: Array.from({ length: 15 }, (_, i) => imlek(2026 + i)).join(), shio: [2026, 2027, 2028, 2020].map(M.shio).join(),
      tahun: [M.tahunMomen('imlek', new Date('2027-01-01')), M.tahunMomen('imlek', new Date('2027-02-15')), M.tahunMomen('imlek', new Date('2027-04-01')), M.tahunMomen('tahunbaru', new Date('2027-01-05')), M.tahunMomen('tahunbaru', new Date('2027-12-20'))].join(),
      salah: [M.salahTahun({ jenis: 'imlek', tahun: 2027, cerita: '' }, 'Selamat datang tahun Naga'), M.salahTahun({ jenis: 'imlek', tahun: 2027, cerita: '' }, 'Dari tahun Kuda ke tahun Kambing, 2026 ke 2027'), M.salahTahun({ jenis: 'tahunbaru', tahun: 2027, cerita: '' }, 'Selamat 2025')].map((v) => !!v).join(),
      hias: [M.hiasanMomen({ jenis: 'tahunbaru', cerita: 'tanpa kembang api' }), M.hiasanMomen({ jenis: 'tahunbaru', cerita: '' }), M.hiasanMomen({ jenis: 'natal', hias: '', cerita: '' }), M.hiasanMomen({ jenis: 'bebas', cerita: '', ikut: { hias: true } }, 'kelopak')].join(),
      kartu: [M.salamMomen({ jenis: 'imlek', tahun: 2027, untuk: 'Keluarga Tan', dari: 'Mei', cerita: '' }), M.salamMomen({ jenis: 'imlek', tahun: 2027, untuk: 'A', dari: '', cerita: '' }, { besar: 'Selamat datang tahun Naga', kecil: 'oke' }), M.salamMomen({ jenis: 'ucapan', untuk: 'Bu Ani', dari: '', acara: 'Wisuda', cerita: '' })].map((k) => `${k.besar}/${k.kecil}/${k.hias}`).join('|'),
      semua: M.MOMEN.every(([id]) => M.salamMomen({ jenis: id, untuk: 'A', dari: 'B', angka: '', acara: '', cerita: '', tahun: 2027 }).besar && M.namaMomen({ jenis: id, untuk: 'A', tahun: 2027 })),
    };
  });
  ok('larangan dibaca, yang bukan larangan tidak', r.larang === 'kembang api,konfeti||salju||||' + '|kembang api|balon|' && r.musik, r.larang);
  ok('barang terlarang dibuang dari perintah gambar', r.bersih === 'A rooftop at night, city lights below||A snowy street', r.bersih);
  // Kalender bawaan browser meleset sehari di 2027 dan 2030, karena bulan barunya beberapa menit dari tengah malam. Tanggal resminya 6 Februari 2027 dan 3 Februari 2030.
  ok('tanggal Imlek cocok dengan kalender Tionghoa', r.imlek.split(',').every((v, i) => v === '1/1' || [1, 4].includes(i) && ['12/29', '12/30', '1/2'].includes(v)), r.imlek); ok('shionya benar', r.shio === 'Kuda,Kambing,Monyet,Tikus', r.shio);
  ok('tahun terdekat dipilih sendiri', r.tahun === '2027,2027,2028,2027,2028', r.tahun); ok('shio dan tahun yang salah ketahuan', r.salah === 'true,false,true', r.salah);
  ok('hiasan mengikuti larangan dan pilihan', r.hias === 'bokeh,kembangapi,,kelopak', r.hias);
  ok('kartu bawaan dan usulan yang salah ditolak', r.kartu === 'Selamat Imlek 2027/Selamat datang tahun Kambing, dari Mei/lampion|Selamat Imlek 2027/oke/lampion|Selamat Wisuda, Bu Ani//konfeti', r.kartu); ok('semua acara punya nama dan kartu', r.semua);

  // ---------- Formulir ----------
  await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: { prov: 'openrouter', id: 'nvidia/nemotron:free', nama: 'Nemotron', kat: 0, harga: '$0' }, narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' } } }); });
  await p.goto(`${U}#/momen`); await p.reload(); await p.waitForSelector('.momen');
  ok('tujuh template dan Custom', await p.$$eval('.pilihmomen b', (l) => l.map((b) => b.textContent).join()) === 'Ulang tahun,Anniversary,Lebaran,Imlek,Tahun Baru,Natal,Kenang-kenangan,Custom');
  await p.click('.pilihmomen label:has-text("Tahun Baru")'); await p.click('summary:has-text("Kartu penutup")'); const teks = (q) => p.$eval(q, (e) => e.selectedOptions[0].textContent);
  ok('template mengisi hiasan dan musiknya', await teks('#mo-hias') === 'Bawaan (Kembang api)' && await teks('#mo-musik') === 'Bawaan (Energik)' && /^Selamat Tahun Baru 20\d\d$/.test(await p.getAttribute('#mo-besar', 'placeholder')));
  await p.click('.segmen label:has-text("Digambar AI")'); await p.fill('#mo-untuk', 'Pelanggan Toko Sari'); await p.fill('#mo-cerita', 'Tanpa kembang api. Pagi pertama di pantai.');
  ok('begitu maunya ditulis, kartunya ikut ceritanya dan yang dilarang hilang', await teks('#mo-hias') === 'Ikut ceritanya' && !(await p.$$eval('#mo-hias option', (l) => l.map((o) => o.textContent).join())).includes('Kembang api'));
  await foto('formulir Tahun Baru');

  // ---------- Carikan ide ----------
  m.tigaide = (o) => { o.ide[0].besar = 'Pesta kembang api'; return o; };
  await p.click('[data-cari=momen]'); await p.waitForSelector('.tigaide li'); let t = m.calls.at(-1).t;
  ok('keinginan dan larangannya sampai ke Pencari ide', /Tanpa kembang api/.test(t) && /MENGALAHKAN/.test(t) && /Pelanggan Toko Sari/.test(t) && !/"kembangapi"/.test(t) && !m.calls.at(-1).body.response_format.json_schema.schema.properties.ide.items.properties.hias.enum.includes('kembangapi'));
  ok('ide yang melanggar tidak ditampilkan', await p.$$eval('.tigaide li', (l) => l.length) === 2); ok('tulisan AI tidak dibaca sebagai HTML', await p.$eval('.tigaide', (e) => !e.querySelector('b b') && e.textContent.includes('<b>x</b>')));
  await foto('tiga ide'); m.tigaide = null;
  await p.click('.tigaide li:nth-child(2) button');
  ok('ide terpilih masuk, larangan aslinya tetap ikut', await p.inputValue('#mo-cerita') === 'Cerita usulan nomor 1.3, kejadiannya jelas.\n\nTanpa kembang api. Pagi pertama di pantai.' && !(await p.$('.tigaide')));
  ok('kartu, hiasan, dan musik ikut idenya', await p.inputValue('#mo-besar') === 'Kartu usulan 1.3' && await p.inputValue('#mo-hias') === 'bokeh' && await p.inputValue('#mo-musik') === 'natal');
  await p.fill('#mo-kecil', 'dari hati'); await p.click('[data-cari=momen]'); await p.waitForSelector('.tigaide li'); t = m.calls.at(-1).t;
  ok('mencari lagi memakai keinginan asli dan tidak mengulang', /Jangan mengulang ide-ide ini: <<<Ide 1\.2/.test(t) && !/Cerita usulan nomor 1\.3/.test(t), t.slice(0, 900));
  await p.click('.tigaide li:nth-child(1) button'); ok('yang ditulis sendiri tidak ditimpa ide', await p.inputValue('#mo-kecil') === 'dari hati' && await p.inputValue('#mo-besar') === 'Kartu usulan 2.1');
  await p.reload(); await p.waitForSelector('.momen'); ok('isian tetap ada setelah dimuat ulang', await p.inputValue('#mo-untuk') === 'Pelanggan Toko Sari' && /nomor 2\.1/.test(await p.inputValue('#mo-cerita')));

  // ---------- Naskah: larangan ditagih, perintah gambar dibersihkan ----------
  await p.fill('#mo-cerita', 'Tanpa kembang api. Pagi pertama di pantai.'); await p.click('summary:has-text("Kartu penutup")').catch(() => {}); await p.evaluate(() => { document.querySelector('.kartumomen details').open = true; }); await p.fill('#mo-besar', ''); await p.fill('#mo-kecil', ''); await p.selectOption('#mo-hias', 'auto'); await p.selectOption('#mo-musik', 'auto'); await p.selectOption('#mo-durasi', '15');
  let ke = 0; m.naskah = (c) => { ke++; c.adegan = c.adegan.slice(0, 3); c.adegan[0].aksi_en = 'Oyen walks on the beach, fireworks explode above'; if (ke === 1) c.adegan[1].narasi = 'Semua menonton kembang api yang meledak di langit malam itu sampai selesai'; return c; }; const sebelum = m.calls.length;
  await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); let d = (await data())[0], e = d.episode[0], c = e.cerita; t = m.calls[sebelum].t;
  ok('15 detik = tiga adegan', d.durasi === '15' && /TEPAT 3 adegan/.test(t) && c.adegan.length === 3, `${c.adegan.length}`);
  ok('keinginannya paling atas dan hitungan tahunnya ikut', /KEINGINAN PENGGUNA, yang paling penting/.test(t) && /Tahun yang dirayakan 20\d\d/.test(t) && /sapaan yang sopan/.test(t));
  ok('naskah yang melanggar diminta ulang', m.calls.length === sebelum + 2 && /tidak dimaui pengguna \(kembang api\)/.test(m.calls[sebelum + 1].t) && !c.adegan.some((a) => /kembang api/.test(a.narasi)));
  ok('perintah gambar bersih dari yang dilarang', c.adegan[0].aksi_en === 'Oyen walks on the beach,' || c.adegan[0].aksi_en === 'Oyen walks on the beach', c.adegan[0].aksi_en);
  ok('kartu, hiasan, dan musik ditulis mengikuti ceritanya', c.salam.besar === 'Kartu dari Penulis' && c.salam.kecil === 'Baris kecil dari Penulis' && c.salam.hias === 'kilau' && e.momen.musik === 'santai', JSON.stringify([c.salam, e.momen]));
  ok('biaya ide ikut dicatat kalau ada', e.biaya === undefined || e.biaya >= 0); m.naskah = null;

  // ---------- Gambar: barang terlarang yang digambar sendiri oleh Pelukis ketahuan ----------
  const z = await p.evaluate(async () => {
    const P = await import('/js/pemeriksa.js'), E = await import('/js/efek.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], e = q.episode[0], a = e.cerita.adegan[0];
    e.cerita.benda = []; a.foto = 'x1'; a.catat = { saat: [], akhir: [], waktu: 'malam', teks: a.narasi }; a.lihat = { foto: 'x1', benda: [], tokoh: a.siapa.map(() => 1), larang: ['kembang api'], waktu: 'malam', tulisan: '', janggal: '', cocok: true, alasan: '' };
    a.narasi = 'Pesta ulang tahun di pantai'; e.film = { efek: 'otomatis' }; const biasa = E.efekAdegan({ ...q, jenis: 'anak' }, { ...e, momen: { ...e.momen, cerita: '' } })[0]?.id, larang = E.efekAdegan({ ...q, jenis: 'anak' }, { ...e, momen: { ...e.momen, cerita: 'tanpa konfeti' } })[0];
    return { l: P.temuan(q, e, 0).map((y) => [y.berat, y.masalah, y.saran]), biasa, larang };
  });
  ok('barang terlarang di gambar = digambar ulang, tanpa menyebut barangnya', z.l.some((y) => y[0] && /Ada kembang api/.test(y[1]) && !/firework/i.test(y[2])), JSON.stringify(z.l)); ok('efek otomatis ikut dilarang', z.biasa === 'konfeti' && z.larang === null);

  // ---------- Cadangan dan versi baru ----------
  const cad = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'), q = M.semua(); q[0].episode[0].cerita.salam.hias = ''; const { blob } = await C.buatCadangan(q); return (await C.pulihkan(blob))[0].episode[0]; });
  ok('cadangan membawa tahun, pilihan, dan "tanpa hiasan"', cad.momen.tahun === e.momen.tahun && cad.momen.ikut.hias && cad.momen.hias === 'kembangapi' && cad.cerita.salam.hias === '', JSON.stringify(cad.momen));
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].momen = { jenis: 'ucapan', untuk: 'Bu Ani', dari: '', angka: '', acara: 'Wisuda', cerita: 'x', ciri: '', nada: 'haru', musik: 'ceria' }; localStorage['jadiin.projects'] = JSON.stringify(l); });
  await p.goto(`${U}#/`); await p.reload(); await p.goto(`${U}#/momen/${d.id}`); await p.waitForSelector('section.momen'); ok('proyek lama "Ucapan lain" dibuka sebagai Custom', await p.isChecked('[name=mo-jenis][value=bebas]') && await p.inputValue('#mo-acara') === 'Wisuda');
  await foto('Custom');

  // ---------- Custom tanpa isian, lalu kartu di tahap Video ----------
  await p.goto(`${U}#/`); await p.poster('momen'); await p.selectOption('#mo-acaranya', 'bebas'); await p.fill('#mo-untuk', 'Pak Budi'); await p.click('.kotak .utama'); await p.waitForSelector('section.momen'); await p.click('.bilah .utama'); ok('Custom minta acara atau maunya', /acaranya atau maumu/.test(await p.textContent('.bilah .salah')));
  m.hold = null; await p.fill('#mo-cerita', 'Terima kasih untuk guru yang pensiun'); await p.click('.segmen label:has-text("Digambar AI")'); m.mode = 'hold'; await p.click('[data-cari=momen]'); await p.waitForSelector('.mencari'); await p.click('text=Berhenti'); ok('pencarian ide bisa dihentikan', !(await p.$('.mencari')) && !(await p.textContent('.kotakmau .salah'))); m.mode = 'ok'; m.hold?.();
  await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); d = (await data()).find((q) => /Pak Budi/.test(q.nama)); ok('Custom jadi episode', d.episode[0].momen.jenis === 'bebas' && d.nama === 'Ucapan Pak Budi', d.nama);
  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join()); await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
