"""Merender ikon Jadiin dengan Blender (pip install bpy pillow, Python 3.13).
Pakai: python aset/render.py <gaya> <folder keluaran> [ikon ...]     gaya: tanahliat | kayu | kertas
Satu definisi benda dipakai tiga gaya, jadi bentuknya selalu sama."""
import bpy, sys, math, os
from mathutils import Vector

STYLE, OUT, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]
PAPER, WOOD, CLAY = STYLE == 'kertas', STYLE == 'kayu', STYLE == 'tanahliat'
PX = int(os.environ.get('PX', 480)); SAMPLES = int(os.environ.get('SAMPLES', 64))
HEX = dict(coral='E9512F', butter='FFBE2E', teal='159A90', cream='FFEFD0', ink='2B2747', bare='D9A066', leaf='6DAA3C')

def rgb(name):
    h = HEX[name]
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)

def material(name):
    key = f'{STYLE}-{name}'
    if key in bpy.data.materials: return bpy.data.materials[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = rgb(name)
    co = n.new('ShaderNodeTexCoord'); bump = n.new('ShaderNodeBump')
    def noise(scale, detail, stretch=None):
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail
        mp = n.new('ShaderNodeMapping'); l.new(co.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], t.inputs['Vector'])
        if stretch: mp.inputs['Scale'].default_value = stretch
        return t
    if CLAY:
        t = noise(9, 5); bump.inputs['Strength'].default_value = .22; bump.inputs['Distance'].default_value = .05
        b.inputs['Roughness'].default_value = .62; b.inputs['Subsurface Weight'].default_value = .12
        b.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
    elif WOOD:
        t = noise(3.2, 8, (1.2, 6, 9)); bump.inputs['Strength'].default_value = .18; bump.inputs['Distance'].default_value = .03
        ramp = n.new('ShaderNodeValToRGB'); c = rgb(name); k = .5 if name == 'bare' else .72
        ramp.color_ramp.elements[0].position = .38; ramp.color_ramp.elements[1].position = .62
        ramp.color_ramp.elements[0].color = (c[0] * k, c[1] * k, c[2] * k, 1); ramp.color_ramp.elements[1].color = c
        l.new(t.outputs[0], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = .42; b.inputs['Coat Weight'].default_value = .35; b.inputs['Coat Roughness'].default_value = .25
    else:
        t = noise(38, 8); bump.inputs['Strength'].default_value = .35; bump.inputs['Distance'].default_value = .012
        b.inputs['Roughness'].default_value = .95; b.inputs['Specular IOR Level'].default_value = .1
    l.new(t.outputs[0], bump.inputs['Height']); l.new(bump.outputs[0], b.inputs['Normal'])
    return m

def finish(o, color, bevel=.08, soft=True):
    o.data.materials.append(material(color))
    if CLAY and soft:
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .03; r.use_smooth_shade = True
        s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 7
        tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = .38
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = .055; d.texture_coords = 'GLOBAL'
    elif not PAPER and bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel * .55; b.segments = 4; b.limit_method = 'ANGLE'
    return o

def depth(layer, y): return -layer * .085 if PAPER else y
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

def box(x, z, w, h, color, layer=0, y=0, d=.35, rot=0, r=.12):
    """Balok bersudut bulat; r = jari-jari sudut dilihat dari depan."""
    if PAPER: d = .03
    pts, r = [], min(r, w / 2 - .001, h / 2 - .001)
    for cx, cz, a in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        pts += [(cx + r * math.cos(math.radians(a + t)), cz + r * math.sin(math.radians(a + t))) for t in range(0, 91, 15)]
    return poly(x, z, pts, color, layer, y, d, rot)

def poly(x, z, pts, color, layer=0, y=0, d=.35, rot=0):
    if PAPER: d = .03
    n = len(pts)
    v = [(a, -d / 2, b) for a, b in pts] + [(a, d / 2, b) for a, b in pts]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT')
    o.location = (x, depth(layer, y), z); o.rotation_euler = (0, -math.radians(rot), 0)
    return finish(o, color)

def disc(x, z, r, color, layer=0, y=0, d=.3, sx=1, sz=1, rot=0):
    return poly(x, z, [(r * sx * math.cos(t * math.pi / 32), r * sz * math.sin(t * math.pi / 32)) for t in range(64)], color, layer, y, d, rot)

def ball(x, z, r, color, layer=0, y=0, sx=1, sy=1, sz=1, rot=0):
    if PAPER: return disc(x, z, r, color, layer, sx=sx, sz=sz, rot=rot)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=(x, y, z), rotation=(0, -math.radians(rot), 0))
    o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False); smooth(o)
    return finish(o, color, 0, r > .15)

def tube(pts, t, color, layer=0, y=0, ys=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (p, (a, b)) in enumerate(zip(sp.bezier_points, pts)):
        p.co = (a, depth(layer, ys[i] if ys else y), b); p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.bevel_depth = t; cu.bevel_resolution = 6
    o = bpy.data.objects.new('c', cu); bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    if PAPER:
        o.location.y = depth(layer, 0) * (1 - .12); o.scale.y = .12
    else:
        for i in (0, -1):
            a, b = pts[i]; ball(a, b, t, color, layer, (ys[i] if ys else y))
    smooth(o); return finish(o, color, 0, False)

def hole(o, x, z, r):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=4, location=(x, 0, z), rotation=(math.pi / 2, 0, 0))
    c = bpy.context.object; c.hide_render = True; c.hide_set(True)
    m = o.modifiers.new('h', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_move_to_index(modifier='h', index=0)

def ide():
    for a in (150, 118, 62, 30):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        tube([(c * 1.02, .3 + s * 1.02), (c * 1.24, .3 + s * 1.24)], .065, 'coral', 1)
    ball(0, .32, .8, 'butter', 1); poly(0, -.42, [(-.52, .25), (.52, .25), (.34, -.22), (-.34, -.22)], 'butter', 0, 0, .7)
    tube([(-.2, -.3), (-.26, .3), (-.09, .16), (0, .36), (.09, .16), (.26, .3), (.2, -.3)], .045, 'coral', 2, -.72, [-.4, -.8, -.82, -.83, -.82, -.8, -.4])
    for i, z in enumerate((-.72, -.92, -1.1)): box(0, z, .8 - i * .09, .16, 'teal' if i != 1 else 'cream', 3 - i, 0, .74 - i * .09, 0, .08)
    ball(0, -1.22, .17, 'ink', 0)

def cerita():
    box(.12, 0, 1.62, 2.15, 'teal', 0, .16, .13, -7); box(-.05, 0, 1.62, 2.15, 'cream', 1, 0, .13, 4)
    for i, w in enumerate((1.0, 1.16, .74, 1.1, .5)):
        z = .5 - i * .27; box(-.62 + w / 2 - z * .07, z + w * .03, w, .085, 'ink' if i else 'coral', 2, -.09, .07, 4, .04)
    box(-.12, 1.02, .74, .26, 'coral', 3, -.1, .3, 4); ball(-.13, 1.2, .15, 'coral', 2, -.06, 1, .8)
    tube([(.42, -.72), (1.06, .4)], .135, 'butter', 4, -.34); tube([(1.1, .47), (1.17, .59)], .14, 'coral', 5, -.34)
    tube([(.33, -.87), (.37, -.8)], .1, 'cream', 5, -.36); ball(.27, -.98, .065, 'ink', 6, -.36)

def karakter():
    for s in (-1, 1):
        ball(s * .32, -1.1, .24, 'teal', 1, -.12, 1.15, 1.3, .7); ball(s * .52, .93, .23, 'teal', 1, .05); ball(s * .52, .93, .12, 'coral', 2, -.13, 1, .7)
    tube([(-.5, -.35), (-.86, -.2), (-1.0, .1)], .13, 'teal', 1); tube([(.5, -.35), (.84, -.55), (.92, -.75)], .13, 'teal', 1)
    ball(0, -.55, .62, 'teal', 2, 0, 1, .9); ball(0, -.6, .42, 'cream', 3, -.22, 1, .9)
    ball(0, .38, .78, 'teal', 4, -.03, 1.06, .92, .92); ball(0, .2, .36, 'cream', 5, -.5, 1.2, .72, .85)
    for s in (-1, 1): ball(s * .32, .5, .115, 'ink', 6, -.72, 1, .6, 1.2); ball(s * .29, .55, .035, 'cream', 7, -.8); ball(s * .52, .24, .11, 'coral', 6, -.6, 1.1, .5, .8)
    ball(0, .32, .085, 'ink', 6, -.79, 1.35, .7); tube([(-.14, .16), (0, .08), (.14, .16)], .032, 'ink', 6, -.79)
    tube([(0, 1.05), (.04, 1.3)], .045, 'leaf', 3); ball(.2, 1.38, .19, 'leaf', 4, 0, 1.2, .4, .6, 25); ball(-.12, 1.36, .14, 'leaf', 5, 0, 1.2, .4, .6, -30)

def gambar():
    o = disc(0, 0, 1.15, 'bare' if WOOD else 'cream', 0, 0, .2, 1.05, .86, -8); hole(o, .5, -.42, .2)
    for x, z, c, r in ((-.72, .02, 'coral', .24), (-.4, .52, 'butter', .25), (.2, .62, 'teal', .24), (.72, .28, 'leaf', .2), (-.45, -.48, 'ink', .22)):
        ball(x, z, r, c, 1, -.13, 1.1, .5); ball(x - .06, z + .05, r * .5, c, 2, -.24, 1, .6)
    tube([(.02, -.12), (1.12, -1.12)], .1, 'teal', 4, -.5); tube([(-.1, -.01), (.0, -.1)], .125, 'butter', 5, -.5)
    ball(-.24, .12, .17, 'coral', 6, -.5, 1.5, .8, .85, -42)

def suara():
    ball(0, -1.18, .66, 'ink', 0, 0, 1, .9, .22); tube([(0, -1.1), (0, -.72)], .09, 'butter', 1)
    tube([(-.8, .3), (-.76, -.3), (-.42, -.66), (0, -.76), (.42, -.66), (.76, -.3), (.8, .3)], .085, 'butter', 1)
    ball(0, -.04, .6, 'coral', 2, 0, 1, .95, .85); ball(0, .52, .62, 'teal', 3, 0, .98, .95)
    ball(0, .22, .68, 'cream', 5, 0, 1, 1, .15)
    for z, w in ((.48, .52), (.72, .47), (.94, .33)): tube([(-w, z), (-w * .6, z), (0, z), (w * .6, z), (w, z)], .035, 'ink', 4, 0, [-.1, -.45, -.6, -.45, -.1] if z < .9 else [-.05, -.3, -.42, -.3, -.05])
    disc(0, -.18, .12, 'butter', 4, -.56, .12)

def stripes(z, layer, y, lean):
    for i in range(4):
        x = -.72 + i * .52; poly(x, z, [(-.13 - lean, -.15), (.13 - lean, -.15), (.13 + lean, .15), (-.13 + lean, .15)], 'ink', layer, y, .08)

def video():
    box(0, -.42, 2.2, 1.32, 'ink', 0, 0, .3); box(0, .4, 2.2, .32, 'cream', 1, 0, .34, 0, .06); stripes(.4, 2, -.17, -.09)
    disc(0, -.45, .44, 'coral', 1, -.17, .14); poly(.05, -.45, [(-.15, .23), (-.15, -.23), (.24, 0)], 'cream', 2, -.27, .12)
    for s in (-1, 1): box(s * .8, -.45, .28, .07, 'butter', 1, -.17, .08, 0, .035); box(s * .8, -.65, .28, .07, 'butter', 1, -.17, .08, 0, .035)

def video_atas():
    box(0, .74, 2.2, .32, 'cream', 1, 0, .34, 0, .06); stripes(.74, 2, -.17, .09); disc(-.98, .74, .08, 'coral', 3, -.2, .1)

def proyek():
    o = disc(.12, .42, .86, 'coral', 0, .1, .26)
    for i in range(5):
        a = math.radians(90 + i * 72); hole2 = disc(.12 + .5 * math.cos(a), .42 + .5 * math.sin(a), .2, 'cream', 1, -.02, .08)
    disc(.12, .42, .15, 'ink', 1, -.03, .1)
    box(0, -.55, 2.15, 1.2, 'teal', 2, -.3, .5); box(0, -.02, 2.3, .2, 'butter', 3, -.32, .6, 0, .08)
    box(0, -.62, 1.3, .58, 'cream', 3, -.58, .08, -2); box(-.12, -.53, .8, .09, 'ink', 4, -.64, .06, -2, .04); box(-.27, -.73, .5, .09, 'coral', 4, -.64, .06, -2, .04)

def tombol(): box(0, 0, 3.7, .92, 'coral', 1, 0, .42, 0, .34 if not WOOD else .2)

def tombol_kuning(): box(0, 0, 3.7, .92, 'butter', 1, 0, .42, 0, .34)
def tombol_kecil(): box(0, 0, 2.3, .92, 'cream', 1, 0, .42, 0, .34)

def roda():
    for i in range(8):
        a = i * 45; c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)); box(c * .88, s_ * .88, .46, .42, 'teal', 0, 0, .42, a, .1)
    disc(0, 0, .84, 'teal', 1, 0, .46); disc(0, 0, .42, 'butter', 2, -.2, .3); disc(0, 0, .17, 'ink', 3, -.33, .16)

def panah():
    tube([(.85, 0), (-.7, 0)], .19, 'coral'); tube([(-.15, .62), (-.8, 0)], .2, 'coral', 1, -.02); tube([(-.8, 0), (-.15, -.62)], .19, 'coral')

def centang(): tube([(-.75, .02), (-.22, -.55)], .22, 'leaf'); tube([(-.22, -.55), (.82, .66)], .235, 'leaf', 1, -.02)

def sampah():
    poly(0, -.3, [(-.68, .75), (.68, .75), (.54, -.8), (-.54, -.8)], 'teal', 1, 0, .9)
    for x in (-.28, 0, .28): box(x, -.32, .1, .9, 'cream', 2, -.47, .08, 0, .05)
    box(0, .62, 1.62, .24, 'coral', 2, 0, 1.05, 0, .11); tube([(-.26, .76), (-.2, 1.0), (.2, 1.0), (.26, .76)], .08, 'coral', 1)

ICONS = dict(tombol_kuning=tombol_kuning, tombol_kecil=tombol_kecil, roda=roda, panah=panah, centang=centang, sampah=sampah, ide=ide, cerita=cerita, karakter=karakter, gambar=gambar, suara=suara, video=video, video_atas=video_atas, proyek=proyek, tombol=tombol)

def light(kind, loc, energy, size, color):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = color
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def fade(im):
    """Bayangan samar dibuang dan dipudarkan ke tepi supaya kotak gambarnya tidak kelihatan."""
    import numpy as np
    from PIL import Image
    a = np.asarray(im.convert('RGBA')).astype(float); h, w = a.shape[:2]; al = a[..., 3] / 255
    y, x = np.mgrid[0:h, 0:w]; m = min(w, h) * .16
    edge = np.clip(np.minimum.reduce([x, w - 1 - x, y, h - 1 - y]) / m, 0, 1)
    soft = np.clip((al - .13) / .87, 0, 1) * edge
    dark = a[..., :3].max(-1) < 40  # bayangan = hitam tembus; tepi benda berwarna tidak disentuh
    a[..., 3] = np.where((al < .97) & dark, soft, al) * 255
    return Image.fromarray(a.astype('uint8'))

def render(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, .95, .88, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    ICONS[name]()
    btn, small = name.startswith('tombol'), name == 'tombol_kecil'
    dg = bpy.context.evaluated_depsgraph_get()
    low = min((o.matrix_world @ v.co).z for o in list(sc.objects) if o.type == 'MESH' and not o.hide_render for v in o.evaluated_get(dg).data.vertices)
    light('AREA', (-3.2, -4.2, 5), 330, 1.6 if PAPER else 2.6, (1, .95, .87)); light('AREA', (4, -4, .5), 70, 4, (.8, .9, 1))
    if name != 'video_atas':
        wall = PAPER or btn
        bpy.ops.mesh.primitive_plane_add(size=30, location=(0, .14 if PAPER else .24, 0) if wall else (0, 0, low), rotation=(math.pi / 2, 0, 0) if wall else (0, 0, 0))
        bpy.context.object.is_shadow_catcher = True
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co
    co.location = (0, -10, 0) if btn else (.6, -10, 1.2) if PAPER else (1.9, -10, 2.9)
    co.rotation_euler = (Vector((0, 0, .02)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.type = 'ORTHO'; cam.ortho_scale = 2.8 if small else 4.2 if btn else 3.25
    sc.render.resolution_x, sc.render.resolution_y = (560, 260) if small else (840, 260) if btn else (PX, PX)
    sc.render.filepath = os.path.abspath(f'{OUT}/{name}.png'); bpy.ops.render.render(write_still=True)
    from PIL import Image
    im = fade(Image.open(sc.render.filepath)); im.save(f'{OUT}/{name}.webp', quality=86, method=6); os.remove(sc.render.filepath)

os.makedirs(OUT, exist_ok=True)
for n in ONLY or ICONS: render(n)
