Pustaka pihak ketiga. Dimuat hanya saat dibutuhkan: yang pertama saat membuat video, PDF.js saat membuka naskah PDF.

- `mediabunny.min.mjs`: Mediabunny 1.66.8, MPL-2.0, https://github.com/Vanilagy/mediabunny (tidak diubah)
- `aac-encoder.min.mjs`, `aac-encoder.worker.js`: @mediabunny/aac-encoder 1.66.8, MPL-2.0, berisi FFmpeg (LGPL). Satu perubahan: alamat impor `mediabunny` menjadi `./mediabunny.min.mjs`.
- `pdf.min.mjs`, `pdf.worker.min.mjs`: PDF.js 6.5.438 (build "legacy", untuk browser HP yang lebih lama), Apache-2.0, https://github.com/mozilla/pdf.js (tidak diubah, lisensinya di `LICENSE-pdfjs.txt`)
