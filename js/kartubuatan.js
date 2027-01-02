// Alat "Isi" di Edit video untuk gambar buatan app (js/buatan.js): tulisan di papan, latar bergerak, dan tokoh pembawa acara.
// Yang diubah selalu media baru, bukan media lamanya, karena riwayat Batal hanya menyimpan layer. Selama masih di panel yang sama, media baru itu yang terus diubah.
import { ukurPapan, LEBAR } from './papan.js';
import { LATAR, GELAP, NAMA_LATAR } from './latar.js';
import { TOKOH, NAMA_TOKOH } from './tokoh.js';
import { muka } from './layarppt.js';
import { cuplikLatar, cuplikTokoh } from './datappt.js';
import { mediaOf } from './editan.js';
import { buatId } from './simpan.js';
import { el, tombol, tumbuh } from './ui.js';

const milikku = new WeakSet(), tercatat = new WeakSet(), SEBUT = { papan: 'Isi papan', latar: 'Latar', pembawa: 'Tokohnya' };
export const bisaDiisi = (m) => !!m?.buat && Object.hasOwn(SEBUT, m.buat.apa), namaIsi = (m) => SEBUT[m.buat.apa];
const lain = (E, m, isi) => { const b = { ...structuredClone(m), id: buatId(), ...isi }; E.media.push(b); milikku.add(b); return b; };
// Ukuran papan berubah mengikuti isinya, lebar dan tepi atasnya di layar tetap.
function pasangPapan(E, x, isi, layar, baru = false) {
  const m = mediaOf(E, x), buat = { ...m.buat, ...isi }, r = layar.w / layar.h, maks = 0.9 / (x.besar * r) * (buat.datar ? LEBAR.datar : LEBAR.tegak), u = ukurPapan(buat, maks), atas = x.y - x.besar * r * m.h / m.w / 2; buat.besar = u.besar; const waktu = buat.poin.map((_, i) => buat.waktu?.[i] ?? (buat.waktu?.at(-1) ?? 0.4) + 0.3); buat.waktu = waktu.slice(0, 12);
  if (!baru && milikku.has(m)) Object.assign(m, { buat, w: u.w, h: u.h }); else x.media = lain(E, m, { buat, w: u.w, h: u.h }).id; const t = x.besar * r * u.h / u.w; x.y = Math.round(Math.min(1 - t / 2, Math.max(t / 2, atas + t / 2)) * 1000) / 1000;
}
// alat = { E, x, j, ubah(f), langsung(), catat(), simpan(): tersimpan tanpa langkah Batal baru, layar: { w, h }, gambarPanel() }
export function isiBuatan({ E, x, j, ubah, langsung, catat, simpan: tersimpan, layar, gambarPanel }) {
  const m = mediaOf(E, x), b = m.buat; if (b.apa === 'papan') {
    const judul = el('input', { id: 'ek-judulpapan', class: 'isi', maxlength: 200, value: b.judul, autocomplete: 'off', oninput: () => simpan(), onchange: beres }), poin = el('textarea', { id: 'ek-poinpapan', rows: 3, maxlength: 3000, value: b.poin.join('\n'), oninput: () => { tumbuh(poin); simpan(); }, onchange: beres });
    // Mengetik judul lalu isinya dihitung satu langkah, jadi satu ketukan Batal mengembalikan semuanya.
    function beres() { const k = mediaOf(E, x); if (tercatat.has(k)) tersimpan(); else { tercatat.add(k); catat(); } }
    const simpan = () => { pasangPapan(E, x, { judul: judul.value.trim(), poin: poin.value.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 12) }, layar); langsung(); };
    return [el('label', { for: 'ek-judulpapan' }, 'Judul'), judul, el('label', { for: 'ek-poinpapan' }, 'Isinya, satu baris satu poin'), poin, el('label', { class: 'saklarku' }, el('input', { type: 'checkbox', checked: b.gelap !== false, onchange: (e) => ubah(() => pasangPapan(E, x, { gelap: e.target.checked }, layar, true)) }), el('span', {}, 'Papan gelap, tulisan putih')), b.gambar ? tombol('Lepas gambarnya', () => ubah(() => pasangPapan(E, x, { gambar: '', rasio: 1.6, utuh: false }, layar, true)), 'tautan') : null];
  }
  const l = b.apa === 'latar', semua = (l ? E.utama : E.atas).filter((y) => mediaOf(E, y)?.buat?.apa === b.apa), ganti = async (id) => { if (id === b.id) return; const c = await (l ? cuplikLatar(id, b.warna) : cuplikTokoh(id)); ubah(() => { const n = lain(E, m, { nama: l ? NAMA_LATAR[id] : NAMA_TOKOH[id], berkas: c.berkas, strip: c.strip, buat: { ...b, id } }); semua.forEach((y) => { if (y === x || y.media === m.id) y.media = n.id; }); if (l) E.atas.forEach((y) => { const p = mediaOf(E, y); if (p?.buat?.apa === 'papan' && E.utama.every((k) => mediaOf(E, k)?.buat?.apa !== 'latar' || k.media === n.id) && (p.buat.gelap !== false) !== GELAP[id]) y.media = lain(E, p, { buat: { ...p.buat, gelap: GELAP[id] } }).id; }); }); gambarPanel(); };
  return [el('p', {}, l ? 'Berlaku untuk semua slide yang memakai latar ini.' : 'Gerak mulutnya mengikuti suara di garis waktu.'), el('div', { class: l ? 'pilihlatar' : 'pilihtokoh', role: 'group', 'aria-label': l ? 'Latar' : 'Tokoh' }, (l ? LATAR : TOKOH).map(([id, n]) => el('button', { type: 'button', [l ? 'data-latar' : 'data-tokoh']: id, 'aria-pressed': String(id === b.id), onclick: () => ganti(id) }, l ? gambar(id, b.warna) : muka(id), el('span', {}, n))))];
}
const gambar = (id, warna) => { const k = el('canvas', { width: 90, height: 160 }); cuplikLatar(id, warna, true).then((a) => k.getContext('2d').drawImage(a, 0, 0, 90, 160)); return k; };
