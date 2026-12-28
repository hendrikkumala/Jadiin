// Perbandingan tinggi tokoh, 100 = paling tinggi. p.tinggi berisi pilihan pengguna, selain itu dari Penulis.
export const tinggi = (p, k) => p.tinggi?.[k.nama.toLowerCase()] || k.tinggi || 0;
const SAMPAI = [[0.93, null], [0.82, 'eyes'], [0.7, 'shoulders'], [0.55, 'chest'], [0.4, 'waist'], [0.25, 'knees'], [0, 'ankles']];
// Tiap adegan digambar terpisah, jadi tanpa kalimat ini ukurannya ditebak dan bisa berubah-ubah.
export function tinggiKalimat(p, e, a) {
  const l = a.siapa.map((n) => e.cerita.karakter.find((k) => k.nama === n)).filter(Boolean).map((k) => ({ nama: k.nama, t: tinggi(p, k) })).filter((x) => x.t).sort((x, y) => y.t - x.t);
  if (l.length < 2) return '';
  const [besar, ...lain] = l;
  return `Body sizes, very important and the same in every picture: ${lain.map((x) => { const s = SAMPAI.find(([r]) => x.t / besar.t >= r)[1]; return s ? `${x.nama} is much smaller than ${besar.nama}, standing next to each other the top of ${x.nama}'s head only reaches ${besar.nama}'s ${s}` : `${x.nama} and ${besar.nama} are the same height`; }).join('; ')}.`;
}
