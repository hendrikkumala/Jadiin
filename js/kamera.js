// Gerak kamera per adegan. Di video AI jadi kalimat perintah; di gambar bergerak jadi versi ringannya, digambar di perangkat tanpa biaya.
//   e.film.kamera = 'otomatis' | 'sendiri' | 'tanpa' (kosong = episode lama, tetap tenang). Pilihan sendiri: adegan.kamera = id, kosong = tenang.
//   video.kamera = gerak yang dipesan saat video AI-nya dibuat.
// Iklan, prewedding, album foto, wajah asli, dan adegan bicara selalu tenang: di sana wajah dan labelnya tidak boleh berisiko berubah.
import { prewed } from './zaman.js';
import { iklan } from './iklan.js';
import { ulasan } from './ulas.js';
import { berwajah } from './wajah.js';
import { rasaJenis } from './jeniscerita.js';

export const KAMERA = [['', 'Tenang'], ['putar', 'Memutari tokoh'], ['kejar', 'Mengejar'], ['dekat', 'Mendekat cepat'], ['naik', 'Naik ke atas'], ['goyang', 'Goyang tegang'], ['pelan', 'Mendekat pelan']];
export const NAMA_KAMERA = Object.fromEntries(KAMERA);
export const sahKamera = (x) => (Object.hasOwn(NAMA_KAMERA, x ?? '') ? x || '' : '');
const HEBOH = ['putar', 'kejar', 'dekat', 'goyang']; // tidak boleh dua adegan berturut-turut, supaya penonton tidak pusing
const BUTUH_TOKOH = ['putar', 'kejar', 'dekat'];

// ---------- Dipilih otomatis ----------
// Aturan biasa dari kata di naskah, bukan AI. Yang pertama cocok dipakai. Menambah kata: tambahkan juga contohnya di tes/t38.js.
const KAGET = /\b(kaget|terkejut|terperanjat|tersentak|melongo|terbelalak|ternganga|syok|shocked|surprised|startled|stunned|astonished|gasps?|gasping|wide[- ]eyed|eyes (go |grow |are |wide )?wide|jaw drops?)\b/i;
const ATURAN = [
  [/\b(bertarung|berduel|duel|bertempur|pertarungan|pertempuran|berkelahi|kuda-kuda|terkepung|dikepung|menari|fights?|fighting|duels?|dueling|battles?|battling|dances?|dancing)\b/i, 'putar'],
  [/\b(lari|berlari|berlarian|mengejar|dikejar|kejar-kejaran|melesat|ngebut|mengebut|balapan|sprints?|sprinting|chases?|chased|chasing|dashes|dashing|galloping|(runs?|running)(?! (water|nose|shoes|late)))\b/i, 'kejar'],
  [KAGET, 'dekat'],
  [/\b(gemetar|gemetaran|mengendap|mengendap-endap|menyelinap|merinding|mencekam|ketakutan|gempa|trembles?|trembling|creeps?|creeping|sneaks?|sneaking|terrified|frightened|earthquake)\b/i, 'goyang'],
  [/\b(gagah|megah|menjulang|cakrawala|puncak (gunung|bukit|menara)|di atas atap|proudly|heroic|heroically|majestic|towering|skyline|mountaintop|hilltop|summit|rooftop)\b/i, 'naik'],
  [/\b(menangis|sedih|air mata|memeluk|berpelukan|pelukan|rindu|berbisik|termenung|terharu|haru|mengelus|cries|crying|tearful|sad|sadly|hugs?|hugging|embraces?|embracing|whispers?|whispering|lonely)\b/i, 'pelan'],
];
const teksnya = (a) => [a.narasi, a.gambar, a.aksi_en].filter(Boolean).join(' ');
function pilihSatu(jenis, a, i, n) {
  const t = teksnya(a), x = ATURAN.find(([r]) => r.test(t))?.[1];
  if (x) return x;
  if (jenis === 'aksi') return i === n - 2 ? 'putar' : i === n - 1 ? 'naik' : '';
  return jenis === 'horor' ? 'goyang' : jenis === 'romantis' && i === n - 1 ? 'pelan' : '';
}
const bicara = (p, e, a) => a.cara === 'bicara' && (e.gerak || p.gerak || 'gambar') !== 'gambar';
export function kameraOtomatis(p, e) {
  const l = e.cerita.adegan; let lalu = '';
  return l.map((a, i) => {
    const x = bicara(p, e, a) ? '' : pilihSatu(rasaJenis(p), a, i, l.length), boleh = !(BUTUH_TOKOH.includes(x) && !a.siapa?.length) && !(HEBOH.includes(x) && HEBOH.includes(lalu));
    return lalu = boleh ? x : '';
  });
}
export const punyaKamera = (p, e) => !prewed(e) && !iklan(e) && !ulasan(e) && !p.album && !berwajah(p);
export const modeKamera = (e) => (e.film ? e.film.kamera || 'tanpa' : 'otomatis'); // sebelum tahap Video, episodenya belum punya pilihan
export const kameraTerkunci = bicara;
export function kameraSemua(p, e) {
  const m = modeKamera(e);
  if (!punyaKamera(p, e) || m === 'tanpa') return e.cerita.adegan.map(() => '');
  return m === 'otomatis' ? kameraOtomatis(p, e) : e.cerita.adegan.map((a) => (bicara(p, e, a) ? '' : sahKamera(a.kamera)));
}
export const kameraAdegan = (p, e, a) => kameraSemua(p, e)[e.cerita.adegan.indexOf(a)] || '';
// Mengubah satu adegan: adegan lain tetap memakai gerak yang sedang tampil.
export function aturKamera(p, e, i, id) {
  if (modeKamera(e) !== 'sendiri') { const l = kameraSemua(p, e); e.cerita.adegan.forEach((a, n) => { a.kamera = l[n]; }); e.film.kamera = 'sendiri'; }
  e.cerita.adegan[i].kamera = sahKamera(id);
}

// ---------- Video AI ----------
// Kalimatnya hasil tes asli 31 Desember 2026 (Mischief 2). Putarannya cukup seperempat lingkaran: 360 derajat membuat wajahnya berubah.
// jadwal = [{ t, isi }] gerakan per kalimat, supaya kamera mendekat tepat saat tokohnya kaget.
export function kalimatKamera(id, detik, jadwal = []) {
  const kaget = jadwal.find((x) => KAGET.test(x.isi))?.t || 0, saat = Math.round(Math.min(detik - 1.5, Math.max(1, kaget)) * 2) / 2;
  return {
    putar: 'Camera: a dramatic arc shot. The camera moves in one smooth quarter circle around the main character, from the front to the side, at eye level and at a constant distance, always centered on the character, while the background slides past with strong parallax. Never a full circle.',
    kejar: 'Camera: a fast tracking shot. The camera moves together with the main character at the same speed, low to the ground with slight handheld shake, the surroundings rush past on both sides with motion blur. The character never gets out of the frame. The ground and the surroundings keep the same material and look.',
    dekat: `Camera: still for the first ${saat === 1 ? 'second' : `${saat} seconds`}, then one sudden fast crash zoom straight into the face of the main character, ending in a close-up of the face, and it stays there.`,
    naik: 'Camera: a rising crane shot. The camera starts low and rises smoothly up past the character, revealing how big the place around them is.',
    goyang: 'Camera: a tense handheld shot. The camera stays close to the character with small nervous shakes and slight drifting, as if someone is holding it by hand.',
    pelan: 'Camera: one very slow and gentle push in toward the face of the main character.',
  }[id] || '';
}

// ---------- Gambar bergerak ----------
// Semuanya fungsi dari waktu film, jadi pratinjau dan file akhir selalu sama.
// Hasilnya { z, x, y } seperti kamera biasa, ditambah r = kemiringan kini dan R = kemiringan terbesar. y positif = gambar bergeser ke atas.
const pegas = (x) => (x <= 0 ? 0 : 1 - Math.exp(-4.5 * x) * Math.cos(4 * x)), jepit = (x, n = 1) => Math.min(n, Math.max(-n, x));
const goyang = (d, s) => (Math.sin(1.9 * d + s) + 0.6 * Math.sin(4.3 * d + 2 * s) + 0.35 * Math.sin(8.7 * d + 3 * s)) / 1.95;
// kepala = [atas, bawah] letak kepala di gambarnya, 0 sampai 1, kalau sudah diketahui Pemeriksa.
export function kameraGambar(id, b, t, kepala = null) {
  const d = t - b.mulai, u = Math.min(1.1, Math.max(0, d / b.lama));
  if (id === 'putar') return { z: 1.16, x: 0.8 - 1.6 * u, y: 0.2, r: 0.045 * (1 - 2 * u / 1.1), R: 0.045 };
  if (id === 'kejar') return { z: 1.2 + 0.05 * u, x: -0.7 + 1.4 * u + 0.08 * Math.sin(d * 11), y: 0.12 + 0.16 * Math.sin(d * 8.4), r: 0.007 * Math.sin(d * 5.6), R: 0.007 };
  if (id === 'dekat') {
    const [a, z] = kepala || [0.2, 0.5], besar = Math.min(1.5, Math.max(1.25, 0.5 / Math.max(0.1, z - a))), m = pegas((t - (b.ganti ?? b.mulai + b.lama * 0.55)) / 0.35), Z = 1.04 + 0.02 * u + (besar - 1.04) * m;
    return { z: Z, x: 0, y: jepit(0.2 * (1 - m) + jepit((0.4 - (a + z) / 2 * besar) * 2 / (1 - besar) - 1) * m) }; // kepalanya berakhir di 40% tinggi layar, di atas teksnya
  }
  if (id === 'naik') return { z: 1.3 - 0.06 * u, x: 0, y: 0.95 - 1.35 * u };
  if (id === 'goyang') return { z: 1.15 + 0.05 * u, x: 0.5 * goyang(d, 0.4), y: 0.1 + 0.4 * goyang(d, 2.1), r: 0.01 * goyang(d, 4.2), R: 0.01 };
  return { z: 1.03 + 0.19 * u, x: 0, y: 0.25 - 0.4 * u };
}
// Gambar yang dimiringkan dibesarkan sedikit, supaya sudut layarnya tidak pernah kosong.
export const besarMiring = (k, w, h) => 1 + (k.R || 0) * Math.max(w / h, h / w);
export function denganKamera(c, k, w, h, gambar) {
  if (!k.R) { gambar(); return; }
  const s = besarMiring(k, w, h);
  c.save(); c.translate(w / 2, h / 2); c.rotate(k.r); c.scale(s, s); c.translate(-w / 2, -h / 2); gambar(); c.restore();
}
