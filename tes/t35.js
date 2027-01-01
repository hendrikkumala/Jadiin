// Iklan produk: isian, foto produk dibaca lalu dicontoh, naskah, label dicocokkan dan diperbaiki, video adegan, kartu penutup, filter, cadangan. node tes/t35.js [lebarxtinggi]
const { mulai, S, U, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0; m.katalog = KATALOG;
  const F = ['fx-a.jpg', 'fx-t.jpg'].map((f) => `${__dirname}/data/${f}`);
  const foto = async (nama) => { await p.waitForTimeout(350); n++; await p.screenshot({ path: `${S}/cek/iklan-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), berkas = () => p.evaluate(() => new Promise((r) => { const q = indexedDB.open('jadiin-gambar', 1); q.onupgradeneeded = () => q.result.createObjectStore('foto'); q.onsuccess = () => { const g = q.result.transaction('foto').objectStore('foto').count(); g.onsuccess = () => { r(g.result); q.result.close(); }; }; }));
  const muat = async (l) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#ik-foto')]); await f.setFiles(l); await p.waitForFunction(() => !/Memeriksa/.test(document.querySelector('#ik-foto')?.textContent || '')); };
  const diam = () => p.waitForSelector('.pita-kerja', { state: 'detached', timeout: 30000 }), tahap = () => p.$$eval('.tahap li', (l) => l.map((y) => y.textContent.trim()).join());
  const acuan = (q) => (q.js.input_references || []).length;

  await p.goto(U); await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; const o = (id, nama) => ({ prov: 'openrouter', id, nama, kat: 2, harga: '$', biaya: 0.01 }); localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', perbaiki: true, pilih: { penulis: o('nvidia/nemotron:free', 'Nemotron'), pemeriksa: { ...o('openai/gpt-6-luna', 'GPT-6 Luna'), lihat: true }, pelukis: o('black-forest-labs/flux-3-image-klein', 'FLUX 3 Klein'), video: { ...o('tbc/mischief-2', 'Mischief 2'), biaya: 0.02, detik: [5, 10, 15] }, narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' } } }); }); await p.reload();
  await p.poster('iklan'); await p.click('.kotak .utama'); await p.waitForSelector('section.iklan');
  ok('dibuka dari posternya', new URL(p.url()).hash === '#/iklan' && await p.$$eval('.pilihmomen b', (l) => l.map((b) => b.textContent).join()) === 'Segar,Lezat,Mewah,Alami,Custom');
  await foto('formulir kosong');
  await p.click('.bilah .utama'); ok('foto produk wajib', /foto produknya/.test(await p.textContent('.bilah .salah')) && await p.evaluate(() => document.activeElement.id) === 'ik-foto');
  await muat(F); ok('dua foto masuk', await p.$$eval('.barisfoto figure', (l) => l.length) === 2 && await berkas() === 2);
  await p.click('.bilah .utama'); ok('nama wajib', /nama produknya/.test(await p.textContent('.bilah .salah')));
  await p.fill('#ik-nama', '  Embun   Pagi '); await p.fill('#ik-apa', 'Air minum kemasan'); await p.fill('#ik-unggul', 'Air terbaik, menyembuhkan lelah'); ok('janji berisiko ditandai sebelum mulai', /terbaik.*mengaku|menyembuhkan/.test(await p.textContent('.awas')));
  await p.fill('#ik-unggul', 'Dingin dan ringan'); ok('tandanya hilang setelah diperbaiki', await p.$eval('.awas', (e) => e.hidden)); await p.fill('#ik-ajakan', 'Pesan di WhatsApp');
  await p.waitForSelector('.tawar:not([hidden]) button'); ok('model untuk label ditawarkan dengan harganya', /tulisan di label/.test(await p.textContent('.tawar')) && /\$0,0\d/.test(await p.textContent('.tawar')), await p.textContent('.tawar'));
  await p.waitForFunction(() => /30 detik.*\$/.test(document.querySelector('.bilah .siapa').textContent)); ok('panjang dan biayanya tertulis', /8 gambar/.test(await p.textContent('.bilah .siapa')));
  await foto('formulir terisi'); await p.reload(); await p.waitForSelector('.barisfoto figure'); ok('isian tidak hilang', await p.inputValue('#ik-apa') === 'Air minum kemasan' && await p.$$eval('.barisfoto figure', (l) => l.length) === 2);
  await p.click('.tawar button'); ok('setelah dipakai, tawarannya hilang', await p.evaluate(() => JSON.parse(localStorage['jadiin.tim']).pilih.pelukis.id) === 'openai/gpt-image-2.6-flare' && !await p.$('.tawar:not([hidden])'));

  // ---------- Naskah ----------
  await p.click('.bilah .utama'); await p.waitForSelector('.papan', { timeout: 20000 });
  let d = (await data())[0], e = d.episode[0], c = e.cerita; const t = m.calls[0].t;
  ok('proyek iklan dibuat', d.nama === 'Iklan Embun Pagi' && d.templat === 'iklan' && d.gaya === 'nyata' && e.iklan.foto.length === 2 && e.iklan.lama === 30 && await berkas() === 2);
  ok('fotonya dibaca sekali, hasilnya sampai ke Penulis', (m.cek || []).length === 1 && m.cek[0].foto === 2 && /clear ribbed plastic bottle/.test(t) && e.iklan.label.startsWith('EMBUN PAGI') && !JSON.stringify(m.calls[0].body).includes('base64'));
  ok('naskah lengkap, tiga adegan jadi video', c.adegan.length === 8 && c.adegan.filter((a) => a.vid).length === 3 && c.adegan[7].vid && c.adegan[7].produk && !c.adegan[7].orang && c.adegan.every((a) => a.rencana.gerak.length === 1) && !c.karakter.length);
  ok('kartu penutup terisi', c.salam.besar === 'Embun Pagi' && c.salam.kecil === 'Segarnya kerasa' && c.salam.ajakan === 'Pesan di WhatsApp' && c.salam.hias === 'percik' && c.salam.iklan);
  ok('langkahnya tanpa Karakter', await tahap() === 'Data,Cerita,Gambar,Suara,Video', await tahap());
  ok('pemerannya tampil, tanpa kotak tokoh', /Perempuan 25 tahun/.test(await p.textContent('.bawah')) && !/Tokoh di adegan/.test(await p.textContent('.periksa')) && /kartu penutup/.test(await p.textContent('.waktu')) && !await p.$('#layar b b'));
  await foto('tahap cerita');
  await p.fill('#narasi', 'Panas? Ayo gerak!'); await p.click('.bilah .utama'); await p.waitForTimeout(200); ok('langsung ke Gambar', /Gambar/.test(await p.textContent('.tahap [aria-current]')) && (m.cek || []).length === 1, await p.textContent('.tahap [aria-current]'));

  // ---------- Gambar: label salah di adegan 2 diperbaiki sekali ----------
  let salah = 0; m.lihatIklan = (q) => (/"jumlah"/.test(q) && !salah++ ? { label: 'ada huruf salah', baca: 'EMBUN PIGA' } : { orang: 0 });
  await p.click('.bilah .utama'); await p.waitForTimeout(400); await diam(); d = (await data())[0]; c = d.episode[0].cerita; const l = m.lukis;
  ok('semua adegan bergambar, satu digambar ulang', c.adegan.every((a) => a.foto) && l.length === 9, String(l.length));
  const awal = l.slice(0, 8).map((q) => q.js), cari = (i) => awal.find((q) => q.prompt.includes(`outdoor place ${i + 1},`));
  ok('produk dicontoh dari dua foto aslinya, hanya di adegan berproduk', acuan({ js: cari(1) }) === 2 && /Reference images 1 to 2 are real phone photos of the product/.test(cari(1).prompt) && /NOT in this picture/.test(cari(2).prompt) && acuan({ js: cari(2) }) === 0);
  ok('pemeran di adegan lain mencontoh gambar pertamanya', acuan({ js: cari(0) }) === 0 && acuan({ js: cari(3) }) === 3 && /Reference image 3 shows the actor/.test(cari(3).prompt) && acuan({ js: cari(6) }) === 1 && /Reference image 1 shows the actor/.test(cari(6).prompt));
  ok('mutu label dipakai, tanpa kalimat ilustrasi', cari(1).quality === 'medium' && !/illustration of/.test(cari(1).prompt) && /unretouched photograph/.test(cari(1).prompt));
  ok('perbaikannya menyebut label', /letter by letter/.test(l[8].js.prompt) && acuan(l[8]) >= 2);
  await p.click('.lipat summary'); ok('laporannya soal produk', /Produknya cocok dengan foto aslinya/.test(await p.textContent('.laporan')), await p.textContent('.laporan'));
  await foto('tahap gambar'); await p.click('.bilah .utama'); await p.waitForTimeout(200); await foto('tahap suara');
  await p.click('text=Teks saja, tanpa narator'); await p.waitForSelector('.studio', { timeout: 20000 }); await p.waitForSelector('.tunggu', { state: 'detached', timeout: 60000 });

  // ---------- Video ----------
  await foto('tahap video'); await x.p.locator('.tabvideo button', { hasText: 'Teks' }).click(); await p.click('summary:has-text("Kartu penutup")'); await p.fill('#salam2', 'Segar sampai malam'); await p.fill('#salam3', 'wa.me/62800'); await p.click('text=Lihat kartu penutup'); await foto('kartu penutup');
  d = (await data())[0]; const f = d.episode[0].film; ok('film mengikuti suasananya', f.musik === 'energik' && f.gayaTeks === 'tebal' && f.warnaTeks === 'biru' && f.filter === 'dingin' && f.judul === false && f.efek === 'otomatis', JSON.stringify(f));
  ok('tulisan penutup tersimpan, tanpa saklar judul', await p.evaluate(() => { const s = JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.salam; return s.kecil === 'Segar sampai malam' && s.ajakan === 'wa.me/62800'; }) && !/Judul di awal/.test(await p.textContent('.panelvideo')));
  await p.locator('.tabvideo button', { hasText: 'Efek' }).click(); await p.click('[name=filter][value=film] + span'); ok('filter bisa diganti', (await data())[0].episode[0].film.filter === 'film'); await foto('tab efek');
  const jadwal = await p.evaluate(async () => { const G = await import('/js/film.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], y = await G.siapkan(q, q.episode[0], q.episode[0].film); return { detik: y.durasi, babak: y.babak.map((b) => [b.mulai, b.lama]) }; });
  ok(`cepat seperti iklan ${JSON.stringify([jadwal.detik, jadwal.babak.map((b) => +b[1].toFixed(2))])}`, jadwal.detik > 15 && jadwal.detik < 34);
  const perintah = await p.evaluate(async () => { const G = await import('/js/gerak.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], e = q.episode[0]; return [G.perintahVideo(q, e, e.cerita.adegan[7], 5), G.perluRencana(q, e)]; });
  ok('perintah videonya menjaga label, narasi yang diubah tidak perlu disusun lagi', /printed label stay exactly/.test(perintah[0]) && /5 second/.test(perintah[0]) && perintah[1] === false);

  // ---------- Cadangan dan versi baru ----------
  const z = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'), P = await import('/js/pemeriksa.js'), q = M.semua(), { blob, hilang } = await C.buatCadangan(q), r = await C.pulihkan(blob); return { hilang, l: r, belum: P.perluDilihat(r[0], r[0].episode[0]) }; }), b = z.l[0].episode[0], e0 = d.episode[0];
  ok('cadangan membawa semua data iklannya', z.hilang === 0 && z.l[0].templat === 'iklan' && z.l[0].gaya === 'nyata' && b.iklan.foto.length === 2 && b.iklan.foto.every((i) => i && !e0.iklan.foto.includes(i)) && b.iklan.label === e0.iklan.label && b.film.filter === 'film' && b.cerita.salam.ajakan === 'wa.me/62800' && b.cerita.salam.hias === 'percik' && b.cerita.produk.orang_en === e0.cerita.produk.orang_en && b.sunyi === true && b.cerita.adegan.every((a, i) => a.produk === e0.cerita.adegan[i].produk && a.orang === e0.cerita.adegan[i].orang && a.rencana.gerak[0] === e0.cerita.adegan[i].rencana.gerak[0]) && z.belum === false, JSON.stringify([z.belum, b.iklan]));
  await p.goto(`${U}#/p/${d.id}`); await p.waitForSelector('.serial, .daftar'); ok('ringkasannya benar', /Iklan produk, segar, 30 detik/.test(await p.textContent('#layar')), (await p.textContent('#layar')).slice(0, 300)); await p.click('text=Versi baru'); await p.waitForFunction(() => document.querySelectorAll('.barisfoto figure').length === 2);
  ok('isian dan salinan fotonya terbawa', await p.inputValue('#ik-nama') === 'Embun Pagi' && !await p.$('#ik-layar'));
  await p.click('[name=ik-lama], #ik-lama').catch(() => {}); await p.selectOption('#ik-lama', '15'); await p.click('.segmen label:has-text("Produk saja")'); await p.click('.pilihmomen label:has-text("Mewah")');
  const cekDulu = m.cek.length; await p.click('.bilah .utama'); await p.waitForSelector('.papan', { timeout: 20000 }); d = (await data()).find((q) => q.id === d.id); const e2 = d.episode[1];
  ok('versi 15 detik tanpa orang', d.episode.length === 2 && e2.cerita.adegan.length === 4 && e2.cerita.adegan.every((a) => !a.orang) && e2.cerita.produk.orang === '' && /tanpa orang/.test(m.calls.at(-1).t) && m.cek.length === cekDulu + 1 && e2.cerita.adegan.filter((a) => a.vid).length === 2);
  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join());
  await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
