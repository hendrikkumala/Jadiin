// Layar "Naskah sendiri" (#/naskah): masukkan Word, PDF, atau teks, lihat pecahannya jadi episode, betulkan kalau perlu, lalu jadikan proyek. Aturannya di js/naskahku.js, AI-nya di js/tulisnaskahku.js.
import { simpan, buatId, episodeBaru, tim } from './simpan.js';
import { bacaDokumen, JENIS_FILE } from './bacafile.js';
import { MAKS_KATA, MAKS_EPISODE, MIN_KATA, uraikan, kataIsi, detikIsi, jumlahAdegan, bagiEpisode, gabungEpisode, belahEpisode, ringkasIsi, petikan } from './naskahku.js';
import { bacaNaskah } from './tulisnaskahku.js';
import { kolomDurasi } from './durasi.js';
import { GAYA, SENDIRI } from './gaya.js';
import { GERAK } from './gerak.js';
import { JENIS, JENIS_SENDIRI } from './jeniscerita.js';
import { masukkan, berkasBahan } from './bahan.js';
import { panelBahan } from './kartubahan.js';
import { lunas } from './wajah.js';
import { tersambung, uang, KATEGORI } from './provider.js';
import { kiraVideo } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { terima } from './buku.js';
import { sesi } from './perangkat.js';
import { catatGalat } from './lapor.js';
import { el, alat, tombol, tumbuh } from './ui.js';

const DRAF = 'jadiin.draf.naskah';
const awal = () => ({ teks: '', nama: '', judul: '', persis: true, durasi: '60', gaya: 'kartun', gayaTeks: '', mau: '', gerak: '', bicara: '', layar: '', jenis: '', bahan: [], peta: null, alih: {}, episode: null, biaya: 0 });
// peta = { judul, jenis, tokoh, lewati: [nomor], usul: [[nomor, judul]] } hasil membaca naskahnya, alih = { nomor: 'b' | 'x' } pilihan pengguna, episode = susunan yang sudah diubah pengguna.
let d = awal(), kerja = null, pesan = { teks: '', salah: false }, app = null, segarChat = () => {}; // segarChat = menggambar ulang obrolan Produser, yang memakai draf yang sama
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} }, ingat = { teks: null, u: null };
const naskah = () => { if (ingat.teks !== d.teks) { ingat.teks = d.teks; ingat.u = uraikan(d.teks); } return ingat.u; };
// Naskahnya dengan yang tidak dibacakan sudah ditandai: dari AI, lalu pilihan pengguna yang selalu menang.
function isi() { const lewati = new Set(d.peta?.lewati || []); return naskah().isi.map((x, i) => { const a = d.alih[i]; return a ? { ...x, j: a } : x.j === 'b' && lewati.has(i) ? { ...x, j: 'x' } : x; }); }
const susunan = () => d.episode || bagiEpisode(isi(), d.durasi, { usul: new Map(d.peta?.usul || []), ringkas: !d.persis }), bicaraKini = () => d.bicara || (naskah().dialog ? 'tokoh' : 'narator'), gerakKini = () => d.gerak || (tim().pilih.video.prov === 'jadiin' ? 'gambar' : 'semi');
const ubahIsi = () => { d.peta = null; d.alih = {}; d.episode = null; }, menit = (s) => (s < 90 ? `${Math.round(s)} detik` : `${(s / 60).toLocaleString('id-ID', { maximumFractionDigits: s < 600 ? 1 : 0 })} menit`), ulang = () => { if (location.hash === '#/naskah') app.ulang(); else if (location.hash === '#/tanya') segarChat(); };
const terpakai = () => { const l = isi(); return susunan().filter((x) => kataIsi(l.slice(x.dari, x.sampai + 1))); }; // episode yang ada bacaannya
const kabar = (teks, salah = false) => { pesan = { teks, salah }; const p = document.getElementById('nk-kabar'); if (p) { p.textContent = teks; p.className = salah ? 'salah' : ''; } };

// Naskah dari luar halaman ini, misalnya dari chat Produser.
// Pilihan gaya, durasi, dan lainnya tetap; yang menyangkut isi naskah lama dibuang.
export function isiNaskah(teks, nama = '') { const { persis, durasi, gaya, gayaTeks, mau, gerak, layar, bahan } = d; Object.assign(d, awal(), { persis, durasi, gaya, gayaTeks, mau, gerak, layar, bahan, teks, nama }); pesan = { teks: '', salah: false }; simpanDraf(); }
// Hasil: { teks, nama } atau { salah }.
export async function bacaFile(f) { try { return await bacaDokumen(f); } catch (x) { if (!x.kind) catatGalat(x); return { salah: x.kind ? x.message : 'File ini tidak bisa dibaca. Coba simpan ulang sebagai Word (.docx) atau PDF.' }; } }
async function masukkanFile(f) {
  kerja = { teks: `Membaca "${f.name}"`, ctl: new AbortController() }; kabar(''); ulang();
  const h = await bacaFile(f); if (h.salah) pesan = { teks: h.salah, salah: true }; else isiNaskah(h.teks, h.nama);
  kerja = null; ulang();
}
const kurangTeks = (teks, l) => { const k = kataIsi(l); return !teks.trim() ? 'Masukkan dulu naskahnya.' : k < MIN_KATA ? 'Naskahnya masih terlalu pendek. Tulis paling sedikit beberapa kalimat.' : k > MAKS_KATA ? `Naskahnya ${k.toLocaleString('id-ID')} kata. Paling banyak ${MAKS_KATA.toLocaleString('id-ID')} kata sekali masuk, jadi bagi dulu jadi beberapa bagian.` : ''; };
function kurang() {
  const t = kurangTeks(d.teks, isi()); if (t) return [t, 'nk-teks'];
  return d.gaya === SENDIRI && !d.gayaTeks.trim() ? ['Tulis dulu gaya gambarnya.', 'nk-gayaku'] : null;
}
// Dibagi tanpa AI: batasnya dari lama dibacakan, judulnya "Bagian 1", dan tokohnya dikenali saat episodenya disusun.
function bagiSendiri() { Object.assign(d, { peta: { judul: '', jenis: '', tokoh: [], lewati: [], usul: [] }, judul: d.judul || naskah().judul || d.nama, episode: null }); pesan = { teks: '', salah: false }; simpanDraf(); ulang(); }
async function pecah() {
  const k = kurang(); if (k) { kabar(k[0], true); document.getElementById(k[1])?.focus(); return; } if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: location.hash === '#/tanya' ? '#/tanya' : '#/naskah' }); return; }
  const ctl = new AbortController(), teks = d.teks; kerja = { teks: 'Penulis membaca naskahmu', ctl }; kabar(''); ulang();
  try {
    const h = await bacaNaskah({ ...naskah(), isi: isi() }, { detik: d.durasi, ringkas: !d.persis, mau: d.mau.trim(), milik: d.bahan.filter((b) => b.jenis === 'tokoh').map((b) => b.nama) }, { signal: ctl.signal, kabar: (t) => { if (kerja?.ctl === ctl) { kerja.teks = t; const s = document.getElementById('nk-kerja'); if (s) s.textContent = t; } }, tagih: (n) => { d.biaya += n; } });
    if (d.teks !== teks) return; Object.assign(d, { peta: { judul: h.judul, jenis: h.jenis, tokoh: h.tokoh, lewati: [...h.lewati], usul: [...h.usul] }, judul: d.judul || h.judul || d.nama, jenis: d.jenis || h.jenis, episode: null }); pesan = { teks: '', salah: false }; simpanDraf(); if (location.hash === '#/naskah') scrollTo(0, 0);
  } catch (x) { if (!x.kind) catatGalat(x); pesan = x.kind === 'stop' ? { teks: '', salah: false } : { teks: x.kind ? x.message : 'Ada yang salah. Coba lagi.', salah: true }; } finally { if (kerja?.ctl === ctl) kerja = null; ulang(); }
}
// Semua episodenya dibuat sekaligus dengan naskahnya masing-masing. Adegannya disusun satu per satu saat episodenya dibuka, jadi biayanya tidak keluar sekaligus.
// Hasil: { p } atau { salah }.
function buatProyek() {
  const k = kurang(); if (k) return { salah: k[0] }; const l = isi(), eps = terpakai(); if (!d.peta) return { salah: 'Naskahnya belum dibagi jadi episode.' }; if (!eps.length) return { salah: 'Semua kalimatnya dilewati, jadi tidak ada yang dibacakan.' }; if (eps.length > MAKS_EPISODE) return { salah: `Jadinya ${eps.length} episode. Paling banyak ${MAKS_EPISODE}, jadi panjangkan tiap episodenya, atau bagi naskahnya.` };
  const gerak = gerakKini(), milik = new Set(d.bahan.filter((b) => b.jenis === 'tokoh').map((b) => b.nama.toLowerCase())), jenis = JENIS.some(([v]) => v === d.jenis) ? d.jenis : 'inspiratif';
  const p = { id: buatId(), dibuat: Date.now(), nama: (d.judul.trim() || d.nama || 'Naskahku').slice(0, 60), jenis, durasi: d.durasi, gaya: d.gaya, gayaTeks: d.gayaTeks.trim(), gerak, ucap: bicaraKini() === 'tokoh', ...(d.layar && { bentuk: d.layar }), tokoh: (d.peta?.tokoh || []).filter((t) => t.ciri_en && !milik.has(t.nama.toLowerCase())).map((t) => ({ ...t, dari: 'naskah' })), foto: {}, episode: [] };
  if (d.bahan.length) masukkan(p, d.bahan); if (d.mau.trim()) terima(p, { jenis: 'aturan', teks: d.mau.trim() }); // keinginannya berlaku di semua episode, dan bisa diubah di Buku proyek
  eps.forEach((x) => { const bagian = l.slice(x.dari, x.sampai + 1); p.episode.push({ ...episodeBaru(x.judul), gerak, ideas: [{ judul: x.judul, cerita: petikan(bagian), kejutan: '' }], pilih: 0, naskah: { persis: d.persis, isi: ringkasIsi(bagian) } }); }); if (d.biaya) p.episode[0].biaya = d.biaya;
  if (!simpan(p)) return { salah: 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.' };
  lunas(berkasBahan(d.bahan)); d = awal(); pesan = { teks: '', salah: false }; simpanDraf(); return { p };
}
function jadikan() { const h = buatProyek(); if (h.salah) kabar(h.salah, true); else app.mulai(h.p, h.p.episode[0]); }

// ---------- Pegangan untuk chat Produser (js/pandu.js) ----------
const kataNaskah = () => `${kataIsi(isi()).toLocaleString('id-ID')} kata`;
export const peganganNaskah = {
  d: () => d, simpan: simpanDraf, kurang, bicara: bicaraKini, gerak: gerakKini, pecah, bagiSendiri, dialog: () => naskah().dialog, pasang: (f) => { segarChat = f; },
  masuk: (v) => { const teks = String(v?.teks ?? v ?? ''), salah = kurangTeks(teks, uraikan(teks).isi); if (!salah) isiNaskah(teks, v?.nama || ''); return salah; }, adaTeks: () => !kurangTeks(d.teks, isi()),
  sebut: () => (d.teks.trim() ? `${[d.nama && `"${d.nama}"`, kataNaskah()].filter(Boolean).join(', ')}` : ''),
  kenal: () => { const t = naskah().tokoh; return `Sudah kubaca, ${kataNaskah()}.${t.length ? ` Yang bicara: ${t.slice(0, 5).join(', ')}${t.length > 5 ? ', dan lainnya' : ''}.` : ''}`; },
  jumlah: () => terpakai().length, pertama: () => terpakai()[0]?.judul || '', lama: () => (d.persis ? `, semuanya ${menit(detikIsi(isi()))}` : ''), tokoh: () => d.peta?.tokoh || [],
  kerja: () => kerja?.teks || '', henti: () => kerja?.ctl.abort(), gagal: () => (pesan.salah ? pesan.teks : ''), daftar: (maks) => daftarEpisode(maks),
  kira: () => kiraVideo(d.durasi, Math.min(3, d.peta?.tokoh.length ?? 2), gerakKini(), bicaraKini() === 'tokoh'),
  mulai: (x, k) => { const h = buatProyek(); if (h.salah) k.textContent = h.salah; else x.mulai(h.p, h.p.episode[0]); },
};

// ---------- Tampilan ----------
const pilih = (id, judul, opsi, nilai, f) => { const s = el('select', { id, onchange: () => f(s.value) }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = nilai; return el('label', {}, judul, s); };
function pengaturan() {
  const ganti = (k, v) => { d[k] = v; simpanDraf(); ulang(); document.getElementById(`nk-${k}`)?.focus({ preventScroll: true }); };
  return el('div', { class: 'aturnaskah' }, el('h2', {}, 'Mau jadi video seperti apa?'),
    el('fieldset', { class: 'pilihgerak' }, el('legend', {}, 'Kata-katanya'), el('div', { class: 'segmen' }, [[true, 'Persis naskahku'], [false, 'Boleh diringkas']].map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'nk-persis', checked: d.persis === v, onchange: () => { d.persis = v; d.episode = null; simpanDraf(); ulang(); document.querySelector('[name=nk-persis]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, n)))), el('p', {}, d.persis ? 'Semua kalimat dibacakan seperti yang kamu tulis, tanpa diubah.' : 'Penulis memadatkan kira-kira jadi sepertiganya. Alur, nama, dan angkanya tetap.')),
    el('div', { class: 'atur' }, pilih('nk-gaya', 'Gaya gambar', [...GAYA, [SENDIRI, 'Tulis sendiri']], d.gaya, (v) => ganti('gaya', v)), pilih('nk-gerak', 'Gerakan', GERAK, gerakKini(), (v) => ganti('gerak', v)), kolomDurasi({ id: 'nk-durasi', judul: 'Tiap episode', nilai: d.durasi, ubah: (v) => { if (v === d.durasi) return; d.durasi = v; d.episode = null; simpanDraf(); segarkan(); } }), pilih('nk-bicara', 'Suara', [['narator', 'Narator saja'], ['tokoh', 'Narator dan tokoh']], bicaraKini(), (v) => ganti('bicara', v)), pilih('nk-layar', 'Layar', [['', 'Tegak'], ['datar', 'Mendatar']], d.layar, (v) => ganti('layar', v)), pilih('nk-jenis', 'Musik dan suasananya', [...(d.peta || d.jenis ? [] : [['', 'Mengikuti naskahnya']]), ...JENIS.filter(([v]) => v !== JENIS_SENDIRI).map(([v, n]) => [v, n])], d.jenis || (d.peta ? 'inspiratif' : ''), (v) => ganti('jenis', v))),
    d.gaya === SENDIRI ? el('div', { class: 'gaya' }, el('label', { for: 'nk-gayaku' }, 'Gaya gambarmu'), el('input', { id: 'nk-gayaku', class: 'isi', maxlength: 150, value: d.gayaTeks, placeholder: 'boneka kain flanel', oninput: (e) => { d.gayaTeks = e.target.value; simpanDraf(); } })) : null,
    el('label', { class: 'mauvideo', for: 'nk-mau' }, 'Maunya seperti apa? Boleh kosong'), el('textarea', { id: 'nk-mau', class: 'isi', rows: 2, maxlength: 500, value: d.mau, placeholder: 'Suasananya hangat, latarnya desa di pegunungan. Jangan ada hantu.', oninput: (e) => { d.mau = e.target.value; simpanDraf(); tumbuh(e.target); } }),
    panelBahan({ id: 'naskah', l: d.bahan, simpan: (l) => { d.bahan = l; simpanDraf(); } }));
}
let segarkan = () => {};
function daftarEpisode(maks = Infinity) {
  const l = isi(), eps = susunan(), simpanEps = (x) => { d.episode = x; simpanDraf(); ulang(); };
  return el('ol', { class: 'episodenaskah' }, eps.slice(0, maks).map((x, i) => {
    const bagian = l.slice(x.dari, x.sampai + 1), kata = kataIsi(bagian), detik = d.persis ? detikIsi(bagian) : Number(d.durasi), baca = el('div', { class: 'bacanaskah' }), judul = el('input', { class: 'isi', value: x.judul, maxlength: 80, 'aria-label': `Judul episode ${i + 1}`, autocomplete: 'off', onchange: () => { d.episode = eps.map((y, n) => (n === i ? { ...y, judul: judul.value.trim() || `Bagian ${i + 1}` } : y)); simpanDraf(); } });
    const isiBaca = () => baca.replaceChildren(el('ul', {}, bagian.map((y, n) => { const no = x.dari + n, lewat = y.j !== 'b'; return el('li', { class: lewat ? 'lewat' : undefined }, el('span', {}, y.siapa && !lewat ? el('b', {}, `${y.siapa}: `) : null, y.teks, lewat ? el('small', {}, y.j === 'p' ? 'Petunjuk gambar' : 'Tidak dibacakan') : null), tombol(lewat ? 'Bacakan' : 'Lewati', () => { d.alih = { ...d.alih, [no]: lewat ? 'b' : 'x' }; d.episode = eps; simpanDraf(); terbuka.add(i); ulang(); }, 'tautan', { 'aria-label': `${lewat ? 'Bacakan' : 'Lewati'}: ${y.teks.slice(0, 40)}` })); })));
    return el('li', {}, el('b', { class: 'no', 'aria-hidden': 'true' }, String(i + 1)), el('div', {}, judul, el('p', {}, kata ? `${menit(detik)}, ${d.persis ? `${jumlahAdegan(bagian)} adegan` : `dari ${kata} kata`}. ` : 'Tidak ada yang dibacakan, jadi tidak ikut dibuat. ', el('span', {}, petikan(bagian, 110))),
      el('details', { class: 'lipat', open: terbuka.has(i), ontoggle: (e) => { if (e.target.open) { terbuka.add(i); if (!baca.firstChild) isiBaca(); } else terbuka.delete(i); } }, el('summary', {}, 'Baca dan atur isinya'), baca),
      el('div', { class: 'kecil' }, i < eps.length - 1 ? tombol('Gabung dengan berikutnya', () => simpanEps(gabungEpisode(eps, i)), 'tautan', { 'aria-label': `Gabung episode ${i + 1} dengan ${i + 2}` }) : null, kata > 30 && belahEpisode(l, eps, i).length > eps.length ? tombol('Belah dua', () => simpanEps(belahEpisode(l, eps, i)), 'tautan', { 'aria-label': `Belah episode ${i + 1}` }) : null)));
  }));
}
const terbuka = new Set();
export function layarNaskah(layar, _, x) {
  app = x; document.title = 'Naskah sendiri - Jadiin'; const jadi = !!d.peta, sibuk = !!kerja, hitung = el('p', { class: 'hitungnaskah' }), kira = el('p', { class: 'siapa' });
  const ringkas = () => { const u = d.teks.trim() ? isi() : [], k = kataIsi(u), n = k >= MIN_KATA ? susunan().filter((y) => kataIsi(u.slice(y.dari, y.sampai + 1))).length : 0; hitung.textContent = !k ? '' : `${k.toLocaleString('id-ID')} kata${n ? `, jadi ${jadi ? '' : 'kira-kira '}${n} episode${d.persis ? `, semuanya ${menit(detikIsi(u))}` : ''}` : ''}.${naskah().tokoh.length ? ` Yang bicara: ${naskah().tokoh.slice(0, 5).join(', ')}${naskah().tokoh.length > 5 ? ', dan lainnya' : ''}.` : ''}`; return n; };
  const biaya = (n) => { const m = tim().pilih.penulis; kira.replaceChildren(); if (!tersambung(m.prov)) { kira.textContent = 'Sesudah ini kamu memilih tim: gratis atau berbayar.'; return; } const baca = jadi ? '' : `Naskahnya dibaca ${m.nama}, ${KATEGORI[m.kat][0].toLowerCase()}. `; kira.textContent = baca; if (n) kiraVideo(d.durasi, jadi ? Math.min(3, d.peta.tokoh.length) : 2, gerakKini(), bicaraKini() === 'tokoh').then((h) => { if (h !== null && kira.isConnected) kira.textContent = baca + (!h ? 'Tim ini gratis.' : `Tiap episode kira-kira ${uang(h)}${saldoGratis() && tim().paket === 'gratis' ? ' dari saldo gratis Pollinations-mu' : ''}${n > 1 ? `, ${n} episode ±${uang(h * n)}` : ''}. Dibuat satu per satu, jadi bisa berhenti kapan saja.`); }).catch(() => {}); };
  const utama = jadi ? tombol(`Jadikan ${terpakai().length} episode`, jadikan, 'utama', { id: 'nk-jadi', disabled: sibuk }) : tombol('Pecah naskahku', pecah, 'utama', { id: 'nk-pecah', disabled: sibuk });
  segarkan = () => { const n = ringkas(); biaya(n); if (jadi) ulang(); };
  const file = el('input', { type: 'file', accept: JENIS_FILE, hidden: true, onchange: () => { if (file.files[0]) masukkanFile(file.files[0]); } }), area = el('textarea', { id: 'nk-teks', rows: 9, value: d.teks, disabled: sibuk, placeholder: 'Atau tempel naskahmu di sini.\n\nDialog boleh ditulis "Gembul: Maaf, Nek."\nPetunjuk gambar boleh di dalam kurung siku, misalnya [Gembul berlari ke pasar].', oninput: () => { d.teks = area.value; ubahIsi(); simpanDraf(); kabar(''); tumbuhNaskah(); clearTimeout(nanti); nanti = setTimeout(() => { biaya(ringkas()); const s = document.getElementById('nk-bicara'); if (s) s.value = bicaraKini(); }, 250); } }), tumbuhNaskah = () => { area.style.height = ''; area.style.height = `${Math.min(area.scrollHeight + 2, 420)}px`; }; let nanti = 0;
  const seret = el('div', { class: 'filenaskah', ondragover: (e) => { e.preventDefault(); seret.classList.add('dekat'); }, ondragleave: () => seret.classList.remove('dekat'), ondrop: (e) => { e.preventDefault(); seret.classList.remove('dekat'); const f = e.dataTransfer?.files?.[0]; if (f && !kerja) masukkanFile(f); } }, file, el('button', { type: 'button', id: 'nk-file', class: 'tambahfoto lebar', disabled: sibuk, onclick: () => file.click() }, alat('naskah'), el('span', {}, el('b', {}, d.nama ? 'Ganti filenya' : 'Masukkan file naskah'), d.nama ? `${d.nama}` : 'Word, PDF, atau teks. Dibaca di perangkat ini.')));
  const tokoh = jadi && d.peta.tokoh.length ? el('div', {}, el('h2', {}, 'Tokohnya'), el('ul', { class: 'tokohnaskah' }, d.peta.tokoh.map((t) => el('li', {}, el('b', {}, t.nama), t.ciri || 'Cirinya dari Bahan sendiri'))), el('p', { class: 'petunjuk' }, 'Wajahnya sama di semua episode. Punya foto atau gambaran sendiri? Masukkan lewat "Bahan sendiri" di bawah.')) : null;
  layar.replaceChildren(el('section', { class: 'prewed momen naskahsaya adabilah' }, el('header', {}, alat('naskah'), el('div', {}, el('a', { class: 'balik', href: '#/' }, 'Kembali'), el('h1', {}, 'Naskah sendiri'), el('p', {}, jadi ? 'Cek pembagiannya. Judul dan isinya masih bisa kamu atur.' : 'Masukkan naskahmu. App memecahnya jadi episode dan adegan, lalu jadi video dengan gaya pilihanmu.'), el('a', { class: 'tautan', href: '#/panduan/naskah' }, 'Lihat caranya'))),
    sibuk ? el('div', { class: 'kerja' }, alat('naskah'), el('p', { role: 'status', id: 'nk-kerja' }, kerja.teks), el('i', { class: 'jalan', 'aria-hidden': 'true' }), el('p', {}, 'Biarkan halaman ini terbuka sampai selesai.'), tombol('Berhenti', () => kerja?.ctl.abort())) : jadi
      ? el('div', { class: 'isipw' }, el('div', {}, el('label', { class: 'judulnaskah' }, 'Judul proyeknya', el('input', { id: 'nk-judul', class: 'isi', maxlength: 60, autocomplete: 'off', value: d.judul, oninput: (e) => { d.judul = e.target.value; simpanDraf(); } })), hitung, daftarEpisode()), el('div', {}, tokoh, pengaturan()))
      : el('div', { class: 'isipw' }, el('div', {}, seret, el('label', { class: 'sr', for: 'nk-teks' }, 'Naskahmu'), area, hitung), pengaturan()),
    el('div', { class: 'bilah' }, el('div', {}, el('p', { id: 'nk-kabar', role: 'status', class: pesan.salah ? 'salah' : '' }, pesan.teks), sibuk ? null : kira), sibuk ? null : el('div', { class: 'aksi' }, utama, jadi ? tombol('Ubah naskahnya', () => { d.peta = null; d.episode = null; simpanDraf(); ulang(); }) : pesan.salah && !kurang() && tersambung(tim().pilih.penulis.prov) ? tombol('Bagi tanpa AI', bagiSendiri, 'biasa', { id: 'nk-sendiri' }) : null))));
  if (!sibuk) { biaya(ringkas()); if (!jadi) tumbuhNaskah(); layar.querySelectorAll('.formbahan textarea, #nk-mau').forEach(tumbuh); }
}
