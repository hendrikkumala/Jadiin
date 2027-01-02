// Musik latar yang dihitung di perangkat dari nol: gratis dan tidak ada pemilik lain yang bisa mengklaimnya.
export const SUASANA = [['ceria', 'Ceria'], ['hangat', 'Hangat'], ['misteri', 'Misteri'], ['santai', 'Santai'], ['megah', 'Megah'], ['romantis', 'Romantis'], ['energik', 'Energik'], ['imlek', 'Imlek'], ['natal', 'Natal'], ['ultah', 'Ulang tahun']];
export const suasanaUntuk = (jenis) => ({ anak: 'ceria', lucu: 'ceria', olahraga: 'ceria', inspiratif: 'hangat', misteri: 'misteri', horor: 'misteri', romantis: 'romantis', aksi: 'megah' }[jenis] || 'santai');

// akor = nada dasar + jarak (semitone dari C4). tangga = nada melodi.
const M = [0, 4, 7], m = [0, 3, 7], M7 = [0, 4, 7, 11], m7 = [0, 3, 7, 10];
const LAGU = {
  ceria: { bpm: 108, akor: [[[0, M], [7, M], [9, m], [5, M]], [[0, M], [5, M], [2, m], [7, M]]], tangga: [0, 2, 4, 7, 9, 12, 14, 16], ramai: 0.5, petik: 'gitar', kocok: 0.05 },
  hangat: { bpm: 78, akor: [[[0, M], [9, m], [5, M], [7, M]], [[5, M], [7, M], [4, m], [9, m]]], tangga: [0, 2, 4, 7, 9, 12, 16], ramai: 0.28, petik: 'arpegio', kocok: 0 },
  misteri: { bpm: 72, akor: [[[9, m], [5, M], [2, m], [4, M]], [[9, m], [9, m], [2, m], [4, M]]], tangga: [9, 12, 14, 16, 20, 21], ramai: 0.22, petik: 'jarang', kocok: 0 },
  santai: { bpm: 88, akor: [[[5, M7], [4, m7], [2, m7], [0, M7]], [[0, M7], [9, m7], [2, m7], [7, M]]], tangga: [0, 2, 4, 7, 9, 12, 14], ramai: 0.3, petik: 'arpegio', kocok: 0.035 },
  megah: { bpm: 100, akor: [[[9, m], [5, M], [0, M], [7, M]], [[2, m], [10, M], [5, M], [0, M]]], tangga: [0, 2, 4, 7, 9, 12, 14, 16], ramai: 0.42, petik: 'gesek', kocok: 0 },
  romantis: { bpm: 66, akor: [[[0, M7], [7, M], [9, m7], [5, M7]], [[5, M7], [7, M], [4, m7], [9, m]]], tangga: [0, 2, 4, 7, 9, 11, 12, 14, 16], ramai: 0.3, petik: 'piano', kocok: 0 },
  // Lima nada khas Tionghoa, dipetik seperti guzheng dengan seruling dan gong kecil. Nadanya dikarang, bukan lagu yang sudah ada.
  imlek: { bpm: 104, akor: [[[0, [0, 7, 12]], [9, [0, 7, 12]], [7, [0, 5, 12]], [0, [0, 7, 12]]], [[0, [0, 7, 12]], [2, [0, 7, 12]], [7, [0, 5, 12]], [9, [0, 7, 12]]]], tangga: [0, 2, 4, 7, 9, 12, 14, 16, 19], ramai: 0.52, petik: 'guzheng', kocok: 0 },
  natal: { bpm: 84, akor: [[[0, M], [9, m], [5, M], [7, M]], [[0, M], [5, M], [0, M], [7, M]]], tangga: [0, 2, 4, 5, 7, 9, 12, 14, 16], ramai: 0.36, petik: 'lonceng', kocok: 0 },
  // Lagu "Happy Birthday to You". Nada dan iringannya tertulis di bawah (ULTAH), jadi akor dan tangga di sini tidak dipakai.
  ultah: { bpm: 96, akor: [[[0, M]]], tangga: [0], ramai: 0, petik: 'kado', kocok: 0 },
  energik: { bpm: 126, akor: [[[9, m], [5, M], [0, M], [7, M]], [[5, M], [7, M], [9, m], [0, M]]], tangga: [0, 2, 4, 7, 9, 12, 14, 16], ramai: 0.4, petik: 'dansa', kocok: 0 },
};
// "Happy Birthday to You" sudah milik umum. [nada (semitone dari C4), lama dalam ketukan].
// Satu bait = delapan birama 3/4. Ketuk pembuka bait berikutnya menumpang di ketuk terakhirnya.
const AWALAN = [[7, 0.75], [7, 0.25]], G7 = [0, 4, 7, 10];
const ULTAH = [[9, 1], [7, 1], [12, 1], [11, 2], ...AWALAN, [9, 1], [7, 1], [14, 1], [12, 2], ...AWALAN, [19, 1], [16, 1], [12, 1], [11, 1], [9, 1], [17, 0.75], [17, 0.25], [16, 1], [12, 1], [14, 1], [12, 2]];
const IRINGAN = [[0, 3, 0, M], [3, 3, 7, G7], [6, 3, 7, G7], [9, 3, 0, M], [12, 3, 0, M], [15, 3, 5, M], [18, 2, 0, M], [20, 1, 7, G7], [21, 3, 0, M]]; // [ketuk, lama, dasar, akor]
export const KETUK_ENERGIK = 60 / LAGU.energik.bpm; // iklan memotong adegannya tepat di ketukan ini
const tempoUltah = (detik) => { const bait = Math.max(1, Math.round((detik - 2) / 15)); return { bait, k: Math.max(0.5, Math.min(0.76, (detik - 2) / (24 * bait + 1))) }; };
// Ketukan musik buatan app: detik per ketukan, ketukan pertamanya, dan ketukan per bar. null kalau tidak pasti.
export const ketukMusik = (suasana, detik) => { if (suasana !== 'ultah') return { lama: 60 / (LAGU[suasana] || LAGU.ceria).bpm, awal: 0, bar: 4 }; if (detik > 90) return null; const { k } = tempoUltah(detik); return { lama: k, awal: 0.12 + k, bar: 3 }; };
export const lamaBar = (suasana) => 240 / (LAGU[suasana] || LAGU.ceria).bpm;
const hz = (n) => 261.626 * 2 ** (n / 12);
export function acakan(benih) {
  let a = 2166136261;
  for (const c of String(benih)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Satu nada tiap alat, disimpan supaya tidak dihitung berulang.
function alatMusik(sr, r) {
  const gergaji = (f, d, atas, bentuk, getar = 0) => { const n = Math.floor(sr * d), o = new Float32Array(n); for (let k = 1; k <= atas && f * k < 6000; k++) { let w = 0; for (let i = 0; i < n; i++) { const t = i / sr; w += 2 * Math.PI * f * k * (1 + getar * Math.sin(33 * t) * Math.min(1, t * 2)) / sr; o[i] += Math.sin(w) / k ** 1.25; } } for (let i = 0; i < n; i++) o[i] *= bentuk(i / sr, d) * 0.5; return o; };
  const simpan = new Map(), buat = {
    // Senar petik (Karplus-Strong): derau pendek yang berputar dan makin lembut.
    petik(f) {
      const n = Math.floor(sr * 1.7), o = new Float32Array(n), L = sr / f - 0.5, N = Math.floor(L), c = (1 - (L - N)) / (1 + (L - N)), d = new Float32Array(N);
      let s = 0;
      for (let i = 0; i < N; i++) { s += 0.45 * (r() * 2 - 1 - s); d[i] = s; }
      const redam = 0.996 ** (220 / f + 0.4);
      for (let i = 0, k = 0, px = 0, py = 0, l = 0; i < n; i++) { const x = d[k], h = (x + l) * 0.5 * redam; l = x; py = c * (h - py) + px; px = h; d[k] = py; k = (k + 1) % N; o[i] = x * 1.5 * Math.min(1, (n - i) / (sr * 0.2)); }
      return o;
    },
    lonceng(f) {
      const n = Math.floor(sr * 1.8), o = new Float32Array(n), w = 2 * Math.PI * f / sr;
      for (let i = 0; i < n; i++) { const t = i / sr; o[i] = Math.min(1, t * 400) * (Math.sin(w * i) * Math.exp(-t * 3.2) + 0.28 * Math.sin(2.756 * w * i) * Math.exp(-t * 9) + 0.1 * Math.sin(5.404 * w * i) * Math.exp(-t * 18)) * 0.5; }
      return o;
    },
    bas(f) {
      const n = Math.floor(sr * 0.9), o = new Float32Array(n), w = 2 * Math.PI * f / sr;
      for (let i = 0; i < n; i++) { const t = i / sr; o[i] = Math.min(1, t * 120) * Math.exp(-t * 3.4) * (Math.sin(w * i) + 0.35 * Math.sin(2 * w * i) + 0.12 * Math.sin(3 * w * i)) * 0.7; }
      return o;
    },
    // Senar gesek pendek dan panjang: gelombang gergaji yang dibangun dari nada-nada atasnya.
    gesek(f) { return gergaji(f, 0.26, 9, (t, d) => Math.min(1, t * 90) * Math.exp(-t * 9) * Math.min(1, (d - t) * 60)); },
    biola(f) { return gergaji(f, 1.5, 7, (t, d) => Math.min(1, t * 7) * Math.min(1, (d - t) * 3), 0.006); },
    // Piano: palu yang empuk, lalu nada-nada atasnya padam lebih dulu.
    piano(f) {
      const n = Math.floor(sr * 3.4), o = new Float32Array(n), p = Math.sqrt(f / 262);
      for (let k = 1; k <= 9 && f * k < 7000; k++) { const w = 2 * Math.PI * f * k * Math.sqrt(1 + 0.0004 * k * k) / sr, v = 0.62 / k ** 1.15, d = (0.75 + 0.55 * k) * p; for (let i = 0; i < n; i++) { const t = i / sr; o[i] += Math.sin(w * i) * v * (0.75 * Math.exp(-t * d) + 0.25 * Math.exp(-t * d * 4)); } }
      for (let i = 0; i < n; i++) o[i] *= Math.min(1, i / (sr * 0.006), (n - i) / (sr * 0.3));
      return o;
    },
    senar(f) { return gergaji(f, 4.3, 6, (t, d) => Math.min(1, t / 0.9) * Math.min(1, (d - t) / 0.9), 0.003); },
    genderang(f) {
      const n = Math.floor(sr * 0.9), o = new Float32Array(n); let l = 0, w = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; w += 2 * Math.PI * (f * 0.25 + 70 * Math.exp(-t * 26)) / sr; l += 0.12 * (r() * 2 - 1 - l); o[i] = (Math.sin(w) * Math.exp(-t * 6.5) + 1.6 * l * Math.exp(-t * 22)) * Math.min(1, i / 60); }
      return o;
    },
    // Alat musik dansa: tendangan yang padat, tepukan, bas pendek, dan petikan synth yang terang.
    tendang() { const n = Math.floor(sr * 0.42), o = new Float32Array(n); let w = 0; for (let i = 0; i < n; i++) { const t = i / sr; w += 2 * Math.PI * (47 + 130 * Math.exp(-t * 38)) / sr; o[i] = (Math.tanh(1.5 * Math.sin(w)) * Math.exp(-t * 8.5) + 0.35 * (r() * 2 - 1) * Math.exp(-t * 420)) * Math.min(1, i / 20, (n - i) / 600); } return o; },
    tepuk() { const n = Math.floor(sr * 0.28), o = new Float32Array(n), F = 2 * Math.sin(Math.PI * 1500 / sr); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / sr, e = (t < 0.03 ? 0.75 * Math.exp(-((t * 1000) % 10) * 0.45) : 0) + (t > 0.022 ? Math.exp(-(t - 0.022) * 21) : 0); b += F * a; a += F * (r() * 2 - 1 - b - 0.75 * a); o[i] = a * e * 1.5; } return o; },
    desis() { const n = Math.floor(sr * 0.13), o = new Float32Array(n); let l = 0, q = 0; for (let i = 0; i < n; i++) { const x = r() * 2 - 1, y = x - l; o[i] = (y - q) * 0.4 * Math.exp(-i / sr * 32) * Math.min(1, i / 40); l = x; q = y; } return o; },
    basdansa(f) { const n = Math.floor(sr * 0.22), o = new Float32Array(n), w = 2 * Math.PI * f / sr; for (let i = 0; i < n; i++) { const t = i / sr; let x = 0; for (let k = 1; k <= 7; k++) x += Math.sin(w * k * i) / k * Math.exp(-t * k * 3.2); o[i] = Math.tanh(x * 1.1) * 0.55 * Math.min(1, t * 260) * Math.min(1, (0.22 - t) * 26); } return o; },
    synth(f) { const n = Math.floor(sr * 0.42), o = new Float32Array(n); for (const g of [0.994, 1, 1.006]) { const w = 2 * Math.PI * f * g / sr; for (let k = 1; k <= 11 && f * k < 9000; k++) for (let i = 0; i < n; i++) { const t = i / sr; o[i] += Math.sin(w * k * i + g * 90) / k * Math.exp(-t * (5.5 + k * 2.6)); } } for (let i = 0; i < n; i++) o[i] *= 0.24 * Math.min(1, i / 60, (n - i) / 900); return o; },
    // Seruling bambu: napas yang halus dan getaran yang masuk belakangan.
    seruling(f) { const n = Math.floor(sr * 0.95), o = new Float32Array(n); let w = 0, l = 0; for (let i = 0; i < n; i++) { const t = i / sr; w += 2 * Math.PI * f * (1 + 0.006 * Math.sin(34 * t) * Math.min(1, t * 2.4)) / sr; l += 0.2 * (r() * 2 - 1 - l); o[i] = (Math.sin(w) + 0.22 * Math.sin(2 * w) + 0.07 * Math.sin(3 * w) + 0.1 * l) * 0.5 * Math.min(1, t * 18) * Math.min(1, (n - i) / (sr * 0.35)); } return o; },
    gong(f) { const n = Math.floor(sr * 2.2), o = new Float32Array(n), w = 2 * Math.PI * f / sr; for (let i = 0; i < n; i++) { const t = i / sr; o[i] = Math.min(1, t * 300) * (Math.sin(w * i * (1 + 0.02 * Math.exp(-t * 7))) * Math.exp(-t * 2.1) + 0.5 * Math.sin(1.52 * w * i) * Math.exp(-t * 3.4) + 0.3 * Math.sin(2.43 * w * i) * Math.exp(-t * 5)) * 0.5 * Math.min(1, (n - i) / (sr * 0.3)); } return o; },
    gemerincing() { const n = Math.floor(sr * 0.16), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; let x = 0; for (const f of [5210, 6130, 7340, 8260]) x += Math.sin(2 * Math.PI * f * t); o[i] = x * 0.14 * Math.exp(-t * 34) * Math.min(1, i / 30); } return o; },
    kocok() { const n = Math.floor(sr * 0.07), o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { const x = r() * 2 - 1; o[i] = (x - l) * Math.exp(-i / sr * 55) * Math.min(1, i / 90); l = x; } return o; },
  };
  return (nama, n = 0) => { const k = nama + n; if (!simpan.has(k)) simpan.set(k, buat[nama](hz(n))); return simpan.get(k); };
}
// Hasil: [kiri, kanan] sepanjang "detik", puncaknya 0,8 dan memudar di akhir.
// tenaga(t) = 0 sampai 1, hanya untuk Megah dan Romantis: seberapa keras genderang dan senarnya di detik itu.
export function buatMusik(suasana, detik, sr, benih, tenaga = null) {
  const g = LAGU[suasana] || LAGU.ceria, r = acakan(benih + suasana), nada = alatMusik(sr, r), n = Math.ceil(detik * sr), out = [new Float32Array(n), new Float32Array(n)];
  // Waktu dan kerasnya digeser sedikit supaya terdengar seperti dimainkan orang.
  const taruh = (b, t, v0, pan = 0) => { const v = v0 * (0.82 + r() * 0.36), s = Math.round((t + (r() - 0.5) * 0.016) * sr), a = Math.min(b.length, n - s), kiri = v * Math.cos((pan + 1) * Math.PI / 4), kanan = v * Math.sin((pan + 1) * Math.PI / 4); for (let i = Math.max(0, -s); i < a; i++) { out[0][s + i] += b[i] * kiri; out[1][s + i] += b[i] * kanan; } };
  const ketuk = 60 / g.bpm, bar = ketuk * 4, naik = [0, 2, 5, -2][Math.floor(r() * 4)], jalur = g.akor[Math.floor(r() * g.akor.length)], total = Math.ceil(detik / bar);
  // Bantalan lembut: tiga nada panjang yang saling menyambung.
  const bantal = (f, t, d, v, pan) => { const s = Math.round(t * sr), k = Math.floor(d * sr), w = 2 * Math.PI * f / sr, l = v * Math.cos((pan + 1) * Math.PI / 4), q = v * Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < k && s + i < n; i++) { const e = Math.sin(Math.PI * i / k) ** 0.7, x = e * (Math.sin(w * i) + 0.3 * Math.sin(2.003 * w * i) + 0.12 * Math.sin(3.001 * w * i)); out[0][s + i] += x * l; out[1][s + i] += x * q; } };
  // Melodi pendek yang diulang dengan sedikit perubahan, supaya terasa seperti lagu, bukan nada acak.
  const motif = () => { let i = 2 + Math.floor(r() * 3); return Array.from({ length: 8 }, (_, k) => { i = Math.max(0, Math.min(g.tangga.length - 1, i + Math.floor(r() * 5) - 2)); return r() < (k % 2 ? g.ramai : g.ramai + 0.3) ? i : -1; }); };
  const A = motif(), B = motif();
  if (g.petik === 'kado') {
    // Temponya disesuaikan supaya lagunya selesai pas di ujung video.
    const { bait, k } = tempoUltah(detik), mulai = 0.12 + k;
    const nyanyi = (nada_, t, d) => { taruh(nada('piano', nada_), t, 0.42, -0.1); taruh(nada('lonceng', nada_ + 12), t, d < k ? 0.1 : 0.16, 0.25); };
    AWALAN.reduce((t, [x, d]) => { nyanyi(x, t, d * k); return t + d * k; }, mulai - k);
    for (let b = 0; b < bait; b++) {
      const t0 = mulai + b * 24 * k, akhir = b === bait - 1;
      let t = t0;
      for (const [x, d] of ULTAH) { nyanyi(x, t, d * k); t += d * k; }
      if (!akhir) for (const [x, d] of AWALAN) { nyanyi(x, t, d * k); t += d * k; }
      for (const [ke, lamanya, dasar, jarak] of IRINGAN) {
        const akor = jarak.map((x) => dasar + x - (dasar > 5 ? 12 : 0)), a = t0 + ke * k;
        akor.slice(0, 3).forEach((x, i) => bantal(hz(x), a - 0.05, lamanya * k + 0.2, 0.032, (i - 1) * 0.6));
        taruh(nada('bas', akor[0] - 12), a, 0.4);
        for (let j = 1; j < lamanya; j++) akor.slice(0, 3).forEach((x, i) => taruh(nada('petik', x), a + j * k + i * 0.01, 0.12, -0.3));
      }
      for (let j = 0; j < 24; j++) {
        const t1 = t0 + j * k, ramai = b > 0 || bait === 1 && j >= 12;
        taruh(nada('gemerincing'), t1, ramai ? 0.08 : 0.04, 0.35);
        if (ramai && j % 3 === 0) taruh(nada('tendang'), t1, 0.3);
        if (ramai && j % 3) taruh(nada('tepuk'), t1, 0.13, -0.15);
      }
    }
    // Sisa waktunya diisi akor penutup dengan lonceng naik.
    for (let t = mulai + 24 * bait * k; t < detik - 0.8; t += 3 * k) {
      [0, 4, 7].forEach((x, i) => bantal(hz(x), t, 3 * k, 0.04, (i - 1) * 0.6));
      [12, 16, 19, 24].forEach((x, i) => taruh(nada('lonceng', x), t + i * k / 2, 0.16, (i - 1.5) * 0.3));
    }
  } else if (g.petik === 'dansa') {
    // Nadanya dulu, lalu semuanya mengempis sebentar di tiap tendangan, baru drumnya ditaruh. Itu yang membuatnya terasa berdenyut.
    // jeda = satu bar tanpa tendangan yang naik ke bagian berikutnya: tiap 8 bar, atau tepat sebelum kartu penutup iklan.
    const kuat = (b) => (tenaga ? tenaga(Math.min(detik, (b + 0.5) * bar)) : 1), jeda = (b) => (tenaga ? kuat(b) < 0.4 : b % 8 === 7 && b < total - 1);
    for (let b = 0; b < total; b++) {
      const t = b * bar, [dasar, jarak] = jalur[b % 4], akor = jarak.map((x) => dasar + x + naik - (dasar > 7 ? 12 : 0)), sepi = jeda(b);
      akor.forEach((x, i) => bantal(hz(x), t - 0.05, bar + 0.25, 0.055, (i - 1) * 0.6));
      if (!sepi) for (let k = 0; k < 8; k++) if (k % 2 || b > 1 && k % 4 === 2) taruh(nada('basdansa', akor[0] - 24), t + k * ketuk / 2, 0.62);
      [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((x, j) => (sepi ? akor.slice(0, 2) : [...akor, akor[0] + 12]).forEach((q, i) => taruh(nada('synth', q + 12), t + x * ketuk, (j % 3 ? 0.17 : 0.23) * (sepi ? 0.6 : 1), (i - 1.5) * 0.4)));
      if (b > 0 && !sepi) (b % 4 < 2 ? A : b % 4 === 2 ? B : A.map((x, k) => (k > 5 ? -1 : x))).forEach((x, k) => { if (x >= 0) taruh(nada('lonceng', g.tangga[x] + naik + 12), t + k * ketuk / 2, 0.24, k % 2 ? 0.4 : -0.4); });
      if (sepi) for (let k = 0; k < 16; k++) { const s = Math.round((t + k * ketuk / 4) * sr); if (s < n) taruh(nada('tepuk'), t + k * ketuk / 4, 0.05 + 0.2 * (k / 15) ** 2, 0); }
    }
    for (let i = 0; i < n; i++) { const t = i / sr, x = t % ketuk; if (jeda(Math.floor(t / bar))) continue; const v = 1 - 0.62 * Math.exp(-x * 11) * Math.min(1, x * 200); out[0][i] *= v; out[1][i] *= v; }
    for (let b = 0; b < total; b++) {
      if (jeda(b)) continue;
      for (let k = 0; k < 4; k++) { const t = b * bar + k * ketuk; taruh(nada('tendang'), t, 0.95); if (k % 2) taruh(nada('tepuk'), t, 0.42, 0.05); taruh(nada('desis'), t + ketuk / 2, 0.3, 0.3); if (b > 1) { taruh(nada('desis'), t + ketuk / 4, 0.1, -0.3); taruh(nada('desis'), t + ketuk * 0.75, 0.12, -0.3); } }
    }
  } else for (let b = 0; b < total; b++) {
    const t = b * bar, [dasar, jarak] = jalur[b % 4], akor = jarak.map((x) => dasar + x + naik - (dasar > 7 ? 12 : 0));
    akor.slice(0, 3).forEach((x, i) => bantal(hz(x), t - 0.15, bar + 0.5, g.petik === 'jarang' ? 0.075 : g.petik === 'piano' ? 0.02 : 0.045, (i - 1) * 0.5));
    if (g.petik !== 'piano') [0, 2].forEach((k) => taruh(nada('bas', akor[0] - 12), t + k * ketuk, k ? 0.32 : 0.42));
    if (g.petik === 'gitar') (b % 4 === 3 ? [0, 1.5] : [0, 1.5, 2.5, 3]).forEach((k, j) => { const l = j % 2 ? [...akor].reverse() : akor; [...l, akor[0] + 12].forEach((x, i) => taruh(nada('petik', x), t + k * ketuk + i * 0.011, j % 2 ? 0.1 : 0.15, -0.25)); });
    else if (g.petik === 'gesek') {
      const kuat = (x) => (tenaga ? tenaga(Math.min(detik, t + x * ketuk)) : b % 8 < 2 ? 0.4 : 0.8);
      // Genderang: pola tiga-tiga-dua, dengan rentetan kecil di ujung bait.
      [[0, 1], [1.5, 0.6], [3, 0.8], ...(b % 4 === 3 ? [[2.5, 0.5], [3.5, 0.7], [3.75, 0.6]] : [[2, 0.35]])].forEach(([x, v]) => { const k = kuat(x); if (k > 0.3) taruh(nada('genderang', x === 0 ? 0 : 4), t + x * ketuk, 0.62 * v * k, x ? 0.2 : 0); });
      for (let k = 0; k < 8; k++) { const v = kuat(k / 2); taruh(nada('gesek', akor[[0, 0, 2, 0, 1, 0, 2, 1][k]] + (v > 0.6 ? 0 : 12) - 12), t + k * ketuk / 2, (k % 4 ? 0.2 : 0.3) * (0.25 + 0.75 * v), k % 2 ? 0.35 : -0.35); }
    } else if (g.petik === 'piano') {
      // Balada: tangan kiri berjalan pelan, senar gesek masuk belakangan dan membesar bersama ceritanya.
      const kuat = Math.min(1, (tenaga ? tenaga(Math.min(detik, t)) : 0.5) * 0.6 + 0.6 * b / Math.max(1, total)), tiga = akor.slice(0, 3);
      [tiga[0] - 24, tiga[2] - 24, tiga[0] - 12, tiga[1] - 12, tiga[2] - 12, tiga[1] - 12, tiga[0] - 12, tiga[2] - 24].forEach((x, k) => taruh(nada('piano', x), t + k * ketuk / 2, (k === 0 ? 0.2 : k === 1 || k === 7 ? 0.13 : 0.2) * (0.75 + 0.35 * kuat), -0.2));
      if (b > 1) [tiga[0] - 12, tiga[2] - 12, tiga[1]].forEach((x, i) => taruh(nada('senar', x + (i ? 0 : 12)), t - 0.2, 0.17 * kuat, (i - 1) * 0.6));
      if (kuat > 0.75 && b % 2 === 0) taruh(nada('genderang', 0), t, 0.3 * kuat);
      if (b > 0 && b < total - 1) (b % 4 < 2 ? A : b % 4 === 2 ? B : A.map((x, k) => (k > 4 ? -1 : x))).forEach((x, k) => { if (x < 0 || k % 2 && r() < 0.5) return; const y = g.tangga[x] + naik; taruh(nada('piano', y), t + k * ketuk / 2, k % 2 ? 0.34 : 0.5, 0.2); if (b * 2 > total && k % 4 === 0) taruh(nada('biola', y + 12), t + k * ketuk / 2, 0.2 * kuat, 0.35); });
      continue;
    } else if (g.petik === 'arpegio') Array.from({ length: b % 4 === 3 ? 5 : 8 }, (_, k) => taruh(nada('petik', [...akor, akor[0] + 12, akor[1] + 12][[0, 2, 3, 1, 4, 3, 2, 1][k] % (akor.length + 2)]), t + k * ketuk / 2, k % 4 ? 0.2 : 0.27, k % 2 ? 0.3 : -0.3));
    else if (g.petik === 'guzheng') {
      // Petikan naik yang cepat di awal bar, lalu ketukan ringan. Gong kecil membuka tiap bait.
      [0, 1, 2].forEach((i) => taruh(nada('petik', akor[i]), t + i * 0.045, 0.24, -0.3)); [1, 2, 2.5, 3].forEach((x, i) => taruh(nada('petik', akor[[1, 2, 1, 2][i]]), t + x * ketuk, 0.17, 0.25));
      if (b % 4 === 3) [0, 2, 4, 7, 9, 12].forEach((x, i) => taruh(nada('petik', x + naik + 12), t + 3 * ketuk + i * ketuk / 6, 0.13 + 0.012 * i, 0.3));
      if (b % 4 === 0) taruh(nada('gong', naik - 12), t, 0.2, 0);
      if (b > 0) { taruh(nada('genderang', 0), t, 0.26); taruh(nada('genderang', 4), t + 2.5 * ketuk, 0.14, 0.2); }
    } else if (g.petik === 'lonceng') {
      // Kotak musik: lonceng kecil berderet, piano pelan di bawahnya, gemerincing tiap ketukan.
      [0, 2, 1, 2, 0, 2, 1, 2].forEach((x, k) => taruh(nada('lonceng', akor[x] + 24), t + k * ketuk / 2, k % 4 ? 0.07 : 0.11, k % 2 ? 0.4 : -0.4)); [0, 2].forEach((k) => taruh(nada('piano', akor[k ? 2 : 0] - 12), t + k * ketuk, 0.2, -0.15));
      if (b > 0) for (let k = 0; k < 8; k++) taruh(nada('gemerincing'), t + k * ketuk / 2, k % 2 ? 0.045 : 0.1, 0.35);
    } else [0, 1.5, 3].forEach((k, i) => taruh(nada('petik', akor[(i + b) % 3] + 12), t + k * ketuk, 0.24, i - 1));
    if (g.kocok && b > 0) for (let k = 0; k < 8; k++) taruh(nada('kocok'), t + k * ketuk / 2, g.kocok * (k % 2 ? 1.5 : 1), 0.35);
    if (b > 0 && b < total - 1) (b % 4 < 2 ? A : b % 4 === 2 ? B : A.map((x, k) => (k > 5 ? -1 : x))).forEach((x, k) => { if (x >= 0) taruh(g.petik === 'gesek' ? nada('biola', g.tangga[x] + naik) : g.petik === 'guzheng' ? nada('seruling', g.tangga[x] + naik + (g.tangga[x] < 12 ? 12 : 0)) : nada('lonceng', g.tangga[x] + naik + 12), t + k * ketuk / 2, 0.17 * (k % 2 ? 0.8 : 1), 0.2); });
  }
  let puncak = 1e-6;
  for (const c of out) for (let i = 0; i < n; i++) puncak = Math.max(puncak, Math.abs(c[i]));
  const akhir = Math.floor(sr * 1.6);
  for (const c of out) for (let i = 0; i < n; i++) c[i] *= 0.8 / puncak * Math.min(1, i / (sr * 0.05), (n - i) / akhir);
  return out;
}
// Desir pergantian adegan: derau yang nadanya naik lalu hilang.
export function buatDesir(sr) {
  const n = Math.round(sr * 0.62), o = new Float32Array(n), r = acakan('desir');
  let a = 0, b = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, f = 2 * Math.sin(Math.PI * (350 + 1900 * Math.sin(Math.PI * u) ** 2) / sr); // penyaring yang tengahnya ikut bergerak
    b += f * a; a += f * (r() * 2 - 1 - b - 0.7 * a);
    o[i] = a * Math.sin(Math.PI * u) ** 2 * 0.8;
  }
  return o;
}
// Hentakan rendah untuk adegan aksi: nada yang jatuh ke dasar, dengan sedikit bunyi kayu di depannya.
export function buatDentum(sr) {
  const n = Math.round(sr * 1.3), o = new Float32Array(n), r = acakan('dentum');
  let w = 0, l = 0, puncak = 0;
  for (let i = 0; i < n; i++) { const t = i / sr; w += 2 * Math.PI * (34 + 78 * Math.exp(-t * 9)) / sr; l += 0.05 * (r() * 2 - 1 - l); o[i] = (Math.sin(w) * Math.exp(-t * 4.2) + 1.3 * l * Math.exp(-t * 12)) * Math.min(1, i / 40, (n - i) / 900); puncak = Math.max(puncak, Math.abs(o[i])); }
  for (let i = 0; i < n; i++) o[i] /= puncak;
  return o;
}
// Cipratan air: hempasan yang basah, lalu butiran yang jatuh satu per satu.
export function buatPercik(sr) {
  const n = Math.round(sr * 1.15), o = new Float32Array(n), r = acakan('percik');
  let a = 0, b = 0, l = 0, puncak = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, F = 2 * Math.sin(Math.PI * (650 + 2600 * Math.exp(-t * 6)) / sr), x = r() * 2 - 1; b += F * a; a += F * (x - b - 0.85 * a); l += 0.08 * (x - l); o[i] = (a * 0.9 * Math.exp(-t * 6.2) + l * 1.5 * Math.exp(-t * 11) + (x - l) * 0.07 * Math.exp(-t * 4)) * Math.min(1, t / 0.012); }
  for (let j = 0; j < 46; j++) { // gelembung kecil: nada pendek yang naik
    const s = Math.floor((0.05 + 0.85 * r() ** 1.5) * sr), f = 700 + 2600 * r(), d = 0.012 + 0.035 * r(), v = 0.07 + 0.16 * r() * (1 - s / n), N = Math.floor(sr * d * 4); let w = 0;
    for (let i = 0; i < N && s + i < n; i++) { const t = i / sr; w += 2 * Math.PI * f * (1 + 9 * t) / sr; o[s + i] += Math.sin(w) * v * Math.exp(-t / d) * Math.min(1, i / 30); }
  }
  for (let i = 0; i < n; i++) { o[i] *= Math.min(1, (n - i) / 2400); puncak = Math.max(puncak, Math.abs(o[i])); }
  for (let i = 0; i < n; i++) o[i] /= puncak;
  return o;
}
