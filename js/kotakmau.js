// Kotak "Maunya seperti apa?" dengan tombol "Carikan ide". Dipakai di formulir semua jenis video.
import { carikanIde } from './mau.js';
import { tersambung, uang } from './provider.js';
import { tim } from './simpan.js';
import { sambungDulu } from './sambung.js';
import { el, tombol, tumbuh } from './ui.js';

// Hasil pencarian tetap ada walau formulirnya digambar ulang: kunci -> { ide, asal, pasang, kerja, salah, lama }
const ingat = new Map();
export const lupakanIde = (kunci) => { ingat.get(kunci)?.kerja?.abort(); ingat.delete(kunci); };
let biayaIde = 0;
export const ambilBiayaIde = () => { const n = biayaIde; biayaIde = 0; return n; }; // dicatat di episode yang jadi dari formulir ini

// kunci: nama draf. id: id textarea. nilai/tulis: isi kotaknya. bahan(): data untuk carikanIde, atau { kurang: [pesan, id] }.
// pakai(ide): mengisi kolom lain (kartu, musik). ke: alamat formulirnya, untuk kembali sesudah menyambungkan AI.
export function kotakMau({ kunci, id, label = 'Maunya seperti apa?', bantu = '', contoh = '', maks = 1000, baris = 3, nilai, tulis, bahan, pakai = () => {}, ke, ulang }) {
  const s = ingat.get(kunci) || { ide: [], asal: '', pasang: null, lama: [] }; ingat.set(kunci, s);
  const t = el('textarea', { id, rows: baris, maxlength: maks, value: nilai, placeholder: contoh, oninput: () => { tulis(t.value); tumbuh(t); } });
  const pesan = el('p', { class: 'salah', role: 'status' }, s.salah || '');
  const cari = async () => {
    const b = bahan();
    if (b.kurang) { pesan.textContent = b.kurang[0]; document.getElementById(b.kurang[1])?.focus(); return; }
    if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: ke() }); return; }
    // Kalau isinya dari ide yang dipilih tadi, yang dicari tetap keinginan aslinya.
    const ini = s.kerja = new AbortController(), asal = s.pasang !== null && t.value === s.pasang ? s.asal : t.value.trim(); s.salah = '';
    if (asal !== s.asal) s.lama = [];
    s.asal = asal; ulang();
    try { const l = await carikanIde({ ...b, mau: asal, lama: s.lama }, { signal: ini.signal, tagih: (n) => { biayaIde += n || 0; } }); if (s.kerja !== ini) return; s.ide = l; s.lama = [...s.lama, ...l.map((x) => x.judul)].slice(-9); } catch (x) { if (s.kerja !== ini) return; s.salah = x.kind === 'stop' ? '' : x.kind ? x.message : 'Ada yang salah. Coba lagi.'; if (!x.kind) console.warn(x); }
    s.kerja = null;
    if (document.getElementById(id)) { ulang(); document.querySelector(`[data-ide="${kunci}"]`)?.scrollIntoView({ block: 'nearest' }); }
  };
  const pilih = (x) => {
    // Keinginan aslinya ikut ditulis, supaya larangannya ("tanpa ...") tidak hilang saat ide dipilih.
    s.pasang = `${x.cerita}${s.asal && !x.cerita.includes(s.asal) ? `\n\n${s.asal}` : ''}`.slice(0, maks);
    tulis(s.pasang); pakai(x); s.ide = []; ulang(); document.getElementById(id)?.focus({ preventScroll: true });
  };
  const harga = tim().pilih.penulis;
  return el('div', { class: 'kotakmau' }, el('label', { for: id }, label), bantu ? el('p', { class: 'petunjuk' }, bantu) : null, t,
    s.kerja ? el('div', { class: 'aksi' }, el('p', { role: 'status', class: 'mencari' }, 'Mencari tiga ide'), tombol('Berhenti', () => { s.kerja.abort(); s.kerja = null; ulang(); }, 'tautan'))
      : el('div', { class: 'aksi' }, tombol(s.ide.length ? 'Carikan ide lain' : 'Carikan ide', cari, 'biasa', { 'data-cari': kunci }), el('span', { class: 'petunjuk' }, harga.kat > 0 ? `Tiga pilihan dari AI, kira-kira ${uang(Math.max(0.0005, (harga.biaya || 0) * 0.3))}.` : 'Tiga pilihan dari AI, bebas diubah.')),
    pesan, s.ide.length ? el('ul', { class: 'tigaide', 'data-ide': kunci }, s.ide.map((x) => el('li', {}, el('button', { type: 'button', onclick: () => pilih(x) }, el('b', {}, x.judul), el('span', {}, x.cerita), x.besar ? el('small', {}, `Kartunya: ${x.besar}`) : null)))) : null);
}
