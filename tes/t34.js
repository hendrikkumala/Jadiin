// Alat di tahap Video: gaya teks, lagu sendiri, sampul, dan bentuk layar. node tes/t34.js [lebarxtinggi]
const { siap } = require('./siap.js'), fs = require('fs'), { execFileSync } = require('child_process');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
const wav = (detik, hz = 8000) => { const n = Math.round(detik * hz), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(hz, 24); b.writeUInt32LE(hz * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((i < n / 2 ? 2500 : 9000) * Math.sin(i / hz * Math.PI * 2 * (i < n / 2 ? 330 : 880))), 44 + i * 2); return b; };
(async () => {
  const x = await siap(3, { lipatan: true, viewport: { width, height }, acceptDownloads: true }), { p, ok, selesai, S, U, tab } = x; let n = 0;
  await x.proyek({ prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' }, { suaraOk: true, gerak: 'gambar' }); await x.suara(2); await p.reload(); await p.waitForSelector('.tabvideo');
  const foto = async (nama) => { await p.waitForTimeout(500); n++; await p.screenshot({ path: `${S}/cek/alat-${ukuran}-${n}.png`, fullPage: true }); ok(`${nama}: tidak melebar, satu tombol utama`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length === 1)); };
  const data = async () => (await x.ep()).episode[0], siapTonton = () => p.waitForFunction(() => document.querySelector('.kendali button')?.disabled === false, null, { timeout: 30000 });
  const isiFile = async (tombol, file) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click(tombol)]); await f.setFiles(file); };
  await siapTonton();
  ok('enam alat, masing-masing satu ikon', await p.$$eval('.tabvideo button', (l) => l.map((b) => b.textContent.trim() + b.querySelectorAll('img').length).join()) === 'Teks1,Musik1,Kamera1,Efek1,Sampul1,Layar1');

  // Digeser ke tengah dulu, seperti jari pengguna, supaya tidak tertutup bilah bawah.
  const centang = async (y) => { const b = p.locator(y); await b.evaluate((e) => e.closest('label').scrollIntoView({ block: 'center' })); await b.check({ force: true }); };

  // ---------- Gaya teks ----------
  await tab('Teks'); ok('enam gaya tulisan, bawaannya Tebal', await p.$$eval('.kisiefek button', (l) => l.length) === 6 && await p.innerText('.kisiefek [aria-pressed=true]') === 'Tebal');
  await p.click('.kisiefek button:has-text("Karaoke")'); await centang('[name=warnateks][value=hijau]'); let e = await data(); ok('gaya dan warnanya tersimpan', e.film.gayaTeks === 'karaoke' && e.film.warnaTeks === 'hijau');
  await foto('teks');
  const g = await p.evaluate(async () => {
    const F = await import('/js/film.js'), T = await import('/js/gayateks.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], y = q.episode[0], f = await F.siapkan(q, y, y.film), k = document.createElement('canvas'), out = {}; k.width = 270; k.height = 480; const c = k.getContext('2d', { willReadFrequently: true });
    const satu = (gaya, warna, t) => { f.atur = { ...y.film, judul: false, gayaTeks: gaya, warnaTeks: warna }; F.lukis(c, f, t, 270, 480); return c.getImageData(0, 0, 270, 480).data; }, beda = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s; };
    f.atur = { ...y.film, judul: false, teks: false }; const b = f.babak[1], kata = b.kata || [], t = b.ucap + 0.5; F.lukis(c, f, t, 270, 480); const polos = c.getImageData(0, 0, 270, 480).data;
    for (const [v] of T.GAYA_TEKS) { const a = satu(v, 'kuning', t); out[v] = { tampak: beda(a, polos) > 5000, sama: beda(a, satu(v, 'kuning', t)) === 0, menyala: Math.max(...[0.3, 0.6, 0.9].map((d) => beda(a, satu(v, 'kuning', t + d)))) > 500, warna: [0, 0.3, 0.6, 0.9].some((d) => beda(satu(v, 'kuning', t + d), satu(v, 'biru', t + d)) > 0) }; }
    const l = T.GAYA_TEKS.map(([v]) => satu(v, 'kuning', t)); let kembar = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (beda(l[i], l[j]) < 2000) kembar++; F.buang(f); return { out, kembar, kata: kata.length };
  });
  ok(`tiap gaya tampak, menyala mengikuti suara, dan beda warnanya ${JSON.stringify(g.out)}`, Object.values(g.out).every((v) => v.tampak && v.sama && v.menyala && v.warna)); ok('tidak ada dua gaya yang sama', g.kembar === 0);

  // ---------- Lagu sendiri ----------
  await tab('Musik'); const berkasAwal = await x.isi(); await p.selectOption('#musik', 'sendiri'); ok('dijelaskan soal izin lagu', /beli izinnya/.test(await p.innerText('.panelvideo')) && (await data()).film.musik !== 'sendiri');
  await isiFile('text=Pilih file lagu', { name: 'catatan.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('bukan lagu') }); await p.waitForFunction(() => /tidak bisa dibaca/.test(document.querySelector('.panelvideo .salah')?.textContent)); ok('file yang bukan lagu ditolak', await x.isi() === berkasAwal);
  await isiFile('text=Pilih file lagu', { name: 'Janji Kita <b>.wav', mimeType: 'audio/wav', buffer: wav(30) }); await p.waitForSelector('.lagu'); e = await data(); ok('lagunya masuk, gelombangnya terbaca', e.film.musik === 'sendiri' && e.film.lagu.nama === 'Janji Kita <b>' && e.film.lagu.detik === 30 && e.film.lagu.bentuk.length === 120 && e.film.lagu.bentuk[10] < e.film.lagu.bentuk[110] && await x.isi() === berkasAwal + 1);
  await p.locator('#mulailagu').fill('20'); await p.locator('#mulailagu').dispatchEvent('change'); ok('awal lagunya bisa dipilih', (await data()).film.lagu.mulai === 20 && await p.textContent('.lagu output') === '0:20'); await p.locator('[name=kerasmusik][value="3"]').check({ force: true }); await foto('lagu sendiri');
  const nada = await p.evaluate(async () => { // bagian yang dipilih benar-benar yang terdengar: nada 880 Hz, bukan 330 Hz
    const F = await import('/js/film.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], y = q.episode[0], ukur = async (mulai) => { y.film.lagu.mulai = mulai; const f = await F.siapkan(q, y, y.film); await F.pasangEfek(f); const b = f.suara, d = b.getChannelData(0), a = Math.floor(0.4 * b.sampleRate), z = f.babak.at(-1).mulai + f.babak.at(-1).lama; const kuat = (hz) => { let c = 0, s = 0; const n = Math.floor(0.12 * b.sampleRate), o = Math.floor((z - 0.3) * b.sampleRate); for (let i = 0; i < n; i++) { const w = 2 * Math.PI * hz * i / b.sampleRate; c += d[o + i] * Math.cos(w); s += d[o + i] * Math.sin(w); } return Math.hypot(c, s) / n; }; F.buang(f); return kuat(880) > kuat(330) * 3 ? 880 : kuat(330) > kuat(880) * 3 ? 330 : 0; };
    return [await ukur(20), await ukur(0)];
  }); ok(`musiknya mulai dari bagian yang dipilih ${nada}`, nada.join() === '880,330');

  // ---------- Sampul ----------
  await tab('Sampul'); await p.fill('#judulsampul', 'Oyen Nekat'); await centang('[name=gayasampul][value=poster]'); await centang('[name=letaksampul][value=atas]'); await p.locator('.stripefek button').nth(1).click(); e = await data(); ok('pilihan sampul tersimpan', e.sampul.teks === 'Oyen Nekat' && e.sampul.gaya === 'poster' && e.sampul.letak === 'atas' && e.sampul.adegan === 1);
  await foto('sampul'); const [u] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan sampul')]), fs1 = `${S}/cek/alat-${ukuran}-sampul.jpg`; await u.saveAs(fs1); const uk = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height', '-of', 'csv=p=0', fs1]).toString().trim();
  ok(`filenya JPG 1080 × 1920 ${uk}`, uk === 'mjpeg,1080,1920' && /^sampul-.*\.jpg$/.test(u.suggestedFilename()));
  await p.locator('.panelvideo .saklar input').check({ force: true }); ok('sampul bisa ditaruh di akhir video', (await data()).sampul.kilas === true);

  // ---------- Layar mendatar dan file akhir ----------
  await tab('Layar'); await p.click('.bentukv .datar'); await p.waitForFunction(() => { const k = document.querySelector('.tonton canvas'); return k.width > k.height; }); ok('pratinjaunya ikut mendatar', (await data()).film.bentuk === 'datar'); await siapTonton(); await foto('mendatar');
  await p.click('.bilah .utama'); await p.waitForSelector('text=Videomu jadi', { timeout: 120000 });
  const [jadi] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan video')]), fv = `${S}/cek/alat-${ukuran}.mp4`; await jadi.saveAs(fv); const [gb, sr] = ['v', 'a'].map((j) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', j, '-show_entries', `stream=${j === 'v' ? 'width,height,' : ''}duration`, '-of', 'csv=p=0', fv]).toString().trim().split(',').map(Number)), v = { w: gb[0], h: gb[1], detik: gb[2], suara: sr[0], nama: jadi.suggestedFilename() };
  ok(`videonya mendatar dan bersuara ${JSON.stringify(v)}`, v.w > v.h && Math.abs(v.w / v.h - 16 / 9) < 0.01 && v.detik > 6 && v.suara > 6 && /-mendatar\.mp4$/.test(v.nama));
  await tab('Teks'); await p.click('.kisiefek button:has-text("Satu kata")'); ok('ganti gaya: diminta membuat ulang', /Buat ulang video/.test(await p.innerText('.bilah')));

  // ---------- Cadangan, episode berikutnya, dan pembersihan lagu ----------
  const c = await p.evaluate(async () => { const { buatCadangan, pulihkan } = await import('/js/cadangan.js'), l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].film.warnaTeks = 'jahat'; const [q] = await pulihkan(new File([(await buatCadangan(l)).blob], 'x.zip')), { hapusFoto } = await import('/js/foto.js'), { hapus } = await import('/js/simpan.js'), h = q.episode[0]; const lagu = await (await import('/js/foto.js')).ambilFoto(h.film.lagu.id); hapus(q.id); await hapusFoto([h.film.lagu.id]); return { film: h.film, sampul: h.sampul, lagu: lagu?.size }; });
  ok(`cadangan membawa semuanya ${JSON.stringify(c.sampul)}`, c.film.gayaTeks === 'satu' && !c.film.warnaTeks && c.film.bentuk === 'datar' && c.film.kerasMusik === 3 && c.film.lagu.mulai === 20 && c.lagu > 4e5 && c.sampul.kilas === true && c.sampul.teks === 'Oyen Nekat');
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']).slice(0, 1), y = JSON.parse(JSON.stringify(l[0].episode[0])); y.id = 'e2'; delete y.film; delete y.sampul; y.videoOk = 0; y.cerita.judul = 'Kedua'; y.cerita.adegan.forEach((a) => { a.foto += ''; }); l[0].episode.push(y); localStorage['jadiin.projects'] = JSON.stringify(l); });
  await p.goto(U); await p.goto(`${U}#/p/px/e2`); await p.reload(); await p.waitForSelector('.tabvideo'); await tab('Teks'); await p.locator('.panelvideo .saklar').first().click(); const f2 = (await x.ep()).episode[1]; ok('episode berikutnya ikut gaya yang sama, judul sampulnya sendiri', f2.film.gayaTeks === 'satu' && f2.film.lagu.id === e.film.lagu.id && f2.film.bentuk === 'datar' && f2.sampul.gaya === 'poster' && f2.sampul.teks === undefined);
  const adaLagu = () => p.evaluate(async (id) => !!await (await import('/js/foto.js')).ambilFoto(id), e.film.lagu.id), buangEp = async (no) => { await p.goto(`${U}#/p/px`); await p.waitForSelector('.daftar .proyek'); await p.locator('.daftar .proyek button').nth(no).click(); await p.click('#yakin-ya'); await p.waitForTimeout(400); };
  await buangEp(0); ok('lagunya tetap ada selama masih dipakai', await adaLagu()); await buangEp(0); ok('dan dihapus setelah tidak dipakai lagi', !await adaLagu());
  await selesai();
})().catch((e) => { console.log('FAIL', e.stack.slice(0, 700)); process.exit(1); });
