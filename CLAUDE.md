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
- Menunggu pemilik memilih satu dari tiga gaya di `/sketsa/`.

## Hasil uji karakter
- 27 Des 2026, Bolt, `flux.2-klein-4b` + gambar contoh: badan, warna, tas, antena konsisten di 5 pose. Mata jadi dua di 2 pose
  → "Ciri yang tidak boleh berubah" diulang tiap pose; perintah pose tidak menyebut "eyes". Menunggu tes ulang pemilik.

## Peta kode
| File | Isi |
|---|---|
| `index.html`, `css/style.css` | Halaman uji karakter |
| `js/app.js` | Alur halaman: kunci, karakter utama, pose, nilai, lembar karakter |
| `js/pollinations.js` | Daftar model + buat gambar dari teks / gambar contoh, menunggu jatah |
| `js/cutout.js` | Hapus latar polos + bayangan abu-abu (dari tepi gambar), bayangan buatan sendiri (`grounded`) |
| `aset/render.py` | Ikon & tombol 3D: satu definisi benda, tiga bahan, dirender Blender (`pip install bpy pillow`, Python 3.13) jadi `.webp` |
| `sketsa/` | Halaman pilih gaya (tanah liat / kayu / kertas) |
| `font/` | Grandstander (judul), Atkinson Hyperlegible (isi), keduanya berlisensi OFL |

## Catatan teknis
- Alamat `hendrikkumala.github.io` dipakai bersama Gaby → penyimpanan browser juga bersama. **Semua kunci localStorage wajib berawalan `jadiin.`**; jangan baca/hapus milik `gaby.`.
- Pollinations: `GET gen.pollinations.ai/image/{prompt}` (teks), `POST /v1/images/edits` multipart (gambar contoh), `GET /image/models` (daftar + harga). Key di header `Authorization`, jangan di alamat.
  Dicek 27 Des 2026: **tidak ada model gambar berharga nol**. "Gratis" = model tanpa `paid_only`, dibayar saldo gratis (Quest) akun; besarnya belum diketahui.
  Bawaan: `tongyi-mai/z-image-turbo` (0,004/gambar, teks) dan `black-forest-labs/flux.2-klein-4b` (0,005/gambar, menerima gambar contoh). Model `paid_only` dan `community/` disembunyikan.
  ID model ada di field `name`; harga per gambar hanya kalau `flat_rate: true`, selain itu per token. Foto contoh yang dikirim disimpan Pollinations ±2 hari.
- `connect-src` di `index.html` (CSP) membatasi alamat yang boleh dihubungi; tambah di situ kalau ada layanan baru.
