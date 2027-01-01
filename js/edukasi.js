// Template Video edukasi: data dan aturannya. Pengambil Wikipedia dan pencocok fakta di js/naskahedukasi.js, layarnya di js/layaredukasi.js, gambarnya di film di js/filmedukasi.js.
// Proyek: p.templat = 'edukasi'. Episode: e.edu = { topik, untuk, bentuk, cerita, sendiri, sumber: [{ judul, url, teks }] }. Tidak ada tahap Ide.
// Adegan: a.papan = { besar, kecil, letak } = tulisan penting yang digambar app, bukan AI. letak kosong = otomatis, menghindari wajah.
//         a.fakta = { no, kutip, klaim, ok, alasan, teks }: no = nomor sumber (0 = tidak ada), kutip = kalimat ASLI dari sumbernya,
//         klaim & ok = jawaban Pemeriksa (null = belum dicek), teks = kalimat yang dicek. Beda dengan narasinya = basi.
// Penutup: cerita.salam = { edu: true, besar, poin: [], sehat, cek: { teks, ok, alasan } }.
// AI hanya menunjuk kutipannya. Kode yang memastikan kutipan itu benar ada di sumbernya dan angkanya sama.

import { aturanMau } from './mau.js';

// [id, nama, icon, ajakan, arahan untuk Penulis]
export const BENTUK = [
  ['fakta', 'Fakta unik', 'lampu', 'Hal yang jarang orang tahu', 'Kumpulan fakta yang mengejutkan tentang satu topik. Tiap adegan satu fakta, urutannya makin mengejutkan.'],
  ['kenapa', 'Kenapa bisa begitu', 'lup', 'Sebab dan akibatnya', 'Buka dengan kejadian sehari-hari yang bikin penasaran, lalu jelaskan sebabnya selangkah demi selangkah sampai penonton paham.'],
  ['cara', 'Cara membuat', 'naskah', 'Langkah demi langkah', 'Tunjukkan masalahnya, lalu langkah-langkahnya berurutan. Satu adegan satu langkah yang bisa langsung ditiru.'],
  ['sejarah', 'Sejarah', 'buku', 'Dari awal sampai sekarang', 'Ceritakan berurutan menurut waktu: bagaimana mulanya, apa yang mengubahnya, sampai keadaannya sekarang. Tokohnya ikut masuk ke tiap zaman itu.'],
  ['bebas', 'Custom', 'pensil', 'Tebak-tebakan, debat, apa saja', 'Ditentukan pengguna di KEINGINAN PENGGUNA. Ikuti bentuk yang dimintanya dari awal sampai akhir.'],
];
export const UNTUK = [['umum', 'Umum', 'penonton remaja dan dewasa: akrab dan jenaka, seperti teman yang pintar bercerita, tanpa menggurui'], ['anak', 'Anak-anak', 'anak usia 5 sampai 10 tahun: kata yang mudah, kalimat pendek, perumpamaan dari kehidupan mereka, tidak ada yang menakutkan']];
export const MAKS_SUMBER = 3, MAKS_MATERI = 8000, MAKS_TEKS = 6000;
export const edukasi = (e) => !!e?.edu;
export const bentukOf = (id) => BENTUK.find(([b]) => b === id) || BENTUK[0];
export const untukOf = (id) => UNTUK.find(([u]) => u === id) || UNTUK[0];
export const namaEdu = (d) => { const t = String(d.topik).trim(); return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 60); };

// ---------- Tahun besar di layar, untuk Sejarah ----------
// "1936", "1930-an", "Abad ke-19", "300 SM", "Zaman kolonial", "Sekarang". Di bentuk Custom hanya yang jelas tahun atau abad.
const TAHUN = /^(?:(?:awal|akhir|pertengahan|sekitar|tahun)\s+)*(?:\d{3,4}(?:-?an)?(?:\s*(?:SM|M))?|(?:abad|dekade)\s+(?:ke-?\s*)?(?:\d{1,4}(?:-?an)?|[IVX]+)(?:\s*(?:SM|M))?|\d{1,2}\s+SM|sekarang|kini|hari ini)$/i, MASA = /^(?:zaman|masa|era)\s+\S/i;
export const papanTahun = (e, a) => { const t = String(a?.papan?.besar || '').trim(), b = e?.edu?.bentuk; return (b === 'sejarah' || b === 'bebas') && TAHUN.test(t) || b === 'sejarah' && MASA.test(t); };
// Untuk memastikan urutannya maju. null = masa tanpa angka.
function urutTahun(t) {
  if (/sekarang|kini|hari ini/i.test(t)) return 9999;
  const n = Number(/\d+/.exec(t)?.[0]); if (!n) return null;
  return (/abad/i.test(t) ? n * 100 - 50 : n) * (/\bSM\b/.test(t) ? -1 : 1);
}
const adaTahun = (e) => new Set((e.edu.sumber.map((s) => s.teks).join(' ').match(/\b1\d{3}\b|\b20\d\d\b|\babad (?:ke-?\s*)?\w+/gi) || []).map((x) => x.toLowerCase())).size;

const teks = (v) => String(v ?? '').trim(), kutip = (t) => `<<<${String(t).replace(/<<<|>>>/g, '')}>>>`;
export const INFO_SEHAT = 'Info umum, bukan pengganti dokter';
const SEHAT = /\b(sehat|kesehatan|penyakit|sakit|obat|vitamin|gizi|nutrisi|diet|kalori|gula darah|kolesterol|darah tinggi|hipertensi|diabetes|jantung|kanker|virus|bakteri|infeksi|imun\w*|tidur|begadang|bergadang|insomnia|stres|depresi|cemas|hamil|kehamilan|menyusui|olahraga|otot|tulang|ginjal|paru\w*|lambung|usus|pencernaan|alergi|demam|flu|batuk|merokok|rokok|vape|alkohol|kafein|dokter|gejala|terapi|vaksin\w*)\b/i;
// Topik kesehatan selalu ditandai di kartu penutup dan caption-nya.
export const soalSehat = (d) => SEHAT.test([d.topik, ...(d.sumber || []).map((s) => s.judul)].join(' ')) || (String((d.sumber || []).map((s) => s.teks).join(' ')).match(new RegExp(SEHAT.source, 'gi')) || []).length >= 6;
// Janji yang tidak boleh keluar dari video edukasi, walaupun sumbernya terdengar mendukung.
const JANJI = [[/\b(menyembuhkan|sembuhkan|menyembuhkannya|obat ampuh|obat mujarab|anti\s?(kanker|virus|diabetes))\b/i, 'janji sembuh'], [/\b(dijamin|pasti (sembuh|sehat|langsing|aman)|tanpa efek samping|100 ?(%|persen) (aman|sembuh))\b/i, 'jaminan'], [/\b(tidak|nggak|gak|ga) (perlu|usah) ke dokter\b/i, 'menjauhkan dari dokter']];
export const janjiEdu = (t) => JANJI.flatMap(([r, apa]) => { const x = r.exec(t); return x ? [`"${x[0]}" (${apa})`] : []; });

// ---------- Mencocokkan dengan sumber (pasti, tanpa AI) ----------
const polos = (t) => teks(t).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const kalimatSumber = (t) => teks(t).split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}"“(])|\n+/u).map((x) => x.trim()).filter((x) => x.length > 12);
// Mengembalikan kalimat aslinya dari sumber, atau '' kalau kutipannya tidak ada di sana.
export function cariKutipan(sumber, kutipan) {
  const k = polos(kutipan), kata = k.split(' ').filter(Boolean);
  if (kata.length < 3) return '';
  const l = kalimatSumber(sumber), pas = l.find((x) => polos(x).includes(k));
  if (pas) return pas;
  // Kutipannya melewati dua kalimat, atau AI mengganti satu dua kata: ambil kalimat asli yang isinya hampir sama.
  let baik = ['', 0];
  const coba = (y, lebih) => { const ada = new Set(polos(y).split(' ')), n = kata.filter((w) => ada.has(w)).length / kata.length; if (n > baik[1] + lebih) baik = [y, n]; };
  l.forEach((x) => coba(x, 0)); l.forEach((x, i) => { if (l[i + 1]) coba(`${x} ${l[i + 1]}`, 0.12); });
  return baik[1] >= 0.8 ? baik[0] : '';
}
const SATUAN = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
const UKURAN = /^(jam|menit|detik|hari|minggu|bulan|tahun|abad|kali|persen|derajat|gram|kilogram|kilo|liter|mililiter|meter|sentimeter|milimeter|kilometer|gelas|sendok|orang|ekor|juta|ribu)$/;
// Semua angka di sebuah kalimat, termasuk yang ditulis dengan huruf: "tujuh jam", "dua puluh lima", "seribu".
// longgar: "dua hal" atau "tiga temannya" bukan fakta, jadi dua dan tiga hanya dihitung kalau diikuti ukuran.
export function angka(t, longgar = false) {
  const out = new Set(), s = teks(t).toLowerCase();
  for (const [x] of s.matchAll(/\d+(?:[.,]\d+)*/g)) { if (/^\d{1,3}([.,]\d{3})+$/.test(x)) out.add(Number(x.replace(/[.,]/g, ''))); if (!/[.,].*[.,]/.test(x)) out.add(Number(x.replace(',', '.'))); }
  let jumlah = 0, bagian = 0, ada = false, sendiri = false;
  const selesai = (w = '') => { if (ada) { const n = jumlah + bagian; if (n > 3 || !sendiri || n > 1 && (!longgar || UKURAN.test(w))) out.add(n); } jumlah = bagian = 0; ada = false; sendiri = false; };
  for (const w of s.split(/[^\p{L}\p{N}]+/u)) {
    if (w in SATUAN) { if (ada && bagian % 10) selesai(w); sendiri = !ada; bagian += SATUAN[w]; ada = true; }
    else if (w === 'sepuluh' || w === 'sebelas') { bagian += w === 'sepuluh' ? 10 : 11; ada = true; sendiri = false; }
    else if (w === 'belas' && ada) { bagian += 10; sendiri = false; }
    else if (w === 'puluh' && ada) { const u = bagian % 10; bagian += u * 9; sendiri = false; }
    else if (w === 'seratus') { bagian += 100; ada = true; sendiri = false; } else if (w === 'ratus' && ada) { bagian *= 100; sendiri = false; }
    else if (w === 'seribu') { jumlah += 1000; ada = true; sendiri = false; } else if (w === 'ribu' && ada) { jumlah += (bagian || 1) * 1000; bagian = 0; sendiri = false; }
    else if (w === 'sejuta') { jumlah += 1e6; ada = true; sendiri = false; } else if (['juta', 'miliar', 'triliun'].includes(w) && ada) { jumlah += (bagian || 1) * { juta: 1e6, miliar: 1e9, triliun: 1e12 }[w]; bagian = 0; sendiri = false; }
    else selesai(w);
  }
  selesai();
  // "7 juta" di sumber sama dengan "tujuh juta" di narasi.
  for (const [, n, k] of s.matchAll(/(\d+(?:,\d+)?)\s*(ribu|juta|miliar|triliun)/g)) out.add(Math.round(Number(n.replace(',', '.')) * { ribu: 1e3, juta: 1e6, miliar: 1e9, triliun: 1e12 }[k]));
  return out;
}
export const angkaAsing = (kalimat, sumber) => { const ada = angka(sumber); return [...angka(kalimat, true)].filter((n) => !ada.has(n)); };
export const sumberOf = (e, no) => e.edu.sumber[no - 1];
// Keadaan fakta satu adegan: [status, penjelasan]. cerita = tidak ada fakta di dalamnya, cocok = ada sumbernya, basi = berubah sejak dicek, tanpa = perlu dibetulkan.
export function nilaiFakta(e, a) {
  const f = a.fakta, layar = [a.papan?.besar, a.papan?.kecil].filter(Boolean).join(' '), bahaya = janjiEdu(`${a.narasi} ${layar}`);
  if (bahaya.length) return ['tanpa', `Ganti kata ${bahaya.join(' dan ')}. Video edukasi tidak boleh menjanjikan itu.`];
  if (!f || f.teks !== kalimatnya(a)) return ['basi', 'Kalimat atau tulisannya berubah sejak dicek.'];
  if (!f.no) return f.klaim ? ['tanpa', f.alasan || 'Ada fakta di kalimat ini, tapi sumbernya tidak ditemukan.'] : ['cerita', ''];
  const s = sumberOf(e, f.no);
  if (!s || !f.kutip) return ['tanpa', 'Kutipannya tidak ditemukan di sumber.'];
  const asing = f.klaim === false ? [] : angkaAsing(`${a.narasi} ${layar}`, s.teks);
  if (asing.length) return ['tanpa', `Angka ${asing.map((n) => n.toLocaleString('id-ID')).join(' dan ')} tidak ada di sumbernya.`];
  if (f.ok === false) return ['tanpa', f.alasan || 'Kalimatnya tidak sama dengan isi sumbernya.'];
  return f.klaim === false ? ['cerita', ''] : ['cocok', f.ok === null ? 'Kutipannya ada di sumber. Artinya belum dibandingkan Pemeriksa.' : ''];
}
// Yang dicek: kalimat yang dibacakan dan tulisan di layarnya.
export const kalimatnya = (a) => [a.narasi, a.papan?.besar, a.papan?.kecil].filter(Boolean).join(' | ');
export const isiPenutup = (s) => [s.besar, ...(s.poin || [])].filter(Boolean).join(' | ');
export function nilaiPenutup(e) {
  const s = e.cerita.salam, bahaya = janjiEdu(isiPenutup(s));
  if (bahaya.length) return ['tanpa', `Ganti kata ${bahaya.join(' dan ')}.`];
  const asing = angkaAsing(isiPenutup(s), e.edu.sumber.map((x) => x.teks).join(' '));
  if (asing.length) return ['tanpa', `Angka ${asing.join(' dan ')} di kartu penutup tidak ada di sumbernya.`];
  if (!s.cek || s.cek.teks !== isiPenutup(s)) return ['basi', 'Kartu penutupnya berubah sejak dicek.'];
  return s.cek.ok === false ? ['tanpa', s.cek.alasan || 'Kartu penutupnya tidak sama dengan isi sumbernya.'] : ['cocok', ''];
}
const PERLU = ['tanpa', 'basi'];
export const perluFakta = (e) => (edukasi(e) && e.cerita ? e.cerita.adegan.map((a, i) => i).filter((i) => PERLU.includes(nilaiFakta(e, e.cerita.adegan[i])[0])) : []);
export const penutupPerlu = (e) => edukasi(e) && !!e.cerita?.salam && PERLU.includes(nilaiPenutup(e)[0]);
export const namaSumber = (s) => (s.url ? `Wikipedia: ${s.judul}` : s.judul || 'Materi sendiri');
export const daftarSumber = (e) => { const pakai = new Set(e.cerita.adegan.map((a) => a.fakta?.no).filter(Boolean)), l = e.edu.sumber.filter((_, i) => pakai.has(i + 1)); return l.length ? l : e.edu.sumber; };
export const barisSumber = (e) => { const l = daftarSumber(e), wiki = l.filter((s) => s.url).map((s) => s.judul), lain = l.filter((s) => !s.url).map((s) => s.judul).filter(Boolean); return [wiki.length ? `Wikipedia (${wiki.join(', ')})` : '', ...lain].filter(Boolean).join(', '); };

// ---------- Untuk Penulis ----------
export const ideEdukasi = (d) => ({ judul: d.topik, cerita: `Video edukasi${d.bentuk === 'bebas' ? '' : ` ${bentukOf(d.bentuk)[1].toLowerCase()}`} tentang ${d.topik}, dijelaskan lewat kejadian yang dialami tokohnya.${d.cerita ? ` ${d.cerita}` : ''}`, kejutan: d.bentuk === 'bebas' ? 'Adegan terakhir menutupnya dengan cara yang khas untuk bentuk itu.' : 'Di adegan terakhir masalah tokohnya beres karena ia sekarang paham.' });
export const aturanEdukasi = (e) => { const d = e.edu; return `Ini VIDEO EDUKASI. Penonton harus terhibur dan pulang membawa ilmu yang BENAR.
Bentuk: ${bentukOf(d.bentuk)[4]}
Penonton: ${untukOf(d.untuk)[2]}.${d.cerita ? `
${aturanMau(d.cerita)}
- Keinginan itu menentukan cara menyampaikannya, bukan faktanya. Yang tidak tertulis di sumber tetap tidak disebut.` : ''}
SUMBER, satu-satunya tempat mengambil fakta:
${d.sumber.map((s, i) => `Sumber ${i + 1} ${kutip(`${s.judul}\n${s.teks}`)}`).join('\n')}
- Semua fakta, angka, nama, tahun, dan sebab akibat HARUS ada di sumber. Pengetahuanmu sendiri tidak boleh dipakai, walaupun kamu yakin benar. Yang tidak ada di sumber tidak usah disebut.
- Kejadian, tokoh, dan candaannya boleh karangan. Faktanya disampaikan lewat kejadian itu: tokohnya mengalami, bertanya, atau menunjukkannya, bukan membacakan daftar.
- Buka dengan pertanyaan atau keadaan yang bikin penasaran, bukan definisi. Satu adegan satu hal baru. Istilah sulit langsung dijelaskan dengan kata sehari-hari.
- Jangan membesar-besarkan. Kalau sumbernya menulis "risiko", "dapat", atau "dikaitkan", tulis "risikonya lebih tinggi" atau "bisa", bukan "pasti" atau "menyebabkan".${soalSehat(d) ? '\n- Topiknya kesehatan: jangan menjanjikan sembuh, jangan memberi dosis obat, dan jangan menakut-nakuti.' : ''}
- "sumber": nomor sumber untuk fakta di adegan itu. 0 kalau adegannya hanya kejadian atau candaan tanpa fakta.
- "kutip": salin PERSIS 5 sampai 25 kata dari sumber itu yang membuktikan faktanya, tanpa mengubah satu kata pun. Kosong kalau "sumber" 0.
${d.bentuk === 'sejarah' ? `- "papan_besar": HANYA tahun atau masa kejadian di adegan itu, tampil besar di layar dan berganti di tiap adegan: empat digit tahunnya, atau "Abad ke-" dengan angkanya, atau "Sekarang". Persis seperti di sumber. Isi di setiap adegan yang waktunya tertulis di sumber, urutannya maju dari yang paling lama, dan kosongkan kalau sumbernya tidak menyebut waktunya.
- "papan_kecil": yang terjadi pada waktu itu, paling banyak 5 kata. Kosong kalau "papan_besar" kosong.
- Tempat, baju, dan benda di "latar_en" dan "aksi_en" cocok dengan tahunnya.` : `- "papan_besar": tulisan penting di layar, 1 sampai 3 kata: angka dengan satuannya, atau istilahnya. Angkanya ditulis dengan digit dan sama dengan sumber. Isi hanya untuk adegan yang memang punya angka atau istilah penting, kosongkan yang lain.
- "papan_kecil": penjelasannya, paling banyak 5 kata, pakai koma kalau menyebut beberapa hal. Kosong kalau "papan_besar" kosong.`}
- "kesimpulan": judul kartu penutup, 2 sampai 6 kata. "poin": 2 atau 3 hal yang harus diingat, tiap isi paling banyak 7 kata, semuanya sudah dibahas di video.
- Tulisan di layar dan kartu penutup digambar oleh app. "aksi_en" dan "gambar" tidak boleh berisi tulisan, angka, papan bertulisan, atau layar bertulisan.
- "cek": kosongkan, karena faktanya sudah dicocokkan dengan sumber.`; };
// Tokohnya yang mengajar. Tanpa aturan ini narator membacakan apa yang sudah terlihat di gambar dan tokohnya hampir diam.
export const ucapEdukasi = (narator) => `- "ucap": yang terdengar di adegan itu, berurutan, 1 sampai 3 bagian. "siapa" = "${narator}" atau nama tokoh persis seperti di "karakter". TOKOHNYA yang bercerita dan menjelaskan faktanya dengan gayanya sendiri, langsung kepada tokoh lain atau penonton: 1 atau 2 kalimat pendek, masing-masing paling banyak 13 kata. Paling sedikit separuh dari semua kata diucapkan tokoh. "${narator}" hanya dipakai kalau perlu menyambung waktu atau kejadian, paling banyak satu kalimat pendek per adegan, dan boleh tidak ada. "${narator}" TIDAK BOLEH menceritakan yang sudah terlihat di gambar: siapa berdiri di mana, memegang apa, atau lampu apa yang menyala. Kalimatnya harus terdengar seperti orang ngobrol, bukan buku pelajaran. Jangan menulis tanda kutip atau "kata si anu", karena suaranya sudah berbeda. Semua teks ucap dihitung sebagai narasi.`;
export const papanBersih = (besar, kecil, letak) => { const b = teks(besar).slice(0, 28), k = teks(kecil).slice(0, 48); return b ? { besar: b, kecil: k, ...(['atas', 'bawah'].includes(letak) && { letak }) } : null; };
// Dipasang ke tiap adegan setelah Penulis menjawab. Kutipan yang tidak ada di sumbernya dibuang.
export function pasangEdukasi(e, a, x) {
  const no = Math.round(Number(x.sumber)) || 0, s = e.edu.sumber[no - 1], papan = papanBersih(x.papan_besar, x.papan_kecil);
  if (papan) a.papan = papan;
  a.fakta = { no: s ? no : 0, kutip: s ? cariKutipan(s.teks, x.kutip) : '', klaim: null, ok: null, alasan: '', teks: '' };
  return a;
}
export function penutupEdukasi(e, x) {
  return { edu: true, besar: teks(x.kesimpulan).slice(0, 60) || namaEdu(e.edu), poin: (x.poin || []).map((p) => teks(p).replace(/[.;]$/, '').slice(0, 70)).filter(Boolean).slice(0, 3), sehat: soalSehat(e.edu), hias: '' };
}
// Yang pasti salah dan diminta ulang ke Penulis, sebelum Pemeriksa membaca artinya.
export function kurangEdukasi(c, e) {
  const out = [], l = c.adegan;
  l.forEach((a, i) => {
    const s = e.edu.sumber[a.fakta.no - 1], b = janjiEdu(`${a.narasi} ${a.papan?.besar || ''} ${a.papan?.kecil || ''}`);
    if (b.length) out.push(`adegan ${i + 1} memakai ${b.join(', ')}`);
    if (!s) return;
    if (!a.fakta.kutip) out.push(`"kutip" adegan ${i + 1} tidak ada di sumber ${a.fakta.no}; salin persis dari sana, atau ganti faktanya`);
    const x = angkaAsing(`${a.narasi} ${a.papan?.besar || ''} ${a.papan?.kecil || ''}`, s.teks);
    if (x.length) out.push(`angka ${x.join(', ')} di adegan ${i + 1} tidak ada di sumber ${a.fakta.no}`);
  });
  if (l.filter((a) => a.fakta.no && a.fakta.kutip).length < Math.ceil(l.length / 2)) out.push('fakta yang punya sumber terlalu sedikit; paling sedikit setengah adegan harus berisi fakta dari sumber');
  const u = l.flatMap((a) => a.ucap || [{ siapa: '', teks: a.narasi }]), kata = (d) => d.reduce((n, x) => n + x.teks.split(/\s+/).length, 0);
  if (u.some((x) => x.siapa) && kata(u.filter((x) => x.siapa)) < kata(u) * 0.4) out.push('narator terlalu banyak bicara; faktanya harus dijelaskan oleh tokohnya, paling sedikit separuh dari semua kata');
  if (!l.some((a) => a.papan)) out.push('belum ada "papan_besar" sama sekali');
  if (e.edu.bentuk === 'sejarah') {
    // Adegan pertama boleh membuka dari zaman mana pun sebagai pengait.
    const t = l.map((a) => (papanTahun(e, a) ? a.papan.besar : '')), n = t.slice(1).filter(Boolean).map(urutTahun).filter((x) => x !== null), perlu = Math.min(Math.ceil(l.length / 2), adaTahun(e));
    if (t.filter(Boolean).length < perlu) out.push(`baru ${t.filter(Boolean).length} adegan yang "papan_besar"-nya berisi tahun atau masa, paling sedikit ${perlu}; isi hanya tahunnya, tanpa kata lain`);
    if (n.some((x, i) => i && x < n[i - 1])) out.push('urutan tahunnya mundur; susun adegannya dari yang paling lama ke yang paling baru');
  }
  if (!c.salam.poin.length) out.push('"poin" kosong');
  const x = angkaAsing(isiPenutup(c.salam), e.edu.sumber.map((s) => s.teks).join(' ')); if (x.length) out.push(`angka ${x.join(', ')} di kartu penutup tidak ada di sumber`);
  return out;
}

// Untuk tombol "Carikan ide": hanya cara menyampaikannya. Faktanya baru diambil dari sumbernya saat naskahnya ditulis.
export const bahanIdeEdu = (d) => ({ jenis: `video edukasi${d.bentuk === 'bebas' ? '' : ` ${bentukOf(d.bentuk)[1].toLowerCase()}`} tentang ${kutip(d.topik)}`, bahan: `Penonton: ${untukOf(d.untuk)[2]}.${d.bentuk === 'bebas' ? ' Bentuknya bebas: tebak-tebakan, debat, sandiwara, atau apa pun yang segar.' : ` Bentuknya: ${bentukOf(d.bentuk)[4]}`}`, aturan: '- Idenya hanya CARA menyampaikannya: siapa tokohnya, kejadiannya, dan candaannya. Jangan menyebut angka, tahun, nama orang, atau fakta apa pun, karena faktanya baru diambil dari sumber sesudah ini.' });
