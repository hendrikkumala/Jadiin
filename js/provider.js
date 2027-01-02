// Provider AI: cara menyambung, tes sambungan (tidak pernah membuat apa pun, jadi gratis), dan daftar model.
import { diApk, sesi, bukaBrowser } from './perangkat.js';
import { kunci } from './simpan.js';

export const TUGAS = {
  penulis: { nama: 'Penulis', ikon: 'naskah', siap: true },
  pemeriksa: { nama: 'Pemeriksa', ikon: 'lup', siap: true },
  pelukis: { nama: 'Pelukis', ikon: 'kamera', siap: true },
  video: { nama: 'Video', ikon: 'klaper', siap: true },
  narator: { nama: 'Narator', ikon: 'mik', siap: true },
  produser: { nama: 'Produser', ikon: 'megafon', siap: true }, // chat; bawaannya ikut Penulis
};
export const PROV = {
  jadiin: { nama: 'Jadiin', cara: 'bawaan', bisa: ['pemeriksa', 'pelukis', 'video', 'narator', 'produser'] },
  google: { nama: 'Google', cara: 'kunci', bisa: ['penulis', 'pemeriksa', 'pelukis', 'video', 'narator', 'produser'], ambil: 'https://aistudio.google.com/apikey', harga: 'https://ai.google.dev/gemini-api/docs/pricing' },
  openrouter: { nama: 'OpenRouter', cara: 'login', bisa: ['penulis', 'pemeriksa', 'pelukis', 'video', 'narator', 'produser'], ambil: 'https://openrouter.ai/settings/keys', harga: 'https://openrouter.ai/models' },
  pollinations: { nama: 'Pollinations', cara: 'login', bisa: ['penulis', 'pemeriksa', 'pelukis', 'video', 'narator', 'produser'], ambil: 'https://enter.pollinations.ai', harga: 'https://enter.pollinations.ai', awalan: 'sk_' },
  openai: { nama: 'OpenAI', cara: 'kunci', bisa: ['penulis', 'pemeriksa', 'pelukis', 'video', 'narator', 'produser'], ambil: 'https://platform.openai.com/api-keys', harga: 'https://openai.com/api/pricing/' },
  claude: { nama: 'Claude', cara: 'kunci', bisa: ['penulis', 'pemeriksa', 'produser'], ambil: 'https://platform.claude.com/settings/keys', harga: 'https://platform.claude.com/docs/en/about-claude/pricing' },
  fal: { nama: 'fal.ai', cara: 'kunci', bisa: ['pelukis', 'video'], ambil: 'https://fal.ai/dashboard/keys', harga: 'https://fal.ai/pricing', nanti: true },
  chatgpt: { nama: 'ChatGPT', cara: 'pc', bisa: ['penulis'] },
};
export const tersambung = (prov) => PROV[prov]?.cara === 'bawaan' || !!kunci.ambil(prov);
export const gagal = (kind, message) => Object.assign(new Error(message), { kind });

export function kepala(prov, key = kunci.ambil(prov)) {
  if (prov === 'google') return { 'x-goog-api-key': key };
  // Header terakhir: izin resmi Anthropic untuk memanggil dari browser dengan kunci milik pengguna sendiri.
  if (prov === 'claude') return { 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
  return { Authorization: `Bearer ${key}` };
}
async function ambilJson(url, prov, headers = {}) {
  let res;
  try { res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) }); } catch { throw gagal('jaringan', `Tidak bisa menghubungi ${PROV[prov].nama}. Cek internet, lalu coba lagi.`); }
  if ([400, 401, 403].includes(res.status)) throw gagal('key', `${PROV[prov].nama} menolak kuncinya. Periksa lagi, atau buat kunci baru.`);
  if (!res.ok) throw gagal('sibuk', `${PROV[prov].nama} sedang bermasalah (${res.status}). Coba lagi sebentar.`);
  return res.json();
}

// ---------- Tes sambungan ----------
const dolar = (n) => `$${Number(n).toLocaleString('id-ID', { maximumFractionDigits: 3 })}`;
export async function tes(prov) {
  if (prov === 'openrouter') {
    const d = (await ambilJson('https://openrouter.ai/api/v1/key', prov, kepala(prov))).data || {};
    return `Tersambung.${Number.isFinite(d.limit_remaining) ? ` Batas kunci ini tersisa ${dolar(d.limit_remaining)}.` : ''}`;
  }
  if (prov === 'pollinations') {
    const d = await ambilJson('https://gen.pollinations.ai/account/key', prov, kepala(prov));
    if (d.valid === false) throw gagal('key', 'Kunci Pollinations sudah tidak berlaku. Login lagi.');
    let saldo = '';
    try { const a = (await ambilJson('https://gen.pollinations.ai/account/balance', prov, kepala(prov))).accountBalance; if (a) saldo = ` Saldo gratis ${dolar(a.tier)}, saldo berbayar ${dolar(a.paid)}.`; } catch {}
    return `Tersambung.${saldo}${d.expiresAt ? ` Berlaku sampai ${new Date(d.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}.` : ''}`;
  }
  mentah.delete(prov); // daftar model berikutnya diambil ulang dengan kunci ini
  await sumber(prov);
  return 'Tersambung.';
}

// Saldo Pollinations. tampak: false = kuncinya tidak diizinkan melihat saldo. hanyaGratis = kunci yang tidak bisa memotong saldo berbayar.
export async function saldoPollinations() {
  const h = kepala('pollinations'), [k, s] = await Promise.all([ambilJson('https://gen.pollinations.ai/account/key', 'pollinations', h), ambilJson('https://gen.pollinations.ai/account/balance', 'pollinations', h)]), a = s.accountBalance;
  if (k.valid === false) throw gagal('key', 'Kunci Pollinations sudah tidak berlaku. Login lagi.');
  return { tampak: !!a, gratis: Number(a?.tier) || 0, bayar: Number(a?.paid) || 0, terkunci: a?.questPollenRestricted === true, hanyaGratis: k.questPollenOnly === true };
}
// Keadaan akun OpenRouter untuk Panduan. Yang tidak dikirim OpenRouter dibiarkan kosong.
export async function akun() {
  const j = (x) => ambilJson(`https://openrouter.ai/api/v1/${x}`, 'openrouter', kepala('openrouter')).then((d) => d.data || {});
  const [k, s] = await Promise.all([j('key'), j('credits').catch(() => ({}))]), g = k.free_model_daily_requests || {};
  return { saldo: Number.isFinite(s.total_credits) && Number.isFinite(s.total_usage) ? s.total_credits - s.total_usage : null, pakai: g.used, jatah: g.limit, tolak: k.data_policy?.free_model_training_disabled === true };
}

// ---------- Login (OAuth PKCE): provider mengirim kode sekali pakai, ditukar jadi kunci di browser ini ----------
const LOGIN = 'jadiin.login';
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const acak = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const alamatPulang = () => (diApk ? 'https://hendrikkumala.github.io/Jadiin/masuk-app.html' : location.origin + location.pathname);
export async function login(prov) {
  const verifier = acak(), state = acak();
  const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  sesi.setItem(LOGIN, JSON.stringify({ prov, verifier, state, balik: location.hash }));
  const q = { code_challenge: challenge, code_challenge_method: 'S256' };
  const url = prov === 'openrouter'
    ? `https://openrouter.ai/auth?${new URLSearchParams({ callback_url: alamatPulang(), ...q })}`
    : `https://enter.pollinations.ai/authorize?${new URLSearchParams({ response_type: 'code', redirect_uri: alamatPulang(), state, ...q, scope: 'usage', models: 'text,image,video,audio', expiry: '30' })}`;
  if (diApk) await bukaBrowser(url); else location.assign(url); // Google menolak login di dalam aplikasi, jadi dibuka di browser HP
}
// Dipanggil sekali saat halaman dibuka. null = tidak sedang kembali dari login.
export async function selesaiLogin() {
  const q = new URLSearchParams(location.search), code = q.get('code');
  if (!code && !q.has('error')) return null;
  history.replaceState(null, '', location.pathname + (location.hash || '#/tim'));
  let s = null;
  try { s = JSON.parse(sesi.getItem(LOGIN)); sesi.removeItem(LOGIN); } catch {}
  if (!s) throw gagal('login', 'Login belum selesai. Ulangi dari halaman ini.');
  if (/^#\/(panduan|sambung)/.test(s.balik)) history.replaceState(null, '', location.pathname + s.balik); // login dimulai dari Panduan atau pilihan paket: kembali ke sana
  const nama = PROV[s.prov].nama;
  if (!code) throw gagal('login', `Login ${nama} dibatalkan.`);
  // OpenRouter tidak mengirim state; di sana verifier yang menjaga kode dari orang lain.
  if (s.prov === 'pollinations' && q.get('state') !== s.state) throw gagal('login', `Login ${nama} tidak cocok dengan permintaan tadi. Ulangi login.`);
  let data = null;
  try {
    const res = s.prov === 'openrouter'
      ? await fetch('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, code_verifier: s.verifier, code_challenge_method: 'S256' }) })
      : await fetch('https://enter.pollinations.ai/api/oauth/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: alamatPulang(), code_verifier: s.verifier }) });
    if (res.ok) data = await res.json();
  } catch {}
  const key = data?.key || data?.access_token;
  if (!key) throw gagal('login', `${nama} belum memberi kunci. Ulangi login, atau isi kuncinya langsung.`);
  if (!kunci.isi(s.prov, key)) throw gagal('login', 'Browser menolak menyimpan kunci. Matikan mode penyamaran, lalu login lagi.');
  return s.prov;
}

// ---------- Daftar model ----------
// Hasil: { id, nama, ket, harga, kat, saran, tanda, biaya, maks, r1k }. maks = jumlah gambar contoh. kat: 0 gratis, 1 saldo gratis, 2 berbayar.
export const KATEGORI = [['Gratis', 'Harganya nol. Jumlah pemakaiannya bisa dibatasi provider.'], ['Saldo gratis', 'Dipotong dari saldo gratis akunmu.'], ['Berbayar', 'Perlu isi saldo di provider.']];
const CEK = 'cek harga';
export const uang = (n) => `$${n.toLocaleString('id-ID', { maximumSignificantDigits: 2 })}`;
// Satu cerita: kira-kira 4 ribu token dibaca, 6 ribu ditulis (termasuk sekali perbaikan).
// Pemeriksa: naskah sekali atau dua kali, lalu tujuh gambar.
// Perkiraan kata yang dibaca dan ditulis. Satu pertanyaan ke Produser membawa panduan app dan data proyek, jadi yang dibaca jauh lebih banyak.
const PANJANG = { penulis: [4000, 6000], pemeriksa: [14000, 9000], produser: [10000, 300] };
const perCerita = (masuk, keluar, tugas) => { const [a, b] = PANJANG[tugas], n = Number(masuk || 0) * a + Number(keluar || 0) * b; return n > 0 ? { biaya: n, harga: `±${uang(n)} / ${tugas === 'produser' ? 'tanya' : 'cerita'}` } : { harga: CEK }; };
const mentah = new Map();
function sumber(prov, bagian = '') {
  const id = prov + bagian;
  if (!mentah.has(id)) {
    const url = { google: 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', openai: 'https://api.openai.com/v1/models', claude: 'https://api.anthropic.com/v1/models?limit=100',
      openrouter: `https://openrouter.ai/api/v1${bagian[0] === '?' ? `/models${bagian}` : `${bagian}/models`}`, pollinations: 'https://gen.pollinations.ai/models' }[prov];
    const umum = prov === 'openrouter' || prov === 'pollinations';
    const janji = ambilJson(url, prov, umum ? {} : kepala(prov)).then((d) => (Array.isArray(d) ? d : d.data || d.models || []));
    janji.catch(() => mentah.delete(id));
    mentah.set(id, janji);
  }
  return mentah.get(id);
}
export const lupakanDaftar = (prov) => { for (const k of mentah.keys()) if (k.startsWith(prov)) mentah.delete(k); };
export const daftarTerbuka = (prov) => prov === 'openrouter' || prov === 'pollinations'; // bisa dilihat sebelum login

const versi = (n) => parseFloat(n.match(/\d+(?:\.\d+)?/)?.[0] || 0);
const JADIIN = {
  pemeriksa: [['ikut', 'Ikut Penulis', 'Memakai model yang sama dengan Penulis. Untuk mengecek gambar, modelnya harus bisa melihat gambar', 'ikut Penulis']],
  produser: [['ikut', 'Ikut Penulis', 'Memakai model yang sama dengan Penulis, jadi biayanya juga mengikuti', 'ikut Penulis']],
  pelukis: [['sendiri', 'Gambar sendiri', 'Salin perintah ke ChatGPT atau Gemini, lalu masukkan hasilnya']],
  video: [['gerak', 'Gambar bergerak', 'Kamera mendekat, bergeser, dan berpindah halus']],
  narator: [['rekam', 'Suara sendiri', 'Rekam lewat mikrofon, atau masukkan file suara']],
};
// Hasil tes naskah kita sendiri, 28 Des 2026 (cerita anak, misteri, lucu).
// Hasil tes melihat gambar kita sendiri, 28 Des 2026: letak benda, tinggi tokoh, dan kesalahan yang disengaja.
const TANDA_LIHAT = { 'openai/gpt-6-luna': 'Paling teliti di tes Jadiin', 'anthropic/claude-haiku-5.5': 'Teliti di tes Jadiin' };
const TANDA = { 'deepseek/deepseek-v4.1-flash-1214': 'Kualitas terbaik di tes Jadiin', 'qwen/qwen4-35b-a3b': 'Paling hemat di tes Jadiin' };
// Hasil tes gambar kita sendiri, 28 Des 2026: dua tokoh harus tetap sama di dua adegan. Angka = biaya asli per gambar 1K.
export const MESIN_WAJAH = 'black-forest-labs/flux-3-1-image'; // tes wajah asli, 30 Des 2026: paling mirip dari tiga model, dan tetap mirip di 16 adegan
export const MESIN_PRODUK = 'openai/gpt-image-2.6-flare'; // tes foto produk asli, 31 Des 2026: satu-satunya dari empat model yang menyalin tulisan kecil di label dengan benar
const TES_GAMBAR = { 'black-forest-labs/flux-3-image-klein': [0.009, 'Paling hemat di tes Jadiin'], [MESIN_WAJAH]: [0.0225, 'Wajah asli paling mirip di tes Jadiin'], [MESIN_PRODUK]: [0.046, 'Label produk paling tepat di tes Jadiin'], 'microsoft/mai-image-2.7-flash': [0.016, 'Paling hidup di tes Jadiin'], 'bytedance-seed/seedream-5-0-flash': [0.018], 'google/gemini-3.1-flash-lite-image': [0.035] };
// Hasil tes suara kita sendiri, 28 Des 2026: kalimat Indonesia dinilai dua model pendengar.
export const SUARA_GRATIS = 'fish-audio/s3-pro:free';
const TES_SUARA = { [SUARA_GRATIS]: 'Suara gratis terbaik di tes Jadiin', 'google/gemini-3.8-flash-tts': 'Paling hidup di tes Jadiin', 'google/gemini-3.8-flash-lite-tts': 'Hidup dan hemat di tes Jadiin', 'microsoft/mai-voice-2.1': 'Lafal Indonesia rapi, gaya pembaca berita', 'heygen/heygen-voice-1-turbo:free': 'Enak didengar, tapi sebagian kata berlogat asing' };
// Tidak bisa bahasa Indonesia, atau berlogat berat di tes.
const BUKAN_INDONESIA = /deepgram|orpheus|csm-1b|kokoro|chatterbox|mai-voice-2(-flash)?$|eleven-(turbo|flash)-v2$|s2\.1-pro-free/;
// Pilihan Jadiin untuk tiap tugas, urut dari yang paling disarankan. Semuanya sudah kami tes sendiri. Naikkan versi kalau isinya berubah: tim Praktis ikut memakai yang baru.
export const SARAN = { versi: 2, model: { penulis: ['deepseek/deepseek-v4.1-flash-1214', 'qwen/qwen4-35b-a3b'], pemeriksa: ['openai/gpt-6-luna', 'anthropic/claude-haiku-5.5'], produser: ['deepseek/deepseek-v4.1-flash-1214', 'anthropic/claude-haiku-5.5'], pelukis: ['black-forest-labs/flux-3-image-klein', 'microsoft/mai-image-2.7-flash'], narator: [SUARA_GRATIS], video: ['tbc/mischief-2', 'heygen/heygen-video-1'] }, bibir: ['heygen/heygen-avatar-6-turbo', 'heygen/heygen-avatar-6'] };
// Hasil adu video kita sendiri, 28 Des 2026: adegan yang sama untuk semua model.
const TES_VIDEO = { 'tbc/mischief-2': 'Paling hidup dan paling hemat di tes Jadiin', 'heygen/heygen-video-1': 'Gerakannya bagus di tes Jadiin', 'google/veo-3.1-lite': 'Rapi, tapi gerakannya kecil di tes Jadiin', 'x-ai/grok-imagine-video-1.5-lite': 'Bentuk tokohnya sempat berubah di tes Jadiin', 'alibaba/wan-3.0': 'Pakaian tokohnya sempat berubah di tes Jadiin' };
// Video AI yang bisa kita pakai: mulai dari gambar kita, bentuk 9:16 dan 16:9, dan panjang 4–10 detik. Harga = per detik di 720p, tanpa suara kalau bisa.
const bisaVideo = (m) => (m.supported_frame_images || []).includes('first_frame') && ['9:16', '16:9'].every((r) => (m.supported_aspect_ratios || []).includes(r)) && (m.supported_durations || []).some((d) => d >= 4 && d <= 10);
function perDetik(h = {}) {
  const l = Object.entries(h).filter(([k]) => /^(duration_seconds|cents_per_(video_output_second|second_output))/.test(k)).map(([k, v]) => [k, Number(v) * (k.startsWith('cents') ? 0.01 : 1)]).filter(([, v]) => v > 0);
  const hd = l.filter(([k]) => /7(20|68)p/.test(k)), pilih = (hd.length ? hd : l).map(([, v]) => v);
  return pilih.length ? { biaya: Math.min(...pilih), ...(l.some(([k]) => /without_audio/.test(k)) && { bunyiMahal: true }), harga: `${uang(Math.min(...pilih))} / detik` } : { harga: CEK };
}
const BIBIR_RINGAN = 'heygen/heygen-video-1';
// Model yang menggerakkan bibir mengikuti suara kita. Ia tidak menerima perintah durasi, jadi tidak ada di daftar pilihan Video.
// ringan: HeyGen Video. Avatar 6 Turbo tidak menerima batas durasi, jadi OpenRouter menahan saldo sebesar biaya terpanjangnya, dan akun bersaldo sekitar $5 ditolak
// walaupun videonya cuma $0,2. HeyGen Video punya durasi pasti, jadi yang ditahan kecil. Harganya per detik dengan suara contoh; gambarnya tidak ditagih (tes 31 Des 2026).
export async function mesinBibir(ringan = false) {
  const l = await sumber('openrouter', '/videos');
  if (ringan) {
    const m = l.find((x) => x.id === BIBIR_RINGAN), h = m?.pricing_skus || {}, biaya = Number(h.reference_duration_seconds_768p);
    return biaya > 0 && m.supported_durations?.length ? { id: m.id, nama: 'HeyGen Video', biaya, detik: [...m.supported_durations].sort((a, b) => a - b), res: '768p', harga: `±${uang(biaya)} / detik` } : null;
  }
  const m = SARAN.bibir.map((id) => l.find((x) => x.id === id)).find(Boolean), biaya = Number(m?.pricing_skus?.duration_seconds_1080p);
  return m && biaya > 0 ? { id: m.id, nama: m.name, biaya } : null;
}
const perGambar = (n) => ({ biaya: n, harga: `±${uang(n)} / gambar` });
const hargaOR = new Map();
// Harga satu gambar dari daftar resmi OpenRouter. null = dihitung per token, jadi tidak bisa dipastikan.
export function hargaGambar(id) {
  if (TES_GAMBAR[id]) return Promise.resolve(TES_GAMBAR[id][0]);
  if (!hargaOR.has(id)) {
    const janji = ambilJson(`https://openrouter.ai/api/v1/images/models/${id}/endpoints`, 'openrouter').then((d) => {
      const satu = (d.endpoints || d.data?.endpoints || []).map((e) => {
        const h = e.pricing || [], keluar = h.filter((x) => x.billable === 'output_image' && (!x.variant || /^1k$/i.test(x.variant)));
        if (!keluar.length || h.some((x) => x.unit === 'token')) return null;
        return [...keluar, ...h.filter((x) => x.billable === 'input_image')].reduce((n, x) => n + Number(x.cost_usd || 0), 0);
      });
      return satu.length && satu.every((x) => x > 0) ? Math.max(...satu) : null;
    });
    janji.catch(() => hargaOR.delete(id));
    hargaOR.set(id, janji);
  }
  return hargaOR.get(id).catch(() => null);
}
// Melengkapi harga model yang tampil di layar, beberapa sekaligus.
export async function lengkapiHarga(l, tiap) {
  const antre = l.filter((m) => m.harga === CEK);
  await Promise.all(Array.from({ length: 5 }, async () => { for (let m; (m = antre.shift());) { const n = await hargaGambar(m.id); if (n) { Object.assign(m, perGambar(n)); tiap(m); } } }));
}
const BACA = {
  google(raw, tugas) {
    if (tugas === 'pemeriksa' || tugas === 'produser') tugas = 'penulis';
    const n = raw.map((m) => ({ id: m.name.replace(/^models\//, ''), nama: m.displayName, cara: m.supportedGenerationMethods || [] }));
    if (tugas === 'penulis') {
      const l = n.filter((m) => m.cara.includes('generateContent') && /^gemini-/.test(m.id) && !/image|tts|audio|live|embed|robot|computer|preview|exp|latest|custom|omni|-\d{3,}$/.test(m.id)).sort((a, b) => versi(b.id) - versi(a.id));
      return [{ id: 'auto', nama: 'Gemini Flash otomatis', ket: 'Memakai Flash terbaru, pindah ke Flash lain kalau jatahnya habis', harga: 'tergantung akun', kat: 0, saran: true },
        ...l.map((m) => ({ ...m, ...(/flash/.test(m.id) ? { harga: 'tergantung akun', kat: 0 } : { harga: CEK, kat: 2 }) }))];
    }
    const re = { pelukis: /image/, video: /veo|video/, narator: /tts/ }[tugas];
    return n.filter((m) => re.test(m.id) && (tugas !== 'pelukis' || /^gemini/.test(m.id))).map((m) => ({ ...m, harga: CEK, kat: 2 }));
  },
  openrouter(semua, tugas) {
    const periksa = tugas === 'pemeriksa', chat = tugas === 'produser', tanda = periksa ? TANDA_LIHAT : chat ? {} : TANDA;
    if (tugas === 'narator') {
      const urut = Object.keys(TES_SUARA), ke = (m) => (urut.indexOf(m.id) + 1 || 99);
      return semua.filter((m) => !BUKAN_INDONESIA.test(m.id)).map((m) => {
        const o = (m.output_modalities || []).find((x) => x.type === 'speech') || {}, s = o.supported_parameters || {}, a = Number(m.pricing?.prompt), b = Number(m.pricing?.completion);
        if (o.languages && !o.languages.some((x) => /^id/i.test(x))) return null;
        const suara = s.voice?.values || [], lokal = suara.filter((x) => /^id-ID/.test(x));
        // Satu cerita 45 detik: ±600 huruf, atau ±1.200 token suara di Google.
        const biaya = a >= 0 && b === 0 ? a * 600 : /^google\//.test(m.id) ? b * 1200 : NaN, format = s.response_format?.values || ['pcm'];
        return { id: m.id, nama: m.name, tanda: TES_SUARA[m.id], saran: m.id === SUARA_GRATIS, kat: a === 0 && b === 0 ? 0 : 2, ...(biaya === 0 ? { harga: '$0' } : biaya > 0 ? { biaya, harga: `±${uang(biaya)} / cerita` } : { harga: CEK }),
          suara: lokal.length ? lokal : suara, waktu: !!s.timestamp_granularities, arahan: !!s.instructions, format: ['mp3', 'wav', 'pcm'].find((x) => format.includes(x)), acuan: !suara.length && (m.input_modalities || []).some((x) => x.type === 'audio') };
      }).filter(Boolean).sort((a, b) => ke(a) - ke(b));
    }
    const raw = semua.filter((m) => !/:batch$|\(batch\)/i.test(`${m.id} ${m.name}`)); // batch = antrean berjam-jam, bukan untuk dipakai langsung
    if (tugas === 'pelukis') {
      // Harus menerima gambar contoh, bentuk tegak, dan bentuk mendatar, supaya tokohnya tetap sama.
      const urut = Object.keys(TES_GAMBAR), ke = (m) => (urut.indexOf(m.id) + 1 || 99);
      return raw.filter((m) => { const i = m.architecture?.input_modalities || [], a = m.supported_parameters?.aspect_ratio?.values; return i.includes('image') && i.includes('text') && (!a || ['9:16', '16:9', '1:1'].every((r) => a.includes(r))) && !/vector/.test(m.id); })
        .map((m) => ({ id: m.id, nama: m.name, tanda: TES_GAMBAR[m.id]?.[1], maks: m.supported_parameters?.input_references?.max || 1, r1k: (m.supported_parameters?.resolution?.values || []).includes('1K'), ...(TES_GAMBAR[m.id] ? perGambar(TES_GAMBAR[m.id][0]) : { harga: CEK }), kat: 2 }))
        .sort((a, b) => ke(a) - ke(b));
    }
    if (tugas === 'video') return raw.filter(bisaVideo).map((m) => ({ id: m.id, nama: m.name.replace(/^[^:]+:\s*/, '').replace(/^./, (x) => x.toUpperCase()), tanda: TES_VIDEO[m.id], ...perDetik(m.pricing_skus), kat: 2, detik: m.supported_durations.filter((d) => d >= 4).sort((a, b) => a - b), res: ['720p', '768p', '1080p', '480p'].find((x) => (m.supported_resolutions || []).includes(x)), bisu: !!m.generate_audio, sekali: Number(m.pricing_skus?.cents_per_image_input || 0) / 100 })).sort((a, b) => (a.biaya ?? 9e9) - (b.biaya ?? 9e9));
    const l = raw.filter((m) => (m.supported_parameters || []).includes('structured_outputs') && (m.architecture?.output_modalities || ['text']).includes('text') && (!periksa || (m.architecture?.input_modalities || []).includes('image')) && (!chat || (m.context_length || 1e6) >= 32000)).map((m) => {
      const a = Number(m.pricing?.prompt), b = Number(m.pricing?.completion);
      return { id: m.id, nama: m.name, tanda: tanda[m.id], pikir: m.supported_parameters.includes('reasoning'), lihat: (m.architecture?.input_modalities || []).includes('image'), ...(a === 0 && b === 0 ? { harga: '$0', kat: 0 } : { ...(a >= 0 && b >= 0 ? perCerita(a, b, tugas) : { harga: CEK }), kat: 2 }) };
    });
    const s = l.find((m) => m.kat === 0 && /nemotron|gpt-oss|qwen|deepseek|gemma/.test(m.id)) || l.find((m) => m.kat === 0);
    if (s) s.gratisan = true; // yang dipakai paket Gratis
    return l.sort((a, b) => !!b.tanda - !!a.tanda || !!b.gratisan - !!a.gratisan);
  },
  pollinations(raw, tugas) {
    const periksa = tugas === 'pemeriksa', peran = tugas;
    if (periksa || tugas === 'produser') tugas = 'penulis';
    const jenis = { penulis: 'text', pelukis: 'image', video: 'video', narator: 'audio' }[tugas];
    const l = raw.filter((m) => m.category === jenis && !m.community && !/^community\//.test(m.name)
      && (tugas !== 'penulis' || (m.supported_parameters || []).includes('response_format') && !/audio|midijourney|search|codex/.test(m.name))
      && (!periksa || (m.input_modalities || []).includes('image'))
      && (tugas !== 'pelukis' || ['text', 'image'].every((x) => (m.input_modalities || []).includes(x)))
      && (tugas !== 'video' || !/edit|lipsync|replace|upscale|sfx|avatar/.test(m.name) && (m.input_modalities || []).includes('image'))
      && (tugas !== 'narator' || (m.supported_endpoints || []).includes('/v1/audio/speech') && !/sound|sfx|lyria|music|stable-audio/.test(m.name)));
    const out = l.map((m) => {
      const h = m.pricing || {}, img = Number(h.completionImageTokens), dtk = Number(h.completionVideoSeconds);
      const harga = tugas === 'penulis' ? perCerita(h.promptTextTokens, h.completionTextTokens, peran)
        : tugas === 'pelukis' && m.flat_rate && img >= 0.0005 ? /* lebih kecil dari ini = harga per piksel/token, bukan per gambar */ { biaya: img, harga: `${uang(img)} / gambar` }
        : tugas === 'video' && dtk > 0 ? { biaya: dtk, harga: `${uang(dtk)} / detik` } : { harga: 'per pemakaian' };
      return { id: m.name, nama: m.title || m.name, suara: tugas === 'narator' ? m.voices || undefined : undefined, lihat: tugas === 'penulis' ? (m.input_modalities || []).includes('image') : undefined, ...harga, kat: m.paid_only ? 2 : 1 };
    });
    const mau = { penulis: ['openai/gpt-6-luna', 'openai/gpt-5.4-nano'], pelukis: ['black-forest-labs/flux.2-klein-4b'], narator: ['openai/tts-1'] }[tugas] || [];
    const s = mau.map((id) => out.find((m) => m.id === id && m.kat === 1)).find(Boolean) || out.filter((m) => m.kat === 1).sort((a, b) => (a.biaya ?? 9e9) - (b.biaya ?? 9e9))[0];
    if (s) s.saran = true;
    if (tugas !== 'penulis') out.sort((a, b) => (a.biaya ?? 9e9) - (b.biaya ?? 9e9));
    return out;
  },
  openai(raw, tugas) {
    if (tugas === 'pemeriksa' || tugas === 'produser') tugas = 'penulis';
    const re = { penulis: /^(gpt-[4-9]|o\d)/, pelukis: /^gpt-image/, video: /^sora/, narator: /tts/ }[tugas];
    const l = raw.filter((m) => re.test(m.id) && !/\d{4}-\d{2}-\d{2}/.test(m.id) && (tugas !== 'penulis' || !/audio|realtime|image|search|transcribe|tts|codex|live|decision|deep-research|^gpt-4($|-)/.test(m.id)))
      .sort((a, b) => (b.created || 0) - (a.created || 0)).map((m) => ({ id: m.id, nama: m.id, harga: CEK, kat: 2 }));
    const s = tugas === 'penulis' && (l.find((m) => /mini|luna/.test(m.id)) || l[0]);
    if (s) s.saran = true;
    return l;
  },
  claude(raw) {
    const l = raw.map((m) => ({ id: m.id, nama: m.display_name || m.id, harga: CEK, kat: 2 }));
    const s = l.find((m) => /opus/.test(m.id)) || l[0];
    if (s) s.saran = true;
    return l;
  },
};
// Adu chat Produser dengan AI asli, 2 Januari 2027: 10 kalimat orang biasa, termasuk yang tidak langsung ("bikin lebih sedih"). Angka = biaya asli per pertanyaan.
// Biaya asli DeepSeek lebih tinggi dari daftar harganya, karena daftar itu menulis tempat termurah sedangkan OpenRouter membaginya ke banyak tempat.
const TES_CHAT = { 'deepseek/deepseek-v4.1-flash-1214': [0.001, 'Paling paham dan paling hemat di tes Jadiin'], 'anthropic/claude-haiku-5.5': [0.0017, 'Paham, tapi lebih lambat di tes Jadiin'], 'nvidia/nemotron-3.5-super-vl:free': [0, 'Cepat, tapi kadang tidak menangkap kalimat yang tidak langsung'] };
// Di provider lain belum kami tes: yang ringan ditaruh di atas, karena tugasnya pendek.
const RINGAN = [/^auto$/, /haiku-[5-9]/, /gpt-[6-9]\S*-(luna|mini)/, /haiku|luna|-mini\b/];
function untukChat(l, or) {
  if (or) {
    const id = SARAN.model.produser.find((x) => l.some((m) => m.id === x)), urut = Object.keys(TES_CHAT), ke = (m) => urut.indexOf(m.id) + 1 || 99;
    return l.map((m) => { const [biaya, tanda] = TES_CHAT[m.id] || []; return { ...m, tanda, ...(biaya && m.kat > 0 && { biaya, harga: `±${uang(biaya)} / tanya` }), saran: m.id === id, dites: !!tanda }; }).sort((a, b) => ke(a) - ke(b));
  }
  const atas = RINGAN.map((r) => l.find((m) => r.test(m.id) && (m.biaya || 0) < 0.003)).filter((m, i, a) => m && a.indexOf(m) === i).slice(0, 2);
  return [...atas, ...l.filter((m) => !atas.includes(m))].map((m) => ({ ...m, saran: false, dites: undefined, ket: m.ket || (atas.includes(m) ? 'Model ringan, cukup untuk chat' : undefined) }));
}
export async function daftar(prov, tugas) {
  if (prov === 'jadiin') return JADIIN[tugas].map(([id, nama, ket, harga = '$0']) => ({ id, nama, ket, harga, kat: 0, bawaan: true }));
  const l = await daftarMentah(prov, tugas);
  if (tugas === 'produser') return untukChat(l, prov === 'openrouter');
  if (prov !== 'openrouter') return l;
  // Di OpenRouter kami punya hasil tes sendiri: satu yang disarankan di paling atas, sisanya ditandai sudah atau belum dites.
  const id = (SARAN.model[tugas] || []).find((x) => l.some((m) => m.id === x));
  l.forEach((m) => { m.saran = m.id === id; m.dites = !!(m.tanda || TES_GAMBAR[m.id] || m.saran); });
  return l.sort((a, b) => b.saran - a.saran);
}
async function daftarMentah(prov, tugas) {
  if (prov === 'openrouter' && tugas === 'narator') { // kemampuan suara dan harganya ada di dua daftar yang berbeda
    const [sifat, harga] = await Promise.all([sumber(prov, '/audio/speech'), sumber(prov, '?output_modalities=speech')]), h = new Map(harga.map((m) => [m.id, m.pricing]));
    return BACA.openrouter(sifat.map((m) => ({ ...m, pricing: h.get(m.id) })), tugas);
  }
  const bagian = prov === 'openrouter' ? { pelukis: '/images', video: '/videos' }[tugas] || '' : '';
  const l = BACA[prov](await sumber(prov, bagian), tugas);
  return l.sort((a, b) => (b.saran || false) - (a.saran || false));
}
