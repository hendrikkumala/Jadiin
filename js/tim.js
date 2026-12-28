// Layar Tim & provider: tugas -> provider -> model.
import { kunci, tim, simpanTim } from './simpan.js';
import { TUGAS, PROV, KATEGORI, tersambung, tes, login, daftar, daftarTerbuka, lupakanDaftar, lengkapiHarga } from './provider.js';
import { el, alat, tombol, tanyaDulu } from './ui.js';

const lihat = { tugas: 'penulis', prov: null, cari: '', bebas: false, semua: false, isiKunci: false };
let kabar = { teks: '', salah: false }, giliran = 0, gambarLayar = () => {};
export const bukaTugas = (tugas) => Object.assign(lihat, { tugas, prov: null, cari: '', semua: false, isiKunci: false });
export const beriKabar = (teks, salah = false) => { kabar = { teks, salah }; };

const ringkas = (m, prov) => ({ prov, id: m.id, nama: m.nama, kat: m.kat, harga: m.harga, pikir: m.pikir, biaya: m.biaya, maks: m.maks, r1k: m.r1k, lihat: m.lihat });
function pakai(tugas, prov, m) { const t = tim(); t.pilih[tugas] = ringkas(m, prov); return simpanTim(t); }

// Cara praktis: satu provider untuk semua yang bisa ia kerjakan. Video tetap gambar bergerak (gratis) karena video AI mahal.
async function susunPraktis(prov) {
  const t = tim();
  t.cara = 'praktis';
  for (const tugas of Object.keys(TUGAS)) {
    const p = tugas !== 'video' && PROV[prov].bisa.includes(tugas) ? prov : 'jadiin';
    if (p === 'jadiin' && tugas === 'penulis') continue;
    let m = null;
    if (tugas === 'pemeriksa') { // yang gratis dan bisa melihat gambar, kalau ada; selain itu ikut Penulis
      m = (await daftar(p, tugas).catch(() => [])).find((x) => x.kat < 2);
      t.pilih.pemeriksa = m ? ringkas(m, p) : ringkas((await daftar('jadiin', tugas))[0], 'jadiin');
      continue;
    }
    try { m = (await daftar(p, tugas))[0]; } catch (e) { if (tugas === 'penulis') throw e; }
    if (!m) { if (tugas === 'penulis') throw new Error(`${PROV[prov].nama} tidak punya model yang cocok untuk Penulis.`); m = (await daftar('jadiin', tugas))[0]; t.pilih[tugas] = ringkas(m, 'jadiin'); } else t.pilih[tugas] = ringkas(m, p);
  }
  if (!simpanTim(t)) throw new Error('Browser menolak menyimpan pilihanmu.');
}

// Setelah provider baru tersambung: kalau Penulis belum punya provider yang jalan, pakai yang ini, asal tidak berbayar.
export async function setelahSambung(prov) {
  lupakanDaftar(prov);
  lihat.prov = prov; lihat.isiKunci = false;
  if (!PROV[prov].bisa.includes(lihat.tugas)) lihat.tugas = PROV[prov].bisa[0];
  if (PROV[prov].nanti) { beriKabar(`Kunci ${PROV[prov].nama} tersimpan. Belum dipakai: sambungannya masih kami siapkan.`); return; }
  let teks = await tes(prov);
  if (tim().cara === 'praktis') { await susunPraktis(prov); teks += ' Timmu sekarang memakai provider ini.'; }
  else if (PROV[prov].bisa.includes('penulis') && !tersambung(tim().pilih.penulis.prov)) {
    const m = (await daftar(prov, 'penulis'))[0];
    if (m && m.kat < 2) { pakai('penulis', prov, m); teks += ` Penulis sekarang memakai ${m.nama}.`; } else teks += ' Pilih modelnya di daftar.';
  }
  beriKabar(teks);
}
async function kerjakan(tugas) {
  beriKabar('Sebentar, sedang dicek.'); gambarLayar();
  try { await tugas(); } catch (e) { beriKabar(e.kind || e.message ? e.message : 'Ada yang salah. Coba lagi.', true); }
  gambarLayar();
}

const statusProv = (id) => ({ bawaan: 'Bawaan', pc: 'Khusus versi PC' }[PROV[id].cara] || (tersambung(id) ? 'Tersambung' : PROV[id].cara === 'login' ? 'Login' : 'Isi kunci'));

function sambungan(id) {
  const p = PROV[id];
  if (p.cara === 'bawaan') return null;
  if (p.cara === 'pc') return el('p', {}, 'Login dengan langganan ChatGPT direncanakan untuk versi PC, karena aturannya butuh app yang berjalan di komputermu.');
  const pranala = (url, teks) => el('a', { href: url, target: '_blank', rel: 'noopener' }, teks);
  if (tersambung(id)) {
    return el('div', { class: 'sambung' }, el('div', { class: 'aksi' },
      p.nanti ? null : tombol('Tes sambungan', () => kerjakan(async () => { beriKabar(await tes(id)); })),
      tombol('Putuskan', () => tanyaDulu(`Putuskan ${p.nama}? Kuncinya dihapus dari perangkat ini.`, 'Putuskan', () => { kunci.isi(id, ''); lupakanDaftar(id); beriKabar(`${p.nama} diputus. Untuk mematikan kuncinya sepenuhnya, hapus juga di situs ${p.nama}.`); gambarLayar(); }))),
      p.nanti ? el('p', {}, 'Belum dipakai. Sambungannya masih kami siapkan.') : null);
  }
  const buka = p.cara === 'kunci' || lihat.isiKunci;
  const masuk = el('input', { id: 'kunci', type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: p.awalan ? `${p.awalan}...` : '' });
  const simpanKunci = () => {
    const v = masuk.value.trim();
    const salah = !v ? 'Kuncinya masih kosong.' : /[^\x21-\x7e]/.test(v) ? 'Kunci tidak boleh berisi spasi atau huruf khusus.' : p.awalan && !v.startsWith(p.awalan) ? `Kunci ${p.nama} harus berawalan ${p.awalan}.` : '';
    if (salah) { beriKabar(salah, true); gambarLayar(); document.getElementById('kunci')?.focus(); return; }
    kerjakan(async () => {
      if (!kunci.isi(id, v)) throw new Error('Browser menolak menyimpan. Matikan mode penyamaran, lalu coba lagi.');
      try { await setelahSambung(id); } catch (e) { if (e.kind === 'key') kunci.isi(id, ''); throw e; }
    });
  };
  masuk.onkeydown = (e) => { if (e.key === 'Enter') simpanKunci(); };
  return el('div', { class: 'sambung' },
    p.cara === 'login' ? el('div', { class: 'aksi' }, tombol(`Login ke ${p.nama}`, () => kerjakan(() => login(id)), 'utama'), buka ? null : tombol('Isi kunci sendiri', () => { lihat.isiKunci = true; gambarLayar(); document.getElementById('kunci').focus(); })) : null,
    buka ? el('div', {}, el('label', { for: 'kunci' }, `Kunci ${p.nama}`), el('div', { class: 'isian' }, masuk, tombol('Simpan', simpanKunci, p.cara === 'login' ? 'biasa' : 'utama')),
      el('p', {}, 'Kunci adalah kata sandi khusus untuk app. Ambil di ', pranala(p.ambil, new URL(p.ambil).host), '. Hanya disimpan di perangkat ini.')) : null);
}

function barisModel(m, prov, tugas) {
  const kini = tim().pilih[tugas], ket = [m.saran && 'Disarankan', m.tanda, m.ket].filter(Boolean).join('. ');
  return el('label', { class: 'baris' }, el('input', { type: 'radio', name: 'model', value: m.id, checked: kini.prov === prov && kini.id === m.id, disabled: !tersambung(prov),
    onchange: () => { beriKabar(pakai(tugas, prov, m) ? `${TUGAS[tugas].nama} memakai ${m.nama}.` : 'Browser menolak menyimpan pilihanmu.'); gambarLayar(); } }),
  el('span', {}, m.nama, ket ? el('small', {}, ket) : null), el('em', { 'data-id': m.id }, m.harga));
}
async function isiModel(kotak, prov, tugas) {
  const g = ++giliran, p = PROV[prov];
  if (p.nanti || p.cara === 'pc' || (!tersambung(prov) && !daftarTerbuka(prov))) { kotak.replaceChildren(el('p', { class: 'catatan' }, p.cara === 'pc' ? '' : p.nanti ? 'Belum bisa dipakai. Daftar modelnya menyusul.' : 'Daftar modelnya muncul setelah tersambung.')); return; }
  const tunggu = setTimeout(() => { if (g === giliran) kotak.replaceChildren(el('p', { class: 'catatan' }, `Mengambil daftar model ${p.nama}.`)); }, 150);
  let l;
  try { l = await daftar(prov, tugas); } catch (e) {
    clearTimeout(tunggu);
    if (g === giliran) kotak.replaceChildren(el('p', { class: 'salah' }, e.kind ? e.message : 'Daftar model gagal dibaca.'), tombol('Coba lagi', () => isiModel(kotak, prov, tugas)));
    return;
  }
  clearTimeout(tunggu);
  if (g !== giliran) return;
  const q = lihat.cari.toLowerCase(), isi = l.filter((m) => (!lihat.bebas || m.kat < 2) && `${m.nama} ${m.id}`.toLowerCase().includes(q));
  const kini = tim().pilih[tugas], bagian = [];
  if (kini.prov === prov && tersambung(prov) && !l.some((m) => m.id === kini.id)) bagian.push(el('p', { class: 'salah' }, `${kini.nama} sudah tidak ada di ${p.nama}. Pilih model lain.`));
  KATEGORI.forEach(([nama, ket], k) => {
    const m = isi.filter((x) => x.kat === k), maks = lihat.semua || q ? 1e9 : 8;
    if (!m.length) return;
    // Model yang sedang dipakai selalu terlihat.
    const tampil = m.filter((x, i) => i < maks || (kini.prov === prov && x.id === kini.id));
    bagian.push(el('h3', { class: `k${k}` }, nama), el('p', {}, ket), ...tampil.map((x) => barisModel(x, prov, tugas)));
    if (tampil.length < m.length) bagian.push(tombol(`Tampilkan ${m.length - tampil.length} lagi`, () => { lihat.semua = true; isiModel(kotak, prov, tugas); }, 'tautan'));
  });
  if (!isi.length) bagian.push(el('p', { class: 'catatan' }, l.length ? 'Tidak ada model yang cocok dengan pencarianmu.' : `${p.nama} tidak punya model untuk tugas ini.`));
  if (prov === 'openrouter' && tugas === 'pelukis') bagian.push(el('p', { class: 'catatan' }, 'Harga adalah perkiraan untuk satu gambar. "cek harga" berarti biayanya dihitung per pemakaian. ', el('a', { href: p.harga, target: '_blank', rel: 'noopener' }, 'Lihat harga resminya')));
  else if (l.some((m) => m.harga === 'cek harga')) bagian.push(el('p', { class: 'catatan' }, `${p.nama} tidak mengirim harga di daftarnya. `, el('a', { href: p.harga, target: '_blank', rel: 'noopener' }, 'Lihat harga resminya')));
  if (['penulis', 'pemeriksa', 'narator'].includes(tugas) && l.some((m) => m.harga.startsWith('±'))) bagian.push(el('p', { class: 'catatan' }, 'Tanda ± berarti perkiraan untuk satu cerita.' + (tugas !== 'narator' ? ' Model yang berpikir panjang bisa lebih mahal.' : '')));
  kotak.replaceChildren(...bagian);
  kembalikanFokus();
  if (prov === 'openrouter' && tugas === 'pelukis') {
    const ada = new Map([...kotak.querySelectorAll('em[data-id]')].map((x) => [x.dataset.id, x]));
    lengkapiHarga(isi.filter((m) => ada.has(m.id)), (m) => { ada.get(m.id).textContent = m.harga; });
  }
}

function sendiri() {
  const t = tim(), bisa = Object.keys(PROV).filter((id) => PROV[id].bisa.includes(lihat.tugas));
  if (!bisa.includes(lihat.prov)) lihat.prov = t.pilih[lihat.tugas].prov;
  const kotak = el('div', { id: 'model' }), segarkan = () => isiModel(kotak, lihat.prov, lihat.tugas);
  segarkan();
  return [
    el('div', { class: 'tugas' }, Object.entries(TUGAS).map(([id, x]) => el('button', { type: 'button', 'aria-pressed': String(id === lihat.tugas), onclick: () => { Object.assign(lihat, { tugas: id, prov: null, cari: '', semua: false, isiKunci: false }); beriKabar(''); gambarLayar(); } }, alat(x.ikon), el('b', {}, x.nama), el('small', {}, t.pilih[id].nama)))),
    el('div', { class: 'prov' }, bisa.map((id) => el('button', { type: 'button', class: tersambung(id) ? 'on' : '', 'aria-pressed': String(id === lihat.prov), onclick: () => { Object.assign(lihat, { prov: id, cari: '', semua: false, isiKunci: false }); beriKabar(''); gambarLayar(); } }, PROV[id].nama, el('small', {}, statusProv(id))))),
    el('div', { class: 'model' }, pesan(), sambungan(lihat.prov),
      lihat.tugas === 'video' && lihat.prov !== 'jadiin' ? el('p', { class: 'catatan' }, 'Video AI belum bisa dipakai. Untuk sekarang videonya selalu memakai Gambar bergerak, yang gratis.') : null,
      PROV[lihat.prov].cara === 'pc' || PROV[lihat.prov].nanti ? null : el('div', { class: 'saring' }, el('input', { type: 'search', 'aria-label': 'Cari model', placeholder: 'Cari model', value: lihat.cari, oninput: (e) => { lihat.cari = e.target.value; segarkan(); } }),
        el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: lihat.bebas, onchange: (e) => { lihat.bebas = e.target.checked; segarkan(); } }), el('span', {}), 'Tanpa isi saldo')), kotak),
  ];
}
const pesan = () => el('p', { role: 'status', class: kabar.salah ? 'salah' : 'kabar', hidden: !kabar.teks }, kabar.teks);

function praktis() {
  const t = tim(), bisa = Object.keys(PROV).filter((id) => PROV[id].bisa.includes('penulis') && PROV[id].cara !== 'pc');
  const id = bisa.includes(lihat.prov) ? lihat.prov : t.pilih.penulis.prov;
  lihat.prov = id;
  const dipakai = t.pilih.penulis.prov === id && t.cara === 'praktis';
  return [
    el('div', { class: 'prov' }, bisa.map((x) => el('button', { type: 'button', class: tersambung(x) ? 'on' : '', 'aria-pressed': String(x === id), onclick: () => { lihat.prov = x; lihat.isiKunci = false; beriKabar(''); gambarLayar(); } }, PROV[x].nama, el('small', {}, statusProv(x))))),
    el('div', { class: 'model' }, pesan(), sambungan(id),
      tersambung(id) && !dipakai ? tombol(`Pakai ${PROV[id].nama} untuk semua`, () => kerjakan(async () => { await susunPraktis(id); beriKabar(`Timmu sekarang memakai ${PROV[id].nama}.`); }), 'utama') : null,
      el('h2', {}, 'Timmu sekarang'),
      Object.entries(TUGAS).map(([k, x]) => el('div', { class: 'baris' }, alat(x.ikon), el('span', {}, x.nama, el('small', {}, `${t.pilih[k].nama}, ${PROV[t.pilih[k].prov].nama}`)), el('em', { class: `k${t.pilih[k].kat}` }, KATEGORI[t.pilih[k].kat][0], el('small', {}, t.pilih[k].harga)))),
      el('p', { class: 'catatan' }, 'Video memakai gambar bergerak karena gratis. Suaranya bisa rekaman sendiri atau AI.')),
  ];
}

// Layar digambar ulang setelah tiap pilihan; kembalikan fokus supaya pemakai keyboard tidak terlempar ke atas.
const tanda = (e) => `${e.tagName}|${e.type === 'radio' ? e.name + e.value : ''}|${e.firstChild?.textContent || ''}${e.children[1]?.textContent || ''}`;
let fokus = '';
function kembalikanFokus() {
  if (!fokus || (document.activeElement && document.activeElement !== document.body && document.activeElement.id !== 'layar')) return;
  const e = [...document.querySelectorAll('.tim button, .tim input')].find((x) => tanda(x) === fokus);
  if (e) { fokus = ''; e.focus({ preventScroll: true }); }
}
export function layarTim(layar, ulang) {
  const a = document.activeElement;
  fokus = a?.closest('.tim') ? tanda(a) : '';
  gambarLayar = ulang;
  document.title = 'Tim & provider - Jadiin';
  const cara = tim().cara, ganti = (c) => { const t = tim(); t.cara = c; simpanTim(t); lihat.prov = null; beriKabar(''); gambarLayar(); };
  layar.replaceChildren(el('section', { class: `tim ${cara}` },
    el('header', {}, el('div', {}, el('h1', {}, 'Tim & provider'), el('p', {}, cara === 'praktis' ? 'Satu provider untuk semua yang bisa ia kerjakan.' : 'Pilih siapa mengerjakan apa.')),
      el('div', { class: 'segmen' }, [['praktis', 'Praktis'], ['sendiri', 'Atur sendiri']].map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: 'cara', checked: cara === v, onchange: () => ganti(v) }), el('span', {}, n))))),
    ...(cara === 'praktis' ? praktis() : sendiri())));
  kembalikanFokus();
  const strip = layar.querySelector('.prov'), kini = strip.querySelector('[aria-pressed=true]');
  if (kini) strip.scrollLeft = kini.offsetLeft - strip.offsetLeft - 16;
}
