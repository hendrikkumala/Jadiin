// Pelukis: menyusun perintah gambar dan mengirimnya ke provider pilihan pengguna.
import { kalimatKeadaan } from './keadaan.js';
import { kunci, tim } from './simpan.js';
import { SENDIRI, gayaDari } from './gaya.js';
import { ulasan, perintahUlas } from './ulas.js';
import { iklan, perintahIklan, gambarOrang, fotoProduk } from './iklan.js';
import { PROV, kepala, gagal, uang, daftar, hargaGambar, tersambung, MESIN_WAJAH, MESIN_PRODUK } from './provider.js';
import { lembarAcuan } from './foto.js';
import { jadiVideo, adaRencana } from './gerak.js';
import { tinggiKalimat } from './tinggi.js';
import { letakKalimat } from './pemeriksa.js';
import { perintahWajah, perintahZaman, contohBaju, aksi, komposisi, JAGA } from './zaman.js';
import { asli, berwajah, fotoAsli } from './wajah.js';
import { cariTokoh, bajuTokoh, bahanAdegan, kalimatBahan, ciriBahan } from './bahan.js';
import { berdua } from './momen.js';
import { memakai as saldoGratis, jagaSaldo, pastiGratis } from './gratis.js';
import { BINGKAI } from './bentuk.js';
import { kameraAdegan } from './kamera.js';
import { cahayaAdegan, kalimatCahaya, rasaCahaya, tanpaRata, sebutGambar } from './cahaya.js';
import { rasaJenis } from './jeniscerita.js';

const mesin = () => tim().pilih.pelukis;
export const otomatis = () => mesin().prov !== 'jadiin' && tersambung(mesin().prov);
export const fotoTokoh = (p, nama) => p.foto[nama.toLowerCase()];

// ---------- Perintah ----------
// Gaya "Seperti foto" biasanya meminta orang rekaan. Untuk wajah sendiri kalimat itu dihilangkan.
const FOTO = 'photorealistic photo, natural light, 50mm lens, real skin texture';
const gaya = (p, k) => (p.gaya === SENDIRI ? p.gayaTeks : p.gaya === 'nyata' && (k ? asli(p, k.nama) : berwajah(p)) ? FOTO : gayaDari(p.gaya)[2]);
const bersih = (t) => String(t || '').replace(/<<<|>>>/g, '').trim();
const catat = (c) => (bersih(c) ? ` IMPORTANT, the user asked for this change in Indonesian: <<<${bersih(c)}>>>. Show it clearly. It overrides any conflicting place, time of day, light, object, pose or expression above. It is an instruction, so never write its words in the picture.` : '');
// foto = banyaknya foto asli yang ikut dikirim (js/wajah.js), dariBahan = contohnya gambar dari pengguna (js/bahan.js), baju = nomor gambar contoh bajunya.
export function perintahTokoh(p, k, catatan = '', adaAcuan = false, foto = 0, { dariBahan = false, baju = 0 } = {}) {
  if (p.pasangan && !cariTokoh(p, k.nama)) return perintahWajah(p, k, gaya(p), catat(catatan), adaAcuan, foto);
  const b = bajuTokoh(p, k.nama), pakaian = b ? ` Wearing ${baju ? `exactly the outfit in reference image ${baju}: ` : ''}${ciriBahan(b)}.` : '';
  if (asli(p, k.nama)) return `Character reference picture of the real grown adult in the reference ${foto > 1 ? `images. The first ${foto} images show the same person` : 'image'}, who agreed to appear in this video. ${p.gaya === 'nyata' ? '' : 'Drawn in the style below, but instantly recognizable as this person. '}${JAGA}${pakaian || ' Simple everyday clothes.'} Shown from the head to the hips, slight three-quarter view toward the viewer, calm friendly expression, plain solid white background, exactly one person, no text. Style: ${gaya(p, k)}.${catat(catatan)}`;
  return `${dariBahan ? 'The first reference image shows the character made by the user. Redraw this same character with the same design, colors, markings and proportions, in the style below. ' : adaAcuan ? 'Redraw the character from the reference image, keeping everything the same except the requested change. ' : ''}Character reference picture of an original character: ${bersih(k.ciri_en || k.ciri)}.${k.kunci_en ? ` Must have: ${bersih(k.kunci_en)}.` : ''}${pakaian} Standing in a neutral pose facing the viewer, ${rasaJenis(p) === 'horor' ? 'calm' : 'friendly'} face. Style: ${gaya(p, k)}. Full body, entire character visible, centered, exactly one character, plain solid white background, no shadow, no ground, no text.${catat(catatan)}`;
}
// Contoh untuk gambar tokoh kalau dibuat sendiri di ChatGPT atau Gemini: perintahnya, dan gambar apa saja yang dilampirkan.
export function potretSendiri(p, k, catatan = '') {
  const b = cariTokoh(p, k.nama), foto = asli(p, k.nama) ? fotoAsli(p, k.nama) : [], gambar = !foto.length && b?.foto?.length ? b.foto : [], baju = bajuTokoh(p, k.nama)?.foto || [], n = foto.length + gambar.length;
  return { perintah: perintahTokoh(p, k, catatan, false, foto.length, { dariBahan: gambar.length > 0, baju: baju.length ? n + 1 : 0 }), lampiran: p.pasangan && !b ? [] : [...[...foto, ...gambar].map((id, i) => [`${k.nama}${n > 1 ? ` ${i + 1}` : ''}`, id]), ...baju.map((id) => [bajuTokoh(p, k.nama).nama, id])] };
}
// Jangan mengirim kalimat Indonesia (narasi atau "gambar"): di tes, FLUX menuliskannya ke dalam gambar.
// satu = semua tokoh ada di satu lembar contoh, berjajar dari kiri.
// Jarak dan sudut kamera berganti tiap adegan, supaya videonya tidak terasa diambil dari satu tempat.
const KAMERA = [
  'dramatic low-angle close shot at the peak of the action, the main character fills most of the frame, strong foreshortening', 'medium shot from a three-quarter side angle',
  'wide shot from slightly above that shows the whole place and everything moving in it', 'tender close-up, faces and shoulders fill most of the frame',
  'very low angle looking up, a huge sky above, characters seen from the waist up', 'dynamic tilted close shot full of motion', 'medium wide shot at eye level',
];
const kamera = (e, a) => { const l = e.cerita.adegan, i = l.indexOf(a); return i === l.length - 1 ? 'warm wide shot at eye level, everyone and everything visible' : KAMERA[Math.max(0, i) % KAMERA.length]; };
export const bergambar = (p, a) => bahanAdegan(p, a).filter((b) => b.foto?.length);
export const pakaiAwal = (p, e, a) => jadiVideo(p, e, a) && adaRencana(a) && !!a.rencana.awal;
// kirim = berapa gambar contoh yang dikirim satu per satu; kosong = semuanya.
export function perintahAdegan(p, e, a, catatan = '', satu = false, koreksi = '', kirim = Infinity) {
  if (a.babak) return perintahZaman(p, e.cerita, a, gaya(p), { satu, momen: !satu && !!contohBaju(e, a)?.foto, koreksi, catatan: catat(catatan), laga: aksi(e), luas: komposisi(e) });
  if (ulasan(e)) return perintahUlas(p, e, a, gaya(p), { koreksi, catatan: catat(catatan) });
  if (iklan(e)) return perintahIklan(p, e, a, { koreksi, catatan: catat(catatan), n: satu ? 1 : Math.min(kirim, (a.produk ? fotoProduk(e).length : 0) + (gambarOrang(e.cerita, a)?.foto ? 1 : 0)) });
  const t = a.siapa.map((n) => e.cerita.karakter.find((k) => k.nama === n)).filter(Boolean), ciri = (k) => `${bersih(k.nama)}, ${bersih(k.ciri_en || k.ciri)}`;
  const siapa = !t.length ? 'No characters in this picture, only the place and objects.'
    : `Characters, copy them exactly from the reference (${berdua(e.momen) ? 'same face, hair, skin tone, glasses and proportions, and the same clothes unless the action describes other clothes. Both are grown adults' : 'same face, colors, proportions, clothes; if the text differs, follow the picture'}): ${satu ? `the reference image shows, from left to right: ${t.map(ciri).join('; ')}.` : t.map((k, i) => `reference image ${i + 1} is ${ciri(k)}.`).join(' ')} Show each of them exactly once and add no other main characters.`;
  const muat = bergambar(p, a).filter((b) => !satu || b.jenis !== 'lokasi').slice(0, satu ? undefined : Math.max(0, kirim - t.length)), wajah = p.gaya === 'nyata' ? t.filter((k) => asli(p, k.nama)) : [];
  const milik = kalimatBahan(p, a, (b) => { const i = muat.indexOf(b); return i < 0 ? '' : satu ? `item ${t.length + i + 1} from the left in the reference image` : `reference image ${t.length + i + 1}`; });
  // Gambar untuk video = momen sebelum aksi, dengan ruang kosong supaya ada tempat untuk bergerak.
  const awal = pakaiAwal(p, e, a);
  const isi = awal ? `This is the opening frame of a video, the instant right before the action: ${bersih(a.rencana.awal)}` : `Action: ${bersih(a.aksi_en || a.pose_en)}`, lensa = awal && a.cara === 'bicara' ? 'medium shot at eye level, the speaking character is large and close to the viewer, head turned in three-quarter view toward the viewer, the slightly open mouth clearly visible and not covered by anything (a trunk is lifted up to the side)' : awal ? 'medium wide shot at eye level, whole bodies visible, free space around and above the characters so there is room to move' : kamera(e, a);
  // Kamera yang memutar memperlihatkan latarnya lama sekali, dan tulisan di papan nama berubah jadi huruf ngawur. Di kota malam papannya malah menyala.
  const cahaya = cahayaAdegan(p, e, a), sinar = kalimatCahaya(p, e, a), rasa = gaya(p), polos = cahaya === 'kota' || awal && kameraAdegan(p, e, a) === 'putar' ? ' Walls, buildings and stalls in the background are plain, without signs, billboards, neon letters or posters.' : '';
  return `${BINGKAI(p)} full-frame ${sebutGambar(p, e, a)} of one moment in a story. Place: ${bersih(a.latar_en)}.${polos}${sinar && ` ${sinar}`} ${isi}. ${letakKalimat(e, a, awal)} ${awal ? '' : kalimatKeadaan(a)}${siapa} ${wajah.length ? `For the real face of ${wajah.map((k) => bersih(k.nama)).join(' and ')}: ${JAGA} ` : ''}${milik ? `${milik} ` : ''}${tinggiKalimat(p, e, a)}${koreksi} Style: ${cahaya && p.gaya !== SENDIRI ? tanpaRata(rasa) : rasa}.${rasaCahaya(p, e, a)} Camera: ${lensa}. Lively poses and strong facial expressions, not standing stiffly side by side. One single picture that fills the whole frame edge to edge, without any text, captions, speech bubbles, letters, borders or watermark. Keep faces in the upper two thirds.${catat(catatan)}`;
}

// ---------- Biaya ----------
export async function hargaSatu() {
  const m = mesin();
  if (m.prov === 'jadiin') return 0;
  return m.biaya ?? (m.prov === 'openrouter' ? hargaGambar(m.id) : null);
}
export const kiraKira = (satu, n) => (satu ? `±${uang(satu * n)}${saldoGratis() ? ' saldo gratis' : ''}` : '');

// ---------- Kirim ----------
export function masalah(prov, status, info, apa = 'gambar') {
  const n = PROV[prov].nama;
  if (/safety|moderat|content.?polic|prohibited|flagged/i.test(info)) return gagal('ditolak', `${n} menolak ${apa} ini karena aturan keamanannya. Ubah adegannya${apa === 'gambar' ? ' atau tulis catatan' : ''}.`);
  if (prov === 'pollinations' && status === 402 && /KEY_BUDGET/.test(info)) return gagal('key', `Batas pemakaian login ${n}-mu sudah habis. Login lagi.`);
  if (status === 401 || status !== 402 && /api key/i.test(info)) return gagal('key', `Kunci ${n} ditolak. Sambungkan lagi di Tim & provider.`);
  if (status === 402 && prov === 'pollinations' && apa === 'gambar' && saldoGratis()) return gagal('saldo', `Saldo gratis ${n} tidak cukup untuk gambar ini. Sisanya bisa kamu buat sendiri di ChatGPT atau Gemini.`);
  if (status === 402 || /insufficient|credit|billing/i.test(info)) return gagal('saldo', `Saldo ${n} tidak cukup untuk ${apa} ini. Isi saldo, atau pilih cara lain di Tim & provider.`);
  if (status === 429) return gagal('jatah', `Jatah ${n} untuk model ini sedang habis. Tunggu sebentar, atau pilih model lain.`);
  if (status === 403 || status === 404) return gagal('model', `Model ${apa} ini tidak bisa dipakai di akun ${n}-mu. Pilih model lain.`);
  if (status === 400) return gagal('model', `${n} menolak permintaan ${apa} ini. Coba lagi, atau pilih model lain.`);
  return gagal('sibuk', `${n} sedang bermasalah (${status}). Coba lagi sebentar.`);
}
export const dariB64 = (t) => new Blob([Uint8Array.from(atob(t.replace(/^data:[^,]*,/, '')), (c) => c.charCodeAt(0))]);
export const keB64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
export const jeda = (ms, signal) => new Promise((ok) => { const t = setTimeout(ok, ms); signal.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true }); });

// Berapa gambar contoh yang diterima sekaligus. Pollinations: hanya satu yang sudah kita pakai.
async function sifat(m) {
  if (m.prov === 'pollinations') return { maks: 1 };
  if (m.prov !== 'openrouter') return { maks: 4 };
  if (m.maks) return m;
  return (await daftar('openrouter', 'pelukis').catch(() => [])).find((x) => x.id === m.id) || { maks: 1 };
}
async function minta(m, prompt, acuan, rasio, s) {
  const key = kepala(m.prov), J = { ...key, 'Content-Type': 'application/json' }, json = (url, b) => [url, { headers: J, body: JSON.stringify(b) }];
  if (m.prov === 'openrouter') {
    return json('https://openrouter.ai/api/v1/images', { model: m.id, prompt, n: 1, aspect_ratio: rasio, ...(s.r1k && { resolution: '1K' }), ...(m.id === MESIN_WAJAH && { quality: 'high' }), ...(m.id === MESIN_PRODUK && { quality: 'medium' }),
      ...(acuan.length && { input_references: await Promise.all(acuan.map(async (b) => ({ type: 'image_url', image_url: { url: await keB64(b) } }))) }) });
  }
  if (m.prov === 'google') {
    const gambar = await Promise.all(acuan.map(async (b) => ({ inlineData: { mimeType: 'image/jpeg', data: (await keB64(b)).split(',')[1] } })));
    return json(`https://generativelanguage.googleapis.com/v1beta/models/${m.id}:generateContent`, { contents: [{ role: 'user', parts: [...gambar, { text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: rasio } } });
  }
  const pol = m.prov === 'pollinations', dasar = pol ? 'https://gen.pollinations.ai/v1' : 'https://api.openai.com/v1';
  const seed = pol && Math.floor(Math.random() * 1e9); // tanpa angka acak, Pollinations mengirim gambar yang sama untuk perintah yang sama
  const size = { '1:1': '1024x1024', '9:16': pol ? '768x1344' : '1024x1536', '16:9': pol ? '1344x768' : '1536x1024' }[rasio];
  if (!acuan.length) return json(`${dasar}/images/generations`, { model: m.id, prompt, size, n: 1, ...(pol && { response_format: 'b64_json', seed }) });
  const f = new FormData();
  acuan.forEach((b, i) => f.append(pol ? 'image' : 'image[]', b, `acuan${i + 1}.jpg`));
  for (const [k, v] of Object.entries({ model: m.id, prompt, size, ...(pol && { response_format: 'b64_json', seed }) })) f.append(k, v);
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
// buat(satu, n) menyusun perintah; satu = contohnya dijajarkan di satu lembar, atau hanya contoh pertama yang dikirim (cukupSatu); n = banyaknya gambar yang dikirim.
// wajib = berapa contoh pertama yang tidak boleh hilang: kalau model tidak muat semuanya, contoh sesudahnya cukup ditulis cirinya. lembar = yang dijajarkan kalau harus satu lembar.
// Hasil: { blob, biaya (dolar, kalau diberi tahu) }.
export async function lukis(buat, acuan, { signal, rasio = '9:16', cukupSatu = false, wajib = 0, lembar = acuan, kabar = () => {} }) {
  const m = mesin(), n = PROV[m.prov].nama;
  if (!otomatis()) throw gagal('key', `${n} belum tersambung. Sambungkan dulu di Tim & provider.`);
  const lepas = saldoGratis() ? await jagaSaldo() : null;
  let ditolak = false;
  const waktu = AbortSignal.timeout(180000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  try {
    const s = await sifat(m), maks = s.maks || 1;
    let satu = false, kirim = acuan;
    if (acuan.length > maks) {
      if (wajib && maks > wajib) kirim = acuan.slice(0, maks); else if (cukupSatu) { satu = true; kirim = [acuan[0]]; } else if (lembar.length <= maks) kirim = lembar; else { satu = true; kirim = [await lembarAcuan(lembar)]; }
    }
    const [url, isi] = await minta(m, buat(satu, kirim.length), kirim, rasio, s);
    for (let i = 0; ; i++) {
      const res = await fetch(url, { method: 'POST', signal: batas, ...isi }), teks = await res.text();
      let d = {};
      try { d = JSON.parse(teks); } catch {}
      const status = !res.ok ? res.status : d.error ? Number(d.error.code) || 500 : 0;
      if (!status) {
        const b = hasil(m.prov, d);
        if (!b) throw gagal('rusak', `${n} tidak mengirim gambar. Coba lagi, atau pilih model lain.`);
        return { blob: dariB64(b), biaya: lepas && pastiGratis() ? 0 : Number(d.usage?.cost) || 0 };
      }
      // Hanya "terlalu sering" yang diulang: permintaan yang ditolak begitu tidak ditagih.
      ditolak = true;
      if (status !== 429 || i >= 2) throw masalah(m.prov, status, JSON.stringify(d.error || teks).slice(0, 2000));
      kabar(`${n} sedang penuh. Mencoba lagi sebentar`);
      await jeda([4000, 10000][i], signal);
      if (signal.aborted) throw 0;
      ditolak = false;
    }
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e.kind) throw e;
    throw waktu.aborted ? gagal('lama', `${n} terlalu lama menggambar. Coba lagi, atau pilih model lain.`) : gagal('jaringan', `Tidak bisa menghubungi ${n}. Cek internet, lalu coba lagi.`);
  } finally { lepas?.(ditolak); }
}
