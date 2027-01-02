// Tampilan pilihan gerakan dan video per adegan. Aturannya di js/gerak.js, pembuatnya di js/video.js.
import { simpan, tim, simpanTim } from './simpan.js';
import { GERAK, modeGerak, aturGerak, jadiVideo, tandai, adeganVideo, perluRencana, adaRencana, lamaVideo, perintahVideo, ukurVideo, caraVideo, bagianBicara, bibirBasi, potret } from './gerak.js';
import { buatKlip, tontonKlip, hargaKlip, adaTugas } from './video.js';
import { tersambung, uang } from './provider.js';
import { pengganti } from './tim.js';
import { susunGerak } from './penulis.js';
import { periksaVideo, videoDilihat, bisaLihat } from './pemeriksa.js';
import { simpanBerkas, simpanFoto, hapusFoto, gambarFoto, unduhFoto } from './foto.js';
import { salin as salinTeks } from './perangkat.js';
import { el, tombol, tanyaDulu, lipat } from './ui.js';
import { prewed, nyata, aksi } from './zaman.js';
import { datar } from './bentuk.js';
import { album } from './momen.js';
import { punyaKamera } from './kamera.js';
import { pilihKameraKlip, kameraBeda } from './kartukamera.js';

let app = null; // { jalankan, gambarUlang, galat }
export const pasangKlip = (x) => { app = x; };
const gagal = (message) => Object.assign(new Error(message), { kind: 'simpan' });

export function pilihGerak(p, e, k) {
  if (nyata(p)) return null; // Film realistis: semuanya video
  const kini = modeGerak(p, e), pw = prewed(e);
  return el('fieldset', { class: 'pilihgerak', disabled: !!k }, el('legend', {}, 'Gerakan'),
    el('div', { class: 'segmen' }, GERAK.filter(([v]) => !pw || v !== 'video').map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'gerak', value: v, checked: v === kini, onchange: () => { aturGerak(p, e, v); simpan(p, e); app.gambarUlang(); document.querySelector('.pilihgerak :checked')?.focus({ preventScroll: true }); } }), el('span', {}, n)))),
    el('p', {}, pw && kini === 'semi' ? 'Pertemuan dan pernikahannya jadi video sungguhan, sisanya gambar bergerak. Harganya tampil dulu sebelum dibuat, atau buat sendiri di Google Flow.' : GERAK.find(([v]) => v === kini)[2]));
}
export const susun = (p, e) => app.jalankan(p, e, 'naskah', 'Penulis menyusun gerakan tiap adegan', (o) => susunGerak(p, e, o), new Set(['g']), 'penulis');
// Di tahap Gambar: menandai adegan mana yang jadi video.
export function tandaVideo(p, e, a, k) {
  const m = modeGerak(p, e), ya = jadiVideo(p, e, a);
  if (m === 'gambar' || k || a.rekam) return null;
  return el('div', { class: 'tandavideo' },
    m === 'semi' ? el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: ya, onchange: (x) => { tandai(p, e, a, x.target.checked); simpan(p, e); app.gambarUlang(); document.querySelector('.tandavideo input')?.focus({ preventScroll: true }); } }), el('span', {}), 'Jadikan video') : null,
    ya && a.foto && !a.awal && !a.video && !a.babak ? el('p', { class: 'k1' }, 'Gambar ini belum dibuat untuk video. Gambar ulang supaya dimulai dari momen sebelum aksinya.') : null);
}

function masukkan(p, e, a) {
  const f = el('input', { type: 'file', accept: 'video/*' });
  f.onchange = async () => {
    const blob = f.files[0];
    if (!blob) return;
    app.galat.delete(e.id);
    try {
      const { detik } = await ukurVideo(blob), lama = a.video, id = await simpanBerkas(blob), dulu = e.videoOk;
      a.video = { id, detik, foto: a.foto }; e.videoOk = 0;
      if (!simpan(p, e)) { a.video = lama; e.videoOk = dulu; hapusFoto([id]); throw gagal('Penyimpanan perangkat penuh, jadi videonya belum tersimpan.'); }
      hapusFoto([lama?.id]);
      if (await bisaLihat()) { cek(p, e, a); return; }
    } catch (x) { if (!x.kind) console.warn(x); app.galat.set(e.id, { teks: x.kind ? x.message : 'Videonya gagal dimasukkan. Coba lagi.' }); }
    app.gambarUlang();
  };
  f.click();
}
// Rekaman milik pengguna sendiri: pasangannya di Prewedding, atau video apa saja di Cerita, Ucapan, dan Iklan. Tidak pernah dikirim ke AI mana pun: tidak digambar ulang, tidak digerakkan, dan tidak diperiksa.
export function rekaman(p, e, a) {
  const f = el('input', { type: 'file', accept: 'video/*' });
  f.onchange = async () => {
    const blob = f.files[0];
    if (!blob) return;
    app.galat.delete(e.id);
    const baru = [];
    try {
      // Awal dan akhir rekaman biasanya masih goyang, jadi dimulai sedikit ke dalam. Bisa digeser di "Atur potongan".
      const { detik } = await ukurVideo(blob), mulai = Math.round(Math.min(1.5, Math.max(0, (detik - (a.babak ? a.detik : lamaVideo(a).perlu)) / 2)) * 10) / 10, gambar = await potret(blob, mulai + 0.1);
      baru.push(await simpanFoto(gambar)); baru.push(await simpanBerkas(blob));
      const utuh = structuredClone(a), lama = { foto: a.foto, video: a.video }, dulu = e.videoOk, isi = album(e) && e.momen ? e.momen.foto.find((f) => f.id === a.foto) : null, asalIsi = isi && { ...isi };
      a.foto = baru[0]; a.video = { id: baru[1], detik, foto: baru[0], mulai, ...(!a.babak && { bunyi: a.video?.bunyi ?? album(e) }) }; e.videoOk = 0;
      if (!a.babak) { a.rekam = true; for (const k of ['awal', 'cara', 'lihat', 'tilik', 'biar', 'sinar']) delete a[k]; } // yang melekat ke gambar AI sebelumnya
      if (isi) Object.assign(isi, { id: baru[0], video: { id: baru[1], detik, mulai, bunyi: a.video.bunyi } });
      if (!simpan(p, e)) { for (const k of Object.keys(a)) delete a[k]; Object.assign(a, utuh); if (isi) { delete isi.video; Object.assign(isi, asalIsi); } e.videoOk = dulu; throw gagal('Penyimpanan perangkat penuh, jadi rekamannya belum tersimpan.'); }
      hapusFoto([lama.foto, lama.video?.id]);
    } catch (x) { hapusFoto(baru); if (!x.kind) console.warn(x); app.galat.set(e.id, { teks: x.kind ? x.message : 'Rekamannya gagal dimasukkan. Coba lagi.' }); }
    app.gambarUlang();
  };
  f.click();
}
export const tombolRekam = (p, e, a, kelas = 'biasa', teks = a.video ? 'Ganti rekaman' : 'Masukkan rekaman') => tombol(teks, () => rekaman(p, e, a), kelas);
// "Pakai videoku": adegan apa pun di luar Prewedding dan Review bisa diisi video pengguna. Yang sedang dipesan ke AI diselesaikan dulu, karena sudah dibayar.
export const tombolMilik = (p, e, a) => (adaTugas(a) ? null : tombol('Pakai videoku', () => (a.video ? tanyaDulu('Ganti video adegan ini dengan videomu sendiri? Video yang sekarang dihapus.', 'Pilih videoku', () => rekaman(p, e, a)) : rekaman(p, e, a)), 'biasa'));
export const tombolLepas = (p, e, a) => tombol('Kembali digambar', () => tanyaDulu('Lepas videomu dari adegan ini? Adegannya perlu digambar lagi. Video aslimu di galeri tidak ikut terhapus.', 'Lepas', () => { hapusFoto([a.foto, a.video?.id]); delete a.rekam; delete a.foto; delete a.video; e.gambarOk = false; e.videoOk = 0; simpan(p, e); app.gambarUlang(); }), 'tautan');
const cek = (p, e, a) => app.jalankan(p, e, 'lup', `Pemeriksa menonton video adegan ${e.cerita.adegan.indexOf(a) + 1}`, (o) => periksaVideo(p, e, a, o), new Set(['p']), 'pemeriksa');
// Memotong awal yang kosong dan pinggir yang salah, tanpa app lain. film = { lompat(i), putar(i), berubah() } dari pratinjau.
function aturKlip(p, e, a, i, film) {
  const v = a.video, akhir = Math.max(0, Math.floor((v.detik - 2) * 10) / 10), jam = (x) => `${Number(x).toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik`, persen = (x) => `${Math.round(x * 100)}%`;
  let t;
  const ubah = (o) => { Object.assign(v, o); e.videoOk = 0; film.lompat(i); clearTimeout(t); t = setTimeout(() => simpan(p, e), 300); };
  const geser = (nama, isi, min, max, step, nilai, tulis, f) => { const id = `${nama}-${i}`, n = el('output', { for: id }, tulis(nilai)), s = el('input', { id, type: 'range', min, max, step, value: nilai, 'aria-valuetext': tulis(nilai), oninput: () => { n.textContent = tulis(s.value); s.setAttribute('aria-valuetext', tulis(s.value)); f(Number(s.value)); }, onchange: () => { simpan(p, e); film.berubah(); } }); return el('div', { class: 'geser' }, el('label', { for: id }, isi), n, s); };
  const potong = el('div', { class: 'potong', hidden: (v.besar || 1) <= 1 }, el('p', { id: `ptg-${i}` }, 'Yang dibuang'), el('div', { class: 'segmen', role: 'group', 'aria-labelledby': `ptg-${i}` }, [['rata', 'Semua sisi'], ['bawah', 'Bawah'], ['atas', 'Atas']].map(([x, n]) => el('label', {}, el('input', { type: 'radio', name: `potong-${i}`, checked: (v.potong || 'rata') === x, onchange: () => { ubah({ potong: x }); simpan(p, e); film.berubah(); } }), el('span', {}, n)))));
  return el('details', { class: 'aturklip', open: terbuka.has(v.id), ontoggle: (x) => { if (x.target.open) terbuka.add(v.id); else terbuka.delete(v.id); } }, el('summary', {}, 'Atur potongan'),
    v.di !== undefined ? null : geser('mulai', 'Mulai dari detik', 0, akhir, 0.1, Math.min(akhir, v.mulai || 0), jam, (x) => ubah({ mulai: x })),
    geser('besar', 'Perbesar', 1, 1.5, 0.01, v.besar || 1, persen, (x) => { ubah({ besar: x }); potong.hidden = x <= 1; }), potong,
    el('div', { class: 'aksi' }, tombol('Putar adegan ini', () => film.putar(i))));
}
const terbuka = new Set(); // pengaturan potongan yang sedang dibuka

// ---------- Video AI ----------
export const videoAi = () => { const v = tim().pilih.video; return v.prov === 'openrouter' && tersambung(v.prov); };
const uangKira = (n) => `±${uang(n)}`;
// Beberapa adegan dikerjakan bersamaan. Satu yang gagal tidak menghentikan yang lain, kecuali masalahnya sama untuk semua (saldo, kunci).
export const jadikan = (p, e, l) => app.jalankan(p, e, 'klaper', l.length > 1 ? `Videografer membuat ${l.length} video adegan. Biasanya ${l.length > 4 ? '3 sampai 8' : '1 sampai 3'} menit` : `Videografer membuat video adegan ${e.cerita.adegan.indexOf(l[0]) + 1}. Biasanya 1 sampai 2 menit`, async (o) => {
  const antre = [...l], salah = [], baru = [];
  let jadi = 0, henti = false;
  const pekerja = async () => {
    while (antre.length && !henti && !o.signal.aborted) {
      const a = antre.shift(), n = e.cerita.adegan.indexOf(a) + 1;
      try { await buatKlip(p, e, a, { ...o, kabar: (t) => o.kabar(l.length > 1 ? `Adegan ${n}: ${t}` : t) }); jadi++; if (a.video.di === undefined) baru.push(a); if (l.length > 1) o.kabar(`Videografer membuat video, ${jadi} dari ${l.length} jadi`); } catch (x) { salah.push(x); henti ||= ['saldo', 'key', 'model', 'simpan', 'stop'].includes(x.kind); }
    }
  };
  await Promise.all([pekerja(), pekerja(), pekerja()]);
  if (!o.signal.aborted) await tontonKlip(p, e, baru, o);
  if (salah.length) { const x = salah.find((y) => y.kind !== 'stop') || salah[0]; throw Object.assign(new Error(l.length > 1 ? `${jadi} dari ${l.length} video jadi. ${x.message}` : x.message), { kind: x.kind || 'rusak' }); }
}, new Set(['k']), 'video');
// Tombol berbayar: harganya dihitung dulu, dan sebelum ada harganya tombolnya tidak bisa diketuk.
export function tombolHarga(p, e, l, teks, kelas, tanya = '') {
  const t = tombol(teks, () => (tanya ? tanyaDulu(`${tanya} Biayanya ${t.dataset.harga}.`, 'Buat ulang', () => jadikan(p, e, l)) : jadikan(p, e, l)), kelas, { disabled: true });
  Promise.all(l.map((a) => (adaTugas(a) ? { biaya: 0 } : hargaKlip(e, a)))).then((h) => {
    if (h.some((x) => x.biaya === null)) { t.textContent = 'Harganya belum bisa dipastikan'; return; }
    t.dataset.harga = uangKira(h.reduce((n, x) => n + x.biaya, 0)); t.textContent = `${teks} (${t.dataset.harga})`; t.disabled = false;
  }).catch((x) => { t.textContent = x.kind === 'model' ? 'Model videonya tidak tersedia' : 'Harganya gagal dibaca'; });
  return t;
}
function pilihCara(p, e, a, i) {
  const b = bagianBicara(a), kini = caraVideo(a);
  if (!b) return null;
  return el('div', { class: 'segmen', role: 'group', 'aria-label': `Jenis video adegan ${i + 1}` }, [['aksi', 'Aksi'], ['bicara', `${b.siapa} bicara`]].map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: `cara-${i}`, value: v, checked: kini === v, onchange: () => { if (v === 'bicara') a.cara = v; else delete a.cara; simpan(p, e); app.gambarUlang(); document.querySelector(`[name=cara-${i}]:checked`)?.focus({ preventScroll: true }); } }), el('span', {}, n))));
}
// Tim belum punya video AI: ditawari sekali di atas daftar, dengan harganya.
export function tawaranAi(ulang = app.gambarUlang) {
  const kotak = el('div', { class: 'tawar', hidden: true });
  if (videoAi() || !tersambung('openrouter')) return null;
  pengganti('video').then((m) => {
    if (!m) return;
    kotak.append(el('p', {}, `Videonya juga bisa dibuat AI langsung di sini dengan ${m.nama}, ${m.harga}. Harga tiap adegan tampil dulu sebelum dibuat.`), tombol(`Pakai ${m.nama}`, () => { m.pasang(); ulang(); }));
    kotak.hidden = false;
  }).catch(() => {});
  return kotak;
}

function satuRekaman(p, e, a, film) {
  const i = e.cerita.adegan.indexOf(a);
  return el('article', {}, el('figure', {}, a.foto ? gambarFoto(a.foto) : null), el('div', { class: 'ketklip' }, el('h3', {}, `Adegan ${i + 1}, ${a.babak ? 'rekaman kalian' : 'videomu sendiri'}`), el('p', {}, a.video ? `${a.babak ? 'Rekaman' : 'Videonya'} ${Math.round(a.video.detik)} detik, dipakai ${(a.aksi || !a.babak ? lamaVideo(a).perlu : a.detik).toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik` : 'Belum ada rekamannya'),
      a.babak || !a.video ? null : el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: !!a.video.bunyi, onchange: (x) => { a.video.bunyi = x.target.checked; e.videoOk = 0; simpan(p, e); app.gambarUlang(); } }), el('span', {}), 'Suara aslinya ikut terdengar')),
    el('div', { class: 'aksi' }, tombolRekam(p, e, a, 'biasa', a.babak ? undefined : 'Ganti videoku'), a.video ? aturKlip(p, e, a, i, film) : null));
}
function satu(p, e, a, film) {
  if (a.rekam) return satuRekaman(p, e, a, film);
  const i = e.cerita.adegan.indexOf(a), ai = videoAi(), pesanan = ai && adaTugas(a), bicara = a.video?.di !== undefined, { pilih } = lamaVideo(a), pesan = el('p', { role: 'status' });
  const salin = async () => { try { await salinTeks(perintahVideo(p, e, a)); pesan.textContent = `Perintah adegan ${i + 1} tersalin.`; } catch { pesan.textContent = 'Belum bisa disalin.'; } };
  // Potongannya diubah = hasil pemeriksaan lama tidak berlaku lagi.
  const hasil = el('div', { class: 'hasilcek' }), cekLagi = tombol('Periksa video', () => cek(p, e, a), 'tautan');
  const tulisHasil = () => { const sudah = a.video && videoDilihat(a), l = sudah ? a.video.lihat.masalah : []; cekLagi.hidden = !!sudah || bicara; hasil.replaceChildren(...(l.length ? [el('ul', { class: 'temuan' }, l.map((x) => el('li', {}, x)))] : sudah ? [el('p', {}, 'Pemeriksa tidak menemukan yang janggal.')] : [])); };
  tulisHasil();
  const atur = a.video && aturKlip(p, e, a, i, { ...film, berubah: () => { tulisHasil(); film.berubah(); } });
  const gambar = (kelas) => tombol('Simpan gambar', () => unduhFoto(a.foto, `${e.cerita.judul} ${i + 1}`), kelas), perintah = (kelas) => tombol('Salin perintah', salin, kelas), berkas = (kelas) => tombol(a.video ? 'Ganti video' : 'Masukkan video', () => masukkan(p, e, a), kelas);
  const keadaan = pesanan ? 'Videonya sudah dipesan. Ambil hasilnya, tanpa biaya tambahan.' : a.video ? `${bicara ? 'Video bicara' : 'Video'}, ${Math.round(a.video.detik)} detik` : ai ? 'Belum ada videonya' : `Butuh video ${pilih} detik`;
  return el('article', {}, el('figure', {}, gambarFoto(a.foto)),
    el('div', { class: 'ketklip' }, el('h3', {}, `Adegan ${i + 1}`), el('p', {}, keadaan),
      a.video && !bicara ? hasil : null,
      a.video && a.video.foto !== a.foto ? el('p', { class: 'k1' }, 'Gambarnya sudah diganti sejak video ini dibuat.') : null,
      bibirBasi(a) ? el('p', { class: 'k1' }, 'Suaranya sudah diganti, jadi bibirnya tidak pas lagi. Untuk sementara adegan ini memakai gambar bergerak.') : null,
      a.video && kameraBeda(p, e, i) ? el('p', { class: 'k1' }, `Gerak kameranya sudah diganti jadi "${kameraBeda(p, e, i)}". Buat ulang videonya supaya ikut.`) : null,
      ai && !pesanan && (!a.video || bibirBasi(a)) ? pilihCara(p, e, a, i) : null, !pesanan && !a.video && punyaKamera(p, e) && caraVideo(a) === 'aksi' ? pilihKameraKlip(p, e, i, app.gambarUlang) : null, pesan),
      el('div', { class: 'aksi' }, pesanan ? tombol('Ambil videonya', () => jadikan(p, e, [a])) : ai && (!a.video || bibirBasi(a)) ? tombolHarga(p, e, [a], 'Jadikan video', 'biasa') : null, ai && !a.video ? null : [a.video ? null : [gambar(), perintah()], a.video && !pesanan ? null : berkas()],
      atur,
      a.video || ai ? lipat('Lainnya', `klip${e.id}${i}`, el('div', { class: 'kecil' }, a.video && !pesanan ? berkas('tautan') : null, a.video ? cekLagi : null, perintah('tautan'), gambar('tautan'), ai && !a.video ? berkas('tautan') : null, ai && a.video && !pesanan && !bibirBasi(a) ? tombolHarga(p, e, [a], 'Buat ulang', 'tautan', `Buat ulang video adegan ${i + 1}? Video yang sekarang diganti.`) : null, a.video ? tombol('Hapus video', () => tanyaDulu(`Hapus video adegan ${i + 1}? Adegannya kembali memakai gambar bergerak.`, 'Hapus', () => { const id = a.video.id; delete a.video; e.videoOk = 0; simpan(p, e); hapusFoto([id]); app.gambarUlang(); }), 'tautan') : null)) : null));
}
// Langkah berikutnya di tahap Video, sebelum semuanya digabung. null = tidak ada yang perlu dibuat dulu.
export function langkahKlip(p, e) {
  if (modeGerak(p, e) === 'gambar') return null;
  if (perluRencana(p, e)) return { teks: 'Penulis menyusun dulu gerakan adegan yang jadi video. Boleh dilewati.', tombol: tombol('Susun gerakan', () => susun(p, e), 'utama') };
  if (!videoAi()) return null;
  const l = adeganVideo(p, e), pesan = l.filter(adaTugas), belum = l.filter((a) => !a.rekam && (!a.video || bibirBasi(a)));
  if (pesan.length) return { teks: 'Ada video yang sudah dipesan. Mengambilnya tidak menambah biaya.', tombol: tombol(`Ambil ${pesan.length} video`, () => jadikan(p, e, pesan), 'utama') };
  if (!belum.length) return null;
  return { teks: `${belum.length} adegan bisa jadi video sungguhan. Kalau dilewati, adegannya tetap bergerak halus.`, tombol: tombolHarga(p, e, belum, belum.length > 1 ? `Jadikan ${belum.length} video` : `Jadikan video adegan ${e.cerita.adegan.indexOf(belum[0]) + 1}`, 'utama') };
}
// Di tahap Video.
export function daftarVideo(p, e, k, film) {
  const l = adeganVideo(p, e), belum = l.filter((a) => !a.video || bibirBasi(a)), ada = l.length - belum.length, ai = videoAi();
  if (k) return null;
  if (modeGerak(p, e) === 'gambar') return l.length ? el('div', { class: 'klipku' }, el('h2', {}, l.length > 1 ? `${l.length} adegan memakai videomu` : 'Satu adegan memakai videomu'), l.map((a) => satu(p, e, a, film))) : null; // adegan lainnya gambar bergerak
  if (perluRencana(p, e)) return el('div', { class: 'klipku' }, el('h2', {}, 'Siapkan adegan videonya'), el('p', {}, 'Penulis menyusun gerakan yang pas dengan narasinya untuk tiap adegan video.'));
  if (!l.length) return el('div', { class: 'klipku' }, el('p', {}, 'Belum ada adegan yang ditandai jadi video. Tandai di tahap Gambar.'));
  const cara = !belum.length ? null : ai ? el('p', {}, 'Dibuat AI dari gambar yang sudah kamu setujui, memakai saldo OpenRouter. Biarkan halaman ini terbuka.')
    : [tawaranAi(), el('ol', {}, el('li', {}, 'Simpan gambarnya dan salin perintahnya.'), el('li', {}, 'Buka ', el('a', { href: 'https://labs.google/fx/tools/flow', target: '_blank', rel: 'noopener' }, 'Google Flow'), ', jadikan gambar itu bingkai awal, lalu tempel perintahnya. ', datar(p) ? 'Pilih mendatar (16:9).' : 'Pilih tegak (9:16).'), el('li', {}, 'Unduh hasilnya, lalu masukkan ke sini.')),
      el('p', {}, `${aksi(e) ? 'Bunyi videonya ikut dipakai pelan di bawah narator.' : 'Suara bawaan videonya dimatikan.'} Adegan yang belum ada videonya tetap memakai gambar bergerak.`)];
  return el('div', { class: 'klipku' }, el('h2', {}, !belum.length ? 'Semua video adegan sudah masuk' : `${ada} dari ${l.length} video adegan sudah masuk`), cara,
    ai && tim().bibirRingan && belum.some((a) => caraVideo(a) === 'bicara') ? el('p', {}, 'Adegan bicara memakai HeyGen Video, karena saldo yang ditahan lebih kecil. ', tombol('Kembali ke Avatar 6 Turbo', () => { const t = tim(); delete t.bibirRingan; simpanTim(t); app.gambarUlang(); }, 'tautan')) : null,
    l.map((a) => satu(p, e, a, film)));
}
