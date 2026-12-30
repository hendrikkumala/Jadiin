// Efek visual: dipilih otomatis dari cerita, diatur per adegan, tampil di pratinjau, bunyinya ikut, tersimpan di cadangan. node tes/t31.js [lebarxtinggi]
const { siap } = require('./siap.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await siap(4, { lipatan: true, viewport: { width, height } }), { p, ok, selesai, S, U } = x; let n = 0;
  await x.proyek({ prov: 'jadiin', id: 'rekam', nama: 'Suara sendiri', kat: 0, harga: '$0' }, { suaraOk: true, gerak: 'gambar' });
  const foto = async (nama) => { await p.waitForTimeout(400); n++; await p.screenshot({ path: `${S}/cek/efek-${ukuran}-${n}.png`, fullPage: true }); ok(`${nama}: tidak melebar, satu tombol utama`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length === 1)); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'])[0].episode[0]);

  // ---------- Aturan otomatis ----------
  const r = await p.evaluate(async () => {
    const E = await import('/js/efek.js'), a = (jenis, l, pw) => E.efekOtomatis({ jenis }, { pw, cerita: { adegan: l.map((x) => (typeof x === 'string' ? { narasi: x } : x)) } }).map((x) => x?.id || '');
    return { hujan: a('anak', ['Hujan turun deras.', 'Oyen tidur.']), lucu: a('lucu', ['Ia menabrak pintu.', 'Ia terpeleset lagi.', 'Semua diam.']), horor: a('horor', ['Rumah itu sepi.', 'Lampu kamar mati.', 'Ada sosok di sudut.', 'Pagi datang.']), aksi: a('aksi', ['Ia berlari mengejar bus.', 'Pintu itu meledak!', 'Ia mengatur napas.']), romantis: a('romantis', ['Mereka bertemu malam itu.', 'Mereka diam.', 'Mereka menikah.']), kata: a('anak', ['Ia menghujani temannya dengan pertanyaan.', 'Tim itu latihan.']), pw: a('', [{ babak: 'temu', gambar: 'Bertemu di tengah salju' }, { babak: 'nikah', gambar: 'Menikah' }], {}),
      semua: E.KELOMPOK.flatMap(([, , l]) => l).length, sah: [E.sahEfek({ id: 'ngawur' }), E.sahEfek({ id: 'hujan', kuat: 9 }).kuat] };
  });
  ok('hujan di cerita jadi hujan di layar', r.hujan.join() === 'hujan,'); ok('lucu: bergetar saat menabrak, tidak dua kali berturut-turut', r.lucu.join() === 'getar,,'); ok('horor: kabut, lampu, lalu bayangan', r.horor[0] === 'kabut' && r.horor[1] === 'kedip' && r.horor[2] === 'kabut' && r.horor[3] === 'bayang');
  ok('aksi: garis cepat, hentakan, debu', r.aksi.join() === 'garis,hentak,debu'); ok('romantis: cahaya di awal, kelopak di akhir', r.romantis[0] === 'bokeh' && r.romantis[2] === 'kelopak'); ok('kata yang mirip tidak salah dibaca', r.kata.join() === ','); ok('prewedding: ikut cuacanya, kelopak saat menikah', r.pw.join() === 'salju,kelopak'); ok('pilihan ngawur dibuang', r.semua === 22 && r.sah[0] === null && r.sah[1] === 2);

  // ---------- Tiap efek benar-benar tampil, selalu sama, dan tidak merusak kanvas ----------
  const g = await p.evaluate(async () => {
    const E = await import('/js/efek.js'), W = 270, H = 480, k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d', { willReadFrequently: true }), out = {};
    const gambar = () => { const s = c.createLinearGradient(0, 0, W, H); s.addColorStop(0, '#2b4a6b'); s.addColorStop(1, '#a8743c'); c.fillStyle = s; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e2d0'; c.fillRect(90, 160, 90, 160); }, satu = (id, kuat, t) => { const f = { efek: [id && { id, kuat }], babak: [{ mulai: 0, lama: 5, ganti: 2.4 }] }; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); E.denganGerak(c, f, 0, t, W, H, gambar); E.lukisEfek(c, f, 0, t, W, H); return c.getImageData(0, 0, W, H).data; };
    const beda = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) n += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return n / (W * H); }, polos = satu(null, 1, 2.5);
    for (const id of Object.keys(E.NAMA_EFEK)) { const a = satu(id, 2, 2.5), hitam = [0, (W - 1) * 4, (H - 1) * W * 4, (H * W - 1) * 4].some((i) => a[i] + a[i + 1] + a[i + 2] === 0); out[id] = { tampak: beda(a, polos), kuat: beda(satu(id, 3, 2.5), polos) >= beda(satu(id, 1, 2.5), polos), gerak: Math.max(...[0.4, 1.1, 1.9, 2.62, 3.3].map((t) => beda(a, satu(id, 2, t)))), sama: beda(a, satu(id, 2, 2.5)), hitam, rapi: c.globalAlpha === 1 && c.globalCompositeOperation === 'source-over' && c.getTransform().isIdentity }; }
    const terang = (d) => { let s = 0; for (let i = 0; i < d.length; i += 16) s += (d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1) / 255; return s / (d.length / 16); }, kedip = {};
    for (const id of ['kilat', 'kedip']) { const l = []; for (let t = 0; t < 5; t += 1 / 30) l.push(terang(satu(id, 3, t))); let paling = 0; for (let a = 0; a + 30 <= l.length; a++) { let n = 0, acuan = l[a], naik = 0; for (let i = a; i < a + 30; i++) { if (naik >= 0 && l[i] - acuan > 0.1) { n++; naik = -1; acuan = l[i]; } else if (naik <= 0 && acuan - l[i] > 0.1) { n++; naik = 1; acuan = l[i]; } else if (naik < 0 ? l[i] > acuan : l[i] < acuan) acuan = l[i]; } paling = Math.max(paling, n / 2); } kedip[id] = paling; }
    return { out, kedip };
  });
  const cek = (nama, f) => { const l = Object.entries(g.out).filter(([, v]) => !f(v)).map(([k, v]) => `${k} ${JSON.stringify(v)}`); ok(`${nama} ${l.join(' ')}`, !l.length); };
  cek('22 efek tampak', (v) => v.tampak > 0.25); cek('makin kuat makin terlihat', (v) => v.kuat); cek('efeknya bergerak', (v) => v.gerak > 0.05); cek('bingkai yang sama selalu sama', (v) => v.sama === 0); cek('tepi gambar tidak pernah kosong', (v) => !v.hitam); cek('kanvas dikembalikan rapi', (v) => v.rapi);
  ok(`tidak lebih dari tiga kilatan per detik (${JSON.stringify(g.kedip)})`, g.kedip.kilat <= 3 && g.kedip.kedip <= 3);

  // ---------- Layar Video ----------
  // Suara tiruan, supaya filmnya bisa disusun.
  await p.evaluate(async () => {
    const F = await import('/js/foto.js'), { tulisan } = await import('/js/ucap.js'), hz = 8000, w = (d) => { const n = hz * d, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, 6000 * Math.sin(i * 0.3), true); return new Blob([b], { type: 'audio/wav' }); };
    const l = JSON.parse(localStorage['jadiin.projects']); l[0].jenis = 'lucu'; const a = l[0].episode[0].cerita.adegan; a[1].gambar = 'Kura menabrak pohon'; a[2].latar_en = 'river bank, raining'; a[3].narasi = 'Mereka pulang dan tidur.';
    for (const y of a) y.suara = { id: await F.simpanBerkas(w(2)), teks: tulisan(y), detik: 2 };
    localStorage['jadiin.projects'] = JSON.stringify(l);
  });
  await p.reload(); await p.waitForSelector('.tahap'); await p.screenshot({ path: `${S}/cek/efek-${ukuran}-0.png`, fullPage: true }); await p.waitForSelector('.isiefek');
  await p.waitForFunction(() => !document.querySelector('.kendali button')?.disabled, null, { timeout: 20000 });
  ok('proyek baru memakai efek otomatis', await p.isChecked('[name=efek][value=otomatis]')); const isiOto = await p.locator('.daftarefek button').allInnerTexts();
  ok(`daftarnya bisa dibaca: ${isiOto.join(' | ')}`, isiOto.length === 2 && /Adegan 1.*Garis kejut/s.test(isiOto[0]) && /Adegan 3.*Hujan/s.test(isiOto[1])); await foto('otomatis');
  const kanvas = () => p.evaluate(() => { const k = document.querySelector('.tonton canvas'), d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let s = 0; for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) >>> 0; return s; });
  await p.click('.daftarefek button:has-text("Adegan 3")'); await p.waitForTimeout(300); const berhujan = await kanvas();
  await p.click('[name=efek][value=tanpa] + span'); await p.waitForTimeout(900); ok('tanpa: hujannya hilang dari pratinjau', await kanvas() !== berhujan && (await data()).film.efek === 'tanpa'); const polos = await kanvas();
  await p.click('[name=efek][value=sendiri] + span'); await p.waitForSelector('.kisiefek canvas'); let d = await data(); ok('atur sendiri mulai dari pilihan otomatis', d.film.efek === 'sendiri' && d.cerita.adegan[2].efek.id === 'hujan' && d.cerita.adegan[3].efek === null);
  await p.locator('.stripefek button').nth(3).click(); ok('adegan 4 belum punya efek', await p.locator('.kisiefek [aria-pressed=true]').innerText() === 'Tanpa efek' && await p.locator('[name=kuatefek]').count() === 0);
  await p.click('.tabefek button:has-text("Suasana")'); await p.click('.kisiefek button:has-text("Kilau ajaib")'); await p.waitForTimeout(700); d = await data(); ok('efeknya tersimpan di adegan 4', d.cerita.adegan[3].efek.id === 'kilau' && d.cerita.adegan[3].efek.kuat === 2 && /Kilau/.test(await p.locator('.stripefek button').nth(3).innerText()));
  const hidup = () => p.evaluate(() => { const k = document.querySelectorAll('.kisiefek canvas')[1], x = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let s = 0; for (let i = 0; i < x.length; i += 41) s = (s * 31 + x[i]) >>> 0; return s; });
  await p.locator('.kisiefek').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); const h1 = await hidup(); await p.waitForTimeout(400); ok('contohnya bergerak di kotaknya', h1 !== await hidup());
  await p.click('[name=kuatefek][value="3"] + span'); await p.waitForTimeout(300); ok('kekuatannya bisa diubah', (await data()).cerita.adegan[3].efek.kuat === 3); await foto('atur sendiri');
  await p.click('text=Pakai di semua adegan'); d = await data(); ok('dipakai di semua adegan', d.cerita.adegan.every((a) => a.efek.id === 'kilau'));

  // ---------- Bunyi, file akhir, cadangan ----------
  const bunyi = await p.evaluate(async () => {
    const { siapkan, pasangEfek } = await import('/js/film.js'), q = JSON.parse(localStorage['jadiin.projects'])[0], e = q.episode[0], keras = (b, a, z) => { const x = b.getChannelData(0); let s = 0; for (let i = Math.floor(a * b.sampleRate); i < z * b.sampleRate; i++) s += x[i] ** 2; return s; };
    e.film.musik = 'tanpa'; e.cerita.adegan.forEach((a) => { a.efek = null; }); const f = await siapkan(q, e, e.film), sepi = f.suara, b = f.babak[1], jeda = [b.ucap + b.bicara + 0.05, b.mulai + b.lama - 0.02], awal = keras(sepi, ...jeda);
    e.cerita.adegan[1].efek = { id: 'kilau', kuat: 2 }; await pasangEfek(f); const tetap = f.suara === sepi; e.cerita.adegan[1].efek = { id: 'hujan', kuat: 3 }; await pasangEfek(f); const hujan = keras(f.suara, ...jeda); return { tetap, awal, hujan, efek: f.efek[1].id };
  });
  ok('efek tanpa bunyi tidak mencampur ulang suara', bunyi.tetap); ok('hujan terdengar pelan di jeda kalimat', bunyi.efek === 'hujan' && bunyi.hujan > bunyi.awal + 0.001);
  await p.click('.bilah .utama'); await p.waitForSelector('text=Videomu jadi', { timeout: 120000 }); ok('videonya jadi', true); await p.locator('.stripefek button').first().click(); await p.click('.kisiefek button:has-text("Tanpa efek")'); await p.waitForTimeout(600); ok('ganti efek: diminta membuat ulang', /Buat ulang video/.test(await p.innerText('.bilah')) && await p.locator('text=Videomu jadi').count() === 0);
  const pulih = await p.evaluate(async () => { const { buatCadangan, pulihkan } = await import('/js/cadangan.js'), l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].cerita.adegan[1].efek = { id: 'jahat', kuat: 1 }; const [q] = await pulihkan(new File([(await buatCadangan(l)).blob], 'x.zip')); return [q.episode[0].film.efek, q.episode[0].cerita.adegan.map((a) => a.efek?.id || '')]; });
  ok('cadangan membawa pilihan efek yang sah', pulih[0] === 'sendiri' && pulih[1].join() === ',,kilau,kilau');
  // Proyek lama yang videonya sudah pernah diatur tidak berubah sendiri.
  await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']), e = l[0].episode[0]; e.film = { musik: 'ceria', teks: true, judul: true }; e.cerita.adegan.forEach((a) => delete a.efek); localStorage['jadiin.projects'] = JSON.stringify(l); }); await p.reload(); await p.waitForSelector('.isiefek'); ok('proyek lama tetap tanpa efek', await p.isChecked('[name=efek][value=tanpa]'));
  await selesai();
})().catch((e) => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
