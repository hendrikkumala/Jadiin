// Menguji APK di HP Android (asli atau tiruan) yang tersambung lewat adb: node tes/apk.js [uji.apk] [Jadiin.apk]
// Yang pertama harus rakitan "debug"; yang kedua (rilis) hanya dicek bisa dipasang dan dibuka. AI-nya tetap tiruan, jadi gratis. Dijalankan otomatis oleh .github/workflows/apk.yml.
const { _android } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const mock = require('./mock.js'); mock.U = 'https://localhost/';
const { siap } = require('./siap.js'), PKG = 'id.jadiin.app', HASIL = path.join(__dirname, 'hasil', 'apk'); fs.rmSync(HASIL, { recursive: true, force: true }); fs.mkdirSync(HASIL, { recursive: true });
let g = 0, hp; const ok = (n, v) => { if (!v) g++; console.log(v ? 'ok  ' : 'FAIL', n); }, jeda = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = async (x) => (await hp.shell(x)).toString().trim();
const foto = async (n) => { await jeda(600); await hp.screenshot({ path: path.join(HASIL, `${n}.png`) }); };
const sampai = async (nama, f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const h = await f(); if (h) return h; await jeda(500); } throw new Error(`Terlalu lama: ${nama}`); };
const depan = async () => (await sh('dumpsys activity activities')).match(/(?:topResumedActivity|mResumedActivity)[^\n]*/)?.[0] || '';
async function buka() { await sh(`am start -W -n ${PKG}/.MainActivity`); const w = await hp.webView({ pkg: PKG }, { timeout: 60000 }), p = await w.page(); p.setDefaultTimeout(20000); await p.waitForSelector('#layar > section'); return p; }
(async () => {
  [hp] = await _android.devices(); if (!hp) throw new Error('Tidak ada HP yang tersambung.'); hp.setDefaultTimeout(60000);
  if (process.argv[2]) { await sh(`pm uninstall ${PKG}`); execFileSync('adb', ['-s', hp.serial(), 'install', '-r', process.argv[2]], { stdio: 'inherit' }); }
  await sh('settings put global window_animation_scale 0'); await sh('rm -rf /sdcard/Movies/Jadiin /sdcard/Download/Jadiin /sdcard/Pictures/Jadiin');
  let p = await buka(); console.log(await p.evaluate(() => navigator.userAgent), 'WebCodecs:', await p.evaluate(() => 'VideoEncoder' in window));
  await p.waitForSelector('#ide'); await foto('1-depan');
  ok('isi web ada di dalam APK', (await p.evaluate(() => location.href)).startsWith('https://localhost/')); ok('jembatan HP tersambung', await p.evaluate(() => Object.keys(Capacitor.Plugins).includes('Perangkat')));
  ok('tidak tertutup jam dan kamera HP', await p.evaluate(() => document.querySelector('h1').getBoundingClientRect().top >= 20)); 
  const x = await siap(4, { halaman: p }), { m, U } = x; p.setDefaultTimeout(30000);

  // Login di browser HP, lalu kembali ke aplikasi
  await p.reload(); await p.waitForSelector('#ide'); await p.fill('#ide', 'Kucing takut air'); await p.click('button:text-is("Jadiin")'); await p.waitForSelector('.sambungku .paket'); await foto('2-pilih-tim'); await p.click('text=Login ke OpenRouter, lalu lanjut');
  await sampai('browser HP terbuka', async () => !(await depan()).includes(PKG));
  // Chrome berpindah layar beberapa kali saat pertama dibuka. Kalau belum selesai, layarnya muncul lagi di atas Jadiin setelah login.
  { let lama = '', diam = 0; await sampai('layar browser HP selesai berpindah', async () => { const d = await depan(); diam = d === lama && !d.includes('IntentDispatcher') ? diam + 1 : 0; lama = d; await jeda(1000); return diam >= 4; }, 90000); }
  await foto('3-login'); ok(`login terbuka di luar aplikasi (${(await depan()).split(' ').find((t) => t.includes('/')) || '?'})`, true);
  await sh(`am start -W -a android.intent.action.VIEW -d 'jadiin://login?code=KODE' ${PKG}`); await p.waitForSelector('.ide article', { timeout: 40000 }); ok('kembali dari login: ide langsung dikerjakan', m.tukar?.code === 'KODE' && (await depan()).includes(PKG)); await foto('4-ide');

  // Suara sampai video
  await x.proyek({ prov: 'openrouter', id: 'fish-audio/s3-pro:free', nama: 'Fish', kat: 0, harga: '$0' }); await foto('5-suara'); await p.click('text=Buat semua suara'); await p.click('text=Suaranya oke'); await p.waitForSelector('.bilah >> text=Buat video'); await jeda(1500); await foto('6-video');
  if (await p.evaluate(() => 'VideoEncoder' in window)) {
    const t = Date.now(); await p.click('.bilah >> text=Buat video'); const teks = await Promise.race([p.waitForSelector('.bilah >> text=sudah ada di galeri', { timeout: 420000 }), p.waitForSelector('.salah', { timeout: 420000 })]).then((e) => e.innerText()); console.log('hasil:', teks, `${Math.round((Date.now() - t) / 1000)} detik`); await foto('7-jadi');
    const berkas = await sh('ls /sdcard/Movies/Jadiin'); ok(`video ada di galeri: ${berkas}`, berkas.includes('oyen-dan-sungai-deras.mp4'));
    execFileSync('adb', ['-s', hp.serial(), 'pull', '/sdcard/Movies/Jadiin/oyen-dan-sungai-deras.mp4', path.join(HASIL, 'video.mp4')]);
    const j = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,duration', '-of', 'csv=p=0', path.join(HASIL, 'video.mp4')]).toString(); console.log(j); ok('videonya tegak dan bersuara', /\d+,(1080,1920|720,1280)|(1080,1920|720,1280)/.test(j) && j.includes('aac'));
    await p.click('.bilah >> text=Bagikan'); await sampai('menu bagikan', async () => /Chooser|Resolver|intentresolver/i.test(await depan())); ok('menu bagikan HP terbuka', true); await foto('8-bagikan'); await sh('input keyevent 4'); await sampai('kembali ke Jadiin', async () => (await depan()).includes(PKG));
  } else ok('WebView punya pembuat video', false);
  if (!await p.locator('text=Salin caption').isVisible()) await p.click('summary:has-text("Caption")'); await p.click('text=Salin caption'); await p.waitForSelector('text=Caption tersalin'); ok('salin caption', true);

  // Cadangan, tombol kembali, dan data tetap ada setelah aplikasi ditutup
  await p.goto(U + '#/proyek'); await p.waitForSelector('.folder'); await foto('9-proyek'); await p.click('text=Simpan semua'); await p.waitForSelector('text=Kirim ke Google Drive'); ok('cadangan ada di folder Download', /jadiin-semua-.*\.zip/.test(await sh('ls /sdcard/Download/Jadiin')));
  await p.click('.isifolder .proyek'); await p.waitForSelector('.tahap'); await sh('input keyevent 4'); await p.waitForSelector('.folder'); ok('tombol kembali HP: ke layar sebelumnya', (await depan()).includes(PKG));
  await p.click('.nav >> text=Buat'); await p.waitForSelector('#ide'); await sh('input keyevent 4'); await sampai('aplikasi diperkecil', async () => !(await depan()).includes(PKG)); ok('tombol kembali di layar depan: aplikasi diperkecil', true);
  console.log('error halaman:', m.errs.join(' | ')); ok('tanpa error halaman', !m.errs.length);
  await sh(`am force-stop ${PKG}`); await jeda(1500); p = await buka(); await p.evaluate(() => { location.hash = '#/p/px/e1'; }); await p.waitForSelector('.tahap'); ok('proyek tetap ada setelah aplikasi ditutup', (await p.innerText('h1')).includes('Oyen dan Sungai Deras'));
  await p.evaluate(() => { document.querySelectorAll('.tahap button')[3].click(); }); await p.waitForFunction(() => document.querySelector('.adegan img')?.naturalWidth > 0); ok('gambarnya juga tetap ada', true); await foto('10-dibuka-lagi');
  await sh('settings put system accelerometer_rotation 0'); await sh('settings put system user_rotation 1'); await jeda(1500); ok('mendatar: tidak melebar', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await foto('11-mendatar'); await sh('settings put system user_rotation 0');
  if (process.argv[3]) {
    await sh(`pm uninstall ${PKG}`); execFileSync('adb', ['-s', hp.serial(), 'install', process.argv[3]], { stdio: 'inherit' }); await sh('logcat -c'); await sh(`am start -W -n ${PKG}/.MainActivity`); await jeda(6000); await foto('12-rilis');
    ok('APK rilis terbuka tanpa tumbang', (await depan()).includes(PKG) && !/FATAL EXCEPTION/.test(await sh('logcat -d -s AndroidRuntime:E'))); // Jalur intip WebView selalu terbuka di Android rakitan pengembang (ro.debuggable=1), jadi yang diperiksa APK-nya sendiri.
    const paket = await sh(`dumpsys package ${PKG}`), intip = await sh(`run-as ${PKG} id 2>&1`); console.log('ro.debuggable:', await sh('getprop ro.debuggable'), '| run-as:', intip);
    ok('APK rilis bukan rakitan debug, datanya tidak bisa dibuka dari luar', /versionName=/.test(paket) && !/\bDEBUGGABLE\b/.test(paket) && /not debuggable/.test(intip));
  }
  console.log('GAGAL', g); await hp.close(); process.exit(g ? 1 : 0);
})().catch(async (e) => { console.log('ERR', e.message.slice(0, 900)); try { await foto('gagal'); fs.writeFileSync(path.join(HASIL, 'logcat.txt'), await hp.shell('logcat -d -t 1500')); } catch {}
  // HP tiruan kadang mati sendiri. Itu bukan kesalahan app, jadi ditandai supaya workflow mencoba sekali lagi.
  let hidup = false; try { hidup = execFileSync('adb', ['shell', 'getprop', 'sys.boot_completed'], { timeout: 15000 }).toString().trim() === '1'; } catch {}
  if (!hidup) { console.log('HP tiruannya mati di tengah tes.'); fs.writeFileSync(path.join(HASIL, 'MATI'), ''); }
  process.exit(1);
});
