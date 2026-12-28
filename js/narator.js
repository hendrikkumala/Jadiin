// Narator: suara AI dari provider pilihan pengguna, rekaman sendiri, atau file.
import { tim } from './simpan.js';
import { PROV, kepala, gagal, daftar, tersambung, uang } from './provider.js';
import { masalah, dariB64, keB64, jeda } from './pelukis.js';
import { ambilFoto } from './foto.js';

export const mesin = () => tim().pilih.narator;
export const otomatis = () => mesin().prov !== 'jadiin' && tersambung(mesin().prov);
export const hargaCerita = () => (otomatis() && mesin().biaya ? `±${uang(mesin().biaya)}` : '');
const kode = () => `${mesin().prov}/${mesin().id}`;

// ---------- Pilihan suara ----------
const WANITA = ['Leda', 'Aoede', 'Kore', 'Zephyr', 'Callirrhoe', 'Autonoe', 'Despina', 'Erinome', 'Laomedeia', 'Achernar', 'Gacrux', 'Pulcherrima', 'Vindemiatrix', 'Sulafat'];
const PRIA = ['Puck', 'Charon', 'Fenrir', 'Orus', 'Enceladus', 'Iapetus', 'Umbriel', 'Algieba', 'Algenib', 'Rasalgethi', 'Alnilam', 'Schedar', 'Achird', 'Zubenelgenubi', 'Sadachbia', 'Sadaltager'];
const GOOGLE = [...WANITA, ...PRIA], OPENAI = ['nova', 'shimmer', 'alloy', 'echo', 'fable', 'onyx'];
const label = (v) => v.replace(/^id-ID-([^:]+).*/, '$1 (Indonesia)') + (WANITA.includes(v) ? ' (perempuan)' : PRIA.includes(v) ? ' (laki-laki)' : '');
async function sifat() {
  const m = mesin();
  if (m.prov === 'google') return { suara: GOOGLE, arahan: true };
  if (m.prov === 'openai') return { suara: OPENAI, arahan: /gpt/.test(m.id), format: 'mp3' };
  const s = (await daftar(m.prov, 'narator')).find((x) => x.id === m.id);
  if (!s) throw gagal('model', `${m.nama} sudah tidak ada di ${PROV[m.prov].nama}. Pilih model lain.`);
  return { ...s, suara: (s.suara || []).includes('Leda') ? GOOGLE.filter((x) => s.suara.includes(x)) : s.suara || [], format: s.format || 'mp3' };
}
// Suara satu proyek harus tetap: { model, suara, acuan: { id, teks } }. Ganti model = suaranya dipilih lagi.
export function suaraProyek(p) { if (p.narator?.model !== kode()) p.narator = { model: kode() }; return p.narator; }
export async function pilihanSuara(p) {
  if (!otomatis()) return null;
  const s = await sifat(), n = suaraProyek(p), l = s.suara;
  const baku = l.find((x) => ['Leda', 'nova', 'sarah'].includes(x) || /Harper/.test(x)) || l[0];
  if (l.length && !l.includes(n.suara)) n.suara = baku;
  return { daftar: l.map((v) => [v, label(v)]), kini: n.suara, acuan: !!s.acuan };
}

// ---------- Kirim ----------
const ARAH = { anak: 'hangat, lembut, dan ceria untuk anak kecil', lucu: 'jenaka dan bersemangat', inspiratif: 'hangat dan menyentuh', fakta: 'antusias dan penasaran', misteri: 'pelan, tenang, dan bikin penasaran', olahraga: 'heboh seperti komentator pertandingan' };
const arahan = (p) => `Pendongeng Indonesia, pelafalan bahasa Indonesia baku yang jelas. Nada bercerita: ${ARAH[p.jenis] || ARAH.anak}. Tempo hidup, tidak datar, tidak terburu-buru.`;
function jadiWav(pcm, hz, kanal = 1) {
  const h = new DataView(new ArrayBuffer(44)), t = (i, s) => [...s].forEach((c, k) => h.setUint8(i + k, c.charCodeAt(0)));
  t(0, 'RIFF'); h.setUint32(4, 36 + pcm.size, true); t(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, kanal, true); h.setUint32(24, hz, true); h.setUint32(28, hz * kanal * 2, true); h.setUint16(32, kanal * 2, true); h.setUint16(34, 16, true); t(36, 'data'); h.setUint32(40, pcm.size, true);
  return new Blob([h, pcm], { type: 'audio/wav' });
}
const rapi = (blob, jenis) => { const hz = /(?:pcm|L16)/i.test(jenis) ? Number(/rate=(\d+)/.exec(jenis)?.[1]) || 24000 : 0; return hz ? jadiWav(blob, hz, Number(/channels=(\d)/.exec(jenis)?.[1]) || 1) : new Blob([blob], { type: jenis.split(';')[0] || 'audio/mpeg' }); };

async function minta(p, teks, s, n) {
  const m = mesin(), J = { ...kepala(m.prov), 'Content-Type': 'application/json' };
  if (m.prov === 'google') return [`https://generativelanguage.googleapis.com/v1beta/models/${m.id}:generateContent`, J, { contents: [{ role: 'user', parts: [{ text: `${arahan(p)}\nBacakan persis teks ini:\n${teks}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: n.suara } } } } }];
  const isi = { model: m.id, input: teks, response_format: s.format, ...(n.suara && { voice: n.suara }), ...(s.arahan && { instructions: arahan(p) }) };
  if (m.prov !== 'openrouter') return [`${m.prov === 'openai' ? 'https://api.openai.com' : 'https://gen.pollinations.ai'}/v1/audio/speech`, J, isi];
  if (s.waktu) isi.timestamp_granularities = ['word'];
  // Mesin tanpa daftar suara memilih suara acak. Contohnya adalah rekaman AI pertama di proyek ini sendiri.
  const contoh = s.acuan && n.acuan && await ambilFoto(n.acuan.id).catch(() => null);
  if (contoh) isi.input_references = [{ type: 'input_audio', input_audio: { data: (await keB64(contoh)).split(',')[1], format: /wav/.test(contoh.type) ? 'wav' : 'mp3' } }, { type: 'text', text: n.acuan.teks }];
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
export async function suarakan(p, teks, { signal, kabar = () => {} }) {
  const m = mesin(), nama = PROV[m.prov].nama;
  if (!otomatis()) throw gagal('key', `${nama} belum tersambung. Sambungkan dulu di Tim & provider.`);
  const waktu = AbortSignal.timeout(90000), batas = AbortSignal.any ? AbortSignal.any([signal, waktu]) : signal;
  try {
    const s = await sifat();
    await pilihanSuara(p);
    const [url, headers, isi] = await minta(p, teks, s, suaraProyek(p));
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
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw gagal('mik', 'Browser ini tidak bisa merekam. Masukkan file suara saja.');
  let arus;
  try { arus = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { throw gagal('mik', 'Mikrofon belum diizinkan. Izinkan di pengaturan browser, lalu coba lagi.'); }
  const r = new MediaRecorder(arus), isi = [];
  r.ondataavailable = (e) => { if (e.data.size) isi.push(e.data); };
  alat = { r, arus, hasil: new Promise((ok) => { r.onstop = () => ok(new Blob(isi, { type: r.mimeType || 'audio/webm' })); }) };
  r.start();
}
export async function selesaiRekam() { if (!alat) return null; const { r, arus, hasil } = alat; alat = null; if (r.state !== 'inactive') r.stop(); const b = await hasil; arus.getTracks().forEach((t) => t.stop()); return b; }
