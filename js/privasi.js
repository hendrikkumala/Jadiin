// Halaman Privasi (#/privasi) dan Aturan pakai (#/aturan). Isinya harus selalu sesuai dengan yang benar-benar dilakukan app:
// tujuan kiriman baru (connect-src di index.html) atau izin baru = tulis juga di sini. Dijaga tes/t63.js.
import { KONTAK } from './lapor.js';
import { el, alat } from './ui.js';

export const DIUBAH = '2 Januari 2027';
// [alamat di connect-src, nama, yang dikirim]
export const TUJUAN = [
  ['openrouter.ai', 'OpenRouter', 'teks, gambar, atau suara untuk tugas yang kamu jalankan dengan model di sana'],
  ['gen.pollinations.ai', 'Pollinations', 'perintah gambar, gambar contoh, atau teks, kalau kamu menyambungkannya'],
  ['enter.pollinations.ai', 'Halaman login Pollinations', 'hanya saat kamu login ke sana'],
  ['generativelanguage.googleapis.com', 'Google Gemini', 'teks, gambar, atau kalimat narator, kalau kamu menyambungkannya'],
  ['api.openai.com', 'OpenAI', 'teks, gambar, atau kalimat narator, kalau kamu menyambungkannya'],
  ['api.anthropic.com', 'Claude (Anthropic)', 'teks dan gambar untuk diperiksa, kalau kamu menyambungkannya'],
  ['id.wikipedia.org', 'Wikipedia Indonesia', 'kata yang kamu cari untuk Video edukasi'],
  ['api.github.com', 'GitHub', 'mengecek apakah ada versi aplikasi Android yang baru'],
];
const p = (...isi) => el('p', {}, isi), ul = (...l) => el('ul', {}, l.map((x) => el('li', {}, x))), h = (t) => el('h2', {}, t);
const kontak = () => (KONTAK.email ? p('Ada pertanyaan soal ini? Tulis ke ', el('a', { href: `mailto:${KONTAK.email}` }, KONTAK.email), '.') : p('Ada pertanyaan soal ini? Buka ', el('a', { href: '#/lapor' }, 'Lapor masalah'), '.'));

const PRIVASI = () => [
  h('Singkatnya'), ul('Jadiin tidak punya server dan tidak punya akun. Proyek, foto, video, suara, dan obrolanmu disimpan di perangkatmu sendiri.', 'Kami tidak bisa melihat isinya, dan tidak memasang iklan atau pelacak.', 'Yang keluar dari perangkatmu hanya yang dibutuhkan AI yang kamu sambungkan sendiri, saat kamu menjalankan tugasnya.'),
  h('Yang tetap di perangkatmu'), ul('Foto dan video di album Ucapan, video yang kamu masukkan lewat "Pakai videoku", rekaman pasangan di Prewedding, dan file di Edit video. Ini tidak dikirim ke AI.', 'Pengecualiannya hanya di Edit video, dan hanya setelah kamu menyetujuinya: suaranya kalau kamu minta subtitle, Rapikan, atau Jadi short, dan beberapa cuplikan kecil kalau kamu mengizinkan Produser melihat isinya.', 'Kunci API. Kuncinya hanya dipakai untuk menghubungi provider itu, dan tidak ikut di file cadangan atau laporan masalah.'),
  h('Yang dikirim, dan ke mana'), p('Hanya ke layanan yang kamu sambungkan atau kamu pakai:'), el('ul', {}, TUJUAN.map(([, n, k]) => el('li', {}, el('b', {}, n), `: ${k}.`))),
  p('Di "Naskah sendiri", file Word atau PDF-nya dibaca di perangkatmu. Yang dikirim ke Penulis hanya tulisannya, setelah kamu mengetuk "Pecah naskahku".'),
  p('Di "Presentasi", PowerPoint dan PDF-nya juga dibaca di perangkatmu dan tidak dikirim ke mana pun. Yang dikirim hanya kalimat naratornya kalau kamu memakai narator AI atau "Rapikan kalimatnya", dan isi satu slide kalau kamu meminta adegannya digambar. Setelah jadi video, file presentasinya dihapus dari app.'),
  p('Foto produk, foto di "Bahan sendiri", dan foto wajah yang kamu setujui dikirim ke provider AI pilihanmu, karena gambar barunya dicontoh dari sana. Di OpenRouter, permintaanmu diteruskan ke pembuat modelnya. Masing-masing punya aturan penyimpanan sendiri, jadi baca juga kebijakan mereka.'),
  p('Halaman web Jadiin disimpan di GitHub Pages. Seperti situs lain, GitHub mencatat alamat IP pengunjungnya.'),
  h('Izin yang diminta'), ul('Mikrofon: hanya saat kamu mengetuk Rekam.', 'Foto dan video: hanya file yang kamu pilih sendiri.', 'Menyimpan ke galeri, di aplikasi Android: hanya video dan gambar yang kamu buat.'),
  h('Foto orang lain dan anak-anak'), p('Foto anak boleh dipakai di album Ucapan, karena tampil apa adanya dan tidak dikirim ke AI. Untuk wajah yang digambar AI, hanya orang dewasa yang sudah setuju.'),
  h('Menghapus datamu'), p('Hapus proyek atau editannya di app, maka filenya ikut terhapus dari perangkat. Menghapus data situs di browser, atau mencopot aplikasinya, menghapus semuanya. Simpan cadangan dulu kalau masih dibutuhkan. Kunci API juga bisa dihapus di Tim & provider, atau dimatikan dari akun providernya.'),
  kontak(),
];
const ATURAN = () => [
  h('Videomu milikmu'), p('Jadiin tidak mengambil hak apa pun atas video yang kamu buat. Musik buatan app boleh dipakai di mana saja, termasuk untuk jualan. Provider AI punya aturan sendiri soal hasil modelnya, jadi cek aturan mereka kalau videonya untuk usaha.'),
  h('Yang tidak boleh'), ul('Memakai wajah atau suara orang yang tidak setuju, atau wajah anak-anak untuk digambar AI.', 'Meniru tokoh film, kartun, merek, atau lagu milik orang lain tanpa izin.', 'Membuat konten yang menipu, memfitnah, mengancam, atau porno.', 'Mengaku video AI sebagai kejadian sungguhan.'),
  h('Cek dulu sebelum mengunggah'), p('AI bisa salah menulis fakta, harga, atau tulisan di gambar. Kamu yang bertanggung jawab atas isi yang kamu unggah. TikTok, Instagram, dan YouTube punya tombol untuk menandai video AI, jadi nyalakan saat mengunggah.'),
  h('Biaya'), p('Jadiin gratis. Kalau kamu memakai model berbayar, biayanya ditagih provider dari saldomu. App menampilkan perkiraannya sebelum kamu mulai, dan tagihan akhirnya bisa sedikit berbeda.'),
  h('Tanpa jaminan'), p('Jadiin disediakan apa adanya dan masih terus dikembangkan. Datamu hanya ada di perangkatmu, jadi simpan cadangan secara berkala. Kami tidak bisa mengembalikan proyek yang hilang.'),
  kontak(),
];
export function layarAturan(layar, yang) {
  const privasi = yang === 'privasi', judul = privasi ? 'Privasi' : 'Aturan pakai'; document.title = `${judul} - Jadiin`;
  layar.replaceChildren(el('section', { class: 'aturanpakai' }, el('header', {}, alat(privasi ? 'lensa' : 'naskah'), el('div', {}, el('a', { class: 'balik', href: '#/' }, 'Kembali'), el('h1', {}, judul), el('p', {}, privasi ? 'Apa yang disimpan, apa yang dikirim, dan ke mana.' : 'Yang boleh, yang tidak, dan yang perlu kamu tahu.'))),
    (privasi ? PRIVASI : ATURAN)(), el('p', { class: 'petunjuk' }, `Terakhir diubah ${DIUBAH}. `, el('a', { href: privasi ? '#/aturan' : '#/privasi' }, privasi ? 'Baca Aturan pakai' : 'Baca Privasi'))));
}
