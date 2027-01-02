"""Alat studio realistis (ikon) dan cuplikan film contoh, dirender Blender Cycles.
Pakai: python aset/studio.py <folder keluaran> <nama ...>
Ikon: sisir metronom potonganrol tongkat lentera kado kalender bingkai huruf piringan percik bentuk rambu buku lup kamera mik klaper lampu naskah manekin rol megafon cincin lokasi baju benda botol tetesan cangkir daun papan lampion pohon pensil timbangan piala amplop   Film: f1 f2 f3 f4 f5 f6"""
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, noise
OUT, NAMES = sys.argv[1], sys.argv[2:]
Q = float(os.environ.get('Q', 1)); SAMPLES = int(os.environ.get('SAMPLES', 64))
D = bpy.data

def mat(name, color, rough=.5, metal=0, emit=0, glass=0, coat=0, bump=0, scale=60, var=0):
    m = D.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*color, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Transmission Weight'].default_value = glass; I['Coat Weight'].default_value = coat
    if emit: I['Emission Color'].default_value = (*color, 1); I['Emission Strength'].default_value = emit
    if bump or var:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 8
        c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector'])
        if bump:
            u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .04
            l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
        if var:
            r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
            r.color_ramp.elements[0].color = (*[v * (1 - var) for v in color], 1); r.color_ramp.elements[1].color = (*color, 1)
            l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], I['Base Color'])
    return m

def put(me, m, smooth=True, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = D.objects.new('o', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = smooth
    return o
def box(m, size, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.04):
    me = D.meshes.new('b'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bm.to_mesh(me); bm.free()
    o = put(me, m, False, loc, rot)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.harden_normals = False
    return o
def lathe(m, prof, loc=(0, 0, 0), rot=(0, 0, 0), n=96, sharp=30):
    """prof = [(jari-jari, tinggi)], diputar mengelilingi sumbu Z."""
    v, f, k = [], [], len(prof)
    for i in range(n):
        a = 2 * math.pi * i / n; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    for i in range(n):
        for j in range(k - 1): f.append((i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + j + 1, i * k + j + 1))
    me = D.meshes.new('l'); me.from_pydata(v, [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < math.radians(sharp)
    bm.to_mesh(me); bm.free(); return put(me, m, True, loc, rot)
def cyl(m, r, h, loc=(0, 0, 0), rot=(0, 0, 0), b=.02, n=64): return lathe(m, [(0, -h/2), (r - b, -h/2), (r, -h/2 + b), (r, h/2 - b), (r - b, h/2), (0, h/2)], loc, rot, n, 50)
def ell(m, size, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = D.meshes.new('e'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bm.to_mesh(me); bm.free()
    return put(me, m, True, loc, rot)
def pipe(m, pts, r):
    c = D.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = D.objects.new('c', c); bpy.context.collection.objects.link(o); c.materials.append(m); s.use_smooth = True; return o
def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = D.objects.new('g', None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; return e
def light(kind, loc, power, size=1, color=(1, 1, 1), at=(0, 0, 0)):
    d = D.lights.new('l', kind); d.energy = power; d.color = color
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = math.radians(size)
    else: d.shadow_soft_size = size
    o = D.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

# ---------- Ikon ----------
def M():
    return dict(black=mat('black', (.075, .078, .086), .4, bump=.12, scale=130), rubber=mat('rubber', (.018, .018, .02), .75), steel=mat('steel', (.62, .63, .65), .24, 1),
        dark=mat('dark', (.16, .165, .18), .3, 1), orange=mat('orange', (1, .19, .025), .35, coat=.5), white=mat('white', (.86, .85, .82), .5),
        glass=mat('glass', (.03, .05, .12), .03, 0, coat=1), glow=mat('glow', (1, .72, .4), .4, emit=5), brass=mat('brass', (.9, .55, .18), .25, 1),
        wood=mat('wood', (.78, .47, .22), .42, var=.25, scale=4, coat=.3), paper=mat('paper', (.9, .88, .83), .85), ink=mat('ink', (.03, .03, .035), .6))

def kamera(k):
    Y = (90, 0, 0)
    box(k['black'], (1.0, 1.35, .95), (.12, .35, 0), bevel=.07); box(k['dark'], (1.03, .9, .1), (.12, .4, .3), bevel=.02); box(k['orange'], (1.035, .3, .05), (.12, .1, -.28), bevel=.01)
    cyl(k['dark'], .5, .18, (.12, -.4, 0), Y); cyl(k['rubber'], .46, .5, (.12, -.7, 0), Y)
    for i in range(3): cyl(k['steel'] if i == 1 else k['black'], .49, .07, (.12, -.56 - i * .16, 0), Y, .015)
    lathe(k['black'], [(.40, 0), (.62, .3), (.66, .3), (.66, .34), (.60, .34), (.38, .04)], (.12, -.95, 0), Y); cyl(k['orange'], .505, .045, (.12, -.93, 0), Y, .01)
    ell(k['glass'], (.41, .1, .41), (.12, -1.0, 0))
    box(k['black'], (.16, 1.0, .13), (.12, .25, .86), bevel=.05)
    for y in (-.12, .62): box(k['dark'], (.13, .13, .36), (.12, y, .64), bevel=.02)
    box(k['black'], (.1, .62, .42), (-.62, .1, .72), (0, 0, -28), .04); pipe(k['steel'], [(-.3, .3, .5), (-.55, .2, .62)], .035)
    cyl(k['black'], .28, .7, (.12, 1.15, 0), Y); box(k['dark'], (.7, 1.0, .12), (.12, .3, -.55), bevel=.02)
    return (3.9, -6.6, 1.9), 3.0
def mik(k):
    lathe(k['steel'], [(0, -1.35), (.36, -1.35), (.42, -1.28), (.42, -.15), (.5, -.08), (.5, .02), (0, .02)]); cyl(k['orange'], .51, .06, (0, 0, .02), b=.02)
    cyl(k['dark'], .47, .1, (0, 0, .12))
    inner = lathe(k['rubber'], [(0, .1), (.44, .1), (.44, .85), (.36, 1.08), (.2, 1.18), (0, 1.2)])
    g = lathe(k['steel'], [(.5, .16), (.5, .3), (.5, .44), (.5, .58), (.5, .72), (.49, .86), (.44, 1.0), (.34, 1.13), (.2, 1.21), (.03, 1.24)], n=44)
    g.modifiers.new('s', 'SUBSURF').render_levels = 1; w = g.modifiers.new('w', 'WIREFRAME'); w.thickness = .022
    pipe(k['steel'], [(0, -.505, .1), (0, -.51, 1.0), (0, -.36, 1.17), (0, 0, 1.27), (0, .36, 1.17), (0, .51, 1.0)], .03)
    for z in (-.35, -1.0): lathe(k['black'], [(.72, z - .05), (.8, z - .05), (.8, z + .05), (.72, z + .05), (.72, z - .05)])
    for i in range(8):
        a = math.radians(i * 45); pipe(k['orange'], [(.76 * math.cos(a), .76 * math.sin(a), -.35), (.43 * math.cos(a + .3), .43 * math.sin(a + .3), -.68), (.76 * math.cos(a), .76 * math.sin(a), -1.0)], .022)
    pipe(k['black'], [(.78, .1, -.35), (.92, .15, -.68), (.78, .1, -1.0)], .05)
    return (1.6, -8, 1.3), 3.1
def klaper(k):
    def bar(z, lean):
        out = [box(k['white'], (2.5, .13, .36), (0, 0, z), bevel=.015)]
        for i in range(5):
            x = -1.0 + i * .5; me = D.meshes.new('s'); a = .14; t = .1 * lean
            me.from_pydata([(x - a - t, -.072, z - .175), (x + a - t, -.072, z - .175), (x + a + t, -.072, z + .175), (x - a + t, -.072, z + .175)], [], [(0, 1, 2, 3)]); out.append(put(me, k['ink'], False))
        return out
    box(k['black'], (2.5, .12, 1.5), (0, 0, -.55), bevel=.03); bar(.4, -1)
    group([*bar(.18, 1), ], (-1.2, 0, .6), (0, -19, 0)).location = (-.13, 0, .98)
    cyl(k['steel'], .1, .2, (-1.12, 0, .52), (90, 0, 0)); cyl(k['steel'], .1, .2, (1.12, 0, .4), (90, 0, 0))
    line = mat('line', (.75, .74, .7), .7)
    for z in (-.28, -.68): box(line, (2.24, .01, .02), (0, -.066, z), bevel=0)
    for x in (-.4, .4): box(line, (.02, .01, .4), (x, -.066, -.48), bevel=0)
    box(k['orange'], (.5, .012, .22), (-.76, -.066, -.98), bevel=.005); box(line, (.9, .01, .05), (.3, -.066, -.93), bevel=0); box(line, (.6, .01, .05), (.15, -.066, -1.06), bevel=0)
    return (1.8, -8, 1.4), 3.3
def lampu(k):
    parts = [lathe(k['black'], [(0, .9), (.5, .9), (.66, .7), (.7, .2), (.7, -.5), (.78, -.55), (.78, -.7), (.66, -.7), (.66, -.5), (0, -.5)]), cyl(k['orange'], .715, .07, (0, 0, -.28))]
    parts += [lathe(k['glow'], [(0, -.66), (.3, -.65), (.5, -.62), (.65, -.57), (0, -.55)])] + [lathe(k['steel'], [(r, -.67), (r + .012, -.7), (r + .03, -.66)]) for r in (.2, .36, .5)]
    for a in range(4):
        d = box(k['black'], (1.05, .03, .72), bevel=.01); d.rotation_euler = (math.radians(58), 0, 0); d.location = (0, -1.02, -.9)
        e = D.objects.new('e', None); bpy.context.collection.objects.link(e); d.parent = e; e.rotation_euler = (0, 0, math.radians(a * 90)); parts.append(e)
    for i in range(9): parts.append(box(k['dark'], (.04, .1, .55), (.69 * math.cos(math.radians(i * 40)), .69 * math.sin(math.radians(i * 40)), .3), (0, 0, i * 40 + 90), .01))
    group(parts, (0, 0, .35), (-74, 0, -30))
    pipe(k['steel'], [(-.75, .1, .35), (-.8, .1, -.3), (-.5, .1, -.62), (.5, .1, -.62), (.8, .1, -.3), (.75, .1, .35)], .06); cyl(k['steel'], .09, .9, (0, .1, -1.05)); cyl(k['black'], .15, .2, (0, .1, -.72))
    for s in (-1, 1): cyl(k['black'], .13, .14, (s * .8, .1, .35), (0, 90, 0))
    return (.6, -8, .9), 3.3
def naskah(k):
    ps = []
    for i in range(9): ps.append(box(k['paper'], (1.65, 2.2, .022), (random.uniform(-.02, .02), random.uniform(-.02, .02), i * .026), (0, 0, random.uniform(-1.3, 1.3)), .004))
    z = .235
    ps.append(box(k['orange'], (.9, .1, .006), (0, .5, z), bevel=0))
    for i, w in enumerate((.6, 1.1, 1.16, .8, 1.12, .5)): ps.append(box(k['ink'], (w, .035, .005), (-.6 + w / 2, .22 - i * .16, z), bevel=0))
    for y in (.8, 0, -.8): ps.append(cyl(k['brass'], .055, .03, (-.72, y, z + .01)))
    pen = [lathe(k['black'], [(0, -1), (.05, -.72), (.085, -.7), (.1, -.3), (.1, .75), (.07, .85), (0, .86)]), cyl(k['brass'], .106, .05, (0, 0, .05)), cyl(k['brass'], .09, .04, (0, 0, -.68)), lathe(k['brass'], [(0, -1.02), (.045, -.74), (0, -.73)]), box(k['brass'], (.04, .025, .5), (0, -.12, .4), bevel=.01)]
    ps.append(group(pen, (.42, -.32, .36), (78, 0, -32)))
    group(ps, (0, 0, -.1), (52, 0, -14)); return (.5, -8, 1.2), 3.0
def manekin(k):
    w, d = k['wood'], k['dark']
    ell(w, (.23, .24, .31), (.02, 0, 1.22), (0, 6, 0)); cyl(w, .08, .2, (0, 0, .88)); ell(w, (.36, .22, .36), (0, 0, .52)); ell(w, (.2, .17, .16), (0, 0, .14)); ell(w, (.29, .2, .2), (0, 0, -.1))
    def limb(a, b, r):
        a, b = Vector(a), Vector(b); L = (b - a).length; o = lathe(w, [(0, 0), (r * .7, .02 * L), (r, .25 * L), (r * .75, .9 * L), (r * .45, L), (0, L)]); o.location = a; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); ell(d, (r * .62,) * 3, a)
    limb((-.4, 0, .68), (-.78, -.1, .98), .1); limb((-.78, -.1, .98), (-.74, -.16, 1.44), .085); ell(w, (.07, .05, .13), (-.73, -.17, 1.55))
    limb((.4, 0, .68), (.68, -.05, .3), .1); limb((.68, -.05, .3), (.42, -.24, .02), .085); ell(w, (.07, .05, .12), (.36, -.28, -.05))
    limb((-.15, 0, -.24), (-.24, -.05, -.74), .13); limb((-.24, -.05, -.74), (-.2, 0, -1.2), .1); limb((.15, 0, -.24), (.34, -.12, -.7), .13); limb((.34, -.12, -.7), (.38, .06, -1.17), .1)
    for x in (-.2, .38): ell(w, (.1, .19, .06), (x, -.08, -1.25))
    cyl(k['black'], .62, .1, (.05, 0, -1.36)); cyl(k['orange'], .625, .025, (.05, 0, -1.34), b=.005); pipe(k['steel'], [(.05, .3, -1.35), (.05, .3, -.1), (.03, .1, -.08)], .022)
    return (2.2, -8, .9), 3.45
def rol(k):
    def reel(y):
        o = cyl(k['steel'], 1.15, .06, (0, y, 0), (90, 0, 0))
        for i in range(5):
            a = math.radians(90 + i * 72); c = cyl(k['steel'], .3, .5, (.66 * math.cos(a), y, .66 * math.sin(a)), (90, 0, 0)); c.hide_render = True
            m = o.modifiers.new('h', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
        return o
    reel(-.2); reel(.2); cyl(k['rubber'], .98, .3, (0, 0, 0), (90, 0, 0)); cyl(k['orange'], .24, .5, (0, 0, 0), (90, 0, 0)); cyl(k['black'], .09, .54, (0, 0, 0), (90, 0, 0))
    pipe(k['rubber'], [(.0, 0, -.97), (.5, 0, -1.02), (.95, 0, -1.12), (1.35, 0, -1.1)], .03); return (3.2, -7.5, 1.6), 3.0

# ---------- Film ----------
def megafon(k):
    p = [lathe(k['white'], [(.24, 0), (.27, .3), (.36, .75), (.56, 1.2), (.86, 1.5), (.9, 1.5), (.9, 1.46), (.6, 1.13), (.4, .7), (.31, .28), (.29, 0)]), lathe(k['black'], [(.02, .42), (.235, .32), (.262, .3)]),
        lathe(k['orange'], [(.85, 1.5), (.88, 1.56), (.95, 1.55), (.97, 1.48), (.92, 1.42)]), cyl(k['black'], .36, .72, (0, 0, -.3), b=.06), cyl(k['orange'], .368, .07, (0, 0, -.06)), cyl(k['dark'], .3, .12, (0, 0, -.7), b=.03)]
    for r in (.09, .16, .23): p.append(lathe(k['steel'], [(r, -.765), (r + .02, -.775), (r + .035, -.76)]))
    p += [box(k['black'], (.24, 1.0, .3), (0, -.78, -.3), (0, 0, 0), .08), box(k['orange'], (.12, .2, .12), (0, -.62, -.09), bevel=.04), cyl(k['steel'], .05, .5, (0, -.36, -.3), (0, 90, 0))]
    group(p, (.52, 0, .12), (76, 0, -48)); return (.4, -8, 1.6), 3.15
def sky(stops, strength=1, stars=False):
    w = bpy.context.scene.world; n, l = w.node_tree.nodes, w.node_tree.links; bg = n['Background']; bg.inputs[1].default_value = strength
    c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(c.outputs['Generated'], s.inputs[0]); l.new(s.outputs['Z'], r.inputs[0]); e = r.color_ramp.elements
    for i, (p, col) in enumerate(stops):
        x = e[i] if i < 2 else e.new(p); x.position = p; x.color = (*col, 1)
    out = r.outputs[0]
    t = n.new('ShaderNodeTexNoise'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 9); l.new(c.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector']); t.inputs['Detail'].default_value = 9; t.inputs['Scale'].default_value = 1.6
    cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .42; cr.color_ramp.elements[1].position = .75; cr.color_ramp.elements[0].color = (1, 1, 1, 1); cr.color_ramp.elements[1].color = (.42, .4, .46, 1); l.new(t.outputs[0], cr.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; l.new(out, mx.inputs[6]); l.new(cr.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], bg.inputs[0])
def sea(color=(.008, .03, .045), wave=1.0, loc=(0, 0, 0)):
    me = D.meshes.new('sea'); me.from_pydata([(0, 0, 0), (1, 0, 0), (1, 1, 0)], [], [(0, 1, 2)]); o = put(me, mat('sea', color, .09, bump=.25, scale=2.2), True, loc)
    m = o.modifiers.new('o', 'OCEAN'); m.geometry_mode = 'GENERATE'; m.repeat_x = m.repeat_y = 4; m.resolution = m.viewport_resolution = 14; m.spatial_size = 60; m.wave_scale = wave; m.choppiness = 1.1; m.wind_velocity = 14; m.time = 3; m.random_seed = 4; o.location = (loc[0] - 90, loc[1] - 70, loc[2]); return o
def rock(m, size, loc, seed):
    me = D.meshes.new('r'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    for v in bm.verts:
        p = v.co * 1.4 + Vector((seed * 7.3, seed, 0)); v.co *= 1 + .42 * noise.noise(p) + .2 * noise.noise(p * 2.7) + .09 * noise.noise(p * 7); v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
    bm.to_mesh(me); bm.free(); return put(me, m, False, loc)
def lighthouse(loc=(0, 0, 0), beam=None):
    w, red = mat('wall', (.78, .76, .72), .7, var=.16, scale=2.5, bump=.2), mat('red', (.42, .035, .02), .6, var=.25, scale=3); iron, lamp = mat('iron', (.03, .03, .035), .5, .6), mat('lamp', (1, .62, .25), .4, emit=30)
    x, y, z = loc; R = lambda h: 1.25 - .5 * h / 8
    for i in range(5): a, b = i * 1.6, (i + 1) * 1.6; lathe(red if i % 2 else w, [(R(a), a), (R(b), b)], loc)
    lathe(iron, [(.7, 7.9), (1.15, 8.05), (1.15, 8.2), (0, 8.2)], loc); lathe(iron, [(1.12, 8.75), (1.16, 8.78), (1.12, 8.81), (1.08, 8.78), (1.12, 8.75)], loc)
    for i in range(16): t = math.radians(i * 22.5); pipe(iron, [(x + 1.12 * math.cos(t), y + 1.12 * math.sin(t), z + 8.2), (x + 1.12 * math.cos(t), y + 1.12 * math.sin(t), z + 8.78)], .022)
    for i in range(8): t = math.radians(i * 45); pipe(iron, [(x + .6 * math.cos(t), y + .6 * math.sin(t), z + 8.2), (x + .6 * math.cos(t), y + .6 * math.sin(t), z + 9.35)], .03)
    ell(lamp, (.28, .28, .42), (x, y, z + 8.75)); lathe(red, [(.78, 9.3), (.74, 9.4), (.5, 9.75), (.12, 9.98), (.06, 10.4), (0, 10.4)], loc)
    win = mat('win', (1, .55, .2), .4, emit=7)
    for h in (2.6, 5.2): box(win, (.26, .1, .5), (x + .12, y - R(h) + .02, z + h), bevel=.02)
    box(iron, (.62, .14, 1.25), (x, y - R(.6) + .02, z + .62), bevel=.02); light('POINT', (x, y, z + 8.75), 900, .3, (1, .65, .3))
    if beam:
        m = D.materials.new('beam'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); mixs = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .74, .42, 1); em.inputs[1].default_value = 1.0
        c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 22; mr.inputs[3].default_value = .5; mr.inputs[4].default_value = 0; lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
        l.new(c.outputs['Object'], s.inputs[0]); l.new(s.outputs['Z'], mr.inputs[0]); l.new(lw.outputs['Facing'], inv.inputs[1]); l.new(inv.outputs[0], mu.inputs[0]); l.new(mr.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], mixs.inputs[0]); l.new(tr.outputs[0], mixs.inputs[1]); l.new(em.outputs[0], mixs.inputs[2]); l.new(mixs.outputs[0], out.inputs[0])
        for d in beam: o = lathe(m, [(.22, .3), (2.6, 22)], (x, y, z + 8.75)); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); o.visible_shadow = False
def cliffs(): r = mat('rock', (.075, .07, .07), .85, var=.4, scale=3, bump=.5); rock(r, (4.6, 3.6, 2.2), (0, 0, -1.55), 1); rock(r, (2.4, 2, 1.3), (-4.2, -1.4, -.8), 2); rock(r, (1.6, 1.4, .9), (4.3, -2.2, -.6), 3); rock(r, (1, .9, .6), (2.5, -5, -.35), 5)

def f1():
    sky([(.46, (.30, .13, .10)), (.53, (.62, .24, .13)), (.6, (.2, .14, .22)), (.78, (.03, .045, .11))], .75); sea(); cliffs(); lighthouse((0, 0, .3), [(-1, -.25, .06), (1, .3, .02)]); light('SUN', (-6, 8, 3), 1.2, 3, (1, .5, .3)); light('AREA', (6, -9, 6), 300, 6, (.45, .6, 1), (0, 0, 4)); return (2.6, -19, 1.5), (0, 0, 5.1), 30
def f2():
    sky([(.45, (.05, .09, .12)), (.52, (.10, .16, .2)), (.6, (.03, .055, .085)), (.85, (.008, .014, .03))], .8); sea((.004, .016, .024), 1.1)
    w = mat('plank', (.26, .12, .05), .55, var=.45, scale=5, bump=.4); d = mat('trim', (.5, .42, .3), .6, var=.3, scale=6); N, K, v, f = 26, 13, [], []
    for i in range(N + 1):
        t = i / N * 2 - 1; hw = .78 * (1 - abs(t) ** 2.6) + .01; sheer = .3 * t * t
        for j in range(K): a = math.pi * j / (K - 1); v.append((hw * math.cos(a), t * 2.3, sheer + .5 - .68 * math.sin(a) ** .8 * (1 - .35 * abs(t) ** 3)))
    for i in range(N):
        for j in range(K - 1): f.append((i * K + j, i * K + j + 1, (i + 1) * K + j + 1, (i + 1) * K + j))
    me = D.meshes.new('h'); me.from_pydata(v, [], f); h = put(me, w, True); s = h.modifiers.new('s', 'SOLIDIFY'); s.thickness = .06; parts = [h]
    for sgn in (0, K - 1): parts.append(pipe(d, [v[i * K + sgn] for i in range(N + 1)], .045))
    for y in (-1.0, .1, 1.1): parts.append(box(d, (1.36 if y == .1 else 1.12, .28, .05), (0, y, .32), bevel=.01))
    br, gl = mat('lb', (.05, .045, .04), .4, .8), mat('lg', (1, .5, .14), .3, emit=26); parts += [cyl(br, .13, .06, (0, -1.0, .38)), ell(gl, (.075, .075, .11), (0, -1.0, .55)), lathe(br, [(.15, .72), (.05, .84), (0, .85)], (0, -1.0, 0)), pipe(br, [(-.13, -1, .4), (-.15, -1, .75), (0, -1, 1.0), (.15, -1, .75), (.13, -1, .4)], .012)]
    group(parts, (0, 0, .28), (5, -7, 24)); light('POINT', (.35, -.95, .98), 55, .08, (1, .5, .18)); light('AREA', (-5, 7, 6), 260, 4, (.4, .6, 1)); return (3.0, -6.6, 2.5), (.05, 0, .62), 38
def f3():
    sky([(.4, (.02, .03, .05)), (.6, (.04, .06, .1))], .6); st, wl = mat('step', (.2, .17, .15), .7, var=.35, scale=4, bump=.3), mat('wl', (.3, .27, .24), .85, var=.3, scale=2.2, bump=.5); ir = mat('ir', (.04, .035, .03), .4, .8)
    lathe(wl, [(2.75, -12), (2.75, 3)]); cyl(wl, 2.75, .1, (0, 0, -11.5)); rail = []
    for i in range(110):
        a = math.radians(i * 15); z = 1 - i * .115; me = D.meshes.new('s'); da = math.radians(15.6); P = [(r * math.cos(a + q), r * math.sin(a + q)) for r, q in ((1.05, 0), (2.75, 0), (2.75, -da / 2), (2.75, -da), (1.05, -da))]
        me.from_pydata([(p, q, z) for p, q in P] + [(p, q, z - .12) for p, q in P], [], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(k, k + 5, (k + 1) % 5 + 5, (k + 1) % 5) for k in range(5)]); put(me, st, False)
        pipe(ir, [(1.1 * math.cos(a), 1.1 * math.sin(a), z), (1.1 * math.cos(a), 1.1 * math.sin(a), z + .8)], .018); rail.append((1.1 * math.cos(a), 1.1 * math.sin(a), z + .8))
    pipe(ir, rail, .04); light('POINT', (0, 0, -9.5), 2600, .5, (1, .48, .16)); light('POINT', (0, 0, -4.6), 520, .3, (1, .55, .22)); light('POINT', (.3, 0, 3.6), 260, .6, (.45, .6, 1)); return (.25, -.15, 4.2), (-.12, .05, -6), 24
def f4():
    sky([(.42, (.05, .06, .1)), (.5, (.45, .2, .13)), (.58, (.16, .12, .2)), (.8, (.02, .03, .08))], .8); gl, br = mat('fr', (.95, .98, 1), .04, glass=1), mat('br', (.75, .42, .13), .28, 1, var=.3, scale=6); ir = mat('ir', (.03, .03, .035), .45, .7); Y = (90, 0, 0)
    for i in range(9): r = .34 + i * .15; lathe(gl, [(r, -.07), (r + .13, -.05), (r + .13, .05), (r, .13), (r, -.07)], (0, 0, 0), Y)
    ell(gl, (.31, .16, .31)); lathe(br, [(1.7, -.12), (1.84, -.12), (1.84, .16), (1.7, .16), (1.7, -.12)], (0, 0, 0), Y); ell(mat('bl', (1, .6, .24), .4, emit=45), (.12, .12, .2), (0, .75, 0)); light('POINT', (0, .7, 0), 260, .16, (1, .58, .24))
    for a in range(0, 360, 60): pipe(br, [(.36 * math.cos(math.radians(a)), -.1, .36 * math.sin(math.radians(a))), (1.75 * math.cos(math.radians(a)), -.1, 1.75 * math.sin(math.radians(a)))], .022)
    lathe(br, [(0, -3.2), (1.2, -3.2), (1.2, -3.0), (.5, -2.8), (.4, -2.0), (.6, -1.86), (0, -1.86)])
    for x in (-2.6, -.9, .9, 2.6): box(ir, (.1, .1, 9), (x, 2.8, 0), bevel=.01)
    for z in (-1.9, 1.9): box(ir, (8, .1, .1), (0, 2.8, z), bevel=.01)
    box(ir, (9, 9, .1), (0, 0, -3.25)); light('AREA', (-3, -5, 3), 60, 2, (.5, .65, 1)); sea(loc=(0, 40, -14)); return (2.6, -6.6, .5), (0, 0, -.12), 36
def f5():
    sky([(.46, (.8, .42, .2)), (.54, (.75, .45, .3)), (.65, (.32, .36, .45)), (.9, (.1, .17, .3))], .8); sd = mat('sand', (.42, .29, .18), .9, var=.2, scale=30, bump=.55); me = D.meshes.new('sd'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=260, y_segments=260, size=9)
    for v in bm.verts: p = v.co; v.co.z = .11 * noise.noise(p * .8) + .035 * noise.noise(Vector((p.x * 2.5, p.y * 7, 0))) + .012 * noise.noise(p * 14) - max(0, p.y - 2.6) * .14
    bm.to_mesh(me); bm.free(); put(me, sd); sea((.02, .07, .08), .22, (0, 30, -.42))
    g = lathe(mat('bt', (.62, .86, .74), .03, glass=1), [(0, -1), (.36, -1), (.42, -.94), (.42, .2), (.36, .45), (.16, .7), (.14, 1.05), (.18, 1.07), (.18, 1.15), (.11, 1.15), (.11, .7), (.33, .42), (.385, .2), (.385, -.92), (0, -.95)]); c = cyl(mat('ck', (.5, .28, .13), .9, var=.4, scale=20), .125, .34, (0, 0, 1.12)); v = []
    for i in range(90): a = i * .16; r = .1 + .0014 * i; v.append((r * math.cos(a), r * math.sin(a)))
    pm = D.meshes.new('pp'); pm.from_pydata([(x, y, -.72) for x, y in v] + [(x, y, .3) for x, y in v], [], [(i, i + 1, i + 91, i + 90) for i in range(89)]); p = put(pm, mat('pp', (.86, .74, .52), .85, var=.15, scale=5)); rb = lathe(mat('rb', (.6, .05, .03), .6), [(.235, -.22), (.25, -.2), (.25, -.12), (.235, -.1)])
    group([g, c, p, rb], (0, 0, .3), (80, 0, 58)); light('SUN', (-7, 6, 1.9), 5, 1.5, (1, .62, .34)); light('AREA', (4, -5, 4), 90, 4, (.6, .75, 1))
    st = mat('st', (.12, .11, .1), .7, var=.4, scale=6)
    for i, (x, y, s) in enumerate(((-1.5, .9, .2), (1.5, -.9, .13), (-.9, -1.3, .1), (1.9, 1.6, .28), (.7, -1.7, .07))): rock(st, (s * 1.3, s, s * .7), (x, y, .05), i + 9)
    return (.7, -5.4, 1.75), (0, .5, .42), 40
def f6():
    sky([(.44, (.95, .42, .14)), (.52, (1, .56, .24)), (.62, (.62, .4, .38)), (.9, (.13, .2, .36))], .95); sea((.02, .045, .06), .5); cliffs(); lighthouse((0, 0, .3)); light('SUN', (-9, 5, 2.2), 4.2, 1.5, (1, .55, .26)); light('AREA', (7, -8, 5), 260, 6, (.6, .75, 1), (0, 0, 4)); return (-3.4, -9.8, .9), (.25, 0, 5.4), 24

def lup(m):
    # Kaca pembesar: cincin baja, lensa, gagang kayu dengan kerah oranye.
    ring = lathe(m['steel'], [(1.02, -.13), (1.2, -.13), (1.25, -.08), (1.25, .08), (1.2, .13), (1.02, .13), (.98, .08), (.98, -.08), (1.02, -.13)])
    lens = ell(mat('lensa', (.3, .5, .72), .02, glass=.6, coat=1), (1.0, 1.0, .2))
    neck = cyl(m['steel'], .13, .4, (0, -1.42, 0), (90, 0, 0)); collar = cyl(m['orange'], .23, .3, (0, -1.72, 0), (90, 0, 0), .05)
    grip = lathe(m['black'], [(0, 0), (.2, 0), (.27, .12), (.25, .5), (.29, .95), (.23, 1.12), (0, 1.16)], (0, -1.84, 0), (90, 0, 0))
    group([ring, lens, neck, collar, grip], (-.62, .1, .62), (62, 0, 38)); return (3, -8, 4.6), 5.1
def buku(m):
    kulit = mat('kulit', (.74, .15, .04), .42, coat=.25, bump=.12, scale=90); kertas = mat('kertas', (.88, .83, .72), .8); hitam = mat('hitam', (.03, .03, .035), .4); emas = mat('emas', (.95, .72, .32), .3, 1)
    o = [box(kulit, (1.9, .1, 2.5), (0, -.27, 0), bevel=.05), box(kulit, (1.9, .1, 2.5), (0, .27, 0), bevel=.05), box(kulit, (.12, .62, 2.5), (-.93, 0, 0), bevel=.05), box(kertas, (1.74, .46, 2.34), (.02, 0, 0), bevel=.02)]
    o += [box(kertas, (1.0, .03, .5), (-.16, -.33, .5), bevel=.03), box(hitam, (.74, .02, .05), (-.16, -.352, .59), bevel=.01), box(hitam, (.5, .02, .05), (-.28, -.352, .43), bevel=.01)]
    o += [box(hitam, (.17, .68, 2.54), (.62, 0, 0), bevel=.03), box(emas, (.1, .02, .4), (-.5, 0, -1.36), bevel=.01)]
    group(o, (0, 0, 0), (4, 12, -34)); return (.5, -8, 2.6), 3.6
def rambu(m):
    # Papan penunjuk arah: tiang kayu, satu papan oranye ke kanan, satu papan putih ke kiri.
    kayu = mat('kayu', (.36, .19, .08), .6, bump=.18, scale=40, var=.25); putih = mat('putih', (.9, .88, .83), .45, coat=.2); tinta = mat('tinta', (.05, .05, .06), .5)
    o = [cyl(kayu, .13, 3.0, (0, 0, -.1), b=.04), ell(m['steel'], (.17, .17, .12), (0, 0, 1.44)), cyl(m['steel'], .42, .12, (0, 0, -1.6), b=.04)]
    for p, x, z in ((m['orange'], 1, .86), (putih, -1, .02)):
        o += [box(p, (1.7, .16, .62), (x * .12, -.2, z), bevel=.05), box(p, (.44, .155, .44), (x * .97, -.2, z), (0, 45, 0), bevel=.05), box(tinta, (.9, .02, .1), (x * .05, -.29, z), bevel=.01)]
        o += [cyl(m['steel'], .05, .04, (x * -.55, -.29, z), (90, 0, 0), .01)]
    group(o, (0, 0, .05), (0, 0, -16)); return (1.2, -8, 1.9), 3.7
def cincin(m):
    # Sepasang cincin emas yang saling mengait, satu bermata, diikat benang oranye.
    emas = mat('emas', (.95, .66, .24), .2, 1); putih = mat('emasputih', (.86, .86, .88), .16, 1); batu = mat('batu', (.75, .88, 1), .02, glass=.5, coat=1)
    prof = [(1.0, -.17), (1.08, -.2), (1.16, -.15), (1.19, 0), (1.16, .15), (1.08, .2), (1.0, .17), (.98, 0), (1.0, -.17)]
    a = lathe(emas, prof, (0, 0, 0), (0, 0, 0), 128, 60); b = lathe(putih, prof, (0, 0, 0), (0, 0, 0), 128, 60)
    o = [cyl(putih, .17, .2, (0, 1.24, 0), (90, 0, 0)), lathe(batu, [(0, -.3), (.32, .06), (.32, .1), (.19, .22), (0, .22)], (0, 1.52, 0), (-90, 0, 0), 8, 20)]
    group([a], (-.58, .12, -.12), (84, 14, -26)); group([b, *o], (.6, -.1, .02), (76, -14, 34))
    return (0, -8, 2.2), 4.5
def lokasi(m):
    # Miniatur tempat: alas kayu bundar, bukit, rumah kecil, pohon, dan penanda lokasi oranye.
    kayu = mat('kayu', (.36, .19, .08), .55, bump=.15, scale=30, var=.25, coat=.2); rumput = mat('rumput', (.12, .3, .1), .9, bump=.7, scale=26, var=.35); tembok = mat('tembok', (.88, .84, .76), .7, bump=.1); atap = mat('atap', (.42, .12, .06), .6, bump=.25, scale=30); daun = mat('daun', (.07, .22, .08), .85, bump=.9, scale=14, var=.4); air = mat('air', (.1, .32, .45), .08, coat=1)
    o = [cyl(kayu, 1.75, .3, (0, 0, -1.25), b=.07), ell(rumput, (1.62, 1.62, .2), (0, 0, -1.1)), ell(rumput, (.95, .7, .62), (-.62, .62, -1.02)), ell(rumput, (.8, .6, .42), (.72, .8, -1.02)), ell(air, (.52, .3, .03), (.62, -.86, -.945))]
    o += [box(tembok, (.6, .5, .42), (-.72, -.42, -.75), (0, 0, 18), .02), box(atap, (.46, .62, .06), (-.89, -.475, -.44), (0, -40, 18), .015), box(atap, (.46, .62, .06), (-.55, -.365, -.44), (0, 40, 18), .015), box(mat('pintu', (.2, .1, .05), .5), (.14, .02, .24), (-.64, -.665, -.83), (0, 0, 18), .01)]
    for x, y, h in ((1.05, .05, 1), (1.32, .42, .75), (-1.25, .2, .8)): o += [cyl(kayu, .05, .4 * h, (x, y, -.85), b=.01), lathe(daun, [(0, .72 * h), (.1, .56 * h), (.27 * h, .1), (.2, 0), (0, 0)], (x, y, -.74), n=24)]
    pin = lathe(m['orange'], [(0, -.95), (.05, -.86), (.3, -.3), (.5, .05), (.56, .32), (.5, .6), (.33, .8), (0, .88)], (.12, .02, .42), n=96, sharp=60)
    o += [pin, cyl(tembok, .24, .1, (.12, -.52, .74), (82, 0, 0), .03)]
    group(o, (0, 0, -.05), (0, 0, -12)); return (1.4, -8, 3.6), 4.1
def baju(m):
    # Gaun oranye di patung penjahit, berdiri di tiang kayu.
    kain = mat('kain', (.86, .8, .7), .9, bump=.12, scale=90); gaun = mat('gaun', (.88, .2, .04), .62, bump=.1, scale=120); kayu = mat('kayu', (.36, .19, .08), .5, bump=.12, scale=40, var=.25, coat=.3); emas = mat('emas', (.9, .62, .24), .25, 1)
    def rok(prof, lipat=11, n=220):
        v, f, k = [], [], len(prof)
        for i in range(n):
            a = 2 * math.pi * i / n
            for r, z, d in prof: q = r + d * math.sin(a * lipat) + d * .35 * math.sin(a * 5 + 1); v.append((q * math.cos(a), q * .82 * math.sin(a), z))
        for i in range(n):
            for j in range(k - 1): f.append((i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + j + 1, i * k + j + 1))
        me = D.meshes.new('r'); me.from_pydata(v, [], f); return put(me, gaun)
    o = [rok([(1.12, -1.28, .1), (1.06, -1.1, .1), (.9, -.7, .08), (.7, -.25, .055), (.5, .12, .025), (.37, .32, .008), (.355, .38, 0)])]
    o += [rok([(.355, .36, 0), (.38, .5, 0), (.47, .75, 0), (.52, .93, 0), (.5, 1.06, 0), (.46, 1.12, 0)]), rok([(.375, .3, 0), (.395, .34, 0), (.395, .42, 0), (.375, .46, 0)])]
    b = lathe(kain, [(.46, 1.02), (.52, 1.15), (.54, 1.3), (.42, 1.44), (.2, 1.52), (.155, 1.62), (.15, 1.74), (0, 1.75)]); b.scale = (1, .8, 1)
    o += [b, lathe(kayu, [(0, 0), (.16, 0), (.17, .05), (.1, .1), (.07, .16), (.1, .22), (.06, .3), (0, .32)], (0, 0, 1.74)), cyl(emas, .165, .05, (0, 0, 1.75), b=.01), cyl(kayu, .07, .8, (0, 0, -1.55), b=.01), cyl(kayu, .55, .12, (0, 0, -1.94), b=.04)]
    for x in (-1, 1): o += [pipe(gaun, [(x * .33, -.28, 1.08), (x * .36, -.2, 1.28), (x * .36, 0, 1.405), (x * .33, .22, 1.2)], .035)]
    group(o, (0, 0, .02), (0, 0, 14)); return (1.2, -8, 1.6), 4.6
def benda(m):
    # Peti properti: kayu tua, sabuk kulit oranye, sudut kuningan, tutup sedikit terbuka.
    kayu = mat('kayu', (.3, .15, .06), .5, bump=.25, scale=30, var=.35, coat=.25); emas = mat('emas', (.9, .62, .24), .25, 1); kulit = mat('kulit', (.85, .25, .05), .5, bump=.25, scale=70); gelap = mat('gelap', (.05, .03, .02), .9); payung = mat('payung', (.12, .32, .42), .7, bump=.1); kuk = mat('kuk', (.9, .86, .78), .35, coat=.6)
    o = [box(kayu, (2.5, 1.5, 1.15), (0, 0, -.55), bevel=.06), box(gelap, (2.3, 1.3, .04), (0, 0, .035), bevel=0)]
    for x in (-.72, .72): o += [box(kulit, (.24, 1.56, 1.2), (x, 0, -.55), bevel=.03), box(emas, (.32, .05, .26), (x, -.79, -.2), bevel=.02)]
    for x in (-1.22, 1.22):
        for z in (-1.06, -.06): o += [box(emas, (.2, .2, .2), (x, -.7, z), bevel=.05)]
    o += [box(emas, (.34, .06, .34), (0, -.77, -.12), bevel=.05), cyl(gelap, .05, .03, (0, -.81, -.12), (90, 0, 0), .005)]
    tutup = [box(kayu, (2.5, 1.5, .3), (0, -.75, .15), bevel=.08)] + [box(kulit, (.24, 1.56, .34), (x, -.75, .15), bevel=.03) for x in (-.72, .72)] + [box(emas, (.2, .2, .3), (x, -1.42, .15), bevel=.05) for x in (-1.2, 1.2)]
    o += [group(tutup, (0, .75, .04), (-68, 0, 0))]
    # Isi peti: guci, payung, dan bola oranye.
    o += [lathe(kuk, [(0, -.4), (.26, -.4), (.4, -.1), (.36, .22), (.17, .42), (.17, .52), (.25, .6), (.2, .6), (.12, .5), (0, .5)], (-.62, -.1, .3)), ell(m['orange'], (.34, .34, .34), (.22, -.22, .2)), lathe(payung, [(0, -.8), (.05, -.76), (.17, -.1), (.14, .5), (.05, .72), (0, .74)], (.78, .05, .55), (0, 24, 0), n=16, sharp=10), pipe(kayu, [(1.06, .05, 1.2), (1.18, .05, 1.46), (1.27, .05, 1.56), (1.38, .05, 1.52), (1.41, .05, 1.4)], .045)]
    group(o, (0, 0, -.12), (0, 0, -22)); return (1.0, -8, 3.4), 4.3
def kado(m):
    # Kotak kado: kertas gading bertekstur, pita oranye dengan simpul besar.
    kertas = mat('kertaskado', (.86, .82, .74), .6, bump=.1, scale=90); pita = mat('pita', (.95, .17, .02), .3, coat=.45)
    o = [box(kertas, (2.2, 2.2, 1.55), (0, 0, -.62), bevel=.05), box(kertas, (2.38, 2.38, .42), (0, 0, .33), bevel=.05)]
    for r in ((.42, 2.24, 1.57), (2.24, .42, 1.57)): o.append(box(pita, r, (0, 0, -.62), bevel=.015))
    for r in ((.42, 2.42, .44), (2.42, .42, .44)): o.append(box(pita, r, (0, 0, .335), bevel=.015))
    def daun(a):
        # Satu telinga pita: lembaran yang melengkung lalu kembali ke tengah.
        v, f, n = [], [], 40
        for i in range(n + 1):
            t = i / n; w = .13 + .17 * math.sin(math.pi * t); x = 1.02 * math.sin(math.pi * t) ** .8; z = .1 + .62 * math.sin(math.pi * t) * (1 - t) * 1.5 + .06
            v += [(x, -w, z), (x, w, z)]
        for i in range(n): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        me = D.meshes.new('p'); me.from_pydata(v, [], f); q = put(me, pita, True, (0, 0, .5), (0, 0, a)); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035; return q
    o += [daun(8), daun(188), daun(98), daun(278), ell(pita, (.25, .25, .2), (0, 0, .7))]
    group(o, (0, 0, -.02), (0, 0, 28)); return (0, -8, 4.4), 4.5
def amplop(m):
    # Amplop kertas dengan tutup terbuka sedikit, kartu laporan yang menyembul, dan segel oranye bertanda seru.
    kertas = mat('kertasamplop', (.84, .79, .7), .65, bump=.08, scale=90); dalam = mat('dalamamplop', (.62, .55, .45), .7); segel = mat('segel', (.95, .17, .02), .32, coat=.5); gading = mat('gading', (.95, .92, .86), .5)
    def lembar(mm, pts, y, tebal=.05):
        me = D.meshes.new('a'); me.from_pydata([(x, y, z) for x, z in pts], [], [list(range(len(pts)))]); q = put(me, mm, False); t = q.modifiers.new('s', 'SOLIDIFY'); t.thickness = tebal; b = q.modifiers.new('b', 'BEVEL'); b.width = .015; b.segments = 3; return q
    o = [box(kertas, (3, .1, 2), (0, .12, -.25), bevel=.04), lembar(dalam, [(-1.46, .72), (1.46, .72), (.12, 1.62), (-.12, 1.62)], .1, .05), box(m['paper'], (2.5, .05, 1.9), (0, .03, .32), bevel=.02)]
    for i, l in enumerate((1.5, 1.9, 1.2)): o.append(box(m['black'] if i == 0 else mat('baris%d' % i, (.5, .46, .4), .8), (l, .03, .1), (-(1.9 - l) / 2, -.005, .98 - i * .27), bevel=.01))
    o += [lembar(kertas, [(-1.5, .72), (-1.5, -1.22), (-.1, -.3)], -.02), lembar(kertas, [(1.5, .72), (.1, -.3), (1.5, -1.22)], -.02), lembar(kertas, [(-1.5, -1.24), (1.5, -1.24), (.14, -.12), (-.14, -.12)], -.07)]
    o += [cyl(segel, .5, .16, (.98, -.2, -.82), (90, 0, 0), .05), box(gading, (.13, .07, .36), (.98, -.3, -.7), bevel=.03), ell(gading, (.085, .06, .085), (.98, -.3, -1.06))]
    group(o, (0, 0, -.1), (-6, 0, 22)); return (0, -8, 2.2), 4.1
def kalender(m):
    # Kalender meja: papan kayu, lembar kertas berjilid spiral, tujuh kotak hari, satu sudah oranye.
    o = [box(m['paper'], (2.5, .05, 2.05), (0, -.3 - i * .012, .05 - i * .012), (-14, 0, 0), .01) for i in range(4)]
    depan = []
    depan += [box(m['orange'], (2.5, .02, .5), (0, -.045, .78), bevel=.01)]
    for i in range(7):
        x, z = (-.84 + .56 * (i % 4), .2) if i < 4 else (-.84 + .56 * (i - 4), -.42); depan.append(box(m['orange'] if i == 2 else m['black'] if i < 2 else mat('kotak%d' % i, (.6, .57, .5), .7), (.42, .03, .42), (x, -.035, z), bevel=.03))
    o += [group(depan, (0, -.34, .02), (-14, 0, 0)), box(m['wood'], (2.8, .16, 2.3), (0, .1, .02), (-14, 0, 0), .05), box(m['wood'], (2.8, 1.5, .16), (0, .1, -1.2), bevel=.05), box(m['wood'], (2.6, .14, 2.1), (0, .72, -.1), (20, 0, 0), .04)]
    for i in range(9):
        a = [(-1.08 + i * .27, -.12 + .19 * math.cos(t), 1.12 + .19 * math.sin(t)) for t in [k * math.pi / 10 for k in range(21)]]; o.append(pipe(m['steel'], a, .028))
    group(o, (0, 0, .02), (0, 0, 24)); return (0, -8, 2.6), 4.2
def bingkai(m):
    # Bingkai poster di penyangga lukis kecil: gambar matahari terbenam di atas bukit.
    langit = mat('langit', (.95, .42, .14), .7); bukit = mat('bukit', (.1, .13, .2), .8); bukit2 = mat('bukit2', (.3, .16, .2), .8); surya = mat('surya', (1, .8, .45), .5, emit=1.2); emas = mat('emasb', (.86, .6, .26), .28, 1, bump=.05)
    o = [box(langit, (1.62, .04, 2.3), bevel=0), cyl(surya, .4, .03, (.12, -.035, .32), (90, 0, 0), .005)]
    def gunung(mm, pts, y):
        me = D.meshes.new('g'); me.from_pydata([(x, y, z) for x, z in pts] + [(.81, y, -1.15), (-.81, y, -1.15)], [], [list(range(len(pts) + 2))]); return put(me, mm, False)
    o += [gunung(bukit2, [(-.81, -.1), (-.4, .22), (0, -.12), (.4, .1), (.81, -.2)], -.06), gunung(bukit, [(-.81, -.55), (-.3, -.3), (.2, -.62), (.81, -.34)], -.075)]
    for x in (-.92, .92): o.append(box(emas, (.26, .2, 2.82), (x, 0, 0), bevel=.05))
    for z in (-1.28, 1.28): o.append(box(emas, (2.1, .2, .26), (0, 0, z), bevel=.05))
    p = [group(o, (0, -.1, .2), (-12, 0, 0)), box(m['wood'], (2.3, .5, .14), (0, -.2, -1.32), bevel=.03)]
    for x in (-.62, .62): p.append(box(m['wood'], (.14, .12, 3.2), (x, .22, -.22), (-12, -x * 9, 0), .03))
    p.append(box(m['wood'], (.14, .12, 2.6), (0, .95, -.55), (28, 0, 0), .03))
    group(p, (0, 0, .06), (0, 0, 22)); return (0, -8, 1.7), 3.9
def huruf(m):
    # Balok huruf cetak "Aa" dari logam, satu berwarna oranye.
    def balok(t, mm, loc, rot, s):
        c = D.curves.new('t', 'FONT'); c.body = t; c.size = 1.9; c.extrude = .02; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.bevel_depth = .015
        f = next((x for x in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf') if os.path.exists(x)), None)
        if f: c.font = D.fonts.load(f)
        x = D.objects.new('t', c); bpy.context.collection.objects.link(x); x.rotation_euler = (math.radians(90), 0, 0); x.location = (0, -.62, 0); x.scale = (s, s, 1); c.materials.append(m['paper'] if mm is not m['paper'] else m['ink'])
        return group([box(mm, (1.5, 1.2, 1.7), bevel=.07), x], loc, rot)
    group([balok('A', m['orange'], (-.72, 0, -.18), (0, 0, 10), .86), balok('a', m['black'], (.92, .1, -.18), (0, 0, -16), .95), box(m['wood'], (3.5, 1.7, .2), (.08, .05, -1.14), bevel=.05)], (0, 0, .12), (0, 0, 8)); return (0, -8, 2.8), 4.2
def piringan(m):
    # Pemutar piringan hitam: kotak kayu, piringan beralur, label oranye, lengan baja.
    hitam = mat('vinil', (.02, .02, .024), .22, coat=.8)
    o = [box(m['wood'], (3, 2.6, .5), (0, 0, -.5), bevel=.08), box(m['black'], (2.8, 2.4, .06), (0, 0, -.24), bevel=.02), cyl(m['steel'], 1.13, .1, (-.25, 0, -.17), b=.03, n=128)]
    prof = [(0, .03)] + [(.38 + i * .035, .03 + (.012 if i % 2 else 0)) for i in range(20)] + [(1.07, .03), (1.08, 0), (0, 0)]
    o += [lathe(hitam, prof, (-.25, 0, -.11), n=160, sharp=12), cyl(m['orange'], .36, .02, (-.25, 0, -.07), b=.005), cyl(m['steel'], .035, .14, (-.25, 0, -.02), b=.01)]
    o += [cyl(m['steel'], .19, .22, (1.16, .82, -.12), b=.03), cyl(m['black'], .13, .2, (1.16, .82, .06), b=.02), pipe(m['steel'], [(1.16, 1.02, .12), (1.16, .82, .13), (1.13, .1, .13), (1.0, -.25, .12), (.72, -.52, .08)], .045), box(m['black'], (.17, .32, .09), (.64, -.6, .05), (0, 0, -46), .02), cyl(m['orange'], .11, .1, (1.18, -.95, -.17), b=.02), cyl(m['steel'], .08, .08, (.86, -.98, -.17), b=.02)]
    group(o, (0, 0, .2), (0, 0, -18)); return (0, -8, 5.4), 4.3
def percik(m):
    # Pistol konfeti: tabung oranye menyemburkan kertas warna-warni dan bola cahaya.
    w = [mat('p%d' % i, c, .45, coat=.3) for i, c in enumerate([(1, .22, .03), (.95, .62, .12), (.12, .45, .62), (.85, .83, .78), (.75, .1, .16)])]; nyala = mat('nyala', (1, .75, .4), .4, emit=4)
    o = [lathe(m['orange'], [(0, -1.3), (.3, -1.3), (.34, -1.24), (.62, .32), (.66, .36), (.6, .4), (.5, .3), (0, .2)], n=96), lathe(m['brass'], [(.655, .24), (.7, .27), (.7, .42), (.655, .45), (.6, .42)], n=96, sharp=60)]
    for z in (-.95, -.5, -.05): r = .34 + (z + 1.24) / 1.56 * .28 + .012; o.append(lathe(m['white'], [(r - .02, z), (r + .006, z), (r + .034, z + .16), (r, z + .17)], n=96))
    a = [group(o, (-.72, 0, -.78), (0, 38, 0))]
    for i in range(46):
        u = random.random(); s = random.uniform(-1, 1); k = math.radians(38 + s * 30); L = .75 + 2.1 * u; x, z = -.72 + math.sin(k) * L, -.78 + math.cos(k) * L; y = random.uniform(-.5, .3); r = [random.uniform(0, 180) for _ in range(3)]
        if i % 6 == 0: a.append(pipe(w[i % 5], [(x + .09 * math.cos(t * 1.1), y + .09 * math.sin(t * 1.1), z + t * .05) for t in range(12)], .022))
        elif i % 7 == 1: a.append(ell(nyala, (.055, .055, .055), (x, y, z)))
        else: a.append(box(w[i % 5], (.2, .02, .13), (x, y, z), r, .004))
    group(a, (-.12, 0, -.06)); return (0, -8, 1.2), 4.4
def bentuk(m):
    # Dua layar: HP tegak di depan, layar lebar mendatar di belakang.
    layar = mat('layarb', (.95, .36, .1), .25, emit=.55); layar2 = mat('layarc', (.16, .3, .42), .25, emit=.6)
    lebar = [box(m['black'], (3.1, .16, 1.86), bevel=.06), box(layar2, (2.9, .02, 1.63), (0, -.085, 0), bevel=.01), cyl(m['steel'], .09, .5, (0, .06, -1.1), b=.01), cyl(m['steel'], .62, .07, (0, .02, -1.35), b=.02)]
    hp = [box(m['steel'], (.98, .15, 1.9), bevel=.07), box(m['ink'], (.9, .02, 1.82), (0, -.075, 0), bevel=.03), box(layar, (.84, .02, 1.6), (0, -.086, 0), bevel=.01), box(m['ink'], (.26, .01, .05), (0, -.1, .74), bevel=.01)]
    group([group(lebar, (-.18, .5, .32), (0, 0, 0)), group(hp, (1.12, -.5, -.42), (-6, 0, -10))], (-.12, 0, .06), (0, 0, 14)); return (0, -8, 1.9), 4.4
def layar(m):
    # Layar presentasi di kaki tiga, dengan diagram batang dan satu garis naik.
    kain = mat('kainl', (.93, .92, .88), .6); papan = [box(m['black'], (3.1, .14, .2), (0, 0, 1.28), bevel=.06), box(kain, (2.86, .05, 1.92), (0, 0, .26), bevel=.02), box(m['steel'], (2.94, .1, .1), (0, -.01, -.74), bevel=.03), cyl(m['orange'], .1, .14, (1.56, 0, 1.28), (0, 90, 0), .02), cyl(m['orange'], .1, .14, (-1.56, 0, 1.28), (0, 90, 0), .02)]
    for i, (t, w) in enumerate(((.5, 'orange'), (.84, 'ink'), (1.22, 'orange'))): papan.append(box(m[w], (.36, .12, t), (-.72 + i * .6, -.07, -.5 + t / 2), bevel=.03))
    papan.append(pipe(mat('garisl', (.1, .4, .62), .3, coat=.5), [(-1.1, -.12, .34), (-.5, -.12, .62), (.1, -.12, .56), (1.02, -.12, 1.0)], .05)); papan.append(ell(mat('titikl', (.1, .4, .62), .3, coat=.5), (.11, .08, .11), (1.02, -.13, 1.0)))
    kaki = [cyl(m['steel'], .06, 2.0, (0, .16, -.5), b=.01)] + [cyl(m['steel'], .045, 1.0, (x * .34, .16 + y * .2, -1.42), (y * -14, x * -34, 0), .01) for x, y in ((-1, -1), (1, -1))] + [cyl(m['steel'], .045, .9, (0, .5, -1.42), (-32, 0, 0), .01)]
    group(papan + kaki, (0, 0, .2), (0, 0, 18)); return (0, -8, 1.7), 4.3
def tongkat(m):
    # Tongkat ajaib: batang hitam, ujung baja, bintang emas menyala dan percikan di sekelilingnya. Dipakai untuk efek visual.
    emas = mat('emast', (1, .62, .16), .25, 1); nyala = mat('nyalat', (1, .72, .34), .4, emit=5)
    def bintang(mm, R, r, tebal, loc, rot, n=5):
        v = [(math.sin(i * math.pi / n) * (r if i % 2 else R), 0, math.cos(i * math.pi / n) * (r if i % 2 else R)) for i in range(2 * n)]; v += [(0, -tebal, 0), (0, tebal, 0)]; k = 2 * n
        me = D.meshes.new('s'); me.from_pydata(v, [], [(i, (i + 1) % k, k) for i in range(k)] + [((i + 1) % k, i, k + 1) for i in range(k)]); return put(me, mm, False, loc, rot)
    o = [cyl(m['black'], .13, 2.7, (0, 0, -.55), b=.03), cyl(m['steel'], .155, .34, (0, 0, .7), b=.03), cyl(m['steel'], .155, .26, (0, 0, -1.85), b=.03), cyl(m['orange'], .162, .1, (0, 0, .45), b=.02), bintang(emas, .82, .36, .24, (0, 0, 1.45), (0, 0, 0))]
    a = [group(o, (-.1, 0, -.35), (0, 40, 0))]
    for x, y, z, r in ((-.72, -.2, 1.3, .3), (1.62, -.3, -.42, .26), (-1.2, .1, .52, .17), (.1, -.2, 1.72, .16), (1.72, 0, 1.42, .2), (.95, -.4, -.95, .13)): a.append(bintang(nyala, r, r * .22, r * .14, (x, y, z), (0, 12, 0), 4))
    for x, z in ((-.35, .95), (-.95, 1.02), (1.25, -.05), (.55, -.62), (1.95, .1), (-1.5, .98)): a.append(ell(nyala, (.045, .045, .045), (x, -.2, z)))
    group(a, (-.02, 0, -.08)); return (0, -8, 1), 4.3
def putar(m):
    # Tombol putar: cakram oranye berbingkai baja dengan segitiga putih yang timbul.
    o = [lathe(m['steel'], [(0, -.2), (1.2, -.2), (1.32, -.1), (1.32, .06), (1.22, .16), (1.12, .16), (1.08, .1), (0, .1)], n=160), lathe(m['orange'], [(0, .1), (1.07, .1), (1.07, .16), (.98, .22), (0, .27)], n=160)]
    v = [(.62 * math.cos(math.radians(a)) + .06, .62 * math.sin(math.radians(a)), 0) for a in (0, 120, 240)]
    me = D.meshes.new('t'); me.from_pydata([(x, y, z) for z in (.24, .4) for x, y, _ in v], [], [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]); t = put(me, m['white'], False); b = t.modifiers.new('b', 'BEVEL'); b.width = .07; b.segments = 5; o.append(t)
    group(o, (0, 0, 0), (78, 0, 14)); return (0, -8, 1), 3.1
def lentera(m):
    # Lentera Lebaran: rangka kuningan bersegi enam, kaca hangat, cahaya di dalam, dan bulan sabit di puncaknya.
    kaca = mat('kacal', (1, .42, .09), .3, emit=.75); api = mat('apil', (1, .8, .45), .4, emit=4); k = m['brass']
    seg = lambda r, h, z, mm, b=.03, r2=None: lathe(mm, [(0, -h/2), (r, -h/2), (r2 or r, h/2), (0, h/2)], (0, 0, z), (0, 0, 0), 6, 20)
    o = [seg(.92, .16, -1.25, k), seg(.78, .12, -1.12, k), seg(.62, 1.5, -.32, kaca, r2=.72), seg(.86, .14, .48, k), seg(.8, .5, .8, k, r2=.2), cyl(k, .13, .2, (0, 0, 1.12), b=.03)]
    for i in range(6):
        t = i * math.pi / 3; o.append(pipe(k, [(.63 * math.cos(t), .63 * math.sin(t), -1.08), (.735 * math.cos(t), .735 * math.sin(t), .45)], .045))
        u = t + math.pi / 6; r0, r1 = .55, .625
        x, y = math.cos(u), math.sin(u); tx, ty = -y, x
        for s in (1, -1): o.append(pipe(k, [(x * r0 + tx * .02 * s, y * r0 + ty * .02 * s, -.98), (x * .6 + tx * .24 * s, y * .6 + ty * .24 * s, -.35), (x * r1 + tx * .02 * s, y * r1 + ty * .02 * s, .36)], .022))
        o.append(ell(api, (.07, .07, .07), (x * .6, y * .6, -.35)))
    # bulan sabit
    v, f, n = [], [], 40
    for i in range(n + 1):
        a = math.radians(40 + 280 * i / n); b = math.radians(28 + 304 * i / n); v += [(.3 * math.cos(a), 0, .3 * math.sin(a)), (.09 + .245 * math.cos(b), 0, .245 * math.sin(b))]
    for i in range(n): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = D.meshes.new('b'); me.from_pydata(v, [], f); q = put(me, k, False, (0, 0, 1.52), (0, -20, 0)); z = q.modifiers.new('s', 'SOLIDIFY'); z.thickness = .09; z.offset = 0; o.append(q)
    group(o, (0, 0, -.12), (0, 0, 12)); return (0, -8, 2.1), 3.9
def halus(prof, k=8):
    # Melengkungkan garis profil (Catmull-Rom), supaya sisinya tidak bersudut.
    out = []
    for i in range(len(prof) - 1):
        a, b, c, d = prof[max(0, i - 1)], prof[i], prof[i + 1], prof[min(len(prof) - 1, i + 2)]
        for j in range(k): t = j / k; out.append(tuple(max(0, .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - w) * t * t + (3 * q - p - 3 * r + w) * t ** 3)) if n == 0 else .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - w) * t * t + (3 * q - p - 3 * r + w) * t ** 3) for n, (p, q, r, w) in enumerate(zip(a, b, c, d))))
    return out + [prof[-1]]
def botol(m):
    # Botol minum bening: badan beralur, label gading bergaris oranye, tutup oranye bergerigi.
    kaca = mat('plastik', (.5, .78, .93), .06, glass=.45, coat=1); gading = mat('label', (.9, .87, .8), .5, coat=.2); o = []
    prof = [(0, -1.75), (.42, -1.75), (.53, -1.66), (.56, -1.5)]
    for i in range(4): z = -1.36 + i * .17; prof += [(.56, z - .05), (.525, z), (.56, z + .05)]
    prof += [(.56, -.62), (.54, -.6), (.54, .42), (.56, .44), (.56, .56), (.5, .84), (.36, 1.08), (.235, 1.2), (.22, 1.28), (.22, 1.42), (0, 1.42)]
    o += [lathe(kaca, prof, n=128, sharp=50), lathe(gading, [(.545, -.56), (.568, -.55), (.568, .37), (.545, .38)], n=128), lathe(m['orange'], [(.57, -.42), (.576, -.41), (.576, -.24), (.57, -.23)], n=128), lathe(m['ink'], [(.57, -.14), (.574, -.135), (.574, -.105), (.57, -.1)], n=128)]
    o += [cyl(kaca, .275, .06, (0, 0, 1.3), b=.02), cyl(m['orange'], .27, .3, (0, 0, 1.5), b=.04)] + [box(m['orange'], (.03, .035, .24), (.268 * math.cos(a), .268 * math.sin(a), 1.49), (0, 0, math.degrees(a)), .008) for a in [i * math.pi / 16 for i in range(32)]]
    o.append(cyl(m['orange'], .17, .012, (0, -.575, .13), (90, 0, 0), .004))
    # Embun di badannya
    for i in range(46):
        a = random.uniform(-math.pi, 0); z = random.choice([random.uniform(-1.6, -.66), random.uniform(.48, .8)]); r = .565 if z < .5 else .565 - (z - .5) * .22; u = random.uniform(.016, .04); o.append(ell(kaca, (u, u, u * 1.25), (r * math.cos(a), r * math.sin(a), z)))
    group(o, (0, 0, .1), (0, 14, 0)); return (0, -8, 1.3), 4.0
def tetesan(m):
    # Setetes air besar jatuh ke permukaan air dan memercikkan mahkota kecil.
    air = mat('air', (.2, .6, .86), .04, glass=.35, coat=1); dalam = mat('dalam', (.1, .42, .68), .12, coat=1)
    o = [lathe(air, halus([(0, -.74), (.34, -.67), (.62, -.43), (.74, -.1), (.68, .22), (.48, .58), (.26, .94), (.1, 1.26), (0, 1.5)]), (0, 0, .46), n=128, sharp=80)]
    o += [lathe(dalam, [(0, -1.36), (1.46, -1.36)] + halus([(1.6, -1.3), (1.58, -1.2), (1.44, -1.2), (1.3, -1.27), (1.14, -1.24), (1.0, -1.1), (.86, -1.02), (.74, -1.14), (.55, -1.25), (.3, -1.26), (0, -1.22)]), n=160, sharp=80)]
    for i in range(9):
        a = i * 2 * math.pi / 9 + .3; k = 1 + .35 * math.sin(i * 2.3); x, y = math.cos(a), math.sin(a)
        o.append(lathe(air, halus([(.2, -.2), (.12, -.08), (.06, .12 * k), (.035, .28 * k), (.05, .36 * k), (.03, .43 * k), (0, .45 * k)]), (.87 * x, .87 * y, -.95), (-34 * y, 34 * x, 0), 32, 80)); u = .045 + .03 * (i % 3)
        o.append(ell(air, (u, u, u * 1.15), ((1.14 + .1 * k) * x, (1.14 + .1 * k) * y, -.42 + .22 * k)))
    group(o, (0, 0, -.06)); return (0, -8, 2.7), 4.0
def cangkir(m):
    # Cangkir kopi berlapis oranye di atas piring kecil, isinya kopi susu dengan gambar hati.
    putih = mat('porselen', (.9, .88, .83), .16, coat=.8); kopi = mat('kopi', (.23, .09, .03), .22, coat=.6); busa = mat('busa', (.88, .66, .42), .5)
    luar = [(0, -.86), (.5, -.86), (.54, -.8)] + halus([(.56, -.76), (.78, -.55), (.96, -.22), (1.06, .14), (1.1, .52)])
    o = [lathe(m['orange'], luar, n=128, sharp=60), lathe(putih, [(1.1, .52), (1.09, .57), (1.04, .57), (1.0, .5), (.95, .1), (0, .05)], n=128, sharp=60), lathe(kopi, [(0, .36), (1.0, .36), (1.0, .3), (0, .3)], n=96)]
    o.append(pipe(m['orange'], [(1.0 + .5 * math.sin(t), 0, .3 - .36 * (1 - math.cos(t))) for t in [i * math.pi / 24 for i in range(25)]], .1))
    v = []
    for i in range(64): t = i * 2 * math.pi / 64; v.append((.036 * 16 * math.sin(t) ** 3, .036 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)), 0))
    me = D.meshes.new('h'); me.from_pydata([(x, y, z) for z in (.355, .372) for x, y, _ in v], [], [tuple(range(64, 128))] + [(i, (i + 1) % 64, 64 + (i + 1) % 64, 64 + i) for i in range(64)]); o.append(put(me, busa, False, (0, .02, 0), (0, 0, 0)))
    o += [lathe(putih, [(0, -1.0), (.62, -1.0), (.7, -.94), (1.3, -.86), (1.72, -.7), (1.75, -.65), (1.7, -.64), (1.28, -.79), (.6, -.86), (0, -.86)], n=160, sharp=60)]
    group(o, (-.04, 0, .16), (0, 0, -32)); return (0, -8, 5.2), 4.1
def daun(m):
    # Setangkai daun segar dengan tulang daun dan dua tetes embun.
    hijau = mat('hijau', (.12, .42, .1), .38, coat=.45, var=.3, scale=3, bump=.06); muda = mat('hijaumuda', (.3, .58, .14), .4, coat=.4, var=.2, scale=3); tulang = mat('tulang', (.62, .78, .34), .5); air = mat('embun', (.75, .92, 1), .03, glass=.6, coat=1)
    def helai(mm, L, W, loc, rot):
        v, f, n, k = [], [], 36, 8
        for i in range(n + 1):
            t = i / n; w = W * math.sin(math.pi * t ** .8) ** .85 + .002; z = .42 * math.sin(math.pi * t * .9) - .22 * t
            for j in range(-k, k + 1): u = j / k; v.append((t * L, u * w, z + .3 * w * abs(u) ** 1.3 + .02 * math.sin(t * 40 - abs(u) * 7) * abs(u)))
        q = 2 * k + 1
        for i in range(n):
            for j in range(q - 1): f.append((i * q + j, (i + 1) * q + j, (i + 1) * q + j + 1, i * q + j + 1))
        me = D.meshes.new('d'); me.from_pydata(v, [], f); a = put(me, mm); s = a.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03
        g = lambda t, u: (t * L, u * W * math.sin(math.pi * t ** .8) ** .85, .42 * math.sin(math.pi * t * .9) - .22 * t + .3 * W * math.sin(math.pi * t ** .8) ** .85 * abs(u) ** 1.3 + .022)
        l = [a, pipe(tulang, [g(i / 30, 0) for i in range(30)], .022)]
        for i in range(1, 7):
            for s in (1, -1): l.append(pipe(tulang, [g(i * .125 + .16 * c / 8, s * .86 * c / 8) for c in range(9)], .009))
        return group(l, loc, rot)
    o = [helai(hijau, 2.5, .72, (-.7, 0, -.75), (58, -52, 8)), helai(muda, 1.75, .52, (-.62, -.1, -.72), (64, -8, -14)), pipe(tulang, [(-.7 - .5 * t, 0, -.75 - .75 * t + .12 * t * t) for t in [i / 12 for i in range(13)]], .055), ell(air, (.13, .13, .1), (.26, -.5, .42)), ell(air, (.08, .08, .07), (.52, -.45, .95))]
    group(o, (-.02, 0, -.1)); return (0, -8, 1.6), 3.7
def papan(m):
    # Papan tulis sekolah: bingkai kayu, gambar matahari dan garis penjelas dari kapur, lalu kapur dan penghapus di raknya.
    hijau = mat('papan', (.018, .06, .045), .82, var=.25, scale=5); kapur = mat('kapur', (.86, .87, .84), .95); kayu = m['wood']; oranye = m['orange']; o = []
    o.append(box(hijau, (3.0, .08, 2.06), (0, 0, .16), bevel=.01))
    for z in (1.27, -.95): o.append(box(kayu, (3.32, .2, .19), (0, -.02, z), bevel=.03))
    for x in (-1.575, 1.575): o.append(box(kayu, (.19, .2, 2.4), (x, -.02, .16), bevel=.03))
    y = -.06; ring = lambda x, z, r, a=0, b=360: [(x + r * math.cos(math.radians(t)), y, z + r * math.sin(math.radians(t))) for t in range(a, b + 1, 12)]
    o.append(pipe(oranye, ring(-.72, .32, .34), .038))
    for k in range(8):
        a = math.radians(k * 45); o.append(pipe(oranye, [(-.72 + .47 * math.cos(a), y, .32 + .47 * math.sin(a)), (-.72 + .66 * math.cos(a), y, .32 + .66 * math.sin(a))], .036))
    for z, w in ((.78, .98), (.44, .74), (.1, .9)): o.append(pipe(kapur, [(.26, y, z), (.26 + w * .5, y, z + .012), (.26 + w, y, z)], .036))
    o.append(pipe(kapur, [(.26, y, -.42), (1.12, y, -.42)], .036)); o.append(pipe(kapur, [(.92, y, -.24), (1.15, y, -.42), (.92, y, -.6)], .036))
    o.append(box(kayu, (3.32, .5, .1), (0, -.3, -1.08), bevel=.025))
    o.append(cyl(kapur, .065, .46, (-.95, -.36, -.965), (0, 90, 8), .015)); o.append(cyl(oranye, .065, .4, (-.38, -.4, -.965), (0, 90, -14), .015))
    o.append(box(m['wood'], (.66, .26, .12), (.86, -.36, -.93), (0, 0, 6), .03)); o.append(box(m['black'], (.64, .25, .1), (.86, -.36, -1.0), (0, 0, 6), .02))
    group(o, (0, 0, 0), (0, 0, -16)); return (0, -8, 2.2), 4.0
def lampion(m):
    # Lampion Imlek: kain merah berusuk, tutup kuningan di atas dan bawah, rumbai oranye keemasan.
    kain = mat('kainmerah', (.72, .03, .02), .5, emit=.16, coat=.2, bump=.06, scale=120); emas = mat('emasl', (.93, .62, .2), .26, 1); benang = mat('benang', (.95, .42, .05), .6)
    prof, n = [], 60
    for i in range(n + 1):
        t = math.pi * (.12 + .76 * i / n); prof.append((1.18 * math.sin(t) ** .82, -.86 * math.cos(t)))
    o = [lathe(kain, [(0, prof[0][1]), *prof, (0, prof[-1][1])], n=160, sharp=70)]
    for k in range(18):
        a = k * math.pi / 9; o.append(pipe(emas, [((r + .012) * math.cos(a), (r + .012) * math.sin(a), z) for r, z in prof], .014))
    for z, h in ((.86, .2), (-.86, .2)): o += [cyl(emas, .52, h, (0, 0, z), b=.04), cyl(emas, .58, .06, (0, 0, z - math.copysign(.08, z)), b=.02)]
    o += [pipe(emas, [(.34 * math.cos(t), 0, .95 + .44 * math.sin(t)) for t in [i * math.pi / 20 for i in range(21)]], .032), pipe(benang, [(0, 0, 1.38), (0, 0, 1.75)], .025), ell(emas, (.13, .13, .13), (0, 0, -1.08)), cyl(emas, .15, .12, (0, 0, -1.22), b=.03)]
    for i in range(26):
        a = i * 2.4; r = .125 * math.sqrt((i + .5) / 26); o.append(pipe(benang, [(r * math.cos(a), r * math.sin(a), -1.26), (r * 1.25 * math.cos(a), r * 1.25 * math.sin(a), -1.6), (r * 1.4 * math.cos(a), r * 1.4 * math.sin(a), -1.92)], .016))
    group(o, (0, 0, .09), (0, 7, 0)); return (0, -8, 1.1), 4.0
def pohon(m):
    # Pohon cemara Natal: tiga tingkat ranting, bola oranye dan kuningan, lampu kecil, bintang di puncaknya.
    hijau = mat('cemara', (.035, .2, .085), .75, var=.4, scale=7, bump=.5); kayu = m['wood']; nyala = mat('nyalap', (1, .72, .34), .4, emit=5); emas = m['brass']; gading = mat('gadingp', (.88, .84, .76), .35, coat=.5); o = [cyl(kayu, .17, .6, (0, 0, -1.4), b=.03), lathe(m['orange'], [(0, -1.9), (.42, -1.9), (.52, -1.42), (.56, -1.4), (.56, -1.33), (.46, -1.33), (0, -1.4)], n=96, sharp=40)]
    def tingkat(z, r, h, lipat):
        v, f, k, n = [], [], 9, 180
        for i in range(n):
            a = 2 * math.pi * i / n; g = .5 + .5 * math.cos(a * lipat)
            for j in range(k): t = j / (k - 1); q = r * (1 - t) ** .92 * (1 - .2 * (1 - g) * (1 - t)); v.append((q * math.cos(a), q * math.sin(a), z + h * t - .13 * g * (1 - t) ** 3))
        for i in range(n):
            for j in range(k - 1): f.append((i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + j + 1, i * k + j + 1))
        me = D.meshes.new('t'); me.from_pydata(v, [], f); o.append(put(me, hijau)); o.append(cyl(hijau, r * .8, .03, (0, 0, z + .05), b=.005))
    for z, r, h, l in ((-1.12, 1.24, 1.2, 15), (-.38, .98, 1.1, 13), (.3, .7, 1.05, 11)): tingkat(z, r, h, l)
    for i, (z, r, a) in enumerate([(-.98, 1.16, -100), (-.94, 1.14, -48), (-.96, 1.14, -150), (-.62, .88, -74), (-.66, .9, -125), (-.24, .92, -94), (-.22, .92, -40), (-.24, .9, -146), (.1, .7, -66), (.08, .7, -118), (.45, .63, -88), (.46, .62, -34), (.45, .62, -140), (.76, .46, -64), (.78, .44, -116)]):
        t = math.radians(a); o.append(ell([m['orange'], emas, gading][i % 3], (.105, .105, .105), (r * math.cos(t), r * math.sin(t), z)))
    for i in range(34): u = i / 33; a = -3.3 + i * .72; z = -.8 + 1.85 * u; r = 1.02 - .84 * u; o.append(ell(nyala, (.035, .035, .035), (r * math.cos(a), r * math.sin(a), z)))
    b = [(( .3 if i % 2 == 0 else .125) * math.sin(i * math.pi / 5), (.3 if i % 2 == 0 else .125) * math.cos(i * math.pi / 5)) for i in range(10)]
    me = D.meshes.new('bt'); me.from_pydata([(x, 0, z) for x, z in b] + [(0, -.1, 0), (0, .1, 0)], [], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)]); o.append(put(me, mat('bintang', (1, .66, .2), .22, .9, emit=.25), False, (0, -.02, 1.5)))
    group(o, (0, 0, .1)); return (0, -8, 1.5), 4.1
def pensil(m):
    # Custom: pensil oranye menulis di buku catatan kosong.
    kayu = mat('kayup', (.86, .62, .38), .55, bump=.05); karet = mat('karet', (.82, .36, .32), .7); o = [box(m['black'], (2.5, 1.9, .14), (0, 0, -.98), bevel=.05)] + [box(m['paper'], (2.34, 1.76, .03), (.04, 0, -.89 + i * .032), bevel=.006) for i in range(4)]
    for i in range(8): x = -1.0 + i * .29; o.append(pipe(m['steel'], [(x, .92 + .1 * math.cos(t), -.9 + .17 * math.sin(t)) for t in [k * math.pi / 8 for k in range(17)]], .025))
    o.append(pipe(m['orange'], [(-.95 + .1 * i, -.28 + .15 * math.sin(i * .95), -.765) for i in range(13)], .026))
    p = [lathe(m['orange'], [(0, 0), (.2, 0), (.2, 2.05), (0, 2.05)], n=6, sharp=10), lathe(kayu, [(.2, 0), (.07, -.42), (0, -.42)], n=48, sharp=60), lathe(m['ink'], [(.07, -.42), (.012, -.6), (0, -.6)], n=32, sharp=60), cyl(m['steel'], .205, .22, (0, 0, 2.14), b=.02), cyl(karet, .19, .24, (0, 0, 2.35), b=.07)]
    o.append(group(p, (.55, -.36, -.27), (-16, 33, 0))); group(o, (-.12, 0, .1), (0, 0, -20)); return (0, -8, 4.2), 4.0
def timbangan(m):
    # Timbangan kuningan, dua piringnya membandingkan bola oranye dan kotak gading.
    k = m['brass']; gading = mat('gadingt', (.86, .83, .75), .4, coat=.4); o = [lathe(m['wood'], [(0, -1.6), (.86, -1.6), (.9, -1.52), (.84, -1.4), (.5, -1.34), (0, -1.34)], n=96), lathe(k, [(0, -1.34), (.3, -1.34), (.2, -1.2), (.085, -1.05), (.07, .8), (.13, .9), (.13, 1.0), (.06, 1.08), (0, 1.1)], n=64), ell(k, (.13, .13, .13), (0, 0, 1.2))]
    t = math.radians(9); ujung = [(s * 1.36 * math.cos(t), 0, .93 + s * -1.36 * math.sin(t)) for s in (-1, 1)]
    o.append(pipe(k, [(x, 0, .93 - x * math.tan(t) + .1 * (1 - (x / 1.34) ** 2)) for x in [-1.34 + 2.68 * i / 24 for i in range(25)]], .055)); o.append(cyl(m['orange'], .17, .16, (0, 0, .98), (90, 0, 0), .03))
    for j, (x, _, z) in enumerate(ujung):
        o.append(ell(k, (.085, .085, .085), (x, 0, z))); zp = z - 1.22
        for a in (90, 210, 330): o.append(pipe(k, [(x, 0, z), (x + .58 * math.cos(math.radians(a)), .58 * math.sin(math.radians(a)), zp + .02)], .014))
        o.append(lathe(k, [(0, -.2), (.25, -.17), (.48, -.07), (.62, .03), (.6, .05), (.46, -.02), (.24, -.12), (0, -.15)], (x, 0, zp), n=96, sharp=60)); o.append(ell(m['orange'], (.31, .31, .31), (x, 0, zp + .16)) if j else box(gading, (.44, .44, .44), (x, 0, zp + .1), (0, 0, 28), .06))
    group(o, (0, 0, .16), (0, 0, -14)); return (0, -8, 1.9), 4.1
def piala(m):
    # Piala juara di atas alas kayu dengan pita oranye.
    emas = mat('emasp', (.95, .62, .2), .17, 1, coat=.3); o = [box(m['wood'], (1.5, 1.5, .42), (0, 0, -1.55), bevel=.05), box(m['orange'], (.8, .03, .2), (0, -.755, -1.55), bevel=.01), box(m['black'], (1.2, 1.2, .16), (0, 0, -1.27), bevel=.04)]
    o.append(lathe(emas, [(0, -1.2), (.46, -1.2), (.46, -1.1)] + halus([(.34, -1.02), (.13, -.82), (.1, -.62), (.17, -.5), (.13, -.4), (.34, -.24), (.68, .08), (.84, .55), (.88, 1.12)]) + [(.94, 1.16), (.94, 1.22), (.86, 1.24), (.8, 1.14)] + halus([(.78, 1.1), (.74, .55), (.58, .12), (0, -.14)]), n=160, sharp=50))
    for s in (-1, 1): o.append(pipe(emas, [(s * (.8 + .52 * math.sin(t)), 0, .55 + .46 * math.cos(t)) for t in [math.pi * (.04 + .98 * i / 24) for i in range(25)]], .065))
    b = [((.34 if i % 2 == 0 else .145) * math.sin(i * math.pi / 5), (.34 if i % 2 == 0 else .145) * math.cos(i * math.pi / 5)) for i in range(10)]
    me = D.meshes.new('bp'); me.from_pydata([(x, 0, z) for x, z in b] + [(0, -.1, 0), (0, .1, 0)], [], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)]); o.append(put(me, m['orange'], False, (0, -.84, .62), (-9, 0, 0)))
    group(o, (0, 0, .2), (0, 0, 10)); return (0, -8, 2.0), 4.0
def bintang(m):
    # Bintang penilaian dari kuningan di atas dudukan kayu, dengan dua bintang kecil di sampingnya.
    emas = mat('emasb', (.95, .62, .2), .2, 1, coat=.3); hitam = m['black']; o = [box(m['wood'], (3.3, 1.1, .34), (0, 0, -1.3), bevel=.05), box(m['orange'], (1.0, .03, .17), (0, -.555, -1.3), bevel=.01)]
    def satu(r, x, y, z, bahan, putar):
        b = [((r if i % 2 == 0 else r * .47) * math.sin(i * math.pi / 5), (r if i % 2 == 0 else r * .47) * math.cos(i * math.pi / 5)) for i in range(10)]
        me = D.meshes.new('bt'); me.from_pydata([(p, 0, q) for p, q in b] + [(0, -r * .27, 0), (0, r * .27, 0)], [], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)])
        return [put(me, bahan, False, (x, y, z), (-5, putar, 0)), cyl(hitam, .045, z + 1.2 - r * .5, (x, y + .02, (z - 1.2 - r * .5) / 2 + .02), b=.008)]
    o += satu(1.12, 0, -.05, .42, emas, 0) + satu(.56, -1.16, .12, -.22, emas, -10) + satu(.56, 1.16, .12, -.22, emas, 10)
    group(o, (0, 0, .12), (0, 0, 12)); return (0, -8, 1.9), 4.0
def pedang(m):
    # Aksi romantis: pedang baja bergagang kuningan dengan pita merah terikat di gagangnya.
    baja = mat('bajap', (.78, .8, .84), .16, 1, coat=.2); kulit = mat('kulitp', (.1, .05, .03), .6, bump=.3, scale=40); pita = mat('pitap', (.62, .03, .05), .45, coat=.15); k = m['brass']
    l, t = .17, .05; z = [(-.1, 1), (2.05, .86), (2.5, 0)]; v = []
    for q, s in z[:2]: v += [(-l * s, 0, q), (0, -t, q), (l * s, 0, q), (0, t, q)]
    v.append((0, 0, z[2][0])); me = D.meshes.new('bilah'); me.from_pydata(v, [], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8) for i in range(4)] + [(3, 2, 1, 0)])
    o = [put(me, baja, False), pipe(k, [(-.62 + 1.24 * i / 24, 0, -.16 + .16 * (abs(i - 12) / 12) ** 2) for i in range(25)], .075), ell(k, (.1, .1, .1), (-.63, 0, .01)), ell(k, (.1, .1, .1), (.63, 0, .01)), ell(k, (.16, .12, .14), (0, 0, -.15)), cyl(kulit, .095, .82, (0, 0, -.68), b=.02), ell(k, (.17, .17, .17), (0, 0, -1.18))]
    for i in range(6): o.append(cyl(k, .101, .022, (0, 0, -.38 - i * .12), (12, 0, 0), .006))
    def kain(pts, w):
        v = [p for x, y, q, a in pts for p in ((x - w * math.cos(a), y - .04 * math.sin(a * 2), q - w * math.sin(a)), (x + w * math.cos(a), y + .04 * math.sin(a * 2), q + w * math.sin(a)))]
        me = D.meshes.new('kain'); me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)]); ob = put(me, pita); mo = ob.modifiers.new('s', 'SOLIDIFY'); mo.thickness = .03; return ob
    for arah, pj in ((1, 1.75), (.55, 1.35)): o.append(kain([(.06 + u * pj * .86, -.14 - .12 * math.sin(u * 7), -.98 + .2 * math.sin(u * 6.5 + arah) * u + u * pj * (.62 * arah - .2), 1.75 + .25 * math.sin(u * 6)) for u in [i / 40 for i in range(41)]], .13))
    o += [cyl(pita, .14, .16, (0, 0, -.98), b=.03), ell(pita, (.13, .1, .12), (.06, -.12, -.98))]
    group(o, (-.5, 0, -.36), (0, 42, 0)); return (0, -8, 1.6), 3.9
# ---------- Alat di Edit video ----------
def keping(m, titik, tebal, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.02):
    # Lempeng dari titik-titik (x, z), setebal `tebal` ke arah Y.
    n = len(titik); me = D.meshes.new('kp'); me.from_pydata([(x, y, z) for y in (-tebal / 2, tebal / 2) for x, z in titik], [], [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = put(me, m, False, loc, rot)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o
def gunting(m):
    # Gunting: dua bilah baja menyilang, gagang oranye.
    a = []
    for s in (-1, 1):
        g = [keping(m['steel'], [(-.17, -.5), (.13, -.5), (.17, .2), (.1, 1.2), (-.05, 1.95), (-.13, 1.2), (-.17, .2)], .09, bevel=.025)]
        g.append(pipe(m['orange'], [(.06 + .4 * math.sin(t), 0, -1.12 + .58 * math.cos(t)) for t in [2 * math.pi * i / 40 for i in range(41)]], .125))
        a.append(group(g, (0, -.07 * s, 0), (0, s * 21, 0)))
        if s < 0:
            for o in g: o.scale.x = -1
    a += [cyl(m['brass'], .14, .34, (0, 0, .06), (90, 0, 0), .03)]
    group(a, (0, 0, -.2), (0, 24, 12)); return (0, -8, 1.4), 4.0
def laju(m):
    # Penunjuk kecepatan: cincin baja, muka gelap, jarum oranye.
    muka = mat('mukal', (.03, .034, .04), .35, coat=.5); o = [lathe(m['steel'], [(0, -.22), (1.42, -.22), (1.55, -.1), (1.55, .1), (1.45, .2), (1.34, .2), (1.3, .08), (0, .08)], n=160), cyl(muka, 1.31, .04, (0, 0, .09), b=.005, n=128)]
    for i in range(11):
        t = math.radians(225 - i * 27); r = 1.1; panjang = .3 if i % 5 == 0 else .18
        o.append(box(m['orange'] if i > 7 else m['white'], (panjang, .07 if i % 5 == 0 else .045, .03), ((r - panjang / 2) * math.cos(t), (r - panjang / 2) * math.sin(t), .125), (0, 0, math.degrees(t)), .008))
    t = math.radians(38); o += [box(m['orange'], (1.05, .1, .06), (.38 * math.cos(t), .38 * math.sin(t), .2), (0, 0, 38), .025), cyl(m['brass'], .2, .16, (0, 0, .2), b=.04)]
    group(o, (0, 0, 0), (70, 0, 16)); return (0, -8, 1), 3.5
def pelantang(m):
    # Pengeras suara: kotak hitam, dua kerucut, cincin oranye.
    o = [box(m['black'], (1.75, 1.3, 2.75), bevel=.12)]
    for z, r in ((-.5, .68), (.82, .34)):
        o += [lathe(m['orange'], [(r, 0), (r + .07, 0), (r + .07, .07), (r, .09)], (0, -.65, z), (90, 0, 0)), lathe(m['rubber'], [(r * .98, .05), (r * .86, .09), (r * .76, .03), (r * .3, -.16), (0, -.17)], (0, -.65, z), (90, 0, 0)), ell(m['steel'], (r * .3, r * .16, r * .3), (0, -.55, z))]
    group(o, (0, 0, 0), (0, 0, -24)); return (0, -8, 2.0), 3.9
def lensa(m):
    # Filter kamera: dua kaca berwarna yang bertumpuk, berbingkai baja.
    a = []
    for x, y, z, w, n in ((-.42, .3, .26, (.06, .32, .6), 'b'), (.4, -.25, -.24, (1, .3, .04), 'o')):
        kaca = mat('kaca' + n, w, .04, glass=.72, coat=1, emit=.12); o = [lathe(m['steel'], [(1.0, -.13), (1.16, -.13), (1.2, -.09), (1.2, .09), (1.16, .13), (1.0, .13), (.97, .08), (.97, -.08), (1.0, -.13)], n=128), cyl(kaca, .99, .05, b=.01, n=128)]
        for i in range(30): t = i * math.pi / 15; o.append(box(m['dark'], (.05, .07, .16), (1.2 * math.cos(t), 1.2 * math.sin(t), 0), (0, 0, math.degrees(t)), .01))
        a.append(group(o, (x, y, z), (74, 0, 16)))
    group(a); return (0, -8, 1), 3.9
def sambungan(m):
    # Dua keping yang saling mengunci.
    k = 1.42; o = [box(m['orange'], (k, .42, k), (-.72, -.02, 0), bevel=.05), cyl(m['orange'], .31, .42, (-.72 + k / 2 + .1, -.02, 0), (90, 0, 0), .04)]
    lekuk = [(-k / 2 + .1 + .345 * math.cos(t) - .0, .345 * math.sin(t)) for t in [math.radians(142 - i * 284 / 24) for i in range(25)]]
    o.append(keping(m['white'], [(-k / 2, k / 2), (-k / 2, lekuk[0][1])] + lekuk + [(-k / 2, lekuk[-1][1]), (-k / 2, -k / 2), (k / 2, -k / 2), (k / 2, k / 2)], .42, (.76, .02, 0), bevel=.05))
    group(o, (0, 0, 0), (0, -9, 20)); return (0, -8, 2.2), 3.7
def salinan(m):
    # Dua lembar gambar yang sama, bertumpuk.
    langit = mat('langits', (1, .42, .12), .4, emit=.25); bukit = mat('bukits', (.12, .2, .28), .5); a = []
    for x, y, z in ((.38, .32, .34), (-.3, -.22, -.26)): a.append(group([box(m['white'], (2.0, .12, 2.0), bevel=.05), box(langit, (1.7, .03, 1.4), (0, -.065, .13), bevel=.01), keping(bukit, [(-.84, -.56), (.84, -.56), (.84, -.1), (.4, .26), (.05, -.06), (-.35, .34), (-.84, -.14)], .03, (0, -.085, 0), bevel=.005), ell(m['glow'], (.15, .03, .15), (.42, -.085, .5))], (x, y, z)))
    group(a, (0, 0, 0), (0, 0, 16)); return (0, -8, 1.8), 3.7
def sampah(m):
    # Tempat sampah baja beralur dengan pegangan oranye.
    o = [lathe(m['steel'], [(0, -1.3), (.78, -1.3), (.82, -1.24), (1.0, .72), (1.06, .74), (1.06, .84), (.96, .84), (.78, -1.1), (0, -1.1)], n=128)]
    for i in range(20): t = i * math.pi / 10; o.append(box(m['dark'], (.05, .08, 1.6), (.915 * math.cos(t), .915 * math.sin(t), -.26), (0, 5.3, math.degrees(t)), .02))
    o.append(group([lathe(m['steel'], [(0, 0), (1.1, 0), (1.14, .04), (1.12, .12), (.6, .27), (0, .31)], n=128), pipe(m['orange'], [(-.34, 0, .24), (-.3, 0, .5), (-.18, 0, .6), (.18, 0, .6), (.3, 0, .5), (.34, 0, .24)], .075)], (.08, 0, .95), (0, 10, 0)))
    group(o, (0, 0, -.02)); return (0, -8, 2.6), 3.7
def takarir(m):
    # Layar dengan dua baris tulisan di bawahnya.
    langit = mat('langitt', (.1, .2, .32), .4, emit=.3); o = [box(m['black'], (2.9, .2, 2.05), bevel=.09), box(langit, (2.62, .03, 1.77), (0, -.11, 0), bevel=.02), ell(m['glow'], (.24, .03, .24), (.72, -.13, .42))]
    o += [box(m['orange'], (1.0, .1, .23), (-.6, -.15, -.28), bevel=.05), box(m['white'], (.95, .1, .23), (.52, -.15, -.28), bevel=.05), box(m['white'], (1.5, .1, .23), (0, -.15, -.62), bevel=.05)]
    group(o, (0, 0, 0), (0, 0, 16)); return (0, -8, 1.8), 3.6
def stiker(m):
    # Stiker bundar bergambar bintang, ujungnya terkelupas.
    kertas = mat('kertas', (.9, .89, .85), .6); o = [cyl(kertas, 1.32, .07, (0, 0, 0), (90, 0, 0), .02, 128), cyl(m['orange'], 1.16, .05, (0, -.05, 0), (90, 0, 0), .015, 128)]
    o.append(keping(m['white'], [((.72 if i % 2 == 0 else .32) * math.sin(i * math.pi / 5), (.72 if i % 2 == 0 else .32) * math.cos(i * math.pi / 5)) for i in range(10)], .09, (0, -.1, .02), bevel=.03))
    v = [(.62, -.02, -1.17), (1.17, -.02, -.62), (.5, -.62, -.5)]; me = D.meshes.new('k'); me.from_pydata(v, [], [(0, 1, 2)]); t = put(me, kertas, False); s = t.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    o.append(t); group(o, (0, 0, 0), (0, 0, 14)); return (0, -8, 1.2), 3.3
def jejak(m):
    # Jalur putus-putus dari satu titik ke titik lain.
    def permata(w, x, z, r): return keping(w, [(0, r), (r, 0), (0, -r), (-r, 0)], .34, (x, -.1, z), bevel=.06)
    p = [(-1.2 + 2.4 * u, 0, -.85 + 1.7 * u + .62 * math.sin(u * math.pi * 2)) for u in [i / 200 for i in range(201)]]; o = []
    for i in range(7): a = 22 + i * 24; o.append(pipe(m['steel'], p[a:a + 13], .075))
    o += [permata(m['white'], p[0][0], p[0][2], .42), permata(m['orange'], p[-1][0], p[-1][2], .55)]; group(o, (0, 0, 0), (0, 0, 14)); return (0, -8, 1.4), 3.7
def latar(m):
    # Layar hijau berkaki tiga dengan pemeran kayu di depannya.
    hijau = mat('layarh', (.04, .5, .13), .7, bump=.05, scale=8); o = [box(hijau, (2.5, .05, 1.9), (0, .45, .35), bevel=.01), pipe(m['steel'], [(-1.3, .45, 1.35), (1.3, .45, 1.35)], .06), box(hijau, (2.5, 1.1, .05), (0, -.08, -.62), bevel=.01)]
    for x in (-1.3, 1.3): o += [pipe(m['dark'], [(x, .5, 1.36), (x, .5, -1.15)], .05), pipe(m['dark'], [(x, .5, -.8), (x - .28, .3, -1.2)], .04), pipe(m['dark'], [(x, .5, -.8), (x + .28, .3, -1.2)], .04)]
    o += [lathe(m['orange'], [(0, -.58), (.36, -.58), (.4, -.5), (.27, .18), (.14, .3), (0, .32)], (0, -.15, 0)), ell(m['wood'], (.25, .25, .28), (0, -.15, .55))]; group(o, (0, 0, .05), (0, 0, 16)); return (0, -8, 2.2), 3.9

def sisir(m):
    # Sisir: punggung oranye, gigi baja yang rapat di satu sisi.
    o = [box(m['orange'], (3.1, .34, .62), (0, 0, .78), bevel=.14), box(m['dark'], (2.75, .3, .12), (0, 0, .44), bevel=.03)]
    for i in range(10): o.append(box(m['steel'], (.12, .17, 1.5), (-1.17 + i * .26, 0, -.32), bevel=.05))
    for x in (-1.45, 1.45): o.append(box(m['orange'], (.2, .3, 2.02), (x, 0, -.05), bevel=.08))
    group(o, (0, 0, -.1), (0, 24, 16)); return (0, -8, 2.0), 4.1
def metronom(m):
    # Metronom kayu dengan jarum baja dan pemberat oranye.
    o = [lathe(m['wood'], [(0, -1.45), (1.38, -1.45), (1.42, -1.38), (1.3, -1.05), (.62, 1.35), (.5, 1.5), (0, 1.5)], rot=(0, 0, 45), n=4, sharp=30), box(m['ink'], (.62, .05, 1.9), (0, -.66, .1), (-16, 0, 0), .02)]
    for i in range(7): o.append(box(m['white'], (.26 if i % 2 else .4, .03, .035), (0, -.9 + i * .085, -.62 + i * .27), (-16, 0, 0), .005))
    o += [group([box(m['steel'], (.07, .05, 2.5), (0, 0, .95), bevel=.01), box(m['orange'], (.42, .2, .34), (0, -.02, 1.55), bevel=.06)], (0, -1.08, -.95), (-10, 24, 0)), box(m['wood'], (2.3, .2, .42), (0, -.98, -1.2), bevel=.04), ell(m['brass'], (.1, .1, .1), (0, -1.12, -1.2))]
    group(o, (0, 0, -.1), (0, 0, 14)); return (0, -8, 2.0), 4.1
def potonganrol(m):
    # Satu pita film panjang yang sudah dipotong jadi tiga bagian tegak.
    langit = [mat('pr%d' % i, w, .4, emit=.3) for i, w in enumerate([(1, .36, .08), (.1, .3, .5), (.85, .62, .2)])]; o = []
    for i, (x, z, r) in enumerate([(-1.15, -.12, -7), (0, .14, 0), (1.15, -.12, 7)]):
        a = [box(m['black'], (1.0, .12, 2.5), bevel=.04), box(langit[i], (.62, .03, 1.1), (0, -.07, .52), bevel=.02), box(langit[i], (.62, .03, 1.0), (0, -.07, -.62), bevel=.02)]
        for s in (-1, 1): a += [box(m['white'], (.1, .03, .15), (s * .405, -.066, -1.05 + j * .35), bevel=.02) for j in range(7)]
        o.append(group(a, (x, 0, z), (0, r, 0)))
    group(o, (0, 0, 0), (0, 0, 14)); return (0, -8, 1.6), 4.1

# ---------- Stiker ----------
def permen(n, w, coat=.8, emit=0): return mat('st' + n, w, .28, coat=coat, emit=emit)
def huruf3d(mm, teks, besar, tebal=.16, loc=(0, 0, 0)):
    c = D.curves.new('h', 'FONT'); c.body = teks; c.size = besar; c.extrude = tebal; c.bevel_depth = .05; c.bevel_resolution = 4; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.offset = .035
    o = D.objects.new('h', c); bpy.context.collection.objects.link(o); c.materials.append(mm); o.location = loc; o.rotation_euler = (math.radians(90), 0, 0); return o
def bentukhati(r): return [(r * .0605 * 16 * math.sin(t) ** 3, r * .0605 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [2 * math.pi * i / 72 for i in range(72)]]
def st_hati(m): group([keping(permen('h', (.85, .03, .07)), bentukhati(1.35), .62, (0, 0, .05), bevel=.2)], (0, 0, 0), (0, -8, 20)); return (0, -8, 1.2), 3.3
def st_panah(m):
    o = [keping(permen('p', (1, .2, .02)), [(-1.45, .36), (.2, .36), (.2, .95), (1.5, 0), (.2, -.95), (.2, -.36), (-1.45, -.36)], .5, bevel=.12)]; group(o, (0, 0, 0), (0, 0, 14)); return (0, -8, 1.2), 3.5
def st_centang(m): group([cyl(permen('c', (.03, .5, .14)), 1.3, .4, (0, .1, 0), (90, 0, 0), .12, 128), keping(permen('cp', (.92, .92, .9)), [(-.78, .02), (-.5, .3), (-.16, -.06), (.52, .66), (.8, .38), (-.16, -.64)], .3, (0, -.2, 0), bevel=.07)], (0, 0, 0), (0, 0, 16)); return (0, -8, 1.2), 3.1
def st_silang(m): group([cyl(permen('s', (.8, .03, .03)), 1.3, .4, (0, .1, 0), (90, 0, 0), .12, 128)] + [box(permen('sp%d' % r, (.92, .92, .9)), (1.5, .3, .36), (0, -.2, 0), (0, r, 0), .07) for r in (45, -45)], (0, 0, 0), (0, 0, 16)); return (0, -8, 1.2), 3.1
def st_seru(m): w = permen('e', (1, .55, .02)); group([lathe(w, [(0, -.35), (.24, -.35), (.3, -.28), (.47, 1.1), (.42, 1.3), (.2, 1.4), (0, 1.42)], (0, 0, .1)), ell(w, (.34, .34, .34), (0, 0, -.85))], (0, 0, 0), (0, 12, 0)); return (0, -8, 1.2), 3.3
def st_tanya(m): group([huruf3d(permen('t', (.04, .28, .8)), '?', 3.4, .26)], (0, 0, 0), (0, 8, 14)); return (0, -8, 1.2), 3.3
def st_petir(m): group([keping(permen('k', (1, .62, .02)), [(.35, 1.5), (-.85, -.2), (-.1, -.2), (-.42, -1.5), (.95, .35), (.14, .35), (.75, 1.5)], .5, bevel=.1)], (0, 0, 0), (0, 4, 16)); return (0, -8, 1.2), 3.5
def st_api(m):
    def lidah(r): return [(r * x, r * z) for x, z in [(0, 1.5), (.22, 1.1), (.5, .78), (.62, .4), (.78, .62), (.98, .1), (.95, -.42), (.7, -.85), (.3, -1.08), (0, -1.13), (-.3, -1.08), (-.72, -.85), (-.97, -.4), (-.93, .1), (-.66, .5), (-.5, .2), (-.3, .62), (-.2, 1.08)]]
    group([keping(permen('a1', (.9, .09, .01)), lidah(1.05), .5, bevel=.12), keping(permen('a2', (1, .36, .01)), lidah(.7), .34, (0, -.2, -.28), bevel=.09), keping(permen('a3', (1, .75, .12), emit=.5), lidah(.38), .24, (0, -.36, -.55), bevel=.06)], (0, 0, -.12), (0, 0, 14)); return (0, -8, 1.2), 3.3
def st_mahkota(m):
    emas = mat('emasm', (1, .58, .12), .2, 1, coat=.4); o = [lathe(emas, [(.98, -.75), (1.08, -.75), (1.1, -.42), (1.0, -.42), (.98, -.75)], n=96)]
    for i in range(7): t = 2 * math.pi * i / 7 - .35; x, y = 1.04 * math.cos(t), 1.04 * math.sin(t); o += [lathe(emas, [(0, 1.0), (.02, 1.0), (.4, 0), (.38, -.05), (0, -.05)], (x * .98, y * .98, -.45), n=4), ell(permen('m%d' % i, [(.8, .03, .05), (.04, .3, .8), (.03, .5, .15)][i % 3]), (.13, .13, .13), (x * 1.03, y * 1.03, -.58)), ell(emas, (.13, .13, .13), (x * .98, y * .98, .6))]
    group(o, (0, 0, .05), (14, 0, 12)); return (0, -8, 2.0), 3.2
def st_obrolan(m):
    p = permen('o', (.93, .92, .89)); sudut = [(math.copysign(1.05, cx) + .32 * math.cos(a), math.copysign(.55, cz) + .32 * math.sin(a) + .25) for cx, cz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0 + i * 15) for i in range(7)]]
    n = len(sudut) * 3 // 4; badan = sudut[:n] + [(-.75, -.62), (-.95, -1.2), (-.25, -.62)] + sudut[n:]; group([keping(p, badan, .42, bevel=.1)] + [ell(permen('ob%d' % i, (1, .2, .02)), (.17, .12, .17), (-.5 + .5 * i, -.24, .25)) for i in range(3)], (0, 0, .1), (0, 0, 16)); return (0, -8, 1.2), 3.4
def letusan(n, R, r): return [((R if i % 2 == 0 else r) * math.sin(i * math.pi / n), (R if i % 2 == 0 else r) * math.cos(i * math.pi / n)) for i in range(2 * n)]
def st_persen(m): group([keping(permen('d', (.85, .04, .06)), letusan(14, 1.5, 1.27), .42, bevel=.07), huruf3d(permen('dp', (.94, .93, .9)), '%', 1.75, .1, (0, -.24, 0))], (0, 0, 0), (0, -8, 14)); return (0, -8, 1.2), 3.4
def st_baru(m): group([keping(permen('b', (1, .6, .02)), letusan(12, 1.55, 1.2), .42, bevel=.07), huruf3d(permen('bp', (.1, .03, .01)), 'BARU', .82, .08, (0, -.24, 0))], (0, 0, 0), (0, 10, 14)); return (0, -8, 1.2), 3.5
def st_sorot(m):
    w = permen('r', (.85, .03, .03)); pts = [(1.35 * math.cos(t) * (1 + .035 * math.sin(3 * t)), -.02 * t, .98 * math.sin(t) * (1 + .03 * math.cos(2 * t)) + .03 * t) for t in [math.radians(70 + i * 3) for i in range(132)]]; group([pipe(w, pts, .1)], (0, 0, -.1)); return (0, -8, .6), 3.3
STIKER = ['hati', 'panah', 'centang', 'silang', 'seru', 'tanya', 'petir', 'api', 'mahkota', 'obrolan', 'persen', 'baru', 'sorot']
ICON = dict({'stiker-' + n: globals()['st_' + n] for n in STIKER}, sisir=sisir, metronom=metronom, potonganrol=potonganrol, takarir=takarir, stiker=stiker, jejak=jejak, latar=latar, gunting=gunting, laju=laju, pelantang=pelantang, lensa=lensa, sambungan=sambungan, salinan=salinan, sampah=sampah, amplop=amplop, pedang=pedang, bintang=bintang, lampion=lampion, pohon=pohon, pensil=pensil, timbangan=timbangan, piala=piala, papan=papan, botol=botol, tetesan=tetesan, cangkir=cangkir, daun=daun, putar=putar, tongkat=tongkat, lentera=lentera, kado=kado, kalender=kalender, bingkai=bingkai, huruf=huruf, piringan=piringan, percik=percik, bentuk=bentuk, layar=layar, lokasi=lokasi, baju=baju, benda=benda, cincin=cincin, rambu=rambu, buku=buku, lup=lup, kamera=kamera, mik=mik, klaper=klaper, lampu=lampu, naskah=naskah, manekin=manekin, rol=rol, megafon=megafon); FILM = dict(f1=f1, f2=f2, f3=f3, f4=f4, f5=f5, f6=f6)
def render(name):
    random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; icon = name in ICON
    cam = D.cameras.new('c'); co = D.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 500; sc.cycles.sample_clamp_indirect = 4
    if icon:
        bg.inputs[0].default_value = (.75, .8, .9, 1); bg.inputs[1].default_value = .35; loc, scale = ICON[name](M()); at = (0, 0, 0); cam.type = 'ORTHO'; cam.ortho_scale = scale; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
        light('AREA', (-4, -5, 5), 620, 2.4, (1, .97, .92)); light('AREA', (5, 3, 3), 700, 2, (.75, .87, 1)); light('AREA', (-5, 4, 1), 420, 2, (1, .8, .62)); light('AREA', (3, -6, -1), 120, 3); W = H = 320
    else: loc, at, cam.lens = FILM[name](); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; W, H = 540, 960
    co.location = loc; co.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.render.resolution_x, sc.render.resolution_y = int(W * Q), int(H * Q); sc.render.image_settings.color_mode = 'RGBA' if icon else 'RGB'
    p = os.path.abspath(f'{OUT}/{name}'); sc.render.filepath = p + '.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image
    Image.open(p + '.png').save(p + '.webp', quality=84, method=6); os.remove(p + '.png')
os.makedirs(OUT, exist_ok=True)
for n in NAMES: render(n)
