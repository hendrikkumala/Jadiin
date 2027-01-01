// Tutorial bergambar: langkah demi langkah dengan foto layar asli. Fotonya di aset/tutorial/<id>-<n>.webp, dibuat oleh tes/potret.js.
// Kalau tampilan yang difoto berubah, jalankan lagi: node tes/potret.js
import { el, alat } from './ui.js';

// langkah = [judul, tulisan (boleh beberapa), foto (true = ada), tips]
export const TUTORIAL = {
  mulai: {
    ikon: 'klaper', judul: 'Video pertamamu', ket: 'Dari satu kalimat sampai video jadi', lama: '±15 menit', biaya: 'mulai $0',
    buka: 'Kamu cukup punya satu ide. Timmu yang menulis, menggambar, mengisi suara, dan menyusun videonya. Di setiap tahap kamu yang menyetujui.',
    ke: ['#/', 'Mulai sekarang'], film: 'contoh', bahan: ['Satu ide, cukup satu kalimat', 'Akun OpenRouter. Daftarnya gratis', 'Saldo kalau mau otomatis. $5 cukup untuk banyak video'],
    langkah: [
      ['Tulis idemu', ['Buka menu Buat, lalu tulis idemu di kotak besar. Tidak perlu rapi. Belum punya ide? Ketuk "Carikan ide".'], 'Sebut siapa tokohnya dan apa masalahnya. "Gajah kecil yang bersinnya terlalu kencang" lebih bagus daripada "cerita gajah".'],
      ['Atur videonya', ['Di bawah idemu tertulis pilihannya. Ketuk "Ubah" untuk mengganti jenis cerita, gaya gambar, durasi, gerakan, dan bentuk layar. "Gambar" paling murah karena gambarnya digerakkan oleh app. "Semi video" menjadikan beberapa adegan video sungguhan.'], 'Durasinya 15 sampai 90 detik, atau pilih "Custom" dan ketik sendiri. Untuk percobaan pertama, pilih 30 atau 45 detik dan "Gambar".'],
      ['Sambungkan AI, sekali saja', ['Ketuk "Jadiin". Kalau belum tersambung, app menuntunmu login ke OpenRouter lalu memilih paket Gratis, Hemat, atau Bagus.'], 'Kuncinya hanya disimpan di perangkatmu. Jangan pernah mengirimnya ke orang lain.'],
      ['Pilih satu cerita', ['Penulis memberi tiga cerita. Pilih yang paling kamu suka, lalu tunggu naskahnya selesai.']],
      ['Baca naskahnya', ['Ketuk tiap adegan dan baca narasinya. Kamu boleh mengubah kalimatnya langsung, atau minta Penulis memperbaiki. Setelah cocok, ketuk tombol oranye di bawah.'], 'Baca dengan suara pelan. Kalau lidahmu tersandung, kalimatnya kepanjangan.'],
      ['Setujui tokohnya', ['Tokoh digambar satu kali, lalu dicontoh di semua adegan supaya wajahnya tidak berubah. Kalau belum cocok, gambar ulang di sini.'], 'Lebih murah mengulang satu tokoh di sini daripada mengulang semua adegan nanti.'],
      ['Periksa gambarnya', ['Tiap adegan digambar, lalu Pemeriksa menandai yang tidak nyambung. Ketuk adegan yang ditandai untuk menggambar ulang satu itu saja.'], 'Mau suasana lain? Ganti "Cahaya" di adegannya, misalnya jadi Kota malam, lalu gambar ulang.'],
      ['Dengarkan suaranya', ['Pilih suara narator dan tokoh, lalu dengarkan. Bisa juga merekam suaramu sendiri, gratis.']],
      ['Rapikan, lalu buat videonya', ['Atur teks, musik, gerak kamera, efek, dan sampul di deretan ikon. Putar dulu untuk melihat hasilnya, lalu ketuk "Buat video".'], 'Biarkan layarnya menyala sampai videonya selesai.'],
      ['Simpan dan unggah', ['Simpan videonya ke HP. Caption dan tagarnya sudah disiapkan, tinggal disalin ke TikTok, Reels, atau Shorts.'], 'Mau lanjut besok? Semuanya tersimpan. Buka menu Proyek dan lanjutkan dari tahap terakhir.'],
    ],
  },
  iklan: {
    ikon: 'botol', judul: 'Iklan produk', ket: 'Dari foto HP jadi iklan siap unggah', lama: '±20 menit', biaya: '±$0,5 sampai $1,3',
    buka: 'Kamu cukup memotret produkmu dengan HP. Botol dan labelnya dicontoh dari foto itu, lalu timmu membuat adegan, air yang memercik, musik, dan kartu penutupnya.',
    ke: ['#/iklan', 'Buat iklanku'], film: 'contoh-iklan', bahan: ['Dua foto produk: satu utuh dari depan, satu dekat labelnya', 'Nama produk dan satu kelebihan yang benar', 'Saldo OpenRouter $2 atau lebih'],
    langkah: [
      ['Potret produknya', ['Taruh produk di meja dekat jendela pada siang hari. Matikan lampu kilat. Ambil satu foto utuh dari depan, lalu satu foto dekat yang memenuhi layar dengan labelnya.'], 'Lap dulu produknya, dan pastikan tulisan di labelnya terbaca di foto. Kalau kamu bisa membacanya, AI juga bisa.'],
      ['Pilih poster Iklan produk', ['Buka menu Buat, ketuk poster "Iklan produk", tulis nama produknya, lalu lanjut ke isian lengkapnya.']],
      ['Pilih suasana dan masukkan fotonya', ['"Segar" untuk minuman dan sabun, "Lezat" untuk makanan, "Mewah" untuk parfum dan jam, "Alami" untuk perawatan dan kerajinan. Suasana menentukan cahaya, musik, warna, dan efeknya. Mau yang lain? Pilih "Custom". Lalu masukkan kedua foto tadi.']],
      ['Ceritakan produkmu', ['Isi nama, jenis produk, dan apa yang membuatnya disukai. Slogan dan ajakan boleh kosong. Di "Maunya seperti apa?" tulis konsep iklanmu, atau ketuk "Carikan ide" untuk tiga pilihan.'], 'Tulis yang benar saja. "Dingin dan ringan" aman. "Menyembuhkan" atau "terbaik" akan ditandai, karena janji seperti itu bisa melanggar aturan iklan.'],
      ['Pilih orang, gerakan, dan panjangnya', ['"Ada orangnya" memakai satu pemeran dewasa rekaan AI. Untuk gerakan, "Semi video" paling pas: dua atau tiga adegan jadi video sungguhan. "Full video" paling hidup, tapi paling mahal. Perkiraan harganya langsung tertulis di bawah layar.'], 'Kalau muncul saran model untuk label, terima saja. Model itu paling tepat menyalin tulisan di tes kami.'],
      ['Baca naskahnya', ['Ketuk "Jadiin". Baca kalimat tiap adegan dan ubah yang kurang cocok dengan cara bicaramu. Pastikan semua yang ditulis tentang produkmu benar.'], 'Kalimat iklan yang enak itu pendek. "Panas! Haus!" lebih kuat daripada satu kalimat panjang.'],
      ['Periksa gambar dan labelnya', ['Pemeriksa membandingkan label di tiap gambar dengan fotomu. Yang salah huruf digambar ulang otomatis satu kali. Tetap lihat sendiri sebelum lanjut.'], 'Huruf kecil di botol yang miring paling sering meleset. Buka adegannya, tulis "botolnya tegak, label menghadap kamera", lalu gambar ulang satu itu saja.'],
      ['Pilih pengisi suara', ['Pilih suara, lalu dengarkan. Bisa juga merekam suaramu sendiri, atau pilih "Teks saja, tanpa narator" kalau mau musik dan tulisan saja.']],
      ['Jadikan adegannya video', ['Di tahap Video, ketuk "Jadikan video". Gambar yang kamu setujui dijadikan rekaman yang bergerak. Tunggu beberapa menit, lalu lihat hasilnya satu per satu.'], 'Label berubah di salah satu video? Hapus video itu. Adegannya kembali memakai gambar yang bergerak halus.'],
      ['Atur efek dan filternya', ['Buka "Efek". Cipratan air dan tetes di lensa sudah dipasang otomatis dan bisa diganti per adegan. "Filter film" memberi warna dan butiran seperti rekaman kamera, supaya tidak terlihat seperti buatan AI.'], 'Untuk minuman, pakai "Dingin segar". Untuk makanan, pakai "Hangat".'],
      ['Isi kartu penutup, lalu simpan', ['Buka "Teks" dan isi nama, slogan, serta ajakannya, misalnya nomor WhatsApp. Ketuk "Lihat kartu penutup" untuk melihatnya. Setelah pas, ketuk "Buat video" dan simpan.'], 'Mau versi lain? Buka proyeknya, ketuk "Versi baru", lalu ganti suasana atau panjangnya. Fotonya tidak perlu dimasukkan lagi.'],
    ],
  },
  edukasi: {
    ikon: 'papan', judul: 'Edukasi & sejarah', ket: 'Ilmu yang seru, faktanya ada sumbernya', lama: '±15 menit', biaya: 'mulai $0',
    buka: 'Kamu cukup punya satu pertanyaan. Tokoh karanganmu yang menjelaskan jawabannya, dan tiap faktanya dicocokkan dengan sumber sebelum jadi video.',
    ke: ['#/edukasi', 'Buat video edukasi'], film: 'contoh-edukasi', bahan: ['Satu topik atau pertanyaan', 'Materi sendiri kalau ada, misalnya dari buku pelajaran', 'Saldo kalau mau otomatis. Contoh di sini kira-kira $0,7'],
    langkah: [
      ['Pilih poster Edukasi & sejarah', ['Buka menu Buat, lalu ketuk poster "Edukasi & sejarah". Topiknya bisa langsung kamu tulis di sana.']],
      ['Tulis pertanyaannya', ['Tulis satu topik, lalu pilih bentuknya: fakta unik, sebab akibat, cara membuat, atau sejarah. "Custom" untuk bentukmu sendiri, misalnya tebak-tebakan. Di bentuk sejarah, tahunnya tampil besar di layar.'], 'Pertanyaan yang sempit lebih seru. "Kenapa kurang tidur bikin susah fokus" lebih bagus daripada "tentang tidur".'],
      ['Tentukan sumbernya', ['Biarkan di "Wikipedia" dan centang artikel yang cocok, atau pilih "Materi sendiri" lalu tempel bahannya dan tulis asalnya. Penulis hanya boleh memakai fakta dari sana.'], 'Guru paling cocok memakai "Materi sendiri", supaya videonya sama dengan buku di kelas. Tulis juga angka dan contohnya.'],
      ['Beri tokoh yang lucu', ['Di "Maunya seperti apa?" tulis tokoh dan ceritanya, atau ketuk "Carikan ide". Boleh dikosongkan, nanti Penulis yang mengarang. Pilih juga untuk umum atau anak-anak. Pilih "Narator dan tokoh" supaya tokohnya ikut bicara.'], 'Ubah bagian yang membosankan jadi tokoh. Otak yang disuruh lembur lebih diingat daripada gambar otak.'],
      ['Baca naskah dan sumbernya', ['Ketuk tiap adegan. Di bagian "Faktanya" tampil kalimat asli dari sumbernya. Bandingkan artinya. Yang bertanda "Perlu dibetulkan" ditulis ulang dulu.'], 'Pemeriksa juga bisa salah. Untuk kesehatan, agama, dan hukum, baca sendiri sumbernya sampai yakin.'],
      ['Setujui tokoh dan gambarnya', ['Tokoh digambar satu kali dan dicontoh di semua adegan. Pilih juga suaranya di sini, lalu lihat gambar tiap adegan.']],
      ['Jadikan adegannya video', ['Di tahap Video, ketuk "Jadikan video". Adegan bicara menggerakkan bibir tokohnya mengikuti suara yang sudah kamu setujui. Harganya tertulis di tombol.'], 'Mau hemat? Lewati saja, gambarnya tetap digerakkan oleh app, gratis. Kalau muncul "Saldomu belum habis", ketuk "Pakai HeyGen Video".'],
      ['Cek angka dan kartu penutup', ['Buka "Teks". Angka penting ditulis oleh app, jadi tidak ada huruf yang salah, dan letaknya menghindari wajah. Kartu penutupnya berisi kesimpulan dan sumber. Setelah pas, ketuk "Buat video".'], 'Sumber juga sudah ada di caption. Jangan dihapus, itu yang membuat penonton percaya.'],
    ],
  },
  momen: {
    ikon: 'kado', judul: 'Video dari foto sendiri', ket: 'Ulang tahun, anniversary, wisuda', lama: '±10 menit', biaya: 'hampir $0',
    buka: 'Pilih beberapa foto keluarga atau teman. App menyusunnya jadi video ucapan dengan musik, tulisan, dan kartu penutup. Fotomu tidak dikirim ke AI.',
    ke: ['#/momen', 'Buat video ucapan'], film: 'contoh-momen', bahan: ['3 sampai 12 foto dari galeri', 'Nama yang diberi ucapan', 'Paket Gratis sudah cukup'],
    langkah: [
      ['Pilih poster Ucapan & momen', ['Buka menu Buat, lalu ketuk poster "Ucapan & momen".']],
      ['Pilih momennya', ['Ada ulang tahun, anniversary, Lebaran, Imlek, Tahun Baru, Natal, dan kenang-kenangan. Untuk wisuda, kelahiran, atau yang lain, pilih "Custom". Musik dan hiasannya langsung terisi, dan semuanya bisa kamu ubah.']],
      ['Isi nama dan ceritanya', ['Tulis untuk siapa dan dari siapa. Di "Maunya seperti apa?" tambahkan satu atau dua kenangan supaya ucapannya terasa pribadi, dan yang jangan ada, misalnya "tanpa kembang api". Penulis hanya membaca tulisan ini.'], 'Sebut hal yang hanya kalian tahu, misalnya "selalu pulang sambil tertawa".'],
      ['Masukkan fotonya', ['Biarkan "Gambarnya" di "Foto sendiri", lalu pilih fotonya sekaligus dari galeri. Ketuk "Naik" atau "Turun" untuk mengurutkan. Fotonya tetap di perangkatmu.'], 'Enam sampai delapan foto paling pas untuk video 30 detik.'],
      ['Baca kalimatnya', ['Ketuk "Jadiin". Penulis menyiapkan satu kalimat untuk tiap foto. Ubah yang kurang cocok, lalu setujui. Setelah itu pilih suara narator, atau "Teks saja, tanpa narator".'], 'Mau menulis semuanya sendiri? Pilih "Pakai kalimatku sendiri".'],
      ['Rapikan, lalu simpan', ['Di tahap Video, pilih musik atau masukkan lagumu sendiri, atur tulisannya, lalu ketuk "Buat video".'], 'Kalau memakai lagu orang lain, unggahannya bisa dibisukan oleh TikTok atau Instagram. Musik bawaan app aman.'],
    ],
  },
};

const p = (...isi) => el('p', {}, isi);
// Deretan kartu di halaman Panduan.
export const pilihTutorial = () => el('div', { class: 'pilihtutorial' }, Object.entries(TUTORIAL).map(([id, t]) => el('a', { href: `#/panduan/${id}` }, alat(t.ikon), el('span', {}, el('b', {}, t.judul), el('span', {}, t.ket), el('small', {}, `${t.lama}, ${t.biaya}`)))));

export function layarTutorial(layar, id) {
  const t = TUTORIAL[id]; document.title = `Cara membuat ${t.judul.toLowerCase()} - Jadiin`;
  const film = el('video', { src: `aset/film/${t.film}.mp4`, poster: `aset/film/${t.film}.webp`, controls: true, playsinline: true, preload: 'none', 'aria-label': `Contoh hasil: ${t.judul}` });
  layar.replaceChildren(el('section', { class: 'tutorial' },
    el('header', {}, alat(t.ikon), el('div', {}, el('a', { class: 'balik', href: '#/panduan' }, 'Semua panduan'), el('h1', {}, t.judul), p(t.buka))),
    el('div', { class: 'ringkastutorial' },
      el('figure', {}, film, el('figcaption', {}, 'Contoh hasilnya. Ketuk untuk memutar.')),
      el('div', {}, el('dl', {}, el('dt', {}, 'Waktu'), el('dd', {}, t.lama), el('dt', {}, 'Biaya'), el('dd', {}, t.biaya)), el('h2', {}, 'Yang perlu disiapkan'), el('ul', {}, t.bahan.map((x) => el('li', {}, x))), el('div', { class: 'aksi' }, el('a', { class: 'utama', href: t.ke[0] }, t.ke[1])))),
    el('ol', { class: 'langkahfoto' }, t.langkah.map(([judul, isi, tips], i) => el('li', {}, el('div', {}, el('b', { class: 'no', 'aria-hidden': 'true' }, String(i + 1)), el('h2', {}, judul), isi.map((x) => p(x)), tips ? el('p', { class: 'tips' }, el('b', {}, 'Tips. '), tips) : null),
      el('img', { src: `aset/tutorial/${id}-${i + 1}.webp`, alt: `Tampilan layar: ${judul}`, loading: 'lazy', width: 560, height: 700 })))),
    el('div', { class: 'penutup' }, el('h2', {}, 'Siap mencoba?'), p('Kalau bingung di tengah jalan, tanya saja Produser. Ia tahu proyekmu sampai di tahap mana.'), el('div', { class: 'aksi' }, el('a', { class: 'biasa', href: t.ke[0] }, t.ke[1]), el('a', { class: 'biasa', href: '#/tanya' }, 'Tanya Produser')))));
}
