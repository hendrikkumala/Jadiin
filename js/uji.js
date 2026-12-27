import { listModels, fromText, fromReference, wait, DEFAULT_TEXT, DEFAULT_REF } from './pollinations.js';
import { cutout, grounded } from './cutout.js';
import { GAYA, SENDIRI } from './gaya.js';

const $ = (id) => document.getElementById(id);
const KEY = 'jadiin.key.pollinations'; // awalan wajib: alamat ini dipakai bersama Gaby

// [label, nama, ciri-ciri, ciri yang dikunci di setiap pose]
const EXAMPLES = [
  ['Oyen', 'Oyen', 'a chubby orange tabby kitten with a cream belly, big round green eyes, a small red scarf and a short striped tail', 'orange tabby fur, cream belly, green eyes, red scarf'],
  ['Bolt', 'Bolt', 'a small round teal robot with one big yellow eye, short stubby legs, an orange backpack and a bent antenna', 'exactly one single round yellow eye in the middle of the face (a cyclops, never two eyes), one antenna, orange backpack'],
  ['Kirana', 'Kirana', 'a cheerful 8-year-old Indonesian girl with two short black pigtails, a yellow raincoat, a blue skirt and red boots', 'two short black pigtails, yellow raincoat, blue skirt, red boots'],
];
// Jangan menyebut jumlah mata/tangan di sini ("eyes wide" membuat Bolt bermata dua).
// [label, perintah, tinggi dari tanah]
const POSES = [
  ['Senyum melambai', 'standing still, one hand raised and waving hello, big happy open smile', 0],
  ['Lari', 'running fast to the right, both feet off the ground, excited open-mouth smile', 0.04],
  ['Kaget', 'standing still facing the viewer, startled and frozen, both hands raised beside the head, mouth wide open in a round O shape. Not running, not walking', 0],
  ['Sedih', 'sitting on the ground with shoulders slumped, looking downward, small downturned mouth, one tear drop', 0],
  ['Menunjuk', 'standing still, one arm stretched out pointing to the right, curious cheerful smile', 0],
];
const PLAIN = 'full body, entire character visible, centered with empty space around it, single character, plain solid white background, no shadow, no ground, no text';

let main = null;      // { blob, bmp, name, desc, style, seed, model }
let poses = [];       // { label, src, cut, clean, mark, how, model }
let busy = null;      // AbortController saat bekerja

function msg(id, text, kind = '') { $(id).textContent = text; $(id).className = `msg ${kind}`; }
function store(fn) { try { return fn(); } catch { return null; } }
let key = store(() => localStorage.getItem(KEY)) || '';

function showKey() {
  $('key').value = '';
  $('key').placeholder = key ? 'Kunci tersimpan. Isi untuk mengganti' : 'sk_...';
  $('key-del').hidden = !key;
}
$('key-save').onclick = () => {
  const v = $('key').value.trim();
  if (!v.startsWith('sk_')) return msg('key-msg', 'Kuncinya harus berawalan sk_.', 'bad');
  key = v;
  const saved = store(() => { localStorage.setItem(KEY, v); return true; });
  showKey();
  msg('key-msg', saved ? 'Kunci tersimpan di HP ini.' : 'Kunci dipakai sampai halaman ditutup.', 'ok');
};
$('key-del').onclick = () => { key = ''; store(() => localStorage.removeItem(KEY)); showKey(); msg('key-msg', 'Kunci dihapus.'); };

for (const [label, name, desc, lock] of EXAMPLES) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = label;
  b.onclick = () => { $('name').value = name; $('desc').value = desc; $('lock').value = lock; };
  $('examples').append(b);
}
GAYA.forEach(([id, label]) => $('style').add(new Option(label, id)));
$('style').add(new Option('Tulis gaya sendiri', SENDIRI));
$('style').onchange = () => { $('own-box').hidden = $('style').value !== SENDIRI; };

// ---------- Daftar mesin ----------
const tag = (m) => (m.price === null ? 'harga tidak tetap' : `${String(m.price).replace('.', ',')} saldo per gambar`);
function fill(sel, list, preferred) {
  const cost = (m) => m.price ?? Infinity;
  const sorted = [...list].sort((a, b) => (cost(a) === cost(b) ? 0 : cost(a) - cost(b)));
  sel.replaceChildren(...sorted.map((m) => new Option(`${m.id.split('/').pop()} (${tag(m)})`, m.id)));
  if (sorted.some((m) => m.id === preferred)) sel.value = preferred;
}
const unknown = (id) => ({ id, price: null });
async function loadModels() {
  let all = [];
  try { all = await listModels(); } catch { msg('make-msg', 'Daftar mesin belum bisa dimuat, jadi dipakai mesin bawaan.'); }
  const ref = all.filter((m) => m.ref);
  const text = all.filter((m) => !/edit|kontext/i.test(m.id));
  fill($('model'), text.length ? text : [unknown(DEFAULT_TEXT)], DEFAULT_TEXT);
  fill($('ref-model'), ref.length ? ref : [unknown(DEFAULT_REF)], DEFAULT_REF);
}

// ---------- Kerja ----------
function working(on) {
  busy = on ? new AbortController() : null;
  $('make').disabled = $('poses').disabled = on;
  $('stop').hidden = !on;
  document.querySelectorAll('.again').forEach((b) => { b.disabled = on; });
}
const how = () => document.querySelector('input[name=how]:checked').value;
document.querySelectorAll('input[name=how]').forEach((r) => { r.onchange = () => { $('ref-box').hidden = how() !== 'ref'; }; });
$('stop').onclick = () => busy?.abort();

$('make').onclick = async () => {
  if (busy) return;
  const name = $('name').value.trim(), desc = $('desc').value.trim(), lock = $('lock').value.trim();
  if (!key) return msg('make-msg', 'Isi kunci Pollinations dulu di bagian 1.', 'bad');
  if (!name || desc.length < 10) return msg('make-msg', 'Isi nama dan ciri-cirinya dulu.', 'bad');
  const own = $('style').value === SENDIRI;
  const style = own ? $('own').value.trim() : GAYA.find((g) => g[0] === $('style').value)[2];
  if (!style) return msg('make-msg', 'Tulis dulu gaya gambarnya.', 'bad');
  const model = $('model').value;
  const seed = Math.floor(Math.random() * 2e9);
  working(true);
  msg('make-msg', 'Sedang menggambar...');
  try {
    const blob = await fromText(`${desc}.${lock ? ` Must have: ${lock}.` : ''} Standing in a neutral pose facing the viewer, friendly face. ${style}. ${PLAIN}`,
      { key, model, seed, signal: busy.signal, onWait: (s) => msg('make-msg', `Menunggu jatah, sekitar ${s} detik...`) });
    const bmp = await createImageBitmap(blob);
    main = { blob, bmp, name, desc, lock, style, seed, model };
    poses = []; draw();
    if ($('main-img').src) URL.revokeObjectURL($('main-img').src);
    $('main-img').src = URL.createObjectURL(blob);
    $('main-box').hidden = $('pose-sec').hidden = false;
    msg('make-msg', 'Jadi! Kalau cocok, lanjut ke bagian 3.', 'ok');
    msg('pose-msg', '');
  } catch (e) { msg('make-msg', e.kind ? e.message : 'Gambarnya tidak bisa dibaca. Coba lagi.', 'bad'); }
  working(false);
};

function cut(p) {
  const c = cutout(p.src, Number($('tol').value));
  p.clean = c.clean;
  p.canvas = grounded(c, p.lift);
}

async function makePose(i) {
  const [label, action, lift] = POSES[i], way = how();
  const must = main.lock ? ` Must stay identical: ${main.lock}.` : '';
  const model = way === 'ref' ? $('ref-model').value : main.model;
  const opt = { key, model, seed: main.seed, signal: busy.signal, onWait: (s) => msg('pose-msg', `${label}: menunggu jatah, sekitar ${s} detik...`) };
  const blob = way === 'ref'
    ? await fromReference(`Redraw this exact same character in a new pose: ${action}. Keep the same face, body proportions, colors, clothes, accessories and art style. The character is ${main.desc}.${must} ${PLAIN}`, main.blob, opt)
    : await fromText(`${main.desc}.${must} The character is ${action}. ${main.style}. ${PLAIN}`, opt);
  const p = { label, src: await createImageBitmap(blob), mark: '', how: way, model, lift };
  cut(p);
  poses[i] = p;
  draw();
}
async function run(list) {
  if (busy || !main) return;
  if (!key) return msg('pose-msg', 'Isi kunci Pollinations dulu di bagian 1.', 'bad');
  working(true);
  let done = 0, last = null;
  for (const i of list) {
    msg('pose-msg', `Menggambar ${POSES[i][0]} (${list.indexOf(i) + 1} dari ${list.length})...`);
    try {
      if (list.indexOf(i)) await wait(3000, busy.signal); // batas 20 per menit
      await makePose(i); done++;
    } catch (e) {
      last = e.kind ? e : new Error('Gambarnya tidak bisa dibaca.');
      if (['stop', 'key', 'saldo', 'jatah', 'jaringan'].includes(e.kind)) break;
    }
  }
  msg('pose-msg', last ? `${done} dari ${list.length} pose jadi. ${last.message}` : 'Selesai. Nilai tiap pose: mirip atau beda?', last ? 'bad' : 'ok');
  working(false);
}
$('poses').onclick = () => run(POSES.map((_, i) => i));

function draw() {
  $('cards').replaceChildren();
  poses.forEach((p, i) => {
    const card = document.createElement('div'); card.className = 'pose';
    p.canvas.setAttribute('role', 'img'); p.canvas.setAttribute('aria-label', `${main.name}: ${p.label}`);
    const title = document.createElement('p'); title.textContent = p.label + (p.clean ? '' : ' (latar kurang bersih)');
    const row = document.createElement('div'); row.className = 'row';
    for (const m of ['Mirip', 'Beda']) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = m;
      b.setAttribute('aria-pressed', p.mark === m);
      b.onclick = () => { p.mark = m; draw(); };
      row.append(b);
    }
    const again = document.createElement('button'); again.type = 'button'; again.className = 'link again'; again.textContent = 'Ulang pose ini';
    again.disabled = !!busy; again.onclick = () => run([i]);
    card.append(p.canvas, title, row, again);
    $('cards').append(card);
  });
  const list = poses.filter(Boolean), good = list.filter((p) => p.mark === 'Mirip').length;
  $('sheet-sec').hidden = !list.length;
  $('score').textContent = `${good} dari ${list.length} pose kamu nilai mirip.`;
}
$('tol').onchange = () => {
  poses.forEach(cut);
  draw();
};

$('sheet').onclick = () => {
  const list = poses.filter(Boolean), S = 400, H = 470;
  const cv = document.createElement('canvas');
  cv.width = S * 3; cv.height = 60 + H * Math.ceil((list.length + 1) / 3);
  const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = '#2b2118'; c.font = 'bold 28px sans-serif'; c.fillText(`Jadiin: ${main.name}`, 16, 40);
  const cell = (n, img, a, b, scene) => {
    const x = (n % 3) * S, y = 60 + Math.floor(n / 3) * H;
    if (scene) { c.fillStyle = '#8fd3ff'; c.fillRect(x, y, S, S); c.fillStyle = '#7cc46b'; c.fillRect(x, y + S * 0.62, S, S * 0.38); }
    c.drawImage(img, x, y, S, S);
    c.fillStyle = '#2b2118'; c.font = 'bold 20px sans-serif'; c.fillText(a, x + 10, y + S + 26, S - 20);
    c.font = '16px sans-serif'; c.fillText(b, x + 10, y + S + 50, S - 20);
  };
  cell(0, main.bmp, 'Karakter utama', main.model, false);
  list.forEach((p, i) => cell(i + 1, p.canvas, `${p.label}: ${p.mark || 'belum dinilai'}`, `${p.how === 'ref' ? 'contoh' : 'teks'}, ${p.model}`, true));
  cv.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `jadiin-${main.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'karakter'}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }, 'image/png');
};

showKey();
loadModels();
