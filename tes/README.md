# Tes otomatis Jadiin

Membuka Jadiin di browser sungguhan (Chromium) dengan provider **tiruan**. Tidak memakai kunci asli dan tidak menghubungi provider, jadi gratis. Kunci yang tertulis di sini (`...RAHASIA`) palsu, dipakai untuk memastikan kunci tidak bocor.

## Menjalankan
Butuh Node.js, ffmpeg, dan Python 3.

```
cd tes
npm install
npx playwright install chromium
node jalan.js            # semua tes, sekitar enam menit
node jalan.js t8 t20     # sebagian saja
```

Lewati dua baris `npm`/`npx` kalau Playwright sudah terpasang. Catatan dan tangkapan layarnya ada di `hasil/` (tidak ikut disimpan ke repo).

## Isi
| Tes | Yang dicek |
|---|---|
| t1–t4 | Login, provider, daftar model, ide sampai naskah |
| t5 | Proyek berisi banyak episode, Produser |
| t6, t7 | Gambar tokoh dan adegan |
| t8–t10 | Suara, pembuatan file video |
| t11 | Gerakan dan video per adegan yang dimasukkan sendiri |
| t12, t13 | Pemeriksa, potongan video, cadangan |
| t15, t16, t18 | Buku proyek, dialog, suara tetap per tokoh |
| t17 | Paket Praktis, saran model |
| t20 | Tombol "Jadikan video": harga, pesanan, gagal, lanjut setelah halaman ditutup, jaminan saldo dan pindah ke HeyGen Video |
| t21 | Panduan |
| t22 | Lipatan "Detail", kembali dari Tim, folder proyek, episode baru di proyek yang ada |
| t23 | **Alur utuh** pengguna baru dari ide sampai video, hanya mengetuk tombol utama, jalur Hemat, Gratis (gambar buat sendiri), dan Gratis dengan gambar otomatis. Di tiap layar: satu tombol oranye, bilahnya terlihat, tidak melebar |
| t24 | Bagian aplikasi Android dengan jembatan tiruan: login, galeri, bagikan, cadangan, kabar versi baru |
| t25 | Gambar otomatis di paket Gratis: saldo habis di tengah, dikunci, akun yang punya saldo berbayar, login batal atau berakhir, pindah cara |
| t26 | Template Prewedding: isian, persetujuan foto, naskah per zaman, urutan gambar, Pemeriksa Zaman, film tanpa narator, cadangan, versi kedua |
| t27 | Prewedding hasil Film realistis: pemeran rekaan, gambar tidak bisa dimasukkan bebas, semua adegan video, rekaman sendiri tidak dikirim ke AI, video dibuka bergiliran, cadangan |
| t28 | Prewedding hasil Aksi romantis: alur dan kalimat narator dulu lalu gambarnya, pilihan baju pengantin, klip berbunyi, pembuka berkelebat, efek di tiap bingkai, teks saja tanpa narator, cadangan |
| t29 | Wajah sendiri: izin, foto yang ditolak, gambar pemeran dari foto, wajah dijaga di tiap adegan, tanda AI, cadangan, foto ikut terhapus |
| t30 | Menu Jenis dan bahan sendiri: isian, gambar yang ditolak, dipakai Penulis dan Pelukis, pilihan per adegan, Buku proyek, cadangan, ikut terhapus |
| t31 | Efek visual: aturan otomatis, 25 efek tampil dan selalu sama, batas kilatan, pilihan per adegan, bunyi, cadangan, proyek lama |
| t32 | Video momen dari foto sendiri: fotonya tidak pernah dikirim, kalimat dari AI atau tulisan sendiri, tanpa suara, kartu ucapan, cadangan, foto ikut terhapus |
| t33 | Contoh hasil, rencana seminggu, proyek mendatar, Video momen yang digambar AI |
| t34 | Alat di tahap Video: gaya teks, lagu sendiri, sampul, bentuk layar sampai file MP4-nya, cadangan, episode berikutnya |
| t35 | Iklan produk: isian wajib, janji berisiko, foto produk dicontoh, label salah diperbaiki sekali, kartu penutup, filter, versi 15 detik, cadangan |
| t36 | Tutorial bergambar: semua foto dan filmnya ada, tautannya benar, letak teks di gambar produk |
| t37 | Video edukasi: cari sumber, kutipan dan angka yang tidak ada di sumber ditolak, tanda kesehatan, tulisan penting yang menghindari wajah, kartu penutup, materi sendiri, cadangan |
| t38 | Gerak kamera: aturan otomatis, perintah video AI, gambar bergerak tanpa tepi kosong, tab Kamera, kartu video, cadangan, yang selalu tenang |
| t39 | Cahaya: aturan otomatis dari tempat dan waktu, perintah gambar dan video AI, pilihan di tahap Gambar, cadangan, yang tidak memakainya |
| t40 | Ucapan & momen: Imlek, Tahun Baru, Natal, Custom, "Maunya seperti apa?", Carikan ide, larangan di naskah, gambar, hiasan, dan musik, durasi 15 detik |
| t41 | Review & banding: susunan adegan, angka dan pengalaman hanya dari catatan, layar terbagi dua, foto sendiri, skor, cadangan |
| t42 | Prewedding: Kisah kalian bertemu dan Custom, suasana, benda, dan baju yang ditulis sendiri |
| t43 | Custom di Cerita, Edukasi, dan Iklan; tahun besar untuk Sejarah |
| t44 | Durasi 15 sampai 90 detik dan Custom di semua formulir |
| t45 | Ukuran dan letak teks: pilihan, contoh kecil, tidak terpotong di semua gaya, iklan, edukasi, episode berikutnya, cadangan |
| t46 | Prewedding Komposisi film: pemandangan, detail, angin, potongan berselang-seling, orang yang tertukar, biaya, perintah video, cadangan |
| t47 | Lapor masalah: keterangan yang terkumpul, yang tidak boleh ikut, tautan WhatsApp dan email, pintu masuknya |
| t48 | Sekali jalan: dari ide sampai video, batas biaya, dan semua keadaan yang membuatnya berhenti |
| t49 | Perintah lewat chat Produser: kalimat terbaca benar, ditunjukkan dulu, bisa dibatalkan, tidak bisa menghapus |
| t50 | Model Produser: ikut Penulis, dipilih sendiri, provider diputus, ganti paket |
| t51 | Ingatan proyek: tercatat sendiri, tidak menimpa milik pengguna, semua template, selera berulang, obrolan per proyek |
| t52 | Chat terpandu Produser: semua jenis video dan asetnya, ubah, lanjut episode, sampai videonya jadi |
| t53 | Keadaan yang berubah selama cerita: naskah, perintah gambar, pemeriksaan, gambar ulang |
| t54 | Ucapan digambar AI: teks saja, foto tempat dan barang sebagai contoh Pelukis, lagu ulang tahun, lewat formulir dan chat |
| t55 | Layar Edit video: memasukkan file, menarik, menggeser, membelah, batal, semua panel, narator, rekaman, jadi MP4, cadangan, hapus |
| t56 | Mesin Edit video: aturan potongan, lalu file MP4-nya diperiksa dengan ffmpeg (urutan frame, warna, sambungan, nada, keras suara) |
| t58 | Edit video: subtitle otomatis (nyala, mati, dibetulkan, ikut dipotong), gerak dan miring, hapus latar, stiker, dan keempatnya lewat Produser; file MP4-nya ikut diperiksa |
| t57 | Produser mengedit lewat chat: rancangan, usulan ngawur, panjang, irama, lihat dulu, pakai, batal, izin melihat, narator, dari halaman Produser |
| t59 | Rapikan: jeda dan gumaman hilang, semua kata utuh, layer dan subtitle ikut bergeser, lewat alat dan chat |
| t60 | Template Edit video: pergantian di ketukan untuk semua template dan susunan file, tulisan tidak bertumpuk, lagu sendiri |
| t61 | Jadi short: bagian dari AI diperiksa, dipotong di tempat sunyi, file dipakai bersama dan tidak ikut terhapus |
| t66 | Presentasi jadi video: file PowerPoint dan PDF, ketiga model, latar, tokoh siap pakai dan Custom, suara, adegan, draf, jadi editan, diubah lagi di Edit video |
| t67 | Aturan susunan presentasi, kalimat chat, semua tokoh dan latar, lalu file MP4-nya diperiksa dengan ffmpeg (mulut mengikuti suara) |
| t68 | Presentasi lewat chat Produser, dengan dan tanpa AI |
| t65 | Naskah lewat chat Produser: file atau tempelan, kalimatnya dibaca, dibagi jadi episode, sampai MP4 lalu episode berikutnya |
| t64 | Naskah sendiri: Word, PDF, teks dibaca di perangkat; dipecah jadi episode dan adegan; kata-katanya tidak berubah walau jawaban AI ngawur |
| t63 | Pratinjau tautan, ikon pemasangan, terbuka tanpa internet, Privasi menyebut semua tujuan kiriman |
| t62 | Video pengguna di Cerita, Ucapan, dan Iklan: tidak pernah ke AI, suara aslinya, naskah ditulis ulang, cadangan, hasil Jadiin dibuka di editor |
| t14, t19, t21, t23, t26, t27, t28, t29, t30, t31, t32, t33, t34, t35, t36, t37, t38, t39, t40, t41, t42, t43, t44, t45, t46, t47, t48, t49, t50, t51, t52 | Tata letak di 320x700, 390x844, 1000x505, 1440x900 |

`mock.js` = provider tiruan (bagian "Detail" dibuka otomatis kecuali `lipatan: true`), `siap.js` = proyek contoh, `data/` = daftar model dan berkas contoh. Menambah tes: buat `t54.js`, nanti ikut dijalankan sendiri. `PORT_TES=8200 node jalan.js` memakai port lain, supaya dua kelompok tes bisa jalan bersamaan.

## Foto tutorial
`node potret.js` membuat ulang semua foto layar di `aset/tutorial/`, `node potret.js iklan` hanya satu tutorial. Sekitar satu menit, gratis.

## APK
`node apk.js <alamat uji.apk>` memasang APK rakitan debug di HP yang tersambung lewat adb, lalu mencoba login, membuat video sampai masuk galeri, bagikan, cadangan, tombol kembali, dan membuka ulang aplikasi. GitHub menjalankannya otomatis di HP tiruan tiap kali isi app berubah; catatan dan tangkapan layarnya ada di artifact `hasil-uji`.

Lulus di sini belum berarti cocok dengan akun asli atau iPhone. Lihat "Belum dites" di `../STATUS.md`.
