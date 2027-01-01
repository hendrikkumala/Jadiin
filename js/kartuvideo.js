// Alat di tahap Video: teks, musik, efek, sampul, dan bentuk layar. Semuanya dikerjakan di perangkat, tanpa biaya, dan langsung terlihat di pratinjau.
import { iklan } from './iklan.js';
import { FILTER, HIAS_IKLAN } from './filmiklan.js';
import { simpan } from './simpan.js';
import { ambilFoto, bacaGambar, gambarFoto, hapusFoto, jadiBlob, unduhBlob } from './foto.js';
import { SUASANA } from './musik.js';
import { GAYA_TEKS, WARNA_TEKS, UKURAN_TEKS, LETAK_TEKS, LETAK_MIN, LETAK_MAKS, letakTeks, gayaTeks, lukisPotong, muatTeks } from './gayateks.js';
import { duaSisi } from './ulas.js';
import { GAYA_SAMPUL, LETAK, sampul, ukuranSampul, lukisSampul, sampulAi } from './sampul.js';
import { HIAS, NAMA_HIAS } from './salam.js';
import { masukkanLagu, mulaiLagu, laguDipakai } from './lagu.js';
import { pilihEfek, putarContoh, LEBAR, TINGGI } from './kartuefek.js';
import { pilihKamera } from './kartukamera.js';
import { punyaKamera } from './kamera.js';
import { datar } from './bentuk.js';
import { prewed, aksi } from './zaman.js';
import { diApk, bagikan, simpanKeHp } from './perangkat.js';
import { el, alat, tombol, lipat } from './ui.js';

const TAB = [['adegan', 'rol', 'Adegan'], ['teks', 'huruf', 'Teks'], ['musik', 'piringan', 'Musik'], ['kamera', 'kamera', 'Kamera'], ['efek', 'tongkat', 'Efek'], ['sampul', 'bingkai', 'Sampul'], ['layar', 'bentuk', 'Layar']];
let buka = { id: '', tab: '' }, mintaLagu = ''; // tab yang terbuka tetap sama walau layarnya digambar ulang
// CSP halaman ini menolak style di dalam atribut, jadi warnanya dipasang lewat properti.
const corak = (e, nama, nilai) => { e.style[nama] = nilai; return e; };
const jam = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const segmen = (id, judul, opsi, nilai, f) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'segmen' }, opsi.map(([v, n]) => el('label', {}, el('input', { type: 'radio', name: id, value: v, checked: v === nilai, onchange: () => f(v) }), el('span', {}, n)))));
const warna = (id, judul, nilai, f) => el('fieldset', { class: 'pilihgerak' }, el('legend', {}, judul), el('div', { class: 'warnateks' }, WARNA_TEKS.map(([v, n, w]) => el('label', { title: n }, el('input', { type: 'radio', name: id, value: v, checked: v === nilai, 'aria-label': n, onchange: () => f(v) }), corak(el('span'), 'background', w)))));
const pilihan = (id, judul, opsi, nilai, f) => { const s = el('select', { id, onchange: () => f(s.value) }, opsi.map(([v, n]) => el('option', { value: v }, n))); s.value = nilai; return el('div', { class: 'isianv' }, el('label', { for: id }, judul), s); };
const isian = (id, judul, nilai, maks, f, bantu) => el('div', { class: 'isianv' }, el('label', { for: id }, judul), el('input', { type: 'text', id, value: nilai, maxlength: maks, autocomplete: 'off', oninput: (x) => f(x.target.value) }), bantu ? el('p', {}, bantu) : null);

// klip() = daftar video per adegan, kosong kalau episodenya tidak memakainya. Disusun lagi tiap tabnya dibuka, karena gerak kameranya bisa diganti di tab lain.
// tampil() = gambar ulang pratinjau. hasil() = pilihannya berubah, tombol di bawah ikut berubah. suara() = musik atau bunyinya berubah. susun() = lama videonya berubah.
export function alatVideo(p, e, { tampil, hasil, suara, susun, layar, keAdegan, pajang, tombolPutar, klip, intip }) {
  let daftar = klip(); const adaKlip = !!daftar;
  const pw = prewed(e), laga = aksi(e), jual = iklan(e), punya = TAB.filter(([v]) => (v === 'efek' ? !laga : v === 'kamera' ? punyaKamera(p, e) : v !== 'adegan' || adaKlip)), panel = el('div', { class: 'panelvideo' }), kotak = el('div', { class: 'alatvideo' });
  // Daftar video adegan yang baru muncul langsung dibuka, karena itu yang harus dikerjakan.
  if (buka.id !== e.id || !punya.some(([v]) => v === buka.tab) || adaKlip && !buka.klip) buka = { id: e.id, tab: punya[0][0] };
  buka.klip = adaKlip;
  const catat = () => simpan(p, e), ubah = (nama, nilai) => { e.film[nama] = nilai; catat(); tampil(); hasil(); const k = panel.querySelector('.intip'); if (k) intip(k); };
  const saklar = (nama, teks) => el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: e.film[nama], onchange: (x) => { ubah(nama, x.target.checked); if (nama === 'teks') gambar(); } }), el('span', {}), teks);

  // Ukuran dan letak teks yang diucapkan. Gambar kecil di sebelahnya selalu menampilkan saat ada tulisan.
  function ukuranLetak() {
    const kecil = el('canvas', { class: 'intip', role: 'img', 'aria-label': 'Contoh ukuran dan letak tulisan' }), catatan = el('p', { role: 'status' }), lihat = () => { keAdegan.teks(); intip(kecil); };
    const pasang = (nama, v) => { if (v === '') delete e.film[nama]; else e.film[nama] = v; lihat(); }, selesai = () => { catat(); hasil(); };
    const isi = [segmen('ukuranteks', 'Ukuran tulisan', UKURAN_TEKS, UKURAN_TEKS.some(([v]) => v === e.film.besarTeks) ? e.film.besarTeks : '', (v) => { pasang('besarTeks', v); selesai(); })];
    if (!laga) {
      // Di iklan dan perbandingan letaknya berganti sendiri per adegan, supaya label produk dan wajah tidak tertutup.
      const oto = jual || e.cerita.adegan.some(duaSisi), opsi = [...(oto ? [['', 'Otomatis'], LETAK_TEKS[0]] : [['', 'Bawah']]), ...LETAK_TEKS.slice(1)], tegak = !datar(e.film), kini = () => (typeof e.film.letakTeks === 'number' ? null : !oto && e.film.letakTeks === 'bawah' ? '' : e.film.letakTeks || '');
      const baris = segmen('letakteks', 'Letak tulisan', opsi, kini(), (v) => { pasang('letakTeks', v); selesai(); segar(); }), nama = el('output', { for: 'geserteks' });
      const geser = el('input', { type: 'range', id: 'geserteks', min: 0, max: 100, step: 1, oninput: () => { pasang('letakTeks', Math.round((LETAK_MAKS - geser.value / 100 * (LETAK_MAKS - LETAK_MIN)) * 1000) / 1000); segar(); }, onchange: selesai });
      const segar = () => {
        const v = kini(), y = letakTeks(e.film, tegak); for (const x of baris.querySelectorAll('input')) x.checked = x.value === v;
        geser.value = Math.round((LETAK_MAKS - (y ?? (tegak ? 0.76 : 0.87))) / (LETAK_MAKS - LETAK_MIN) * 100); nama.textContent = v === null ? 'Custom' : opsi.find(([x]) => x === v)[1]; geser.setAttribute('aria-valuetext', `${nama.textContent}, ${geser.value} persen dari bawah`);
        catatan.textContent = y === null ? '' : oto ? `Kalau ${jual ? 'label produknya' : 'nama atau poinnya'} tertutup, pilih Otomatis.` : tegak && y > 0.8 ? 'Di TikTok dan Reels, bagian paling bawah tertutup nama akun dan caption.' : y < 0.35 ? 'Di atas sini, tulisannya bisa menutupi wajah atau judul.' : '';
      };
      isi.push(baris, el('div', { class: 'geser' }, el('label', { for: 'geserteks' }, 'Geser sendiri'), nama, geser), catatan); segar();
    }
    queueMicrotask(() => intip(kecil)); // setelah terpasang di layar
    return el('div', { class: `letakteks${datar(e.film) ? ' lebar' : ''}` }, kecil, el('div', {}, isi));
  }
  const poin = [0, 1, 2].map((i) => e.cerita.salam?.poin?.[i] || '');
  function teks() {
    const tutup = [], l = [el('div', { class: 'saklar2' }, saklar('teks', pw && !laga ? 'Teks di layar' : 'Teks mengikuti suara'), pw || jual ? null : saklar('judul', 'Judul di awal'))];
    if (jual) {
      const s = e.cerita.salam, set = (k, v) => { const ada = !!s.besar; s[k] = v; catat(); if (!!s.besar !== ada) susun(); else { tampil(); hasil(); } }, lihat = () => keAdegan.akhir();
      tutup.push('Kartu penutup', isian('salam', 'Nama di kartu penutup', s.besar, 60, (v) => set('besar', v), 'Kosongkan kalau tidak mau ada kartu penutup.'), isian('salam2', 'Slogan', s.kecil, 80, (v) => set('kecil', v)), isian('salam3', 'Ajakan', s.ajakan || '', 40, (v) => set('ajakan', v), 'Misalnya nomor WhatsApp atau nama toko.'), segmen('hias', 'Hiasan penutup', HIAS_IKLAN, s.hias, (v) => { set('hias', v); lihat(); }), el('div', { class: 'aksi' }, tombol('Lihat kartu penutup', lihat)));
    } else if (e.ulas) {
      const s = e.cerita.salam, set = (f) => { f(); catat(); tampil(); hasil(); };
      l[0].append(el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: e.film.papan !== false, onchange: (x) => ubah('papan', x.target.checked) }), el('span', {}), 'Nama dan poinnya'));
      tutup.push('Judul dan kartu penutup', isian('judulfilm', 'Judul di awal video', e.cerita.judul, 60, (v) => set(() => { e.cerita.judul = v.trim() || e.cerita.judul; })), isian('salam', 'Tulisan besar di kartu penutup', s.besar, 60, (v) => set(() => { s.besar = v.trim() || e.cerita.judul; })), isian('salam2', 'Putusannya', s.kecil, 110, (v) => set(() => { s.kecil = v.trim(); }), 'Skor dan daftarnya mengikuti tulisan layar di tahap Cerita.'), el('div', { class: 'aksi' }, tombol('Lihat kartu penutup', () => keAdegan.akhir())));
    } else if (e.edu) {
      const s = e.cerita.salam, set = (f) => { f(); catat(); tampil(); hasil(); }, lihat = () => keAdegan.akhir();
      l[0].append(el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: e.film.papan !== false, onchange: (x) => ubah('papan', x.target.checked) }), el('span', {}), 'Tulisan penting'));
      tutup.push('Judul dan kartu penutup', isian('judulfilm', 'Judul di awal video', e.cerita.judul, 60, (v) => set(() => { e.cerita.judul = v.trim() || e.edu.topik.slice(0, 60); })), isian('salam', 'Kesimpulan di kartu penutup', s.besar, 60, (v) => set(() => { s.besar = v.trim() || e.edu.topik.slice(0, 60); })), [0, 1, 2].map((i) => isian(`poin${i}`, `Hal yang harus diingat ${i + 1}`, s.poin[i] || '', 70, (v) => set(() => { poin[i] = v.trim(); s.poin = poin.filter(Boolean); }), i === 2 ? `Sumbernya selalu tertulis di bawahnya.${s.sehat ? ' Topik kesehatan juga selalu diberi tanda info umum.' : ''}` : '')), el('div', { class: 'aksi' }, tombol('Lihat kartu penutup', lihat)));
    } else if (e.cerita.salam) {
      const s = e.cerita.salam, set = (k, v) => { const ada = !!s.besar; s[k] = v; catat(); if (!!s.besar !== ada) susun(); else { tampil(); hasil(); } };
      tutup.push('Kartu ucapan', isian('salam', 'Ucapan di akhir video', s.besar, 60, (v) => set('besar', v), 'Kosongkan kalau tidak mau ada kartu ucapan.'), isian('salam2', 'Tulisan kecil di bawahnya', s.kecil, 90, (v) => set('kecil', v)), pilihan('hias', 'Hiasan', [...HIAS.map((x) => [x, NAMA_HIAS[x]]), ['', 'Tanpa hiasan']], s.hias || '', (v) => { set('hias', v); keAdegan.akhir(); }));
    }
    const kartu = tutup.length ? lipat(tutup[0], `tutup${e.id}`, tutup.slice(1)) : null;
    if (pw || !e.film.teks && !e.film.judul) return [...l, laga && e.film.teks ? ukuranLetak() : null, kartu]; // Prewedding punya gaya tulisannya sendiri
    const a = e.cerita.adegan.find((x) => x.narasi.trim()), k = (a?.narasi || 'Begini jadinya nanti').split(/\s+/).slice(0, 3).map((x, i) => ({ teks: x, dari: 0.15 + i * 0.62, sampai: 0.7 + i * 0.62 })), daftar = [];
    const kisi = el('div', { class: 'kisiefek', role: 'group', 'aria-label': 'Gaya teks' }, GAYA_TEKS.map(([v, n]) => { const c = el('canvas', { width: LEBAR * 2, height: TINGGI * 2, 'aria-hidden': 'true' }), b = el('button', { type: 'button', 'aria-pressed': String(gayaTeks(e.film) === v), onclick: () => { ubah('gayaTeks', v); for (const x of kisi.children) x.setAttribute('aria-pressed', String(x === b)); } }, c, el('span', {}, n)); daftar.push({ kanvas: c, gaya: v }); return b; }));
    Promise.all([ambilFoto((a || e.cerita.adegan[0]).foto).then((b) => b && bacaGambar(b)), muatTeks()]).then(([g]) => { if (g) putarContoh(kisi, daftar, g, (c, d, t) => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, LEBAR, TINGGI); lukisPotong(c, { gayaTeks: d.gaya, warnaTeks: e.film.warnaTeks }, k, t, LEBAR / 2, TINGGI * 0.56, 14, LEBAR * 0.86); }, 0.9); }).catch(() => {});
    return [...l, el('div', { class: 'isianv' }, el('h3', { class: 'sr' }, 'Gaya teks'), kisi), warna('warnateks', 'Warna', WARNA_TEKS.some(([v]) => v === e.film.warnaTeks) ? e.film.warnaTeks : 'kuning', (v) => ubah('warnaTeks', v)), e.film.teks ? ukuranLetak() : null, kartu];
  }

  function musik() {
    const lagu = e.film.lagu, sendiri = e.film.musik === 'sendiri' || mintaLagu === e.id, pesan = el('p', { role: 'status', class: 'salah' });
    const pilih = el('select', { id: 'musik', onchange: () => { const v = pilih.value; mintaLagu = v === 'sendiri' && !lagu ? e.id : ''; if (!mintaLagu) { e.film.musik = v; catat(); suara(); } gambar(); document.getElementById('musik')?.focus({ preventScroll: true }); } }, el('optgroup', { label: 'Buatan Jadiin' }, SUASANA.map(([v, n]) => el('option', { value: v }, n))), el('optgroup', { label: 'Lainnya' }, el('option', { value: 'sendiri' }, 'Lagu sendiri'), el('option', { value: 'tanpa' }, 'Tanpa musik')));
    pilih.value = sendiri ? 'sendiri' : e.film.musik;
    const l = [el('div', { class: 'isianv' }, el('label', { for: 'musik' }, 'Musik latar'), pilih, sendiri ? null : e.film.musik === 'tanpa' ? null : el('p', {}, 'Dibuat Jadiin sendiri, jadi aman dari klaim hak cipta.'))];
    if (sendiri) {
      const masuk = tombol(lagu ? 'Ganti lagu' : 'Pilih file lagu', () => {
        const f = el('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac' });
        f.onchange = async () => {
          if (!f.files[0]) return;
          masuk.disabled = true; masuk.textContent = 'Membaca lagunya'; pesan.textContent = '';
          try {
            const baru = await masukkanLagu(f.files[0]), lama = e.film.lagu;
            e.film.lagu = baru; e.film.musik = 'sendiri'; mintaLagu = '';
            if (!catat()) throw Object.assign(new Error('Penyimpanan perangkat penuh, jadi lagunya belum tersimpan.'), { kind: 'simpan' });
            if (lama && !laguDipakai(lama.id)) hapusFoto([lama.id]);
            suara(); gambar();
          } catch (x) { masuk.disabled = false; masuk.textContent = lagu ? 'Ganti lagu' : 'Pilih file lagu'; pesan.textContent = x.kind ? x.message : 'Lagunya gagal dimasukkan. Coba lagi.'; if (!x.kind) console.warn(x); }
        };
        f.click();
      }, lagu ? 'biasa' : 'biasa besar');
      if (lagu) {
        const akhir = Math.max(0, Math.floor((lagu.detik - 3) * 2) / 2), dari = el('output', {}, jam(mulaiLagu(lagu))), W = lagu.bentuk?.length || 1;
        const gelombang = el('div', { class: 'gelombang', 'aria-hidden': 'true' }, [...(lagu.bentuk || '')].map((x) => corak(el('i'), 'height', `${12 + Number(x) * 9.7}%`)));
        const warnai = (t) => [...gelombang.children].forEach((x, i) => x.classList.toggle('lewat', (i + 1) / W * lagu.detik <= t)), geser = el('input', { type: 'range', id: 'mulailagu', min: 0, max: akhir, step: 0.5, value: mulaiLagu(lagu), oninput: () => { dari.textContent = jam(Number(geser.value)); warnai(Number(geser.value)); }, onchange: () => { lagu.mulai = Number(geser.value); catat(); suara(); putar(); } });
        const bagian = el('div', { class: 'aksi' }), putar = () => bagian.replaceChildren(tombolPutar('Dengarkan bagian ini', [lagu.id], 'biasa', mulaiLagu(lagu)), masuk);
        putar(); warnai(mulaiLagu(lagu));
        l.push(el('div', { class: 'lagu' }, el('p', {}, el('b', {}, lagu.nama), ` ${jam(lagu.detik)}`), akhir ? [gelombang, el('div', { class: 'geser' }, el('label', { for: 'mulailagu' }, 'Mulai dari'), dari, geser)] : null, bagian));
      } else l.push(masuk);
      l.push(pesan, el('p', {}, 'Pakai lagu buatanmu atau yang sudah kamu beli izinnya. Lagu terkenal bisa membuat videomu dibisukan atau diblokir TikTok, Instagram, dan YouTube. Lagunya tetap di perangkatmu.'));
    }
    if (e.film.musik !== 'tanpa' && (!sendiri || lagu)) l.push(segmen('kerasmusik', 'Keras musik', [['1', 'Pelan'], ['2', 'Sedang'], ['3', 'Keras']], String(e.film.kerasMusik || 2), (v) => { e.film.kerasMusik = Number(v); catat(); suara(); }));
    return l;
  }

  function sampulnya() {
    const s = () => sampul(p, e), kini = s(), [W, H] = ukuranSampul(e), k = el('canvas', { width: W / 2, height: H / 2, role: 'img', 'aria-label': 'Sampul video' }), pesan = el('p', { role: 'status' }), gbr = new Map();
    const ambilG = (i) => { const id = e.cerita.adegan[i].foto; if (!gbr.has(id)) gbr.set(id, ambilFoto(id).then((b) => b && bacaGambar(b)).catch(() => null)); return gbr.get(id); };
    const bingkai = el('figure', { class: `kotaksampul${W > H ? ' lebar' : ''}` }, k, W > H ? null : el('i', { 'aria-hidden': 'true' }));
    let ke = 0;
    const gambarS = async () => { const n = ++ke, x = s(), [g] = await Promise.all([ambilG(x.adegan), muatTeks()]); if (n !== ke) return; const c = k.getContext('2d', { alpha: false }); if (g) lukisSampul(c, g, x, W / 2, H / 2, sampulAi(p)); };
    const set = (nama, nilai) => { (e.sampul ||= {})[nama] = nilai; catat(); gambarS(); hasil(); if (s().kilas) tampil(); pajang(bingkai); };
    const strip = el('div', { class: 'stripefek', role: 'group', 'aria-label': 'Gambar sampul' }, e.cerita.adegan.map((a, i) => (a.foto ? el('button', { type: 'button', 'aria-pressed': String(i === kini.adegan), 'aria-label': `Adegan ${i + 1}`, onclick: (x) => { set('adegan', i); for (const b of strip.children) b.setAttribute('aria-pressed', String(b === x.currentTarget)); } }, gambarFoto(a.foto), el('b', {}, String(i + 1))) : null)));
    const berkas = async () => { const c = document.createElement('canvas'), x = s(), g = await ambilG(x.adegan); await muatTeks(); if (!g) throw Object.assign(new Error('Gambarnya hilang dari perangkat ini.'), { kind: 'simpan' }); c.width = W; c.height = H; lukisSampul(c.getContext('2d', { alpha: false }), g, x, W, H, sampulAi(p)); return jadiBlob(c, 0.93); };
    const nama = `sampul-${e.cerita.judul.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'video'}.jpg`;
    const kerjakan = (f, jadi) => async () => { pesan.textContent = ''; try { await f(await berkas()); pesan.textContent = jadi; } catch (x) { if (x.name !== 'AbortError') pesan.textContent = x.kind ? x.message : 'Sampulnya gagal disimpan. Coba lagi.'; } };
    const bisaBagi = !diApk && !!navigator.canShare?.({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] });
    gambarS(); pajang(bingkai);
    return [el('div', { class: 'isianv' }, el('h3', {}, 'Gambar'), strip), isian('judulsampul', 'Judul', kini.teks, 60, (v) => set('teks', v), 'Dua sampai lima kata paling enak dibaca.'), isian('kecilsampul', 'Tulisan kecil', kini.kecil, 30, (v) => set('kecil', v)),
      segmen('gayasampul', 'Gaya', GAYA_SAMPUL, kini.gaya, (v) => set('gaya', v)), segmen('letaksampul', 'Letak judul', LETAK, kini.letak, (v) => set('letak', v)), warna('warnasampul', 'Warna', kini.warna, (v) => set('warna', v)), el('p', { class: 'petunjuk' }, `Judulnya digambar app, jadi tidak ada huruf yang salah.${W > H ? '' : ' Di halaman profil, yang terlihat hanya bagian di dalam garis.'}`),
      el('div', { class: 'geser' }, el('label', { for: 'besarsampul' }, 'Perbesar gambar'), el('span', {}), el('input', { type: 'range', id: 'besarsampul', min: 1, max: 2, step: 0.05, value: kini.besar, oninput: (x) => set('besar', Number(x.target.value)) })),
      el('label', { class: 'saklar' }, el('input', { type: 'checkbox', checked: kini.kilas, onchange: (x) => { set('kilas', x.target.checked); tampil(); if (x.target.checked) keAdegan.akhir(); } }), el('span', {}), el('span', { class: 'ket' }, 'Tampilkan setengah detik di akhir video, supaya bisa dipilih jadi sampul saat mengunggah ke TikTok')),
      el('div', { class: 'aksi' }, tombol(diApk ? 'Simpan ke galeri' : 'Simpan sampul', kerjakan((b) => unduhBlob(b, nama), diApk ? 'Sampulnya ada di galeri, album Jadiin.' : 'Sampul tersimpan.')), diApk ? tombol('Bagikan', kerjakan(async (b) => bagikan(await simpanKeHp(b, nama), 'image/jpeg'), '')) : bisaBagi ? tombol('Bagikan', kerjakan((b) => navigator.share({ files: [new File([b], nama, { type: 'image/jpeg' })] }), '')) : null), pesan];
  }

  function layarnya() {
    const foto = e.cerita.adegan.find((a) => a.foto)?.foto, ini = datar(e.film) ? 'datar' : 'tegak', asal = p.album ? '' : datar(p) ? 'datar' : 'tegak';
    const satu = (v, n, ket) => el('label', { class: v }, el('input', { type: 'radio', name: 'bentuk', value: v, checked: v === ini, onchange: () => { e.film.bentuk = v === 'datar' ? 'datar' : ''; catat(); layar(); gambar(); document.querySelector('[name=bentuk]:checked')?.focus({ preventScroll: true }); } }), el('span', { class: 'bingkaiv' }, foto && asal && asal !== v ? gambarFoto(foto) : null, foto ? gambarFoto(foto) : null), el('span', {}, el('b', {}, n), ket));
    return [el('fieldset', { class: 'pilihgerak' }, el('legend', {}, 'Bentuk layar'), el('div', { class: 'bentukv' }, satu('tegak', 'Tegak', 'TikTok, Reels, Shorts, dan status WhatsApp'), satu('datar', 'Mendatar', 'YouTube, TV, dan layar di gedung acara'))),
      el('p', {}, asal && asal !== ini ? `Gambarnya dibuat ${asal === 'tegak' ? 'tegak' : 'mendatar'}, jadi ditaruh di tengah dengan latar kabur. Supaya penuh satu layar, pilih "${asal === 'tegak' ? 'Mendatar' : 'Tegak'}" saat membuat proyek baru.` : 'Bisa diganti kapan saja tanpa biaya. Satu cerita boleh jadi dua video, tegak dan mendatar.')];
  }

  const ISI = { adegan: () => { const l = daftar || klip(); daftar = null; return [l]; }, teks, musik, efek: () => [jual || p.gaya === 'nyata' ? [segmen('filter', 'Filter film', FILTER, e.film.filter || 'tanpa', (v) => ubah('filter', v)), el('p', {}, 'Warna, cahaya, dan butiran seperti rekaman kamera sungguhan.')] : null, pilihEfek(p, e, { berubah: suara, keAdegan: keAdegan.lompat })], kamera: () => [pilihKamera(p, e, { berubah: suara, keAdegan })], sampul: sampulnya, layar: layarnya };
  function gambar() { pajang(null); panel.replaceChildren(...ISI[buka.tab]().flat(Infinity).filter(Boolean)); }
  const tab = el('div', { class: 'tabvideo', role: 'group', 'aria-label': 'Alat video' }, punya.map(([v, g, n]) => el('button', { type: 'button', 'aria-pressed': String(v === buka.tab), onclick: (x) => { buka.tab = v; for (const b of tab.children) b.setAttribute('aria-pressed', String(b === x.currentTarget)); gambar(); } }, alat(g), n)));
  gambar(); kotak.append(tab, panel);
  return kotak;
}
