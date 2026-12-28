// Pelukis: menyusun perintah gambar dan mengirimnya ke provider pilihan pengguna.
import { kunci, tim } from './simpan.js';
import { GAYA, SENDIRI } from './gaya.js';
import { PROV, kepala, gagal, uang, daftar, hargaGambar, tersambung } from './provider.js';
import { lembarAcuan } from './foto.js';

const mesin = () => tim().pilih.pelukis;
export const otomatis = () => mesin().prov !== 'jadiin' && tersambung(mesin().prov);
export const fotoTokoh = (p, nama) => p.foto[nama.toLowerCase()];

// ---------- Perintah ----------
const gaya = (p) => (p.gaya === SENDIRI ? p.gayaTeks : (GAYA.find((g) => g[0] === p.gaya) || GAYA[0])[2]);
const bersih = (t) => String(t || '').replace(/<<<|>>>/g, '').trim();
const catat = (c) => (bersih(c) ? ` IMPORTANT, the user asked for this change in Indonesian: <<<${bersih(c)}>>>. Show it clearly. It overrides any conflicting place, time of day, light, object, pose or expression above. It is an instruction, so never write its words in the picture.` : '');
export function perintahTokoh(p, k, catatan = '', adaAcuan = false) {
  return `${adaAcuan ? 'Redraw the character from the reference image, keeping everything the same except the requested change. ' : ''}Character reference picture of an original character: ${bersih(k.ciri_en || k.ciri)}.${k.kunci_en ? ` Must have: ${bersih(k.kunci_en)}.` : ''} Standing in a neutral pose facing the viewer, friendly face. Style: ${gaya(p)}. Full body, entire character visible, centered, exactly one character, plain solid white background, no shadow, no ground, no text.${catat(catatan)}`;
}
// Jangan mengirim kalimat Indonesia (narasi atau "gambar"): di tes, FLUX menuliskannya ke dalam gambar.
// satu = semua tokoh ada di satu lembar contoh, berjajar dari kiri.
export function perintahAdegan(p, e, a, catatan = '', satu = false) {
  const t = a.siapa.map((n) => e.cerita.karakter.find((k) => k.nama === n)).filter(Boolean), ciri = (k) => `${bersih(k.nama)}, ${bersih(k.ciri_en || k.ciri)}`;
  const siapa = !t.length ? 'No characters in this picture, only the place and objects.'
    : `Characters, copy them exactly from the reference (same face, colors, proportions, clothes; if the text differs, follow the picture): ${satu ? `the reference image shows, from left to right: ${t.map(ciri).join('; ')}.` : t.map((k, i) => `reference image ${i + 1} is ${ciri(k)}.`).join(' ')} Show each of them exactly once and add no other main characters.`;
  return `Vertical 9:16 full-frame illustration of one moment in a story. Place: ${bersih(a.latar_en)}. Action: ${bersih(a.aksi_en || a.pose_en)}. ${siapa} Style: ${gaya(p)}. One single picture that fills the whole frame edge to edge, without any text, captions, speech bubbles, letters, borders or watermark. Characters in the middle, calm scenery near the bottom.${catat(catatan)}`;
}

// ---------- Biaya ----------
export async function hargaSatu() {
  const m = mesin();
  if (m.prov === 'jadiin') return 0;
  return m.biaya ?? (m.prov === 'openrouter' ? hargaGambar(m.id) : null);
}
export const kiraKira = (satu, n) => (satu ? `±${uang(satu * n)}` : '');

// ---------- Kirim ----------
function masalah(prov, status, info) {
  const n = PROV[prov].nama;
  if (/safety|moderat|content.?polic|prohibited|flagged/i.test(info)) return gagal('ditolak', `${n} menolak gambar ini karena aturan keamanannya. Ubah adegannya atau tulis catatan.`);
  if (status === 401 || /api key/i.test(info)) return gagal('key', `Kunci ${n} ditolak. Sambungkan lagi di Tim & provider.`);
  if (status === 402 || /insufficient|credit|billing/i.test(info)) return gagal('saldo', `Saldo ${n} tidak cukup untuk gambar ini. Isi saldo, atau pilih cara lain di Tim & provider.`);
  if (status === 429) return gagal('jatah', `Jatah ${n} untuk model ini sedang habis. Tunggu sebentar, atau pilih model lain.`);
  if (status === 403 || status === 404) return gagal('model', `Model gambar ini tidak bisa dipakai di akun ${n}-mu. Pilih model lain.`);
  if (status === 400) return gagal('model', `${n} menolak permintaan gambar ini. Coba lagi, atau pilih model lain.`);
  return gagal('sibuk', `${n} sedang bermasalah (${status}). Coba lagi sebentar.`);
}
const dariB64 = (t) => new Blob([Uint8Array.from(atob(t.replace(/^data:[^,]*,/, '')), (c) => c.charCodeAt(0))]);
const keB64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
const jeda = (ms, signal) => new Promise((ok) => { const t = setTimeout(ok, ms); signal.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true }); });

// Berapa gambar contoh yang diterima sekaligus. Pollinations: hanya satu yang sudah kita pakai.
async function sifat(m) {
  if (m.prov === 'pollinations') return { maks: 1 };
  if (m.prov !== 'openrouter') return { maks: 4 };
  if (m.maks) return m;
  return (await daftar('openrouter', 'pelukis').catch(() => [])).find((x) => x.id === m.id) || { maks: 1 };
}
async function minta(m, prompt, acuan, tegak, s) {
  const key = kepala(m.prov), J = { ...key, 'Content-Type': 'application/json' }, json = (url, b) => [url, { headers: J, body: JSON.stringify(b) }];
  if (m.prov === 'openrouter') {
    return json('https://openrouter.ai/api/v1/images', { model: m.id, prompt, n: 1, aspect_ratio: tegak ? '9:16' : '1:1', ...(s.r1k && { resolution: '1K' }),
      ...(acuan.length && { input_references: await Promise.all(acuan.map(async (b) => ({ type: 'image_url', image_url: { url: await keB64(b) } }))) }) });
  }
  if (m.prov === 'google') {
    const gambar = await Promise.all(acuan.map(async (b) => ({ inlineData: { mimeType: 'image/jpeg', data: (await keB64(b)).split(',')[1] } })));
    return json(`https://generativelanguage.googleapis.com/v1beta/models/${m.id}:generateContent`, { contents: [{ role: 'user', parts: [...gambar, { text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: tegak ? '9:16' : '1:1' } } });
  }
  const pol = m.prov === 'pollinations', dasar = pol ? 'https://gen.pollinations.ai/v1' : 'https://api.openai.com/v1';
  const size = !tegak ? '1024x1024' : pol ? '768x1344' : '1024x1536';
  if (!acuan.length) return json(`${dasar}/images/generations`, { model: m.id, prompt, size, n: 1, ...(pol && { response_format: 'b64_json' }) });
  const f = new FormData();
  acuan.forEach((b, i) => f.append(pol ? 'image' : 'image[]', b, `acuan${i + 1}.jpg`));
  for (const [k, v] of Object.entries({ model: m.id, prompt, size, ...(pol && { response_format: 'b64_json' }) })) f.append(k, v);
  return [`${dasar}/images/edits`, { headers: key, body: f }];
}
function hasil(prov, d) {
  if (prov === 'google') {
    const c = d.candidates?.[0];
    if (d.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST|RECITATION/.test(c?.finishReason || '')) throw masalah(prov, 400, 'safety');
    return (c?.content?.parts || []).filter((x) => !x.thought).map((x) => x.inlineData?.data).find(Boolean);
  }
  return d.data?.[0]?.b64_json;
}
// buat(satu) menyusun perintah; satu = tokohnya dijajarkan di satu lembar. Hasil: { blob, biaya (dolar, kalau diberi tahu) }.
export async function lukis(buat, acuan, { signal, tegak = true, kabar = () => {} }) {
  const m = mesin(), n = PROV[m.prov].nama;
  if (!otomatis()) throw gagal('key', `${n} belum tersambung. Sambungkan dulu di Tim & provider.`);
  const waktu = AbortSignal.timeout(180000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  try {
    const s = await sifat(m), satu = acuan.length > (s.maks || 1);
    const [url, isi] = await minta(m, buat(satu), satu ? [await lembarAcuan(acuan)] : acuan, tegak, s);
    for (let i = 0; ; i++) {
      const res = await fetch(url, { method: 'POST', signal: batas, ...isi }), teks = await res.text();
      let d = {};
      try { d = JSON.parse(teks); } catch {}
      const status = !res.ok ? res.status : d.error ? Number(d.error.code) || 500 : 0;
      if (!status) {
        const b = hasil(m.prov, d);
        if (!b) throw gagal('rusak', `${n} tidak mengirim gambar. Coba lagi, atau pilih model lain.`);
        return { blob: dariB64(b), biaya: Number(d.usage?.cost) || 0 };
      }
      // Hanya "terlalu sering" yang diulang: permintaan yang ditolak begitu tidak ditagih.
      if (status !== 429 || i >= 2) throw masalah(m.prov, status, JSON.stringify(d.error || teks).slice(0, 2000));
      kabar(`${n} sedang penuh. Mencoba lagi sebentar`);
      await jeda([4000, 10000][i], signal);
      if (signal.aborted) throw 0;
    }
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e.kind) throw e;
    throw waktu.aborted ? gagal('lama', `${n} terlalu lama menggambar. Coba lagi, atau pilih model lain.`) : gagal('jaringan', `Tidak bisa menghubungi ${n}. Cek internet, lalu coba lagi.`);
  }
}
