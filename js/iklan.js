// Template Iklan produk. Penulis dan pemeriksanya di js/naskahiklan.js, layarnya di js/layariklan.js.
// Proyek: p.templat = 'iklan', p.gaya = 'nyata'. Tidak ada tahap Ide dan Karakter.
// Episode: e.iklan = { nama, apa, unggul, slogan, ajakan, mau (keinginan bebas), suasana ('bebas' = ditentukan keinginannya), orang, lama, foto: [id], ciri_en, label }. foto = foto asli produknya, dikirim ke Pelukis sebagai contoh di tiap adegan.
// Naskah: cerita.produk = { orang, orang_en, rasa_en (suasana gambarnya kalau ada keinginan), musik (hanya suasana bebas) } (pemerannya, selalu orang rekaan), adegan.produk dan .orang = terlihat atau tidak, adegan.tilik = hasil Pemeriksa, cerita.salam = kartu penutup (js/salam.js).
import { BINGKAI, datar } from './bentuk.js';
import { larangan } from './mau.js';
import { ukuranIklanDetik } from './durasi.js';

// [id, nama, icon, keterangan, musik, gaya teks, warna teks, hiasan penutup]
export const SUASANA_IKLAN = [
  ['segar', 'Segar', 'tetesan', 'Minuman, sabun, olahraga', 'energik', 'tebal', 'biru', 'percik'],
  ['lezat', 'Lezat', 'cangkir', 'Makanan, kopi, kue', 'ceria', 'tebal', 'kuning', 'bokeh'],
  ['mewah', 'Mewah', 'cincin', 'Parfum, jam, perhiasan', 'megah', 'elegan', 'putih', 'bokeh'],
  ['alami', 'Alami', 'daun', 'Perawatan, herbal, kerajinan', 'santai', 'elegan', 'hijau', 'cahaya'],
  ['bebas', 'Custom', 'pensil', 'Konsep dan suasananya bebas', 'santai', 'tebal', 'putih', 'bokeh'],
];
export const BATAS_PRODUK = 3;
export const iklan = (e) => !!e?.iklan;
// Teks yang diucapkan pindah ke atas kalau di bawah ada labelnya, supaya tulisan produknya tidak pernah tertutup.
export const teksDiAtas = (a) => !!a && a.produk === true && (!a.orang || a.tilik?.letak === 'bawah');
export const adeganIklan = (a) => typeof a.produk === 'boolean';
export const suasanaOf = (id) => SUASANA_IKLAN.find(([s]) => s === id) || SUASANA_IKLAN[0];
export const ukuranIklan = (e) => ukuranIklanDetik(e.iklan.lama);
export const fotoProduk = (e) => (iklan(e) ? e.iklan.foto : []);
const hiasIklan = (m) => { const h = suasanaOf(m.suasana)[7]; return h === 'percik' && /\bair\b|cipratan|basah/i.test(larangan(m.mau).isi) || h === 'cahaya' && /cahaya|sinar/i.test(larangan(m.mau).isi) ? '' : h; };
// Tulisan di kartu penutup. Pengguna bisa mengubahnya di tahap Video.
// Iklan tanpa keinginan tertulis memakai perintah yang sudah dites, tidak berubah sedikit pun.
export const adaMau = (m) => !!String(m.mau || '').trim();
export const salamIklan = (m, slogan = '') => ({ besar: m.nama.slice(0, 60), kecil: (m.slogan || slogan).slice(0, 80), ajakan: m.ajakan.slice(0, 40), hias: hiasIklan(m), iklan: true });

// Pemerannya harus orang yang sama di semua adegan: gambar pertama yang ada orangnya dicontoh oleh yang lain. Kalau yang pertama itu digambar ulang, ia mencontoh yang sudah jadi.
export function gambarOrang(c, a) {
  if (!c.produk || !a.orang) return null;
  const l = c.adegan.filter((y) => y.orang && !y.rekam); // orang di video pengguna tidak pernah jadi contoh untuk Pelukis
  return l[0] === a ? l.find((y) => y !== a && y.foto) || null : l[0] || null;
}

// ---------- Perintah gambar ----------
// Hasil tes foto produk asli, 31 Des 2026. Tanpa kalimat-kalimat ini hasilnya mengilap seperti render komputer.
const JAGA = 'It must be the SAME physical product: same shape, proportions, material, transparency, cap and closure, and the same small real-world details such as seams, ridges and folds. The label is printed: keep its outline, emblem, colors, letters and every small text exactly as in the reference, spelled the same, flat and slightly matte, catching a little uneven light. Never redesign it and never invent text for it.';
const FOTO = 'A real unretouched photograph from a commercial shoot, not a render and not an illustration: full-frame camera, 85mm lens at f/4, ISO 400, natural fine grain, true-to-life colors, soft highlight roll-off, honest shadows. One clear light direction, a real contact shadow and a real reflection under objects. Small real-world imperfections. No glow, no lens flare, no sun star, no HDR look, no oversaturated colors, nothing perfectly symmetrical, no floating product, no studio equipment visible.';
const RASA = {
  segar: 'The whole picture feels cool, clean and refreshing: bright clear daylight with blue sky outdoors, or a clean blue backdrop with cool white light, neutral white balance. Glass and splashing water are crystal clear and colorless, never tinted yellow or brown by the light, while the contents of the product keep their own real color. Water appears only where the scene mentions it; everything else is dry. Where there is water it behaves like real high-speed photography: messy uneven sheets and broken droplets of different sizes, some motion blurred, some out of focus near the lens, a few drops that ran down the surface. Condensation is irregular.',
  lezat: 'Food and drink look freshly made and slightly imperfect: real crumbs, uneven steam, natural texture, appetizing but not glossy plastic.',
  mewah: 'Dark refined set, one large soft light from the side and a narrow strip light along the edge, deep but readable shadows, real materials such as stone, wood and fabric.',
  alami: 'Soft natural window or morning light, real leaves, wood, linen and stone with natural wear, calm uncluttered set.',
};
const RASA_BEBAS = 'One consistent world for the whole commercial: the same palette, light and materials in every picture, all of it physically believable.';
// Suasana yang ditulis pengguna ditaruh terakhir, karena yang terakhir yang paling dituruti pelukis.
const rasaIklan = (m, c) => { const r = adaMau(m) && bersih(c.produk?.rasa_en); return [RASA[m.suasana] || (m.suasana === 'bebas' ? RASA_BEBAS : RASA.segar), r && `The look asked for by the client, which wins over everything above about mood: ${r}`].filter(Boolean).join(' '); };
const ORANG = 'The person is a fictional, clearly grown adult, candid and in the middle of the action: natural skin with pores, real hair, a real facial expression that clearly fits this exact moment: visibly tired, hot or thirsty before the product is enjoyed, a genuine open smile only when the scene says the person is happy, no beauty retouching, correct hands with five fingers, plain clean well-fitting clothes without logos.';
const bersih = (t) => String(t || '').replace(/<<<|>>>/g, '').trim();
// n = banyaknya gambar contoh yang benar-benar dikirim. Urutannya: foto produk dulu, lalu gambar pemerannya.
export function perintahIklan(p, e, a, { koreksi = '', catatan = '', n = Infinity } = {}) {
  const c = e.cerita, m = e.iklan, akhir = a === c.adegan.at(-1), nFoto = a.produk ? Math.min(m.foto.length, n) : 0, temu = gambarOrang(c, a), orangnya = temu && n > nFoto, lebar = datar(p);
  const contoh = [nFoto && `${nFoto > 1 ? `Reference images 1 to ${nFoto} are` : 'Reference image 1 is a'} real phone photo${nFoto > 1 ? 's' : ''} of the product${bersih(m.ciri_en) ? ` (${bersih(m.ciri_en)})` : ''}. ${JAGA}`,
    orangnya && `Reference image ${nFoto + 1} shows the actor of this commercial: keep the same face, hair, body and clothes, in a new pose and place.`].filter(Boolean).join(' ');
  return `${BINGKAI(p)} photograph for a product commercial. ${contoh} ${FOTO} ${rasaIklan(m, c)}
Scene: ${bersih(a.latar_en)}. ${bersih(a.aksi_en)}
${a.orang ? `Actor: ${bersih(c.produk.orang_en)}. ${ORANG}` : 'No people and no hands in this picture.'}
${a.produk ? (akhir ? `This is the closing hero shot: exactly one product, upright, sharp and fully visible, label facing the camera, centered in the ${lebar ? 'middle third' : 'middle of the frame, about half of the frame height'}, with calm empty space above and below it for text that will be added later.` : 'Exactly one product, its label facing the camera, unobstructed and sharp enough to read, in a believable real size.') : 'The product, bottles, packages and labels are NOT in this picture.'}${koreksi}
One single picture that fills the whole frame edge to edge. No text anywhere other than what is printed on the product itself, no captions, no borders, no watermark.${catatan}`;
}

// ---------- Perintah video ----------
export function perintahKlipIklan(p, e, a, detik) {
  return `Animate this photo into one continuous ${detik} second shot of real live-action commercial footage, ${datar(p) ? 'horizontal 16:9' : 'vertical 9:16'}. Start exactly from the photo.
${a.rencana?.gerak?.join(' ') || a.aksi_en || ''}
${a.produk ? 'The product is one solid real object. Its shape, cap and printed label stay exactly as in the photo in every frame: the letters never change, warp, slide or flicker, and the label keeps facing the camera. No second product appears.' : 'No product, bottle or package appears.'}${a.orang ? ' The person keeps the same face, hair, body and clothes, with natural human movement and correct hands. Nobody talks to the camera.' : ' No person appears.'}
Real physics: water, steam, light and fabric move with natural weight and speed. Same place, light and colors as in the photo, natural film grain. Smooth, small camera movement, no cuts, no new objects, no added text, no captions, no logo.`;
}

// ---------- Janji yang berisiko ----------
// Kalimat seperti ini bisa menyesatkan pembeli dan melanggar aturan iklan, jadi ditandai supaya dicek pengguna. Yang ditulis pengguna sendiri tetap ditandai.
const JANJI = [[/\b(menyembuhkan|sembuhkan|mengobati|obati|mencegah penyakit|anti\s?(kanker|virus|diabetes)|menurunkan (berat|gula|darah|kolesterol))\w*/i, 'janji kesehatan'], [/\b(nomor (1|satu)|no\.? ?1|terbaik|paling (sehat|murni|bagus|ampuh)|satu-satunya)\b/i, 'mengaku paling unggul'], [/(\b(dijamin|pasti (sembuh|langsing|awet|putih)|tanpa efek samping|permanen)\b|100 ?(%|persen))/i, 'jaminan'], [/\b(bpom|halal|sni|teruji klinis|terbukti (klinis|ilmiah))\b/i, 'izin atau uji resmi']];
export const janji = (teks) => JANJI.flatMap(([r, apa]) => { const x = r.exec(teks); return x ? [`"${x[0]}" (${apa})`] : []; });
