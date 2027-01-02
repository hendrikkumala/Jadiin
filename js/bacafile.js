// Membaca naskah dari file: Word (.docx), PDF, OpenDocument (.odt), dan teks biasa. Semuanya di perangkat; filenya tidak dikirim ke mana pun.
// Hasilnya teks biasa: satu paragraf per baris, judul diawali "# ", dan petunjuk gambar dari tabel dua kolom ditulis "[...]". Yang memahami isinya: js/naskahku.js.
// Isi filenya datang dari luar, jadi hanya dibaca sebagai teks dan ukurannya dibatasi.
const gagal = (message) => Object.assign(new Error(message), { kind: 'rusak' }), MAKS_FILE = 25e6, MAKS_ISI = 40e6, MAKS_HALAMAN = 300;
export const JENIS_FILE = '.docx,.pdf,.odt,.txt,.md,.markdown,.rtf,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const rapi = (t) => t.replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '').replace(/[ \t]+/g, ' ').trim();

// ---------- ZIP (isi .docx dan .odt) ----------
// Hasil: { ada(nama), teks(nama), bita(nama) } atau null kalau bukan ZIP.
export function bukaZip(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf), nama = new TextDecoder(), daftar = new Map(); let i = buf.byteLength - 22; while (i >= 0 && i > buf.byteLength - 65600 && d.getUint32(i, true) !== 0x06054b50) i--; if (i < 0 || d.getUint32(i, true) !== 0x06054b50) return null;
  for (let n = d.getUint16(i + 10, true), o = d.getUint32(i + 16, true); n > 0 && o + 46 <= buf.byteLength; n--) { const pn = d.getUint16(o + 28, true); daftar.set(nama.decode(u.subarray(o + 46, o + 46 + pn)), { cara: d.getUint16(o + 10, true), kecil: d.getUint32(o + 20, true), besar: d.getUint32(o + 24, true), h: d.getUint32(o + 42, true) }); o += 46 + pn + d.getUint16(o + 30, true) + d.getUint16(o + 32, true); }
  const isi = (n) => {
    const { cara, kecil, besar, h } = daftar.get(n); if (besar > MAKS_ISI) throw gagal('Isi filenya terlalu besar. Kecilkan gambar di dalamnya, lalu coba lagi.'); const a = h + 30 + d.getUint16(h + 26, true) + d.getUint16(h + 28, true), x = u.subarray(a, a + kecil); if (cara === 0) return new Response(x);
    if (typeof DecompressionStream === 'undefined') throw gagal('Browser ini belum bisa membuka file Word atau PowerPoint. Pakai Chrome atau Safari versi terbaru.'); return new Response(new Blob([x]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
  };
  return { ada: (n) => daftar.has(n), teks: async (n) => (daftar.has(n) ? isi(n).text() : ''), bita: async (n) => (daftar.has(n) ? isi(n).arrayBuffer() : null) };
}
const isiZip = async (buf, mau) => { const z = bukaZip(buf); return z ? z.teks(mau) : null; };
const xml = (t) => { const d = new DOMParser().parseFromString(t, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw gagal('Filenya rusak. Buka di Word, simpan ulang, lalu coba lagi.'); return d; }, anak = (e, n) => [...e.childNodes].filter((x) => x.localName === n);

// ---------- Word ----------
// Yang dihapus lewat "Track changes", salinan cadangan kotak teks, dan catatan kaki tidak ikut.
function tulisanW(p) { let t = ''; const jalan = (e) => { for (const x of e.childNodes) { const n = x.localName; if (['del', 'delText', 'Fallback', 'pPr', 'rPr', 'instrText', 'moveFrom', 'txbxContent'].includes(n)) continue; if (n === 't') t += x.textContent; else if (n === 'tab') t += ' '; else if (n === 'br' || n === 'cr') t += x.getAttribute('w:type') === 'page' ? '' : '\n'; else if (n === 'noBreakHyphen') t += '-'; else jalan(x); } }; jalan(p); return t; }
const JUDUL_KOLOM = { gambar: /^(visual|gambar|video|tampilan|adegan gambar|footage|shot|kamera|picture)\b/i, suara: /^(audio|suara|narasi|narator|vo|voice ?over|dialog|naskah|teks dibacakan|script)\b/i };
// Naskah video sering berupa tabel: satu kolom gambar, satu kolom suara. Kolom gambar jadi petunjuk, kolom suara yang dibacakan.
function tabel(baris) {
  const kepala = (baris[0] || []).map(rapi), g = kepala.findIndex((x) => JUDUL_KOLOM.gambar.test(x)), s = kepala.findIndex((x) => JUDUL_KOLOM.suara.test(x)); if (g < 0 || s < 0) return baris.flatMap((b) => b.flatMap((x) => x.split('\n')));
  return baris.slice(1).flatMap((b) => [rapi(b[g] || '') && `[${rapi((b[g] || '').replace(/\n+/g, ' '))}]`, ...(b[s] || '').split('\n')]);
}
function bacaDocx(t) {
  const badan = xml(t).getElementsByTagNameNS('*', 'body')[0], out = []; if (!badan) throw gagal('File Word-nya kosong atau rusak.');
  const par = (p) => { const gaya = anak(p, 'pPr').flatMap((x) => anak(x, 'pStyle'))[0]?.getAttribute('w:val') || '', isi = tulisanW(p); return /^(heading|judul|title)/i.test(gaya) && rapi(isi) ? [`# ${rapi(isi.replace(/\n+/g, ' '))}`] : isi.split('\n'); };
  const jalan = (e) => { for (const x of e.childNodes) { const n = x.localName; if (n === 'p') out.push(...par(x)); else if (n === 'tbl') out.push(...tabel(anak(x, 'tr').map((r) => anak(r, 'tc').map((c) => [...c.getElementsByTagNameNS('*', 'p')].map(tulisanW).join('\n'))))); else if (['sdt', 'sdtContent', 'ins', 'smartTag', 'customXml'].includes(n)) jalan(x); } }; jalan(badan); return out.join('\n');
}
function bacaOdt(t) { const d = xml(t).getElementsByTagNameNS('*', 'text')[0], out = []; const isi = (e) => [...e.childNodes].map((x) => (x.nodeType === 3 ? x.data : x.localName === 's' || x.localName === 'tab' ? ' ' : x.localName === 'line-break' ? '\n' : ['annotation', 'note'].includes(x.localName) ? '' : isi(x))).join(''); const jalan = (e) => { for (const x of e.childNodes) { if (x.localName === 'h') out.push(`# ${isi(x)}`); else if (x.localName === 'p') out.push(...isi(x).split('\n')); else if (x.localName === 'table') out.push(...tabel([...x.getElementsByTagNameNS('*', 'table-row')].map((r) => anak(r, 'table-cell').map((c) => [...c.getElementsByTagNameNS('*', 'p')].map(isi).join('\n'))))); else if (x.childNodes?.length && x.localName !== 'tracked-changes') jalan(x); } }; if (d) jalan(d); return out.join('\n'); }
// RTF: tanda kurung kurawal bersarang. Bagian yang bukan tulisan (daftar huruf, warna, gambar, kepala halaman) dilewati, baris baru di filenya tidak berarti apa-apa.
const BUKAN_ISI = /^(?:fonttbl|colortbl|stylesheet|info|pict|object|header[lrf]?|footer[lrf]?|footnote|annotation|listtable|listoverridetable|listtext|pntext|pn|themedata|xmlnstbl|rsidtbl|generator|revtbl|latentstyles|datastore|fldinst|bkmkstart|bkmkend|shpinst|nonshppict)$/, HURUF_RTF = { tab: ' ', emdash: '—', endash: '–', bullet: '•', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', emspace: ' ', enspace: ' ' };
function bacaRtf(t) {
  const out = [], tumpuk = [], cp = new TextDecoder('windows-1252'); let st = { lewat: false, uc: 1 }, teks = '', sel = [], baris = [], diTabel = false, judul = false, buang = 0;
  const tutup = () => { if (baris.length) out.push(...tabel(baris)); baris = []; }, tulis = (x) => { if (st.lewat) return; if (buang) { const n = Math.min(buang, x.length); buang -= n; x = x.slice(n); } teks += x; };
  for (const [, kata, angka, hex, tanda, kurung, isi] of t.matchAll(/\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\([^a-z])|([{}])|([^\\{}\r\n]+)|[\r\n]+/gi)) {
    if (kurung === '{') { tumpuk.push({ ...st }); buang = 0; } else if (kurung === '}') { st = tumpuk.pop() || st; buang = 0; } else if (isi) tulis(isi); else if (hex) tulis(cp.decode(Uint8Array.of(parseInt(hex, 16))));
    else if (tanda) { if (tanda === '*') st.lewat = true; else if (tanda === '~') tulis(' '); else if (tanda === '_') tulis('-'); else if ('\\{}'.includes(tanda)) tulis(tanda); else if (/[\r\n]/.test(tanda) && !st.lewat) { out.push(teks); teks = ''; } }
    else if (kata) {
      if (BUKAN_ISI.test(kata)) st.lewat = true; else if (kata === 'uc') st.uc = Number(angka) || 0; else if (st.lewat) continue; else if (kata === 'u') { buang = 0; tulis(String.fromCharCode((Number(angka) + 65536) % 65536)); buang = st.uc; } else if (HURUF_RTF[kata]) tulis(HURUF_RTF[kata]); else if (kata === 'deleted' || kata === 'v') { if (angka !== '0') st.lewat = true; }
      else if (kata === 'pard') { diTabel = false; judul = false; } else if (kata === 'intbl') diTabel = true; else if (kata === 'outlinelevel') judul = Number(angka) < 9; else if (kata === 'line' || kata === 'par' && diTabel) teks += '\n'; else if (kata === 'cell') { sel.push(teks.trim()); teks = ''; } else if (kata === 'row') { if (sel.length) baris.push(sel); sel = []; teks = ''; }
      else if (kata === 'par') { tutup(); out.push(judul && teks.trim() ? `# ${teks.trim()}` : teks); teks = ''; }
    }
  }
  tutup(); out.push(teks); return out.join('\n');
}

// ---------- PDF ----------
// Di PDF tidak ada paragraf, hanya huruf dan letaknya. Baris yang jaraknya rapat disambung lagi jadi paragraf; nomor halaman serta kepala dan kaki yang berulang dibuang.
export function susunPdf(halaman) { // halaman = [[{ teks, x, y, tinggi, ujung }]] per baris dari atas ke bawah, y membesar ke bawah
  const inti = (t) => t.toLowerCase().replace(/\d+/g, '#'), n = new Map(); halaman.forEach((h) => new Set([h[0], h[1], h.at(-1), h.at(-2)].filter(Boolean).map((b) => inti(b.teks))).forEach((t) => n.set(t, (n.get(t) || 0) + 1)));
  const ulang = (b, h) => [h[0], h[1], h.at(-1), h.at(-2)].includes(b) && (halaman.length >= 3 && n.get(inti(b.teks)) >= Math.max(3, halaman.length * 0.5) || /^(?:halaman|page|hal\.?)?\s*\d{1,4}(?:\s*(?:\/|dari|of)\s*\d{1,4})?$/i.test(b.teks)), baris = halaman.flatMap((h, no) => h.filter((b) => !ulang(b, h)).map((b) => ({ ...b, no }))); if (!baris.length) return '';
  const tengah = (l) => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1] || 0; }, biasa = tengah(baris.map((b) => b.tinggi)), jarak = tengah(baris.slice(1).map((b, i) => (b.no === baris[i].no ? b.y - baris[i].y : 0)).filter((v) => v > 0)) || biasa * 1.3, kanan = tengah(baris.map((b) => b.ujung)), out = [];
  baris.forEach((b, i) => { const l = baris[i - 1], judul = !b.utuh && b.tinggi > biasa * 1.18 && b.teks.length < 90, baru = !l || judul || l.judul || b.utuh || l.utuh || (b.no === l.no ? b.y - l.y > jarak * 1.35 : /[.!?…:"”)]$/.test(l.teks)) || l.ujung < kanan * 0.8 && /[.!?…:"”)\]]$/.test(l.teks) || /^(?:[-•*▪]|\d{1,2}[.)])\s/.test(b.teks) || /^[\p{L}][\p{L}\p{N} .'’-]{0,28}(?:\([^)]*\))?\s*:\s/u.test(b.teks) || /^[[(]/.test(b.teks) || /[\])]$/.test(l.teks) && /^[[(]/.test(l.awal || ''); b.judul = judul; b.awal = baru ? b.teks : l.awal; if (baru) out.push((judul ? '# ' : '') + b.teks); else { const a = out.length - 1; out[a] = /\p{Ll}-$/u.test(out[a]) && /^\p{Ll}/u.test(b.teks) ? out[a].slice(0, -1) + b.teks : `${out[a]} ${b.teks}`; } });
  return out.join('\n');
}
// Naskah berbentuk tabel (kolom Visual dan Audio): hurufnya dikembalikan dulu ke kolomnya, supaya petunjuk gambar tidak tercampur dengan yang dibacakan.
// potong = huruf di satu halaman { teks, x, y, t, ujung }. kolom = letak kolom dari halaman sebelumnya kalau tabelnya bersambung. Hasil: { baris, sisa, kolom }.
export function tabelPdf(potong, kolom = null) {
  let y0 = -1; const kepala = potong.find((a) => JUDUL_KOLOM.gambar.test(a.teks) && a.teks.length < 24 && potong.some((b) => b !== a && Math.abs(b.y - a.y) < a.t * 0.5 && JUDUL_KOLOM.suara.test(b.teks) && b.teks.length < 24));
  if (kepala) { const k = potong.filter((a) => Math.abs(a.y - kepala.y) < kepala.t * 0.5).sort((a, b) => a.x - b.x); y0 = kepala.y; kolom = k.map((a, i) => { if (!i) return { nama: a.teks, x: -Infinity }; const n = new Map(); potong.forEach((b) => { if (b.y > y0 && b.x > k[i - 1].ujung && b.x <= a.x + a.t) n.set(Math.round(b.x), (n.get(Math.round(b.x)) || 0) + 1); }); const [x] = [...n].sort((p, q) => q[1] - p[1] || p[0] - q[0])[0] || [a.x]; return { nama: a.teks, x: x - a.t * 0.5 }; }); }
  if (!kolom) return { baris: [], sisa: potong, kolom: null };
  const ke = (a) => kolom.findLastIndex((k) => a.x >= k.x), isi = potong.filter((a) => a.y > y0 + 1).sort((a, b) => a.y - b.y || a.x - b.x), lintas = isi.find((a) => { const k = kolom[ke(a) + 1]; return k && a.ujung > k.x + a.t * 2 || /^[•▪●◦]/.test(a.teks); }), batas = lintas ? lintas.y - lintas.t * 0.5 : Infinity, dalam = isi.filter((a) => a.y < batas), rows = []; let y = -Infinity;
  // Jarak baris terdekat di kolom yang sama = baris di dalam satu sel. Yang lebih renggang dari itu berarti baris tabel baru.
  const t = dalam[0]?.t || 10, dekat = Math.min(...kolom.flatMap((_, i) => { const l = dalam.filter((a) => ke(a) === i); return l.slice(1).map((a, n) => a.y - l[n].y).filter((v) => v > t * 0.9); })), jarak = dekat > t * 1.6 ? t * 0.9 : dekat * 1.08;
  for (const a of dalam) { if (a.y - y > jarak) rows.push(kolom.map(() => [])); y = a.y; rows.at(-1)[ke(a)].push(a); }
  const sel = (l) => { const b = []; l.forEach((a) => { const z = b.at(-1); if (z && Math.abs(z.y - a.y) < a.t * 0.5) z.teks += (a.x - z.ujung > a.t * 0.16 && !/\s$/.test(z.teks) ? ' ' : '') + a.teks, z.ujung = a.ujung; else b.push({ ...a }); }); return b.reduce((t, x) => t + (!t ? '' : /^[\p{L}][\p{L}\p{N} .'’-]{0,28}(?:\([^)]*\))?\s*:\s/u.test(x.teks) ? '\n' : ' ') + x.teks.trim(), ''); };
  const hasil = tabel([kolom.map((k) => k.nama), ...rows.map((r) => r.map(sel))]).filter(Boolean).map((teks, i) => ({ teks, x: 0, y: (y0 < 0 ? 0 : y0) + i * 0.001, tinggi: kepala?.t || dalam[0]?.t || 10, ujung: 0, utuh: true })); return { baris: hasil, sisa: potong.filter((a) => a.y < y0 - 1 || a.y >= batas), kolom: lintas ? null : kolom };
}
// PDF-nya dibuka, dengan pesan yang jelas kalau terkunci atau terlalu panjang.
export async function bukaPdf(buf, maks = MAKS_HALAMAN) {
  const P = await import('../pustaka/pdf.min.mjs'); P.GlobalWorkerOptions.workerSrc = new URL('../pustaka/pdf.worker.min.mjs', import.meta.url).href;
  const d = await P.getDocument({ data: buf, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise.catch((x) => { throw gagal(/password/i.test(x?.name + x?.message) ? 'PDF-nya dikunci kata sandi. Simpan ulang tanpa kata sandi, lalu coba lagi.' : 'PDF-nya tidak bisa dibuka. Simpan ulang dari aplikasi asalnya, lalu coba lagi.'); });
  if (d.numPages > maks) { d.destroy?.(); throw gagal(`PDF-nya ${d.numPages} halaman. Paling banyak ${maks} halaman sekali masuk, jadi bagi dulu filenya.`); } return d;
}
async function bacaPdf(buf) {
  const d = await bukaPdf(buf);
  try {
    const halaman = []; let kolom = null;
    for (let i = 1; i <= d.numPages; i++) {
      const h = await d.getPage(i), tinggi = h.getViewport({ scale: 1 }).height, potong = (await h.getTextContent()).items.filter((x) => typeof x.str === 'string' && x.str.trim()).map((x) => ({ teks: x.str, x: x.transform[4], y: tinggi - x.transform[5], t: Math.hypot(x.transform[2], x.transform[3]) || x.height, ujung: x.transform[4] + x.width })), T = tabelPdf(potong, kolom), baris = []; kolom = T.kolom;
      for (const x of T.sisa) { const l = baris.at(-1); if (l && Math.abs(l.y - x.y) < x.t * 0.5) { l.teks += (x.x - l.ujung > x.t * 0.16 && !/\s$/.test(l.teks) && !/^\s/.test(x.teks) ? ' ' : '') + x.teks; l.ujung = x.ujung; l.tinggi = Math.max(l.tinggi, x.t); } else baris.push({ teks: x.teks, x: x.x, y: x.y, tinggi: x.t, ujung: x.ujung }); } baris.push(...T.baris);
      halaman.push(baris.map((b) => ({ ...b, teks: rapi(b.teks) })).filter((b) => b.teks).sort((a, b) => a.y - b.y)); h.cleanup();
    }
    return susunPdf(halaman);
  } finally { d.destroy?.(); }
}

// Hasil: { nama, teks }. Isinya selalu teks biasa.
export async function bacaDokumen(f) {
  const nama = String(f.name || '').replace(/\.[a-z0-9]{2,8}$/i, '').slice(0, 60), ujung = /\.([a-z0-9]+)$/i.exec(f.name || '')?.[1]?.toLowerCase() || ''; if (f.size > MAKS_FILE) throw gagal('Filenya terlalu besar. Paling besar 25 MB.'); if (!f.size) throw gagal('Filenya kosong.');
  const buf = await f.arrayBuffer(), awal = new Uint8Array(buf, 0, Math.min(8, buf.byteLength)), pk = awal[0] === 0x50 && awal[1] === 0x4b, pdf = new TextDecoder().decode(awal).startsWith('%PDF'); let teks = '';
  if (pdf) teks = await bacaPdf(buf);
  else if (pk) { const w = await isiZip(buf, 'word/document.xml'); if (w) teks = bacaDocx(w); else if (await isiZip(buf, 'ppt/presentation.xml')) throw gagal('Ini file PowerPoint. Masukkan lewat poster Presentasi di menu Buat, supaya slidenya jadi video.'); else { const o = await isiZip(buf, 'content.xml'); if (!o) throw gagal('File ini belum bisa dibaca. Pakai Word (.docx), PDF, atau teks.'); teks = bacaOdt(o); } }
  else if (ujung === 'doc' || awal[0] === 0xd0 && awal[1] === 0xcf) throw gagal('Ini format Word lama (.doc). Buka di Word atau Google Docs, simpan sebagai .docx, lalu masukkan lagi.');
  else { const b = new Uint8Array(buf); teks = b[0] === 0xff && b[1] === 0xfe ? new TextDecoder('utf-16le').decode(buf) : b[0] === 0xfe && b[1] === 0xff ? new TextDecoder('utf-16be').decode(buf) : (() => { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); } })(); if (/[\u0000-\u0008\u000e-\u001a]/.test(teks.slice(0, 4000))) throw gagal('File ini bukan dokumen teks. Pakai Word (.docx), PDF, atau teks.'); if (/^\s*\{\\rtf/.test(teks)) teks = bacaRtf(teks); }
  teks = teks.replace(/\r\n?/g, '\n').split('\n').map(rapi).join('\n').replace(/\n{3,}/g, '\n\n').trim(); if ((teks.match(/\p{L}/gu) || []).length < 20) throw gagal(pdf ? 'PDF ini berisi gambar hasil pindai, jadi tulisannya tidak terbaca. Salin teksnya dari aplikasi lain, lalu tempel di kotak naskah.' : 'Hampir tidak ada tulisan di file ini.'); return { nama, teks };
}
