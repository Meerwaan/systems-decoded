# Écrit detail.sculta (E02, l'enrouleur) : les profils (dents, spirale, joues) sont calculés ici. python generer.py <marque.txt>
# Repère : X = l'axe de la bobine (le mécanisme à −x, le ressort à +x), Z = le haut, −Y = vers la caméra.
# Plan des profils : (y, z) ; un angle a se compte de +y vers +z. Tirer la sangle fait tourner la bobine vers a croissant.
import sys, math, os
P = lambda a, r: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
fm = lambda pts: "[" + ",".join(f"({x:.4f},{y:.4f})" for x, y in pts) + "]"
def prof(pts, x0, x1): return f"axe_x(extrude2d({fm(pts)}, {x0}, {x1}))"
def circle(c, r, n=48): return [(c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def hull(pts):
    pts = sorted(set(pts)); cr = lambda o, a, b: (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(ps):
        h = []
        for p in ps:
            while len(h) > 1 and cr(h[-2], h[-1], p) <= 1e-9: h.pop()
            h.append(p)
        return h[:-1]
    return half(pts) + half(pts[::-1])

PIV = (-1.70, 3.75)                      # the lock's pivot on the cheek
WN, WF, W0, W1 = 16, 72.0, 2.42, 2.90     # the ratchet wheel: teeth, a steep face's angle (θ = 0), root, tip
RN, RF, R0, R1 = 18, 190.0, 2.20, 1.93    # the ring's inner teeth: number, a face's angle (ring at rest), root, tip
PA = 200.0                                # the small pawl's angle on the spool
RING = 16.0                               # what the ring turns before the lock is home

wheel = []
for i in range(WN):
    f = WF + 360 / WN * i
    for u, r in ((-21.7, W0), (-16, W0 + 0.12), (-10, W0 + 0.27), (-4, W0 + 0.43), (-1.6, W1), (0, W1), (0.0001, W0 + 0.02)): wheel.append(P(f + u, r))
def ring_inner():
    q = []
    for i in range(RN):
        f = RF + 360 / RN * i
        for u, r in ((-10, R0), (-5, R0), (0, R0), (0.0001, R1), (3, R1), (6.5, R0)): q.append(P(f + u, r))
    return q
ring_out = [P(a, 2.46) for a in range(102, 432, 3)] + [P(80, 2.46), P(80, 2.95), P(74, 3.1), P(73, 3.85), P(78, 4.02), P(87, 4.08), P(96, 4.04), P(101, 3.9), P(100, 3.3), P(98, 2.95), P(99, 2.46)]
slot = []                                 # the cam slot in the ring's arm: the lock's pin rides it (ring frame)
A, B = P(95.6, 3.75), P(79.2, 3.38)
dx, dy = B[0]-A[0], B[1]-A[1]; L = math.hypot(dx, dy); nx, ny = -dy/L, dx/L; w = 0.17; base = math.degrees(math.atan2(dy, dx))
for c, a0 in ((B, base - 90), (A, base + 90)):
    for i in range(13): slot.append((c[0] + w * math.cos(math.radians(a0 + 15 * i)), c[1] + w * math.sin(math.radians(a0 + 15 * i))))
lock = [P(73.6, 2.47), P(80, 2.67), P(87, 2.87), P(94, 3.01), P(102, 3.06), P(108, 3.3), (PIV[0]-.5, PIV[1]-.3), (PIV[0]-.3, PIV[1]+.52), (PIV[0]+.2, PIV[1]+.55), P(100, 4.0), P(92, 3.82), P(83, 3.62), P(76, 3.4), P(73.6, 3.2)]
pin = P(96, 3.40)
def strip(turns, r0, r1, th, n):          # the spiral spring: as r grows the angle decreases, so that pulling winds it tighter
    a, b = [], []
    for i in range(n + 1):
        u = i / n; r = r0 + (r1 - r0) * u; ph = -360 * turns * u
        a.append(P(ph, r + th / 2)); b.append(P(ph, r - th / 2))
    return a + b[::-1]
cheek = hull(circle((0, 0), 3.35) + circle(PIV, 0.85) + circle((1.0, 3.3), 0.95) + [(3.5, 3.0), (3.5, -3.2), (2.6, -3.75), (-1.6, -3.75), (-2.2, -3.4)])
cheek2 = hull(circle((0, 0), 2.95) + [(3.5, 2.6), (3.5, -3.2), (2.6, -3.75), (-1.6, -3.75), (-2.4, -3.0)])
capot = hull(circle((0, 0), 3.2) + circle(PIV, 0.72) + circle((0.9, 3.4), 0.8))
capot_in = hull(circle((0, 0), 3.06) + circle(PIV, 0.6) + circle((0.9, 3.4), 0.68))
disc = [P(a, 1.72) for a in range(260, 540, 3)] + [P(182, 1.72), P(182, 0.95), P(200, 0.95), P(220, 0.95), P(240, 0.95), P(250, 1.35), P(259, 1.72)]
def bar(a, r0, r1, w):
    u = math.radians(a); c, s = math.cos(u), math.sin(u)
    return [(r0*c + w/2*s, r0*s - w/2*c), (r1*c + w/2*s, r1*s - w/2*c), (r1*c - w/2*s, r1*s + w/2*c), (r0*c - w/2*s, r0*s + w/2*c)]
def rad(a, pts): u = math.radians(a); return [(r*math.cos(u) - t*math.sin(u), r*math.sin(u) + t*math.cos(u)) for r, t in pts]
pilot = rad(PA, [(0.45, -0.21), (1.30, -0.21), (1.58, 0.05), (1.62, 0.21), (0.45, 0.21)])
guide = hull(circle((0, 0), 1.28, 72))
marque = open(sys.argv[1], encoding="utf-8").read()
marque = marque[marque.index("_marque"):].strip() if "_marque" in marque else marque

src = f'''# E02 — L'enrouleur de ceinture, pièce par pièce, en cm. ÉCRIT PAR generer.py (ne pas retoucher ici).
# Modèle : la chaîne « sangle seule » du brevet US 4 135 682 (Tokai Rika) : bâti en U, bobine, roue à rochet, ressort spiral d'un côté ;
# de l'autre la couronne à dents intérieures, le petit cliquet qui coulisse dans un guide, la plaque d'inertie ; le verrou pivote sur le bâti.
# Cotes : la sangle fait 47 mm (docs/faits/E02) ; tout le reste (diamètres, nombres de dents, angles) est un choix de modélisation.
def fin(m, c, k, r) = m | smooth(angle=30) | mat(k, color=c, metallic=1.0, roughness=r)
def acier(m) = m | smooth(angle=30) | mat("acier", color=(0.82, 0.84, 0.86), metallic=1.0, roughness=0.28)
def poli(m) = m | smooth(angle=30) | mat("acier_poli", color=(0.86, 0.87, 0.88), metallic=1.0, roughness=0.2)
def tole(m) = m | smooth(angle=30) | mat("acier_ressort", color=(0.7, 0.72, 0.74), metallic=1.0, roughness=0.3)
def laiton(m) = m | smooth(angle=30) | mat("laiton", color=(0.80, 0.62, 0.30), metallic=1.0, roughness=0.3)
def blanc(m) = m | smooth(angle=30) | mat("blanc", color=(0.66, 0.65, 0.62), roughness=0.42)
def noir(m) = m | smooth(angle=30) | mat("noir", color=(0.03, 0.03, 0.034), roughness=0.45)
def axe_x(m) = m | rot(90, 0, 0) | rot(0, 0, 90)

# la MARQUE : SYSTÈME DÉCODÉ en relief, frappée au bas de la joue (côté mécanisme) : au bord des gros plans
{marque}
_nom = _marque | rot(90, 0, 0) | rot(0, 0, -90) | align(y, center, 0.35) | align(z, center, -3.42) | align(x, center, -2.75) | intersect(box(0.24, 8, 2, at=(-2.75, 0, -3.4)))

# ═══ le BÂTI : une tôle en U (deux joues, un dos), l'axe du verrou, une entretoise ═══
bati = tole({prof(cheek, -2.75, -2.55)} | cut(cyl(1.7, 1.0, axis=x, at=(-2.65, 0, 0), segs=96))
  | add({prof(cheek2, 2.55, 2.75)} | cut(cyl(1.0, 1.0, axis=x, at=(2.65, 0, 0), segs=96)))
  | add(box(5.5, 0.2, 7.4, at=(0, 3.4, -0.75)))
  | cut(cyl(0.55, 1.0, axis=y, at=(0, 3.4, -3.4), segs=48))
  | add(_nom))
entretoise = poli(cyl(0.22, 5.9, axis=x, at=(0, -2.3, -2.55), segs=40) | add(cyl(0.38, 0.14, axis=x, at=(-2.82, -2.3, -2.55), segs=40)))
axe_verrou = poli(cyl(0.2, 0.78, axis=x, at=(-2.87, {PIV[0]}, {PIV[1]}), segs=40) | add(cyl(0.34, 0.06, axis=x, at=(-3.24, {PIV[0]}, {PIV[1]}), segs=40)))

# ═══ la BOBINE : l'axe, la roue à rochet au bout, le guide du petit cliquet ═══
arbre = poli(cyl(0.3, 7.6, axis=x, at=(-0.1, 0, 0), segs=48))
roue = acier({prof(wheel, -3.2, -2.85)} | cut([cyl(0.28, 1.0, axis=x, at=(-3, 1.9*cos(a), 1.9*sin(a)), segs=32) for a in [0.4, 1.45, 2.5, 3.54, 4.6, 5.64]]))
guide = tole({prof(guide, -3.68, -3.24)} | cut({prof(rad(PA, [(0.35, -0.225), (2.0, -0.225), (2.0, 0.225), (0.35, 0.225)]), -3.9, -3.36)}))
moyeu = poli(cyl(0.72, 0.2, axis=x, at=(-4.12, 0, 0), segs=72) | bevel(all, 0.03))
bout = poli(cyl(0.5, 0.95, axis=x, at=(3.25, 0, 0), segs=64) | cut(box(1.2, 0.1, 1.2, at=(3.6, 0, 0))))

# ═══ la COURONNE : dents intérieures, un bras à fente qui commande le verrou ═══
couronne = blanc({prof(ring_out, -3.66, -3.3)} | cut({prof(ring_inner(), -4, -3)}) | cut({prof(slot, -4, -3)}))
cliquet = laiton({prof(pilot, -3.64, -3.38)})

# ═══ le DISQUE d'inertie : libre sur l'axe, une fenêtre où l'on voit le petit cliquet ═══
disque = laiton({prof(disc, -3.98, -3.74)} | cut(cyl(0.32, 1.0, axis=x, at=(-3.8, 0, 0), segs=48)) | cut([cyl(0.2, 1.0, axis=x, at=(-3.8, 1.32*cos(a), 1.32*sin(a)), segs=32) for a in [0.0, 5.5, 2.5]]))
rep_disque = blanc({prof(bar(90, 0.78, 1.66, 0.17), -4.03, -3.97)})
rep_bobine = blanc({prof(bar(90, 0.0, 0.7, 0.17), -4.27, -4.2)})

# ═══ le VERROU : il pivote sur le bâti, son ergot court dans la fente de la couronne ═══
verrou = poli({prof(lock, -3.2, -2.85)} | cut(cyl(0.205, 1.0, axis=x, at=(-3.0, {PIV[0]}, {PIV[1]}), segs=40)) | add(cyl(0.13, 0.65, axis=x, at=(-3.42, {pin[0]:.4f}, {pin[1]:.4f}), segs=32)))

# ═══ le RESSORT spiral, dans sa cage ═══
ressort = poli({prof(strip(6, 0.55, 2.3, 0.07, 300), 2.95, 3.6)})
cage = noir(pipe(2.55, 2.38, 0.95, segs=128) | rot(0, 90, 0) | move(3.25, 0, 0))

# ═══ le CAPOT du mécanisme (il s'ouvre) ═══
capot = noir({prof(capot, -4.55, -2.78)} | bevel(all, 0.12) | cut({prof(capot_in, -4.4, -2.0)})
  | add([pipe(r, r - 0.1, 0.07, segs=96) | rot(0, 90, 0) | move(-4.57, 0, 0) for r in [2.5, 2.1, 1.7]]))

# ═══ la LANGUETTE et la BOUCLE (le lieu) : autour de l'origine, blender/eclate.py les pose ═══
languette = poli(box(2.6, 0.22, 3.6, at=(0, 0, -2.6)) | cut(box(1.25, 1, 1.0, at=(0, 0, -3.3))) | bevel(all, 0.04))
languette_poignee = noir(box(6.0, 0.9, 1.9, at=(0, 0, 0)) | bevel(all, 0.3) | cut(box(5.0, 2, 0.35, at=(0, 0, 0.35))))
boucle = noir(box(3.4, 1.9, 6.0, at=(0, 0, -3)) | bevel(all, 0.32) | cut(box(2.8, 0.5, 2, at=(0, 0.45, 0))))
bouton = acier(box(2.7, 0.7, 1.25, at=(0, -0.75, -0.45)) | bevel(all, 0.16))
'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "detail.sculta"), "w", encoding="utf-8", newline="\n").write(src)
print("detail.sculta", len(src))
