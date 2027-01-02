// Membuat ikon untuk web yang dipasang dan gambar pratinjau saat tautan Jadiin dibagikan (aset/logo). node tes/logo.js <klaper.png atau .webp yang besar>
// Ikon besarnya: Q=2 python aset/studio.py <folder> klaper. Contoh di pratinjaunya tokoh dan produk karangan dari aset/film.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AKAR = path.join(__dirname, '..'), KE = path.join(AKAR, 'aset/logo'), b64 = (f) => fs.readFileSync(f).toString('base64'), gambar = (f) => `data:image/webp;base64,${b64(f)}`, KLAPER = process.argv[2] || path.join(AKAR, 'aset/alat/klaper.webp');
const film = (n) => gambar(path.join(AKAR, `aset/film/${n}.webp`)), huruf = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${b64(path.join(AKAR, 'font/archivo.woff2'))}) format("woff2");font-weight:100 900;font-stretch:62% 125%}`;
(async () => {
  fs.mkdirSync(KE, { recursive: true }); const b = await chromium.launch(), p = await b.newPage();
  for (const [nama, n, isi, bulat] of [['ikon-192.png', 192, 0.74, 0.22], ['ikon-512.png', 512, 0.74, 0.22], ['ikon-penuh-512.png', 512, 0.58, 0], ['apel-180.png', 180, 0.72, 0]]) {
    await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>body{margin:0;background:transparent}div{width:${n}px;height:${n}px;border-radius:${n * bulat}px;background:#1a1b1d;display:grid;place-items:center}img{width:${n * isi}px;height:${n * isi}px;object-fit:contain}</style><div><img src="${gambar(KLAPER)}"></div>`); await p.waitForTimeout(150); await p.screenshot({ path: path.join(KE, nama), omitBackground: true });
  }
  await p.setViewportSize({ width: 1200, height: 630 }); await p.setContent(`<style>${huruf}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#1a1b1d;color:#f4f2ee;font-family:Archivo;position:relative}
.teks{position:absolute;left:66px;top:0;bottom:0;width:500px;display:grid;align-content:center;gap:20px}.teks img{width:104px;height:104px;object-fit:contain;margin-left:-8px}b{font-size:112px;line-height:.95;font-weight:800;font-stretch:118%;letter-spacing:-.02em}p{margin:0;font-size:34px;line-height:1.28;color:#c9c6c0}
.film{position:absolute;right:-34px;top:-70px;display:flex;gap:18px;transform:rotate(5deg)}.film div{display:grid;gap:18px;align-content:start}.film div:nth-child(2){margin-top:-150px}.film div:nth-child(3){margin-top:-40px}.film img{width:186px;height:331px;object-fit:cover;border-radius:16px}</style>
<div class="film"><div><img src="${film('contoh')}"><img src="${film('contoh-aksi')}"></div><div><img src="${film('contoh-momen')}"><img src="${film('contoh-iklan')}"><img src="${film('contoh-edukasi')}"></div><div><img src="${film('contoh-edit')}"><img src="${film('contoh-prewed')}"></div></div>
<div class="teks"><img src="${gambar(KLAPER)}"><b>Jadiin</b><p>Ide, foto, atau video mentahmu jadi video siap unggah.</p></div>`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: path.join(KE, 'pratinjau.jpg'), type: 'jpeg', quality: 86 });
  await b.close(); for (const f of fs.readdirSync(KE)) console.log(f, Math.round(fs.statSync(path.join(KE, f)).size / 1024), 'KB');
})();
