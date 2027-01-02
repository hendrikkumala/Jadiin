// Menjalankan semua tes Jadiin dengan provider tiruan: node tes/jalan.js [t8 t20 ...]
// Tidak memakai kunci asli dan tidak pernah menghubungi provider, jadi gratis.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const AKAR = path.join(__dirname, '..'), HASIL = path.join(__dirname, 'hasil'), PORT = Number(process.env.PORT_TES) || 8131, SEKALIGUS = 6, BATAS = 200000;
const JENIS = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', mp3: 'audio/mpeg', jpg: 'image/jpeg', png: 'image/png', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', wasm: 'application/wasm', md: 'text/plain' };
const UKURAN = ['320x700', '390x844', '1000x505', '1440x900'], TATA = ['t14', 't19', 't21', 't26', 't27', 't28', 't29', 't30', 't31', 't32', 't33', 't34', 't35', 't36', 't37', 't38', 't39', 't40', 't41', 't42', 't43', 't44', 't45', 't46', 't47', 't48', 't49', 't50', 't51', 't52', 't54', 't58', 't55', 't57', 't59', 't60', 't61', 't62', 't63', 't64', 't65', 't66', 't68'], ALUR = ['hemat', 'gratis', 'otomatis']; // t23 = alur utuh
const server = http.createServer((q, r) => {
  let f = path.normalize(path.join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (f !== AKAR && !f.startsWith(AKAR + path.sep)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, b) => { if (e) r.writeHead(404).end(); else r.writeHead(200, { 'content-type': JENIS[path.extname(f).slice(1)] || 'application/octet-stream' }).end(b); });
});
function satu(nama, ...tambahan) {
  return new Promise((selesai) => {
    const p = spawn(process.execPath, [path.join(__dirname, `${nama}.js`), ...tambahan]), judul = [nama, ...tambahan].join(' '); let teks = '';
    const t = setTimeout(() => { teks += '\nERR melewati batas waktu'; p.kill(); }, BATAS);
    for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { teks += d; });
    p.on('close', (kode) => {
      clearTimeout(t);
      const ok = (teks.match(/^.*\bok\b/gm) || []).length, salah = kode !== 0 || !ok || /^(FAIL|ERR|PAGEERR)/m.test(teks) || /GAGAL [1-9]/.test(teks);
      fs.writeFileSync(path.join(HASIL, `${judul.replaceAll(' ', '-')}.log`), teks);
      console.log(`${salah ? 'GAGAL' : 'lulus'}  ${judul.padEnd(20)} ${ok} cek`); if (salah) console.log(teks.split('\n').filter((x) => !/^ok/.test(x)).join('\n').slice(0, 1500));
      selesai(!salah);
    });
  });
}
server.on('error', (e) => { console.log(e.code === 'EADDRINUSE' ? `Port ${PORT} sedang dipakai. Matikan server lain dulu.` : e.message); process.exit(1); });
server.listen(PORT, async () => {
  fs.mkdirSync(path.join(HASIL, 'cek'), { recursive: true });
  const mau = process.argv.slice(2), nama = mau.length ? mau : fs.readdirSync(__dirname).filter((f) => /^t\d+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort((a, b) => a.slice(1) - b.slice(1));
  const antre = nama.flatMap((n) => (n === 't23' ? ALUR.flatMap((j) => UKURAN.map((u) => [n, j, u])) : TATA.includes(n) ? [...UKURAN, ...(n === 't55' ? ['844x390'] : [])].map((u) => [n, u]) : [[n]])), hasil = [];
  await Promise.all(Array.from({ length: SEKALIGUS }, async () => { for (let x; (x = antre.shift());) hasil.push(await satu(...x)); }));
  const gagal = hasil.filter((x) => !x).length;
  console.log(gagal ? `${gagal} dari ${hasil.length} tes gagal. Catatannya di tes/hasil/.` : `Semua ${hasil.length} tes lulus.`);
  server.close(); process.exit(gagal ? 1 : 0);
});
