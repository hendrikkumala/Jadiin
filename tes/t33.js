// Rencana seminggu, contoh hasil, layar mendatar, dan Video momen yang digambar AI. node tes/t33.js [lebarxtinggi]
const { mulai, S, U } = require('./mock.js');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0;
  const foto = async (nama) => { await p.waitForTimeout(350); n++; await p.screenshot({ path: `${S}/cek/rencana-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]'));
  const diam = () => p.waitForSelector('.pita-kerja', { state: 'detached' });

  const siapkan = (tim = true) => p.evaluate((tim) => { localStorage.clear(); sessionStorage.clear(); if (!tim) return; localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: { prov: 'openrouter', id: 'nvidia/nemotron:free', nama: 'Nemotron', kat: 0, harga: '$0' } } }); }, tim);

  // ---------- Pengunjung baru ----------
  await p.goto(U); await siapkan(false); await p.reload(); await p.waitForSelector('.poster'); await foto('halaman depan pengunjung baru'); await p.click('.pintas >> text=Contoh hasil'); await p.waitForSelector('.contohku');
  const c = await p.evaluate(async () => { const { CONTOH } = await import('/js/contoh.js'), l = []; for (const x of CONTOH) for (const e of ['mp4', 'webp']) { const r = await fetch(`aset/film/${x.file}.${e}`); l.push(r.ok && (await r.blob()).size < 2.5e6); } return { n: CONTOH.length, l, video: document.querySelectorAll('video').length }; });
  ok('contohnya ada semua, kecil, dan belum diunduh', c.n >= 3 && c.l.every(Boolean) && c.video === 0, JSON.stringify(c));
  await p.click('.contohku >> nth=0 >> .bingkaicontoh button'); await p.waitForSelector('.contohku video'); await p.click('.contohku >> nth=1 >> .bingkaicontoh button'); ok('hanya satu contoh yang berputar', await p.$$eval('.contohku video', (l) => l.length) === 1);
  await p.click('.contohku:has-text("Bersin Gembul") >> text=Buat seperti ini'); ok('contohnya mengisi formulir', /Gajah kecil/.test(await p.inputValue('#ide')) && !await p.$('.contohku video'));
  await p.goto(`${U}#/contoh`); await p.waitForSelector('.gridcontoh'); const lebar = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth); ok('halaman contoh tidak melebar', lebar); await p.screenshot({ path: `${S}/cek/rencana-${ukuran}-contoh.png`, fullPage: true });

  // ---------- Rencana seminggu ----------
  await siapkan(); await p.goto(U); await p.reload(); await p.fill('#ide', 'Kucing penjelajah yang takut air'); m.mode = 'hold'; await p.click('.pintas >> text=Rencana seminggu'); await p.waitForSelector('.rencana .pita-kerja');
  ok('langsung bekerja di halaman proyek', /^#\/p\/[\w-]+$/.test(new URL(p.url()).hash) && /tujuh ide/.test(await p.textContent('.rencana')));
  await foto('rencana disusun').catch(() => {}); m.mode = 'ok'; m.hold(); await p.waitForSelector('.rencana ol'); const d1 = (await data())[0];
  ok('tujuh ide, topiknya dibaca', d1.rencana.length === 7 && d1.episode.length === 0 && d1.nama === 'Petualangan Oyen' && /takut air/.test(m.calls[0].t) && await p.$$eval('.rencana li', (l) => l.length) === 7 && !await p.$('.rencana li h3 b'));
  await foto('tujuh ide');
  await p.goto(`${U}#/tanya`); await p.click('text=Status semua proyek'); const st = await p.textContent('.obrolan'); ok('Produser paham proyek yang baru berisi rencana', /Petualangan Oyen/.test(st) && !/undefined|NaN/.test(st), st.slice(-200)); const sebelum = m.calls.length; await p.fill('#tanya', 'Rencananya apa saja?'); await p.press('#tanya', 'Enter'); await p.waitForTimeout(700); ok('rencananya dibaca Produser', m.calls.length === sebelum + 1 && /Rencana seminggu: 7 ide, 0 sudah jadi episode/.test(m.calls.at(-1).t)); m.calls.splice(sebelum); await p.goto(`${U}#/p/${d1.id}`); await p.waitForSelector('.rencana ol');
  await p.click('.rencana li:nth-child(3) >> text=Ganti ide'); await p.waitForFunction(() => /hari 2\.1/.test(document.querySelector('.rencana li:nth-child(3) h3').textContent)); const d2 = (await data())[0]; ok('satu ide diganti, yang lain tetap', d2.rencana.length === 7 && d2.rencana.filter((r, i) => r.id === d1.rencana[i].id).length === 6 && /Oyen hari 1\.5/.test(m.calls[1].t));
  await p.click('.rencana li:nth-child(2) >> text=Buat episode ini'); await p.waitForSelector('.papan'); await p.waitForSelector('.pita-kerja', { state: 'detached' }); const d3 = (await data())[0], e3 = d3.episode[0];
  ok('idenya langsung jadi naskah', d3.rencana[1].ep === e3.id && e3.pilih === 0 && !!e3.cerita && !m.calls.some((y) => /PENCARI IDE/.test(y.t)) && /peta nomor 2/.test(m.calls.at(-1).t));
  await p.goto(`${U}#/p/${d3.id}`); await p.waitForSelector('.rencana .sudah'); ok('di rencana jadi tautan episodenya', /Episode 1: /.test(await p.textContent('.rencana .sudah a')) && await p.$$eval('.rencana li:not(.sudah) button', (l) => l.length) === 12);
  await foto('rencana dengan satu episode');
  const cad = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'); const [q] = await C.pulihkan((await C.buatCadangan(M.semua())).blob); return q; }); ok('rencana ikut di cadangan', cad.rencana.length === 7 && cad.rencana[1].ep === e3.id && cad.episode[0].id === e3.id);
  m.mode = '402'; await p.click('.rencana li:nth-child(4) >> text=Ganti ide'); await p.waitForFunction(() => document.querySelector('.rencana [role=alert]')?.textContent); ok('gagal dijelaskan, rencananya tetap', (await data()).find((q) => q.id === d3.id).rencana.length === 7); m.mode = 'ok';

  // ---------- Digambar AI ----------
  await p.goto(`${U}#/momen`); await p.waitForSelector('.momen'); await p.click('.pilihmomen label:has-text("Anniversary")'); await p.click('.segmen label:has-text("Digambar AI")');
  ok('foto tidak diminta, gaya orang asli tidak ditawarkan', !await p.$('#mo-foto') && !(await p.$$eval('#mo-gaya option', (l) => l.map((y) => y.value))).includes('nyata'));
  await p.fill('#mo-untuk', 'Rani & Dimas'); await p.fill('#mo-angka', '25'); await p.fill('#mo-ciri', 'Rani berhijab'); await p.selectOption('#mo-layar', 'datar'); await foto('digambar AI');
  await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); let d = (await data()).find((q) => q.nama === 'Anniversary Rani & Dimas'), t = m.calls.findLast((y) => /VIDEO UCAPAN/.test(y.t))?.t || '';
  ok('memakai penulis cerita dengan aturan ucapan', /Rani berhijab/.test(t) && /25 tahun bersama/.test(t) && d.bentuk === 'datar' && !d.album && d.episode[0].cerita.salam.kecil === 'Baris kecil dari Penulis' && d.episode[0].cerita.karakter.length === 1);
  await foto('naskah digambar AI');
  m.lukis = []; await p.click('.bilah .utama'); await p.waitForTimeout(500);
  const pr = await p.evaluate(async () => { const P = await import('/js/pelukis.js'), M = await import('/js/simpan.js'), q = M.semua().find((y) => y.bentuk === 'datar'), e = q.episode[0]; return [P.perintahAdegan(q, e, e.cerita.adegan[0])].flat(9).map((y) => (typeof y === 'string' ? y : JSON.stringify(y))).join(' '); }).catch(String);
  ok('perintah gambarnya mendatar', /16:9/.test(pr) && !/9:16/.test(pr), pr.slice(0, 200));
  await p.evaluate((id) => { const l = JSON.parse(localStorage['jadiin.projects']), e = l.find((q) => q.id === id).episode[0]; e.setuju = e.karakterOk = true; localStorage['jadiin.projects'] = JSON.stringify(l); }, d.id); await p.reload(); await p.waitForSelector('.papan .layar');
  ok('mendatar tampil mendatar', await p.evaluate(() => { const r = document.querySelector('.papan .layar').getBoundingClientRect(); return r.width > r.height; })); await foto('gambar mendatar');
  ok('proyek tegak tidak berubah', !d3.bentuk);
  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join());
  await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
