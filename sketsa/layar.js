const $ = (i) => document.getElementById(i);
const ADEGAN = [
  ['f1', 'Tiga puluh tahun, lampu ini tidak pernah padam.', 6], ['f2', 'Malam itu sebuah perahu merapat. Kosong. Lenteranya masih menyala.', 7], ['f3', 'Ia naik ke menara. Ada langkah lain di belakangnya.', 7],
  ['f4', 'Di puncak, lampu berputar sendiri.', 5], ['f5', 'Paginya, ada surat di dalam botol. Tulisan tangannya sendiri.', 8], ['f6', 'Tanggal di surat itu: besok.', 6], [null, 'Malamnya, lampu itu padam untuk pertama kali.', 6]];
let pilih = 1;
function adegan() {
  $('adegan').replaceChildren(...ADEGAN.map(([g, , d], i) => { const b = document.createElement('button'); b.setAttribute('aria-pressed', i === pilih); b.innerHTML = `<span class="bk ${g ? '' : 'jalan'}">${g ? `<img src="../aset/film/${g}.webp" alt="">` : ''}</span>${i + 1}. ${g ? `${d} detik` : 'Digambar'}`; b.onclick = () => { pilih = i; adegan(); }; return b; }));
  const [g, t] = ADEGAN[pilih]; $('besar').hidden = !g; if (g) $('besar').src = `../aset/film/${g}.webp`; $('teks').textContent = t; $('narasi').value = t; $('judul-adegan').textContent = `Adegan ${pilih + 1}`;
  const total = ADEGAN.reduce((n, a) => n + a[2], 0), awal = ADEGAN.slice(0, pilih).reduce((n, a) => n + a[2], 0) + 1; document.querySelector('.jarum').style.left = `calc(10px + (100% - 20px) * ${awal / total})`;
}
$('klip').innerHTML = ADEGAN.map(([g, , d]) => `<span style="flex:${d};${g ? `background-image:url(../aset/film/${g}.webp)` : ''}"></span>`).join('');
$('narasi').oninput = () => { $('teks').textContent = $('narasi').value; };
$('gelombang').innerHTML = Array.from({ length: 150 }, (_, i) => { const h = 3 + Math.abs(Math.sin(i * .9) * Math.sin(i * .13 + 1) * 30) + (i * 37 % 7); return `<rect x="${i * 4}" y="${20 - h / 2}" width="2" height="${h}" fill="currentColor"/>`; }).join('');
const biaya = () => { $('biaya').textContent = document.querySelector('[name=g]:checked').value; }; $('gerak').onchange = biaya; biaya();

// [nama, keterangan, harga, kategori 0 gratis / 1 saldo gratis / 2 berbayar]
const T = {
  Penulis: { ikon: 'naskah', prov: { Google: ['Tersambung', [['Gemini Flash terbaru', 'Disarankan untuk cerita', 'tergantung akun', 0], ['Gemini Pro terbaru', 'Lebih teliti, lebih lambat', 'cek harga', 2]]], OpenRouter: ['Login', []], OpenAI: ['Isi kunci', []], Claude: ['Isi kunci', []], ChatGPT: ['Khusus versi PC', []] } },
  Pelukis: { ikon: 'kamera', prov: { Pollinations: ['Tersambung', [['FLUX.2 Klein', 'Disarankan. Menerima gambar contoh', '$0,005 / gambar', 1], ['Z-Image Turbo', 'Cepat, cocok untuk latar', '$0,004 / gambar', 1], ['FLUX.1 Schnell', 'Paling murah', '$0,002 / gambar', 1], ['Seedream 5.0 Pro', 'Menerima gambar contoh', '$0,09 / gambar', 2], ['FLUX 3 Image', 'Menerima gambar contoh', '$0,048 / gambar', 2], ['Nano Banana 3', 'Menerima gambar contoh', 'per pemakaian', 2]]], Jadiin: ['Bawaan', [['Koleksi Jadiin', 'Karakter dan latar siap pakai', '$0', 0], ['Gambar sendiri', 'Salin perintah ke ChatGPT atau Gemini, lalu masukkan hasilnya', '$0', 0]]], OpenRouter: ['Login', []], Google: ['Isi kunci', []], OpenAI: ['Isi kunci', []] } },
  Video: { ikon: 'klaper', prov: { Jadiin: ['Bawaan', [['Gambar bergerak', 'Disarankan. Mendekat, geser, dan transisi', '$0', 0], ['Video sendiri', 'Masukkan hasil dari app lain', '$0', 0]]], Pollinations: ['Tersambung', [['Wan 2.2', 'Paling murah', '$0,01 / detik', 2], ['Seedance 1.0 Pro Fast', 'Buatan ByteDance', '$0,021 / detik', 2], ['Seedance 2.0 Fast', 'Buatan ByteDance', '$0,07 / detik', 2], ['Veo 3.1 Fast', 'Buatan Google', '$0,08 / detik', 2], ['Kling 4.0 Flash', 'Buatan Kuaishou', '$0,094 / detik', 2], ['Seedance 2.5', 'Buatan ByteDance', '$0,103 / detik', 2]]], 'fal.ai': ['Isi kunci', []], Google: ['Isi kunci', []] } },
  Narator: { ikon: 'mik', prov: { Jadiin: ['Bawaan', [['Rekam suara sendiri', 'Pakai mikrofon HP atau laptop', '$0', 0]]], Google: ['Tersambung', [['Suara Gemini', 'Bahasa Indonesia', 'tergantung akun', 0]]], OpenAI: ['Isi kunci', []] } },
};
const K = [['Gratis', 'Harganya nol. Jumlah pakainya bisa dibatasi provider.'], ['Saldo gratis', 'Dipotong dari saldo gratis akunmu.'], ['Berbayar', 'Perlu isi saldo di provider.']];
const pakai = { Penulis: 'Gemini Flash terbaru', Pelukis: 'FLUX.2 Klein', Video: 'Gambar bergerak', Narator: 'Rekam suara sendiri' };
let tugas = 'Pelukis', prov = 'Pollinations';
function tim() {
  $('tugas').replaceChildren(...Object.entries(T).map(([n, t]) => { const b = document.createElement('button'); b.role = 'tab'; b.setAttribute('aria-selected', n === tugas); b.innerHTML = `<img src="../aset/alat/${t.ikon}.webp" alt=""><b>${n}</b><small>${pakai[n]}</small>`; b.onclick = () => { tugas = n; prov = Object.keys(t.prov)[0]; tim(); }; return b; }));
  $('prov').replaceChildren(...Object.entries(T[tugas].prov).map(([n, [s]]) => { const b = document.createElement('button'); b.className = /Tersambung|Bawaan/.test(s) ? 'on' : ''; b.setAttribute('aria-pressed', n === prov); b.innerHTML = `${n}<small>${s}</small>`; b.onclick = () => { prov = n; tim(); }; return b; }));
  daftar();
}
function daftar() {
  const [s, semua] = T[tugas].prov[prov], q = $('cari').value.toLowerCase(), isi = semua.filter((m) => (m[0] + m[1]).toLowerCase().includes(q) && (!$('gratis').checked || m[3] < 2));
  if (!semua.length) { $('model').innerHTML = `<h3>${prov} belum tersambung</h3><p>${s === 'Khusus versi PC' ? 'Login ChatGPT direncanakan untuk versi PC.' : 'Daftar modelnya muncul setelah tersambung.'}</p>${s === 'Khusus versi PC' ? '' : `<button class="utama">${s === 'Login' ? `Login ke ${prov}` : `Isi kunci ${prov}`}</button>`}`; return; }
  $('model').innerHTML = K.map(([k, ket], i) => { const l = isi.filter((m) => m[3] === i); return l.length ? `<h3 class="k${i}">${k}</h3><p>${ket}</p>${l.map((m) => `<label class="baris"><input type="radio" name="md" value="${m[0]}" ${pakai[tugas] === m[0] ? 'checked' : ''}><span>${m[0]}<small>${m[1]}</small></span><em>${m[2]}</em></label>`).join('')}` : ''; }).join('') || '<p style="margin-top:16px">Tidak ada model yang cocok.</p>';
}
$('model').onchange = (e) => { pakai[tugas] = e.target.value; tim(); }; $('cari').oninput = daftar; $('gratis').onchange = daftar;
function buka() {
  const [t, l] = location.hash.slice(1).split('/'); document.documentElement.dataset.tema = t === 'terang' ? 'terang' : 'gelap'; const ke = $(l) ? l : 'depan';
  document.querySelectorAll('section').forEach((s) => s.classList.toggle('buka', s.id === ke)); document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('buka', a.dataset.l === ke)); scrollTo(0, 0);
}
document.querySelectorAll('[data-l]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); location.hash = `${document.documentElement.dataset.tema}/${a.dataset.l}`; }; });
addEventListener('hashchange', buka); adegan(); tim(); buka();
