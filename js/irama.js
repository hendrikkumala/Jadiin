// Mencari ketukan lagu, supaya pergantian gambar di Edit video jatuh tepat di iramanya. Dihitung di perangkat, tanpa AI.
import { ambilSuara } from './filmedit.js';
import { ketukMusik } from './musik.js';
import { mediaOf, lamaItem } from './editan.js';

// d = suara satu kanal. Hasil: { lama: detik per ketukan, awal: ketukan pertama, yakin } atau null kalau iramanya tidak jelas.
export function cariKetukan(d, hz) {
  const H = Math.round(hz / 100), n = Math.floor(d.length / H), FPS = hz / H; if (n < 400) return null;
  // Seberapa mendadak bunyinya membesar tiap 10 milidetik; nada rendah (bas dan drum) dihitung lebih berat.
  const naik = new Float32Array(n), k = 1 - Math.exp(-2 * Math.PI * 160 / hz); let low = 0, lr = -12, la = -12;
  for (let i = 0; i < n; i++) { let r = 1e-7, a = 1e-7; for (let j = i * H; j < (i + 1) * H; j++) { low += k * (d[j] - low); r += low * low; a += d[j] * d[j]; } const x = Math.log(r / H + 1e-7), y = Math.log(a / H + 1e-7); naik[i] = Math.max(0, x - lr) * 1.4 + Math.max(0, y - la); lr = x; la = y; }
  const J = 60, o = new Float32Array(n); let s = 0; for (let i = 0; i < n + J; i++) { if (i < n) s += naik[i]; if (i - 2 * J >= 0) s -= naik[i - 2 * J]; const c = i - J; if (c >= 0 && c < n) o[c] = Math.max(0, naik[c] - s / (2 * J) * 1.1); }
  const pada = (t) => { const i = Math.round(t); return i < 1 || i >= n - 1 ? 0 : Math.max(o[i - 1], o[i], o[i + 1]); }, rata = o.reduce((a, b) => a + b, 0) / n || 1e-9;
  // Jarak yang paling sering berulang, condong ke 120 ketukan per menit karena kelipatannya juga berulang.
  let T = 0, baik = 0; for (let l = Math.round(0.33 * FPS); l <= Math.round(1.02 * FPS); l++) { let a = 0, b = 0; for (let i = l; i < n; i++) a += o[i] * o[i - l]; for (let i = 2 * l; i < n; i++) b += o[i] * o[i - 2 * l]; const v = (a / (n - l) + 0.5 * b / (n - 2 * l)) * Math.exp(-0.5 * (Math.log2(l / FPS / 0.5) / 0.75) ** 2); if (v > baik) { baik = v; T = l; } }
  // Lalu jarak dan awal yang paling tepat, diuji ke seluruh lagunya.
  let hasil = null, nilai = 0; for (let p = T * 0.975; p <= T * 1.025; p += Math.max(0.004, T * T / n / 24)) for (let a = 0; a < p; a += 1) { let v = 0, c = 0; for (let t = a; t < n; t += p) { v += pada(t); c++; } v /= c; if (v > nilai) { nilai = v; hasil = { lama: p / FPS, awal: a / FPS }; } }
  return hasil && nilai > 0.5 && nilai / rata > 6.5 ? { ...hasil, yakin: nilai / rata } : null; // di bawah ini tebakannya sering salah di tes, jadi lebih baik mengaku tidak jelas
}
// Ketukan lagu di satu editan, dihitung sejak awal video. Musik buatan app diketahui pasti; lagu pengguna didengarkan satu menit pertama yang dipakai.
export async function ketukanEdit(f, E) {
  const x = E.lagu.find((y) => y.penuh && y.keras > 0) || E.lagu.find((y) => y.keras > 0); if (!x) return { kenapa: 'Belum ada lagunya, jadi potongannya belum bisa mengikuti irama. Pilih lagunya dulu, atau sebutkan musiknya.' };
  let k = null; if (x.musik) k = ketukMusik(x.musik, lamaItem(E, 'lagu', x)); else { const m = mediaOf(E, x), b = m && await ambilSuara(f, m, x.dari, x.dari + 60); k = b && cariKetukan(b.getChannelData(0), b.sampleRate); }
  return k ? { ...k, awal: k.awal + x.mulai } : { kenapa: 'Irama lagunya tidak cukup jelas, jadi potongannya tidak kutempelkan ke ketukan.' };
}
