// Gerak kamera: dipilih otomatis dari cerita, diatur per adegan, masuk ke perintah video AI, dan tampil di gambar bergerak. node tes/t38.js [lebarxtinggi]
const { siap } = require('./siap.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await siap(5, { lipatan: true, viewport: { width, height } }), { p, m, ok, selesai, S } = x; let n = 0;
  m.katalog = require('./mock.js').KATALOG;
  await p.addInitScript(() => { const s = window.setTimeout; window.setTimeout = (f, ms, ...a) => s(f, ms === 5000 ? 80 : ms, ...a); });
  await x.proyek({ prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' }, { suaraOk: true, gerak: 'gambar' });
  const foto = async (nama) => { await p.waitForTimeout(400); n++; await p.screenshot({ path: `${S}/cek/kamera-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => ({ lebar: document.documentElement.scrollWidth <= innerWidth, utama: [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length, tab: [...document.querySelectorAll('.tabvideo button')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.innerText) })); ok(`${nama}: tidak melebar, satu tombol utama, tab terbaca ${JSON.stringify(r)}`, r.lebar && r.utama === 1 && !r.tab.length); };
  const ep = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'])[0].episode[0]);

  // ---------- Aturan otomatis ----------
  const r = await p.evaluate(async () => {
    const K = await import('/js/kamera.js'), a = (jenis, l, e = {}, p = {}) => K.kameraSemua({ jenis, ...p }, { ...e, cerita: { adegan: l.map((x) => ({ siapa: ['A'], ...(typeof x === 'string' ? { narasi: x } : x) })) } }).join();
    return {
      tiap: ['Mereka bertarung di atap.', 'Raka berlari mengejar bus.', 'Raka kaget melihat tagihannya.', 'Ia mengendap di lorong.', 'Ia berdiri gagah di puncak bukit.', 'Nenek memeluk cucunya.'].map((t) => a('anak', [t])).join(),
      inggris: ['He fights the robot', 'She sprints after the bus', 'Eyes wide, jaw drops', 'He sneaks past the guard', 'He stands proudly', 'She hugs her dog'].map((t) => a('anak', [{ narasi: 'x', aksi_en: t }])).join(),
      mirip: a('anak', ['Air keran running water terus.', 'Pelarinya libur, dia tidur.', 'Kagetnya sudah hilang kemarin', 'Ia menghadapi ujian.', 'Mie goreng itu habis.']),
      ramai: a('aksi', ['Ia berlari.', 'Musuhnya mengejar!', 'Ia kaget.', 'Mereka bertarung.', 'Selesai.']), horor: a('horor', ['Sepi.', 'Sunyi.', 'Gelap.', 'Pagi.']), aksi: a('aksi', ['Satu.', 'Dua.', 'Tiga.', 'Empat.']), kosong: a('aksi', [{ narasi: 'Mobil itu melesat.', siapa: [] }, 'x', 'x', 'x']),
      bicara: a('anak', [{ narasi: 'Ia berlari.', cara: 'bicara' }], { gerak: 'semi' }), bicaraGambar: a('anak', [{ narasi: 'Ia berlari.', cara: 'bicara' }], { gerak: 'gambar' }),
      tenang: [a('aksi', ['Ia berlari.'], { iklan: {} }), a('aksi', ['Ia berlari.'], { pw: {} }), a('aksi', ['Ia berlari.'], {}, { album: true }), a('aksi', ['Ia berlari.'], {}, { wajah: { a: ['f'] } }), a('aksi', ['Ia berlari.'], { film: { musik: 'x' } })].join(''),
      sah: [K.sahKamera('ngawur'), K.sahKamera('putar'), K.sahKamera(undefined), K.sahKamera('toString')].join(),
    };
  });
  ok('tiap suasana dapat geraknya', r.tiap === 'putar,kejar,dekat,goyang,naik,pelan' && r.inggris === r.tiap, r.tiap + ' | ' + r.inggris); ok('kata yang mirip tidak salah dibaca', r.mirip === ',,,,', r.mirip);
  ok('gerak yang ramai tidak dua kali berturut-turut', r.ramai === 'kejar,,dekat,,naik', r.ramai); ok('horor goyang berselang', r.horor === 'goyang,,goyang,', r.horor); ok('aksi: puncaknya memutar, penutupnya naik', r.aksi === ',,putar,naik', r.aksi); ok('tanpa tokoh: tidak mengejar siapa pun', r.kosong.startsWith(','), r.kosong);
  ok('adegan bicara tetap tenang, kecuali jadi gambar bergerak', r.bicara === '' && r.bicaraGambar === 'kejar'); ok('iklan, prewedding, album, wajah asli, dan episode lama tetap tenang', r.tenang === '', r.tenang); ok('pilihan ngawur dibuang', r.sah === ',putar,,', r.sah);

  // ---------- Perintah untuk video AI dan Pelukis ----------
  const t = await p.evaluate(async () => {
    const G = await import('/js/gerak.js'), L = await import('/js/pelukis.js'), buat = (kamera, narasi = 'Ia duduk. Lalu ia kaget sekali.') => { const a = { narasi, siapa: ['Oyen'], aksi_en: 'x', latar_en: 'roof', kamera, vid: true, suara: { detik: 5, teks: 'x' }, rencana: { awal: 'He sits.', gerak: ['He sits.', 'He gasps, eyes wide.'], teks: narasi } }; return [{ gaya: 'kartun', jenis: 'anak', gerak: 'semi' }, { gerak: 'semi', film: { kamera: 'sendiri' }, cerita: { karakter: [{ nama: 'Oyen', ciri_en: 'cat' }], adegan: [a] } }, a]; };
    return { ...Object.fromEntries(['', 'putar', 'kejar', 'dekat', 'naik', 'goyang', 'pelan'].map((k) => [k || 'tenang', G.perintahVideo(...buat(k), 5)])), lukisPutar: L.perintahAdegan(...buat('putar')), lukisNaik: L.perintahAdegan(...buat('naik')) };
  });
  ok('tenang: perintahnya sama seperti dulu', /Slow gentle camera, no cuts\. Nobody talks/.test(t.tenang) && !/Camera:/.test(t.tenang)); ok('tiap gerak punya kalimat kameranya sendiri', ['putar', 'kejar', 'dekat', 'naik', 'goyang', 'pelan'].every((k) => (t[k].match(/^Camera: /gm) || []).length === 1 && !/Slow gentle camera/.test(t[k]) && /art style\. No cuts\. Nobody/.test(t[k]) && /Keep every character exactly the same/.test(t[k])));
  ok('memutar hanya seperempat lingkaran', /quarter circle/.test(t.putar) && /Never a full circle/.test(t.putar)); const saat = /still for the first ([\d.]+) seconds/.exec(t.dekat)?.[1], mulai = /From ([\d.]+) to [\d.]+ seconds: He gasps/.exec(t.dekat)?.[1]; ok(`mendekat tepat saat tokohnya kaget (${saat}, ${mulai})`, Number(saat) > 1 && saat === mulai);
  ok('adegan yang memutar digambar tanpa papan tulisan', /without signs, billboards/.test(t.lukisPutar) && !/without signs/.test(t.lukisNaik));

  // ---------- Gambar bergerak ----------
  const g = await p.evaluate(async () => {
    const K = await import('/js/kamera.js'), B = await import('/js/bentuk.js'), out = {}, asal = document.createElement('canvas'); asal.width = 270; asal.height = 480; const q = asal.getContext('2d'); for (let i = 0; i < 12; i++) for (let j = 0; j < 20; j++) { q.fillStyle = `rgb(${60 + i * 15},${60 + j * 9},${(i + j) % 2 ? 90 : 200})`; q.fillRect(i * 22.5, j * 24, 23, 25); }
    const datar = document.createElement('canvas'); datar.width = 480; datar.height = 270; datar.getContext('2d').drawImage(asal, 0, 0, 480, 270);
    for (const id of ['putar', 'kejar', 'dekat', 'naik', 'goyang', 'pelan']) for (const [W, H, s] of [[270, 480, asal], [480, 270, datar]]) {
      const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d', { willReadFrequently: true }), b = { mulai: 0, lama: 4, ganti: null }, bingkai = (d, kepala) => { const m = K.kameraGambar(id, b, d, kepala); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); K.denganKamera(c, m, W, H, () => B.pasangGambar(c, s, W, H, m)); return c.getImageData(0, 0, W, H).data; };
      let hitam = 0, geser = 0, lalu = null, sama = true;
      for (const kepala of [null, [0.02, 0.2], [0.7, 0.98]]) for (let d = 0; d <= 4.4; d += 0.1) { const x = bingkai(d, kepala); for (let i = 0; i < W; i++) for (const y of [0, H - 1]) { const o = (y * W + i) * 4; if (x[o] < 45) hitam++; } for (let y = 0; y < H; y++) for (const i of [0, W - 1]) { const o = (y * W + i) * 4; if (x[o] < 45) hitam++; } if (lalu) { let n = 0; for (let i = 0; i < x.length; i += 404) n += Math.abs(x[i] - lalu[i]); geser = Math.max(geser, n); } lalu = x; }
      const a = bingkai(1.3), z = bingkai(1.3); for (let i = 0; i < a.length; i += 40) if (a[i] !== z[i]) sama = false;
      out[`${id} ${W}`] = { hitam, geser, sama, rapi: c.getTransform().isIdentity };
    }
    const d = (t) => K.kameraGambar('dekat', { mulai: 0, lama: 4, ganti: 2 }, t).z; return { out, dekat: [d(1.9), d(2.3), d(3.5)] };
  });
  const buruk = (f) => Object.entries(g.out).filter(([, v]) => !f(v)).map(([k, v]) => `${k} ${JSON.stringify(v)}`).join(' '); ok(`tepi layar tidak pernah kosong ${buruk((v) => !v.hitam)}`, !buruk((v) => !v.hitam)); ok('semua geraknya terlihat, selalu sama, dan rapi', !buruk((v) => v.geser > 300 && v.sama && v.rapi), buruk((v) => v.geser > 300 && v.sama && v.rapi)); ok(`mendekat cepat: tiba-tiba, bersamaan dengan efeknya ${g.dekat.map((v) => v.toFixed(2))}`, g.dekat[0] < 1.1 && g.dekat[1] > 1.4 && g.dekat[2] > 1.4);

  // ---------- Tab Kamera ----------
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), a = l[0].episode[0].cerita.adegan; a[0].narasi = 'Oyen kaget melihat sungai itu!'; a[1].narasi = 'Kura tertawa 7 kali, lucu sekali.'; a[3].narasi = 'Oyen berlari pulang.'; localStorage['jadiin.projects'] = JSON.stringify(l); }); await x.suara(2); await p.reload(); await p.waitForSelector('.tahap'); await x.tab('Kamera'); await p.waitForSelector('.isiefek');
  await p.waitForFunction(() => !document.querySelector('.kendali button')?.disabled, null, { timeout: 20000 });
  ok('episode baru: otomatis', await p.isChecked('[name=kamera][value=otomatis]')); const l = await p.locator('.daftarefek button').allInnerTexts(); ok(`daftarnya bisa dibaca: ${l.join(' | ')}`, l.length === 2 && /Adegan 1.*Mendekat cepat/s.test(l[0]) && /Adegan 4.*Mengejar/s.test(l[1])); await foto('otomatis');
  const kanvas = () => p.evaluate(() => { const k = document.querySelector('.tonton canvas'), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let s = 0; for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) >>> 0; return s; });
  await p.click('.daftarefek button:has-text("Adegan 4")'); await p.waitForFunction(() => document.querySelector('.kendali .jeda')); ok('diketuk: adegannya diputar', true); await p.waitForFunction(() => !document.querySelector('.kendali .jeda'), null, { timeout: 9000 });
  await p.click('[name=kamera][value=sendiri] + span'); await p.waitForSelector('.kisiefek canvas'); let d = await ep(); ok('atur sendiri mulai dari pilihan otomatis', d.film.kamera === 'sendiri' && d.cerita.adegan.map((a) => a.kamera || '').join() === 'dekat,,,kejar,' && await p.isChecked('[name=kamera][value=sendiri]'), d.cerita.adegan.map((a) => a.kamera).join());
  await p.locator('.stripefek button').nth(1).click(); await p.waitForTimeout(400); const tenang = await kanvas(); ok('adegan 2 tenang', await p.locator('.kisiefek [aria-pressed=true]').innerText() === 'Tenang' && await p.locator('.kisiefek button').count() === 7);
  await p.click('.kisiefek button:has-text("Memutari tokoh")'); await p.waitForTimeout(700); d = await ep(); ok('geraknya tersimpan dan pratinjaunya berubah', d.cerita.adegan[1].kamera === 'putar' && await kanvas() !== tenang && /Memutari/.test(await p.locator('.stripefek button').nth(1).innerText()) && /Seperempat putaran/.test(await p.innerText('.isiefek')));
  const hidup = () => p.evaluate(() => { const k = document.querySelectorAll('.kisiefek canvas')[2], x = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let s = 0; for (let i = 0; i < x.length; i += 41) s = (s * 31 + x[i]) >>> 0; return s; }); await p.locator('.kisiefek').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); const h1 = await hidup(); await p.waitForTimeout(400); ok('contohnya bergerak di kotaknya', h1 !== await hidup()); await foto('atur sendiri');
  if (ukuran === '390x844') { await p.click('.bilah .utama'); await p.waitForSelector('text=Videomu jadi', { timeout: 120000 }); await p.click('.kisiefek button:has-text("Naik ke atas")'); await p.waitForTimeout(600); ok('ganti gerak: diminta membuat ulang', /Buat ulang video/.test(await p.innerText('.bilah')) && await p.locator('text=Videomu jadi').count() === 0); }
  await p.click('[name=kamera][value=tanpa] + span'); await p.waitForTimeout(400); ok('tenang: semua adegan halus', (await ep()).film.kamera === 'tanpa' && await p.locator('.stripefek, .daftarefek').count() === 0); await p.click('[name=kamera][value=sendiri] + span'); ok('pilihannya tidak hilang', (await ep()).cerita.adegan[3].kamera === 'kejar');

  // ---------- Kartu video adegan dan pesanannya ----------
  await p.evaluate(() => { const t = JSON.parse(localStorage['jadiin.tim']); t.pilih.video = { prov: 'openrouter', id: 'tbc/mischief-2', nama: 'Mischief 2', kat: 2, harga: '$0,02 / detik', biaya: 0.02 }; localStorage['jadiin.tim'] = JSON.stringify(t); const l = JSON.parse(localStorage['jadiin.projects']), e = l[0].episode[0]; e.gerak = 'semi'; e.film.kamera = 'otomatis'; e.cerita.adegan.forEach((a, i) => { delete a.kamera; a.vid = i === 0 || i === 3; if (a.vid) a.rencana = { awal: 'A', gerak: [i ? 'He runs.' : 'He gasps.'], teks: a.narasi }; }); localStorage['jadiin.projects'] = JSON.stringify(l); });
  await p.reload(); await p.waitForSelector('.klipku article'); ok('kartu video memperlihatkan pilihan otomatisnya', await p.inputValue('#kamera-0') === 'dekat' && await p.inputValue('#kamera-3') === 'kejar'); await foto('kartu video');
  await p.selectOption('#kamera-3', 'putar'); await p.waitForTimeout(300); d = await ep(); ok('diganti di kartunya: yang lain tetap', d.film.kamera === 'sendiri' && d.cerita.adegan[3].kamera === 'putar' && d.cerita.adegan[0].kamera === 'dekat' && await p.inputValue('#kamera-3') === 'putar');
  m.pesan = []; await p.locator('.klipku article').nth(1).locator('text=/^Jadikan video/').click(); await p.waitForSelector('text=1 dari 2 video adegan', { timeout: 20000 }); await x.diam(); d = await ep(); ok('gerak yang dipilih masuk ke pesanan dan dicatat', m.pesan.length === 1 && /dramatic arc shot/.test(m.pesan[0].js.prompt) && d.cerita.adegan[3].video.kamera === 'putar');
  await x.tab('Kamera'); await p.locator('.stripefek button').nth(3).click(); ok('dijelaskan: geraknya sudah ada di videonya', /sudah ada di dalam videonya/.test(await p.innerText('.isiefek'))); await p.click('.kisiefek button:has-text("Naik ke atas")'); await p.waitForTimeout(300); ok('diganti setelah videonya jadi: disuruh membuat ulang', /Buat ulang videonya/.test(await p.innerText('.isiefek'))); await x.tab('Adegan'); ok('kartunya juga memberi tahu', /sudah diganti jadi "Naik ke atas"/.test(await p.locator('.klipku article').nth(1).innerText()) && await p.locator('#kamera-3').count() === 0);

  // ---------- Cadangan, episode lama, dan yang tidak punya tab ini ----------
  const pulih = await p.evaluate(async () => { const { buatCadangan, pulihkan } = await import('/js/cadangan.js'), l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].cerita.adegan[1].kamera = 'jahat'; const [q] = await pulihkan(new File([(await buatCadangan(l)).blob], 'x.zip')), e = q.episode[0]; return [e.film.kamera, e.cerita.adegan.map((a) => a.kamera || '').join(), e.cerita.adegan[3].video.kamera].join('|'); });
  ok('cadangan membawa pilihan yang sah', pulih === 'sendiri|dekat,,,naik,|putar', pulih);
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']); const q = l.find((y) => y.id === 'px'), e = q.episode[0]; e.gerak = 'gambar'; e.film = { musik: 'ceria', teks: true, judul: true }; e.cerita.adegan.forEach((a) => { delete a.kamera; delete a.video; }); localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await x.tab('Kamera'); await p.waitForSelector('.isiefek'); ok('episode lama tetap tenang', await p.isChecked('[name=kamera][value=tanpa]'));
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']); l.find((y) => y.id === 'px').wajah = { oyen: [] }; localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await p.waitForSelector('.tabvideo'); ok('wajah asli: tidak ada tab Kamera', await p.locator('.tabvideo button', { hasText: 'Kamera' }).count() === 0);
  ok('tanpa galat', !m.errs.length && !m.bocor, m.errs.join());
  await selesai();
})().catch((e) => { console.log('FAIL', e.message.slice(0, 900)); process.exit(1); });
