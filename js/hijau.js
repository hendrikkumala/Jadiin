// Menghapus latar polos (layar hijau atau biru) dari video dan foto di atas video. Dihitung di perangkat, tanpa AI dan tanpa biaya.
//   x.hijau = { warna: '#00b140', kuat: 0..1 }
const keAngka = (w) => [1, 3, 5].map((i) => parseInt(w.slice(i, i + 2), 16) / 255), kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const LEBAR = 0.075, batas = (kuat) => 0.045 + 0.19 * kuat; // jarak warna yang dianggap latar
const TITIK = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const WARNA = `precision mediump float;varying vec2 u;uniform sampler2D g;uniform vec3 k;uniform float b;
vec2 cc(vec3 c){float y=dot(c,vec3(.299,.587,.114));return vec2((c.b-y)*.565,(c.r-y)*.713);}
void main(){vec4 s=texture2D(g,u);vec3 c=s.rgb;float d=distance(cc(c),cc(k)),a=smoothstep(b,b+${LEBAR},d),n=1.-smoothstep(b,b+${(LEBAR * 3.2).toFixed(3)},d);
if(k.g>=k.r&&k.g>=k.b)c.g=mix(c.g,min(c.g,max(c.r,c.b)),n);else if(k.b>=k.r)c.b=mix(c.b,min(c.b,max(c.r,c.g)),n);else c.r=mix(c.r,min(c.r,max(c.g,c.b)),n);
a*=s.a;gl_FragColor=vec4(c*a,a);}`;
function mesin() {
  const k = kanvas(2, 2), gl = k.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const buat = (j, t) => { const s = gl.createShader(j); gl.shaderSource(s, t); gl.compileShader(s); return s; }, p = gl.createProgram(); gl.attachShader(p, buat(gl.VERTEX_SHADER, TITIK)); gl.attachShader(p, buat(gl.FRAGMENT_SHADER, WARNA)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([n, v]) => gl.texParameteri(gl.TEXTURE_2D, n, v));
  const K = gl.getUniformLocation(p, 'k'), B = gl.getUniformLocation(p, 'b');
  return (g, w, h, warna, kuat) => { if (gl.isContextLost()) return null; if (k.width !== w || k.height !== h) { k.width = w; k.height = h; gl.viewport(0, 0, w, h); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g); gl.uniform3f(K, ...warna); gl.uniform1f(B, batas(kuat)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return k; };
}
// Cadangan untuk perangkat tanpa WebGL: hitungan yang sama, titik demi titik.
function manual(alat, g, w, h, [r0, g0, b0], kuat) {
  const k = alat.hijau2 ||= kanvas(2, 2); if (k.width !== w || k.height !== h) { k.width = w; k.height = h; } const c = k.getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, w, h); c.drawImage(g, 0, 0, w, h); const im = c.getImageData(0, 0, w, h), d = im.data, y0 = 0.299 * r0 + 0.587 * g0 + 0.114 * b0, p0 = (b0 - y0) * 0.565, q0 = (r0 - y0) * 0.713, b = batas(kuat), h_ = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }, utama = g0 >= r0 && g0 >= b0 ? 1 : b0 >= r0 ? 2 : 0;
  for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, e = d[i + 1] / 255, f = d[i + 2] / 255, y = 0.299 * r + 0.587 * e + 0.114 * f, j = Math.hypot((f - y) * 0.565 - p0, (r - y) * 0.713 - q0), n = 1 - h_((j - b) / (LEBAR * 3.2)), m = Math.max(d[i + (utama + 1) % 3], d[i + (utama + 2) % 3]); if (d[i + utama] > m) d[i + utama] += (m - d[i + utama]) * n; d[i + 3] *= h_((j - b) / LEBAR); }
  c.putImageData(im, 0, 0); return k;
}
// alat = tempat menyimpan mesinnya (f.alat). Hasilnya kanvas tembus pandang, sah sampai dipanggil lagi.
export function tanpaLatar(alat, g, { warna, kuat }, lebar) {
  const lw = g.videoWidth || g.width, lh = g.videoHeight || g.height; if (!lw || !lh) return g; const s = Math.min(1, Math.ceil(Math.max(64, lebar) / 64) * 64 / lw, 1920 / Math.max(lw, lh)), w = Math.max(2, Math.round(lw * s)), h = Math.max(2, Math.round(lh * s)), k = keAngka(warna);
  if (alat.hijau === undefined) { try { alat.hijau = mesin(); } catch { alat.hijau = null; } } let hasil = null; if (alat.hijau) try { hasil = alat.hijau(g, w, h, k, kuat); } catch { alat.hijau = null; }
  return hasil || manual(alat, g, w, h, k, kuat);
}
// Warna latarnya dibaca dari pinggir gambar. null = pinggirnya bukan satu warna polos yang cerah.
export function warnaLatar(g) {
  const N = 72, k = kanvas(N, N), c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(g, 0, 0, N, N); const d = c.getImageData(0, 0, N, N).data, ember = Array.from({ length: 24 }, () => [0, 0, 0, 0]); let semua = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (y > N * 0.8 || x > 7 && x < N - 8 && y > 6) continue; semua++; const i = (y * N + x) * 4, [r, e, b] = [d[i], d[i + 1], d[i + 2]], a = Math.max(r, e, b), z = Math.min(r, e, b); if (a < 45 || (a - z) / a < 0.3) continue; const h = a === r ? ((e - b) / (a - z) + 6) % 6 : a === e ? (b - r) / (a - z) + 2 : (r - e) / (a - z) + 4, m = ember[Math.floor(h * 4) % 24]; m[0] += r; m[1] += e; m[2] += b; m[3]++; }
  const n = ember.map((m, i) => m[3] + ember[(i + 1) % 24][3]), i = n.indexOf(Math.max(...n)); if (n[i] < semua * 0.45) return null; const m = [0, 1, 2].map((j) => Math.round((ember[i][j] + ember[(i + 1) % 24][j]) / n[i])); return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
