"""LE PONT : la scène Three.js d'un film (kit/blender/export.mjs) refaite dans Blender.

    B = Bridge("essais/pilote-blender-072/bridge")
    B.import_scene()           # scene.glb : le plein du film, hiérarchie gardée, sous SD_ROOT (cm → m)
    B.animate()                # matrices locales, visibilité, état du monde (SD_State), caméra
    B.material_tracks()        # {id matière: [(image, [r g b, er eg eb, opacité, visible])]} → bind_track()
    B.finish()                 # les coupes : le flou de bougé ne les enjambe jamais
Les matières importées gardent les réglages Three.js (couleur, rugosité, métal, vernis) ; un film remplace celles
qui comptent par des scans (sdb.materials) en les retrouvant par leur id (`B.mat["m0"]`) ou leur clé (`B.by_key`).
"""
import bpy, json, os, math
from mathutils import Matrix, Vector
from . import anim as A
from . import camera as CAM
from . import lights as LI
from . import materials as M

C4 = LI.C3.to_4x4()
C4i = C4.inverted()


class Bridge:
    def __init__(self, folder):
        self.dir = folder
        self.meta = json.load(open(os.path.join(folder, "meta.json"), encoding="utf8"))
        self.anim = json.load(open(os.path.join(folder, "anim.json"), encoding="utf8"))
        self.fps = self.anim["fps"]
        self.cut_frames = sorted({int(math.ceil(c["t"] * self.fps - 1e-6)) for c in self.meta["cuts"] if c["t"] > 0})
        self.obj = {}
        self.linings = []
        self.mat = {}
        self.by_key = {}

    # ───────── the matter ─────────
    def import_scene(self):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(self.dir, "scene.glb"), merge_vertices=False, import_shading="NORMALS")
        new = [o for o in bpy.data.objects if o not in before]
        root = bpy.data.objects.new("SD_ROOT", None)
        bpy.context.scene.collection.objects.link(root)
        root.scale = (0.01, 0.01, 0.01)
        for o in new:
            self.obj[o.name.split(".")[0]] = o
            if o.parent is None:
                o.parent = root
        for m in bpy.data.materials:
            base = m.name.split(".")[0]
            self.mat[base] = m
        for d in self.meta["materials"]:
            k = d.get("key") or ""
            k = k.split("|")[-1] if "function" in k else k
            d["key"] = k
            if k:
                self.by_key.setdefault(k, []).append(d["id"])
        self.mdesc = {d["id"]: d for d in self.meta["materials"]}
        # Three.js draws a BackSide material on its back faces only (a car's inner lining, seen through the glass);
        # Blender draws both: the lining would cover the paint. Its alpha becomes « back face » × the keyed alpha.
        for d in self.meta["materials"]:
            if d.get("side") == 1 and d["id"] in self.mat:
                self.backside(self.mat[d["id"]])
        # …but EEVEE still darkens the paint where a lining coincides with it (tested on the 072 car, 11/12):
        # the lining faces are taken out (mixed meshes) or the lining object hidden from camera and shadows.
        import bmesh
        lin = {self.mat[d["id"]] for d in self.meta["materials"] if d.get("side") == 1 and d["id"] in self.mat}
        for o in list(root.children_recursive):
            if o.type != "MESH" or not any(s.material in lin for s in o.material_slots):
                continue
            self.linings.append(o.name)
            if all(s.material in lin for s in o.material_slots):
                o.visible_camera = False
                o.visible_shadow = False
                continue
            o.data = o.data.copy()  # glTF meshes can be shared
            idx = {i for i, s in enumerate(o.material_slots) if s.material in lin}
            bm = bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in idx], context="FACES_ONLY")
            bm.to_mesh(o.data)
            bm.free()
        return root

    @staticmethod
    def backside(m):
        p = M.principled(m)
        if not p:
            return
        nt = m.node_tree
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        mul = nt.nodes.new("ShaderNodeMath")
        mul.name = "sd_alpha"
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = p.inputs["Alpha"].default_value
        nt.links.new(geo.outputs["Backfacing"], mul.inputs[0])
        nt.links.new(mul.outputs[0], p.inputs["Alpha"])
        m.surface_render_method = "DITHERED"

    # ───────── the motion ─────────
    def animate(self, camera=True, dof=True):
        an, N = self.anim, self.anim["to"] - self.anim["from"]
        ids = [n["id"] for n in self.meta["nodes"]]
        # local matrices
        per = {}
        for row in an["mtx"]:
            per.setdefault(row[1], []).append(row)
        for i, rows in per.items():
            o = self.obj.get(ids[i])
            if not o:
                continue
            o.rotation_mode = "QUATERNION"
            frames, vals = [], []
            q_prev = None
            init = self._decomp(o.matrix_basis)
            for r in rows:
                m = r[2:]
                L = Matrix(((m[0], m[3], m[6], m[9]), (m[1], m[4], m[7], m[10]), (m[2], m[5], m[8], m[11]), (0, 0, 0, 1)))
                v = self._decomp(C4 @ L @ C4i)
                frames.append(r[0]); vals.append(v)
            fs, vs = A.track(frames, vals, initial=init)
            # quaternion continuity
            for j in range(1, len(vs)):
                q0, q1 = vs[j - 1][3:7], vs[j][3:7]
                if sum(a * b for a, b in zip(q0, q1)) < 0:
                    vs[j] = vs[j][:3] + tuple(-x for x in q1) + vs[j][7:]
            for k, (path, idx) in enumerate([("location", 0), ("location", 1), ("location", 2), ("rotation_quaternion", 0), ("rotation_quaternion", 1),
                                              ("rotation_quaternion", 2), ("rotation_quaternion", 3), ("scale", 0), ("scale", 1), ("scale", 2)]):
                col = [v[k] for v in vs]
                if max(col) - min(col) < 1e-6:
                    setattr_idx(o, path, idx, col[0])
                    continue
                A.keys(o, path, idx, fs, col)
        # visibility (meshes): constant keys
        pv = {}
        for f, i, v in an["vis"]:
            pv.setdefault(i, []).append((f, v))
        self.hidden_always = []
        for i, rows in pv.items():
            o = self.obj.get(ids[i])
            if not o:
                continue
            if len(rows) == 1:
                o.hide_render = o.hide_viewport = not rows[0][1]
                if not rows[0][1]:
                    self.hidden_always.append(o)
                continue
            fs = [r[0] for r in rows]
            vs = [0.0 if r[1] else 1.0 for r in rows]
            A.keys(o, "hide_render", 0, fs, vs, interp="CONSTANT")
            A.keys(o, "hide_viewport", 0, fs, vs, interp="CONSTANT")
        # the world's numbers
        ng = M.state_group(an["keys"])
        fr = [an["from"] + i for i in range(N)]
        for k_i, k in enumerate(an["keys"]):
            col = [r[k_i] for r in an["state"]]
            ng.nodes[k].outputs[0].default_value = col[0]
            if max(col) - min(col) > 1e-6:
                fs, vs = _changes(fr, col)
                A.keys(ng, f'nodes["{k}"].outputs[0].default_value', 0, fs, vs)
        if camera:
            self.cam = CAM.from_bridge(an, A.keys, dof=dof)

    @staticmethod
    def _decomp(M4):
        l, q, s = M4.decompose()
        return (l.x, l.y, l.z, q.w, q.x, q.y, q.z, s.x, s.y, s.z)

    def state(self, key, frame):
        f = frame - self.anim["from"]
        return self.anim["state"][max(0, min(f, len(self.anim["state"]) - 1))][self.anim["keys"].index(key)]

    # ───────── material changes ─────────
    def material_tracks(self):
        ids = [d["id"] for d in self.meta["materials"]]
        out = {}
        for row in self.anim["mat"]:
            out.setdefault(ids[row[1]], []).append((row[0], row[2:]))
        return out

    def bind_track(self, m, track, emit_gain=1.0, color=True, alpha=True, emission=True, lens=False):
        """Key a Principled BSDF's colour, emission and alpha from a Three.js material's track."""
        p = M.principled(m)
        if not p or len(track) < 1:
            return
        fr = [f for f, _ in track]
        V = [v for _, v in track]
        def ch(i):
            return A.track(fr, [v[i] for v in V], initial=V[0][i])
        if lens:  # the traffic-light lens: uC, uOn
            for k in range(3):
                A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Emission Color"].default_value', k, *ch(k))
            fs, vs = A.track(fr, [v[3] * emit_gain for v in V], initial=V[0][3] * emit_gain)
            A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Emission Strength"].default_value', 0, fs, vs)
            return
        changed = lambda i: max(v[i] for v in V) - min(v[i] for v in V) > 1e-5
        if color and not p.inputs["Base Color"].is_linked and any(changed(i) for i in range(3)):
            for k in range(3):
                A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Base Color"].default_value', k, *ch(k))
        if emission and any(changed(i) for i in (3, 4, 5)):
            strength = [max(v[3:6]) for v in V]
            for k in range(3):
                fs, vs = A.track(fr, [(v[3 + k] / s if s > 1e-6 else 0) for v, s in zip(V, strength)], initial=0)
                A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Emission Color"].default_value', k, fs, vs)
            fs, vs = A.track(fr, [s * emit_gain for s in strength], initial=strength[0] * emit_gain)
            A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Emission Strength"].default_value', 0, fs, vs)
        if alpha and (changed(6) or changed(7) or V[0][6] < 1):
            fs, vs = A.track(fr, [v[6] * v[7] for v in V], initial=V[0][6] * V[0][7])
            if "sd_alpha" in m.node_tree.nodes:
                A.keys(m.node_tree, 'nodes["sd_alpha"].inputs[1].default_value', 0, fs, vs)
            elif not p.inputs["Alpha"].is_linked:
                A.keys(m.node_tree, f'nodes["{p.name}"].inputs["Alpha"].default_value', 0, fs, vs)
            m.surface_render_method = "DITHERED"

    def finish(self, shutter=0.5):
        A.clean_cuts(self.cut_frames, shutter)


def _changes(fr, col):
    fs, vs = [], []
    n = len(col)
    for i in range(n):
        if i == 0 or i == n - 1 or col[i] != col[i - 1] or col[i] != col[i + 1]:
            fs.append(fr[i]); vs.append(col[i])
    return fs, vs


def setattr_idx(o, path, idx, v):
    getattr(o, path)[idx] = v
