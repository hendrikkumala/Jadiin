// Hapus latar polos: menjalar dari tepi gambar, jadi warna yang sama DI DALAM karakter
// (misal putih mata) tidak ikut hilang selama ada garis tepi yang menutupnya.
// Bayangan abu-abu terang yang menempel ke latar ikut dihapus: app membuat bayangan sendiri.
export function cutout(src, tol = 45) {
  const w = src.width, h = src.height;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, w, h), d = img.data;

  // Warna latar = nilai tengah semua titik tepi.
  const edge = [[], [], []];
  const take = (i) => { for (let c = 0; c < 3; c++) edge[c].push(d[i * 4 + c]); };
  for (let x = 0; x < w; x++) { take(x); take((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { take(y * w); take(y * w + w - 1); }
  const bg = edge.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
  const dist = (i) => Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]);

  const light = (bg[0] + bg[1] + bg[2]) / 3;
  const shadow = (i) => {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const lo = Math.min(r, g, b), hi = Math.max(r, g, b);
    return light > 200 && hi - lo < 14 && lo > 165;
  };

  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  let top = 0, edgeHit = 0, removed = 0;
  const visit = (i) => {
    if (seen[i]) return false;
    if (dist(i) > tol && !shadow(i)) return false;
    seen[i] = 1; stack[top++] = i; return true;
  };
  const edges = 2 * (w + h);
  const start = (i) => { visit(i); if (seen[i]) edgeHit++; };
  for (let x = 0; x < w; x++) { start(x); start((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { start(y * w); start(y * w + w - 1); }
  while (top) {
    const i = stack[--top], x = i % w;
    d[i * 4 + 3] = 0; removed++;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  // Serpihan latar yang terkurung bayangan di sekitar kaki: kecil, berwarna latar, dan dekat
  // dengan bagian yang sudah dihapus. Bagian putih yang besar (sepatu putih) tidak disentuh.
  let top0 = h, low = 0;
  for (let i = 0; i < w * h; i++) if (!seen[i]) { const y = (i / w) | 0; if (y < top0) top0 = y; low = y; }
  const from = Math.max(1, Math.round(low - (low - top0) * 0.16)), near = Math.max(3, Math.round(w * 0.012));
  const looked = new Uint8Array(w * h);
  for (let s = from * w; s < Math.min(low + 1, h - 1) * w; s++) {
    if (seen[s] || looked[s] || !(dist(s) <= tol || shadow(s))) continue;
    const part = [s]; looked[s] = 1; let close = false;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % w;
      for (const [j, dx] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, i >= w], [i + w, i < w * (h - 1)]]) {
        if (dx && !seen[j] && !looked[j] && (dist(j) <= tol || shadow(j))) { looked[j] = 1; part.push(j); }
      }
      if (!close) for (const j of [i - near, i + near, i + near * w]) if (j >= 0 && j < w * h && seen[j]) { close = true; break; }
    }
    if (close && part.length < w * h * 0.004) for (const i of part) { seen[i] = 1; d[i * 4 + 3] = 0; }
  }

  // Kikis garis putih tipis di sekitar kaki (paling dalam 3 titik).
  for (let pass = 0; pass < 3; pass++) {
    const cutNow = [];
    for (let y = from; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (seen[i]) continue;
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], lo = Math.min(r, g, b);
      if (lo > 150 && Math.max(r, g, b) - lo < 26 && (seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w])) cutNow.push(i);
    }
    for (const i of cutNow) { seen[i] = 1; d[i * 4 + 3] = 0; }
  }

  // Haluskan tepi: titik yang bersebelahan dengan latar dibuat setengah tembus.
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!seen[i] && (seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w])) {
      d[i * 4 + 3] = Math.min(255, Math.round(255 * Math.min(1, dist(i) / (tol * 3))));
    }
  }
  ctx.putImageData(img, 0, 0);
  const part = removed / (w * h);
  // Kotak isi karakter, untuk menaruh bayangan di kakinya.
  let x0 = w, x1 = 0, y1 = 0;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 128) {
    const x = i % w; if (x < x0) x0 = x; if (x > x1) x1 = x; y1 = (i / w) | 0;
  }
  return { canvas: cv, box: x1 > x0 ? { x0, x1, y1 } : null, clean: edgeHit / edges > 0.85 && part > 0.1 && part < 0.97 };
}

// Karakter + bayangan buatan sendiri. lift = jarak dari tanah (0 = menapak).
export function grounded({ canvas, box }, lift = 0) {
  const cv = document.createElement('canvas');
  cv.width = canvas.width; cv.height = canvas.height;
  const c = cv.getContext('2d');
  if (box) {
    const rx = (box.x1 - box.x0) * (0.4 - lift), ry = rx * 0.16;
    const y = Math.min(cv.height - ry, box.y1 - ry * 0.4 + lift * cv.height);
    c.save();
    c.translate((box.x0 + box.x1) / 2, y); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx);
    g.addColorStop(0, 'rgba(20,30,20,.38)'); g.addColorStop(1, 'rgba(20,30,20,0)');
    c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2);
    c.restore();
  }
  c.drawImage(canvas, 0, 0);
  return cv;
}
