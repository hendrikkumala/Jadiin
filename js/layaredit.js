// Layar Edit video: daftar editan (#/edit) dan editornya (#/edit/<id>). Aturan datanya di js/editan.js, mesinnya di js/filmedit.js, garis waktunya di js/garisedit.js.
// Layar sempit: alat berderet di bawah dan isinya muncul sebagai lembar. Layar lebar (900 titik ke atas): alat di kiri, pengaturan potongan di kanan.
import { MAKS, WAJAR, FPS, MAKS_FOTO, SAMBUNG, SUDUT, MASUK, semuaEdit, ambilEdit, simpanEdit, hapusEdit, editBaru, namaEdit, berkasEdit, mediaOf, lamaKlip, lamaUtama, lamaEdit, lamaItem, mulaiItem, itemOf, klipDi, posisi, tambahUtama, tambahAtas, tambahTeks, tambahSuara, tambahLagu, tambahEfek, belah, tarik, urutkan, buang, salin, aturLaju, aturBentuk, foto, pulih, sebutItem } from './editan.js';
import { bacaMedia, pemutar, buatEdit, sapuHasil, kotakAtas, kotakTeks, tampak } from './filmedit.js';
import { garisWaktu, jam, NAMA_LAYER } from './garisedit.js';
import { GAYA_TEKS, WARNA_TEKS, lukisPotong, muatTeks, warnaTeks } from './gayateks.js';
import { KELOMPOK, KUAT } from './efek.js';
import { SUASANA } from './musik.js';
import { FILTER } from './filmiklan.js';
import { KAMERA } from './kamera.js';
import { BENTUK, ukuranPratinjau } from './bentuk.js';
import { potongTeks, jadwalSuara, ukurSuara, bacaSuara, bisaBuat, TIDAK_BISA } from './film.js';
import { suarakan, otomatis, pilihanSuara, mesin, mulaiRekam, selesaiRekam, suaraProyek } from './narator.js';
import { KATEGORI } from './provider.js';
import { urlFoto, hapusFoto, unduhBlob, simpanBerkas } from './foto.js';
import { buatCadangan } from './cadangan.js';
import { chatEdit, ambilTitipan, hapusObrolanEdit, sidik } from './chatedit.js';
import { diApk, simpanKeHp, bagikan } from './perangkat.js';
import { el, alat, tombol, tanyaDulu, tumbuh } from './ui.js';

const LEBAR = matchMedia('(min-width:900px),(min-width:700px) and (max-height:480px)'), // termasuk HP yang dimiringkan; sama dengan di css/edit.css
  jepit = (x, a, z) => Math.min(z, Math.max(a, x)), angka = (n, d = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: d }), persen = (v) => `${Math.round(v * 100)}%`;
const pesanGalat = (x) => { if (!x?.kind) console.warn(x); return x?.kind ? x.message : 'Ada yang salah. Coba lagi.'; };
const pilihFile = (accept, banyak, terima) => { const f = el('input', { type: 'file', accept, multiple: banyak }); f.onchange = () => { if (f.files.length) terima([...f.files]); }; f.click(); };
const SVG = { batal: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', ulang: 'm15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3', mundur: 'M17 5 8 12l9 7zM5 5v14', maju: 'm7 5 9 7-9 7zM19 5v14', kecil: 'M5 12h14', besar: 'M5 12h14M12 5v14', pas: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', turun: 'm6 9 6 6 6-6', keluar: 'm15 5-7 7 7 7' };
function tanda(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SVG[n]); s.append(p); return s; }
const tombolTanda = (n, nama, f, attr = {}) => el('button', { type: 'button', class: 'ikonku', 'aria-label': nama, title: nama, onclick: f, ...attr }, tanda(n));

let hidup = null; // editor yang sedang terbuka
export function tutupEdit() { const x = hidup; hidup = null; x?.(); }

// ---------- Daftar editan ----------
async function masukkan(E, files, kabar) {
  const masuk = [], salah = [];
  for (const [i, f] of files.entries()) { kabar(files.length > 1 ? `Menyiapkan file ${i + 1} dari ${files.length}` : 'Menyiapkan file'); try { const m = await bacaMedia(f); E.media.push(m); masuk.push(m); } catch (x) { salah.push(pesanGalat(x)); } }
  return { masuk, salah };
}
const pasangCuplik = (e, m, w, h) => urlFoto(m.strip.id).then((u) => { if (!u) return; const r = m.strip.w / m.strip.h; e.style.backgroundImage = `url("${u}")`; if (r < w / h) { e.style.backgroundSize = `${m.strip.n * 100}% auto`; e.style.backgroundPosition = '0 42%'; } else { e.style.backgroundSize = `auto ${h}px`; e.style.backgroundPosition = `${-(h * r - w) / 2}px 0`; } });
// Editan baru dari file pengguna: { E, salah }, atau { salah } kalau tidak ada yang bisa dipakai.
export async function mulaiEdit(files, kabar) {
  const E = editBaru(), { masuk, salah } = await masukkan(E, files, (t) => kabar(`${t}. Jangan tutup halaman ini.`)); if (!masuk.length) return { salah: salah.join(' ') };
  const a = masuk.find((m) => m.w); if (a && a.w > a.h) E.bentuk = 'datar'; E.nama = (a || masuk[0]).nama.slice(0, 40);
  masuk.forEach((m) => { if (m.jenis === 'suara') tambahLagu(E, { m }); else tambahUtama(E, m); });
  if (!simpanEdit(E)) { hapusFoto(berkasEdit(E)); hapusEdit(E.id); return { salah: 'Penyimpanan perangkat penuh, jadi editannya belum bisa dibuat.' }; }
  if (salah.length) titip = salah.join(' '); return { E, salah: '' };
}
export function sampulEdit(E) {
  const m = mediaOf(E, E.utama[0]) || E.media.find((x) => x.strip), s = el('span', { class: 'sampul' }); if (!m?.strip) return el('span', { class: 'sampul polos' }, alat('klaper'));
  pasangCuplik(s, m, 54, 72); return s;
}
export const barisEdit = (E) => el('a', { class: 'barisedit', href: `#/edit/${E.id}` }, sampulEdit(E), el('span', {}, el('b', {}, namaEdit(E)), `${jam(lamaEdit(E) + 0.02)}, ${E.utama.length} potongan. ${new Date(E.diubah).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`));
function depanEdit(layar, app) {
  document.title = 'Edit video - Jadiin'; const pesan = el('p', { role: 'status' }), daftar = semuaEdit();
  const mulai = tombol('Masukkan video atau foto', () => pilihFile('video/*,image/*', true, async (files) => {
    mulai.disabled = true; pesan.className = ''; const { E, salah } = await mulaiEdit(files, (x) => { pesan.textContent = x; });
    if (!E) { mulai.disabled = false; pesan.className = 'salah'; pesan.textContent = salah; return; }
    if (layar.contains(mulai)) location.hash = `#/edit/${E.id}`;
  }), 'utama', { id: 'ed-mulai', disabled: !bisaBuat() });
  const simpanFile = async (E, t) => { t.disabled = true; pesan.className = ''; try { const { blob } = await buatCadangan([], (x) => { pesan.textContent = x; }, [E]); await unduhBlob(blob, `jadiin-edit-${namaEdit(E).replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase().slice(0, 40)}.zip`); pesan.textContent = `Cadangan ${angka(blob.size / 1e6)} MB sudah dibuat${diApk ? ' di folder Download, map Jadiin' : ''}. Pulihkan dari halaman Proyek.`; } catch (x) { pesan.className = 'salah'; pesan.textContent = pesanGalat(x); } t.disabled = false; };
  layar.replaceChildren(el('section', { class: 'depanedit' }, el('header', {}, alat('rol'), el('div', {}, el('a', { class: 'balik', href: '#/' }, 'Kembali'), el('h1', {}, 'Edit video'), el('p', {}, 'Gabungkan videomu sendiri, lalu tambahkan lagu, suara, teks, dan efek. Kerjakan sendiri, atau suruh Produser lewat chat. Videonya diolah di perangkat ini dan tidak dikirim ke mana pun.'), el('a', { class: 'tautan', href: '#/panduan/edit' }, 'Lihat caranya'))),
    el('div', { class: 'aksi' }, mulai), bisaBuat() ? el('p', { class: 'petunjuk' }, `Boleh beberapa file sekaligus. Hasilnya paling lama ${MAKS / 60} menit.`) : el('p', { class: 'salah' }, TIDAK_BISA), pesan,
    daftar.length ? el('div', { class: 'daftaredit' }, el('h2', {}, 'Editanmu'), daftar.map((E) => { const c = tombol('Cadangkan', () => simpanFile(E, c), 'tautan', { 'aria-label': `Cadangkan ${namaEdit(E)}` }); return el('div', {}, barisEdit(E), el('div', { class: 'kecil' }, c, tombol('Hapus', () => tanyaDulu(`Hapus "${namaEdit(E)}" beserta salinan filenya di app? Video aslimu di galeri tidak ikut terhapus.`, 'Hapus', () => { hapusFoto(berkasEdit(E)); hapusEdit(E.id); hapusObrolanEdit(E); app.ulang(); }), 'tautan', { 'aria-label': `Hapus ${namaEdit(E)}` }))); })) : null));
}
let titip = ''; // pesan dari halaman daftar untuk editor yang baru dibuka

// ---------- Editor ----------
const TAMBAH = [['produser', 'Produser', 'megafon'], ['video', 'Video', 'klaper'], ['atas', 'Di atas', 'bingkai'], ['teks', 'Teks', 'huruf'], ['lagu', 'Lagu', 'piringan'], ['suara', 'Suara', 'mik'], ['efek', 'Efek', 'tongkat'], ['layar', 'Layar', 'bentuk']];
export function layarEdit(layar, id, app) { tutupEdit(); const E = id && ambilEdit(id); if (E) editor(layar, E, app); else { sapuHasil().catch(() => {}); depanEdit(layar, app); } }
function editor(layar, E, app) {
  const kanvas = el('canvas', { role: 'img', 'aria-label': 'Pratinjau video' }), bingkai = el('div', { class: 'bingkaiku', hidden: true }, el('span', { class: 'ujungku' })), pandu = [el('i', { class: 'panduku tegak', hidden: true }), el('i', { class: 'panduku datar', hidden: true })], tonton = el('div', { class: 'tontonku' }, el('div', {}, kanvas, bingkai, pandu));
  const waktu = el('span', { class: 'waktuku' }), kabar = el('p', { class: 'kabarku', role: 'status' }), putar = tombol('Putar', () => (main.jalan ? main.berhenti() : main.putar()), 'putarvideo'); let pil = null, tab = 'video', lembar = '', cobaan = null, perekam = null, kerja = null, ctl = null, sesudah = 0, lama = 0, aktif = true;
  const lalu = [], nanti = []; let kini = foto(E);
  const beri = (t, salah = false) => { kabar.textContent = t; kabar.classList.toggle('salah', salah); clearTimeout(sesudah); if (t && !salah && !kerja) sesudah = setTimeout(() => { kabar.textContent = ''; }, 5000); };
  const main = pemutar(E, kanvas, { detak: (t) => { garis.taruh(true); tulisWaktu(t); tandai(); }, berhenti: () => { putar.classList.remove('jeda'); putar.textContent = 'Putar'; tulisWaktu(main.t); garis.taruh(); tandai(); }, tunggu: (ya) => { clearTimeout(lama); if (ya) lama = setTimeout(() => beri('Menyiapkan suaranya.'), 600); else if (kabar.textContent === 'Menyiapkan suaranya.') beri(''); putar.classList.toggle('tunggu', ya); if (!ya && main) { putar.classList.add('jeda'); putar.textContent = 'Jeda'; } }, salah: (x) => { putar.classList.remove('jeda'); beri(pesanGalat(x), true); } });
  const tulisWaktu = (t) => { const f = Math.floor((t + 1e-4) * FPS) % FPS; waktu.replaceChildren(el('b', {}, jam(t)), el('small', {}, `f ${f}`), ` / ${jam(lamaEdit(E) + 0.02)}`); };
  const ke = (t, dariGaris = false) => { main.ke(t); tulisWaktu(main.t); if (!dariGaris) garis.taruh(); tandai(); };
  const garis = garisWaktu({ E, lebar: () => LEBAR.matches, waktu: () => main.t, ke, intip: (t) => { if (t === null) main.segar(); else { main.ke(t); tulisWaktu(t); } tandai(); }, pilihan: () => pil, pilih, selesaiUbah: () => { catat(); segarkan(true); }, berhenti: () => main.berhenti() });

  // ---------- Riwayat ----------
  function catat() { if (cobaan) return; const s = foto(E); if (s === kini) return; lalu.push(kini); if (lalu.length > 80) lalu.shift(); nanti.length = 0; kini = s; if (!simpanEdit(E)) beri('Penyimpanan perangkat penuh, jadi perubahan terakhir belum tersimpan.', true); tombolRiwayat(); }
  function mundur(dari, kepada) { if (!dari.length || cobaan) return; main.berhenti(); kepada.push(kini); kini = dari.pop(); pulih(E, kini); nama.value = E.nama; simpanEdit(E); if (pil && !itemOf(E, pil.j, pil.id)) pil = null; ukuran(); main.ke(Math.min(main.t, lamaEdit(E))); segarkan(true); tombolRiwayat(); }
  const batal = tombolTanda('batal', 'Batal', () => mundur(lalu, nanti)), ulang = tombolTanda('ulang', 'Ulangi', () => mundur(nanti, lalu));
  const tombolRiwayat = () => { batal.disabled = !lalu.length || !!cobaan; ulang.disabled = !nanti.length || !!cobaan; };
  // Satu perubahan utuh: dihentikan dulu, diubah, dicatat, lalu semuanya digambar ulang.
  function ubah(f) { if (cobaan) coba(null); main.berhenti(); const h = f(); catat(); segarkan(true); main.muat().catch(() => {}); return h; }
  function segarkan(panel = false) { garis.susun(); main.segar(); tulisWaktu(main.t); tandai(); if (panel) gambarPanel(); simpanT.disabled = !(lamaEdit(E) > 0) || !!kerja; }
  const langsung = () => { garis.susun(); main.segar(); tandai(); };
  function pilih(j, id, buka = '') { const sama = pil?.id === id && !buka; pil = id ? { j, id } : null; if (!sama || !id) lembar = buka; gambarPanel(); garis.susun(); tandai(); if (pil) { const x = itemOf(E, j, id), a = mulaiItem(E, j, x), z = a + lamaItem(E, j, x); if (buka && (main.t < a || main.t >= z)) ke(a + Math.min(0.3, (z - a) / 2)); } }

  // ---------- Menambah ----------
  const sekarang = () => { const n = lamaEdit(E); return n ? Math.min(main.t, Math.max(0, n - 0.5)) : 0; };
  async function tambahFile(accept, banyak, pakai) {
    pilihFile(accept, banyak, async (files) => { if (kerja) return; main.berhenti(); kerja = 'file'; gambarPanel(); simpanT.disabled = true; const { masuk, salah } = await masukkan(E, files, (t) => beri(t)); kerja = null; if (!aktif) { simpanEdit(E); return; } await main.f.muat(); if (masuk.length) ubah(() => pakai(masuk)); else segarkan(true); beri(salah.join(' '), salah.length > 0); });
  }
  const sesudahTambah = (j, x, buka = '') => { if (x) { pil = { j, id: x.id }; lembar = buka; } };
  const tambahVideo = (l) => { let x = null, penuh = false; l.forEach((m) => { if (m.jenis === 'suara') { tambahLagu(E, { m }); return; } const y = tambahUtama(E, m); if (y) x = y; else penuh = true; }); if (x) { lembar = ''; pil = null; setTimeout(() => ke(mulaiItem(E, 'utama', x) + 0.01)); } if (penuh) setTimeout(() => beri(`Sudah ${MAKS / 60} menit, jadi tidak semua file masuk.`, true)); };
  // Satu lagu latar saja: memilih lagu lain menggantikan yang lama, dengan keras yang sama.
  const pasangLagu = (isi) => { const x = E.lagu.find((y) => y.penuh) || null; if (!x) return tambahLagu(E, isi); delete x.media; delete x.musik; x.dari = 0; if (isi.m) x.media = isi.m.id; else x.musik = isi.musik; return x; };

  // ---------- Isian ----------
  function geseran(label, nilai, [min, maks, langkah], format, isi) { const o = el('output', {}, format(nilai)), i = el('input', { type: 'range', min, max: maks, step: langkah, value: nilai, 'aria-label': label, oninput: () => { main.berhenti(); const v = Number(i.value); o.textContent = format(v); isi(v); langsung(); }, onchange: () => { catat(); segarkan(); } }); return el('div', { class: 'geser' }, el('label', {}, label), o, i); }
  const segmen = (label, nama, opsi, nilai, isi) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, label), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `ek-${nama}`, value: String(v), checked: v === nilai, onchange: () => { ubah(() => isi(v)); layar.querySelector(`[name="ek-${nama}"]:checked`)?.focus({ preventScroll: true }); } }), el('span', {}, n)))));
  const saklar = (teks, nyala, isi) => el('label', { class: 'saklarku' }, el('input', { type: 'checkbox', checked: nyala, onchange: (e) => ubah(() => isi(e.target.checked)) }), el('span', {}, teks));
  const kisi = (l, nilai, isi, kelas = '') => el('div', { class: `kisiku ${kelas}` }, l.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(v === nilai), onclick: () => isi(v) }, n)));
  const contohTeks = (gaya, warna) => { const k = el('canvas', { width: 220, height: 84 }), c = k.getContext('2d'), l = ['Halo', 'semua'].map((teks) => ({ teks, dari: 0, sampai: 9 })); l.semua = gaya !== 'satu'; muatTeks().then(() => lukisPotong(c, { gayaTeks: gaya, warnaTeks: warna }, gaya === 'satu' ? [l[0]] : l, 5, 110, gaya === 'satu' ? 42 : 53, gaya === 'satu' ? 25 : 31, 212)); return k; };

  // ---------- Isi tiap alat tambah ----------
  const sibuk = () => (kerja ? { disabled: true } : {});
  const daftarMedia = (ya, f, hapus) => { const l = E.media.filter(ya); return l.length ? el('ul', { class: 'mediaku' }, l.map((m) => { const pakai = ['utama', 'atas', 'suara', 'lagu'].some((j) => E[j].some((x) => x.media === m.id)), g = el('span', { class: m.strip ? 'cuplikku' : 'cuplikku polos' }, m.strip ? null : alat('piringan')); if (m.strip) pasangCuplik(g, m, 88, 84); return el('li', {}, el('button', { type: 'button', onclick: () => f(m), ...sibuk() }, g, el('span', {}, m.nama), el('small', {}, m.detik ? jam(m.detik) : 'Foto')), hapus && !pakai ? tombol('Hapus', () => { E.media = E.media.filter((x) => x !== m); hapusFoto([m.berkas, m.strip?.id]); lalu.length = nanti.length = 0; simpanEdit(E); tombolRiwayat(); segarkan(true); }, 'tautan', { 'aria-label': `Hapus ${m.nama} dari daftar` }) : null); })) : null; };
  const ISI = {
    produser: () => [chat.akar],
    video: () => [el('p', {}, 'Ditambahkan di ujung video. Urutannya bisa diubah di garis waktu.'), tombol('Masukkan video atau foto', () => tambahFile('video/*,image/*', true, tambahVideo), 'biasa', { id: 'ek-file', ...sibuk() }), daftarMedia((m) => m.jenis !== 'suara', (m) => ubah(() => tambahVideo([m])), true), el('p', { class: 'petunjuk' }, `Filenya tetap di perangkat ini. Lama videonya ${jam(lamaUtama(E))} dari paling lama ${MAKS / 60} menit.${lamaUtama(E) > WAJAR ? ` Lebih dari ${WAJAR / 60} menit butuh HP yang kuat dan ruang kosong yang cukup.` : ''}`)],
    atas: () => [el('p', {}, 'Video atau foto kecil di atas video utama, mulai dari garis merah. Logo tembus pandang juga bisa.'), tombol('Pilih file', () => tambahFile('video/*,image/*', false, ([m]) => sesudahTambah('atas', m.jenis === 'suara' ? null : tambahAtas(E, m, sekarang()), 'letak')), 'biasa', sibuk()), daftarMedia((m) => m.jenis !== 'suara', (m) => ubah(() => sesudahTambah('atas', tambahAtas(E, m, sekarang()), 'letak')))],
    teks: () => [el('p', {}, 'Tulisannya muncul di garis merah, lalu bisa digeser dengan jari.'), tombol('Tambah teks', tambahTulisan, 'biasa', { id: 'ek-teks' })],
    lagu: () => { const x = E.lagu.find((y) => y.penuh) || E.lagu[0]; return [tombol('Masukkan lagu sendiri', () => tambahFile('audio/*', false, ([m]) => sesudahTambah('lagu', m.bunyi ? pasangLagu({ m }) : null)), 'biasa', sibuk()), daftarMedia((m) => m.jenis === 'suara' && m.detik > 8, (m) => ubah(() => sesudahTambah('lagu', pasangLagu({ m })))), el('h3', {}, 'Musik buatan app'), kisi(SUASANA, x?.musik || '', (v) => { ubah(() => sesudahTambah('lagu', pasangLagu({ musik: v }))); }), el('p', { class: 'petunjuk' }, 'Musik buatan app bebas dipakai di mana saja. Lagu orang lain bisa dibisukan oleh TikTok atau Instagram.')]; },
    suara: isiSuara,
    efek: () => [el('p', {}, 'Muncul mulai dari garis merah selama 4 detik. Panjangnya bisa ditarik.'), KELOMPOK.map(([, n, l]) => [el('h3', {}, n), kisi(l, '', (v) => ubah(() => sesudahTambah('efek', tambahEfek(E, v, sekarang()), 'efeknya')))])],
    layar: () => [segmen('Bentuk video', 'bentuk', BENTUK.map(([v, n]) => [v, n.split(',')[0]]), E.bentuk, (v) => { aturBentuk(E, v); ukuran(); }), el('p', { class: 'petunjuk' }, E.bentuk ? 'Mendatar untuk YouTube dan layar lebar.' : 'Tegak untuk TikTok, Reels, dan Shorts.'), el('div', {}, el('h3', {}, 'Garis waktu'), el('div', { class: 'aksi' }, tombol('Perkecil', () => garis.perbesar(0.6)), tombol('Perbesar', () => garis.perbesar(1.7)), tombol('Lihat semua', () => garis.pas())))],
  };
  function tambahTulisan() { ubah(() => sesudahTambah('teks', tambahTeks(E, sekarang(), 'Tulis di sini', E.bentuk ? { y: 0.84 } : {}), 'tulis')); const t = layar.querySelector('#ek-isi'); t?.focus(); t?.select(); }
  // Suara: rekam, file, atau dibacakan narator AI.
  const naratorku = () => ({ id: E.id, nama: E.nama, jenis: 'inspiratif', tokoh: [], episode: [], suara: {}, narator: E.bicara?.narator }); let bacaan = '', tulisJuga = true;
  function isiSuara() {
    const p = naratorku(), ai = otomatis(p), m = mesin(), t = el('textarea', { id: 'ek-baca', rows: 2, maxlength: 600, value: bacaan, placeholder: 'Malamnya, kami naik perahu ke tengah laut.', oninput: () => { bacaan = t.value; tumbuh(t); } });
    return [el('p', {}, 'Masuk mulai dari garis merah. Lagunya mengecil sendiri selama suara ini terdengar.'), el('div', { class: 'aksi' }, tombol(perekam ? 'Selesai merekam' : 'Rekam suaraku', rekam, perekam ? 'biasa rekam' : 'biasa', { id: 'ek-rekam', ...sibuk() }), tombol('Masukkan file', () => tambahFile('audio/*', false, ([x]) => sesudahTambah('suara', x.bunyi ? tambahSuara(E, x, sekarang()) : null)), 'biasa', sibuk())),
      el('h3', {}, 'Dibacakan narator AI'), ai ? [el('label', { for: 'ek-baca', class: 'sr' }, 'Kalimat untuk narator'), t, el('label', { class: 'saklarku' }, el('input', { type: 'checkbox', checked: tulisJuga, onchange: (e) => { tulisJuga = e.target.checked; } }), el('span', {}, 'Tulis juga kalimatnya di layar')), tombol(kerja === 'baca' ? 'Membacakan' : 'Bacakan', bacakanku, 'biasa', { id: 'ek-bacakan', ...sibuk() }), el('p', { class: 'petunjuk' }, `${m.nama}, ${KATEGORI[m.kat]?.[0].toLowerCase() || ''} (${m.harga}). Hanya kalimat ini yang dikirim.`)] : el('p', {}, 'Sambungkan narator dulu di ', el('a', { href: '#/tim' }, 'Tim & provider'), '. Ada yang gratis.')];
  }
  async function rekam() {
    if (perekam) { const { t } = perekam; perekam = null; gambarPanel(); const b = await selesaiRekam(); if (!b) return; kerja = 'file'; try { const no = E.media.filter((m) => /^Rekaman \d+$/.test(m.nama)).length + 1, m = await bacaMedia(new File([b], `Rekaman ${no}.${/mp4/.test(b.type) ? 'm4a' : 'webm'}`, { type: b.type.replace('video/', 'audio/') || 'audio/webm' })); E.media.push(m); kerja = null; ubah(() => sesudahTambah('suara', tambahSuara(E, m, t))); beri('Rekamannya sudah masuk.'); } catch (x) { kerja = null; segarkan(true); beri(pesanGalat(x), true); } return; }
    main.berhenti(); try { await mulaiRekam(); perekam = { t: sekarang() }; beri('Sedang merekam. Bicara saja, lalu ketuk Selesai merekam.'); } catch (x) { beri(pesanGalat(x), true); } gambarPanel();
  }
  // Satu kalimat jadi suara: { m: media, kata, biaya }. Suara naratornya sama di seluruh editan ini.
  async function buatSuara(teks, { signal, kabar }) {
    const p = naratorku(); await pilihanSuara(p); const h = await suarakan(p, teks, { signal, kabar }), m = { ...await bacaMedia(new File([h.blob], `${teks.slice(0, 40)}.${/wav/.test(h.blob.type) ? 'wav' : 'mp3'}`, { type: h.blob.type || 'audio/mpeg' })), nama: teks.slice(0, 50) }, n = suaraProyek(p); E.media.push(m);
    n.tetap = true; if (n.butuhAcuan && !n.acuan) n.acuan = { id: await simpanBerkas(h.blob), teks }; E.bicara = { narator: n };
    const buf = await bacaSuara(h.blob); return { m, kata: jadwalSuara(teks, h.kata, buf, ukurSuara(buf)), biaya: h.biaya || 0 };
  }
  function pasangSuara({ m, kata }, di, tulis) {
    const x = tambahSuara(E, m, di); if (tulis) potongTeks(kata).forEach((l, i, semua) => { const a = Math.max(0, l[0].dari - 0.06), z = Math.min(semua[i + 1]?.[0].dari - 0.06 || Infinity, l.at(-1).sampai + 0.35); tambahTeks(E, di + a, l.map((k) => k.teks).join(' '), { lama: z - a, kata: true, waktu: l.map((k) => [k.dari - a, k.sampai - a]), ...(E.bentuk && { y: 0.84 }) }); }); return x;
  }
  async function bacakanku() {
    const teks = bacaan.trim().replace(/\s+/g, ' '); if (teks.length < 2) { beri('Tulis dulu kalimatnya.', true); layar.querySelector('#ek-baca')?.focus(); return; }
    main.berhenti(); const di = sekarang(); kerja = 'baca'; ctl = new AbortController(); gambarPanel(); beri('Narator sedang membaca.');
    try {
      const h = await buatSuara(teks, { signal: ctl.signal, kabar: beri }); kerja = null; bacaan = '';
      if (aktif) ubah(() => sesudahTambah('suara', pasangSuara(h, di, tulisJuga))); else simpanEdit(E);
      beri(h.biaya ? `Suaranya sudah masuk. Biayanya $${angka(h.biaya, 4)}.` : 'Suaranya sudah masuk.');
    } catch (x) { kerja = null; if (aktif) { segarkan(true); if (x.kind !== 'stop') beri(pesanGalat(x), true); } }
  }

  // ---------- Produser yang mengedit ----------
  // cobaan = rancangan yang sedang dilihat: isinya dipasang sementara tanpa disimpan, dan semua alat ubahnya dimatikan.
  const isiKini = () => JSON.stringify(JSON.parse(kini).slice(1)), pasangIsi = (s) => { const n = E.nama; pulih(E, s); E.nama = n; }, suaraJadi = new Map(); // suara yang sudah dibuat tidak dibayar dua kali kalau yang berikutnya gagal
  function coba(r) {
    if (!r && !cobaan || kerja) return; main.berhenti(); cobaan = r; pasangIsi(r ? r.baru : kini); pil = null; if (!LEBAR.matches) lembar = r ? '' : 'produser';
    akar.classList.toggle('mencoba', !!r); ukuran(); main.ke(r ? 0 : Math.min(main.t, lamaEdit(E))); tombolRiwayat(); gambarKepala(); chat.tampil(); segarkan(true); main.muat().then(() => { if (aktif && r && cobaan === r) main.putar(); }).catch(() => {});
  }
  async function pakaiRancangan(r, { signal, kabar }) {
    if (cobaan) coba(null); const suara = []; let biaya = 0;
    if (r.narator.length) { kerja = 'baca'; gambarPanel(); try { for (const [i, x] of r.narator.entries()) { kabar(`Narator membaca kalimat ${i + 1} dari ${r.narator.length}`); if (!suaraJadi.has(x.teks)) { const h = await buatSuara(x.teks, { signal, kabar }); biaya += h.biaya; suaraJadi.set(x.teks, h); } suara.push([x, suaraJadi.get(x.teks)]); } } finally { kerja = null; if (!aktif) simpanEdit(E); else gambarPanel(); } }
    if (!aktif) throw Object.assign(new Error(''), { kind: 'stop' }); let habis = 0;
    ubah(() => { pasangIsi(r.baru); suara.forEach(([x, h]) => { const di = Math.max(x.mulai, habis); pasangSuara(h, di, x.tulis); habis = di + h.m.detik + 0.2; }); pil = null; }); ukuran(); main.ke(0); tulisWaktu(0); garis.taruh(); if (LEBAR.matches) garis.pas();
    return habis > lamaEdit(E) + 0.5 ? 'Suara naratornya lebih panjang dari videonya, jadi ujungnya terpotong. Minta kalimatnya dipendekkan, atau panjangkan videonya.' : `Sudah dipakai${biaya ? `. Biaya suaranya $${angka(biaya, 4)}` : ''}. Ketuk panah Batal kalau berubah pikiran.`;
  }
  const chat = chatEdit({ E, f: main.f, kini: () => main.t, isi: isiKini, penuh: () => kini, sibuk: () => !!kerja, coba, sedang: () => cobaan, pakai: pakaiRancangan, beri, kembalikan: (s) => { if (lalu.length && sidik(JSON.stringify(JSON.parse(lalu.at(-1)).slice(1))) === s) batal.click(); }, berubah: () => warnai() });
  // Satu tombol oranye per layar: "Simpan video" mengalah kalau ada rancangan atau izin yang menunggu jawaban.
  const chatTerlihat = () => (LEBAR.matches ? tab === 'produser' : lembar === 'produser'), warnai = () => { simpanT.className = chatTerlihat() && chat.menunggu() ? 'biasa' : 'utama'; };

  // ---------- Alat untuk potongan yang dipilih ----------
  // [kode, nama, ikon, isi panel | null, aksi langsung]
  function sifat() {
    const { j, id } = pil, x = itemOf(E, j, id), m = mediaOf(E, x), video = m?.jenis === 'video', i = E.utama.indexOf(x), t = () => main.t;
    const aksiBelah = ['belah', 'Belah', 'gunting', null, () => { const k = j === 'utama' && klipDi(E, t())?.k, b = ubah(() => belah(E, j, k ? k.id : id, t())); if (b) { pil = { j, id: b }; segarkan(true); } else beri('Geser garis merahnya ke tengah potongan ini dulu.', true); }], aksiBuang = ['buang', 'Hapus', 'sampah', null, () => { ubah(() => { buang(E, j, id); pil = null; lembar = ''; }); ke(Math.min(main.t, lamaEdit(E))); }], aksiSalin = ['salin', 'Salin', 'salinan', null, () => { const b = ubah(() => salin(E, j, id)); if (b) { pil = { j, id: b }; segarkan(true); } else beri(`Sudah ${MAKS / 60} menit, jadi tidak bisa disalin.`, true); }];
    const potongSini = () => el('div', { class: 'aksi' }, [['kiri', 'Buang sebelum garis'], ['kanan', 'Buang sesudah garis']].map(([s, n]) => tombol(n, () => { const a = mulaiItem(E, j, x), z = a + lamaItem(E, j, x), g = t(); if (g <= a + 0.05 || g >= z - 0.05) { beri('Geser garis merahnya ke tengah potongan ini dulu.', true); return; } ubah(() => tarik(E, j, id, s, s === 'kiri' ? g - a : g - z)); if (s === 'kiri' && j === 'utama') ke(a); })));
    const keras = ['keras', 'Volume', 'pelantang', () => [geseran(j === 'lagu' ? 'Volume lagu' : 'Volume', x.keras, [0, 2, 0.05], persen, (v) => { x.keras = v; }), j === 'lagu' ? saklar('Mengecil saat ada suara yang bicara', x.redup, (v) => { x.redup = v; }) : x.keras > 0 ? tombol('Bisukan', () => ubah(() => { x.keras = 0; }), 'tautan') : null]];
    const laju = ['panjang', video ? 'Kecepatan' : 'Lama', 'laju', () => [video ? segmen('Kecepatan', 'laju', [0.5, 1, 1.5, 2, 3].map((v) => [v, `${angka(v)}x`]), x.laju, (v) => aturLaju(E, j, id, v)) : j === 'utama' ? geseran('Lama tampil', x.sampai, [0.5, 15, 0.1], (v) => `${angka(v)} detik`, (v) => { tarik(E, j, id, 'kanan', jepit(v, 0.1, MAKS_FOTO) - x.sampai); }) : null, video ? el('p', { class: 'petunjuk' }, 'Suaranya ikut menyesuaikan tanpa jadi cempreng.') : null, potongSini()]];
    if (j === 'utama') return [aksiBelah, laju, m?.bunyi && keras,
      ['letak', 'Letak', 'bingkai', () => [segmen('Tampil', 'pas', [['isi', 'Penuh layar'], ['muat', 'Utuh']], x.pas, (v) => { x.pas = v; }), geseran('Besar', x.besar, [0.5, 3, 0.05], persen, (v) => { x.besar = v; }), el('div', { class: 'aksi' }, tombol('Putar 90 derajat', () => ubah(() => { x.putar = (x.putar + 90) % 360; })), tombol('Kembalikan', () => ubah(() => Object.assign(x, { besar: 1, x: 0, y: 0, putar: 0 })))), el('p', { class: 'petunjuk' }, 'Gambarnya juga bisa digeser langsung di pratinjau.')]],
      ['filter', 'Filter', 'lensa', () => [segmen('Filter', 'filter', [['', 'Tanpa'], ...FILTER.filter(([v]) => v !== 'tanpa').map(([v, n]) => [v, n.split(' ')[0]])], x.filter, (v) => { x.filter = v; }), E.utama.length > 1 ? tombol('Pakai untuk semua video', () => ubah(() => E.utama.forEach((k) => { k.filter = x.filter; })), 'tautan') : null]],
      ['kamera', 'Kamera', 'kamera', () => [el('p', {}, 'Gerakannya ditambahkan app. Paling terasa di foto.'), kisi(KAMERA, x.kamera, (v) => ubah(() => { x.kamera = v; }))]],
      i > 0 && ['sambung', 'Sambungan', 'sambungan', () => [el('p', {}, `Dari "${mediaOf(E, E.utama[i - 1])?.nama || 'sebelumnya'}" ke "${m?.nama || 'ini'}".`), segmen('Caranya', 'sambung', SAMBUNG, x.sambung, (v) => { x.sambung = v; }), E.utama.length > 2 ? tombol('Pakai untuk semua sambungan', () => ubah(() => E.utama.slice(1).forEach((k) => { k.sambung = x.sambung; })), 'tautan') : null]],
      E.utama.length > 1 && ['urut', 'Urutan', 'rambu', () => [el('p', {}, `Urutan ${i + 1} dari ${E.utama.length}. Di garis waktu, potongan yang dipilih juga bisa ditahan dan digeser.`), el('div', { class: 'aksi' }, tombol('Lebih awal', () => { ubah(() => urutkan(E, id, i - 1)); ke(mulaiItem(E, j, x) + 0.01); }, 'biasa', { disabled: i < 1 }), tombol('Lebih akhir', () => { ubah(() => urutkan(E, id, i + 1)); ke(mulaiItem(E, j, x) + 0.01); }, 'biasa', { disabled: i >= E.utama.length - 1 }))]], aksiSalin, aksiBuang].filter(Boolean);
    if (j === 'atas') return [['letak', 'Letak', 'bingkai', () => [geseran('Besar', x.besar, [0.1, 1.2, 0.01], persen, (v) => { x.besar = v; }), segmen('Sudutnya', 'sudut', SUDUT, x.sudut, (v) => { x.sudut = v; }), geseran('Kejelasan', x.bening, [0.1, 1, 0.05], persen, (v) => { x.bening = v; }), el('p', { class: 'petunjuk' }, 'Geser langsung di pratinjau. Tarik titik putihnya untuk membesarkan.')]], ['masuk', 'Masuknya', 'sambungan', () => [segmen('Muncul dan hilang', 'masuk', MASUK, x.masuk, (v) => { x.masuk = v; })]], aksiBelah, laju, m?.bunyi && keras, aksiSalin, aksiBuang].filter(Boolean);
    if (j === 'teks') return [['tulis', 'Tulisan', 'pensil', () => { const a = el('textarea', { id: 'ek-isi', rows: 2, maxlength: 300, value: x.isi, oninput: () => { main.berhenti(); x.isi = a.value; delete x.waktu; tumbuh(a); langsung(); }, onchange: catat }); return [el('label', { for: 'ek-isi', class: 'sr' }, 'Isi tulisan'), a]; }],
      ['gaya', 'Gaya', 'huruf', () => [el('div', { class: 'kisiku gayaku' }, GAYA_TEKS.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(v === x.gaya), onclick: () => ubah(() => { x.gaya = v; }) }, contohTeks(v, x.warna), n))), el('div', { class: 'warnaku', role: 'group', 'aria-label': 'Warna' }, WARNA_TEKS.map(([v, n]) => { const b = el('button', { type: 'button', 'aria-label': n, title: n, 'aria-pressed': String(v === x.warna), onclick: () => ubah(() => { x.warna = v; }) }); b.style.backgroundColor = warnaTeks({ warnaTeks: v }); return b; }))]],
      ['ukur', 'Ukuran', 'bentuk', () => [geseran('Besar tulisan', x.besar, [0.5, 2.5, 0.05], persen, (v) => { x.besar = v; }), x.gaya === 'satu' ? null : segmen('Munculnya', 'kata', [[false, 'Sekaligus'], [true, 'Kata per kata']], x.kata, (v) => { x.kata = v; if (!v) delete x.waktu; }), el('p', { class: 'petunjuk' }, 'Geser tulisannya langsung di pratinjau.')]], aksiBelah, aksiSalin, aksiBuang];
    if (j === 'suara') return [keras, aksiBelah, ['panjang', 'Potong', 'laju', () => [potongSini()]], aksiSalin, aksiBuang];
    if (j === 'lagu') return [['ganti', 'Ganti lagu', 'piringan', () => [...ISI.lagu()]], keras, m && m.detik > 4 ? ['dari', 'Mulai dari', 'laju', () => [geseran('Lagunya mulai dari', x.dari, [0, Math.max(0, Math.floor(m.detik - 3)), 1], jam, (v) => { x.dari = v; }), potongSini()]] : ['panjang', 'Potong', 'laju', () => [potongSini()]], aksiBelah, aksiBuang];
    return [['efeknya', 'Efeknya', 'tongkat', () => [segmen('Kuatnya', 'kuat', KUAT, x.kuat, (v) => { x.kuat = v; }), KELOMPOK.map(([, n, l]) => [el('h3', {}, n), kisi(l, x.efek, (v) => ubah(() => { x.efek = v; }))])]], aksiBelah, aksiSalin, aksiBuang];
  }
  const judulPil = () => el('h2', {}, sebutItem(E, pil.j, itemOf(E, pil.j, pil.id)).slice(0, 48), el('small', {}, NAMA_LAYER[pil.j][0]));

  // ---------- Panel ----------
  const kiri = el('div', { class: 'sisiku kiri' }), kanan = el('div', { class: 'sisiku kanan' }), deret = el('div', { class: 'alatku', role: 'toolbar', 'aria-label': 'Alat' }), lembarnya = el('div', { class: 'lembarku', hidden: true });
  const tombolAlat = ([kode, nama, ikon, , aksi], kini, buka) => el('button', { type: 'button', 'data-alat': kode, 'aria-pressed': aksi ? undefined : String(kode === kini), onclick: aksi || (() => buka(kode)) }, alat(ikon), nama);
  const isiPanel = (f) => f().flat(Infinity).filter(Boolean);
  function gambarPanel() {
    if (pil && !itemOf(E, pil.j, pil.id)) pil = null; if (chatTerlihat()) chat.tampil(); warnai(); const l = pil ? sifat() : null, gulung = [kanan.scrollTop, lembarnya.querySelector('.isilembar')?.scrollTop || 0, deret.scrollLeft, deret.dataset.isi];
    if (LEBAR.matches) {
      kiri.replaceChildren(el('div', { class: 'tabku', role: 'toolbar', 'aria-label': 'Tambahkan' }, TAMBAH.map((x) => tombolAlat(x, tab, (v) => { tab = v; gambarPanel(); }))), el('div', { class: 'isipanel' }, isiPanel(ISI[tab])));
      kanan.replaceChildren(...(cobaan ? [el('h2', {}, 'Rancangan Produser'), el('p', {}, 'Ini baru rancangan, videomu belum berubah. Putar sampai selesai, atau ketuk garis waktunya untuk melihat bagian tertentu.')] : l ? [judulPil(), el('div', { class: 'aksiku' }, l.filter((x) => x[4]).map((x) => tombolAlat(x))), ...l.filter((x) => x[3]).map(([k, n, , f]) => { const isi = isiPanel(f), sama = isi[0]?.querySelector?.('legend,label')?.textContent === n; return el('div', { class: 'isipanel', 'data-panel': k }, sama ? null : el('h3', {}, n), isi); })] : [el('h2', {}, 'Belum ada yang dipilih'), el('p', {}, 'Ketuk potongan di garis waktu atau di pratinjau untuk mengubahnya.'), el('dl', { class: 'pintasku' }, [['Spasi', 'Putar atau jeda'], ['Panah kiri, kanan', 'Maju mundur satu frame'], ['S', 'Belah di garis merah'], ['Delete', 'Hapus yang dipilih'], ['Ctrl Z', 'Batal'], ['Ctrl roda tetikus', 'Perbesar garis waktu']].map(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]))]));
      kanan.scrollTop = gulung[0];
    } else if (cobaan) { lembarnya.hidden = true; delete lembarnya.dataset.kode; deret.dataset.isi = ''; deret.replaceChildren(el('p', {}, 'Ini baru rancangan. Videomu belum berubah.'), tombol('Kembali ke chat', () => coba(null)));
    } else {
      const semua = l || TAMBAH, kini = semua.find(([k]) => k === lembar), isi = kini && (l ? kini[3] : ISI[lembar]), tutup = () => { lembar = ''; gambarPanel(); }; if (!isi) lembar = '';
      deret.dataset.isi = pil ? pil.j : ''; deret.replaceChildren(...(pil ? [el('button', { type: 'button', class: 'selesaiku', 'aria-label': 'Selesai memilih', onclick: () => pilih('', '') }, tanda('turun'), 'Selesai')] : []), ...semua.map((x) => tombolAlat(x, lembar, (k) => { if (!l && k === 'teks') { tambahTulisan(); return; } lembar = lembar === k ? '' : k; gambarPanel(); }))); if (gulung[3] === deret.dataset.isi) deret.scrollLeft = gulung[2];
      lembarnya.hidden = !isi; if (isi) { const buka = lembarnya.dataset.kode === lembar; lembarnya.dataset.kode = lembar; lembarnya.replaceChildren(el('div', { class: 'kepalalembar' }, el('h2', {}, kini[1]), tombol('Selesai', tutup, 'tautan')), el('div', { class: 'isilembar' }, isiPanel(isi))); if (buka) lembarnya.querySelector('.isilembar').scrollTop = gulung[1]; else if (lembar === 'produser') chat.gulung(); } else delete lembarnya.dataset.kode;
    }
    layar.querySelectorAll('.editku textarea').forEach(tumbuh);
  }

  // ---------- Menyentuh pratinjau ----------
  function ukuran() { const [w, h] = ukuranPratinjau(E); main.ukuran(w, h); pasKanvas(); }
  function pasKanvas() { const a = tonton.clientWidth, b = tonton.clientHeight, s = Math.min(a / kanvas.width, b / kanvas.height); if (!(s > 0)) return; const k = tonton.firstChild; k.style.width = `${Math.floor(kanvas.width * s)}px`; k.style.height = `${Math.floor(kanvas.height * s)}px`; tandai(); }
  const terlihat = (x) => tampak(x, main.t), kotaknya = (j, x) => (j === 'atas' ? kotakAtas(E, x, kanvas.width, kanvas.height) : kotakTeks(x, kanvas.width, kanvas.height));
  function tandai() { const x = pil && ['atas', 'teks'].includes(pil.j) && itemOf(E, pil.j, pil.id), ya = !!x && !main.jalan && terlihat(x); bingkai.hidden = !ya; if (!ya) return; const k = kotaknya(pil.j, x), s = (n, total) => `${n / total * 100}%`; Object.assign(bingkai.style, { left: s(k.x, kanvas.width), top: s(k.y, kanvas.height), width: s(k.w, kanvas.width), height: s(k.h, kanvas.height) }); }
  const jari = new Map(); let pegang = null;
  const titik = (e) => { const r = kanvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, renggang = () => { const [a, b] = [...jari.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  tonton.addEventListener('pointerdown', (e) => {
    if (e.button) return; main.berhenti(); if (cobaan) return; const p = titik(e); jari.set(e.pointerId, p); try { tonton.setPointerCapture(e.pointerId); } catch {}
    if (jari.size === 2 && pegang?.x) { pegang.cubit = renggang(); pegang.besar = pegang.x.besar; return; }
    // Di kotak yang kecil, titik putihnya menutupi tengah kotak: yang lebih dekat ke tengah berarti memindahkan.
    const r = bingkai.getBoundingClientRect(), ujung = e.target.closest('.ujungku') && Math.hypot(e.clientX - r.right, e.clientY - r.bottom) < Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), X = p[0] * kanvas.width, Y = p[1] * kanvas.height, kena = (j) => [...E[j]].reverse().find((x) => { if (!terlihat(x)) return false; const k = kotaknya(j, x); return X > k.x - 12 && X < k.x + k.w + 12 && Y > k.y - 12 && Y < k.y + k.h + 12; });
    let j = pil?.j, x = null; if (ujung) x = itemOf(E, j, pil.id); else for (const q of ['teks', 'atas']) { x = kena(q); if (x) { j = q; break; } } const baru = x && pil?.id !== x.id; if (baru) pilih(j, x.id, '');
    if (!x && pil?.j === 'utama') { x = itemOf(E, 'utama', pil.id); if (klipDi(E, main.t)?.k !== x) x = null; } pegang = { j, x, p, ujung: !!ujung, ax: x?.x, ay: x?.y, besar: x?.besar, geser: false, baru };
  });
  tonton.addEventListener('pointermove', (e) => {
    if (!jari.has(e.pointerId)) return; const p = titik(e); jari.set(e.pointerId, p); const g = pegang, x = g?.x; if (!x) return;
    if (jari.size === 2 && g.cubit) { x.besar = jepit(g.besar * renggang() / g.cubit, g.j === 'atas' ? 0.1 : 0.5, g.j === 'utama' ? 4 : 2.5); g.geser = true; langsung(); return; }
    const dx = p[0] - g.p[0], dy = p[1] - g.p[1]; if (!g.geser && Math.hypot(dx, dy) < 0.012) return; g.geser = true;
    if (g.ujung) { const w = kanvas.width, h = kanvas.height, jauh = (q) => Math.hypot((q[0] - x.x) * w, (q[1] - x.y) * h); x.besar = jepit(g.besar * jauh(p) / Math.max(8, jauh(g.p)), g.j === 'atas' ? 0.1 : 0.5, g.j === 'atas' ? 1.2 : 2.5); } else {
      const tengah = g.j === 'utama' ? 0 : 0.5, batas = g.j === 'utama' ? [-0.8, 0.8] : [0.02, 0.98], tempel = (v) => (Math.abs(v - tengah) < 0.018 ? tengah : v); x.x = jepit(tempel(g.ax + dx), ...batas); x.y = jepit(tempel(g.ay + dy), ...batas); pandu[0].hidden = x.x !== tengah; pandu[1].hidden = x.y !== tengah;
    }
    langsung();
  });
  const lepas = (e) => { if (!jari.delete(e.pointerId)) return; pandu.forEach((x) => { x.hidden = true; }); if (jari.size) { if (pegang) pegang.cubit = 0; return; } const g = pegang; pegang = null; if (!g) return; if (g.geser) { catat(); segarkan(true); } else if (!g.x) { const k = klipDi(E, main.t); if (pil) pilih('', ''); else if (k) pilih('utama', k.k.id); } else if (!g.baru && g.j === 'teks' && !g.ujung) pilih('teks', g.x.id, 'tulis'); };
  tonton.addEventListener('pointerup', lepas); tonton.addEventListener('pointercancel', lepas);

  // ---------- Jadi MP4 ----------
  const simpanT = tombol('Simpan video', simpanVideo, 'utama', { id: 'ek-simpan' }); let urlJadi = '';
  async function simpanVideo() {
    main.istirahat(); ctl = new AbortController(); kerja = 'mp4'; const ctlIni = ctl, angkaT = el('b', {}, '0%'), batang = el('progress', { max: 100, value: 0, 'aria-label': 'Kemajuan' }), isi = el('div'), d = el('dialog', { class: 'hasilku', 'aria-labelledby': 'ek-judul', oncancel: (e) => { if (kerja === 'mp4') e.preventDefault(); }, onclose: () => { ctlIni.abort(); d.remove(); if (urlJadi) { URL.revokeObjectURL(urlJadi); urlJadi = ''; } } }, el('h2', { id: 'ek-judul' }, 'Membuat videomu'), isi), nama = `${namaEdit(E).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'editan'}.mp4`;
    isi.replaceChildren(el('div', { class: 'majuku' }, batang, angkaT), el('p', {}, `Dibuat di perangkat ini. Biarkan ${diApk ? 'Jadiin' : 'halaman ini'} terbuka sampai selesai.`), el('div', { class: 'aksi' }, tombol('Hentikan', () => ctlIni.abort()))); layar.append(d); d.showModal();
    try {
      const h = await buatEdit(E, { signal: ctlIni.signal, kabar: (n) => { angkaT.textContent = `${n}%`; batang.value = n; } }); kerja = null; if (!d.isConnected) return;
      const info = el('p', { role: 'status' }, `${jam(h.detik + 0.02)}, ${h.w} x ${h.h}, ${angka(h.blob.size / 1e6)} MB.`), file = new File([h.blob], nama, { type: 'video/mp4' }); let tombolnya;
      if (diApk) { const keGaleri = async () => { info.textContent = 'Menyimpan ke galeri.'; try { const uri = await simpanKeHp(h.blob, nama); info.textContent = 'Sudah ada di galeri, album Jadiin.'; baris.replaceChildren(tombol('Bagikan', () => bagikan(uri, 'video/mp4'), 'utama'), tombol('Tutup', () => d.close())); } catch { info.textContent = 'Belum masuk galeri. Kosongkan sedikit penyimpanan HP, lalu coba lagi.'; baris.replaceChildren(tombol('Simpan ke galeri', keGaleri, 'utama'), tombol('Tutup', () => d.close())); } }, baris = el('div', { class: 'aksi' }); tombolnya = baris; setTimeout(keGaleri); }
      urlJadi = URL.createObjectURL(h.blob); tombolnya ||= el('div', { class: 'aksi' }, el('a', { class: 'utama', href: urlJadi, download: nama }, 'Simpan ke perangkat'), navigator.canShare?.({ files: [file] }) ? tombol('Bagikan', () => navigator.share({ files: [file] }).catch(() => {})) : null, tombol('Tutup', () => d.close()));
      d.querySelector('h2').textContent = 'Videomu jadi'; isi.replaceChildren(el('video', { src: urlJadi, controls: true, playsinline: true, class: E.bentuk ? 'datar' : '' }), info, tombolnya);
    } catch (x) { kerja = null; if (x.kind === 'stop') { if (d.open) d.close(); } else { d.querySelector('h2').textContent = 'Belum berhasil'; isi.replaceChildren(el('p', { class: 'salah' }, pesanGalat(x)), el('div', { class: 'aksi' }, tombol('Tutup', () => d.close(), 'utama'))); } }
    if (aktif) segarkan();
  }

  // ---------- Menyusun layar ----------
  const nama = el('input', { id: 'ek-nama', 'aria-label': 'Nama editan', maxlength: 60, value: E.nama, placeholder: 'Beri nama', autocomplete: 'off', onchange: () => { E.nama = nama.value.trim(); catat(); document.title = `${namaEdit(E)} - Jadiin`; } });
  const langkah = (n) => ke(jepit(Math.round(main.t * FPS + n) / FPS, 0, lamaEdit(E))), akar = el('section', { class: 'editku' });
  const kepala = el('header', {}), gambarKepala = () => kepala.replaceChildren(...(cobaan ? [tombolTanda('keluar', 'Tutup pratinjau rancangan', () => coba(null)), el('p', { class: 'judulcoba' }, 'Rancangan', el('small', {}, 'Belum dipakai')), tombol('Pakai ini', () => chat.pakai(), 'utama')] : [el('a', { class: 'ikonku', href: '#/edit', 'aria-label': 'Keluar dari editor' }, tanda('keluar')), nama, simpanT]));
  function bangun() {
    if (cobaan) coba(null); akar.classList.toggle('lebar', LEBAR.matches); if (lembar === 'produser') tab = lembar; lembar = !LEBAR.matches && tab === 'produser' ? 'produser' : ''; gambarKepala();
    const kendali = el('div', { class: 'kendaliku' }, waktu, el('div', {}, tombolTanda('mundur', 'Mundur satu frame', () => langkah(-1)), putar, tombolTanda('maju', 'Maju satu frame', () => langkah(1))), el('div', {}, batal, ulang, LEBAR.matches ? [tombolTanda('kecil', 'Perkecil garis waktu', () => garis.perbesar(0.6)), tombolTanda('besar', 'Perbesar garis waktu', () => garis.perbesar(1.7)), tombolTanda('pas', 'Lihat semua', () => garis.pas())] : null));
    akar.replaceChildren(...[kepala, LEBAR.matches ? kiri : null, el('div', { class: 'tengahku' }, tonton, kabar, kendali), LEBAR.matches ? kanan : null, garis.akar, LEBAR.matches ? null : deret, LEBAR.matches ? null : lembarnya].filter(Boolean)); gambarPanel(); requestAnimationFrame(() => { if (!aktif) return; pasKanvas(); segarkan(); if (LEBAR.matches) garis.pas(); });
  }
  const amat = new ResizeObserver(pasKanvas); amat.observe(tonton); LEBAR.addEventListener('change', bangun);
  const tekan = (e) => {
    if (cobaan && ![' ', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) return; if (cobaan && e.key === 'Escape') { coba(null); return; } if (e.target.closest?.('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select,dialog') || e.altKey) return; const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), aksi = (kode) => pil && sifat().find(([x]) => x === kode)?.[4]?.();
    if (c && k === 'z') (e.shiftKey ? ulang : batal).click(); else if (c && k === 'y') ulang.click(); else if (c) return; else if (k === ' ') { if (e.target.closest?.('button,a,summary')) return; putar.click(); } else if (k === 'arrowleft' || k === 'arrowright') { if (e.target.type === 'range' || e.target.type === 'radio') return; langkah((k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? FPS : 1)); } else if (k === 's') { const x = pil && itemOf(E, pil.j, pil.id), p = klipDi(E, main.t); if (p && (!x || pil.j !== 'utama' && !terlihat({ ...x, lama: lamaItem(E, pil.j, x) }))) pil = { j: 'utama', id: p.k.id }; aksi('belah'); } else if (k === 'delete' || k === 'backspace') { if (!pil) return; aksi('buang'); } else return; e.preventDefault();
  };
  document.addEventListener('keydown', tekan);
  hidup = () => { aktif = false; if (cobaan) { cobaan = null; pasangIsi(kini); } chat.tutup(); ctl?.abort(); if (perekam) { perekam = null; selesaiRekam().catch(() => {}); } clearTimeout(sesudah); clearTimeout(lama); document.removeEventListener('keydown', tekan); LEBAR.removeEventListener('change', bangun); amat.disconnect(); garis.tutup(); main.tutup(); layar.querySelectorAll('dialog.hasilku[open]').forEach((d) => { kerja = null; d.close(); }); };
  document.title = `${namaEdit(E)} - Jadiin`; layar.replaceChildren(akar); ukuran(); bangun(); tombolRiwayat(); tulisWaktu(0); const mau = ambilTitipan(E.id); if (mau) { tab = 'produser'; if (!LEBAR.matches) lembar = 'produser'; gambarPanel(); }
  main.muat().then(() => { if (!aktif) return; segarkan(); if (mau?.q) chat.kirim(mau.q); }); if (titip) { beri(titip, true); titip = ''; }
}
