// Template Prewedding: satu pasangan yang selalu bertemu di beberapa kehidupan. Isi file ini: data tetap, waktu, dan perintah gambarnya.
// Proyek: p.templat = 'prewedding', p.pasangan = [{ nama, jk: 'p' | 'l', ciri }, x2], p.gaya = 'film' untuk Film realistis (pemerannya orang rekaan, atau wajah sendiri dari foto: js/wajah.js).
// Episode: e.pw = { zaman: [{ tempat, tahun }], suasana: 'romantis' | 'lucu', tanggal: 'YYYY-MM-DD' | '', cerita, rekam }.
//   gaun = baju pengantin di adegan pernikahan (GAUN). Tidak ada = Penulis yang memilih.
//   suasana, gaun, benda bisa 'sendiri' = ditulis pengguna di suasanaTeks, gaunTeks, bendaTeks. cerita = "Maunya seperti apa?" (js/mau.js).
// Kisah kalian bertemu dan Custom tidak memakai e.pw, melainkan e.momen (jenis 'temu' dan 'kisah', js/momen.js) dengan pasangannya sebagai tokoh di p.bahan.
//   komposisi = true ("Komposisi film", hanya Beberapa kehidupan): tiap kehidupan dibuka pemandangan luas (babak 'luas') dan punya satu gambar detail sebelum bertemu (babak 'detail'), tokohnya tidak memenuhi layar, kainnya tertiup angin, dan dua adegan sendirinya dipotong berselang-seling.
//   rekam = true (hanya Film realistis): kehidupan terakhir dan penutupnya diisi rekaman pasangan sendiri. Rekamannya tidak pernah dikirim ke AI.
// Cerita: c.zaman = [{ atas, nama, tahun, baju: [en, en] }] (yang terakhir = pernikahan, tanpa kartu), c.penutup = [baris x4].
// Aksi romantis: e.pw.aksi = true dan e.pw.benda = benda pengikatnya (BENDA). Pemerannya sama dengan Film realistis (p.gaya = 'film'). Tiap kehidupan punya satu adegan lagi, babak 'dekat', dan ada narator.
// Adegan: .zaman = nomor zaman, .babak = 'luas' | 'dia1' | 'dia2' | 'detail' | 'temu' | 'dekat' | 'nikah', .detik = lamanya di layar, .narasi = teks di layar (boleh kosong), .tilik = hasil Pemeriksa, .rekam = diisi rekaman (foto = potongan gambar dari rekamannya).
//   Aksi romantis: .narasi = kalimat narator (boleh kosong), .aksi = { tekan: kata yang diberi warna emas, rasa: cara membacanya, bunyi: bunyi klipnya, kuat: ada benturan }. c.zaman[i].efek = EFEK.
import { asli } from './wajah.js';
import { datar, BINGKAI } from './bentuk.js';
import { larangan } from './mau.js';

export const prewed = (e) => !!e?.pw;
export const nyata = (p) => !!p?.templat && p.gaya === 'film';
export const aksi = (e) => !!e?.pw?.aksi;
export const komposisi = (e) => !!e?.pw?.komposisi && !aksi(e);
export const bisu = (e) => prewed(e) && !aksi(e); // tanpa narator
export const SUASANA_PW = [['romantis', 'Romantis'], ['lucu', 'Lucu'], ['sendiri', 'Tulis sendiri']];
export const BATAS = [3, 6];
// Lama tiap bagian, diambil dari video contoh yang sudah disetujui.
export const LAMA = { kartu: 1.25, dia: 1.6, temu: 4.2, temuAkhir: 3, nikah: 5.2, penutup: 3.6 };
export const LAMA_FILM = { ...LAMA, dia: 2.2, temu: 4.8, temuAkhir: 4.8, nikah: 5.4 }; // orang sungguhan butuh waktu sedikit lebih lama untuk dilihat
// Komposisi film: tiap adegan sendiri tampil dua kali setengahnya, jadi yang terlihat potongan 1,2 detik. Enam kehidupan tetap di bawah 90 detik.
export const LAMA_KOMPOSISI = { ...LAMA, luas: 2.2, dia: 2.4, detail: 1.3, temu: 3.6, temuAkhir: 3.2 };
export const lamaPw = (n, film = false, luas = false, rekam = false) => {
  const b = film ? LAMA_FILM : LAMA, l = luas ? LAMA_KOMPOSISI : b, z = luas && !rekam ? l : b;
  return (n - 1) * (l.kartu + (l.luas || 0) + (l.detail || 0) + 2 * l.dia + l.temu) + z.kartu + (z.luas || 0) + (z.detail || 0) + 2 * z.dia + z.temuAkhir + z.nikah + z.penutup;
};
export const LAMA_AKSI = { pembuka: 3.8, dia1: 3.4, dia2: 3.2, temu: 4.4, dekat: 4.2, nikah: 4.8, penutup: 3.4 };
export const lamaAksi = (n) => { const l = LAMA_AKSI, satu = l.dia1 + l.dia2 + l.temu; return l.pembuka + n * satu + (n - 1) * l.dekat + l.nikah + l.penutup; };
export const BATAS_AKSI = 5; // lebih dari ini videonya lewat dari 90 detik
export const EFEK = ['bara', 'kelopak', 'tanpa'];
// Satu benda yang dibawa dari kehidupan ke kehidupan. Warnanya juga dipakai kain yang menyapu layar.
export const BENDA = [['pita', 'Pita merah', 'a long red silk ribbon', [200, 22, 30]], ['syal', 'Syal merah', 'a long red knitted wool scarf', [196, 24, 34]], ['selendang', 'Selendang emas', 'a long golden silk shawl', [206, 148, 40]], ['kain', 'Kain biru', 'a long deep blue silk sash', [34, 74, 168]], ['sendiri', 'Tulis sendiri', '', [206, 148, 40]]];
// Kain yang menyapu layar mengikuti warna yang disebut di bendanya.
const WARNA_BENDA = [[/pink|merah muda|mawar/i, [214, 96, 130]], [/merah|ruby|delima/i, [200, 22, 30]], [/biru|safir/i, [34, 74, 168]], [/hijau|giok|zamrud/i, [28, 122, 84]], [/perak|putih|kristal/i, [188, 194, 204]], [/ungu/i, [112, 58, 150]], [/hitam/i, [46, 46, 54]], [/cokelat|coklat|kayu/i, [128, 84, 48]]];
// Baju pengantin di adegan pernikahan: { p: perempuan, l: laki-laki }. Yang terakhir membiarkan Penulis mengikuti tempat kehidupan terakhir.
export const GAUN = [
  ['putih', 'Gaun putih, jas', { p: 'a modest ivory white wedding gown with long lace sleeves, a high neckline, a full satin skirt, a long soft veil and closed white satin shoes', l: 'a classic black tuxedo with a white shirt, a black bow tie, a white flower on the lapel and black leather shoes' }],
  ['kebaya', 'Kebaya, beskap', { p: 'a modest fully lined ivory kebaya with long sleeves, a long batik wrap skirt, jasmine hair ornaments and closed gold slippers', l: 'a black embroidered beskap jacket, a long batik wrap cloth, a blangkon headdress and black closed slippers' }],
  ['tionghoa', 'Merah Tionghoa', { p: 'a modest red Chinese wedding jacket and long skirt with gold phoenix embroidery, a gold hairpin and red embroidered shoes', l: 'a dark red Chinese wedding tunic with gold dragon embroidery, black trousers and black cloth shoes' }],
  ['bebas', 'Ikut tempatnya', null],
  ['sendiri', 'Tulis sendiri', null],
];
export function bajuNikah(p, e) {
  const g = !e.pw.rekam && GAUN.find((x) => x[0] === e.pw.gaun)?.[2];
  if (!e.pw.rekam && e.pw.gaun === 'sendiri' && e.pw.gaunTeks) return `BAJU PENGANTIN sudah ditentukan pengguna, wajib dipakai di "nikah" dan jangan diganti: <<<${bersih(e.pw.gaunTeks)}>>>. Lengkapi yang belum disebut supaya serasi dan sopan, termasuk alas kakinya, untuk kedua orang. Kalau cirinya berhijab, rambutnya tertutup kerudung yang senada.\n`;
  return g ? `BAJU PENGANTIN sudah dipilih pengguna, wajib dipakai di "nikah" dan jangan diganti baju adat lain: ${p.pasangan.map((o, i) => `orang ${i + 1} = ${g[o.jk]}`).join('; ')}. Kalau cirinya berhijab, rambutnya tertutup kerudung yang senada.\n` : '';
}
export const bendaDari = ({ benda, bendaTeks }) => (benda === 'sendiri' && bendaTeks ? ['sendiri', bendaTeks, 'translate it to English and keep its color and shape', (WARNA_BENDA.find(([r]) => r.test(bendaTeks)) || [0, [206, 148, 40]])[1]] : BENDA.find((b) => b[0] === benda) || BENDA[0]);
// Kotak "Maunya seperti apa?" untuk lintas zaman dan Aksi romantis: bisa berisi kisah asli mereka, keinginan, atau dua-duanya.
export function catatanPasangan(cerita) {
  if (!cerita) return '';
  const { kata } = larangan(cerita);
  return `CATATAN DARI PASANGANNYA, yang paling penting di tugas ini: <<<${bersih(cerita)}>>>
- Kalau isinya kisah nyata mereka, pakai di kehidupan terakhir dan pernikahannya. Keinginan lainnya (kejadian, suasana, benda, yang harus ada) berlaku di semua kehidupan dan MENGALAHKAN kebiasaan umum di perintah ini. Tempat dan tahunnya tetap seperti di daftar KEHIDUPAN.${kata.length ? `\n- Yang TIDAK dimaui (${kata.join(', ')}) jangan muncul di kolom mana pun, jangan pula ditulis untuk dibantah, karena pelukis menggambar semua yang disebut.` : ''}
`;
}
export const batasTeks = 8; // kata di layar saat mereka bertemu
export const jumlahGambar = (n, rekam = false, laga = false, luas = false) => (laga ? n * 4 : n * 3 + 1) + (luas && !laga ? 2 * jumlahDetail(n, rekam) : 0) - (rekam ? JUMLAH_REKAM : 0);
export const jumlahDetail = (n, rekam = false) => n - (rekam ? 1 : 0); // gambar detail cukup digerakkan app, karena tampilnya hanya 1,3 detik
export const JUMLAH_REKAM = 4;
export const KE = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima', 'keenam'];
export const CONTOH = [["Chang'an, Tiongkok", '750'], ['Majapahit, Jawa', '1350'], ['Amsterdam, Belanda', '1637'], ['Saint Petersburg, Rusia', '1812'], ['New York, Amerika', '1925'], ['Paris, Prancis', '1889'], ['Sydney, Australia', '1932'], ['Istanbul, Turki', '1560'], ['Kyoto, Jepang', '1700'], ['Jakarta', '2026']];
export const CONTOH_AKSI = [['Tiongkok', '1120'], ['Jepang', '1336'], ['Inggris', '1415'], ['Jakarta', '2026'], ['Majapahit, Jawa', '1350']];

// "200 SM" = -200. null = tidak terbaca.
export function angkaTahun(t) { const m = /(\d{1,4})\s*(sm|bc)?/i.exec(String(t)); return m ? (m[2] ? -1 : 1) * Number(m[1]) : null; }
export function selisihTahun(zaman) { const l = zaman.map((z) => angkaTahun(z.tahun)).filter((x) => x !== null); return l.length > 1 ? Math.max(...l) - Math.min(...l) : 0; }
export const tanggalTeks = (t) => (/^\d{4}-\d\d-\d\d$/.test(t) ? new Date(`${t}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
export function penutupBawaan(p, e) {
  const n = selisihTahun(e.pw.zaman);
  if (aksi(e)) return [`${['Tiga', 'Empat', 'Lima', 'Enam'][e.pw.zaman.length - 3]} kehidupan. Satu janji.`, bendaDari(e.pw)[1].replace(/^./, (x) => x.toUpperCase()).slice(0, 40), p.pasangan.map((x) => x.nama).join(' & '), tanggalTeks(e.pw.tanggal)];
  return [n > 1 ? `Butuh ${n.toLocaleString('id-ID')} tahun.` : 'Dari kehidupan ke kehidupan.', e.pw.suasana === 'lucu' ? 'Akhirnya jadi.' : 'Akhirnya bersama.', p.pasangan.map((x) => x.nama).join(' & '), tanggalTeks(e.pw.tanggal)];
}

// Pertemuan digambar dulu, karena bajunya dicontoh oleh gambar sendirinya.
const menyusul = (a) => a.babak === 'dekat' || a.babak === 'detail' || !!a.babak?.startsWith('dia');
export const urutanGambar = (c, l) => [...l].sort((a, b) => menyusul(c.adegan[a]) - menyusul(c.adegan[b]) || a - b);
export const gambarTemu = (c, a) => (menyusul(a) ? c.adegan.find((x) => x.zaman === a.zaman && x.babak === 'temu') : null);
// Komposisi film tidak mencontoh gambar pertemuannya: di tes asli, jarak kamera, pose, dan sisa baju pasangannya ikut tersalin. Gambar itu hanya dipakai Pemeriksa untuk membandingkan bajunya.
export const contohBaju = (e, a) => (komposisi(e) ? null : gambarTemu(e.cerita, a));

// ---------- Perintah ----------
const bersih = (t) => String(t || '').replace(/<<<|>>>/g, '').trim();
const ORANG = { p: 'woman', l: 'man' };
const PENUH = (p) => `One single picture that fills the whole ${datar(p) ? 'horizontal 16:9' : 'vertical 9:16'} frame edge to edge, no text, letters, captions, borders or watermark.`;
const DEWASA = 'clearly a grown adult with realistic adult proportions, seven and a half heads tall, normal sized head';
const jk = (p, nama) => p.pasangan?.find((x) => x.nama === nama)?.jk || 'p';
const sebut = (p, k) => `the ${ORANG[jk(p, k.nama)]} (${bersih(k.kunci_en || k.ciri_en)})`;
const MATA = 'Nobody looks at the camera.';
// Wajah sendiri: kalimat ini hasil tes 30 Des 2026. Tanpa "do not slim, beautify", modelnya merapikan wajahnya sampai tidak mirip.
export const JAGA = 'Keep the facial identity unchanged and instantly recognizable: same face shape and cheeks, same eyebrows, eyes, nose and lips, same skin tone, same hair or headscarf, same facial hair, same body build. Do not slim, beautify or change the age.';
// Film realistis: pemerannya orang yang tidak ada, kecuali yang memasukkan fotonya sendiri dan setuju (js/wajah.js).
function perintahPemeran(p, k, gaya, catatan, adaAcuan, n) {
  const j = jk(p, k.nama);
  if (asli(p, k.nama)) return `Photorealistic casting portrait of the grown adult ${ORANG[j]} in the reference ${n > 1 ? `images. All ${n} images show the same person` : 'image'}. ${JAGA} Head and shoulders, three-quarter view, calm friendly expression with closed mouth, plain light grey t-shirt, plain light wall, even soft daylight. Exactly one person, no text. Frame from a feature film, real camera, natural skin with pores.${catatan}`;
  return `${adaAcuan ? 'Keep the same fictional person as in the reference image, changing only what is requested. ' : ''}Photorealistic casting portrait of one fictional ${j === 'l' ? 'actor' : 'actress'}, a person who does not exist and does not resemble any real or famous person: a grown adult ${ORANG[j]}, ${bersih(k.ciri_en)}.${k.kunci_en ? ` Must have: ${bersih(k.kunci_en)}.` : ''} Clearly an adult, never a teenager, and looking exactly the stated age, not older: healthy even skin, bright eyes, no wrinkles or eye bags. Good-looking and well groomed like the lead of a romantic film. Head and shoulders, three-quarter view, a warm soft closed-mouth smile with friendly eyes, plain light grey t-shirt, plain light wall, even soft daylight so the skin tone is exactly as described. Exactly one person, no text. Style: ${gaya}.${catatan}`;
}
const sosokFilm = (p, x) => (asli(p, x.nama) ? `the ${ORANG[jk(p, x.nama)]}` : `the ${ORANG[jk(p, x.nama)]} (fictional ${jk(p, x.nama) === 'l' ? 'actor' : 'actress'}, ${bersih(x.kunci_en || x.ciri_en)})`);
const jaga = (p, k) => { const l = k.filter((x) => asli(p, x.nama)); return l.length ? ` ${l.length > 1 ? 'For both faces' : `For the face of the ${ORANG[jk(p, l[0].nama)]}`}: ${JAGA.replace(/^K/, 'k')}` : ''; };
// Aksi romantis: jarak kameranya berganti di tiap adegan, supaya tidak semua gambar berisi orang berdiri dari kepala sampai kaki.
const LENSA_AKSI = {
  dia1: ['epic very wide shot, the character stands out in the lower third against a huge landscape', 'low angle medium shot, waist up, the character close to the camera', 'dynamic low angle from the front side, full body in strong motion', 'medium shot from the side, waist up, soft glowing background'],
  dia2: ['dynamic low angle, full body in the middle of a leap or a strike', 'dynamic side view, full body, strong rim light', 'medium close shot, chest up, three-quarter view, hair and cloth blowing', 'low angle medium shot, knees up'],
  temu: ['medium shot, waist up, side view, low angle, both faces close to each other', 'medium close shot, chest up, side view, both faces close to each other', 'medium close shot, chest up, three-quarter side view', 'medium shot, knees up, side view'],
  dekat: ['medium close shot, waist up, golden backlight, foreheads almost touching', 'low angle medium wide shot, knees up', 'medium close shot, chest up, strong golden backlight', 'medium shot, waist up, side view'],
  nikah: ['medium shot, knees up, slightly low angle'],
};
export const lensaAksi = (babak, i) => LENSA_AKSI[babak][i % LENSA_AKSI[babak].length];
const GAYA_AKSI = 'A real frame from a live-action epic historical romance feature film, photographed on location by an award-winning cinematographer with a cinema camera and a fast anamorphic lens wide open: shallow depth of field, the background softly out of focus, natural skin with pores and fine hairs, real worn fabric, soft highlight roll-off, restrained natural film colors, fine film grain; not HDR, not over-sharpened, not airbrushed, not a painting, not an illustration, not 3D, not a video game';
// Tanpa ini cahayanya rata dari depan dan semuanya tajam, jadi terlihat seperti gambar komputer.
const CAHAYA_AKSI = 'Lit like a movie: one motivated key light from the side or from behind, coming only from the low sun, moon, fire, lanterns or window of this place; a glowing rim on the hair and shoulders; the side of the face away from the light falls into soft shadow; deep shadows, thin haze in the air. No flat front light, no even fill light.';
function perintahAksi(p, c, a, { satu, momen, koreksi, catatan }) {
  const z = c.zaman[a.zaman], k = a.siapa.map((n) => c.karakter.find((x) => x.nama === n)).filter(Boolean), sama = k.length > 1 && jk(p, k[0].nama) === jk(p, k[1].nama), rapi = (t) => bersih(t).replace(/\.+$/, ''), baju = (x) => rapi(z.baju[c.karakter.indexOf(x)]).replace(/[;,.]?\s*(no|without) (eye)?glasses/gi, '');
  const sosok = (x) => sosokFilm(p, x), sebutan = (x) => (sama ? (x === k[0] ? 'first person' : 'second person') : ORANG[jk(p, x.nama)]);
  const kamera = lensaAksi(a.babak, a.zaman), dekat = /(chest|waist|knees) up/.exec(kamera)?.[1], potong = dekat ? ` The frame ends at the ${dekat}: ${dekat === 'knees' ? 'feet and shoes are' : 'legs, feet and shoes are'} outside the picture${dekat === 'knees' ? '' : ', the faces are large'}.` : '';
  const lama = angkaTahun(z.tahun) < 1700, contoh = satu && k.length > 1 ? `The reference image shows two faces side by side: on the left ${sosok(k[0])}, on the right ${sosok(k[1])}.` : k.map((x, i) => `Reference image ${i + 1} shows the face of ${sosok(x)}.`).join(' ');
  const acuan = momen ? ` Reference image ${k.length + 1} is another moment of the same film: copy the clothes, armor and colors ${k.length > 1 ? 'of both' : 'of this character'} from it, but this is a different moment${k.length > 1 ? '' : ' and the other main character is NOT here'}.` : ' Ignore the t-shirts and plain wall of the references.';
  return `${GAYA_AKSI}. Framing: ${kamera}.${potong} ${CAHAYA_AKSI} One moment in the film. Place: ${rapi(a.latar_en)}, year ${bersih(z.tahun)}.${lama ? ' Only natural handmade materials, no modern paving, metal gates, glass or plastic.' : ''} ${k.length > 1 ? '' : 'Only one main character. '}${contoh} Keep ${k.length > 1 ? 'their faces and skin tones exactly so they are clearly the same two actors' : 'the face and skin tone exactly'}.${jaga(p, k)}${acuan} ${k.map((x) => `The ${sebutan(x)} wears ${baju(x)}.`).join(' ')} Action: ${rapi(a.aksi_en)}. The expressions come from this action, not from the calm smile in the reference portraits. ${k.length > 1 ? 'Both are grown adults, similar in height. Show each of them exactly once.' : 'A grown adult.'} Natural human proportions, correct hands with five fingers. ${MATA} No blood, no wounds. Clothes are thick, opaque and modest. Everything fits the place and the year.${koreksi} Camera again: ${kamera}.${potong} Keep faces in the upper ${dekat ? 'half' : 'two thirds'}. Side or back light, dark side of the face in shadow, blurred background. ${PENUH(p)}${catatan}`;
}
function perintahFilm(p, c, a, gaya, { satu, momen, koreksi, catatan }) {
  const z = c.zaman[a.zaman], k = a.siapa.map((n) => c.karakter.find((x) => x.nama === n)).filter(Boolean), baju = (x) => bersih(z.baju[c.karakter.indexOf(x)]).replace(/[;,.]?\s*(no|without) (eye)?glasses/gi, '').replace(/\.+$/, '');
  const sosok = (x) => sosokFilm(p, x);
  const awal = `${gaya}. One moment in the film. Place: ${bersih(a.latar_en).replace(/\.+$/, '')}.`, cocok = `Everything fits the place and the year ${bersih(z.tahun)}: clothes, footwear, hair ornaments, buildings, ground and objects.${angkaTahun(z.tahun) < 1700 ? ' Only natural handmade materials, no modern paving, metal gates, glass or plastic.' : ''} All clothes are thick, opaque and modest.`;
  if (a.babak.startsWith('dia')) {
    return `${awal} Only one main character: ${sosok(k[0])}. Reference image 1 shows the face, keep it exactly.${jaga(p, k)}${momen ? ' Reference image 2 is another moment of the same film: copy the clothes, colors and light of this character from it, but this is a different moment and the other main character is NOT here.' : ' Ignore the t-shirt and plain wall of the reference.'} Clothes: ${baju(k[0])}. Action: ${bersih(a.aksi_en)}. A grown adult with natural human proportions. ${MATA} ${cocok}${koreksi} Camera: ${LENSA[a.babak][a.zaman % 6]}. ${PENUH(p)}${catatan}`;
  }
  const contoh = satu ? `The reference image shows two faces side by side: on the left ${sosok(k[0])}, on the right ${sosok(k[1])}.` : k.map((x, i) => `Reference image ${i + 1} shows the face of ${sosok(x)}.`).join(' ');
  return `${awal} ${contoh} Keep their faces, hairstyle, glasses if any, and skin tone exactly so they are clearly the same two actors.${jaga(p, k)} Ignore the t-shirts and plain wall of the references. ${k.map((x) => `The ${jk(p, k[0].nama) === jk(p, k[1].nama) ? (x === k[0] ? 'first person' : 'second person') : ORANG[jk(p, x.nama)]} wears ${baju(x)}.`).join(' ')} Action: ${bersih(a.aksi_en)}. Both are grown adults with natural human proportions, similar in height. Show each of them exactly once. ${MATA} ${cocok}${koreksi} Camera: ${a.babak === 'nikah' ? LENSA.temu[3] : LENSA.temu[a.zaman % 6]}. Keep faces in the upper two thirds. ${PENUH(p)}${catatan}`;
}
// Wajahnya digambar dari ciri tertulis, bukan dari fotonya: di tes, foto yang ditempel ke model gambar jadi wajah foto di badan kartun.
export function perintahWajah(p, k, gaya, catatan, adaAcuan, foto = 0) {
  if (nyata(p)) return perintahPemeran(p, k, gaya, catatan, adaAcuan, foto);
  return `${adaAcuan ? 'Redraw the character from the reference image, keeping everything the same except the requested change. ' : ''}A drawn head and shoulders portrait of one fictional grown adult ${ORANG[jk(p, k.nama)]}: ${bersih(k.ciri_en)}.${k.kunci_en ? ` Must have: ${bersih(k.kunci_en)}.` : ''} Clearly an adult face, never a teenager or a child. Even soft daylight, so the skin tone is exactly as described and not darker. Three-quarter view toward the viewer, warm natural smile, plain long-sleeve grey shirt, plain light background, exactly one person, no text. Style: ${gaya}. Clearly an artwork and not a photo.${catatan}`;
}
const LENSA = {
  temu: ['medium shot, waist up, three-quarter angle', 'medium wide shot at eye level', 'medium shot, waist up, at eye level', 'medium shot, knees up, slightly low angle', 'medium wide shot, three-quarter angle', 'medium close shot, chest up, at eye level'],
  dia1: ['close medium shot, softly blurred lights behind', 'chest up, warm backlight', 'close medium shot', 'three-quarter back view looking over the shoulder, chest up', 'medium shot, slightly low angle', 'medium shot'],
  dia2: ['low angle, chest up', 'dynamic wide shot from the side', 'medium shot', 'low angle, full body', 'medium shot from slightly above', 'medium shot, seen from the side'],
};
// ---------- Komposisi film ----------
// Hasil uji 1 Januari 2027 ("Hutan Bambu", FLUX 3 Klein dan Mischief 2): tokoh di sepertiga layar, ada lapisan di depan, dan kain yang sudah melayang di gambarnya. Kain yang diam di gambar juga kaku di videonya.
const ANGIN = 'A strong steady wind (indoors: a draft from an open door) catches everything light in this exact moment: scarf, wide sleeves, coat, hem, veil and loose hair are lifted and sweep far to one side in long soft curves, and leaves, petals, dust or snow of this place fly through the air.';
const ANGIN_BADAN = ANGIN.replace('scarf, wide sleeves, coat, hem, veil and loose hair', 'scarf, wide sleeves, collar, veil and loose hair');
// Kain di leher hanya disebut kalau bajunya memang punya; di tes, kain yang tidak ada digambar jadi pita putih melayang.
const LEHER = /\b(shawl|scarf|stole|selendang|cape|cloak|veil|pibo|ribbon)\b/i;
const anginDekat = (baju) => `A strong steady wind blows ${LEHER.test(baju) ? 'loose strands of hair and the light fabric at the neck far to one side in long soft curves' : 'loose strands of hair and the edge of the collar to one side'}, and small leaves, petals, dust or snow of this place fly past the face.`;
// Yang berhijab: rambutnya tidak pernah disebut, dan kainnya tetap menutup walau tertiup angin.
const HIJAB = /hijab|headscarf|head scarf|kerudung|jilbab/i, berhijab = (x) => HIJAB.test(`${x?.ciri_en || ''} ${x?.kunci_en || ''} ${x?.ciri || ''}`);
const GANTI_HIJAB = [['veil and loose hair are lifted', 'veil and loose fabric ends are lifted'], ['loose strands of hair and ', 'the loose end of the headscarf and '], ['the hair almost touches', 'the headscarf almost touches'], ['rim on the hair and shoulders', 'rim on the headscarf and shoulders'], ['rim on hair and fabric edges', 'rim on fabric edges'], [', the light fabric streaming sideways', ', with a headscarf that fully covers the hair, the light fabric streaming sideways']];
const jagaHijab = (t, a) => GANTI_HIJAB.reduce((x, [dari, ke]) => x.replace(dari, ke), t).replace(/ One single picture that fills/, tanpaWajah(a) ? '$&' : ' The headscarf stays securely in place in the wind and fully covers the hair, ears and neck, no hair is visible under it.$&');
const LAPIS = 'Three layers of depth: something of this place very close to the lens and out of focus at one edge of the frame, then the characters, then the place going far back behind them.';
const RUANG = (d) => `The place matters as much as the people: ${d ? 'about half of the frame width' : 'the upper part of the frame'} is open space of the place, never a portrait that fills the frame.`;
const SINAR = 'Lit like a feature film: one clear main light from the side or from behind, coming from the sun, moon, lanterns or windows of this place, a thin bright rim on hair and fabric edges, soft shadow on the far side of the face, the face stays readable. No flat front light.';
// Dalam satu kehidupan jaraknya berganti: pemandangan, badan, wajah, tangan atau kain, lalu berdua. true = wajah dari dekat.
const SUSUNAN = {
  dia1: [['dynamic low angle medium shot from the side', false], ['in profile', true], ['medium shot from the side', false]],
  dia2: [['three-quarter view', true], ['medium shot from slightly below', false], ['in profile, seen from slightly below', true]],
  temu: [['medium two-shot from the side, chest up, slightly off center, the light of the place glowing between them', 'medium two-shot from the side, waist up'], ['wide two-shot, full body, both small in one third of the frame, the place towering around them', 'wide two-shot, full body, both in the lower third, the place towering above them'], ['medium two-shot, knees up, off center, seen past something blurred in the foreground', 'medium two-shot, knees up, seen past something blurred in the foreground']],
  nikah: [['wide two-shot, knees up, off center, a wide sky or hall behind them', 'medium wide two-shot, knees up, a tall sky or hall above them']],
};
export const tanpaWajah = (a) => a.babak === 'luas' || a.babak === 'detail'; // digambar tanpa contoh wajah
// Orang 1 membuka kehidupan ganjil, orang 2 yang genap. Gambar detailnya milik yang satunya.
export const giliran = (babak, i) => (babak === 'luas' ? i % 2 : 1 - i % 2);
export const NAMA_BABAK = { luas: 'pemandangan', detail: 'detail' };
const KEPALA = /\b(\w*glasses|hats?|caps?|bonnet|hood|crown|tiara|veil|hair\w*|headscarf|hijab|earrings?|studs?|necklace|cravat|bow tie|head\w*)\b/i;
// Kalimat yang terbukti di tes: tanpa "latar kabur", karena tempatnya harus terlihat.
const GAYA_TEMPAT = GAYA_AKSI.replace(' wide open: shallow depth of field, the background softly out of focus, natural skin with pores and fine hairs, real worn fabric', ': everything from near to far is clear');
const GAYA_LUAS = GAYA_AKSI.replace(' wide open: shallow depth of field, the background softly out of focus, natural skin with pores and fine hairs', ': natural skin');
const CAHAYA_LUAS = 'Lit like a movie: the light comes only from the low sun, moon, fire, lanterns or windows of this place, from the side or from behind, long soft shadows, visible rays in the thin haze, deep dark areas. No flat front light.';
const BAWAHAN = /\b(trousers|pants|jeans|breeches|underskirt|petticoat|skirt|hem|culottes?|shorts)\b/i, SEPATU = /\b(shoes?|boots?|sneakers?|sandals?|loafers?|slippers?|clogs?|heels|footwear|socks|stockings)\b/i, RINGAN = /\b(shawl|scarf|stole|selendang|cape|cloak|sash|coat|veil|pibo|ribbon|sleeves)\b/i;
const potongan = (t) => t.split(/,\s*(?:and )?/).map((x) => x.trim()).filter(Boolean);
const tanpaKata = (t, pola) => potongan(t).map((x) => (pola.test(x) ? x.split(/ and | over | with /).filter((y) => !pola.test(y)).join(' and ') : x)).filter(Boolean).join(', ');
const tanpaSepatu = (t) => tanpaKata(t, SEPATU), tanpaBawahan = (t) => tanpaKata(tanpaSepatu(t), BAWAHAN) || tanpaSepatu(t);
// Dari jauh yang terlihat hanya warna baju utama dan kain yang melayang. Baju yang ditulis lengkap membuat orangnya digambar besar.
const bajuJauh = (t, n = 14) => { const l = potongan(tanpaSepatu(t)).filter((x) => !KEPALA.test(x)), ringan = l.slice(1).find((x) => RINGAN.test(x)); return [l[0], ringan].filter(Boolean).map((x) => x.split(' ').slice(0, n).join(' ').replace(/( (and|with|a|an|the|of|in|over))+$/i, '')).join(' and '); };
const bajuDekat = (t) => [bajuJauh(t, 24), ...potongan(tanpaSepatu(t)).filter((x) => KEPALA.test(x))].join(', ');
// Pemandangan luas digambar tanpa contoh wajah: di tes, contoh apa pun membuat tokohnya besar lagi.
function perintahKomposisi(p, c, a, gaya, opsi) {
  const t = susunKomposisi(p, c, a, gaya, opsi);
  return a.siapa.some((n) => berhijab(c.karakter.find((x) => x.nama === n))) ? jagaHijab(t, a) : t;
}
function susunKomposisi(p, c, a, gaya, { satu, koreksi, catatan }) {
  const z = c.zaman[a.zaman], k = a.siapa.map((n) => c.karakter.find((x) => x.nama === n)).filter(Boolean), d = datar(p), film = nyata(p), rapi = (t) => bersih(t).replace(/\.+$/, ''), baju = (x) => rapi(z.baju[c.karakter.indexOf(x)]).replace(/[;,.]?\s*(no|without) (eye)?glasses/gi, '').replace(/^(the )?(woman|man|bride|groom|she|he) (wears|is wearing|wearing) /i, '');
  const sosok = (x) => (film ? sosokFilm(p, x) : sebut(p, x)), siapa = (x) => (k.length > 1 && jk(p, k[0].nama) === jk(p, k[1].nama) ? (x === k[0] ? 'first person' : 'second person') : ORANG[jk(p, x.nama)]), tempat = rapi(a.latar_en);
  // Yang luas dan yang sangat dekat tidak menyebut wajah, kacamata, atau topi, supaya Pelukis tidak menambahkan wajah.
  const tanpaKepala = (t) => t.split(/,\s*(?:and )?/).filter((x) => !KEPALA.test(x)).join(', ');
  const dekat = a.babak === 'detail' || k.length < 2 && SUSUNAN[a.babak]?.[a.zaman % 3][1], awal = film ? (a.babak === 'luas' ? GAYA_TEMPAT : dekat ? GAYA_AKSI : GAYA_LUAS) : `One frame of an animated romantic feature film. Style: ${gaya}`, sinar = film ? CAHAYA_AKSI : SINAR;
  const kuno = angkaTahun(z.tahun) < 1700 ? ' Only natural handmade materials, no modern paving, metal gates, glass or plastic.' : '', cocok = `Everything fits the place and the year ${bersih(z.tahun)}: clothes, hair ornaments, buildings, ground and objects.${kuno} All clothes are thick, opaque and modest.`;
  if (a.babak === 'luas') {
    const x = k[0];
    return `${awal}. EXTREME WIDE ESTABLISHING SHOT of a huge place, taken from very far away and high up: ${tempat}. The place is the only subject and fills the whole picture: tall things of the place rise beyond the top of the frame, layers of thin haze lie between near and far, and something of this place hangs very close to the lens, out of focus, in one upper corner. Small leaves, petals, dust or snow of this place drift through the air. Deep in the distance, ${d ? 'on the left third' : 'in the lower third, a little left of center'}, one tiny human figure: ${rapi(a.aksi_en)}. From here only the colors can be seen: ${bajuJauh(baju(x))}, the light fabric streaming sideways in the wind. The figure is as small as a chess piece, ONE EIGHTH of the frame height, with a lot of empty ground in front of it. It is the only living being in the picture. ${film ? CAHAYA_LUAS : SINAR.replace(/, a thin bright rim.*?readable/, '')} Buildings, ground, objects and clothes fit the place and the year ${bersih(z.tahun)}.${kuno}${koreksi} ${PENUH(p)}${catatan}`;
  }
  if (a.babak === 'detail') {
    const x = k[0];
    return `${awal}. EXTREME CLOSE-UP OF A DETAIL: ${rapi(a.aksi_en)}. Only the hands, feet or fabric of one grown adult ${ORANG[jk(p, x.nama)]} and the object fill the picture, the head and face are completely outside the frame. Very shallow focus, the place is a soft blur behind: ${tempat}. Clothes near the hands and feet: ${tanpaKepala(baju(x))}. Wind lifts the edges of the fabric, and small leaves, petals, dust or snow of this place fly past. ${sinar.replace(', the face stays readable', '')} Correct hands with five fingers. ${cocok}${koreksi} No face, no second person. ${PENUH(p)}${catatan}`;
  }
  if (k.length < 2) {
    // Pelukis selalu menggambar satu langkah lebih jauh dari yang diminta, dan ukuran badan, ujung baju, atau celana yang disebut memancing seluruh badan. Jadi yang di luar layar tidak disebut.
    const x = k[0], kiri = a.babak === 'dia1', [kamera, wajah] = SUSUNAN[a.babak][a.zaman % SUSUNAN[a.babak].length], letak = d ? `on the ${kiri ? 'LEFT' : 'RIGHT'} THIRD of the frame, looking ${kiri ? 'right' : 'left'} into the open space` : `in the ${kiri ? 'left' : 'right'} part of the frame, looking ${kiri ? 'right' : 'left'}`;
    const orang = `${sosok(x)}. The reference image shows the face, keep it exactly.${film ? jaga(p, k) : ''} Ignore the plain shirt and plain background of the reference.`, aksi = `${rapi(a.aksi_en)}. The expression comes from this action, not from the calm smile of the reference.`, tutup = `One grown adult. Correct hands with five fingers. ${MATA} ${cocok}${koreksi}`;
    if (wajah) return `${awal}. TIGHT CLOSE-UP OF ONE FACE, ${kamera}: the head alone is ${d ? 'two thirds' : 'one half'} of the frame height, the hair almost touches the upper edge, and the lower edge of the frame cuts just below the collar. The face is ${letak}. Behind it, completely out of focus: ${potongan(tempat).slice(0, 3).join(', ')}. The face is ${orang} Around the head, neck and shoulders: ${bajuDekat(baju(x))}. This moment: ${aksi} Only what happens close to the face is visible, everything else is outside the frame. ${anginDekat(bajuDekat(baju(x)))} ${sinar} ${tutup} Tight close-up of one face, ${kamera}, no full body. ${PENUH(p)}${catatan}`;
    const tepi = 'The lower edge of the frame cuts the body at the waist, everything below is outside the picture.';
    return `${awal}. Framing: ${kamera}, waist up, the character ${letak}. ${tepi} ${RUANG(d)} Place: ${tempat}. Only one main character: ${orang} Clothes: ${tanpaBawahan(baju(x))}. Action: ${aksi} ${ANGIN_BADAN} ${LAPIS} ${sinar} ${tutup} ${kamera.replace(/^./, (t) => t.toUpperCase())}, waist up. ${tepi} ${PENUH(p)}${catatan}`;
  }
  const kamera = SUSUNAN[a.babak][a.zaman % SUSUNAN[a.babak].length][d ? 0 : 1];
  const contoh = satu ? `The reference image shows two faces side by side: on the left ${sosok(k[0])}, on the right ${sosok(k[1])}.` : k.map((x, i) => `Reference image ${i + 1} shows the face of ${sosok(x)}.`).join(' ');
  return `${awal}. Framing: ${kamera}. The ${siapa(k[0])} on the left, the ${siapa(k[1])} on the right. ${RUANG(d)} Place: ${tempat}. ${contoh} Keep their faces, hairstyles, glasses if any, and skin tones exactly so they are clearly the same two people.${film ? jaga(p, k) : ''} Ignore the plain shirts and plain backgrounds of the references. ${k.map((x) => `The ${siapa(x)} wears ${baju(x)}.`).join(' ')} Action: ${rapi(a.aksi_en)}. ${ANGIN} ${LAPIS} ${sinar} Both are grown adults with natural adult proportions, similar in height. Show each of them exactly once. ${MATA} ${cocok}${koreksi} ${PENUH(p)}${catatan}`;
}
// Gerakan kameranya sudah diuji dengan pemeran rekaan. Wajah asli tetap memakai kamera yang paling tenang.
const KAMERA_KOMPOSISI = { detail: 'The camera drifts very slowly sideways. No face comes into the frame.', luas: 'The person stays small in the frame. The camera glides very slowly forward. Anything blurred close to the lens stays at the edge of the frame and never passes in front of the person.', dia1: 'The camera stays low and slides slowly sideways.', dia2: 'The camera drifts slowly closer.', temu: 'The camera moves very slowly around them. They do not kiss.', nikah: 'They keep holding hands with a clear space between their faces and do not kiss. The camera moves very slowly back and shows more of the place.' };
function klipKomposisi(p, a) {
  const tenang = a.siapa.some((n) => asli(p, n)), wajah = a.siapa.length < 2 && SUSUNAN[a.babak]?.[a.zaman % SUSUNAN[a.babak].length][1] === true;
  const hijab = a.siapa.some((n) => [...(p.tokoh || []), ...(p.pasangan || [])].some((x) => x.nama === n && berhijab(x)));
  return `Strong steady wind the whole time: light fabric, sleeves${hijab ? ' and hems' : ', hems and long hair'} keep rippling and flowing in soft natural waves, small leaves, petals or dust fly past. ${tenang ? 'Slow gentle camera push in.' : wajah ? 'The framing stays a close-up of the face the whole time, the head never leaves the frame. The camera drifts slowly closer.' : KAMERA_KOMPOSISI[a.babak]}
The last action keeps going until the end of the shot, do not reset or undo it.
${hijab ? 'The headscarf stays in place and always fully covers the hair.\n' : ''}Keep every person exactly the same as in the picture: face, ${hijab ? '' : 'hair, '}anything worn on the head or face, body shape, size, clothes and colors. Same place, same light${nyata(p) ? '. Photorealistic live-action film footage, natural human motion, real physics, 24 fps film look' : ' and same art style'}. Correct hands, no extra people. No cuts. Nobody talks, mouths stay closed. No text, no captions, no logo.`;
}
// momen: gambar pertemuannya ikut dikirim sebagai contoh baju. satu: kedua wajah ada di satu lembar.
export function perintahZaman(p, c, a, gaya, { satu = false, momen = false, koreksi = '', catatan = '', laga = false, luas = false } = {}) {
  if (luas) return perintahKomposisi(p, c, a, gaya, { satu, koreksi, catatan });
  if (laga) return perintahAksi(p, c, a, { satu, momen, koreksi, catatan });
  if (nyata(p)) return perintahFilm(p, c, a, gaya, { satu, momen, koreksi, catatan });
  const z = c.zaman[a.zaman], k = a.siapa.map((n) => c.karakter.find((x) => x.nama === n)).filter(Boolean), baju = (x) => bersih(z.baju[c.karakter.indexOf(x)]);
  const film = `${BINGKAI(p)} full-frame illustration of one moment in a romantic film.`, tempat = `Place: ${bersih(a.latar_en).replace(/\.+$/, '')}.`, cocok = `Everything fits the place and the year ${bersih(z.tahun)}: clothes, footwear, hair ornaments, buildings and objects.`;
  if (a.babak.startsWith('dia')) {
    return `${film} ${tempat} Only one main character: ${sebut(p, k[0])}. Reference image 1 shows the face, keep it exactly.${momen ? ' Reference image 2 is another moment of the same film: copy the clothes, colors, light and painting style of this character from it, but this is a different moment and the other main character is NOT here.' : ' Ignore the plain grey shirt of the reference.'} Clothes: ${baju(k[0])}. Action: ${bersih(a.aksi_en)}. The character is ${DEWASA}. ${cocok}${koreksi} Style: ${gaya}. Camera: ${LENSA[a.babak][a.zaman % 6]}. ${PENUH(p)}${catatan}`;
  }
  const contoh = satu ? `The reference image shows two faces side by side: on the left ${sebut(p, k[0])}, on the right ${sebut(p, k[1])}.` : k.map((x, i) => `Reference image ${i + 1} shows the face of ${sebut(p, x)}.`).join(' ');
  return `${film} ${tempat} ${contoh} Keep their drawn faces, hairstyles, glasses if any, and skin tones exactly so they are clearly the same two people. Ignore the plain grey shirts of the references. ${k.map((x) => `The ${jk(p, k[0].nama) === jk(p, k[1].nama) ? (x === k[0] ? 'first person' : 'second person') : ORANG[jk(p, x.nama)]} wears ${baju(x)}.`).join(' ')} Action: ${bersih(a.aksi_en)}. Both are ${DEWASA.replace('a grown adult', 'grown adults').replace('normal sized head', 'normal sized heads')}, similar in height. Show each of them exactly once. ${cocok}${koreksi} Style: ${gaya}. Camera: ${a.babak === 'nikah' ? LENSA.temu[3] : LENSA.temu[a.zaman % 6]}. Keep faces in the upper two thirds. ${PENUH(p)}${catatan}`;
}
export function perintahKlip(p, a, detik, laga = false, luas = false) {
  const awal = `Animate this picture into one continuous ${detik} second shot, ${datar(p) ? 'horizontal 16:9' : 'vertical 9:16'}. Start exactly from the picture.
${bersih((a.rencana?.gerak || []).join(' ') || a.aksi_en)}`;
  if (luas && !a.rekam) return `${awal}\n${klipKomposisi(p, a)}`;
  if (laga) return `${awal}
Keep every person exactly the same as in the picture: face, hair, body shape, clothes and colors. Epic live-action historical action romance film, real physics, natural human motion, cinematic motion blur, 24 fps film look. One shot, no cuts. Nobody talks. No blood, nobody gets hurt. No text, no captions, no logo.
Sound: only realistic sound effects${a.aksi?.bunyi ? `: ${bersih(a.aksi.bunyi).replace(/\.+$/, '')}` : ''}. No music, no voices.`;
  if (nyata(p)) return `${awal}
Keep every person exactly the same as in the picture: face, glasses, hair, body shape, size, clothes and colors. Photorealistic live-action film footage, natural human motion and natural skin, real physics, 24 fps film look. Keep the same place and light. Slight handheld camera, slow gentle push in, no cuts. Nobody talks. No text, no captions, no logo.`;
  return `${awal}
Keep every character exactly the same as in the picture: face, glasses, hair, body shape, size, clothes and colors. Keep the same place, light and art style. Slow gentle camera push in, no cuts. Nobody talks. No text, no captions, no logo.`;
}
