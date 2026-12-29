# Ikon aplikasi dari ikon klaper 3D: python3 scripts/ikon.py (dari folder android-app)
from PIL import Image, ImageDraw
A = 'android/app/src/main/res/mipmap-'
klaper = Image.open('../aset/alat/klaper.webp').convert('RGBA')
klaper = klaper.crop(klaper.getbbox())
def taruh(n, isi, latar=None):
    k = Image.new('RGBA', (n, n), latar or (0, 0, 0, 0)); s = n * isi / max(klaper.size)
    g = klaper.resize((round(klaper.width * s), round(klaper.height * s)), Image.LANCZOS)
    k.alpha_composite(g, ((n - g.width) // 2, (n - g.height) // 2)); return k
for nama, x in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    taruh(int(108 * x), .56).save(f'{A}{nama}/ic_launcher_foreground.png')
    for berkas, sudut in (('ic_launcher', .22), ('ic_launcher_round', .5)):
        n = int(48 * x); m = Image.new('L', (n * 4, n * 4)); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * 4 * sudut, 255)
        i = taruh(n, .74, (26, 27, 29, 255)); i.putalpha(m.resize((n, n), Image.LANCZOS)); i.save(f'{A}{nama}/{berkas}.png')
