# ÉCLATÉ E08 — Le détendeur de gaz DE SÉCURITÉ (propane, à bouton), en boucle (docs/recette-eclate.md ; docs/chaine-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; le moteur commun : kit/blender/sdb/eclate.py.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : −X = la bouteille, +X = le tuyau, Z = le haut (l'axe du disque), −Y = vers la caméra. 1 unité = 1 cm.
# Le film : au jardin, le tuyau du barbecue vient de s'arracher, le gaz jaillit · le disque s'ouvre · la coupe, tuyau en place :
# 6 bars retenus · le tuyau part, la membrane tombe, le clapet ferme : plus de gaz · le bouton · on rebranche, on réarme · la boucle.
import bpy, sys, math, os, random
from mathutils import Vector, Matrix, noise as mnoise

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A
from sdb import eclate as ENG
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, ease_io, ease_out, smooth

ENG.BASE["laiton_alu"] = dict(color=(0.60, 0.61, 0.62), rough=0.36, metal=0.85, noise=0.04)   # « laiton… »: hatched in the cut
ENG.BASE["bouton"] = dict(color=(0.015, 0.40, 0.17), rough=0.34, coat=0.4)
ENG.BASE["clapet"] = dict(color=(0.72, 0.70, 0.65), rough=0.4)
ENG.BASE["membrane"] = dict(color=(0.115, 0.125, 0.155), rough=0.5)

E = Eclate(sys.argv)
O, T, F, FPS, N, D, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.D, E.k, E.kvec, E.ev
CUTF, UNCUTF = F(T["cut"]), F(T["uncut"])
RND = random.Random(8)

# ───────── the instants (s) ─────────
IN0, IN1, OUT0, OUT1 = 1.0, 1.55, 19.95, 20.6      # the garden goes, comes back
TEAR, DROP0, SHUT = 8.75, 9.45, 11.3               # the hose goes; the membrane falls; the valve is on its seat
PLUG0, PLUG1, PR0, PR1, PR2 = 16.0, 16.7, 16.98, 17.16, 17.75   # the hose is back FIRST; then the button, pressed and let go
LIFT0, LIFT1 = 17.2, 17.75
TEAR2 = 21.2                                        # the accident again: the loop
FALL = 0.5                                          # cm

# ───────── the organs ─────────
E.organs({"membrane": "membrane coupelle ressort_tarage tige", "clapet": "clapet joint_clapet siege", "bouton": "bouton", "raccords": "ecrou tetine"})
E.materials(
    windows=[(T["membrane"][0], T["membrane"][1], {"membrane"}), (T["clapet"][0], T["clapet"][1], {"clapet"}), (T["bouton"][0], T["bouton"][1], {"bouton"})],
    hatch={"dos_corps": 1, "dos_capot": -1, "dos_siege": -1, "dos_ecrou": -1, "dos_tetine": 1},
    gains=(0.35, 0.72),
)


def recolor(nt, old, new):
    for nd in nt.nodes:
        for i in nd.inputs:
            if i.type == "RGBA" and all(abs(a - b) < 0.004 for a, b in zip(i.default_value[:3], old)): i.default_value = (*new, 1)


CRAIE = (0.42, 0.405, 0.37)
for n in ("corps", "capot"):
    for sl in O["dos_" + n].material_slots:
        recolor(sl.material.node_tree, (0.36, 0.25, 0.11), CRAIE); recolor(sl.material.node_tree, tuple(c * 0.42 for c in (0.36, 0.25, 0.11)), tuple(c * 0.5 for c in CRAIE))
    for p_ in ("", "dos_", "av_"):
        for sl in O[p_ + n].material_slots:
            for nd in sl.material.node_tree.nodes:
                if nd.type == "MATH" and nd.operation == "MULTIPLY_ADD" and abs(nd.inputs[1].default_value - 0.16) < 1e-4:
                    nd.inputs[1].default_value = 0.05; nd.inputs[2].default_value = -0.025


def outsock(nt): return next(x for x in nt.nodes if x.type == "OUTPUT_MATERIAL").inputs[0]


def val(nt, name, keys, interp="LINEAR"):
    nd = M.node(nt, "ShaderNodeValue", (-1800, -900)); nd.label = name
    for f, v in keys: k(nt, nd.outputs[0].path_from_id() + ".default_value", 0, f, v, interp)
    return nd.outputs[0]


def over(nt, other, fac, first=False):
    """Mix what the material shows with another shader (fac 1 = the other)."""
    o_ = outsock(nt); src = o_.links[0].from_socket
    mx = M.node(nt, "ShaderNodeMixShader", (1500, 0)); nt.links.new(fac, mx.inputs[0]); nt.links.new(src, mx.inputs[1]); nt.links.new(other, mx.inputs[2]); nt.links.new(mx.outputs[0], o_)


def clear(nt): return M.node(nt, "ShaderNodeBsdfTransparent", (1300, 300)).outputs[0]


def glow(nt, col, s):
    e = M.node(nt, "ShaderNodeEmission", (1300, 500)); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s; return e.outputs[0]


# the valve lights up green when it lands on its seat: shut = saved
for n in ("clapet", "joint_clapet"):
    for sl in O[n].material_slots:
        nt = sl.material.node_tree
        over(nt, glow(nt, (0.10, 0.95, 0.42), 1.25), val(nt, "ferme", [(0, 0.0), (F(SHUT) - 2, 0.0), (F(SHUT) + 2, 0.95), (F(SHUT) + 14, 0.72), (F(LIFT0), 0.72), (F(LIFT1), 0.0), (N, 0.0)]))

# ───────── pivots ─────────
E.origin("ressort_tarage", (0, 0, 2.74))            # its top, against the cap: it lengthens downward
L0 = E.rest()

# ───────── 1 · the opening: the crimped cap lifts straight, in one piece ─────────
EXP = {"bouton": ((0, 0, 6.5), 0), "capot": ((0, 0, 4.9), 1), "ressort_tarage": ((0, 0, 4.05), 2), "coupelle": ((0, 0, 3.0), 3), "membrane": ((0, 0, 2.3), 4),
       "clapet": ((0, 0, 1.45), 5), "joint_clapet": ((0, 0, 1.45), 5), "tige": ((0, 0, 1.45), 5), "tetine": ((2.0, 0, 0), 2), "ecrou": ((-1.7, 0, 0), 2)}
E.explode(EXP, {}, (1, 1, 1), t_open=1.5, step=0.075, t_back=3.55, step_back=0.055, breath=0.045)
E.spring_out("ressort_tarage", 2, 0.16)
E.spring_events(("ressort_tarage",))

# ───────── 2 · the cut ─────────
E.cut(slide_cm=(0.3, -8.0, 1.2))
for n in E.SHELLS: E.khide(O["av_" + n], CUTF + 16, True); E.khide(O["av_" + n], UNCUTF, False)

# ───────── 3 · the mechanism ─────────
ev("tuyau_part", TEAR, note="le tuyau s'arrache de la tétine : le gaz se rue dehors")
ev("membrane_tombe", DROP0, fin=SHUT - 0.15, note="plus de pression dessous : le ressort pousse la membrane vers le bas")
ev("clapet_se_ferme", SHUT - 0.15, fin=SHUT, note="le clapet se plaque sur son siège : contact à la fin")
ev("tuyau_tombe", SHUT + 0.05, fin=SHUT + 0.75, note="plus de gaz : le tuyau retombe")
ev("tuyau_remis", PLUG0, fin=PLUG1, note="le tuyau est remis sur la tétine, d'abord")
ev("bouton_enfonce", PR0, fin=PR1, note="puis on réarme au bouton")
ev("clapet_s_ouvre", LIFT0, fin=LIFT1, note="la pression revient sous la membrane, elle remonte, le clapet s'ouvre")


def fall(t):
    if t < DROP0 or t > LIFT1: return 0.018 * math.sin(t * 9.0) * smooth((t - 4.9) / 0.4) * (1 - smooth((t - 19.0) / 0.3)) if (t < DROP0 or t > LIFT1 + 0.1) else 0.0
    if t < SHUT - 0.15: return FALL * 0.80 * smooth((t - DROP0) / (SHUT - 0.15 - DROP0))
    if t < SHUT: return FALL * (0.80 + 0.20 * ((t - SHUT + 0.15) / 0.15) ** 2)
    return FALL * (1 - smooth((t - LIFT0) / (LIFT1 - LIFT0)))


def weight(r): return 1.0 if r < 1.85 else 1 - smooth((r - 1.85) / 1.4)


for n in ("membrane", "dos_membrane", "av_membrane"):
    o = O[n]; o.shape_key_add(name="Basis"); sk = o.shape_key_add(name="chute")
    mi = o.matrix_world.inverted() @ Vector((0, 0, 0)); dz = (o.matrix_world.inverted() @ Vector((0, 0, -FALL * CM))) - mi
    for v, p in zip(o.data.vertices, sk.data):
        w = o.matrix_world @ v.co; p.co = v.co + dz * weight(math.hypot(w.x, w.y) / CM)
SPL = 0.95
for f in range(CUTF, N + 1):
    x = fall(f / FPS)
    for n in ("tige", "clapet", "joint_clapet", "coupelle", "dos_coupelle"): k(O[n], "location", 2, f, L0[n].z - x * CM)
    k(O["ressort_tarage"], "scale", 2, f, (1 + x / SPL) * CM)
    for n in ("membrane", "dos_membrane"): k(O[n].data.shape_keys, 'key_blocks["chute"].value', 0, f, x / FALL)
    t = f / FPS; k(O["bouton"], "location", 2, f, L0["bouton"].z - 0.42 * CM * smooth((t - PR0) / (PR1 - PR0)) * (1 - smooth((t - PR2) / 0.25)))

# the gas: beads. Before the valve: orange, packed. After it: green, scattered; the hose gone, everything runs out, orange
ZL = -0.95


def bead_mat(name, col, s):
    m, nt, bs = M.new(name); nt.links.new(glow(nt, col, s), outsock(nt)); return m


ORANGE, VERT = (1.0, 0.20, 0.03), (0.16, 1.0, 0.48)
m_up = bead_mat("gaz_amont", ORANGE, 2.0)
m_dn, ntd, _ = M.new("gaz_aval")
_mx = M.node(ntd, "ShaderNodeMixShader", (900, 0)); ntd.links.new(val(ntd, "danger", [(0, 0.0), (F(TEAR), 0.0), (F(TEAR) + 5, 1.0), (F(13), 1.0), (F(13) + 1, 0.0), (N, 0.0)]), _mx.inputs[0])
ntd.links.new(glow(ntd, VERT, 1.6), _mx.inputs[1]); ntd.links.new(glow(ntd, ORANGE, 2.2), _mx.inputs[2]); ntd.links.new(_mx.outputs[0], outsock(ntd))


def ball(name, r, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r); o = bpy.context.object; o.name = name; me = o.data; me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    bpy.data.objects.remove(o); return me


def path_at(P, s):
    for (a, b) in zip(P, P[1:]):
        L = (b - a).length
        if s <= L: return a.lerp(b, s / L)
        s -= L
    return P[-1]


def plen(P): return sum((b - a).length for a, b in zip(P, P[1:]))


def cum(speed):
    q, out = 0.0, []
    for f in range(N + 1): out.append(q); q += speed(f / FPS) / FPS
    return out


def bead(me, name, posf, scalef, f0, f1):
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.visible_shadow = False
    E.khide(o, 0, True); E.khide(o, f0, False); E.khide(o, f1, True)
    for f in range(f0 - 1, f1 + 2):
        t = f / FPS; p = posf(t, f)
        for c in range(3): k(o, "location", c, f, p[c] * CM, "LINEAR")
        s = scalef(t, f) * CM
        for c in range(3): k(o, "scale", c, f, s, "LINEAR")


GONE = UNCUTF + 16
show = lambda t: smooth((t - T["cut"] - 0.05) / 0.35) * (1 - smooth((t - T["uncut"] - 0.2) / 0.3))
flux = lambda t: 0.0 if SHUT - 0.1 < t < LIFT0 + 0.1 else (7.0 if TEAR < t < SHUT else 1.0)       # × the resting flow
qu = cum(lambda t: 0.55 * flux(t) ** 0.6 if flux(t) else 0.0); qd = cum(lambda t: 3.0 * flux(t))
b_up, b_dn = ball("bille_amont", 0.092, m_up), ball("bille_aval", 0.085, m_dn)
UP = 210; Lup = 6.0
for i in range(UP):                                  # upstream: packed in the bore and the well under the seat
    a, r = RND.uniform(0, 6.28), 0.25 * math.sqrt(RND.random()); s0 = Lup * i / UP; ph = RND.uniform(0, 6.28)
    well = i % 4 == 0
    if well:
        base = Vector((RND.uniform(-0.5, 0.5), RND.uniform(-0.18, 0.3), RND.uniform(-1.32, -0.64)))
        def posf(t, f, b=base, ph=ph): return b + Vector((math.sin(t * 7 + ph), math.cos(t * 6 + ph), math.sin(t * 8 + 2 * ph))) * 0.035
        bead(b_up, f"amont{i}", posf, lambda t, f: show(t) * smooth((t - 5.78) / 0.15), CUTF, GONE)
    else:
        def posf(t, f, a=a, r=r, s0=s0, ph=ph):
            s = (s0 + qu[min(f, N)]) % Lup
            return Vector((-6.0 + s, math.cos(a) * r, ZL + math.sin(a) * r)) + Vector((0, math.sin(t * 9 + ph), math.cos(t * 8 + ph))) * 0.025
        def scf(t, f, s0=s0):
            s = (s0 + qu[min(f, N)]) % Lup
            return show(t) * min(1, s / 0.3, (Lup - s) / 0.3) * smooth((t - 4.85 - 0.95 * s / Lup) / 0.12)
        bead(b_up, f"amont{i}", posf, scf, CUTF, GONE)
DN, REST = 150, 34                                   # downstream: a few at rest, a rush when the hose is gone
for i in range(DN):
    sd = 1 if RND.random() < 0.62 else -1
    y = RND.uniform(-0.12, 0.5); xt = 0.215 * (1 if RND.random() < 0.5 else -1); rm = RND.uniform(0.9, 2.6); zm = RND.uniform(-0.1, 0.95)
    P = [Vector((xt, 0.05, -0.75)), Vector((xt, 0.05, 0.12)), Vector((sd * 0.85, y * 0.6, 0.25)), Vector((sd * rm, y, zm))]
    if sd < 0: P.append(Vector((RND.uniform(-0.4, 0.8), 1.5 + y, RND.uniform(0.0, 0.7))))
    P += [Vector((2.1 + RND.uniform(-0.3, 0.3), y * 0.5, -0.2)), Vector((2.15, y * 0.3, ZL + RND.uniform(-0.15, 0.2))), Vector((6.7, y * 0.3, ZL + RND.uniform(-0.2, 0.2)))]
    L = plen(P); s0 = RND.random(); rest = i < REST
    def posf(t, f, P=P, L=L, s0=s0): return path_at(P, ((s0 + qd[min(f, N)] / 11.0) % 1.0) * L)
    def scf(t, f, s0=s0, rest=rest):
        s = (s0 + qd[min(f, N)] / 11.0) % 1.0; g = show(t) * min(1, s / 0.05, (1 - s) / 0.03) * smooth((t - 5.95 - 0.7 * s) / 0.15)
        if t > SHUT + 0.05: g *= smooth((t - LIFT0 - 0.15 - s * 0.6) / 0.2) if rest else 0.0      # the chamber is empty until the button
        elif t > SHUT - 0.45: g *= 1 - smooth((t - SHUT + 0.45) / 0.5)
        elif t > DROP0: g *= 1.0 if i % 2 else 0.8
        if not rest: g *= smooth((t - TEAR) / 0.12) * (1 if t < 14 else 0)
        return max(0.0, g)
    bead(b_dn, f"aval{i}", posf, scf, CUTF, GONE)

# ───────── 4 · the hose: a curve whose every pose is computed (plugged, torn off, whipping, hanging, back on) ─────────
PLUGGED = [(4.85, 0, ZL), (7.6, 0, ZL), (11.5, 0.6, -2.0), (16, 4, -12), (22, 14, -30), (32, 36, -48), (62, 70, -52), (96, 104, 6)]
TORN = [(10.8, -1.6, 4.4), (13.2, -1.3, 6.6), (17.2, -0.5, 7.0), (20.5, 3, -3), (22, 12, -26), (32, 36, -48), (62, 70, -52), (96, 104, 6)]
TORN_S = [(8.7, -1.6, 3.6), (10.4, -1.3, 5.8), (13.6, -0.5, 6.0), (17.0, 3, -3), (21, 12, -26), (32, 36, -48), (62, 70, -52), (96, 104, 6)]   # in the studio: nearer, to stay in the frame
HANG = [(8.2, -1.6, -7.4), (8.4, -1.5, -4.6), (10.8, -1.0, -3.0), (14.5, 2.0, -7.5), (21, 13, -30), (32, 36, -48), (62, 70, -52), (96, 104, 6)]
lerp = lambda A_, B_, x: [Vector(a).lerp(Vector(b), x) for a, b in zip(A_, B_)]


def whip(tau, amp=1.0, torn=TORN):
    """Torn off at tau = 0: it jumps, then lashes, a wave running down to where it is held."""
    P = lerp(PLUGGED, torn, ease_out(tau / 0.32) if tau > 0 else 0.0)
    g = amp * smooth(tau / 0.2)
    for i in range(5):
        w = (1 - i / 5.0) ** 0.8; p = 2 * math.pi * 2.0 * tau - i * 0.85
        P[i] = P[i] + Vector((1.5 * math.sin(p + 0.6), 1.6 * math.cos(p * 0.8), 3.0 * math.sin(p))) * (g * w)
    return P


def hose_at(t):
    if t > TEAR2 - 0.001: return whip(t - TEAR2)
    if t < 3.0: return whip(t + D - TEAR2)
    if t < TEAR: return lerp(PLUGGED, PLUGGED, 0)
    if t < SHUT: return whip(t - TEAR, 0.55, TORN_S)
    if t < PLUG0:
        u = t - SHUT; x = min(1.0, (u / 0.45) ** 2) if u < 0.45 else 1.0; b = 1.4 * math.exp(-3.2 * max(0, u - 0.45)) * math.sin(11 * max(0, u - 0.45))
        P = lerp(whip(SHUT - TEAR, 0.55, TORN_S), HANG, x); return [p + Vector((0, 0, b * (1 - i / 5.0))) if i < 5 else p for i, p in enumerate(P)]
    x = ease_io((t - PLUG0) / (PLUG1 - PLUG0)); a = [(p[0] + 2.8, p[1], p[2]) if i < 3 else p for i, p in enumerate(PLUGGED)]
    P = lerp(HANG, a, min(1, x / 0.75)); return lerp(P, PLUGGED, max(0.0, (x - 0.75) / 0.25))


cu = bpy.data.curves.new("tuyau", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.98; cu.bevel_resolution = 10; cu.resolution_u = 24; cu.use_fill_caps = False
sp = cu.splines.new("NURBS"); sp.points.add(7)
for p, c in zip(sp.points, PLUGGED): p.co = (*c, 1)
sp.order_u = 4; sp.use_endpoint_u = True
hose = bpy.data.objects.new("tuyau", cu); E.sc.collection.objects.link(hose); hose.scale = (CM,) * 3
mh = M.paint("tuyau", (0.032, 0.034, 0.040), rough=0.42); cu.materials.append(mh); nth = mh.node_tree
# the torn mouth: a pale ring and the steel clamp, riding the end
def lathe(name, prof, mat, segs=96, cen=(0, 0, 0), arc=None, place=True):
    a0, a1 = (0, 2 * math.pi) if arc is None else (math.radians(arc[0]), math.radians(arc[1])); full = arc is None; n = segs if full else segs + 1
    vs = [(r * math.cos(a0 + (a1 - a0) * j / segs), r * math.sin(a0 + (a1 - a0) * j / segs), z) for r, z in prof for j in range(n)]
    fc = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(segs)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fc); me.update(); o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.location = Vector(cen) * CM
    for p in me.polygons: p.use_smooth = True
    o.data.materials.append(mat); m_ = o.modifiers.new("e", "EDGE_SPLIT"); m_.split_angle = math.radians(40)
    if place: E.PLACE.append(o)
    return o


m_bout = M.paint("bout", (0.42, 0.40, 0.36), rough=0.7); m_col = M.paint("collier", (0.62, 0.64, 0.66), rough=0.28, metal=1.0); m_trou = M.paint("trou", (0.004, 0.004, 0.004), rough=0.9)
bout = lathe("bout", [(0.60, 0.9), (0.60, -0.03), (0.99, -0.03), (0.99, 0.05)], m_bout, place=False)
trou = lathe("trou_tuyau", [(0.0, 0.95), (0.60, 0.95), (0.60, 0.3)], m_trou, place=False)
collier = lathe("collier", [(1.0, 0.75), (1.09, 0.75), (1.09, 1.55), (1.0, 1.55)], m_col, place=False)
for f in range(N + 1):
    P = hose_at(f / FPS)
    for i, p in enumerate(P):
        for c in range(3): k(cu, f"splines[0].points[{i}].co", c, f, p[c], "LINEAR")
    d = (P[1] - P[0]).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
    for o in (bout, trou, collier):
        o.rotation_mode = "QUATERNION"; kvec(o, "location", f, P[0] * CM)
        for i in range(4): k(o, "rotation_quaternion", i, f, q[i])
HVIS = [(0, 0.0), (F(IN0) + 4, 0.0), (F(IN1), 1.0), (F(4.2), 1.0), (F(4.6), 0.0), (N, 0.0)]
for m in (mh, m_bout, m_col, m_trou): over(m.node_tree, clear(m.node_tree), val(m.node_tree, "absent", HVIS))
for o in (hose, bout, trou, collier): E.khide(o, 0, False); E.khide(o, F(IN1), True); E.khide(o, F(4.2), False)

# ───────── 5 · the jet: gas out of the bare nozzle (orange: a drawing's mark, not its colour) ─────────
SEAM = lambda t: t if t < 12.5 else t - D            # the clock runs through the loop's seam


def jet(name, half, length, seed, gain, dens, r0=0.24):
    ns, na = 40, 49; tip = Vector((6.55, 0, ZL)); vs, S_, A_ = [], [], []
    for i in range(ns + 1):
        s_ = length * (i / ns) ** 1.25; r = r0 + math.tan(half) * s_
        for j in range(na):
            a = 2 * math.pi * j / (na - 1); vs.append(tip + Vector((s_, math.cos(a) * r, math.sin(a) * r + 0.0022 * s_ * s_))); S_.append(s_); A_.append(j / (na - 1))
    fc = [(i * na + j, i * na + j + 1, (i + 1) * na + j + 1, (i + 1) * na + j) for i in range(ns) for j in range(na - 1)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fc); me.update(); o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3
    for n_, d_ in (("s", S_), ("a", A_)): me.attributes.new(n_, "FLOAT", "POINT").data.foreach_set("value", d_)
    m, nt, bs = M.new("gaz_" + name); me.materials.append(m); o.visible_shadow = False; o.visible_diffuse = False
    at = M.node(nt, "ShaderNodeAttribute"); at.attribute_name = "s"; aa = M.node(nt, "ShaderNodeAttribute"); aa.attribute_name = "a"; s_, a_ = at.outputs["Fac"], aa.outputs["Fac"]
    run = val(nt, "course", [(f, 85.0 * SEAM(f / FPS)) for f in (0, F(12.5) - 1, F(12.5), N)])
    front = val(nt, "front", [(0, 999.0), (F(IN1), 999.0), (F(IN1) + 1, 0.0), (F(TEAR), 0.0), (F(TEAR) + 9, length * 1.1), (F(12), length * 1.1), (F(12) + 1, 0.0), (F(TEAR2), 0.0), (F(TEAR2) + 9, length * 1.1), (N, 999.0)])
    tail = val(nt, "queue", [(0, -1.0), (F(SHUT) - 5, -1.0), (F(SHUT) + 4, length * 1.1), (F(12), length * 1.1), (F(12) + 1, -1.0), (N, -1.0)])
    def streak(ka, ks, sd, lo, hi):
        c = M.node(nt, "ShaderNodeCombineXYZ"); nt.links.new(M.math(nt, "MULTIPLY", a_, ka), c.inputs[0]); nt.links.new(M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", s_, run), ks), c.inputs[1]); c.inputs[2].default_value = sd
        n_ = M.node(nt, "ShaderNodeTexNoise", Scale=1.0, Detail=2.0); nt.links.new(c.outputs[0], n_.inputs["Vector"])
        mr = M.node(nt, "ShaderNodeMapRange"); mr.inputs["From Min"].default_value = lo; mr.inputs["From Max"].default_value = hi; nt.links.new(n_.outputs["Fac"], mr.inputs["Value"]); return mr.outputs["Result"]
    st = M.math(nt, "MAXIMUM", streak(26, 0.10, seed, 0.56 - dens, 0.66 - dens), M.math(nt, "MULTIPLY", streak(9, 0.22, seed + 5, 0.52, 0.72), 0.55))
    x_ = M.math(nt, "MULTIPLY", s_, 1 / length); fade = M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, x_, clamp=True), 0.45)
    gate = M.math(nt, "MULTIPLY", M.math(nt, "LESS_THAN", s_, front), M.math(nt, "GREATER_THAN", s_, tail))
    vis = val(nt, "vis", [(0, 1.0), (F(IN0) + 4, 1.0), (F(IN1), 0.0), (F(IN1) + 6, 0.0), (F(IN1) + 7, 1.0), (N, 1.0)])
    root = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", 1.0, M.math(nt, "MULTIPLY", s_, 1 / 5.0), clamp=True), 0.8)
    al = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "MAXIMUM", M.math(nt, "MULTIPLY", st, fade), root), M.math(nt, "MULTIPLY", gate, vis)), 1.0, clamp=True)
    em = M.node(nt, "ShaderNodeEmission"); nt.links.new(M.mix(nt, (1.0, 0.13, 0.01, 1), (1.0, 0.36, 0.06, 1), st), em.inputs[0]); em.inputs[1].default_value = gain
    mx = M.node(nt, "ShaderNodeMixShader"); nt.links.new(al, mx.inputs[0]); nt.links.new(clear(nt), mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outsock(nt))
    for f, v in ((0, False), (F(IN1), True), (F(TEAR), False), (F(SHUT) + 5, True), (F(TEAR2), False)): E.khide(o, f, v)


for i, (h_, ln, g_, dn) in enumerate(((1.6, 60, 2.3, 0.16), (4.5, 56, 2.0, 0.08), (8, 48, 1.8, 0.05), (12, 40, 1.6, 0.02), (17, 30, 1.4, 0.0))): jet(f"jet{i}", math.radians(h_), ln, 3.7 * i, g_, dn)
ev("jet", 0.0, fin=1.4, note="à l'image 0, le gaz jaillit déjà de la tétine nue")
ev("tuyau_s_arrache", TEAR2, note="dans le jardin, le tuyau s'arrache de nouveau : la boucle")

# ───────── 6 · the light ─────────
E.studio((0, 0, 0.6), key=30.0, rim=46.0, under=4.0)
E.place_window(IN0, IN1, OUT0, OUT1)
ev("lieu_s_efface", IN0, fin=IN1, note="le jardin passe en transparent, le soleil s'éteint"); ev("lieu_revient", OUT0, fin=OUT1)
for n, lo in (("cle", 0.10), ("contre", 0.15), ("douche", 0.4)):
    L = bpy.data.objects[n].data; e = L.energy
    for f, v in ((0, e * lo), (F(IN0), e * lo), (F(IN1), e), (F(OUT0), e), (F(OUT1), e * lo)): k(L, "energy", 0, f, v)
_bg = next(n for n in E.sc.world.node_tree.nodes if n.type == "BACKGROUND" and n.inputs["Color"].is_linked); _p = _bg.inputs["Strength"].path_from_id() + ".default_value"
for f, v in ((0, 0.42), (F(IN0), 0.42), (F(IN1), 0.24), (F(OUT0), 0.24), (F(OUT1), 0.42)): k(E.sc.world.node_tree, _p, 0, f, v)

# a small lamp under the cap: the membrane is dark, the cap's vault behind it must not be
for i, (x_, y_) in enumerate(((-2.2, 1.2), (2.2, 1.2))):
    L = bpy.data.lights.new(f"voute{i}", "POINT"); L.shadow_soft_size = 0.006; L.color = (1.0, 0.95, 0.88); o = bpy.data.objects.new(f"voute{i}", L); E.sc.collection.objects.link(o); o.location = Vector((x_, y_, 2.15)) * CM
    for f, v in ((0, 0.0), (CUTF, 0.0), (CUTF + 6, 0.05), (UNCUTF, 0.05), (UNCUTF + 6, 0.0)): k(L, "energy", 0, f, v)

# ───────── 7 · the place: a garden at noon; the bottle under the disc, the barbecue lit behind ─────────
GR = -61.0; BX = -9.0                                       # the ground; the bottle's axis
EYE = Vector((-12, -24, 4))


def meshed(name, vs, fc, mat, sm=False):
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fc); me.update(); o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; me.materials.append(mat); E.PLACE.append(o)
    if sm:
        for p in me.polygons: p.use_smooth = True
    return o


def leafy(name, c0, c1, scale, rough=0.6):
    m = M.paint(name, c0, rough=rough); nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    g = M.node(nt, "ShaderNodeNewGeometry"); nz = M.node(nt, "ShaderNodeTexNoise", Scale=scale, Detail=5.0); nt.links.new(g.outputs["Position"], nz.inputs["Vector"])
    f_ = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", nz.outputs["Fac"], 0.34), 3.2, clamp=True); nt.links.new(M.mix(nt, (*c0, 1), (*c1, 1), f_), bs.inputs["Base Color"]); return E.place_fade(m)


pelouse = leafy("P_pelouse", (0.045, 0.13, 0.012), (0.16, 0.30, 0.03), 9.0); brin = leafy("P_brin", (0.06, 0.18, 0.015), (0.22, 0.40, 0.05), 6.0)
haie = leafy("P_haie", (0.012, 0.055, 0.010), (0.07, 0.19, 0.025), 14.0); arbre = leafy("P_arbre", (0.02, 0.075, 0.012), (0.11, 0.24, 0.03), 5.0)
meshed("sol", [(-900, -200, GR), (1200, -200, GR), (1200, 1200, GR), (-900, 1200, GR)], [(0, 1, 2, 3)], pelouse)
vs, fc = [], []
for i in range(52000):                                       # the grass, blade by blade, thinner as it goes back
    y = -20 + 420 * RND.random() ** 1.5; x = RND.uniform(-160, 330); a = RND.uniform(0, 3.14); h = RND.uniform(3, 7); w = 0.35 + y * 0.0016; dx, dy = RND.uniform(-2, 2), RND.uniform(-2, 2); j = len(vs)
    vs += [(x - w * math.cos(a), y - w * math.sin(a), GR), (x + w * math.cos(a), y + w * math.sin(a), GR), (x + dx, y + dy, GR + h)]; fc.append((j, j + 1, j + 2))
meshed("herbe", vs, fc, brin)


def leaves(name, n, pick, size, mat):
    vs, fc = [], []
    for i in range(n):
        p, nrm = pick(); u = Vector((RND.gauss(0, 1), RND.gauss(0, 1), RND.gauss(0, 1))).cross(nrm + Vector((RND.gauss(0, .5), RND.gauss(0, .5), RND.gauss(0, .5)))).normalized(); v = u.cross(nrm).normalized(); s = size * RND.uniform(0.6, 1.3); j = len(vs)
        vs += [p - u * s, p + v * s * 0.5, p + u * s, p - v * s * 0.5]; fc.append((j, j + 1, j + 2, j + 3))
    meshed(name, vs, fc, mat)


HY = 470.0
meshed("haie_fond", [(-500, HY + 14, GR), (1300, HY + 14, GR), (1300, HY + 14, GR + 185), (-500, HY + 14, GR + 185)], [(0, 1, 2, 3)], haie)
def hp():
    z = RND.uniform(0, 1); x = RND.uniform(-300, 1000); b = 12 * mnoise.noise(Vector((x * 0.02, z * 3, 0)))
    return Vector((x, HY + b + RND.uniform(0, 12), GR + z * (188 + 6 * math.sin(x * 0.05)))), Vector((0, -1, 0.35))
leaves("haie_feuilles", 30000, hp, 5.5, haie)
CROWN = [(130, 760, 250, 150), (250, 780, 330, 140), (640, 820, 260, 190), (800, 800, 330, 150), (-160, 800, 280, 170)]
def cp():
    c = RND.choice(CROWN); d = Vector((RND.gauss(0, 1), RND.gauss(0, 1), RND.gauss(0, 1))).normalized(); return Vector(c[:3]) + d * c[3] * RND.uniform(0.75, 1.03), d
leaves("arbres", 16000, cp, 16, arbre)
# the sky: a painted dome of light, pale at the horizon
m, nt, bs = M.new("P_ciel"); g = M.node(nt, "ShaderNodeNewGeometry"); z_ = M.node(nt, "ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], z_.inputs[0])
nz = M.node(nt, "ShaderNodeTexNoise", Scale=0.16, Detail=6.0, Roughness=0.58); mp = M.node(nt, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 1, 2.6); nt.links.new(g.outputs["Position"], mp.inputs[0]); nt.links.new(mp.outputs[0], nz.inputs["Vector"])
sky = M.mix(nt, (0.50, 0.74, 0.95, 1), (0.10, 0.33, 0.80, 1), M.math(nt, "MULTIPLY", z_.outputs["Z"], 1 / 11.0, clamp=True)); sky = M.mix(nt, sky, (0.95, 0.97, 1.0, 1), M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", nz.outputs["Fac"], 0.54), 5.0, clamp=True))
em = M.node(nt, "ShaderNodeEmission"); nt.links.new(sky, em.inputs[0]); em.inputs[1].default_value = 0.95; nt.links.new(em.outputs[0], outsock(nt))
over(nt, clear(nt), val(nt, "absent", [(0, 0.0), (F(IN0), 0.0), (F(IN1), 1.0), (F(OUT0), 1.0), (F(OUT1), 0.0), (N, 0.0)]))
o = meshed("ciel", [(-3000, 1900, -300), (5200, 1100, -300), (5200, 1100, 3400), (-3000, 1900, 3400)], [(0, 1, 2, 3)], m); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False

# the bottle: painted steel, its collar, its valve
peint = E.place_mat("P_bouteille", (0.012, 0.10, 0.27), 0.34, coat=0.5, noise=0.05); lait = E.place_mat("P_laiton", (0.72, 0.50, 0.22), 0.34, metal=1.0); volant = E.place_mat("P_volant", (0.022, 0.022, 0.025), 0.45)
lathe("bouteille", [(0, -7.2), (3.2, -7.3), (7, -8.2), (11, -10.6), (14, -14.6), (15.2, -19), (15.3, -22), (15.3, -56), (13.6, -60.6), (0, -60.8)], peint, cen=(BX, 0, 0), segs=128)
lathe("collerette", [(10.6, -10.5), (10.6, 6.0), (10.9, 6.5), (11.3, 6.3), (11.3, 5.6), (10.9, 5.4), (10.9, -10.5)], peint, cen=(BX, 0, 0), arc=(48, 200))
lathe("robinet", [(0, -7.5), (2.3, -7.5), (2.3, -5.6), (1.7, -5.2), (1.7, 1.5), (1.25, 1.8), (1.25, 2.4), (0.7, 2.5), (0.7, 3.4), (0, 3.4)], lait, cen=(BX, 0, 0))
o = lathe("sortie", [(0, 0), (1.05, 0), (1.05, 3.7), (0, 3.7)], lait, cen=(BX, 0, ZL)); o.rotation_euler = (0, math.radians(90), 0)
o = lathe("volant", [(0, 3.0), (2.9, 3.0), (3.2, 3.3), (3.2, 4.4), (2.9, 4.75), (1.6, 4.8), (1.4, 4.4), (0, 4.4)], volant, cen=(BX, 0, 0), segs=120)
for v in o.data.vertices:
    r = math.hypot(v.co.x, v.co.y)
    if r > 2.5: s_ = 1 + 0.06 * math.cos(8 * math.atan2(v.co.y, v.co.x)); v.co.x *= s_; v.co.y *= s_

# the barbecue: its lid open, its grill, its flames
QX, QY, QA = 112.0, 150.0, math.radians(-34); QZ = GR + 78                 # turned toward the camera
noirm = E.place_mat("P_fonte", (0.028, 0.028, 0.030), 0.42); suie = E.place_mat("P_suie", (0.010, 0.009, 0.008), 0.95); inox = E.place_mat("P_inox", (0.62, 0.63, 0.64), 0.32, metal=1.0); email = E.place_mat("P_email", (0.30, 0.012, 0.010), 0.25, coat=0.6); boisb = E.place_mat("P_boisb", (0.33, 0.17, 0.07), 0.6)


def loc(dx, dy, dz): return Vector((QX + dx * math.cos(QA) - dy * math.sin(QA), QY + dx * math.sin(QA) + dy * math.cos(QA), QZ + dz))


def boxq(name, mat, size, at, rx=0.0, bevel=0.6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc(*at) * CM); o = bpy.context.object; o.scale = Vector(size) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = (rx, 0, QA)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel * CM; b.segments = 4
    return E.place(o, mat, name, smooth=False)


boxq("cuve_b", noirm, (64, 40, 15), (0, 0, -8), bevel=2); boxq("facade", inox, (60, 1.6, 11), (0, -21, -9)); boxq("tablette", boisb, (26, 34, 2.4), (-47, 0, -3)); boxq("tablette2", boisb, (26, 34, 2.4), (47, 0, -3))
for i in range(3):
    o = lathe(f"bouton_b{i}", [(0, 0), (2.4, 0), (2.4, 2.6), (0, 2.8)], noirm, cen=loc(-17 + 17 * i, -22, -9)); o.rotation_euler = (math.radians(90), 0, QA)
boxq("chariot", noirm, (54, 34, 40), (0, 0, -48), bevel=1)
for dx in (-27, 27):
    for dy in (-15, 15): boxq(f"pied{dx}{dy}", noirm, (3, 3, 62), (dx, dy, -46), bevel=0.4)
boxq("fond_couv", suie, (64, 3, 34), (0, 27, 18), rx=math.radians(-20), bevel=1.2); boxq("couv", email, (66, 8, 36), (0, 32, 19), rx=math.radians(-20), bevel=3); boxq("couv_h", email, (66, 16, 5), (0, 31, 36), rx=math.radians(-20), bevel=2)
for i in range(17): boxq(f"grille{i}", inox, (0.9, 38, 0.9), (-29 + 3.6 * i, 0, 1.2), bevel=0)
viande = E.place_mat("P_saucisse", (0.20, 0.045, 0.02), 0.35, coat=0.4)
for i in range(5):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc(-20 + 9.5 * i, -9 + 2 * (i % 2), 3.6) * CM); o = bpy.context.object; o.scale = (1.9 * CM, 8 * CM, 1.9 * CM); o.rotation_euler = (0, 0, QA + 0.3 * (i % 3 - 1)); E.place(o, viande, f"saucisse{i}")


def flame(name, p, w, h, seed, gain):
    """A card that faces the lens, a tongue eaten by a rising noise (the E05's); its clock runs through the loop's seam."""
    m, nt, bs = M.new("feu_" + name); tc = M.node(nt, "ShaderNodeTexCoord"); P = M.node(nt, "ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["UV"], P.inputs[0])
    u = M.math(nt, "MULTIPLY_ADD", P.outputs["X"], 2.0, -1.0); v = P.outputs["Y"]; tt = val(nt, "temps", [(f, SEAM(f / FPS)) for f in (0, F(12.5) - 1, F(12.5), N)])
    def nzf(sx, sy, spd, det, sd):
        c = M.node(nt, "ShaderNodeCombineXYZ"); nt.links.new(M.math(nt, "MULTIPLY", u, sx), c.inputs[0]); nt.links.new(M.math(nt, "SUBTRACT", M.math(nt, "MULTIPLY", v, sy), M.math(nt, "MULTIPLY", tt, spd)), c.inputs[1]); c.inputs[2].default_value = sd
        n_ = M.node(nt, "ShaderNodeTexNoise", Scale=1.0, Detail=det, Roughness=0.55); nt.links.new(c.outputs[0], n_.inputs["Vector"]); return n_.outputs["Fac"]
    n1 = nzf(1.1, 1.7, 2.1, 1.0, seed); n2 = nzf(2.6, 2.7, 3.6, 3.0, seed + 9)
    ux = M.math(nt, "ADD", u, M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", n1, 0.5), M.math(nt, "MULTIPLY_ADD", v, 2.6, 0.1)))
    prof = M.math(nt, "MULTIPLY", M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, v, clamp=True), 0.75), M.math(nt, "MULTIPLY_ADD", M.math(nt, "MINIMUM", M.math(nt, "MULTIPLY", v, 4.0), 1.0), 0.32, 0.42))
    core = M.math(nt, "SUBTRACT", M.math(nt, "SUBTRACT", 1.0, M.math(nt, "DIVIDE", M.math(nt, "ABSOLUTE", ux), M.math(nt, "ADD", prof, 0.001))), M.math(nt, "MULTIPLY", n2, M.math(nt, "MULTIPLY_ADD", v, 1.25, 0.12)))
    body_ = M.math(nt, "MULTIPLY", core, 3.4, clamp=True); core = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", core, 1.45, clamp=True), M.math(nt, "MULTIPLY", v, 7.0, clamp=True))
    cr = M.node(nt, "ShaderNodeValToRGB"); el = cr.color_ramp.elements; el[0].position = 0.0; el[0].color = (0.75, 0.05, 0.0, 1); el[1].position = 1.0; el[1].color = (1.0, 0.74, 0.16, 1)
    e2 = el.new(0.40); e2.color = (1.0, 0.20, 0.004, 1); e3 = el.new(0.72); e3.color = (1.0, 0.46, 0.02, 1); nt.links.new(core, cr.inputs[0])
    vis = val(nt, "vis", [(0, 1.0), (F(IN0), 1.0), (F(IN1) - 2, 0.0), (F(OUT0), 0.0), (F(OUT1), 1.0), (N, 1.0)])
    al = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", body_, 1.15, clamp=True), M.math(nt, "MULTIPLY", v, 7.0, clamp=True)), vis)
    em = M.node(nt, "ShaderNodeEmission"); nt.links.new(cr.outputs[0], em.inputs[0]); nt.links.new(M.math(nt, "MULTIPLY_ADD", M.math(nt, "POWER", core, 1.6), gain * 3.6, gain * 0.9), em.inputs[1])
    mx = M.node(nt, "ShaderNodeMixShader"); nt.links.new(al, mx.inputs[0]); nt.links.new(clear(nt), mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outsock(nt))
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
    o = bpy.data.objects.new("feu_" + name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.location = p * CM; me.materials.append(m)
    d = EYE - p; o.rotation_euler = (0, 0, math.atan2(d.x, -d.y)); o.visible_shadow = False; o.visible_diffuse = False; E.PLACE.append(o)


for i, (dx, dy, w, h, gn) in enumerate(((-20, 2, 26, 34, 1.3), (-8, -4, 26, 42, 1.5), (4, 3, 28, 38, 1.3), (16, -3, 26, 46, 1.4), (24, 4, 20, 30, 1.2), (-2, -9, 20, 26, 1.7), (12, -10, 20, 28, 1.7))): flame(f"q{i}", loc(dx, dy, -1), w, h, 4.3 * i + 1.7, gn)
E.place_done()
L = E.place_light("soleil", "SUN", (0, 0, 5), None, 4.6, (1.0, 0.93, 0.80), 0.012); L.rotation_mode = "QUATERNION"; L.rotation_quaternion = Vector((0.50, 0.62, -0.72)).to_track_quat("-Z", "Y")
E.place_light("feu_l", "POINT", loc(0, -4, 22) * CM, None, 40.0, (1.0, 0.42, 0.12), 0.1)

# a mark on the membrane's section: the balloon ① lands on it, not on the spring in front, and falls with it
_me = bpy.data.meshes.new("rep"); _me.from_pydata([Vector((2.55, 0, 1.6)) + Vector(v) * 0.05 for v in ((-1, 0, -1), (1, 0, 1), (1, 0, -1))], [], [(0, 1, 2)])
rep = bpy.data.objects.new("rep", _me); E.sc.collection.objects.link(rep); rep.scale = (CM,) * 3; rep.hide_render = True; O["rep"] = rep
for f in range(CUTF, N + 1): k(rep, "location", 2, f, -fall(f / FPS) * weight(2.55) * CM)

# ───────── 8 · the camera ─────────
CANDS = {   # the first image: (centre, direction, frame height at the subject, subject on screen, lens mm) — a board of four (E08_CAND)
    "A": ((1.0, 0, 0.6), (-0.50, -0.85, 0.10), 30, (470, 800), 22),
    "B": ((1.5, 0, 0.6), (-0.30, -0.94, -0.06), 27, (450, 830), 18),
    "C": ((2.0, 0, 0.8), (-0.72, -0.66, 0.16), 26, (430, 800), 20),
    "D": ((1.0, 0, 0.6), (0.18, -0.95, 0.20), 30, (440, 820), 22),
    "E": ((0.6, 0, 0.6), (-0.62, -0.77, 0.12), 34, (500, 790), 20),
    "F": ((0.6, 0, 0.6), (-0.62, -0.78, -0.05), 32, (500, 800), 18),
    "G": ((1.4, 0, 0.6), (-0.72, -0.66, 0.16), 31, (500, 790), 20),
    "I": ((0.4, 0, 0.6), (-0.70, -0.69, 0.17), 35, (545, 800), 20),
    "J": ((0.4, 0, 0.6), (-0.62, -0.75, 0.25), 33.5, (470, 800), 20),
    "H": ((1.0, 0, 0.2), (-0.60, -0.70, 0.40), 33, (500, 780), 20),
}
C0 = CANDS[os.environ.get("E08_CAND", "J")]; LP = C0[4]
LENS_K = [(0.0, LP), (0.9, LP + 6), (1.9, 50.0), (19.9, 50.0), (20.8, LP + 6), (22.0, LP)]


def lens_at(t):
    for (ta, la), (tb, lb) in zip(LENS_K, LENS_K[1:]):
        if ta <= t <= tb: return la + (lb - la) * smooth((t - ta) / (tb - ta))
    return 50.0


def pose(t, c, d, hh, sp_):
    L_ = lens_at(t); s = 50.0 / L_
    return (t, c, d, hh * L_ / 50.0, (540 + (sp_[0] - 540) * s, 960 + (sp_[1] - 960) * s))


E.camera([
    pose(0.0, *C0[:4]),
    pose(1.0, (1.0, 0, 0.8), (-0.48, -0.86, 0.17), 29, (480, 800)),
    pose(1.9, (0.0, 0, 2.6), (-0.36, -0.91, 0.18), 27, (510, 780)),
    pose(2.8, (0.0, 0, 4.1), (-0.28, -0.93, 0.22), 27.5, (510, 745)),       # the stack
    pose(3.7, (0.0, 0, 3.9), (-0.20, -0.95, 0.24), 27, (510, 745)),
    pose(4.6, (-0.2, 0, 0.9), (-0.18, -0.95, 0.26), 21, (500, 780)),      # closed again, the front goes
    pose(5.6, (-1.2, 0, 0.3), (-0.20, -0.94, 0.27), 16.5, (520, 790)),    # six bars, held
    pose(7.4, (-0.3, 0, 0.4), (-0.14, -0.95, 0.27), 15.5, (510, 790)),
    pose(8.5, (2.4, 0, 1.0), (-0.10, -0.95, 0.26), 28, (490, 770)),      # the hose goes
    pose(9.15, (2.4, 0, 1.0), (-0.10, -0.95, 0.26), 27.5, (490, 770)),
    pose(10.1, (0.3, 0, 0.7), (-0.14, -0.95, 0.26), 15, (500, 780)),       # ① the membrane falls
    pose(11.2, (0.0, 0, 0.3), (-0.18, -0.94, 0.26), 13, (500, 780)),      # ② the valve lands
    pose(12.4, (2.2, 0, -0.8), (-0.16, -0.94, 0.24), 27.5, (495, 740)),
    pose(13.4, (2.2, 0, -0.6), (-0.17, -0.94, 0.24), 27, (495, 745)),     # no more gas: the hose hangs
    pose(14.5, (0.0, 0, 1.4), (-0.24, -0.93, 0.27), 17, (500, 790)),      # ③ the button
    pose(16.1, (2.0, 0, 0.3), (-0.18, -0.94, 0.26), 25, (490, 760)),
    pose(17.5, (0.2, 0, 0.8), (-0.18, -0.94, 0.26), 17, (500, 780)),      # armed again
    pose(19.2, (0.0, 0, 0.7), (-0.28, -0.92, 0.22), 18, (510, 780)),
    pose(20.6, (0.6, 0, 0.8), (-0.42, -0.89, 0.13), 26, (500, 800)),
    pose(22.0, *C0[:4]),
], drift=(4.0, 1.0))
for f in range(N + 1):
    t = f / FPS; k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.6), smooth((t - 20.2) / 1.4))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 9.0 + 5.0 * w, "LINEAR")


def flow_events():
    ev("gaz_arrive", 4.9, fin=5.85, note="le gaz de la bouteille arrive et bute sous le siège")
    ev("gaz_retenu", 5.95, fin=6.65, note="six bars avant le trou, un filet après")


E.finish(
    anchors={"membrane": ["rep"], "membrane_o": ["membrane"], "clapet": ["clapet"], "bouton": ["bouton"], "capot": ["capot"], "siege": ["dos_siege"]},
    motion={"tuyau_bout": bout}, on_events=flow_events,
)
