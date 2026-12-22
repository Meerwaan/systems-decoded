# ÉCLATÉ E90 (le pilote, ne sort pas) — le groupe de sécurité, seul, en boucle de 22 s (docs/recette-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, cotes du 079, en cm) ; Blender ne fait que la lumière, la
# caméra, les matières et l'animation. Le fond (halo) et les étiquettes sont posés après (scripts/eclate.mjs).
# Tout ce qui ne dépend pas de l'objet est dans le moteur commun : kit/blender/sdb/eclate.py (depuis le 18/12).
#   blender -b -P eclate.py -- <kit/blender> <dossier E90> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes (ceux de Sculta) : X = le sens de l'eau (réseau −x → +x), Z = le haut, −Y = vers la caméra. 1 unité Sculta = 1 cm.
import bpy, sys, math
from mathutils import Vector

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A
from sdb.eclate import Eclate, CM

E = Eclate(sys.argv)
O, T, F, FPS, N, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev

# ───────── the organs: who is named when ─────────
ORGAN = E.organs({
    "robinet": "rob_ecrou rob_corps siege_g siege_d bille tige joint_tige1 joint_tige2 presse papillon vis",
    "clapet": "clapet clapet_torique clapet_disque clapet_joint clapet_ressort",
    "soupape": "joint_plat chapeau axe joint disque tige_levee ressort_soupape manette",
    "evac": "embout collier",
    "corps": "corps",
})
E.materials(
    windows=[(T["robinet"][0], T["robinet"][1], {"robinet"}), (T["clapet"][0], T["clapet"][1], {"clapet"}),
             (T["soupape"][0], 17.2, {"soupape"}), (17.2, T["soupape"][1], {"soupape", "evac"})],
    hatch={"dos_corps": 1, "dos_rob_corps": -1, "dos_rob_ecrou": 1, "dos_presse": -1, "dos_embout": -1, "dos_chapeau": 1},
    override={"clapet_disque": "noir"},   # white on chalk: the disc goes black
)

# ───────── pivots ─────────
RX = -7.0
for n in ("bille", "dos_bille", "tige", "papillon", "vis", "presse"): E.origin(n, (RX, 0, 0))  # on the stem's axis (Y)
E.origin("clapet_ressort", (-1.4, 0, 0))          # the spring's far end, fixed: it shortens toward it
E.origin("ressort_soupape", (5, 0, 8.46))          # under the cap: the spring shortens upward
E.origin("rob_ecrou", (-11.0, 0, 0))               # on the pipe's axis (X): it unscrews about it
for n, z in (("chapeau", 8.0), ("embout", -4.0)): E.origin(n, (5, 0, z))  # on the soupape's axis (Z)
L0 = E.rest()

# ───────── 1 · the opening ─────────
# EXP: the offset along its mounting axis (cm, × SPREAD) and its rank d (0 = outside … 16 = the heart)
EXP = {"manette": ((0, 0, 16.8), 0), "axe": ((0, 0, 15.5), 1), "vis": ((-4.5, -6.0, 0), 1), "papillon": ((-4.5, -4.8, 0), 2),
       "chapeau": ((0, 0, 13.2), 3), "presse": ((-4.5, -3.7, 0), 4), "rob_ecrou": ((-9.6, 0, 0), 4), "embout": ((0, 0, -3.2), 5),
       "collier": ((0, 0, -5.6), 5), "joint_plat": ((0, 0, 12.5), 6), "joint_tige2": ((-4.5, -3.0, 0), 7), "joint_tige1": ((-4.5, -2.5, 0), 7),
       "tige": ((-4.5, -1.8, 0), 8), "siege_g": ((-10.0, 0, 0), 8), "ressort_soupape": ((0, 0, 4.4), 9), "bille": ((-9.1, 0, 0), 10),
       "tige_levee": ((0, 0, 4.2), 10), "siege_d": ((-8.4, 0, 0), 11), "rob_corps": ((-4.5, 0, 0), 12), "disque": ((0, 0, 2.8), 13),
       "joint": ((0, 0, 1.8), 13), "clapet_torique": ((-3.5, 0, 0), 14), "clapet": ((-2.0, 0, 0), 14), "clapet_ressort": ((-1.6, 0, 0), 15),
       "clapet_disque": ((-2.6, 0, 0), 15), "clapet_joint": ((-3.0, 0, 0), 16)}
SPREAD = Vector((0.7, 0.8, 0.8))   # x (the pipe) tighter: the vertical frame holds the soupape's stack, not a long line
# the threaded parts: (rotation channel, unscrew sign, unit axis outward, unscrew window s)
SPIN = {"vis": (1, -1, (0, -1, 0), (1.32, 1.96)), "chapeau": (2, 1, (0, 0, 1), (1.42, 2.2)), "rob_ecrou": (0, -1, (-1, 0, 0), (1.5, 2.22)),
        "embout": (2, -1, (0, 0, -1), (1.55, 2.26)), "presse": (1, -1, (0, -1, 0), (1.6, 2.2))}
def fly_start(n, d):
    if n in ("manette", "axe"): return 1.22 + 0.08 * d         # the lever lifts first, slowly: the cap is free to turn
    return SPIN[n][3][1] if n in SPIN else 2.1 + 0.045 * d     # a threaded part flies the instant its last thread lets go
def back_start(n, d):
    # the soupape's tall stack comes home first (it reaches the top of the frame), the lever last of all
    if n == "manette": return 5.0
    if n == "axe": return 4.94
    if EXP[n][0][2] != 0 and EXP[n][0][0] == 0: return 3.95 + 0.04 * (16 - d)
    return 4.2 + 0.04 * (16 - d)
def target(n, off):
    if ORGAN.get(n) == "clapet":  # a cartridge inside the body: in the exploded view it drops out under the axis, to be seen
        return Vector((off[0] * SPREAD.x - 1.0, -0.6, -3.4))
    return Vector((off[0] * SPREAD.x, off[1] * SPREAD.y, off[2] * SPREAD.z))
E.explode(EXP, SPIN, SPREAD, fly_start=fly_start, back_start=back_start, target=target,
          fly_dur=lambda n: 1.6 if n in ("manette", "axe") else 1.0)
E.spring_out("ressort_soupape", 2, 0.14)
E.spring_out("clapet_ressort", 0, 0.18)
E.spring_events(("ressort_soupape", "clapet_ressort"))

# ───────── 2 · the cut (eclate.json → coupe) ─────────
E.cut(slide_cm=(0.6, -9.0, 2.4))

# ───────── 3 · the robinet: a quarter turn shuts the water, a quarter turn back ─────────
SHUT_A, SHUT_B, OPEN_A, OPEN_B = F(7.9), F(8.35), F(8.75), F(9.15)
ev("robinet_ferme", SHUT_A / FPS, fin=SHUT_B / FPS, note="quart de tour de la poignée ; butée à la fin")
ev("robinet_ouvre", OPEN_A / FPS, fin=OPEN_B / FPS, note="quart de tour retour ; butée à la fin")
for n in ("bille", "dos_bille", "tige", "papillon", "vis"):
    for f, v in ((0, 0.0), (SHUT_A, 0.0), (SHUT_B, math.radians(90)), (OPEN_A, math.radians(90)), (OPEN_B, 0.0)):
        k(O[n], "rotation_euler", 1, f, v)

# ───────── 4 · the clapet: the flow pushes its disc open; water pushed back slams it shut ─────────
C_OPEN, C_SHUT = F(9.75), F(11.75)
ev("clapet_s_ouvre", C_OPEN / FPS, fin=(C_OPEN + 6) / FPS, note="le flux pousse le disque, qui frémit ensuite dans le courant")
ev("clapet_claque", (C_SHUT + 3) / FPS, debut=C_SHUT / FPS, note="l'eau qui revient plaque le disque sur son siège : contact")
for n in ("clapet_disque", "clapet_joint"):
    a0 = L0[n]; b0 = a0 + Vector((0.32, 0, 0)) * CM
    for f, v in ((0, a0), (C_OPEN, a0), (C_OPEN + 6, b0), (C_SHUT, b0), (C_SHUT + 3, a0)): kvec(O[n], "location", f, v)
for f, v in ((0, 1.0), (C_OPEN, 1.0), (C_OPEN + 6, 0.32), (C_SHUT, 0.32), (C_SHUT + 3, 1.0)):
    k(O["clapet_ressort"], "scale", 0, f, v * CM)
for f in range(C_OPEN + 7, C_SHUT - 1):
    w = 0.03 * math.sin(2 * math.pi * 6.5 * f / FPS) * min(1.0, (f - C_OPEN - 7) / 8) * min(1.0, (C_SHUT - 1 - f) / 4)
    for n in ("clapet_disque", "clapet_joint"): kvec(O[n], "location", f, L0[n] + Vector((0.32 + w, 0, 0)) * CM)
    k(O["clapet_ressort"], "scale", 0, f, (0.32 - w / 0.47) * CM)

# ───────── 5 · the soupape: the pressure climbs, the spring gives, the disc lifts, the water goes; it reseats ─────────
S_LIFT, S_SEAT = F(15.3), F(17.35)
ev("soupape_cede", S_LIFT / FPS, fin=(S_LIFT + 5) / FPS, note="le ressort cède, le disque se lève, il vibre pendant que l'eau passe")
ev("soupape_reposee", (S_SEAT + 6) / FPS, debut=S_SEAT / FPS, note="le disque se repose sur son siège : contact")
LIFT = 0.6  # cm (agrandi pour se voir : `sources`)
for n in ("disque", "joint", "tige_levee"):
    a0 = L0[n]; b0 = a0 + Vector((0, 0, LIFT)) * CM
    for f, v in ((0, a0), (S_LIFT, a0), (S_LIFT + 5, b0), (S_SEAT, b0), (S_SEAT + 6, a0)): kvec(O[n], "location", f, v)
spl = 8.46 - 2.19
for f, v in ((0, 1.0), (S_LIFT, 1.0), (S_LIFT + 5, (spl - LIFT) / spl), (S_SEAT, (spl - LIFT) / spl), (S_SEAT + 6, 1.0)):
    k(O["ressort_soupape"], "scale", 2, f, v * CM)
for f in range(S_LIFT + 6, S_SEAT - 1):
    w = 0.035 * math.sin(2 * math.pi * 9.0 * f / FPS) * min(1.0, (f - S_LIFT - 6) / 6) * min(1.0, (S_SEAT - 1 - f) / 4)
    for n in ("disque", "joint", "tige_levee"): kvec(O[n], "location", f, L0[n] + Vector((0, 0, LIFT + w)) * CM)
    k(O["ressort_soupape"], "scale", 2, f, (spl - LIFT - w) / spl * CM)

# ───────── 6 · the water ─────────
# the cold water: from the network, through the robinet's ball and the clapet, up the riser into the tank.
# It runs; the robinet shuts: it stops dead (and the water past it stays, still); it opens: it runs again.
_v = 6.0 / FPS
_x1 = 14.0 + _v * (SHUT_A + 3 - F(7.6)); _x2 = _x1 + _v * (SHUT_B - SHUT_A - 3) * 0.45
_x3 = _x2 + _v * (OPEN_B - OPEN_A) * 0.5
E.flow_tube("eau_froide", [(-12.5, 0, 0), (0, 0, 0), (0, 0, 7.6)], 0.42, fade_in=1.4,
            fill_keys=[(0, 0.0), (F(6.45), 0.0), (F(7.6), 22.0), (F(19.6), 22.0), (F(20.1), 0.0)],
            on_keys=[(0, 1.0), (F(11.45), 1.0), (F(11.6), 0.0), (F(13.0), 0.0), (F(13.3), 1.0), (F(18.9), 1.0), (F(19.35), 0.0)],
            tm_keys=[(0, 0.0), (F(6.45), 0.0), (F(7.6), 14.0), (SHUT_A + 3, _x1), (SHUT_B, _x2), (OPEN_A, _x2), (OPEN_B, _x3), (N, _x3 + _v * (N - OPEN_B))])
# water pushed back from the tank (it has warmed): down the riser, it stops dead against the clapet's disc
E.flow_tube("retour", [(0, 0, 4.2), (0, 0, 0), (-1.82, 0, 0)], 0.44,
            fill_keys=[(0, 0.0), (F(11.55), 0.0), (F(11.8), 6.1), (F(12.9), 6.1), (F(13.1), 0.0)],
            hot_keys=[(0, 1.0)], tm_keys=[(0, 0.0), (F(11.55), 0.0), (F(11.8), 6.1), (F(11.9), 6.4), (N, 6.4)])
# the water under the soupape's disc: it warms as the pressure climbs to 7 bars, it runs once the seat opens
E.flow_tube("pression", [(0.6, 0, 0), (5.0, 0, 0), (5.0, 0, 1.42)], 0.34,
            fill_keys=[(0, 0.0), (F(13.0), 0.0), (F(13.5), 6.0), (F(19.0), 6.0), (F(19.5), 0.0)],
            hot_keys=[(0, 0.0), (F(13.8), 0.0), (F(15.2), 1.0), (S_LIFT + 14, 1.0), (S_SEAT, 0.0)],
            tm_keys=[(0, 0.0), (F(13.5), 0.0), (S_LIFT, 1.2), (S_SEAT, 9.0), (N, 12.0)])
# the water let go: over the seat, round the annulus, down the nozzle
E.flow_tube("evacuation", [(5.0, 0, 1.75), (6.55, 0, 1.9), (6.55, 0, -1.05), (5.0, 0, -2.15), (5.0, 0, -5.95)], 0.3,
            fill_keys=[(0, 0.0), (S_LIFT + 2, 0.0), (S_LIFT + 24, 14.0), (S_SEAT + 8, 14.0), (F(18.7), 0.0)], speed=1.6)

# ───────── 7 · the drops: one hangs and falls at image 0 (the loop), one at the release ─────────
TIP = Vector((5.0, 0, -6.15))
d0 = E.drop("goutte_boucle", TIP, F(E.D - 1.2), N, N)          # swells at the tip … falls on image 720 = image 0
for i in range(0, 5):                                            # its fall again at the start (the loop): image 0 → falls
    t = i / FPS; z = (TIP.z - 0.55) - 0.5 * 981.0 * t * t
    kvec(d0, "location", i, Vector((TIP.x, TIP.y, z)) * CM)
for f, s in ((0, 1.0), (3, 1.0), (4, 0.0), (F(E.D - 1.2) - 1, 0.0)):
    for i in range(3): k(d0, "scale", i, f, s * CM)
d1 = E.drop("goutte_soupape", TIP, F(16.5), F(17.4), F(17.4), g=0.42, size=1.2, frames=22)
ev("goutte_boucle_se_forme", E.D - 1.2, fin=E.D, note="gonfle au bout de l'embout ; tombe à l'image 0")
ev("goutte_tombe", 0.0, note="se détache (image 0 = la boucle)")
ev("goutte_entonnoir", round(math.sqrt(2 * ((TIP.z - 0.55) - (-11.0)) / 981.0), 4), note="entre dans l'entonnoir (bord à z −11 cm)")
ev("goutte_soupape_se_forme", 16.5, fin=17.4)
ev("goutte_soupape_tombe", 17.4, note="ralenti (g × 0,42), sort du cadre par le bas sans rien toucher")
for f, s in ((0, 0.0), (F(16.5) - 1, 0.0)):
    for i in range(3): k(d1, "scale", i, f, s * CM)
for i in range(3): k(d1, "scale", i, F(17.4) + 23, 0.0)

# ───────── 8 · the light ─────────
E.studio((-1.5, 0, 2.0))

# ───────── 8b · the place: under the water heater, in a cellar — only for the first and the last second ─────────
# Everyone has seen it there: the white tank above, the copper, the funnel under the nozzle. The room then falls away
# (it fades out, its lights go down) and the object stays alone; at the end the room comes back: the loop.
E.place_window(0.9, 1.5, 20.5, 21.3)
ev("cave_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="la cave (ballon, cuivre, mur) passe en transparent, ses lumières s'éteignent")
ev("cave_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
place, cyl = E.place, E.cyl
enamel = E.place_mat("P_email", (0.42, 0.42, 0.4), 0.28, coat=0.3, noise=0.03)
copper = E.aged_copper("P_cuivre")
brass = E.place_mat("P_laiton", (0.74, 0.55, 0.28), 0.35, metal=1.0, detail=True)
pvc = E.place_mat("P_pvc", (0.16, 0.16, 0.17), 0.42)
plastic = E.place_mat("P_capot", (0.22, 0.22, 0.22), 0.5)
plaster = E.place_fade(M.scan("P_platre", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(0.1, 0.095, 0.09), box=True, normal=1.4))
cyl("ballon", enamel, 28, 100, (0, 18, 81), verts=160)                              # the tank
bpy.ops.mesh.primitive_uv_sphere_add(radius=28 * CM, location=Vector((0, 18, 31)) * CM, segments=160, ring_count=64)
place(bpy.context.object, enamel, "ballon_fond").scale.z = 0.22                      # its domed bottom
cyl("capot", plastic, 8, 3, (0, 18, 24.2))                                          # the thermostat's cover, under it
cyl("arrivee", copper, 1.15, 18, (0, 0, 17.0))                                      # the cold inlet, into the tank
cyl("raccord", brass, 1.95, 1.6, (0, 0, 24.2), verts=6)                             # the dielectric union
cyl("sortie", copper, 1.15, 85, (12, 0, -17.5))                                     # the hot outlet, down to the house
cyl("raccord_chaud", brass, 1.95, 1.6, (12, 0, 24.2), verts=6)
cyl("reseau", copper, 1.1, 68, (-46.3, 0, 0), rot=(0, math.radians(90), 0))        # the network's copper, into the robinet
bpy.ops.mesh.primitive_cone_add(radius1=1.6 * CM, radius2=3.8 * CM, depth=5 * CM, location=Vector((5, 0, -13.5)) * CM, vertices=96, end_fill_type="NOTHING")
fun = place(bpy.context.object, pvc, "entonnoir"); sol = fun.modifiers.new("ep", "SOLIDIFY"); sol.thickness = 0.25 * CM
cyl("evacuation_pvc", pvc, 1.6, 60, (5, 0, -46))                                    # the drain pipe
bpy.ops.mesh.primitive_plane_add(size=4.0, location=Vector((0, 47, 40)) * CM, rotation=(math.radians(90), 0, 0))
bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)   # box projection reads the object's own normal: it must be the world's
place(bpy.context.object, plaster, "mur", smooth=False)
# the details that make it true
steel = E.place_mat("P_acier", (0.62, 0.63, 0.65), 0.3, metal=1.0)
blue = E.place_mat("P_bleu", (0.015, 0.07, 0.4), 0.38); red = E.place_mat("P_rouge", (0.42, 0.02, 0.015), 0.38)
cable_m = E.place_mat("P_cable", (0.3, 0.3, 0.31), 0.45)
cyl("bague_froide", blue, 1.55, 0.7, (0, 0, 22.9))                                  # the cold union is ringed blue,
cyl("bague_chaude", red, 1.55, 0.7, (12, 0, 22.9))                                  # the hot one red
cyl("ecrou_colonne", brass, 1.75, 1.3, (0, 0, 9.5), verts=6)                        # the nut on the riser
bpy.ops.mesh.primitive_torus_add(major_radius=28.05 * CM, minor_radius=0.32 * CM, location=Vector((0, 18, 31)) * CM, major_segments=192, minor_segments=12)
place(bpy.context.object, enamel, "jonc")                                           # the seam where the dome meets the jacket
for xx in (-5.6, 5.6): cyl(f"vis_capot_{xx}", steel, 0.38, 0.5, (xx, 18, 22.55), verts=24)
cu = bpy.data.curves.new("cable", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.36 * CM; cu.bevel_resolution = 6
sp_ = cu.splines.new("BEZIER"); sp_.bezier_points.add(2)
for pt, c in zip(sp_.bezier_points, [(-7.5, 19, 23.2), (-20, 30, 17), (-34, 46.5, 34)]):
    pt.co = Vector(c) * CM; pt.handle_left_type = pt.handle_right_type = "AUTO"
co_ = bpy.data.objects.new("cable", cu); E.sc.collection.objects.link(co_); co_.data.materials.append(cable_m); E.PLACE.append(co_)
# sweat on the cold copper: a cellar is damp, the network's water is cold
import random, bmesh
random.seed(7)
sweat = E.place_fade(M.glass("P_buee", tint=(0.95, 0.98, 1.0), rough=0.03, ior=1.33))
bm_ = bmesh.new()
def bead(p, nrm, r):
    m_ = bmesh.ops.create_uvsphere(bm_, u_segments=12, v_segments=8, radius=r)
    q = nrm.to_track_quat("Z", "Y")
    for v in m_["verts"]:
        v.co.z *= 0.55; v.co = q @ v.co + p
for _ in range(34):                                                                 # along the network pipe, front and under
    x = random.uniform(-40, -14.5); ph = random.uniform(1.08, 1.92) * math.pi
    nrm = Vector((0, math.cos(ph), math.sin(ph))); bead(Vector((x, 0, 0)) + nrm * 1.1, nrm, random.uniform(0.05, 0.13))
for _ in range(16):                                                                 # up the cold inlet
    z = random.uniform(10.5, 21.5); ph = random.uniform(1.05, 1.95) * math.pi
    nrm = Vector((math.cos(ph), math.sin(ph), 0)); bead(Vector((0, 0, z)) + nrm * 1.15, nrm, random.uniform(0.05, 0.12))
me_ = bpy.data.meshes.new("buee"); bm_.to_mesh(me_); bm_.free()
for pg in me_.polygons: pg.use_smooth = True
ob_ = bpy.data.objects.new("buee", me_); E.sc.collection.objects.link(ob_); ob_.scale = (CM, CM, CM); ob_.data.materials.append(sweat); E.PLACE.append(ob_)
E.place_done()
# the cellar's own light (a bare bulb, a window), down while the room fades, back up at the end
E.place_light("ampoule", "POINT", (0.3, -0.45, 0.55), None, 5.0, (1.0, 0.74, 0.46), 0.03)
E.place_light("fenetre", "AREA", (-1.3, -0.9, 0.45), (0, 0, 0.05), 12.0, (0.78, 0.86, 1.0), 1.0)

# ───────── 9 · the camera: (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px) ─────────
# The subject sits left of centre when it goes below y 880 (TikTok's buttons, x > 905) ; the band is y 440–1160.
E.camera([
    (0.0, (-1.0, 0, 11.0), (-0.4, -0.86, -0.3), 70, (520, 900)),   # in place, a little from below: the white tank, the copper, the funnel
    (0.9, (-1.4, 0, 7.0), (-0.42, -0.86, -0.25), 58, (520, 900)),   # closer: the drop has gone into the funnel
    (1.75, (-2.7, 0, 1.9), (-0.45, -0.86, -0.13), 45, (520, 900)),  # the room has fallen away: the object alone
    (3.0, (-5.6, 0, 6.6), (-0.866, -0.5, -0.04), 56, (520, 880)),   # it blooms, seen from the pipe's end
    (4.7, (-5.6, 0, 6.4), (-0.47, -0.88, 0.1), 57, (520, 880)),     # an orbit while it breathes
    (5.35, (-3.4, 0, 4.2), (-0.2, -0.95, 0.24), 48, (520, 890)),
    (6.05, (-1.8, 0, 1.6), (-0.12, -0.94, 0.31), 44, (520, 900)),   # back together, the quarter goes: inside
    (6.4, (-2.2, 0, 1.4), (-0.15, -0.93, 0.32), 41, (520, 900)),    # a breath on the cut, then the dive
    (7.1, (-7.0, 0, 0.2), (-0.3, -0.9, 0.32), 20, (530, 900)),      # ① robinet
    (9.1, (-6.4, 0, 0.2), (-0.22, -0.92, 0.34), 19, (530, 900)),
    (9.9, (-3.0, 0, 0.8), (-0.2, -0.94, 0.28), 19, (530, 900)),     # ② clapet
    (12.8, (-2.4, 0, 1.0), (-0.12, -0.95, 0.28), 20, (530, 900)),
    (13.8, (5.2, 0, 2.4), (-0.3, -0.92, 0.22), 30, (530, 900)),     # ③ soupape
    (15.9, (5.2, 0, 1.8), (-0.26, -0.93, 0.2), 30, (530, 900)),
    (17.0, (5.0, 0, -1.0), (-0.22, -0.95, 0.14), 32, (530, 900)),   # the drop goes
    (18.6, (5.0, 0, -1.4), (-0.2, -0.95, 0.12), 33, (530, 900)),
    (19.9, (0.0, 0, 1.6), (-0.34, -0.9, -0.04), 42, (520, 900)),
    (20.9, (-2.6, 0, 1.6), (-0.42, -0.86, -0.16), 44, (520, 900)),
    (21.5, (-1.3, 0, 8.0), (-0.41, -0.86, -0.27), 61, (520, 900)),  # the room comes back around it
    (22.0, (-1.0, 0, 11.0), (-0.4, -0.86, -0.3), 70, (520, 900)),   # = image 0
])

# ───────── the events only the `events` mode needs, then: anchors for the labels, events, or the render ─────────
def water_events():
    ev("eau_arrive", 6.45, fin=7.6, note="l'eau froide remplit le groupe (front qui avance), bulles qui courent")
    ev("eau_s_arrete", SHUT_B / FPS, note="le robinet fermé : les bulles s'arrêtent net")
    ev("eau_repart", OPEN_B / FPS)
    ev("eau_chaude_redescend", 11.55, fin=11.8, note="l'eau chaude redescend la colonne et bute sur le clapet")
    ev("pression_monte", 13.8, fin=15.2, note="l'eau sous la soupape vire à l'ambre")
    ev("evacuation", (S_LIFT + 2) / FPS, fin=(S_LIFT + 24) / FPS, note="l'eau en trop file vers l'embout")
E.finish(
    anchors={"robinet": ["papillon"], "bille": ["bille"], "clapet": ["clapet", "clapet_disque"], "clapet_disque": ["clapet_disque"],
             "soupape": ["ressort_soupape"], "seat": ["disque"], "evac": ["embout"], "manette": ["manette"]},
    motion={"goutte_boucle": d0, "goutte_soupape": d1},
    on_events=water_events,
)
