# Jadiin — tim AI pembuat konten

Pemilik: Hendrik (GitHub `hendrikkumala`). Berbahasa Indonesia, pengalaman coding ±5%.

## Aturan dari pemilik
- **Jangan sentuh code sebelum pemilik bilang "gas".** Diskusi dulu, beri rencana.
- Rekomendasi **to the point**, jangan muter-muter, bahasa sederhana. Istilah teknis dijelaskan.
- Kalau pekerjaan butuh model lain (Sonnet / Opus), **kabari dulu** supaya pemilik mengganti model.
- Jangan pernah minta atau terima API key di chat. Key hanya diisi di dalam app.
- Uji dulu sebelum terbit. Repo `gaby` tidak ikut diubah saat mengerjakan Jadiin.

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

## Tampilan (permintaan pemilik: ikon, menu, tombol harus dirender, tidak kaku seperti "AI slop")
- **Terpilih: A "Studio gelap"** (28 Des 2026). Abu arang, satu aksen oranye, huruf Archivo (OFL), ikon alat studio 3D (`aset/alat/`, dibuat `aset/studio.py`).
  Tanah liat ditolak ("seperti anak-anak") dan sudah dihapus. Jangan pakai emoji, gradasi ungu-biru, kaca buram, kartu seragam.
- Pemilik memakai **tablet lipat mendatar** (lebar tapi pendek, ±1000×505): jangan mengunci tinggi layar. Keluhan "kolom narasi kecil gak kebaca" → kotak tulisan
  selalu mengikuti isi (`tumbuh`), papan adegan digeser halamannya, teks di gambar maks 3 baris & mengikuti ukuran gambar.
- Tampilan app berbeda dari **gaya video** (`js/gaya.js`). Satu proyek = satu gaya. "Seperti foto" hanya tokoh karangan.

## Tim & provider (layar `#/tim`)
- Tugas → provider → **model**, disimpan di `jadiin.tim`. "Praktis" = satu provider untuk semua (video tetap gambar bergerak, gratis) / "Atur sendiri" per tugas.
- Kategori: **Gratis / Saldo gratis / Berbayar**. Daftar diambil langsung dari provider; harga hanya kalau datanya ada ("cek harga" / "tergantung akun" kalau tidak).
  Tidak pernah pindah sendiri ke model lain; hanya "Gemini Flash otomatis" yang bergilir antar-Flash. Model berbayar tidak pernah dipilihkan setelah menyambung (Atur sendiri).
- Baru **Penulis** yang dipakai sungguhan (`js/otak.js`). Pilihan Pelukis/Video/Narator disimpan untuk tahap berikutnya. fal.ai: kunci disimpan saja, belum dites.
- Login PKCE: OpenRouter (`/auth?callback_url`, tukar di `/api/v1/auth/keys`) dan Pollinations (`enter.pollinations.ai/authorize`, tukar di `/api/oauth/token`, tanpa client_id,
  scope `usage`, berlaku 30 hari). Tes sambungan memakai alamat yang tidak membuat apa pun: `/api/v1/key`, `/account/key`, daftar model.
- Claude: hanya API key, versi `2026-10-21` (tidak menerima `temperature`), jawaban lewat `output_config.format`. ChatGPT login: butuh app lokal, lisensi nonkomersial → versi PC.
- Video Pollinations semua `paid_only` (27 Des 2026): Wan 2.2 $0,01/dtk, Seedance 2.0 Fast $0,07, Veo 3.1 Fast $0,08, Kling 4.0 Flash $0,094, Seedance 2.5 $0,103.
- Rencana bungkus: web → APK → PC (Windows), satu isi.

## Biaya gambar
- Saldo gratis pemilik $0,141 (sebelum tes kedua). 1 karakter + 5 pose ±$0,029; 1 cerita ±$0,053. Karena kecil, gambar punya 3 jalan:
  koleksi bawaan (karakter & latar clay buatan sendiri, gratis), bawa gambar sendiri (perintah disalin ke ChatGPT/Gemini), Pollinations otomatis.

## Hasil uji karakter
- 27 Des 2026, Bolt, `flux.2-klein-4b` + gambar contoh: badan, warna, tas, antena konsisten di 5 pose. Mata jadi dua di 2 pose
  → "Ciri yang tidak boleh berubah" diulang tiap pose; perintah pose tidak menyebut "eyes". **Tes ulang (Boneka 3D): lulus**, mata satu di 5 pose. Sisa serpihan putih di kaki → `cutout.js`.

## Peta kode
| File | Isi |
|---|---|
| `index.html`, `css/app.css`, `js/app.js` | App: `#/` Buat, `#/p/<id>` papan adegan, `#/papan` proyek terakhir, `#/tim` |
| `js/tim.js` | Layar Tim & provider |
| `js/provider.js` | Daftar provider, login, tes sambungan, daftar model + harga + kategori |
| `js/otak.js` | Kirim pertanyaan ke model Penulis (OpenRouter, Pollinations, OpenAI, Claude); Google lewat `js/gemini.js` |
| `js/penulis.js` | Pencari ide (3 versi) & Penulis (naskah per adegan), perintah AI, cek ukuran tanpa AI (`kurang`), perbaiki sekali |
| `js/simpan.js` | Proyek, susunan tim & kunci di localStorage (`jadiin.projects`, `jadiin.tim`, `jadiin.key.<provider>`; Google = `gemini`) |
| `js/ui.js` | Pembuat elemen (`el`), tombol, dialog konfirmasi |
| `js/gaya.js` | Daftar gaya video |
| `uji/`, `js/uji.js` | Halaman uji karakter |
| `js/pollinations.js` | Daftar model + buat gambar dari teks / gambar contoh, menunggu jatah |
| `js/cutout.js` | Hapus latar polos + bayangan abu-abu (dari tepi gambar), bayangan buatan sendiri (`grounded`) |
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

## Status (28 Des 2026)
- Jadi: Ide → Naskah di papan adegan, tampilan Studio gelap, Tim & provider. Diuji dengan provider tiruan di 6 ukuran layar; **belum** dengan login/kunci asli, belum di Safari.
- Berikutnya: tahap Karakter & Gambar di dalam proyek (pakai `ciri_en`, `kunci_en`, `pose_en`, `latar_en` dari naskah), termasuk "Gambar sendiri"; lalu Suara, Video.
