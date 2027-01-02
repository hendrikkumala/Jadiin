// Membuat rekaman uji: "kata" bunyinya berubah-ubah seperti orang bicara, gumaman bunyinya rata, sisanya sunyi. Dipakai t59 dan t61.
//   isi = [[mulai, habis, 'k' | 'g']] dalam detik, lama = panjang videonya.
const { spawnSync } = require('child_process');
exports.rekaman = function rekaman(file, isi, lama, { riuh = 0.0004, musik = 0, ukuran = '180x320' } = {}) {
  const hz = 16000, d = new Float32Array(lama * hz); let a = 7; const acak = () => (a = a * 16807 % 2147483647) / 2147483647;
  isi.forEach(([p, q, j]) => { let nada = [1, 1, 1, 1, 1, 1]; for (let i = Math.round(p * hz); i < q * hz; i++) { const t = i / hz; if (j === 'k' && i % 800 === 0) nada = nada.map(() => acak() ** 3 * 2); const tepi = Math.min(1, (t - p) / 0.02, (q - t) / 0.03); let v = 0; [1, 3, 6, 11, 19, 30].forEach((h, k) => { v += Math.sin(2 * Math.PI * 140 * h * t) * (j === 'g' ? [1, 0.8, 0.5, 0.3, 0.1, 0.05][k] : nada[k]); }); d[i] += v * 0.1 * Math.max(0, tepi); } });
  for (let i = 0; i < d.length; i++) d[i] += (acak() - 0.5) * 2 * riuh + musik * Math.sin(2 * Math.PI * 330 * i / hz) * (1 + 0.3 * Math.sin(i / 3000));
  const pcm = Buffer.alloc(d.length * 2); d.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), i * 2)); const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(hz), '-ac', '1', '-i', '-', '-f', 'lavfi', '-i', `testsrc2=size=${ukuran}:rate=30:duration=${lama}`, '-map', '1:v', '-map', '0:a', '-c:v', 'libx264', '-preset', 'ultrafast', '-g', '15', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', file], { input: pcm }); if (r.status) throw new Error(String(r.stderr));
};
