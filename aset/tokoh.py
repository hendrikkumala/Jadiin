"""Tokoh pembawa acara untuk presentasi (js/tokoh.js), semuanya karangan, dirender Blender Cycles jadi bagian-bagian yang digerakkan app:
badan, lengan atas, lengan bawah, empat bentuk tangan, kepala dari delapan arah, mulut setengah dan terbuka untuk tiap arah, dan mata terpejam. Robot: mata dan mulutnya digambar app di layar wajahnya.
Pakai: python aset/tokoh.py <folder mentah> [nama ...], lalu python aset/petatokoh.py <folder mentah>, lalu node tes/tokohkecil.js.
  Q = ukuran, SAMPLES = mutu, BAGIAN="lengan hasta" = hanya bagian itu, BULU=0 = tanpa bulu supaya cepat. Folder mentahnya tidak masuk repo.
Tokoh baru: satu baris di HEWAN atau ORANG, dan namanya di GRUP_TOKOH (js/tokoh.js)."""
import sys, os, math
OUT = sys.argv[1]; WARNA = sys.argv[2:]; BAGIAN = os.environ.get('BAGIAN', '').split() # BAGIAN="kepala badan" hanya merender itu
sys.argv = [sys.argv[0], OUT]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *
import bpy, bmesh
from mathutils import Euler, Vector
AKSEN = dict(oranye=(1, .2, .03), biru=(.02, .2, .9), hijau=(.01, .48, .2)); W, H = 640, 800
def bahan(w): return dict(putih=mat('putih', (.8, .82, .86), .26, coat=.7), gelap=mat('gelap', (.045, .05, .065), .36, .3), kaca=mat('kaca', (.006, .008, .016), .32, coat=.25), aksen=mat('aksen', AKSEN[w], .3, coat=.7), nyala=mat('nyala', tuple(min(1, c + .05) for c in AKSEN[w]), .4, emit=1.35), abu=mat('abu', (.4, .43, .5), .3, .8))
def ruas(m, a, b, r0, r1):
    """Kapsul dari titik a ke b, jari-jarinya mengecil."""
    v = Vector(b) - Vector(a); L = v.length; n = 14; prof = [(r0 * math.sin(i / n * math.pi / 2), -r0 * math.cos(i / n * math.pi / 2)) for i in range(n + 1)] + [(r1 * math.cos(i / n * math.pi / 2), L + r1 * math.sin(i / n * math.pi / 2)) for i in range(n + 1)]
    o = lathe(m, prof, a, n=64, sharp=80); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = v.to_track_quat('Z', 'Y'); return o
def halus(l, n=9):
    """Garis mulus lewat semua titik (Catmull-Rom), supaya badannya tidak bersegi."""
    q = [l[0], *l, l[-1]]; out = []
    for i in range(1, len(q) - 2):
        for j in range(n):
            t = j / n; out.append(tuple(.5 * (2 * q[i][c] + (q[i + 1][c] - q[i - 1][c]) * t + (2 * q[i - 1][c] - 5 * q[i][c] + 4 * q[i + 1][c] - q[i + 2][c]) * t * t + (3 * q[i][c] - q[i - 1][c] - 3 * q[i + 1][c] + q[i + 2][c]) * t ** 3) for c in (0, 1)))
    return [(max(0, r), z) for r, z in out] + [l[-1]]
def badan(k):
    lathe(k['putih'], halus([(0, -1.62), (.24, -1.59), (.46, -1.47), (.63, -1.24), (.76, -.92), (.83, -.5), (.81, -.14), (.7, .14), (.52, .29), (.28, .36), (0, .37)]), sharp=80, n=128); lathe(k['gelap'], [(.768, -.94), (.785, -.9), (.8, -.86), (.79, -.84), (.76, -.92)], sharp=20)
    cyl(k['gelap'], .2, .34, (0, 0, .42)); [cyl(k['abu'], .215, .03, (0, 0, z), b=.01) for z in (.36, .43, .5)]
    o = cyl(k['gelap'], .27, .1, (0, -.765, -.3), (94, 0, 0), .03); cyl(k['nyala'], .17, .08, (0, -.8, -.302), (94, 0, 0), .03); lathe(k['aksen'], [(.22, 0), (.25, .03), (.25, .07), (.22, .09), (.2, .07), (.2, .02), (.22, 0)], (0, -.77, -.3), (94, 0, 0), sharp=80)
    lathe(k['nyala'], [(0, -1.66), (.16, -1.66), (.2, -1.62), (0, -1.6)]); [ell(k['gelap'], (.17, .17, .17), (x * .8, 0, -.06)) for x in (-1, 1)]
def kepala(k):
    box(k['putih'], (1.86, 1.25, 1.36), (0, 0, 1.24), bevel=.46).modifiers[0].segments = 14; box(k['kaca'], (1.5, .9, .98), (0, -.21, 1.22), bevel=.3).modifiers[0].segments = 12
    for s in (-1, 1): cyl(k['gelap'], .32, .12, (s * .95, 0, 1.22), (0, 90, 0), .04); cyl(k['aksen'], .24, .12, (s * 1.02, 0, 1.22), (0, 90, 0), .05)
    cyl(k['gelap'], .13, .08, (0, 0, 1.94), b=.03); ruas(k['abu'], (0, 0, 1.95), (0, 0, 2.2), .035, .03); ell(k['nyala'], (.1, .1, .1), (0, 0, 2.28))
# Lengan semua tokoh digambar lurus ke bawah dengan sendinya di titik nol, lalu diputar app (js/tokoh.js). Jempolnya di sisi kiri gambar; lengan satunya dicerminkan.
def lenganrobot(k): ell(k['gelap'], (.19, .19, .19), (0, 0, 0)); ruas(k['aksen'], (0, 0, -.1), (0, 0, -.4), .155, .135)
def hastarobot(k): ell(k['gelap'], (.135, .135, .135), (0, 0, 0)); ruas(k['putih'], (0, 0, -.1), (0, 0, -.38), .135, .115)
def tanganrobot(bentuk):
    def f(k):
        ell(k['gelap'], (.1, .1, .1), (0, 0, 0)); ell(k['putih'], (.17, .13, .17), (0, 0, -.14)); J = lambda a, b: ruas(k['putih'], a, b, .062, .052)
        for i, x in enumerate((-.1, 0, .1)):
            if bentuk == 'buka': J((x, 0, -.2), (x * 1.9, -.02, -.44 + abs(x) * .5))
            elif bentuk == 'tunjuk' and i == 0: J((x, 0, -.2), (x * .9, -.02, -.52))
            elif bentuk == 'santai': J((x, 0, -.2), (x * 1.1, -.08, -.36))
            else: J((x, -.06, -.22), (x, -.14, -.2))
        J((-.1, 0, -.1), (-.3, -.03, -.17) if bentuk == 'buka' else (-.36, -.03, -.1) if bentuk == 'jempol' else (-.2, -.08, -.24))
    return f
# ---------- Lilin: bentuk-bentuk dilebur jadi satu permukaan mulus, lalu diberi bulu ----------
V = Vector; LOOK = float(os.environ.get('BULU', 1))
def bola(size, loc, rot=(0, 0, 0)):
    me = D.meshes.new('e'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bm.to_mesh(me); bm.free(); o = D.objects.new('e', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def lengkung(l, n=10):
    q = [l[0], *l, l[-1]]; out = []
    for i in range(1, len(q) - 2):
        for j in range(n): t = j / n; out.append(tuple(.5 * (2 * q[i][c] + (q[i + 1][c] - q[i - 1][c]) * t + (2 * q[i - 1][c] - 5 * q[i][c] + 4 * q[i + 1][c] - q[i + 2][c]) * t * t + (3 * q[i][c] - q[i - 1][c] - 3 * q[i + 1][c] + q[i + 2][c]) * t ** 3) for c in range(len(l[0]))))
    return out + [tuple(l[-1])]
sosis = lambda pts, n=7: [bola((r, r, r), (x, y, z)) for x, y, z, r in lengkung(pts, n)]  # [(x, y, z, jari-jari)]
dua = lambda f: [y for x in (-1, 1) for y in f(x)]
def jadikan(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    for p in me.polygons: p.use_smooth = True
    return o
def lebur(objs, voxel=.026, mulus=9, lubang=None):
    """lubang = [(ukuran, letak)]: rongga mulut yang benar-benar dilubangi."""
    for o in bpy.context.scene.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.active_object
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .6; s.iterations = mulus; jadikan(o)
    for uk, lt in lubang or []: b = bola(uk, lt); k = o.modifiers.new('b', 'BOOLEAN'); k.operation = 'DIFFERENCE'; k.object = b; k.solver = 'EXACT'; r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel * .72; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 3; jadikan(o); D.objects.remove(b)
    o.data.materials.clear(); return o
def depan(o, x, z, mulai=-6):
    """Letak y permukaan paling depan di titik (x, z)."""
    ya, p, *_ = o.ray_cast(V((x, mulai, z)), V((0, 1, 0))); return p.y if ya else -.6
def warnai(o, dasar, zona=()):
    """zona = [(warna, [(pusat, ukuran)], lembut)]: bagian di dalam elips itu ikut warnanya. Yang belakangan menang."""
    a = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); o['zona'] = len(zona) + 1; grup = [o.vertex_groups.new(name=f'z{i}') for i in range(len(zona) + 1)]
    for i, v in enumerate(o.data.vertices):
        c = V(dasar); bobot = [1.0] + [0.0] * len(zona)
        for z, (w, l, lembut) in enumerate(zona):
            d = l(v.co) if callable(l) else min(math.sqrt(sum(((v.co[k] - p[k]) / u[k]) ** 2 for k in range(3))) for p, u in l); f = min(1, max(0, (1 + lembut - d) / (2 * lembut))); f = f * f * (3 - 2 * f); c = c.lerp(V(w), f); bobot = [b * (1 - f) for b in bobot]; bobot[z + 1] = f
        a.data[i].color = (*c, 1); [grup[z].add([i], b, 'REPLACE') for z, b in enumerate(bobot) if b > .01]
    o.data.color_attributes.active_color = a; o['warna'] = [*dasar, *[x for w, _, _ in zona for x in w]]; return o
def bhn(n, c, r=.5, sss=0, coat=0, emit=0, metal=0, sheen=0, serat=0, skala=90):
    m = D.materials.new(n); m.use_nodes = True; N, l = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; i = b.inputs; i['Roughness'].default_value = r; i['Subsurface Weight'].default_value = sss; i['Subsurface Radius'].default_value = (.08, .035, .022); i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .06; i['Metallic'].default_value = metal; i['Sheen Weight'].default_value = sheen
    if c is None: t = N.new('ShaderNodeVertexColor'); t.layer_name = 'warna'; l.new(t.outputs[0], i['Base Color'])
    else: i['Base Color'].default_value = (*c, 1)
    if emit: i['Emission Color'].default_value = (*c, 1); i['Emission Strength'].default_value = emit
    if serat: t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = 6; k = N.new('ShaderNodeTexCoord'); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = serat; u.inputs['Distance'].default_value = .02; l.new(k.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], i['Normal'])
    return m
BIASA = False # bulu kuning dan oranye memakai bahan biasa, karena bahan rambut membuat bayangannya kehijauan
def helai(c, licin=.42):
    m = D.materials.new('helai'); m.use_nodes = True
    if BIASA: b = m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (*c, 1); b['Roughness'].default_value = .5; b['Sheen Weight'].default_value = .25; return m
    n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); h = n.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'; x = max(c) or 1; c = [x * (v / x) ** 1.18 * .95 for v in c]; h.inputs['Color'].default_value = (*c, 1)
    for k, v in (('Roughness', licin), ('Radial Roughness', .5), ('Coat', .1), ('Random Color', .06), ('Random Roughness', .15)):
        if k in h.inputs: h.inputs[k].default_value = v
    o = n.new('ShaderNodeOutputMaterial'); l.new(h.outputs[0], o.inputs[0]); return m
def bulu(o, panjang=.055, n=9000, kosong=(), jatuh=.4, licin=.42, tebal=.0085):
    """Tiap warna punya kumpulan helainya sendiri, dan tidak tumbuh di mata, hidung, dan mulut (kosong = [(titik, jari-jari)])."""
    if not LOOK or panjang <= 0: return o
    w = list(o['warna']); h = o.vertex_groups.new(name='panjang'); jarak = {}
    for v in o.data.vertices: d = min([(v.co - V(p)).length / r for p, r in kosong] or [9]); k = min(1, max(0, (d - .85) / .5)); jarak[v.index] = k; h.add([v.index], .3 + .7 * k, 'REPLACE')
    for z in range(o['zona']):
        g = o.vertex_groups[f'z{z}']; luas = 0
        for v in o.data.vertices:
            b = next((q.weight for q in v.groups if q.group == g.index), 0)
            if b > 0: g.add([v.index], b * jarak[v.index], 'REPLACE'); luas += b
        if luas < 3: continue
        o.data.materials.append(helai(w[z * 3:z * 3 + 3], licin)); p = o.modifiers.new(f'bulu{z}', 'PARTICLE_SYSTEM').particle_system; s = p.settings; s.type = 'HAIR'; s.count = max(60, int(n * luas / len(o.data.vertices))); s.hair_length = panjang; s.hair_step = 3; s.render_step = 3; s.child_type = 'INTERPOLATED'; s.rendered_child_count = 26; s.child_length = 1; s.roughness_1 = panjang * .2; s.roughness_2 = panjang * .36; s.roughness_endpoint = panjang * .45; s.clump_factor = .22; s.root_radius = .6; s.tip_radius = .06; s.radius_scale = tebal; s.use_advanced_hair = True; s.normal_factor = panjang * .22; s.object_align_factor = (0, -panjang * .05, -panjang * jatuh); s.brownian_factor = panjang * .06; p.seed = z + 1; p.vertex_group_density = f'z{z}'; p.vertex_group_length = 'panjang'; s.material = len(o.data.materials)
    return o
def pakai(o, m): o.data.materials.append(m); return o
def mata3(x, y, z, r, iris, arah=0):
    """Bola mata besar: iris bergradasi, pupil, dan kornea yang mengilap."""
    m = D.materials.new('mata'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); g = n.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp.inputs['Scale'].default_value = (1, .001, .8); rr = n.new('ShaderNodeValToRGB'); e = rr.color_ramp.elements; e[0].position = 0; e[0].color = (.012, .008, .008, 1); e[1].position = 1; e[1].color = (.004, .003, .004, 1)
    for p, c in ((.08, tuple(v * .3 for v in iris)), (.2, iris), (.4, tuple(v * .65 for v in iris)), (.47, (.004, .003, .004))): q = e.new(p); q.color = (*c, 1)
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], g.inputs[0]); l.new(g.outputs[0], rr.inputs[0]); l.new(rr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .08; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .01
    o = ell(m, (1, 1, 1), (x, y, z)); o.scale = (r * .86, r * .6, r); o.rotation_euler = (0, 0, math.radians(arah)); k = bhn('kilau', (1, 1, 1), .2, emit=2.4); ell(k, (r * .24, r * .08, r * .28), (x - r * .26, y - r * .56, z + r * .36)); ell(k, (r * .1, r * .05, r * .11), (x + r * .26, y - r * .57, z - r * .34))
def garis(o, pts, m, r=.0125, maju=.006): pipe(m, [(x, depan(o, x, z) - maju, z) for x, z in lengkung(pts, 8)], r)
def mulutnya(o, buka, z, lebar=1, lidah=True, gigi=False, bawah=True):
    """Mulut tertutup = garis senyum. Terbuka = rongga yang sudah dilubangi lebur(), diisi lidah."""
    if buka == 0: g = bhn('mulut', (.13, .025, .025), .6); w = lebar; garis(o, [(-.27 * w, z + .085), (-.21 * w, z + .005), (-.1 * w, z - .035), (0, z + .015)] if bawah else [(-.25 * w, z + .07), (-.15 * w, z - .01), (0, z - .035)], g, .0155); garis(o, [(0, z + .015), (.1 * w, z - .035), (.21 * w, z + .005), (.27 * w, z + .085)] if bawah else [(0, z - .035), (.15 * w, z - .01), (.25 * w, z + .07)], g, .0155); bawah and garis(o, [(0, z + .015), (0, z + .08)], g, .0135)
    elif lidah:
        y = depan(o, 0, z - LUB[buka][2] * .2); ell(bhn('lidah', (.86, .2, .22), .35, .25, .5), (LUB[buka][0] * .66 * lebar, .12, LUB[buka][2] * .42), (0, y - .05 if y > -.5 else y - .02, z - LUB[buka][2] * .78))
LUB = {1: (.125, .24, .075), 2: (.165, .28, .16)}  # besar rongga mulut
def pejam3(o, x, z, r, m): garis(o, [(x - r * .85, z + .03), (x - r * .45, z - .05), (x, z - .075), (x + r * .45, z - .05), (x + r * .85, z + .03)], m, .02)
def dasikupu(w, y=-.5, z=.1):
    d = bhn('dasi', w, .55, .1, sheen=.6, serat=.12, skala=160); pakai(lebur([*[bola((.2, .09, .13), (x * .2, y, z), (0, x * -16, x * -8)) for x in (-1, 1)], *[bola((.1, .09, .16), (x * .33, y + .01, z + .02)) for x in (-1, 1)]], .016, 5), d); ell(d, (.075, .08, .08), (0, y - .05, z - .01)); pipe(d, [(.47 * math.cos(a / 30 * 2 * math.pi), .03 + .47 * math.sin(a / 30 * 2 * math.pi), z + .05 + .05 * math.sin(a / 30 * 2 * math.pi)) for a in range(31)], .05)
# ---------- Hewan ----------
HWN = lambda B, M, G, dasi, telinga, iris=(.16, .07, .02), **k: dict(B=B, M=M, G=G, dasi=dasi, telinga=telinga, iris=iris, **k)
BIRU, MERAH, HIJAU, JINGGA, UNGU, KUNING = (.04, .2, .75), (.7, .04, .05), (.03, .36, .2), (.95, .28, .03), (.34, .1, .6), (.95, .6, .05)
HEWAN = dict(
    kucing=HWN((1, .34, .07), (1, .93, .84), (.62, .15, .02), BIRU, 'runcing', (.2, .36, .04), biasa=True, kumis=True, loreng=1, ekor=1),
    anjing=HWN((.74, .385, .18), (1, .93, .82), (.26, .1, .035), MERAH, 'jatuh', moncong='panjang', bercak=True, ekor=4),
    kapibara=HWN((.36, .18, .075), (.46, .26, .12), (.16, .075, .035), HIJAU, 'mungil', moncong='kotak', jeruk=True, panjang=.085, matakecil=.8),
    panda=HWN((.93, .92, .9), (1, 1, 1), (.016, .016, .02), JINGGA, 'bulat', topengmata=True, lengangelap=True, telingagelap=True),
    kelinci=HWN((.86, .8, .78), (1, .97, .95), (.95, .6, .6), (.85, .18, .36), 'panjang', (.3, .09, .08), gigi=True, hidungmuda=True),
    rubah=HWN((.86, .165, .025), (1, .93, .85), (.05, .025, .02), HIJAU, 'runcing', moncong='lancip', kakigelap=True, ekor=2, pipiputih=True),
    beruang=HWN((.3, .13, .05), (.72, .46, .24), (.14, .055, .025), MERAH, 'bulat', moncong='panjang', dalam=True),
    singa=HWN((.88, .42, .14), (1, .88, .66), (.38, .11, .015), BIRU, 'mungil', moncong='panjang', surai=True, ekor=3, hidungmuda=False),
    harimau=HWN((1, .37, .04), (1, .96, .9), (.018, .014, .016), BIRU, 'bulat', (.34, .3, .04), loreng=2, kumis=True, dalam=True, ekor=1, biasa=True),
    koala=HWN((.36, .39, .45), (.84, .86, .9), (.3, .33, .4), (.85, .18, .36), 'besar', hidungbesar=True, panjang=.07),
    gajah=HWN((.26, .36, .5), (.42, .52, .66), (.72, .42, .44), JINGGA, 'gajah', belalai=True, panjang=0),
    pinguin=HWN((.025, .035, .07), (1, 1, 1), (.95, .42, .03), MERAH, '', paruh='runcing', mukaputih=True, sirip=True, panjang=.035),
    bebek=HWN((1, .7, .07), (1, .86, .4), (.98, .32, .02), BIRU, '', biasa=True, paruh='lebar', jambul=True, panjang=.05),
    burunghantu=HWN((.27, .13, .055), (.88, .68, .42), (.95, .5, .05), HIJAU, 'jumbai', (.6, .3, .02), paruh='kecil', piring=True, panjang=.07),
    monyet=HWN((.22, .09, .03), (.92, .62, .4), (.5, .24, .14), KUNING, 'samping', muka=True, ekor=3, panjang=.065),
    babi=HWN((.95, .5, .5), (1, .66, .64), (.85, .32, .36), BIRU, 'lipat', hidungbabi=True, panjang=.016),
    sapi=HWN((.95, .93, .9), (.95, .58, .55), (.02, .017, .018), MERAH, 'sapi', moncong='kotak', bercak=True, tanduk=True, panjang=.035),
    katak=HWN((.13, .48, .05), (.72, .88, .36), (.05, .26, .025), JINGGA, '', matatas=True, panjang=0))
def zonabadan(q):
    B, M, G = q['B'], q['M'], q['G']; z = [(M, [((0, -.56, -.72), (.42, .4, .58))], .2)]
    if not q.get('kakigelap') and not q.get('lengangelap') and not q.get('paruh'): z.append((M, [((x * .38, -.56, -1.55), (.22, .26, .16)) for x in (-1, 1)], .2))
    if q.get('kakigelap') or q.get('lengangelap'): z.append((G, [((x * .37, -.2, -1.5), (.4, .5, .3)) for x in (-1, 1)], .16))
    if q.get('lengangelap'): z.append((G, [((0, 0, .02), (.78, .7, .24))], .14))
    if q.get('ekor') == 1: z.append((G, [((1.4, .36, -.3), (.24, .3, .2)), ((1.24, .45, -.72), (.24, .24, .06)), ((1.2, .5, -1.02), (.24, .24, .06))], .35))
    if q.get('ekor') == 2: z.append((M, [((1.32, .44, -.42), (.3, .34, .28))], .25))
    if q.get('ekor') == 3: z.append((G, [((1.26, .4, -.5), (.24, .3, .22))], .25))
    if q.get('loreng') == 2: z.append((G, [((x * .68, -.05, y), (.3, .6, .045)) for x in (-1, 1) for y in (-.3, -.58, -.86, -1.14)], .4))
    if q.get('bercak') and q.get('tanduk'): z.append((G, [((-.5, -.3, -.35), (.3, .4, .28)), ((.48, -.3, -1.12), (.3, .4, .26))], .14))
    return z
def badan3(q):
    def f(k):
        e = q.get('ekor'); ek = {1: [(.4, .42, -1.3, .14), (.9, .56, -1.34, .13), (1.22, .5, -1.06, .125), (1.2, .4, -.66, .12), (1.36, .36, -.4, .12), (1.4, .36, -.3, .1)], 2: [(.4, .42, -1.25, .14), (.8, .52, -1.2, .24), (1.12, .48, -.88, .29), (1.3, .44, -.5, .18), (1.34, .44, -.3, .06)], 3: [(.4, .42, -1.3, .07), (.9, .56, -1.34, .065), (1.24, .5, -1.02, .06), (1.24, .42, -.66, .06), (1.26, .4, -.5, .15)], 4: [(.4, .42, -1.2, .12), (.8, .5, -1.0, .11), (1.02, .44, -.72, .07)]}.get(e, [])
        o = lebur([*sosis([(0, .03, .16, .4), (0, .02, -.12, .5), (0, .0, -.5, .59), (0, -.02, -.84, .65), (0, -.02, -1.06, .63)], 9), bola((.64, .56, .48), (0, -.02, -1.08)), *dua(lambda x: [bola((.3, .36, .3), (x * .36, -.08, -1.32)), *([] if q.get('paruh') else [bola((.27, .4, .2), (x * .38, -.26, -1.52))])]), *dua(lambda x: [bola((.2, .2, .2), (x * .42, 0, -.1))]), *(sosis(ek) if ek else [])], .028, 9)
        warnai(o, q['B'], zonabadan(q)); pakai(o, bhn('kulit', None, .6, .2, sheen=.3, serat=.0 if q.get('panjang', .055) else .22, skala=34)); bulu(o, q.get('panjang', .055), 9000)
        if q.get('paruh'): [pakai(lebur([bola((.24, .26, .12), (x * .34, -.42, -1.53)), *[bola((.1, .2, .085), (x * .34 + d, -.66 + abs(d) * .3, -1.56)) for d in (-.17, 0, .17)]], .018, 5), bhn('kaki', q['G'], .4, .2, .3)) for x in (-1, 1)]
        dasikupu(q['dasi'])
    return f
def lengan3(q, bagian, bentuk=''):
    def f(k):
        sr = .8 if q.get('sirip') else 1; pj = q.get('panjang', .055) * .9; ujung = q['G'] if q.get('kakigelap') or q.get('lengangelap') else q['B'] if q.get('paruh') else q['M']; dasar = q['G'] if q.get('lengangelap') else q['B']; belang = [(q['G'], [((0, 0, z), (.5, .5, .035)) for z in (-.16, -.36)], .4)] if q.get('loreng') == 2 else []
        if bagian == 'lengan': o = lebur(sosis([(0, 0, 0, .19), (0, 0, -.25, .175), (0, 0, -.48, .165 * sr)], 9), .024, 5); warnai(o, dasar, belang)
        elif bagian == 'hasta': o = lebur(sosis([(0, 0, 0, .165 * sr), (0, 0, -.22, .158 * sr), (0, 0, -.44, .15 * sr)], 9), .024, 5); warnai(o, dasar, belang if q.get('loreng') == 2 else [] if ujung == dasar else [(ujung, [((0, 0, -.62), (.5, .5, .26))], .16)])
        else:
            jari = {'buka': [(-.16, -.02, -.36, .068), (0, -.03, -.41, .07), (.16, -.02, -.36, .068)], 'tunjuk': [(-.06, -.03, -.54, .066), (.04, -.14, -.25, .085), (.13, -.12, -.22, .08)], 'santai': [(-.1, -.07, -.31, .075), (0, -.09, -.34, .078), (.1, -.07, -.31, .075)], 'jempol': [(-.08, -.13, -.24, .082), (.03, -.15, -.25, .085), (.13, -.12, -.22, .08)]}[bentuk]
            if q.get('sirip'): jari = [(0, -.03, -.36, .1)]
            jempol = {'buka': (-.3, -.04, -.2, .062), 'tunjuk': (-.08, -.17, -.17, .07), 'santai': (-.2, -.08, -.24, .064), 'jempol': (-.37, -.05, -.12, .066)}[bentuk]
            o = lebur([bola((.18 * sr, .15 * sr, .17), (0, 0, -.13)), bola((.15 * sr,) * 3, (0, 0, 0)), *[b for x, y, z, r in jari for b in sosis([(x * .55, 0, -.18, r * 1.1), (x * .85, y * .6, (z - .18) / 2, r * 1.03), (x, y, z, r)], 6)], *([] if q.get('sirip') else sosis([(-.07, 0, -.08, .08), ((jempol[0] - .07) / 2 - .03, jempol[1] * .6, (jempol[2] - .08) / 2, .07), jempol], 6))], .018, 4); warnai(o, ujung)
        pakai(o, bhn('kulit', None, .6, .2, sheen=.3, serat=.0 if q.get('panjang', .055) else .22, skala=34)); bulu(o, pj if bagian != 'tangan' else pj * .6, 2600)
    return f
def kepala3(q, buka, tidur=False):
    def f(k):
        B, M, G, T, mc = q['B'], q['M'], q['G'], q['telinga'], q.get('moncong', ''); pj = q.get('panjang', .055); z, zd, tambah = [], [], []; ex, ez, er = .4, 1.28, .245 * q.get('matakecil', 1); zm = .87  # letak mata dan mulut
        bentuk = [bola((1.0, .84, .84), (0, 0, 1.2)), *dua(lambda x: [bola((.5, .42, .36), (x * .5, -.18, .98))])]; d = .05 * buka
        if mc == 'panjang': bentuk += [bola((.36, .46, .27), (0, -.7, .93)), *dua(lambda x: [bola((.25, .3, .2), (x * .15, -.9, .92))]), bola((.22, .3, .15), (0, -.8, .74 - d))]; z.append((M, [((0, -1.0, .86), (.47, .62, .36))], .2)); zm = .84
        elif mc == 'lancip': bentuk += [bola((.34, .5, .24), (0, -.68, .92)), bola((.17, .34, .15), (0, -1.0, .92)), bola((.18, .3, .12), (0, -.8, .76 - d))]; z.append((M, [((0, -.95, .8), (.42, .6, .28)), *[((x * .62, -.5, .86), (.34, .4, .32)) for x in (-1, 1)]], .2)); zm = .82
        elif mc == 'kotak': bentuk += [bola((.56, .5, .36), (0, -.62, 1.0)), bola((.48, .42, .36), (0, -.72, .86)), bola((.36, .34, .2), (0, -.66, .7 - d))]; ex, ez = .5, 1.44; zm = .8; z.append((M, [((0, -1.02, .92), (.6, .5, .46))], .22)); bentuk.append(bola((.86, .74, .6), (0, .02, 1.5)))
        elif q.get('muka'): bentuk += [bola((.56, .4, .36), (0, -.56, .9)), bola((.32, .28, .18), (0, -.7, .72 - d))]; z.append((M, [*[((x * .32, -.75, 1.32), (.38, .4, .36)) for x in (-1, 1)], ((0, -.8, .88), (.62, .6, .42))], .12)); zm = .8; ex = .34; ez = 1.3
        elif q.get('paruh') or q.get('matatas'): pass
        else: bentuk += [*dua(lambda x: [bola((.33, .3, .24), (x * .16, -.66, .92))]), bola((.25, .24, .18), (0, -.62, .77 - d))]; z.append((M, [((0, -.84, .88), (.5, .46, .33))], .22)); zm = .865
        if T == 'runcing': bentuk += dua(lambda x: sosis([(x * .56, .02, 1.72, .32), (x * .7, .02, 2.0, .2), (x * .8, .02, 2.22, .07)])); zd += [((x * .67, -.2, 1.96), (.15, .16, .24)) for x in (-1, 1)]; q.get('kakigelap') and z.append((G, [((x * .78, 0, 2.2), (.22, .3, .2)) for x in (-1, 1)], .2))
        elif T == 'mungil': bentuk += dua(lambda x: [bola((.17, .11, .17), (x * .62, .1, 1.98 if mc != 'kotak' else 2.02), (0, x * 20, 0))]); zd += [((x * .62, -.02, 1.98), (.1, .1, .11)) for x in (-1, 1)] if not mc == 'kotak' else []
        elif T == 'bulat': bentuk += dua(lambda x: [bola((.3, .16, .3), (x * .74, .08, 1.84), (0, x * 20, 0))]); z += [(G, [((x * .8, .08, 1.94), (.34, .3, .3)) for x in (-1, 1)], .16)] if q.get('telingagelap') else []; zd += [] if q.get('telingagelap') else [((x * .76, -.1, 1.86), (.18, .14, .18)) for x in (-1, 1)]
        elif T == 'besar': bentuk += dua(lambda x: [bola((.4, .18, .4), (x * .94, .06, 1.66), (0, x * 12, 0))]); zd += [((x * .96, -.13, 1.66), (.24, .14, .25)) for x in (-1, 1)]
        elif T == 'panjang': bentuk += dua(lambda x: sosis([(x * .34, .04, 1.8, .24), (x * .4, .04, 2.14, .2), (x * .47, .04, 2.5, .19), (x * .5, .04, 2.66, .11)])); zd += [((x * .43, -.17, 2.32), (.1, .12, .34)) for x in (-1, 1)]
        elif T == 'samping': bentuk += dua(lambda x: [bola((.27, .13, .29), (x * 1.0, .04, 1.2))]); zd += [((x * 1.04, -.1, 1.2), (.17, .12, .19)) for x in (-1, 1)]
        elif T == 'jumbai': bentuk += dua(lambda x: sosis([(x * .56, -.05, 1.78, .22), (x * .74, -.08, 2.02, .12), (x * .84, -.1, 2.18, .04)]))
        elif T == 'lipat': bentuk += dua(lambda x: sosis([(x * .5, -.05, 1.84, .22), (x * .7, -.16, 2.0, .18), (x * .86, -.42, 1.94, .13), (x * .92, -.56, 1.8, .06)]))
        elif T == 'sapi': tambah.append(lambda x: (sosis([(x * .78, .02, 1.66, .15), (x * 1.06, -.02, 1.7, .17), (x * 1.3, -.06, 1.58, .07)]), G if x > 0 else B, [((x * 1.1, -.2, 1.66), (.2, .14, .09))]))
        elif T == 'jatuh': tambah.append(lambda x: (sosis([(x * .62, .0, 1.84, .17), (x * .94, -.06, 1.66, .2), (x * 1.08, -.14, 1.26, .22), (x * 1.06, -.16, .94, .19), (x * 1.02, -.16, .78, .11)]), G, []))
        elif T == 'gajah': tambah.append(lambda x: ([bola((.46, .09, .6), (x * 1.08, .1, 1.28), (0, x * -8, x * -18)), bola((.3, .1, .3), (x * .9, .06, 1.5))], B, [((x * 1.1, -.08, 1.24), (.34, .13, .46))]))
        if q.get('belalai'): bentuk += sosis([(0, -.66, 1.12, .24), (0, -.96, .96, .19), (.1, -1.14, .74, .16), (.34, -1.24, .6, .14), (.56, -1.24, .7, .135), (.62, -1.22, .9, .13)]) + [bola((.3, .26, .18), (-.06, -.56, .74 - d))]; zm = .74
        if q.get('matatas'): bentuk += dua(lambda x: [bola((.34, .32, .34), (x * .5, -.12, 1.94))]) + [bola((.72, .4, .3), (0, -.42, .94 - d))]; ex, ez, er = .5, 2.0, .24; z.append((M, [((0, -.6, .62), (.8, .6, .28))], .25)); z.append((G, [((.66, -.3, 1.5), (.13, .3, .1)), ((-.5, -.3, 1.6), (.1, .3, .08)), ((.2, -.4, 1.94), (.1, .4, .07))], .3)); zm = .98
        if q.get('hidungbabi'): bentuk += [bola((.27, .24, .22), (0, -.86, 1.06))]; zm = .8
        if q.get('topengmata'): z.append((G, [((x * .42, -.72, 1.25), (.27, .4, .33)) for x in (-1, 1)], .12))
        if q.get('pipiputih'): pass
        if q.get('mukaputih'): z.append((M, [*[((x * .34, -.75, 1.2), (.4, .5, .46)) for x in (-1, 1)], ((0, -.75, .8), (.5, .6, .3))], .1))
        if q.get('piring'): z.append((M, [((x * .38, -.75, 1.32), (.42, .4, .42)) for x in (-1, 1)], .1)); er = .25; ex = .37; ez = 1.32
        if q.get('loreng'): z.append((G, [((x, -.55, 1.98 - abs(x) * .3), (.065, .5, .2)) for x in (-.24, 0, .24)] + [((x * 1.0, -.2, y), (.27 if q['loreng'] == 1 else .36, .5, .05)) for x in (-1, 1) for y in ((1.28, 1.08) if q['loreng'] == 1 else (1.52, 1.3, 1.08))], .5))
        if q.get('bercak'): z.append((G, [((.44, -.6, 1.4), (.34, .5, .36)) if not q.get('tanduk') else ((.56, -.4, 1.62), (.46, .7, .46))], .12))
        if q.get('jambul'): bentuk += [y for dx in (-.14, .02, .18) for y in sosis([(dx * .4, 0, 1.98, .1), (dx, -.04, 2.2, .07), (dx * 1.9, -.1, 2.34, .03)])]
        if zd: z.append(((.95, .5, .46) if not q.get('dalam') else M, zd, .4))
        lub = None
        if buka and not q.get('paruh'): mh = {1: (.24, .24, .07), 2: (.34, .28, .17)}[buka] if q.get('matatas') else LUB[buka]; tmp = {'panjang': -1.14, 'lancip': -1.24, 'kotak': -1.14}.get(mc, -.96 if q.get('muka') else -.84 if q.get('matatas') or q.get('belalai') else -.92); mx = -.12 if q.get('belalai') else 0; lub = [(mh, (mx, tmp, zm - mh[2] * .55))] if buka == 1 else [((mh[0] * 1.28, mh[1], mh[2] * .48), (mx, tmp, zm - .01)), ((mh[0] * .9, mh[1], mh[2] * .92), (mx, tmp, zm - mh[2] * .55))]; z.append(((.1, .012, .016), [((lt[0], tmp + .03, lt[2]), (uk[0] * 1.05, uk[1] * 1.15, uk[2] * 1.08)) for uk, lt in lub], .09))
        o = lebur(bentuk, .026, 9, lub); warnai(o, B, z); pakai(o, bhn('kulit', None, .58 if pj else .5, .22, .0 if pj else .25, sheen=.3 if pj else 0, serat=0 if pj else .25, skala=34)); kosong = [((lt[0] + dx * uk[0] * .5, lt[1] + .04, lt[2]), max(uk[0] * .62, uk[2]) * 1.2) for uk, lt in lub or [] for dx in (-1, 0, 1)]
        ty = lambda x, y: depan(o, x, y); ym = [ty(x * ex, ez) for x in (-1, 1)]; hz = {'panjang': 1.06, 'lancip': .98, 'kotak': 1.16}.get(mc, 1.05); hy = ty(0, hz)
        kosong += [((x * ex, ym[0] - .02, ez), er * (.95 if not tidur else .45)) for x in (-1, 1)]; ada = not (q.get('paruh') or q.get('matatas') or q.get('belalai') or q.get('muka') or q.get('hidungbabi')); kosong += [((0, hy, hz), .1)] if ada else []; kosong += [((x, ty(x, zm + abs(x) * .3), zm + abs(x) * .3), .075) for x in [i * .05 * (1.9 if q.get('matatas') else 1.3 if mc == 'kotak' or q.get('muka') else 1) for i in range(-5, 6)]] if not buka and not q.get('paruh') else []; kosong += [((0, ty(0, 1.06), 1.06), .2)] if q.get('paruh') else []
        bulu(o, pj, 7200, kosong); hitam = bhn('hitam', (.02, .014, .014), .5)
        for x in (-1, 1): pejam3(o, x * ex, ez, er, hitam) if tidur else mata3(x * ex, ym[0] + er * .16, ez, er, q['iris'], x * 16)
        for t in tambah:
            for x in (-1, 1): bt, w, zn = t(x); e = warnai(lebur(bt, .024, 7), w, [((.95, .55, .5), zn, .3)] if zn else []); pakai(e, bhn('kulit', None, .6, .2, sheen=.3, serat=0 if pj else .25, skala=34)); bulu(e, pj * 1.1, 2200)
        if ada and not q.get('hidungbesar'): w, t, l = {'panjang': (.15, .1, .1), 'lancip': (.1, .09, .075), 'kotak': (.3, .12, .15)}.get(mc, (.1, .07, .066)); m = bhn('hidung', (.85, .25, .28) if q.get('kumis') or q.get('hidungmuda') else G if mc == 'kotak' and not q.get('tanduk') else (.02, .014, .016), .25, .15, .7)
        if ada and not q.get('hidungbesar') and not q.get('tanduk'): pakai(lebur([bola((w, t, l), (0, hy - .01, hz)), bola((w * .5, t, l * .8), (0, hy, hz - l * .6))], .012, 4), m); mc == 'kotak' and [ell(hitam, (.045, .04, .035), (x * .14, hy - t * .92, hz)) for x in (-1, 1)]
        if q.get('tanduk'): [ell(hitam, (.055, .04, .04), (x * .24, ty(x * .24, 1.08) + .005, 1.08), (0, x * 24, 0)) for x in (-1, 1)]; [pakai(lebur(sosis([(x * .4, .05, 1.98, .12), (x * .56, .03, 2.18, .09), (x * .56, .0, 2.38, .03)]), .016, 5), bhn('tanduk', (.8, .68, .48), .4, .2, .2)) for x in (-1, 1)]
        if q.get('hidungbesar'): pakai(lebur([bola((.17, .12, .24), (0, -.9, 1.14)), bola((.13, .1, .12), (0, -.94, .98))], .016, 6), bhn('hidung', (.02, .018, .024), .32, .1, .5))
        if q.get('hidungbabi'): y = ty(0, 1.06); [ell(bhn('lubang', (.34, .06, .09), .5), (.045, .04, .07), (x * .095, y + .0, 1.07)) for x in (-1, 1)]
        if q.get('muka'): [ell(hitam, (.03, .03, .024), (x * .07, ty(x * .07, 1.06) + .01, 1.06)) for x in (-1, 1)]
        if q.get('matatas'): [ell(hitam, (.022, .02, .022), (x * .1, ty(x * .1, 1.28) + .005, 1.28)) for x in (-1, 1)]
        if q.get('kumis'):
            k_ = bhn('kumis', (1, 1, 1), .4)
            for x in (-1, 1):
                for dz in (-.05, .03, .11): pipe(k_, lengkung([(x * .34, -.84, .94 + dz * .6), (x * .7, -.84, .96 + dz * 1.3), (x * 1.04, -.72, .92 + dz * 2)], 6), .0055)
        if q.get('surai'):
            jambul = lambda n, r0, r1, y, tb, geser: [b for i in range(n) for a in [(i + geser) / n * 2 * math.pi] for b in sosis([(math.cos(a) * r0, y, 1.2 + math.sin(a) * r0 * .9, tb), (math.cos(a + .06) * (r0 + r1) / 2, y - .05, 1.2 + math.sin(a + .06) * (r0 + r1) / 2 * .9, tb * .86), (math.cos(a + .16) * r1, y - .02, 1.2 + math.sin(a + .16) * r1 * .9, tb * .2)], 6)]
            for n, r0, r1, y, tb, gs, w in ((13, .78, 1.42, .3, .27, 0, G), (12, .74, 1.2, .0, .23, .5, tuple(v * 1.5 for v in G))): m = pakai(warnai(lebur(jambul(n, r0, r1, y, tb, gs), .03, 5), w), bhn('kulit', None, .6)); bulu(m, .1, 7000, jatuh=.3)
        if q.get('paruh'):
            w, l, t = dict(runcing=(.17, .3, .1), lebar=(.36, .36, .1), kecil=(.12, .17, .16))[q['paruh']]; g = (0, .09, .19)[buka]; y = ty(0, 1.06); m = bhn('paruh', G, .32, .2, .4); pakai(lebur([bola((w, l * .5, t), (0, y + .02, 1.08)), bola((w * (.9 if q['paruh'] == 'lebar' else .5), l * .5, t * .62), (0, y - l * .42, 1.05)), *([bola((.05, .07, .1), (0, y - .18, .95))] if q['paruh'] == 'kecil' else [])], .014, 5), m)
            b = pakai(lebur([bola((w * .84, l * .46, t * .5), (0, y + .03, 1.0 - g * .8)), bola((w * (.76 if q['paruh'] == 'lebar' else .4), l * .42, t * .4), (0, y - l * .32, .98 - g * 1.15))], .014, 5), m)
            if buka: ell(bhn('dalam', (.16, .02, .03), .6), (w * .76, l * .4, g * .55 + .03), (0, y + .0, 1.02 - g * .42)); ell(bhn('lidah', (.86, .2, .22), .35, .25, .5), (w * .5, l * .46, .035), (0, y - l * .12, 1.03 - g * .8))
        elif q.get('belalai'):
            if buka: y = lub[0][1][1]; ell(bhn('lidah', (.86, .2, .22), .35, .25, .5), (LUB[buka][0] * .7, .1, LUB[buka][2] * .4), (-.12, y + .16, zm - LUB[buka][2] * 1.1))
            else: garis(o, [(-.34, zm + .06), (-.26, zm - .02), (-.14, zm - .05), (0, zm - .03)], bhn('mulut', (.1, .05, .07), .6), .0125)
        else: mulutnya(o, buka, zm, 1.9 if q.get('matatas') else 1.25 if mc == 'kotak' or q.get('muka') else 1, bawah=ada and not q.get('tanduk'))
        if q.get('gigi') or mc == 'kotak' and q.get('jeruk') and buka: y = ty(0, zm + .01); box(bhn('gigi', (.97, .95, .9), .3, .2, .4), (.11, .05, .1), (0, y + (.02 if buka else -.004), zm - (.02 if buka else .035)), bevel=.025)
        if q.get('jeruk'): j = ell(bhn('jeruk', (1, .33, .01), .4, .25, .3, serat=.35, skala=70), (.3, .3, .27), (0, 0, 2.36)); pipe(bhn('tangkai', (.12, .2, .04), .6), [(0, 0, 2.6), (.01, 0, 2.7)], .02); ell(bhn('daun', (.06, .36, .05), .45, .2), (.15, .07, .02), (.13, -.02, 2.69), (0, -18, 0))
    return f
# ---------- Orang ----------
KULIT = dict(terang=(.9, .58, .4), sedang=(.76, .44, .27), sawo=(.56, .29, .155)); HITAM, PUTIH = (.012, .01, .011), (.9, .9, .88)
ORANG = dict(
    guru=dict(kulit='sedang', rambut=HITAM, baju=(.16, .34, .62), dalam=PUTIH, celana=(.03, .04, .075), dasi=(.62, .05, .05), gaya='pendek', kacamata=True),
    buguru=dict(kulit='terang', rambut=(.56, .09, .24), baju=(.34, .05, .15), celana=(.09, .025, .05), gaya='hijab', kacamata=True),
    dokter=dict(kulit='terang', rambut=(.045, .018, .01), baju=(.88, .9, .92), dalam=(.05, .42, .46), celana=(.04, .3, .33), gaya='panjang', stetoskop=True, jas=True),
    pengusaha=dict(kulit='sedang', rambut=HITAM, baju=(.022, .04, .11), dalam=PUTIH, celana=(.018, .03, .085), dasi=(.75, .16, .02), gaya='rapi', jas=True),
    koki=dict(kulit='sedang', rambut=(.03, .014, .01), baju=(.9, .9, .89), celana=(.05, .05, .06), gaya='pendek', topi='koki', kumis=True),
    siswa=dict(kulit='sawo', rambut=HITAM, baju=PUTIH, celana=(.5, .02, .025), dasi=(.62, .02, .03), gaya='pendek', topi='sekolah', pendek=True),
    siswi=dict(kulit='sedang', rambut=(.02, .012, .01), baju=PUTIH, celana=(.03, .07, .24), dasi=(.03, .09, .34), gaya='kuncir', rok=True),
    tukang=dict(kulit='sawo', rambut=HITAM, baju=(.95, .26, .02), dalam=(.05, .09, .2), celana=(.05, .075, .15), gaya='pendek', topi='helm', rompi=True),
    wisuda=dict(kulit='terang', rambut=(.03, .014, .01), baju=(.018, .018, .024), dalam=PUTIH, celana=(.018, .018, .024), dasi=(.85, .5, .04), gaya='panjang', topi='toga', jubah=True))
kainnya = lambda n, c, r=.78: bhn(n, c, r, 0, sheen=.35, serat=.2, skala=170)
def kulitnya(q): return bhn('kulit', None, .46, .28, .06, sheen=.1)
def badanorang(q):
    def f(k):
        jb = q.get('jubah'); bw = -1.42 if jb else -1.24 if q.get('jas') or q['gaya'] == 'hijab' else -1.02
        t = lebur([*sosis([(0, .03, .12, .36), (0, .02, -.1, .47), (0, .0, -.44, .54), (0, -.01, -.8, .58)], 9), bola((.6 if not jb else .7, .52 if not jb else .58, .4), (0, 0, bw + .16)), *dua(lambda x: [bola((.18, .18, .18), (x * .4, 0, -.08))])], .022, 7, [((3, 3, 1), (0, 0, bw - 1))]); zona = []; V_ = lambda w, zt, zb: lambda v: 9 if v.y > 0 or v.z < zb else abs(v.x) / max(.001, w * (v.z - zb) / (zt - zb))
        if q.get('dalam'): zona.append((q['dalam'], V_(.25, .2, -.62 if not q.get('rompi') else -.4), .05))
        if q.get('rompi'): zona += [((.9, .85, .2), lambda v: min(abs(v.z + .42), abs(v.z + .8)) / .055, .12)]
        pakai(warnai(t, q['baju'], zona), bhn('baju', None, .78, 0, sheen=.35, serat=.2, skala=170)); gelap = tuple(v * .55 for v in q['baju']); jahit = kainnya('jahit', gelap if max(q['baju']) > .1 else (.05, .055, .09))
        if q.get('dalam'):
            zb = -.62 if not q.get('rompi') else -.4
            for x in (-1, 1): garis(t, [(x * .24, .16), (x * .13, (zb + .18) / 2 + .02), (x * .008, zb)], jahit, .018)
            if q.get('jas'):
                garis(t, [(0, zb), (0, (zb + bw) / 2), (0, bw + .1)], jahit, .012); [ell(jahit, (.03, .02, .03), (.05, depan(t, .05, z) - .005, z)) for z in (zb - .1, zb - .3)]
                for x in (-1, 1): garis(t, [(x * .22, .18), (x * .3, -.06), (x * .2, -.24), (x * .02, zb)], kainnya('kerah', tuple(min(1, v * 1.25 + .012) for v in q['baju'])), .034)
        if q['gaya'] != 'hijab':
            kr = kainnya('kerahdalam', q.get('dalam') or q['baju'], .7); [pakai(lebur(sosis([(x * .3, -.16, .26, .07), (x * .17, -.4, .2, .085), (x * .07, -.47, .1, .05)]), .014, 5), kr) for x in (-1, 1)]
        if q.get('dasi'):
            d = kainnya('dasi', q['dasi'], .5); dp = lambda z: depan(t, 0, z) - .03; zb = -.5 if not q.get('jas') else -.42; pakai(lebur([bola((.075, .06, .07), (0, dp(.06) - .03, .06)), *[bola((.05 + .045 * i / 9, .022, .06), (0, dp(.0 - (0 - zb) * i / 9), .0 - (0 - zb) * i / 9)) for i in range(10)], bola((.05, .022, .07), (0, dp(zb - .06), zb - .07))], .012, 3), d)
        if q.get('topi') == 'koki':
            d = kainnya('syal', (.72, .05, .05), .6); pakai(lebur([*sosis([(-.33, -.18, .2, .07), (-.16, -.44, .15, .08), (.16, -.44, .15, .08), (.33, -.18, .2, .07)]), bola((.1, .07, .08), (0, -.5, .1)), *sosis([(0, -.5, .08, .05), (-.1, -.54, -.1, .055)]), *sosis([(0, -.5, .08, .05), (.1, -.54, -.08, .055)])], .016, 5), d)
            for x in (-1, 1): [ell(bhn('kancing', (.03, .03, .035), .3, coat=.5), (.034, .022, .034), (x * .15, depan(t, x * .15, z) - .008, z)) for z in (-.24, -.46, -.68)]
        if q.get('stetoskop'): h = bhn('karet', (.02, .022, .03), .35, coat=.4); garis(t, [(-.25, .2), (-.33, -.05), (-.25, -.3), (-.08, -.44)], h, .026, .03); garis(t, [(.25, .2), (.34, -.05), (.32, -.34)], h, .026, .03); y = depan(t, .32, -.42); cyl(bhn('logam', (.8, .82, .85), .2, metal=1), .075, .04, (.32, y - .05, -.42), (84, 0, 0), .012)
        if q.get('dalam') and q['gaya'] == 'rapi': y = depan(t, .3, -.3); pakai(lebur(sosis([(.25, y - .01, -.29, .03), (.3, y - .02, -.24, .035), (.35, y - .01, -.28, .03)]), .01, 3), kainnya('saku', PUTIH))
        c = kainnya('celana', q['celana']); kl = lambda o: pakai(warnai(o, KULIT[q['kulit']]), kulitnya(q)); sp = bhn('sepatu', (.02, .018, .02) if not q.get('rompi') else (.3, .14, .05), .32, coat=.3); kk = lambda x, z0, z1, r: sosis([(x * .25, .0, z0, r), (x * .28, -.02, z1, r * .92)])
        if jb: pass
        elif q.get('rok'): pakai(lebur([bola((.56, .48, .3), (0, 0, -1.0)), *[b for i in range(16) for a in [i / 16 * 2 * math.pi] for b in sosis([(math.cos(a) * .42, math.sin(a) * .36, -1.02, .13), (math.cos(a) * .56, math.sin(a) * .46, -1.3, .1)])]], .02, 3), c)
        elif q['gaya'] == 'hijab': pakai(lebur([bola((.54, .46, .34), (0, 0, -1.22)), bola((.56, .46, .2), (0, 0, -1.44))], .022, 6), c)
        else: pakai(lebur([bola((.55, .48, .3), (0, 0, -1.04)), *dua(lambda x: kk(x, -1.1, -1.26 if q.get('pendek') else -1.5, .27))], .022, 5), c)
        if q.get('pendek') or q.get('rok'): [kl(lebur(kk(x, -1.2, -1.46, .16), .018, 4)) for x in (-1, 1)]; [pakai(lebur(kk(x, -1.44, -1.52, .17), .018, 3), kainnya('kaus', PUTIH)) for x in (-1, 1)]
        [pakai(lebur([bola((.2, .2, .13), (x * .29, -.04, -1.58)), bola((.19, .22, .11), (x * .31, -.28, -1.6))], .018, 6), sp) for x in (-1, 1)]
    return f
def lenganorang(q, bagian, bentuk=''):
    def f(k):
        jb = q.get('jubah'); w = q['dalam'] if q.get('rompi') else q['baju']; kain = lambda o, z=(): pakai(warnai(o, w, z), bhn('baju', None, .78, 0, sheen=.35, serat=.2, skala=170)); kulit = lambda b: pakai(warnai(lebur(b, .013, 3), KULIT[q['kulit']]), kulitnya(q))
        if bagian == 'lengan': kain(lebur(sosis([(0, 0, 0, .18), (0, 0, -.25, .165), (0, 0, -.48, .152 if not jb else .17)], 9), .022, 5), [(q['baju'], [((0, 0, .1), (.5, .5, .24))], .06)] if q.get('rompi') else [])
        elif bagian == 'hasta':
            kain(lebur(sosis([(0, 0, 0, .152 if not jb else .17), (0, 0, -.2, .145 if not jb else .2), (0, 0, -.38, .135 if not jb else .235)], 9), .022, 5)); kulit(sosis([(0, 0, -.34, .09), (0, 0, -.52, .085)], 6))
            if not jb: pipe(kainnya('manset', tuple(v * .72 for v in w), .8), [(.135 * math.cos(a / 24 * 2 * math.pi), .135 * math.sin(a / 24 * 2 * math.pi), -.43) for a in range(25)], .018)
        else:
            X = (-.1, -.034, .034, .1); P = (.21, .245, .24, .2); b = [bola((.145, .1, .15), (0, 0, -.13)), bola((.09, .085, .09), (0, 0, 0))]
            for i, x in enumerate(X):
                if bentuk == 'buka': u = [(x, 0, -.2, .05), (x * 1.5, -.01, -.2 - P[i] * .55, .047), (x * 1.95, -.02, -.2 - P[i], .042)]
                elif bentuk == 'santai': u = [(x, 0, -.2, .05), (x * 1.02, -.05, -.2 - P[i] * .5, .048), (x * .95, -.13, -.2 - P[i] * .72, .044)]
                elif bentuk == 'tunjuk' and i == 0: u = [(x, 0, -.2, .05), (x, -.01, -.36, .047), (x * .95, -.02, -.5, .042)]
                else: u = [(x, -.03, -.2, .052), (x, -.13, -.25, .054), (x, -.15, -.15, .05)]
                b += sosis(u, 7)
            jempol = {'buka': [(-.08, 0, -.07, .06), (-.2, -.02, -.13, .052), (-.29, -.03, -.2, .044)], 'santai': [(-.08, -.02, -.07, .06), (-.15, -.06, -.16, .052), (-.13, -.11, -.26, .044)], 'tunjuk': [(-.08, -.03, -.08, .06), (-.1, -.14, -.16, .052), (-.02, -.19, -.2, .046)], 'jempol': [(-.08, -.03, -.1, .062), (-.2, -.05, -.11, .056), (-.34, -.05, -.1, .048)]}[bentuk]; kulit(b + sosis(jempol, 7))
    return f
def mataorang(o, x, z, r, iris, lentik):
    """Mata orang: putih mata, iris, pupil, kelopak atas, dan garis bulu mata."""
    y = depan(o, x, z); s_ = 1 if x > 0 else -1; m = D.materials.new('mata'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); g = n.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp.inputs['Location'].default_value = (-s_ * .1, 0, 0); mp.inputs['Scale'].default_value = (1, .001, 1); rr = n.new('ShaderNodeValToRGB'); e = rr.color_ramp.elements; e[0].position = 0; e[0].color = (.86, .84, .82, 1); e[1].position = 1; e[1].color = (.004, .003, .004, 1)
    for p, c in ((.3, (.86, .84, .82)), (.335, tuple(v * .25 for v in iris)), (.42, iris), (.58, tuple(v * .6 for v in iris)), (.64, (.004, .003, .004))): q_ = e.new(p); q_.color = (*c, 1)
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], g.inputs[0]); l.new(g.outputs[0], rr.inputs[0]); l.new(rr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .07; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .01
    e = ell(m, (1, 1, 1), (x, y + r * .2, z)); e.scale = (r * .84, r * .6, r); e.rotation_euler = (0, 0, math.radians(s_ * 14)); k = bhn('kilau', (1, 1, 1), .2, emit=2.4); ell(k, (r * .17, r * .07, r * .2), (x - r * .22, y - r * .4, z + r * .3)); ell(k, (r * .07, r * .04, r * .08), (x + r * .24, y - r * .4, z - r * .24))
    g = bhn('bulumata', (.014, .009, .009), .5); pts = [(x + math.cos(a) * r * .9, y - .05 - .05 * math.sin(a), z + math.sin(a) * r * 1.0) for a in [math.radians(v) for v in range(18, 163, 9)]]; pipe(g, pts, .017 if not lentik else .024)
    if lentik: a0 = math.radians(22 if s_ > 0 else 158); pipe(g, [(x + math.cos(a0) * r * .88, y - .06, z + math.sin(a0) * r), (x + math.cos(a0) * r * 1.2, y - .05, z + math.sin(a0) * r + .06)], .014)
def kepalaorang(q, buka, tidur=False):
    def f(k):
        w = KULIT[q['kulit']]; G = q['rambut']; gy, tp = q['gaya'], q.get('topi'); cewek = gy in ('hijab', 'panjang', 'kuncir'); zm = .74; merah = (min(1, w[0] * 1.03), w[1] * .76, w[2] * .74); d = .045 * buka
        bentuk = [bola((.86, .8, .82), (0, .02, 1.28)), bola((.72, .68, .54), (0, -.06, .9)), *dua(lambda x: [bola((.32, .28, .27), (x * .42, -.46, .9)), bola((.1, .09, .17), (x * .86, .06, 1.1), (0, x * 8, 0))]), bola((.24 if not cewek else .19, .2, .15), (0, -.56, .55 - d)), bola((.085, .11, .075), (0, -.84, 1.0))]; lub = None
        if buka: mh = {1: (.13, .22, .07), 2: (.19, .26, .15)}[buka]; lub = [(mh, (0, -.78, zm - mh[2] * .45))] if buka == 1 else [((mh[0] * 1.25, mh[1], mh[2] * .5), (0, -.77, zm + .01)), ((mh[0] * .95, mh[1], mh[2] * .95), (0, -.78, zm - mh[2] * .45))]
        z = [(merah, [((x * .46, -.66, .9), (.19, .26, .14)) for x in (-1, 1)], .75), (merah, [((0, -.95, .98), (.09, .1, .08))], .7)]; buka and z.append(((.1, .012, .016), [((0, -.75, lt[2]), (uk[0] * 1.04, uk[1] * 1.15, uk[2] * 1.06)) for uk, lt in lub], .07))
        o = lebur(bentuk, .022, 8, lub); pakai(warnai(o, w, z), kulitnya(q)); gelap = bhn('garis', tuple(v * .22 for v in w), .6); hitam = bhn('hitam', (.015, .011, .011), .45, coat=.2)
        for x in (-1, 1):
            if tidur: pejam3(o, x * .33, 1.17, .19, hitam)
            else: mataorang(o, x * .33, 1.2, .2, (.14, .06, .02), cewek)
            al = G if gy != 'hijab' else (.03, .016, .012); a = [(x * .17, 1.475), (x * .32, 1.53), (x * .5, 1.47)]; pipe(bhn('alis', tuple(v * .8 for v in al), .7), [(u, depan(o, u, v) - .006, v) for u, v in lengkung(a, 6)], .03 if not cewek else .021)
        if buka == 0: garis(o, [(-.21, zm + .05), (-.12, zm - .02), (0, zm - .04), (.12, zm - .02), (.21, zm + .05)], bhn('bibir', (w[0] * .42, w[1] * .16, w[2] * .16), .5), .0185)
        else:
            y = depan(o, 0, zm + .1); ell(bhn('lidah', (.82, .2, .2), .35, .25, .5), (mh[0] * .62, .1, mh[2] * .4), (0, y + .13, zm - mh[2] * 1.05)); box(bhn('gigi', (.95, .94, .9), .25, .2, .4), (mh[0] * 1.35, .06, mh[2] * .42), (0, y + .1, zm + mh[2] * .36), bevel=.02)
        rb = lambda l, hl=.07, vx=.024, n=8000, jt=.7: bulu(pakai(warnai(lebur(l, vx, 5), G, [(tuple(min(1, v * 2.2 + .01) for v in G), [((-.3, -.5, 2.0), (.5, .6, .3))], .9)]), bhn('rambut', None, .62)), hl, n, jatuh=jt, licin=.28, tebal=.0075)
        poni = lambda l: [b for x0, z0, x1, z1, r in l for b in sosis([(x0, -.36, z0 + .06, r), ((x0 + x1) / 2, -.6, (z0 + z1) / 2 + .15, r * .9), (x1, -.7, z1 + .14, r * .35)], 7)]
        if gy == 'hijab':
            kn = kainnya('hijab', G, .7); h = lebur([bola((.98, .92, .98), (0, .1, 1.24)), bola((.8, .7, .5), (0, .04, .62)), bola((.82, .58, .36), (0, .04, .2)), *sosis([(-.5, -.42, .5, .17), (-.1, -.58, .28, .2), (.34, -.52, .16, .2), (.56, -.36, .02, .16)])], .026, 8, [((.68, .62, .74), (0, -.84, 1.08))]); pakai(h, kn)
            lp = bhn('lipat', tuple(v * .5 for v in G), .8); [pipe(lp, [(u, depan(h, u, v) - .002, v) for u, v in lengkung(l, 7)], .009) for l in ([(-.6, .5), (-.2, .36), (.24, .24)], [(-.5, .3), (-.1, .16), (.3, .02)])]
        else:
            topi = tp in ('koki', 'helm', 'sekolah', 'toga'); kap = [bola((.93, .84, .76), (0, .16, 1.5)), bola((.86, .56, .6), (0, .36, 1.32))]
            if gy == 'pendek': rb(kap + ([] if tp in ('helm', 'sekolah') else poni([(-.5, 1.86, -.56, 1.56, .2), (-.22, 1.98, -.3, 1.62, .22), (.08, 2.0, -.02, 1.64, .22), (.36, 1.94, .28, 1.62, .21), (.58, 1.8, .56, 1.54, .17)])))
            if gy == 'rapi': rb(kap + [b for i in range(6) for b in sosis([(-.5 + i * .03, -.5 + i * .12, 1.72 + i * .06, .14), (-.12 + i * .03, -.62 + i * .13, 1.92 + i * .04, .15), (.36 + i * .03, -.52 + i * .13, 1.9 + i * .03, .13), (.72, -.34 + i * .12, 1.72, .08)], 7)])
            if gy == 'panjang': rb(kap + poni([(-.1, 2.0, -.62, 1.42, .2), (.0, 2.04, -.36, 1.62, .2), (.1, 2.02, .36, 1.6, .2), (.2, 1.98, .64, 1.42, .2)]) + [b for x in (-1, 1) for dy in (-.12, .14, .38) for b in sosis([(x * .7, dy, 1.66, .2), (x * .86, dy, 1.1, .19), (x * .86, dy - .06, .66, .18), (x * .76, dy - .1, .36, .07)], 9)], .08, jt=1.1)
            if gy == 'kuncir':
                rb(kap + poni([(-.5, 1.84, -.5, 1.56, .17), (-.24, 1.96, -.26, 1.6, .18), (0, 2.0, 0, 1.62, .18), (.24, 1.96, .26, 1.6, .18), (.5, 1.84, .5, 1.56, .17)]) + [b for x in (-1, 1) for b in sosis([(x * .8, .1, 1.62, .12), (x * 1.08, .06, 1.6, .2), (x * 1.24, .0, 1.3, .21), (x * 1.2, -.04, .98, .15), (x * 1.1, -.06, .78, .05)], 9)], jt=1.0); pt = kainnya('pita', (.03, .1, .42), .5)
                for x in (-1, 1): pakai(lebur([bola((.05, .1, .09), (x * .9, -.08, 1.64)), *[bola((.11, .05, .09), (x * .9 + u * .13, -.12, 1.68), (0, u * 24, 0)) for u in (-1, 1)]], .014, 4), pt)
        if q.get('kumis'): bulu(pakai(warnai(lebur(dua(lambda x: sosis([(x * .02, -.83, .895, .038), (x * .12, -.84, .88, .046), (x * .24, -.78, .91, .03), (x * .31, -.73, .965, .012)])), .01, 3), G), bhn('kumis', None, .6)), .02, 1500, jatuh=.6)
        if q.get('kacamata'):
            m = bhn('bingkai', (.02, .014, .014), .25, coat=.6)
            for x in (-1, 1): y = depan(o, x * .33, 1.2) - .15; pipe(m, [(x * .34 + .25 * math.cos(a / 30 * 2 * math.pi), y + .05 * abs(math.cos(a / 30 * 2 * math.pi)) ** 2, 1.19 + .235 * math.sin(a / 30 * 2 * math.pi)) for a in range(31)], .024); pipe(m, [(x * .58, y + .05, 1.22), (x * .78, y + .3, 1.24), (x * .88, -.05, 1.24)], .02)
            y = depan(o, 0, 1.2) - .1; pipe(m, [(-.1, y + .01, 1.22), (0, y - .02, 1.26), (.1, y + .01, 1.22)], .02)
        if tp == 'koki': kn = kainnya('topi', (.92, .92, .91), .8); cyl(kn, .74, .36, (0, .08, 2.04), (-7, 0, 0), .05); pakai(lebur([b for i in range(9) for a in [i / 9 * 2 * math.pi] for b in [bola((.34, .33, .28), (math.cos(a) * .52, .1 + math.sin(a) * .44, 2.36))]] + [bola((.62, .54, .36), (0, .1, 2.42))], .026, 5), kn)
        if tp == 'sekolah':
            kn = kainnya('topi', (.6, .03, .035), .7); pakai(lebur([bola((.95, .9, .6), (0, .1, 1.76))], .024, 3, [((1.3, 1.3, .6), (0, .1, 1.1))]), kn); pakai(lebur([bola((.56, .5, .045), (0, -.72, 1.7), (12, 0, 0))], .018, 4), kn); ell(kainnya('lencana', (.95, .94, .9)), (.14, .05, .15), (0, -.74, 2.0), (-30, 0, 0)); ell(kn, (.07, .05, .05), (0, .1, 2.36))
        if tp == 'helm':
            m = bhn('helm', (.95, .56, .02), .28, .05, .7); pakai(lebur([bola((.99, .95, .74), (0, .06, 1.78)), *sosis([(0, -.86, 2.06, .09), (0, -.4, 2.44, .11), (0, .2, 2.5, .11)])], .024, 4, [((1.4, 1.4, .6), (0, .06, 1.14))]), m); pakai(lebur([bola((1.08, 1.06, .05), (0, -.02, 1.75), (5, 0, 0))], .02, 4), m)
        if tp == 'toga':
            kn = kainnya('toga', (.02, .02, .026), .8); pakai(lebur([bola((.92, .86, .5), (0, .12, 1.86))], .024, 3, [((1.3, 1.3, .5), (0, .1, 1.3))]), kn); box(kn, (1.46, 1.46, .07), (0, .1, 2.24), (-16, 0, 45), .025); m = bhn('tali', (.9, .5, .03), .4, sheen=.5); ell(m, (.06, .06, .04), (0, .08, 2.3)); pipe(m, lengkung([(0, .06, 2.31), (.44, -.34, 2.26), (.74, -.56, 2.08), (.78, -.6, 1.8)], 8), .02); pakai(lebur(sosis([(.78, -.6, 1.82, .04), (.78, -.6, 1.66, .06), (.78, -.6, 1.52, .055)]), .012, 3), m)
    return f
def cahaya(sc, terang=.12, tepi=1):
    """Cahaya lembut seperti film animasi: utama hangat dari kiri depan, pengisi dingin, dan dua cahaya tepi."""
    light('AREA', (-4.5, -6, 5.5), 560, 4.5, (1, .95, .87)); light('AREA', (5.5, -3, 2), 190, 5, (.75, .85, 1)); light('AREA', (3.5, 5, 4.5), 560 * tepi, 2.5, (1, .9, .78)); light('AREA', (-4.5, 5, 2.5), 380 * tepi, 2.5, (.7, .84, 1)); light('AREA', (0, -6, -3), 60, 5, (1, .9, .85)); sc.cycles.max_bounces = 6; sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = terang; light('AREA', (-1, -9, 2.5), 210, 6, (1, .97, .94))
# ---------- Merender: semua bagian satu tokoh jadi satu lembar ----------
# Kepala menengok sungguhan, bukan gambar yang dimiringkan. [nama, menengok ke kiri layar (derajat), mendongak (derajat)]
ARAH = [('0', 0, 0), ('l1', 11, 0), ('l2', 23, 1), ('r1', -11, 0), ('r2', -23, 1), ('a1', 3, 10), ('a2', 6, 21), ('b', 0, -10)]
PUTAR = Vector((0, .05, .42)); BAHU, SIKU, TELAPAK = (.5, -.08), .46, .42
def panggung(w, tepi=1): # tepi = kuat cahaya dari belakang; lengan memakai sedikit, supaya ujung sendinya tidak terlihat seperti ditempel
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.render.use_persistent_data = True; wd = D.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; hidup = w in HEWAN or w in ORANG; global BIASA; BIASA = HEWAN.get(w, {}).get('biasa', False)
    cam = D.cameras.new('c'); co = D.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'ORTHO'; cam.ortho_scale = 5.0; loc, at = (-.35, -12, 1.1), (-.35, 0, .34); co.location = loc; co.rotation_euler = (Vector(at) - co.location).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.view_transform = 'Standard'
    if hidup: cahaya(sc, .42 if w in HEWAN else .12, tepi); bg.inputs[0].default_value = (.62, .72, .95, 1); bg.inputs[1].default_value = .62
    else: bg.inputs[0].default_value = (.75, .8, .9, 1); bg.inputs[1].default_value = .42; light('AREA', (-4, -6, 5), 720, 3, (1, .97, .92)); light('AREA', (5, 2, 3), 760 * tepi, 2, (.75, .87, 1)); light('AREA', (-5, 4, 1), 420 * tepi, 2, (1, .8, .62)); light('AREA', (3, -7, -1), 170, 3)
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = int(W * Q), int(H * Q); sc.render.image_settings.color_mode = 'RGBA'; bpy.context.view_layer.update(); return sc
def titik(sc, p):
    from bpy_extras.object_utils import world_to_camera_view as f
    v = f(sc, sc.camera, Vector(p)); return v.x * W * Q, (1 - v.y) * H * Q
def jepret(sc, kotak=None):
    """Hasil: gambar PIL dan letak pojok kiri atasnya. kotak = (x0, y0, x1, y1) titik layar yang dirender saja, pinggirnya dihaluskan."""
    from PIL import Image, ImageFilter
    lw, lh = sc.render.resolution_x, sc.render.resolution_y; sc.render.use_border = sc.render.use_crop_to_border = bool(kotak); x0 = y0 = 0
    if kotak: x0, y0, x1, y1 = [int(round(min(m, max(0, v)))) for v, m in zip(kotak, (lw, lh, lw, lh))]; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0 / lw, x1 / lw, 1 - y1 / lh, 1 - y0 / lh
    p = os.path.abspath(f'{OUT}/_{os.getpid()}.png'); sc.render.filepath = p; bpy.ops.render.render(write_still=True); g = Image.open(p).convert('RGBA').copy(); os.remove(p)
    if kotak:
        n = max(4, int(13 * Q)); m = Image.new('L', g.size, 0); m.paste(255, (n, n, g.size[0] - n, g.size[1] - n)); m = m.filter(ImageFilter.GaussianBlur(n / 2.4)); from PIL import ImageChops; g.putalpha(ImageChops.multiply(g.getchannel('A'), m))
    return g, x0, y0
def lembaran(w):
    """Semua bagian tokoh w: {nama: (gambar, sumbu x, sumbu y)}. Sumbu = titik putar lengan, atau titik nol panggung untuk badan dan kepala."""
    hidup = w in HEWAN or w in ORANG; q = {**HEWAN, **ORANG}.get(w); out = {}; mau = lambda n: not BAGIAN or n in BAGIAN
    kp = (kepalaorang if w in ORANG else kepala3) if hidup else None; bangun = lambda n: (kp(q, n) if hidup else kepala); k = lambda: None if hidup else bahan(w)
    if mau('badan'):
        sc = panggung(w); ada = set(D.objects)
        if hidup: bangun(0)(None); [setattr(o, 'visible_camera', False) for o in D.objects if o not in ada]
        ((badanorang(q) if w in ORANG else badan3(q)) if hidup else badan)(k()); g, x, y = jepret(sc); out['badan'] = (g, 0, 0)
    for n, f in [('lengan', lenganorang(q, 'lengan') if w in ORANG else lengan3(q, 'lengan') if hidup else lenganrobot), ('hasta', lenganorang(q, 'hasta') if w in ORANG else lengan3(q, 'hasta') if hidup else hastarobot), *[(b, lenganorang(q, 'tangan', b) if w in ORANG else lengan3(q, 'tangan', b) if hidup else tanganrobot(b)) for b in ('buka', 'tunjuk', 'santai', 'jempol')]]:
        if not mau(n): continue
        sc = panggung(w, .22); f(k()); x, y = titik(sc, (0, 0, 0)); u = 160 * Q; kotak = (x - .6 * u, y - .4 * u, x + .5 * u, y + .9 * u); g, a, b = jepret(sc, kotak); out[n] = (g, x - a, y - b)
    for buka in (0, 1, 2) if hidup else (0,):
        if not mau('kepala'): break
        # Yang diputar kamera dan lampunya, bukan kepalanya: gambarnya sama, tapi bulunya tidak perlu dihitung ulang tiap arah.
        sc = panggung(w); alat = list(D.objects); e = D.objects.new('leher', None); bpy.context.collection.objects.link(e); e.location = PUTAR; e.rotation_mode = 'QUATERNION'; bpy.context.view_layer.update()
        for o in alat: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
        bangun(buka)(k())
        for n, kiri, atas in ARAH:
            e.rotation_quaternion = Euler((math.radians(-atas), 0, math.radians(-kiri))).to_quaternion().inverted(); bpy.context.view_layer.update(); kotak = None
            if buka: x, y = titik(sc, (0, -.95, .74)); u = 160 * Q; kotak = (x - .66 * u, y - .42 * u, x + .66 * u, y + .44 * u)
            g, a, b = jepret(sc, kotak); out[f'{n}m{buka}' if buka else n] = (g, -a, -b)
    if hidup and mau('kepala'): # mata terpejam, hanya bagian matanya
        sc = panggung(w); kp(q, 0, True)(None); ez = 2.0 if q.get('matatas') else 1.44 if q.get('moncong') == 'kotak' else 1.3 if w in HEWAN else 1.2; x, y = titik(sc, (0, -.6, ez)); u = 160 * Q; g, a, b = jepret(sc, (x - .86 * u, y - .36 * u, x + .86 * u, y + .36 * u)); out['kedip'] = (g, -a, -b)
    return out
def simpan(w, bagian):
    """Tiap bagian disimpan mentah di <folder>/<nama>/, dengan letak sumbunya. Dijadikan satu lembar oleh aset/petatokoh.py."""
    import json; nama = w if w in HEWAN or w in ORANG else f'robot-{w}'; f = f'{OUT}/{nama}'; os.makedirs(f, exist_ok=True); p = f'{f}/letak.json'; l = json.load(open(p)) if os.path.exists(p) else {'l': {}}; l['q'] = Q
    for n, (g, sx, sy) in bagian.items(): g.save(f'{f}/{n}.png'); l['l'][n] = [round(sx, 1), round(sy, 1)]
    json.dump(l, open(p, 'w'))
os.makedirs(OUT, exist_ok=True)
for w in WARNA or ['oranye', 'biru', 'hijau', *HEWAN, *ORANG]: import time; t0 = time.time(); simpan(w, lembaran(w)); print('JADI', w, round(time.time() - t0), 'detik', flush=True)
