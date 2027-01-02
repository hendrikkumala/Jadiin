// Gerak layer di Edit video: gerak siap pakai (x.pola), dari titik ke titik (x.jalur), dan gerak yang berulang (x.hidup). Semuanya fungsi dari waktu, jadi pratinjau dan file akhir selalu sama.
//   x.pola  = salah satu POLA, dihitung dari letak bendanya. Bendanya dipindah = geraknya ikut pindah.
//   x.jalur = [{ t, x, y, besar, putar, bening }], t = detik sejak layernya mulai. Kosong = diam di tempatnya. Tidak pernah bersama pola.
//   x.putar = miringnya dalam derajat. x.hidup = salah satu HIDUP.
export const HIDUP = [['', 'Diam'], ['denyut', 'Berdenyut'], ['goyang', 'Goyang'], ['apung', 'Melayang'], ['putar', 'Berputar']];
export const POLA = [['besar', 'Membesar pelan'], ['kecil', 'Mengecil pelan'], ['kanan', 'Jalan ke kanan'], ['kiri', 'Jalan ke kiri'], ['naik', 'Naik dari bawah'], ['jatuh', 'Jatuh dari atas']];
export const MAKS_TITIK = 20, DEKAT = 0.08;
const ISI = ['x', 'y', 'besar', 'putar', 'bening'], jepit = (v, a, z) => Math.min(z, Math.max(a, v)), bulat = (v) => Math.round(v * 1000) / 1000, pilih = (k) => Object.fromEntries(ISI.map((n) => [n, k[n]])), dasar = (x) => ({ x: x.x, y: x.y, besar: x.besar, putar: x.putar || 0, bening: x.bening ?? 1 });
function jalurPola(x) {
  const k = dasar(x), n = Math.min(x.lama, 30), cepat = Math.min(1.1, x.lama * 0.5), [a, b, z] = { besar: [{}, { besar: k.besar * 1.35 }, n], kecil: [{ besar: k.besar * 1.35 }, {}, n], kanan: [{ x: k.x - 0.3 }, { x: k.x + 0.3 }, n], kiri: [{ x: k.x + 0.3 }, { x: k.x - 0.3 }, n], naik: [{ y: k.y + 0.9 }, {}, cepat], jatuh: [{ y: k.y - 0.9 }, {}, cepat] }[x.pola];
  return [{ t: 0, ...k, ...a }, { t: bulat(z), ...k, ...b }];
}
export const jalurnya = (x) => (x.pola ? jalurPola(x) : x.jalur?.length ? x.jalur : null);
// Keadaan di detik d sejak layernya mulai, tanpa gerak berulangnya.
export function keadaanDi(x, d) {
  const l = jalurnya(x); if (!l) return dasar(x); if (d <= l[0].t) return pilih(l[0]); const n = l.findIndex((y) => y.t > d); if (n < 0) return pilih(l.at(-1));
  const a = l[n - 1], b = l[n], u = (d - a.t) / Math.max(0.001, b.t - a.t), s = x.pola === 'naik' || x.pola === 'jatuh' ? 1 - (1 - u) ** 3 : u * u * (3 - 2 * u); return Object.fromEntries(ISI.map((k) => [k, a[k] + (b[k] - a[k]) * s]));
}
// Yang digambar di detik t garis waktu: layernya dengan letak, besar, miring, dan beningnya saat itu.
export function layerKini(x, t) {
  const d = t - x.mulai, g = { ...x, ...keadaanDi(x, d) };
  if (x.hidup === 'denyut') g.besar *= 1 + 0.07 * Math.sin(d * 5.2); else if (x.hidup === 'goyang') g.putar += 7 * Math.sin(d * 6.4); else if (x.hidup === 'apung') { g.y += 0.013 * Math.sin(d * 2.3); g.putar += 2.5 * Math.sin(d * 1.7); } else if (x.hidup === 'putar') g.putar += d * 90;
  return g;
}
// Mengubah letak, besar, miring, atau beningnya di detik d. Yang diam atau memakai pola dipindah seluruhnya; yang sudah punya titik mendapat titik baru di detik itu.
export function aturLayer(x, d, isi) {
  if (x.pola) { const k = keadaanDi(x, d), b = dasar(x); for (const [n, v] of Object.entries(isi)) x[n] = bulat(n === 'besar' ? b.besar * v / (k.besar || 1) : b[n] + v - k[n]); return; }
  if (!x.jalur?.length) { Object.assign(x, isi); return; }
  const k = { ...keadaanDi(x, d), ...isi }, l = x.jalur, ada = titikDi(x, d); if (ada) Object.assign(ada, k); else if (l.length < MAKS_TITIK) { l.push({ t: bulat(Math.max(0, d)), ...k }); l.sort((a, b) => a.t - b.t); }
}
export const titikDi = (x, d) => x.jalur?.find((y) => Math.abs(y.t - d) < DEKAT) || null;
const jadiTitik = (x) => { if (x.pola) { x.jalur = jalurPola(x); delete x.pola; } };
export function tambahTitik(x, d) { jadiTitik(x); const k = keadaanDi(x, d); x.jalur ||= []; if (titikDi(x, d) || x.jalur.length >= MAKS_TITIK) return; x.jalur.push({ t: bulat(Math.max(0, d)), ...k }); x.jalur.sort((a, b) => a.t - b.t); }
// Titik terakhir dihapus = kembali diam di tempat titik itu.
export function buangTitik(x, d) { const y = titikDi(x, d); if (!y) return; x.jalur = x.jalur.filter((z) => z !== y); if (!x.jalur.length) { delete x.jalur; Object.assign(x, pilih(y)); } }
// id kosong = tanpa gerak: bendanya diam di tempat yang sedang terlihat.
export function pasangPola(x, id, d = 0) { if (x.jalur || !id && x.pola && !['naik', 'jatuh'].includes(x.pola)) Object.assign(x, keadaanDi(x, d)); delete x.jalur; delete x.pola; if (POLA.some(([v]) => v === id)) x.pola = id; }
// Dipakai saat layernya dibelah, ditarik ujung kirinya, atau diubah kecepatannya.
export function belahJalur(x, y, d) { if (!jalurnya(x)) return; const s = keadaanDi(x, d); jadiTitik(x); const l = x.jalur; x.jalur = [...l.filter((k) => k.t < d - DEKAT), { t: bulat(d), ...s }]; delete y.pola; y.jalur = [{ t: 0, ...s }, ...l.filter((k) => k.t > d + DEKAT).map((k) => ({ ...k, t: bulat(k.t - d) }))]; }
export const geserJalur = (x, g) => { x.jalur?.forEach((k) => { k.t = bulat(k.t - g); }); }, skalaJalur = (x, s) => { x.jalur?.forEach((k) => { k.t = bulat(k.t * s); }); };
// Dari file cadangan: hanya yang dikenal dan angkanya wajar.
export function sahGerak(x) {
  const N = (v, a, z, b) => (Number.isFinite(v) ? jepit(v, a, z) : b), ada = (l, v) => !!v && l.some(([y]) => y === v), h = (Array.isArray(x.jalur) ? x.jalur : []).slice(0, MAKS_TITIK).filter((k) => k && typeof k === 'object').map((k) => ({ t: N(k.t, -600, 600, 0), x: N(k.x, -1, 2, 0.5), y: N(k.y, -1, 2, 0.5), besar: N(k.besar, 0.05, 4, 1), putar: N(k.putar, -3600, 3600, 0), bening: N(k.bening, 0, 1, 1) })).sort((a, b) => a.t - b.t), putar = N(x.putar, -360, 360, 0);
  return { ...(putar && { putar }), ...(ada(HIDUP, x.hidup) && { hidup: x.hidup }), ...(ada(POLA, x.pola) ? { pola: x.pola } : h.length ? { jalur: h } : {}) };
}
