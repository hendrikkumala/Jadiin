// Garis waktu di Edit video: semua layer, cuplikan, gelombang suara, menggeser, menarik ujung, dan memperbesar sampai per frame.
// Layar sempit: garis merahnya diam di tengah dan isinya yang digeser. Layar lebar: garisnya yang berjalan.
// h = { E, lebar(), waktu(), ke(t), intip(t), pilihan(), pilih(j, id), mulaiUbah(), selesaiUbah(), berhenti() } dari js/layaredit.js.
import { FPS, posisi, baris, lamaEdit, lamaItem, mediaOf, sebutItem, tempelan, tempel, tarik, geser, urutkan, itemOf, mulaiItem, pulih, foto } from './editan.js';
import { kalimatSub } from './takarir.js';
import { urlFoto } from './foto.js';
import { acakan } from './musik.js';
import { el, alat } from './ui.js';

export const NAMA_LAYER = { efek: ['Efek', 'tongkat'], teks: ['Teks', 'huruf'], sub: ['Subtitle', 'takarir'], atas: ['Di atas', 'bingkai'], utama: ['Video', 'klaper'], suara: ['Suara', 'mik'], lagu: ['Lagu', 'piringan'] };
const TINGGI = { efek: 28, teks: 28, sub: 24, atas: 40, utama: 56, suara: 34, lagu: 34 }, CELAH = 6, ATAS = 26, MAKS_SKALA = FPS * 42;
const jepit = (x, a, z) => Math.min(z, Math.max(a, x)), px = (n) => `${n}px`;
export const jam = (t) => { const s = Math.floor(t + 1e-6); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const LANGKAH = [1 / FPS, 2 / FPS, 5 / FPS, 10 / FPS, 1, 2, 5, 10, 15, 30, 60, 120];

export function garisWaktu(h) {
  const { E } = h, kotak = new Map(), alamat = new Map(); let skala = 0, kalimat = [], yang = '', harap = 0, seret = null, minta = 0, cubit = null;
  const penggaris = el('div', { class: 'penggaris', 'aria-hidden': 'true' }), jarum = el('div', { class: 'jarum', 'aria-hidden': 'true' }), subnya = el('div', { class: 'barissub', hidden: true }), isi = el('div', { class: 'isijalan' }, penggaris, subnya), jalan = el('div', { class: 'jalanku', tabindex: '-1' }, isi), nama = el('div', { class: 'namalayer' }), akar = el('div', { class: 'garisku', role: 'group', 'aria-label': 'Garis waktu' }, nama, jalan);
  const pinggir = () => (h.lebar() ? 14 : jalan.clientWidth / 2), X = (t) => pinggir() + t * skala, ujung = () => Math.max(lamaEdit(E), ...['efek', 'teks', 'atas', 'suara'].flatMap((j) => E[j].map((x) => x.mulai + x.lama)), 0);
  const pas = () => jepit((jalan.clientWidth - (h.lebar() ? 60 : 40)) / Math.max(1, lamaEdit(E)), 0.5, 200);
  const baris1 = () => { let y = ATAS; return ['efek', 'teks', 'sub', 'atas', 'utama', 'suara', 'lagu'].filter((j) => (j === 'sub' ? !!E.sub : E[j].length || j === 'utama')).map((j) => { const b = j === 'utama' || j === 'sub' ? { n: 1, m: new Map() } : baris(E, j), T = TINGGI[j], r = { j, y, T, b }; y += (T + CELAH) * b.n; return r; }); };

  // ---------- Menggambar ----------
  function potongan(j, x) {
    const e = el('button', { type: 'button', class: `pot l-${j}`, 'data-j': j, 'data-id': x.id }, ['utama', 'atas'].includes(j) ? el('span', { class: 'cuplik' }) : ['suara', 'lagu'].includes(j) ? el('canvas', { class: 'gelombangku' }) : null, el('span', { class: 'namapot' }), el('span', { class: 'pegang kiri', 'data-sisi': 'kiri' }), el('span', { class: 'pegang kanan', 'data-sisi': 'kanan' }));
    kotak.set(x.id, e); isi.append(e); return e;
  }
  function susun() {
    if (!skala) skala = h.lebar() ? pas() : Math.max(pas(), 8);
    const ada = new Set(), l = baris1(), pil = h.pilihan(), pos = posisi(E), total = lamaEdit(E);
    const s = l.find((r) => r.j === 'sub'); kalimat = s ? kalimatSub(E) : []; yang = ''; subnya.hidden = !s; if (s) { subnya.style.top = px(s.y); subnya.style.height = px(s.T); subnya.classList.toggle('mati', !E.sub.nyala); subnya.classList.toggle('dipilih', pil?.j === 'sub'); }
    for (const { j, y, T, b } of l) if (j !== 'sub') E[j].forEach((x, i) => {
      const e = kotak.get(x.id) || potongan(j, x), mulai = j === 'utama' ? pos[i].mulai : x.mulai, lama = lamaItem(E, j, x), W = Math.max(6, lama * skala - (j === 'utama' ? 2 : 0)); ada.add(x.id);
      e.style.left = px(X(mulai)); e.style.top = px(y + (b.m.get(x.id) || 0) * (T + CELAH)); e.style.width = px(W); e.style.height = px(T);
      e.classList.toggle('dipilih', pil?.id === x.id); e.classList.toggle('diluar', mulai >= total - 1e-3); e.classList.toggle('sempit', W < 46); e.setAttribute('aria-pressed', String(pil?.id === x.id));
      if (x.jalur || e.querySelector('.titikku')) { e.querySelectorAll('.titikku').forEach((n) => n.remove()); x.jalur?.forEach((k) => { if (k.t < -0.01 || k.t > lama + 0.01) return; const n = el('i', { class: 'titikku' }); n.style.left = px(k.t * skala); e.append(n); }); }
      const s = sebutItem(E, j, x); e.querySelector('.namapot').textContent = s; e.setAttribute('aria-label', `${NAMA_LAYER[j][0]}${j === 'utama' ? ` ${i + 1}` : ''}: ${s}, mulai ${jam(mulai)}, ${lama.toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik`);
    });
    for (const [id, e] of kotak) if (!ada.has(id)) { e.remove(); kotak.delete(id); }
    // Tanda sambungan di antara video utama.
    isi.querySelectorAll('.sambungku').forEach((x) => x.remove()); const u = l.find((r) => r.j === 'utama');
    pos.slice(1).forEach((p) => { if (p.lama * skala > 34) isi.append(el('button', { type: 'button', class: `sambungku${p.k.sambung ? ' ada' : ''}`, 'data-sambung': p.k.id, 'aria-label': `Sambungan sebelum ${sebutItem(E, 'utama', p.k)}` })); });
    isi.querySelectorAll('.sambungku').forEach((x) => { const p = pos.find((q) => q.k.id === x.dataset.sambung); x.style.left = px(X(p.mulai) - 14); x.style.top = px(u.y + u.T / 2 - 14); });
    nama.replaceChildren(...l.map(({ j, y, T, b }) => { const d = el('div', {}, alat(NAMA_LAYER[j][1]), NAMA_LAYER[j][0]); d.style.top = px(y); d.style.height = px((T + CELAH) * b.n - CELAH); return d; }));
    isi.style.width = px(pinggir() * 2 + ujung() * skala + (h.lebar() ? 80 : 0)); const t = l.at(-1); isi.style.height = px(t.y + (t.T + CELAH) * t.b.n + 6); nama.style.height = isi.style.height;
    (h.lebar() ? isi : akar).append(jarum); taruh(); lihat();
  }
  // Hanya bagian yang terlihat yang diberi cuplikan, gelombang, dan angka, jadi editan panjang tetap ringan.
  function lihat() {
    const a = jalan.scrollLeft - 60, z = jalan.scrollLeft + jalan.clientWidth + 60, langkah = LANGKAH.find((n) => n * skala >= 62) || 300, l = [];
    for (let i = Math.max(0, Math.floor((a - pinggir()) / skala / langkah)); i * langkah <= ujung() + langkah; i++) { const t = i * langkah, x = X(t); if (x > z) break; const f = Math.round(t * FPS) % FPS, s = el('span', { class: f ? 'kecilan' : undefined }, f ? `f ${f}` : jam(t)); s.style.left = px(x); l.push(s); }
    penggaris.replaceChildren(...l);
    if (!subnya.hidden) { const ada = kalimat.map((k, i) => [k, i]).filter(([k]) => X(k.sampai) > a && X(k.dari) < z), kunci = `${ada[0]?.[1]}-${ada.at(-1)?.[1]}-${skala}-${pinggir()}`; if (kunci !== yang) { yang = kunci; subnya.replaceChildren(...ada.map(([k, i]) => { const e = el('button', { type: 'button', class: 'pot l-sub', 'data-j': 'sub', 'data-id': 'sub', 'data-ke': i, 'aria-label': `Subtitle ${jam(k.dari)}: ${k.teks}` }, el('span', { class: 'namapot' }, k.teks)); e.style.left = px(X(k.dari)); e.style.width = px(Math.max(4, (k.sampai - k.dari) * skala - 2)); return e; })); } }
    for (const j of ['utama', 'atas', 'suara', 'lagu']) for (const x of E[j]) { const e = kotak.get(x.id); if (!e) continue; const L = parseFloat(e.style.left), W = parseFloat(e.style.width), p = Math.max(0, a - L), q = Math.min(W, z - L); if (q > p) (j === 'utama' || j === 'atas' ? cuplikan : gelombang)(e, j, x, p, q, W); }
  }
  function cuplikan(e, j, x, p, q, W) {
    const m = mediaOf(E, x), w = e.querySelector('.cuplik'); if (!m?.strip) return;
    const T = parseFloat(e.style.height), tw = Math.max(18, Math.round(T * m.strip.w / m.strip.h)), dari = Math.floor(p / tw), ke = Math.ceil(q / tw), kunci = [dari, ke, tw, x.dari, x.laju, skala.toFixed(3), x.media].join(); if (w.dataset.kunci === kunci) return;
    const u = alamat.get(m.strip.id); if (u === undefined) { alamat.set(m.strip.id, null); urlFoto(m.strip.id).then((a) => { alamat.set(m.strip.id, a); jadwal(); }); } if (!u) return;
    w.dataset.kunci = kunci;
    w.replaceChildren(...Array.from({ length: ke - dari }, (_, n) => { const i = dari + n, s = x.dari + (i + 0.5) * tw / skala * (x.laju || 1), no = m.jenis === 'foto' ? 0 : jepit(Math.floor(s / (m.detik || 1) * m.strip.n), 0, m.strip.n - 1), d = el('i'); d.style.left = px(i * tw); d.style.width = px(Math.min(tw, W - i * tw) + 0.5); d.style.backgroundImage = `url("${u}")`; d.style.backgroundSize = `${tw * m.strip.n}px ${T}px`; d.style.backgroundPosition = `${-no * tw}px 0`; return d; }));
  }
  function gelombang(e, j, x, p, q) {
    const m = mediaOf(E, x), k = e.querySelector('canvas'), T = parseFloat(e.style.height), w = Math.ceil(q - p), D = Math.min(2, devicePixelRatio || 1), c = k.getContext('2d'); k.style.left = px(p); k.style.width = px(w); k.width = w * D; k.height = T * D; c.scale(D, D);
    const r = m ? null : acakan(x.musik || 'x'), acak = r && Array.from({ length: 97 }, () => 3 + r() * 6), b = m?.bentuk, halus = (n, di) => { const i = Math.floor(n), u = n - i; return di(i) * (1 - u) + di(i + 1) * u; }, baca = (s) => { if (acak) return halus(s * 2.5, (i) => acak[i % 97]); if (!b) return 4; const putar = m.detik - x.dari, d = j === 'lagu' && putar > 0 ? x.dari + (s % putar) : x.dari + s; return halus(d / m.detik * b.length, (i) => Number(b[i] || 0)); }, riak = (i) => 0.72 + 0.28 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
    c.fillStyle = getComputedStyle(e).color; c.globalAlpha = 0.55; for (let i = Math.ceil(p / 4) * 4; i < q; i += 4) { const v = Math.max(1, baca(i / skala) / 9 * riak(i / 4) * (T - 17)); c.fillRect(i - p, T - v - 2, 2, v); }
  }
  const jadwal = () => { if (!minta) minta = requestAnimationFrame(() => { minta = 0; if (akar.isConnected) lihat(); }); };

  // ---------- Waktu ----------
  function taruh(main = false) {
    const t = h.waktu();
    if (!h.lebar()) { jarum.style.transform = ''; harap = t * skala; if (!seret && Math.abs(jalan.scrollLeft - harap) > 0.5) jalan.scrollLeft = harap; return; }
    const x = X(t); jarum.style.transform = `translateX(${x}px)`; if (main && (x > jalan.scrollLeft + jalan.clientWidth - 30 || x < jalan.scrollLeft)) jalan.scrollLeft = x - 60;
  }
  jalan.addEventListener('scroll', () => { jadwal(); nama.style.transform = `translateY(${-jalan.scrollTop}px)`; if (h.lebar() || seret || cubit || Math.abs(jalan.scrollLeft - harap) < 1.5) return; harap = jalan.scrollLeft; h.ke(jepit(jalan.scrollLeft / skala, 0, lamaEdit(E)), true); }, { passive: true });
  function aturSkala(s, t = h.waktu(), diX = null) { const lama = skala; skala = jepit(s, Math.min(pas(), 4), MAKS_SKALA); if (Math.abs(lama - skala) < 1e-4) return; susun(); if (h.lebar()) jalan.scrollLeft = X(t) - (diX ?? jalan.clientWidth / 2); lihat(); }
  // Ctrl + roda tetikus, atau cubit dengan dua jari.
  jalan.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) { if (h.lebar() && !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) && isi.clientHeight <= jalan.clientHeight + 2) { e.preventDefault(); jalan.scrollLeft += e.deltaY; } return; } e.preventDefault(); const x = e.clientX - jalan.getBoundingClientRect().left; aturSkala(skala * Math.exp(-e.deltaY * 0.004), h.lebar() ? (jalan.scrollLeft + x - pinggir()) / skala : undefined, x); }, { passive: false });
  const jarak = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  jalan.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { batal(); h.berhenti(); cubit = { d: jarak(e), s: skala }; } }, { passive: true });
  jalan.addEventListener('touchmove', (e) => { if (cubit && e.touches.length === 2) { e.preventDefault(); aturSkala(cubit.s * jarak(e) / Math.max(20, cubit.d)); } }, { passive: false });
  jalan.addEventListener('touchend', (e) => { if (cubit && e.touches.length < 2) { cubit = null; taruh(); } });

  // ---------- Menggeser dan menarik ujung ----------
  function batal() { if (!seret) return; const s = seret; seret = null; cancelAnimationFrame(s.raf); if (s.jalan) { pulih(E, s.dasar); isi.style.transform = ''; h.selesaiUbah(); } }
  isi.addEventListener('pointerdown', (e) => {
    if (e.button || cubit) return; const p = e.target.closest('.pot'); if (!p || p.dataset.j === 'sub') return;
    const { j, id } = p.dataset, sisi = e.target.closest('.pegang')?.dataset.sisi || '', dipilih = h.pilihan()?.id === id; if (!dipilih && e.pointerType !== 'mouse') return; // di HP, sentuhan pertama memilih; menggeser yang belum dipilih = menggulung
    seret = { j, id, sisi: dipilih ? sisi : '', x0: e.clientX, x: e.clientX, gulung: jalan.scrollLeft, dasar: foto(E), jalan: false, p, no: e.pointerId, t0: h.waktu(), raf: 0 };
    try { p.setPointerCapture(e.pointerId); } catch {}
  });
  isi.addEventListener('pointermove', (e) => { if (!seret || e.pointerId !== seret.no) return; seret.x = e.clientX; if (!seret.jalan) { if (Math.abs(seret.x - seret.x0) < (seret.sisi ? 2 : 6)) return; seret.jalan = true; h.berhenti(); if (h.pilihan()?.id !== seret.id) h.pilih(seret.j, seret.id); const s = seret, maju = () => { if (seret !== s) return; const r = jalan.getBoundingClientRect(), g = s.x > r.right - 34 ? 7 : s.x < r.left + 34 ? -7 : 0; if (g) { jalan.scrollLeft += g; terapkan(); } s.raf = requestAnimationFrame(maju); }; maju(); } terapkan(); });
  function terapkan() {
    const s = seret, { j, id, sisi } = s; pulih(E, s.dasar); const x = itemOf(E, j, id); if (!x) return;
    const d = (s.x - s.x0 + jalan.scrollLeft - s.gulung) / skala, mulai = mulaiItem(E, j, x), lama = lamaItem(E, j, x), titik = [...tempelan(E, id), s.t0], dekat = 8 / skala; let intip = null;
    if (sisi) {
      const tepi = sisi === 'kiri' ? mulai : mulai + lama; tarik(E, j, id, sisi, tempel(tepi + d, titik, dekat) - tepi); const y = itemOf(E, j, id), m2 = mulaiItem(E, j, y), l2 = lamaItem(E, j, y);
      isi.style.transform = j === 'utama' && sisi === 'kiri' ? `translateX(${(lama - l2) * skala}px)` : ''; intip = sisi === 'kiri' ? m2 : m2 + l2 - 1 / FPS;
    } else if (j === 'utama') { const t = (s.x - jalan.getBoundingClientRect().left + jalan.scrollLeft - pinggir()) / skala, lain = posisi(E).filter((p) => p.k.id !== id); urutkan(E, id, lain.filter((p) => p.mulai + p.lama / 2 < t).length); } else {
      const a = tempel(mulai + d, titik, dekat), z = tempel(mulai + lama + d, titik, dekat); geser(E, j, id, Math.abs(a - mulai - d) < 1e-9 && Math.abs(z - mulai - lama - d) > 1e-9 ? z - lama : a);
    }
    susun(); if (intip !== null) h.intip(jepit(intip, 0, Math.max(0, lamaEdit(E) - 0.01))); else h.intip(null);
  }
  function selesai(e) {
    if (!seret || e.pointerId !== seret.no) return; const s = seret; seret = null; cancelAnimationFrame(s.raf); if (!s.jalan) return;
    isi.style.transform = ''; s.p.dataset.baru = '1'; setTimeout(() => delete s.p.dataset.baru); const t = h.lebar() ? s.t0 : jalan.scrollLeft / skala; harap = jalan.scrollLeft; h.ke(jepit(t, 0, lamaEdit(E)), true); h.selesaiUbah();
  }
  isi.addEventListener('pointerup', selesai); isi.addEventListener('pointercancel', () => batal());
  isi.addEventListener('click', (e) => {
    const s = e.target.closest('.sambungku'); if (s) { h.pilih('utama', s.dataset.sambung, 'sambung'); return; }
    const p = e.target.closest('.pot'); if (p?.dataset.j === 'sub') { const k = kalimat[p.dataset.ke]; h.berhenti(); if (k) h.ke(k.dari + 0.05); h.pilih('sub', 'sub'); return; } if (p) { if (!p.dataset.baru) h.pilih(p.dataset.j, p.dataset.id); return; }
    if (e.target.closest('.penggaris')) return; if (h.lebar() && e.detail) h.ke(jepit((e.clientX - isi.getBoundingClientRect().left - pinggir()) / skala, 0, lamaEdit(E))); h.pilih('', '');
  });
  // Di layar lebar, garis merahnya bisa diseret lewat angka waktunya.
  penggaris.addEventListener('pointerdown', (e) => { if (!h.lebar() || e.button) return; const ke = (x) => h.ke(jepit((x.clientX - isi.getBoundingClientRect().left - pinggir()) / skala, 0, lamaEdit(E))); penggaris.setPointerCapture(e.pointerId); ke(e); penggaris.onpointermove = ke; penggaris.onpointerup = penggaris.onpointercancel = () => { penggaris.onpointermove = null; }; });
  const amat = new ResizeObserver(() => { if (akar.isConnected && jalan.clientWidth) susun(); }); amat.observe(jalan);
  return { akar, susun, taruh, perbesar: (k) => aturSkala(skala * k), pas: () => aturSkala(pas()), get skala() { return skala; }, aturSkala, tutup() { amat.disconnect(); cancelAnimationFrame(minta); } };
}
