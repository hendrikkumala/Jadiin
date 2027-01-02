// Presentasi (#/ppt): membuka PowerPoint dan PDF, menyiapkan gambarnya, suaranya, lalu membuat editannya. Tanpa tampilan; layarnya js/layarppt.js, aturan susunannya js/presentasi.js. (Permintaan pemilik, 3 Januari 2027)
// Filenya dibaca di perangkat ini dan tidak dikirim ke mana pun. Yang dikirim hanya kalimat untuk narator AI dan permintaan gambar, kalau pengguna memintanya.
// d = draf: { file, pdf, nama, model, bentuk, latar: { asli: [id], lain: [id] }, ganti, ku: media latar sendiri, tokoh: id | 'custom', custom: { media, hijau, en, teks }, suara: 'teks' | 'ai' | 'rekam', musik, lagu: media, sub, warna, nada, slides, media: [media yang dibuat atau dibayar pengguna], bicara, biaya }
import { bacaPpt, bacaPdfSlide, pasangkan } from './bacappt.js';
import { gambarSlide, gambarObjek, tutupAlat } from './lukisppt.js';
import { susunPresentasi, bagiVideo, kalimatBawaan, potongKalimat, kiraLama, slidePenuh, MAKS_PAKAI, JEDA_AWAL } from './presentasi.js';
import { LATAR, NAMA_LATAR, GELAP, MUSIK_LATAR, lukisLatar } from './latar.js';
import { NAMA_TOKOH, PANGGUNG, sahTokoh, muatTokoh, lukisTokoh } from './tokoh.js';
import { ukurMulut } from './buatan.js';
import { buatSuaraEdit, naratorEdit } from './suaraedit.js';
import { bacaMedia } from './filmedit.js';
import { editBaru, simpanEdit, hapusEdit, berkasEdit } from './editan.js';
import { bacaSuara, jadwalSuara, ukurSuara } from './film.js';
import { jadiWav } from './narator.js';
import { ambilFoto, simpanBerkas, bacaGambar, jadiBlob } from './foto.js';
import { titipBerkas, titipkan, lunas, buangTitipan, masihTitip } from './wajah.js';
import { warnaLatar } from './hijau.js';
import { buatId } from './simpan.js';
import { sesi } from './perangkat.js';

const DRAF = 'jadiin.draf.ppt', gagal = (kind, message) => Object.assign(new Error(message), { kind }), rapi = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const awal = () => ({ file: null, pdf: null, nama: '', model: 'latar', bentuk: '', latar: { asli: ['gelombang'], lain: ['kotagunung'] }, ganti: false, ku: null, tokoh: 'kucing', custom: null, gaya: '3d', suara: 'teks', musik: '', lagu: null, sub: true, warna: '', nada: 'santai', bibir: false, slides: [], media: [], buatan: [], bicara: null, biaya: 0 });
export let d = awal(); let D = null, alatGbr = null, E = null; const kecil = new Map(), contohLatar = new Map();
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
export const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
export const adaFile = () => !!d.file, terbuka = () => !!D, editan = () => E, rasioSlide = () => (D ? D.w / D.h : 16 / 9), warnaPpt = () => [...new Set((D?.slide || []).flatMap((s) => [s.warna?.utama, s.warna?.kedua]).filter((w) => /^#[0-9a-f]{6}$/i.test(w || '')))].slice(0, 3);
export const dipakai = () => d.slides.filter((s) => s.pakai), latarKini = () => d.latar[d.model === 'asli' ? 'asli' : 'lain'], butuhLatar = () => d.model !== 'asli' || !slidePenuh(rasioSlide(), d.bentuk === 'datar');

// ---------- Membuka filenya ----------
const jenisnya = (f) => (/\.(pptx|ppsx|potx)$/i.test(f.name || '') || /presentationml/.test(f.type) ? 'ppt' : /\.pdf$/i.test(f.name || '') || f.type === 'application/pdf' ? 'pdf' : '');
export const filePresentasi = (f) => jenisnya(f) === 'ppt';
// PDF yang halamannya mendatar hampir pasti presentasi; yang tegak dianggap naskah.
export async function pdfPresentasi(f) { if (jenisnya(f) !== 'pdf') return false; try { const { bukaPdf } = await import('./bacafile.js'), x = await bukaPdf(await f.arrayBuffer(), 1000), v = (await x.getPage(1)).getViewport({ scale: 1 }); x.destroy?.(); return v.width > v.height * 1.2; } catch { return false; } }
async function bukaIsi(ppt, pdf) {
  const P = ppt && await bacaPpt(await ppt.arrayBuffer()), F = pdf && await bacaPdfSlide(await pdf.arrayBuffer()); tutup(); alatGbr = { gbr: new Map() }; let pesan = '';
  if (P && F && !pasangkan(P, F)) pesan = 'Jumlah halaman PDF-nya beda dengan slidenya, jadi yang dipakai hanya PowerPoint-nya.'; D = P || F; return pesan;
}
// Isi tabel atau grafiknya sebagai kalimat, supaya Penulis bisa menyebut angkanya dengan benar.
const isiData = (s) => [s.poin.filter((p) => p.tabel).map((p) => p.teks).join('; '), ...s.gambar.filter((o) => o.j === 'grafik').map((o) => { const g = o.grafik || o; return (g.seri || []).map((x) => `${x.nama}${x.nama ? ': ' : ''}${x.nilai.slice(0, 12).map((v, i) => `${x.label?.[i] || g.label?.[i] || i + 1} = ${v}`).join(', ')}`).join('; '); })].filter(Boolean).join('. ').slice(0, 900);
// Hasil: pesan untuk pengguna, boleh kosong. File lama beserta yang sudah dibuat darinya dibuang.
export async function masukkanFile(files) {
  const ppt = files.find((f) => jenisnya(f) === 'ppt'), pdf = files.find((f) => jenisnya(f) === 'pdf');
  if (!ppt && !pdf) throw gagal('rusak', files.some((f) => /\.(ppt|pps|key|odp)$/i.test(f.name || '')) ? 'Jenis file itu belum bisa dibaca. Simpan dulu sebagai PowerPoint (.pptx) atau PDF, lalu masukkan lagi.' : 'Pilih file PowerPoint (.pptx) atau PDF.');
  const pesan = await bukaIsi(ppt, pdf); if (!D.slide.length) { tutup(); throw gagal('rusak', 'File itu tidak berisi slide.'); } const { model, bentuk, latar, ganti, ku, tokoh, custom, gaya, suara, musik, lagu, sub, warna, nada, bibir, media, bicara, buatan } = d, simpan = media.filter((m) => [ku?.id, custom?.media, lagu?.id].includes(m.id));
  buang([d.file?.id, d.pdf?.id, ...buatan, ...d.media.filter((m) => !simpan.includes(m)).flatMap((m) => [m.berkas, m.strip?.id])]);
  let n = 0; Object.assign(d, awal(), { model, bentuk, latar, ganti, ku, tokoh, custom, gaya, suara, musik, lagu, sub, warna, nada, bibir, media: simpan, bicara, nama: (ppt || pdf).name.replace(/\.[a-z]{3,4}$/i, '').slice(0, 50), file: ppt ? { id: await titipBerkas(ppt), jenis: 'ppt' } : { id: await titipBerkas(pdf), jenis: 'pdf' }, pdf: ppt && pdf && !pesan ? { id: await titipBerkas(pdf) } : null });
  d.slides = D.slide.map((s, i) => { const x = { no: i + 1, judul: s.judul, poin: s.poin.filter((p) => !p.tabel).map((p) => p.teks), tabel: s.poin.some((p) => p.tabel), data: isiData(s), catatan: rapi(s.catatan), gambar: !!s.gambar.length, pakaiGambar: !!s.gambar.length, suara: [], adegan: null }; x.kalimat = kalimatBawaan({ ...x, poin: s.poin.map((p) => p.teks) }); x.pakai = !s.sembunyi && !!(x.judul || x.poin.length || x.gambar || s.objek.length || D.pdf) && ++n <= MAKS_PAKAI * 3; return x; });
  E = null; simpanDraf(); return pesan;
}
// Setelah halamannya dimuat ulang: filenya dibuka lagi dari perangkat. false = sudah tidak ada.
export async function bukaLagi() { if (D || !d.file) return !!D; const a = await ambilFoto(d.file.id), b = d.pdf && await ambilFoto(d.pdf.id); if (!a) { d = awal(); simpanDraf(); return false; } await bukaIsi(d.file.jenis === 'ppt' ? a : null, d.file.jenis === 'pdf' ? a : b); return true; }
// Yang digambar app sendiri dicatat terpisah, jadi ikut terhapus walau halamannya sempat dimuat ulang.
const titipBuatan = (...ids) => { const l = ids.filter(Boolean); titipkan(l); d.buatan.push(...l); simpanDraf(); };
const buang = (ids) => { const l = masihTitip([...new Set(ids.filter(Boolean))]); if (l.length) buangTitipan(l); };
function tutup() { if (alatGbr) tutupAlat(alatGbr); D?.pdf?.destroy?.(); D = null; alatGbr = null; kecil.clear(); E = null; }
export function lupakan() { buang([d.file?.id, d.pdf?.id, ...d.buatan, ...d.media.flatMap((m) => [m.berkas, m.strip?.id])]); tutup(); d = awal(); simpanDraf(); }
// Gambar kecil satu slide untuk deretannya.
export function slideKecil(no) { if (!kecil.has(no)) kecil.set(no, antre(() => gambarSlide(D, D.slide[no - 1], 300, alatGbr))); return kecil.get(no); }
let ekor = Promise.resolve(); const antre = (f) => { const p = ekor.then(f); ekor = p.catch(() => {}); return p; }; // PDF dan gambar besar dibuka satu per satu, supaya memori HP lega

// ---------- Yang dibuat app: latar, tokoh, gambar slide ----------
const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.round(w); k.height = Math.round(h); return k; }, warnaKini = () => d.warna || warnaPpt()[0] || '#ff6b2b';
export function gambarLatar(id, w = 180, h = 320) { const ku = `${id}|${id === 'gelombang' || id === 'studio' ? warnaKini() : ''}|${w}`; if (!contohLatar.has(ku)) { const k = kanvas(w, h); lukisLatar(k.getContext('2d'), {}, { id, benih: 7, warna: warnaKini() }, 3, w, h); contohLatar.set(ku, k); } return contohLatar.get(ku); }
// Cuplikan satu latar atau satu tokoh, untuk garis waktu dan daftar. hanyaGambar = kanvasnya saja, tanpa disimpan.
export async function cuplikLatar(id, warna, hanyaGambar = false) { const k = kanvas(180, 320); lukisLatar(k.getContext('2d'), {}, { id, benih: 7, warna }, 3, 180, 320); if (hanyaGambar) return k; const b = await simpanBerkas(await jadiBlob(k, 0.8)); return { berkas: b, strip: { id: b, n: 1, w: 180, h: 320 } }; }
export async function cuplikTokoh(id) { const k = kanvas(160, 200), c = k.getContext('2d'); await muatTokoh(id); c.fillStyle = '#303336'; c.fillRect(0, 0, 160, 200); c.translate(-10, 8); lukisTokoh(c, { id }, 1, 0, 180); const b = await simpanBerkas(await jadiBlob(k, 0.8)); return { berkas: b, strip: { id: b, n: 1, w: 160, h: 200 } }; }
async function mediaLatar(id) { const c = await cuplikLatar(id, warnaKini()); titipBuatan(c.berkas); return { ...c, id: buatId(), jenis: 'foto', nama: NAMA_LATAR[id], detik: 0, w: 1080, h: 1920, bunyi: false, buat: { apa: 'latar', id, benih: 7, warna: warnaKini() } }; }
async function mediaTokoh(id) { const c = await cuplikTokoh(id); titipBuatan(c.berkas); return { ...c, id: buatId(), jenis: 'foto', nama: NAMA_TOKOH[id], detik: 0, w: PANGGUNG.w, h: PANGGUNG.h, bunyi: false, buat: { apa: 'pembawa', id, cermin: false, atas: d.bentuk !== 'datar', sapa: true } }; }
const sama = (m, apa, id) => m.buat?.apa === apa && m.buat.id === id && (apa !== 'latar' || m.buat.warna === warnaKini());
export const latarDipakai = () => { const l = latarKini().filter((id) => (id === 'ku' ? d.ku : NAMA_LATAR[id])); return d.ganti && l.length > 1 ? l : [l[0] || LATAR[0][0]]; };
// Semua yang dibutuhkan pilihan sekarang disiapkan. Aman dipanggil berkali-kali: yang sudah ada tidak dibuat lagi.
export async function siapkan(kabar = () => {}) {
  if (!D) return null; if (!E) { E = editBaru(d.nama); if (d.bicara) E.bicara = d.bicara; } const punya = new Map(E.media.map((m) => [m.id, m])); for (const m of d.media) if (!punya.has(m.id)) E.media.push(m); E.media = E.media.filter((m) => m.buat?.apa !== 'papan' && (m.buat || d.media.some((x) => x.id === m.id) || d.slides.some((s) => s.fm?.id === m.id)));
  if (butuhLatar()) for (const id of latarDipakai()) if (id !== 'ku' && !E.media.some((m) => sama(m, 'latar', id))) E.media.push(await mediaLatar(id));
  if (d.model === 'tokoh' && (d.tokoh !== 'custom' || !d.custom?.media)) { const id = d.tokoh === 'custom' ? 'kucing' : sahTokoh(d.tokoh); let m = E.media.find((x) => sama(x, 'pembawa', id)); if (!m) E.media.push(m = await mediaTokoh(id)); m.buat.atas = d.bentuk !== 'datar'; }
  const l = dipakai().filter((s) => (d.model === 'asli' ? !s.fm : s.gambar && s.pakaiGambar && s.gm === undefined)); let i = 0;
  for (const s of l) { if (l.length > 2) kabar(`Menyiapkan slide ${++i} dari ${l.length}`); if (d.model === 'asli') { const k = await antre(() => gambarSlide(D, D.slide[s.no - 1], 1920, alatGbr)), m = await bacaMedia(new File([await jadiBlob(k, 0.92)], `Slide ${s.no}.jpg`, { type: 'image/jpeg' })); titipBuatan(m.berkas, m.strip?.id); s.fm = m; } else s.gm = await isiGambar(s).catch((x) => { console.warn(x); return null; }); }
  if (d.model === 'asli') for (const s of dipakai()) if (s.fm && !E.media.some((m) => m.id === s.fm.id)) E.media.push(s.fm); if (l.length) simpanDraf(); return E;
}
async function isiGambar(s) { const a = D.slide[s.no - 1], o = a.gambar[0], k = o && await antre(() => gambarObjek(D, a, o, 1000, alatGbr)); if (!k) return null; const berkas = await simpanBerkas(await new Promise((ok) => k.toBlob(ok, 'image/webp', 0.9))); titipBuatan(berkas); return { berkas, rasio: k.width / k.height, utuh: o.j !== 'gambar' }; }

// ---------- Menyusun ----------
export const musikKini = () => d.musik || (d.lagu ? 'ku' : MUSIK_LATAR[latarDipakai()[0]] || 'hangat');
export const suaraSiap = (s) => s.suara.length > 0 && (d.suara === 'rekam' ? s.cara === 'rekam' : d.suara === 'ai' && (s.cara === 'rekam' || s.suaraTeks === s.kalimat));
const slideKerja = (s) => ({ ...s, kalimat: d.suara === 'teks' && d.model !== 'asli' ? '' : s.kalimat, poin: s.poin, gambar: s.pakaiGambar ? s.gm || null : null, foto: s.fm?.id, suara: d.suara !== 'teks' && suaraSiap(s) ? s.suara : [], adegan: d.model === 'asli' ? null : s.adegan });
function aturan(E) {
  const l = latarDipakai(), id = (x) => (x === 'ku' ? d.ku.id : E.media.find((m) => sama(m, 'latar', x))?.id), latar = butuhLatar() ? l.map(id).filter(Boolean) : [], m0 = E.media.find((m) => m.id === latar[0]), custom = d.model === 'tokoh' && d.tokoh === 'custom' && d.custom?.media, tk = d.model === 'tokoh' && (custom ? E.media.find((m) => m.id === d.custom.media) : E.media.find((m) => sama(m, 'pembawa', d.tokoh === 'custom' ? 'kucing' : sahTokoh(d.tokoh))));
  return { model: d.model, bentuk: d.bentuk, latar, tokoh: tk ? { media: tk.id, ...(custom && d.custom.hijau && { hijau: d.custom.hijau }), ...(custom && d.bibir && d.klip && { buka: d.klip.buka, tutup: d.klip.tutup }) } : null, musik: musikKini() === 'ku' ? 'hangat' : musikKini(), laguMedia: musikKini() === 'ku' ? d.lagu : null, sub: d.sub, warna: warnaKini(), gelap: l[0] === 'ku' ? true : GELAP[l[0]], papanContoh: { jenis: 'foto', berkas: m0?.berkas || tk?.berkas || d.file.id, detik: 0, bunyi: false } };
}
// Hasil: { lama, slide: [{ no, mulai, lama }] }, atau null kalau belum bisa. Yang lebih dari 10 menit hanya disusun bagian pertamanya; sisanya jadi video berikutnya.
export function susun() { if (!E || !dipakai().length) return null; E.media = E.media.filter((m) => m.buat?.apa !== 'papan'); const a = aturan(E), L = dipakai().map(slideKerja), bagian = bagiVideo(E, L, a), h = susunPresentasi(E, bagian[0], a); E.nama = d.nama; return { ...h, bagian: bagian.length, ke: new Map(bagian.flatMap((b, i) => b.map((s) => [s.no, i]))) }; }
export const perkiraan = () => kiraLama(dipakai(), { suara: d.suara, model: d.model });

// ---------- Suara ----------
export const narator = () => naratorEdit(E || { id: 'ppt', nama: d.nama, bicara: d.bicara });
export const perluSuara = () => dipakai().filter((s) => rapi(s.kalimat) && !suaraSiap(s));
const catat = (m) => { if (!d.media.some((x) => x.id === m.id)) d.media.push(m); titipkan([m.berkas, m.strip?.id]); };
function lepasMedia(ids) { const l = d.media.filter((m) => ids.includes(m.id)); d.media = d.media.filter((m) => !l.includes(m)); if (E) E.media = E.media.filter((m) => !ids.includes(m.id)); buang(l.flatMap((m) => [m.berkas, m.strip?.id])); }
export function gantiSuara(nama) { const n = d.bicara?.narator || {}; d.bicara = { narator: { ...(n.model && { model: n.model, m: n.m }), ...(nama ? { suara: nama } : {}) } }; if (E) E.bicara = d.bicara; d.slides.forEach((s) => { if (s.cara === 'ai') s.suaraTeks = ''; }); d.klip = null; simpanDraf(); }
export async function bacakan(s, o) {
  await siapkan(); const l = potongKalimat(s.kalimat); if (!l.length) return; const baru = [], lama = s.suara.map((x) => x.media);
  try { for (const t of l) { if (o.signal?.aborted) throw gagal('stop', 'Dihentikan.'); const h = await buatSuaraEdit(E, t, o); catat(h.m); d.bicara = E.bicara; d.biaya += h.biaya; baru.push({ media: h.m.id, kata: h.kata }); } } catch (x) { lepasMedia(baru.map((y) => y.media)); throw x; }
  Object.assign(s, { suara: baru, suaraTeks: s.kalimat, cara: 'ai' }); lepasMedia(lama); if (E.bicara?.narator?.acuan?.id) titipkan([E.bicara.narator.acuan.id]); simpanDraf();
}
// Rekaman atau file suara pengguna untuk satu slide. Kalimatnya dipakai sebagai subtitle, waktunya dari bunyinya.
export async function pasangRekaman(s, blob) {
  await siapkan(); const t = (blob.type || 'audio/webm').replace('video/', 'audio/'), m = await bacaMedia(new File([blob], blob.name || `Suara slide ${s.no}.${/mp4/.test(t) ? 'm4a' : /mpeg/.test(t) ? 'mp3' : /wav/.test(t) ? 'wav' : 'webm'}`, { type: t })); if (m.jenis !== 'suara') throw gagal('rusak', 'Itu bukan file suara. Pakai MP3, M4A, atau WAV.');
  const buf = await bacaSuara(blob), lama = s.suara.map((x) => x.media); m.nama = `Suara slide ${s.no}`; m.mulut = ukurMulut(buf); catat(m); E.media.push(m); Object.assign(s, { suara: [{ media: m.id, kata: rapi(s.kalimat) ? jadwalSuara(rapi(s.kalimat), null, buf, ukurSuara(buf)) : [] }], suaraTeks: s.kalimat, cara: 'rekam' }); lepasMedia(lama); simpanDraf();
}
export function buangSuara(s) { const l = s.suara.map((x) => x.media); Object.assign(s, { suara: [], suaraTeks: '', cara: '' }); lepasMedia(l); simpanDraf(); }

// ---------- File pengguna dan hasil AI ----------
export async function pasangLatarku(f) { const m = await bacaMedia(f); if (m.jenis === 'suara') throw gagal('rusak', 'Pilih foto atau video untuk latarnya.'); catat(m); if (d.ku) lepasMedia([d.ku.id]); d.ku = m; const l = latarKini(); d.latar[d.model === 'asli' ? 'asli' : 'lain'] = d.ganti ? [...l.filter((x) => x !== 'ku'), 'ku'] : ['ku']; simpanDraf(); }
export async function pasangLagu(f) { const m = await bacaMedia(f); if (m.jenis !== 'suara') throw gagal('rusak', 'Pilih file lagu: MP3, M4A, atau WAV.'); catat(m); if (d.lagu) lepasMedia([d.lagu.id]); d.lagu = m; d.musik = 'ku'; simpanDraf(); }
// Tokoh dari gambar: latar polosnya dilepas di perangkat. Hasil: pesan untuk pengguna, boleh kosong.
export async function pasangTokoh(f, { hijau, en = '', teks = '' } = {}) {
  const m = await bacaMedia(f); if (m.jenis !== 'foto') throw gagal('rusak', 'Pilih gambar untuk tokohnya: PNG, JPG, atau WebP.'); let pesan = ''; titipkan([m.berkas, m.strip?.id]); if (hijau === undefined) { const h = await lepasLatar(m); hijau = h.hijau; pesan = h.pesan; } catat(m); if (d.custom?.media) lepasMedia([d.custom.media]); m.nama = teks ? teks.slice(0, 40) : 'Tokohku'; m.buat = { apa: 'tokoh' }; d.custom = { ...d.custom, media: m.id, hijau, en, ...(teks && { teks }) }; d.klip = null; d.tokoh = 'custom'; simpanDraf(); return pesan;
}
// Latar cerah dilepas saat diputar (js/hijau.js). Latar putih digunting sekali dari pinggirnya, supaya baju putih di tengah tidak ikut bolong.
async function lepasLatar(m) {
  const g = await bacaGambar(await ambilFoto(m.berkas)), k = kanvas(g.width, g.height), c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(g, 0, 0); const warna = warnaLatar(g); g.close?.(); const im = c.getImageData(0, 0, k.width, k.height), a = im.data, W = k.width, H = k.height; let bening = 0, putih = 0, tepi = 0;
  const cek = (x, y) => { const i = (y * W + x) * 4; tepi++; if (a[i + 3] < 40) bening++; else if (Math.min(a[i], a[i + 1], a[i + 2]) > 228) putih++; }; for (let x = 0; x < W; x += 4) { cek(x, 0); cek(x, 2); } for (let y = 0; y < H * 0.8; y += 4) { cek(0, y); cek(W - 1, y); }
  if (bening > tepi * 0.5) return { hijau: null, pesan: '' }; if (warna) return { hijau: { warna, kuat: 0.5 }, pesan: '' }; if (putih < tepi * 0.8) return { hijau: null, pesan: 'Latar gambarnya tidak polos, jadi kotaknya ikut terlihat. Gambar tembus pandang (PNG) atau berlatar satu warna paling rapi.' };
  const t = new Uint8Array(W * H), q = []; const masuk = (x, y) => { const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || t[i]) return; const j = i * 4; if (Math.min(a[j], a[j + 1], a[j + 2]) < 222) return; t[i] = 1; q.push(i); }; for (let x = 0; x < W; x++) { masuk(x, 0); masuk(x, H - 1); } for (let y = 0; y < H; y++) { masuk(0, y); masuk(W - 1, y); }
  while (q.length) { const i = q.pop(), x = i % W, y = (i - x) / W; masuk(x + 1, y); masuk(x - 1, y); masuk(x, y + 1); masuk(x, y - 1); } for (let i = 0; i < t.length; i++) if (t[i]) a[i * 4 + 3] = 0; else { const n = (t[i - 1] || 0) + (t[i + 1] || 0) + (t[i - W] || 0) + (t[i + W] || 0); if (n) a[i * 4 + 3] = n > 1 ? 90 : 170; } c.putImageData(im, 0, 0); // pinggirnya dihaluskan
  const b = await simpanBerkas(await new Promise((ok) => k.toBlob(ok, 'image/webp', 0.93))); buang([m.berkas]); m.berkas = b; titipkan([b]); return { hijau: null, pesan: '' };
}
export async function pasangAdegan(s, f, { video = false } = {}) { const m = await bacaMedia(f); if (m.jenis === 'suara') throw gagal('rusak', 'Pilih foto atau video.'); m.nama = `Adegan slide ${s.no}`; catat(m); await siapkan(); if (video) { if (s.adegan?.video) lepasMedia([s.adegan.video]); s.adegan = { ...s.adegan, video: m.id }; } else { if (s.adegan) lepasMedia([s.adegan.foto, s.adegan.video].filter(Boolean)); s.adegan = { foto: m.id, video: '' }; } simpanDraf(); }
export function buangAdegan(s) { if (s.adegan) lepasMedia([s.adegan.foto, s.adegan.video].filter(Boolean)); s.adegan = null; simpanDraf(); }
export const mediaDraf = (id) => d.media.find((m) => m.id === id) || null;
// Gambar tokohnya, untuk dicontoh Pelukis. Tokoh siap pakai digambar di latar polos.
export async function potretTokoh() {
  if (d.tokoh === 'custom' && d.custom?.media) { const b = await ambilFoto(mediaDraf(d.custom.media).berkas), g = await bacaGambar(b), k = kanvas(g.width, g.height), c = k.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, k.width, k.height); c.drawImage(g, 0, 0); g.close?.(); return jadiBlob(k, 0.92); }
  const id = sahTokoh(d.tokoh), k = kanvas(960, 1024), c = k.getContext('2d'); await muatTokoh(id); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 960, 1024); lukisTokoh(c, { id }, 1, 0, 960); return jadiBlob(k, 0.92);
}
// Potongan suara untuk klip bicara: kalimat pertama atau terakhir, paling lama 10 detik, dipotong di antara dua kata.
export async function potongBibir(s, akhir, maks = 9) {
  const x = akhir ? s.suara.at(-1) : s.suara[0], m = mediaDraf(x.media), buf = await bacaSuara(await ambilFoto(m.berkas)), l = x.kata, sr = buf.sampleRate; let a = 0, z = buf.duration;
  if (z > maks) { const ujung = l.map((k, i) => [k, l[i + 1]]).filter(([k]) => /[.!?]["”')]*$/.test(k.teks)); if (akhir) { const k = ujung.find(([, n]) => n && z - n.dari <= maks) || l.map((v, i) => [v, l[i + 1]]).find(([, n]) => n && z - n.dari <= maks); a = k ? Math.max(0, k[1].dari - 0.08) : z - maks; } else { const k = ujung.findLast(([v]) => v.sampai <= maks - 0.3) || l.map((v) => [v]).findLast(([v]) => v.sampai <= maks - 0.3); z = k ? Math.min(buf.duration, k[0].sampai + 0.2) : maks; } }
  const p = buf.getChannelData(0).subarray(Math.floor(a * sr), Math.ceil(z * sr)), i16 = Int16Array.from(p, (v) => Math.max(-1, Math.min(1, v)) * 32767); let sebelum = 0; if (akhir) for (const y of s.suara.slice(0, -1)) sebelum += mediaDraf(y.media).detik + 0.12; return { blob: jadiWav(new Uint8Array(i16.buffer), sr), detik: z - a, mulai: JEDA_AWAL + sebelum + a };
}
export async function pasangBibir(sisi, blob, mulai) { const m = await bacaMedia(new File([blob], 'bicara.mp4', { type: 'video/mp4' })); m.nama = sisi === 'buka' ? 'Bicara pembuka' : 'Bicara penutup'; catat(m); d.klip = { ...d.klip, [sisi]: { media: m.id, mulai } }; simpanDraf(); }

// ---------- Jadi editan ----------
// Semua suaranya sudah ada. Hasil: daftar editan yang tersimpan. File presentasinya lalu dihapus dari perangkat.
export async function jadikanEditan() {
  await siapkan(); const a = aturan(E), L = dipakai().map(slideKerja), bagian = bagiVideo(E, L, a), jadi = [];
  for (const [i, b] of bagian.entries()) {
    const W = editBaru(`${d.nama || 'Presentasi'}${bagian.length > 1 ? ` (${i + 1})` : ''}`.slice(0, 60)); W.media = structuredClone(E.media.filter((m) => m.buat?.apa !== 'papan')); susunPresentasi(W, b, a); const pakai = new Set(['utama', 'atas', 'suara', 'lagu'].flatMap((j) => W[j].map((x) => x.media))); W.media = W.media.filter((m) => pakai.has(m.id)); if (E.bicara?.narator && d.suara === 'ai') W.bicara = structuredClone(E.bicara);
    if (!simpanEdit(W)) { jadi.forEach((x) => hapusEdit(x.id)); hapusEdit(W.id); throw gagal('simpan', 'Penyimpanan perangkat penuh, jadi editannya belum bisa dibuat. Hapus editan lama, lalu coba lagi.'); } jadi.push(W);
  }
  const milik = new Set(jadi.flatMap(berkasEdit)); lunas([...milik]); buang([d.file?.id, d.pdf?.id, ...d.buatan, ...d.media.flatMap((m) => [m.berkas, m.strip?.id])].filter((id) => !milik.has(id))); tutup(); d = awal(); simpanDraf(); return jadi;
}
