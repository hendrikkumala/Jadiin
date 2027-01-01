// Review & banding di tahap Cerita: isi layar tiap adegan, dan yang harus dicek sebelum disetujui.
import { jenisUlas, duaSisi, raguUlas, hasilBanding } from './ulas.js';
import { simpan } from './simpan.js';
import { el, tombol } from './ui.js';

const isian = (label, nilai, maks, f, contoh = '') => el('label', { class: 'isiulas' }, label, el('input', { type: 'text', class: 'isi', maxlength: maks, value: nilai, placeholder: contoh, autocomplete: 'off', oninput: (x) => f(x.target.value) }));
export function isiRagu(e, a, kotak) { const i = e.cerita.adegan.indexOf(a), r = raguUlas(e).find(([n]) => n === i); kotak.hidden = !r; kotak.textContent = r ? `Cek lagi: ${r[1]}. Hapus kalau tidak benar.` : ''; }
export function panelUlas(p, e, a, ubah) {
  const u = a.ulas, [, nama, , maksJ, maksI] = jenisUlas(u.jenis), benda = u.benda.map((b) => e.ulas.benda[b].nama), awas = el('p', { class: 'petunjuk awas', role: 'status' }), set = (f) => (v) => { f(v); e.videoOk = 0; isiRagu(e, a, awas); ubah(); };
  const menang = u.jenis === 'poin' && duaSisi(a) ? el('select', { class: 'kotakpilih', onchange: () => { u.menang = Number(menang.value); e.videoOk = 0; simpan(p, e); ubah(); } }, [['0', 'Seri'], ['1', benda[0]], ['2', benda[1]]].map(([v, n]) => el('option', { value: v }, n))) : null; if (menang) menang.value = String(u.menang);
  isiRagu(e, a, awas);
  return [el('h3', {}, `${nama}: ${benda.join(' dan ')}`), maksJ ? isian(u.jenis === 'poin' ? 'Poinnya' : 'Tulisan di layar', u.judul, maksJ + 6, set((v) => { u.judul = v.trim(); })) : null,
    maksI && duaSisi(a) ? el('div', { class: 'duaisi' }, [0, 1].map((k) => isian(benda[k], u.isi[k] || '', maksI + 6, set((v) => { const l = [u.isi[0] || '', u.isi[1] || '']; l[k] = v.trim(); u.isi = l.some(Boolean) ? l : []; })))) : null,
    menang ? el('label', { class: 'isiulas' }, 'Yang unggul di poin ini', menang) : null, awas].filter(Boolean);
}
export function ringkasUlas(p, e, buka1, lihat) {
  const s = e.cerita.salam, perlu = raguUlas(e), skor = e.ulas.bentuk === 'banding' ? hasilBanding(e) : null, set = (k) => (v) => { s[k] = v.trim() || (k === 'besar' ? e.cerita.judul : ''); e.videoOk = 0; simpan(p, e); };
  return el('div', { class: 'ringkasfakta' }, el('h2', {}, 'Cek dulu isinya'), el('p', {}, 'Kamu yang tahu barangnya. Pastikan kelebihan, kekurangan, dan angkanya benar sebelum diunggah.'),
    perlu.length ? el('ul', { class: 'daftarperlu' }, perlu.map(([i, pesan]) => el('li', {}, i < 0 ? el('b', {}, 'Kartu penutup') : tombol(`Adegan ${i + 1}`, () => { buka1(i); lihat(); }, 'tautan'), el('span', {}, `${pesan}.`)))) : null,
    e.cerita.cek?.length ? [el('h3', {}, 'Tidak tertulis di catatanmu'), el('ul', {}, e.cerita.cek.map((x) => el('li', {}, x)))] : null,
    el('h3', {}, 'Kartu penutup'), isian('Tulisan besar', s.besar, 60, set('besar')), isian('Putusannya', s.kecil, 110, set('kecil')),
    skor ? el('p', { class: 'petunjuk' }, `Skornya ${e.ulas.benda[0].nama} ${skor.skor[0]}, ${e.ulas.benda[1].nama} ${skor.skor[1]}. ${skor.menang ? `Yang menyala di kartu: ${e.ulas.benda[skor.menang - 1].nama}.` : 'Tidak ada yang dimenangkan.'} Ubah lewat "Yang unggul" di tiap adegan.`) : el('p', { class: 'petunjuk' }, 'Daftar di kartunya mengikuti tulisan layar tiap adegan.'));
}
