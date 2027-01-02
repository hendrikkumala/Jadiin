"""Menjadikan bagian mentah tokoh (dibuat aset/tokoh.py) satu lembar per tokoh: aset/tokoh/<nama>.webp, dan letaknya di js/petatokoh.js.
Pakai: python aset/petatokoh.py <folder mentah> [nama ...]. Yang tidak disebut tidak berubah."""
import json, os, re, sys
from PIL import Image, ImageChops
A = os.path.dirname(os.path.abspath(__file__)); F = sys.argv[1]; JS = f'{A}/../js/petatokoh.js'; L = 1320
lama = open(JS).read() if os.path.exists(JS) else ''; peta = {n: json.loads(v) for n, v in re.findall(r"^  '([a-z-]+)': (\[.*\]),$", lama, re.M)}
# Ujung atas tiap ruas lengan dipudarkan, supaya bahu, siku, dan pergelangannya menyatu dan tidak terlihat seperti ditempel. [mulai terlihat, terlihat penuh] dari sendinya, dalam satuan Blender.
PUDAR = {'lengan': (-.17, .05), 'hasta': (-.15, .07), **{n: (-.1, .06) for n in ('buka', 'tunjuk', 'santai', 'jempol')}}
for w in sys.argv[2:] or sorted(d for d in os.listdir(F) if os.path.exists(f'{F}/{d}/letak.json')):
    d = json.load(open(f'{F}/{w}/letak.json')); q = d['q']; rapat = {}
    for n, (sx, sy) in d['l'].items():
        g = Image.open(f'{F}/{w}/{n}.png').convert('RGBA')
        if n in PUDAR and not w.startswith('robot'):
            a, z = (sy + v * 160 * q for v in PUDAR[n]); m = Image.new('L', (1, g.size[1])); u = [min(1, max(0, (y - a) / (z - a))) for y in range(g.size[1])]; m.putdata([round(255 * v * v * (3 - 2 * v)) for v in u]); g.putalpha(ImageChops.multiply(g.getchannel('A'), m.resize(g.size)))
        b = g.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox() or (0, 0, 1, 1); rapat[n] = (g.crop(b), sx - b[0], sy - b[1])
    x = y = t = 0; letak = {}
    for n, (g, sx, sy) in sorted(rapat.items(), key=lambda v: -v[1][0].size[1]):
        if x + g.size[0] > L: x = 0; y += t + 2; t = 0
        letak[n] = [x, y, *g.size, round(sx, 1), round(sy, 1)]; x += g.size[0] + 2; t = max(t, g.size[1])
    S = Image.new('RGBA', (L, y + t)); [S.paste(rapat[n][0], tuple(l[:2])) for n, l in letak.items()]; S.save(f'{A}/tokoh/{w}.webp', quality=86, method=6); peta[w] = [q, dict(sorted(letak.items()))]; print(w, S.size, os.path.getsize(f'{A}/tokoh/{w}.webp') // 1000, 'KB')
isi = ',\n'.join(f"  '{n}': {json.dumps(v, separators=(',', ':'))}" for n, v in sorted(peta.items()))
open(JS, 'w').write(f"// Dibuat aset/petatokoh.py, jangan diubah sendiri. Tiap tokoh: [ukuran rendernya, {{ bagian: [x, y, lebar, tinggi di lembarnya, sumbu x, sumbu y] }}].\nexport const PETA = {{\n{isi},\n}};\n")
