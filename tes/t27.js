// Prewedding "Film realistis": pemeran rekaan, semua adegan video, dan rekaman pasangan sendiri di akhirnya. node tes/t27.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  m.katalog = KATALOG; m.saldo = { total_credits: 5, total_usage: 0 };
  const cek = async (nama) => {
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const v = (e) => e.offsetParent && !e.closest('.nav'), b = document.querySelector('.bilah')?.getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect(); return { u: [...document.querySelectorAll('#layar .utama')].filter(v).map((e) => e.innerText), bilah: !b || (b.bottom <= innerHeight + 1 && b.top >= 0 && (nav.top < 10 || b.bottom <= nav.top + 1) && b.height < innerHeight * 0.45), lebar: document.documentElement.scrollWidth <= innerWidth }; });
    n++; await p.screenshot({ path: `${S}/cek/film-${ukuran}-${String(n).padStart(2, '0')}.png`, fullPage: true });
    ok(`${nama}: ${r.u.join(' | ')}`, r.u.length === 1 && r.bilah && r.lebar);
  };
  const utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 40000 }), data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]);
  const pilihBerkas = async (klik, file) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), klik()]); await f.setFiles(file); };

  // ---------- Isian ----------
  await p.goto(U + '#/prewed'); await p.waitForSelector('.prewed'); await p.fill('#pc0', 'RAHASIACIRI rambut hitam sebahu dengan poni'); // sisa isian kartun tidak boleh terbawa
  await p.click('[name=hasilpw][value=film] + span'); ok('tidak ada foto dan ciri wajah', await p.locator('text=/^Baca/').count() === 0 && await p.locator('#pc0').count() === 0 && await p.locator('#pw-gaya, #pw-gerak').count() === 0);
  while (await p.locator('.zamanpw >> text=Hapus').count()) await p.locator('.zamanpw >> text=Hapus').nth(1).click();
  await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'Raka'); await p.check('#ph0', { force: true }); await utama(); ok('rekaman tanpa persetujuan: diberi tahu', /persetujuan/.test(await p.innerText('.bilah')));
  await p.check('#izin'); await utama(); await p.waitForSelector('.paket'); await p.click('.paket button:has(b:text-is("Hemat"))'); await p.waitForSelector('.paket [aria-pressed=true] b:text-is("Hemat")'); await utama(); await p.waitForSelector('.prewed');
  ok('pilihan tetap setelah login', await p.isChecked('[name=hasilpw][value=film]') && await p.isChecked('#ph0')); await p.waitForSelector('text=/^Pakai /'); await p.waitForFunction(() => /Belum termasuk/.test(document.querySelector('#kirapw').textContent)); await cek('isian, video AI belum dipilih');
  const harga = () => p.evaluate(() => Number(/\$([\d.,]+)/.exec(document.querySelector('#kirapw').textContent)?.[1].replace(',', '.') || 0)), dulu = await harga();
  await p.click('text=/^Pakai /'); await p.waitForFunction((d) => { const t = document.querySelector('#kirapw').textContent, h = Number(/\$([\d.,]+)/.exec(t)?.[1].replace(',', '.') || 0); return !/Belum termasuk/.test(t) && h > d + 0.3; }, dulu); const dgnRekam = await harga(); console.log(await p.innerText('#kirapw'));
  ok('perkiraan: 6 video AI dan 4 rekaman', /6 adegan video AI dan 4 rekaman/.test(await p.innerText('#kirapw')) && Math.abs(dgnRekam - dulu - 0.6) < 0.02);
  await p.click('[name=kinipw][value=rekaan] + span'); await p.waitForFunction((d) => Number(/\$([\d.,]+)/.exec(document.querySelector('#kirapw').textContent)?.[1].replace(',', '.') || 0) > d + 0.35, dgnRekam); ok('semua rekaan: 10 video, lebih mahal, tanpa centang', /10 adegan video AI\./.test(await p.innerText('#kirapw')) && await p.locator('#izin').count() === 0);
  await p.click('[name=kinipw][value=sendiri] + span'); await p.check('#izin'); await cek('isian lengkap');

  // ---------- Naskah dan pemeran ----------
  await utama(); await tunggu('Setujui naskah'); const minta = m.calls.at(-1).t;
  ok('Penulis: pemeran rekaan, berhijab, akhir direkam sendiri', /PEMERAN REKAAN/.test(minta) && /Berhijab/.test(minta) && /DIREKAM SENDIRI/.test(minta) && !/kartun/.test(minta)); ok('ciri dari isian kartun tidak ikut', !/RAHASIACIRI/.test(minta));
  let d = await data(), e = d.episode[0]; ok('sepuluh adegan video, empat terakhir rekaman', d.gaya === 'film' && e.gerak === 'video' && e.cerita.adegan.length === 10 && e.cerita.adegan.map((a) => (a.rekam ? 'r' : 'a')).join('') === 'aaaaaarrrr' && e.cerita.adegan.every((a) => a.vid)); await cek('naskah');
  await utama(); await tunggu('Gambar 2 tokoh'); ok('tidak bisa memasukkan foto pemeran', await p.locator('text=/Masukkan gambar|Ganti dari perangkat/').count() === 0); await utama(); await tunggu('Setujui karakter'); await cek('pemeran');
  ok('pemeran digambar sebagai orang yang tidak ada', m.lukis.length === 2 && m.lukis.every((l) => !(l.js.input_references || []).length && /does not exist/.test(l.js.prompt) && !/artwork|drawn/.test(l.js.prompt)) && await p.locator('text=/Masukkan gambar|Ganti dari perangkat/').count() === 0);

  // ---------- Gambar dan rekaman ----------
  await utama(); await tunggu('Gambar semua'); await cek('gambar belum ada'); m.lukis = []; await utama(); await tunggu('Masukkan rekaman adegan 7'); await cek('giliran rekaman');
  ok('hanya enam yang digambar, semuanya gaya film', m.lukis.length === 6 && m.lukis.every((l) => /cinematic film still/.test(l.js.prompt) && /fictional act/.test(l.js.prompt) && !/drawn/.test(l.js.prompt) && !/dari foto/.test(l.js.prompt))); ok('Pemeriksa Zaman melihat enam', m.cek.filter((y) => y.jenis === 'PEMERIKSA ZAMAN').length === 6);
  ok('daftar rekaman lengkap', await p.locator('.rekampw li').count() === 4 && /Sekar meraih/.test(await p.innerText('.rekampw'))); await p.click('.rekampw >> text=Salin daftarnya'); await p.waitForSelector('.rekampw >> text=Tersalin.');
  const cekDulu = m.cek.length, tanyaDulu = m.calls.length;
  await pilihBerkas(utama, `${D}/fx-rusak.png`); await p.waitForSelector('.galat'); ok('berkas bukan video: ditolak', /MP4/.test(await p.innerText('.galat')) && !(await data()).episode[0].cerita.adegan[6].foto);
  for (const i of [7, 8, 9, 10]) { await tunggu(`Masukkan rekaman adegan ${i}`); await pilihBerkas(utama, `${D}/klip.mp4`); }
  await tunggu('Setujui gambar'); await cek('semua terisi'); d = await data(); ok('rekaman tersimpan dengan potongan gambarnya', d.episode[0].cerita.adegan.slice(6).every((a) => a.foto && a.video?.foto === a.foto && a.video.mulai >= 0));
  ok('rekaman tidak dikirim ke AI', m.cek.length === cekDulu && m.calls.length === tanyaDulu && m.lukis.length === 6);

  // ---------- Video ----------
  await utama(); await tunggu('Jadikan 6 video'); await cek('video'); ok('empat rekaman tampil tanpa tombol berbayar', await p.locator('.klipku article:has-text("rekaman kalian")').count() === 4 && await p.locator('.klipku article:has-text("rekaman kalian") >> text=/\\$|Salin perintah|Periksa video/').count() === 0);
  m.tonton = () => ({ janggal: 'Tangannya terlihat tiga.' }); await utama(); await tunggu('Buat video'); m.tonton = null; ok('kerusakan gambar ditulis di 6 klip', await p.locator('.klipku .temuan >> text=Tangannya terlihat tiga.').count() === 6);
  ok('enam pesanan, semuanya gaya film', m.pesan.length === 6 && m.pesan.every((y) => /live-action/.test(y.js.prompt) && y.js.duration === 5)); ok('Pemeriksa hanya menonton video AI', m.cek.filter((y) => y.jenis === 'PEMERIKSA VIDEO').length === 6);
  const f = await p.evaluate(async () => { const { siapkan, sinkron } = await import('/js/film.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], f = await siapkan(p, e, e.film, e.cerita.adegan.map((a) => a.video)), buka = (t) => { sinkron(f, t, false, () => {}); return f.klip.filter((k) => k.v.src).length; }; return { d: f.durasi, k: f.klip.length, nyata: f.nyata, buka: [buka(0), buka(20), buka(33)] }; });
  ok(`filmnya ${f.d.toFixed(2)} detik, video dibuka bergiliran (${f.buka})`, Math.abs(f.d - 40.35) < .01 && f.nyata && f.k === 10 && f.buka.every((y) => y > 0 && y < 6));
  if (ukuran === '390x844') { await utama(); await p.waitForSelector('.bilah >> text=/Simpan video/', { timeout: 100000 }); await cek('selesai'); const [un] = await Promise.all([p.waitForEvent('download'), p.locator('.bilah >> text=Simpan video').click()]); await un.saveAs(`${S}/cek/film-${ukuran}.mp4`); ok('MP4 jadi', require('fs').statSync(`${S}/cek/film-${ukuran}.mp4`).size > 200000); }

  // ---------- Setelahnya ----------
  await p.goto(U + '#/proyek'); await p.waitForSelector('.folder'); 
  const [cad] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan semua')]); await cad.saveAs(`${S}/cek/film-${ukuran}.zip`); const asal = await data(); await p.evaluate(() => { localStorage.removeItem('jadiin.projects'); }); await p.reload(); await p.waitForTimeout(300);
  await pilihBerkas(() => p.click('text=Pulihkan dari file'), `${S}/cek/film-${ukuran}.zip`); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]').length === 1, null, { timeout: 15000 });
  await p.goto(`${U}#/p/${(await data()).id}`); await p.waitForSelector('.daftar'); ok('halaman proyek menyebut gayanya', /Film realistis/.test(await p.innerText('#layar')));
  const balik = await data(), rapi = (y) => JSON.stringify([y.gaya, y.episode[0].pw, y.episode[0].cerita.karakter, y.episode[0].cerita.adegan.map((a) => [a.babak, a.rekam, a.vid, a.detik, a.video?.mulai || 0, !!a.foto])]); ok('cadangan pulih utuh', rapi(balik) === rapi(asal));
  // Naskah diperbaiki: rekamannya tidak hilang.
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), y = l[0].episode[0]; Object.assign(y, { setuju: false, karakterOk: false, gambarOk: false, videoOk: 0 }); localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.goto(`${U}#/p/${balik.id}/${balik.episode[0].id}`); await p.reload(); await tunggu('Setujui naskah');
  m.zaman = (z) => { z.zaman.forEach((y) => { y.sendiri1 += ' lagi'; y.sendiri1_en += ' Again.'; }); return z; }; await p.fill('#catatan', 'Ganti kejadiannya'); await p.click('text=Minta perbaikan'); await p.click('#yakin-ya'); await p.waitForFunction(() => / lagi$/.test(JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.adegan[0].gambar), null, { timeout: 15000 }); m.zaman = null;
  d = await data(); ok('perbaikan naskah: rekaman tetap, pemeran ikut disebut', d.episode[0].cerita.adegan.slice(6).every((a) => a.rekam && a.video && a.foto) && !d.episode[0].cerita.adegan[0].foto && /Pemeran sekarang/.test(m.calls.at(-1).t));
  // Tanpa Pelukis otomatis: tidak ada jalan memakai foto sendiri.
  await p.evaluate(() => { const t = JSON.parse(localStorage['jadiin.tim']); t.pilih.pelukis = { prov: 'jadiin', id: 'sendiri', nama: 'Gambar sendiri', kat: 0 }; t.sendiriGambar = true; localStorage['jadiin.tim'] = JSON.stringify(t); const l = JSON.parse(localStorage['jadiin.projects']); Object.assign(l[0].episode[0], { setuju: true, karakterOk: true }); localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await tunggu('Pilih Pelukis'); await cek('tanpa Pelukis'); ok('gambar sendiri tidak ditawarkan', await p.locator('text=/Masukkan gambar|Salin perintah|Ganti dari perangkat/').count() === 0);
  await p.goto(`${U}#/prewed/${balik.id}`); await p.waitForSelector('.prewed'); ok('versi baru: tetap film, pemeran sama', await p.locator('[name=hasilpw]').count() === 0 && await p.locator('[name=kinipw]').count() === 2 && /Pemerannya sama/.test(await p.innerText('.pasangan'))); await cek('versi baru');
  await selesai();
})().catch((e) => { console.log('ERR', e.message.slice(0, 900)); process.exit(1); });
