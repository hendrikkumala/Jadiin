// Narator AI di Edit video dan presentasi: satu kalimat jadi satu media suara dengan waktu tiap katanya. Suaranya sama di seluruh editan (E.bicara).
import { suarakan, pilihanSuara, suaraProyek } from './narator.js';
import { bacaMedia } from './filmedit.js';
import { jadwalSuara, ukurSuara, bacaSuara } from './film.js';
import { simpanBerkas } from './foto.js';
import { ukurMulut } from './buatan.js';

export const naratorEdit = (E) => ({ id: E.id, nama: E.nama, jenis: 'inspiratif', tokoh: [], episode: [], suara: {}, narator: E.bicara?.narator });
// Hasil: { m: media (sudah masuk E.media), kata: [{ teks, dari, sampai }], biaya }.
export async function buatSuaraEdit(E, teks, { signal, kabar }) {
  const p = naratorEdit(E); await pilihanSuara(p); const h = await suarakan(p, teks, { signal, kabar }), m = { ...await bacaMedia(new File([h.blob], `${teks.slice(0, 40)}.${/wav/.test(h.blob.type) ? 'wav' : 'mp3'}`, { type: h.blob.type || 'audio/mpeg' })), nama: teks.slice(0, 50) }, n = suaraProyek(p);
  n.tetap = true; if (n.butuhAcuan && !n.acuan) n.acuan = { id: await simpanBerkas(h.blob), teks }; E.bicara = { narator: n };
  const buf = await bacaSuara(h.blob); m.mulut = ukurMulut(buf); E.media.push(m); return { m, kata: jadwalSuara(teks, h.kata, buf, ukurSuara(buf)), biaya: h.biaya || 0 };
}
