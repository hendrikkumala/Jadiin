// Layar isian template Prewedding: data pasangan, kehidupan yang dilewati, dan suasananya.
import { ambil, simpan, buatId, episodeBaru, tim } from './simpan.js';
import { GAYA } from './gaya.js';
import { GERAK } from './gerak.js';
import { SUASANA_PW, JUMLAH_REKAM, BATAS_AKSI, BENDA, GAUN, nyata, aksi, BATAS, CONTOH, CONTOH_AKSI, lamaPw, lamaAksi, jumlahGambar, jumlahDetail, angkaTahun } from './zaman.js';
import { bacaCiri } from './prewed.js';
import { NADA, momenOf, namaMomen } from './momen.js';
import { bahanIdePasangan } from './naskahmomen.js';
import { kotakMau, lupakanIde, ambilBiayaIde } from './kotakmau.js';
import { larangan } from './mau.js';
import { kolomDurasi, ukuranDurasi } from './durasi.js';
import { LAMA_SALAM } from './salam.js';
import { tawaranAi } from './klip.js';
import { tersambung, uang } from './provider.js';
import { kiraPrewed, kiraVideo } from './tim.js';
import { memakai as saldoGratis } from './gratis.js';
import { sambungDulu } from './sambung.js';
import { sesi } from './perangkat.js';
import { MAKS_FOTO, IZIN, KET_IZIN, titipFoto, lunas, buangTitipan, masihTitip, pilihFoto } from './wajah.js';
import { barisFoto, saranMesin } from './kartuwajah.js';
import { el, alat, tombol, tumbuh } from './ui.js';

// [id, nama, icon, keterangan]. zaman dan aksi = e.pw (js/zaman.js); temu dan kisah = e.momen (js/momen.js).
export const TEMPLAT_PW = [['zaman', 'Beberapa kehidupan', 'cincin', 'Bertemu lagi di setiap zaman'], ['aksi', 'Aksi romantis', 'pedang', 'Film laga, dengan narator'], ['temu', 'Kisah kalian bertemu', 'bingkai', 'Dari pertama kenal sampai menikah'], ['kisah', 'Custom', 'pensil', 'Dunia dan ceritanya bebas']];
const MAUNYA = {
  zaman: 'Di semua kehidupan dia selalu telat. Ketemu aslinya di kedai kopi karena pesanan tertukar.', aksi: 'Dulu kami satu klub panahan. Masukkan adegan memanah. Jangan ada kuda.',
  temu: 'Kenal di kereta malam ke Solo karena salah duduk. Dua tahun cuma berteman. Dia melamar di peron yang sama.', kisah: 'Road trip naik mobil tua keliling Jawa, mogok di tengah sawah, lalu malah piknik. Lucu dan hangat.',
};
const DRAF = 'jadiin.draf.prewed', GAYA_PW = ['lukis', 'anime', 'dongeng', '3d', 'komik'];
const zamanAwal = (hasil) => (hasil === 'aksi' ? CONTOH_AKSI.slice(0, 4) : [0, 1, 2, 3, 9].map((i) => CONTOH[i])).map(([tempat, tahun]) => ({ tempat, tahun }));
const awal = () => ({ untuk: '', templat: 'zaman', suasanaTeks: '', bendaTeks: '', gaunTeks: '', nada: 'haru', durasi: '45', orang: [{ nama: '', jk: 'p', ciri: '' }, { nama: '', jk: 'l', ciri: '' }], zaman: zamanAwal(''), suasana: 'lucu', benda: 'pita', gaun: 'putih', hasil: 'kartun', komposisi: '', layar: '', rekam: true, gaya: 'lukis', gerak: '', tanggal: '', cerita: '' });
// Persetujuan tidak disimpan di draf: ditanya lagi tiap kali app dibuka.
let d = awal(), setuju = false, setujuWajah = [false, false], sibuk = -1, henti = null;
try { d = { ...d, ...JSON.parse(sesi.getItem(DRAF)) }; } catch {}
const simpanDraf = () => { try { sesi.setItem(DRAF, JSON.stringify(d)); } catch {} };
const berdua = () => d.templat === 'temu' || d.templat === 'kisah'; // satu cerita biasa dengan pasangannya sebagai tokoh
// film = orangnya seperti sungguhan, jadi berlaku aturan pemeran dan wajah asli.
const film = () => d.hasil !== 'kartun', laga = () => d.hasil === 'aksi', direkam = () => film() && !berdua() && d.rekam, luas = () => d.templat === 'zaman' && !laga() && d.komposisi === 'film', denganFoto = (o) => film() && !d.untuk && !!o.asli;
const gerakKini = () => (film() && !berdua() ? 'video' : '') || d.gerak || (tim().pilih.video.prov === 'jadiin' ? 'gambar' : 'semi');

// Mengembalikan [pesan, id isian yang salah], atau null kalau sudah lengkap.
function kurang() {
  for (const [i, o] of d.orang.entries()) {
    if (!o.nama.trim()) return [`Isi dulu nama ${i ? 'orang kedua' : 'orang pertama'}.`, `pn${i}`];
    if (!d.untuk && !film() && o.ciri.trim().length < 15) return [`Ciri ${o.nama.trim()} belum cukup. Baca dari foto, atau tulis rambut, wajah, dan umurnya.`, `pc${i}`];
  }
  for (const [i, o] of d.orang.entries()) {
    if (!denganFoto(o)) continue;
    if (!setujuWajah[i]) return [`Centang dulu persetujuan untuk foto ${o.nama.trim()}.`, `pi${i}`];
    if (!o.foto?.length) return [`Pilih foto ${o.nama.trim()} dulu, atau pakai orang rekaan.`, `pf${i}`];
  }
  if (d.orang[0].nama.trim().toLowerCase() === d.orang[1].nama.trim().toLowerCase()) return ['Namanya sama. Bedakan sedikit supaya tidak tertukar.', 'pn1'];
  if (berdua() && d.cerita.trim().length < 10) return [d.templat === 'temu' ? 'Tulis dulu kisah kalian, pendek juga boleh.' : 'Tulis dulu maunya seperti apa, atau ketuk Carikan ide.', 'pw-cerita'];
  if (berdua()) return null;
  for (const f of ['suasana', 'benda', 'gaun']) if (d[f] === 'sendiri' && !d[`${f}Teks`].trim() && (f === 'suasana' ? !laga() : f === 'benda' ? laga() : !direkam())) return [`Tulis dulu ${{ suasana: 'suasananya', benda: 'benda pengikatnya', gaun: 'baju pengantinnya' }[f]}.`, `pw-${f}Teks`];
  if (laga() && d.zaman.length > BATAS_AKSI) return [`Aksi romantis paling banyak ${BATAS_AKSI} kehidupan. Hapus dulu ${d.zaman.length - BATAS_AKSI}.`, 'zt0'];
  for (const [i, z] of d.zaman.entries()) {
    if (!z.tempat.trim()) return [`Isi tempat kehidupan ke-${i + 1}.`, `zt${i}`];
    if (angkaTahun(z.tahun) === null) return [`Isi tahun kehidupan ke-${i + 1}, misalnya 1812.`, `zh${i}`];
  }
  if (direkam() && !setuju) return ['Centang dulu persetujuan untuk rekaman kalian.', 'izin'];
  return null;
}
function mulai(app, pesan) {
  const k = kurang();
  if (k) { pesan.textContent = k[0]; document.getElementById(k[1])?.focus(); return; }
  if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
  const lama = d.untuk && ambil(d.untuk), gerak = gerakKini(), rapi = (t) => t.trim().replace(/\s+/g, ' '), nama = d.orang.map((o) => rapi(o.nama));
  const larang = larangan(d.cerita), m = berdua() && { jenis: d.templat, untuk: nama.join(' & '), dari: '', angka: '', acara: '', cerita: d.cerita.trim(), ciri: '', nada: d.nada, tanggal: d.tanggal, musik: larang.musik ? 'tanpa' : momenOf(d.templat)[4], hias: momenOf(d.templat)[5], ikut: { hias: true, ...(!larang.musik && { musik: true }) } };
  const sendiri = (f) => (d[f] === 'sendiri' ? { [`${f}Teks`]: rapi(d[`${f}Teks`]) } : {}), biaya = ambilBiayaIde();
  const e = m ? { ...episodeBaru(namaMomen(m)), gerak, momen: m } : { ...episodeBaru(`Prewedding ${nama.join(' & ')}`), gerak, pw: { zaman: d.zaman.map((z) => ({ tempat: rapi(z.tempat), tahun: rapi(z.tahun) })), suasana: laga() ? 'romantis' : d.suasana, ...(!laga() && sendiri('suasana')), tanggal: d.tanggal, cerita: d.cerita.trim(), ...(luas() && { komposisi: true }), ...(direkam() ? { rekam: true } : { gaun: d.gaun, ...sendiri('gaun') }), ...(laga() && { aksi: true, benda: d.benda, ...sendiri('benda') }) } };
  if (biaya) e.biaya = biaya;
  const asli = d.orang.map((o, i) => (denganFoto(o) ? [nama[i].toLowerCase(), [...o.foto]] : null)).filter(Boolean), dipakai = asli.flatMap(([, l]) => l), sisa = d.orang.flatMap((o) => o.foto || []).filter((x) => !dipakai.includes(x));
  const p = lama || { id: buatId(), dibuat: Date.now(), nama: `Prewedding ${nama.join(' & ')}`.slice(0, 60), templat: 'prewedding', pasangan: d.orang.map((o, i) => ({ nama: nama[i], jk: o.jk, ciri: denganFoto(o) ? rapi(o.ciriFoto || '') : film() ? (o.hijab && o.jk === 'p' ? 'Berhijab' : '') : rapi(o.ciri) })), jenis: m ? 'romantis' : 'inspiratif', durasi: m ? d.durasi : '45', gaya: m && film() ? 'nyata' : film() ? 'film' : d.gaya, gayaTeks: '', gerak, ucap: false, ...(d.layar && { bentuk: d.layar }), ...(laga() && { narator: { arah: `${d.orang[0].jk === 'l' ? 'laki-laki' : 'perempuan'} Indonesia akhir 20-an, hangat dan dekat` } }), ...(asli.length && { izin: Date.now(), wajah: Object.fromEntries(asli) }), tokoh: [], foto: {}, episode: [] };
  // Di kisah biasa pasangannya jadi "bahan sendiri": nama dan cirinya dikunci, dan keduanya wajib muncul di ceritanya.
  if (m && !lama) p.bahan = p.pasangan.map((o) => ({ id: buatId(), jenis: 'tokoh', nama: o.nama, teks: `${o.jk === 'l' ? 'Laki-laki' : 'Perempuan'} dewasa. ${o.ciri}`.trim(), en: '', foto: [], ...(p.wajah?.[o.nama.toLowerCase()] && { asli: true }) }));
  p.episode.push(e);
  if (!simpan(p)) { p.episode.pop(); pesan.textContent = 'Penyimpanan perangkat penuh atau dimatikan, jadi belum bisa disimpan.'; return; }
  lunas(dipakai); if (sisa.length) buangTitipan(sisa);
  d = awal(); setuju = false; setujuWajah = [false, false]; simpanDraf(); lupakanIde('prewed');
  app.mulai(p, e);
}
const alamat = () => `#/prewed${d.untuk ? `/${d.untuk}` : ''}`;

// Pemeran dari foto: tiap foto dicek Pemeriksa dulu (satu wajah, dewasa, jelas), baru disimpan.
function isiFoto(i, ulang, kabari) {
  const o = d.orang[i], ids = o.foto = o.foto || [];
  const tambah = () => {
    if (!setujuWajah[i]) { kabari('Centang dulu persetujuannya.', true); document.getElementById(`pi${i}`)?.focus(); return; }
    if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
    pilihFoto(async (file) => {
      sibuk = i; henti = new AbortController(); ulang();
      let kabar = '', salah = false;
      try {
        const ciri = await bacaCiri(file, o.jk, { signal: henti.signal }, true);
        o.foto = [...o.foto, await titipFoto(file)]; if (o.foto.length === 1) o.ciriFoto = ciri;
        kabar = o.foto.length < MAKS_FOTO ? 'Fotonya bagus. Tambah satu foto dari sudut lain supaya makin mirip, boleh dilewati.' : 'Fotonya sudah cukup.';
      } catch (x) { salah = true; kabar = x.kind ? x.message : 'Fotonya gagal dibaca. Coba lagi.'; if (!x.kind) console.warn(x); }
      sibuk = -1; simpanDraf(); ulang(); kabari(kabar, salah);
    });
  };
  return [el('label', { class: 'izin' }, el('input', { id: `pi${i}`, type: 'checkbox', checked: setujuWajah[i], disabled: sibuk === i, onchange: (x) => { setujuWajah[i] = x.target.checked; } }), el('span', {}, IZIN)),
    barisFoto(ids, { id: `pf${i}`, nama: o.nama.trim(), sibuk: sibuk === i, mati: false, tambah, buang: (n) => { buangTitipan([ids[n]]); o.foto = ids.filter((_, j) => j !== n); if (!o.foto.length) o.ciriFoto = ''; simpanDraf(); ulang(); } }),
    sibuk === i ? el('div', { class: 'aksi' }, tombol('Berhenti', () => henti?.abort())) : null, el('p', { class: 'petunjuk' }, 'Satu orang per foto, wajahnya terang dan menghadap depan. Semua foto harus orang yang sama.')];
}
function kartuOrang(i, ulang, segmen) {
  const o = d.orang[i], tetap = !!d.untuk, pesan = el('p', { role: 'status' }), apa = i ? 'kedua' : 'pertama';
  const nama = el('input', { id: `pn${i}`, class: 'isi', maxlength: 24, autocomplete: 'off', value: o.nama, disabled: tetap, placeholder: i ? 'Raka' : 'Sekar', oninput: () => { o.nama = nama.value; simpanDraf(); } });
  const jk = el('select', { id: `pj${i}`, class: 'kotakpilih', disabled: tetap, onchange: () => { o.jk = jk.value; simpanDraf(); if (film()) ulang(); } }, [['p', 'Perempuan'], ['l', 'Laki-laki']].map(([v, n]) => el('option', { value: v }, n)));
  jk.value = o.jk;
  const ciri = el('textarea', { id: `pc${i}`, rows: 3, maxlength: 600, value: o.ciri, disabled: tetap || sibuk === i, placeholder: i ? 'Akhir 20-an, kacamata bulat, rambut hitam pendek berombak, janggut tipis' : 'Akhir 20-an, rambut hitam sebahu dengan poni, tahi lalat di bawah mata kanan', oninput: () => { o.ciri = ciri.value; tumbuh(ciri); simpanDraf(); } });
  const foto = () => {
    if (!setuju) { pesan.className = 'salah'; pesan.textContent = 'Centang dulu persetujuannya di atas.'; document.getElementById('izin')?.focus(); return; }
    if (!tersambung(tim().pilih.penulis.prov)) { sambungDulu({ jenis: 'buka', ke: alamat() }); return; }
    const f = el('input', { type: 'file', accept: 'image/*' });
    f.onchange = async () => {
      if (!f.files[0]) return;
      sibuk = i; henti = new AbortController(); ulang();
      let kabar = '', salah = false;
      try { o.ciri = await bacaCiri(f.files[0], o.jk, { signal: henti.signal }); kabar = 'Cek cirinya, lalu perbaiki kalau ada yang kurang pas.'; } catch (x) { salah = true; kabar = x.kind ? x.message : 'Fotonya gagal dibaca. Coba lagi.'; if (!x.kind) console.warn(x); }
      sibuk = -1; simpanDraf(); ulang();
      kabari(kabar, salah);
    };
    f.click();
  };
  pesan.id = `ps${i}`; if (sibuk === i) pesan.textContent = denganFoto(o) ? 'Memeriksa fotonya' : 'Membaca ciri dari fotonya';
  const kabari = (t, salah) => { const s = document.getElementById(`ps${i}`); if (s) { s.textContent = t; s.className = salah ? 'salah' : 'k0'; } };
  const pemeran = () => [segmen(`wajah${i}`, 'Wajahnya', [['rekaan', 'Orang rekaan', 'Wajahnya dikarang AI, bukan orang sungguhan.'], ['foto', 'Dari foto', `Dibuat mirip orang di fotomu, lalu dipakai di semua ${berdua() ? 'adegan' : 'kehidupan'}.`]], o.asli ? 'foto' : 'rekaan', (v) => { o.asli = v === 'foto'; setujuWajah[i] = false; }),
    o.asli ? isiFoto(i, ulang, kabari) : o.jk === 'p' ? el('label', { class: 'saklar' }, el('input', { id: `ph${i}`, type: 'checkbox', checked: !!o.hijab, onchange: (x) => { o.hijab = x.target.checked; simpanDraf(); } }), el('span', {}), 'Pemerannya berhijab') : null];
  return el('fieldset', { class: 'orangpw' }, el('legend', {}, `Orang ${apa}`),
    el('div', { class: 'duaisi' }, el('div', {}, el('label', { for: `pn${i}` }, 'Nama panggilan'), nama), el('div', {}, el('label', { for: `pj${i}` }, film() ? 'Pemerannya' : 'Digambar sebagai'), jk)),
    tetap ? el('p', {}, film() ? 'Pemerannya sama dengan versi sebelumnya.' : 'Wajahnya memakai gambar yang sudah disetujui.')
      : film() ? pemeran() : [el('label', { for: `pc${i}` }, 'Ciri wajahnya'), ciri, el('div', { class: 'aksi' }, tombol(o.ciri.trim() ? 'Baca foto lain' : 'Baca dari foto', foto, 'biasa', { disabled: sibuk >= 0 }), sibuk === i ? tombol('Berhenti', () => henti?.abort()) : null)], pesan);
}
function barisZaman(z, i, ulang, hitung) {
  const isi = (f, id, attr) => { const t = el('input', { id, class: 'isi', autocomplete: 'off', value: z[f], oninput: () => { z[f] = t.value; if (f === 'tempat') { const c = (laga() ? CONTOH_AKSI : CONTOH).find(([n]) => n === t.value); if (c) { z.tahun = c[1]; document.getElementById(`zh${i}`).value = c[1]; } } simpanDraf(); hitung(); }, ...attr }); return t; };
  return el('li', {}, el('b', { class: 'no', 'aria-hidden': 'true' }, String(i + 1)),
    isi('tempat', `zt${i}`, { maxlength: 60, list: 'tempatpw', placeholder: 'Kota, negara', 'aria-label': `Tempat kehidupan ke-${i + 1}` }), isi('tahun', `zh${i}`, { maxlength: 8, placeholder: 'Tahun', 'aria-label': `Tahun kehidupan ke-${i + 1}` }),
    d.zaman.length > BATAS[0] ? tombol('Hapus', () => { d.zaman.splice(i, 1); simpanDraf(); ulang(); }, 'tautan', { 'aria-label': `Hapus kehidupan ke-${i + 1}` }) : null);
}
// Ganti template: contoh kehidupannya ikut berganti, asal belum diubah pengguna.
function gantiTemplat(v) {
  const bawaan = JSON.stringify(d.zaman) === JSON.stringify(zamanAwal(d.hasil));
  d.templat = v; d.hasil = v === 'aksi' ? 'aksi' : d.hasil === 'nyata' && (v === 'temu' || v === 'kisah') ? 'nyata' : 'kartun';
  if (bawaan) d.zaman = zamanAwal(d.hasil);
  d.rekam = false; setuju = false; setujuWajah = [false, false]; lupakanIde('prewed'); simpanDraf();
}
// Isian awal di halaman depan.
export function awalPrewed(ulang) {
  if (d.untuk) { d = awal(); setuju = false; setujuWajah = [false, false]; simpanDraf(); }
  const kisah = el('select', { id: 'pw-templatnya', class: 'kotakpilih', onchange: () => { gantiTemplat(kisah.value); ulang(); document.getElementById('pw-templatnya')?.focus({ preventScroll: true }); } }, TEMPLAT_PW.map(([v, n]) => el('option', { value: v }, n)));
  kisah.value = d.templat;
  return { teks: 'Lanjut isi data kalian', isi: [el('div', {}, el('label', { for: 'pw-templatnya' }, 'Kisahnya'), kisah), ...[0, 1].map((i) => { const o = d.orang[i], t = el('input', { id: `pn${i}`, class: 'isi', maxlength: 24, autocomplete: 'off', value: o.nama, placeholder: i ? 'Raka' : 'Sekar', oninput: () => { o.nama = t.value; simpanDraf(); } }); return el('div', {}, el('label', { for: `pn${i}` }, i ? 'dan' : 'Nama kalian'), t); })] };
}
// Versi baru meneruskan template dan isian episode terakhirnya.
function lanjutan(p) {
  const e = p.episode.at(-1), m = e?.momen, pw = e?.pw;
  return { templat: m ? m.jenis : p.episode.some(aksi) ? 'aksi' : 'zaman', cerita: (m || pw)?.cerita || '', tanggal: (m || pw)?.tanggal || '', ...(m && { nada: m.nada }), ...(pw && { komposisi: pw.komposisi ? 'film' : '', suasana: pw.suasana, suasanaTeks: pw.suasanaTeks || '', ...(pw.gaun && { gaun: pw.gaun }), gaunTeks: pw.gaunTeks || '' }) };
}
// Draf kosong, atau isian episode terakhir kalau membuat versi baru dari proyek p.
function muat(p) { d = { ...awal(), untuk: p?.id || '', ...(p && { orang: p.pasangan.map((o) => ({ ...o })), gaya: p.gaya, layar: p.bentuk || '', durasi: p.durasi, hasil: p.gaya === 'nyata' ? 'nyata' : !nyata(p) ? 'kartun' : p.episode.some(aksi) ? 'aksi' : 'film', ...lanjutan(p) }) }; d.zaman = d.zaman || zamanAwal(d.hasil); lupakanIde('prewed'); if (laga()) { d.zaman = zamanAwal('aksi'); d.rekam = false; const x = p.episode.findLast(aksi).pw; d.benda = x.benda; d.bendaTeks = x.bendaTeks || ''; } setuju = false; simpanDraf(); }
// Pegangan untuk chat Produser (js/pandu.js): draf, pemeriksaan, dan cara mulai yang sama dengan formulir ini.
// Wajah asli dan rekaman sendiri butuh persetujuan di formulirnya, jadi dari chat selalu orang rekaan.
export const peganganPrewed = { muat, d: () => d, simpan: simpanDraf, kurang, mulai, ganti: gantiTemplat, kira: () => (berdua() ? kiraVideo(d.durasi, d.untuk ? 0 : 2, gerakKini()) : kiraPrewed(d.zaman.length, gerakKini(), d.untuk ? 0 : 2, direkam(), laga(), luas())) };
// app = { mulai(p, e), ulang() }
export function layarPrewed(layar, id, app) {
  const lama = id && ambil(id), p = lama?.templat === 'prewedding' ? lama : null, ulang = app.ulang;
  if ((d.untuk || '') !== (p?.id || '')) muat(p);
  d.orang.forEach((o) => { if (o.foto) o.foto = masihTitip(o.foto); });
  document.title = 'Prewedding - Jadiin';
  const pesan = el('p', { role: 'status', class: 'salah' }), kira = el('p', { class: 'siapa', id: 'kirapw' });
  const hitung = () => {
    pesan.textContent = ''; const saran = document.getElementById('saranlayar'); if (saran) saran.hidden = !!d.layar;
    if (berdua()) {
      const awalan = `Videonya kira-kira ${Math.round(Number(d.durasi) + LAMA_SALAM)} detik, dari ${ukuranDurasi(d.durasi).adegan} adegan.`; kira.textContent = awalan;
      if (tersambung(tim().pilih.penulis.prov)) kiraVideo(d.durasi, p ? 0 : 2, gerakKini()).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${awalan} ${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
      return;
    }
    const n = d.zaman.length, lamanya = Math.round(laga() ? lamaAksi(n) : lamaPw(n, film(), luas(), direkam())), detail = luas() ? jumlahDetail(n, direkam()) : 0, awalan = film() ? `Videonya ${lamanya} detik, dari ${[`${jumlahGambar(n, d.rekam, laga(), luas()) - detail} adegan video AI`, detail && `${detail} gambar detail`, d.rekam && `${JUMLAH_REKAM} rekaman kalian`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' dan $1')}.${laga() && tim().pilih.narator.prov === 'jadiin' ? ' Naratornya kamu rekam sendiri, atau pilih teks saja.' : ''}` : `Videonya ${lamanya} detik, dari ${jumlahGambar(n, false, false, luas())} gambar${gerakKini() === 'semi' ? ` dan ${n} adegan video` : ''}.`;
    kira.textContent = awalan;
    if (tersambung(tim().pilih.penulis.prov)) kiraPrewed(n, gerakKini(), p ? 0 : 2, direkam(), laga(), luas()).then((h) => { if (h !== null && kira.isConnected) kira.textContent = `${awalan} ${film() && tim().pilih.video.prov !== 'openrouter' ? `Belum termasuk video AI-nya. ` : ''}${h ? (saldoGratis() && tim().paket === 'gratis' ? `Memakai ±${uang(h)} dari saldo gratis Pollinations-mu.` : `Kira-kira ${uang(h)} dari saldo providermu.`) : 'Tim ini gratis.'}`; }).catch(() => {});
  };
  const pilih = (nama, judul, opsi, nilai = d[nama]) => { const s = el('select', { id: `pw-${nama}`, onchange: () => { const dulu = d[nama]; d[nama] = s.value; simpanDraf(); hitung(); if ([dulu, s.value].includes('sendiri')) { ulang(); document.getElementById(s.value === 'sendiri' ? `pw-${nama}Teks` : `pw-${nama}`)?.focus({ preventScroll: true }); } } }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = nilai; return el('label', {}, judul, s); };
  // Dua pilihan yang mengubah isi layarnya. Teks di bawahnya menjelaskan pilihan yang sedang aktif.
  const segmen = (nama, judul, opsi, nilai, f) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: nama, value: v, checked: v === nilai, onchange: () => { f(v); simpanDraf(); ulang(); document.querySelector(`[name=${nama}]:checked`)?.focus({ preventScroll: true }); } }), el('span', {}, n)))), el('p', {}, opsi.find(([v]) => v === nilai)[2]));
  // Pilihan "Tulis sendiri" membuka satu kotak di bawahnya.
  const tulisSendiri = (f, judul, contoh, maks) => { if (d[f] !== 'sendiri') return null; const t = el('input', { id: `pw-${f}Teks`, class: 'isi', maxlength: maks, autocomplete: 'off', value: d[`${f}Teks`], placeholder: contoh, oninput: () => { d[`${f}Teks`] = t.value; simpanDraf(); hitung(); } }); return el('div', { class: 'tulissendiri' }, el('label', { for: `pw-${f}Teks` }, judul), t); };
  const gantiHasil = (v) => { d.rekam = v === 'film'; d.hasil = v; setuju = false; setujuWajah = [false, false]; };
  const hasil = p || laga() ? null : berdua() ? segmen('hasilpw', 'Hasilnya', [['kartun', 'Kartun', 'Kalian digambar jadi kartun yang mirip. Paling hemat.'], ['nyata', 'Seperti foto', 'Gambarnya seperti foto sungguhan. Pemerannya orang rekaan, atau wajah kalian dari foto.']], d.hasil, gantiHasil) : segmen('hasilpw', 'Hasilnya', [['kartun', 'Kartun', 'Wajahnya kartun yang mirip kalian. Paling hemat.'], ['film', 'Film realistis', 'Seperti film sungguhan, semua adegannya video. Pemerannya orang rekaan, atau wajah kalian dari foto.']], d.hasil, gantiHasil);
  const kini = film() && !berdua() ? segmen('kinipw', 'Kehidupan sekarang dan penutupnya', [['sendiri', 'Rekaman kalian', 'Kalian tampil sendiri. Rekam 4 video pendek dengan HP, petunjuknya dibuatkan. Rekamannya tidak dikirim ke AI.'], ['rekaan', 'Dibuat AI', 'Pemerannya sama dengan di kehidupan lalu, jadi kalian tidak perlu merekam apa pun.']], d.rekam ? 'sendiri' : 'rekaan', (v) => { d.rekam = v === 'sendiri'; setuju = false; }) : null;
  // Hanya Beberapa kehidupan. Layar mendatar ditawarkan, tidak dipasang sendiri.
  const komposisi = berdua() || laga() ? null : [segmen('komposisipw', 'Komposisi gambarnya', [['', 'Dekat ke tokoh', 'Wajah dan badan kalian mengisi sebagian besar layar.'], ['film', 'Komposisi film', 'Pemandangan luas, tokoh di tepi layar, kain tertiup angin, dan potongan yang lebih cepat. Gambarnya lebih banyak, jadi biayanya ikut naik. Perkiraannya tertulis di bawah.']], d.komposisi, (v) => { d.komposisi = v; }),
    luas() && !p ? el('p', { class: 'petunjuk', id: 'saranlayar', hidden: !!d.layar }, 'Paling bagus di layar mendatar. ', tombol('Pakai layar mendatar', () => { d.layar = 'datar'; simpanDraf(); ulang(); document.querySelector('[name=komposisipw]:checked')?.focus({ preventScroll: true }); }, 'tautan')) : null];
  const izin = (teks) => el('label', { class: 'izin' }, el('input', { id: 'izin', type: 'checkbox', checked: setuju, onchange: (x) => { setuju = x.target.checked; } }), el('span', {}, teks));
  const maunya = kotakMau({ kunci: 'prewed', id: 'pw-cerita', label: d.templat === 'temu' ? 'Gimana kalian bertemu?' : 'Maunya seperti apa?', bantu: { zaman: 'Boleh kosong. Tulis kisah asli kalian, kejadian yang harus ada, atau yang jangan ada.', aksi: 'Boleh kosong. Tulis kisah asli kalian, kejadian yang harus ada, atau yang jangan ada.', temu: 'Tulis kejadiannya seperti bercerita ke teman. Yang tidak kamu tulis tidak dikarang.', kisah: 'Bebas: jadi astronot, road trip, buka warung di bulan. Tulis juga yang jangan ada.' }[d.templat], contoh: MAUNYA[d.templat], baris: berdua() ? 4 : 3, nilai: d.cerita, tulis: (v) => { d.cerita = v; pesan.textContent = ''; simpanDraf(); },
    bahan: () => bahanIdePasangan({ templat: d.templat, nama: d.orang.map((o) => o.nama.trim()).filter(Boolean).join(' dan '), zaman: d.zaman, benda: laga() ? (d.benda === 'sendiri' ? d.bendaTeks.trim() : BENDA.find(([b]) => b === d.benda)[1]) : '' }), ke: alamat, ulang });
  const tanggal = el('input', { id: 'pw-tanggal', type: 'date', class: 'isi', value: d.tanggal, onchange: () => { d.tanggal = tanggal.value; simpanDraf(); } });
  layar.replaceChildren(el('section', { class: 'prewed momen adabilah' },
    el('header', {}, alat('cincin'), el('div', {}, el('a', { class: 'balik', href: p ? `#/p/${p.id}` : '#/' }, p ? 'Kembali ke proyek' : 'Kembali'), el('h1', {}, 'Prewedding'), el('p', {}, { zaman: 'Kalian selalu bertemu lagi di setiap kehidupan, sampai akhirnya menikah.', aksi: 'Film laga dengan cerita cinta, narator, dan efek. Dari pendekar sampai kesatria.', temu: 'Kisah asli kalian, dari pertama bertemu sampai sepakat menikah.', kisah: 'Kalian pemeran utamanya. Dunia dan ceritanya kamu yang tentukan.' }[d.templat]), el('a', { class: 'tautan', href: '#/panduan/prewed' }, 'Lihat caranya'))),
    p && !p.episode.some((e) => e.momen) ? null : el('fieldset', { class: 'pilihmomen' }, el('legend', { class: 'sr' }, 'Kisahnya'), TEMPLAT_PW.filter(([v]) => !p || v === 'temu' || v === 'kisah').map(([v, n, i, ket]) => el('label', {}, el('input', { type: 'radio', name: 'templatpw', value: v, checked: d.templat === v, onchange: () => { gantiTemplat(v); ulang(); document.querySelector('[name=templatpw]:checked')?.focus({ preventScroll: true }); } }), el('span', {}, alat(i), el('b', {}, n), el('small', {}, ket))))),
    el('div', { class: 'isipw' },
      el('div', { class: 'pasangan' }, hasil, komposisi, kini, direkam() ? izin('Kami berdua sudah dewasa dan setuju tampil di video ini.') : null, el('h2', {}, 'Pasangannya'),
        p || film() ? null : izin('Kami berdua sudah dewasa dan setuju fotonya dibaca AI. Foto dikirim sekali ke provider Pemeriksa, tidak disimpan di Jadiin, dan hanya ciri tertulisnya yang dipakai.'),
        [0, 1].map((i) => kartuOrang(i, ulang, segmen)),
        d.orang.some(denganFoto) ? [el('p', { class: 'petunjuk' }, KET_IZIN), saranMesin(ulang)] : null),
      berdua() ? el('div', { class: 'ceritapw' }, maunya,
        el('div', { class: 'kotak' }, el('div', { class: 'atur' }, pilih('nada', 'Nadanya', NADA), p ? null : kolomDurasi({ id: 'pw-durasi', nilai: d.durasi, ubah: (v) => { d.durasi = v; simpanDraf(); hitung(); } }), p || film() ? null : pilih('gaya', 'Gaya gambar', GAYA.filter(([g]) => GAYA_PW.includes(g)).sort((a, b) => GAYA_PW.indexOf(a[0]) - GAYA_PW.indexOf(b[0]))), pilih('gerak', 'Gerakan', GERAK, gerakKini()), p ? null : pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk layar gedung']]))),
        el('label', { for: 'pw-tanggal' }, 'Tanggal menikah, kalau sudah ada'), tanggal, el('p', { class: 'petunjuk' }, 'Nama dan tanggalnya ditulis app di kartu penutup. Musik dan hiasannya mengikuti cerita, dan bisa diubah nanti.'))
      : el('div', { class: 'ceritapw' }, maunya, el('h2', {}, 'Kehidupan yang dilewati'), el('p', {}, `Tempat dan tahunnya bebas. ${direkam() ? 'Yang terakhir zaman kalian sekarang, dari rekaman kalian sendiri.' : 'Yang terakhir zaman kalian sekarang, lalu ditutup dengan pernikahan.'}`),
        el('datalist', { id: 'tempatpw' }, (laga() ? CONTOH_AKSI : CONTOH).map(([n]) => el('option', { value: n }))),
        el('ol', { class: 'zamanpw' }, d.zaman.map((z, i) => barisZaman(z, i, ulang, hitung))),
        d.zaman.length < (laga() ? BATAS_AKSI : BATAS[1]) ? el('div', { class: 'aksi' }, tombol('Tambah kehidupan', () => { const ada = new Set(d.zaman.map((z) => z.tempat)), c = (laga() ? CONTOH_AKSI : CONTOH).find(([n]) => !ada.has(n)) || ['', '']; d.zaman.splice(-1, 0, { tempat: c[0], tahun: c[1] }); simpanDraf(); ulang(); })) : null,
        el('div', { class: 'kotak' }, el('div', { class: `atur${p || film() ? ' dua' : ''}` }, laga() ? pilih('benda', 'Benda pengikat', BENDA) : pilih('suasana', 'Suasana', SUASANA_PW), direkam() ? null : pilih('gaun', 'Baju pengantin', GAUN.map(([v, n]) => [v, n])), p || film() ? null : pilih('gaya', 'Gaya gambar', GAYA.filter(([g]) => GAYA_PW.includes(g)).sort((a, b) => GAYA_PW.indexOf(a[0]) - GAYA_PW.indexOf(b[0]))), film() ? null : pilih('gerak', 'Gerakan', GERAK.filter(([v]) => v !== 'video'), gerakKini()), p ? null : pilih('layar', 'Layar', [['', 'Tegak, untuk HP'], ['datar', 'Mendatar, untuk layar gedung']]))),
        laga() ? null : tulisSendiri('suasana', 'Suasananya', 'Misteri yang manis, seperti menebak-nebak', 120), laga() ? tulisSendiri('benda', 'Benda pengikatnya, sebut warnanya', 'payung kuning', 60) : null, direkam() ? null : tulisSendiri('gaun', 'Baju pengantinnya', 'Baju bodo merah marun dan jas tutup hitam', 200),
        laga() ? el('p', {}, 'Benda ini muncul di setiap kehidupan, dan lewat benda itu kalian saling mengenali.') : null,
        film() ? tawaranAi(ulang) : null,
        el('label', { for: 'pw-tanggal' }, 'Tanggal menikah, kalau sudah ada'), tanggal)),
    el('div', { class: 'bilah' }, el('div', {}, pesan, kira), el('div', { class: 'aksi' }, tombol('Jadiin', () => mulai(app, pesan), 'utama', { disabled: sibuk >= 0 })))));
  layar.querySelectorAll('textarea').forEach(tumbuh);
  hitung();
}
