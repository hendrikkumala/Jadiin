// Keadaan yang berubah selama cerita: lampu menyala atau mati, pintu terbuka atau tertutup, baju kering atau basah. (Dari tes AI asli, 2 Januari 2027: "lampu mati", tapi digambar menyala.)
// adegan.keadaan = { teks: narasinya saat ditulis, isi: [{ apa, begini, apa_en, begini_en }] }. Ditulis Penulis, dipakai Pelukis, dan dicocokkan Pemeriksa.
// Narasinya diubah pengguna = catatannya tidak dipakai lagi, karena bisa sudah tidak cocok.
const MAKS = 3, rapi = (t, n) => String(t ?? '').replace(/<<<|>>>/g, '').trim().replace(/\s+/g, ' ').slice(0, n);
export const SKEMA_KEADAAN = ['apa', 'begini', 'apa_en', 'begini_en'];
export const ATURAN_KEADAAN = `- "keadaan": hanya untuk hal yang BERUBAH selama cerita dan terlihat di gambar: lampu menyala atau mati, badan bercahaya atau redup, pintu terbuka atau tertutup, baju kering atau basah, benda utuh atau pecah. Tulis di SEMUA adegan yang memperlihatkannya, termasuk sebelum berubah, paling banyak ${MAKS}: "apa" bendanya dan "begini" keadaannya di adegan itu dalam bahasa Indonesia pendek; "apa_en" dan "begini_en" artinya dalam bahasa Inggris, ditulis sebagai yang terlihat, contoh "the red lantern" dan "switched off, dark glass, no glow". Perubahan yang jadi kejutan cerita belum boleh terlihat di adegan sebelumnya. Kosongkan kalau tidak ada yang berubah.`;
export const rapiKeadaan = (l, saring = (t) => t) => (Array.isArray(l) ? l : []).map((x) => ({ apa: rapi(x?.apa, 60), begini: rapi(x?.begini, 80), apa_en: saring(rapi(x?.apa_en, 80)), begini_en: saring(rapi(x?.begini_en, 140)) })).filter((x) => x.apa && x.begini && x.apa_en && x.begini_en).slice(0, MAKS);
export const pasangKeadaan = (a, l) => { if (l.length) a.keadaan = { teks: a.narasi, isi: l }; else delete a.keadaan; return a; };
// Gambar pembuka untuk video AI memperlihatkan saat SEBELUM aksinya, jadi keadaan adegannya belum berlaku.
export const keadaanKini = (a) => (a?.keadaan && a.keadaan.teks === a.narasi && !a.awal ? a.keadaan.isi : []);
const tanpaThe = (t) => t.replace(/^the\s+/i, '');
export const kalimatKeadaan = (a) => { const l = keadaanKini(a); return l.length ? `State of things at this exact moment. This overrides the reference pictures: ${l.map((x) => `the ${tanpaThe(x.apa_en)} is ${x.begini_en}`).join('; ')}. ` : ''; };
export const keadaanTeks = (a) => keadaanKini(a).map((x) => `${x.apa} ${x.begini}`).join(', ');
// ---------- Untuk Pemeriksa ----------
export const JAWAB_KEADAAN = ['begitu', 'sebaliknya', 'tidak jelas'];
export const soalKeadaan = (a) => { const l = keadaanKini(a); return l.length ? `- "keadaan": untuk tiap hal ini, apakah di gambar terlihat seperti yang ditulis? "begitu", "sebaliknya" (jelas terlihat berlawanan, misalnya ditulis mati tapi menyala), atau "tidak jelas" (tidak terlihat atau meragukan).\n${l.map((x, i) => `  k${i + 1} = ${rapi(x.apa, 60)}: ${rapi(x.begini, 80)} (${x.apa_en}: ${x.begini_en})`).join('\n')}\n` : ''; };
export const temuanKeadaan = (a) => keadaanKini(a).map((x, i) => (a.lihat?.keadaan?.[i] === 'sebaliknya' ? { masalah: `${x.apa} harusnya ${x.begini}, tapi di gambar sebaliknya.`, saran: `The ${tanpaThe(x.apa_en)} must be ${x.begini_en}.` } : null)).filter(Boolean);
