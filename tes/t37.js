// Video edukasi: mencari sumber, mencocokkan fakta, tulisan penting, kartu penutup, materi sendiri, cadangan. node tes/t37.js [lebarxtinggi]
const { mulai, S, U, ARTIKEL, KATALOG } = require('./mock.js'), fs = require('fs');
const [ukuran = '390x844'] = process.argv.slice(2), [width, height] = ukuran.split('x').map(Number);
(async () => {
  const x = await mulai({ lipatan: true, viewport: { width, height } }), { p, m, ok, selesai } = x; let n = 0; m.dialog = true;
  const foto = async (nama) => { await p.waitForTimeout(350); n++; await p.screenshot({ path: `${S}/cek/edukasi-${ukuran}-${n}.png`, fullPage: true }); const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#layar .utama')].filter((e) => e.offsetParent).length]); ok(`${nama}: tidak melebar, satu tombol utama ${r}`, r[0] <= 0 && r[1] === 1); };
  const data = () => p.evaluate(() => JSON.parse(localStorage['jadiin.projects'] || '[]')), diam = () => p.waitForSelector('.pita-kerja', { state: 'detached' }), kabar = () => p.textContent('#ed-kabar'), utama = () => p.textContent('.bilah .utama');
  await p.goto(U); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; localStorage['jadiin.tim'] = JSON.stringify({ cara: 'sendiri', pilih: { penulis: { prov: 'openrouter', id: 'nvidia/nemotron:free', nama: 'Nemotron', kat: 0, harga: '$0' } } }); }); await p.reload();

  // ---------- Aturan pasti ----------
  const a = await p.evaluate(async (T) => {
    const E = await import('/js/edukasi.js'), N = await import('/js/naskahedukasi.js'), A = (t, l) => [...E.angka(t, l)].join();
    return { angka: [A('tujuh jam'), A('dua puluh lima'), A('seribu sembilan ratus empat puluh lima'), A('dua hal', true), A('dua jam', true), A('1.000 dan 2,5')], pas: E.cariKutipan(T, 'sebaiknya tidur 7 jam atau lebih'), karang: E.cariKutipan(T, 'tidur menyembuhkan semua penyakit manusia'), dekat: E.cariKutipan(T, 'Kurang tidur membuat otak sulit memusatkan sebuah perhatian'), sehat: ['Fungsi vitamin C', 'Kenapa langit biru'].map((topik) => E.soalSehat({ topik, sumber: [] })), janji: E.janjiEdu('Vitamin ini menyembuhkan flu, dijamin').length, ringkas: N.ringkasArtikel(T, 'kurang tidur'), cari: [N.kataCari('Kenapa kalau bergadang jadi susah fokus').join(' '), N.kataCari('Apa itu').join(' ')] };
  }, ARTIKEL.Tidur);
  ok('angka dibaca dari digit dan huruf', a.angka.join('|') === '7|25|1945||2|1000,1,2.5' || a.angka.join('|') === '7|25|1945||2|1000,2.5' || a.angka.join('|') === '7|25|1945||2|1000,1,2.5', a.angka.join('|'));
  ok('kutipan yang karangan ditolak, yang benar diganti kalimat aslinya', /^Orang dewasa .* pulih kembali\.$/.test(a.pas) && a.karang === '' && /ketelitian\.$/.test(a.dekat), JSON.stringify(a));
  ok('topik kesehatan dan janji sembuh dikenali', a.sehat.join() === 'true,false' && a.janji === 2); ok('daftar pustaka tidak ikut dibaca', !/rahasia|==/.test(a.ringkas) && /penyakit jantung/.test(a.ringkas)); ok('kata tanya dibuang dari pencarian', a.cari.join('|') === 'bergadang susah fokus|apa itu', a.cari.join('|'));

  // Temuan video contoh: HP yang dipegang tokoh lain di kamar lain ikut disebut, lalu tergambar tangan tanpa orangnya.
  const letak = await p.evaluate(async () => {
    const { letakKalimat } = await import('/js/pemeriksa.js'), B = ['bed', 'smartphone', 'whiteboard'], l = (...r) => r.map((rinci_en, i) => ({ benda: B[i], letak: i === 1 ? 'dipegang' : 'lainnya', rinci_en })), s = l('on the bedroom floor', "in Raka's hand", 'on the office wall');
    const c = { karakter: [{ nama: 'Oto' }, { nama: 'Raka' }], benda: B.map((nama) => ({ nama, ciri_en: `a ${nama}` })), adegan: [['a tiny office', ['Oto']], ['a dim bedroom beside an office', ['Oto', 'Raka']]].map(([latar_en, siapa]) => ({ narasi: 'x', latar_en, aksi_en: 'y', siapa, catat: { teks: 'x', saat: s, akhir: s } })) };
    return c.adegan.map((a) => letakKalimat({ cerita: c }, a));
  });
  ok('benda di ruangan lain atau di tangan tokoh yang tidak hadir tidak disebut ke Pelukis', !/bed|smartphone/.test(letak[0]) && /whiteboard/.test(letak[0]) && /bedroom floor.*Raka's hand.*office wall/.test(letak[1]), letak.join(' || '));

  // Di video aksi, tokoh yang sedang bicara ikut menggerakkan mulutnya. Jenis lain tetap diam.
  const mulut = await p.evaluate(async () => { const { perintahVideo } = await import('/js/gerak.js'), a = { narasi: 'Pagi itu cerah. Aku mau pulang sekarang juga!', ucap: [{ siapa: '', teks: 'Pagi itu cerah.' }, { siapa: 'Oto', teks: 'Aku mau pulang sekarang juga!' }], siapa: ['Oto'], aksi_en: 'x', suara: { detik: 5, teks: 'x' }, rencana: { gerak: ['He waves.', 'He jumps.'] } }, c = { karakter: [{ nama: 'Oto' }], adegan: [a] }; a.rencana.teks = a.narasi; return [{ cerita: c, edu: {} }, { cerita: c }].map((e) => perintahVideo({ gaya: '3d' }, e, a, 5)); });
  ok('mulut bergerak hanya saat tokohnya bicara', /He waves\.\n/.test(mulut[0]) && /He jumps\. Oto is talking here/.test(mulut[0]) && !/Nobody talks/.test(mulut[0]) && /Nobody talks/.test(mulut[1]) && !/talking here/.test(mulut[1]), mulut.join('\n---\n'));

  // ---------- Isian ----------
  await p.poster('edukasi'); await p.fill('#ed-topik', ''); await p.click('.kotak .utama'); ok('topik kosong ditegur di depan', /Tulis dulu topiknya/.test(await p.innerText('p.salah'))); await p.goto(U + '#/edukasi'); await p.waitForSelector('section.edukasi'); ok('isian edukasi terbuka', new URL(p.url()).hash === '#/edukasi' && await utama() === 'Cari sumbernya');
  await foto('formulir kosong'); await p.click('.bilah .utama'); ok('topik wajib diisi', /topiknya/.test(await kabar()) && !m.wiki);
  await p.click('.usul button >> nth=0'); ok('contoh topik mengisi kolomnya', /langit/.test(await p.inputValue('#ed-topik'))); await p.fill('#ed-topik', 'Kenapa bergadang bikin susah tidur');
  m.wikiSalah = 429; await p.click('.bilah .utama'); await p.waitForFunction(() => /membatasi/.test(document.getElementById('ed-kabar').textContent), null, { timeout: 12000 }); ok('Wikipedia penuh: dijelaskan, ditawari materi sendiri', /Materi sendiri/.test(await kabar()) && m.wiki.length === 2 && await p.inputValue('#ed-topik') !== ''); m.wikiSalah = 0;
  m.wikiKosong = true; await p.click('.bilah .utama'); await p.waitForSelector('#ed-hasil .awas'); ok('tidak ada artikelnya', /tidak punya artikel/.test(await p.textContent('#ed-hasil'))); m.wikiKosong = false;
  await p.fill('#ed-topik', 'Kenapa kurang tidur bikin susah fokus'); m.wiki = []; await p.press('#ed-topik', 'Enter'); await p.waitForSelector('.pilihartikel'); const w = m.wiki[0];
  ok('mencari kata pentingnya saja, tanpa data pengguna', w.gsrsearch === 'kurang tidur susah fokus' && w.origin === '*' && !/RAHASIA/.test(JSON.stringify(m.wiki)));
  ok('artikel yang nyambung sudah dicentang, halaman disambiguasi dibuang', (await p.$$eval('.pilihartikel input', (l) => l.map((y) => y.checked))).join() === 'false,true' && !/disambiguasi/.test(await p.textContent('.pilihartikel')), await p.textContent('.pilihartikel'));
  ok('tautan artikelnya aman', await p.$eval('.pilihartikel a', (y) => y.href.startsWith('https://id.wikipedia.org/') && /noopener/.test(y.rel)) && await utama() === 'Jadiin'); await foto('sumber ditemukan');
  await p.click('#as1'); await p.click('.bilah .utama'); ok('paling sedikit satu artikel', /satu artikel/.test(await kabar())); await p.click('#as1');
  await p.fill('#ed-topik', 'Kenapa kurang tidur bikin susah fokus ya'); ok('topik berubah: sumbernya dicari lagi', await utama() === 'Cari sumbernya' && !await p.isVisible('.pilihartikel')); await p.fill('#ed-topik', 'Kenapa kurang tidur bikin susah fokus'); ok('topik kembali: hasilnya masih ada', await p.isVisible('.pilihartikel'));
  await p.fill('#ed-cerita', 'Oyen jadi penjaga otak'); await p.selectOption('#ed-durasi', '30');

  // ---------- Naskah dan faktanya ----------
  // Percobaan pertama: kutipan karangan dan angka yang tidak ada di sumber. Penulis diminta membetulkan.
  let ke = 0; m.edu = (y) => { ke++; if (ke === 1) { y.adegan.forEach((z) => { z.ucap[0].siapa = 'Narator'; }); y.adegan[1].kutip = 'tidur membuat manusia bisa terbang tinggi sekali'; y.adegan[2].ucap[0].teks += ' Itu terjadi pada delapan puluh persen orang.'; } return y; };
  await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); let d = (await data())[0], e = d.episode[0], c = e.cerita; const tulis = m.calls.filter((y) => /VIDEO EDUKASI/.test(y.t));
  ok('Penulis menerima isi artikel, ceritanya, dan larangannya', /penyakit jantung yang lebih tinggi/.test(tulis[0].t) && !/dangdut|rahasia/.test(tulis[0].t) && /penjaga otak/.test(tulis[0].t) && /menjanjikan sembuh/.test(tulis[0].t));
  ok('kutipan karangan dan angka asing diminta ulang', tulis.length === 2 && /"kutip" adegan 2 tidak ada/.test(tulis[1].t) && /angka 80 di adegan 3/.test(tulis[1].t) && /narator terlalu banyak bicara/.test(tulis[1].t) && !/narator terlalu banyak bicara/.test(tulis[0].t), tulis[1]?.t.match(/Masalah: .{0,300}/)?.[0]);
  ok('proyeknya edukasi, tokohnya bicara', d.templat === 'edukasi' && d.ucap === true && e.edu.sumber.length === 1 && e.edu.sumber[0].judul === 'Tidur' && c.adegan.some((y) => y.ucap?.some((z) => z.siapa === 'Oyen')) && !c.cek.length);
  ok('tiap fakta punya kalimat asli dari sumbernya', c.adegan[1].fakta.ok === true && c.adegan[1].fakta.kutip === ARTIKEL.Tidur.split('\n')[1] && c.adegan[0].fakta.klaim === false && c.adegan[1].papan.besar === '7 jam', JSON.stringify(c.adegan[1].fakta));
  ok('kartu penutup, sumber, dan tanda kesehatan', c.salam.edu && c.salam.sehat && c.salam.poin.join('|') === 'Tidur minimal 7 jam|Kurang tidur bikin susah fokus' && c.salam.cek.ok && /Sumber: Wikipedia \(Tidur\)\. Info umum, bukan pengganti dokter\./.test(c.caption), c.caption);
  ok('naskah juga dicek kesinambungannya', m.cek.some((y) => y.jenis === 'PENJAGA KESINAMBUNGAN'));
  await p.click('.adegan > button >> nth=1'); ok('sumber tampil di adegannya', /Orang dewasa sebaiknya tidur 7 jam/.test(await p.textContent('.isifakta.cocok')) && /Wikipedia: Tidur/.test(await p.textContent('.isifakta')) && !await p.$('.perlucek')); await foto('naskah dengan sumber');
  await p.click('.adegan > button >> nth=0'); ok('adegan cerita tidak dituduh', !!await p.$('.isifakta.cerita'));
  // Pengguna mengubah kalimat dan tulisannya.
  await p.click('.adegan > button >> nth=1'); await p.fill('#narasi', 'Narator: Orang dewasa cukup tidur empat jam saja setiap malam.'); ok('kalimat yang diubah langsung ditandai', !!await p.$('.isifakta.basi') && await p.$$eval('.perlucek', (l) => l.length) === 1);
  await p.fill('.duaisi .isi >> nth=0', '4 jam'); await p.waitForTimeout(500); await p.click('.adegan > button >> nth=2'); await p.click('.adegan > button >> nth=1'); ok('tulisan penting tersimpan', await p.inputValue('.duaisi .isi >> nth=0') === '4 jam');
  m.faktaku = (y) => { y.adegan.forEach((z) => Object.assign(z, { fakta: true, sumber: 0, kutip: '', sesuai: false, masalah: 'Sumber menulis 7 jam, bukan 4 jam.' })); return y; }; const dulu = m.calls.length;
  await p.click('.isifakta >> text=Cocokkan lagi'); await p.waitForSelector('.isifakta.tanpa'); await diam(); ok('yang salah dijelaskan, hanya adegan itu yang dicek', /Sumber menulis 7 jam/.test(await p.textContent('.isifakta')) && m.calls.length === dulu + 1 && JSON.parse(/^KALIMAT <<<(.+)>>>$/m.exec(m.calls.at(-1).t)[1]).length === 1);
  ok('bilahnya memberi tahu', /1 adegan belum terbukti/.test(await p.textContent('.bilah')) && /Adegan 2/.test(await p.textContent('.daftarperlu'))); await foto('fakta salah');
  await p.click('.bilah .utama'); await p.waitForSelector('#yakin[open]'); ok('setuju dengan fakta salah ditanya dulu', /belum terbukti/.test(await p.textContent('#yakin-teks'))); await p.click('#yakin button[value=batal], #yakin button:not(#yakin-ya)'); ok('belum disetujui', !(await data())[0].episode[0].setuju);
  await p.fill('#narasi', 'Narator: Vitamin ini menyembuhkan penyakit jantung.'); ok('janji sembuh langsung ditolak tanpa AI', /menyembuhkan/.test(await p.textContent('.isifakta.tanpa'))); m.faktaku = null;
  await p.fill('#narasi', 'Narator: Orang dewasa butuh tidur tujuh jam setiap malam.'); await p.fill('.duaisi .isi >> nth=0', '7 jam'); await p.waitForTimeout(500); await p.click('.isifakta >> text=Cocokkan lagi'); await p.waitForSelector('.isifakta.cocok'); await diam(); ok('setelah dibetulkan lolos', !await p.$('.perlucek') && !await p.$('.daftarperlu'));
  await p.click('.bilah .utama'); await p.waitForFunction(() => JSON.parse(localStorage['jadiin.projects'])[0].episode[0].setuju); ok('naskah disetujui', true);

  // ---------- Film ----------
  await p.evaluate(async (im) => {
    const F = await import('/js/foto.js'), M = await import('/js/simpan.js'), q = M.semua()[0], e = q.episode[0], b = new Blob([Uint8Array.from(atob(im), (c) => c.charCodeAt(0))], { type: 'image/jpeg' });
    for (const a of e.cerita.adegan) a.foto = await F.simpanFoto(b); Object.assign(e, { karakterOk: true, gambarOk: true, sunyi: true, suaraOk: true }); M.simpan(q);
  }, fs.readFileSync(`${__dirname}/data/fx-a.jpg`).toString('base64'));
  await p.reload(); await p.waitForSelector('.tabvideo'); await p.click('.tabvideo button:has-text("Teks")'); await p.click('summary:has-text("Kartu penutup")'); await p.waitForSelector('#poin0'); ok('kartu penutup bisa diubah di tab Teks', await p.inputValue('#salam') === 'Tidur dulu, bro' && await p.inputValue('#poin1') === 'Kurang tidur bikin susah fokus' && /info umum/.test(await p.textContent('.panelvideo')));
  await p.fill('#judulfilm', 'Otakmu Lembur'); await p.waitForTimeout(400); ok('judul di awal video bisa diganti', (await data())[0].episode[0].cerita.judul === 'Otakmu Lembur');
  await p.fill('#poin2', 'Taruh HP sebelum tidur'); await foto('tab Teks');
  const f = await p.evaluate(async () => {
    const F = await import('/js/film.js'), M = await import('/js/simpan.js'), q = M.semua()[0], e = q.episode[0], f = await F.siapkan(q, e, e.film, []), k = document.createElement('canvas'); k.width = 540; k.height = 960; const c = k.getContext('2d', { willReadFrequently: true });
    const isi = (t) => { F.lukis(c, f, t, k.width, k.height); return c.getImageData(0, 0, k.width, k.height).data; }, beda = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 16) if (Math.abs(a[i] - b[i]) > 40) n++; return n; };
    const b = f.babak[1], t = b.mulai + b.lama - 0.4, ada = isi(t).slice(), sama = isi(t).slice(); f.atur = { ...e.film, papan: false }; const tanpa = isi(t).slice(); f.atur = e.film;
    const A = f.salam.mulai + 4.8, foto = [t, A].map((w) => { isi(w); return k.toDataURL('image/jpeg', 0.85); }), tutup = isi(A).slice(), sehat = e.cerita.salam.sehat; e.cerita.salam.sehat = false; const biasa = isi(A).slice(); e.cerita.salam.sehat = sehat;
    k.width = 960; k.height = 540; foto.push(...[t, A].map((w) => { isi(w); return k.toDataURL('image/jpeg', 0.85); }));
    return { lama: f.salam.lama, sama: beda(ada, sama), papan: beda(ada, tanpa), sehat: beda(tutup, biasa), foto };
  });
  f.foto.forEach((y, i) => fs.writeFileSync(`${S}/cek/edukasi-film-${i}.jpg`, Buffer.from(y.split(',')[1], 'base64')));
  ok('tulisan penting tampil dan bisa dimatikan', f.papan > 800 && f.sama === 0, JSON.stringify([f.papan, f.sama])); ok('kartu penutup lebih lama, tanda kesehatannya terlihat', f.lama > 5 && f.sehat > 200, f.sehat);

  // ---------- Papannya menghindari wajah ----------
  const timLama = await p.evaluate(() => { const t = localStorage['jadiin.tim'], x = JSON.parse(t); x.pilih.pemeriksa = { prov: 'openrouter', id: 'openai/gpt-6-luna', nama: 'GPT-6 Luna', kat: 2, harga: 'x', lihat: true }; localStorage['jadiin.tim'] = JSON.stringify(x); return t; }); m.katalog = KATALOG;
  m.lihat = (t) => (/"kepala"/.test(t) ? { kepala: { atas: 40, bawah: 300 } } : {});
  const muka = await p.evaluate(async () => {
    const F = await import('/js/film.js'), M = await import('/js/simpan.js'), P = await import('/js/pemeriksa.js'), q = M.semua()[0], e = q.episode[0], a = e.cerita.adegan[1];
    await P.periksaGambar(q, e, { kabar() {}, signal: new AbortController().signal }); const baca = a.lihat?.kepala;
    const f = await F.siapkan(q, e, e.film, []), k = document.createElement('canvas'), b = f.babak[1], t = b.mulai + b.lama - 0.4;
    // Tengah papannya, 0–1 dari tepi atas: dibandingkan dengan gambar yang sama tanpa papan.
    const tengah = (w, h) => { k.width = w; k.height = h; const c = k.getContext('2d', { willReadFrequently: true }), isi = (atur) => { f.atur = atur; F.lukis(c, f, t, w, h); return c.getImageData(0, 0, w, h).data; }, x = isi(e.film).slice(), y = isi({ ...e.film, papan: false }); let n = 0, s = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) > 40) { n++; s += Math.floor(i / 4 / w); } return +(s / n / h).toFixed(3); };
    const l = { baca, wajahAtas: tengah(540, 960) }; a.lihat.kepala = [0.35, 0.65]; l.wajahTengah = tengah(540, 960); a.papan.letak = 'bawah'; l.pilihBawah = tengah(540, 960); l.datar = tengah(960, 540); a.lihat.kepala = [0.04, 0.3]; a.papan.letak = 'atas'; l.pilihAtas = tengah(540, 960); delete a.papan.letak; M.simpan(q); return l;
  });
  await p.evaluate((t) => { localStorage['jadiin.tim'] = t; }, timLama); m.lihat = null; const sj = JSON.stringify(muka); ok(`Pemeriksa mencatat letak kepala: ${sj}`, muka.baca?.join() === '0.04,0.3'); ok('papannya pindah ke bawah kalau menutupi wajah', muka.wajahAtas > 0.5 && muka.wajahAtas < 0.66 && muka.wajahTengah < 0.25); ok('pilihan pengguna menang', muka.pilihBawah > 0.5 && muka.pilihAtas < 0.25 && muka.datar > 0.4);

  // ---------- Cadangan ----------
  const cad = await p.evaluate(async () => { const C = await import('/js/cadangan.js'), M = await import('/js/simpan.js'); const [q] = await C.pulihkan((await C.buatCadangan(M.semua())).blob), a = M.semua().find((y) => y.id !== q.id), s = (y) => JSON.stringify([y.templat, y.episode[0].edu, y.episode[0].cerita.salam, y.episode[0].cerita.adegan.map((z) => [z.papan, z.fakta, z.lihat?.kepala])]); return { sama: s(a) === s(q), a: s(a).slice(0, 900), q: s(q).slice(0, 900) }; });
  ok('cadangan utuh', cad.sama, `${cad.a}\n${cad.q}`);

  // ---------- Materi sendiri dan versi baru ----------
  await p.goto(`${U}#/p/${d.id}`); await p.waitForSelector('text=Versi baru'); ok('halaman proyek menyebut jenisnya', /Edukasi, kenapa bisa begitu, untuk umum/.test(await p.textContent('#layar')));
  await p.click('text=Versi baru'); await p.waitForSelector('.edukasi'); ok('versi baru di proyek yang sama', new URL(p.url()).hash === `#/edukasi/${d.id}` && !await p.$('#ed-gaya'));
  await p.click('.segmen label:has-text("Materi sendiri")'); await p.fill('#ed-topik', 'Tidur cukup'); await p.click('.bilah .utama'); ok('materi wajib diisi', /materinya/.test(await kabar())); await p.fill('#ed-materi', ARTIKEL.Tidur.split('\n').slice(0, 2).join('\n') + '\nKurang tidur membuat otak sulit memusatkan perhatian pada pekerjaan.\nTidur kurang dari 7 jam dikaitkan dengan risiko diabetes, tekanan darah tinggi, dan penyakit jantung.');
  await p.click('.bilah .utama'); ok('asal materinya wajib', /dari mana/.test(await kabar())); await p.fill('#ed-dari', 'Buku IPA kelas 5'); await foto('materi sendiri'); const wk = m.wiki.length; await p.click('.bilah .utama'); await p.waitForSelector('.papan'); await diam(); d = (await data()).find((y) => y.id === d.id);
  ok('materi sendiri tidak memakai Wikipedia', m.wiki.length === wk && d.episode.length === 2 && d.episode[1].edu.sendiri && /Sumber: Buku IPA kelas 5\./.test(d.episode[1].cerita.caption) && await p.$$eval('.isifakta a', (l) => l.length) === 0);
  ok('kunci tidak bocor, tanpa galat', !m.bocor && !m.errs.length, m.errs.join());
  await selesai();
})().catch((e) => { console.log('ERR', e.stack); process.exit(1); });
