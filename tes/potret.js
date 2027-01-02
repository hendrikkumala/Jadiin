// Membuat semua foto layar di halaman tutorial (aset/tutorial). Gratis, karena providernya tiruan.
//   node tes/potret.js            semua tutorial
//   node tes/potret.js iklan      satu tutorial saja
// Contohnya karangan: tes/data/potret (cadangan proyek yang sudah dikecilkan, foto produk, dan foto album). Jalankan lagi kalau tampilan yang difoto berubah.
const http = require('http'), fs = require('fs'), path = require('path');
const AKAR = path.join(__dirname, '..'), D = path.join(__dirname, 'data/potret'), KE = path.join(AKAR, 'aset/tutorial'), PORT = Number(process.env.PORT_TES) || 8131; process.env.PORT_TES = String(PORT);
const { mulai, U, KATALOG } = require('./mock.js');
const JENIS = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', mp3: 'audio/mpeg', json: 'application/json' };
const server = http.createServer((q, r) => { let f = path.normalize(path.join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!f.startsWith(AKAR)) return r.writeHead(403).end(); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); fs.readFile(f, (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': JENIS[path.extname(f).slice(1)] || 'application/octet-stream' }).end(b))); });
const TINGGI = 488; // potongan layar yang difoto, dari layar HP 390 x 844

async function siap(buka) {
  const x = await mulai({ lipatan: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), { p, m } = x; m.katalog = KATALOG; m.saldo = { total_credits: 10, total_usage: 2.6 };
  const kosong = await p.context().newPage(); await kosong.goto('about:blank');
  let n = 0;
  // Menerangi satu bagian, lalu memotret sekitarnya.
  const foto = async (id, sasaran, geser = 0) => {
    await p.evaluate((s) => { document.querySelector('#sorot')?.remove(); document.activeElement?.blur?.(); if (s) { const e = typeof s === 'string' ? document.querySelector(s) : null; if (e && !e.closest('.bilah')) scrollTo(0, scrollY + e.getBoundingClientRect().top - 150); } }, sasaran || '');
    await p.waitForTimeout(350);
    const y = await p.evaluate(({ s, T, geser }) => {
      const l = s ? [...document.querySelectorAll(s)].filter((e) => e.offsetParent) : []; if (!l.length) return Math.max(0, geser);
      const r = l.map((e) => e.getBoundingClientRect()), a = Math.min(...r.map((q) => q.top)), b = Math.max(...r.map((q) => q.bottom)), kiri = Math.min(...r.map((q) => q.left)), kanan = Math.max(...r.map((q) => q.right)), d = document.createElement('div'); d.id = 'sorot';
      Object.assign(d.style, { position: 'fixed', zIndex: 99, left: `${Math.max(4, kiri - 7)}px`, top: `${a - 7}px`, width: `${Math.min(innerWidth - 4, kanan + 7) - Math.max(4, kiri - 7)}px`, height: `${b - a + 14}px`, borderRadius: '16px', border: '3px solid #ff6b2b', boxShadow: '0 0 0 4px rgba(255,107,43,.28), 0 0 0 2000px rgba(8,10,12,.42)', pointerEvents: 'none', boxSizing: 'border-box' }); (l[0].closest('dialog') || document.body).append(d);
      return Math.min(innerHeight - T, Math.max(0, (a + b) / 2 - T / 2 + geser));
    }, { s: sasaran, T: TINGGI, geser });
    const png = await p.screenshot({ clip: { x: 0, y, width: 390, height: TINGGI } }); await p.evaluate(() => document.querySelector('#sorot')?.remove());
    const u = await kosong.evaluate(async (s) => { const g = await createImageBitmap(await (await fetch(s)).blob()), k = document.createElement('canvas'); k.width = 560; k.height = 700; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(g, 0, 0, 560, 700); return k.toDataURL('image/webp', 0.84); }, `data:image/png;base64,${png.toString('base64')}`);
    fs.writeFileSync(path.join(KE, `${id}.webp`), Buffer.from(u.split(',')[1], 'base64')); n++; console.log('foto', id);
  };
  const bersih = async (kunci = true) => { await p.goto(U); await p.evaluate((kunci) => { for (const k of Object.keys(localStorage)) if (k.startsWith('jadiin.')) localStorage.removeItem(k); if (kunci) localStorage['jadiin.key.openrouter'] = 'sk-or-RAHASIA'; }, kunci); if (kunci) await p.evaluate(async () => { const T = await import('/js/tim.js'); await T.pasangPaket('bagus'); }); await p.reload(); };
  // Memulihkan proyek contoh, lalu mengubah tahapnya.
  const contoh = async (nama) => { await bersih(); const b = fs.readFileSync(path.join(D, `${nama}.jadiin`)).toString('base64'); await p.evaluate(async (b) => { const C = await import('/js/cadangan.js'), S = await import('/js/simpan.js'), L = await import('/js/cahaya.js'); const l = await C.pulihkan(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])); l.forEach((q) => { q.episode.forEach((e) => { if (e.cerita && L.punyaCahaya(q, e)) L.cahayaSemua(q, e).forEach((v, i) => { e.cerita.adegan[i].sinar = v || 'biasa'; }); }); S.simpan(q); }); }, b); }; // gambarnya dianggap baru, jadi tidak ada keterangan "sebelum ada pilihan cahaya"
  const tahap = async (ubah) => { await p.evaluate((f) => { const l = JSON.parse(localStorage['jadiin.projects']); (0, eval)(`(${f})`)(l[0], l[0].episode[0]); localStorage['jadiin.projects'] = JSON.stringify(l); }, ubah.toString()); const [q] = await p.evaluate(() => JSON.parse(localStorage['jadiin.projects']).map((q) => [q.id, q.episode[0].id])); await p.goto(`${U}#/p/${q[0]}/${q[1]}`); await p.reload(); await p.waitForSelector('.tahap'); await p.waitForTimeout(400); };
  const diam = () => p.waitForSelector('.pita-kerja', { state: 'detached', timeout: 60000 });
  const file = async (tombol, l) => { const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click(tombol)]); await f.setFiles(l.map((x) => path.join(D, x))); await p.waitForTimeout(900); };
  // Menaruh satu bagian tepat di atas potongan foto, untuk tombol yang menempel di bawah layar.
  const atasi = (s) => p.evaluate(([s, y]) => scrollTo(0, scrollY + document.querySelector(s).getBoundingClientRect().top - y), [s, 844 - TINGGI + 10]);
  const tab = (nama) => p.locator('.tabvideo button', { hasText: nama }).click();
  try { await buka({ p, m, foto, bersih, contoh, tahap, diam, file, tab, atasi }); } finally { if (m.errs.length) console.log('GALAT', m.errs.join(' | ')); await p.context().browser().close(); }
  return n;
}

const TUTORIAL = {
  async naskah({ p, m, foto, bersih, diam }) {
    const NASKAH = `Gembul dan Tikar Terbang

Pagi itu Gembul bangun dengan hidung yang gatal sekali. Di luar, Nenek Sari sedang menyusun jagung di atas tikar merah untuk pesta panen nanti sore.
Gembul: Nek, aku bantu ya.
Nenek Sari: Boleh, asal jangan bersin.
[Seekor lebah kecil hinggap di ujung belalai Gembul]
Gembul menahan napas. Satu detik, dua detik. Hatchi! Tikar merah melayang tinggi, membawa semua jagung dan juga Nenek Sari yang masih duduk di atasnya.
Orang-orang di sawah menunjuk ke langit. Gembul berlari sekencang-kencangnya sambil berteriak minta maaf.

Dari atas, Nenek melihat sesuatu yang aneh. Di balik bukit, awan hitam pekat sedang berjalan cepat menuju desa. Kalau hujan turun sekarang, seluruh panen yang dijemur akan rusak.
Nenek Sari: Gembul! Lihat ke bukit!
Gembul menoleh dan langsung mengerti. Ia mengumpulkan semua keberanian yang ia punya, lalu menggelitik hidungnya sendiri dengan daun.
Hatchi yang paling besar sepanjang sejarah desa itu meniup awan hitam sampai ke laut.

Tikar turun perlahan di depan rumah. Semua jagung masih utuh.
Gembul: Maaf soal tikarnya, Nek.
Nenek Sari: Tikarnya tidak apa-apa. Nenek malah mau naik lagi.
Sejak hari itu, setiap musim panen, orang desa selalu menyiapkan satu lembar tikar dan satu kotak tisu, khusus untuk Gembul.`;
    m.peta = (x) => ({ ...x, judul: 'Gembul dan Tikar Terbang', jenis: 'anak', tokoh: [{ nama: 'Gembul', ciri: 'Gajah kecil abu-abu, kaus bergaris merah putih', ciri_en: 'small grey elephant calf, red and white striped shirt', kunci_en: 'big ears', tinggi: 55, sifat: 'penakut tapi baik', cara: 'kalimat pendek', suara: 'anak laki-laki' }, { nama: 'Nenek Sari', ciri: 'Nenek berambut putih, kebaya hijau', ciri_en: 'old woman, white hair in a bun, green kebaya', kunci_en: 'white bun', tinggi: 100, sifat: 'sabar dan jahil', cara: 'santai', suara: 'perempuan tua' }], episode: x.episode.map((y, i) => ({ ...y, judul: ['Tikar yang Melayang', 'Awan di Balik Bukit', 'Nenek Mau Naik Lagi'][i] || `Bagian ${i + 1}` })) });
    m.adeganku = (x) => ({ ...x, karakter: x.karakter.map((k) => ({ ...k, ciri: k.nama })), adegan: x.adegan.map((a, i) => ({ ...a, gambar: ['Gembul duduk di tempat tidur sambil menggosok hidungnya.', 'Nenek Sari menyusun jagung di tikar merah, Gembul berdiri di sampingnya.', 'Gembul menahan napas, seekor lebah hinggap di ujung belalainya.', 'Tikar merah melayang bersama jagung dan Nenek Sari.'][i] || 'Gembul berlari di pematang sawah sambil melihat ke langit.' })), caption: 'Satu bersin, satu tikar terbang.', tagar: ['ceritaanak', 'gembul'] });
    await bersih(); await p.waitForSelector('.punyanaskah'); await foto('naskah-1', '.punyanaskah', 30); await p.click('.punyanaskah'); await p.waitForSelector('#nk-teks'); await p.fill('#nk-teks', NASKAH); await p.waitForTimeout(500); await p.evaluate(() => { document.activeElement.blur(); document.querySelector('#nk-teks').scrollTop = 0; }); await foto('naskah-2', '#nk-teks');
    await p.selectOption('#nk-durasi', '45'); await p.waitForTimeout(200); await p.evaluate(() => scrollTo(0, scrollY + document.querySelector('.aturnaskah').getBoundingClientRect().top - 150)); await foto('naskah-3', '.aturnaskah .atur, .aturnaskah .segmen');
    await p.click('#nk-pecah'); await p.waitForSelector('#nk-jadi'); await p.waitForTimeout(400); await p.evaluate(() => scrollTo(0, scrollY + document.querySelector('.episodenaskah').getBoundingClientRect().top - 190)); await foto('naskah-4', '.episodenaskah > li:first-child');
    await p.locator('.episodenaskah summary').first().click(); await p.waitForTimeout(250); await p.evaluate(() => scrollTo(0, scrollY + document.querySelector('.bacanaskah').getBoundingClientRect().top - 190)); await foto('naskah-5', '.bacanaskah li:nth-child(2) button');
    await p.click('#nk-jadi'); await p.waitForSelector('.papan', { timeout: 30000 }); await diam(); await p.waitForTimeout(400); await p.evaluate(() => scrollTo(0, 0)); await foto('naskah-6', '#narasi');
    const q = await p.evaluate(() => { const x = JSON.parse(localStorage['jadiin.projects'])[0]; return [x.id, x.episode[1].id]; }); await p.goto(`${U}#/p/${q[0]}/${q[1]}`); await p.waitForSelector('.naskahepisode'); await p.waitForTimeout(300); await foto('naskah-7', '.bilah .utama', -60);
    await bersih(); await p.goto(`${U}#/tanya`); await p.waitForSelector('.menuchat'); await p.fill('#tanya', 'kartun 45 detik, latarnya desa di pegunungan'); const [c] = await Promise.all([p.waitForEvent('filechooser'), p.click('#pd-lampir')]); await c.setFiles({ name: 'Gembul.txt', mimeType: 'text/plain', buffer: Buffer.from(NASKAH) }); await p.waitForSelector('.langkahchat .opsi'); await p.waitForTimeout(400); await foto('naskah-8', '.obrolan > :first-child', 60);
  },
  async ppt({ p, foto, bersih }) {
    // Presentasinya karangan (tes/data/ppt).
    const diam = () => p.waitForFunction(() => document.querySelector('#pp-panggung')?.dataset.siap === 'ya'), ke = (s, y = 90) => p.evaluate(([s, y]) => scrollTo(0, scrollY + document.querySelector(s).getBoundingClientRect().top - y), [s, y]); await bersih(); await p.poster('ppt'); await p.evaluate(() => { document.querySelector('.poster').scrollLeft = 9999; }); await foto('ppt-1', '.poster [data-v=ppt]'); await p.goto(`${U}#/ppt`); await p.waitForSelector('#pp-file'); const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('#pp-file')]); await f.setFiles(path.join(__dirname, 'data/ppt/dasar.pptx')); await p.waitForSelector('#pp-buat'); await diam(); await p.evaluate(() => { document.querySelector('#pp-kabar').textContent = ''; });
    await p.click('[name=pp-model][value=tokoh] + span'); await diam(); await foto('ppt-2', '.modelppt'); await p.click('[data-tokoh=kapibara]'); await diam(); const bilah = (v) => p.evaluate((v) => document.querySelectorAll('.bilah,.nav').forEach((e) => { e.style.visibility = v; }), v); await bilah('hidden'); await ke('.pilihtokoh'); await foto('ppt-3', 'h3 + .pilihtokoh:nth-of-type(1) button:nth-child(-n+12)'); await ke('.pilihlatar'); await foto('ppt-4', '.pilihlatar button:nth-child(-n+6)'); await bilah('');
    await p.click('.pitappt [data-no="2"]'); await diam(); if (!await p.evaluate(() => document.querySelector('#pp-slide').open)) await p.click('#pp-slide > summary'); await p.waitForTimeout(300); await foto('ppt-5', '.pitappt', 40); await p.click('[name=pp-cara][value=ai] + span'); await diam(); await foto('ppt-6', 'fieldset:has([name=pp-cara])', 40); await p.click('[name=pp-cara][value=teks] + span'); await diam(); await p.evaluate(() => scrollTo(0, 130)); await p.waitForTimeout(200); await foto('ppt-7', '#pp-buat');
  },
  async edit({ p, m, foto, bersih, file }) {
    const ke = (d) => p.evaluate((d) => { const [a, b] = [...document.querySelectorAll('.pot.l-utama')].map((e) => parseFloat(e.style.left)); document.querySelector('.jalanku').scrollLeft = d * (b - a) / 6; }, d).then(() => p.waitForTimeout(700)), pot = (q, n = 0) => p.evaluate(([q, n]) => document.querySelectorAll(q)[n].click(), [q, n]).then(() => p.waitForTimeout(250)), alat = (k) => p.click(`.alatku [data-alat=${k}]`).then(() => p.waitForTimeout(300)), tutup = () => p.click('.kepalalembar .tautan'), selesai = async () => { if (await p.$('.selesaiku')) await p.click('.selesaiku'); };
    await bersih(); await p.poster('edit'); await p.evaluate(() => { document.querySelector('.poster').scrollLeft = 9999; }); await foto('edit-1', '.poster [data-v=edit]'); await p.goto(`${U}#/edit`); await p.waitForSelector('#ed-mulai'); await foto('edit-2', '#ed-mulai', 40); await p.locator('.mulaitemplat').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollTo(0, scrollY + document.querySelector('.mulaitemplat').getBoundingClientRect().top - 90)); await foto('edit-3', '.mulaitemplat .templatku', 20); await p.evaluate(() => scrollTo(0, 0));
    await file('#ed-mulai', ['Mercusuar.mp4', 'Perahu malam.mp4', 'Pantai pagi.mp4']); await p.waitForSelector('.pot.l-utama'); await p.fill('#ek-nama', 'Liburan ke Mercusuar'); await p.waitForTimeout(600); await ke(3);
    await pot('.pot.l-utama'); await foto('edit-5', '.pot.dipilih', 60); await selesai(); await alat('rapi'); await p.waitForSelector('#ek-rapi:not([disabled])'); await foto('edit-6', '#ek-rapi', -120); await tutup(); await ke(1); await alat('teks'); await p.fill('#ek-isi', 'Liburan ke Mercusuar'); await alat('gaya'); await p.click('.gayaku button:has-text("Kotak")'); await tutup(); await foto('edit-7', '.bingkaiku', 60);
    m.ucapan = (no) => [[['Halo,', 0.3, 0.7], ['kami', 0.7, 1], ['sudah', 1, 1.3], ['sampai', 1.3, 1.7], ['di', 1.7, 1.8], ['mercusuar!', 1.8, 2.5], ['Lihat,', 3.2, 3.6], ['lampunya', 3.6, 4.2], ['mulai', 4.2, 4.5], ['menyala.', 4.5, 5.2]], [['Ombaknya', 0.5, 1.1], ['tenang', 1.1, 1.6], ['malam', 1.6, 2], ['ini.', 2, 2.4]], [['Paginya,', 0.4, 1], ['kami', 1, 1.3], ['jalan', 1.3, 1.6], ['di', 1.6, 1.7], ['pantai.', 1.7, 2.3]]][no - 1] || [];
    await selesai(); await alat('sub'); await p.click('#ek-sub:not([disabled])'); await p.waitForSelector('.kalimatku textarea'); await p.waitForTimeout(5400); await foto('edit-8', '.lembarku .kalimatku', -90); await tutup(); await selesai(); await ke(8); await alat('stiker'); await p.click('[data-stiker=hati]'); await p.waitForSelector('.pot.l-atas'); await p.waitForTimeout(400); await alat('gerak'); await p.click('.lembarku button:has-text("Jalan ke kanan")'); await p.waitForTimeout(300); await tutup(); await p.waitForTimeout(5200); await foto('edit-10', '.bingkaiku', 120); await p.locator('.alatku [data-alat=buang]').scrollIntoViewIfNeeded(); await alat('buang');
    await selesai(); await ke(1); await alat('lagu'); await p.click('.kisiku button:has-text("Hangat")'); await selesai(); await alat('suara'); await p.fill('#ek-baca', 'Malamnya, kami naik perahu ke tengah laut.'); await foto('edit-9', '.lembarku'); await tutup();
    await ke(8); await alat('efek'); await p.click('.lembarku button:text-is("Hujan")'); await tutup(); await pot('.sambungku'); await p.click('.lembarku .segmen span:has-text("Memudar")'); await p.waitForTimeout(300); await foto('edit-11', '.lembarku .segmen', -60); await tutup(); await selesai(); await ke(9); await foto('edit-14', '#ek-simpan'); await ke(7); await foto('edit-4', '.garisku', -60);
    const klip = (media, dari, sampai) => ({ asal: '', media, dari, sampai, laju: 1, volume: 100, sambung: 'pudar', filter: 'tanpa', kamera: 'tenang' }); m.rancang = () => ({ jawaban: 'Kupadatkan jadi 12 detik, kasih judul, dan hujan di adegan perahu.', ubah: ['video', 'teks', 'efek'], video: [klip('M1', 1, 5), klip('M2', 1, 5), klip('M3', 1, 5)], teks: [{ asal: 'T1', isi: 'Liburan ke Mercusuar', pada: '', geser: 0.3, lama: 3, tempat: 'bawah', besar: 120, gaya: 'kotak', warna: 'kuning' }], efek: [{ asal: 'E1', efek: 'hujan', pada: 'M2', geser: 0, lama: 0, kuat: 'sedang' }] });
    await alat('produser'); await p.fill('#ek-chat', 'jadi 12 detik, kasih judul, dan hujan pas adegan perahu'); await p.click('#ek-kirim'); await p.waitForSelector('#ek-pakai'); await p.waitForTimeout(500); await foto('edit-12', '.kartuedit');
    // Cukup panjang untuk "Jadi short": potongannya diulang, kalimatnya karangan.
    await p.evaluate(() => { const l = JSON.parse(localStorage['jadiin.edit']), E = l[0]; E.teks = []; E.efek = []; E.utama = [0, 1, 2].flatMap((n) => E.utama.map((k) => ({ ...k, id: `${k.id}${n}` }))); localStorage['jadiin.edit'] = JSON.stringify(l); }); await p.reload(); await p.waitForSelector('.pot.l-utama'); m.short = () => ({ bagian: [{ awal: 1, akhir: 4, judul: 'Lampu mercusuar mulai menyala', alasan: 'Langsung ke momen yang ditunggu' }, { awal: 6, akhir: 9, judul: 'Malam tenang di tengah laut', alasan: 'Suasananya berubah, bikin penasaran' }, { awal: 11, akhir: 12, judul: 'Pagi pertama di pantai', alasan: 'Penutup yang hangat' }] });
    await p.locator('.alatku [data-alat=short]').scrollIntoViewIfNeeded(); await alat('short'); await p.click('.isilembar .segmen span:has-text("15-30")'); await p.click('#ek-short:not([disabled])'); await p.waitForSelector('#ek-buatshort'); await p.waitForTimeout(5400); await foto('edit-13', '.usulshort', -60);
  },
  async mulai({ p, foto, bersih, contoh, tahap, diam, tab, atasi }) {
    const ide = 'Gajah kecil yang bersinnya terlalu kencang, tapi hari ini bersinnya justru dibutuhkan orang sekampung';
    await bersih(false); await p.fill('#ide', ide); await foto('mulai-1', '#ide', 40);
    await p.click('#ubah'); await p.waitForTimeout(300); await foto('mulai-2', '#atur .atur'); await p.click('#atur .utama');
    await p.click('.kotak .utama'); await p.waitForFunction(() => location.hash === '#/sambung'); await p.waitForTimeout(500); await foto('mulai-3', '#layar .utama');
    await contoh('gembul'); await tahap((q, e) => { delete e.cerita; delete e.pilih; delete q.gerak; for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; }); await foto('mulai-4', '.ide > :first-child');
    await contoh('gembul'); await tahap((q, e) => { for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; }); await foto('mulai-5', '#narasi');
    await tahap((q, e) => { e.setuju = true; }); await foto('mulai-6', '.sosok');
    await tahap((q, e) => { e.karakterOk = true; }); await foto('mulai-7', '.pitaadegan > button', -110);
    await tahap((q, e) => { e.gambarOk = true; }); await p.click('.bilah .utama'); await p.waitForTimeout(300); await diam(); await foto('mulai-8', '.atas .aksi button', 60);
    await p.click('.bilah .utama'); await p.waitForSelector('.studio'); await p.waitForTimeout(2500); await tab('Musik'); await foto('mulai-9', '.tabvideo', -90);
    // Dua adegan saja, supaya pembuatan videonya sebentar.
    await tahap((q, e) => { e.suaraOk = true; e.cerita.adegan.length = 2; e.cerita.adegan.forEach((a) => { a.vid = false; }); }); await p.waitForSelector('.studio'); await p.waitForTimeout(1500); await p.click('.bilah .utama'); await p.waitForSelector('.bilah a:has-text("Simpan video")', { timeout: 70000 }); await atasi('.studio'); await foto('mulai-10', '.bilah .aksi > :first-child');
  },
  async iklan({ p, foto, bersih, contoh, tahap, diam, file, tab, atasi }) {
    await bersih(); await p.poster('iklan'); await foto('iklan-2', '.poster [data-v=iklan]'); await p.goto(`${U}#/iklan`); await p.waitForSelector('section.iklan'); await file('#ik-foto', ['jus.jpg', 'jus-label.jpg']);
    await foto('iklan-1', '.barisfoto figure');
    await foto('iklan-3', '.pilihmomen');
    await p.fill('#ik-nama', 'Kebun Pagi'); await p.fill('#ik-apa', 'Jus jeruk botol'); await p.fill('#ik-unggul', 'Rasa jeruknya segar dan dingin. Pas diminum pagi hari.'); await p.fill('#ik-slogan', 'Bikin pagi cerah'); await p.fill('#ik-ajakan', 'Pesan di WhatsApp'); await foto('iklan-4', '#ik-nama, #ik-apa, #ik-unggul');
    await p.selectOption('#ik-lama', '15'); await foto('iklan-5', '.segmen');
    await contoh('iklan'); await tahap((q, e) => { q.gerak = 'semi'; delete e.gerak; for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; e.cerita.adegan.forEach((a, i) => { a.vid = i !== 1; }); }); await foto('iklan-6', '#narasi');
    await tahap((q, e) => { e.setuju = e.karakterOk = true; }); await p.locator('.pitaadegan > button').nth(1).click(); await p.waitForTimeout(300); await foto('iklan-7', '.papan figure.layar');
    await p.evaluate(async (b) => { const F = await import('/js/foto.js'), id = await F.simpanFoto(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/jpeg' })), l = JSON.parse(localStorage['jadiin.projects']); l[0].episode[0].cerita.adegan[2].foto = id; localStorage['jadiin.projects'] = JSON.stringify(l); }, fs.readFileSync(path.join(D, 'jus-adegan3.jpg')).toString('base64'));
    await tahap((q, e) => { e.gambarOk = true; }); await p.click('.bilah .utama'); await p.waitForTimeout(300); await diam(); await foto('iklan-8', '.atas .pilihsuara, .atas .aksi', 60);
    await p.click('.bilah .utama'); await p.waitForSelector('.studio'); await p.waitForTimeout(2500); await p.locator('.kendali input[type=range]').evaluate((r) => { r.value = String(Number(r.max) * 0.27); r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(500); await atasi('.studio'); await foto('iklan-9', '.bilah .utama');
    await tab('Efek'); await p.waitForTimeout(400); await foto('iklan-10', '.panelvideo .segmen');
    await tab('Teks'); await p.click('summary:has-text("artu penutup")'); await p.click('text=Lihat kartu penutup'); await p.waitForTimeout(700); await foto('iklan-11', '.tonton canvas');
  },
  async edukasi({ p, foto, bersih, contoh, tahap, diam, tab, atasi }) {
    await bersih(); await p.poster('edukasi'); await foto('edukasi-1', '.poster [data-v=edukasi]'); await p.goto(`${U}#/edukasi`); await p.waitForSelector('section.edukasi');
    await p.fill('#ed-topik', 'Bahaya bergadang'); await foto('edukasi-2', '.pilihmomen');
    await p.click('.bilah .utama'); await p.waitForSelector('.pilihartikel'); await p.locator('.pilihartikel div', { hasText: 'keadaan istirahat' }).locator('input').first().check(); await p.waitForTimeout(400); await foto('edukasi-3', '#ed-sumber .segmen, .pilihartikel');
    await p.fill('#ed-cerita', 'Oto, otak yang disuruh lembur karena Raka bergadang nonton video'); await foto('edukasi-4', '.pasangan .segmen, #ed-cerita');
    await contoh('edukasi'); await tahap((q, e) => { for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; }); await p.locator('.papan .adegan > button').nth(3).click(); await p.waitForTimeout(300); await foto('edukasi-5', '.isifakta');
    await tahap((q, e) => { e.setuju = true; }); await foto('edukasi-6', '.potret article:first-child figure');
    await contoh('edukasi'); await tahap((q, e) => { delete e.videoOk; const a = e.cerita.adegan[3]; delete a.video; }); await p.waitForSelector('.klipku article'); await p.waitForTimeout(1500); await p.locator('.klipku article', { hasText: 'Jadikan video (' }).evaluate((x) => { x.id = 'belumvideo'; }); await foto('edukasi-7', '#belumvideo');
    await contoh('edukasi'); await tahap((q, e) => { delete e.videoOk; }); await p.waitForSelector('.studio'); await p.waitForTimeout(2000); await tab('Teks'); await p.click('summary:has-text("artu penutup")'); await p.click('text=Lihat kartu penutup'); await p.waitForTimeout(700); await foto('edukasi-8', '.tonton canvas');
  },
  async momen({ p, m, foto, bersih, diam, file, tab }) {
    m.album = () => ({ judul: 'Basket sore', narasi: ['Lapangan ini saksi semua capek kita.', 'Selalu ada yang bawa minum dingin.', 'Lari pun jadi lebih ringan kalau bareng.', 'Sampai ketemu Sabtu depan, ya!'], caption: 'Sampai ketemu di lapangan.', tagar: ['basketsore'] });
    await bersih(); await p.poster('momen'); await foto('momen-1', '.poster [data-v=momen]'); await p.goto(`${U}#/momen`); await p.waitForSelector('section.momen');
    await p.click('.pilihmomen label:has-text("Kenang")'); await foto('momen-2', '.pilihmomen');
    await p.fill('#mo-untuk', 'Tim Basket Sore'); await p.fill('#mo-dari', 'Rani'); await p.fill('#mo-cerita', 'Tiap Sabtu sore kami main bareng. Capek, tapi selalu pulang sambil tertawa.'); await foto('momen-3', '#mo-untuk, #mo-dari, #mo-cerita');
    await file('#mo-foto', ['basket1.jpg', 'basket2.jpg', 'basket3.jpg', 'basket4.jpg']); await p.fill('#mk0', 'Lapangan setelah hujan'); await foto('momen-4', '.fotomomen li:nth-child(-n+3)');
    await p.click('.pilihmomen label:has-text("Imlek")'); await p.click('.segmen label:has-text("Digambar AI")'); await p.waitForTimeout(300); await foto('momen-5', 'fieldset:has([name=mo-sumber])', 40); await p.click('.pilihmomen label:has-text("Kenang")'); await p.click('.segmen label:has-text("Foto sendiri")'); await p.waitForTimeout(300);
    await p.click('.bilah .utama'); await p.waitForSelector('.tahap', { timeout: 20000 }); await diam(); await p.waitForSelector('#narasi'); await p.waitForTimeout(500); await foto('momen-6', '#narasi', -60);
    await p.click('.bilah .utama'); await p.waitForTimeout(500); await p.click('.bilah button:has-text("Teks saja")'); await p.waitForSelector('.studio', { timeout: 20000 }); await p.waitForTimeout(2500); await tab('Musik'); await foto('momen-7', '.tabvideo', -90);
  },
  async prewed({ p, foto, bersih, contoh, tahap, tab, atasi }) {
    await bersih(); await p.poster('prewed'); await foto('prewed-1', '.poster [data-v=prewed]'); await p.goto(`${U}#/prewed`); await p.waitForSelector('.prewed'); await foto('prewed-2', '.pilihmomen');
    const h = () => p.locator('.zamanpw >> text=Hapus'); while (await h().count()) await h().nth(1).click();
    const isi = p.locator('.zamanpw input'); for (const [i, t] of ["Chang'an, Tiongkok", '750', 'Saint Petersburg, Rusia', '1812', 'Jakarta', '2026'].entries()) await isi.nth(i).fill(t);
    await p.click('[name=hasilpw][value=film] + span'); await p.click('[name=kinipw][value=rekaan] + span'); await p.click('[name=komposisipw][value=film] + span'); await foto('prewed-3', 'fieldset:has([name=hasilpw]), fieldset:has([name=komposisipw])');
    await p.click('text=Pakai layar mendatar'); await p.fill('#pn0', 'Sekar'); await p.fill('#pn1', 'Raka'); await foto('prewed-4', '#pn0, fieldset:has([name=wajah0])');
    await foto('prewed-5', '.zamanpw'); await p.fill('#pw-cerita', 'Romantis dan anggun, seperti film kolosal. Selendang dan kainnya melayang tertiup angin.'); await p.waitForFunction(() => /\$/.test(document.querySelector('#kirapw').textContent)); await atasi('label[for=pw-cerita]'); await foto('prewed-6', '#kirapw');
    await contoh('prewed'); await tahap((q, e) => { for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; }); await p.locator('.adegan > button').nth(4).click(); await p.waitForTimeout(300); await foto('prewed-7', '#narasi');
    await tahap((q, e) => { e.setuju = true; }); await foto('prewed-8', '.potret article:first-child figure');
    await tahap((q, e) => { e.karakterOk = true; }); await p.locator('.pitaadegan > button').nth(1).click(); await p.waitForTimeout(300); await foto('prewed-9', '.pitaadegan > button', -110);
    await tahap((q, e) => { e.gambarOk = true; }); await p.waitForSelector('.studio'); await p.waitForTimeout(2500); await p.locator('.kendali input[type=range]').evaluate((r) => { r.value = String(Number(r.max) * 0.22); r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(500); await atasi('.studio'); await foto('prewed-10', '.bilah .aksi');
    await tab('Teks'); await p.waitForTimeout(300); await foto('prewed-11', '.tabvideo, .saklar2', -60);
  },
  async ulas({ p, foto, bersih, contoh, tahap, diam, tab }) {
    await bersih(); await p.poster('ulas'); await foto('ulas-1', '.poster [data-v=ulas]'); await p.goto(`${U}#/ulas`); await p.waitForSelector('.ulasan');
    await p.click('.pilihmomen label:has-text("A lawan B")'); await foto('ulas-2', '.pilihmomen');
    await p.fill('#ul-nama0', 'Naik kereta'); await p.fill('#ul-suka0', 'Kursinya lega, tidak kena macet. Tiketnya lebih mahal'); await p.fill('#ul-nama1', 'Naik bus malam'); await p.fill('#ul-suka1', 'Murah, berangkatnya dari banyak tempat. Sering kena macet'); await foto('ulas-3', '#ul-nama0, #ul-suka0');
    await p.click('.segmen label:has-text("Digambar AI")'); await foto('ulas-4', 'fieldset:has([name=ul-sumber])');
    await contoh('ulas'); await tahap((q, e) => { for (const k of ['setuju', 'karakterOk', 'gambarOk', 'suaraOk', 'videoOk']) delete e[k]; }); await p.locator('.adegan > button').nth(0).click(); await p.waitForTimeout(300); await foto('ulas-5', '.periksa .isiulas');
    await tahap((q, e) => { e.setuju = e.karakterOk = true; }); await p.locator('.pitaadegan > button').nth(1).click(); await p.waitForTimeout(300); await foto('ulas-6', '.papan figure.layar');
    await tahap((q, e) => { e.gambarOk = true; }); await p.waitForTimeout(300); await diam(); await foto('ulas-7', '.atas .pilihsuara, .atas .aksi', 60);
    await tahap((q, e) => { e.suaraOk = true; }); await p.waitForSelector('.studio'); await p.waitForTimeout(2500); await tab('Teks'); await p.click('summary:has-text("artu penutup")'); await p.click('text=Lihat kartu penutup'); await p.waitForTimeout(700); await foto('ulas-8', '.tonton canvas');
  },
};
server.listen(PORT, async () => {
  fs.mkdirSync(KE, { recursive: true }); const mau = process.argv.slice(2), l = Object.keys(TUTORIAL).filter((k) => !mau.length || mau.includes(k));
  const hasil = await Promise.allSettled(l.map((k) => siap(TUTORIAL[k]))); hasil.forEach((h, i) => console.log(l[i], h.status === 'fulfilled' ? `${h.value} foto` : `GAGAL ${h.reason.stack.slice(0, 600)}`)); server.close(); process.exit(hasil.some((h) => h.status !== 'fulfilled') ? 1 : 0);
});
