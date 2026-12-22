// DOSSIER 080 — THE LAUNDRY ROOM AND THE MACHINE: the hero, whole, painted, in a real room in the evening.
//   buildBuanderie() → { group, door, A, update(p, time, px) }
//     group   at the origin, never moved          door   the door's Group, pivoting on DOOR.hingeX (the hook is verrou.js's)
//     A       porthole drum handle panel socket plug lamp lock
//     p       place lamp angle spin tremble door pane power plug   (angle: turns, worked out by world.js)
// THE SURFACES are drawn in world centimetres by small patches on the standard material (`paint`): tiles, joints, enamel's
// gradient, perforation. THE FLOOR mirrors the machine analytically (the eye's ray, mirrored, meets the front at z = 30).
// THE LAUNDRY is one sheet in polar coordinates (`WASH`): a thickness h(θ, z) against the drum — flung round it and streaked at
// `spin` 1, folded garments when it slows, a heap at the bottom at 0. One surface: no cut between the blur and the still.
import * as THREE from "three";
import { solid, glass, asShell, anchor, box, cyl, lathe, plate, placed, mergeGeometries } from "@kit/build3d.js";
import { ROOM, LAMP, CAB, PANEL, DOOR, HANDLE, DRUM, SOCKET, PLUG, LOCK, DEG } from "./plan.js";

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const f = (x) => Number(x).toFixed(4);

const NOISE = /* glsl */ `
  float bh1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 bh2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  float bn(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3.0 - 2.0 * u);
    return mix(mix(bh1(i), bh1(i + vec2(1, 0)), u.x), mix(bh1(i + vec2(0, 1)), bh1(i + vec2(1, 1)), u.x), u.y); }
`;
/** Patches a standard material: GLSL run at the colour, roughness, normal and emission steps, `vBW` the point in world centimetres. */
let serial = 0;
function paint(mat, { pars = "", vpars = "", begin = "", vertex = "", color = "", rough = "", normal = "", emit = "", lit = "", uniforms = {} }) {
  const key = `080-buanderie-${serial++}`;
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vBW;\n${vpars}`)
      .replace("#include <beginnormal_vertex>", begin || "#include <beginnormal_vertex>")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertex}`)
      .replace("#include <project_vertex>", `#include <project_vertex>\nvBW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vBW;\n${NOISE}${pars}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${color}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${rough}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${normal}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${emit}`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\n${lit}`);
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}
/** A solid without the kit's machining rings. */
const plain = (color, o) => { const m = solid(color, o); m.userData.finish = false; return m; };
const toView = (x, y, z) => `(viewMatrix * vec4(${x}, ${y}, ${z}, 0.0)).xyz`;

/* ───────────────────────────── tiles */
const TILE = /* glsl */ `
  // p: cm on the surface · size of a tile · how far each row is shifted. → joint (0–1), slope toward the joint, the tile's own number
  float tiling(vec2 p, vec2 size, float shift, float gap, out vec2 id, out vec2 slope) {
    vec2 aa = fwidth(p) + 1e-4;
    vec2 q = p / size; q.x += shift * mod(floor(q.y), 2.0); id = floor(q);
    vec2 c = fract(q) - 0.5, d = (0.5 - abs(c)) * size;
    slope = sign(c) * (1.0 - smoothstep(gap, gap + 0.7, d));
    vec2 j = (1.0 - smoothstep(vec2(gap) - aa, vec2(gap) + aa, d)) * clamp(vec2(gap) * 2.5 / aa, 0.0, 1.0);
    return max(j.x, j.y);
  }
`;

/** The wash. Its palette (linear): bed linen, a towel, a jumper, jeans — muted: only the lock is allowed the house's two colours. */
const WASH = /* glsl */ `
  uniform float uRot, uBlur, uFall;
  const float NC = 9.0; const float RD = ${f(DRUM.r + 0.3)};
  vec3 dye(float k) {
    k = fract(k);
    if (k < 0.24) return vec3(0.74, 0.66, 0.53);
    if (k < 0.40) return vec3(0.03, 0.06, 0.115);
    if (k < 0.54) return vec3(0.50, 0.29, 0.075);
    if (k < 0.70) return vec3(0.62, 0.62, 0.60);
    if (k < 0.82) return vec3(0.135, 0.045, 0.035);
    return vec3(0.09, 0.16, 0.215);
  }
  // the garment a point belongs to: distance to its middle, to the next garment, its number, where we are in it
  vec3 garment(vec2 g, out vec2 loc) {
    vec2 b = floor(g); float d1 = 9.0, d2 = 9.0, id = 0.0; loc = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = b + vec2(float(i), float(j)); vec2 k = vec2(mod(c.x, NC), c.y + 7.0);
      vec2 o = c + 0.15 + 0.7 * bh2(k) - g; float d = length(o);
      if (d < d1) { d2 = d1; d1 = d; id = bh1(k + 3.7); loc = o; } else if (d < d2) d2 = d;
    }
    return vec3(d1, d2, id);
  }
  float folds(vec2 loc, float id) {
    float a = id * 40.0; vec2 dir = vec2(cos(a), sin(a)), nrm = vec2(-dir.y, dir.x);
    float x = dot(loc, dir), y = dot(loc, nrm);
    return sin(x * (9.0 + 5.0 * id) + 2.4 * sin(y * 3.1 + a) + a) * 0.6 + sin(x * 19.0 - y * 6.0 + 1.7 * sin(y * 7.0) + a * 2.0) * 0.28;
  }
  vec2 round_(float tc, float w) { return vec2(tc / 6.2831853 * NC, w * 2.7); }
  float pileOf(float th, float w) { return max(0.0, RD - (9.5 - 3.5 * (1.0 - smoothstep(0.3, 1.0, w))) / max(cos(th + 1.5707963 - 0.16), 0.04)) * (1.0 - smoothstep(0.62, 1.02, w)); }
  // in the heap the garments lie across it, seen from the door: no stretching down its front
  vec2 heaped(float th, float w) { float r = RD - pileOf(th, w); return vec2(cos(th) * r / 8.6 + 0.35, (sin(th) * r * 0.75 - w * 34.0 * 0.62) / 7.6); }
  // which of the two a point follows: garment by garment, as they land
  float landed(float th, float w) { return smoothstep(-0.12, 0.12, uFall * 1.3 - 0.15 - bn(vec2(th * 1.6 + 9.0, w * 2.5))); }
  float lumpOf(vec2 at) { vec2 loc; vec3 g = garment(at, loc); float seam = smoothstep(0.0, 0.42, g.y - g.x);
    return seam * (0.55 + 0.45 * (1.0 - smoothstep(0.1, 0.9, g.x))) + 0.15 * folds(loc, g.z) * seam; }
  float cloth(float th, float w) { // thickness against the drum, cm
    float tc = th + uRot;
    float lump = mix(lumpOf(round_(tc, w)), lumpOf(heaped(th, w)), landed(th, w));
    float swirl = 0.62 + 0.10 * cos(tc + 0.6) + 0.05 * sin(w * 21.0 + 0.8 * cos(tc)) + 0.03 * sin(w * 47.0);
    lump = mix(lump, swirl, uBlur);
    float ring = (1.0 - smoothstep(0.40, 1.0, w)) * (6.0 + 8.0 * lump);
    float pile = pileOf(th, w);
    pile += smoothstep(0.0, 5.0, pile) * (lump - 0.5) * 7.0 * (1.0 - smoothstep(0.8, 1.0, w));
    return mix(ring, pile, uFall);
  }
  vec3 washAt(float th, float w) { float r = RD - max(cloth(th, w), 0.0); return vec3(cos(th) * r, sin(th) * r, mix(${f(DRUM.z0 + 0.6)}, ${f(DRUM.z1 - 1.5)}, w)); }
`;

export function buildBuanderie() {
  const group = new THREE.Group();
  const mesh = (g, m, pos = [0, 0, 0], parent = group, { cast = true, receive = true } = {}) => {
    const o = new THREE.Mesh(g, m); o.position.set(...pos); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
  };
  const NOCAST = { cast: false }, NONE = { cast: false, receive: false };
  const U = { lamp: { value: 1 }, place: { value: 1 }, pane: { value: 0 }, rot: { value: 0 }, blur: { value: 1 }, fall: { value: 0 } };
  const DY = DOOR.centre[1], CY = DRUM.centre[1];

  /* ───────────────────────────── the floor: two tones of cement tile, satin; it mirrors the machine */
  const X0 = ROOM.x0, X1 = 215, floorZ = ROOM.z1 + 60;
  const floorMat = paint(plain(0xffffff, { rough: 0.42, env: 0.5 }), {
    uniforms: { uLamp: U.lamp, uPlace: U.place },
    pars: `${TILE} uniform float uLamp, uPlace; float gJoint; vec2 gId, gSlope;
      float under(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }`,
    color: /* glsl */ `
      gJoint = tiling(vBW.xz, vec2(${f(ROOM.tile)}), 0.0, 0.17, gId, gSlope);
      float tone = mod(gId.x + gId.y, 2.0), own = bh1(gId + 40.0);
      vec3 tint = mix(vec3(0.47, 0.43, 0.375), vec3(0.20, 0.185, 0.17), tone) * (0.88 + 0.24 * own);
      tint *= 0.90 + 0.2 * bn(vBW.xz * 0.55) * (0.6 + 0.8 * bn(vBW.xz * 3.1));
      float cab = under(vBW.xz, vec2(0.0, 1.5), vec2(29.0, 27.5));
      tint *= mix(0.10, 1.0, smoothstep(-3.0, 9.0, cab));
      diffuseColor.rgb = mix(tint, vec3(0.075, 0.07, 0.065), gJoint);`,
    lit: `reflectedLight.directSpecular *= 0.12;`, // the kit's back light, mirrored at a grazing angle, burnt the tiles white
    rough: `roughnessFactor = mix(0.36 + 0.14 * bn(vBW.xz * 0.8), 0.95, gJoint);`,
    normal: `normal = normalize(normal + ${toView("gSlope.x", "0.0", "gSlope.y")} * 0.16);`,
    emit: /* glsl */ `
      {
        vec3 eye = normalize(vBW - cameraPosition);
        vec2 lean = (bh2(gId + 9.0) - 0.5) * 0.022 + gSlope * 0.03;
        vec3 ray = reflect(eye, normalize(vec3(lean.x, 1.0, lean.y)));
        float fres = 0.10 + 0.90 * pow(clamp(1.0 - max(-eye.y, 0.0), 0.0, 1.0), 2.6);
        float t = (30.0 - vBW.z) / min(ray.z, -1e-3);
        if (t > 0.0 && ray.z < 0.0) {
          vec3 h = vBW + ray * t; float soft = 0.5 + 0.045 * t;
          float body = (1.0 - smoothstep(-soft, soft, abs(h.x) - 29.6)) * smoothstep(2.0 - soft, 3.5 + soft, h.y) * (1.0 - smoothstep(84.0 - soft, 85.0 + soft, h.y));
          float d = length(h.xy - vec2(0.0, ${f(DY)}));
          float ringB = 1.0 - smoothstep(22.0 - soft, 22.0 + soft, d), disc = 1.0 - smoothstep(16.0 - soft, 16.0 + soft, d);
          vec3 c = vec3(0.33, 0.315, 0.29) * uPlace * mix(0.7, 1.0, clamp(h.y / 85.0, 0.0, 1.0));
          c = mix(c, vec3(0.12) * uPlace, ringB);
          c = mix(c, vec3(1.0, 0.74, 0.44) * (0.55 + 0.5 * smoothstep(4.0, 15.0, d)) * uLamp * 1.15, disc);
          totalEmissiveRadiance += c * body * fres * (1.0 - smoothstep(0.0, 0.9, gJoint)) * 0.85;
        }
      }`,
  });
  mesh(new THREE.PlaneGeometry(X1 - X0 + 10, floorZ + 300).rotateX(-Math.PI / 2), floorMat, [(X0 + X1) / 2, 0, (floorZ - 300) / 2], group, NOCAST);

  /* ───────────────────────────── the walls: glazed tile to 112, paint above, sinking into the dark under the lamp's shade */
  const TOP = 112;
  const wallMat = (axis) => paint(plain(0xffffff, { rough: 0.5, env: 0.55 }), {
    pars: `${TILE} float gJoint, gTile; vec2 gId, gSlope;`,
    color: /* glsl */ `
      vec2 wp = vec2(${axis}, vBW.y - 8.0);
      gTile = 1.0 - smoothstep(${f(TOP)} - 0.1, ${f(TOP)} + 0.1, vBW.y);
      float skirt = 1.0 - smoothstep(7.9, 8.1, vBW.y);
      gJoint = tiling(wp, vec2(20.0, 10.4), 0.5, 0.13, gId, gSlope) * gTile * (1.0 - skirt); gSlope *= gTile;
      float own = bh1(gId + 11.0);
      vec3 glaze = vec3(0.285, 0.30, 0.28) * (0.80 + 0.40 * own) * (0.94 + 0.12 * bn(wp * 0.35));
      vec3 wallc = vec3(0.17, 0.155, 0.135) * (0.94 + 0.12 * bn(wp * 0.9));
      vec3 c = mix(wallc, mix(glaze, vec3(0.12, 0.115, 0.105), gJoint), gTile);
      c = mix(c, vec3(0.09, 0.088, 0.082), skirt);
      c = mix(c, vec3(0.32, 0.31, 0.28), smoothstep(${f(TOP)} - 2.6, ${f(TOP)} - 2.4, vBW.y) * gTile);
      c *= mix(1.0, 0.13, smoothstep(78.0, 180.0, vBW.y));
      diffuseColor.rgb = c * mix(0.55, 1.0, smoothstep(0.0, 26.0, vBW.y));`,
    rough: `roughnessFactor = mix(0.9, mix(0.20 + 0.10 * bh1(gId), 0.95, gJoint), gTile);`,
    normal: axis === "vBW.x"
      ? `normal = normalize(normal + (${toView("gSlope.x", "gSlope.y", "0.0")} * 0.22 + ${toView("bh1(gId) - 0.5", "bh1(gId + 5.0) - 0.5", "0.0")} * 0.05) * gTile);`
      : `normal = normalize(normal + ${toView("0.0", "gSlope.y", "gSlope.x")} * 0.22 * gTile);`,
  });
  const way = { x0: 138, x1: 206, y: 206 }; // the doorway to the corridor
  const back = new THREE.Shape([[X0, 0], [way.x0, 0], [way.x0, way.y], [way.x1, way.y], [way.x1, 0], [X1, 0], [X1, ROOM.h], [X0, ROOM.h]].map(([x, y]) => new THREE.Vector2(x, y)));
  const sideMat = wallMat("vBW.z");
  mesh(new THREE.ExtrudeGeometry(back, { depth: 12, bevelEnabled: false }), wallMat("vBW.x"), [0, 0, ROOM.wallZ - 12]);
  mesh(new THREE.BoxGeometry(2, ROOM.h, 330), sideMat, [X0 - 1, ROOM.h / 2, 130], group, NOCAST);
  mesh(new THREE.BoxGeometry(2, ROOM.h, 130), sideMat, [X1 + 1, ROOM.h / 2, 30], group, NOCAST);

  /* the doorway: a painted frame, the door ajar on a darker corridor, the last of the daylight at its end */
  const wood = plain(0x8c867b, { rough: 0.5 });
  for (const x of [way.x0 - 3.5, way.x1 + 3.5]) mesh(box(8, way.y + 6, 2.4, 0.6), wood, [x, (way.y + 6) / 2, ROOM.wallZ + 1]);
  mesh(box(way.x1 - way.x0 + 15, 8, 2.4, 0.6), wood, [(way.x0 + way.x1) / 2, way.y + 4, ROOM.wallZ + 1]);
  const leaf = new THREE.Group(); leaf.position.set(way.x1, 0, ROOM.wallZ - 10); leaf.rotation.y = 62 * DEG; group.add(leaf);
  mesh(box(70, 202, 3.6, 0.5), wood, [-35, 102.5, 0], leaf);
  mesh(cyl(1, 11, 0.4).rotateZ(Math.PI / 2), plain(0xaaaeb0, { rough: 0.35, metal: 0.45 }), [-62, 100, 4], leaf);
  const hallMat = plain(0x4d4a45, { rough: 0.9 });
  for (const x of [100, 226]) mesh(new THREE.BoxGeometry(2, ROOM.h, 230), hallMat, [x, ROOM.h / 2, -160]);
  mesh(new THREE.BoxGeometry(140, ROOM.h, 2), hallMat, [163, ROOM.h / 2, -275]);
  const dusk = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7d8b97).multiplyScalar(0.55), fog: false });
  for (const [x, y] of [[128, 118], [155, 118], [128, 165], [155, 165]]) mesh(new THREE.BoxGeometry(25, 45, 1), dusk, [x, y, -273.5], group, NONE);
  const hallLight = new THREE.PointLight(0x9fb0c0, 9000, 260, 2); hallLight.position.set(150, 140, -245); group.add(hallLight);

  /* ───────────────────────────── the machine: enamelled steel, its tone turning from the lit top to the floor */
  const PANEW = { x0: 19.8, x1: 29, y0: 38, y1: 54 };
  const paneSd = /* glsl */ `float paneSd(vec2 p) { vec2 d = abs(p - vec2(${f((PANEW.x0 + PANEW.x1) / 2)}, 46.0)) - vec2(${f((PANEW.x1 - PANEW.x0) / 2 - 0.8)}, 7.2); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.8; }`;
  const enamel = (pierced) => paint(plain(0xf1efe9, { rough: 0.34, coat: 0.7, coatRough: 0.16, env: 0.9 }), {
    uniforms: { uPane: U.pane },
    pars: `uniform float uPane; ${paneSd}`,
    color: /* glsl */ `
      ${pierced ? "if (uPane > 0.002 && paneSd(vBW.xy) < 0.0) discard;" : ""}
      diffuseColor.rgb *= mix(0.60, 1.0, smoothstep(0.0, 62.0, vBW.y)) * (0.985 + 0.03 * bn(vBW.xy * 0.2));
      { float rr = length(vBW.xy - vec2(0.0, ${f(DY)})); diffuseColor.rgb *= 1.0 - 0.45 * exp(-max(rr - 21.5, 0.0) / 1.5) * step(29.0, vBW.z); }`,
  });
  const white = enamel(false), frontMat = enamel(true);
  const steel = solid(0xb9bdc0, { rough: 0.32, metal: 0.45 });
  const chrome = plain(0xd9dcde, { rough: 0.16, metal: 0.5, env: 1.6 });
  const dark = plain(0x15171a, { rough: 0.7 });
  const plastic = plain(0x2b2f33, { rough: 0.45, coat: 0.4 });
  // a rounded rectangle, no point twice, its radius never under the bevel: ExtrudeGeometry would fill its holes
  const rect = (x0, y0, x1, y1, r = 0.6) => {
    const o = [];
    for (const [cx, cy, q] of [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]]) for (let i = 0; i <= 6; i++) { const a = ((q + i / 6) * Math.PI) / 2; o.push(new THREE.Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
    return new THREE.Shape(o);
  };
  // a round hole, no point twice: a doubled one breaks the bevel
  const ringHole = (x, y, r, n) => new THREE.Path(Array.from({ length: n }, (_, i) => new THREE.Vector2(x + r * Math.cos((-i / n) * TAU), y + r * Math.sin((-i / n) * TAU))));
  const fz = CAB.z1;
  { // the shell: sides pressed with a long rib, back, worktop, feet
    for (const s of [-1, 1]) {
      mesh(box(1.6, 72, 54, 0.6), white, [s * 29.2, 46.5, 0]);
      mesh(box(0.7, 50, 38, 0.34), white, [s * 30, 46, -1]);
    }
    mesh(new THREE.BoxGeometry(58, 78, 1), dark, [0, 43, CAB.z0 + 0.5]);
    mesh(box(60.6, 2.5, 58, 1.0, 5), white, [0, CAB.y1 - 1.25, 1.4]);
    for (const [y, h] of [[73.6, 1], [10.4, 1.4], [82.4, 1]]) mesh(new THREE.BoxGeometry(57, h, 4), dark, [0, y, fz - 4]);
    for (const x of [-24, 24]) for (const z of [-20, 23]) mesh(cyl(2.3, 2.6, 0.3), dark, [x, 1.3, z]);
    // the plinth, its filter hatch
    mesh(plate(rect(-29.6, 2.7, 29.6, 10.0, 0.9), 3, { bevel: 0.6, round: 3 }), white, [0, 0, fz - 4]);
    mesh(plate(rect(14, 3.6, 25, 9.2, 1), 0.7, { bevel: 0.25 }), white, [0, 0, fz - 1.1]);
    mesh(box(3.6, 0.7, 0.5, 0.2), dark, [19.5, 8.2, fz - 0.45]);
    // the front, pierced by the porthole (the lock's window is cut in its shader)
    const front = rect(-30, 10.7, 30, 73.3, 1.5);
    front.holes.push(ringHole(0, DY, 19, 144));
    const m = mesh(plate(front, 4, { bevel: 1.2, round: 6, curveSegments: 72 }), frontMat, [0, 0, fz - 4]);
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    depth.onBeforeCompile = (s) => {
      s.uniforms.uPane = U.pane;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBW;").replace("#include <project_vertex>", "#include <project_vertex>\nvBW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vBW; uniform float uPane; ${paneSd}`).replace("#include <map_fragment>", "#include <map_fragment>\nif (uPane > 0.4 && paneSd(vBW.xy) < 0.0) discard;");
    };
    depth.customProgramCacheKey = () => "080-buanderie-front-depth";
    m.customDepthMaterial = depth;
    // the control panel, a hair proud
    mesh(plate(rect(-30, 74.0, 30, 82.1, 1.4), 4.6, { bevel: 1.1, round: 6 }), white, [0, 0, fz - 4]);
  }
  /* the window round the lock: the sheet that turns to glass, the bright edge of the cut steel */
  const paneMat = enamel(false); paneMat.transparent = true; paneMat.depthWrite = false;
  const pane = mesh(new THREE.ShapeGeometry(rect(PANEW.x0, PANEW.y0, PANEW.x1, PANEW.y1, 0.8)), paneMat, [0, 0, fz], group, NOCAST);
  const cutMat = plain(0xffffff, { rough: 0.3, metal: 0.2 }); cutMat.transparent = true;
  const cutShape = rect(PANEW.x0 - 0.35, PANEW.y0 - 0.35, PANEW.x1 + 0.35, PANEW.y1 + 0.35, 1.1);
  cutShape.holes.push(new THREE.Path(rect(PANEW.x0, PANEW.y0, PANEW.x1, PANEW.y1, 0.8).getPoints().reverse()));
  const cut = mesh(plate(cutShape, 1.1, { bevel: 0.08 }), cutMat, [0, 0, fz - 0.95], group, NOCAST);
  const slot = mesh(plate(rect(20.6, 44.2, 22.2, 47.8, 0.5), 0.1, { bevel: 0.03 }), dark, [0, 0, fz - 0.04], group, NOCAST);

  { // drawer, knob, screen, buttons — no text, no brand
    const pz = fz + 0.6, py = 78.05, KX = -3.4;
    mesh(plate(rect(-28.4, 75.2, -10.6, 80.9, 0.9), 0.9, { bevel: 0.4, round: 3 }), white, [0, 0, pz - 0.35]);
    mesh(plate(rect(-28.75, 74.85, -10.25, 81.25, 1.1), 0.12, { bevel: 0.03 }), dark, [0, 0, pz - 0.08]);
    mesh(box(8, 1.1, 0.7, 0.3), dark, [-19.5, 75.9, pz + 0.35]);
    mesh(cyl(3.75, 0.3, 0.1).rotateX(Math.PI / 2), dark, [KX, py, pz + 0.1]);
    mesh(lathe([[0, 0], [3.3, 0], [3.0, 2.1], [2.5, 2.5], [0, 2.5]], 72, { bevel: 0.25, round: 3 }).rotateX(Math.PI / 2), chrome, [KX, py, pz + 0.2]);
    mesh(box(0.35, 1.7, 0.2, 0.08), dark, [KX + 0.75, py + 1.45, pz + 2.7]).rotation.z = -28 * DEG;
    const ticks = [];
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ticks.push(placed(new THREE.BoxGeometry(0.16, 0.5, 0.06), { pos: [KX + 4.15 * Math.sin(a), py + 4.15 * Math.cos(a) * 0.86, pz + 0.03], rotZ: -a })); }
    mesh(mergeGeometries(ticks), dark, [0, 0, 0], group, NOCAST);
    mesh(plate(rect(3.2, 75.6, 16.4, 80.5, 0.6), 0.35, { bevel: 0.12 }), plain(0x0b0d0f, { rough: 0.12, coat: 1, coatRough: 0.05 }), [0, 0, pz - 0.05]);
    for (let i = 0; i < 3; i++) mesh(box(1.9, 0.9, 0.5, 0.25), steel, [22.6 + i * 2.5, py, pz + 0.15]);
  }
  const runMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5cffb0).multiplyScalar(1.6) });
  const runOff = plain(0x1d2a24, { rough: 0.4 });
  const run = mesh(cyl(0.55, 0.4, 0.12, 24).rotateX(Math.PI / 2), runMat, [PANEL.light[0] - 0.6, 78.05, fz + 0.75], group, NONE);

  /* ───────────────────────────── inside: tub, bellows, drum, the wash */
  mesh(new THREE.CylinderGeometry(26, 26, 38, 64, 1, true).rotateX(Math.PI / 2), plain(0x15171a, { rough: 0.7, double: true }), [0, CY, -1.5]);
  mesh(new THREE.RingGeometry(18.6, 26, 72), plain(0x2a2d30, { rough: 0.8 }), [0, CY, 17.6]);
  const rubber = paint(plain(0x565b5e, { rough: 0.75, double: true }), { // the grime of years: a darker line in the fold
    color: `{ float k = smoothstep(17.6, 18.9, length(vBW.xy - vec2(0.0, ${f(DY + 0.3)}))); diffuseColor.rgb *= mix(0.95, 0.62, k) * (0.85 + 0.3 * bn(vec2(atan(vBW.y - 46.0, vBW.x) * 6.0, vBW.z))); }`,
  });
  const bellows = mesh(lathe([[18.4, 17], [19.0, 19], [17.3, 20.6], [19.0, 22.4], [17.2, 24.2], [18.6, 26], [17.6, 27.6], [19.4, 28.6], [19.6, 30.2]], 128, { bevel: 0.5, round: 3 }).rotateX(Math.PI / 2), rubber, [0, DY + 0.3, 0], group, NOCAST);

  const drumMat = (body) => paint(plain(0xc9ced2, { rough: 0.36, metal: 0.35, double: true, env: 1.2 }), {
    uniforms: { uRot: U.rot, uBlur: U.blur, uLamp: U.lamp },
    pars: /* glsl */ `uniform float uRot, uBlur, uLamp; float gHole, gLit;
      float punched(vec2 p, float r) { vec2 q = p; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 c = fract(q) - 0.5; float d = length(c), aa = fwidth(p.y) + 1e-4; return (1.0 - smoothstep(r - aa, r + aa, d)) * clamp(0.6 / aa, 0.0, 1.0); }`,
    color: body,
    rough: `roughnessFactor = mix(roughnessFactor, 0.9, gHole);`,
    emit: `totalEmissiveRadiance += diffuseColor.rgb * gLit * uLamp;`,
  });
  // the barrel: holes in staggered rows, wiped into a satin grey as it spins
  mesh(new THREE.CylinderGeometry(DRUM.r, DRUM.r, DRUM.z1 - DRUM.z0, 160, 1, true).rotateX(Math.PI / 2), drumMat(/* glsl */ `
    float th = atan(vBW.y - ${f(CY)}, vBW.x) + uRot;
    gHole = punched(vec2(th / 6.2831853 * 92.0, vBW.z / 1.6), 0.27) * (1.0 - uBlur);
    diffuseColor.rgb *= mix(1.0, 0.05, gHole) * mix(1.0, 0.86, uBlur);
    gLit = 0.05 * (1.0 - gHole);`), [0, CY, (DRUM.z0 + DRUM.z1) / 2], group, NOCAST);
  // its back: a pressed star, holes between the arms; spun, the turned metal's two fans of light that never move
  mesh(new THREE.CircleGeometry(DRUM.r, 128), drumMat(/* glsl */ `
    vec2 dp = vBW.xy - vec2(0.0, ${f(CY)}); float rr = length(dp), th0 = atan(dp.y, dp.x), th = th0 + uRot;
    float arm = 0.5 + 0.5 * cos(3.0 * th), star = smoothstep(0.62, 0.74, arm + 0.25 * (1.0 - smoothstep(4.0, 12.0, rr)) - 0.1 * smoothstep(14.0, 22.0, rr));
    float still = 1.0 - uBlur;
    gHole = punched(vec2(th / 6.2831853 * max(floor(rr / 1.7), 1.0) * 6.0, rr / 1.7), 0.26) * smoothstep(5.0, 6.0, rr) * (1.0 - star) * still;
    float lip = (smoothstep(0.50, 0.62, arm) - smoothstep(0.74, 0.90, arm)) * smoothstep(3.0, 7.0, rr) * still;
    float fan = pow(clamp(abs(cos(th0 - 0.95)), 0.0, 1.0), 14.0) + 0.6 * pow(clamp(abs(cos(th0 + 0.75)), 0.0, 1.0), 22.0);
    float rings = 0.90 + 0.14 * bn(vec2(rr * 3.0, 1.0)) + 0.06 * sin(rr * 2.1);
    diffuseColor.rgb *= mix(1.0, 0.05, gHole) * (1.0 + 0.25 * lip) * mix(1.0, rings, 0.4 + 0.6 * uBlur) * (1.0 - 0.45 * smoothstep(2.4, 2.8, rr) * (1.0 - smoothstep(3.4, 4.0, rr)));
    gLit = (0.05 + 0.28 * fan * smoothstep(1.0, 9.0, rr) * mix(0.5, 1.0, uBlur)) * (1.0 - gHole);`), [0, CY, DRUM.z0], group, NOCAST);
  mesh(lathe([[DRUM.r, 0], [DRUM.r, -1], [21.4, 0.4], [18.8, 1.1], [18.2, 0.5]], 128, { bevel: 0.3, round: 3 }).rotateX(Math.PI / 2), chrome, [0, CY, DRUM.z1 - 0.8], group, NOCAST);
  const lifters = new THREE.Group(); lifters.position.set(0, CY, 0); group.add(lifters);
  for (let i = 0; i < DRUM.lifters; i++) {
    const g = new THREE.Group(); g.rotation.z = (30 + i * 120) * DEG; lifters.add(g);
    mesh(plate([[-3.4, 0], [3.4, 0], [1.3, 4.6], [-1.3, 4.6]], 30, { bevel: 0.9, round: 4 }), steel, [0, -DRUM.r + 0.1, -16], g, NOCAST);
  }

  { // the wash: a sheet 420 × 64 in (θ, depth), shaped in the vertex shader
    const NT = 420, NW = 64, pos = new Float32Array((NT + 1) * (NW + 1) * 3), idx = [];
    for (let j = 0; j <= NW; j++) for (let i = 0; i <= NT; i++) { const k = (j * (NT + 1) + i) * 3; pos[k] = (i / NT) * TAU - Math.PI; pos[k + 1] = j / NW; }
    for (let j = 0; j < NW; j++) for (let i = 0; i < NT; i++) { const a = j * (NT + 1) + i; idx.push(a, a + NT + 1, a + 1, a + 1, a + NT + 1, a + NT + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
    const mat = paint(plain(0xffffff, { rough: 0.95, double: true, env: 0.4 }), {
      uniforms: { uRot: U.rot, uBlur: U.blur, uFall: U.fall, uLamp: U.lamp },
      vpars: `${NOISE}${WASH} varying vec3 vS;`,
      begin: /* glsl */ `
        vec3 P0 = washAt(position.x, position.y), Pt = washAt(position.x + 0.012, position.y), Pw = washAt(position.x, position.y + 0.012);
        vec3 objectNormal = normalize(cross(Pw - P0, Pt - P0) + vec3(0.0, 0.0, 1e-6));
        vS = vec3(position.xy, cloth(position.x, position.y));`,
      vertex: `transformed = P0;`,
      pars: `${WASH} uniform float uLamp; varying vec3 vS; float gFold;
        vec3 thread(float j, float tc) { return mix(dye(0.31 + j * 0.382), dye(0.05 + j * 0.236), smoothstep(0.25, 0.75, 0.5 + 0.5 * cos((1.0 + mod(j, 2.0)) * tc + 6.28 * bh1(vec2(j, 5.0))))); }`,
      color: /* glsl */ `
        if (vS.z < 0.25) discard;
        float tc = vS.x + uRot; vec2 loc; vec3 g = garment(landed(vS.x, vS.y) > 0.5 ? heaped(vS.x, vS.y) : round_(tc, vS.y), loc);
        float fo = folds(loc, g.z); gFold = (fo * 0.55 + 0.35 * sin(dot(loc, vec2(31.0, 17.0)) + 3.0 * sin(loc.y * 9.0 + g.z * 20.0))) * (1.0 - uBlur); float seam = smoothstep(0.0, 0.16, g.y - g.x);
        vec3 calm = dye(g.z * 7.3) * (0.86 + 0.20 * fo) * mix(0.28, 1.0, seam);
        calm *= 0.92 + 0.16 * bn(vec2(tc * 60.0, vS.y * 90.0));
        // streaked: every depth is a thread of colour that changes as it goes round, slowly enough never to strobe
        float s = vS.y * 11.0 + 0.55 * cos(tc) + 0.30 * cos(2.0 * tc + 1.3), i0 = floor(s), k = smoothstep(0.15, 0.85, fract(s));
        vec3 fast = mix(thread(i0, tc), thread(i0 + 1.0, tc), k);
        fast *= 0.72 + 0.56 * bn(vec2(vS.y * 70.0 + 2.0 * cos(tc), 2.0 * cos(tc + 2.0)));
        diffuseColor.rgb = mix(calm, fast, uBlur);`,
      normal: /* glsl */ `{ // the small folds
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
        vec3 gr = sign(det) * (dFdx(gFold) * r1 + dFdy(gFold) * r2) * 0.42;
        normal = normalize(max(abs(det), 1e-9) * normal - clamp(gr, -abs(det) * 1.2 - 1e-9, abs(det) * 1.2 + 1e-9));
      }`,
      emit: `totalEmissiveRadiance += diffuseColor.rgb * 0.06 * uLamp;`,
    });
    mesh(g, mat, [0, CY, 0], group, NONE).frustumCulled = false;
  }

  /* ───────────────────────────── the door: a deep satin ring, a chrome bezel, the bowl of glass, the grip */
  const door = new THREE.Group(); door.position.set(DOOR.hingeX, DY, DOOR.centre[2]); group.add(door);
  const D0 = [-DOOR.hingeX, 0, 0];
  const ringMat = plain(0x9ba0a4, { rough: 0.30, metal: 0.4, coat: 0.5, coatRough: 0.2, env: 1.3 });
  mesh(lathe([[18.6, 0.2], [21.6, 0.2], [22, 1.2], [21.7, 3.4], [20.4, 4.9], [18.8, 5.1], [18.2, 4.2]], 160, { bevel: 0.55, round: 5 }).rotateX(Math.PI / 2), ringMat, D0, door);
  mesh(lathe([[18.7, 3.6], [18.7, 5.0], [17.9, 5.5], [17.1, 5.0], [16.7, 3.4]], 160, { bevel: 0.35, round: 4 }).rotateX(Math.PI / 2), chrome, D0, door);
  mesh(lathe([[17.0, 4.0], [16.4, 1.0], [16.9, -1.5], [18.4, -1.6], [18.4, 3.6]], 160, { bevel: 0.3, round: 3 }).rotateX(Math.PI / 2), plain(0x1b1e20, { rough: 0.5, coat: 0.3, double: true }), D0, door, NOCAST);
  const bowl = [];
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI / 2; bowl.push(new THREE.Vector2(DOOR.glassR * Math.sin(a), 1.6 + 2.6 * Math.cos(a))); }
  const pw = mesh(new THREE.LatheGeometry(bowl, 96).rotateX(Math.PI / 2), glass(0xf4efe4, { base: 0, rim: 0.10, edge: 0.22, spec: 0.35, power: 3.5 }), D0, door, NONE);
  asShell([pw], 19);
  { // the grip: a bar held off the ring by two feet
    const gx = HANDLE.at[0] - DOOR.hingeX, gz = HANDLE.at[2] - DOOR.centre[2];
    mesh(box(2.3, HANDLE.h, 1.7, 0.8, 5), plastic, [gx, 0, gz + 0.35], door);
    for (const s of [-1, 1]) mesh(box(2.1, 2.2, 3.4, 0.6, 4), plastic, [gx, s * (HANDLE.h / 2 - 1.1), gz - 1.1], door);
  }
  for (const s of [-1, 1]) mesh(cyl(1, 3.2, 0.3, 32), steel, [-23.1, DY + s * 4.2, fz + 1]);

  /* ───────────────────────────── the socket, the plug, its cable */
  { const [sx, sy] = SOCKET, w = ROOM.wallZ, cream = plain(0xe4e1d8, { rough: 0.35, coat: 0.4 });
    const s = rect(-4.1, -4.1, 4.1, 4.1, 0.9); s.holes.push(ringHole(0, 0, 2.05, 48));
    mesh(plate(s, 1.1, { bevel: 0.3, round: 3, curveSegments: 40 }), cream, [sx, sy, w]);
    mesh(cyl(2.1, 0.2, 0.05).rotateX(Math.PI / 2), cream, [sx, sy, w + 0.15], group, NOCAST);
    for (const d of [-0.95, 0.95]) mesh(new THREE.CircleGeometry(0.34, 20), dark, [sx + d, sy, w + 0.27], group, NOCAST);
    mesh(cyl(0.24, 1.3, 0.08, 20).rotateX(Math.PI / 2), steel, [sx, sy + 1.05, w + 0.8]);
  }
  const pale = plain(0xd9d5ca, { rough: 0.45, coat: 0.3, double: true }); // light on the dark tiles: it is read at 270 px
  const plug = new THREE.Group(); plug.position.set(SOCKET[0], SOCKET[1], ROOM.wallZ); group.add(plug);
  mesh(lathe([[0, 0.4], [1.95, 0.4], [1.95, 2.4], [2.3, 2.9], [2.3, 4.1], [1.7, 5.2], [0, 5.4]], 48, { bevel: 0.3, round: 3 }).rotateX(Math.PI / 2), pale, [0, 0, 0], plug);
  mesh(cyl(0.75, 2.4, 0.2, 24), pale, [0, -2.7, 3.5], plug);
  for (const d of [-0.95, 0.95]) mesh(cyl(0.24, 2.4, 0.12, 20).rotateX(Math.PI / 2), steel, [d, 0, -0.7], plug);
  // the cable: a tube whose rings are laid again only when the plug moves
  const CN = 48, CR = 8, cablePos = new Float32Array((CN + 1) * (CR + 1) * 3), cableNor = new Float32Array(cablePos.length);
  const cableGeo = new THREE.BufferGeometry();
  { const idx = []; for (let i = 0; i < CN; i++) for (let j = 0; j < CR; j++) { const a = i * (CR + 1) + j, b = a + CR + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    cableGeo.setAttribute("position", new THREE.BufferAttribute(cablePos, 3)); cableGeo.setAttribute("normal", new THREE.BufferAttribute(cableNor, 3)); cableGeo.setIndex(idx); }
  mesh(cableGeo, pale).frustumCulled = false;
  const B = [[58, SOCKET[1] - 3.6, 0], [58, 24, 0], [47, 4, -20], [29, 17, -25]];
  let laid = -1;
  const layCable = (out) => {
    if (laid === out) return;
    laid = out;
    B[0][2] = ROOM.wallZ + 3.5 + out; B[1][2] = B[0][2] + 3; B[1][1] = 24 - out;
    for (let i = 0; i <= CN; i++) {
      const t = i / CN, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      const x = a * B[0][0] + b * B[1][0] + c * B[2][0] + d * B[3][0], y = a * B[0][1] + b * B[1][1] + c * B[2][1] + d * B[3][1], z = a * B[0][2] + b * B[1][2] + c * B[2][2] + d * B[3][2];
      let tx = u * u * (B[1][0] - B[0][0]) + 2 * u * t * (B[2][0] - B[1][0]) + t * t * (B[3][0] - B[2][0]), ty = u * u * (B[1][1] - B[0][1]) + 2 * u * t * (B[2][1] - B[1][1]) + t * t * (B[3][1] - B[2][1]);
      const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
      for (let j = 0; j <= CR; j++) {
        const w = (j / CR) * TAU, cx = Math.cos(w), sz = Math.sin(w), k = (i * (CR + 1) + j) * 3;
        cableNor[k] = -ty * cx; cableNor[k + 1] = tx * cx; cableNor[k + 2] = sz;
        cablePos[k] = x - ty * cx * 0.42; cablePos[k + 1] = y + tx * cx * 0.42; cablePos[k + 2] = z + sz * 0.42;
      }
    }
    cableGeo.attributes.position.needsUpdate = cableGeo.attributes.normal.needsUpdate = true;
  };
  layCable(0);

  /* ───────────────────────────── the house: a low shelf (towels, a plain can of washing liquid), the laundry basket */
  const terry = (c) => paint(plain(c, { rough: 1, env: 0.3 }), { color: `diffuseColor.rgb *= 0.78 + 0.32 * bn(vBW.xy * vec2(5.0, 7.0) + vBW.z * 6.0);` });
  const CREAM = terry(0xcfc4ae), SLATE = terry(0x4b5a68), OCHRE = terry(0xa07a42), LINEN = terry(0xb9b4a8);
  const oak = paint(plain(0x8a6a48, { rough: 0.6 }), { color: `diffuseColor.rgb *= 0.72 + 0.5 * bn(vec2(vBW.x * 0.12, vBW.z * 1.6 + vBW.y * 2.0));` });
  { const sx = 105, sz = -16, black = plain(0x23262a, { rough: 0.5, metal: 0.2 });
    for (const y of [12, 42, 72]) mesh(box(40, 2.4, 28, 0.4), oak, [sx, y, sz]);
    for (const x of [-19, 19]) for (const z of [-13, 13]) mesh(box(1.8, 74, 1.8, 0.3), black, [sx + x, 37, sz + z]);
    const pile = (x, y, z, w, list) => { let h = y; list.forEach((m, i) => { const t = 4.4 - (i % 2) * 0.6; mesh(box(w - (i % 3) * 0.9, t, 22, t / 2.05, 5), m, [x + (((i * 7) % 3) - 1) * 0.5, h + t / 2, z + (i % 2) * 0.7]); h += t - 0.15; }); };
    pile(sx - 8.5, 73.2, sz + 1, 20, [CREAM, SLATE, LINEN, OCHRE]);
    pile(sx + 7, 43.2, sz + 1, 22, [LINEN, CREAM, SLATE, CREAM, LINEN]);
    pile(sx - 9, 13.2, sz + 1, 19, [OCHRE, LINEN, SLATE]);
    // the can: a moulded handle, a dark cap, no label
    const can = new THREE.Shape([[-6, 0], [6, 0], [6.3, 14], [5.2, 19], [1, 22.4], [-3.6, 22.4], [-6, 19]].map(([x, y]) => new THREE.Vector2(x, y)));
    can.holes.push(new THREE.Path([[2.4, 18], [4.2, 15.6], [4.2, 10.4], [2.1, 10]].map(([x, y]) => new THREE.Vector2(x, y))));
    mesh(plate(can, 8.5, { bevel: 1.2, round: 5 }), plain(0xd8d4c8, { rough: 0.4, coat: 0.3 }), [sx + 12, 73.2, sz - 3]);
    mesh(cyl(2.2, 3, 0.3, 32), plain(0x44525f, { rough: 0.5 }), [sx + 10.6, 97, sz + 1.2]);
  }
  { const bx = 73, bz = 13;
    const wicker = paint(plain(0xa98a5e, { rough: 0.85, double: true, env: 0.4 }), {
      color: `{ float th = atan(vBW.z - ${f(bz)}, vBW.x - ${f(bx)}) * 7.0, row = vBW.y / 1.7, over = 0.5 + 0.5 * sin(th * 3.14159 + 3.14159 * floor(row)), e = abs(fract(row) * 2.0 - 1.0); diffuseColor.rgb *= mix(0.22, 1.15, (1.0 - e * e) * mix(0.45, 1.0, over)); }`,
    });
    mesh(new THREE.LatheGeometry([[0, 0.5], [13.5, 0.5], [14.2, 3], [16.8, 28], [17.3, 29.4], [16.4, 30], [15.8, 28], [13.4, 3]].map(([r, y]) => new THREE.Vector2(r, y)), 72), wicker, [bx, 0, bz]);
    mesh(new THREE.TorusGeometry(16.7, 1.0, 14, 72).rotateX(Math.PI / 2), wicker, [bx, 29.4, bz]);
    const crumple = (seed) => {
      const g = new THREE.SphereGeometry(1, 72, 48), P = g.attributes.position, v = new THREE.Vector3(), a = seed * 1.7;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i);
        const k = 1 + 0.10 * Math.sin(5 * v.x + 3 * Math.sin(3 * v.z + a) + a) + 0.07 * Math.sin(11 * v.z + 4 * v.x + 2 * Math.sin(5 * v.y + a)) + 0.04 * Math.sin(19 * v.x - 9 * v.z + a);
        P.setXYZ(i, v.x * k, v.y * k, v.z * k);
      }
      g.computeVertexNormals();
      return g;
    };
    for (const [i, m, x, y, z, a, b, c] of [[1, CREAM, -5, 27, 3, 11, 8, 11], [2, SLATE, 6.5, 28, -1, 9.5, 7.5, 12], [3, LINEN, -1, 29, -8, 12, 7, 8], [4, OCHRE, 3, 29, 9, 8, 5.5, 6]]) mesh(crumple(i).scale(a, b, c), m, [bx + x, y, bz + z]);
    mesh(crumple(6).scale(4.2, 9, 1.9), LINEN, [bx - 8, 25, bz + 14.6]).rotation.set(-0.12, -0.5, 0.12); // a sleeve over the rim
  }

  /* ───────────────────────────── the lights: the ceiling lamp, the lamp in the drum and what leaves by the porthole */
  const ceiling = new THREE.PointLight(0xffe0b8, 0, 0, 2); ceiling.position.set(...LAMP); group.add(ceiling);
  mesh(new THREE.SphereGeometry(14, 32, 16, 0, TAU, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9cc }), [LAMP[0], LAMP[1] + 4, LAMP[2]], group, NONE);
  const lamp = new THREE.PointLight(0xffe0b4, 0, 44, 1.4); lamp.position.set(-3, CY + 7, 15); group.add(lamp);
  const beam = new THREE.SpotLight(0xffa858, 0, 420, 58 * DEG, 0.5, 0); beam.position.set(0, 50, 37.5); /* just outside the glass: behind it, it burnt the ring and the bellows */ beam.target.position.set(10, 20, 80); group.add(beam, beam.target);
  beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); beam.shadow.camera.near = 6; beam.shadow.bias = -0.002; beam.shadow.normalBias = 0.4;
  { // what the round glass lets through: a disc on the tiles, the rest dimmer
    const N = 256, data = new Uint8Array(N * N * 4), T = Math.tan(58 * DEG);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (((x + 0.5) / N) * 2 - 1) * T, v = (((y + 0.5) / N) * 2 - 1) * T, d = Math.hypot((u + 0.07) / 0.34, (v + 0.24) / 0.23);
      const k = clamp01((0.26 + 0.74 * (1 - smooth(0.78, 1.12, d))) * smooth(-0.62, -0.36, v)), i = (y * N + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(255 * k); data[i + 3] = 255;
    }
    const t = new THREE.DataTexture(data, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; beam.map = t;
  }

  const A = {
    porthole: anchor(group, ...DOOR.centre), drum: anchor(group, 0, 47, 10), handle: anchor(door, HANDLE.at[0] - DOOR.hingeX, 0, HANDLE.at[2] - 30),
    panel: anchor(group, PANEL.light[0], 78.05, fz + 0.8), socket: anchor(group, ...SOCKET), plug: anchor(plug, 0, 0, 5), lamp: anchor(group, ...LAMP), lock: anchor(group, ...LOCK.home),
  };
  return {
    group, door, A,
    update(p, time) {
      const turn = p.angle - Math.floor(p.angle);
      U.rot.value = turn * TAU; // clockwise, seen from in front
      U.blur.value = smooth(0.10, 0.55, p.spin);
      U.fall.value = 1 - smooth(0.03, 0.34, p.spin);
      lifters.rotation.z = -turn * TAU;
      lifters.visible = p.spin < 0.5;
      U.lamp.value = p.lamp; U.place.value = p.place; U.pane.value = p.pane;
      door.rotation.y = -p.door * DEG;
      // it shakes: three beats that never fall together, 2 to 4 mm
      const k = p.tremble * (0.65 + 0.35 * Math.sin(time * 5.3) * Math.sin(time * 3.1 + 1));
      door.position.x = DOOR.hingeX + k * 0.12 * Math.sin(time * 71);
      door.position.y = DY + k * 0.10 * Math.sin(time * 61 + 2);
      door.position.z = DOOR.centre[2] + k * 0.24 * (0.5 + 0.5 * Math.sin(time * 53) * Math.sin(time * 19));
      pane.visible = p.pane > 0.002 && p.pane < 0.995; paneMat.opacity = 1 - 0.97 * p.pane;
      cut.visible = p.pane > 0.002; cutMat.opacity = clamp01(p.pane * 1.6);
      slot.visible = p.pane < 0.3;
      bellows.visible = p.pane < 0.9;
      ceiling.intensity = 38000 * p.place;
      lamp.intensity = 270 * p.lamp;
      beam.intensity = 10 * p.lamp;
      hallLight.intensity = 9000 * (0.4 + 0.6 * p.place);
      run.material = p.power > 0.5 ? runMat : runOff;
      const out = PLUG.out * (1 - p.plug);
      plug.position.z = ROOM.wallZ + out;
      layCable(out);
    },
  };
}
