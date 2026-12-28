// Siapa bicara apa. adegan.ucap = [{ siapa, teks }], siapa '' = narator. adegan.narasi selalu gabungan teksnya, jadi bagian lain tidak perlu tahu soal dialog.
export const NARATOR = 'Narator';
const rapat = (t) => String(t ?? '').trim().replace(/\s+/g, ' ');
const gabung = (l) => l.map((x) => x.teks).join(' ');
export const bertokoh = (a) => !!a.ucap?.some((x) => x.siapa) && gabung(a.ucap) === a.narasi;
export const ucapan = (a) => (bertokoh(a) ? a.ucap : [{ siapa: '', teks: a.narasi }]);
// Bentuk yang dibaca dan diedit pengguna: "Gembul: Maaf, Nek." per baris. Tanpa dialog = narasinya saja.
export const tulisan = (a) => (bertokoh(a) ? a.ucap.map((x) => `${x.siapa || NARATOR}: ${x.teks}`).join('\n') : a.narasi);
export function pasangUcap(a, l) {
  const out = [];
  for (const x of l) { const teks = rapat(x.teks), siapa = x.siapa || ''; if (!teks) continue; if (out.at(-1)?.siapa === siapa) out.at(-1).teks += ` ${teks}`; else out.push({ siapa, teks }); }
  a.narasi = gabung(out);
  if (out.some((x) => x.siapa)) a.ucap = out; else delete a.ucap;
}
// Kebalikan dari tulisan(). Hanya nama tokoh cerita ini yang dianggap pembicara; "Ingat: ..." tetap narasi biasa.
export function bacaTulisan(a, t, nama) {
  const kenal = new Map([[NARATOR.toLowerCase(), ''], ...nama.map((n) => [n.toLowerCase(), n])]), l = [];
  let ada = false;
  for (const b of t.split('\n')) {
    const m = /^\s*([^:]{1,60}?)\s*:\s*(.*)$/.exec(b), s = m && kenal.get(m[1].toLowerCase());
    if (s !== undefined && s !== null) { ada = true; l.push({ siapa: s, teks: m[2] }); } else l.push({ siapa: '', teks: b });
  }
  if (ada) pasangUcap(a, l); else { a.narasi = t; delete a.ucap; }
}
export const pembicara = (c) => [...new Set((c?.adegan || []).flatMap((a) => ucapan(a).map((x) => x.siapa)).filter(Boolean))];
// p.ucap: tokoh ikut bicara. Kalau belum dipilih, hanya proyek yang memakai video sungguhan.
export const tokohBicara = (p) => p.ucap ?? (p.gerak === 'semi' || p.gerak === 'video');
