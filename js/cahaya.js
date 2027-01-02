// Cahaya per adegan: ikut masuk ke perintah gambar, lalu dihidupkan lagi di perintah video AI.
//   adegan.cahaya = id pilihan pengguna, kosong = otomatis dari tempat dan waktunya. 'biasa' = tanpa perintah cahaya, sama seperti dulu.
//   adegan.sinar  = cahaya yang dipakai saat gambarnya dibuat. Kosong = gambar dari sebelum fitur ini.
// Iklan, prewedding, dan album foto tidak memakai ini: dua yang pertama punya aturan cahaya sendiri, album memakai foto aslinya.
import { prewed } from './zaman.js';
import { iklan } from './iklan.js';
import { ulasan } from './ulas.js';
import { rasaJenis } from './jeniscerita.js';

export const CAHAYA = [['kota', 'Kota malam'], ['kamar', 'Kamar malam'], ['alam', 'Malam di alam'], ['senja', 'Senja atau pagi'], ['siang', 'Siang'], ['tegang', 'Tegang'], ['biasa', 'Biasa']];
export const NAMA_CAHAYA = Object.fromEntries(CAHAYA);
export const sahCahaya = (x) => (typeof x === 'string' && Object.hasOwn(NAMA_CAHAYA, x) ? x : '');
export const punyaCahaya = (p, e) => !prewed(e) && !iklan(e) && !ulasan(e) && !p.album;

// ---------- Dipilih otomatis ----------
// Aturan biasa dari kata, bukan AI. Patokannya latar_en, karena di sana Penulis menulis tempat dan waktunya. Menambah kata: tambahkan juga contohnya di tes/t39.js.
const BUKAN = /\bnight ?(lamp|light|stand|table|gown|shirt)s?\b|\bgood (night|morning)\b/gi; // lampu tidur tidak berarti malam
const MALAM = /\b(before (dawn|sunrise)|(one|two|three|four|[1-4])( o'?clock)? in the morning|[1-4](:\d\d)? ?a\.?m|nights?|nighttime|midnight|evening|moonlit|moonlight|starlit|starry|after dark|malam)\b/i;
const SENJA = /\b(sunset|sunrise|dusk|dawn|twilight|golden hour|early evening|late afternoon|mornings?|senja|sore|pagi|subuh|fajar)\b/i, PAGI = /\b(sunrise|dawn|mornings?|pagi|subuh|fajar)\b/i;
const SIANG = /\b(day|daytime|daylight|midday|noon|afternoon|sunny|sunlight|sunlit|siang)\b/i;
const REMANG = /\b(dimly lit|pitch[- ]black|unlit|darkness|dark (room|bedroom|street|alley|forest|hallway|corridor|house))\b/i;
const RUANG = /\b((?!mush)\w*rooms?|kitchen|attic|basement|cellar|hallway|corridor|library|cockpit|office(?! (building|tower|block))|apartment|bedside|sofa|couch|indoors?|interior|inside(?! (an?|the) (\w+ )?(forest|jungle|garden|park|city|cave|car|taxi|bus|train|truck)\b)|at home|di rumah|kamar|dapur|ruang(an)?|lorong|kantor|kelas)\b/i;
const KOTA = /\b(city|streets?|alley|road|downtown|market|traffic|bridge|town|sidewalk|roof(top)?s?|balcony|terrace|village|station|parking lot|harbou?r|shops?|stalls?|buildings?|skyline|porch|\w*yard|cars?|taxi|bus|train|truck|kota|jalan|gang|pasar|kampung|desa|atap)\b/i;
const ALAM = /\b(forest|jungle|woods|trees?|beach|shore|sea|ocean|lake|river|riverbank|pond|mountains?|hills?|hilltop|fields?|meadow|garden|park|desert|camp|campsite|campfire|cave|swamp|savanna|island|cliff|waterfall|valley|farm|hutan|pantai|laut|danau|sungai|gunung|bukit|sawah|kebun|taman|pulau|gua)\b/i;
const LAIN = /\b(underwater|under the sea|seabed|ocean floor|outer space|spaceship|spacecraft|bawah laut|luar angkasa)\b/i; // mataharinya tidak sampai ke sana, jadi tidak ditebak
const SERAM = /\b(haunted|abandoned|creepy|eerie|sinister|angker|terbengkalai)\b/i;
const posisi = (r, t) => { const i = t.search(r); return i < 0 ? Infinity : i; };
const jam = (t) => { const x = String(t || '').replace(BUKAN, ''), m = posisi(MALAM, x), s = posisi(SENJA, x); return m < Infinity || s < Infinity ? (m <= s ? 'malam' : 'senja') : SIANG.test(x) ? 'siang' : REMANG.test(x) ? 'malam' : ''; };
// Yang disebut lebih dulu yang menang: "kamar dengan jendela ke arah kota" tetap kamar.
const tempat = (t) => { const x = String(t || ''), l = [['kamar', RUANG], ['kota', KOTA], ['alam', ALAM]].map(([n, r]) => [n, posisi(r, x)]).sort((a, b) => a[1] - b[1])[0]; return l[1] < Infinity ? l[0] : ''; };
const terlihat = (a) => [a.gambar, a.rencana?.awal, a.aksi_en || a.pose_en].filter(Boolean).join(' ');

// Hanya dari waktu dan jenis tempatnya, jadi adegan di tempat dan waktu yang sama selalu mendapat cahaya yang sama.
export function cahayaOtomatis(p, e) {
  let lalu = { w: '', t: '' };
  return e.cerita.adegan.map((a) => {
    const latar = String(a.latar_en || '');
    if (LAIN.test(latar)) return '';
    const w = jam(latar) || lalu.w || jam(terlihat(a)), t = tempat(latar) || (w === lalu.w ? lalu.t : '');
    lalu = { w, t };
    if (w !== 'malam') return w;
    return rasaJenis(p) === 'horor' || rasaJenis(p) !== 'anak' && SERAM.test(latar) ? 'tegang' : t || 'alam';
  });
}
// Yang sedang berlaku, kosong = cahaya biasa. Pilihan pengguna hanya mengubah adegannya sendiri.
export function cahayaSemua(p, e) {
  if (!punyaCahaya(p, e)) return e.cerita.adegan.map(() => '');
  const l = cahayaOtomatis(p, e);
  return e.cerita.adegan.map((a, i) => { const x = sahCahaya(a.cahaya) || l[i]; return x === 'biasa' ? '' : x; });
}
export const cahayaAdegan = (p, e, a) => cahayaSemua(p, e)[e.cerita.adegan.indexOf(a)] || '';

// ---------- Perintah gambar ----------
// Kalimatnya dari tes asli 1 Januari 2027 (FLUX 3 Klein). Benda hanya disebut kalau memang ada di adegannya, supaya Pelukis tidak menambah benda sendiri.
const LAYAR = /\b(phone|smartphone|tablet|laptop|computer|monitor|television|tv|screen|ponsel|hp)\b/i, LAYAR_MATI = /\b(turn(s|ed|ing)? off|switch(es|ed|ing)? off|away|face[- ]down|drawer)\b/i;
const PADAM = /\b(lamps?|lights?) (is |are |turned |switched )?off\b|\b(blackout|power outage|unlit)\b/i, HUJAN = /\b(rain\w*|storm\w*|cloudy|overcast|fog\w*|mist\w*|snow\w*|hujan|badai|mendung|kabut)\b/i;
const API = /\b(campfire|bonfire|fireplace|fire(?! ?(truck|engine|station|fighter))|torch(es)?|api unggun|obor)\b/i, LENTERA = /\b(lanterns?|candles?|flashlights?|lentera|lilin|senter)\b/i;
const AIR = /\b(lake|river\w*|sea|ocean|beach|pond|water\w*|shore|stream)\b/i, RIMBUN = /\b(forest|jungle|woods|garden|meadow|pond|rice fields?)\b/i;
// Gaya gambar datar. Tes asli: jalan malam di gaya Kartun latarnya setengah seperti foto, dengan atau tanpa kalimat cahaya. Jadi gayanya disebut sejak awal, dan cahayanya diminta berupa bidang warna.
const DATAR = { kartun: 'flat 2D cartoon illustration', komik: '2D comic book illustration', pixel: 'pixel art picture', dongeng: 'storybook watercolor illustration' };
const gayaDatar = (p) => (Object.hasOwn(DATAR, p.gaya) ? DATAR[p.gaya] : '');
export const sebutGambar = (p, e, a) => (cahayaAdegan(p, e, a) && gayaDatar(p)) || 'illustration';
export function kalimatCahaya(p, e, a) {
  const id = cahayaAdegan(p, e, a);
  if (!id) return '';
  const datar = !!gayaDatar(p), ada = !!a.siapa?.length, ramai = a.siapa?.length > 1, latar = String(a.latar_en || ''), isi = `${latar} ${terlihat(a)}`, anak = rasaJenis(p) === 'anak', gelap = anak ? 'soft deep blue' : 'darkness', bayang = anak ? 'soft blue shadows' : 'deep dark shadows';
  const malam = (x) => (anak ? `a cozy, friendly ${x} at night, deep blue and never scary or pitch black` : `a dark ${x} at night`), layar = ada && LAYAR.test(terlihat(a)) && !LAYAR_MATI.test(terlihat(a)), dalam = tempat(latar) === 'kamar', hujan = HUJAN.test(latar), padam = PADAM.test(isi);
  const t = {
    kota: () => `${malam('place outdoors')}. Cool blue moonlight from above on the edges of the roofs${ada ? ', hair and shoulders' : ''}. Small warm pools of light from street lamps, lit windows and little bulbs, ${datar ? 'a few simple glowing stripes of their light on the ground' : 'long glowing reflections of them on the damp ground'}, ${bayang} between them, ${datar ? 'a simple round glow' : 'thin haze'} around the lamps`,
    kamar: () => `${malam('room')}. ${layar ? `The screen is the strongest light on the face of ${ramai ? 'whoever is looking at it, and only there' : 'the character'}: a clear cool blue-white glow on the cheeks, the nose, the eyes and the hands. ` : ''}${padam ? `All lamps are off${layar || !ada ? '' : ', the moonlight from outside falls on the face'}. ` : `One small warm lamp makes one soft pool of light${layar && !ramai ? ' behind the character' : ada ? ` that also reaches ${ramai ? 'the other faces' : 'the face'}` : ''}. `}A faint strip of blue moonlight comes in from outside, the corners of the room fall into ${gelap}`,
    alam: () => `${malam('place in nature')}. ${API.test(isi) ? `The fire is the main light, warm orange and flickering${ada ? ' on the face and hands' : ''}, with a few sparks in the air. Cool blue moonlight` : LENTERA.test(isi) ? `The small light of this place is the main light, warm and soft${ada ? ' on the face and hands' : ''}. Cool blue moonlight` : `Cool blue moonlight is the main light, it comes from one side${ada ? ' and falls on the face' : ''}. It also`} rims the edges of the plants${ada ? ', the hair' : ''} and the rocks${AIR.test(latar) ? ' and glitters on the water' : ''}${RIMBUN.test(latar) ? ', with a few tiny fireflies' : ''}, the distance behind falls into ${gelap}`,
    senja: () => (hujan ? 'low sun behind heavy clouds. Soft light from one side, a thin bright golden strip near the horizon, cool blue shadows'
      : `${PAGI.test(latar) && !MALAM.test(latar) ? 'early morning' : 'golden hour'}. The low sun comes ${dalam ? 'in through the window from the side' : 'from the side and slightly behind'}, a glowing golden rim on ${ada ? 'the hair and shoulders' : 'the edges of things'}, long soft shadows, warm light against cool blue shadows`),
    siang: () => `daytime. ${hujan ? 'Soft grey daylight clearly comes from one side' : dalam ? 'Bright daylight clearly comes from one side, in through a window' : 'Bright sunlight clearly comes from one side'}, visible soft shadows on the ground${ada ? ' and on the far side of the face' : ''}, clear depth between what is near and what is far`,
    tegang: () => `almost dark. The only small light of this place falls ${ada ? 'on one side of the face' : 'from one side'}, everything around it sinks into ${gelap}, long shadows${datar ? '' : ', thin haze'}`,
  }[id]();
  // Pilihan pengguna boleh beda dengan waktu yang ditulis Penulis, misalnya siang dijadikan malam.
  return `Lighting: ${t}.${sahCahaya(a.cahaya) ? ' This lighting decides the time of day, even if the place above says something else.' : ''}`;
}
// Ditaruh di belakang gaya gambarnya. Gaya selain 3D dijaga supaya tidak ikut berubah jadi film 3D.
export function rasaCahaya(p, e, a) {
  const id = cahayaAdegan(p, e, a);
  if (!id) return '';
  const kuat = `${rasaJenis(p) === 'anak' || id === 'siang' ? 'gentle but clear' : 'strong'} contrast between light and dark`, datar = gayaDatar(p);
  return `${datar ? ` Everything in the picture is one single ${datar}: the background, the buildings, the vehicles, the plants and the ground are drawn with the same simple shapes, the same outlines and the same few colors as the characters. Light and shadow are simple shapes of color with ${kuat}.` : ` Lit like ${p.gaya === 'nyata' ? 'a real feature film' : 'an animated feature film'}, with ${kuat}${['3d', 'nyata'].includes(p.gaya) ? '' : ', drawn in exactly this art style'}.`} One clear main light with a direction, never flat front light and never even fill light.${a.siapa?.length ? ` ${a.siapa.length > 1 ? 'Every face' : 'The face'} is always readable: one light source of this place falls on it, the far side of the face falls into soft shadow, and a thin rim of light separates the hair and shoulders from the background.${a.cara === 'bicara' ? ' The mouth is clearly lit too.' : ''}` : ''}`;
}
// Sebagian gaya meminta cahaya rata. Itu dibuang kalau adegannya punya cahaya sendiri.
export const tanpaRata = (gaya) => gaya.replace(/, (even lighting|soft studio light)\b/g, '');

// ---------- Perintah video AI ----------
// Hanya kalau gambarnya memang dibuat dengan cahaya itu. Tes asli: Mischief 2, kota malam.
export function cahayaHidup(p, e, a) {
  const id = punyaCahaya(p, e) ? sahCahaya(a.sinar) : '', isi = `${a.latar_en || ''} ${terlihat(a)}`, layar = LAYAR.test(terlihat(a)) && !LAYAR_MATI.test(terlihat(a));
  const t = {
    kota: `the night stays dark. The small warm lamps flicker softly, ${gayaDatar(p) ? 'their light shimmers on the ground' : 'their reflections ripple and glitter on the damp ground, thin haze drifts through the cool blue moonlight'}, and the warm light slides over the characters as they move.`,
    kamar: `the room stays dark. ${layar ? 'The glow of the screen changes softly on the face' : PADAM.test(isi) ? 'The moonlight shifts very slowly' : 'The small warm lamp flickers very softly'}, and a little dust drifts through the light.`,
    alam: API.test(isi) ? 'the night stays dark. The firelight flickers warmly on the faces and a few sparks rise.' : 'the night stays dark. The moonlight shimmers softly on the leaves and the edges of things.',
    senja: 'the low golden sun stays where it is, its warm glow shifts gently on the hair and shoulders, a little dust drifts through the light.',
    tegang: 'it stays almost dark. The only small light flickers weakly and the long shadows sway slowly.',
  }[id];
  return t ? `Light: ${t} The face stays readable, no sudden flashes.` : '';
}
// Kosong, 'beda' (pilihannya diganti setelah gambarnya jadi), atau 'lama' (gambar dari sebelum fitur ini).
export const cahayaBasi = (p, e, a) => (!a.foto || a.rekam || !punyaCahaya(p, e) ? '' : a.sinar === undefined ? (sahCahaya(a.cahaya) ? 'beda' : 'lama') : a.sinar !== (cahayaAdegan(p, e, a) || 'biasa') ? 'beda' : '');
