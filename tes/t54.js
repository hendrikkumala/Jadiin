// Ucapan digambar AI: teks saja tanpa narator, foto tempat dan barang dicontoh Pelukis, dan lagu ulang tahun. Lewat formulir dan lewat chat. node tes/t54.js [lebarxtinggi]
const { mulai, S, U, KATALOG, sampaiJadi } = require('./mock.js'), D = `${__dirname}/data/`;
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number), utuh = ukuran === '390x844';
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; m.katalog = KATALOG; m.saldo = { total_credits: 10, total_usage: 2 }; p.setDefaultTimeout(30000); let n = 0;
  const foto = async (nama) => { await p.waitForTimeout(300); n++; await p.screenshot({ path: `${S}/cek/ultah-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama`, r[0] <= 0 && r[1] <= 1, r.join()); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), diam = () => p.waitForSelector('.pita-kerja', { state: 'detached' });
  const bersih = async (hash) => { await p.goto(U); await p.evaluate(async () => { for (const k of Object.keys(localStorage)) if (k.startsWith('jadiin.')) localStorage.removeItem(k); sessionStorage.clear(); localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; await (await import('/js/tim.js')).pasangPaket('hemat'); }); await p.goto(`${U}${hash}`); await p.reload(); m.calls.length = 0; m.lukis = []; m.suara = []; };
  const aset = async (jenis, nama, ciri) => { await p.click(`.rupa button:has-text("${jenis}")`); await p.waitForSelector('.formbahan'); const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#bh-foto')]); await f.setFiles(`${D}fx-a.jpg`); await p.waitForFunction(() => /sudah ditulis/.test(document.querySelector('#bh-pesan')?.textContent || '')); await p.fill('#bh-nama', nama); await p.fill('#bh-teks', ciri); await p.click('#bh-simpan'); await p.waitForFunction((n) => [...document.querySelectorAll('.daftarbahan b')].some((b) => b.textContent === n), nama); };
  const pakaiAset = (c) => { c.adegan.forEach((a, i) => { a.bahan = i === 1 ? ['Sedan hitam'] : ['Bengkel Maju Jaya']; }); return c; };

  // ---------- Aturan tanpa AI ----------
  await bersih('#/');
  const r = await p.evaluate(async () => {
    const M = await import('/js/momen.js'), N = await import('/js/naskahmomen.js'), T = await import('/js/tim.js'), A = await import('/js/musik.js');
    const raya = [{ jenis: 'ultah' }, { jenis: 'bebas', acara: 'Ulang tahun toko' }, { jenis: 'bebas', cerita: 'Birthday bengkel ke-12' }, { jenis: 'bebas', cerita: 'ulang tahun pernikahan' }, { jenis: 'anniv', cerita: 'ulang tahun' }, { jenis: 'natal' }].map((q) => +M.rayaUltah(q)).join('');
    const enumMusik = N.kartuMomen({ momen: { jenis: 'tahunbaru', untuk: 'A', cerita: 'x', ikut: { musik: true } } }).musik.enum;
    const biaya = [await T.kiraVideo('30', 0), await T.kiraVideo('30', 0, 'gambar', false, true)];
    const lagu = [13.6, 18.6, 23, 37, 63.6, 93.6].map((detik) => {
      const [k] = A.buatMusik('ultah', detik, 22050, 'uji'), [k2] = A.buatMusik('ultah', detik, 22050, 'uji'); let puncak = 0, sunyi = 0, paling = 0, beda = 0;
      for (let i = 0; i < k.length; i += 2205) { let v = 0; for (let j = i; j < Math.min(k.length, i + 2205); j++) { v = Math.max(v, Math.abs(k[j])); beda = Math.max(beda, Math.abs(k[j] - k2[j])); } puncak = Math.max(puncak, v); if (i < k.length - 22050 * 1.6) { sunyi = v < 0.02 ? sunyi + 0.1 : 0; paling = Math.max(paling, sunyi); } }
      return { detik, panjang: k.length === Math.ceil(detik * 22050), puncak: +puncak.toFixed(2), sunyi: +paling.toFixed(1), beda };
    });
    return { raya, enumMusik, biaya, lagu, daftar: A.SUASANA.map(([v]) => v), bawaan: M.momenOf('ultah')[4] };
  });
  ok('lagu ulang tahun ada di daftar dan jadi bawaan ulang tahun', r.daftar.includes('ultah') && r.bawaan === 'ultah');
  ok('acara ulang tahun dikenali, ulang tahun pernikahan tidak', r.raya === '111000', r.raya);
  ok('acara lain tidak ditawari lagu ulang tahun', !r.enumMusik.includes('ultah') && r.enumMusik.includes('natal'), r.enumMusik.join());
  ok('lagunya penuh, tanpa jeda sunyi, dan selalu sama', r.lagu.every((l) => l.panjang && l.puncak >= 0.78 && l.puncak <= 0.81 && l.sunyi <= 0.4 && l.beda === 0), JSON.stringify(r.lagu));
  ok('tanpa narator, perkiraan biayanya tidak lebih mahal', r.biaya[1] <= r.biaya[0], r.biaya.join());

  // ---------- Formulir ----------
  await bersih('#/momen'); await p.waitForSelector('section.momen');
  ok('foto sendiri: tidak ada bahan, pilihan suara ada', !await p.$('.momen .bahan') && await p.$$eval('[name=mo-suara]', (l) => l.length) === 2);
  await p.click('.segmen label:has-text("Digambar AI")'); ok('digambar AI: bahan sendiri muncul', !!await p.$('.momen .bahan'));
  await p.fill('#mo-untuk', 'Bengkel Maju Jaya'); await p.fill('#mo-dari', 'Keluarga Sari'); await p.fill('#mo-angka', '12'); await p.fill('#mo-cerita', 'Bengkel mobil kami merayakan hari jadinya. Semoga makin besar.');
  await p.click('summary:has-text("Kartu penutup")'); const terpilih = (q) => p.$eval(q, (e) => e.selectedOptions[0].textContent);
  ok('lagunya tetap lagu ulang tahun walau ceritanya ditulis', await terpilih('#mo-musik') === 'Bawaan (Ulang tahun)' && await terpilih('#mo-hias') === 'Ikut ceritanya', `${await terpilih('#mo-musik')} / ${await terpilih('#mo-hias')}`);
  await p.click('[name=mo-suara][value=teks] + span'); await p.waitForSelector('[name=mo-suara][value=teks]:checked');
  await p.click('.momen .bahan summary'); await p.waitForSelector('.rupa'); await aset('Lokasi', 'Bengkel Maju Jaya', 'Bengkel mobil luas beratap seng, tiang biru, lantai keramik'); await aset('Benda', 'Sedan hitam', 'Mobil sedan hitam beratap landai');
  await p.reload(); await p.waitForSelector('section.momen');
  ok('dimuat ulang: pilihan suara dan bahannya tetap ada', await p.isChecked('[name=mo-suara][value=teks]') && await p.$$eval('.daftarbahan li', (l) => l.length) === 2);
  await foto('formulir dengan bahan');
  m.naskah = pakaiAset; await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); m.naskah = null;
  let q = (await data())[0], e = q.episode[0]; const tulis = m.calls.find((c) => /VIDEO UCAPAN/.test(c.t));
  ok('Penulis membaca bahannya dan tahu kalimatnya jadi tulisan', /BAHAN DARI PENGGUNA/.test(tulis.t) && /Bengkel Maju Jaya/.test(tulis.t) && /Sedan hitam/.test(tulis.t) && /tampil sebagai tulisan di layar/.test(tulis.t));
  ok('tanpa narator sejak naskah jadi', e.sunyi === true && e.suaraOk === true && e.momen.sunyi === true && e.momen.musik === 'ultah', JSON.stringify(e.momen));
  ok('bahannya ikut proyek, beserta fotonya', q.bahan.length === 2 && q.bahan.every((b) => b.foto.length === 1) && e.cerita.adegan[0].bahan.length === 1);
  ok('draf berikutnya kosong lagi', await p.evaluate(() => { const d = JSON.parse(sessionStorage['jadiin.draf.momen'] || '{}'); return !(d.bahan || []).length && !d.suara; }));
  await foto('naskah tanpa narator');
  if (utuh) {
    // Sekali ketuk sampai videonya jadi: digambar dengan contoh fotonya, tanpa satu pun panggilan suara.
    await p.click('text=Sekali jalan saja'); await p.click('#yasekali'); await sampaiJadi(p, /Simpan video|Bagikan/, 90000);
    q = (await data())[0]; e = q.episode[0];
    const gambar = m.lukis.map((l) => JSON.stringify(l.js || l.raw));
    ok('Pelukis menerima contoh foto tempatnya', gambar.some((g) => /The place is exactly the one in/.test(g) && /data:image/.test(g)), String(gambar.length));
    ok('videonya jadi tanpa satu pun suara narator', e.videoOk > 0 && e.sunyi === true && !(m.suara || []).length && e.film.musik === 'ultah', JSON.stringify({ v: e.videoOk, s: (m.suara || []).length, f: e.film?.musik }));
  }
  const cad = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'), { blob } = await C.buatCadangan(M.semua()); return (await C.pulihkan(blob))[0]; });
  ok('cadangan membawa pilihan teks saja, lagu, dan bahan', cad.episode[0].momen.sunyi === true && cad.episode[0].sunyi === true && cad.episode[0].momen.musik === 'ultah' && cad.bahan.length === 2, JSON.stringify(cad.episode[0].momen));

  // ---------- Lewat chat ----------
  if (utuh) {
    await bersih('#/tanya'); await p.waitForSelector('.menuchat');
    const akhir = () => p.evaluate(() => [...document.querySelectorAll('.obrolan > div')].at(-1)?.innerText.replace(/\s+/g, ' ') || ''), ada = (re) => p.waitForFunction((re) => new RegExp(re, 'i').test([...document.querySelectorAll('.obrolan > div')].at(-1)?.innerText.replace(/\s+/g, ' ') || ''), re.source);
    const klik = async (t) => { await p.locator('.obrolan > :last-child button', { hasText: t }).first().click(); await p.waitForTimeout(80); }, ketik = async (t) => { await p.fill('#tanya', t); await p.click('.isian button'); await p.waitForTimeout(80); };
    await ketik('bikin video ucapan ulang tahun untuk Pak Darma'); await ada(/ke berapa/); await ketik('12'); await ada(/Dari siapa/); await ketik('Keluarga Sari'); await klik('Digambar AI'); await ada(/cerita atau pesan/); await ketik('Bengkel mobil merayakan hari jadinya'); await ada(/seperti apa/); await p.click('#pd-lewati');
    await ada(/tempat atau barang/); await p.waitForSelector('.langkahchat .rupa'); await aset('Lokasi', 'Bengkel Maju Jaya', 'Bengkel mobil luas beratap seng, tiang biru'); await p.click('#pd-lanjut');
    await ada(/Nadanya/); await klik('Hangat'); await ada(/dibacakan narator/); await klik('Teks saja'); await ada(/Gambarnya mau/); await klik('Boneka 3D'); await ada(/Berapa lama/); await klik('15 detik'); await p.waitForSelector('#yasekali:not(:disabled)');
    const ringkas = (await p.innerText('.ringkaschat')).replace(/\s+/g, ' '); ok('ringkasan menyebut bahan, suara, dan lagunya', /Bengkel Maju Jaya/.test(ringkas) && /Suaranya Teks saja/.test(ringkas) && /Musik Ulang tahun/.test(ringkas), ringkas);
    m.naskah = (c) => { c.adegan.forEach((a) => { a.bahan = ['Bengkel Maju Jaya']; }); return c; }; await p.click('#yasekali'); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]?.episode[0]?.sekali?.henti); m.naskah = null;
    q = (await data())[0]; e = q.episode[0]; ok('berhenti dulu di cerita supaya bisa dibaca', e.sekali.henti.kenapa === 'cerita' && e.sunyi === true && !(m.lukis || []).length, JSON.stringify(e.sekali));
    await p.goto(`${U}#/p/${q.id}/${e.id}`); await p.click('#lanjutsekali'); await sampaiJadi(p, /Simpan video|Bagikan/, 90000);
    q = (await data())[0]; e = q.episode[0];
    ok('dari chat: videonya jadi, teks saja, lagu ulang tahun, bahan ikut', e.sunyi === true && e.momen.sunyi === true && e.momen.musik === 'ultah' && q.bahan[0].nama === 'Bengkel Maju Jaya' && !(m.suara || []).length, JSON.stringify({ s: e.sunyi, m: e.momen.musik, n: (m.suara || []).length }));
    await foto('video dari chat');
  }

  // ---------- Memilih "Teks saja" belakangan di tahap Suara ----------
  await bersih('#/momen'); await p.waitForSelector('section.momen'); await p.click('.segmen label:has-text("Digambar AI")'); await p.fill('#mo-untuk', 'Kirana'); await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam();
  q = (await data())[0]; ok('bawaannya tetap dibacakan narator', !q.episode[0].sunyi && !q.episode[0].momen.sunyi);
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), e = l[0].episode[0]; e.setuju = e.karakterOk = e.gambarOk = true; localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await p.waitForSelector('button:has-text("Teks saja, tanpa narator")'); await p.click('button:has-text("Teks saja, tanpa narator")'); await p.waitForTimeout(300);
  q = (await data())[0]; ok('tombol di tahap Suara juga bisa', q.episode[0].sunyi === true && q.episode[0].momen.sunyi === true);

  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join()); await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
