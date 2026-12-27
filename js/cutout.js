// Hapus latar polos: menjalar dari tepi gambar, jadi warna yang sama DI DALAM karakter
// (misal putih mata) tidak ikut hilang selama ada garis tepi yang menutupnya.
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

  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  let top = 0, edgeHit = 0, removed = 0;
  const visit = (i) => {
    if (seen[i]) return false;
    if (dist(i) > tol) return false;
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
  // Haluskan tepi: titik yang bersebelahan dengan latar dibuat setengah tembus.
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!seen[i] && (seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w])) {
      d[i * 4 + 3] = Math.min(255, Math.round(255 * Math.min(1, dist(i) / (tol * 3))));
    }
  }
  ctx.putImageData(img, 0, 0);
  const part = removed / (w * h);
  return { canvas: cv, clean: edgeHit / edges > 0.85 && part > 0.1 && part < 0.97 };
}
