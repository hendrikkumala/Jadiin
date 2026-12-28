// Isi selalu lewat textContent, jadi teks dari AI atau provider tidak pernah dibaca sebagai HTML.
export function el(tag, attr = {}, ...isi) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) e[k] = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...isi.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}
export const alat = (n, attr = {}) => el('img', { src: `aset/alat/${n}.webp`, alt: '', ...attr });
export const tombol = (teks, onclick, kelas = 'biasa', attr = {}) => el('button', { type: 'button', class: kelas, onclick, ...attr }, teks);

const yakin = document.getElementById('yakin');
export function tanyaDulu(teks, tombolYa, ya) {
  document.getElementById('yakin-teks').textContent = teks;
  document.getElementById('yakin-ya').textContent = tombolYa;
  yakin.returnValue = 'batal';
  yakin.onclose = () => { if (yakin.returnValue === 'ya') ya(); };
  yakin.showModal();
}
// Kotak tulisan yang tingginya mengikuti isi, supaya tidak pernah terpotong.
export function tumbuh(t) { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = `${t.scrollHeight + 2}px`; }
