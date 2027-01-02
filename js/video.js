// Videografer: mengubah satu adegan jadi video lewat OpenRouter.
// Aksi: model Video pilihan pengguna menggerakkan gambar adegannya. Bicara: model bibir menggerakkan wajah tokoh mengikuti suara yang sudah disetujui.
// adegan.tugas = pesanan yang sudah dikirim (dan akan ditagih). Disimpan sebelum menunggu, supaya hasilnya bisa diambil walau halamannya sempat ditutup.
import { simpan, tim } from './simpan.js';
import { daftar, mesinBibir, kepala, gagal } from './provider.js';
import { masalah, keB64, jeda } from './pelukis.js';
import { ambilFoto, simpanBerkas, hapusFoto, bacaGambar, jadiBlob } from './foto.js';
import { aksi } from './zaman.js';
import { bacaSuara, AWAL } from './film.js';
import { jadiWav } from './narator.js';
import { caraVideo, bagianBicara, lamaVideo, perintahVideo, ukurVideo } from './gerak.js';
import { bisaLihat, TIDAK_LIHAT, cariWajah, periksaVideo } from './pemeriksa.js';
import { datar, RASIO, bidikWajah } from './bentuk.js';
import { punyaKamera, kameraAdegan } from './kamera.js';
export { bidikWajah };

const API = 'https://openrouter.ai/api/v1/videos', HZ = 48000;
export const mesinAksi = async () => { const m = (await daftar('openrouter', 'video')).find((x) => x.id === tim().pilih.video.id); if (!m) throw gagal('model', `${tim().pilih.video.nama} sudah tidak ada di OpenRouter. Pilih model lain.`); return m; };

// ---------- Adegan bicara ----------
// Potongan suara yang dikirim: hanya ucapan tokohnya, ditambah hening di tepi supaya ia sempat diam sebelum dan sesudah bicara.
export function potongBicara(e, a) {
  const b = bagianBicara(a);
  if (!b) return null;
  const penutup = e.cerita.adegan.at(-1) === a ? 1.4 : 0.85;
  const dari = b.pertama ? b.dari - AWAL : Math.max(b.batasDari, b.dari - 0.15), sampai = b.terakhir ? b.sampai + penutup : Math.max(b.sampai, Math.min(b.batasSampai, b.sampai + 0.3) - 0.02);
  return { ...b, mulai: dari, detik: sampai - dari };
}
async function suaraBicara(a, b) {
  const berkas = await ambilFoto(a.suara.id);
  if (!berkas) throw gagal('simpan', 'Suara adegan ini hilang dari perangkat ini. Buat lagi di tahap Suara.');
  const d = (await bacaSuara(berkas)).getChannelData(0), pcm = new Int16Array(Math.ceil(b.detik * HZ)), geser = Math.round(b.mulai * HZ), a0 = Math.round((b.dari - 0.04) * HZ), z = Math.round((b.terakhir ? a.suara.detik : b.mulai + b.detik) * HZ);
  for (let i = 0; i < pcm.length; i++) { const j = i + geser; if (j >= a0 && j < z && j >= 0 && j < d.length) pcm[i] = Math.max(-1, Math.min(1, d[j])) * 32767; }
  return jadiWav(new Blob([pcm]), HZ);
}
async function gambarDekat(p, e, a, siapa, o) {
  const berkas = await ambilFoto(a.foto);
  if (!berkas) throw gagal('simpan', 'Gambar adegan ini hilang dari perangkat ini. Buat lagi di tahap Gambar.');
  if (a.wajah?.foto !== a.foto || a.wajah.siapa !== siapa) {
    if (!(await bisaLihat())) throw gagal('model', TIDAK_LIHAT());
    o.kabar(`Pemeriksa mencari wajah ${siapa}`);
    a.wajah = { foto: a.foto, siapa, kotak: await cariWajah(e, a, berkas, siapa, o) };
    simpan(p, e);
  }
  const b = await bacaGambar(berkas), k = document.createElement('canvas'), r = bidikWajah(b.width, b.height, a.wajah.kotak, datar(p));
  [k.width, k.height] = datar(p) ? [1536, 864] : [864, 1536];
  const c = k.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.drawImage(b, r.x, r.y, r.w, r.h, 0, 0, k.width, k.height); b.close();
  return jadiBlob(k);
}

// ---------- Biaya ----------
// { cara, detik, biaya, siapa }. biaya null = harganya tidak diketahui, jadi tombolnya tidak dibuka.
export const lamaBibir = (m, d) => m.detik.find((x) => x >= d - 0.05) || m.detik.at(-1);
export async function hargaKlip(e, a) {
  if (caraVideo(a) === 'bicara') { const b = potongBicara(e, a), m = await mesinBibir(tim().bibirRingan), detik = m?.detik ? lamaBibir(m, b.detik) : b.detik; return { cara: 'bicara', siapa: b.siapa, detik, biaya: m?.biaya ? m.biaya * detik : null }; }
  const m = await mesinAksi(), { pilih } = lamaVideo(a, m.detik);
  return { cara: 'aksi', detik: pilih, biaya: m.biaya ? m.biaya * pilih + (m.sekali || 0) : null };
}

// ---------- Pesan, tunggu, ambil ----------
export const gambarUrl = async (b) => ({ type: 'image_url', image_url: { url: await keB64(b) } });
async function pesanan(p, e, a, o) {
  if (caraVideo(a) === 'bicara') {
    const ringan = tim().bibirRingan, m = await mesinBibir(ringan), b = potongBicara(e, a), k = e.cerita.karakter.find((x) => x.nama === b.siapa);
    if (!m) throw gagal('rusak', 'Model gerak bibirnya sedang tidak tersedia di OpenRouter. Ganti adegan ini ke Aksi, atau coba lagi nanti.');
    const gambar = await gambarDekat(p, e, a, b.siapa, o), suara = await suaraBicara(a, b);
    const tugas = { cara: 'bicara', di: b.mulai, nada: a.suara.detik }, prompt = `${k?.ciri_en || b.siapa} talks with natural, lively expression. The mouth moves clearly with every word and closes when the voice stops. Gentle nods and small gestures. The camera stays still. Everyone else stays quiet.`, bunyi = { type: 'audio_url', audio_url: { url: await keB64(suara) } };
    if (ringan) return { tugas, isi: { model: m.id, prompt: `${prompt} The video opens exactly on the reference image: same framing, character, colors, place and art style, and it stays there in one single shot. The character lip-syncs exactly to the reference audio, starting at the first second. No other voice, no text, no music.`, input_references: [await gambarUrl(gambar), bunyi], // gambarnya tidak boleh dikirim sebagai first_frame kalau ada suara contoh
      duration: lamaBibir(m, b.detik), resolution: m.res, aspect_ratio: RASIO(p), generate_audio: true } };
    return { tugas, isi: { model: m.id, prompt, resolution: '1080p', input_references: [await gambarUrl(gambar), bunyi] } };
  }
  const m = await mesinAksi(), { pilih } = lamaVideo(a, m.detik), berkas = await ambilFoto(a.foto);
  if (!berkas) throw gagal('simpan', 'Gambar adegan ini hilang dari perangkat ini. Buat lagi di tahap Gambar.');
  return { tugas: { cara: 'aksi', ...(punyaKamera(p, e) && { kamera: kameraAdegan(p, e, a) }) }, isi: { model: m.id, prompt: perintahVideo(p, e, a, pilih), frame_images: [{ ...(await gambarUrl(berkas)), frame_type: 'first_frame' }], duration: pilih, ...(m.res && { resolution: m.res }), aspect_ratio: RASIO(p), ...(m.bisu && { generate_audio: aksi(e) && !m.bunyiMahal }) } };
}
const sidik = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
const jawaban = async (r) => { const t = await r.text(); let d = {}; try { d = JSON.parse(t); } catch {} return { status: r.status, ok: r.ok, d, info: JSON.stringify(d.error || t).slice(0, 2000) }; };
const putus = () => gagal('jaringan', 'Tidak bisa menghubungi OpenRouter. Cek internet, lalu coba lagi.');
export const adaTugas = (a) => !!a.tugas && a.tugas.foto === a.foto && (a.tugas.cara !== 'bicara' || a.tugas.nada === a.suara?.detik);

async function kirim(p, e, a, o) {
  const { tugas, isi } = await pesanan(p, e, a, o), id = await pesanVideo(isi, { ...o, dari: e.id, ke: a.ke || 0, bicara: tugas.cara === 'bicara' });
  a.tugas = { ...tugas, id, foto: a.foto, waktu: Date.now() };
  simpan(p, e);
}
// Memesan satu video. Hasil: nomor pesanannya. dari + ke = pembeda pesanan yang isinya sama tapi memang mau dibuat ulang.
export async function pesanVideo(isi, { signal, kabar, dari = '', ke = 0, bicara = false }) {
  const o = { signal, kabar }, badan = JSON.stringify(isi);
  // Kunci yang sama untuk isi yang sama: kalau jawabannya hilang di jalan lalu diulang, OpenRouter mengembalikan pesanan pertama, bukan membuat dan menagih yang kedua.
  const kunci = `jadiin-${await sidik(dari + badan)}-${ke}`;
  let r, tahan = 0;
  for (let i = 0; ; i++) {
    if (o.signal.aborted) throw gagal('stop', 'Dihentikan.');
    try { r = await jawaban(await fetch(API, { method: 'POST', headers: { ...kepala('openrouter'), 'Content-Type': 'application/json', 'Idempotency-Key': kunci }, body: badan })); } catch { r = null; }
    if (r?.ok && r.d.id) break;
    // Selama video lain dibuat, OpenRouter menahan saldo lebih besar dari harganya, lalu melepasnya lagi. Itu bukan saldo habis.
    if (r?.status === 402 && /in-flight/i.test(r.info) && tahan++ < 10) { i--; o.kabar('Menunggu OpenRouter melepas saldo yang ditahan'); await jeda(12000, o.signal); continue; }
    // Satu video ini saja jaminannya sudah melebihi yang boleh ditahan dari saldonya. Mengulang tidak menolong.
    if (r?.status === 402 && /weight_exceeds_budget/.test(r.info) && bicara && !tim().bibirRingan) throw gagal('jaminan', 'Saldomu belum habis. Untuk video bibir model ini, OpenRouter menahan saldo jauh lebih besar dari harganya selama videonya dibuat, dan sisa saldomu belum cukup untuk ditahan. Pakai HeyGen Video yang ditahannya kecil, atau isi saldo.');
    if (r && r.status < 500 && r.status !== 429 && r.status !== 409 || i >= 2) { const x = r ? masalah('openrouter', r.status, r.info, 'video') : putus(); throw x.kind === 'model' && bicara ? gagal('rusak', 'Model gerak bibirnya menolak adegan ini. Coba lagi, atau ganti adegannya ke Aksi.') : x; }
    o.kabar('OpenRouter sedang penuh. Mencoba lagi sebentar');
    await jeda([4000, 10000][i], o.signal);
  }
  return r.d.id;
}
const TUNGGU = 12 * 60000;
const tunggu = (p, e, a, o) => tungguVideo(a.tugas.id, o, () => { delete a.tugas; a.ke = (a.ke || 0) + 1; simpan(p, e); });
// Hasil: biayanya. lepas = dipanggil kalau pesanannya gagal atau sudah tidak ada.
export async function tungguVideo(id, o, lepas = () => {}) {
  const url = `${API}/${encodeURIComponent(id)}`;
  const berhenti = () => gagal('stop', 'Dihentikan. Video yang sudah dipesan tetap dibuat dan dibayar. Ketuk "Ambil videonya" nanti.');
  let putusnya = 0;
  for (const mulai = Date.now(); ;) {
    if (o.signal.aborted) throw berhenti();
    let r = null;
    try { r = await jawaban(await fetch(url, { headers: kepala('openrouter'), signal: o.signal })); } catch { if (o.signal.aborted) throw berhenti(); }
    if (r?.ok) {
      putusnya = 0;
      if (r.d.status === 'completed') return Number(r.d.usage?.cost) || 0;
      if (['failed', 'cancelled', 'expired'].includes(r.d.status)) { lepas(); o.tagih(Number(r.d.usage?.cost) || 0); throw /safety|moderat|polic/i.test(String(r.d.error)) ? masalah('openrouter', 400, 'safety', 'video') : gagal('rusak', 'Videonya gagal dibuat, biasanya tidak ditagih. Coba lagi.'); }
    } else if (r && (r.status === 404 || r.status === 410)) { lepas(); throw gagal('rusak', 'Pesanan videonya sudah tidak ada di OpenRouter. Buat lagi.'); } else if (r && (r.status === 401 || r.status === 403)) throw masalah('openrouter', r.status, r.info, 'video');
    else if (++putusnya > 5) throw gagal('jaringan', 'Internetnya terputus. Videonya tetap dibuat. Ketuk "Ambil videonya" setelah tersambung.');
    if (Date.now() - mulai > TUNGGU) throw gagal('lama', 'Videonya belum selesai dibuat. Ketuk "Ambil videonya" beberapa menit lagi.');
    await jeda(5000, o.signal);
  }
}
export async function unduhVideo(id, o) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(`${API}/${encodeURIComponent(id)}/content?index=0`, { headers: kepala('openrouter'), signal: o.signal }); if (r.ok) return new Blob([await r.arrayBuffer()], { type: 'video/mp4' }); } catch {}
    if (o.signal.aborted || i >= 2) throw gagal('jaringan', 'Videonya sudah jadi, tapi gagal diunduh. Ketuk "Ambil videonya" untuk mencoba lagi, tanpa biaya tambahan.');
    await jeda(3000, o.signal);
  }
}
// Satu adegan dari awal sampai tersimpan. Pesanan yang masih berjalan diteruskan, bukan dipesan lagi.
export async function buatKlip(p, e, a, o) {
  if (!adaTugas(a)) { delete a.tugas; await kirim(p, e, a, o); }
  const biaya = await tunggu(p, e, a, o), blob = await unduhVideo(a.tugas.id, o), { detik } = await ukurVideo(blob), t = a.tugas, lama = a.video, id = await simpanBerkas(blob);
  a.video = { id, detik, foto: a.foto, ...(t.cara === 'bicara' && { di: t.di, nada: t.nada }), ...(t.kamera !== undefined && { kamera: t.kamera }) };
  delete a.tugas; a.ke = (a.ke || 0) + 1; e.videoOk = 0;
  if (!simpan(p, e)) { a.video = lama; a.tugas = t; hapusFoto([id]); throw gagal('simpan', 'Penyimpanan perangkat penuh, jadi videonya belum tersimpan. Hapus proyek lama, lalu ketuk "Ambil videonya".'); }
  o.tagih(biaya);
  hapusFoto([lama?.id]);
}
// Dipanggil setelah semua videonya jadi. Gagal memeriksa tidak membatalkan apa pun; pengguna masih bisa mengetuk Periksa video.
export async function tontonKlip(p, e, l, o) {
  if (!(await bisaLihat().catch(() => false))) return;
  for (const a of l) for (let i = 0; i < 4; i++) {
    o.kabar(`Pemeriksa menonton video adegan ${e.cerita.adegan.indexOf(a) + 1}`);
    try { await periksaVideo(p, e, a, o); simpan(p, e); break; } catch (x) { if (o.signal.aborted || x.kind !== 'saldo') break; await jeda(12000, o.signal); } // saldonya mungkin masih ditahan
  }
}
