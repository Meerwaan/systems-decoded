"""Matières de studio : scans PBR (Poly Haven / ambientCG, CC0) posés en coordonnées monde, peintures, verre,
caoutchouc, émission ; et l'état du film (`SD_State`, un groupe de nœuds dont chaque sortie est un nombre du monde
— place, dig, go… — animé image par image) que toute matière peut lire.

    m = scan("route", polyhaven_tex("asphalt_02"), scale=2.0)        # 2 m de scan par répétition
    m = paint("mat", (0.2, 0.2, 0.22), rough=0.5, metal=0.3, coat=0.2)
    st = state_node(m.node_tree)  → st.outputs["place"]
Pièges : un nœud Mix de Blender 5 a une entrée A/B par type (prendre celle qui est `enabled`) ; une texture en
coordonnées objet sur un objet tourné file en stries (projection BOX, ou coordonnées monde).
"""
import bpy, os

LIN = lambda c: tuple(((x / 255.0) if isinstance(x, int) else x) for x in c)


def S(n, name):
    return next(x for x in n.inputs if x.name == name and x.enabled)


def O(n, name):
    return next(x for x in n.outputs if x.name == name and x.enabled)


def node(nt, kind, loc=(0, 0), **inputs):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in inputs.items():
        S(n, k).default_value = v
    return n


def img(path, colour=True):
    im = bpy.data.images.load(path, check_existing=True)
    if not colour:
        im.colorspace_settings.name = "Non-Color"
    return im


def new(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = node(nt, "ShaderNodeOutputMaterial", (900, 0))
    bsdf = node(nt, "ShaderNodeBsdfPrincipled", (500, 0))
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    return m, nt, bsdf


def mix(nt, a, b, fac, kind="RGBA", blend="MIX", loc=(0, 0)):
    """a, b, fac: sockets or values."""
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = kind
    n.blend_type = blend
    n.location = loc
    ins = [i for i in n.inputs if i.enabled]
    for sock, v in zip(ins, (fac, a, b)):
        if hasattr(v, "is_output"):
            nt.links.new(v, sock)
        else:
            sock.default_value = v
    return next(o for o in n.outputs if o.enabled)


def math(nt, op, a, b=None, c=None, loc=(0, 0), clamp=False):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    n.use_clamp = clamp
    n.location = loc
    for sock, v in zip(n.inputs, (a, b, c)):
        if v is None:
            continue
        if hasattr(v, "is_output"):
            nt.links.new(v, sock)
        else:
            sock.default_value = v
    return n.outputs[0]


def world_xy(nt, scale, loc=(-1400, 0), rot=0.0):
    """World position (metres) → texture coordinates, `scale` metres per repeat, on the ground plane."""
    geo = node(nt, "ShaderNodeNewGeometry", loc)
    mp = node(nt, "ShaderNodeMapping", (loc[0] + 200, loc[1]))
    mp.inputs["Scale"].default_value = (1 / scale,) * 3
    mp.inputs["Rotation"].default_value = (0, 0, rot)
    nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    return mp.outputs["Vector"], geo


def tex_set(nt, tex, vec, x=-900, y=0, box=False, maps=("diff", "rough", "nor")):
    """A scan's maps → {"diff": colour socket, "rough": value socket, "nor": normal socket}."""
    out = {}
    for i, k in enumerate(maps):
        if k not in tex:
            continue
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = img(tex[k], k == "diff")
        n.location = (x, y - 280 * i)
        n.interpolation = "Cubic" if k == "nor" else "Linear"
        if box:
            n.projection = "BOX"
            n.projection_blend = 0.3
        nt.links.new(vec, n.inputs["Vector"])
        if k == "nor":
            nm = node(nt, "ShaderNodeNormalMap", (x + 300, y - 280 * i))
            nt.links.new(n.outputs["Color"], nm.inputs["Color"])
            out[k] = nm
        else:
            out[k] = n.outputs["Color"]
    return out


def scan(name, tex, scale=2.0, tint=(1, 1, 1), rough_mul=1.0, rough_add=0.0, normal=1.0, box=False, metal=0.0):
    """A scanned surface laid in world coordinates (ground: xy; walls and objects: box)."""
    m, nt, bsdf = new(name)
    if box:
        geo = node(nt, "ShaderNodeNewGeometry", (-1400, 0))
        mp = node(nt, "ShaderNodeMapping", (-1200, 0))
        mp.inputs["Scale"].default_value = (1 / scale,) * 3
        nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
        vec = mp.outputs["Vector"]
    else:
        vec, _ = world_xy(nt, scale)
    t = tex_set(nt, tex, vec, box=box)
    col = mix(nt, t["diff"], (*tint, 1), 1.0, blend="MULTIPLY", loc=(100, 200))
    nt.links.new(col, bsdf.inputs["Base Color"])
    if "rough" in t:
        r = math(nt, "MULTIPLY_ADD", t["rough"], rough_mul, rough_add, loc=(100, 0), clamp=True)
        nt.links.new(r, bsdf.inputs["Roughness"])
    if "nor" in t:
        t["nor"].inputs["Strength"].default_value = normal
        nt.links.new(t["nor"].outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = metal
    return m


def paint(name, color, rough=0.5, metal=0.0, coat=0.0, coat_rough=0.05, noise=0.0):
    """A painted or plain surface; `noise` adds a faint unevenness to the roughness (real paint is never uniform)."""
    m, nt, bsdf = new(name)
    bsdf.inputs["Base Color"].default_value = (*color[:3], 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    if noise:
        geo = node(nt, "ShaderNodeNewGeometry", (-900, -200))
        nz = node(nt, "ShaderNodeTexNoise", (-700, -200), Scale=60.0, Detail=6.0)
        nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
        r = math(nt, "MULTIPLY_ADD", nz.outputs["Fac"], noise * 2, rough - noise, loc=(-300, -200), clamp=True)
        nt.links.new(r, bsdf.inputs["Roughness"])
    return m


def emission(name, color, strength=1.0):
    m, nt, bsdf = new(name)
    bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
    bsdf.inputs["Emission Color"].default_value = (*color[:3], 1)
    bsdf.inputs["Emission Strength"].default_value = strength
    bsdf.inputs["Roughness"].default_value = 0.3
    return m


def glass(name, tint=(1, 1, 1), rough=0.02, ior=1.5):
    m, nt, bsdf = new(name)
    bsdf.inputs["Base Color"].default_value = (*tint, 1)
    bsdf.inputs["Transmission Weight"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["IOR"].default_value = ior
    return m


# ───────────────────────── the film's state, readable by any material ─────────────────────────

def state_group(keys):
    """`SD_State`: one output per number of the world; each a Value node the bridge keys frame by frame."""
    ng = bpy.data.node_groups.get("SD_State")
    if ng:
        return ng
    ng = bpy.data.node_groups.new("SD_State", "ShaderNodeTree")
    out = ng.nodes.new("NodeGroupOutput")
    for i, k in enumerate(keys):
        ng.interface.new_socket(k, in_out="OUTPUT", socket_type="NodeSocketFloat")
        v = ng.nodes.new("ShaderNodeValue")
        v.name = v.label = k
        v.location = (-300, -60 * i)
        ng.links.new(v.outputs[0], out.inputs[k])
    return ng


def state_node(nt, loc=(-1400, 600)):
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = bpy.data.node_groups["SD_State"]
    g.location = loc
    return g


def principled(m):
    if not m.use_nodes:
        return None
    return next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
