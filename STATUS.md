# Status Jadiin (serah terima)

Diperbarui: 2 Januari 2027. App: https://hendrikkumala.github.io/Jadiin/
Baca ini dulu, lalu `CLAUDE.md` untuk aturan pemilik, peta kode, dan alasan tiap keputusan.

## Serah terima (2 Januari 2027, malam, sebelum pindah chat)
**Kerja selalu di cabang `tampilan-baru`, bukan `main`.** `main` = yang terbit. Salinan repo yang baru biasanya hanya berisi `main`, jadi mulai dengan `git fetch origin tampilan-baru && git checkout -B tampilan-baru FETCH_HEAD`.

### Keadaan sekarang
- **Web: sudah terbit** (`main` = `2b36012`, pemilik: "ok terbitkan bro"). Dicek di alamat aslinya: 360 file sama persis dengan yang dites, PowerPoint jadi editan, tanpa error.
- **APK #26**: sudah dirakit, **masih diuji di HP tiruan** saat catatan ini ditulis, jadi belum pasti terbit. Cek: `gh run view 53332941727 -R hendrikkumala/jadiin`. Kalau gagal, rilis `apk-terbaru` tetap berisi #25.
- Suite penuh sebelum terbit: **209 dari 209 lulus**, semuanya dengan AI tiruan.
- **Sudah dibetulkan di `tampilan-baru`, belum terbit:** nama tokoh "Pengusaha" dan "Wisudawan" terpotong di layar selebar tablet. Ikut penerbitan berikutnya. Yang dijalankan sesudahnya hanya `t66`.
- Saldo OpenRouter: $10,57 dari $30 (dicek 2 Januari 2027).

### Yang baru terbit kali ini
1. **Presentasi jadi video** (tahap 3 dari 3): halaman `#/ppt`, poster "Presentasi", dan chat Produser. PowerPoint atau PDF jadi video dengan tiga model: slide asli, 10 latar bergerak, atau dibawakan tokoh 3D (30 siap pakai, atau Custom). Bisa tanpa AI. Hasilnya terbuka di Edit video.
   - Tokohnya dua kali dibuat ulang karena dinilai pemilik: "jelek banget" (sekarang bulu dan kain halus), lalu "kaku tangannya ... gak natural" (sekarang dua tangan bersendi, kepala menengok ke tulisan, manggut, menggeleng, mengikuti kalimatnya). **Pemilik belum berkomentar tentang gerak yang terakhir.**
2. **Naskah lewat chat Produser** (tahap 2 dari 3): kirim file atau tempel naskahnya di chat, sampai videonya jadi, episode demi episode.
3. Kotak **"Maunya seperti apa?"** di halaman Naskah sendiri, dan tombol "Bagi tanpa AI".
4. **Email Jadiin** di Lapor masalah dan Privasi.

### Tugas berikutnya: memperkaya Edit video mendekati CapCut
Permintaan pemilik: "setalah ini baru kita perkaya kita punya filter, emoticon , icon, dan lainnya untuk mendekati capcut". **Belum mulai.** Beri rencana singkat dulu, lalu tunggu "gas".

| Yang ada sekarang | Jumlah | Tempatnya |
|---|---|---|
| Filter warna | 3: Film, Dingin, Hangat | `FILTER` di `js/filmiklan.js`, dipakai bersama Iklan |
| Stiker | 13, dirender sendiri | `js/stiker.js`, `st_*` di `aset/studio.py` |
| Emoticon | Belum ada | |
| Pergantian antarpotongan | 4: Langsung, Memudar, Lewat hitam, Geser | `SAMBUNG` di `js/editan.js` |
| Gaya teks | 6 gaya, 6 warna | `js/gayateks.js` |
| Gerak layer | 6 pola, 4 berulang, cara masuk 4 | `js/geraklayer.js`, `MASUK` di `js/editan.js` |
| Efek visual | 27 | `js/efek.js` |
| Template edit | 6 | `js/templatedit.js` |

Yang perlu diingat saat mengerjakannya:
- Ikon dan stiker dirender sendiri, profesional, tidak kekanak-kanakan. Jangan menyalin stiker, emoji, atau nama filter milik app lain. "Jangan pakai emoji" di `CLAUDE.md` berlaku untuk tampilan app; emoticon untuk ditempel di video memang diminta pemilik.
- Semua gambar harus murni dari waktu film, dan pratinjau sama dengan file MP4. Efek dan filter tanpa `ctx.filter`, karena Safari tidak mendukungnya.
- Isian baru wajib masuk `sahEdit`; folder aset baru wajib masuk `android-app/scripts/salin-web.mjs`.
- Produser di chat juga harus mengenal yang baru (`js/rancangedit.js`, `PANDUAN` di `js/produser.js`), dan tutorial `edit` difoto ulang kalau tampilannya berubah.

### Menunggu pemilik
- Mencoba Presentasi, Naskah sendiri, dan Edit video di tablet asli, terutama saat menyimpan videonya. Semua tes masih di browser komputer dan HP tiruan.
- Pendapat tentang gerak tokohnya, dan membaca halaman Privasi dan Aturan pakai.
- Izin tes AI **berbayar** untuk Presentasi, belum pernah dites asli: gambar tokoh Custom dan adegan (±$0,01 per gambar), video adegan (±$0,10 per 5 detik), bibir sungguhan (±$0,45 per klip 9 detik). Kabari biayanya dulu.
- WhatsApp khusus Jadiin, boleh menyusul (`KONTAK` di `js/lapor.js`).
- "Gas" untuk hapus latar yang ramai.

### Alat yang tidak ada di repo
- Blender untuk ikon, stiker, dan tokoh: pasang `bpy` dan `Pillow` di venv sendiri, di luar repo. Gambar mentah 30 tokoh hilang bersama mesin cloud-nya; merender ulang semuanya kira-kira 50 menit, satu tokoh satu setengah menit.
- Suite penuh kira-kira 15 menit, jadi jalankan di belakang (`node tes/jalan.js > <log>`), dan jangan bersamaan dengan render.

**Cara menerbitkan** (hanya setelah pemilik bilang ya): `node tes/jalan.js` lulus semua, `git push origin tampilan-baru:main`, cek webnya, tunggu workflow "APK Android", lalu perbarui berkas ini.

### Terbit di #25
**Enam fitur baru sudah terbit**: web dan APK #25 (2 Januari 2027, pemilik: "Ya tayangkan bro"). Suite penuh waktu itu: 195 dari 196 lulus; yang satu (`t28`, tablet lipat) kehabisan waktu saat mesinnya menjalankan dua rombongan tes, dan lulus di semua ukuran saat diulang. Web yang tayang dicek: semua file sama, naskah Word dan PDF terbaca. APK lulus di HP tiruan. Yang baru di #25:
1. **Rapikan** di Edit video: jeda dan "eee" dibuang, gambar mendekat, subtitle, musik pelan.
2. **Template** di Edit video: enam gaya, pergantiannya di ketukan musik.
3. **Jadi short**: video panjang jadi beberapa video pendek.
4. **Pakai videoku** di Cerita, Ucapan, dan Iklan, dan "Buka di Edit video" untuk hasil Jadiin.
5. **Kelihatan profesional**: gambar pratinjau tautan, web yang bisa dipasang dan dibuka tanpa internet, Privasi, dan Aturan pakai. Isi dua halaman itu perlu dibaca pemilik.
6. **Naskah sendiri** (tahap 1 dari 3, "Gas naskah dulu"): Word, PDF, atau teks dipecah jadi episode dan adegan, kata-katanya tidak berubah. Dites dengan AI gratis asli sampai adegannya, belum sampai gambar dan video.

### Terbit sebelumnya
Yang baru di #24:
1. Tiga fitur Ucapan: teks saja, foto tempat dan barang, lagu ulang tahun.
2. Edit video: editor manual dengan garis waktu dan layer, sampai MP4.
3. Produser yang mengedit lewat chat.
4. Subtitle otomatis (bisa dinyalakan dan dimatikan), gerak dari titik ke titik dan miring, hapus latar hijau, 13 stiker.

## Sekarang sampai mana
Semua tahap sudah jalan: **Ide → Cerita → Karakter → Gambar → Suara → Video**, sampai jadi file MP4 tegak atau mendatar.

| Bagian | Keadaan |
|---|---|
| Proyek berisi banyak episode, Buku proyek, tokoh dan suara tetap | Jadi |
| Produser (chat status, usul catatan) | Jadi |
| **Chat terpandu** (2 Januari 2027): bikin semua jenis video, ubah, dan lanjut episode dari obrolan Produser, sampai videonya jadi | Terbit di web dan APK #23 (2 Januari 2027). Dites dengan AI tiruan saja |
| **Keadaan yang berubah selama cerita** (2 Januari 2027): lampu mati, ekor menyala, ciri khas hewan, dan gambar ulang otomatis kalau berlawanan | Terbit di web dan APK #23 (2 Januari 2027). Dites dengan AI asli ($0,061) |
| **Ingatan proyek** (2 Januari 2027): tercatat sendiri di semua jenis video, selera yang berulang jadi aturan, satu obrolan Produser per proyek | Terbit di web dan APK #23 (2 Januari 2027). Dites dengan AI tiruan saja |
| **Model Produser** (2 Januari 2027): dipilih sendiri di Tim, bawaannya ikut Penulis | Terbit di web dan APK #23 (2 Januari 2027) |
| **Perintah lewat chat Produser** (2 Januari 2027): musik, teks, efek, kamera, bentuk layar, judul, naskah, episode baru, kerjakan sampai jadi | Terbit di web dan APK #23 (2 Januari 2027). Dites dengan AI asli: DeepSeek paham 10 dari 10 kalimat |
| Pemeriksa naskah, gambar, dan video | Jadi |
| Gambar bergerak, semi video, full video | Jadi |
| Tombol "Jadikan video": aksi (Mischief 2), bicara (HeyGen Avatar 6 Turbo) | Jadi, disetujui pemilik. Pilihan kedua untuk saldo sekitar $5: HeyGen Video (31 Desember 2026) |
| Paket Gratis, Hemat, Bagus, dan Atur sendiri | Jadi |
| Gambar otomatis di paket Gratis, dari saldo gratis (Quest) akun Pollinations | Jadi, belum dicoba dengan login asli |
| Panduan (gratis, praktis, API sendiri, pilih model) | Jadi |
| Alur baru: satu tombol langkah berikutnya di bawah layar, login di tempat lalu lanjut sendiri | Jadi, menunggu dicoba pemilik |
| Proyek sebagai folder berisi episode | Jadi, menunggu dicoba pemilik |
| Template **Prewedding lintas zaman** (30 Desember 2026): kartun, 3–6 kehidupan, tanpa narator | Jadi, menunggu dicoba pemilik |
| **Wajah sendiri** di Prewedding Film realistis dan Aksi romantis (30 Desember 2026): foto orang yang setuju, dicek, jadi gambar pemeran, dipakai di semua adegan | Jadi, menunggu dicoba pemilik |
| Prewedding hasil **Film realistis** (30 Desember 2026): pemeran rekaan, semua adegan video, akhirnya bisa dari rekaman pasangan sendiri | Jadi, menunggu dicoba pemilik |
| Prewedding hasil **Aksi romantis** (30 Desember 2026): laga lintas zaman, narator, efek, 3–5 kehidupan | Jadi. Tes asli dari dalam app sampai MP4 (4 kehidupan, gambar bergerak, narator gratis). Versi dengan klip video AI dari dalam app belum dites (±$1,9) |
| Jenis cerita Romantis, Aksi, dan Horor (30 Desember 2026) | Jadi, menunggu dicoba pemilik |
| **Bahan sendiri** untuk semua cerita: tokoh (termasuk wajah asli), lokasi, baju, benda, dari foto atau tulisan (30 Desember 2026) | Jadi, menunggu dicoba pemilik |
| **Efek visual**: 25 efek (romantis, lucu, aksi, horor, suasana, segar), otomatis dari cerita atau diatur per adegan, gratis (30 Desember 2026) | Jadi, menunggu dicoba pemilik |
| Baju pengantin bisa dipilih (gaun putih, kebaya, merah Tionghoa, ikut tempatnya) dan musik Romantis | Jadi, menunggu dicoba pemilik |
| **Tujuh fitur** (31 Desember 2026): sampul video, enam gaya teks yang menyala mengikuti suara, lagu sendiri, versi mendatar, template Video momen, contoh hasil di halaman depan, rencana tujuh ide seminggu | Jadi, menunggu dicoba pemilik |
| Template **Iklan produk** (31 Desember 2026): dari foto produk, label dicocokkan, efek air, filter film, kartu penutup | Jadi. Dites asli sampai MP4 (iklan air minum 27 detik), menunggu pendapat pemilik |
| Template **Video edukasi** (31 Desember 2026): fakta dari Wikipedia atau materi sendiri, dicocokkan per kalimat, tulisan angka, kartu penutup bersumber | Jadi. Dites asli sampai MP4 ("Otakmu Lembur", 60 detik, tokohnya bicara), menunggu pendapat pemilik |
| **Tutorial bergambar** di Panduan (31 Desember 2026): video pertama, iklan produk, video edukasi, video dari foto sendiri | Jadi, menunggu dicoba pemilik |
| **Tutorial dan contoh untuk semua jenis video** (1 Januari 2027): tutorial Prewedding (11 langkah) dan Review & banding (8 langkah), tambahan ucapan yang digambar AI, contoh video "Sekar dan Raka" dan "Kereta lawan bus malam", tautan "Lihat caranya" di semua formulir | Terbit di web dan APK #22 (1 Januari 2027), menunggu dicoba pemilik |
| **Tampilan baru** (31 Desember 2026): poster di halaman depan, rel tahap, naskah yang langsung terbaca, garis waktu video | Terbit di web dan APK #18 (1 Januari 2027) |
| **Gerak kamera** (31 Desember 2026): enam gerak, otomatis dari cerita atau dipilih per adegan, untuk video AI dan gambar bergerak | Terbit di web dan APK #18. 4 gerak dites asli ($0,44), Goyang dan Mendekat pelan belum dites di video AI |
| **Cahaya per adegan** (1 Januari 2027): kota malam, kamar malam, malam di alam, senja atau pagi, siang, tegang; otomatis dari tempat dan waktunya | Terbit di web dan APK #18. Dites asli di 5 gaya ($0,31); Komik, Pixel, Tanah liat, dan Film lukisan belum |
| **Template dan Custom di semua jenis video** (1 Januari 2027): kotak "Maunya seperti apa?", Carikan ide, larangan yang dijaga; Imlek, Tahun Baru, Natal; Review & banding (baru); Prewedding "Kisah kalian bertemu"; tahun besar untuk Sejarah; durasi 15 sampai 90 detik dan Custom (10 sampai 90) | Terbit di web dan APK #19 (1 Januari 2027), menunggu dicoba pemilik |
| **Ukuran dan letak subtitle** (1 Januari 2027): Kecil, Sedang, Besar; Bawah, Agak naik, Hampir tengah, atau digeser sendiri, dengan contoh langsung di tab Teks | Terbit di web dan APK #20 (1 Januari 2027), menunggu dicoba pemilik |
| **Komposisi film** di Prewedding (1 Januari 2027): pemandangan luas, tokoh di tepi layar, kain tertiup angin, gambar detail, potongan berselang-seling | Terbit di web dan APK #21 (1 Januari 2027), menunggu dicoba pemilik. Dites asli: naskah, gambar mendatar, tegak, dan kartun, serta video mendatar sampai MP4 (48 detik) |
| **Lapor masalah** (1 Januari 2027): halaman laporan dengan keterangan perangkat dan kesalahan terakhir, lewat WhatsApp atau email | Terbit di web dan APK #23 (2 Januari 2027). Email Jadiin terbit di web (APK #26, lihat "Serah terima") |
| **Sekali jalan** (1 Januari 2027): semua tahap dikerjakan sendiri sampai video jadi, dengan batas biaya, di semua jenis video | Terbit di web dan APK #23 (2 Januari 2027). Dites dengan AI tiruan saja (permintaan pemilik, hemat saldo) |
| **Edit video** (2 Januari 2027), bagian 1 dari 3: editor manual dengan garis waktu dan layer, lagu, suara, narator, teks, efek, sampai MP4 | Terbit di web dan APK #24 (2 Januari 2027). Dites di browser komputer; belum dicoba di HP asli |
| **Produser mengedit lewat chat** (2 Januari 2027), bagian 2 dari 3: rancangan, lihat dulu, pakai, koreksi, ikut irama, melihat isi video dengan izin | Terbit di web dan APK #24 (2 Januari 2027). Dites dengan AI tiruan dan model gratis asli ($0); model paket Hemat belum. Berikutnya: video pengguna jadi aset |
| **Subtitle otomatis, gerak, hapus latar, stiker** di Edit video (2 Januari 2027), juga lewat Produser | Terbit di web dan APK #24 (2 Januari 2027). Dites dengan pendengar dan Produser gratis yang asli ($0) sampai MP4; belum dicoba di HP asli dan dengan rekaman orang sungguhan |
| **Ucapan ulang tahun** (2 Januari 2027): teks saja tanpa narator, foto tempat dan barang sebagai contoh gambar, lagu ulang tahun; di formulir dan chat | Terbit di web dan APK #24 (2 Januari 2027). Dites dengan AI tiruan saja |
| **Presentasi jadi video** (2 Januari 2027): PowerPoint dan PDF, slide asli, latar bergerak, 30 tokoh 3D, Custom, narator atau rekaman, adegan per slide, lewat halaman dan chat | Terbit di web (APK #26, lihat "Serah terima"). Dites dengan AI gratis asli sampai MP4 ($0); yang berbayar dan HP asli belum |
| **Rapikan** di Edit video (2 Januari 2027), juga lewat Produser | Terbit di web dan APK #25 (2 Januari 2027). Dites dengan suara AI dan pendengar gratis yang asli ($0): semua gumaman di 8 rekaman pendek hilang dan tidak ada kata yang hilang; di gabungan 77 detik masih terdengar "eh" di dua tempat |
| **Template** di Edit video (2 Januari 2027) | Terbit di web dan APK #25 (2 Januari 2027). Tanpa AI |
| **Jadi short** (2 Januari 2027) | Terbit di web dan APK #25 (2 Januari 2027). Dites dengan AI gratis yang asli ($0) dari obrolan 91 detik sampai MP4 |
| **Video sendiri** di Cerita, Ucapan, dan Iklan (2 Januari 2027) | Terbit di web dan APK #25 (2 Januari 2027). Dites dengan AI tiruan |
| **Pratinjau tautan, web yang dipasang, Privasi, Aturan pakai** (2 Januari 2027) | Terbit di web dan APK #25 (2 Januari 2027) |
| **Naskah sendiri** (2 Januari 2027), tahap 1: Word, PDF, atau teks jadi episode dan adegan | Terbit di web dan APK #25 (2 Januari 2027). Dites dengan AI gratis asli sampai adegannya, belum sampai gambar dan MP4 |
| **Naskah lewat chat Produser** (2 Januari 2027), tahap 2 | Terbit di web (APK #26, lihat "Serah terima"). Dites dengan AI gratis asli sampai ceritanya, sampai MP4 dengan AI tiruan |
| Cadangan dan pulihkan | Jadi |
| Aplikasi Android (`android-app/`) | Terbit di Releases `apk-terbaru` (perakitan #24, 2 Januari 2027). Dirakit dan diuji otomatis di GitHub, secret `JADIIN_KUNCI` sudah diisi |

Perkiraan biaya satu video 45 detik dengan dua tokoh baru: Gratis $0, Hemat ±$0,09, Bagus ±$0,54. Prewedding 3 kehidupan: ±$0,12 gambar saja, ±$0,42 dengan 3 adegan video. Film realistis 3 kehidupan: ±$0,68 dengan rekaman sendiri, ±$1,12 kalau semuanya AI (biaya asli di tes). Dengan Komposisi film: ±$0,17 gambar saja, ±$1,47 untuk Film realistis yang semuanya AI (biaya asli di tes, tanpa gambar yang diulang). Aksi romantis: ±$1,4 untuk 3 kehidupan, ±$1,9 untuk 4 (video contohnya $1,94).

## Sudah dites
- Dengan provider tiruan: semua tahap, di layar 320 sampai 1440 piksel.
- Dengan OpenRouter asli: Gembul episode 1 dan 2 dari ide sampai MP4. Episode 2 (7 gambar, 3 video AI) dinilai "sudah bagus, mantap" oleh pemilik.
- Prewedding dengan OpenRouter asli: Majapahit 1350, Sydney 1932, Bandung 2026, dari dua foto rekaan sampai MP4 34 detik. Wajah, baju, dan kacamata tetap sama di 10 gambar.
- Film realistis dengan OpenRouter asli: Chang'an 750, Amsterdam 1637, dan Jakarta 2026 dari klip pengganti rekaman, sampai MP4 40 detik 1080p, 24 MB. Total $0,75 termasuk satu kali mengulang gambar.
- Bahan sendiri dengan OpenRouter asli: tokoh, lokasi, dan benda dari tiga gambar, dari menu Buat sampai empat adegan bergambar. Ketiganya tetap sama di semua adegan. $0,12 (5 gambar FLUX 3.1 Image).
- Efek visual di Chromium: 22 efek pertama, dan file MP4-nya. Tanpa kartu grafis, video 12 detik jadi dalam 9 detik tanpa efek, 13 sampai 17 detik dengan efek di semua adegan.
- Video momen dengan OpenRouter asli: "Ulang tahun Kirana", dari isian sampai MP4 41 detik, 1080p (3 tokoh, 5 adegan, paket Hemat). $0,14 termasuk beberapa gambar yang diulang; tanpa mengulang sekitar $0,07. Filenya dipakai sebagai contoh di halaman depan.
- Kalimat album foto dan rencana seminggu dengan Penulis asli: tujuh ide yang nyambung, foto terkirim ke AI: 0. Kurang dari $0,001 per kali.
- Iklan produk dengan OpenRouter asli, lewat app: air minum kemasan 27 detik (8 gambar GPT Image, 7 klip Mischief 2, narator gratis) dan contoh publik "Kebun Pagi" 17 detik (gambar bergerak). Label kedelapan gambar dan ketujuh klipnya tetap terbaca. Di contoh publik, tulisan kecil di botol yang miring kacau dan dirapikan dengan tangan.
- Video edukasi dengan OpenRouter asli, lewat app: "Otakmu Lembur" dari topik sampai MP4 60 detik 1080p. 7 gambar, 2 adegan bicara (HeyGen Video), 1 adegan aksi, suara gratis. $0,77 termasuk naskah yang ditulis dua kali dan 4 gambar yang diulang. Sumbernya "Materi sendiri" (CDC dan Kemenkes).
- Template dan Custom dengan OpenRouter asli, lewat app, $0,26: delapan naskah, dan empat video sampai MP4 (Tahun Baru tanpa kembang api 23 detik, Imlek kuda ke kambing 27 detik, sejarah 38 detik, kereta lawan bus 20 detik; dua yang terakhir dipotong jadi 3 dan 2 adegan).
- Komposisi film: dua Penulis gratis asli (INTELLECT-4 33 detik, GLM 5.3 dua kali, 71 dan 73 detik) menulis naskahnya lengkap tanpa diulang, $0. GLM 5.3 sempat menukar orangnya di satu kehidupan; sekarang app membetulkannya sendiri. Nemotron 3.5 Super VL kehabisan waktu (lebih dari 150 detik, jawabannya sempat terpotong). Gaya gambarnya lebih dulu diuji di luar app lewat film "Hutan Bambu" (18 detik, pemeran karangan, 10 gambar dan 4 klip, $0,49).
- Durasi dengan suara gratis asli dan naskah karangan sepanjang jatahnya: 15 detik jadi 14,8, 30 jadi 29,7, dan 90 jadi 83 detik, belum termasuk kartu penutup.
- Satu gambar mendatar dengan FLUX 3 Klein asli: 1360 x 768, wajahnya tetap sama.
- APK di HP Android 16 tiruan, dengan AI tiruan: login lewat browser HP, video masuk galeri, bagikan, cadangan ke Download, tombol kembali, proyek tetap ada setelah aplikasi ditutup.
- Di HP Android oleh pemilik, sampai jadi video (alur lama). Hasilnya jalan, tapi alurnya dinilai membingungkan karena bolak-balik. Itu alasan alur baru.

## Belum dites
- Rapikan dan Jadi short dengan rekaman orang sungguhan, terutama yang ramai, bergema, atau dua orang, dan kelancarannya di HP dengan puluhan potongan. Pratinjau tautan di WhatsApp dan pemasangan web di HP baru bisa dicek setelah terbit.
- Edit video di HP asli: kelancaran, video besar dari kamera, dan lama membuat MP4. Subtitle dengan rekaman orang sungguhan (ramai, dua orang, bahasa daerah); baru dites dengan suara AI. Hapus latar dengan kain hijau sungguhan yang kusut atau tidak rata.
- Chat terpandu dipakai orang awam yang belum pernah membuka Jadiin. Dengan AI asli baru dites untuk Cerita (2 Januari 2027, $0,041).
- Ingatan proyek dengan AI asli: apakah episode dan versi berikutnya memang terasa baru dan mematuhi aturan.
- Sekali jalan dengan AI asli, terutama apakah perkiraan biaya dan batasnya pas.
- Komposisi film: video versi tegak dan kartun (gambarnya sudah), tokoh berhijab, naskah dengan aturan terakhir (Penulis gratisnya penuh saat dicoba), dan dua kalimat video yang baru dibetulkan.
- Template baru: videonya untuk iklan Custom, prewedding "Kisah kalian bertemu" dan Custom, dan cerita Custom (baru naskahnya); review dengan foto sendiri; dan Peringkat.
- Naskah 90 detik, durasi Custom, serta iklan 45 dan 60 detik dengan Penulis asli (jatah katanya baru diuji dengan naskah karangan).
- Video edukasi: mencari artikel di Wikipedia asli dari dalam app (dari komputer cloud ditolak karena terlalu banyak permintaan; di tes memakai Wikipedia tiruan), dan bentuk Cara membuat, Sejarah, serta untuk anak-anak dengan provider asli.
- Tombol "Gambar otomatis" di paket Gratis: login Pollinations dengan akun asli, apakah saldo gratisnya terbaca, dan berapa saldo yang didapat akun baru (sebagian akun dikunci sampai pembelian pertama), dan login OpenRouter yang langsung melanjutkan ide (baru dites dengan provider tiruan).
- Gambar dan suara lewat Google, OpenAI, dan Pollinations dengan akun asli.
- APK di HP asli: login sungguhan (OpenRouter → browser → kembali ke aplikasi) dan kecepatan membuat video. Memperbarui APK lama ke yang baru.
- Lagu sendiri dengan file dari HP asli (MP3, M4A), video mendatar di HP asli, dan sampul yang dipilih di TikTok atau Instagram.
- Iklan produk selain botol (makanan, kotak, pakaian), suasana Lezat, Mewah, dan Alami, serta layar mendatar, dengan provider asli.
- Album dengan 12 foto besar langsung dari kamera HP murah.
- Efek visual di HP murah: kelancaran pratinjau dan lama membuat videonya.
- Bahan sendiri dengan baju, dan dengan foto orang asli, lewat provider asli.
- iPhone (Safari), terutama membuat file video. Tes otomatis hanya memakai Chromium.
- Dua tokoh yang bicara dalam satu video.
- Film realistis dengan rekaman HP sungguhan (terutama rekaman iPhone berformat HEVC, dan rekaman besar), pemeran berhijab, dan enam kehidupan.
- Pemeriksa Video Prewedding menangkap klip yang benar-benar rusak: aturannya baru diuji pada 6 klip yang bagus.
- Wajah sendiri lewat formulir app dengan provider asli dari awal sampai MP4. Perintah gambarnya sudah diuji di luar app: satu film 89 detik (16 gambar dan 16 video, $2,22) dan tes referensi ($0,09), wajahnya tetap dikenali di semua adegan.
- Prewedding dengan foto pasangan sungguhan, tokoh berhijab, enam kehidupan, dan model selain FLUX 3 Klein.

## Kekurangan yang diketahui
- Pelukis kadang menambah benda yang tidak diminta (Gembul episode 2 adegan 2: bunga di rambut Nenek, tetap muncul setelah digambar ulang).
- Model gratis bisa penuh, dan jatahnya 50 permintaan per hari untuk akun yang belum membeli saldo.
- Angka yang ditulis tangan di Panduan (jatah gratis, biaya isi saldo) perlu dicek sesekali.

## Berikutnya (tiap nomor menunggu "gas" dari pemilik)
1. Komposisi film: pendapat pemilik setelah mencobanya di HP. Yang belum dites asli ada di atas (total biaya tesnya $1,83).
2. Perbaiki temuan pemilik setelah mencoba tampilan baru, gerak kamera, dan cahaya di HP asli, dan pendapatnya tentang iklan air minum, video "Otakmu Lembur", dan tutorial (1 Januari 2027).
3. **Sedang berjalan:** 5 sampai 10 orang mencoba lewat web dulu (keputusan pemilik, 29 Desember 2026). Catat HP yang dipakai, di mana mereka berhenti, dan apakah mau membayar supaya tidak perlu mengurus API.
4. Supaya terlihat profesional: sisanya pengingat menyimpan cadangan dan domain sendiri. Yang lain sudah jadi, lihat "Serah terima".
5. Cari ide viral (YouTube Data API), Koleksi Jadiin.
6. Versi PC (Windows).
9. Ide menghasilkan uang, belum disetujui untuk dibangun: **Saldo Jadiin**. Pengguna membayar rupiah lewat QRIS lalu langsung membuat video tanpa mengurus API; yang memakai API sendiri tetap gratis. Butuh login, server kecil, pembayaran, batas pemakaian, aturan refund, kebijakan privasi, dan izin penyedia AI untuk dijual ulang. Dibangun hanya kalau minimal 3 pencoba bilang mau membayar. Lisensi APK dan login wajib di web: tidak dulu.

## Cara melanjutkan
- Sebelum menerbitkan: `node tes/jalan.js` harus lulus semua (`tes/README.md`). Gratis, memakai provider tiruan.
- Tanpa build: `python -m http.server 8000`, lalu buka http://localhost:8000. Terbit otomatis dari `main` lewat GitHub Pages, sekitar satu menit.
- Data baru di proyek wajib ditambahkan juga di `js/cadangan.js`. Fitur baru wajib ditulis di `PANDUAN` (`js/produser.js`) dan, kalau perlu, `js/panduan.js`.
- Mengganti model yang disarankan: `SARAN` di `js/provider.js`, lalu naikkan `versi`.
- Sebelum tes berbayar: beri tahu pemilik perkiraan biayanya, lalu laporkan biaya aslinya.
