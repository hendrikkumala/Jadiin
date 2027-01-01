// Wajah sendiri: foto orang yang setuju dicek, jadi gambar pemeran, lalu dicontoh di semua adegan. node tes/t29.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  m.katalog = KATALOG; m.saldo = { total_credits: 5, total_usage: 0 };
  const cek = async (nama) => {
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const v = (e) => e.offsetParent && !e.closest('.nav'), b = document.querySelector('.bilah')?.getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect(); return { u: [...document.querySelectorAll('#layar .utama')].filter(v).map((e) => e.innerText), bilah: !b || (b.bottom <= innerHeight + 1 && b.top >= 0 && (nav.top < 10 || b.bottom <= nav.top + 1) && b.height < innerHeight * 0.45), lebar: document.documentElement.scrollWidth <= innerWidth }; });
    n++; await p.screenshot({ path: `${S}/cek/wajah-${ukuran}-${String(n).padStart(2, '0')}.png`, fullPage: true });
    ok(`${nama}: ${r.u.join(' | ')}`, r.u.length === 1 && r.bilah && r.lebar);
  };
  const utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 40000 }), data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]);
  const pilihBerkas = async (klik, file) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), klik()]); await f.setFiles(file); };
  const isiFoto = () => p.evaluate(async () => { const [b] = await indexedDB.databases(); if (!b) return []; const d = await new Promise((ok) => { const r = indexedDB.open(b.name); r.onsuccess = () => ok(r.result); }), t = d.objectStoreNames[0]; return new Promise((ok) => { const r = d.transaction(t).objectStore(t).getAllKeys(); r.onsuccess = () => { ok(r.result); d.close(); }; }); });
  const pesan = (i, t) => p.waitForFunction(([i, t]) => new RegExp(t).test(document.querySelector(`#ps${i}`)?.textContent || ''), [i, t]);

  // ---------- Isian dan izin ----------
  await p.goto(U + '#/prewed'); await p.waitForSelector('.prewed'); await p.click('[name=templatpw][value=aksi] + span');
  while (await p.locator('.zamanpw >> text=Hapus').count()) await p.locator('.zamanpw >> text=Hapus').nth(1).click();
  await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'Raka');
  ok('awalnya orang rekaan, tanpa minta foto', await p.isChecked('[name=wajah0][value=rekaan]') && await p.isChecked('[name=wajah1][value=rekaan]') && await p.locator('.barisfoto').count() === 0);
  await p.click('[name=wajah1][value=foto] + span'); ok('hanya Raka yang memakai foto', await p.locator('.barisfoto').count() === 1 && await p.locator('#pi0').count() === 0 && await p.locator('#ph0').count() === 1);
  ok('larangan artis dan tanda AI tertulis', /artis/.test(await p.innerText('.pasangan')) && /dibuat dengan AI/.test(await p.innerText('.pasangan')));
  await utama(); ok('belum disetujui: diberi tahu', /persetujuan untuk foto Raka/.test(await p.innerText('.bilah')));
  await p.click('#pf1'); await pesan(1, 'persetujuannya'); ok('foto tidak bisa dipilih sebelum disetujui', !(m.cek || []).length);
  await p.check('#pi1'); await utama(); ok('belum ada foto: diberi tahu', /Pilih foto Raka/.test(await p.innerText('.bilah')));
  await p.click('#pf1'); await p.waitForSelector('.paket'); await p.click('.paket button:has(b:text-is("Bagus"))'); await p.waitForSelector('.paket [aria-pressed=true] b:text-is("Bagus")'); await utama(); await p.waitForSelector('.prewed');
  ok('pilihan tetap setelah login', await p.isChecked('[name=wajah1][value=foto]')); if (!await p.isChecked('#pi1')) await p.check('#pi1');

  // ---------- Foto dicek ----------
  for (const [ciri, t] of [[{ wajah: 0 }, 'tidak terlihat'], [{ wajah: 2 }, 'lebih dari satu orang'], [{ dewasa: false }, 'hanya untuk orang dewasa'], [{ media: true }, 'film, TV, atau majalah'], [{ jelas: false }, 'kurang jelas']]) {
    m.ciri = ciri; await pilihBerkas(() => p.click('#pf1'), `${D}/fx-t.jpg`); await pesan(1, t); ok(`ditolak: ${t}`, await p.locator('.barisfoto figure').count() === 0);
  }
  ok('foto yang ditolak tidak disimpan', (await isiFoto()).length === 0);
  m.ciri = { jelas: true, media: false }; await pilihBerkas(() => p.click('#pf1'), `${D}/fx-t.jpg`); await pesan(1, 'Fotonya bagus'); await pilihBerkas(() => p.click('#pf1'), `${D}/fx-a.jpg`); await p.waitForFunction(() => document.querySelectorAll('.barisfoto figure').length === 2);
  await p.waitForSelector('.pasangan .tawar button'); ok('model yang paling mirip ditawarkan dengan harganya', /FLUX 3.1/.test(await p.innerText('.pasangan .tawar')) && /\$0[.,]02/.test(await p.innerText('.pasangan .tawar'))); await cek('isian dengan foto');
  await p.click('[name=templatpw][value=zaman] + span'); ok('kartun: fotonya tidak dipakai', await p.locator('.barisfoto').count() === 0); await p.click('[name=templatpw][value=aksi] + span'); ok('kembali: fotonya masih ada, izinnya ditanya lagi', await p.locator('.barisfoto figure').count() === 2 && !await p.isChecked('#pi1')); await p.check('#pi1');
  await p.click('.pasangan .tawar button'); await p.waitForFunction(() => !document.querySelector('.pasangan .tawar button')); ok('modelnya pindah setelah ditekan', await p.evaluate(() => JSON.parse(localStorage['jadiin.tim']).pilih.pelukis.id) === 'black-forest-labs/flux-3-1-image');
  while (await p.locator('.zamanpw >> text=Hapus').count()) await p.locator('.zamanpw >> text=Hapus').nth(1).click();

  // ---------- Naskah ----------
  await utama(); await tunggu('Ceritanya oke'); const minta = m.calls.at(-1).t;
  ok('Penulis tahu Raka bukan rekaan', /orang 2 BUKAN rekaan/.test(minta) && /Orang 1 rekaan/.test(minta) && /tahi lalat di bawah mata kanan/.test(minta));
  let d = await data(); const foto = d.wajah.raka; ok('fotonya tersimpan di proyek beserta waktu izinnya', foto.length === 2 && d.izin > 0 && !d.wajah.sekar && !(await p.evaluate(() => localStorage['jadiin.titipan'])));
  ok('ciri Raka dari fotonya, Sekar dikarang', /tahi lalat/.test(d.episode[0].cerita.karakter[1].ciri) && !/tahi lalat/.test(d.episode[0].cerita.karakter[0].ciri)); ok('tagar menyebut AI', d.episode[0].cerita.tagar.includes('#dibuatdenganAI'));

  // ---------- Pemeran ----------
  await utama(); await tunggu('Gambar 2 tokoh'); await cek('sebelum digambar'); await utama(); await tunggu('Karakternya oke');
  const [sekar, raka] = ['Sekar', 'Raka'].map((_, i) => m.lukis.find((l) => (l.js.input_references || []).length === (i ? 2 : 0)));
  ok('Raka dibuat dari dua fotonya, Sekar tidak dari foto', !!sekar && !!raka && /same person/.test(raka.js.prompt) && /Do not slim, beautify or change the age/.test(raka.js.prompt) && /does not exist/.test(sekar.js.prompt) && raka.js.quality === 'high');
  ok('foto aslinya tampil untuk dibandingkan', await p.locator('.aslinya').count() === 1 && await p.locator('.aslinya figure img').count() === 2 && /sudah mirip/.test(await p.innerText('.atas'))); await cek('pemeran');
  m.ciri = { dewasa: false }; await pilihBerkas(() => p.click('[id="fa-raka"]'), `${D}/fx-t.jpg`); await p.waitForSelector('.galat'); ok('foto tambahan juga dicek', (await data()).wajah.raka.length === 2);
  m.ciri = { jelas: true, media: false }; await pilihBerkas(() => p.click('[id="fa-raka"]'), `${D}/fx-t.jpg`); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'])[0].wajah.raka.length === 3); await p.waitForFunction(() => document.querySelectorAll('.aslinya figure').length === 3); ok('paling banyak tiga foto', await p.locator('[id="fa-raka"]').count() === 0);
  await p.locator('.aslinya >> text=Hapus').last().click(); await p.click('#yakin-ya'); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'])[0].wajah.raka.length === 2); const kini = await isiFoto(); ok('foto yang dihapus hilang dari perangkat', foto.every((id) => kini.includes(id)) && kini.length === 4);

  // ---------- Adegan ----------
  await utama(); await tunggu('Gambar semua'); m.lukis = []; await utama(); await p.waitForFunction(() => { const a = JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.adegan; return a.every((y) => y.foto); }, null, { timeout: 60000 });
  const pl = m.lukis.map((l) => l.js.prompt), ada = (t) => pl.filter((y) => t.test(y));
  ok('Raka tidak pernah disebut pemeran fiktif', ada(/the man \(fictional/).length === 0 && ada(/the woman \(fictional actress/).length > 0); ok('wajahnya dijaga di tiap adegan Raka', ada(/For the face of the man: keep the facial identity/).length === pl.filter((y) => /the man\b/.test(y)).length);

  // ---------- Film, cadangan, dan hapus ----------
  d = await data(); const tutup = await p.evaluate(async () => { const { siapkan, lukis } = await import('/js/film.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], tulis = []; e.sunyi = true; const f = await siapkan(p, e, e.film || {}, e.cerita.adegan.map(() => null)), k = document.createElement('canvas'); k.width = 1080; k.height = 1920; const c = k.getContext('2d'), asli = c.fillText.bind(c); c.fillText = (t, ...y) => { tulis.push(t); asli(t, ...y); }; lukis(c, f, f.penutup.mulai + 2); return tulis; });
  ok('kartu penutup menulis dibuat dengan AI', tutup.includes('Video ini dibuat dengan AI'));
  await p.goto(U + '#/proyek'); await p.waitForSelector('.folder'); const [cad] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan semua')]); await cad.saveAs(`${S}/cek/wajah-${ukuran}.zip`); await p.evaluate(() => { localStorage.removeItem('jadiin.projects'); }); await p.reload(); await p.waitForTimeout(300);
  await pilihBerkas(() => p.click('text=Pulihkan dari file'), `${S}/cek/wajah-${ukuran}.zip`); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]').length === 1, null, { timeout: 15000 });
  const balik = await data(), semuaId = await isiFoto(); ok('cadangan membawa foto dan izinnya', balik.izin === d.izin && balik.wajah.raka.length === 2 && balik.wajah.raka.every((id) => semuaId.includes(id)));
  await p.goto(`${U}#/p/${balik.id}`); await p.click('summary:has-text("Cadangan dan lainnya")'); await p.click('text=Hapus proyek'); await p.click('#yakin-ya'); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]').length === 0); await p.waitForTimeout(300); const sisa = await isiFoto(); ok('hapus proyek ikut menghapus foto wajah', balik.wajah.raka.every((id) => !sisa.includes(id)));

  // ---------- Isian yang ditinggalkan ----------
  await p.goto(U + '#/prewed'); await p.waitForSelector('.prewed'); await p.click('[name=hasilpw][value=film] + span'); await p.click('[name=wajah0][value=foto] + span'); await p.check('#pi0'); await pilihBerkas(() => p.click('#pf0'), `${D}/fx-t.jpg`); await pesan(0, 'Fotonya bagus'); const titip = await p.evaluate(() => Object.keys(JSON.parse(localStorage['jadiin.titipan']))); ok('foto isian dicatat', titip.length === 1);
  await p.evaluate(() => { const o = JSON.parse(localStorage['jadiin.titipan']); for (const k in o) o[k] -= 2 * 864e5; localStorage['jadiin.titipan'] = JSON.stringify(o); }); await p.reload(); await p.waitForFunction(() => !localStorage['jadiin.titipan']); await p.waitForTimeout(300); ok('isian yang ditinggalkan sehari: fotonya dibersihkan', !(await isiFoto()).includes(titip[0]));
  await selesai();
})().catch((e) => { console.log('ERR', e.message.slice(0, 900)); process.exit(1); });
