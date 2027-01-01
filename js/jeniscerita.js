// Jenis cerita: daftar siap pilih, dan Custom yang ditulis pengguna sendiri (p.jenis = 'sendiri', p.jenisTeks).
export const JENIS_SENDIRI = 'sendiri';
export const JENIS = [
  ['anak', 'Cerita anak', 'cerita anak usia 4–9 tahun: hangat, aman, kalimat pendek, satu pesan baik tanpa menggurui, tidak ada yang menakutkan'],
  ['lucu', 'Lucu', 'komedi ringan: situasi sehari-hari yang makin konyol, punchline di akhir, tidak menghina siapa pun'],
  ['inspiratif', 'Inspiratif', 'kisah inspiratif tentang tokoh karangan: masalah nyata, usaha, perubahan; jangan cengeng'],
  ['fakta', 'Fakta unik', 'fakta unik yang benar dan bisa dicek, dijelaskan lewat cerita; jangan mengarang angka'],
  ['misteri', 'Misteri', 'misteri yang bikin penasaran, tanpa adegan sadis, dengan jawaban atau twist di akhir'],
  ['olahraga', 'Olahraga lucu', 'komedi olahraga dengan atlet karangan: aksi berlebihan ala kartun, tidak ada yang terluka parah'],
  ['romantis', 'Romantis', 'kisah cinta yang manis dan sopan antara tokoh yang jelas sudah dewasa, 20 tahun ke atas: ada pertemuan, halangan, dan satu momen yang bikin hati hangat; paling jauh berpegangan tangan atau berpelukan. Tokoh anak-anak hanya boleh jadi teman atau keluarga'],
  ['aksi', 'Aksi', 'aksi seru yang tegang dari awal: kejar-kejaran, penyelamatan, atau adu cerdik, dengan tujuan yang jelas dan taruhan yang terasa; tanpa darah, tanpa luka yang diperlihatkan, tanpa menunjukkan cara membuat senjata'],
  ['horor', 'Horor', 'horor suasana untuk penonton remaja dan dewasa: rasa tidak enak yang pelan-pelan naik dari suara, bayangan, dan hal kecil yang janggal, lalu satu kejutan di akhir; tanpa darah, tanpa mayat, tanpa anak kecil yang disakiti'],
  [JENIS_SENDIRI, 'Custom', ''],
];
const BATAS = 'Tetap aman untuk umum: tanpa darah, tanpa adegan sadis, tidak menghina siapa pun. Kisah cinta hanya antara tokoh yang jelas sudah dewasa, dan sopan';
export const jenisTeks = (p) => String(p?.jenisTeks || '').replace(/<<<|>>>/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
// Untuk perintah AI: [id, nama, arahan].
export function jenisCerita(p) {
  const j = JENIS.find(([v]) => v === p?.jenis) || JENIS[0], t = jenisTeks(p);
  return j[0] !== JENIS_SENDIRI ? j : t ? [j[0], `<<<${t}>>>`, `ditulis pengguna sendiri. Nada, alur, dan jenis akhir ceritanya mengikuti tulisan itu, bukan kebiasaan umum. ${BATAS}`] : [j[0], 'bebas', `nada dan alurnya mengikuti ide pengguna. ${BATAS}`];
}
// Untuk layar.
export const namaJenis = (p) => { const t = jenisTeks(p); return p?.jenis === JENIS_SENDIRI && t ? t[0].toUpperCase() + t.slice(1) : (JENIS.find(([v]) => v === p?.jenis) || JENIS[0])[1]; };
// Jenis siap pilih yang rasanya paling dekat, untuk musik, efek, kamera, cahaya, dan nada bacanya. Kosong = tidak ada yang cocok, jadi dibiarkan tenang.
const RASA = [
  ['anak', /\b(cerita anak|untuk anak|buat anak|anak-anak|anak kecil|balita|dongeng|fabel|pengantar tidur)\b/i], ['horor', /\b(horor|horror|seram|hantu|angker|mistis|menakutkan|mencekam)\b/i],
  ['lucu', /\b(lucu|komedi|kocak|konyol|humor|jenaka|ngakak|parodi|receh)\b/i], ['olahraga', /\b(olahraga|sepak ?bola|badminton|bulu tangkis|balapan|pertandingan)\b/i],
  ['misteri', /\b(misteri|detektif|teka-teki|penyelidikan|thriller|menegangkan)\b/i], ['aksi', /\b(aksi|laga|silat|petualangan|pahlawan|perang|penyelamatan|ninja|samurai)\b/i],
  ['romantis', /\b(romantis|romansa|cinta|asmara|pasangan)\b/i], ['inspiratif', /\b(inspirasi|inspiratif|motivasi|haru|mengharukan|sedih|keluarga|perjuangan|drama)\b/i], ['fakta', /\b(fakta|ilmiah|sains|sejarah|dokumenter)\b/i],
];
export const rasaJenis = (p) => (p?.jenis !== JENIS_SENDIRI ? p?.jenis : RASA.find(([, r]) => r.test(jenisTeks(p)))?.[0] || '');
