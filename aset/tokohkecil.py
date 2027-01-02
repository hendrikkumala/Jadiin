"""Lembar kecil semua tokoh untuk daftar pilihan: aset/tokoh/kecil.webp. Urutannya dibaca dari js/tokoh.js. Pakai: python aset/tokohkecil.py"""
import os, re
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); js = open(f'{A}/../js/tokoh.js').read(); ids = re.findall(r"\['([a-z-]+)', '[^']+'\]", js[js.index('GRUP_TOKOH'):js.index('TOKOH = GRUP')]); W, H, K = 96, 120, 10
S = Image.new('RGBA', (W * K, H * -(-len(ids) // K)))
for i, n in enumerate(ids):
    k = Image.new('RGBA', (640, 800))
    for b in ('tangan', 'badan', 'kepala'): k.alpha_composite(Image.open(f'{A}/tokoh/{n}-{b}.webp').convert('RGBA').resize((640, 800)))
    if n.startswith('robot'):
        from PIL import ImageDraw
        d = ImageDraw.Draw(k); c = dict(oranye='#ff7a3c', biru='#4f8dff', hijau='#37d67a')[n.split('-')[1]]; [d.rounded_rectangle((376 + s * 44 - 13, 228, 376 + s * 44 + 13, 270), 13, fill=c) for s in (-1, 1)]; d.arc((346, 272, 406, 312), 20, 160, fill=c, width=8)
    S.alpha_composite(k.resize((W, H), Image.LANCZOS), (i % K * W, i // K * H))
S.save(f'{A}/tokoh/kecil.webp', quality=86, method=6); print(len(ids), 'tokoh', os.path.getsize(f'{A}/tokoh/kecil.webp') // 1000, 'KB')
