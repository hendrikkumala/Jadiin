// Bentuk layar film: tegak untuk HP, mendatar untuk YouTube, TV, atau layar di gedung.
//   e.film.bentuk = 'datar' atau kosong (tegak): bentuk videonya. Bisa diganti kapan saja di tahap Video.
//   p.bentuk = 'datar': gambarnya memang digambar mendatar sejak awal.
export const BENTUK = [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk YouTube dan layar lebar']];
export const datar = (atur) => atur?.bentuk === 'datar';
// Dicoba dari yang paling tajam. HP lama kadang tidak sanggup 1080.
export const ukuranFilm = (atur) => (datar(atur) ? [[1920, 1080, 6.5e6], [1280, 720, 4e6]] : [[1080, 1920, 5.5e6], [720, 1280, 3.5e6]]);
export const ukuranPratinjau = (atur) => (datar(atur) ? [960, 540] : [540, 960]);
// Untuk perintah ke AI.
export const RASIO = (p) => (datar(p) ? '16:9' : '9:16');
export const BINGKAI = (p) => (datar(p) ? 'Wide horizontal 16:9' : 'Vertical 9:16');

// Kartu dan tulisan disusun di lembar 1080 x 1920. Di layar mendatar lembarnya diperbesar mengikuti tinggi layar,
// ditaruh di tengah, dan digeser ke atas sejauh `naik` supaya bagian yang berisi pas di layar.
export function ruang(c, w, h, naik, f, kecil = 1) {
  c.save();
  if (w <= h) { c.scale(w / 1080, h / 1920); f(1); } else { const s = h / 1080 * kecil; c.translate(w / 2 - 540 * s, -naik * s); c.scale(s, s); f(w / s / 1080); } // f menerima lebar layar dibanding lebar lembar
  c.restore();
}

export function pasangGambar(c, g, w, h, k) {
  const lw = g.videoWidth || g.width, lh = g.videoHeight || g.height, s = Math.max(w / lw, h / lh) * k.z, gw = lw * s, gh = lh * s;
  c.drawImage(g, (w - gw) / 2 * (1 + k.x), (h - gh) / 2 * (1 + k.y), gw, gh);
}
// Didekatkan ke wajah tokoh yang bicara, supaya mulutnya terlihat dan tokoh lain tidak ikut bicara. kotak = letak kepala, 0–1.
export function bidikWajah(w, h, [x0, y0, x1, y1], mendatar = false) {
  const R = mendatar ? 16 / 9 : 9 / 16, L = Math.min(w, h * R), W = Math.min(L, Math.max((x1 - x0) * w * (mendatar ? 3.4 : 1.18), L * 0.42)), H = W / R, jepit = (v, n) => Math.min(Math.max(0, v), n);
  return { x: jepit((x0 + x1) / 2 * w - W / 2, w - W), y: jepit((y0 + y1) / 2 * h - H * 0.36, h - H), w: W, h: H };
}
const jepit = (x, a, z) => Math.min(z, Math.max(a, x)), latar = new WeakMap(), sketsa = {};
const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
// Salinan kabur dan gelap dari gambarnya. Dikecilkan sekali lalu dibesarkan dua kali, karena Safari belum punya filter kabur di kanvas.
export function kabur(g, w, h) {
  const diam = !('videoWidth' in g) && !g.getContext, kunci = w > h ? 'datar' : 'tegak';
  if (diam && latar.get(g)?.[kunci]) return latar.get(g)[kunci];
  const [a, b] = diam ? [kanvas(...(w > h ? [16, 9] : [9, 16])), kanvas(...(w > h ? [128, 72] : [72, 128]))] : (sketsa[kunci] ||= [kanvas(...(w > h ? [16, 9] : [9, 16])), kanvas(...(w > h ? [128, 72] : [72, 128]))]);
  const p = a.getContext('2d'), q = b.getContext('2d');
  p.imageSmoothingQuality = q.imageSmoothingQuality = 'high';
  pasangGambar(p, g, a.width, a.height, { z: 1.1, x: 0, y: -0.2 });
  // Tepinya dilebihkan setengah titik, supaya pinggir layar tidak bergaris.
  q.drawImage(a, 0.5, 0.5, a.width - 1, a.height - 1, 0, 0, b.width, b.height);
  q.globalCompositeOperation = 'source-over'; q.fillStyle = 'rgba(12,10,11,.52)'; q.fillRect(0, 0, b.width, b.height);
  if (diam) latar.set(g, { ...latar.get(g), [kunci]: b });
  return b;
}
// Gambar yang bentuknya jauh berbeda dari layarnya tidak dipotong habis: ditaruh di tengah, dan sisanya diisi salinan kaburnya.
// utuh = foto milik pengguna, jadi hampir tidak boleh ada yang terpotong.
export function pasangLuas(c, g, w, h, k, utuh = false) {
  const asal = (g.videoWidth || g.width) / (g.videoHeight || g.height), beda = w / h / asal, [batas, lebih] = utuh ? [1.18, 1.08] : [1.6, 1.42];
  if (beda < batas && beda > 1 / batas) { pasangGambar(c, g, w, h, k); return; }
  const halus = c.imageSmoothingQuality; c.imageSmoothingQuality = 'low'; c.drawImage(kabur(g, w, h), 0, 0, w, h); c.imageSmoothingQuality = halus;
  const pw = beda > 1 ? Math.round(h * asal * lebih) : w, ph = beda > 1 ? h : Math.round(w / asal * lebih), x = Math.round((w - pw) / 2), y = Math.round((h - ph) / 2 - (beda > 1 ? 0 : h * 0.03));
  // Bayangan lembut di tepi gambar.
  const L = Math.min(w, h) * 0.07, tepi = (x0, y0, x1, y1, a, b, W, H) => { const s = c.createLinearGradient(x0, y0, x1, y1); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = s; c.fillRect(a, b, W, H); };
  if (beda > 1) { tepi(x - L, 0, x, 0, x - L, 0, L, h); tepi(x + pw + L, 0, x + pw, 0, x + pw, 0, L, h); } else { tepi(0, y - L, 0, y, 0, y - L, w, L); tepi(0, y + ph + L, 0, y + ph, 0, y + ph, w, L); }
  c.save(); c.beginPath(); c.rect(x, y, pw, ph); c.clip(); c.translate(x, y);
  pasangGambar(c, g, pw, ph, { z: k.z, x: k.x, y: beda > 1 ? jepit(k.y * 0.5 - 0.3, -1, 1) : k.y }); // wajah biasanya di paruh atas
  c.restore();
}
