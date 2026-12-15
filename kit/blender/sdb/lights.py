"""Les éclairages types, et les lumières du film Three.js reprises telles quelles (position, couleur, intensité, image
par image).

    world_hdri(polyhaven_hdri("hansaplatz"), strength=0.3, background=(0.004, 0.005, 0.007))   # ciel vu ≠ ciel qui éclaire
    night_street(...)        nuit de ville : ciel sombre, réverbères LED blanc chaud (jamais orangés)
    low_sun(az, el, ...)     soleil bas extérieur, contre-jour (le 070, le 064)
    studio(target, ...)      plateau de l'autopsie : une boîte à lumière haute, un liseré, le sujet sur son halo
    warm_interior(...)       intérieur chaud : une source fenêtre douce, une lampe
Conversion Three.js → Blender (scène Three.js en cm, intensités physiques) : un spot / point de I candelas
(en cm) = 4π·I/10⁴ W dans Blender ; une directionnelle d'intensité E = un soleil de force E.
"""
import bpy, math
from mathutils import Vector, Matrix

C3 = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # Three.js (y up) → Blender (z up)
CM = 0.01


def to_b(p):
    return C3 @ Vector(p)


def world_hdri(path, strength=1.0, rot=0.0, background=None, state=None, place_key=None):
    """An HDRI lights the scene; the camera sees `background` (a colour) instead, if given — the sky of another
    place never shows behind our buildings. `place_key`: a number of SD_State that dims the light (0 → dark)."""
    w = bpy.context.scene.world or bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, rot)
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(path, check_existing=True)
    nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    sh = bg.outputs[0]
    if place_key:
        g = nt.nodes.new("ShaderNodeGroup")
        g.node_tree = bpy.data.node_groups["SD_State"]
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY_ADD"
        nt.links.new(g.outputs[place_key], mul.inputs[0])
        mul.inputs[1].default_value = strength * 0.9
        mul.inputs[2].default_value = strength * 0.1
        nt.links.new(mul.outputs[0], bg.inputs["Strength"])
    if background is not None:
        lp = nt.nodes.new("ShaderNodeLightPath")
        bg2 = nt.nodes.new("ShaderNodeBackground")
        bg2.inputs["Color"].default_value = (*background[:3], 1)
        bg2.inputs["Strength"].default_value = 1.0
        mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0])
        nt.links.new(sh, mx.inputs[1])
        nt.links.new(bg2.outputs[0], mx.inputs[2])
        sh = mx.outputs[0]
    nt.links.new(sh, out.inputs["Surface"])
    return w


def light(name, kind, loc, aim=None, energy=100.0, color=(1, 1, 1), size=0.1, spot=None, blend=0.3, shadow=True):
    d = bpy.data.lights.new(name, kind)
    d.energy = energy
    d.color = color[:3]
    d.use_shadow = shadow
    if kind in ("POINT", "SPOT"):
        d.shadow_soft_size = size
    if kind == "SUN":
        d.angle = size
    if kind == "AREA":
        d.size = size
    if kind == "SPOT" and spot:
        d.spot_size = spot
        d.spot_blend = blend
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if aim is not None:
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y")
    return o


def low_sun(az=200, el=6, strength=4.0, color=(1.0, 0.72, 0.45), angle=0.02):
    """The sun a few degrees over the horizon (degrees; az 0 = +y), warm: the 070's and the 064's light."""
    a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
    return light("sd_sun", "SUN", d * 100, aim=(0, 0, 0), energy=strength, color=color, size=angle)


def studio(target=(0, 0, 0), scale=1.0, key=600.0, rim=300.0, rim_color=(0.36, 1.0, 0.69)):
    """The autopsy's set: a big soft box high in front-left, a rim behind (veille), the subject on its halo."""
    t = Vector(target)
    k = light("sd_key", "AREA", t + Vector((-1.6, -1.8, 2.4)) * scale, aim=t, energy=key * scale * scale, size=1.6 * scale)
    r = light("sd_rim", "AREA", t + Vector((1.2, 2.0, 1.0)) * scale, aim=t, energy=rim * scale * scale, color=rim_color, size=0.8 * scale)
    return k, r


def warm_interior(window=(3, 0, 2), target=(0, 0, 1), lamp=(0, -2, 1.6)):
    w = light("sd_window", "AREA", window, aim=target, energy=800, color=(0.85, 0.9, 1.0), size=2.0)
    l = light("sd_lamp", "POINT", lamp, energy=60, color=(1.0, 0.78, 0.55), size=0.12)
    return w, l


def night_street(hdri, lamps=(), strength=0.15, lamp_w=2400.0, lamp_color=(1.0, 0.94, 0.87), sky=(0.003, 0.004, 0.006), state=True):
    """A city at night, 1 a.m.: a dark sky, the HDRI only for faint reflections, LED street lamps in warm white
    (`lamps`: [(lantern position, aim)] in Blender metres)."""
    world_hdri(hdri, strength=strength, background=sky, place_key="place" if state else None)
    out = []
    for i, (p, a) in enumerate(lamps):
        out.append(light(f"sd_lamp{i}", "SPOT", p, aim=a, energy=lamp_w, color=lamp_color, size=0.25, spot=math.radians(140), blend=0.6))
    return out


# ───────────────────────── the film's own lights (bridge) ─────────────────────────

KIND = {"SpotLight": "SPOT", "PointLight": "POINT", "DirectionalLight": "SUN"}


def from_bridge(meta, anim, keys, gain=1.0, sun_gain=1.0, soft=0.15, skip=()):
    """One Blender light per Three.js light (hemisphere lights excepted: the world does that), keyed where they
    change. Returns {id: object}."""
    N = len(anim["lights"])
    out = {}
    for j, L in enumerate(meta["lights"]):
        kind = KIND.get(L["type"])
        if not kind or L["id"] in skip:
            continue
        rows = [anim["lights"][f][j] for f in range(N)]
        if max(r[9] for r in rows) <= 0:
            continue  # never lit in this film
        o = light(f"sd_{L['id']}", kind, (0, 0, 0), energy=0, size=soft, spot=math.radians(60), shadow=bool(L.get("castShadow", True)) or kind != "SUN")
        o.rotation_mode = "QUATERNION"
        f0 = anim.get("from", 0)
        # pack the channels that matter, keyed only on change
        def chan(fn):
            vals = [fn(r) for r in rows]
            fs, vs = [], []
            for i, v in enumerate(vals):
                if i == 0 or v != vals[i - 1] or (i + 1 < N and vals[i + 1] != v):
                    fs.append(f0 + i); vs.append(v)
            return fs, vs
        def loc(r, k):
            return (C3 @ Vector(r[0:3]) * 0.01)[k]
        def rot(r, k):
            d = C3 @ Vector(r[3:6])
            q = d.to_track_quat("-Z", "Y") if d.length > 1e-6 else (1, 0, 0, 0)
            return q[k]
        for k in range(3):
            keys(o, "location", k, *chan(lambda r, k=k: round(loc(r, k), 5)))
        if kind != "POINT":
            for k in range(4):
                keys(o, "rotation_quaternion", k, *chan(lambda r, k=k: round(rot(r, k), 5)))
        if kind == "SUN":
            keys(o.data, "energy", 0, *chan(lambda r: r[9] * sun_gain))
        else:
            keys(o.data, "energy", 0, *chan(lambda r: r[9] * 4 * math.pi / 1e4 * gain))
        for k in range(3):
            keys(o.data, "color", k, *chan(lambda r, k=k: r[6 + k]))
        if kind == "SPOT":
            keys(o.data, "spot_size", 0, *chan(lambda r: min(math.pi, 2 * r[11])))
            keys(o.data, "spot_blend", 0, *chan(lambda r: min(1.0, r[12])))
        if rows[0][10] > 0:
            o.data.use_custom_distance = True
            o.data.cutoff_distance = rows[0][10] * 0.01
        out[L["id"]] = o
    return out
