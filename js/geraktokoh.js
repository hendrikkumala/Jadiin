// Gerak tubuh tokoh pembawa acara: kapan ia menunjuk, membuka tangan, menghitung, manggut, geleng, atau menengok ke tulisannya. (Permintaan pemilik, 2 Januari 2027: "tangannya kaku ... kepala juga boleh nengok ke atas, mangut, atau geleng, natural aja")
// Tanpa AI: dibaca dari kalimat yang sedang diucapkan dan dari kapan poinnya muncul. Semuanya murni dari waktu film: detik yang sama selalu menghasilkan sikap yang sama, jadi pratinjau dan file MP4-nya sama persis.
// Menambah kata atau gerakan: satu baris di KATA atau SIKAP, lalu contohnya di tes/t67.js.

// ---------- Sikap ----------
// Lengan = [bahu, siku, pergelangan, bentuk tangan, balik, pendek]. Sudut dalam derajat: 0 = lurus ke bawah, positif = ke luar menjauhi badan; siku dihitung dari lengan atasnya.
// balik = punggung tangannya yang terlihat, pendek = lengan bawahnya mengarah ke penonton. a = lengan di sisi yang aktif, b = lengan satunya.
const SANTAI = [13, -16, 0, 'santai', true], PINGGANG = [46, -104, -8, 'santai', true], PERUT = [18, -84, 4, 'santai', true, 0.92];
const SIKAP = {
  santai: { a: SANTAI, b: [15, -12, 0, 'santai', true] }, pinggang: { a: PINGGANG, b: SANTAI }, rapat: { a: [15, -76, 6, 'santai', true, 0.9], b: [17, -80, 2, 'santai', true, 0.9], tahan: true },
  jelas: { a: [30, 62, 14, 'buka'], b: PERUT }, jelas2: { a: [22, 96, -8, 'buka', false, 0.86], b: SANTAI }, buka: { a: [34, 50, 16, 'buka'], b: [32, 54, 14, 'buka'] }, ajak: { a: [24, 30, 20, 'buka', false, 0.8], b: [24, 34, 18, 'buka', false, 0.8] },
  lebar: { a: [56, 34, 8, 'buka'], b: [54, 38, 8, 'buka'] }, kecil: { a: [16, -98, -16, 'santai', true, 0.8], b: [16, -98, -16, 'santai', true, 0.8], tahan: true }, tanya: { a: [26, 84, 22, 'buka', false, 0.9], b: [26, 84, 22, 'buka', false, 0.9], naik: 7, miring: 7 },
  dada: { a: [22, -124, 6, 'santai', true, 0.9], b: SANTAI }, hitung: { a: [30, 128, 2, 'tunjuk'], b: PERUT }, jempol: { a: [30, 72, 0, 'jempol'], b: PINGGANG }, tolak: { a: [26, 112, 0, 'buka', false, 0.9], b: [26, 112, 0, 'buka', false, 0.9], ayun: 11 },
  sapa: { a: [66, 98, 0, 'buka'], b: SANTAI, ayun: 17 }, sapa2: { a: [62, 102, 0, 'buka'], b: PINGGANG, ayun: 17 },
  tunjukatas: { a: [70, 90, -4, 'tunjuk'], b: PERUT }, tunjukatas2: { a: [64, 96, 10, 'buka'], b: PINGGANG }, tunjuksisi: { a: [72, 22, -4, 'tunjuk'], b: PERUT }, tunjuksisi2: { a: [60, 36, 6, 'buka'], b: PINGGANG },
};
const BIASA = ['jelas', 'buka', 'jelas2', 'rapat', 'ajak', 'jelas', 'pinggang', 'buka'], DIAM = ['santai', 'pinggang', 'rapat', 'santai', 'jelas2'];
// [pola, sikap, gerak kepala]. Yang pertama cocok yang dipakai; yang sikapnya kosong hanya menggerakkan kepala.
const KATA = [
  [/\b(halo|hai|hei|selamat (pagi|siang|sore|malam|datang)|assalamu\S*)\b/, 'sapa', ''], [/\b(terima ?kasih|makasih|sampai jumpa|dadah)\b/, 'sapa2', 'angguk'],
  [/\b(jangan|hindari|stop|berhenti|dilarang)\b/, 'tolak', 'geleng'], [/\b(bukan|tidak|nggak|enggak|gak|tanpa|belum|salah|mustahil)\b/, '', 'geleng'],
  [/\b(bagus|hebat|terbaik|berhasil|sukses|mantap|setuju|juara|keren|untung)\b/, 'jempol', 'angguk'], [/\b(pertama|kedua|ketiga|keempat|kelima|satu|dua|tiga|empat|lima|nomor)\b/, 'hitung', ''],
  [/\b(besar|luas|banyak|seluruh|semua\S*|tinggi|lebar|naik|tumbuh|meningkat)\b/, 'lebar', 'angguk'], [/\b(kecil|sedikit|hemat|murah|pendek|sederhana|turun)\b/, 'kecil', ''], [/\b(kamu|anda|kalian|teman\S*|ayo|mari|yuk)\b/, 'ajak', 'angguk'], [/\b(aku|saya|kami|kita|cinta|sayang|senang|bangga)\b/, 'dada', ''],
  [/\b(ya|iya|benar|betul|pasti|tentu|memang|jadi|karena|penting)\b/, '', 'angguk'],
];

// ---------- Jadwalnya ----------
const acak = (a, b = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// Kata yang diucapkan di seluruh film, dengan waktu filmnya.
function ucapan(E) { const out = []; for (const x of E.suara) { const u = x.keras > 0 && E.ucap?.[x.media]; if (!u) continue; for (const [teks, a, z] of u.kata) { const t = x.mulai + a - x.dari; if (a >= x.dari - 0.02 && t < x.mulai + x.lama) out.push({ teks, a: t, z: Math.min(x.mulai + x.lama, t + z - a) }); } } return out.sort((p, q) => p.a - q.a); }
// Satu gerakan untuk satu potong kalimat, 1 sampai 3,4 detik, seperti orang yang sedang bicara.
function potongan(kata) { const out = []; let b = []; const tutup = () => { if (b.length) out.push({ a: b[0].a, z: b.at(-1).z, teks: b.map((k) => k.teks).join(' ').toLowerCase(), tanya: /\?["”')]*$/.test(b.at(-1).teks) }); b = []; }; kata.forEach((k, i) => { b.push(k); const n = kata[i + 1], lama = k.z - b[0].a; if (!n || n.a - k.z > 0.5 || /[.!?…]["”')]*$/.test(k.teks) && lama > 0.5 || /[,;:]$/.test(k.teks) && lama > 1.1 || lama > 3.2) tutup(); }); return out; }
// Papan isinya ada di sebelah mana tokoh ini: 'atas', 'kiri', atau 'kanan'.
const arahPapan = (p, x) => (Math.abs(p.x - x.x) > 0.18 ? p.x < x.x ? 'kiri' : 'kanan' : 'atas');
// E = editannya, x = layer tokohnya. Hasil: { g: [{ t, s: sikap, sisi }], k: [{ t, y, p }] = ke mana kepalanya menghadap, tekan: [t], geleng: [t], kedip: [t] }.
export function acaraGerak(E, x, sapa = true) {
  const benih = [...String(x.id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7), g = [], k = [{ t: -9, y: 0, p: 0 }], tekan = [], geleng = [], awal = x.mulai, akhir = x.mulai + x.lama, di = (t) => t >= awal - 0.3 && t < akhir, kata = ucapan(E).filter((w) => di(w.a)), frasa = potongan(kata); let lalu = '', lalu2 = '', sisi = acak(benih) < 0.5 ? 1 : -1, n = 0;
  const poin = E.atas.flatMap((q) => { const b = E.media.find((m) => m.id === q.media)?.buat; return b?.apa === 'papan' ? [{ t: q.mulai, papan: true, arah: arahPapan(q, x) }, ...(b.poin || []).map((_, i) => ({ t: q.mulai + (b.waktu?.[i] || 0) - (q.dari || 0), arah: arahPapan(q, x) }))] : []; }).filter((q) => di(q.t)).sort((a, b) => a.t - b.t);
  const pasang = (t, s, arah = 0) => { if (g.length && t - g.at(-1).t < 0.55) { if (g.at(-1).kuat) return; g.pop(); } sisi = arah || (acak(benih, ++n) < 0.62 ? -sisi : sisi); g.push({ t, s, sisi }); lalu2 = lalu; lalu = s; }, bebas = (l, i) => { for (let j = 0; j < l.length; j++) { const s = l[Math.floor(acak(benih, i * 13 + j) * l.length)]; if (s !== lalu && s !== lalu2) return s; } return l[i % l.length]; };
  // Menengok ke tulisannya begitu muncul, sambil menunjuk, lalu kembali ke penonton.
  const lihat = (t, arah, lama = 1) => { const q = { atas: [0, 2], kiri: [2, 0], kanan: [-2, 0] }[arah]; k.push({ t: t - 0.12, y: q[0], p: q[1] }, { t: t + lama, y: 0, p: 0 }); };
  const tunjuk = (q, i) => { const sisinya = q.arah === 'kiri' ? 1 : q.arah === 'kanan' ? -1 : 0; pasang(q.t - 0.16, q.arah === 'atas' ? i % 2 ? 'tunjukatas2' : 'tunjukatas' : i % 2 ? 'tunjuksisi2' : 'tunjuksisi', sisinya); g.at(-1).kuat = true; lihat(q.t, q.arah, 0.85 + acak(benih, i + 90) * 0.5); };
  if (sapa && !/^(halo|hai|selamat|assalam)/.test(frasa[0]?.teks || '') && !(x.dari > 0)) { pasang(awal + 0.1, 'sapa'); g.at(-1).kuat = true; }
  if (frasa.length) {
    let ip = 0; frasa.forEach((f, i) => {
      const t = Math.max(awal + 0.02, f.a - 0.18); while (ip < poin.length && poin[ip].t < f.a - 0.4) { if (!poin[ip].papan) tunjuk(poin[ip], ip); ip++; } const q = poin.slice(ip).find((y) => !y.papan && y.t <= f.z - 0.2), m = KATA.find(([r]) => r.test(f.teks));
      if (q && q.t - f.a < 0.7) { tunjuk(q, ip); ip = poin.indexOf(q) + 1; } else pasang(t, f.tanya ? 'tanya' : m?.[1] || bebas(BIASA, i));
      if (m?.[2] === 'geleng') geleng.push(f.a + 0.1); else if (m?.[2] === 'angguk') tekan.push(Math.max(f.a, f.z - 0.5));
      if (f.z - f.a > 2.1 && !q) { const y = (acak(benih, i + 40) < 0.5 ? 1 : -1) * (acak(benih, i + 41) < 0.35 ? 2 : 1); k.push({ t: f.a + 0.5, y, p: 0 }, { t: f.a + 1.2 + acak(benih, i + 42) * 0.7, y: 0, p: 0 }); } // melirik sebentar ke sisi lain
      const jeda = (frasa[i + 1]?.a ?? akhir) - f.z; if (jeda > 1.1) pasang(f.z + 0.3, bebas(DIAM, i + 200));
    }); while (ip < poin.length) { if (!poin[ip].papan) tunjuk(poin[ip], ip); ip++; }
    kata.forEach((w) => { if ((w.teks.length > 6 || /\d/.test(w.teks)) && w.a - (tekan.at(-1) ?? -9) > 0.85) tekan.push(w.a + 0.06); });
  } else {
    // Tanpa suara: menunjuk tiap poin yang muncul, dan di antaranya berganti sikap dengan santai.
    poin.forEach((q, i) => { if (!q.papan) tunjuk(q, i); else if (q.t > awal + 1) pasang(q.t, 'buka'); }); const l = [...g, { t: akhir }]; let isi = 0; l.forEach((a, i) => { let t = (l[i - 1]?.t ?? awal) + (i ? 1.7 : 0.4); while (t < a.t - 1) { g.push({ t, s: bebas(DIAM, isi), sisi: acak(benih, isi + 60) < 0.5 ? 1 : -1 }); if (acak(benih, isi + 70) < 0.6) k.push({ t: t + 0.6, y: acak(benih, isi) < 0.5 ? 1 : -1, p: 0 }, { t: t + 1.7, y: 0, p: 0 }); isi++; t += 2.6 + acak(benih, isi + 80) * 1.6; } });
  }
  const urut = (l) => l.sort((a, b) => a.t - b.t), kedip = []; for (let t = awal + 0.9; t < akhir; t += 1.7 + acak(benih, kedip.length + 300) * 3.1) kedip.push(t); if (!g.length) g.push({ t: awal, s: 'santai', sisi }); return { g: urut(g), k: urut(k), tekan: tekan.sort((a, b) => a - b), geleng, kedip };
}

// ---------- Sikap di satu detik ----------
// Gerakan seperti pegas: berangkat pelan, sedikit lewat, lalu diam. Bahu dulu, siku menyusul, lalu pergelangan, jadi tangannya tidak bergerak serempak seperti robot.
const pegas = (x, w = 9.5, z = 0.74) => { if (x <= 0) return 0; const d = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * x); return 1 - e * (Math.cos(d * x) + z * w / d * Math.sin(d * x)); }, terakhir = (l, t) => { let a = 0, z = l.length - 1, n = -1; while (a <= z) { const i = a + z >> 1; if ((l[i].t ?? l[i]) <= t) { n = i; a = i + 1; } else z = i - 1; } return n; };
function jalan(l, t, tunda, ambil, w, z) { const i = terakhir(l, t - tunda), m = Math.max(0, i - 3); let v = ambil(l[m]); for (let j = m + 1; j <= i; j++) { const d = ambil(l[j]) - v; v += d * pegas(t - tunda - l[j].t, (w || 9.5) * (1 - Math.min(0.36, Math.abs(d) / 460)), z); } return v; } // ayunan yang jauh lebih pelan, seperti lengan sungguhan
const denyut = (x, lama) => (x > 0 && x < lama ? Math.sin(x / lama * Math.PI) ** 2 : 0), gelombang = (t, a, b) => Math.sin(t * a + b) * 0.5 + Math.sin(t * a * 0.53 + b * 2.1) * 0.32 + Math.sin(t * a * 1.87 + b * 3.3) * 0.18; // gerak kecil yang tidak pernah berhenti dan tidak terasa berulang
const lengan = (e, sisi) => SIKAP[e.s][e.sisi === sisi ? 'a' : 'b'];
// v = keras suaranya 0-1. Hasil: { kiri, kanan: { bahu, siku, gelang, bentuk, balik, pendek }, condong, geser, naik, kepala: { y, p, miring }, kedip }. Kiri = di sisi kiri layar.
export function sikapTokoh(A, t, v = 0) {
  const e = A.g[Math.max(0, terakhir(A.g, t))], s = SIKAP[e.s], umur = t - e.t, it = terakhir(A.tekan, t), tk = it < 0 ? 0 : denyut(t - A.tekan[it], 0.46), ig = terakhir(A.geleng, t), gl = ig < 0 ? 0 : t - A.geleng[ig], ke = Math.max(0, terakhir(A.g, t)), lama = ke > 0 && umur < 0.3 ? A.g[ke - 1] : null;
  // Melambai: lengan bawah dan telapaknya berayun, lalu reda. Saat berganti sikap, ayunan yang lama dihabiskan dulu.
  const ayunan = (q, sisi, tunda) => { if (!q) return 0; const k = SIKAP[q.s], u = t - q.t, dua = q.s === 'tolak'; return !k.ayun || !dua && q.sisi !== sisi ? 0 : k.ayun * pegas(u, 14) * Math.min(1, Math.max(0, 2.3 - u) * 2.5) * Math.sin((u - tunda) * 13.2) * (q === e ? 1 : 1 - umur / 0.3) * (dua ? sisi : 1); };
  const satu = (sisi, f) => {
    const l = (i) => (q) => lengan(q, sisi)[i] ?? (i === 5 ? 1 : 0), h = lengan(A.g[Math.max(0, terakhir(A.g, t - 0.15))], sisi), hidup = jalan(A.g, t, 0, (q) => (SIKAP[q.s].tahan ? 0.35 : q.sisi === sisi ? 1 : 0.5), 8, 0.95) * tk, siku = jalan(A.g, t, 0.05, l(1)), dalam = Math.min(1, Math.max(0, 0.5 - siku / 80));
    return { bahu: jalan(A.g, t, 0, l(0), 8.6) + gelombang(t, 1.3 + f * 0.07, f) * 2.6 + 3 * hidup, siku: siku + gelombang(t, 1.9 + f * 0.11, f + 2) * 4.2 + (18 * dalam - 11) * hidup + ayunan(e, sisi, 0) + ayunan(lama, sisi, 0), gelang: jalan(A.g, t, 0.11, l(2), 10.5, 0.6) + gelombang(t, 2.1 + f * 0.13, f + 4) * 4 - 9 * hidup + (ayunan(e, sisi, 0.09) + ayunan(lama, sisi, 0.09)) * 0.65, bentuk: h[3], balik: !!h[4], pendek: jalan(A.g, t, 0.03, l(5), 9, 1 - 1e-6) };
  };
  const arah = (q) => (acak(Math.round(q.t * 10)) - 0.5) * 2, condong = jalan(A.g, t, 0, (q) => arah(q) * 1.9 + (SIKAP[q.s].a[0] > 40 ? q.sisi * 1.1 : 0), 5.2, 0.9), geleng = gl > 0 && gl < 1.35 ? Math.sin(gl * 2 * Math.PI * 1.55) * Math.min(1, gl * 5, (1.35 - gl) * 3) * 1.7 : 0;
  const pk = jalan(A.k, t, 0, (q) => q.p, 9.5, 0.82); // sedang menengok ke atas = tidak ikut manggut
  return { kiri: satu(1, 0), kanan: satu(-1, 3.3), condong: condong + gelombang(t, 0.8, 1) * 0.5, geser: jalan(A.g, t, 0.02, (q) => arah(q) * 7, 4.6, 0.95), naik: jalan(A.g, t, 0, (q) => SIKAP[q.s].naik || 0, 9) + (e.s === 'sapa' && umur > 0 && umur < 0.5 ? Math.sin(umur / 0.5 * Math.PI) * 20 : e.s === 'jempol' && umur > 0 && umur < 0.4 ? Math.sin(umur / 0.4 * Math.PI) * 9 : 0) - tk * 3, kepala: { y: jalan(A.k, t, 0, (q) => q.y, 10, 0.82) + geleng, p: pk - tk * 0.95 * Math.max(0, 1 - Math.abs(pk)) * (Math.abs(gl) > 1.35 || !gl ? 1 : 0.3), miring: jalan(A.g, t, 0.07, (q) => (SIKAP[q.s].miring || 0) * q.sisi + arah(q) * 2.6, 6, 0.9) + gelombang(t, 1.05, 5) * 1.1 + v * gelombang(t, 5.2, 2) * 0.9 }, kedip: (() => { const i = terakhir(A.kedip, t); return i >= 0 && t - A.kedip[i] < 0.13; })() };
}
// Sikap diam untuk gambar kecil, contoh untuk Pelukis, dan cuplikan: melambai ke penonton.
export const SIKAP_DIAM = { kiri: { bahu: 62, siku: 98, gelang: 0, bentuk: 'buka', balik: false, pendek: 1 }, kanan: { bahu: 13, siku: -16, gelang: 0, bentuk: 'santai', balik: true, pendek: 1 }, condong: 0, geser: 0, naik: 0, kepala: { y: 0, p: 0, miring: 2 }, kedip: false };
export const NAMA_SIKAP = Object.keys(SIKAP);
