// Naskah milik pengguna jadi episode dan adegan (permintaan pemilik, 2 Januari 2027). Tanpa AI dan tanpa tampilan. AI-nya di js/tulisnaskahku.js, layarnya di js/layarnaskah.js.
// KATA-KATA PENGGUNA TIDAK PERNAH DIUBAH. Naskahnya dipecah jadi potongan kalimat bernomor, AI hanya menyebut nomornya, dan kalimat tiap adegan disusun lagi di sini dari potongan aslinya.
//   isi  = [{ siapa: '' | nama tokoh, teks, j: 'b' dibacakan | 'p' petunjuk gambar | 'x' dilewati, akhir: ujung paragraf, sambung: kalimatnya belum selesai, mulai: judul episode kalau di sini episode baru, ganti: awal adegan di naskahnya }]
//   Episode: e.naskah = { persis, isi: [[siapa, teks, j]] }. persis = false: Penulis boleh meringkasnya.
import { hitungKata } from './kata.js';
import { ukuranDurasi, detikNaskah } from './durasi.js';

export const MAKS_KATA = 12000, MAKS_EPISODE = 60, MIN_KATA = 15, RINGKAS = 3; // RINGKAS = berapa kali lebih banyak bahan per episode kalau boleh diringkas
const KATA_ADEGAN = 12, PANJANG = 24; // kalimat yang lebih panjang dari ini boleh dibagi ke dua adegan, di tanda koma atau kata sambungnya
const ORANG = /^(?:(?:si|pak|bu|bapak|ibu|ayah|papa|mama|bunda|anak|kakak|adik|abang|mas|mbak|kakek|nenek|opa|oma|eyang|paman|om|bibi|tante|guru|murid|dokter|pasien|penjual|pembeli|raja|ratu|pangeran|putri|polisi|sopir|teman|istri|suami|pria|wanita|cowok|cewek)(?: [\p{L}\d.'’-]+){0,2})$/iu;
const NARATOR_ = /^(?:narator|narasi|narrator|v\.?\s?o\.?|voice ?over|suara latar|pembawa(?: acara)?|host|presenter|penyiar|audio|dialog|talent)$/i;
const PETUNJUK = /^(?:visual|gambar|video|footage|b-?roll|shot|kamera|camera|latar(?: belakang)?|setting|lokasi|suasana|ekspresi|sfx|sound(?: effects?)?|efek(?: suara)?|musik|bgm|backsound|teks(?: di)? layar|tulisan di layar|on[- ]?screen(?: text)?|super|caption|transisi|properti|kostum|camera angle|angle)$/i;
const LEWATI = /^(?:penulis|oleh|karya|ditulis oleh|tanggal|versi|draft|draf|genre|tema|target(?: penonton| audiens)?|platform|format|durasi|sinopsis|logline|hashtag|tagar|catatan|note)$/i;
const BUKAN_NAMA = /^(?:tips?|bahan(?:-bahan)?|cara|langkah(?:-langkah)?|ingat|contoh(?:nya)?|hasil(?:nya)?|alat|harga|misalnya|yaitu|jadi|artinya|kesimpulan|pertanyaan|jawab(?:an|nya)?|fakta|pertama|kedua|ketiga|penting|info|alamat|sumber|judul|tujuan|manfaat|peringatan|syarat|rumus|mitos|masalah|solusi|soal|pengertian|definisi|ciri(?:-ciri)?|kelebihan|kekurangan|keuntungan|kerugian|bagian|poin|topik|materi|isi|tahap|hari|jam|waktu|tempat|lokasi|penyebab|akibat|gejala|promo|ps|nb)(?: \d+)?$/i;
const ANGKA = '(?:\\d{1,3}|[ivxlc]{1,6}|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|pertama|kedua|ketiga|terakhir)', EPISODE = new RegExp(`^(?:#+\\s*)?(?:episode|eps?|bab|bagian|part|chapter)\\.?\\s*${ANGKA}\\b\\s*[:.\\-–—]?\\s*(.{0,80})$`, 'i'), ADEGAN = new RegExp(`^(?:#+\\s*)?(?:(?:scene|adegan|sc|shot)\\.?\\s*${ANGKA}\\b|(?:int|ext)\\.?(?:\\s*/\\s*(?:int|ext)\\.?)?[\\s.]+\\S).{0,120}$`, 'i');
const SINGKATAN = /(?:^|[\s("“])(?:dr|drs|dra|prof|ir|jl|no|hj|h|st|mr|mrs|ms|rp|tn|ny|kec|kab|kel|gg|[A-Z])\.$/i;
const rapat = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();

// ---------- Kalimat dan potongannya ----------
export function kalimatnya(t) { const out = []; for (const x of rapat(t).split(/(?<=[.!?…]["”'’)\]]*)\s+(?=["“'‘(\[]?[\p{Lu}\p{N}])/u)) { if (out.length && SINGKATAN.test(out.at(-1))) out[out.length - 1] += ` ${x}`; else if (x) out.push(x); } return out; }
// Kalimat panjang dibagi di koma, titik koma, atau sebelum kata sambung. Kata-katanya tetap.
export function bagiKalimat(t) {
  if (hitungKata(t) <= PANJANG) return [t]; const k = t.split(/(?<=[,;:—–])\s+|\s+(?=(?:dan|lalu|kemudian|tetapi|tapi|sehingga|karena|sambil|sementara|ketika|namun|supaya|agar|padahal|sedangkan|setelah|sebelum|yang)\s)/i), out = []; let kini = '';
  for (const x of k) { if (kini && hitungKata(kini) >= 6 && hitungKata(`${kini} ${x}`) > 16) { out.push(kini); kini = x; } else kini = kini ? `${kini} ${x}` : x; } if (kini) { if (out.length && hitungKata(kini) < 4) out[out.length - 1] += ` ${kini}`; else out.push(kini); }
  return out.flatMap((x) => { const w = x.split(' '); if (w.length <= PANJANG + 6) return [x]; const n = Math.ceil(w.length / 18), p = Math.ceil(w.length / n); return Array.from({ length: n }, (_, i) => w.slice(i * p, (i + 1) * p).join(' ')).filter(Boolean); });
}

// ---------- Memahami naskahnya ----------
// File teks sering memotong baris di tengah kalimat. Baris yang belum selesai disambung lagi dengan yang sesudahnya.
function sambungBaris(l, LABEL) { const out = []; for (const b of l) { const a = out.at(-1); if (a && b && !/[.!?…:;"”)\]]$/.test(a) && !/^(?:#|[-•*▪►[(]|\d{1,2}[.)]\s)/.test(b) && !LABEL.test(b) && !EPISODE.test(a) && !ADEGAN.test(a) && !/^#/.test(a) && (/^\p{Ll}/u.test(b) || a.length >= 52 && a !== a.toUpperCase())) out[out.length - 1] = /\p{Ll}-$/u.test(a) ? a.slice(0, -1) + b : `${a} ${b}`; else out.push(b); } return out; }
// Mengenali siapa yang bicara, petunjuk gambar, judul episode, dan data yang tidak perlu dibacakan. Hasil: { judul, isi, tokoh: [nama yang bicara], dialog }.
export function uraikan(teks) {
  const LABEL = /^([\p{L}][\p{L}\p{N} .'’&-]{0,30}?)\s*(\([^)]{1,80}\))?\s*:\s*(.*)$/u, baris = sambungBaris(String(teks).replace(/\r/g, '').replace(/\*\*|__|`/g, '').split('\n').map(rapat), LABEL), isi = [], berjarak = baris.some((b) => !b); let judul = '', buka = null, ganti = false, bicara = null;
  const hitung = new Map(); baris.forEach((b) => { const m = LABEL.exec(b); if (m && m[3] !== undefined) hitung.set(m[1].trim().toLowerCase(), (hitung.get(m[1].trim().toLowerCase()) || 0) + 1); }); const adaNarator = [...hitung.keys()].some((k) => NARATOR_.test(k)), kapital = (t) => t === t.toUpperCase() && /\p{Lu}{2}/u.test(t);
  // Nama pembicara: sebutan orang ("Ibu"), muncul dua kali atau lebih, ditulis dengan huruf besar semua, atau disebut juga di tengah kalimat. Begitu satu terbukti, label lain di naskah itu juga dianggap nama. "Bahan: tepung" tetap kalimat biasa.
  const bisaNama = (k) => k.split(' ').length <= 3 && /^\p{Lu}/u.test(k) && !BUKAN_NAMA.test(k) && !NARATOR_.test(k) && !PETUNJUK.test(k) && !LEWATI.test(k), semua = baris.join('\n'), jelas = (k) => hitung.get(k.toLowerCase()) > 1 || kapital(k) || ORANG.test(k) || new RegExp(`\\p{L},? ${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}:])`, 'u').test(semua);
  const terbukti = adaNarator || baris.some((b) => { const m = LABEL.exec(b), k = m?.[1].trim(); return m && m[3] && bisaNama(k) && jelas(k); }), pembicara = (n) => terbukti && bisaNama(n.trim());
  const hitungNama = new Map(); baris.forEach((b, i) => { if (kapital(b) && /^[\p{Lu}][\p{Lu}\p{N} .'’-]{1,24}(?:\s*\([^)]*\))?$/u.test(b) && b.split(' ').length <= 3 && baris[i + 1] && !kapital(baris[i + 1])) { const k = b.replace(/\s*\(.*$/, '').toLowerCase(); hitungNama.set(k, (hitungNama.get(k) || 0) + 1); } }); // naskah film: nama di baris sendiri, ucapannya di bawahnya
  const film = hitungNama.size > 1 || [...hitungNama.values()].some((n) => n > 1);
  const nama = new Map(), resmi = (n) => { const k = n.trim().toLowerCase(); if (!nama.has(k)) nama.set(k, kapital(n.trim()) ? n.trim().toLowerCase().replace(/(^|[\s.'’-])\p{Ll}/gu, (x) => x.toUpperCase()) : n.trim()); return nama.get(k); };
  const taruh = (x) => { if (!x.teks) return; isi.push({ siapa: '', ...x, ...(buka !== null && { mulai: buka }), ...(ganti && { ganti: true }) }); buka = null; ganti = false; }, ucap = (siapa, t) => { const k = kalimatnya(t).flatMap((y) => { const b = bagiKalimat(y); return b.map((z, i) => [z, i < b.length - 1]); }); k.forEach(([y, sambung], i) => taruh({ siapa, teks: y, j: 'b', ...(sambung && { sambung: true }), ...(i === k.length - 1 && { akhir: true }) })); };
  const petunjuk = (t) => taruh({ teks: rapat(t), j: 'p' }), denganKurung = (siapa, t) => { const m = /^\(([^)]{2,80})\)\s*(.+)$/.exec(t); if (m) { petunjuk(`${siapa ? `${siapa}: ` : ''}${m[1]}`); t = m[2]; } ucap(siapa, t); };
  for (let i = 0; i < baris.length; i++) {
    let b = baris[i]; if (!b) { bicara = null; continue; } if (/^[-–—*_=~•. ]{3,}$/.test(b)) { ganti = true; continue; } const ep = EPISODE.exec(b);
    if (ep && !/[.!?]$/.test(ep[1] || '') ) { buka = rapat(ep[1]).replace(/^["“]|["”]$/g, ''); bicara = null; continue; }
    if (ADEGAN.test(b) && hitungKata(b) <= 18) { ganti = true; petunjuk(b.replace(/^#+\s*/, '')); bicara = null; continue; }
    if (/^#+\s/.test(b)) { const t = b.replace(/^#+\s*/, ''); if (!judul && !isi.length) judul = t; else { ganti = true; taruh({ teks: t, j: 'x' }); } bicara = null; continue; }
    if (/^\[.*\]$/.test(b) || /^\(.*\)$/.test(b) && hitungKata(b) <= 30) { petunjuk(b.slice(1, -1)); continue; }
    b = b.replace(/^(?:[-•*▪►]|\d{1,2}[.)])\s+(?=\S)/, ''); const l = LABEL.exec(b);
    if (l) { const k = l[1].trim(), sesudah = l[3]; if (/^judul$/i.test(k) && !judul) { judul = sesudah; continue; } if (NARATOR_.test(k)) { if (sesudah) denganKurung('', sesudah); else bicara = ''; continue; } if (PETUNJUK.test(k)) { petunjuk(b); continue; } if (LEWATI.test(k) && i < 12) { taruh({ teks: b, j: 'x' }); continue; } if (pembicara(k)) { const s = resmi(k); if (l[2]) petunjuk(`${s}: ${l[2].slice(1, -1)}`); if (sesudah) denganKurung(s, sesudah); else bicara = s; continue; } }
    const polos = b.replace(/\s*\(.*$/, ''); if (film && kapital(b) && hitungNama.has(polos.toLowerCase())) { bicara = NARATOR_.test(polos) ? '' : resmi(polos); const m = /\(([^)]+)\)/.exec(b); if (m && !/^(v\.?o\.?|o\.?s\.?|cont'?d?|lanjutan)$/i.test(m[1])) petunjuk(`${bicara}: ${m[1]}`); continue; }
    if (!judul && !isi.length && hitungKata(b) <= 9 && !/[.!?,;:]$/.test(b) && baris.slice(i + 1).some(Boolean)) { judul = b.replace(/^["“]|["”]$/g, ''); continue; }
    denganKurung(bicara || '', b); if (!berjarak) bicara = null; // tanpa baris kosong, hanya satu paragraf sesudah namanya yang jadi ucapannya
  }
  return { judul: judul.slice(0, 80), isi, tokoh: [...new Set(isi.filter((x) => x.j === 'b').map((x) => x.siapa).filter(Boolean))], dialog: isi.some((x) => x.siapa && x.j === 'b') };
}
export const kataIsi = (isi) => isi.reduce((n, x) => n + (x.j === 'b' ? hitungKata(x.teks) : 0), 0);
export const jumlahAdegan = (isi) => { const n = isi.filter((x) => x.j === 'b').length; return Math.max(Math.min(3, n), Math.min(n, Math.round(kataIsi(isi) / KATA_ADEGAN))); };
export const detikIsi = (isi) => detikNaskah(kataIsi(isi), jumlahAdegan(isi) || 1);

// ---------- Membagi jadi episode ----------
// usul = Map nomor potongan terakhir -> judul episodenya, dari AI. Dipakai sebagai saran: panjangnya tetap dijaga di sini, dan episode yang ditulis pengguna sendiri tidak pernah digabung.
// Hasil: [{ dari, sampai, judul }] nomor potongan, menutupi seluruh naskah.
export function bagiEpisode(isi, detik, { usul = new Map(), ringkas = false } = {}) {
  const T = ukuranDurasi(detik).kata * (ringkas ? RINGKAS : 1), ruas = []; let a = 0; isi.forEach((x, i) => { if (i && x.mulai !== undefined && kataIsi(isi.slice(a, i))) { ruas.push([a, i - 1]); a = i; } }); if (isi.length) ruas.push([a, isi.length - 1]); const out = [];
  for (const [p, q] of ruas) {
    const total = kataIsi(isi.slice(p, q + 1)), asal = isi[p].mulai || ''; if (total <= T * 1.35) { out.push({ dari: p, sampai: q, judul: asal }); continue; }
    // Dipilih susunan batas yang paling murah: panjangnya dekat ke yang diminta, dan jatuh di tempat yang wajar.
    const batas = [p - 1], nilai = [0], kata = [0]; let n = 0; for (let i = p; i <= q; i++) { if (isi[i].j === 'b') n += hitungKata(isi[i].teks); if (i === q || isi[i].j === 'b' && !isi[i].sambung) { batas.push(i); kata.push(n); nilai.push(i === q ? 0 : (usul.has(i) ? 0.5 : 0) + (isi[i].akhir ? 0.12 : 0) + (isi[i + 1]?.ganti || isi[i + 1]?.j === 'x' ? 0.3 : 0)); } }
    const biaya = [0], dari = [0]; for (let j = 1; j < batas.length; j++) { biaya[j] = Infinity; for (let i = j - 1; i >= 0; i--) { const k = kata[j] - kata[i]; if (k > T * 1.6 && i < j - 1) break; const d = (k - T) / T, b = biaya[i] + d * d * (d > 0 ? 2.2 : 1) + 0.02 - nilai[j]; if (b < biaya[j]) { biaya[j] = b; dari[j] = i; } } }
    const l = []; for (let j = batas.length - 1; j > 0; j = dari[j]) l.unshift([batas[dari[j]] + 1, batas[j]]); l.forEach(([x, y], i) => out.push({ dari: x, sampai: y, judul: i ? '' : asal, ...(asal && l.length > 1 && { bagian: [asal, i + 1] }) }));
  }
  // Tiap judul dari AI dipakai sekali, di episode yang paling banyak memuat bagiannya. Sisanya "Bagian 3", dan Penulis memberinya judul saat episodenya disusun.
  const judul = new Map(), akhir = [...usul.keys()].sort((x, y) => x - y); akhir.forEach((z, i) => { const m = i ? akhir[i - 1] + 1 : 0; let baik = -1, luas = 0; out.forEach((x, no) => { const n = Math.min(z, x.sampai) - Math.max(m, x.dari) + 1; if (n > luas && !x.judul && !judul.has(no)) { luas = n; baik = no; } }); if (baik >= 0) judul.set(baik, usul.get(z)); });
  return out.map((x, no) => ({ dari: x.dari, sampai: x.sampai, judul: x.judul || judul.get(no) || (x.bagian ? `${x.bagian[0]}, bagian ${x.bagian[1]}` : `Bagian ${no + 1}`) }));
}
// Menggabung episode ke-i dengan yang sesudahnya, atau membelahnya di batas kalimat yang paling tengah.
export const gabungEpisode = (l, i) => [...l.slice(0, i), { ...l[i], sampai: l[i + 1].sampai }, ...l.slice(i + 2)];
export function belahEpisode(isi, l, i) {
  const { dari, sampai, judul } = l[i], total = kataIsi(isi.slice(dari, sampai + 1)); let n = 0, baik = -1, beda = Infinity; for (let k = dari; k < sampai; k++) { if (isi[k].j === 'b') n += hitungKata(isi[k].teks); if (isi[k].j !== 'b' || isi[k].sambung || !kataIsi(isi.slice(k + 1, sampai + 1))) continue; const d = Math.abs(n - total / 2) - (isi[k].akhir ? total * 0.08 : 0); if (d < beda) { beda = d; baik = k; } }
  return baik < 0 ? l : [...l.slice(0, i), { ...l[i], sampai: baik }, { dari: baik + 1, sampai, judul: `${judul} (2)`.slice(0, 80) }, ...l.slice(i + 1)];
}
export const ringkasIsi = (isi) => isi.map((x) => [x.siapa, x.teks, x.j]), bukaIsi = (l) => l.map(([siapa, teks, j]) => ({ siapa, teks, j }));

// ---------- Membagi satu episode jadi adegan ----------
// Nomor kalimat yang tepat sesudah tanda "Scene 2" atau "INT. DAPUR" di naskahnya.
const awalScene = (isi) => { let n = 0, baru = false; const out = []; for (const x of isi) { if (x.j === 'p' && ADEGAN.test(x.teks)) baru = true; else if (x.j === 'b') { n++; if (baru && n > 1) out.push(n); baru = false; } } return out; };
// Yang dibacakan saja, bernomor mulai 1 untuk AI.
export const dibaca = (isi) => isi.filter((x) => x.j === 'b');
// l = [{ dari, sampai, ... }] dari AI, nomor mulai 1. Hasilnya menutupi semua potongan tepat satu kali dan urut, apa pun yang dijawab AI. Adegan yang kepanjangan dibelah dengan gambaran yang sama.
export function susunAdegan(isi, l, maks = 34) {
  const b = dibaca(isi), n = b.length, baik = (Array.isArray(l) ? l : []).map((x) => ({ x, a: Math.round(Number(x?.dari)), z: Math.round(Number(x?.sampai)) })).filter((y) => Number.isFinite(y.a) && y.a >= 1 && y.a <= n).sort((p, q) => p.a - q.a || p.z - q.z), out = [];
  for (const y of baik) { if (out.some((o) => o.a === y.a)) continue; out.push(y); } if (!out.length) return []; out[0].a = 1; const ujung = () => out.forEach((y, i) => { y.z = (out[i + 1]?.a ?? n + 1) - 1; }); ujung();
  // "Scene 2" di naskahnya selalu memulai adegan baru: sisa kalimat sebelum tanda itu ikut adegan sebelumnya.
  for (const f of awalScene(isi)) { const i = out.findIndex((y) => y.a < f && y.z >= f); if (i < 0) continue; if (i && f - out[i].a <= out[i].z - f + 1) out[i].a = f; else if (out[i + 1] && !awalScene(isi).includes(out[i + 1].a)) out[i + 1].a = f; else out.splice(i + 1, 0, { x: out[i].x, a: f }); ujung(); }
  return out.flatMap(({ x, a, z }) => { const ruas = [[a, z]]; for (let i = 0; i < ruas.length; i++) { const [p, q] = ruas[i], k = b.slice(p - 1, q), total = k.reduce((s, y) => s + hitungKata(y.teks), 0); if (total <= maks || q === p) continue; let s = 0, m = p; for (; m < q; m++) { s += hitungKata(b[m - 1].teks); if (s >= total / 2) break; } m = Math.min(q - 1, m); ruas.splice(i, 1, [p, m], [m + 1, q]); i--; } return ruas.map(([p, q]) => ({ x, isi: b.slice(p - 1, q) })); });
}
// Teks yang dibacakan, untuk memastikan tidak ada kata yang hilang atau berubah.
export const gabungTeks = (isi) => dibaca(isi).map((x) => x.teks).join(' ');
// Naskah yang sudah disunting pengguna di tahap Cerita jadi potongan lagi, supaya suntingannya tidak hilang saat adegannya disusun ulang.
export const isiDariCerita = (c) => c.adegan.flatMap((a) => (a.ucap?.length ? a.ucap : [{ siapa: '', teks: a.narasi }]).flatMap((u) => kalimatnya(u.teks).flatMap(bagiKalimat).map((teks) => ({ siapa: u.siapa || '', teks, j: 'b' }))));
// Episode berikutnya dari naskah yang sama yang belum disusun.
export const naskahMenunggu = (p) => p.episode.find((x) => x.naskah && !x.cerita) || null;
export const berikutNaskah = (p, e) => (e.naskah ? p.episode.slice(p.episode.indexOf(e) + 1).find((x) => x.naskah && !x.cerita) || null : null);
export const petikan = (isi, n = 300) => { const t = gabungTeks(isi); return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}...` : t; };

// "Tokohnya kelinci semua": jenis makhluk yang diminta pengguna untuk SEMUA tokoh. Hasil: [kata Indonesia, kata Inggris] atau null. Menambah kata: tambahkan contohnya di tes/t64.js.
const MAKHLUK = [['kucing', 'cat'], ['kelinci', 'rabbit'], ['gajah', 'elephant'], ['anjing', 'dog'], ['beruang', 'bear'], ['ayam', 'chicken'], ['bebek', 'duck'], ['singa', 'lion'], ['harimau', 'tiger'], ['monyet', 'monkey'], ['panda', 'panda'], ['rubah', 'fox'], ['tikus', 'mouse'], ['burung', 'bird'], ['ikan', 'fish'], ['sapi', 'cow'], ['kambing', 'goat'], ['domba', 'sheep'], ['kuda', 'horse'], ['katak', 'frog'], ['kodok', 'frog'], ['kura-kura', 'turtle'], ['semut', 'ant'], ['lebah', 'bee'], ['naga', 'dragon'], ['dinosaurus', 'dinosaur'], ['robot', 'robot'], ['rusa', 'deer'], ['babi', 'pig'], ['koala', 'koala'], ['pinguin', 'penguin'], ['tupai', 'squirrel'], ['landak', 'hedgehog'], ['burung hantu', 'owl']];
export function makhlukSemua(mau) {
  const q = ` ${String(mau || '').toLowerCase()} `; for (const [id, en] of MAKHLUK.toReversed()) { const k = `${id}(?:-${id})?`; if (new RegExp(`\\b(?:jangan|bukan|tanpa|kecuali)\\b[^,.;]{0,24}\\b${k}\\b`).test(q)) continue; if (new RegExp(`\\b(?:semua|seluruh) (?:tokoh|karakter|orang)\\w* (?:jadi |adalah |itu |berupa |diganti |digambar )*${k}\\b|\\b(?:tokoh|karakter|orang)\\w* (?:semua\\w* )?(?:jadi |adalah |itu |berupa |diganti |digambar |para )*${k}(?: semua\\w*)?(?= *[,.;]| *$| yang\\b)`).test(q)) return [id, en]; } return null;
}
// Model yang tetap menggambarkan manusia dibetulkan di sini: bajunya dipertahankan, makhluknya diganti.
export const jadiMakhluk = (k, [id, en]) => (new RegExp(`\\b${en}s?\\b`, 'i').test(k.ciri_en) ? k : { ...k, ciri: `${id[0].toUpperCase()}${id.slice(1)} yang berdiri dan berbaju seperti orang. ${/[^.,]*\b(?:baju|kaus|kaos|kemeja|daster|gaun|celana|rok|jaket|seragam)\b.*/i.exec(k.ciri)?.[0].trim() || ''}`.trim(), ciri_en: [`anthropomorphic ${en} character with ${en} head, ears and body, standing upright`, /\bwearing\b.*/i.exec(k.ciri_en)?.[0]].filter(Boolean).join(', '), kunci_en: `${en} head and face, ${en} body, same clothes` });
