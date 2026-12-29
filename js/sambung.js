// Belum ada AI yang tersambung: pilih paket dan login di sini, lalu pekerjaan yang tadi diminta langsung dilanjutkan.
import { tersambung, login, akun, lupakanDaftar, uang } from './provider.js';
import { PAKET, pasangPaket, intipPaket, beriKabar, pesan, pakaiLayar } from './tim.js';
import { sesi } from './perangkat.js';
import { el, alat, tombol } from './ui.js';

const SIMPAN = 'jadiin.rencana'; // tetap ada walau halamannya pindah ke situs login
const baca = () => { try { return JSON.parse(sesi.getItem(SIMPAN)); } catch { return null; } };
const tulis = (r) => { try { if (r) sesi.setItem(SIMPAN, JSON.stringify(r)); else sesi.removeItem(SIMPAN); } catch {} };
let jalankan = () => {}, ulang = () => {}, tahan = '', saldo = 0, sibuk = '';
export const pasangSambung = (f) => { jalankan = f; };
export const adaRencana = () => !!baca() || !!sibuk || !!tahan;
export const keAsal = () => baca()?.ke || '#/';
// rencana: { jenis: 'mulai', pakaiIde } = kerjakan ide di layar depan; { jenis: 'buka', ke } = kembali ke episode itu.
export function sambungDulu(rencana) { tulis({ paket: 'gratis', ...rencana }); tahan = sibuk = ''; beriKabar(''); location.hash = '#/sambung'; }
export function lanjutkan() { const r = baca(); tulis(null); tahan = sibuk = ''; beriKabar(''); if (r) jalankan(r); else location.hash = '#/'; }

// Paketnya dipasang, lalu dicek dua hal yang paling sering membuat orang macet: izin model gratis dan saldo kosong.
export async function pasangLaluLanjut() {
  const id = baca()?.paket || 'gratis';
  sibuk = 'Menyiapkan timmu'; tahan = ''; beriKabar(''); ulang();
  try {
    lupakanDaftar('openrouter');
    await pasangPaket(id);
    const a = await akun().catch((x) => { if (x.kind === 'key') throw x; return null; });
    if (a && id === 'gratis' && a.tolak) tahan = 'izin';
    if (a && id !== 'gratis' && a.saldo !== null && a.saldo < 0.05) { tahan = 'saldo'; saldo = Math.max(0, a.saldo); }
  } catch (x) { sibuk = ''; beriKabar(x.message || 'Belum berhasil. Coba lagi.', true); ulang(); return; }
  sibuk = '';
  if (tahan || location.hash !== '#/sambung') ulang(); else lanjutkan();
}

export function layarSambung(layar, segarkan) {
  ulang = segarkan; pakaiLayar(segarkan);
  document.title = 'Pilih tim - Jadiin';
  const r = baca() || { paket: 'gratis' }, siap = tersambung('openrouter'), luar = (url, teks) => el('a', { class: 'biasa', href: url, target: '_blank', rel: 'noopener' }, teks);
  const masuk = async () => { beriKabar(''); try { await login('openrouter'); } catch (x) { beriKabar(x.message || 'Login belum bisa dibuka. Coba lagi.', true); ulang(); } };
  const layarnya = sibuk ? [el('div', { class: 'kerja' }, alat('lampu'), el('p', { role: 'status' }, sibuk), el('i', { class: 'jalan', 'aria-hidden': 'true' }))]
    : tahan === 'izin' ? [el('header', {}, el('div', {}, el('h1', {}, 'Satu izin lagi'), el('p', {}, 'Di akun OpenRouter-mu, model gratis masih dimatikan. Buka pengaturan privasinya, nyalakan izin untuk model gratis, lalu kembali ke sini.'))), el('p', {}, 'Gantinya, tulisanmu boleh dipakai untuk melatih AI. Jadi jangan menulis hal rahasia.'), el('div', { class: 'aksi' }, luar('https://openrouter.ai/settings/privacy', 'Buka pengaturan privasi')),
      dasar([tombol('Sudah, lanjut', pasangLaluLanjut, 'utama'), tombol('Lewati', lanjutkan)])]
    : tahan === 'saldo' ? [el('header', {}, el('div', {}, el('h1', {}, 'Saldonya belum ada'), el('p', {}, `Saldo OpenRouter-mu ${saldo ? uang(saldo) : '$0'}. Paket ini perlu saldo. Isi mulai $5, atau mulai dulu dengan paket Gratis.`))), el('div', { class: 'aksi' }, luar('https://openrouter.ai/settings/credits', 'Isi saldo'), tombol('Pakai Gratis dulu', () => { tulis({ ...baca(), paket: 'gratis' }); pasangLaluLanjut(); })),
      dasar([tombol('Sudah diisi, lanjut', pasangLaluLanjut, 'utama')])]
    : [el('header', {}, el('div', {}, el('h1', {}, 'Pilih timmu dulu'), el('p', {}, r.jenis === 'mulai' ? 'Idemu sudah tersimpan. Setelah login, langsung dikerjakan.' : 'Setelah login, kamu kembali ke pekerjaanmu.'))), pesan(),
      el('div', { class: 'paket', role: 'group', 'aria-label': 'Paket' }, PAKET.map(([id, nama, ket]) => {
        const harga = el('em', {}, id === 'gratis' ? '$0' : '');
        if (id !== 'gratis') intipPaket(id).then(({ total }) => { harga.textContent = `±${uang(total)} per video`; }).catch(() => {});
        return el('button', { type: 'button', 'aria-pressed': String(r.paket === id), onclick: () => { tulis({ ...r, paket: id }); beriKabar(''); ulang(); } }, el('b', {}, nama), harga, el('span', {}, ket));
      })),
      el('p', { class: 'catatan' }, r.paket === 'gratis' ? 'Tidak perlu isi saldo. Bisa naik paket kapan saja.' : 'Memakai saldo OpenRouter-mu, mulai $5. Harga tiap gambar dan video tampil dulu sebelum dibuat.'),
      el('p', { class: 'catatan' }, 'OpenRouter adalah satu akun untuk banyak AI. ', el('a', { href: '#/tim' }, 'Pakai provider lain'), ' atau ', el('a', { href: '#/panduan' }, 'baca panduannya'), '.'),
      dasar([siap ? tombol('Pakai paket ini, lanjut', pasangLaluLanjut, 'utama') : tombol('Login ke OpenRouter, lalu lanjut', masuk, 'utama'), el('a', { class: 'biasa', href: r.jenis === 'buka' ? r.ke : '#/' }, 'Kembali')])];
  layar.replaceChildren(el('section', { class: 'sambungku adabilah' }, layarnya));
}
const dasar = (l) => el('div', { class: 'bilah' }, el('div', { class: 'aksi' }, l));
