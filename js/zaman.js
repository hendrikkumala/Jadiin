// Template Prewedding: satu pasangan yang selalu bertemu di beberapa kehidupan. Isi file ini: data tetap, waktu, dan perintah gambarnya.
// Proyek: p.templat = 'prewedding', p.pasangan = [{ nama, jk: 'p' | 'l', ciri }, x2], p.gaya = 'film' untuk Film realistis (pemerannya orang rekaan, atau wajah sendiri dari foto: js/wajah.js).
// Episode: e.pw = { zaman: [{ tempat, tahun }], suasana: 'romantis' | 'lucu', tanggal: 'YYYY-MM-DD' | '', cerita, rekam }.
//   gaun = baju pengantin di adegan pernikahan (GAUN). Tidak ada = Penulis yang memilih.
//   suasana, gaun, benda bisa 'sendiri' = ditulis pengguna di suasanaTeks, gaunTeks, bendaTeks. cerita = "Maunya seperti apa?" (js/mau.js).
// Kisah kalian bertemu dan Custom tidak memakai e.pw, melainkan e.momen (jenis 'temu' dan 'kisah', js/momen.js) dengan pasangannya sebagai tokoh di p.bahan.
//   rekam = true (hanya Film realistis): kehidupan terakhir dan penutupnya diisi rekaman pasangan sendiri. Rekamannya tidak pernah dikirim ke AI.
// Cerita: c.zaman = [{ atas, nama, tahun, baju: [en, en] }] (yang terakhir = pernikahan, tanpa kartu), c.penutup = [baris x4].
// Aksi romantis: e.pw.aksi = true dan e.pw.benda = benda pengikatnya (BENDA). Pemerannya sama dengan Film realistis (p.gaya = 'film'). Tiap kehidupan punya satu adegan lagi, babak 'dekat', dan ada narator.
// Adegan: .zaman = nomor zaman, .babak = 'dia1' | 'dia2' | 'temu' | 'dekat' | 'nikah', .detik = lamanya di layar, .narasi = teks di layar (boleh kosong), .tilik = hasil Pemeriksa, .rekam = diisi rekaman (foto = potongan gambar dari rekamannya).
//   Aksi romantis: .narasi = kalimat narator (boleh kosong), .aksi = { tekan: kata yang diberi warna emas, rasa: cara membacanya, bunyi: bunyi klipnya, kuat: ada benturan }. c.zaman[i].efek = EFEK.
import { asli } from './wajah.js';
import { datar, BINGKAI } from './bentuk.js';
import { larangan } from './mau.js';

export const prewed = (e) => !!e?.pw;
export const nyata = (p) => !!p?.templat && p.gaya === 'film';
export const aksi = (e) => !!e?.pw?.aksi;
export const bisu = (e) => prewed(e) && !aksi(e); // tanpa narator
export const SUASANA_PW = [['romantis', 'Romantis'], ['lucu', 'Lucu'], ['sendiri', 'Tulis sendiri']];
export const BATAS = [3, 6];
// Lama tiap bagian, diambil dari video contoh yang sudah disetujui.
export const LAMA = { kartu: 1.25, dia: 1.6, temu: 4.2, temuAkhir: 3, nikah: 5.2, penutup: 3.6 };
export const LAMA_FILM = { ...LAMA, dia: 2.2, temu: 4.8, temuAkhir: 4.8, nikah: 5.4 }; // orang sungguhan butuh waktu sedikit lebih lama untuk dilihat
export const lamaPw = (n, film = false) => { const l = film ? LAMA_FILM : LAMA; return (n - 1) * (l.kartu + 2 * l.dia + l.temu) + l.kartu + 2 * l.dia + l.temuAkhir + l.nikah + l.penutup; };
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
export const jumlahGambar = (n, rekam = false, laga = false) => (laga ? n * 4 : n * 3 + 1) - (rekam ? JUMLAH_REKAM : 0);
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
const menyusul = (a) => a.babak === 'dekat' || !!a.babak?.startsWith('dia');
export const urutanGambar = (c, l) => [...l].sort((a, b) => menyusul(c.adegan[a]) - menyusul(c.adegan[b]) || a - b);
export const gambarTemu = (c, a) => (menyusul(a) ? c.adegan.find((x) => x.zaman === a.zaman && x.babak === 'temu') : null);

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
// momen: gambar pertemuannya ikut dikirim sebagai contoh baju. satu: kedua wajah ada di satu lembar.
export function perintahZaman(p, c, a, gaya, { satu = false, momen = false, koreksi = '', catatan = '', laga = false } = {}) {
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
export function perintahKlip(p, a, detik, laga = false) {
  const awal = `Animate this picture into one continuous ${detik} second shot, ${datar(p) ? 'horizontal 16:9' : 'vertical 9:16'}. Start exactly from the picture.
${bersih((a.rencana?.gerak || []).join(' ') || a.aksi_en)}`;
  if (laga) return `${awal}
Keep every person exactly the same as in the picture: face, hair, body shape, clothes and colors. Epic live-action historical action romance film, real physics, natural human motion, cinematic motion blur, 24 fps film look. One shot, no cuts. Nobody talks. No blood, nobody gets hurt. No text, no captions, no logo.
Sound: only realistic sound effects${a.aksi?.bunyi ? `: ${bersih(a.aksi.bunyi).replace(/\.+$/, '')}` : ''}. No music, no voices.`;
  if (nyata(p)) return `${awal}
Keep every person exactly the same as in the picture: face, glasses, hair, body shape, size, clothes and colors. Photorealistic live-action film footage, natural human motion and natural skin, real physics, 24 fps film look. Keep the same place and light. Slight handheld camera, slow gentle push in, no cuts. Nobody talks. No text, no captions, no logo.`;
  return `${awal}
Keep every character exactly the same as in the picture: face, glasses, hair, body shape, size, clothes and colors. Keep the same place, light and art style. Slow gentle camera push in, no cuts. Nobody talks. No text, no captions, no logo.`;
}
