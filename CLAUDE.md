# Jadiin — tim AI pembuat konten

**Status terbaru dan langkah berikutnya: `STATUS.md`. Perbarui setiap kali selesai menerbitkan.**

Pemilik: Hendrik (GitHub `hendrikkumala`). Berbahasa Indonesia, pengalaman coding ±5%.

## Aturan dari pemilik
- **Jangan sentuh code sebelum pemilik bilang "gas".** Diskusi dulu, beri rencana.
- Rekomendasi **to the point**, jangan muter-muter, bahasa sederhana. Istilah teknis dijelaskan.
- Kalau pekerjaan butuh model lain (Sonnet / Opus), **kabari dulu** supaya pemilik mengganti model.
- Jangan pernah minta atau terima API key di chat. Key hanya diisi di dalam app.
- **Tes AI:** model gratis langsung jalan; model berbayar **kabari perkiraan biaya dulu**, lalu laporkan biaya asli setelahnya.
- Kalau saldo provider hampir habis atau perlu diisi, kabari pemilik sebelum mulai.
- Uji dulu sebelum terbit. Repo `gaby` tidak ikut diubah saat mengerjakan Jadiin.
- **Repo ini publik.** Foto, wajah, merek, dan video milik pemilik atau orang lain tidak boleh masuk ke repo, contoh, atau tutorial. Kirim langsung lewat chat. Untuk contoh, buat tokoh dan produk karangan.
- Ikon, menu, dan tombol baru dirender dengan `aset/studio.py`. Tampilannya profesional, tidak kekanak-kanakan.
- Tes AI asli memakai kunci OpenRouter yang tersimpan di environment cloud pemilik (kirim kunci palsu, perantaranya yang mengisi). Jangan meminta kuncinya.

## Apa ini
Web app statis (tanpa build, ES modules), GitHub Pages dari `main`: https://hendrikkumala.github.io/Jadiin/
Untuk semua orang yang mau jadi kreator konten tapi belum bisa bikin rencana, cerita, atau video.
Pengguna memakai API key sendiri. Tidak ada server; data di perangkat.

## Yang disepakati (27 Des 2026)
- **Versi 1:** ide → video cerita bergambar, pendek (30–60 dtk), tegak. Download lalu upload sendiri.
- **Tim:** Pencari ide / Inovasi, Penulis, Pelukis, Narator, Editor, Pemeriksa.
- **Ide:** pengguna mengetik idenya (dikembangkan jadi 3 versi) ATAU otomatis (pilih jenis, tim cari ide).
- **Persetujuan:** bawaan per tahap; "Sekali jalan" = tombol tambahan.
- **Proyek per cerita:** karakter + gaya gambar dibuat dan disetujui dulu, lalu dipakai di semua episode.
- **Karakter "tempel":** pose dibuat sekali, latar dihapus, ditempel ke latar adegan. Gratis dan konsisten.
- Karakter harus orisinal (bukan Doraemon dll.). Konten viral: ambil idenya, buat versi baru; bukan retouch video orang.
- **Otak:** pengguna memilih provider dan model sendiri (lihat Tim & provider).
- Menyusul: cari cerita viral, jadwal konten, upload otomatis.

## Proyek, episode, Produser (28 Des 2026)
- **Proyek = serial**: jenis, gaya, durasi, dan `tokoh` tetap; isinya banyak `episode` (`{id, ide, ideas, pilih, cerita, setuju}`). Proyek lama (satu cerita) otomatis jadi episode 1, salinannya di `jadiin.projects.v1`.
- Ciri tokoh dikunci lewat kode (`tokohTetap` + `rapikan`), bukan hanya lewat perintah AI. Tokoh masuk `p.tokoh` saat naskah disetujui.
- **Produser** (`#/tanya`): tombol cepat dihitung dari data (`js/status.js`), tanpa AI dan gratis. Pertanyaan bebas memakai model Produser (bawaannya ikut Penulis); AI mendapat data status + PANDUAN app.
  AI hanya mengusulkan kode tempat (`P1E2`, `TIM`, ...) yang diperiksa `aksi()`. Yang mengubah data ada di `js/perintah.js`, lihat bagian "Perintah lewat chat Produser".
  Kalau fitur app berubah, perbarui `PANDUAN` di `js/produser.js`.

## Hasil tes model Penulis (OpenRouter, 28 Des 2026, naskah 45 detik)
- DeepSeek V4.1 Flash 1214: terbaik, 8–40 dtk, ±$0,0015. Qwen4 35B: 7–16 dtk, ±$0,0003. GPT-6 Luna 10 dtk $0,0007. Claude Haiku 5.5 13 dtk $0,0015. Gemini 3.8 Flash 9 dtk $0,005. Muse Ember 1.1 8 dtk $0,001. Llama 4 Maverick datar.
  Hy4.1 Flash & Qwen3.8 Flash > 75 dtk. Tanda di daftar model: `TANDA` di `js/provider.js`.
- Gratis: Nemotron 3.5 Super jalan tapi naskahnya tidak stabil (42 dtk sampai > 95 dtk), bahasa kadang janggal; GLM 5.3, INTELLECT-4, Particle-1 sering 429 (penuh).
- Tanpa berpikir, Nemotron pernah menulis 7 adegan identik → `berulang()` menolak. Ide tanpa berpikir (6–8 dtk), naskah berpikir singkat. Sebagian model menolak berpikir dimatikan → diulang dengan `effort: low`.
- Model gratis penuh (429): dicoba lagi 4 dtk lalu 10 dtk (`JEDA`). Model `:batch` disembunyikan.

## Tampilan (permintaan pemilik: ikon, menu, tombol harus dirender, tidak kaku seperti "AI slop")
- **Terpilih: A "Studio gelap"** (28 Des 2026). Abu arang, satu aksen oranye, huruf Archivo (OFL), ikon alat studio 3D (`aset/alat/`, dibuat `aset/studio.py`).
  Tanah liat ditolak ("seperti anak-anak") dan sudah dihapus. Jangan pakai emoji, gradasi ungu-biru, kaca buram, kartu seragam.
- Pemilik memakai **tablet lipat mendatar** (lebar tapi pendek, ±1000×505): jangan mengunci tinggi layar. Keluhan "kolom narasi kecil gak kebaca" → kotak tulisan
  selalu mengikuti isi (`tumbuh`), papan adegan digeser halamannya, teks di gambar maks 3 baris & mengikuti ukuran gambar.
- Tampilan app berbeda dari **gaya video** (`js/gaya.js`). Satu proyek = satu gaya. "Seperti foto" di cerita biasa hanya tokoh karangan.

## Tampilan baru (disetujui pemilik lewat sketsa, 31 Desember 2026: "Lebih ok yg baru bro gas")
- Alasan: app dulu terasa seperti deretan formulir. Sekarang tiap layar menonjolkan satu hal: posternya, naskahnya, gambarnya, atau videonya.
- **Halaman depan**: delapan poster (Cerita, Ucapan & momen, Review & banding, Edukasi & sejarah, Iklan produk, Prewedding, Presentasi, Edit video) lalu satu kotak isian. Pengaturan lain ada di panel `<dialog id="atur">` yang dibuka lewat "Ubah"; ringkasannya selalu tertulis di bawah ide (`ringkasAtur`). Template mengisi yang penting dulu di depan (`awalIklan`, `awalEdukasi`, `awalMomen`, `awalUlas`, `awalPrewed`), lalu membuka halaman isian lengkapnya. Templat baru: tambah di `POSTER` dan buat fungsi isian awalnya.
- **Di dalam episode menu utama disembunyikan** (`body.fokus`). Yang ada hanya "Keluar" dan tahapnya: rel di kiri untuk layar 900 piksel ke atas, garis kemajuan di HP.
- **Cerita** dibaca sebagai naskah (`.naskahku`), diedit di panel sebelahnya; di HP panel itu pindah ke bawah adegan yang diketuk (`taruhPanel`). **Gambar dan Suara**: satu gambar besar, semua adegan berderet di bawah (`.pitaadegan`, lebarnya sesuai lama adegannya); tanda "Cek lagi" = ditandai Pemeriksa. **Video**: garis waktu (`.potongan`) yang bisa digeser, tab alat di samping atau di bawah.
- `papan()` dan `layarVideo()` mengembalikan `{ info, dasar, isi }`. `dasar` (deretan adegan atau garis waktu) menempel di atas tombol langkah berikutnya, jadi tidak ada tinggi layar yang dikunci.
- Tombol yang jarang dipakai dilipat di "Lainnya" (`lipat`). Nama tombol langkah: "Ceritanya oke", "Karakternya oke", "Gambarnya oke", "Suaranya oke".
- Di tes: `p.menu()`, `p.atur()`, dan `p.poster()` di `tes/mock.js` untuk berpindah, membuka panel, dan memilih poster.

## Tim & provider (layar `#/tim`)
- Tugas → provider → **model**, disimpan di `jadiin.tim`. "Praktis" = paket (di bawah) / "Atur sendiri" per tugas.
- Kategori: **Gratis / Saldo gratis / Berbayar**. Daftar diambil langsung dari provider; harga hanya kalau datanya ada ("cek harga" / "tergantung akun" kalau tidak).
  Tidak pernah pindah sendiri ke model lain; hanya "Gemini Flash otomatis" yang bergilir antar-Flash. Model berbayar tidak pernah dipilihkan setelah menyambung (Atur sendiri).
- **Penulis** (`js/otak.js`) dan **Pelukis** (`js/pelukis.js`) dipakai sungguhan. **Narator** (`js/narator.js`) juga. **Video** AI hanya lewat OpenRouter (`js/video.js`); provider lain belum bisa dipilih. fal.ai: kunci disimpan saja, belum dites.
- Login PKCE: OpenRouter (`/auth?callback_url`, tukar di `/api/v1/auth/keys`) dan Pollinations (`enter.pollinations.ai/authorize`, tukar di `/api/oauth/token`, tanpa client_id,
  scope `usage`, berlaku 30 hari). Tes sambungan memakai alamat yang tidak membuat apa pun: `/api/v1/key`, `/account/key`, daftar model.
- Claude: hanya API key, versi `2026-10-21` (tidak menerima `temperature`), jawaban lewat `output_config.format`. ChatGPT login: butuh app lokal, lisensi nonkomersial → versi PC.
- Video Pollinations semua `paid_only` (27 Des 2026): Wan 2.2 $0,01/dtk, Seedance 2.0 Fast $0,07, Veo 3.1 Fast $0,08, Kling 4.0 Flash $0,094, Seedance 2.5 $0,103.
- Rencana bungkus: web → APK → PC (Windows), satu isi.

## Karakter & Gambar (28 Des 2026)
- Alur: naskah disetujui → tahap **Karakter** (tiap tokoh digambar sekali, 1:1, latar putih) → disetujui → tahap **Gambar** (satu gambar 9:16 per adegan, gambar tokoh dikirim sebagai contoh). Tokoh + latar digambar sekaligus, tidak ditempel.
- `p.foto[nama huruf kecil] = {id, dari}` dipakai semua episode; `cerita.adegan[i].foto = id`. Berkasnya di IndexedDB `jadiin-gambar` (`js/foto.js`), JPEG maks 1536 px. Menghapus episode/proyek ikut menghapus gambarnya.
- Dua jalan: **Gambar sendiri** (bawaan, gratis: salin perintah ke ChatGPT/Gemini, masukkan hasilnya) atau otomatis (OpenRouter, Google, OpenAI, Pollinations). Tidak pernah pindah ke berbayar sendiri. Perkiraan biaya ada di tombol, biaya asli dicatat di `e.biaya` (hanya OpenRouter yang memberi tahu).
- "Koleksi Jadiin" (karakter/latar siap pakai) **belum dibuat**, jadi tidak ditampilkan.
- Hasil tes per gambar adegan: FLUX 3 Klein $0,009 (7 dtk, konsisten), MAI Image 2.7 Flash $0,013–0,016 (paling hidup), FLUX.2 Klein $0,016 (tempurung jadi dua), Seedream 5.0 Flash $0,018, Gemini 3.1 Flash Lite $0,034. Satu episode 45 dtk dengan FLUX 3 Klein ±$0,08.
- **Jangan kirim kalimat Indonesia sebagai deskripsi adegan**: FLUX menuliskannya ke dalam gambar (6 dari 7 adegan). Pakai `aksi_en`. Catatan pengguna ditaruh paling akhir dan disebut mengalahkan yang lain; tanpa itu diabaikan.
- Ciri benda penting harus ditulis ulang di setiap `aksi_en`, karena pelukis tidak melihat adegan lain.
- Mesin yang menerima sedikit gambar contoh (`maks`) mendapat satu lembar berisi semua tokoh berjajar (`lembarAcuan`).

- Sudut kamera berganti tiap adegan (`KAMERA` di `js/pelukis.js`); tanpa itu semua adegan diambil dari jarak yang sama dan tokohnya berdiri kaku.

## Suara & Video (28 Des 2026)
- **Suara**: satu berkas per adegan, `adegan.suara = {id, detik, kata:[[kata, dari, sampai]], teks}`. `teks` beda dengan narasi = suara basi (`bersuara()` di `js/status.js`). Bawaan: rekam sendiri / file; AI lewat OpenRouter, Google, OpenAI, Pollinations.
- Suara narator tetap satu proyek: `p.narator = {model, suara, acuan}`. **Fish S3 Pro memilih suara acak tiap panggilan** → rekaman pertama dikirim sebagai contoh (`acuan`) untuk adegan lain dan episode berikutnya.
- Hasil tes suara bahasa Indonesia (dinilai model pendengar): Fish Audio S3 Pro **gratis** 8–10 + waktu per kata, dipakai untuk contoh; Gemini 3.8 Flash TTS (Leda) paling hidup ±$0,01/cerita; MAI Voice 2.1 rapi tapi gaya berita; HeyGen gratis kadang berlogat; Fish S2.1 gratis berlogat asing.
- **Video** (`js/film.js`): `siapkan()` sekali, `lukis()` dipakai pratinjau dan file akhir. 1080x1920 30 fps, MP4 H.264 + AAC, dibuat di perangkat lewat WebCodecs (Mediabunny di `pustaka/`, dimuat saat dibutuhkan). Tidak ada `VideoEncoder` → pesan, bukan rusak. Hasil hanya di memori.
- Teks di ±76% tinggi; kamera digeser ke atas supaya wajah tidak tertutup. Kata menyala hanya kalau provider memberi waktu per kata.
- Musik & desir (`js/musik.js`) dihitung dalam kode, bebas klaim hak cipta. Keras hasil ±-14 LUFS.
- Contoh pertama "Bersin Gembul Bikin Pesta" (52 dtk): naskah DeepSeek, 9 gambar + 3 ulang FLUX 3 Klein, suara Fish gratis = **±$0,11**; membuat videonya ±30 dtk di komputer.

## Gerakan: gambar bergerak, semi video, full video (28 Des 2026, permintaan pemilik)
- Alasan: contoh pertama terasa "cerita bergambar". Pemilik mencoba satu adegan di Google Flow dan menilai **2–3 video per short paling pas** → "semi video". Pengguna memilih sendiri (`js/gerak.js`, layar di `js/klip.js`), saat membuat proyek atau di tahap Gambar/Video.
- `e.gerak` / `p.gerak` = `gambar` (bawaan) | `semi` | `video`. Adegan: `vid` (ditandai), `rencana = {awal, gerak[], teks}`, `awal` (gambarnya momen sebelum aksi), `video = {id, detik, foto}`.
- `susunGerak()` (`js/penulis.js`): Penulis memilih 2–3 adegan (pembuka, paling heboh, puncak), menulis **momen tepat sebelum aksi** untuk Pelukis dan satu gerakan per kalimat narasi. `perintahVideo()` memasang gerakannya di detik kalimat itu dibacakan. Dulu tikar sudah jatuh saat narator berkata "melayang".
- Video dibuat AI dari app (bagian "Video AI" di bawah), atau dibuat pengguna di Google Flow / app lain (gratis dari kuotanya), lalu dimasukkan. Suara bawaannya dimatikan, yang kependekan diperlambat (min. 0,6x) lalu ditahan. Tanpa video → gambar bergerak.
- Pratinjau memakai elemen `<video>` (`sinkron`), file akhir membaca bingkainya lewat Mediabunny `CanvasSink`. Belum dites di iPhone.
- **Tinggi tokoh dikunci** (`js/tinggi.js`): Penulis mengisi `tinggi` 5–100, pengguna bisa menggesernya di tahap Karakter (`p.tinggi`). Tanpa ini ukuran Gembul berubah-ubah tiap adegan; dengan ini 6 dari 6 gambar ulang benar.
- Belum ada: tombol otomatis "Jadikan video" lewat OpenRouter (Veo 3.1 Lite ±$0,03/dtk) dengan biaya ditampilkan dulu.

## Pemeriksa (28 Des 2026, permintaan pemilik: "harus ada AI yang verifikasi, baru naik ke user")
- Asal: pemilik menemukan adegan 2 (jagung di meja) tidak nyambung dengan adegan 3 (tikar dan jagung di tanah). `js/pemeriksa.js`.
- **AI hanya mengamati, kode yang membandingkan.** Bertanya "ada yang salah?" ke semua gambar sekaligus tidak bisa dipercaya di semua model yang dicoba (kesalahan tadi terlewat atau mengarang yang lain).
  Pertanyaan kecil per gambar ("jagungnya di mana?") hampir selalu benar.
- **Catatan letak benda**: `cerita.benda[{nama, ciri_en, tunggal, tampak[]}]`, `cerita.mula`, `adegan.catat = {saat, akhir, waktu, teks}`. Akhir adegan = awal adegan berikutnya. `catat.teks` beda dengan narasi = basi.
- Naskah: otomatis setelah ditulis, maks 2 kali, hasil di `cerita.nyambung = {sudah, sisa}`. Naskah disimpan dulu, jadi pemeriksaan yang gagal tidak menghilangkannya.
- Gambar: tiap gambar dilihat sekali (`a.lihat`, `sig` = tanda sudah dilihat). `selintas()` = benda yang hanya muncul di satu adegan dan tidak disebut narasinya; dihitung pasti karena AI kadang membenarkannya.
  Serius → digambar ulang otomatis, hanya adegan itu, maks 2 putaran dan 3 gambar (`MAKS_ULANG`, saklar `tim().perbaiki`). Adegan yang sudah jadi video tidak diganti; catatannya yang menyesuaikan. `a.biar = a.foto` = pengguna membiarkan.
- Video: potret dari bagian yang dipakai (`bingkaiKlip`), hasil di `a.video.lihat`. Tidak ada perbaikan otomatis. Tes klip Flow adegan 1: menemukan sendiri tikar yang jadi dua; setelah dipotong lewat app, temuan itu hilang.
- Model: bawaan ikut Penulis. Terbaik di tes: **GPT-6 Luna** (±$0,0004 per gambar, ±$0,005 per episode). Claude Haiku 5.5 cadangan. MiMo V2.6 Flash dan Qwen4 35B sering salah.
- Tes Gembul: tiga kali dijalankan, menemukan sendiri meja di adegan 2 (setelah `selintas()` ditambahkan), menggambar ulang adegan 2 saja, lolos. Catatan dari AI berbeda tiap kali; yang tidak pasti ditaruh di "Catatan kecil".
- DeepSeek V4.1 Flash kadang berpikir sampai jatah habis dan jawabannya kosong → `bertanya()` mengulang sekali dengan `pikir: 'tanpa'`.

## Potongan video & cadangan (28 Des 2026)
- `a.video.mulai` (detik), `besar` (1–1,5), `potong` ('rata' | 'bawah' | 'atas'). Dipakai pratinjau, file akhir, dan Pemeriksa lewat `bingkai()`/`pasangGambar()` di `js/film.js`.
- `js/cadangan.js`: ZIP tanpa kompresi (`proyek.json` + `berkas/`), CRC dicek, isi disaring dengan daftar putih, id berkas diganti baru, proyek kembar jadi "(salinan)". **Kunci provider tidak pernah ikut.** Data adegan baru harus ditambahkan ke daftar putihnya, kalau tidak akan hilang saat dipulihkan.

## Chat terpandu (2 Januari 2027, permintaan pemilik: "User tinggal ikutin proses diminta masukin aset ... jadi ada prosesnya via chat")
- Di Produser: **Bikin video baru**, **Ubah video**, **Lanjut episode**. Semua jenis video, pertanyaannya satu per satu, asetnya diminta di chat, lalu ringkasan + batas biaya, cerita, kemajuan, dan videonya tampil di obrolan yang sama. Semua pertanyaannya tanpa AI, jadi gratis dan jalan walau AI belum tersambung.
- **Tidak ada jalur kedua**: `js/pandu.js` mengisi draf yang sama dengan formulirnya lewat "pegangan" (`peganganIklan` dst. di `js/layar*.js`, `peganganCerita` di `js/app.js`), lalu memakai `kurang()` dan `mulai()` milik formulir itu. Aturan baru di formulir otomatis berlaku di chat. Isian baru: tambahkan satu langkah di `LANGKAH`. Template baru: tambahkan pegangannya, langkahnya, dan `BARU`.
- `js/kartupandu.js`: pilihan, foto, panel Bahan sendiri, artikel, ringkasan (`isiSekali()`), dan **kartu kerja** yang mengikuti Sekali jalan (`keadaan()`, diperiksa tiap 0,6 detik, diganti hanya kalau berubah). Pekerjaannya tetap `js/sekali.js`, jadi batas biaya dan semua alasan berhenti sama.
- Wajah asli dan rekaman sendiri **tidak lewat chat**: persetujuannya ada di formulir, jadi dari chat pemerannya selalu rekaan.
- Alur yang sedang berjalan disimpan di `jadiin.alur` (sesi), jadi tetap ada setelah login atau dimuat ulang. Pesannya pindah ke ruang proyeknya begitu dimulai.
- "bikin video ..." dibaca `tebakBaru()` tanpa AI; usulan AI memakai `ALUR` di `js/perintah.js`. Dijaga `tes/t52.js`.
- **Tes AI asli, 2 Januari 2027** (satu kalimat di chat, 15 detik, paket Hemat): cerita 38 dtk, sampai MP4 2 menit, $0,0413, hitungan app sama dengan tagihannya. "Minta diubah" dipatuhi tanpa mengubah bagian lain. Kekurangannya di gambar dibetulkan di "Keadaan yang berubah".

## Keadaan yang berubah selama cerita (2 Januari 2027, disetujui pemilik setelah video tes)
- Ditemukan di video tes: narator bilang "lampu mati", gambarnya menyala; ekor yang baru menyala di akhir sudah menyala dari awal; kunang-kunang tanpa sayap. Sebabnya: benda yang dibawa dan hal yang berubah ikut ditulis sebagai ciri tetap tokohnya, jadi gambar contohnya selalu menyala. Pemeriksa menangkapnya ("cocok": false), tapi itu masalah ringan yang tidak digambar ulang.
- `js/keadaan.js`: `adegan.keadaan = { teks, isi: [{ apa, begini, apa_en, begini_en }] }`, ditulis Penulis hanya untuk hal yang berubah (menyala/mati, terbuka/tertutup, kering/basah). Pelukis menerimanya sebagai kalimat yang mengalahkan gambar contoh, Pemeriksa menjawab "begitu / sebaliknya / tidak jelas", dan "sebaliknya" = masalah berat, jadi digambar ulang otomatis.
- Tidak dipakai kalau narasinya diubah pengguna (`teks` tidak sama lagi) atau gambarnya pembuka video AI (`awal`).
- `ciri_en` tokoh hanya berisi yang selalu sama, dan diawali bagian tubuh khas hewannya. Benda yang dibawa tidak boleh masuk ke sana.
- Diuji ulang dengan AI asli, kalimat yang sama: $0,0609, satu adegan digambar ulang sendiri, lampu mati dan ekornya benar di semua adegan. Sisa kekurangan: cahayanya menempel di ujung kaki, bukan di ekor. Dijaga `tes/t53.js`.

## Ingatan proyek (2 Januari 2027, permintaan pemilik: "Harus ada memory setiap project jadi AI-nya inget")
- **Tercatat sendiri** setelah naskah disetujui: yang terjadi, tempat dan benda, dan sifat tokoh yang masih kosong (`catatEpisode()`, `terima(..., true)`). Yang menunggu ketukan pengguna: ide lanjutan dan aturan. **Wajah, suara, dan aturan tidak pernah diubah AI.**
- **Milik pengguna tidak pernah ditimpa**: ingatan yang ditulis tangan (`tangan`) hanya dapat usulan, yang dihapus (`buku.buang`) tidak dicatat lagi, dan tempat otomatis (`oto`) hanya diganti kalau naskah episode itu berubah.
- **Video dari template dicatat tanpa AI** (`catatTemplat()` di `js/ingatan.js`), dari naskah dan formulirnya sendiri: gratis dan tidak bisa mengarang. Penulis template membacanya lewat `ingatProyek()`. Versi pertama tanpa aturan = perintahnya tidak berubah. Template baru: tambahkan di `pokok()` dan sisipkan `ingatProyek()` di perintah penulisnya.
- **Selera**: permintaan perbaikan yang sama dua kali ditawarkan jadi aturan (`catatSelera()`, tanpa AI). "Tidak usah" berlaku seterusnya. Hanya dari ketikan pengguna, bukan dari Pemeriksa. Aturan pengguna tidak mengalahkan larangan lain (mengarang fakta, janji kesehatan).
- **Obrolan Produser satu ruang per proyek** (`obrolan` di `js/simpan.js`, 60 pesan, `''` = Semua proyek). AI membaca 8 pesan terakhir + paling banyak 4 pesan lama yang nyambung + perintah yang sudah dijalankan. Ikut terhapus bersama proyeknya, tidak masuk cadangan.
- Episode yang terakhir dibuka disimpan di `jadiin.terakhir`. Dijaga `tes/t51.js` dan `tes/t15.js`. Belum dites dengan AI asli.

## Buku proyek (28 Des 2026, permintaan pemilik: "tiap project harus ada catatan, memory")
- `js/buku.js` (aturan) dan `js/layarbuku.js` (`#/p/<id>/buku`). `p.buku = {tokoh, dunia, ingatan, aturan, catatan, riwayat, usul, dicatat}`. Sejak 2 Januari 2027 sebagian tercatat sendiri, lihat "Ingatan proyek".
- Setelah naskah disetujui: `catatEpisode()` di belakang layar (bukan `jalankan`). Belum tercatat (halaman ditutup) → baris "belum dicatat" di papan adegan.
- Dibaca Penulis, Pemeriksa (`cocokkan()` → `cerita.buku`), dan Produser lewat `isiBuku()`: hanya bagian yang nyambung + yang terbaru, jadi biaya tidak membesar bersama jumlah episode. Naskah lama yang belum punya ingatan masih dikirim utuh (3 terakhir).
- Tes GPT-6 Luna: 3 naskah benar = 0 salah tuduh, 3 naskah dirusak = 9 dari 9 kesalahan ketahuan. Tanpa kalimat "Episode ini terjadi di waktu lain ...", benda yang pindah tempat dianggap salah.

## Suara tetap per tokoh (28 Des 2026, syarat pemilik: "suara harus sama dari awal episode sampai terus")
- `p.ucap` = tokoh ikut bicara (bawaan: ya untuk semi/full video, tidak untuk gambar bergerak). `adegan.ucap = [{siapa, teks}]`, siapa '' = narator; `adegan.narasi` selalu gabungannya, jadi teks di video dan pengecekan lain tidak berubah (`js/ucap.js`). Pengguna mengeditnya sebagai "Gembul: Maaf, Nek."
- Kartu suara `p.narator` dan `p.suara[nama kecil] = {arah, suara, acuan, ok}`, dibuat dan disetujui di tahap Karakter (`js/kartusuara.js`). Tokoh yang belum disetujui tidak bisa dibacakan. Mengganti suara minta konfirmasi dan menyebut adegan yang harus diulang; episode yang videonya selesai tidak disentuh.
- **Satu proyek = satu model suara** (`p.narator.model/.m/.tetap`). Mengganti Narator di Tim tidak mengubah proyek yang sudah berjalan sampai pengguna mengetuk "Ganti ke ...".
- Dialog satu adegan: tiap ucapan dibuat sendiri, kerasnya disamakan, disambung (`bacaDialog`).
- Fish S3 Pro gratis: tanpa arahan suaranya selalu mirip anak-anak; dengan `arah` jadi berbeda, tapi berubah tiap percobaan ("Cari suara lain"). **Contoh saja tidak cukup menjaga nada** (Nenek 178 Hz → 222–271); contoh + "Keep exactly the same voice, pitch and age ..." → 193–232 dan tetap ekspresif. Saat tokohnya panik nadanya tetap naik, itu wajar.
- Suara bawaan model video selalu dimatikan. Gerak bibir belum ada.

## Paket Praktis & saran model (28 Des 2026)
- **Gambar otomatis di paket Gratis** (`js/gratis.js`, 29 Des 2026): saat gambar dibutuhkan, bilah menawarkan "Gambar otomatis" (login Pollinations, FLUX.2 Klein 4B, ±$0,005 per gambar) atau "Buat sendiri" (`tim.sendiriGambar`). Hanya Pelukis yang diganti; paket tetap `gratis`. Login membawa pengguna kembali ke episodenya (`balik` = `#/p/…`), tanpa `susunPraktis`.
  **Saldo berbayar tidak dipakai tanpa izin:** `jagaSaldo()` membaca `/account/balance` sebelum tiap gambar (`tier` = Quest, `paid`), menghitung juga gambar yang sedang jalan (dua sekaligus) dan angka yang telat turun (10 dtk), lalu berhenti kalau `tier` kurang. Dokumen Pollinations tidak menyebut saldo mana yang dipotong lebih dulu, jadi akun yang punya `paid` ditanya sekali (`tim.izinBayar`), kecuali kuncinya `questPollenOnly`. Jenis kunci itu tidak bisa diminta lewat tautan login.
  Keadaan lain: `questPollenRestricted` (Quest dikunci sampai pembelian pertama), tanpa izin `usage` (saldo tidak terlihat → tidak menggambar), 402 `KEY_BUDGET_EXHAUSTED` = batas login ($5) habis. `seed` acak dikirim karena permintaan yang sama persis dibalas gambar lama. Tes: t25, t23 `otomatis`.
- `PAKET` di `js/tim.js`, model terpilih di `SARAN` (`js/provider.js`). **Gratis** (dipasang otomatis setelah login), **Hemat** (±$0,088 per video 45 detik, harus diketuk pengguna), **Bagus** (±$0,54: Hemat + 2 adegan aksi Mischief 2 + 1 adegan bicara HeyGen Avatar 6 Turbo).
- Mengganti model rekomendasi: ubah `SARAN.model` lalu naikkan `SARAN.versi`. Pengguna Praktis ikut otomatis hanya kalau totalnya tidak naik lebih dari 5%; kalau naik, layar Tim memberi tahu.
- Atur sendiri: di OpenRouter ada tanda "Saran Jadiin" / "Sudah dites" / "Belum dites". Video disaring (`bisaVideo`: `first_frame`, 9:16, 4–10 detik) dengan harga per detik, tapi belum bisa dipilih.
- Model mati / saldo / jatah → tombol "Ganti ke <saran> (harga)". Tidak pernah pindah sendiri.

## Video AI: tombol "Jadikan video" (28 Des 2026, `js/video.js`, layar di `js/klip.js`)
- Harga dihitung dulu dan tertulis di tombol; tanpa harga pasti tombolnya mati. Tidak pernah jalan sendiri. "Buat ulang" bertanya dulu. Jalan Google Flow tetap ada.
- Dua jenis (`adegan.cara`): **aksi** = model Video pilihan (saran Mischief 2) menggerakkan gambar; **bicara** = gambar didekatkan ke wajah tokoh (Pemeriksa mencari kepalanya, `cariWajah` + `bidikWajah`), lalu HeyGen Avatar 6 Turbo menggerakkan bibirnya mengikuti suara yang sudah disetujui. Penulis memilih jenisnya (semi video 3 adegan: 2 aksi + 1 bicara), pengguna bisa mengganti.
- Video bicara hanya selama ucapan satu tokoh (yang terpanjang); bagian narator memakai gambar adegannya. Yang dikirim hanya potongan suara itu (`potongBicara`), jadi murah. `video.di` = detik suara saat klip mulai, dipakai `film.js` supaya bibirnya pas; laju selalu 1. Suaranya diganti (`video.nada` beda) → klip tidak dipakai lagi (`bibirBasi`). Selisih bibir-suara di film uji < 0,05 detik.
- Gambar untuk adegan bicara harus memperlihatkan mulut. Belalai yang menghadap depan menutupinya, jadi ada perintah khusus untuk Pelukis dan pertanyaan "mulut" di Pemeriksa; tidak terlihat = digambar ulang.
- Tidak dibayar dua kali: `Idempotency-Key` dari isi pesanan + `adegan.ke`; nomor pesanan disimpan di `adegan.tugas` sebelum menunggu → halaman tertutup tinggal "Ambil videonya".
- **OpenRouter menahan saldo lebih besar dari harganya selama video dibuat** (3 video $0,35 sempat menahan ±$2,85), lalu dilepas. Permintaan lain bisa ditolak 402 "in-flight requests": itu bukan saldo habis, jadi ditunggu. Karena itu Pemeriksa menonton setelah semua video jadi.
- Video lebih pendek dari adegannya boleh diperlambat (`pilihDetik`, ≥ 0,65x), supaya tidak membayar durasi yang lebih panjang.
- Adu model (adegan bersin yang sama, dan adegan bicara): Mischief 2 $0,10/5 dtk paling hidup dan termurah; HeyGen Video bagus, satu mata sempat putih; Veo 3.1 Lite gerakannya kecil; Grok Imagine Lite bentuk belalai berubah; Wan 3.0 480p baju mengecil. Bibir: hanya Avatar 6 Turbo dan HeyGen Video yang memakai suara kita persis. Tiap model baru dites satu kali per adegan; dua tokoh bicara dalam satu gambar belum dites.
- Tes asli Gembul episode 2 (7 gambar + 3 video, dari app): $0,48, tiga video jadi dalam 41 detik, biaya persis seperti di tombol.
- **Jaminan Avatar 6 Turbo lebih besar dari saldo $5** (31 Des 2026): model itu tidak menerima batas durasi, jadi OpenRouter menahan biaya terpanjangnya dan menolak pesanan dengan 402 `weight_exceeds_budget`, padahal harganya cuma ±$0,2. App menjelaskannya dan menawarkan tombol **"Pakai HeyGen Video"** (`tim().bibirRingan`, tidak pernah pindah sendiri, bisa dikembalikan). HeyGen Video 1: durasi pasti mulai 5 detik, 768p, $0,05 per detik dengan suara contoh (gambarnya tidak ditagih), gambar dan suara dikirim bersama lewat `input_references`; `first_frame` bersama suara ditolak 400. Dua tes asli: selisih bibir dan suara 0,03 detik, badannya ikut bergerak.

## Panduan (28 Des 2026, permintaan pemilik: bukan hanya cara memakai, tapi juga API, model, gratis atau berbayar)
- `js/panduan.js`, alamat `#/panduan/<gratis|praktis|api|model>`. Langkahnya bisa langsung dikerjakan di sana (login, tempel kunci, pasang paket) dan yang sudah beres ditandai. Memakai bagian dari `js/tim.js`, jadi tidak ada dua versi cara menyambung.
- Isi yang hidup: sisa jatah gratis, saldo, dan izin model gratis dari `akun()` (`js/provider.js`); harga paket dan nama model dari daftar provider. Fakta yang ditulis tangan dan perlu dicek berkala: OpenRouter 50 permintaan gratis per hari (1.000 kalau total pembelian $10), biaya kartu 5,5% min. $0,80, OpenAI min. $5.
- Login yang dimulai dari Panduan kembali ke Panduan (`balik` di `jadiin.login`).
- **Tutorial bergambar** (31 Des 2026, permintaan pemilik: "tutorial cara menggunakan penting ini"): `js/tutorial.js`, alamat `#/panduan/<mulai|naskah|iklan|edukasi|momen|prewed|ulas|ppt|edit>`. **Tiap jenis video di halaman depan wajib punya tutorial dan contoh video** (permintaan pemilik 1 Januari 2027, dijaga `tes/t36.js`); tautan "Lihat caranya" ada di tiap formulirnya. Foto layarnya di `aset/tutorial/<id>-<n>.webp`, dibuat ulang dengan `node tes/potret.js [mulai|naskah|iklan|edukasi|momen|prewed|ulas|ppt|edit]` (gratis). **Tampilan yang difoto berubah = jalankan lagi.** Contoh di fotonya karangan (`tes/data/potret`): jangan memakai merek, produk, atau wajah milik pemilik atau orang lain.
- Halaman depan orang baru: `aset/film/contoh.mp4`, potongan 14 detik Gembul episode 2 (dibuat di app). Ikon baru: `rambu`.

## Alur & folder proyek (28 Des 2026, keluhan pemilik: "flow nya agak ngebingungin, karena bisa bolak balik")
- **Satu tombol oranye (`utama`) per layar = langkah berikutnya**, selalu di bilah bawah (`js/langkah.js`). Pengecualian: memilih satu dari tiga ide. Tombol lain `biasa`. Tombol langkah baru ditambahkan di `isi()`, jangan di tengah layar. Dijaga `tes/t23.js`.
- Tahap lama yang dibuka lagi hanya menampilkan "Lanjut ke <tahap kini>". Kabar pekerjaan juga tampil di bilah.
- Yang jarang dipakai (gerakan, nama model, biaya, laporan Pemeriksa yang tenang, usulan Buku) dilipat di "Detail dan pengaturan". Laporan yang perlu tindakan (`dataset.penting`) tetap di atas.
- Belum tersambung → `#/sambung` (`js/sambung.js`): pilih paket + login di tempat, lalu idenya langsung dikerjakan. Rencana disimpan di sessionStorage `jadiin.rencana`; asal sebelum ke Tim di `jadiin.asal` (tombol "Kembali ke episode").
- Gambar sendiri: `pandu()` menuntun satu gambar demi satu gambar; setelah masuk, bagian kosong berikutnya terbuka (`bukaKosong`).
- **Proyek = folder** (`js/proyek.js`): `details.folder` dengan sampul gambar cerita, isinya episode. Episode baru dibuat dari menu Buat (pilihan "Untuk"), bukan formulir di halaman proyek. Nama proyek tanpa `p.nama` = "Serial <tokoh utama>" (`namaBawaan`), supaya tidak sama dengan judul episode. Memindahkan episode antarproyek sengaja tidak ada.
- Tinggi menu bawah = `--nav` di CSS; bilah menempel di atasnya.

## Aplikasi Android (29 Des 2026)
- `android-app/` = Capacitor 9 (butuh Node 24, JDK 21), `id.jadiin.app`, Android 10 ke atas. **Isi web ikut di dalam APK** (`npm run sync` menyalinnya ke `www/`), beda dengan Gaby yang memuat dari GitHub. Data aplikasi terpisah dari web; pindahnya lewat cadangan.
- Satu kode untuk web dan aplikasi. Yang berbeda hanya lewat `js/perangkat.js` (`diApk`) dan `PerangkatPlugin.java`: login di browser HP, simpan ke galeri/Download map "Jadiin", bagikan, salin, layar tetap menyala.
- Login: Google menolak login di dalam aplikasi, jadi situs provider dibuka di browser HP → `masuk-app.html` di GitHub Pages → `jadiin://login?code=...` → halaman dimuat ulang dengan `?code=`, sisanya sama dengan web. **`masuk-app.html` jangan dihapus atau dipindah**, aplikasi yang sudah terpasang bergantung padanya.
- `sesi` = sessionStorage di web, localStorage di aplikasi, karena Android boleh menutup aplikasi selama pengguna login.
- Perakitan: `.github/workflows/apk.yml`, otomatis tiap isi app berubah di `main`: rakit → uji di HP tiruan (`tes/apk.js`) → terbit di Releases `apk-terbaru`. Nomor versi = nomor run; judul rilis harus memuat `#<nomor>` karena dibaca `rilisTerbaru()`.
- **Kunci tanda tangan**: secret `JADIIN_KUNCI` (`sandi:base64 keystore`), cadangannya dipegang pemilik. Kalau hilang, pengguna harus uninstall dan proyeknya hilang. Tidak pernah masuk repo. Tanpa secret, APK hanya diuji dan tidak diterbitkan.

## Hasil uji karakter
- 27 Des 2026, Bolt, `flux.2-klein-4b` + gambar contoh: badan, warna, tas, antena konsisten di 5 pose. Mata jadi dua di 2 pose
  → "Ciri yang tidak boleh berubah" diulang tiap pose; perintah pose tidak menyebut "eyes". **Tes ulang (Boneka 3D): lulus**, mata satu di 5 pose. Sisa serpihan putih di kaki → `cutout.js`.

## Jenis cerita dan bahan sendiri (permintaan pemilik, 30 Desember 2026)
- **Template dipilih lewat poster di halaman depan** (`js/poster.js`, lihat "Tampilan baru"), dulu lewat menu Jenis. `draf.poster` = poster terpilih, `draf.jenis` hanya jenis cerita, supaya pilihan ceritanya tidak hilang.
- Jenis `romantis`, `aksi`, `horor`: tokohnya dewasa dan sopan, laga tanpa darah, horor lewat suasana, bukan sadis.
- **Bahan sendiri** (`js/bahan.js`, `js/kartubahan.js`): tokoh, lokasi, baju, benda. Kosong = dikarang tim, jadi pengguna baru tidak perlu mengisi apa pun. `p.bahan = [{ id, jenis, nama, teks, en, kunci, foto: [id], asli, untuk }]`, `adegan.bahan = [id]`. Sebelum proyeknya ada, disimpan di `draf.bahan` dengan foto titipan.
- Gambar dibaca Pemeriksa sekali (`bacaBahan`) jadi ciri tertulis, lalu gambarnya sendiri dicontoh Pelukis. **Foto lokasi, baju, atau benda yang ada wajah orangnya tidak disimpan**: hanya cirinya yang dipakai, karena orang itu belum tentu setuju.
- Tokoh berupa foto orang mengikuti aturan wajah asli (`js/wajah.js`): dewasa, setuju, dicek, foto pindah ke `p.wajah`, tanda AI di akhir film. Tokoh film atau kartun terkenal ditolak (`milik`).
- Ciri dari pengguna menang: Penulis tidak bisa mengubahnya (`tokohTetap` + `rapikan`), dan naskah yang lupa memakai bahan diminta ulang sekali (`terlewat` di `kurang`). Bahan yang ditambahkan sesudah episode jadi hanya wajib di episode berikutnya.
- Urutan gambar contoh saat menggambar adegan: tokoh, lokasi, baju, benda. Kalau modelnya tidak muat, yang belakang cukup ditulis cirinya (`wajib` di `lukis`). **Lokasi tidak pernah dijajarkan di lembar contoh**, karena jadi terlihat seperti benda kecil di samping tokohnya. Baju yang `untuk`-nya terisi dipasang sekali di gambar tokohnya, jadi tidak dikirim lagi di tiap adegan.

## Efek visual (permintaan pemilik, 30 Desember 2026)
- 27 efek di `js/efek.js`, digambar di kanvas perangkat: tanpa AI, tanpa biaya. Tujuh kelompok: romantis, lucu, aksi, segar (air), horor, suasana, perayaan. Layarnya `js/kartuefek.js`, di tahap Video.
- `e.film.efek`: 'otomatis' (bawaan cerita dan prewedding kartun), 'sendiri', atau 'tanpa' (bawaan Film realistis). **Tidak ada isinya = proyek dari sebelum fitur ini, tetap tanpa efek.** Pilihan per adegan: `adegan.efek = { id, kuat: 1|2|3 }`.
- Otomatis = aturan kata (`efekOtomatis`), dihitung saat dibutuhkan dan tidak disimpan. Efek yang mengejutkan (hentakan, garis kejut, getar, kilat) tidak pernah di dua adegan berturut-turut. Menambah kata: tambahkan juga contohnya di `tes/t31.js`, karena kata yang mirip mudah salah dibaca ("menghujani" bukan hujan).
- **Semua efek harus murni dari waktu film** (acaknya dari `acak`), supaya pratinjau, geser, dan file jadinya sama persis. Efek yang menggeser gambar selalu memperbesarnya sedikit, jadi tepi hitam tidak pernah terlihat.
- **Kilatan paling banyak tiga per detik**, untuk penonton yang peka cahaya. Dijaga `tes/t31.js`.
- Kecepatan: gambar kecil yang dibesarkan selayar penuh itu mahal tanpa kartu grafis (9 sampai 21 ms per bingkai). Lapisan yang diam lewat `pas()` (dibesarkan sekali), awan dan debu lewat `diKecil()`. Efek baru: usahakan di bawah 20 ms di 1080x1920.
- Bunyi hanya untuk hentakan, kilat, dan hujan. `pasangEfek(f)` mencampur ulang suara hanya kalau bunyinya berubah.
- Aksi romantis memakai efek laganya sendiri di `js/film.js`, tidak memakai `js/efek.js`.

## Gerak kamera (permintaan pemilik, 31 Desember 2026: "tambahan angle kamera ... bisa berputar saat film action")
- Enam gerak di `js/kamera.js`: `putar`, `kejar`, `dekat`, `naik`, `goyang`, `pelan`; kosong = Tenang. Satu daftar untuk dua hasil: kalimat perintah di video AI (`kalimatKamera`, lewat `perintahVideo`), dan versi ringannya di gambar bergerak (`kameraGambar`, dipakai `js/film.js`).
- `e.film.kamera`: 'otomatis' (bawaan episode baru), 'sendiri' (`adegan.kamera`), atau 'tanpa'. **Tidak ada isinya = episode dari sebelum fitur ini, tetap tenang.** Sebelum tahap Video `e.film` belum ada, jadi dianggap otomatis. `video.kamera` = gerak yang dipesan; beda dengan pilihannya sekarang = pengguna diberi tahu untuk membuat ulang.
- Otomatis = aturan kata seperti efek. Gerak yang ramai (`HEBOH`) tidak pernah di dua adegan berturut-turut. Menambah kata: tambahkan juga contohnya di `tes/t38.js`.
- **Selalu tenang** (`punyaKamera`, `kameraTerkunci`): iklan, prewedding, album foto, wajah asli, dan adegan bicara. Jangan dilonggarkan tanpa tes asli: wajah, label, dan bibir mudah berubah saat kameranya bergerak.
- Tes asli Mischief 2 (4 klip 5 detik, 4 gambar, $0,44): memutar, mengejar, mendekat cepat, dan naik berhasil, tokohnya tetap sama. Putarannya sengaja hanya seperempat lingkaran. Temuan: tulisan neon di latar jadi huruf ngawur saat diputari (Pelukis sekarang diminta tidak menggambar papan tulisan di adegan `putar`), dan lantainya sempat berganti bahan saat mengejar (kalimatnya sudah ditambah, belum dites ulang). Goyang dan Mendekat pelan belum dites di video AI.
- Pemeriksa Video diberi tahu geraknya, supaya latar yang baru terlihat tidak dianggap kesalahan.
- Tulisan penting di Video edukasi tetap menghindari wajah: `kepalaDiLayar` ikut menghitung gerak dan kemiringannya.

## Cahaya per adegan (permintaan pemilik, 1 Januari 2027: "biar lebih hidup seperti di kota gelap ... ada penyinaran bulan dan lampu kecil")
- Enam suasana di `js/cahaya.js`: `kota`, `kamar`, `alam`, `senja`, `siang`, `tegang`, ditambah `biasa` (perintah lama persis). Pilihannya di tahap Gambar (`js/kartucahaya.js`). Penyebab gambar dulu datar: gaya "Boneka 3D" meminta "even lighting"; kata itu dibuang (`tanpaRata`) kalau adegannya punya cahaya.
- `adegan.cahaya` = pilihan pengguna (kosong = otomatis), `adegan.sinar` = cahaya saat gambarnya dibuat (kosong = gambar sebelum fitur ini). Beda = diberi tahu untuk menggambar ulang (`cahayaBasi`).
- Otomatis dibaca dari `latar_en`, **hanya waktu dan jenis tempatnya**, supaya adegan di tempat dan waktu yang sama cahayanya sama. Karena itu Penulis wajib menulis waktunya di tiap `latar_en`. Waktu tidak diketahui = `biasa`, tidak ditebak. Menambah kata: tambahkan juga contohnya di `tes/t39.js`.
- Perintahnya dua bagian: `kalimatCahaya` setelah tempat, `rasaCahaya` setelah gaya. **Benda (api, kunang-kunang, layar HP, lampu) hanya disebut kalau ada di adegannya**, supaya Pelukis tidak menambah benda. Tanpa tokoh = wajah dan rambut tidak disebut, supaya tidak muncul orang.
- Wajah selalu kena satu cahaya. Cerita anak: malam biru tua yang hangat, tidak pernah `tegang` sendiri. Kota malam selalu digambar tanpa papan tulisan.
- Video AI: `cahayaHidup` ditambahkan hanya kalau `sinar` ada, jadi perintah untuk gambar lama tidak berubah. Tanpa kilatan tiba-tiba.
- Tidak berlaku untuk iklan dan prewedding (punya aturan cahaya sendiri) dan album foto (`punyaCahaya`).
- Gaya datar (Kartun, Komik, Pixel, Buku dongeng: `DATAR`) memakai kalimat sendiri: gayanya disebut di awal perintah (`sebutGambar`), latarnya wajib segaya dengan tokohnya, cahayanya bidang warna, tanpa kabut. Tes asli: jalan malam di gaya Kartun latarnya setengah seperti foto **juga tanpa kalimat cahaya**, jadi itu kelemahan gayanya, bukan akibat cahayanya. Setelah diperbaiki lebih menyatu, tapi aspal basahnya masih agak nyata.
- Tes asli (23 gambar FLUX 3 Klein dan 1 klip Mischief 2, $0,31): keenam suasana di Boneka 3D, kota malam di Kartun, Anime, Buku dongeng, dan Seperti foto, siang di Kartun. Cahaya HP sekarang benar-benar mengenai wajah, dan papan toko di kota malam bersih dari huruf ngawur (pelat motor kadang masih). Lampu dan kabutnya hidup di video, wajahnya tetap sama. Belum dites asli: Komik, Pixel, Tanah liat, Film lukisan, dan video selain kota malam.

## Template dan Custom di semua jenis video (permintaan pemilik, 1 Januari 2027: "jangan di bikin baku, tapi ada template yg bisa di pilih user juga, dan pilihan custom untuk bebasnya")
- Semua jenis video punya: template siap pilih, pilihan **Custom**, kotak **"Maunya seperti apa?"** (`js/kotakmau.js`), dan tombol **"Carikan ide"** (tiga ide berbeda, `carikanIde` di `js/mau.js`). Template hanya mengisi bawaannya; semuanya tetap bisa diubah. Custom wajib menulis maunya, karena tidak ada arahan lain.
- **Keinginan pengguna selalu menang** atas arahan template (`aturanMau`). Yang dilarang ("tanpa kembang api", "jangan ada hujan") dijaga kode, bukan hanya diminta: `larangan()` membacanya, `tanpaLarangan()` membuang kalimatnya dari perintah gambar, `masihAda()` menagih Penulis sekali, dan hiasan, musik, serta efeknya ikut dimatikan. **Yang dilarang tidak pernah disebut ke Pelukis**, karena Pelukis menggambar semua yang disebut. Menambah benda: satu baris di `BENDA`, dan contohnya di `tes/t40.js`.
- Ide AI tidak boleh seragam: ide yang sudah pernah muncul dikirim lagi sebagai daftar yang tidak boleh diulang.
- **Ucapan & momen** (`js/momen.js`, `js/salam.js`): Ulang tahun, Anniversary, Lebaran, Imlek, Tahun Baru, Natal, Kenang-kenangan, Custom. Tulisan, hiasan, dan musik kartunya ikut ceritanya atau dipilih sendiri. Shio dihitung app dari tahunnya, bukan oleh AI.
  - **Untuk ucapan ulang tahun usaha atau keluarga (permintaan pemilik, 2 Januari 2027)**: (1) **Teks saja** bisa dipilih sejak formulir atau chat (`e.momen.sunyi` → `e.sunyi`), jadi tahap Suara dilewati dan Penulis menulis kalimat untuk dibaca; memasukkan suara mematikannya. (2) Ucapan digambar AI memakai **Bahan sendiri** (`p.bahan`) yang sama dengan Cerita, untuk foto tempat dan barang. Gaya "Nyata" tetap tidak ditawarkan di Ucapan, supaya orang sungguhan tidak digambar realistis. (3) **Lagu ulang tahun** (`ultah` di `js/musik.js`, lagunya sudah milik umum, temponya menyesuaikan lama video) jadi bawaan acara ulang tahun (`rayaUltah()`), tidak ditukar Penulis, dan tidak ditawarkan ke acara lain.
- **Review & banding** (`js/ulas.js`, `js/naskahulas.js`, `js/layarulas.js`, `js/kartuulas.js`, `js/filmulas.js`): Review, A lawan B, Peringkat, Custom. `e.ulas` = catatan pengguna. Susunan adegannya dihitung app (`kerangka`), jadi kekurangan dan kesimpulan tidak pernah hilang. **Harga, angka, dan pengalaman memakai hanya dari catatan pengguna**: `ragu()` menandai yang tidak ada asalnya dan yang "sudah kupakai" padahal tidak ditulis. Nama, poin, dan skor digambar app.
  - Layar terbagi dua = SATU gambar yang terbelah (tes asli: selalu tepat di tengah). Di layar tegak semua tulisannya menempel di garis tengah, karena kepala orang hampir selalu ada di bagian atas tiap sisi.
  - Kalau hal yang tercatat untuk keduanya habis, poin sisanya "Nilai plus": kelebihan yang satu lawan kelebihan yang lain, hasilnya seri. Tanpa aturan ini Penulis berkata "catatannya belum ada" di videonya (`hampa()` menjaganya).
- **Prewedding** punya empat template: Beberapa kehidupan, Aksi romantis, **Kisah kalian bertemu**, dan **Custom**. Dua yang terakhir memakai mesin cerita biasa (`e.momen.jenis` = 'temu' | 'kisah', bukan `e.pw`), dengan pasangannya sebagai tokoh terkunci di `p.bahan`. Di "Kisah kalian bertemu" yang tidak ditulis tidak boleh dikarang.
- **Edukasi & sejarah**: bentuk Custom mengubah cara menyampaikan, bukan faktanya. Bentuk **Sejarah** menampilkan tahun besar di layar (`papanTahun`, `lukisTahun`) dengan garis waktu; tahunnya harus urut maju (`urutTahun`) dan tetap dicocokkan dengan sumbernya.
- **Iklan** Custom: `c.produk.rasa_en` (tampilan) dan `.musik` ditentukan Penulis dari keinginan pengguna. Aturan label produk dan larangan janji tidak ikut longgar.
- **Cerita** Custom: `p.jenis = 'sendiri'` dan `p.jenisTeks` (`js/jeniscerita.js`). Musik, efek, kamera, dan cahaya memakai jenis siap pilih yang paling dekat dari katanya (`rasaJenis`).
- **Durasi** (`js/durasi.js`, permintaan pemilik 1 Januari 2027): 15, 30, 45, 60, 90 detik, atau Custom 10 sampai 90 yang diketik sendiri (`kolomDurasi`). Iklan: 15, 30, 45, 60, atau Custom. Semua formulir, Penulis, perkiraan biaya, dan cadangan memakai berkas itu; jangan menulis daftar durasi di tempat lain.
  - Jumlah adegan dan kata dihitung dari satu rumus yang diukur dari video asli: 2 kata per detik, jeda 0,9 detik per adegan, 1 detik di akhir. Dulu 30, 45, dan 60 detik jadi 37, 54, dan ±75 detik. Diuji dengan suara gratis asli: 15 jadi 14,8 detik, 30 jadi 29,7, 90 jadi 83, belum termasuk kartu penutup (4 sampai 6 detik).
  - Iklan 15 dan 30 detik memakai ukuran lama yang sudah dites asli; yang lain mengikuti `ukuranIklanDetik`.
- Tes asli (DeepSeek V4.1 Flash, FLUX 3 Klein, Fish gratis, $0,26): delapan naskah (Tahun Baru tanpa kembang api, Imlek kuda ke kambing, Natal dari ide AI, kereta lawan bus, kisah bertemu, sejarah, iklan detektif, komedi detektif), dan empat di antaranya sampai MP4. Naskahnya $0,001 sampai $0,006 per video. Videonya belum dites: iklan Custom, prewedding kisah, cerita Custom.

## Tujuh fitur (permintaan pemilik "masukan semua", 31 Desember 2026)
- **Alat di tahap Video ada di tab** (`js/kartuvideo.js`): Adegan (hanya kalau ada adegan video), Teks, Musik, Kamera, Efek, Sampul, Layar. Isian kartu penutup dilipat di tab Teks, dan sampul tampil di tempat videonya. Bukan satu halaman panjang. Tab yang terbuka diingat per episode; daftar video adegan yang baru muncul langsung dibuka. Kelas CSS-nya khusus (`.kotaksampul`, bukan `.sampul` yang dipakai folder proyek).
- **Gaya teks** (`js/gayateks.js`): 6 gaya, 6 warna. Kata yang diucapkan menyala dari `b.kata` (perkiraan waktu per kata, meleset sekitar 0,08 detik di tes). Semua gambar film murni dari waktunya: detik yang sama selalu menghasilkan gambar yang sama.
- **Ukuran dan letak teks** (permintaan pemilik 1 Januari 2027; `film.besarTeks`, `film.letakTeks`): Kecil, Sedang, Besar; Bawah, Agak naik, Hampir tengah, atau digeser sendiri (angka = tinggi titik tengahnya di layar, 0 paling atas). Tanpa pilihan, gambarnya sama persis seperti sebelum fitur ini ada, dan letaknya otomatis di iklan dan perbandingan (`teksDiAtas`, `teksRendah`); pilihan pengguna selalu menang. Semua baris dijepit di dalam layar dan kata yang terlalu panjang dikecilkan. Tulisan penting di edukasi pindah kalau tempatnya dipakai. Aksi romantis hanya ukurannya, prewedding lain tidak ikut. Di HP ada contoh kecil di sebelah pilihannya karena pratinjau besarnya tergulung ke atas; di layar lebar contoh itu disembunyikan. Pengaturan film yang baru harus masuk `filmAwal`, `filmIklan`, dan `kunciVideo` di `js/studio.js`, serta `filmS` di `js/cadangan.js`.
- **Lagu sendiri** (`js/lagu.js`): disimpan di perangkat, hanya potongan yang dipakai yang dibuka (`pustaka/mediabunny.min.mjs`, cadangannya `decodeAudioData`), karena membuka lagu utuh di HP bisa menghabiskan memori. Filenya dihapus hanya kalau tidak ada episode yang memakainya (`laguDipakai`). Selalu ada kalimat soal izin lagu. **Jangan menyediakan atau mencarikan lagu terkenal.**
- **Sampul** (`js/sampul.js`): judul digambar app, bukan AI, supaya tidak ada huruf yang salah. `kilas` = sampul tampil 0,5 detik terakhir, untuk dipilih sebagai sampul di TikTok.
- **Bentuk layar** (`js/bentuk.js`): `p.bentuk = 'datar'` mengubah perintah gambar dan video ke 16:9 sejak awal; `e.film.bentuk` hanya mengubah hasil akhirnya (gambar yang beda bentuk ditaruh di tengah dengan latar kabur).
- **Video momen** (`js/momen.js`, `js/naskahmomen.js`, `js/layarmomen.js`): ulang tahun, anniversary, Lebaran, kenangan, ucapan lain, ditutup kartu ucapan (`js/salam.js`). **Foto album tampil apa adanya dan TIDAK PERNAH dikirim ke AI, termasuk ke Pemeriksa**: Penulis hanya menerima keterangannya. Itu sebabnya foto anak boleh. "Digambar AI" tidak menawarkan gaya realistis. Album tidak punya tahap Ide, Karakter, dan Gambar.
- **Contoh hasil** (`js/contoh.js`, `aset/film/contoh*.mp4`): videonya baru diunduh setelah diketuk, dan hanya satu yang berputar. `datar: true` = filmnya mendatar. Jangan memakai wajah orang sungguhan di contoh. "Sekar dan Raka" dan "Kereta lawan bus malam" berasal dari tes AI asli, pemerannya karangan.
- **Rencana seminggu** (`js/rencana.js`): `p.rencana` = 7 ide; ide yang dipakai mendapat `ep` (id episodenya).
- Menu Jenis bersama (`js/jenis.js`) sudah dihapus, diganti poster di halaman depan.

## Template Iklan produk (permintaan pemilik, 31 Desember 2026)
- Alur: Data → Cerita → Gambar → Suara → Video, tanpa tahap Karakter (`e.karakterOk` diisi saat naskah disetujui). Data di `e.iklan`, aturan di `js/iklan.js`.
- **Bentuk dan label produk tidak boleh berubah.** Foto produk (1–3) dikirim sebagai contoh di tiap adegan yang ada produknya. Pemeriksa (`tilikProduk`) hanya membaca isi gambar; kode yang membandingkan tulisannya dengan label asli. Salah = digambar ulang otomatis satu kali. Label di botol yang miring masih bisa meleset.
- Pelukis yang paling tepat menyalin label di tes: `openai/gpt-image-2.6-flare` (±$0,04–0,06 per gambar). Ditawarkan di formulir, tidak pernah dipasang diam-diam.
- **Tanpa janji karangan**: `janji()` menandai "menyembuhkan", "terbaik", dan sejenisnya, di isian dan di naskah.
- **Supaya seperti foto sungguhan, bukan AI** (permintaan pemilik): perintah gambarnya memakai cahaya dan lensa nyata, dan `js/filmiklan.js` memberi filter film (Film, Dingin segar, Hangat, Tanpa) dengan butiran halus. Filter tidak boleh menggelapkan produk.
- **Teks tidak boleh menutupi label**: di adegan produk teksnya pindah ke atas (`teksDiAtas`), memakai letak label dari Pemeriksa (`a.tilik.letak`).
- Contoh kalimat di perintah Penulis disalin mentah-mentah oleh modelnya ("Panas. Haus", lapangan basket untuk jus pagi). Jangan menulis contoh kalimat atau tempat di sana.
- Biaya asli: iklan 30 detik, 8 gambar, 7 klip Mischief 2 = ±$1,2 di luar gambar yang diulang. Contoh publik memakai produk karangan "Kebun Pagi".

## Template Video edukasi (permintaan pemilik, 31 Desember 2026)
- Alur: Data → Cerita → Karakter → Gambar → Suara → Video. Data di `e.edu`, aturan di `js/edukasi.js`. `adegan.fakta` = sumber dan kutipannya, `adegan.papan = { besar, kecil, letak }` = tulisan penting di layar.
- **Faktanya hanya dari sumber**: artikel Wikipedia Indonesia yang dicentang pengguna, atau "Materi sendiri" (asalnya wajib ditulis). Penulis menyalin kutipannya, Pemeriksa membandingkan artinya, dan **kode memastikan** kutipannya memang ada di sumber dan angkanya sama. Yang gagal ditandai "Perlu dibetulkan". Kalimat diubah = dicocokkan lagi.
- Kartu penutup selalu menulis sumbernya. Topik kesehatan selalu memuat "Info umum, bukan pengganti dokter", dan janji seperti "menyembuhkan" ditandai.
- **Tokohnya yang mengajar lewat adegan lucu, narator paling banyak 60% kata** (`ucapEdukasi`). Naskah asli pertama kaku karena naratornya membacakan isi gambar.
- Tulisan penting digambar app, bukan AI, dan dihindarkan dari wajah: Pemeriksa Gambar mencatat letak kepala (`a.lihat.kepala`, hanya di edukasi), lalu `letakPapan` menghitung letaknya di layar selama kameranya bergerak. Pengguna bisa memilih Atas atau Bawah.
- Benda yang dipegang tokoh yang tidak ada di adegan itu, atau yang ada di ruangan lain, tidak disebut ke Pelukis (`diTempatLain` di `js/pemeriksa.js`, berlaku untuk semua cerita). Dulu muncul tangan memegang HP tanpa orangnya.
- Contoh publik "Otakmu Lembur" (tokoh karangan Oto dan Raka): 60 detik, 7 gambar, 2 adegan bicara, 1 aksi, suara gratis. Biaya asli $0,77 termasuk naskah dan 4 gambar yang diulang.

## Template Prewedding lintas zaman (disetujui pemilik, 30 Desember 2026)
- Proyek dengan `p.templat = 'prewedding'` dan episode dengan `e.pw`; bentuk datanya ditulis di atas `js/zaman.js`. Semua cabangnya lewat `prewed(e)` atau `a.babak`, jadi cerita biasa tidak berubah.
- **Hasil Kartun: cirinya saja, bukan fotonya.** Foto dibaca AI sekali jadi ciri tertulis lalu dibuang; pelukis tidak pernah menerima fotonya. Alasannya: di tes, foto yang dikirim ke model gambar jadi wajah foto yang ditempel di badan kartun, dan badannya seperti anak kecil. Izin dan pernyataan dewasa wajib dicentang tiap kali app dibuka. Foto dengan lebih dari satu wajah atau orang yang tidak jelas dewasa ditolak. Gaya "Seperti foto" tidak ditawarkan di sini.
- Warna kulit ditulis dengan istilah pasti (kuning langsat = fair warm beige, dan seterusnya), karena "cokelat muda" digambar terlalu gelap.
- Tiap kehidupan: orang pertama sendiri, orang kedua sendiri, lalu bertemu. Pertemuan digambar dulu (`urutanGambar`) dan jadi contoh baju untuk dua gambar sendirinya. Alas kaki wajib disebut di baju, dicek pasti di `kurangZaman`.
- Pemeriksa Zaman (`tilikGambar`) mengecek orangnya lengkap, terlihat dewasa, serta baju dan benda cocok dengan tahunnya. Penjaga kesinambungan benda tidak dipakai, karena tiap zaman memang berbeda tempat.
- Video: semua pertemuan kecuali yang terakhir, ditambah pernikahan. Tanpa narator, jadi tanpa tahap Suara; lamanya tetap (`LAMA`), diambil dari video contoh yang disukai pemilik.

### Hasil "Film realistis" (disetujui pemilik, 30 Desember 2026)
- `p.gaya = 'film'` (`FILM` di `js/gaya.js`, tidak muncul di pilihan gaya halaman depan). Semua cabangnya lewat `nyata(p)`. Semua adegan jadi video AI (`e.gerak = 'video'`), lamanya `LAMA_FILM`.
- **Pemerannya orang rekaan atau wajah sendiri dari foto** (`js/wajah.js`, keputusan pemilik 30 Des 2026: "App kita harus dibuat bisa melakukan ini"; menggantikan aturan lama yang melarang wajah asli). Pilihannya per orang. Syarat yang tidak boleh dilonggarkan:
  - Hanya orang **dewasa** yang **setuju**. Centang izin per orang tidak disimpan di draf, jadi ditanya lagi tiap kali app dibuka. Waktunya disimpan di `p.izin`.
  - Tiap foto dicek `bacaCiri(..., film = true)`: satu wajah, dewasa, jelas, bukan potongan film, TV, poster, atau majalah. Kalau Pemeriksa tidak bisa melihat gambar, fotonya ditolak. Artis dilarang lewat teks di formulir.
  - Foto hanya masuk lewat formulir atau "Foto aslinya" di tahap Karakter. Tidak ada tombol memasukkan gambar bebas di proyek film (`alatGambar`).
  - Kartu penutup film selalu menulis `TANDA_AI`, dan tagarnya membawa #dibuatdenganAI.
- Alur wajah: foto (maks 3) → "foto pemeran" di tahap Karakter (`perintahPemeran` dengan `JAGA`) → pengguna membandingkan dan menyetujui → gambar pemeran itu yang dicontoh di semua adegan, bukan foto aslinya. Di tes 30 Des 2026 cara ini sama miripnya dengan mengirim foto asli, dan ekspresinya paling wajar.
- `JAGA` (jangan melangsingkan, mempercantik, atau mengubah umur) wajib ada di setiap perintah. Orang dengan wajah sendiri tidak boleh ditulis "fictional" (`sosokFilm`).
- Model wajah: `MESIN_WAJAH` di `js/provider.js` = FLUX 3.1 Image dengan `quality: 'high'`, $0,0225 per gambar. Kalah mirip di tes: Seedream 5.5 ($0,028), Nano Banana 2.1 ($0,043). Ditawarkan lewat tombol (`saranMesin`), tidak pernah pindah sendiri. Video: Mischief 2 menjaga wajah dari gambar pertamanya.
- Foto di formulir dicatat di `jadiin.titipan` dan dibersihkan setelah sehari kalau formulirnya ditinggalkan (`sapuTitipan`). Menghapus proyek ikut menghapus fotonya. Foto pengguna tidak boleh masuk repo ini.
- `e.pw.rekam`: kehidupan terakhir dan penutupnya (4 adegan, `a.rekam`) diisi rekaman HP pasangannya. Rekaman hanya dipotong dan disamakan warnanya di perangkat; tidak pernah dikirim ke Pelukis, Videografer, atau Pemeriksa. `a.foto`-nya potongan gambar dari rekaman itu, hanya untuk ditampilkan. Persetujuan keduanya wajib dicentang.
- Penyamaan warna (`f.nyata` di `js/film.js`): lapisan hangat tipis dan pinggir gelap di semua adegan. Bintik film sengaja tidak dipakai, karena file-nya jadi dua kali lebih besar.
- Lebih dari 6 klip dibuka bergiliran di pratinjau (`k.sedikit` di `js/film.js`), karena HP tidak sanggup membuka belasan video sekaligus.
- Pelajaran dari tes asli: asal orangnya harus disebut di `ciri_en` (tanpa itu wajahnya jadi Eropa), tahi lalat jangan dipakai (jadi banyak), dan "no glasses" di baju membuang kacamata. Pemeriksa Video untuk Prewedding hanya mencari kerusakan gambar; dulu ia menegur semua klip karena detail kecil di kalimatnya tidak terlihat.

### Hasil "Aksi romantis" (disetujui pemilik, 30 Desember 2026)
- Tetap `p.gaya = 'film'`, jadi semua aturan pemeran di atas berlaku. Tandanya per episode: `e.pw.aksi` (`aksi(e)`), dan `e.pw.benda` = benda pengikat (`BENDA`) yang warnanya juga dipakai kain penyapu layar. Contoh yang disukai pemilik: "Pita Merah".
- Tiap kehidupan 4 adegan (`dia1`, `dia2`, `temu`, `dekat`), kecuali yang terakhir 3, ditambah `nikah`: jadi `4n` klip. 3 sampai 5 kehidupan (`BATAS_AKSI`), supaya videonya di bawah 90 detik.
- **Ada narator**, satu-satunya hasil Prewedding yang punya tahap Suara (`bisu(e)` = tanpa narator). Pencerita = orang pertama; kalimat kosong boleh. "Teks saja, tanpa narator" = `e.sunyi`, supaya pengguna gratis tidak tertahan.
- Aturan kalimat (keluhan pemilik: "Mi panjang, hati lebih panjang" agak aneh): kalimat utuh yang saling menyambung, menceritakan perasaan yang tidak terlihat, tanpa permainan kata, paling banyak 14 kata, angka ditulis huruf. Dicek pasti di `kurangAlur`.
- **Naskahnya ditulis dua langkah** (`tulisAlur`, lalu `dasarAksi`), hasil tes asli 30 Desember 2026: kalau alur dan gambar ditulis sekaligus, jawabannya terpotong (12.000 token habis untuk berpikir), kalimatnya kepanjangan, dan perannya biasa saja. Langkah 1 = alur, peran, dan kalimat narator. Langkah 2 = baju, tempat, dan gambar; kalimatnya ditempel dari langkah 1 (`gabungAlur`), jadi tidak bisa berubah. Jatah jawabannya dilebihkan lewat `jatah` di `tanya`.
- **Gambarnya tidak boleh kaku.** Temuan tes asli: Penulis selalu meminta "full body", jadi semua orang berdiri berpose; helm dan ikat kepala menutupi wajah; dan kata "warm smile" di ciri pemeran membuat mereka tersenyum di tengah duel. Sekarang jarak kamera ditentukan `lensaAksi` (Penulis hanya diberi tahu), kostumnya megah tanpa penutup kepala (kecuali berhijab), dan ciri pemeran tidak boleh berisi ekspresi. Jarak kamera ditulis di awal DAN akhir perintah, dan untuk adegan dekat disebut bahwa kaki ada di luar gambar; kalau hanya di akhir, modelnya tetap menggambar sampai sepatu. Warna baju tidak boleh sama dengan benda pengikat. Judul kehidupan tampil di antara wajah dan narasi, bukan di atas: menyuruh modelnya mengosongkan bagian atas hanya berhasil di 2 dari 4 gambar.
- Rasa film di Aksi romantis datang dari dua tempat: `CAHAYA_AKSI` di `js/zaman.js` (cahaya dari samping atau belakang, latar kabur, wajah punya sisi gelap) dan `warnaAksi` + `butirFilm` di `js/filmaksi.js` (kilau hangat, bayangan sejuk, sorot bergeser, butiran 24 kali per detik). Tanpa keduanya hasilnya terlihat seperti gambar komputer.
- Suara gratis kadang mengulang-ulang kalimatnya (9 kata jadi 15 detik). `pasangSuara` menolaknya, dan `bacakan` mengulang sekali sendiri kalau suaranya gratis. Yang berbayar menunggu pengguna.
- Musik bawaannya **Romantis** (piano dan senar gesek, 66 ketukan per menit), karena video contoh kedua dari pemilik memakai lagu cinta pelan. Megah tetap bisa dipilih. Lagu aslinya tidak ditiru.
- **Baju pengantin** (`e.pw.gaun`, `GAUN`, semua hasil Prewedding) dipilih di formulir, bawaannya gaun putih. Permintaan pemilik: jangan otomatis kebaya. Tidak ada pilihan kalau penutupnya direkam sendiri.
- Kalimat pertama adegan 1 adalah **pembuka**: dibacakan selama enam kelebatan adegan seru dari belakang. Karena itu tidak ikut dihitung di `lamaBabak`; kalau ikut, app memesan klip 10 detik dan biayanya dua kali lipat.
- Lama adegan mengikuti suaranya. Efek (hentakan, kain, bara, kelopak, cahaya) ada di `js/filmaksi.js` dan digambar di kanvas tanpa `filter`, karena Safari tidak mendukungnya. Gambar dan bunyi hentakan memakai daftar waktu yang sama (`hentakan`).
- Klipnya dipesan dengan bunyi (`generate_audio: true`), kecuali model yang harganya lebih mahal kalau berbunyi (`bunyiMahal`). Bunyinya dipakai pelan di bawah narator.
- Kelebatan pembuka punya elemen video sendiri di ujung `f.klip`, jadi satu klip bisa tampil di dua waktu. Waktu membuat MP4, dekoder klip yang sudah lewat langsung dilepas.

### "Komposisi film" (permintaan pemilik, 1 Januari 2027: "karakter yang agak memenuhi layar ... di contoh ini pemandangan, komposisi karakter, background lokasi, selendang agak melayang")
- Pilihan "Komposisi gambarnya" di template Beberapa kehidupan, untuk Kartun dan Film realistis: `e.pw.komposisi = true` (`komposisi(e)`). Tidak ada isinya = "Dekat ke tokoh", perintah lama persis. Aksi romantis tidak ikut. Bawaannya tetap "Dekat ke tokoh", karena lebih murah.
- Tiap kehidupan: `luas` (pemandangan, tokoh kecil sekali), `dia1`, `dia2`, `detail` (tangan, kaki, atau ujung kain, tanpa wajah), `temu`. Jadi `5n + 1` gambar. Kehidupan yang direkam sendiri tetap memakai susunan lama. Lamanya `LAMA_KOMPOSISI`, enam kehidupan tetap di bawah 90 detik.
- **Pemandangan dan detail digambar tanpa contoh wajah** (`tanpaWajah`). Di tes Hutan Bambu, contoh wajah apa pun membuat tokohnya memenuhi 60 sampai 85% layar. Pemeriksa mengecek orangnya tidak terlalu besar dan wajahnya tidak ikut di gambar detail.
- Kainnya harus sudah melayang di gambarnya (`ANGIN`): kain yang diam di gambar juga kaku di videonya. Klipnya diminta berangin terus, dan gerakan terakhir diteruskan sampai akhir.
- **Dua adegan sendirinya dipotong berselang-seling** (`silang` dan `tukarWaktu` di `js/filmzaman.js`): adegannya tetap urut di data, hanya waktu tampilnya yang ditukar. Semua yang membaca waktu film (`lukis`, `sinkron`, pembuat MP4, bunyi efek, garis waktu) lewat `f.tukar`.
- Gambar detail tidak dijadikan video walau Film realistis, karena tampilnya hanya 1,3 detik.
- Penulis asli dua kali menukar orang 1 dan orang 2 di satu kehidupan, pernah di ceritanya saja. `yangMana()` membaca siapa yang diceritakan kalimatnya, lalu `rapikanSendiri()` menukarnya kembali tanpa bertanya lagi ke AI. **Cerita dan gerakannya diperiksa sendiri-sendiri.**
- **Tes gambar asli dari app** (1 Januari 2027: Chang'an 750, Saint Petersburg 1812, Jakarta 2026, FLUX 3 Klein). Putaran pertama ($0,166) cantik tapi komposisinya salah; putaran kedua ($0,25 termasuk 7 gambar coba) benar semua dan Pemeriksa tidak menemukan masalah berat. Pelajarannya, **jangan dilonggarkan tanpa tes asli**:
  - **Gambar pertemuan tidak dikirim sebagai contoh** (`contohBaju` = kosong di Komposisi film). Kalau dikirim, jarak kamera, pose, dan latarnya ikut tersalin, dan sisa baju pasangannya tertinggal. Cukup wajahnya; bajunya dari tulisan, dan ternyata tetap sama. Pemeriksa masih membandingkan bajunya dengan gambar pertemuan.
  - **Yang di luar layar jangan disebut.** Sepatu, celana, ujung baju, atau "tujuh setengah kepala" membuat Pelukis menggambar seluruh badan (`tanpaSepatu`, `tanpaBawahan`, `bajuDekat`). Pelukis juga selalu satu langkah lebih jauh dari yang diminta: minta wajah memenuhi layar, hasilnya sampai dada.
  - **Pemandangan:** tempatnya dulu, orangnya belakangan dan pendek, bajunya hanya warna (`bajuJauh`), tanpa kata tentang kulit, rambut, atau lensa kabur. Diminta seperdelapan, hasilnya seperlima sampai sepertujuh tinggi layar. Naskahnya tidak boleh menyebut orang lain di sana.
  - Tiap kehidupan punya satu adegan setengah badan dan satu wajah dari dekat (`SUSUNAN`).
- **Pemeran rekaan tanpa kacamata** kalau ada kehidupan sebelum 1850 (`lepasKacamata` di `js/prewed.js`), kecuali pengguna menulis "kacamata". Berlaku di semua Film realistis, bukan hanya Komposisi film. Wajah asli tidak diubah. "Southeast Asian facial features" di `ciri_en` perlu; tanpa itu pemeran prianya dua kali tidak terlihat seperti orang Indonesia.
- **Tes video asli dari app** (13 klip Mischief 2, $1,30, 5 menit, film 48 detik): kain, rambut, dan daun bergerak halus, wajah tetap sama, adegan wajah tetap dekat. Dua temuan, kalimatnya sudah dibetulkan tapi belum dites ulang: benda kabur di depan kamera sempat lewat menutupi orangnya di pemandangan, dan pengantinnya berciuman di akhir klip karena `nikah` belum dilarang. Di film itu keduanya diakali dengan memotong klipnya. Dengan saldo ±$2, OpenRouter menahan jaminan, jadi app menunggu beberapa kali lalu lanjut sendiri.
- **Tes layar tegak** (film 5 gambar, kartun gaya lukis 2 tokoh dan 5 gambar, $0,11): komposisinya sama benarnya dengan yang mendatar. Kain yang disebut padahal tidak ada di bajunya jadi pita putih melayang, jadi `anginDekat` membaca bajunya dulu.
- **Berhijab** (`jagaHijab`): rambut tidak pernah disebut tertiup angin, dan kainnya diminta tetap menutup di gambar dan video. Perintahnya dijaga `tes/t46.js`, belum dites dengan gambar asli.
- Kamera videonya bergerak pelan per adegan (diuji di Hutan Bambu dengan pemeran rekaan). Wajah asli tetap memakai kamera paling tenang.

## Sekali jalan (disetujui pemilik, 1 Januari 2027)
- `js/sekali.js`: semua tahap dikerjakan berurutan sampai videonya jadi, di semua jenis video. Ia hanya memanggil pekerjaan yang sama dengan tombol tiap tahap (`berikut()` menentukan langkahnya), jadi hasilnya tersimpan per tahap. Tahap atau jenis video baru: tambahkan langkahnya di `berikut()` dan biayanya di `kiraSisa()`.
- **Batas biaya tidak pernah dilewati**: sebelum tiap langkah, biaya paling banyaknya (termasuk tiga gambar ulang dari Pemeriksa) dibandingkan dengan sisa batas. Harga tidak diketahui = tidak dimulai. Jangan dilonggarkan.
- **Selalu berhenti untuk keputusan manusia**: cerita (bawaan, bisa dimatikan), fakta edukasi yang belum cocok, review yang tidak ada di catatan, wajah asli, tanda berat Pemeriksa, rekaman dan suara sendiri, pilihan siapa yang menggambar.
- `e.sekali = { batas, pakai, cerita, henti }`, tidak masuk cadangan. Halaman dimuat ulang = menunggu ketukan, tidak pernah melanjutkan sendiri. Pekerjaannya terus berjalan walau pengguna pindah layar, jadi `jalankan` hanya menggambar ulang kalau episodenya sedang dibuka.
- Dijaga `tes/t48.js`. Belum dites dengan AI asli (permintaan pemilik: hemat saldo, pakai AI tiruan).

## Perintah lewat chat Produser (disetujui pemilik, 2 Januari 2027)
- `js/perintah.js`. AI hanya mengusulkan `{ kode, ubah, ke }`; `periksa()` membuang yang tidak ada di daftar `ATUR` dan `KERJA`, lalu kartunya menunjukkan perubahannya. **Tidak ada yang berubah sebelum pengguna mengetuk "Jalankan".**
- **Menghapus tidak pernah bisa lewat chat** (proyek, episode, adegan, gambar). Jangan ditambahkan ke daftar. Wajah dan suara tokoh juga tetap di tahap Karakter.
- Yang memakai biaya atau membuang hasil berbayar menyebutkannya di kartu. "Kerjakan sampai jadi" selalu membuka dialog batas biaya Sekali jalan.
- Mengusulkan tidak boleh mengubah data: episode yang belum punya `e.film` dibaca dari `rancanganFilm()`, salinan yang tidak disimpan.
- Pengaturan bisa dibatalkan, kecuali kalau sudah diubah lagi di tempat lain.
- `tebak()` membaca perintah yang jelas tanpa AI, jadi gratis dan jalan walau AI belum tersambung. Ragu sedikit = diserahkan ke AI. Menambah kata: tambahkan contohnya di `tes/t49.js`, termasuk kalimat yang TIDAK boleh tertangkap.
- Pengaturan video baru: tambahkan satu baris di `ATUR`. Dijaga `tes/t49.js`. Hasil tes dengan AI asli ada di bagian "Model Produser".

## Model Produser (permintaan pemilik, 2 Januari 2027)
- Produser = tugas keenam di `TUGAS` (`js/provider.js`), bawaannya "Ikut Penulis". `modelPeran('produser')` di `js/otak.js` menentukan modelnya. Provider yang terputus = diberi tahu, tidak pernah pindah sendiri.
- Memilih model Produser **tidak melepas paket** dan tidak dihitung di biaya video. Paket Gratis mengembalikannya ke "Ikut Penulis" kalau pilihannya berbayar.
- Harganya per pertanyaan (±10.000 token dibaca karena `PANDUAN` ikut dikirim, ±300 ditulis). `PANDUAN` bertambah panjang = biaya naik.
- **Adu dengan AI asli, 2 Januari 2027** (10 kalimat orang biasa, total $0,041, izin pemilik paling banyak $0,05): DeepSeek V4.1 Flash 10 dari 10, rata-rata 2 dtk, $0,001. Claude Haiku 5.5 9 dari 10, 3,7 dtk, $0,0017 (mengubah semua episode padahal diminta satu). Nemotron 3.5 gratis 6 sampai 9 dari 10, 1,3 dtk. Hasilnya di `TES_CHAT` (`js/provider.js`).
- Yang dibetulkan karena tes itu: AI diberi tahu persis episode mana yang dimaksud (`sasaran()`), "lanjutin" = episode baru, pilihan yang tidak persis ada = usulkan yang terdekat, dan jawaban yang menyuruh "ketuk Jalankan" tanpa mengirim perintah diberi petunjuk.
- Biaya asli DeepSeek ±3x daftar harganya: daftar OpenRouter menulis tempat termurah, sedangkan permintaannya dibagi ke puluhan tempat. Dijaga `tes/t50.js`.

## Edit video (permintaan pemilik, 2 Januari 2027: "fitur edit manual yang tiap frame dan layer bisa dimasukin ... minta produser ai yang kerjain edit")
- Dikerjakan tiga bagian, tiap bagian dicoba pemilik dulu: (1) **editor manual** (sudah dibuat), (2) **Produser mengedit lewat chat** (sudah dibuat, di bawah), (3) video pengguna jadi aset di Cerita, Ucapan, dan Iklan. Rancangannya lewat sketsa yang disetujui pemilik. Tampilannya rancangan sendiri, tidak meniru app lain.
- **Editan bukan proyek**: disimpan terpisah di `jadiin.edit` (`js/editan.js`), karena semua kode proyek mengira ada episode dan naskah. Filenya di `js/foto.js` seperti yang lain. Poster terakhir di halaman depan, alamat `#/edit` dan `#/edit/<id>`.
- **Data** (`js/editan.js`, tanpa tampilan): `utama` urut tanpa celah, layer lain (`efek`, `teks`, `atas`, `suara`, `lagu`) punya `mulai` dan `lama`. Semua perubahan lewat fungsinya (`belah`, `tarik`, `urutkan`, `denganIkut`, ...), dan bagian 2 nanti harus memakai fungsi yang sama. `denganIkut` = layer tetap menempel ke gambarnya saat video sebelumnya dipotong atau dipindah; lagu tidak ikut. Data baru wajib ditambahkan di `sahEdit`, kalau tidak hilang saat dipulihkan.
- Waktu dibulatkan ke 0,001 detik, jadi "sudah mulai" selalu lewat `diDalam()` (kelonggaran 0,002). Tanpa ini layer yang baru ditambahkan di garis merah tidak tampil.
- **Mesin** (`js/filmedit.js`): `lukisEdit()` dan `campur()` dipakai pratinjau dan file akhir, jadi hasilnya sama. Suara dicampur per potong (4 detik di pratinjau, 10 detik di file) dan MP4 ditulis langsung ke penyimpanan (OPFS, nama `edit-*`), supaya video beberapa menit tidak memenuhi memori. Hasil sebelumnya dibuang begitu membuat yang baru. Waktunya mengikuti jam suara (`AudioContext`), gambarnya yang menyesuaikan.
- Dipercepat atau diperlambat tanpa mengubah nada: `regangkan()`. Musik app yang panjang dibuat sekali 64 detik, lalu diulang tepat di ketukannya.
- **Layar** (`js/layaredit.js`, `js/garisedit.js`, `css/edit.css`): di HP garis merahnya diam di tengah dan isinya yang digulung; di 900 titik ke atas garisnya yang berjalan. Di HP sentuhan pertama memilih, baru sesudah itu menggeser, supaya menggulung tidak memindahkan apa pun. Lembar pengaturan muncul di atas deretan alat, jadi alatnya tetap bisa diganti.
- **Produser mengedit lewat chat** (`js/chatedit.js`, `js/rancangedit.js`, `js/irama.js`; alat "Produser" di editor, atau "Edit videoku" di halaman Produser):
  - AI hanya mengusulkan isi baru per layer. Kode yang menyaring, menghitung waktunya, dan menulis daftar perubahannya dengan membandingkan isi sebelum dan sesudah (`bedakan`), jadi kartunya selalu jujur walau kalimat AI-nya tidak. **Tidak ada yang berubah sebelum "Pakai ini"**; "Lihat dulu" memasang isinya sementara tanpa disimpan (`cobaan` di `js/layaredit.js`), dan satu "Batal" mengembalikan semuanya.
  - Rancangan yang belum dipakai jadi dasar permintaan berikutnya ("judulnya jangan kuning"). Kalau editannya berubah (`sidik`), rancangannya tidak bisa dipakai lagi, supaya tidak menimpa kerjaan pengguna.
  - **Hasil tes AI asli dengan model gratis, 2 Januari 2027 ($0)**: model salah menghitung nomor potongan, tapi benar menyebut file → letak layer ditulis `pada: "M2"`. Model lupa mengisi "ubah" → bagian yang terisi tetap dikerjakan. Model berkata "sudah 9 potongan memudar" padahal tidak → yang disebut jelas (panjang, jumlah potongan, sambungan, musik, irama) dijamin kode (`maksudPasti`). Model berkata judul dan hujannya sudah ada padahal tidak diisi → `lengkapi()` melengkapi yang jelas dari kalimatnya, yang tidak jelas ditanyakan sekali lagi, lalu dikatakan terus terang kalau tetap tidak ada. Model terlalu sering minta melihat isi video → `perluIsi()` menilai dari nama filenya. Berpikir dimatikan untuk model gratis: 100 detik jadi 3 detik.
  - **Isi video hanya dilihat dengan izin**: satu lembar cuplikan kecil per file (`lembarCuplikan`), harganya disebut dulu, hasilnya disimpan di `media.isi` supaya tidak dikirim dua kali. Ditolak = tetap dikerjakan tanpa melihat.
  - Permintaan yang jelas ("jadi 30 detik", "musik hangat", "pecah jadi 12 potongan", "ikuti irama lagunya") dikerjakan `tebakEdit()` tanpa AI, jadi gratis dan jalan walau AI belum tersambung.
  - Irama: musik app diketahui pasti (`ketukMusik`), lagu pengguna dicari ketukannya di perangkat (`cariKetukan`). Yang tidak jelas diakui tidak jelas, karena tebakannya sering salah di tes.
  - Menghapus file tidak pernah bisa lewat chat; yang bisa hanya melepasnya dari garis waktu.
  - Suaranya juga hanya didengarkan setelah "Boleh, dengarkan", dengan harganya disebut dulu.
- Batas 10 menit (`MAKS`), yang sudah diuji 6 menit (`WAJAR`). Belum dicoba di HP asli.
- File pengguna tidak dikirim ke mana pun tanpa diminta. Yang dikirim hanya kalimat untuk narator AI, permintaan ke Produser (beserta nama file, susunannya, dan ucapan yang sudah didengarkan), dan, setelah disetujui, cuplikan kecil atau suaranya saja.
- **Subtitle otomatis** (permintaan pemilik: "subtitle otomatis bisa on off ya"; `js/subtitle.js` yang mendengarkan, `js/takarir.js` yang menyusun):
  - Ucapan disimpan per file dengan waktu di filenya (`E.ucap`), jadi subtitle ikut sendiri saat videonya dipotong, dipindah, dibisukan, atau dipercepat, dan tidak pernah didengarkan dua kali. Tampilannya terpisah (`E.sub`, `nyala` = on/off). Dihapus, dimatikan, atau di-Batal pun ucapannya tetap ada. Yang sudah dibetulkan pengguna tidak ditimpa.
  - Pendengar: Fish Audio Transcribe 2 Pro gratis. Tes asli 2 Januari 2027: bahasa Indonesia santai hampir tanpa salah, waktu per kata meleset 0,03 detik, tetap benar di atas musik, dan video tanpa orang bicara tidak dikarang jadi kalimat. Kalau penuh, Whisper ditawarkan dengan harganya; tidak pernah pindah sendiri.
  - Lagu tidak didengarkan (liriknya bukan subtitle). Kalimat narator yang sudah tertulis tidak diulang, dan subtitle menyingkir dari tulisan lain di tempat yang sama (`kotakSub`).
- **Gerak layer** (`js/geraklayer.js`), untuk teks, stiker, dan yang di atas video: `pola` (siap pakai, ikut pindah bersama bendanya), `jalur` (titik ke titik, tercatat sendiri saat bendanya dipindah di waktu lain), `hidup` (berulang), `putar` (miring). Mengubah letak, besar, atau miring selalu lewat `aturLayer()`, jangan langsung ke `x.x`.
- **Hapus latar** (`js/hijau.js`): hanya latar polos satu warna cerah, di perangkat, tanpa AI. Warnanya dibaca dari pinggir gambar; tidak polos = dikatakan, bukan ditebak. Ada hitungan cadangan tanpa kartu grafis, hasilnya dijaga sama. Latar yang ramai belum bisa.
- **Stiker** (`js/stiker.js`, `aset/stiker/`): 13, dirender sendiri (`st_*` di `aset/studio.py`, pakai `Q=1.6`). Jadi layer biasa; filenya disalin ke editan supaya ikut cadangan. Folder aset baru wajib ditambahkan di `android-app/scripts/salin-web.mjs`, kalau tidak hilang di APK.
- **Yang dijaga kode karena tes AI gratis asli (2 Januari 2027, $0)**: modelnya menambah stiker, efek, dan judul yang tidak diminta, dan lupa menaruh video di atas. Sekarang yang BARU hanya dipakai kalau disebut (`bolehBaru`), kecuali pengguna menyerahkan gayanya ("bikin seru"); dan yang jelas disebut (video di atas video lain, hapus latar, gerak, stiker, subtitle) dijamin ada (`lengkapi`). Larangan hanya berlaku di potongan kalimatnya sendiri: "hapus latarnya, musiknya santai" tetap memasang musik. "Ambil bagian waktu aku bahas harga" dikerjakan dari ucapannya, tanpa melihat gambar.
- **Rapikan** (permintaan pemilik, 2 Januari 2027; `js/rapikan.js`): jeda dan "eee" dibuang, gambar mendekat di kalimat penting, subtitle, musik pelan. Hasilnya rancangan biasa di chat Produser dan langsung diputar.
  - **Titik potongnya selalu dari gelombang suaranya, bukan dari waktu kata.** Di tes asli, waktu kata pendengar gratis meleset sampai 0,3 detik dan kadang menelan jeda sesudahnya. Kata yang menelan jeda dirapatkan ke bunyinya (`rapatkan`), supaya subtitlenya tidak ikut hilang.
  - Pendengar gratis menulis gumaman sebagai "eh", "um", "hmm" (`gumaman()`). Letaknya dicari dari bunyi yang warnanya rata (`letakGumam`); yang menempel ke kata lain dan tidak bisa dipisahkan dengan bersih dibiarkan dan dikatakan. Ada musik atau suara ramai = jedanya tidak ditebak.
  - Hasil tes asli ($0, delapan rekaman suara AI, bersih dan berisik): 19 gumaman di versi bersih dan 19 di versi berisik hilang semua, dan tidak ada kata yang hilang setelah hasilnya didengarkan ulang. Di gabungannya yang 77 detik dengan musik, pendengarnya masih menulis "eh" di dua tempat. Belum dites dengan rekaman orang sungguhan.
  - Tanpa OpenRouter, yang dibuang hanya jedanya, tanpa mengirim apa pun. Potongan paling banyak `MAKS_POTONG`. Kalimat yang jedanya dibuang tetap satu kalimat (`rangkai` di `js/takarir.js`).
- **Template** (`js/templatedit.js`): enam, di halaman depan Edit video dan di alat "Template". Tanpa AI. Pergantiannya di ketukan (`ketukanEdit`), semua file dipakai, foto tidak pernah tampil dua kali, bagian video yang gelap atau buram dihindari dari cuplikan kecilnya, dan yang sudah dipotong pengguna tidak diambil bagian buangannya. Lagu pengguna tetap dipakai. Template baru: satu baris di `TEMPLAT`, `gayaJudul`, dan `SEBUT`.
- **Jadi short** (`js/shortedit.js`): AI hanya menyebut nomor kalimat awal dan akhir; panjang, tumpang tindih, dan angka di judul dijaga kode (`periksaBagian`). Dipotong di tempat sunyi (`sunyiDekat`). Short memakai **file yang sama** dengan asalnya, jadi file hanya boleh dihapus lewat `berkasLepas()`. Tes asli dengan Nemotron gratis ($0): tiga bagian yang masuk akal dari obrolan 91 detik dalam 5 detik, sampai MP4.
- Dijaga `tes/t55.js` (layar), `tes/t57.js` (Produser), `tes/t58.js` (subtitle, gerak, latar, stiker), `tes/t59.js` (Rapikan), `tes/t60.js` (Template), `tes/t61.js` (Jadi short), dan `tes/t56.js` (file MP4-nya diperiksa dengan ffmpeg: urutan frame, warna, nada). File ujinya dibuat sendiri, di `tes/data/edit`.

## Video sendiri di Cerita, Ucapan, dan Iklan (permintaan pemilik, 2 Januari 2027)
- Memakai jalur rekaman Prewedding yang sudah ada: `adegan.rekam = true`, `adegan.video` = videonya, `adegan.foto` = potongan gambar dari video itu. Yang tanpa `babak` = video pengguna di luar Prewedding. Tombolnya "Pakai videoku" di tahap Gambar (`tombolMilik` di `js/klip.js`), tidak ada di Review karena layarnya terbagi dua.
- **Tidak pernah sampai ke AI**: Pemeriksa menganggapnya sudah dilihat (`sudahDilihat`, `sudahDicek`), Penulis tidak menyusun geraknya (`adaRencana`), dan orang di videonya tidak jadi contoh pemeran iklan (`gambarOrang`). Jalur baru yang mengirim gambar adegan wajib melewati `a.rekam`.
- Naskah ditulis ulang tidak pernah menghilangkan videonya: pindah ke adegan yang sama, atau ke urutan yang sama.
- Album Ucapan: isi `e.momen.foto` boleh punya `video: { id, detik, mulai, bunyi }`. Semua yang menghitung berkasnya lewat `berkasFoto()`. Chat terpandu masih hanya menerima foto.
- Suara aslinya (`video.bunyi`) pelan di bawah narator, jelas kalau tanpa narator. Bawaannya nyala di album, mati di tempat lain.
- "Buka di Edit video" setelah videonya jadi: hasil Jadiin masuk editor sebagai satu potongan, jadi teksnya sudah menyatu. Dijaga `tes/t62.js`.

## Naskah sendiri (permintaan pemilik, 2 Januari 2027: "user udh punya naskah tinggal upload ... pecah pecah episode, adegan")
- `#/naskah`, dibuka dari "Sudah punya naskah?" di kotak Cerita halaman depan. Dikerjakan tiga tahap, tiap tahap menunggu "gas": (1) **unggah naskah** (terbit di #25), (2) **lewat chat Produser** (sudah dibuat, di bawah), (3) **PPT jadi video** (sudah dibuat, bagian "Presentasi jadi video").
- **Kata-kata pengguna tidak bisa diubah AI.** Naskahnya dipecah kode jadi kalimat bernomor (`uraikan` di `js/naskahku.js`), dan AI hanya menyebut nomor (`js/tulisnaskahku.js`). Kalimatnya disusun lagi dari naskah aslinya (`susunAdegan`), jadi jawaban yang ngawur pun tidak bisa menghilangkan atau mengulang kalimat. Berubah hanya kalau pengguna memintanya di "Mau diubah Penulis?" (`ubah`), dan Pemeriksa tidak boleh menggantinya (`e.naskah?.persis`).
- "Boleh diringkas" = lewat `tulisCerita` biasa dengan `ATURAN_RINGKAS`, kira-kira jadi sepertiganya (`RINGKAS`).
- Data: proyek biasa tanpa `templat`. Tiap episode punya `e.naskah = { persis, isi: [[siapa, teks, 'b' dibacakan | 'p' petunjuk gambar | 'x' dilewati]] }`. `e.ide` hanya judulnya, karena `mauDari(e)` membaca `e.ide` sebagai keinginan dan larangan. Episode 1 langsung disusun, sisanya menunggu "Susun adegannya", supaya biayanya tidak keluar sekaligus.
- Batas episode dihitung kode dari lamanya dibacakan (`bagiEpisode`); saran AI hanya menggeser batasnya. Yang ditulis pengguna ("Episode 2") selalu diikuti, dan "Scene 2" selalu memulai adegan baru.
- **Mengenali tokoh** (`pembicara`): "Ibu:", nama yang berulang, huruf besar semua, atau disebut juga di kalimat. Satu terbukti = label lain juga dianggap nama. Kata judul materi ("Bahan:", "Solusi:") ada di `BUKAN_NAMA`; menambah kata, tambahkan juga contohnya di `tes/t64.js`.
- **Membaca file** (`js/bacafile.js`) seluruhnya di perangkat: Word, PDF (PDF.js di `pustaka/`), ODT, RTF, teks. Tabel Visual dan Audio jadi petunjuk gambar dan yang dibacakan, juga di PDF (`tabelPdf`). Yang belum bisa: `.doc` lama dan PDF hasil pindai; masing-masing ada pesan jalan keluarnya. PowerPoint diarahkan ke Presentasi. Tes dengan file dari LibreOffice menemukan RTF yang berantakan, yang tidak terlihat dari file buatan tes sendiri: format baru wajib diuji dengan file dari program sungguhan (`tes/data/naskah`).
- Tes AI asli dengan Nemotron gratis ($0): dua naskah (cerita 214 kata, naskah video berdialog), kalimatnya sama persis, pecah 3 detik, susun adegan 7 sampai 12 detik. Yang dibetulkan karena tes itu: tokohnya sempat jadi anak manusia padahal naskahnya menyebut "belalainya", baju tokoh berganti di adegan, dan petunjuk gambar diabaikan. Belum dites sampai gambar dan MP4, dan belum dengan model berbayar.
- **Lewat chat Produser** (tahap 2, "gas tahap 2"): ikon naskah di kiri kolom tulis, file yang diseret, atau tulisan lebih dari 600 huruf yang ditempel. Memakai draf dan mesin yang sama dengan `#/naskah` lewat `peganganNaskah` (`js/layarnaskah.js`), jadi bisa dilanjutkan di halaman itu kapan saja. Pertanyaannya `NASKAH` di `js/pandu.js`; membagi episodenya (`pecah`) di `js/kartupandu.js`.
  - Kalimat yang diketik bersama filenya dibaca tanpa AI (`maunyaNaskah`): gaya, durasi, gerakan, persis atau ringkas, suara, dan layar tidak ditanyakan lagi; potongan kalimat lain jadi "Maunya". `punyaNaskah()` membedakan "aku punya naskah" dari "bikin naskah tentang kucing". Menambah kata: tambahkan contohnya di `tes/t65.js`.
  - **"Maunya seperti apa?"** ada di chat dan di formulir. Disimpan sebagai aturan di Buku proyek, jadi berlaku di semua episode dan bisa diubah di sana.
  - "Tokohnya kelinci semua" dijaga kode (`makhlukSemua`, `jadiMakhluk` di `js/naskahku.js`): di tes AI gratis asli, modelnya dua kali tetap menulis manusia walau sudah diminta.
  - Episode berikutnya: alur `lanjutan`. "Lanjut episode" di proyek naskah langsung menawarkan episode yang menunggu, kecuali pengguna menyebut idenya sendiri. Tiap episode punya batas biaya sendiri.
  - AI gagal atau penuh: "Bagi tanpa AI" (batas dari lama dibacakan, tokohnya dikenali saat episodenya disusun).
  - Tes AI asli dengan Nemotron gratis ($0), lewat chat: bagi 4 sampai 5 detik, susun adegan 10 detik, kalimatnya persis, latar "desa nelayan" dan tokoh kelincinya dipatuhi. Pemeriksa naskah gratisnya butuh lebih dari satu menit, sama seperti di cerita lain.
- Dijaga `tes/t64.js` (halaman dan aturannya) dan `tes/t65.js` (chat).

## Presentasi jadi video (permintaan pemilik, 2 Januari 2027: "kerjakan semua bro yang lengkap yang bagus tanpa error atau bugs")
- `#/ppt`, poster "Presentasi", dan chat Produser. Tiga model (`MODEL` di `js/presentasi.js`): **Slide asli**, **Latar baru**, **Dibawakan tokoh**. Ketiganya jalan **tanpa AI dan gratis**; AI hanya kalau diminta: narator, "Rapikan kalimatnya", tokoh Custom, dan adegan per slide.
- **Hasilnya editan biasa di Edit video**, bukan proyek. Latar, papan isi, dan tokoh = media `jenis: 'foto'` dengan tambahan `m.buat` (`js/buatan.js`), jadi bisa dipotong, digeser, disalin, dan disimpan jadi MP4 dengan mesin yang sama. `m.berkas` tetap berisi satu gambar diamnya. Isian baru di `buat` wajib ditambahkan di `sahBuat`, kalau tidak hilang saat dipulihkan. Di editor isinya diganti lewat alat "Isi" (`js/kartubuatan.js`), yang selalu membuat media baru karena Batal hanya menyimpan layer.
- **Filenya dibaca di perangkat** (`js/bacappt.js`, `js/lukisppt.js`): tema, tata letak, bentuk, grup, tabel, grafik, SmartArt, catatan, slide tersembunyi. Dicocokkan dengan gambar LibreOffice di tujuh file. PowerPoint dan PDF-nya boleh dimasukkan bersama: isi dari PowerPoint, gambarnya dari PDF. `.ppt` lama, Keynote, dan ODP diberi jalan keluar. PDF saja juga bisa, tapi tanpa catatan pembicara.
- **Susunannya dihitung kode** (`js/presentasi.js`, tanpa tampilan dan tanpa AI): lama slide dari suaranya atau dari banyaknya tulisan, poin yang banyak dibagi jadi beberapa papan, dan tiap poin muncul saat dibahas (`waktuPoin`). Yang belum dibahas tampil samar. Lebih dari 10 menit dibagi jadi beberapa video di antara dua slide (`bagiVideo`).
- Draf di `js/datappt.js` (`jadiin.draf.ppt`, sesi). Semua file dicatat sebagai titipan dan dibersihkan setelah videonya jadi, termasuk PowerPoint aslinya. Yang digambar app dicatat di `d.buatan`.
- **Latar** (`js/latar.js`): sepuluh, digambar kanvas, murni dari waktu film. Latar baru: satu baris di `LATAR`, `GELAP`, `MUSIK_LATAR`, dan gambarnya di `BUAT`. Usahakan di bawah 20 ms per bingkai.
- **Tokoh** (permintaan pemilik: "karakter dibikin template yang banyak, kalau mau custome baru gambar pakai ai"): 30 siap pakai (18 hewan, 9 orang, 3 robot), semuanya karangan.
  - Dirender Blender lewat `aset/tokoh.py`. Versi pertama ditolak pemilik ("jelek banget"): bola dan silinder yang ditempel terlihat kaku. Sekarang bentuknya dilebur jadi satu permukaan mulus (`lebur`), lalu diberi bulu sungguhan (`bulu`), dan kain bertekstur untuk orang. Jangan kembali ke bentuk tempelan.
  - Three.js dipertimbangkan (pertanyaan pemilik) dan tidak dipakai: dirender di HP hasilnya lebih kasar dan lebih berat, sedangkan di sini tokohnya cukup digerakkan dari gambar.
  - **Gerak tubuhnya harus natural** (pemilik, setelah melihat versi pertama: "tangannya kaku ... begitu aja", lalu "kepala juga boleh nenggok ke atas ada tulisan presentasinya atau mangut atau geleng"). Versi pertama hanya satu lengan utuh yang diputar di bahu. Sekarang:
    - Kedua lengannya punya sendi bahu, siku, dan pergelangan, dengan empat bentuk tangan. Kepalanya dirender dari delapan arah, jadi menengoknya sungguhan, bukan gambar yang dimiringkan. Semua bagian satu tokoh ada di satu lembar, letaknya di `js/petatokoh.js`.
    - `js/geraktokoh.js` memutuskan geraknya tanpa AI, dari kalimat yang sedang diucapkan (`KATA`) dan dari kapan poinnya muncul: menyapa, menunjuk dan menengok ke papannya, mengangkat bahu saat bertanya, menggeleng di kata "bukan", manggut di kata yang ditekan. Gerak biasa tidak pernah sama dua kali berturut-turut.
    - Pindah sikap memakai pegas: bahu dulu, siku menyusul, lalu pergelangan, dan ayunan jauh lebih pelan. Semuanya murni dari waktu film. Kehalusannya dijaga angka di `tes/t67.js`; jangan dilonggarkan.
    - Mulutnya mengikuti keras suaranya (`m.mulut`, 20 angka per detik). Tokoh dari gambar (Custom) tidak punya sendi, jadi seluruh gambarnya yang condong dan melompat kecil dengan jadwal yang sama.
  - Tokoh baru: satu baris di `HEWAN` atau `ORANG`, namanya di `GRUP_TOKOH`, ciri Inggrisnya di `CIRI_TOKOH` (`js/tokohai.js`), lalu `aset/tokoh.py`, `aset/petatokoh.py`, dan `node tes/tokohkecil.js`. Satu tokoh kira-kira satu setengah menit.
  - **Custom**: digambar AI di latar polos, atau gambar pengguna (latar hijau dilepas saat diputar, latar putih digunting dari pinggirnya). Bibir sungguhan di pembuka dan penutup lewat HeyGen, paling lama 9 detik tiap klip, harganya ditanyakan dulu. Belum dites dengan AI berbayar.
- **Adegan per slide** ("video karakter melakukan adegan yang ada di ppt"): gambar dengan tokohnya sebagai contoh, lalu boleh dijadikan video Mischief 2; harganya selalu tertulis atau ditanyakan dulu. Di slide itu tokohnya tidak berdiri di samping, dan papannya kecil di bawah. Bisa juga foto atau video pengguna. Belum dites dengan AI berbayar.
- **"Rapikan kalimatnya"** hanya boleh memakai isi slidenya: kalimat yang angkanya tidak ada di slide dibuang, dan slide itu memakai kalimat lamanya.
- Chat Produser: `PPT` di `js/pandu.js`, memakai draf dan pekerjaan yang sama lewat `peganganPpt`. `punyaPpt()` membedakan "ppt-ku jadiin video" dari "bikinin ppt tentang kopi"; `maunyaPpt()` membaca tokoh, latar, suara, dan layarnya. PDF mendatar dianggap presentasi, yang tegak naskah. Menambah kata: tambahkan contohnya di `tes/t67.js`.
- **Tes AI asli, 2 Januari 2027** ($0, Nemotron dan Fish gratis): enam slide dirapikan 3 sampai 8 detik, angka grafik dan tabelnya benar semua, sampai MP4 berkali-kali. Yang dibetulkan karena tes itu: "1.400 meter" terpecah jadi dua kalimat sehingga salah dibaca, dan model gratisnya kadang menjawab daftar kosong (ditanya sekali lagi). Contoh publik "Kebun Kopi Lereng Merbabu" berasal dari sini.
- Dijaga `tes/t66.js` (layar), `tes/t67.js` (aturan dan MP4-nya), dan `tes/t68.js` (chat).

## Pratinjau tautan, web yang dipasang, dan Privasi (disetujui pemilik, 2 Januari 2027)
- `aset/logo/` dibuat `tes/logo.js` dari ikon klaper yang dirender besar (`Q=2 python aset/studio.py <folder> klaper`). `pratinjau.jpg` harus di bawah 300 KB, supaya WhatsApp menampilkannya.
- `manifest.webmanifest` dan `js/pasang.js`: tautan "Pasang di perangkat ini" hanya muncul kalau browsernya menawarkan. Di iPhone caranya ditulis di Panduan.
- `sw.js` **selalu mengambil dari jaringan dulu**; salinannya hanya dipakai saat tanpa internet, jadi versi lama tidak pernah menyangkut. Simpanannya wajib berawalan `jadiin-web-`, karena alamatnya dipakai bersama Gaby. Video besar dan `?code=` login tidak disimpan. Tidak dipakai di APK dan di localhost.
- `js/privasi.js`: Privasi (`#/privasi`) dan Aturan pakai (`#/aturan`). **Alamat baru di `connect-src` wajib ditambahkan di `TUJUAN`**, dan perubahan soal apa yang dikirim wajib ditulis di sana. Isinya ditulis dari cara kerja app, belum dibaca ahli hukum. Dijaga `tes/t63.js`.

## Lapor masalah (permintaan pemilik, 1 Januari 2027)
- `js/lapor.js`, alamat `#/lapor`. Tanpa server: laporannya dikirim lewat WhatsApp atau email milik pengguna sendiri, tidak pernah terkirim otomatis. Kontaknya di `KONTAK` (khusus Jadiin, terlihat semua orang; jangan kontak pribadi pemilik). Kosong = tombolnya hanya menyalin. Emailnya dari pemilik, 2 Januari 2027; halaman Privasi memakai alamat yang sama. WhatsApp belum ada.
- Yang ikut: jenis video dan tahapnya, versi, perangkat, kemampuan membuat video, model yang dipakai, dan lima pesan kesalahan terakhir (`jadiin.galat`). **Semuanya diperlihatkan dulu dan bisa dimatikan.** Tidak pernah ikut: kunci, judul, naskah, gambar, foto, video. Pesan kesalahan lewat `sensor()`. Dijaga `tes/t47.js`.
- Kesalahan yang tidak terduga wajib lewat `console.warn(x)`: pengguna melihat "Ada yang salah", sebab aslinya tercatat dari sana. `galat.set` di `js/app.js` juga tercatat sendiri.
- Pintu masuk: halaman depan, kotak kesalahan ("Laporkan"), bawah Panduan, dan tombol `LAPOR` dari Produser.

## Peta kode
| File | Isi |
|---|---|
| `index.html`, `css/app.css`, `js/app.js` | App: `#/` Buat, `#/proyek` daftar, `#/p/<id>` proyek + episode, `#/p/<id>/<episode>` papan adegan, `#/tanya` Produser, `#/tim`, `#/sambung` |
| `js/gerak.js`, `js/klip.js`, `js/tinggi.js` | Gambar bergerak / semi / full video: aturan & perintah, layarnya, dan ukuran tokoh |
| `js/langkah.js` | Bilah bawah: tahap kini dan satu tombol langkah berikutnya |
| `js/gratis.js` | Gambar otomatis di paket Gratis: pilihan di bilah, penjaga saldo gratis, izin saldo berbayar |
| `js/sambung.js` | Pilih paket dan login di tempat, lalu melanjutkan yang tertunda; tombol kembali dari Tim |
| `js/proyek.js` | Daftar proyek (folder), halaman proyek, kotak cadangan |
| `js/perangkat.js` | Beda web dan aplikasi Android: simpan, bagikan, salin, login, kabar versi baru |
| `masuk-app.html`, `js/masuk-app.js` | Perantara: meneruskan kode login dari browser HP ke aplikasi |
| `android-app/`, `.github/workflows/apk.yml` | Aplikasi Android dan perakitannya |
| `js/panduan.js` | Panduan bertahap |
| `js/video.js` | Video AI per adegan: harga, pesan, tunggu, ambil hasil, potongan suara dan gambar dekat untuk adegan bicara |
| `js/durasi.js` | Pilihan durasi dan Custom, jumlah adegan dan kata untuk tiap durasi |
| `js/pemeriksa.js`, `js/kata.js` | Pemeriksa kesinambungan naskah, gambar, video; penghitung kata |
| `js/cadangan.js` | Simpan cadangan dan pulihkan |
| `js/pandu.js`, `js/kartupandu.js` | Chat terpandu: pertanyaan tiap jenis video; tampilan dan kartu kerjanya |
| `js/keadaan.js` | Keadaan yang berubah selama cerita (lampu mati, pintu terbuka) untuk Penulis, Pelukis, dan Pemeriksa |
| `js/ingatan.js` | Ingatan tanpa AI: template, selera yang berulang, obrolan lama yang nyambung |
| `js/buku.js`, `js/layarbuku.js` | Buku proyek: aturan & AI pencatat/pencocok, layarnya |
| `js/ucap.js`, `js/kartusuara.js` | Dialog per tokoh; kartu suara, ganti model suara, penyambung dialog |
| `js/produser.js`, `js/status.js` | Chat Produser; status proyek dari data |
| `js/perintah.js` | Perintah lewat chat: daftar yang boleh, pemeriksaan, menjalankan, membatalkan, pembaca kalimat tanpa AI |
| `js/tim.js` | Layar Tim & provider |
| `js/provider.js` | Daftar provider, login, tes sambungan, daftar model + harga + kategori |
| `js/otak.js` | Kirim pertanyaan ke model Penulis (OpenRouter, Pollinations, OpenAI, Claude); Google lewat `js/gemini.js` |
| `js/penulis.js` | Pencari ide (3 versi) & Penulis (naskah per adegan), perintah AI, cek ukuran tanpa AI (`kurang`), perbaiki sekali |
| `js/simpan.js` | Proyek, susunan tim & kunci di localStorage (`jadiin.projects`, `jadiin.tim`, `jadiin.key.<provider>`; Google = `gemini`) |
| `js/ui.js` | Pembuat elemen (`el`), tombol, dialog konfirmasi |
| `js/gaya.js` | Daftar gaya video |
| `uji/`, `js/uji.js` | Halaman uji karakter |
| `js/pelukis.js` | Perintah gambar tokoh/adegan, kirim ke provider, perkiraan biaya |
| `js/studio.js` | Layar tahap Suara dan Video |
| `js/naskahaksi.js`, `js/filmaksi.js` | Aksi romantis: naskah dan aturannya; urutan waktu, efek, dan tulisan di filmnya |
| `js/wajah.js`, `js/kartuwajah.js` | Wajah sendiri: aturan, penyimpanan foto dan izin; deretan foto dan saran model |
| `js/bahan.js`, `js/kartubahan.js` | Bahan sendiri: aturan, pembacaan gambar, kalimat untuk Penulis dan Pelukis; panel isian dan pilihan per adegan |
| `js/zaman.js`, `js/prewed.js`, `js/layarprewed.js`, `js/filmzaman.js` | Template Prewedding: data + perintah gambar, AI (ciri foto, naskah, Pemeriksa Zaman), layar isian, kartu dan benang merah di film |
| `js/kartuvideo.js`, `js/gayateks.js`, `js/sampul.js`, `js/bentuk.js`, `js/lagu.js` | Tab alat di tahap Video; gaya teks, sampul, bentuk layar, lagu sendiri |
| `js/mau.js`, `js/kotakmau.js` | "Maunya seperti apa?": keinginan dan larangan pengguna, Carikan ide; kotaknya |
| `js/jeniscerita.js` | Jenis cerita siap pilih dan yang ditulis sendiri |
| `js/momen.js`, `js/naskahmomen.js`, `js/layarmomen.js`, `js/salam.js` | Ucapan & momen: data, penulis kalimat, isian, kartu ucapan penutup |
| `js/ulas.js`, `js/naskahulas.js`, `js/layarulas.js`, `js/kartuulas.js`, `js/filmulas.js` | Review & banding: data + aturan jujur, penulis dan pemeriksa, isian, panel adegan, layar terbagi dua dan skor |
| `js/iklan.js`, `js/naskahiklan.js`, `js/layariklan.js`, `js/filmiklan.js` | Iklan produk: data + perintah gambar; penulis, pembaca foto, pemeriksa label; isian; irama, filter, kartu penutup |
| `js/edukasi.js`, `js/naskahedukasi.js`, `js/layaredukasi.js`, `js/filmedukasi.js` | Video edukasi: data + aturan fakta; pencari sumber, penulis, pencocok fakta; isian; tulisan penting dan kartu penutup |
| `js/tutorial.js`, `tes/potret.js`, `aset/tutorial/` | Tutorial bergambar, pembuat fotonya, dan fotonya |
| `js/poster.js` | Poster jenis video di halaman depan dan isian awalnya |
| `js/sekali.js` | Sekali jalan: langkah berikutnya, penjaga batas biaya, dialog dan kabarnya |
| `js/lapor.js` | Lapor masalah: catatan kesalahan, keterangan perangkat, sensor, layarnya, dan kontak Jadiin |
| `js/editan.js`, `js/filmedit.js`, `js/layaredit.js`, `js/garisedit.js`, `css/edit.css` | Edit video: data dan aturannya, mesin (baca file, lukis, suara, MP4), layar, garis waktu |
| `js/chatedit.js`, `js/rancangedit.js`, `js/irama.js` | Produser yang mengedit: obrolannya, rancangan dan pemeriksaannya, ketukan lagu |
| `js/subtitle.js`, `js/takarir.js`, `js/geraklayer.js`, `js/hijau.js`, `js/stiker.js` | Edit video: mendengarkan ucapan, menyusun subtitle, gerak layer, hapus latar polos, stiker |
| `js/privasi.js`, `js/pasang.js`, `sw.js`, `manifest.webmanifest`, `aset/logo/`, `tes/logo.js` | Privasi dan Aturan pakai; memasang web seperti aplikasi dan membukanya tanpa internet; ikon dan gambar pratinjau tautan |
| `js/rapikan.js`, `js/templatedit.js`, `js/shortedit.js` | Edit video: membuang jeda dan gumaman; template yang mengikuti ketukan; video panjang jadi beberapa short |
| `js/layarnaskah.js`, `js/naskahku.js`, `js/tulisnaskahku.js`, `js/bacafile.js` | Naskah sendiri: layarnya; aturan memecah dan menyusun tanpa AI; AI yang membagi adegan; pembaca Word, PDF, ODT, RTF |
| `js/layarppt.js`, `js/datappt.js`, `js/presentasi.js`, `js/tokohai.js` | Presentasi: layarnya; file, suara, dan pembuatan editannya; aturan susunannya; bagian AI yang boleh dipilih |
| `js/bacappt.js`, `js/lukisppt.js` | Membaca PowerPoint dan PDF presentasi; menggambar slide, tabel, dan grafiknya |
| `js/buatan.js`, `js/latar.js`, `js/papan.js`, `js/tokoh.js`, `js/geraktokoh.js`, `js/petatokoh.js`, `js/kartubuatan.js`, `js/suaraedit.js` | Gambar buatan app di Edit video: latar bergerak, papan isi, tokoh dan gerak tubuhnya; alat "Isi"; narator AI yang dipakai bersama |
| `aset/tokoh.py`, `aset/petatokoh.py`, `tes/tokohkecil.js`, `aset/tokoh/` | Pembuat tokoh 3D (Blender), penyusun lembarnya, lembar kecil untuk daftar pilihan, dan gambarnya |
| `js/rencana.js`, `js/contoh.js` | Rencana seminggu, contoh hasil |
| `js/efek.js`, `js/kartuefek.js` | Efek visual: gambar, aturan otomatis, bunyi; layar pilihan per adegan |
| `js/kamera.js`, `js/kartukamera.js` | Gerak kamera: aturan otomatis, kalimat untuk video AI, versi gambar bergerak; tab Kamera dan pilihan di kartu video |
| `js/cahaya.js`, `js/kartucahaya.js` | Cahaya per adegan: aturan otomatis, kalimat untuk gambar dan video AI; pilihannya di tahap Gambar |
| `js/narator.js`, `js/film.js`, `js/musik.js` | Suara AI + rekam; penyusun video; musik latar |
| `pustaka/` | Mediabunny + pembuat AAC, dan PDF.js (tidak diubah kecuali alamat impor; lisensi disertakan) |
| `js/foto.js` | Simpan/ambil/hapus gambar dan suara di perangkat |
| `js/pollinations.js` | Hanya untuk `uji.html`: daftar model + buat gambar, menunggu jatah |
| `js/cutout.js` | Hapus latar polos + bayangan abu-abu (dari tepi gambar), bayangan buatan sendiri (`grounded`) |
| `tes/` | Tes otomatis dengan provider tiruan: `node tes/jalan.js` |
| `sketsa/` | Sketsa tampilan profesional: `index.html` (pemilih), `layar.*` (depan, papan adegan, tim & provider) |
| `aset/studio.py` | Alat studio 3D & cuplikan film contoh |
| `aset/alat/`, `aset/film/`, `font/` | Ikon alat studio, cuplikan film contoh, huruf Archivo |

## Catatan teknis
- Alamat `hendrikkumala.github.io` dipakai bersama Gaby → penyimpanan browser juga bersama. **Semua kunci localStorage wajib berawalan `jadiin.`**; jangan baca/hapus milik `gaby.`.
- Pollinations: `GET gen.pollinations.ai/image/{prompt}` (teks), `POST /v1/images/edits` multipart (gambar contoh), `GET /image/models` (daftar + harga). Key di header `Authorization`, jangan di alamat.
  Dicek 27 Des 2026: **tidak ada model gambar berharga nol**. "Gratis" = model tanpa `paid_only`, dibayar saldo gratis (Quest) akun; besarnya belum diketahui.
  Bawaan: `tongyi-mai/z-image-turbo` (0,004/gambar, teks) dan `black-forest-labs/flux.2-klein-4b` (0,005/gambar, menerima gambar contoh). Model `paid_only` dan `community/` disembunyikan.
  ID model ada di field `name`; harga per gambar hanya kalau `flat_rate: true`, selain itu per token. Foto contoh yang dikirim disimpan Pollinations ±2 hari.
- `connect-src` di `index.html` (CSP) membatasi alamat yang boleh dihubungi; tambah di situ kalau ada layanan baru.
- Jangan menulis nama model Gemini tetap: Google rutin memensiunkannya (2.5 dikabarkan tutup akhir 2026).
- Teks dari AI selalu lewat `textContent` / `value` (fungsi `el`), tidak pernah `innerHTML`.

## Status
Lihat `STATUS.md`.
