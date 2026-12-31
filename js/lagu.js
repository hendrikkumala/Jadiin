// Lagu milik pengguna sebagai musik latar. Filenya tetap di perangkat dan tidak dikirim ke mana pun.
//   e.film.musik = 'sendiri', e.film.lagu = { id, nama, detik, mulai, bentuk } (bentuk = tinggi gelombangnya, satu huruf 0–9 per bagian)
import { ambilFoto, simpanBerkas } from './foto.js';
import { semua } from './simpan.js';

export const MAKS_LAGU = 60e6, BAGIAN = 120;
const gagal = (message, kind = 'rusak') => Object.assign(new Error(message), { kind }), TIDAK_BACA = 'Lagu itu tidak bisa dibaca. Pakai MP3, M4A, atau WAV.';
const urai = async (blob) => { const K = window.OfflineAudioContext || window.webkitOfflineAudioContext; try { return await new K(2, 1, 48000).decodeAudioData(await blob.arrayBuffer()); } catch { throw gagal(TIDAK_BACA); } };

// Dibaca sepotong-sepotong supaya lagu panjang tidak menghabiskan memori HP. Browser yang belum bisa membacanya begitu memakai cara biasa.
async function buka(blob) {
  if (!('AudioDecoder' in window)) return null;
  const M = await import('../pustaka/mediabunny.min.mjs'), m = new M.Input({ source: new M.BlobSource(blob), formats: M.ALL_FORMATS });
  try { const j = await m.getPrimaryAudioTrack(); if (j && await j.canDecode()) return { keran: new M.AudioBufferSink(j), detik: await j.computeDuration() }; } catch {}
  return null;
}
const puncak = (b, a = 0, z = b.length) => { let n = 0; const d = b.getChannelData(0); for (let i = a; i < z; i += 8) n = Math.max(n, Math.abs(d[i])); return n; };
export async function bacaLagu(blob) {
  if (blob.size > MAKS_LAGU) throw gagal('Lagunya terlalu besar. Maksimal 60 MB.');
  const x = await buka(blob), l = Array(BAGIAN).fill(0);
  let detik = 0;
  if (x) {
    detik = x.detik;
    try { for await (const { buffer, timestamp } of x.keran.buffers()) { const i = Math.min(BAGIAN - 1, Math.max(0, Math.floor(timestamp / detik * BAGIAN))); l[i] = Math.max(l[i], puncak(buffer)); } } catch { throw gagal(TIDAK_BACA); }
  } else { const b = await urai(blob); detik = b.duration; for (let i = 0; i < BAGIAN; i++) l[i] = puncak(b, Math.floor(i / BAGIAN * b.length), Math.floor((i + 1) / BAGIAN * b.length)); }
  const tinggi = Math.max(...l);
  if (!(detik >= 3)) throw gagal('Lagunya terlalu pendek. Minimal 3 detik.');
  if (tinggi < 0.002) throw gagal('File itu tidak berisi suara.');
  return { detik: Math.round(detik * 10) / 10, bentuk: l.map((v) => Math.min(9, Math.round(v / tinggi * 9))).join('') };
}
export async function masukkanLagu(file) {
  const x = await bacaLagu(file);
  return { id: await simpanBerkas(file), nama: String(file.name || 'Lagu').replace(/\.[a-z0-9]{2,4}$/i, '').slice(0, 60) || 'Lagu', mulai: 0, ...x };
}
// Satu lagu bisa dipakai beberapa episode, jadi filenya baru dihapus kalau sudah tidak dipakai siapa pun selain `kecuali`.
export const laguDipakai = (id, kecuali = []) => semua().some((p) => p.episode.some((e) => e.film?.lagu?.id === id && !kecuali.includes(e)));
// Mulai yang sah: masih ada paling sedikit 3 detik lagu di belakangnya.
export const mulaiLagu = (lagu) => Math.min(Math.max(0, lagu.mulai || 0), Math.max(0, lagu.detik - 3));
// Bagian lagu yang dipakai film: { buf, keras }. Kalau lagunya lebih pendek dari filmnya, pemanggil yang mengulang.
export async function ambilLagu(lagu, lama) {
  const blob = await ambilFoto(lagu.id);
  if (!blob) throw gagal('Lagunya hilang dari perangkat ini. Masukkan lagi, atau pilih musik lain.', 'simpan');
  const dari = mulaiLagu(lagu), sampai = Math.min(lagu.detik, dari + lama + 0.2), K = window.OfflineAudioContext || window.webkitOfflineAudioContext, x = await buka(blob);
  let buf = null;
  if (x) {
    try {
      for await (const { buffer, timestamp } of x.keran.buffers(dari, sampai)) {
        const hz = buffer.sampleRate;
        buf ||= new K(1, 1, 48000).createBuffer(Math.min(2, buffer.numberOfChannels), Math.ceil((sampai - dari) * hz), hz);
        const ke = Math.round((timestamp - dari) * hz), lewati = Math.max(0, -ke);
        if (ke < buf.length && lewati < buffer.length) for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).set(buffer.getChannelData(c).subarray(lewati, Math.min(buffer.length, buf.length - ke)), ke + lewati);
      }
    } catch { buf = null; }
  }
  if (!buf) { // seluruh lagunya dibaca, lalu hanya bagian ini yang disimpan
    const b = await urai(blob), hz = b.sampleRate, a = Math.floor(dari * hz), n = Math.max(1, Math.min(b.length, Math.ceil(sampai * hz)) - a);
    buf = new K(1, 1, 48000).createBuffer(Math.min(2, b.numberOfChannels), n, hz);
    for (let c = 0; c < buf.numberOfChannels; c++) buf.getChannelData(c).set(b.getChannelData(c).subarray(a, a + n));
  }
  let s = 0, n = 0; const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i += 11) if (Math.abs(d[i]) > 0.003) { s += d[i] * d[i]; n++; }
  return { buf, keras: Math.sqrt(s / (n || 1)) };
}
