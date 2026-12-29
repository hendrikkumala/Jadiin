// Gambar otomatis di paket Gratis: saldo gratis Pollinations habis, dikunci, berbayar, login gagal, dan pindah cara.
const { siap } = require('./siap.js'); (async () => {
  const x = await siap(4, { lipatan: true }), { p, U, b, m } = x; let g = 0; const ok = (n, v) => { if (!v) g++; console.log(v ? 'ok  ' : 'FAIL', n); };
  const bil = () => p.innerText('.bilah'), lukis = () => (m.lukis || []).length, ada = (t) => p.waitForSelector(`.bilah >> text=${t}`, { timeout: 15000 }), tim = () => p.evaluate(() => JSON.parse(localStorage['jadiin.tim']));
  // Episode tanpa gambar adegan, paket Gratis, belum login Pollinations.
  const awal = async (masuk = false, pol = {}) => {
    m.pol = pol; m.polMati = m.tanpaSaldo = m.hanyaGratis = false; m.mode = 'ok'; m.gambar = null; m.lukis = [];
    await x.proyek({ prov: 'openrouter', id: 'fish-audio/s3-pro:free', nama: 'Fish', kat: 0, harga: '$0' }, { gambarOk: false });
    await p.evaluate((masuk) => { const l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].cerita.adegan.forEach((a) => { delete a.foto; }); localStorage['jadiin.projects'] = JSON.stringify(l); const t = JSON.parse(localStorage['jadiin.tim']); Object.assign(t, { cara: 'praktis', paket: 'gratis', versi: 2, total: 0 }); if (masuk) t.pilih.pelukis = { prov: 'pollinations', id: 'black-forest-labs/flux.2-klein-4b', nama: 'FLUX.2 Klein 4B', kat: 1, biaya: 0.005, harga: '$0,005 / gambar' }; else delete localStorage['jadiin.key.pollinations']; localStorage['jadiin.tim'] = JSON.stringify(t); }, masuk);
    await p.reload(); await p.waitForSelector('.bilah');
  };
  const jepret = (n) => p.screenshot({ path: `${x.S}/cek/gratis-${n}.png` });

  await awal(); await ada('mau dibuat siapa'); m.mode = 'tolak'; await p.click('text=Gambar otomatis'); await ada('dibatalkan'); ok('login dibatalkan: tetap di episode dan bisa memilih lagi', p.url().endsWith('#/p/px/e1') && await p.locator('.bilah button:text-is("Buat sendiri")').count() === 1); await jepret('batal');
  m.mode = 'ok'; await p.click('text=Gambar otomatis'); await ada('Gambar semua'); let t = await tim(); ok('setelah login: Pelukis Pollinations, paket tetap Gratis, tugas lain tidak berubah', t.pilih.pelukis.id === 'black-forest-labs/flux.2-klein-4b' && t.pilih.pelukis.kat === 1 && t.paket === 'gratis' && t.pilih.penulis.prov === 'openrouter' && t.pilih.narator.id === 'fish-audio/s3-pro:free'); ok('belum ada yang digambar sebelum diketuk', lukis() === 0);
  // Saldo habis di tengah: berhenti, yang jadi aman, tidak ada permintaan lagi.
  m.pol = { tier: .011 }; m.gambar = (no) => { m.pol = { tier: Math.max(0, .011 - no * .005) }; return null; }; await p.click('.bilah .utama'); await p.waitForSelector('[role=alert]', { timeout: 20000 }); const pesan = await p.innerText('[role=alert]'); console.log(pesan);
  const jadi = await p.evaluate(() => JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.adegan.filter((a) => a.foto).length); ok(`habis di tengah: ${jadi} gambar aman, sisanya ditawarkan buat sendiri`, jadi >= 2 && jadi < 4 && lukis() === jadi && /saldo gratis/i.test(pesan) && /buat sendiri/i.test(pesan)); ok('tidak menawarkan model berbayar atau pindah halaman', !/Ganti ke|Buka Tim/.test(await p.innerText('main')));
  await ada('Lihat hadiahnya'); ok('tombol utamanya: buat sendiri', (await p.innerText('.bilah .utama')) === 'Buat sendiri'); await jepret('habis');
  m.pol = { tier: .2 }; await p.click('text=Cek lagi'); await ada(`Gambar ${4 - jadi} sisanya`); ok('saldo terisi lagi: lanjut', /40 gambar/.test(await bil()));
  m.pol = { tier: .001 }; await p.reload(); await ada('Lihat hadiahnya'); await p.click('.bilah button:text-is("Buat sendiri")'); await ada('Salin perintah adegan'); t = await tim(); ok('pindah ke buat sendiri', t.pilih.pelukis.prov === 'jadiin' && t.sendiriGambar && await p.locator('[role=alert]').count() === 0); await jepret('sendiri');
  m.pol = { tier: .141 }; await p.click('.bilah >> text=Gambar otomatis saja'); await ada('sisanya'); ok('kembali ke otomatis tanpa login ulang', (await tim()).pilih.pelukis.prov === 'pollinations');
  // Saldo gratis dikunci
  await awal(true, { tier: 0, questPollenRestricted: true, heldTier: 1 }); await ada('dikunci'); ok('saldo dikunci: dijelaskan', await p.locator('text=Lihat hadiahnya').count() === 0 && (await p.innerText('.bilah .utama')) === 'Buat sendiri'); await jepret('kunci');
  // Akun yang juga punya saldo berbayar: ditanya sekali
  await awal(true, { paid: 3 }); await p.click('text=/^Gambar semua/'); await p.waitForSelector('dialog[open]'); ok('saldo berbayar: minta izin dulu', /saldo berbayar \$3/.test(await p.innerText('dialog')) && lukis() === 0); await jepret('izin'); await p.click('dialog >> text=Batal'); await p.waitForTimeout(400); ok('batal: tidak menggambar', lukis() === 0);
  await p.click('text=/^Gambar semua/'); await p.click('#yakin-ya'); await ada('Setujui gambar'); ok('diizinkan: semua jadi', lukis() === 4); const s = m.lukis.map((l) => /name="seed"\r\n\r\n(\d+)/.exec(l.raw)?.[1]); ok('angka acak berbeda, jadi gambar ulang hasilnya baru', s.every(Boolean) && new Set(s).size === 4);
  await p.click('.alatgambar >> text=/^Gambar ulang/'); await p.waitForTimeout(1500); await x.diam(); ok('tidak ditanya dua kali', await p.locator('dialog[open]').count() === 0 && lukis() === 5);
  m.pol = { tier: 0, paid: 3 }; await p.click('.alatgambar >> text=/^Gambar ulang/'); await p.waitForSelector('[role=alert]'); ok('saldo gratis habis: saldo berbayar tidak dipakai walau pernah diizinkan', lukis() === 5);
  // Sisa cukup untuk satu gambar, dua dikerjakan bersamaan, dan angka di Pollinations telat turun
  await awal(true, { tier: .006, paid: 3 }); await p.evaluate(() => { const t = JSON.parse(localStorage['jadiin.tim']); t.izinBayar = true; localStorage['jadiin.tim'] = JSON.stringify(t); }); await p.reload(); await p.click('text=/^Gambar semua/'); await p.waitForSelector('[role=alert]'); ok('sisa untuk satu gambar: hanya satu yang diminta', lukis() === 1); await p.click('text=Cek lagi').catch(() => {});
  await awal(true, { paid: 3 }); m.hanyaGratis = true; await p.reload(); await p.click('text=/^Gambar semua/'); await ada('Setujui gambar'); ok('kunci khusus saldo gratis: tidak perlu izin', lukis() === 4);
  // Login berakhir, dan izin saldo dimatikan
  await awal(true); m.polMati = true; await p.reload(); await ada('sudah berakhir'); m.polMati = false; await p.click('text=Login lagi'); await ada('Gambar semua'); ok('login berakhir: masuk lagi lalu lanjut', p.url().endsWith('#/p/px/e1'));
  await awal(true); m.tanpaSaldo = true; await p.reload(); await ada('belum boleh melihat saldo'); ok('tanpa izin melihat saldo: tidak menggambar', lukis() === 0);
  // Pollinations menolak walau saldonya terlihat cukup
  await awal(true); m.gambar = () => [402, 'Insufficient balance. API key budget ok']; await p.click('text=/^Gambar semua/'); await p.waitForSelector('[role=alert]'); ok('ditolak 402: bilang saldo gratis tidak cukup', /Saldo gratis Pollinations tidak cukup/.test(await p.innerText('[role=alert]'))); m.gambar = null;
  // Memasang ulang paket tidak membuang pilihan; paket berbayar menggantinya
  await p.goto(U + '#/tim'); await p.waitForSelector('.paket'); await p.click('.paket button:has(b:text-is("Gratis"))'); await p.waitForSelector('.kabar'); await p.waitForTimeout(500); ok('paket Gratis dipasang ulang: gambar otomatis tetap', (await tim()).pilih.pelukis.prov === 'pollinations');
  await p.goto(U + '#/'); await p.waitForSelector('#kira'); await p.waitForTimeout(400); console.log(await p.innerText('#kira')); ok('layar depan: tim gratis', /Tim ini gratis\. Gambarnya memakai/.test(await p.innerText('#kira')));
  console.log(m.errs.join()); if (m.errs.length) g++; ok('kunci tidak pernah di alamat', !m.bocor); console.log('GAGAL', g); await b.close(); process.exit(g ? 1 : 0);
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exit(1); });
