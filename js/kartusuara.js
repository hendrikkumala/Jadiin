// Kartu suara: contoh suara tiap tokoh dan narator di tahap Karakter, serta penggabungan dialog satu adegan jadi satu rekaman.
import { simpan } from './simpan.js';
import { mesin, mesinProyek, otomatis, rekamSendiri, bedaMesin, hargaCerita, kartu, pilihanSuara, disetujui, suarakan, kalimatContoh, jadiWav } from './narator.js';
import { simpanBerkas, hapusFoto } from './foto.js';
import { bacaSuara, ukurSuara, jadwalKata } from './film.js';
import { pembicara, ucapan, NARATOR } from './ucap.js';
import { jejak } from './buku.js';
import { PROV, tersambung } from './provider.js';
import { bukaTugas } from './tim.js';
import { el, alat, tombol, tanyaDulu } from './ui.js';

let app = null; // { jalankan, gambarUlang, tombolPutar }
export const pasangKartu = (x) => { app = x; };

// Yang bersuara di episode ini. Kosong kalau semuanya dibacakan narator, atau pengguna merekam sendiri.
export const perluSuara = (e) => { const l = pembicara(e.cerita); return l.length ? [...l, ''] : []; };
export const adaContoh = (p, siapa) => !!(siapa ? p.suara?.[siapa.toLowerCase()] : p.narator)?.acuan;
export const suaraSiap = (p, e) => !otomatis(p) || perluSuara(e).every((s) => adaContoh(p, s));
export const suaraDisetujui = (p, e) => !otomatis(p) || perluSuara(e).every((s) => disetujui(p, s));
export function setujuiSuara(p, e) {
  if (!otomatis(p)) return;
  perluSuara(e).forEach((s) => { if (disetujui(p, s)) return; kartu(p, s).ok = true; jejak(p, `Suara ${s || 'narator'} disetujui`); });
}
// Suaranya diganti: rekaman lama dibuang, kecuali di episode yang videonya sudah selesai. siapa null = semua suara.
function lepas(p, siapa) {
  const buang = [];
  p.episode.forEach((e) => { if (e.videoOk) return; e.cerita?.adegan.forEach((a) => { if (a.suara && (siapa === null || ucapan(a).some((x) => x.siapa === siapa))) { buang.push(a.suara.id); delete a.suara; e.suaraOk = false; } }); });
  hapusFoto(buang);
}
const terdampak = (p, siapa) => { let n = 0, s = 0; p.episode.forEach((e) => { const l = (e.cerita?.adegan || []).filter((a) => a.suara && (siapa === null || ucapan(a).some((x) => x.siapa === siapa))).length; if (e.videoOk) s += l ? 1 : 0; else n += l; }); return `${n ? ` ${n} adegan harus dibacakan ulang.` : ''}${s ? ` ${s} episode yang videonya sudah selesai tidak berubah, jadi suaranya akan berbeda dari episode berikutnya.` : ''}`; };

export function buatContoh(p, e, siapa) {
  const sedang = new Set(siapa.map((s) => `u${s}`));
  return app.jalankan(p, e, 'mik', siapa.length > 1 ? 'Membuat contoh suara' : `Membuat contoh suara ${siapa[0] || 'narator'}`, async (o) => {
    await pilihanSuara(p); // mengunci model suara proyek ini dulu
    for (const s of siapa) await pilihanSuara(p, s, arahBawaan(e, s));
    const antre = [...siapa], salah = [];
    const pekerja = async () => {
      while (antre.length && !o.signal.aborted) {
        const s = antre.shift(), k = kartu(p, s);
        k.arah ||= arahBawaan(e, s);
        try {
          const teks = kalimatContoh(s), h = await suarakan(p, teks, { ...o, siapa: s, contoh: true });
          o.tagih(h.biaya);
          if (!ukurSuara(await bacaSuara(h.blob)).keras) throw Object.assign(new Error('Suaranya kosong. Coba lagi.'), { kind: 'rusak' });
          const lama = k.acuan?.id;
          k.acuan = { id: await simpanBerkas(h.blob), teks }; k.ok = false; e.karakterOk = false;
          simpan(p, e); hapusFoto([lama]);
        } catch (x) { salah.push(x); if (!['rusak', 'sibuk', 'lama'].includes(x.kind)) antre.length = 0; }
        sedang.delete(`u${s}`); o.segar();
      }
    };
    await Promise.all([pekerja(), pekerja()]);
    if (salah.length) throw salah[0];
  }, sedang, 'narator');
}
const arahBawaan = (e, s) => (s ? e.cerita.karakter.find((k) => k.nama === s)?.suara || '' : '');
// Dipasang di kartu tokoh. siapa '' = narator.
export function kartuSuara(p, e, siapa, k) {
  if (!otomatis(p)) return null;
  const c = (siapa ? p.suara?.[siapa.toLowerCase()] : p.narator) || {}, ada = !!c.acuan, ok = disetujui(p, siapa), id = `suara-${siapa || 'narator'}`, nama = siapa || 'narator';
  if (k) return el('div', { class: 'suaratokoh' }, el('h4', {}, 'Suara'), el('p', {}, k.sedang.has(`u${siapa}`) ? 'Contoh suaranya sedang dibuat.' : ada ? 'Contoh suaranya sudah ada.' : 'Belum ada contoh suara.'));
  const arah = el('input', { id, class: 'isi', maxlength: 160, value: c.arah ?? arahBawaan(e, siapa), placeholder: siapa ? 'anak laki-laki, suara tinggi dan ceria' : 'perempuan dewasa, hangat dan lembut', onchange: () => { kartu(p, siapa).arah = arah.value.trim(); simpan(p, e); } });
  const buat = () => { kartu(p, siapa).arah = arah.value.trim(); buatContoh(p, e, [siapa]); };
  const ganti = () => (ok ? tanyaDulu(`Ganti suara ${nama}?${terdampak(p, siapa)}`, 'Ganti suara', () => { lepas(p, siapa); jejak(p, `Suara ${nama} diganti`); buat(); }) : buat());
  const pilih = el('div', { hidden: true });
  pilihanSuara(p, siapa, arahBawaan(e, siapa)).then((s) => {
    if (!s || s.daftar.length < 2) return;
    const l = el('select', { id: `${id}-pilih`, class: 'kotakpilih', 'aria-label': `Pilihan suara ${nama}`, onchange: () => { const baru = l.value, pasang = () => { kartu(p, siapa).suara = baru; buat(); }; if (ok) { l.value = s.kini; tanyaDulu(`Ganti suara ${nama}?${terdampak(p, siapa)}`, 'Ganti suara', () => { lepas(p, siapa); jejak(p, `Suara ${nama} diganti`); pasang(); }); } else pasang(); } }, s.daftar.map(([v, n]) => el('option', { value: v }, n)));
    l.value = s.kini; pilih.append(l); pilih.hidden = false;
  }).catch(() => {});
  return el('div', { class: 'suaratokoh' }, el('h4', {}, 'Suara', ok ? el('span', { class: 'k0' }, 'Terkunci untuk semua episode') : null),
    ok ? el('p', {}, c.arah || 'Dipakai di episode sebelumnya.') : [el('label', { for: id }, 'Seperti apa suaranya?'), arah], pilih,
    el('div', { class: 'aksi' }, ada ? app.tombolPutar('Dengarkan', [c.acuan.id]) : null, ok ? tombol('Ganti suara', ganti, 'tautan') : tombol(ada ? 'Cari suara lain' : 'Buat contoh suara', ganti, ada ? 'biasa' : 'utama')));
}
export function kartuNarator(p, e, k) {
  if (!otomatis(p) || !perluSuara(e).length) return null;
  return el('article', { class: 'narator' }, el('figure', {}, alat('mik')), el('div', {}, el('h3', {}, NARATOR), el('p', {}, 'Yang bercerita di sela-sela dialog.'), kartuSuara(p, e, '', k)));
}
export function tombolContoh(p, e, k) {
  if (k || !otomatis(p)) return null;
  const l = perluSuara(e).filter((s) => !adaContoh(p, s)), h = hargaCerita(p);
  return l.length > 1 ? tombol(`Buat ${l.length} contoh suara${h ? ` (paling banyak ${h})` : ''}`, () => buatContoh(p, e, l)) : null;
}

// ---------- Model suara proyek ----------
export function catatanMesin(p, e, k) {
  if (rekamSendiri() || k) return null;
  const m = mesinProyek(p), putus = !tersambung(m.prov);
  if (!bedaMesin(p) && !putus) return null;
  const baru = mesin(), bisa = bedaMesin(p) && tersambung(baru.prov);
  return el('div', { class: 'tawar' }, el('p', {}, putus ? `Suara proyek ini dibuat dengan ${m.nama} dari ${PROV[m.prov].nama}, yang belum tersambung. Sambungkan supaya suaranya tetap sama.` : `Proyek ini tetap memakai ${m.nama} supaya suaranya sama di semua episode, walau Narator di timmu sekarang ${baru.nama}.`),
    putus ? el('a', { class: 'biasa', href: '#/tim', onclick: () => bukaTugas('narator') }, 'Sambungkan') : null,
    bisa ? tombol(`Ganti ke ${baru.nama}`, () => tanyaDulu(`Ganti model suara proyek ini ke ${baru.nama}? Suara semua tokoh dan narator harus dipilih dan disetujui lagi.${terdampak(p, null)}`, 'Ganti semua suara', () => gantiMesin(p, e)), 'biasa') : null);
}
function gantiMesin(p, e) {
  const lama = mesinProyek(p).nama, buang = [p.narator?.acuan?.id, ...Object.values(p.suara || {}).map((x) => x.acuan?.id)];
  lepas(p, null); hapusFoto(buang);
  p.narator = p.narator?.arah ? { arah: p.narator.arah } : {};
  Object.values(p.suara || {}).forEach((x) => { delete x.acuan; delete x.suara; delete x.ok; });
  p.episode.forEach((x) => { if (!x.videoOk && x.cerita && perluSuara(x).length) x.karakterOk = false; });
  jejak(p, `Model suara diganti dari ${lama} ke ${mesin().nama}`);
  simpan(p, e); app.gambarUlang();
}

// ---------- Dialog satu adegan ----------
const HZ = 48000, JEDA = 0.26, KERAS = 0.09;
// Tiap ucapan dibuat dengan suara orangnya, disamakan kerasnya, lalu disambung. Hasilnya sama bentuknya dengan rekaman biasa.
export async function bacaDialog(p, a, o) {
  const potong = [];
  for (const x of ucapan(a)) {
    const h = await suarakan(p, x.teks, { ...o, siapa: x.siapa });
    o.tagih(h.biaya);
    const buf = await bacaSuara(h.blob), u = ukurSuara(buf);
    if (!u.keras) throw Object.assign(new Error('Suaranya kosong. Coba lagi.'), { kind: 'rusak' });
    potong.push({ buf, u, kata: jadwalKata(x.teks, h.kata, u) });
  }
  const n = potong.reduce((s, x) => s + x.u.sampai - x.u.dari + JEDA, 0.1), pcm = new Int16Array(Math.ceil(n * HZ)), kata = [];
  let t = 0.05;
  for (const { buf, u, kata: w } of potong) {
    const d = buf.getChannelData(0), a0 = Math.round(u.dari * HZ), z = Math.min(d.length, Math.round(u.sampai * HZ)), mulai = Math.round(t * HZ), tepi = HZ * 0.012;
    let puncak = 0;
    for (let i = a0; i < z; i++) puncak = Math.max(puncak, Math.abs(d[i]));
    const g = Math.min(4, KERAS / u.keras, 0.95 / (puncak || 1));
    for (let i = a0; i < z; i++) pcm[mulai + i - a0] = d[i] * g * Math.min(1, (i - a0) / tepi, (z - i) / tepi) * 32767;
    w.forEach((k) => kata.push([k.teks, k.dari - u.dari + t, k.sampai - u.dari + t]));
    t += u.sampai - u.dari + JEDA;
  }
  return { blob: jadiWav(new Blob([pcm]), HZ), kata, biaya: 0 };
}
