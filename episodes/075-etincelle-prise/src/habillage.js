// DOSSIER 075 — L'étincelle de la prise : THE LIVING ROOM'S LIFE (the decorator's file, docs/recette-decorateur.md).
// salon.js is a real living room, painted, lit by the low autumn sun through the french window (docs/standard-064.md
// points 2, 3). What it lacked is what a living room has on the evening you vacuum it. Each touch has its reason:
//
//   1. THE PLAID over the right seat's backrest, its fall lying on the seat: someone sits here every evening, wrapped up.
//      Seen in the sofa shots (the lamp, the sofa); out of A2.
//   2. TWO CUSHIONS against the backrest, one at each end (slate blue on the left, linen on the right): a sofa lived in. The
//      left one is the only touch in A2 — dark, above the vacuum's lacquer, never brighter than it.
//   3. THE BOOK left open face-down on the left seat: you put it down to vacuum. Seen in the sofa shots.
//   4. THE RUG on the parquet, the vacuum's brush ON it: that is what you are vacuuming. Seen in the room / wide shots (the
//      parquet's foreground), the brush lying on its pile. Clear of the vacuum's body, the cord and the plinth (z ≥ 86).
//   5. THE FRAME above the sofa (x 208 … 272, y 104 … 152): a dusk print someone hung — the sofa wall of a home, not a set.
//      Seen in the sofa shots only: the empty wall of the room / wide shots stays bare (any frame there falls under the
//      header: below the header those shots see the wall only under y ≈ 80, too low to hang anything).
//   (tried and taken out: a snake plant by the french window — in the corner it read as stray dark strokes at the frame's
//   edge in climaxWide; nearer (x −170) its blades' shadows ate the sun patch behind the socket: « éclairé » 45 → 31 %.)
//
// WHERE NOTHING GOES: nothing on, behind or in front of the socket and the plug (the wall x −40 … 40 below y 90), nothing on
// the cord's path along the plinth, nothing on the vacuum, its hose or its tube. Nothing shines, nothing emits, no neon.
// MATTER: solid and painted like the room (the 064 standard: « un vrai lieu », never X-ray glass). Their own material takes
// the studio key turned down like salon.js's surfaces (`uKey`); the sun spot and the lamp's cones at full. What stands on
// the room's surfaces (rug, frame) dims with `room` like them (0.3 + 0.7·room); what lies on the sofa follows the
// sofa (not dimmed). No number of their own.
//
//   dressSalon() → { group, update(P) }   P: salon.js's P (room)
import * as THREE from "three";
import { box, cyl } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ─────────────────────────────────────────── the props' paint (salon.js's half-light) */

const DIM_ROOM = { value: 1 }; // what stands on the room's surfaces
const DIM_NONE = { value: 1 }; // what lies on the sofa (salon.js does not dim the sofa)
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
/** Painted, lit like the room: `key` the share of the studio's directional lights it takes (the sun and the lamp at full). */
function paint(color, o = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color, map: o.map ?? null, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide, vertexColors: !!o.vertex,
  });
  mat.envMapIntensity = o.env ?? 0.25;
  mat.userData.finish = false;
  const uKey = { value: o.key ?? 0.5 };
  const dim = o.room ? DIM_ROOM : DIM_NONE;
  mat.onBeforeCompile = (s) => {
    s.uniforms.uKey = uKey;
    s.uniforms.uDim = dim;
    s.fragmentShader =
      "uniform float uDim, uKey;\n" +
      s.fragmentShader
        .replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= uDim;")
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd075-dress" + (o.vertex ? "-v" : "") + (o.map ? "-m" : "");
  return mat;
}

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ─────────────────────────────────────────── soft things */

/** A cushion W × H, T thick at its middle, pinched to its seam at the edges (front along +z, centred). */
function cushionGeo(W, H, T) {
  const g = new THREE.BoxGeometry(1, 1, 1, 18, 18, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2; // −1 … 1
    const fx = 1 - Math.pow(Math.abs(x), 5), fy = 1 - Math.pow(Math.abs(y), 5);
    const puff = Math.sqrt(Math.max(0, fx * fy));
    const waist = 1 - 0.07 * (1 - y * y) * Math.abs(x) - 0.07 * (1 - x * x) * Math.abs(y); // the sides draw in a little
    p.setXYZ(i, (x * W) / 2 * (1 - 0.07 * (1 - y * y)) * waist, (y * H) / 2 * (1 - 0.07 * (1 - x * x)), (z * T) / 2 * (0.12 + 0.88 * puff));
  }
  g.computeVertexNormals();
  return g;
}

/** A cloth along a path in the (z, y) plane, from x0 to x1: soft folds that open where it hangs. Colours along s (0 … 1). */
function drapeGeo(path, x0, x1, { nx = 28, ns = 60, fold = 1.2, band }) {
  const curve = new THREE.CatmullRomCurve3(path.map(([z, y]) => new THREE.Vector3(0, y, z)), false, "catmullrom", 0.3);
  const g = new THREE.PlaneGeometry(1, 1, nx, ns);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const pt = new THREE.Vector3(), tan = new THREE.Vector3(), nrm = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, s = 0.5 - p.getY(i);
    curve.getPointAt(s, pt);
    curve.getTangentAt(s, tan);
    nrm.set(0, -tan.z, tan.y); // the cloth's outward side (toward the room / up)
    const hang = Math.abs(tan.y); // folds open where the cloth falls
    const f = fold * hang * (0.55 + 0.45 * Math.sin(u * Math.PI * 5.2 + s * 3.1)) * Math.sin(Math.PI * Math.min(1, s * 1.4));
    const edge = 0.6 * Math.sin(u * Math.PI) * (s > 0.92 ? (s - 0.92) * 12 : 0); // the free hem lifts a little
    p.setXYZ(i, x0 + u * (x1 - x0) + 0.4 * Math.sin(s * 9), pt.y + nrm.y * (f + edge), pt.z + nrm.z * (f + edge));
    const c = band(u, s);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function dressSalon() {
  const group = new THREE.Group();
  group.name = "habillage";
  const add = (geo, mat, parent = group, { cast = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* 1 · the plaid over the right seat's backrest (salon.js buildSofa: seat x 240.6 … 283.4, top y 44; backrest front face
     z 37.2 at y 43 … z 29.6 at y 90, its top z 11 … 30 at y 87 … 90): over the top, down the front face, its fall on the seat */
  {
    const camel = new THREE.Color(0x76634c), cream = new THREE.Color(0xb3a78f), dark = new THREE.Color(0x4f4132);
    const band = (u, s) => {
      const edge = Math.min(u, 1 - u);
      if (edge < 0.035) return dark; // the selvedge
      const sb = (s * 6.2) % 1; // wide woven bands across the length, soft
      return sb > 0.82 && sb < 0.9 ? cream : camel;
    };
    const path = [[13, 80], [17, 89.5], [24, 92], [31.5, 88.5], [33.6, 74], [35.8, 58], [38.6, 46.4], [46, 45.4], [56, 45.6], [64, 46.2]];
    add(drapeGeo(path, 243, 268, { band, fold: 1.1 }), paint(0xffffff, { rough: 0.97, key: 0.7, vertex: true, double: true, env: 0.15 }));
  }

  /* 2 · two cushions against the backrests, one at each end of the sofa */
  {
    const blue = paint(0x3b4656, { rough: 0.95, key: 0.7, env: 0.15 });
    const linen = paint(0xa79c89, { rough: 0.95, key: 0.7, env: 0.15 });
    const left = add(cushionGeo(44, 44, 15), blue);
    left.position.set(219, 64.5, 44.5);
    left.rotation.set(-0.3, 0.12, 0.05, "YXZ");
    const right = add(cushionGeo(38, 38, 13), linen);
    right.position.set(273, 62, 46.5);
    right.rotation.set(-0.32, -0.18, -0.08, "YXZ");
  }

  /* 3 · the book left open face-down on the left seat (seat top y 44): two covers in a shallow tent, the pages' edges cream */
  {
    const bookG = new THREE.Group();
    const cover = paint(0x9a8e79, { rough: 0.7, key: 0.7, env: 0.2 }); // a greige paperback: it reads on the dark seat, never red
    const pages = paint(0xd8cdb6, { rough: 0.9, key: 0.7 });
    for (const sgn of [-1, 1]) {
      const half = new THREE.Group();
      add(box(14.6, 0.35, 22, 0.12).translate(sgn * 7.3, 0, 0), cover, half);
      add(box(13.8, 1.2, 21, 0.1).translate(sgn * 7.1, -0.75, 0), pages, half, { cast: false });
      half.rotation.z = -sgn * 11 * DEG;
      bookG.add(half);
    }
    add(cyl(0.9, 22, 0.1, 16).rotateX(Math.PI / 2), cover, bookG); // the spine, rounded
    bookG.position.set(214, 47.2, 70);
    bookG.rotation.y = 28 * DEG;
    group.add(bookG);
  }

  /* 4 · the rug on the parquet, the vacuum's brush on it (plan.js VAC.brush [165, 0, 160]): x 40 … 250, z 86 … 262 */
  {
    const RX0 = 40, RX1 = 250, RZ0 = 86, RZ1 = 262, T = 0.7;
    const r = rng(7501);
    const tex = canvasTex(1024, 860, (c, w, h) => {
      c.fillStyle = "#6d675f";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) { // the wool's mottle: soft, never a dot under the pixel
        const x = r() * w, y = r() * h, rr = 6 + r() * 22;
        c.fillStyle = r() < 0.5 ? "rgba(255,246,230,0.035)" : "rgba(30,24,18,0.05)";
        c.beginPath();
        c.arc(x, y, rr, 0, Math.PI * 2);
        c.fill();
      }
      const bw = w * 0.045, inset = w * 0.06; // a cream border band, inset from the edge (the rug's frame)
      c.strokeStyle = "rgba(205,193,170,0.85)";
      c.lineWidth = bw;
      c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
      c.strokeStyle = "rgba(60,52,44,0.6)";
      c.lineWidth = bw * 0.3;
      c.strokeRect(inset + bw * 1.3, inset + bw * 1.3, w - 2 * (inset + bw * 1.3), h - 2 * (inset + bw * 1.3));
    });
    const top = new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0).rotateX(-Math.PI / 2).translate((RX0 + RX1) / 2, T, (RZ0 + RZ1) / 2);
    add(top, paint(0xffffff, { map: tex, rough: 1, key: 0.45, room: true, env: 0.1 }), group, { cast: false });
    add(box(RX1 - RX0, T, RZ1 - RZ0, 0.3).translate((RX0 + RX1) / 2, T / 2 - 0.02, (RZ0 + RZ1) / 2),
      paint(0x4e4943, { rough: 1, key: 0.45, room: true, env: 0.1 }), group, { cast: false });
  }

  /* 5 · the frame on the back wall (z 0) above the sofa: oak moulding, a white mat, a dusk print */
  {
    const FX = 240, FY = 128, FW = 64, FH = 48, FD = 2.6, M = 2.6;
    const print = canvasTex(512, 660, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h * 0.62); // a muted dusk over low hills: no text, nothing bright
      sky.addColorStop(0, "#5b6068");
      sky.addColorStop(1, "#a8998a");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#4b4c4a";
      c.beginPath();
      c.moveTo(0, h * 0.62);
      for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (0.6 - 0.07 * Math.sin(x / w * 3.1 + 0.4) - 0.03 * Math.sin(x / w * 9)));
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.fill();
      c.fillStyle = "#33332f";
      c.beginPath();
      c.moveTo(0, h * 0.74);
      for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (0.72 - 0.05 * Math.sin(x / w * 2.2 + 2.0)));
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.fill();
    });
    const oak = paint(0x4a3524, { rough: 0.55, key: 0.5, room: true, env: 0.3 });
    const mat = paint(0xe2ddd2, { rough: 0.9, key: 0.4, room: true });
    const art = paint(0xffffff, { map: print, rough: 0.9, key: 0.4, room: true });
    for (const [w, h, x, y] of [[FW, M, FX, FY + FH / 2 - M / 2], [FW, M, FX, FY - FH / 2 + M / 2], [M, FH, FX - FW / 2 + M / 2, FY], [M, FH, FX + FW / 2 - M / 2, FY]]) {
      add(box(w, h, FD, 0.4).translate(x, y, FD / 2), oak);
    }
    add(new THREE.PlaneGeometry(FW - 2 * M, FH - 2 * M).translate(FX, FY, 0.9), mat, group, { cast: false });
    add(new THREE.PlaneGeometry(FW - 2 * M - 16, FH - 2 * M - 14).translate(FX, FY + 1, 1.0), art, group, { cast: false });
  }

  /* 6 · (retouche 13/12) between the socket and the vacuum, for the living room's shot from the sofa side (acte1 « Ton
     aspirateur tourne »): a pedestal table off the wall (z 28 … 56, the cord passes behind its foot) with a lit table lamp, and
     a small frame hung on the wall right of it (x 68 … 104, y 71 … 101). Clear of the socket's wall (x −40 … 40 below y 90) and of every shot that looks from −x (the
     hook, the slit, the climax: out of their frame). The lamp's light is short (distance 70): it never reaches the socket
     (≈ 90 cm) nor the vacuum: the hook's light is unchanged. */
  {
    const FX = 86, FY = 86, FW = 36, FH = 30, FD = 2.2, M = 2.4;
    const print = canvasTex(400, 520, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); // a warm evening over the sea, muted: nothing bright
      g.addColorStop(0, "#6b6a6c");
      g.addColorStop(0.55, "#b49a7c");
      g.addColorStop(0.56, "#58606a");
      g.addColorStop(1, "#3d434a");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(226,196,150,0.75)";
      c.beginPath();
      c.arc(w * 0.62, h * 0.5, w * 0.09, Math.PI, 0);
      c.fill();
    });
    const oak = paint(0x5a412b, { rough: 0.5, key: 0.55, room: true, env: 0.3 });
    const mat = paint(0xe2ddd2, { rough: 0.9, key: 0.45, room: true });
    const art = paint(0xffffff, { map: print, rough: 0.9, key: 0.45, room: true });
    for (const [w, h, x, y] of [[FW, M, FX, FY + FH / 2 - M / 2], [FW, M, FX, FY - FH / 2 + M / 2], [M, FH, FX - FW / 2 + M / 2, FY], [M, FH, FX + FW / 2 - M / 2, FY]]) {
      add(box(w, h, FD, 0.35).translate(x, y, FD / 2), oak);
    }
    add(new THREE.PlaneGeometry(FW - 2 * M, FH - 2 * M).translate(FX, FY, 0.8), mat, group, { cast: false });
    add(new THREE.PlaneGeometry(FW - 2 * M - 10, FH - 2 * M - 12).translate(FX, FY + 1, 0.9), art, group, { cast: false });
  }
  const TL = [60, 0, 42]; // the pedestal table's axis (its top r 14: x 46 … 74, z 28 … 56)
  const tableLamp = { shade: null, light: null };
  {
    const wood = paint(0x4a3422, { rough: 0.5, key: 0.55, room: true, env: 0.35 });
    const ceramic = paint(0x9c8f7c, { rough: 0.35, key: 0.6, room: true, env: 0.5 });
    const t = new THREE.Group();
    t.position.set(...TL);
    group.add(t);
    const noCast = { cast: false }; // the low sun rakes the wall toward the socket: the table never shades its patch
    add(cyl(10, 1.6, 0.4, 40).translate(0, 0.8, 0), wood, t, noCast);
    add(cyl(1.7, 42, 0.2, 24).translate(0, 22, 0), wood, t, noCast);
    add(cyl(14, 2.2, 0.6, 56).translate(0, 44, 0), wood, t, noCast);
    add(new THREE.SphereGeometry(5.2, 32, 20).scale(1, 1.15, 1).translate(0, 51, 0), ceramic, t, noCast); // the lamp's belly
    add(cyl(0.5, 8, 0.05, 12).translate(0, 60, 0), ceramic, t, noCast);
    const prof = [new THREE.Vector2(11, 63), new THREE.Vector2(8, 77)];
    const shade = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.95, emissive: 0xffcf98, emissiveIntensity: 0, side: THREE.DoubleSide });
    add(new THREE.LatheGeometry(prof, 56), shade, t, noCast);
    const light = new THREE.PointLight(0xffc995, 0, 70, 2);
    light.position.set(0, 68, 0);
    t.add(light);
    tableLamp.shade = shade;
    tableLamp.light = light;
  }

  return {
    group,
    /** P: salon.js's P (`room` dims what stands on the room's surfaces, like salon.js's uDim). Nothing allocated. */
    update(P) {
      DIM_ROOM.value = 0.3 + 0.7 * clamp01(P.room);
      const lp = Math.min(2.5, Math.max(0, P.lamp)) * (0.45 + 0.55 * clamp01(P.room)); // like the floor lamp (salon.js)
      tableLamp.shade.emissiveIntensity = 0.9 * lp;
      tableLamp.light.intensity = 900 * lp;
    },
  };
}
