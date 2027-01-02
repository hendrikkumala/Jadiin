// Tutorial bergambar: langkah demi langkah dengan foto layar asli. Fotonya di aset/tutorial/<id>-<n>.webp, dibuat oleh tes/potret.js.
// Kalau tampilan yang difoto berubah, jalankan lagi: node tes/potret.js
import { el, alat } from './ui.js';

// langkah = [judul, tulisan (boleh beberapa), tips]. datar: filmnya mendatar. Judulnya sama dengan nama poster di halaman depan ("Naskah sendiri" dibuka dari kotak Cerita).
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
      ['Simpan dan unggah', ['Simpan videonya ke HP. Caption dan tagarnya sudah disiapkan, tinggal disalin ke TikTok, Reels, atau Shorts.'], 'Sudah paham alurnya? Lain kali ketuk "Sekali jalan" di halaman depan. Kamu cukup menentukan batas biayanya, lalu timmu mengerjakan semua tahap ini sendiri.'],
    ],
  },
  naskah: {
    ikon: 'naskah', judul: 'Naskah sendiri', ket: 'Dari Word, PDF, atau teks jadi video', lama: '±15 menit', biaya: 'mulai $0',
    buka: 'Sudah punya cerita, skrip, atau materi? Masukkan filenya. App memecahnya jadi episode dan adegan, lalu timmu yang menggambar dan membacakannya. Kata-katanya tetap punyamu.',
    ke: ['#/naskah', 'Masukkan naskahku'], film: 'contoh', bahan: ['Naskah dalam Word, PDF, atau teks. Boleh juga ditempel', 'Paling banyak 12.000 kata sekali masuk', 'Foto tokoh atau tempat, kalau mau dicontoh'],
    langkah: [
      ['Masukkan naskahmu', ['Di menu Buat, ketuk "Sudah punya naskah?". Pilih filenya, atau tempel tulisannya. File itu dibaca di perangkatmu. App langsung menghitung kira-kira jadi berapa episode.'], 'PDF dari hasil memotret atau memindai kertas tidak berisi tulisan, jadi tidak bisa dibaca. Ketik dulu, atau simpan dari aplikasi aslinya.'],
      ['Tulis dialognya begini', ['Dialog ditulis "Gembul: Maaf, Nek." supaya suaranya bisa dibedakan per tokoh. Petunjuk gambar ditulis di dalam kurung siku, misalnya [Gembul berlari ke pasar]. Petunjuk itu digambar, tapi tidak dibacakan.'], 'Mau menentukan sendiri batas episodenya? Tulis "Episode 1", "Episode 2", dan seterusnya di baris sendiri.'],
      ['Pilih jadi video seperti apa', ['Pilih gaya gambarnya, gerakannya, panjang tiap episode, dan suaranya. "Persis naskahku" membacakan semua kalimat apa adanya. "Boleh diringkas" memadatkannya supaya lebih pendek.'], 'Ada keinginan khusus, misalnya latar atau suasananya? Tulis di "Maunya seperti apa". Foto tokoh atau tempatnya masuk ke "Bahan sendiri".'],
      ['Cek pembagian episodenya', ['Ketuk "Pecah naskahku", lalu baca hasilnya. Judulnya bisa kamu ganti. Dua episode bisa digabung, dan yang terlalu panjang bisa dibelah.']],
      ['Lewati yang tidak perlu dibacakan', ['Buka "Baca dan atur isinya" di satu episode. Ketuk "Lewati" di kalimat yang tidak perlu dibacakan, misalnya nama penulis atau catatan untuk kru.']],
      ['Baca adegannya', ['Ketuk "Jadikan", dan episode pertama langsung disusun jadi adegan. Sesudah itu langkahnya sama dengan video lain: tokoh, gambar, suara, lalu video.'], 'Gambarnya kurang cocok? Tulis di "Mau diubah Penulis?". Kalimatmu tetap, kecuali kamu minta diubah.'],
      ['Lanjut ke episode berikutnya', ['Episode lainnya menunggu di proyek yang sama, lengkap dengan bagian naskahnya. Ketuk "Susun adegannya" kalau sudah siap. Wajah dan suara tokohnya tetap sama.'], 'Dibuat satu per satu, jadi biayanya juga keluar satu per satu. Lihat dulu hasil episode pertama sebelum melanjutkan.'],
      ['Atau serahkan ke Produser', ['Buka menu Produser, tulis maumu, misalnya "kartun 45 detik, latarnya desa di pegunungan", lalu ketuk ikon naskah di kiri dan pilih filenya. Produser menanyakan sisanya satu per satu, lalu mengerjakannya sampai videonya jadi di obrolan itu.'], 'Naskah yang panjang juga bisa langsung ditempel di kolom tulis.'],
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
    ikon: 'kado', judul: 'Ucapan & momen', ket: 'Ulang tahun, Lebaran, Imlek, Natal', lama: '±10 menit', biaya: 'mulai $0',
    buka: 'Dari foto sendiri atau digambar AI. App menyusunnya jadi video ucapan dengan musik, tulisan, dan kartu penutup. Foto keluargamu tidak dikirim ke AI.',
    ke: ['#/momen', 'Buat video ucapan'], film: 'contoh-momen', bahan: ['Nama yang diberi ucapan', '3 sampai 12 foto dari galeri, kalau mau memakai foto sendiri', 'Paket Gratis cukup untuk video dari foto'],
    langkah: [
      ['Pilih poster Ucapan & momen', ['Buka menu Buat, lalu ketuk poster "Ucapan & momen".']],
      ['Pilih momennya', ['Ada ulang tahun, anniversary, Lebaran, Imlek, Tahun Baru, Natal, dan kenang-kenangan. Untuk wisuda, kelahiran, atau yang lain, pilih "Custom". Musik dan hiasannya langsung terisi (ulang tahun memakai lagu ulang tahun), dan semuanya bisa kamu ubah.']],
      ['Isi nama dan ceritanya', ['Tulis untuk siapa dan dari siapa. Di "Maunya seperti apa?" tambahkan satu atau dua kenangan supaya ucapannya terasa pribadi, dan yang jangan ada, misalnya "tanpa kembang api". Penulis hanya membaca tulisan ini.'], 'Sebut hal yang hanya kalian tahu, misalnya "selalu pulang sambil tertawa".'],
      ['Masukkan fotonya', ['Biarkan "Gambarnya" di "Foto sendiri", lalu pilih fotonya sekaligus dari galeri. Ketuk "Naik" atau "Turun" untuk mengurutkan. Fotonya tetap di perangkatmu.'], 'Enam sampai delapan foto paling pas untuk video 30 detik.'],
      ['Tanpa foto? Biar AI yang menggambar', ['Pilih "Digambar AI", lalu pilih gaya gambarnya. Penulis membuat ceritanya, dan tiap adegan digambar untukmu. Cocok untuk Imlek, Tahun Baru, Natal, atau ucapan dari toko. Ada toko, rumah, atau mobil yang harus muncul? Masukkan fotonya di "Bahan sendiri". Ada dua tahap tambahan: menyetujui tokohnya dan memeriksa gambarnya.'], 'Yang jangan ada tulis di "Maunya seperti apa?", misalnya "tanpa kembang api". App yang menjaganya.'],
      ['Baca kalimatnya', ['Ketuk "Jadiin". Penulis menyiapkan satu kalimat untuk tiap foto. Ubah yang kurang cocok, lalu setujui. Setelah itu pilih suara narator, atau "Teks saja, tanpa narator".'], 'Mau menulis semuanya sendiri? Pilih "Pakai kalimatku sendiri".'],
      ['Rapikan, lalu simpan', ['Di tahap Video, pilih musik atau masukkan lagumu sendiri, atur tulisannya, lalu ketuk "Buat video".'], 'Kalau memakai lagu orang lain, unggahannya bisa dibisukan oleh TikTok atau Instagram. Musik bawaan app aman.'],
    ],
  },
  prewed: {
    ikon: 'cincin', judul: 'Prewedding', ket: 'Bertemu lagi di setiap kehidupan', lama: '±20 menit', biaya: 'mulai ±$0,12',
    buka: 'Kamu cukup punya dua nama. Timmu menulis kisah kalian di beberapa zaman, menggambar adegannya, lalu menyusunnya jadi video dengan musik dan kartu penutup.',
    ke: ['#/prewed', 'Buat prewedding kalian'], film: 'contoh-film', datar: true, bahan: ['Nama panggilan kalian berdua', 'Ciri kalian, misalnya rambut, kacamata, atau berhijab. Mau wajah sendiri di film? Siapkan foto yang jelas', 'Saldo OpenRouter. Kartun cukup $0,2. Film yang semuanya video AI butuh $2 atau lebih'],
    langkah: [
      ['Pilih poster Prewedding', ['Buka menu Buat, lalu ketuk poster "Prewedding". Nama kalian bisa langsung ditulis di sana.']],
      ['Pilih jalan ceritanya', ['"Beberapa kehidupan" menceritakan kalian yang selalu bertemu lagi di tiap zaman. "Aksi romantis" film laga dengan narator. "Kisah kalian bertemu" memakai cerita asli kalian. "Custom" bebas.'], 'Tutorial ini memakai "Beberapa kehidupan". Langkah yang lain hampir sama.'],
      ['Pilih hasil dan komposisinya', ['"Kartun" paling murah. "Film realistis" seperti film sungguhan, dan adegannya dijadikan video AI. Di "Komposisi gambarnya", pilih "Komposisi film" kalau mau pemandangan luas, tokoh di tepi layar, dan kain yang tertiup angin.'], 'Komposisi film paling bagus di layar mendatar. Ketuk "Pakai layar mendatar" di bawahnya.'],
      ['Kenalkan kalian berdua', ['Tulis nama panggilan kalian. Di Kartun, tulis juga ciri wajahnya. Di Film realistis, pilih "Orang rekaan", atau "Dari foto" kalau mau memakai wajah sendiri.'], 'Foto hanya boleh milik orang dewasa yang setuju. Jangan memakai foto artis atau orang lain.'],
      ['Pilih tempat dan tahunnya', ['Tulis 3 sampai 6 kehidupan. Tempat dan tahunnya bebas. Yang terakhir zaman sekarang, lalu ditutup dengan pernikahan.'], 'Mulai dari tiga kehidupan. Videonya 35 sampai 50 detik, dan biayanya paling ringan.'],
      ['Tulis maunya, lalu cek biayanya', ['Di "Maunya seperti apa?" tulis suasana atau kejadian yang harus ada, atau ketuk "Carikan ide". Panjang video dan perkiraan biayanya selalu tertulis di bawah layar. Kalau sudah pas, ketuk "Jadiin".']],
      ['Baca kisahnya', ['Ketuk tiap adegan. Baca kejadiannya, bajunya, dan teks yang tampil di layar. Ubah langsung, atau minta Penulis memperbaiki.'], 'Selesaikan di sini dulu. Memperbaiki tulisan jauh lebih murah daripada memperbaiki gambar.'],
      ['Setujui tokohnya', ['Kalian digambar satu kali, lalu dicontoh di semua zaman supaya wajahnya tidak berubah. Kalau belum cocok, tulis yang perlu diubah, lalu gambar ulang.']],
      ['Periksa gambar tiap zaman', ['Pemeriksa menandai baju yang salah zaman, orang yang hilang, atau benda yang belum ada di tahun itu. Ketuk adegannya untuk menggambar ulang satu itu saja.'], 'Satu gambar ulang hanya sekitar $0,01. Satu video ulang sekitar $0,10. Jadi bereskan gambarnya dulu.'],
      ['Jadikan adegannya video', ['Ketuk "Jadikan video". Harganya tertulis di tombol, dan biasanya selesai dalam 3 sampai 8 menit. Mau hemat? Ketuk "Lewati, buat video". Gambarnya tetap digerakkan oleh app, gratis.'], 'Buat versi gratisnya dulu untuk melihat urutannya. Kalau sudah suka, baru jadikan video AI.'],
      ['Atur teks dan musik, lalu simpan', ['Buka "Teks" dan matikan "Teks di layar" kalau mau filmnya tanpa tulisan. Di "Musik", pilih Romantis atau masukkan lagu kalian. Setelah pas, ketuk "Buat video" dan simpan.'], 'Lagu orang lain bisa membuat unggahanmu dibisukan. Musik bawaan app aman.'],
    ],
  },
  ulas: {
    ikon: 'timbangan', judul: 'Review & banding', ket: 'Barang, makanan, tempat, apa saja', lama: '±10 menit', biaya: 'mulai $0',
    buka: 'Kamu yang menilai, timmu yang membuat videonya. Tulis catatan jujurmu, lalu app menyusun naskah, layar terbagi dua, dan kartu skornya.',
    ke: ['#/ulas', 'Buat review'], film: 'contoh-banding', bahan: ['Satu hal yang mau dinilai, atau dua untuk dibandingkan', 'Catatan jujurmu: yang kamu suka dan yang kurang', 'Foto yang kamu ambil sendiri, kalau ada'],
    langkah: [
      ['Pilih poster Review & banding', ['Buka menu Buat, lalu ketuk poster "Review & banding".']],
      ['Pilih bentuknya', ['"Review" untuk satu hal. "A lawan B" untuk dua hal dengan layar terbagi dua. "Peringkat" untuk 3 atau 5 terbaik. "Custom" untuk bentukmu sendiri.']],
      ['Tulis catatanmu', ['Tulis nama yang dibahas, lalu catatan jujurmu tentang masing-masing. Di "Maunya seperti apa?" tulis gayanya, misalnya santai untuk anak kos.'], 'Harga, angka, dan pengalaman memakai hanya diambil dari tulisanmu. Makin jelas catatanmu, makin meyakinkan videonya.'],
      ['Foto sendiri atau digambar AI', ['"Foto sendiri" paling jujur untuk review, dan fotomu tidak dikirim ke AI. "Digambar AI" untuk hal yang tidak punya foto. Di kartu penutupnya tertulis bahwa gambarnya ilustrasi AI.'], 'Pakai foto yang kamu ambil sendiri, bukan dari internet.'],
      ['Cek isi dan pemenangnya', ['Ketuk "Jadiin", lalu ketuk tiap adegan. Kamu bisa mengubah poin, tulisan di layar, dan siapa yang unggul. Yang bertanda "Cek lagi" berarti tidak ada di catatanmu. Hapus kalau tidak benar.']],
      ['Lihat gambarnya', ['Untuk A lawan B, satu gambar terbelah dua: yang pertama di atas, lawannya di bawah. Nama dan poinnya ditulis oleh app, jadi tidak ada huruf yang salah.'], 'Kalau dua sisinya tertukar atau kurang jelas, gambar ulang adegan itu saja.'],
      ['Pilih pengisi suaranya', ['Pilih suara, lalu dengarkan. Merekam suaramu sendiri paling cocok untuk review, dan gratis.']],
      ['Cek kartu skor, lalu simpan', ['Di tahap Video, buka "Teks", lalu "Kartu penutup" untuk melihat skor dan kesimpulannya. Setelah pas, ketuk "Buat video" dan simpan.'], 'Dibayar atau diberi barang gratis? Tulis itu di caption. Penonton lebih percaya, dan banyak platform mewajibkannya.'],
    ],
  },
  ppt: {
    ikon: 'layar', judul: 'Presentasi', ket: 'PowerPoint atau PDF jadi video', lama: '±5 menit', biaya: '$0',
    buka: 'Masukkan presentasimu. Slidenya jadi video dengan musik, pindah ke latar bergerak, atau dibawakan tokoh 3D yang mulutnya mengikuti suara. Semuanya bisa tanpa AI.',
    ke: ['#/ppt', 'Masukkan presentasiku'], film: 'contoh-ppt', bahan: ['File PowerPoint (.pptx) atau PDF. Dari Google Slides dan Canva, unduh dulu', 'Catatan pembicara di tiap slide, kalau ada. Itu yang dibacakan narator', 'Foto atau video untuk latar, kalau mau memakai punyamu'],
    langkah: [
      ['Masukkan filenya', ['Di menu Buat, ketuk poster "Presentasi", lalu "Masukkan presentasi". Filenya dibaca di perangkatmu dan tidak dikirim ke mana pun.'], 'Punya PowerPoint dan PDF-nya? Pilih dua-duanya sekaligus. Gambar slidenya jadi persis seperti aslinya.'],
      ['Pilih modelnya', ['"Slide asli" menampilkan slidemu apa adanya. "Latar baru" memindahkan isinya ke atas latar bergerak. "Dibawakan tokoh" menambah tokoh yang menjelaskan.'], 'Pratinjaunya langsung berubah. Ketuk "Putar" untuk melihatnya bergerak.'],
      ['Pilih tokohnya', ['Ada 30 tokoh siap pakai: hewan, orang, dan robot. Mulutnya bergerak mengikuti suara, gratis. Mau tokoh sendiri? Ketuk "Custom", lalu tulis rupanya atau masukkan gambarmu.'], 'Gambar sendiri paling rapi kalau latarnya tembus pandang atau satu warna polos.'],
      ['Pilih latarnya', ['Ketuk salah satu latar, misalnya "Kota di pegunungan". "Foto atau videoku" memakai punyamu sendiri. Nyalakan "Berganti tiap slide" kalau mau bergantian.']],
      ['Cek tiap slide', ['Ketuk slide di deretan bawah pratinjau. Judul dan isinya bisa diubah. Matikan "Dipakai" untuk melewatinya.'], 'Satu poin yang pendek lebih enak dibaca di HP daripada satu paragraf.'],
      ['Pilih suaranya', ['"Teks saja" cukup tulisan dan musik. "Narator AI" membacakan catatanmu, ada yang gratis. "Suaraku" untuk merekam sendiri per slide. "Rapikan kalimatnya" membuat kalimatnya lebih enak didengar tanpa menambah fakta.']],
      ['Jadikan video, lalu simpan', ['Ketuk "Jadikan video". Hasilnya terbuka di Edit video, jadi teks, musik, dan urutannya masih bisa diubah. Terakhir, ketuk "Simpan video".'], 'Presentasi yang lebih dari 10 menit otomatis dibagi jadi beberapa video.'],
    ],
  },
  edit: {
    ikon: 'rol', judul: 'Edit video', ket: 'Gabungkan videomu sendiri', lama: '±10 menit', biaya: '$0',
    buka: 'Gabungkan beberapa video dari galeri, lalu tambahkan subtitle otomatis, lagu, suara, teks, stiker, dan efek. Kerjakan sendiri, atau suruh Produser lewat chat. Videonya diolah di perangkatmu, dan hanya dikirim ke AI kalau kamu yang memintanya.',
    ke: ['#/edit', 'Buka Edit video'], film: 'contoh-edit', bahan: ['Video atau foto dari galeri', 'Lagu sendiri, kalau ada. Musik buatan app juga tersedia', 'Ruang kosong di HP. Hasil 6 menit butuh kira-kira 250 MB'],
    langkah: [
      ['Pilih poster Edit video', ['Buka menu Buat, geser poster ke ujung kanan, lalu ketuk "Edit video".']],
      ['Masukkan videomu', ['Ketuk "Masukkan video atau foto", lalu pilih beberapa sekaligus. Semuanya langsung tersambung urut. Video asli di galerimu tidak berubah.'], 'Kalau videonya tidak bisa dibuka, atur kamera HP ke "Paling kompatibel" atau H.264.'],
      ['Atau mulai dari template', ['Di halaman Edit video, pilih gayanya: Liburan, Jualan, Sebelum & sesudah, Kenangan, Hentakan, atau Ulang tahun. Masukkan 5 sampai 10 video atau foto, tulis judulnya, lalu ketuk "Pasang template". Pergantiannya jatuh tepat di ketukan musik.'], 'Cocok? Ketuk "Pakai ini". Semuanya masih bisa kamu ubah sesudahnya.'],
      ['Kenali garis waktunya', ['Tiap baris adalah satu layer: efek, teks, subtitle, video di atas, video utama, suara, dan lagu. Garis merah menunjukkan bagian yang sedang kamu lihat. Geser dengan jari untuk maju mundur, dan cubit untuk memperbesar sampai per frame.']],
      ['Potong yang tidak perlu', ['Ketuk satu potongan, lalu tarik ujung putihnya. Mau membuang bagian tengah? Taruh garis merah di awalnya dan ketuk "Belah", ulangi di akhirnya, lalu hapus potongan yang di tengah.'], 'Salah potong? Ketuk panah "Batal". Video aslinya selalu utuh.'],
      ['Video bicara? Rapikan sekali ketuk', ['Ketuk "Rapikan", lalu tombol Rapikan. Jeda diam dan "eee" dibuang, gambarnya mendekat di kalimat penting, dan subtitle menyala. Hasilnya langsung diputar. Ketuk "Pakai ini" kalau sudah pas.'], 'Masih terlalu cepat atau lambat? Ganti pilihan jedanya: Santai, Pas, atau Rapat.'],
      ['Tulis sesuatu', ['Ketuk "Teks", lalu tulis. Geser tulisannya langsung di gambar, dan tarik titik putihnya untuk membesarkan. Bentuk dan warnanya ada di "Gaya".']],
      ['Buat subtitle otomatis', ['Ketuk "Subtitle", lalu "Buat subtitle". App mendengarkan suaranya dan menulis kalimatnya pas saat diucapkan. Cek kalimatnya, lalu betulkan yang salah dengar. "Matikan" menyembunyikannya, dan bisa dinyalakan lagi kapan saja.'], 'Yang dikirim hanya suaranya, lewat OpenRouter, dan ada yang gratis. Cukup sekali: dipotong atau dipindah pun subtitlenya ikut sendiri.'],
      ['Tambahkan lagu dan suara', ['Di "Lagu", pilih lagu dari HP-mu atau musik buatan app. Di "Suara", rekam suaramu, masukkan file, atau tulis kalimat untuk dibacakan narator AI. Lagunya mengecil sendiri selama suaramu terdengar.'], 'Lagu orang lain bisa dibisukan oleh TikTok atau Instagram. Musik buatan app aman.'],
      ['Beri stiker dan gerak', ['Pilih gambarnya di "Stiker", atau taruh video lain lewat "Di atas". Titik putih di pojok membesarkan, yang di atas memiringkan. Di "Gerak", pilih gerak siap pakai, atau buat jalurnya sendiri: ketuk "Tambah titik di sini", geser garis merahnya, lalu pindahkan bendanya.'], 'Video berlatar kain hijau? Taruh di atas video lain, lalu pakai "Hapus latar".'],
      ['Rapikan sambungannya', ['Ketuk kotak kecil di antara dua video untuk memilih cara bergantinya. Hujan, salju, dan efek lain ada di "Efek". Kecepatan, filter, dan gerak kamera muncul setelah kamu mengetuk videonya.']],
      ['Atau suruh Produser yang mengerjakan', ['Ketuk "Produser", lalu tulis maumu, misalnya "jadi 1 menit, kasih subtitle dan judul, hujan pas adegan perahu". Produser menyusun rancangannya. Ketuk "Lihat dulu" untuk menontonnya, lalu "Pakai ini" kalau cocok. Kurang pas? Tulis saja yang mau diubah.'], 'Videomu tidak berubah sebelum kamu setuju. Kalau Produser perlu melihat atau mendengarkan isi videonya, ia minta izin dan menyebut biayanya dulu.'],
      ['Video panjang? Jadikan beberapa short', ['Ketuk "Jadi short", lalu "Pilihkan bagiannya". App memilih bagian yang paling menarik dari ucapanmu. Centang yang kamu suka, betulkan judulnya, lalu buat. Tiap bagian jadi video tegak dengan judul dan subtitle.'], 'Untuk video orang bicara yang lebih dari 45 detik. Video aslinya tidak berubah.'],
      ['Simpan videonya', ['Ketuk "Simpan video" dan biarkan app terbuka sampai selesai. Editannya tersimpan sendiri, jadi bisa kamu ubah lagi kapan saja.'], 'Makin panjang videonya, makin lama prosesnya. Coba dulu dengan video pendek.'],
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
    el('div', { class: t.datar ? 'ringkastutorial datar' : 'ringkastutorial' },
      el('figure', {}, film, el('figcaption', {}, 'Contoh hasilnya. Ketuk untuk memutar.')),
      el('div', {}, el('dl', {}, el('dt', {}, 'Waktu'), el('dd', {}, t.lama), el('dt', {}, 'Biaya'), el('dd', {}, t.biaya)), el('h2', {}, 'Yang perlu disiapkan'), el('ul', {}, t.bahan.map((x) => el('li', {}, x))), el('div', { class: 'aksi' }, el('a', { class: 'utama', href: t.ke[0] }, t.ke[1])))),
    el('ol', { class: 'langkahfoto' }, t.langkah.map(([judul, isi, tips], i) => el('li', {}, el('div', {}, el('b', { class: 'no', 'aria-hidden': 'true' }, String(i + 1)), el('h2', {}, judul), isi.map((x) => p(x)), tips ? el('p', { class: 'tips' }, el('b', {}, 'Tips. '), tips) : null),
      el('img', { src: `aset/tutorial/${id}-${i + 1}.webp`, alt: `Tampilan layar: ${judul}`, loading: 'lazy', width: 560, height: 700 })))),
    el('div', { class: 'penutup' }, el('h2', {}, 'Siap mencoba?'), p('Kalau bingung di tengah jalan, tanya saja Produser. Ia tahu proyekmu sampai di tahap mana, dan bisa mengubah videonya kalau kamu minta.'), el('div', { class: 'aksi' }, el('a', { class: 'biasa', href: t.ke[0] }, t.ke[1]), el('a', { class: 'biasa', href: '#/tanya' }, 'Tanya Produser')))));
}
