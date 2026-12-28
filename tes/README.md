# Tes otomatis Jadiin

Membuka Jadiin di browser sungguhan (Chromium) dengan provider **tiruan**. Tidak memakai kunci asli dan tidak menghubungi provider, jadi gratis. Kunci yang tertulis di sini (`...RAHASIA`) palsu, dipakai untuk memastikan kunci tidak bocor.

## Menjalankan
Butuh Node.js, ffmpeg, dan Python 3.

```
cd tes
npm install
npx playwright install chromium
node jalan.js            # semua tes, sekitar satu menit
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
| t20 | Tombol "Jadikan video": harga, pesanan, gagal, lanjut setelah halaman ditutup |
| t21, t22 | Panduan dan petunjuk tahap |
| t14, t19, t21 | Tata letak di 320x700, 390x844, 1000x505, 1440x900 |

`mock.js` = provider tiruan, `siap.js` = proyek contoh, `data/` = daftar model dan berkas contoh. Menambah tes: buat `t23.js`, nanti ikut dijalankan sendiri.

Lulus di sini belum berarti cocok dengan akun asli atau iPhone. Lihat "Belum dites" di `../STATUS.md`.
