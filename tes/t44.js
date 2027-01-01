// Durasi: pilihan siap pakai, 90 detik, dan Custom 10 sampai 90 di semua formulir, sampai ke naskah, perkiraan biaya, dan cadangan. node tes/t44.js [lebarxtinggi]
const { mulai, S, U, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0; m.katalog = KATALOG;
  const foto = async (nama, id) => { await p.$eval(`#${id}`, (y) => y.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); n++; await p.screenshot({ path: `${S}/cek/durasi-${ukuran}-${n}.png` }); const r = await p.evaluate((id) => { const k = document.getElementById(`${id}-detik`).getBoundingClientRect(), l = document.getElementById(`${id}-detik`).closest('label').getBoundingClientRect(); return [document.documentElement.scrollWidth - innerWidth, k.width > 60 && k.height >= 32 && k.right <= l.right + 1, l.height < 90]; }, id); ok(`${nama}: kotaknya rapi, halaman tidak melebar ${r}`, r[0] <= 0 && r[1] && r[2]); };
  const data = () => p.evaluate(async () => (await import('/js/simpan.js')).semua()), diam = () => p.waitForSelector('.pita-kerja', { state: 'detached', timeout: 30000 }), kosongkan = () => p.evaluate(() => { localStorage['jadiin.projects'] = '[]'; });
  await p.goto(U); await p.evaluate(() => { localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; const o = (id, nama) => ({ prov: 'openrouter', id, nama, kat: 2, harga: '$', biaya: 0.001, lihat: true }); localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: o('a/b', 'Penulis'), pemeriksa: o('a/b', 'Mata'), pelukis: o('black-forest-labs/flux-3-image-klein', 'FLUX'), narator: { prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' } } }); }); await p.reload(); await p.waitForSelector('#ubah');

  // ---------- Hitungannya ----------
  const h = await p.evaluate(async () => { const D = await import('/js/durasi.js'), semua = Array.from({ length: 81 }, (_, i) => i + 10), u = semua.map(D.ukuranDurasi), k = semua.map(D.ukuranIklanDetik); return {
    lama: [15, 30, 45, 60, 90].map((d) => D.ukuranDurasi(d).adegan).join(), iklan: [15, 30, 45, 60].map((d) => Object.values(D.ukuranIklanDetik(d)).join('/')).join(),
    pas: semua.every((d, i) => Math.abs(D.detikNaskah(u[i].kata, u[i].adegan) - d) <= 1), naik: [u, k].every((l) => l.every((y, i) => !i || y.adegan >= l[i - 1].adegan && y.adegan - l[i - 1].adegan <= 1 && y.adegan >= 3)),
    sah: ['10', '37', 90].every(D.durasiSah) && !['9', '91', '', '4.5', '1e1', 'abc', null, undefined, '045'].some(D.durasiSah) }; });
  ok('jumlah adegan 15, 30, 45, 60, 90 detik', h.lama === '3,5,7,9,13', h.lama); ok('iklan 15 dan 30 detik memakai ukuran yang sudah dites', h.iklan === '4/24,8/48,11/72,14/96', h.iklan);
  ok('tiap pilihan 10 sampai 90 pas dengan lamanya, naiknya halus', h.pas && h.naik); ok('yang bukan 10 sampai 90 ditolak', h.sah);

  // ---------- Cerita ----------
  await p.click('#ubah'); await p.waitForSelector('#atur[open]'); ok('pilihannya 15 sampai 90 dan Custom', await p.$$eval('#at-durasi option', (l) => l.map((y) => y.textContent).join()) === '15 detik,30 detik,45 detik,60 detik,90 detik,Custom' && await p.locator('#at-durasi-detik').count() === 0);
  await p.selectOption('#at-durasi', 'sendiri'); ok('Custom membuka kotak angka, isinya durasi yang tadi', await p.inputValue('#at-durasi-detik') === '45' && await p.evaluate(() => document.activeElement.id) === 'at-durasi-detik'); await p.fill('#at-durasi-detik', '20'); await foto('Cerita', 'at-durasi');
  await p.click('#atur .utama'); ok('tertulis di bawah ide', /, 20 detik, /.test(await p.innerText('#ringkasatur'))); await p.waitForFunction(() => /Satu video 20 detik kira-kira \$/.test(document.querySelector('#kira').textContent)); const biaya = async () => Number((await p.innerText('#kira')).match(/\$([\d.,]+)/)[1].replace(',', '.')), murah = await biaya();
  await p.reload(); await p.waitForSelector('#ubah'); await p.click('#ubah'); ok('tetap ada setelah dimuat ulang', await p.inputValue('#at-durasi') === 'sendiri' && await p.inputValue('#at-durasi-detik') === '20');
  const ketik = async (t) => { await p.fill('#at-durasi-detik', t); await p.press('#at-durasi-detik', 'Tab'); return p.inputValue('#at-durasi-detik'); }; ok('kependekan, kepanjangan, dan kosong dirapikan', [await ketik('5'), await ketik('400'), await ketik('')].join() === '10,90,90');
  await p.click('#atur .utama'); await p.waitForFunction(() => /Satu video 90 detik/.test(document.querySelector('#kira').textContent)); const mahal = await biaya(); ok('90 detik lebih mahal, harganya tertulis dulu', mahal > murah * 1.8, `${murah} ${mahal}`);
  await p.click('#ubah'); await p.selectOption('#at-durasi', '30'); ok('pilihan siap pakai menutup kotaknya', await p.locator('#at-durasi-detik').count() === 0); await p.selectOption('#at-durasi', '90'); await p.click('#atur .utama');

  // ---------- Naskah 90 detik: 13 adegan, lamanya mendekati target ----------
  m.naskah = (c) => { const a = c.adegan; c.adegan = Array.from({ length: 13 }, (_, i) => ({ ...a[i % a.length], narasi: Array.from({ length: 12 }, (_, j) => `kata${'abcdefghijklm'[i]}${'abcdefghijkl'[j]}`).join(' ') + '.' })); return c; };
  await p.fill('#ide', 'Oyen menyeberang sungai'); await p.locator('.kotak .utama').click(); await p.waitForSelector('.ide'); await p.locator('.ide .utama').first().click(); await p.waitForSelector('.papan'); await diam(); let d = (await data())[0];
  let t = m.calls.findLast((c) => /PENULIS naskah/.test(c.t)).t; ok('Penulis diminta 13 adegan dan 155 kata', /TEPAT 13 adegan, total narasi sekitar 155 kata \(dibacakan 90 detik\)/.test(t), t.match(/Ukuran:.*/)?.[0]); ok('naskahnya diterima tanpa diulang', d.durasi === '90' && d.episode[0].cerita.adegan.length === 13 && m.calls.filter((c) => /PENULIS naskah/.test(c.t)).length === 1);
  ok('perkiraan lamanya jujur', /9[0-3] detik/.test(await p.evaluate(async () => `${(await import('/js/penulis.js')).lama((await import('/js/simpan.js')).semua()[0].episode[0].cerita)} detik`)));
  m.naskah = null;

  // ---------- Formulir lain ----------
  const buka = async (ke, tunggu) => { await p.goto(`${U}#/${ke}`); await p.reload(); await p.waitForSelector(tunggu); };
  const custom = async (nama, id, detik, cocok) => { await p.selectOption(`#${id}`, 'sendiri'); await p.fill(`#${id}-detik`, String(detik)); await foto(nama, id); const s = await p.innerText('.bilah'); ok(`${nama}: lama dan jumlah gambarnya ikut`, cocok.test(s), s.split('\n')[0]); };
  await buka('momen', 'section.momen'); await p.click('.segmen label:has-text("Digambar AI")'); await custom('Ucapan', 'mo-durasi', 50, /54 detik, dari 8 gambar/);
  await p.reload(); await p.waitForSelector('#mo-durasi'); ok('Ucapan: isiannya tersimpan', await p.inputValue('#mo-durasi-detik') === '50');
  await buka('ulas', 'section.ulasan'); await custom('Review', 'ul-durasi', 90, /95 detik, 13 adegan/);
  await buka('prewed', '#pw-cerita, .zamanpw'); await p.click('[name=templatpw][value=temu] + span'); await p.waitForSelector('#pw-durasi'); await custom('Prewedding', 'pw-durasi', 20, /24 detik, dari 4 adegan/);
  await buka('edukasi', 'section.edukasi'); await p.click('.segmen label:has-text("Materi sendiri")'); await custom('Edukasi', 'ed-durasi', 75, /81 detik/);

  // ---------- Iklan ----------
  await buka('iklan', 'section.iklan'); ok('Iklan: 15, 30, 45, 60, dan Custom', await p.$$eval('#ik-lama option', (l) => l.map((y) => y.textContent).join()) === '15 detik,30 detik,45 detik,60 detik,Custom');
  await p.selectOption('#ik-lama', '60'); ok('60 detik = 14 gambar', /60 detik, dari 14 gambar/.test(await p.innerText('.bilah'))); await custom('Iklan', 'ik-lama', 50, /50 detik, dari 12 gambar/);
  const naskah = await p.evaluate(async () => { const { ukuranIklan } = await import('/js/iklan.js'); return [15, 30, 45, 50, 60, undefined].map((lama) => ukuranIklan({ iklan: { lama } }).adegan).join(); }); ok('Penulis iklan memakai ukuran yang sama', naskah === '4,8,11,12,14,8', naskah);

  // ---------- Cadangan ----------
  const balik = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'), q = M.semua()[0], jadi = async (durasi, lama) => { const y = structuredClone(q); y.durasi = durasi; if (lama !== undefined) { y.templat = 'iklan'; y.episode[0].iklan = { nama: 'Embun', apa: 'air', unggul: '', slogan: '', ajakan: '', suasana: 'segar', orang: true, lama, foto: [], ciri_en: '', label: '' }; } const [r] = await C.pulihkan((await C.buatCadangan([y])).blob); return lama === undefined ? r.durasi : r.episode[0].iklan?.lama; }; return [await jadi('90'), await jadi('37'), await jadi('999'), await jadi('<b>'), await jadi('30', 50), await jadi('30', 7)].join(); });
  ok('cadangan: durasi sendiri ikut, yang ngawur kembali ke bawaan', balik === '90,37,45,45,50,30', balik);
  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join('|')); await selesai();
})().catch((e) => { console.log(`ERR ${e.message}`); process.exit(1); });
