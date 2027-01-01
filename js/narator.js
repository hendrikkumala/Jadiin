// Narator dan suara tokoh: suara AI dari provider pilihan pengguna, rekaman sendiri, atau file.
// Kartu suara: p.narator dan p.suara[<nama kecil>] = { arah: seperti apa suaranya, suara: nama suara di provider, acuan: { id, teks } contoh yang disetujui, ok }.
// Satu proyek = satu model suara (p.narator.model, .m). Begitu dipakai, modelnya terkunci: mengganti Narator di Tim tidak mengubah proyek ini sampai pengguna setuju.
import { tim } from './simpan.js';
import { PROV, kepala, gagal, daftar, tersambung, uang } from './provider.js';
import { masalah, dariB64, keB64, jeda } from './pelukis.js';
import { diApk } from './perangkat.js';
import { ambilFoto } from './foto.js';
import { aksi } from './zaman.js';
import { JENIS_SENDIRI, jenisTeks, rasaJenis } from './jeniscerita.js';

export const mesin = () => tim().pilih.narator;
const kode = (m = mesin()) => `${m.prov}/${m.id}`;
const urai = (k) => { const i = k.indexOf('/'), id = k.slice(i + 1); return { prov: k.slice(0, i), id, nama: id.split('/').pop(), kat: /:free$/.test(id) ? 0 : 2 }; };
const terkunci = (p) => { const n = p?.narator; return !!n?.model && PROV[urai(n.model).prov] && (n.tetap || !!n.acuan || Object.values(p.suara || {}).some((k) => k.acuan) || !!n.suara && p.episode.some((e) => e.cerita?.adegan.some((a) => a.suara))); };
export const mesinProyek = (p) => (!terkunci(p) ? mesin() : p.narator.m || (kode() === p.narator.model ? mesin() : urai(p.narator.model)));
export const rekamSendiri = () => mesin().prov === 'jadiin';
export const otomatis = (p) => !rekamSendiri() && tersambung(mesinProyek(p).prov);
export const bedaMesin = (p) => !rekamSendiri() && terkunci(p) && kode() !== p.narator.model;
export const hargaCerita = (p) => (otomatis(p) && mesinProyek(p).biaya ? `±${uang(mesinProyek(p).biaya)}` : '');

// ---------- Pilihan suara ----------
const WANITA = ['Leda', 'Aoede', 'Kore', 'Zephyr', 'Callirrhoe', 'Autonoe', 'Despina', 'Erinome', 'Laomedeia', 'Achernar', 'Gacrux', 'Pulcherrima', 'Vindemiatrix', 'Sulafat'];
const PRIA = ['Puck', 'Charon', 'Fenrir', 'Orus', 'Enceladus', 'Iapetus', 'Umbriel', 'Algieba', 'Algenib', 'Rasalgethi', 'Alnilam', 'Schedar', 'Achird', 'Zubenelgenubi', 'Sadachbia', 'Sadaltager'];
const GOOGLE = [...WANITA, ...PRIA], OPENAI = ['nova', 'shimmer', 'alloy', 'echo', 'fable', 'onyx'];
const label = (v) => v.replace(/^id-ID-([^:]+).*/, '$1 (Indonesia)') + (WANITA.includes(v) ? ' (perempuan)' : PRIA.includes(v) ? ' (laki-laki)' : '');
async function sifat(m) {
  if (m.prov === 'google') return { suara: GOOGLE, arahan: true };
  if (m.prov === 'openai') return { suara: OPENAI, arahan: /gpt/.test(m.id), format: 'mp3' };
  const s = (await daftar(m.prov, 'narator')).find((x) => x.id === m.id);
  if (!s) throw gagal('model', `${m.nama} sudah tidak ada di ${PROV[m.prov].nama}. Pilih model lain di Tim & provider, lalu setujui suara barunya.`);
  return { ...s, suara: (s.suara || []).includes('Leda') ? GOOGLE.filter((x) => s.suara.includes(x)) : s.suara || [], format: s.format || 'mp3' };
}
export function suaraProyek(p) {
  if (!terkunci(p) && p.narator?.model !== kode()) { p.narator = { model: kode(), ...(p.narator?.arah && { arah: p.narator.arah }) }; Object.values(p.suara || {}).forEach((k) => { delete k.suara; }); }
  p.narator.m ||= { prov: mesinProyek(p).prov, id: mesinProyek(p).id, nama: mesinProyek(p).nama, kat: mesinProyek(p).kat, biaya: mesinProyek(p).biaya };
  return p.narator;
}
export function kartu(p, siapa = '') { return siapa ? ((p.suara ||= {})[siapa.toLowerCase()] ||= {}) : suaraProyek(p); }
export const disetujui = (p, siapa = '') => { const k = siapa ? p.suara?.[siapa.toLowerCase()] : p.narator; return !!k?.acuan && (k.ok ?? !siapa); };
// Suara bawaan: laki-laki atau perempuan sesuai keterangannya, dan belum dipakai tokoh lain.
const PEREMPUAN = /perempuan|wanita|nenek|ibu|mama|gadis|putri|kakak pr/i;
function pilihBaku(p, l, siapa, arah) {
  if (!siapa && /laki-laki/i.test(arah)) return l.find((x) => ['Charon', 'onyx', 'george'].includes(x) || /Grant/.test(x)) || l[0];
  if (!siapa) return l.find((x) => ['Leda', 'nova', 'sarah'].includes(x) || /Harper/.test(x)) || l[0];
  const pakai = new Set([p.narator?.suara, ...Object.values(p.suara || {}).map((k) => k.suara)]), cewek = PEREMPUAN.test(arah), cocok = l.filter((x) => (cewek ? WANITA : PRIA).includes(x) || (cewek ? ['nova', 'shimmer', 'sarah'] : ['echo', 'onyx', 'fable']).includes(x));
  return cocok.find((x) => !pakai.has(x)) || l.find((x) => !pakai.has(x)) || cocok[0] || l[0];
}
export async function pilihanSuara(p, siapa = '', arah = '') {
  if (!otomatis(p)) return null;
  suaraProyek(p);
  const s = await sifat(mesinProyek(p)), n = kartu(p, siapa), l = s.suara;
  if (l.length && !l.includes(n.suara)) n.suara = pilihBaku(p, l, siapa, n.arah || arah);
  return { daftar: l.map((v) => [v, label(v)]), kini: n.suara, acuan: !!s.acuan };
}

// ---------- Kirim ----------
const ARAH = { anak: 'hangat, lembut, dan ceria untuk anak kecil', lucu: 'jenaka dan bersemangat', inspiratif: 'hangat dan menyentuh', fakta: 'antusias dan penasaran', misteri: 'pelan, tenang, dan bikin penasaran', olahraga: 'heboh seperti komentator pertandingan', romantis: 'lembut, dekat, dan penuh perasaan', aksi: 'tegas, cepat, dan menegangkan', horor: 'pelan, berbisik rendah, dan mencekam' };
// Tokoh yang sudah punya contoh. Contoh saja tidak cukup: di tes kami nada Nenek 178 Hz naik jadi 222-271, dengan perintah ini 193-232.
const arahanTetap = (n) => `Keep exactly the same voice, pitch and age as the reference speaker${n.arah ? `: ${n.arah.replace(/[.\s]+$/, '')}` : ''}. Natural, expressive storytelling.`;
const ARAH_AKSI = 'seperti pemeran utama film yang mengenang cintanya, dekat, dalam, dan penuh perasaan';
const ARAH_IKLAN = { segar: 'muda, segar, penuh semangat, dan tersenyum', lezat: 'hangat, menggoda, dan tersenyum', mewah: 'rendah, tenang, dan percaya diri', alami: 'lembut, jujur, dan tenang', bebas: 'yakin dan berkarakter, pas dengan kalimatnya' };
const arahan = (p, n, siapa, rasa) => (siapa ? `${n.arah || 'suara alami'}. Bicara alami dan ekspresif seperti tokoh cerita, pelafalan bahasa Indonesia jelas.`
  : p.templat === 'iklan' ? `Pengisi suara iklan TV Indonesia, pelafalan bahasa Indonesia baku yang jelas. ${n.arah ? `Suaranya: ${n.arah}. ` : ''}Nadanya ${ARAH_IKLAN[p.episode.findLast((e) => e.iklan)?.iklan.suasana] || ARAH_IKLAN.segar}. Ringkas dan berirama, tekan kata yang penting, seperti iklan sungguhan dan bukan orang membaca.`
  : p.templat === 'ulasan' ? `Pembuat konten Indonesia yang mengulas sesuatu dengan jujur, pelafalan bahasa Indonesia yang jelas. ${n.arah ? `Suaranya: ${n.arah}. ` : ''}Seperti bercerita ke teman dekat: akrab, yakin, dan bersemangat, tidak seperti membaca berita atau iklan.`
  : `Pendongeng Indonesia, pelafalan bahasa Indonesia baku yang jelas. ${n.arah ? `Suaranya: ${n.arah}. ` : ''}Nada bercerita: ${p.episode?.some(aksi) ? ARAH_AKSI : p.jenis === JENIS_SENDIRI ? `${ARAH[rasaJenis(p)] || 'hangat dan hidup'}${jenisTeks(p) ? `, cocok untuk cerita ${jenisTeks(p)}` : ''}` : ARAH[p.jenis] || ARAH.anak}. Tempo hidup, tidak datar, tidak terburu-buru.${rasa ? ` Bagian ini dibaca: ${rasa}.` : ''}`);
// Kalimat contoh yang sama untuk semua tokoh, supaya suaranya mudah dibandingkan dan cukup panjang untuk ditiru.
export const kalimatContoh = (siapa) => (siapa ? `Halo, namaku ${siapa}. Hari ini aku punya cerita yang seru sekali. Ayo, dengarkan sampai selesai, ya!` : 'Halo! Aku akan bercerita untukmu. Pagi itu langit cerah sekali, dan semua orang sedang bersiap-siap.');
export function jadiWav(pcm, hz, kanal = 1) {
  const h = new DataView(new ArrayBuffer(44)), t = (i, s) => [...s].forEach((c, k) => h.setUint8(i + k, c.charCodeAt(0)));
  t(0, 'RIFF'); h.setUint32(4, 36 + pcm.size, true); t(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, kanal, true); h.setUint32(24, hz, true); h.setUint32(28, hz * kanal * 2, true); h.setUint16(32, kanal * 2, true); h.setUint16(34, 16, true); t(36, 'data'); h.setUint32(40, pcm.size, true);
  return new Blob([h, pcm], { type: 'audio/wav' });
}
const rapi = (blob, jenis) => { const hz = /(?:pcm|L16)/i.test(jenis) ? Number(/rate=(\d+)/.exec(jenis)?.[1]) || 24000 : 0; return hz ? jadiWav(blob, hz, Number(/channels=(\d)/.exec(jenis)?.[1]) || 1) : new Blob([blob], { type: jenis.split(';')[0] || 'audio/mpeg' }); };

async function minta(p, teks, s, n, siapa, contoh, rasa) {
  const m = mesinProyek(p), J = { ...kepala(m.prov), 'Content-Type': 'application/json' };
  if (m.prov === 'google') return [`https://generativelanguage.googleapis.com/v1beta/models/${m.id}:generateContent`, J, { contents: [{ role: 'user', parts: [{ text: `${arahan(p, n, siapa, rasa)}\nBacakan persis teks ini:\n${teks}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: n.suara } } } } }];
  const isi = { model: m.id, input: teks, response_format: s.format, ...(n.suara && { voice: n.suara }), ...(s.arahan && { instructions: siapa && s.acuan && !contoh ? arahanTetap(n) : arahan(p, n, siapa, rasa) }) };
  if (m.prov !== 'openrouter') return [`${m.prov === 'openai' ? 'https://api.openai.com' : 'https://gen.pollinations.ai'}/v1/audio/speech`, J, isi];
  if (s.waktu) isi.timestamp_granularities = ['word'];
  // Mesin tanpa daftar suara memilih suara sendiri tiap kali. Contoh yang disetujui dikirim supaya suaranya sama.
  const acuan = !contoh && s.acuan && n.acuan && await ambilFoto(n.acuan.id).catch(() => null);
  if (!contoh && s.acuan && n.acuan && !acuan) throw gagal('simpan', `Contoh suara ${siapa || 'narator'} hilang dari perangkat ini. Buat contoh baru di tahap Karakter.`);
  if (acuan) isi.input_references = [{ type: 'input_audio', input_audio: { data: (await keB64(acuan)).split(',')[1], format: /wav/.test(acuan.type) ? 'wav' : 'mp3' } }, { type: 'text', text: n.acuan.teks }];
  return ['https://openrouter.ai/api/v1/audio/speech', J, isi];
}
async function biayaAsli(id, signal) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(`https://openrouter.ai/api/v1/generation?id=${encodeURIComponent(id)}`, { headers: kepala('openrouter'), signal: AbortSignal.timeout(6000) }), d = r.ok && (await r.json()).data; if (d) return Number(d.total_cost) || 0; } catch {}
    await jeda(900, signal);
  }
  return null;
}
// Hasil: { blob, kata: [[kata, dari, sampai]] | null, biaya }. biaya null = tidak diberi tahu.
// siapa = nama tokoh, '' narator. contoh = sedang membuat contoh suaranya, jadi belum ada yang ditiru.
export async function suarakan(p, teks, { signal, kabar = () => {}, siapa = '', contoh = false, rasa = '' }) {
  const m = mesinProyek(p), nama = PROV[m.prov].nama;
  if (!otomatis(p)) throw gagal('key', `${nama} belum tersambung. Sambungkan dulu di Tim & provider.`);
  const waktu = AbortSignal.timeout(90000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  try {
    if (siapa && !contoh && !disetujui(p, siapa)) throw gagal('suara', `Suara ${siapa} belum disetujui. Dengarkan dan setujui dulu di tahap Karakter.`);
    const s = await sifat(m);
    await pilihanSuara(p, siapa);
    const [url, headers, isi] = await minta(p, teks, s, kartu(p, siapa), siapa, contoh, rasa);
    for (let i = 0; ; i++) {
      const res = await fetch(url, { method: 'POST', signal: batas, headers, body: JSON.stringify(isi) });
      if (!res.ok) {
        const info = (await res.text()).slice(0, 2000);
        if (res.status !== 429 || /per-day/i.test(info) || i >= 2) throw /per-day/i.test(info) ? gagal('jatah', `Jatah gratis harian ${nama} sudah habis. Lanjutkan besok, atau pilih model lain.`) : masalah(m.prov, res.status, info, 'suara');
        kabar(`${nama} sedang penuh. Mencoba lagi sebentar`);
        await jeda([4000, 10000][i], signal);
        if (signal.aborted) throw 0;
        continue;
      }
      const jenis = res.headers.get('content-type') || '';
      let blob, kata = null, tipe = jenis;
      if (/json/.test(jenis)) {
        const d = await res.json(), g = d.candidates?.[0]?.content?.parts?.find((x) => x.inlineData)?.inlineData, b = g?.data || d.audio;
        if (!b) throw gagal('rusak', `${nama} tidak mengirim suara. Coba lagi, atau pilih model lain.`);
        blob = dariB64(b); tipe = g?.mimeType || d.media_type || 'audio/mpeg';
        kata = Array.isArray(d.words) && d.words.length ? d.words.filter((w) => w.end >= w.start).map((w) => [String(w.text), Number(w.start), Number(w.end)]) : null;
      } else blob = await res.blob();
      if (blob.size < 500) throw gagal('rusak', `${nama} mengirim suara kosong. Coba lagi, atau pilih model lain.`);
      const id = m.prov === 'openrouter' && m.kat === 2 && res.headers.get('x-generation-id');
      return { blob: rapi(blob, tipe), kata, biaya: id ? await biayaAsli(id, signal) : m.kat === 0 ? 0 : null };
    }
  } catch (e) {
    if (signal.aborted) throw gagal('stop', 'Dihentikan.');
    if (e?.kind) throw e;
    throw waktu.aborted ? gagal('lama', `${nama} terlalu lama membuat suara. Coba lagi, atau pilih model lain.`) : gagal('jaringan', `Tidak bisa menghubungi ${nama}. Cek internet, lalu coba lagi.`);
  }
}

// ---------- Rekam sendiri ----------
let alat = null;
export async function mulaiRekam() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw gagal('mik', 'Perangkat ini tidak bisa merekam. Masukkan file suara saja.');
  let arus;
  try { arus = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { throw gagal('mik', 'Mikrofon belum diizinkan. Izinkan di pengaturan ' + (diApk ? 'aplikasi Jadiin' : 'browser') + ', lalu coba lagi.'); }
  const r = new MediaRecorder(arus), isi = [];
  r.ondataavailable = (e) => { if (e.data.size) isi.push(e.data); };
  alat = { r, arus, hasil: new Promise((ok) => { r.onstop = () => ok(new Blob(isi, { type: r.mimeType || 'audio/webm' })); }) };
  r.start();
}
export async function selesaiRekam() { if (!alat) return null; const { r, arus, hasil } = alat; alat = null; if (r.state !== 'inactive') r.stop(); const b = await hasil; arus.getTracks().forEach((t) => t.stop()); return b; }
