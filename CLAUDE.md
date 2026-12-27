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
- **Otak:** Gemini dulu (gratis), lalu GPT dan Claude. Harus API key; langganan ChatGPT/Gemini tidak bisa dipakai.
- Menyusul: cari cerita viral, jadwal konten, upload otomatis.

## Tampilan (permintaan pemilik: ikon, menu, tombol harus dirender, tidak kaku seperti "AI slop")
- Tema studio film mini: menu = benda sungguhan. Tidak memakai emoji/ikon garis, gradasi ungu-biru, kaca buram, kartu seragam.
- Tombol terasa ditekan; gerakan hanya kalau ada artinya (klaper menutup = video jadi). Hormati `prefers-reduced-motion`.
- **Tanah liat DITINGGALKAN** (28 Des 2026, pemilik: "lebih profesional, jangan seperti anak-anak"). Pengganti: `sketsa/` A "Studio gelap" (saran) / B "Studio terang",
  HP & PC; menunggu pilihan pemilik. App asli masih memakai tanah liat sampai dipilih. Ikon alat studio & cuplikan film: `aset/studio.py`.
- (Lama) Tanah liat: Ikon di `aset/ikon/`; benda baru dibuat lewat `aset/render.py tanahliat aset/ikon <nama>`.
- Tampilan app (tanah liat) berbeda dari **gaya video** (`js/gaya.js`: kartun, 3D, clay, anime, dongeng, komik, pixel, seperti foto, tulis sendiri). Satu proyek = satu gaya.
- "Seperti foto" hanya tokoh karangan, bukan wajah orang sungguhan.

## Tim & provider (disepakati, belum dibangun)
- Tugas → provider → **model**; tiap tugas (Penulis, Pelukis, Video, Narator) bisa beda provider, bisa per proyek. Cara "Praktis" / "Atur sendiri".
- Model dipisah: **Gratis / Saldo gratis / Berbayar**; daftar diambil langsung dari provider; harga hanya kalau datanya ada. Jatah gratis habis → tanya, jangan pindah diam-diam ke berbayar.
- Login di web: OpenRouter & Pollinations (OAuth PKCE). Claude: API key saja. ChatGPT: paket resmi `openai/sign-in-with-chatgpt-devkit` butuh app lokal (127.0.0.1), lisensi nonkomersial → versi PC.
- Video Pollinations (semua `paid_only`, 27 Des 2026): Wan 2.2 $0,01/dtk, Seedance 2.0 Fast $0,07, Veo 3.1 Fast $0,08, Kling 4.0 Flash $0,094, Seedance 2.5 $0,103. Bawaan: gambar digerakkan Jadiin (gratis).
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
| `index.html`, `css/app.css`, `js/app.js` | App: layar depan, proyek (`#/p/<id>`), pilih ide, naskah, Pengaturan |
| `js/penulis.js` | Pencari ide (3 versi) & Penulis (naskah per adegan), perintah AI, cek ukuran tanpa AI (`kurang`), perbaiki sekali |
| `js/gemini.js` | Panggil Gemini: model Flash terbaru dari daftar akun, pindah model kalau jatah habis |
| `js/simpan.js` | Proyek & kunci di localStorage (`jadiin.projects`, `jadiin.key.*`) |
| `js/gaya.js` | Daftar gaya video |
| `uji/`, `js/uji.js` | Halaman uji karakter |
| `js/pollinations.js` | Daftar model + buat gambar dari teks / gambar contoh, menunggu jatah |
| `js/cutout.js` | Hapus latar polos + bayangan abu-abu (dari tepi gambar), bayangan buatan sendiri (`grounded`) |
| `aset/render.py` | Ikon & tombol 3D: satu definisi benda, tiga bahan, dirender Blender (`pip install bpy pillow`, Python 3.13) jadi `.webp` |
| `sketsa/` | Sketsa tampilan profesional: `index.html` (pemilih), `layar.*` (depan, papan adegan, tim & provider) |
| `aset/studio.py` | Alat studio 3D & cuplikan film contoh |
| `font/` | Grandstander (judul), Atkinson Hyperlegible (isi), keduanya berlisensi OFL |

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
- Jadi: Ide → Naskah (setuju, ubah langsung, minta perbaikan, salin). Diuji dengan Gemini tiruan; belum dengan kunci asli.
- Berikutnya: tahap Karakter & Gambar di dalam proyek (pakai `ciri_en`, `kunci_en`, `pose_en`, `latar_en` dari naskah), lalu Suara, Video.
