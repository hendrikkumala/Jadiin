const imgs = document.querySelectorAll('[data-i]'), tabs = document.querySelectorAll('[data-g]');
function gaya(g) {
  document.body.dataset.gaya = g;
  imgs.forEach((i) => { i.src = `${g}/${i.dataset.i}.webp`; });
  tabs.forEach((t) => t.setAttribute('aria-pressed', t.dataset.g === g));
}
tabs.forEach((t) => { t.onclick = () => gaya(t.dataset.g); });
const kabar = document.getElementById('kabar'), klaper = document.querySelector('.klaper');
document.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { kabar.textContent = b.dataset.k; }; });
let t;
function tutup() { klaper.classList.add('tutup'); clearTimeout(t); t = setTimeout(() => klaper.classList.remove('tutup'), 900); }
klaper.addEventListener('click', tutup);
document.querySelector('.utama').onclick = () => { kabar.textContent = 'Siap! Tim mulai kerja. (Ini baru sketsa, jadi belum jalan beneran.)'; tutup(); };
gaya('tanahliat');
