// Prewedding "Aksi romantis": naskah laga, narator (atau teks saja), efek, dan filmnya. node tes/t28.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  m.katalog = KATALOG; m.saldo = { total_credits: 5, total_usage: 0 };
  const cek = async (nama) => {
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const v = (e) => e.offsetParent && !e.closest('.nav'), b = document.querySelector('.bilah')?.getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect(); return { u: [...document.querySelectorAll('#layar .utama')].filter(v).map((e) => e.innerText), bilah: !b || (b.bottom <= innerHeight + 1 && b.top >= 0 && (nav.top < 10 || b.bottom <= nav.top + 1) && b.height < innerHeight * 0.45), lebar: document.documentElement.scrollWidth <= innerWidth }; });
    n++; await p.screenshot({ path: `${S}/cek/aksi-${ukuran}-${String(n).padStart(2, '0')}.png`, fullPage: true });
    ok(`${nama}: ${r.u.join(' | ')}`, r.u.length === 1 && r.bilah && r.lebar);
  };
  const utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 40000 }), data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]);
  const pilihBerkas = async (klik, file) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), klik()]); await f.setFiles(file); };
  const film = (f) => p.evaluate(`(async () => { const { siapkan, sinkron, lukis } = await import('/js/film.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], f = await siapkan(p, e, e.film, e.cerita.adegan.map((a) => a.video || null)); return (${f})(f, e, { sinkron, lukis }); })()`);

  // ---------- Isian ----------
  await p.goto(U + '#/prewed'); await p.waitForSelector('.prewed');
  await p.click('[name=templatpw][value=aksi] + span'); ok('empat kehidupan laga, tanpa foto dan suasana', await p.locator('.zamanpw li').count() === 4 && await p.inputValue('#zt1') === 'Jepang' && await p.locator('#pw-suasana, #pc0, #pw-gaya').count() === 0 && await p.isChecked('[name=kinipw][value=rekaan]'));
  await p.click('[name=templatpw][value=zaman] + span'); ok('kembali ke kartun: contohnya ikut kembali', await p.locator('.zamanpw li').count() === 5 && await p.locator('#pw-suasana').count() === 1);
  await p.click('[name=templatpw][value=aksi] + span'); await p.locator('.zamanpw >> text=Hapus').nth(1).click(); await p.selectOption('#pw-benda', 'selendang'); ok('baju pengantin bisa dipilih, awalnya gaun putih', await p.inputValue('#pw-gaun') === 'putih'); await p.selectOption('#pw-gaun', 'tionghoa'); await p.click('[name=kinipw][value=sendiri] + span'); ok('rekaman sendiri: pilihan bajunya hilang', await p.locator('#pw-gaun').count() === 0); await p.click('[name=kinipw][value=rekaan] + span'); ok('pilihannya diingat', await p.inputValue('#pw-gaun') === 'tionghoa');
  await p.fill('#pn0', 'Raka'); await p.selectOption('#pj0', 'l'); await p.fill('#pn1', 'Sekar'); await p.selectOption('#pj1', 'p'); await cek('isian');
  await utama(); await p.waitForSelector('.paket'); await p.click('.paket button:has(b:text-is("Bagus"))'); await p.waitForSelector('.paket [aria-pressed=true] b:text-is("Bagus")'); await utama(); await p.waitForSelector('.prewed');
  await p.waitForFunction(() => /\$/.test(document.querySelector('#kirapw').textContent)); console.log(await p.innerText('#kirapw')); ok('perkiraan: 12 video AI, lama sesuai', /Videonya 5\d detik, dari 12 adegan video AI\./.test(await p.innerText('#kirapw')));

  // ---------- Naskah ----------
  m.alur = (y, t) => { if (!/belum pas/.test(t)) y.zaman[1].temu.narasi = 'Aku tahu 900 tahun itu lama, tapi aku tetap menunggu dia di tempat yang sama setiap malam sampai pagi datang.'; };
  m.zaman = (y, t) => { if (!/belum lengkap/.test(t)) y.zaman[1].baju2_en = 'dark armor number 2, loose trousers'; };
  await utama(); await tunggu('Ceritanya oke'); m.zaman = m.alur = null; const semua = m.calls.map((c) => c.t), alur = semua.filter((t) => /PENULIS ALUR/.test(t)), tanya = semua.filter((t) => /PENULIS PREWEDDING/.test(t));
  ok('alur dulu: benda pengikat, orang pertama, jarak waktu', /Selendang emas/.test(alur[0]) && /Raka bercerita sebagai "aku"/.test(alur[0]) && /JARAK WAKTU: sekitar sembilan ratus tahun/.test(alur[0]) && !/direkam sendiri/.test(alur[0]));
  ok('lalu gambarnya mengikuti alur, orang rekaan, baju pengantin pilihan', /Selendang emas/.test(tanya[0]) && /PEMERAN REKAAN/.test(tanya[0]) && /temu: Sekar beraksi temu 1 \(narator: "Tapi di tengah duel/.test(tanya[0]) && /orang 1 = a dark red Chinese wedding tunic.*orang 2 = a modest red Chinese wedding jacket/.test(tanya[0]) && !/DIREKAM SENDIRI/.test(tanya[0]));
  ok('kalimat terlalu panjang dan berangka: alurnya diperbaiki sekali', alur.length === 2 && /lebih dari 14 kata/.test(alur[1]) && /angka di kalimat narator/.test(alur[1]));
  ok('alas kaki lupa disebut: gambarnya saja yang diperbaiki', tanya.length === 2 && /alas kaki belum disebut di baju2_en/.test(tanya[1]) && !/lebih dari 14 kata/.test(tanya[1]));
  let d = await data(), e = d.episode[0], a = e.cerita.adegan;
  ok('dua belas adegan, pembuka jadi kalimat pertama', d.gaya === 'film' && e.pw.aksi && a.map((y) => y.babak).join() === 'dia1,dia2,temu,dekat,dia1,dia2,temu,dekat,dia1,dia2,temu,nikah' && /^Kamu percaya.*\? Kami dilatih/.test(a[0].narasi) && a[2].aksi.kuat && a[2].aksi.tekan === 'jatuh cinta' && !a[1].narasi);
  ok('ada tahap Suara', await p.locator('.langkah, nav, ol').locator('text=Suara').count() > 0 && /Kalimat narator/.test(await p.innerText('.periksa'))); await cek('naskah');

  // ---------- Pemeran dan gambar ----------
  await utama(); await tunggu('Gambar 2 tokoh'); await utama(); await tunggu('Karakternya oke'); await utama(); await tunggu('Gambar semua'); m.lukis = []; await utama(); await tunggu('Gambarnya oke'); await cek('gambar');
  const dekat = m.lukis.filter((l) => /dekat number/.test(l.js.prompt)); ok('gambar bergaya laga, sopan, tanpa darah', m.lukis.length === 12 && m.lukis.every((l) => /epic historical romance feature film/.test(l.js.prompt) && /key light from the side or from behind/.test(l.js.prompt) && /No blood/.test(l.js.prompt) && /opaque and modest/.test(l.js.prompt) && /fictional act/.test(l.js.prompt)));
  ok('adegan berdua lain mencontoh baju dari pertemuannya', dekat.length === 2 && dekat.every((l) => l.js.input_references.length === 3 && /Reference image 3 is another moment/.test(l.js.prompt)));

  // ---------- Suara ----------
  m.suara = []; await utama(); await tunggu('Buat semua suara'); await cek('suara belum ada'); await utama(); await tunggu('Suaranya oke'); await cek('suara jadi');
  d = await data(); a = d.episode[0].cerita.adegan; ok('sembilan kalimat dibacakan, adegan kosong dilewati', m.suara.length === 9 && a.filter((y) => y.suara).length === 9 && !a[1].suara && /laki-laki/.test(d.narator.arah)); ok('lama adegan 1 tidak menghitung kalimat pembuka', await p.evaluate(async () => { const { lamaBabak } = await import('/js/filmaksi.js'), a = JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.adegan[0]; a.suara.detik = 7.5; const l = lamaBabak(a); return l >= 3.4 && l < 5; })); ok('Dengarkan semua bisa dipakai', await p.locator('text=Dengarkan semua').count() === 1);

  // ---------- Video ----------
  await utama(); await tunggu('Jadikan 12 video'); await cek('video'); m.pesan = []; await utama(); await tunggu('Buat video');
  ok('klip laga dengan bunyi asli', m.pesan.length === 12 && m.pesan.every((y) => /historical action romance film/.test(y.js.prompt) && /Sound: only realistic sound effects: sword clang/.test(y.js.prompt) && y.js.generate_audio === true && y.js.duration === 5)); await p.click('.tabvideo button:has-text("Musik")'); ok('musik Romantis', await p.inputValue('#musik') === 'romantis');
  const f = await film(`async (f, e, { sinkron, lukis }) => {
    const buka = []; for (let t = 0; t < f.durasi; t += 2) { sinkron(f, t, false, () => {}); buka.push(f.klip.filter((k) => k && k.v.src).length); }
    const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = 540; k.height = 960;
    const galat = []; for (let t = 0; t < f.durasi; t += 0.23) try { lukis(c, f, t, 540, 960); } catch (x) { galat.push(String(x)); }
    const s = f.suara.getChannelData(0); let puncak = 0; for (const v of s) puncak = Math.max(puncak, Math.abs(v));
    return { d: f.durasi, b: f.babak.map((b) => [b.mulai, b.lama, b.ucap, b.bicara]), kilat: f.kilat.map((x) => [x.i, x.mulai, x.lama]), hentak: f.hentak.length, sapu: f.sapuan, buka: Math.max(...buka), galat, puncak, urut: f.babak.every((b, i) => !i || Math.abs(b.mulai - f.babak[i - 1].mulai - f.babak[i - 1].lama) < 1e-6) };
  }`);
  ok('semua bingkai bisa dilukis', !f.galat.length); ok(`video dibuka bergiliran (paling banyak ${f.buka})`, f.buka > 0 && f.buka <= 7);
  ok('pembuka berkelebat, pernikahan tidak dibocorkan', f.kilat.length === 6 && f.kilat[0][1] === 0 && f.kilat.every(([i]) => i > 1 && i < 11) && Math.abs(f.kilat[5][1] + f.kilat[5][2] - f.b[0][0]) < 0.01);
  ok('adegan mengikuti suaranya, tidak ada yang terpotong', f.urut && f.b.every(([t, l, u, b], i) => !b || u + b <= t + l + 0.01 && (i === 0 || u >= t))); ok('kain menyapu di tiap pergantian dan penutup', f.sapu.length === 5 && f.hentak >= 6); ok('suaranya tidak pecah', f.puncak > 0.2 && f.puncak < 0.9);

  // ---------- Setelahnya ----------
  await p.goto(U + '#/proyek'); await p.waitForSelector('.folder');
  const [cad] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan semua')]); await cad.saveAs(`${S}/cek/aksi-${ukuran}.zip`); const asal = await data(); await p.evaluate(() => { localStorage.removeItem('jadiin.projects'); }); await p.reload(); await p.waitForTimeout(300);
  await pilihBerkas(() => p.click('text=Pulihkan dari file'), `${S}/cek/aksi-${ukuran}.zip`); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]').length === 1, null, { timeout: 15000 });
  const balik = await data(), rapi = (y) => JSON.stringify([y.narator.arah, y.episode[0].pw, y.episode[0].cerita.zaman, y.episode[0].cerita.adegan.map((z) => [z.babak, z.detik, z.aksi, z.narasi, !!z.foto, !!z.video, !!z.suara])]); ok('cadangan pulih utuh', rapi(balik) === rapi(asal));
  await p.goto(`${U}#/p/${balik.id}`); await p.waitForSelector('.daftar'); ok('halaman proyek menyebut gayanya', /Aksi romantis/.test(await p.innerText('#layar')));
  await p.goto(`${U}#/prewed/${balik.id}`); await p.waitForSelector('.prewed'); ok('versi baru tetap aksi, bendanya diingat', await p.locator('#pw-benda').count() === 1 && await p.inputValue('#pw-benda') === 'selendang' && await p.locator('[name=hasilpw]').count() === 0);

  // ---------- Tanpa narator ----------
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), e = l[0].episode[0]; e.suaraOk = false; e.videoOk = 0; e.cerita.adegan.forEach((a) => { delete a.suara; }); localStorage['jadiin.projects'] = JSON.stringify(l); });
  await p.goto(`${U}#/p/${balik.id}/${balik.episode[0].id}`); await p.reload(); await tunggu('Buat semua suara'); const dulu = m.suara.length; await p.click('.bilah >> text=Teks saja, tanpa narator'); await tunggu('Buat video');
  const g = await film('async (f, e) => ({ d: f.durasi, sunyi: e.sunyi, kata: f.babak.map((b) => b.kata.length) })'); ok(`teks saja: tetap jadi film (${g.d.toFixed(1)} detik)`, g.sunyi && g.kata[0] > 5 && !g.kata[1] && m.suara.length === dulu); await cek('teks saja');
  // Filmnya dipendekkan dulu supaya tesnya cepat; semua efeknya tetap ikut.
  if (ukuran === '390x844') { await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].cerita.adegan.forEach((a, i) => { a.detik = 1; a.narasi = i ? '' : 'Kamu percaya? Aku menunggu.'; }); localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await tunggu('Buat video'); await utama(); await p.waitForSelector('.bilah >> text=/Simpan video/', { timeout: 100000 }); await cek('selesai'); const [un] = await Promise.all([p.waitForEvent('download'), p.locator('.bilah >> text=Simpan video').click()]); await un.saveAs(`${S}/cek/aksi-${ukuran}.mp4`); ok('MP4 jadi', require('fs').statSync(`${S}/cek/aksi-${ukuran}.mp4`).size > 200000); }
  await selesai();
})().catch((e) => { console.log('ERR', e.message.slice(0, 900)); process.exit(1); });
