// Panduan: menyambungkan AI, gratis atau berbayar, memilih paket atau model sendiri, dan cara memakai app.
import { tim, simpanTim } from './simpan.js';
import { TUGAS, PROV, uang, tersambung, akun, daftar } from './provider.js';
import { beriKabar, bukaTugas, kerjakan, pesan, sambungan, statusProv, pilihPaket, pasangPaket, susunPraktis, intipPaket, pakaiLayar, kembalikanFokus } from './tim.js';
import { HADIAH } from './gratis.js';
import { TUTORIAL, layarTutorial, pilihTutorial } from './tutorial.js';
import { diApk, tempat as wadah, rilisTerbaru, versiIni, APK } from './perangkat.js';
import { caraPasang } from './pasang.js';
import { el, alat, tombol } from './ui.js';

const JALUR = { gratis: ['Gratis', '$0. Gambarnya otomatis atau kamu buat sendiri'], praktis: ['Praktis', 'Isi saldo sekali, semuanya otomatis'], api: ['API sendiri', 'Google, OpenAI, Claude, atau lainnya'], model: ['Pilih model', 'Kamu tentukan AI untuk tiap tugas'] };
const luar = (url, teks, kelas) => el('a', { href: url, target: '_blank', rel: 'noopener', class: kelas }, teks);

// ---------- Langkah ----------
let tempat = 0, prov = 'google', cek = null, waktu = 0; // tempat = langkah yang terakhir diketuk; kabarnya muncul di sana
function langkah(l) {
  return el('ol', { class: 'langkah' }, l.filter(Boolean).map(([judul, beres, ...isi], i) => {
    const li = el('li', { class: beres ? 'beres' : undefined }, el('b', { class: 'no', 'aria-hidden': 'true' }, String(i + 1)), el('div', {}, el('h3', {}, judul, beres ? el('span', { class: 'k0' }, ' Sudah') : null), isi, tempat === i + 1 ? pesan() : null));
    for (const x of ['click', 'keydown']) li.addEventListener(x, () => { tempat = i + 1; }, true);
    return li;
  }));
}
const p = (...isi) => el('p', {}, isi);
// Saldo dan jatah gratis dari OpenRouter, paling sering tiap setengah menit.
function isiAkun(e, tulis) {
  if (!tersambung('openrouter')) return e;
  if (!cek || Date.now() - waktu > 30000) { cek = akun(); waktu = Date.now(); cek.catch(() => { cek = null; }); }
  cek.then((a) => { const t = tulis(a); if (t) { e.replaceChildren(...[t].flat()); e.hidden = false; } }).catch(() => {});
  return e;
}
const login = (tambahan) => ['Login ke OpenRouter', tersambung('openrouter'),
  p('OpenRouter adalah satu akun untuk banyak AI. ', tambahan, ' Setelah kamu izinkan, halamannya kembali ke sini.'), tersambung('openrouter') ? null : sambungan('openrouter')];
const mulai = ['Tulis idemu', false, p('Tim langsung bekerja. Setelah itu ikuti saja tombol oranye di bawah layar sampai videonya jadi.'), el('div', { class: 'aksi' }, el('a', { class: 'utama', href: '#/' }, 'Mulai dari ide'))];

function gratis() {
  const siap = tersambung('openrouter'), pasang = tim().paket === 'gratis';
  return [langkah([
    [...login('Daftarnya tidak perlu isi saldo.'), isiAkun(el('p', { hidden: true }), (a) => (a.jatah ? `Jatah model gratis hari ini: ${a.pakai || 0} dari ${a.jatah.toLocaleString('id-ID')} permintaan sudah terpakai.` : ''))],
    ['Izinkan model gratis', false, p('Model gratis baru bisa dipakai kalau kamu mengizinkannya di pengaturan privasi OpenRouter. Gantinya, tulisanmu boleh dipakai untuk melatih AI, jadi jangan menulis hal rahasia.'),
      isiAkun(el('p', { hidden: true }), (a) => (a.tolak ? el('b', { class: 'k1' }, 'Di akunmu izinnya masih mati.') : el('b', { class: 'k0' }, 'Di akunmu sudah diizinkan.'))), el('div', { class: 'aksi' }, luar('https://openrouter.ai/settings/privacy', 'Buka pengaturan privasi', 'biasa'))],
    ['Pasang paket Gratis', pasang, p('Penulis, Pemeriksa, dan Narator terisi dengan model yang harganya nol.'), pasang ? null : tombol('Pasang paket Gratis', () => kerjakan(async () => { await pasangPaket('gratis'); beriKabar('Timmu memakai paket Gratis.'); }), 'utama', { disabled: !siap })],
    ['Pilih cara membuat gambar', false, p('Saat tokohmu siap digambar, pilih "Gambar otomatis" atau "Buat sendiri" di bawah layar.'), p('Otomatis memakai saldo gratis akun Pollinations, sekitar $0,005 per gambar. Saldonya hadiah dari tugas di halaman Quest mereka, dan sebagian akun baru bisa memakainya setelah pembelian pertama. Begitu habis, Jadiin berhenti dan kamu lanjut sendiri. Saldo berbayarmu tidak dipakai tanpa izin.'), el('div', { class: 'aksi' }, luar(HADIAH, 'Lihat hadiah Pollinations', 'biasa')), p('Kalau buat sendiri di ChatGPT atau Gemini, kamu dituntun satu gambar demi satu gambar oleh tombol di bawah layar: salin perintahnya, tempel di app itu, simpan hasilnya, lalu masukkan. Untuk adegan, lampirkan juga gambar tokohnya supaya wajahnya tetap sama.')],
    ['Tambah video kalau mau', false, p('Gambarnya sudah bergerak halus tanpa ini. Kalau mau adegan yang benar-benar bergerak, buat di Google Flow dengan kuota akun Google-mu, lalu masukkan di tahap Video.')],
    mulai,
  ]), el('p', { class: 'catatan' }, 'Kalau belum pernah membeli saldo, OpenRouter memberi 50 permintaan gratis per hari. Itu kira-kira satu sampai dua video. Kalau total pembelianmu sudah $10, jatahnya jadi 1.000 per hari. Jatah kembali penuh jam 07.00 WIB.')];
}

function praktis() {
  const cukup = el('p', { hidden: true });
  Promise.all([intipPaket('hemat'), intipPaket('bagus')]).then(([h, b]) => { cukup.textContent = `Saldo $5 cukup untuk kira-kira ${Math.floor(5 / h.total)} video Hemat, atau ${Math.floor(5 / b.total)} video Bagus.`; cukup.hidden = false; }).catch(() => {});
  return [langkah([
    login('Daftarnya gratis.'),
    ['Isi saldo di situs OpenRouter', false, p('Mulai dari $5 saja. Dengan kartu ada biaya tambahan 5,5%, paling sedikit $0,80, jadi totalnya $5,80 sebelum pajak. Biarkan isi ulang otomatis (auto top up) mati supaya pengeluaranmu tidak lebih dari itu.'), cukup,
      isiAkun(el('p', { hidden: true }), (a) => (a.saldo === null ? '' : ['Saldomu sekarang ', el('b', { class: a.saldo > 0.05 ? 'k0' : 'k1' }, uang(Math.max(0, a.saldo))), '.'])), el('div', { class: 'aksi' }, luar('https://openrouter.ai/settings/credits', 'Buka halaman saldo', 'biasa'))],
    ['Pilih paket', !!tim().paket && tim().paket !== 'gratis', p('Modelnya sudah kami tes dan pilihkan. Baru pertama kali? Mulai dari Hemat, lalu naik ke Bagus setelah kamu puas dengan ceritanya.'), pilihPaket()],
    mulai,
  ]), el('p', { class: 'catatan' }, 'Harganya perkiraan untuk video 45 detik dengan dua tokoh baru. Gambar dan video baru dibuat setelah kamu mengetuk tombolnya, dan perkiraan harganya tertulis di situ.')];
}

// Yang dikerjakan tiap provider di Jadiin, dan mana yang gratis.
const INFO = {
  google: ['Naskah, pengecekan, gambar, dan suara.', 'Naskah dan pengecekan dengan model Flash punya jatah gratis. Gambar perlu akun Google AI yang berbayar. Untuk suara, cek harganya dulu.'],
  openai: ['Naskah, pengecekan, gambar, dan suara.', 'Semuanya berbayar. Isi saldo API paling sedikit $5.'],
  claude: ['Naskah, pengecekan, dan chat Produser. Untuk gambar dan suara, pakai provider lain.', 'Berbayar. Saldo API diisi dulu di Claude Console.'],
  pollinations: ['Naskah, pengecekan, gambar, dan suara.', 'Sebagian model bisa dibayar dengan saldo Quest, hadiah dari tugas di situs mereka. Sisanya perlu isi saldo. Loginnya berlaku 30 hari.'],
  openrouter: ['Semua tugas, termasuk video AI dan gerak bibir.', 'Ada model gratis. Model lainnya memakai saldo yang kamu isi. Ini yang paling banyak kami tes.'],
};
function api() {
  const siap = tersambung(prov), x = PROV[prov], [bisa, biaya] = INFO[prov], dipakai = tim().pilih.penulis.prov === prov;
  return [el('p', {}, 'API adalah pintu supaya app ini bisa memakai AI milikmu. Langganan ChatGPT, Gemini, atau Claude tidak otomatis termasuk API, karena biayanya dihitung terpisah.'),
    langkah([
      ['Pilih provider', false, el('div', { class: 'prov' }, Object.keys(INFO).map((id) => el('button', { type: 'button', class: tersambung(id) ? 'on' : '', 'aria-pressed': String(id === prov), onclick: () => { prov = id; beriKabar(''); gambar(); } }, PROV[id].nama, el('small', {}, statusProv(id))))),
        p(el('b', {}, 'Bisa: '), bisa), p(el('b', {}, 'Biaya: '), biaya, ' ', luar(x.harga, 'Lihat harga resminya'))],
      siap ? null : x.cara === 'login' ? null : ['Buat kunci API', false, p(`Login di situs ${x.nama}, buat kunci baru (create API key), lalu salin. Kalau ada pilihan batas belanja, isi juga supaya aman.`), el('div', { class: 'aksi' }, luar(x.ambil, `Buka situs kunci ${x.nama}`, 'biasa'))],
      [siap || x.cara === 'login' ? `Sambungkan ${x.nama}` : 'Tempel kuncinya di sini', siap, p('Kunci itu seperti kata sandi. Jadiin menyimpannya hanya di perangkat ini. Jangan kirim ke siapa pun, dan jangan tulis di obrolan Produser.'), sambungan(prov)],
      ['Pakai untuk timmu', siap && dipakai, p('Pakai satu provider untuk semua yang bisa ia kerjakan, atau campur: misalnya naskah dari Google dan suara dari OpenRouter.'),
        el('div', { class: 'aksi' }, dipakai ? null : tombol(`Pakai ${x.nama} untuk semua`, () => kerjakan(async () => { if (prov === 'openrouter') await pasangPaket('gratis'); else await susunPraktis(prov); beriKabar(`Timmu sekarang memakai ${x.nama}.`); }), 'utama', { disabled: !siap }), el('a', { class: 'biasa', href: '#/panduan/model' }, 'Pilih per tugas'))],
      mulai,
    ]), el('p', { class: 'catatan' }, 'Kami baru mencoba semua tahap dengan akun OpenRouter. Gambar dan suara lewat provider lain belum dicoba dengan akun asli.')];
}

const TIPS = {
  penulis: ['Paling menentukan mutu ceritanya, dan biayanya kecil. Kalau mau membayar satu tugas saja, bayar yang ini.'],
  pemeriksa: ['Harus bisa melihat gambar. Tugasnya menangkap tokoh atau benda yang berubah di tiap adegan.'],
  pelukis: ['Dihitung per gambar, dan satu video butuh sekitar 9 gambar. Modelnya harus menerima gambar contoh supaya wajah tokohnya sama.', 'Gambar sendiri di ChatGPT atau Gemini'],
  video: ['Paling mahal karena dihitung per detik. Dua atau tiga adegan sudah cukup untuk video pendek. Saat tokoh bicara, bibirnya selalu dikerjakan HeyGen Avatar.', 'Gambar bergerak, atau Google Flow'],
  narator: ['Suara gratisnya sudah bagus di tes kami, jadi tidak perlu bayar dulu.'],
  produser: ['Menjawab chat dan mengusulkan perubahan. Tugasnya pendek, jadi model ringan sudah cukup. Bawaannya ikut Penulis.'],
};
function model() {
  const buka = (t) => { bukaTugas(t); const x = tim(); x.cara = 'sendiri'; simpanTim(x); };
  return [el('p', {}, 'Aturan gampangnya: ikuti saran kami dulu, lalu ganti satu tugas saja kalau hasilnya kurang cocok. Dengan begitu kamu tahu model mana yang berpengaruh.'),
    el('div', { class: 'perTugas' }, Object.entries(TUGAS).map(([t, x]) => {
      const nol = el('dd', {}, TIPS[t][1] ? `${TIPS[t][1]}, $0` : 'Memuat'), saran = el('dd', {}, 'Memuat'), tulis = (m) => (m ? `${m.nama}, ${m.harga}` : 'Lihat di daftar');
      daftar('openrouter', t).then((l) => { if (!TIPS[t][1]) nol.textContent = tulis(l.find((m) => m.gratisan) || l.find((m) => m.saran && m.kat === 0) || l.find((m) => m.kat === 0) || (t === 'pemeriksa' ? { nama: 'Ikut Penulis', harga: '$0' } : null)); saran.textContent = tulis(l.find((m) => m.saran)); }).catch(() => { if (!TIPS[t][1]) nol.textContent = 'Daftarnya belum bisa dibaca'; saran.textContent = 'Daftarnya belum bisa dibaca'; });
      return el('article', {}, alat(x.ikon), el('div', {}, el('h3', {}, x.nama), p(TIPS[t][0]), el('dl', {}, el('dt', {}, 'Gratis'), nol, el('dt', {}, 'Saran kami'), saran), el('a', { class: 'biasa', href: '#/tim', onclick: () => buka(t) }, `Pilih model ${x.nama}`)));
    })),
    el('h2', {}, 'Arti tanda di daftar model'),
    el('dl', { class: 'arti' }, [['Saran Jadiin', 'Paling cocok di tes kami untuk tugas itu.'], ['Sudah dites', 'Sudah kami coba dan bisa dipakai.'], ['Belum dites', 'Harusnya bisa, tapi hasilnya belum kami lihat. Coba di satu adegan dulu.'], ['Gratis', 'Harganya nol, tapi jumlah pemakaian per hari dibatasi.'], ['Saldo gratis', 'Dipotong dari saldo hadiah di akunmu.'], ['Berbayar', 'Dipotong dari saldo yang kamu isi.'], ['Tanda ±', 'Perkiraan. Biaya aslinya bisa sedikit berbeda.'], ['Cek harga', 'Provider tidak mengirim harganya. Buka harga resminya sebelum memakai.']].map(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])),
    el('p', { class: 'catatan' }, 'Model yang tidak bisa mengerjakan tugasnya sudah kami saring dari daftar, jadi kamu tidak akan salah memilih model gambar untuk suara.')];
}

// ---------- Cara memakai dan kalau macet ----------
const TAHAP = [['lampu', 'Ide', 'Tulis idemu, atau minta dicarikan. Pilih satu dari tiga cerita.'], ['naskah', 'Cerita', 'Baca dan ubah naskah tiap adegan, lalu setujui.'], ['manekin', 'Karakter', 'Tokohnya digambar dan diberi suara sekali, lalu dipakai terus.'], ['kamera', 'Gambar', 'Satu gambar untuk tiap adegan. Pemeriksa menandai yang tidak nyambung.'], ['mik', 'Suara', 'Narator dan tokoh membacakan ceritanya.'], ['klaper', 'Video', 'Atur teks, musik, efek, sampul, dan bentuk layar, lalu buat file MP4 dan simpan.']];
const MACET = [
  ['Saldo OpenRouter tiba-tiba turun banyak', 'Saat video dibuat, OpenRouter menahan saldo lebih besar dari harganya, lalu mengembalikan sisanya. Lihat lagi setelah videonya jadi.'],
  ['Model gratis sedang penuh', 'Banyak orang memakainya bersamaan. Tunggu beberapa menit, atau ketuk tombol ganti model yang muncul di bawah pesannya.'],
  ['Jatah gratis harian habis', 'Lanjutkan setelah jam 07.00 WIB. Pekerjaanmu tetap tersimpan.'],
  ['Kunci ditolak', 'Salin ulang kuncinya tanpa spasi. Kalau tetap ditolak, buat kunci baru di situs providernya.'],
  ['Halaman tertutup saat video dibuat', 'Buka lagi episodenya di tahap Video, lalu ketuk "Ambil videonya". Kamu tidak membayar dua kali.'],
  ['Ganti HP atau laptop', `Proyekmu hanya ada di ${wadah} ini. Buka menu Proyek, ketuk "Simpan semua", lalu pulihkan filenya di perangkat baru. Kunci tidak ikut, jadi login lagi di sana. Cara yang sama dipakai untuk pindah dari web ke aplikasi Android.`],
];
// Muncul hanya di web, dan hanya kalau APK-nya sudah terbit.
function pasangAndroid() {
  if (diApk) { const v = el('p', { class: 'catatan' }); versiIni().then((x) => { v.textContent = `Jadiin untuk Android, versi ${x.nama}`; }).catch(() => {}); return v; }
  const k = el('div', { hidden: true }, el('h2', {}, 'Pasang di HP Android'), el('p', {}, 'Isinya sama, ditambah video yang langsung masuk galeri. Unduh, buka filenya, lalu izinkan pemasangan dari browser saat ditanya. Butuh Android 10 ke atas.'), el('div', { class: 'aksi' }, luar(APK, 'Unduh aplikasi Android', 'biasa')));
  rilisTerbaru().then((n) => { k.hidden = !n; });
  return k;
}
let gambar = () => {}, terakhir = '';
export function layarPanduan(layar, jalur, ulang) {
  if (Object.hasOwn(TUTORIAL, jalur)) { beriKabar(''); terakhir = jalur; return layarTutorial(layar, jalur); }
  if (!Object.hasOwn(JALUR, jalur)) jalur = tim().paket && tim().paket !== 'gratis' ? 'praktis' : 'gratis';
  if (jalur !== terakhir) { if (terakhir) beriKabar(''); terakhir = jalur; tempat = 0; }
  pakaiLayar(ulang); gambar = ulang;
  document.title = 'Panduan - Jadiin';
  const buka = [...layar.querySelectorAll('.macet[open] summary')].map((x) => x.textContent), kabar = pesan();
  layar.replaceChildren(el('section', { class: 'tim panduan' },
    el('header', {}, alat('rambu'), el('div', {}, el('h1', {}, 'Panduan'), el('p', {}, 'Mulai dari tutorial bergambar, atau langsung ke cara menyambungkan AI.'))),
    el('h2', { id: 'judultutorial' }, 'Tutorial langkah demi langkah'), pilihTutorial(),
    el('h2', { class: 'judulsambung' }, 'Menyambungkan AI'), el('p', {}, 'Pilih cara yang cocok untukmu. Semuanya bisa diganti kapan saja.'),
    el('nav', { class: 'jalur', 'aria-label': 'Cara memakai AI' }, Object.entries(JALUR).map(([id, [nama, ket]]) => el('a', { href: `#/panduan/${id}`, 'aria-current': id === jalur ? 'page' : undefined }, el('b', {}, nama), el('span', {}, ket)))),
    el('div', { class: 'isijalur' }, tempat ? null : kabar, { gratis, praktis, api, model }[jalur]()),
    el('div', { class: 'carapakai' },
      el('div', {}, el('h2', {}, 'Dari ide sampai video'), el('ol', { class: 'enam' }, TAHAP.map(([ikon, nama, ket]) => el('li', {}, alat(ikon), el('p', {}, el('b', {}, nama), ket)))), el('p', {}, 'Punya tokoh, tempat, baju, atau benda sendiri? Buka "Bahan sendiri" di menu Buat, lalu masukkan foto atau tulis cirinya. Yang tidak diisi dikarang timmu.'), el('p', {}, 'Mau video untuk pasangan? Pilih ', el('a', { href: '#/prewed' }, 'Prewedding lintas zaman'), '. Pilih kartun yang mirip kalian, film realistis, atau aksi romantis dengan narator dan efek. Di dua yang terakhir, pemerannya bisa orang rekaan atau wajah kalian sendiri dari foto. Lalu ikuti tombol yang sama.')),
      el('div', {}, el('h2', {}, 'Kalau macet'), MACET.map(([a, b]) => el('details', { class: 'macet', open: buka.includes(a) }, el('summary', {}, a), el('p', {}, b))),
        pasangAndroid(), caraPasang(), el('p', {}, 'Masih bingung? ', el('a', { href: '#/tanya' }, 'Tanya Produser'), '. Ada yang rusak? ', el('a', { href: '#/lapor' }, 'Lapor masalah'), '. Apa yang disimpan dan dikirim? Baca ', el('a', { href: '#/privasi' }, 'Privasi'), '.')))));
  kembalikanFokus();
}
