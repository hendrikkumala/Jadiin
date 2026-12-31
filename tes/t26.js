// Template Prewedding, dari isian sampai file MP4, hanya mengetuk tombol utama. node tes/t26.js [lebarxtinggi]
const { mulai, S, U, D, KATALOG } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  m.katalog = KATALOG; m.saldo = { total_credits: 5, total_usage: 0 };
  const cek = async (nama) => {
    await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const v = (e) => e.offsetParent && !e.closest('.nav'), b = document.querySelector('.bilah')?.getBoundingClientRect(), nav = document.querySelector('.nav').getBoundingClientRect(); return { u: [...document.querySelectorAll('#layar .utama')].filter(v).map((e) => e.innerText), bilah: !b || (b.bottom <= innerHeight + 1 && b.top >= 0 && (nav.top < 10 || b.bottom <= nav.top + 1) && b.height < innerHeight * 0.45), lebar: document.documentElement.scrollWidth <= innerWidth }; });
    n++; await p.screenshot({ path: `${S}/cek/prewed-${ukuran}-${String(n).padStart(2, '0')}.png`, fullPage: true });
    ok(`${nama}: ${r.u.join(' | ')}`, r.u.length === 1 && r.bilah && r.lebar);
  };
  const utama = () => p.locator('.bilah .utama').click(), tunggu = (t) => p.waitForSelector(`.bilah .utama:has-text("${t}")`, { timeout: 25000 }), data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')[0]);
  const foto = async (i) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.locator('.orangpw').nth(i).locator('text=/^Baca/').click()]); await f.setFiles(`${D}/fx-a.jpg`); };

  // ---------- Isian ----------
  await p.goto(U); await p.waitForSelector('#ide'); await p.poster('prewed'); await cek('depan'); await p.click('.kotak .utama'); await p.waitForSelector('section.prewed'); await cek('isian');
  ok('contoh lima kehidupan, tidak bisa lewat enam', await p.locator('.zamanpw li').count() === 5);
  await p.click('text=Tambah kehidupan'); ok('enam: tombol tambah hilang', await p.locator('.zamanpw li').count() === 6 && await p.locator('text=Tambah kehidupan').count() === 0);
  for (let i = 0; i < 3; i++) await p.locator('.zamanpw >> text=Hapus').nth(1).click(); ok('paling sedikit tiga', await p.locator('.zamanpw li').count() === 3 && await p.locator('.zamanpw >> text=Hapus').count() === 0);
  await utama(); ok('nama kosong: diberi tahu', /nama/i.test(await p.innerText('.bilah')));
  await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'sekar'); await p.fill('#pc0', 'x'); await utama(); ok('ciri belum cukup: diberi tahu', /Ciri Sekar/.test(await p.innerText('.bilah')));
  await p.locator('.orangpw').nth(0).locator('text=/^Baca/').click(); ok('foto tanpa persetujuan: ditolak', /persetujuan/.test(await p.innerText('#ps0')) && !m.cek);
  await p.check('#izin'); await p.locator('.orangpw').nth(0).locator('text=/^Baca/').click(); await p.waitForSelector('.sambungku, .paket'); await p.click('.paket button:has(b:text-is("Hemat"))'); await p.waitForSelector('.paket [aria-pressed=true] b:text-is("Hemat")'); await utama();
  await p.waitForSelector('.prewed'); ok('setelah login kembali ke isian, tidak ada yang hilang', await p.inputValue('#pn0') === 'Sekar' && await p.locator('.zamanpw li').count() === 3);
  ok('persetujuan ditanya lagi setelah halaman dibuka ulang', !(await p.isChecked('#izin'))); await p.check('#izin');
  m.ciri = { wajah: 2 }; await foto(0); await p.waitForSelector('#ps0.salah'); ok('dua wajah: ditolak', /lebih dari satu/.test(await p.innerText('#ps0')));
  m.ciri = { dewasa: false }; await foto(0); await p.waitForSelector('#ps0.salah:has-text("dewasa")'); ok('belum dewasa: ditolak', await p.inputValue('#pc0') === 'x');
  m.ciri = null; await foto(0); await p.waitForSelector('#ps0.k0'); ok('ciri terbaca', /tahi lalat/.test(await p.inputValue('#pc0'))); await foto(1); await p.waitForSelector('#ps1.k0');
  await p.fill('#pc1', 'Akhir 20-an, kacamata bulat, rambut pendek berombak'); await utama(); ok('nama sama: diberi tahu', /Namanya sama/.test(await p.innerText('.bilah'))); await p.fill('#pn1', 'Raka');
  await p.fill('#pw-tanggal', '2026-12-12'); await p.selectOption('#pw-suasana', 'romantis'); await p.fill('#pw-cerita', 'Ketemu di kedai kopi'); await p.waitForFunction(() => /\$/.test(document.querySelector('#kirapw').textContent)); console.log(await p.innerText('#kirapw')); await cek('isian lengkap');
  ok('fotonya tidak disimpan', await p.evaluate(async () => (await indexedDB.databases()).length === 0 || await new Promise((r) => { const q = indexedDB.open('jadiin-gambar', 1); q.onsuccess = () => { const g = q.result.objectStoreNames.contains('foto') ? q.result.transaction('foto').objectStore('foto').count() : null; if (!g) { r(true); return; } g.onsuccess = () => { r(g.result === 0); q.result.close(); }; }; })) && !(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }).includes('data:image'))));

  // ---------- Naskah ----------
  let kali = 0; m.zaman = (z) => { if (!kali++) z.zaman[0].baju2_en = 'dark blue robe, loose trousers'; return z; };
  await utama(); await tunggu('Ceritanya oke'); ok('alas kaki lupa disebut: Penulis diminta melengkapi', kali === 2 && /alas kaki/.test(m.calls.at(-1).t)); m.zaman = null; await cek('naskah');
  ok('isian sampai ke Penulis', /Ketemu di kedai kopi/.test(m.calls.at(-1).t) && /12 Desember 2026/.test(m.calls.at(-1).t) && /ROMANTIS/.test(m.calls.at(-1).t));
  ok('tahapnya tanpa Suara', (await p.locator('.tahap li').allInnerTexts()).map((t) => t.replace(/[^A-Za-z]/g, '')).join() === 'Data,Cerita,Karakter,Gambar,Video');
  let d = await data(), c = d.episode[0].cerita; ok('sepuluh adegan: dua sendiri, satu bertemu, lalu menikah', c.adegan.map((a) => a.babak).join() === 'dia1,dia2,temu,dia1,dia2,temu,dia1,dia2,temu,nikah' && c.zaman.length === 4 && c.adegan.filter((a) => a.vid).length === 3);
  ok('penutup dihitung sendiri', c.penutup.join('|') === `Butuh ${(2026 - 750).toLocaleString('id-ID')} tahun.|Akhirnya bersama.|Sekar & Raka|12 Desember 2026`); ok('tulisan AI tidak jadi HTML', await p.locator('.papan b:text-is("x")').count() === 0);
  await p.locator('.adegan > button').nth(2).click(); ok('baju dan judul zaman tampil', /Jubah hijau 1/.test(await p.innerText('.bajupw')) && /Chang'an/.test(await p.innerText('.periksa h2')));
  await p.fill('.periksa textarea', ''); await p.fill('.periksa textarea', 'Lampionnya cuma satu.'); await p.locator('.periksa textarea').blur(); await p.fill('[aria-label="Tempat di kartu 1"]', 'Kota Lama'); await p.locator('[aria-label="Tempat di kartu 1"]').blur(); await p.fill('[aria-label="Baris besar"]', 'Akhirnya sah.'); await p.locator('[aria-label="Baris besar"]').blur();
  d = await data(); ok('teks, kartu, dan penutup bisa diubah', d.episode[0].cerita.adegan[2].narasi === 'Lampionnya cuma satu.' && d.episode[0].cerita.zaman[0].nama === 'Kota Lama' && d.episode[0].cerita.penutup[1] === 'Akhirnya sah.');

  // ---------- Gambar ----------
  await utama(); await tunggu('Gambar 2 tokoh'); await cek('wajah belum ada'); await utama(); await tunggu('Karakternya oke'); await cek('wajah'); ok('wajah digambar dari tulisan, bukan dari foto', m.lukis.length === 2 && m.lukis.every((l) => !(l.js.input_references || []).length && /grown adult/.test(l.js.prompt)));
  await utama(); await tunggu('Gambar semua'); await cek('gambar belum ada'); m.lukis = []; m.lama = 200;
  let tilik = 0; m.tilik = (t) => { if (/lantern 9|sendiri/.test(t)) return {}; return !tilik++ ? { asing: 'Ada mobil di jalan.' } : {}; };
  await utama(); await tunggu('Gambarnya oke'); m.lama = 0; await cek('gambar');
  const jenis = m.lukis.map((l) => (/another moment of the same film/.test(l.js.prompt) ? 'dia' : /Only one main character/.test(l.js.prompt) ? 'dia-tanpa' : 'temu')); console.log(jenis.join(' '));
  ok('pertemuan digambar dulu, lalu jadi contoh baju', jenis.slice(0, 4).every((j) => j === 'temu') && !jenis.includes('dia-tanpa') && jenis.filter((j) => j === 'dia').length >= 6); ok('dua gambar contoh tiap adegan', m.lukis.every((l) => l.js.input_references.length === 2));
  ok('barang salah zaman: digambar ulang otomatis', m.lukis.some((l) => /already existed in the year/.test(l.js.prompt)) && m.lukis.length >= 11); ok('Pemeriksa Zaman melihat semuanya', new Set(m.cek.filter((y) => y.jenis === 'PEMERIKSA ZAMAN').map((y) => y.t)).size >= 10 && !m.cek.some((y) => y.jenis === 'PENJAGA KESINAMBUNGAN'));

  // ---------- Film ----------
  await utama(); await tunggu('Buat video'); await cek('video'); ok('tidak ada pilihan Full video dan judul awal', await p.locator('text=Judul di awal').count() === 0 && await p.locator('.gerak option[value=video], [data-v=video]').count() === 0);
  const f = await p.evaluate(async () => { const { siapkan } = await import('/js/film.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], f = await siapkan(p, e, e.film || { musik: 'hangat', teks: true, judul: true }); window.F = f; return { d: f.durasi, k: f.babak.filter((b) => b.kartu).length, akhir: f.penutup.mulai, b: f.babak.map((b) => [b.mulai, b.lama]) }; });
  ok(`tiga kartu dan penutup, ${f.d.toFixed(1)} detik`, f.k === 3 && Math.abs(f.d - (2 * (1.25 + 3.2 + 4.2) + 1.25 + 3.2 + 3 + 5.2 + 3.6)) < .01);
  // File videonya dibuat di satu ukuran saja: berat, dan layar akhirnya sudah dicek t23 di semua ukuran.
  if (ukuran === '390x844') {
  await utama(); await p.waitForSelector('.bilah >> text=/Simpan video/', { timeout: 90000 }); await cek('selesai');
  const [un] = await Promise.all([p.waitForEvent('download'), p.locator('.bilah >> text=Simpan video').click()]); await un.saveAs(`${S}/cek/prewed-${ukuran}.mp4`); const st = require('fs').statSync(`${S}/cek/prewed-${ukuran}.mp4`).size; ok(`MP4 ${st} byte`, st > 200000);
  }

  const gerak = await p.evaluate(async () => { const G = await import('/js/gerak.js'), V = await import('/js/pemeriksa.js'), p = JSON.parse(localStorage['jadiin.projects'])[0], e = p.episode[0], a = e.cerita.adegan[2]; return { t: G.perintahVideo(p, e, a), k: [V.kosong('Tidak ada benda yang tiba-tiba muncul.'), V.kosong('Tidak ada.'), V.kosong('Ada mobil.')].join('|') }; });
  ok('perintah videonya memakai gerakan pertemuan', /^Animate this picture/.test(gerak.t) && /lantern swings/.test(gerak.t)); ok('jawaban "tidak ada ..." bukan temuan', gerak.k === '||Ada mobil.');

  // ---------- Setelahnya ----------
  await p.goto(U + '#/proyek'); await p.waitForSelector('.folder'); ok('daftar proyek', /Prewedding Sekar & Raka/.test(await p.innerText('.folder')) && !/suara|Suara/.test(await p.innerText('.folder')));
  const [cad] = await Promise.all([p.waitForEvent('download'), p.click('text=Simpan semua')]); await cad.saveAs(`${S}/cek/prewed-${ukuran}.zip`); const asal = await data(); await p.evaluate(() => { localStorage.removeItem('jadiin.projects'); }); await p.reload(); await p.waitForTimeout(300);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('text=Pulihkan dari file')]); await fc.setFiles(`${S}/cek/prewed-${ukuran}.zip`); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'] || '[]').length === 1, null, { timeout: 15000 });
  const balik = await data(), rapi = (d) => JSON.stringify([d.templat, d.pasangan, d.gaya, d.episode[0].pw, d.episode[0].cerita.zaman, d.episode[0].cerita.penutup, d.episode[0].cerita.adegan.map((a) => [a.zaman, a.babak, a.detik, a.narasi, a.vid, a.rencana, a.tilik && { ...a.tilik, sig: 0 }])]); ok('cadangan pulih utuh', rapi(balik) === rapi(asal)); if (rapi(balik) !== rapi(asal)) console.log(rapi(asal).slice(0, 900), '\n', rapi(balik).slice(0, 900));
  const cekLagi = m.cek.length; await p.goto(`${U}#/p/${balik.id}/${balik.episode[0].id}`); await p.waitForSelector('.tahap'); await p.waitForTimeout(500); ok('hasil Pemeriksa ikut pulih', await p.evaluate(async () => { const { sudahDitilik } = await import('/js/prewed.js'), e = JSON.parse(localStorage['jadiin.projects'])[0].episode[0]; return e.cerita.adegan.every((a) => sudahDitilik(e, a)); }) && m.cek.length === cekLagi);
  await p.goto(U + '#/'); await p.poster('cerita'); await p.waitForSelector('#ide'); ok('prewedding tidak ikut di pilihan "untuk proyek"', await p.locator('#untuk').count() === 0);
  // Versi baru dengan wajah yang sama
  await p.goto(`${U}#/prewed/${balik.id}`); await p.waitForSelector('.prewed'); ok('versi baru: nama terkunci, tanpa foto', await p.isDisabled('#pn0') && await p.locator('#izin').count() === 0); await cek('versi baru'); m.lukis = []; await utama(); await tunggu('Ceritanya oke'); d = await data(); ok('versi kedua di proyek yang sama', d.episode.length === 2); await utama(); await tunggu('Gambar semua'); ok('wajahnya dipakai lagi', m.lukis.length === 0);
  await selesai();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exit(1); });
