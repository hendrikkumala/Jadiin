// gratis = gambar buat sendiri, otomatis = paket Gratis dengan saldo gratis Pollinations.
// Alur utuh pengguna baru, hanya mengetuk tombol utama di bawah layar. node tes/t23.js [gratis|otomatis|hemat] [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [jalur = 'hemat', ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x;
  m.katalog = KATALOG; m.dialog = true; m.pendekSuara = 2.4; if (jalur === 'hemat') m.saldo = { total_credits: 5, total_usage: 0 };
  let n = 0, ket = 0;
  // Di tiap layar: paling banyak satu tombol oranye, bilahnya terlihat, dan tidak ada yang melebar keluar layar.
  const cek = async (nama) => {
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const v = (e) => e.offsetParent && !e.closest('.nav'), b = document.querySelector('.bilah')?.getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect(); return { u: [...document.querySelectorAll('#layar .utama')].filter(v).map((e) => e.innerText), bilah: !b || (b.bottom <= innerHeight + 1 && b.top >= 0 && (nav.top < 10 || b.bottom <= nav.top + 1) && b.height < innerHeight * 0.45), lebar: document.documentElement.scrollWidth <= innerWidth, tinggi: document.documentElement.scrollHeight / innerHeight }; });
    n++; await p.screenshot({ path: `${S}/cek/alur-${jalur}-${ukuran}-${String(n).padStart(2, '0')}.png` });
    const ide = nama === '3 ide';
    ok(`${nama}: ${r.u.join(' | ') || 'tanpa tombol utama'} (${r.tinggi.toFixed(1)} layar)`, (ide ? r.u.length === 3 : r.u.length === 1) && r.bilah && r.lebar);
  };
  const utama = async () => { ket++; await p.locator('.bilah .utama').click(); };
  const tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 25000 });
  await p.goto(U); await p.waitForSelector('#ide'); await cek('depan');
  ok('belum ada proyek: tidak ditanya untuk proyek mana', await p.locator('#untuk').count() === 0);
  await p.fill('#ide', 'Kucing takut air'); await p.atur(() => p.selectOption('#bicara', 'tokoh')); ket++; await p.click('button:text-is("Jadiin")');
  await p.waitForSelector('.sambungku .paket'); await cek('pilih tim');
  ok('tidak ada permintaan kunci', await p.locator('#kunci').count() === 0);
  if (jalur === 'hemat') { ket++; await p.click('.paket button:has(b:text-is("Hemat"))'); await p.waitForSelector('.paket [aria-pressed=true] b:text-is("Hemat")'); }
  await utama();
  await p.waitForSelector('.ide article', { timeout: 25000 }); ok('ide langsung dikerjakan setelah login', m.calls.at(-1).t.includes('Kucing takut air')); await cek('3 ide');
  ok('paket terpasang', await p.evaluate((j) => JSON.parse(localStorage['jadiin.tim']).paket === j, jalur === 'hemat' ? 'hemat' : 'gratis'));
  ket++; await p.locator('text=Pilih ini').first().click(); await tunggu('Ceritanya oke'); await cek('naskah'); await utama();
  if (jalur !== 'hemat') {
    await tunggu('Gambar otomatis'); await cek('pilih cara menggambar');
    if (jalur === 'gratis') { ket++; await p.click('.bilah button:text-is("Buat sendiri")'); }
    else { await utama(); await tunggu('Gambar 2 tokoh'); ok('kembali ke episode setelah login Pollinations', /#\/p\/[^/]+\/[^/]+$/.test(p.url()) && !p.url().includes('code')); ok('sisa saldo gratis tampil', /cukup untuk sekitar 28 gambar/.test(await p.innerText('.bilah')) && /saldo gratis/.test(await p.innerText('.bilah .utama'))); }
  }
  if (jalur !== 'gratis') {
    await tunggu('Gambar 2 tokoh'); await cek('tokoh belum ada'); await utama();
    await tunggu('contoh suara'); await cek('suara tokoh belum ada'); await utama();
  } else {
    for (const nama of ['Oyen', 'Nenek']) {
      await tunggu(`Salin perintah ${nama}`); await cek(`salin ${nama}`); await utama(); await tunggu(`Masukkan gambar ${nama}`); if (nama === 'Oyen') await cek('masukkan gambar');
      const [f] = await Promise.all([p.waitForEvent('filechooser'), utama()]); await f.setFiles(`${D}/fx-a.jpg`);
    }
    await tunggu('contoh suara'); await utama();
  }
  await tunggu('Karakternya oke'); await cek('karakter'); await utama();
  if (jalur !== 'gratis') { await tunggu('Gambar semua'); await cek('gambar belum ada'); await utama(); }
  else {
    const banyak = await p.locator('.adegan > button').count();
    for (let i = 1; i <= banyak; i++) {
      await tunggu(`Salin perintah adegan ${i}`); if (i < 3) { await cek(`salin adegan ${i}`); ok(`adegan ${i} terbuka di papan`, await p.textContent('.periksa h2') === `Adegan ${i}`); }
      await utama(); await tunggu(`Masukkan gambar adegan ${i}`); const [f] = await Promise.all([p.waitForEvent('filechooser'), utama()]); await f.setFiles(`${D}/fx-a.jpg`);
    }
  }
  await tunggu('Gambarnya oke'); await cek('gambar'); await utama();
  await tunggu('Buat semua suara'); await cek('suara belum ada'); await utama();
  await tunggu('Suaranya oke'); await cek('suara'); await utama();
  await tunggu('Buat video'); await cek('video');
  if (jalur === 'otomatis') { const l = m.lukis; ok('semua gambar lewat saldo gratis', l.every((x) => x.host === 'gen.pollinations.ai' && (x.raw + JSON.stringify(x.js)).includes('flux.2-klein-4b')) && await p.evaluate(() => (JSON.parse(localStorage['jadiin.projects'])[0].episode[0].biaya || 0) < .001)); }
  ok(`ketukan ${ket}`, ket <= ({ hemat: 14, otomatis: 15, gratis: 35 }[jalur]));
  // Membuat video itu berat, jadi cukup sekali per jalur; layar akhirnya lalu dilihat di semua ukuran.
  if (ukuran !== { hemat: '390x844', gratis: '1000x505', otomatis: '390x844' }[jalur]) { await selesai(); return; }
  await utama(); await p.waitForSelector('.bilah .utama:has-text("Simpan video")', { timeout: 120000 });
  for (const [w, h] of [[320, 700], [1000, 505], [1440, 900], [390, 844]]) { await p.setViewportSize({ width: w, height: h }); await cek(`selesai ${w}`); }
  await p.click('.bilah >> text=Episode baru'); await p.waitForSelector('#untuk',{state:'attached'}); ok('episode baru langsung untuk proyek ini', (await p.locator('#untuk option:checked').textContent()).includes('Serial Oyen, episode 2') && await p.locator('.atur select').count() === 3); await cek('episode baru');
  await p.fill('#ide', 'Oyen belajar berenang'); await p.click('button:text-is("Jadiin")'); await p.waitForSelector('.ide article'); ok('jadi episode 2 di proyek yang sama', await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.projects']); return l.length === 1 && l[0].episode.length === 2; }) && m.calls.at(-1).t.includes('EPISODE 2'));
  await p.menu('Buat'); await p.waitForSelector('#untuk',{state:'attached'}); ok('kembali ke proyek baru', await p.inputValue('#untuk') === '');
  await selesai();
})().catch((e) => { console.log('ERR', e.message.slice(0, 900)); process.exit(1); });
