// CR03 — concorde.js · THE SYSTEM, plein: the Concorde, whole, ≈ 1:20. REPRISE 15/11 (docs/journal/CR03-concorde.md « Reprise du
// 15/11 »): rebuilt from the three-view — the first one was « pâte à modeler ». world.js places the group every frame from S.run /
// alt / pitch / bank (rotation order "YZX"): the group's own position and rotation are not ours.
//
//   buildConcorde() → { group, A, haloR, update(S, time, px) }
//   LOCAL FRAME (plan.js): origin on the ground, on the centreline, at the main gear; the NOSE toward −x, the LEFT wing toward +z, y up;
//   gear down, the tyres touch y = 0.
//   A: focus fault nose tank5 panel tyre2 gearLeft engine1 engine2 nozzles fire chunk
//   reads: run pitch alt n1 n2 n3 n4 gear burst chunk surge cutaway tear leak fire ok culprit fault depuis
//
// What it is made of:
//   · a lofted fuselage (elliptic sections, the needle nose drooped 5° about a low hinge, windshield and visor glazing, a row of small
//     windows, doors), its skin drawn in the shader: panel joints and rows of rivets in the maquette's own frame, faded by fwidth
//     before they get finer than a few pixels (they read up close, never shimmer from afar);
//   · the ogival delta (the S-curve leading edge, a rounded nose profile, conical camber drooping the outer leading edge, anhedral),
//     three elevons per side cut out of the trailing edge, the fin and its two-piece rudder;
//   · two box nacelles, two Olympus each: raked rectangular intakes, dark ducts, the compressor faces, the bucket nozzles, reheat darts;
//   · the gear: oleo legs, chromed pistons, torque links, drag and side braces, four-wheel bogies, tread grooves, hubs and brakes,
//     leg doors, the wells and their doors; the nose gear on its long leg;
//   · the wing tanks in their structure: under the intrados, sheared bays between spars and ribs, the fuel in them; `ok` opens the skin
//     over them (the shader cuts it from the centre out) and they light green; tank 5 is the alarm part (culprit 2);
//   · the fire, rebuilt as a kerosene fire: a camera-facing sheet of flame whose noise flows back and tears into tongues (yellow-orange
//     core, orange, red, soot), thick dark smoke around and past it, puffs for volume, a light that has a place under the wing and a
//     glow carried on the ground — never a pink veil.
// Built once; update() depends on S and time only and allocates nothing (it runs sixteen times per frame).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { box, cyl, plate, lineMat } from "@kit/build3d.js";
import { clay, alarm, setAlarm, heal, safe, RECON } from "@kit/reconstitution.js";
import { rng } from "@kit/rng.js";
import { PLANE, ENGINES, GEAR, NOSE_GEAR, TANK5, CULPRIT } from "./plan.js";

const PI = Math.PI;
const TAU = PI * 2;
const DEG = PI / 180;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const C_AMBER = new THREE.Color(RECON.ambre);
const C_PAPER = new THREE.Color(RECON.papier);
// the fire's palette: the house's alarm red and amber with the blue taken out — a kerosene fire is yellow-orange, never pink
// retouche 15/11: written as sRGB hex (converted to linear), so the output pass gives them back saturated — the old linear
// triplets came out cream-white once encoded; luminance kept under the bloom threshold (no haze)
const FIRE_CORE = new THREE.Color(0xffb02a).multiplyScalar(1.15);
const FIRE_HOT = new THREE.Color(0xff7414);
const FIRE_RED = new THREE.Color(0xd8300c);
const FIRE_SOOT = new THREE.Color(0x1a0a06);
const SMOKE_DARK = new THREE.Color(0x17100c);
const SMOKE_LIT = new THREE.Color(0x6a2408);
const VAPOUR = C_PAPER.clone().multiplyScalar(0.8);

// scratch (module level: update allocates nothing)
const _m = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _mi = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _s = new THREE.Vector3();
const _sq = new THREE.Quaternion();
const _se = new THREE.Euler();
const _sv = new THREE.Vector3();
const UPY = new THREE.Vector3(0, 1, 0);

/* ───────────── the baker: static pieces merged, one mesh per material, one set of light edges ───────────── */
function baker() {
  const byMat = new Map();
  const lines = [];
  const add = (geo, mat, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], edges = true, th = 28 } = {}) => {
    _e.set(r[0], r[1], r[2], "YXZ");
    _q.setFromEuler(_e);
    _m.compose(_v.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2]));
    const g = geo.index ? geo.toNonIndexed() : THREE.BufferGeometry.prototype.clone.call(geo);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(_m);
    if (!byMat.has(mat)) byMat.set(mat, []);
    byMat.get(mat).push(g);
    if (edges) {
      const eg = new THREE.EdgesGeometry(geo.userData.edges ?? geo, th);
      eg.applyMatrix4(_m);
      lines.push(eg.attributes.position.array);
      eg.dispose();
    }
  };
  const build = (parent, { opacity = 0.34, receive = true } = {}) => {
    const meshes = [];
    for (const [mat, gs] of byMat) {
      let n = 0;
      for (const g of gs) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3);
      const nor = new Float32Array(n * 3);
      let o = 0;
      for (const g of gs) {
        pos.set(g.attributes.position.array, o);
        nor.set(g.attributes.normal.array, o);
        o += g.attributes.position.count * 3;
        g.dispose();
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      bg.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
      bg.computeBoundingSphere();
      const mesh = new THREE.Mesh(bg, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      meshes.push(mesh);
    }
    if (lines.length) {
      let n = 0;
      for (const a of lines) n += a.length;
      const all = new Float32Array(n);
      let o = 0;
      for (const a of lines) {
        all.set(a, o);
        o += a.length;
      }
      const ls = new LineSegments2(new LineSegmentsGeometry().setPositions(all), lineMat(RECON.papier, 1.8, { opacity }));
      ls.renderOrder = 2;
      parent.add(ls);
    }
    return meshes;
  };
  return { add, build };
}
const grp = (parent, p = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.position.set(p[0], p[1], p[2]);
  parent.add(g);
  return g;
};
const RXA = [0, 0, -PI / 2]; // a lathe / cylinder (along y) turned along +x
const RZA = [PI / 2, 0, 0]; // … along z
/** A tube between two points (a brace, an arm). */
function strut(bk, a, b, r, mat, o = {}) {
  _sv.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _sv.length();
  _sv.multiplyScalar(1 / len);
  _sq.setFromUnitVectors(UPY, _sv);
  _se.setFromQuaternion(_sq, "YXZ");
  bk.add(cyl(r, len, Math.min(0.08, r * 0.3), 14), mat, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [_se.x, _se.y, _se.z], ...o });
}
/** Indexed geometry → smooth normals. */
function geoOf(pos, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ───────────── the skin: panel joints and rivets drawn in the shader (maquette frame), faded before they shimmer ───────────── */
const NR = 10; // tank bays whose intrados `ok` opens (5 per wing)
function skinMat(tone, { holes = false, rough = 0.48 } = {}) {
  const mat = clay({ tone, rough, env: 0.85, double: true });
  const u = {
    uOpen: { value: 0 },
    uRect: { value: Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uRectY: { value: Array.from({ length: NR }, () => new THREE.Vector4(-1e5, 0, 0, 0)) },
  };
  mat.userData.skin = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSkP;\nvarying vec3 vSkN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSkP = position;\nvSkN = normal;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
varying vec3 vSkP; varying vec3 vSkN;
uniform float uOpen; uniform vec4 uRect[${NR}]; uniform vec4 uRectY[${NR}];
float skLine(float c, float P, float w) {
  float f = abs(fract(c / P + 0.5) - 0.5) * P;
  float fw = max(fwidth(c), 1e-4);
  float m = 1.0 - smoothstep(w, w + 1.2 * fw, f);
  return m * (1.0 - smoothstep(0.05, 0.14, fw / P));
}
float skDots(vec2 c, vec2 P, float r) {
  vec2 f = (fract(c / P + 0.5) - 0.5) * P;
  float fw = max(max(fwidth(c.x), fwidth(c.y)), 1e-4);
  float m = 1.0 - smoothstep(r, r + 1.2 * fw, length(f));
  return m * (1.0 - smoothstep(0.07, 0.18, fw / min(P.x, P.y)));
}
float skPattern() {
  vec3 p = vSkP;
  vec3 n = abs(normalize(vSkN + vec3(1e-5)));
  float ln = skLine(p.x - 1.3, 11.0, 0.07);
  ln = max(ln, n.y * skLine(p.z, 6.6, 0.07));
  ln = max(ln, n.z * skLine(p.y - 0.4, 4.4, 0.07));
  float q = n.y > n.z ? p.z : p.y;
  float rv = skDots(vec2(p.x - 1.3, q), vec2(2.75, 0.62), 0.085);
  return 1.0 - 0.34 * ln - 0.16 * rv;
}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
diffuseColor.rgb *= skPattern();
${
  holes
    ? `if (uOpen > 0.001) {
  for (int i = 0; i < ${NR}; i++) {
    vec4 r = uRect[i]; vec4 ry = uRectY[i];
    float zc = 0.5 * (r.z + r.w);
    float xs = vSkP.x - ry.z * (vSkP.z - zc);
    vec2 c = vec2(0.5 * (r.x + r.y), zc);
    vec2 h = vec2(0.5 * (r.y - r.x), 0.5 * (r.w - r.z)) * uOpen;
    if (abs(xs - c.x) < h.x && abs(vSkP.z - c.y) < h.y && vSkP.y < ry.x + ry.y * vSkP.z) discard;
  }
}`
    : ""
}`,
      );
  };
  mat.customProgramCacheKey = () => (holes ? "sd-skin-h" : "sd-skin");
  return mat;
}

/* ───────────── the fuselage: elliptic sections, the needle nose drooped 5° ───────────── */
const BODY = PLANE.body; // r 7.2, h 16.6, y 25
const RXB = BODY.r;
const RYB = BODY.h / 2;
const N_FULL = -100; // the section is full from here
const T_START = 50; // the tail cone begins
const HINGE = [-140, 18.3]; // the droop hinge (low, ahead of the windshield)
const DROOP = PLANE.droop * DEG;
function secS(x) {
  if (x <= PLANE.nose) return 0;
  if (x < N_FULL) {
    const t = (x - PLANE.nose) / (N_FULL - PLANE.nose);
    return Math.pow(1 - Math.pow(1 - t, 2.3), 0.9);
  }
  if (x <= T_START) return 1;
  const t = clamp01((x - T_START) / (PLANE.tail - T_START));
  return 1 - 0.93 * Math.pow(t, 1.55);
}
function secY(x) {
  if (x < N_FULL) {
    const t = clamp01((x - PLANE.nose) / (N_FULL - PLANE.nose));
    return BODY.y - 1.7 * (1 - t) * (1 - t);
  }
  if (x <= T_START) return BODY.y;
  const t = clamp01((x - T_START) / (PLANE.tail - T_START));
  return BODY.y + 3.4 * Math.pow(t, 1.4);
}
/** A point of the skin: station x, angle a (0 top, +π/2 the left side, π the belly), lifted off it by `lift`; the nose drooped. */
function fusePt(x, a, lift = 0, out = [0, 0, 0]) {
  const s = secS(x);
  const yc = secY(x);
  let px = x;
  let py = yc + (RYB * s + lift) * Math.cos(a);
  const pz = (RXB * s + lift) * Math.sin(a);
  if (x < HINGE[0]) {
    const dx = px - HINGE[0];
    const dy = py - HINGE[1];
    const c = Math.cos(DROOP);
    const sn = Math.sin(DROOP);
    px = HINGE[0] + dx * c - dy * sn;
    py = HINGE[1] + dx * sn + dy * c;
  }
  out[0] = px;
  out[1] = py;
  out[2] = pz;
  return out;
}
function fuselageGeo() {
  const xs = [];
  for (let x = PLANE.nose + 0.4; x < -150; x += 0.9) xs.push(x);
  for (let x = -150; x < -100; x += 1.6) xs.push(x);
  for (let x = -100; x < 50; x += 6) xs.push(x);
  for (let x = 50; x < PLANE.tail - 0.5; x += 2.2) xs.push(x);
  xs.push(PLANE.tail - 0.3);
  const N = 72;
  const pos = [];
  const idx = [];
  for (const x of xs) for (let j = 0; j < N; j++) pos.push(...fusePt(x, (TAU * j) / N));
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < N; j++) {
      const a = i * N + j;
      const b = i * N + ((j + 1) % N);
      idx.push(a, a + N, b, b, a + N, b + N);
    }
  const tip = pos.length / 3;
  pos.push(...fusePt(PLANE.nose - 0.6, 0));
  for (let j = 0; j < N; j++) idx.push(tip, j, (j + 1) % N);
  const end = pos.length / 3;
  const ty = secY(PLANE.tail);
  pos.push(PLANE.tail + 0.6, ty, 0);
  const o = (xs.length - 1) * N;
  for (let j = 0; j < N; j++) idx.push(end, o + ((j + 1) % N), o + j);
  return geoOf(pos, idx);
}
/** A patch of skin (glazing): x from x0 to x1(a), angle a0 → a1, lifted. */
function patchGeo(x0, x1f, a0, a1, lift, nx = 10, na = 16) {
  const pos = [];
  const idx = [];
  const p = [0, 0, 0];
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= na; j++) {
      const a = a0 + ((a1 - a0) * j) / na;
      const x = x0 + ((x1f(a) - x0) * i) / nx;
      pos.push(...fusePt(x, a, lift, p));
    }
  const R = na + 1;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < na; j++) {
      const a = i * R + j;
      idx.push(a, a + R, a + 1, a + 1, a + R, a + R + 1);
    }
  return geoOf(pos, idx);
}

/* ───────────── the ogival delta ───────────── */
const WG = PLANE.wing; // le −52 (root), te 116, span 64, y 18
const ROOT_Z = 3.5; // inside the fuselage at the wing's height
const LE_Z0 = 7;
const TIP_Z = 64.4;
const LE_PTS = [[-52, 7], [-38, 9.5], [-24, 14.5], [-12, 21], [-2, 28], [8, 35], [20, 42], [36, 49.5], [54, 55.8], [72, 60.4], [90, 63.3], [104, TIP_Z]];
const LE_TAB = new THREE.CatmullRomCurve3(LE_PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal").getSpacedPoints(300).map((p) => [p.x, p.z]);
function leX(z) {
  if (z <= LE_TAB[0][1]) return LE_TAB[0][0];
  for (let i = 1; i < LE_TAB.length; i++) {
    const [x1, z1] = LE_TAB[i];
    if (z <= z1) {
      const [x0, z0] = LE_TAB[i - 1];
      return x0 + ((x1 - x0) * (z - z0)) / Math.max(1e-6, z1 - z0);
    }
  }
  return LE_TAB[LE_TAB.length - 1][0];
}
const teX = (z) => WG.te - 3 * clamp01((z - LE_Z0) / (TIP_Z - LE_Z0));
const anh = (z) => 2.6 * Math.pow(clamp01((z - LE_Z0) / (TIP_Z - LE_Z0)), 2);
const ytn = (u) => {
  u = clamp01(u);
  return 10 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
};
const wingT = (z) => Math.max(0.55, 0.03 * (teX(z) - leX(z)));
const droopAt = (z) => 1.25 * Math.pow(clamp01((z - 12) / (TIP_Z - 12)), 1.3);
/** y of the wing skin at chord fraction u, span z (≥ 0): top or bottom. */
function wingY(u, z, top) {
  const T = wingT(z);
  const cam = -droopAt(z) * Math.pow(1 - u, 5) + 0.06 * T * Math.sin(PI * u);
  return WG.y - anh(z) + 0.14 * T + cam + (top ? 0.78 : -0.22) * T * ytn(u);
}
const uAt = (x, z) => clamp01((x - leX(z)) / Math.max(1, teX(z) - leX(z)));
const lowerY = (x, z) => wingY(uAt(x, Math.abs(z)), Math.abs(z), false);
const upperY = (x, z) => wingY(uAt(x, Math.abs(z)), Math.abs(z), true);

/** A closed foil: stations [{ ...params, u0, u1 }], pt(st, u, side ±1) → point. Top / bottom grids, front / rear walls, side caps. */
function foilGeo(st, M, pt) {
  const R = M + 1;
  const pos = [];
  const idx = [];
  const grid = (side) => {
    const base = pos.length / 3;
    for (const s of st)
      for (let j = 0; j <= M; j++) {
        const v = 0.5 * (1 - Math.cos((PI * j) / M));
        pos.push(...pt(s, s.u0 + (s.u1 - s.u0) * v, side));
      }
    return base;
  };
  const A = grid(1);
  const Bb = grid(-1);
  const n = st.length;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < M; j++) {
      const a = i * R + j;
      const b = a + 1;
      const c = a + R;
      const d = c + 1;
      idx.push(A + a, A + c, A + b, A + b, A + c, A + d, Bb + a, Bb + b, Bb + c, Bb + b, Bb + d, Bb + c);
    }
  for (const j of [0, M])
    for (let i = 0; i < n - 1; i++) {
      const a = i * R + j;
      idx.push(A + a, Bb + a, A + a + R, A + a + R, Bb + a, Bb + a + R);
    }
  for (const i of [0, n - 1])
    for (let j = 0; j < M; j++) {
      const a = i * R + j;
      idx.push(A + a, A + a + 1, Bb + a, A + a + 1, Bb + a + 1, Bb + a);
    }
  return geoOf(pos, idx);
}
const range = (a, b, step) => {
  const n = Math.max(1, Math.ceil((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
const EC = 9; // elevon chord
const uCut = (z) => 1 - EC / Math.max(EC + 2, teX(z) - leX(z));
const ELEVONS = [[8.7, 21.3], [38.7, 50.0], [50.4, 61.8]];
/** Wing piece between spans z0 → z1, chord fractions u0(z) → u1(z); sign +1 left, −1 right. */
function wingPiece(sign, z0, z1, u0f, u1f) {
  const zs = range(z0, z1, 1.1);
  const st = zs.map((z) => ({ z, le: leX(z), te: teX(z), u0: u0f(z), u1: u1f(z) }));
  return foilGeo(st, 30, (s, u, side) => [s.le + (s.te - s.le) * u, wingY(u, s.z, side > 0), sign * s.z]);
}

/* ───────────── the fin and its rudder ───────────── */
const FIN = PLANE.fin; // le 74, te 132, top 61
const FIN_Y0 = 28.6;
const finLE = (y) => FIN.le + (y - 32.9) * 1.357;
const finTE = (y) => FIN.te - (y - FIN_Y0) * 0.123;
function finPiece(y0, y1, u0, u1) {
  const ys = range(y0, y1, 1.6);
  const st = ys.map((y) => ({ y, le: finLE(y), te: finTE(y), T: 0.036 * (finTE(y) - finLE(y)), u0, u1 }));
  return foilGeo(st, 22, (s, u, side) => [s.le + (s.te - s.le) * u, s.y, side * 0.5 * s.T * ytn(u)]);
}

/* ───────────── the tanks: sheared bays (x range at z: [x0, x1] + sk·(z − zm)) ───────────── */
const TANKS = [
  { x0: -23, x1: -12, z0: 9.5, z1: 18, sk: 2.26, t5: true }, // TANK 5 (left only): ahead of the left gear, hugging the leading edge
  { x0: 12, x1: 48, z0: 6.5, z1: 15, sk: 0 },
  { x0: 54, x1: 100, z0: 6.5, z1: 20, sk: 0 },
  { x0: 31, x1: 62, z0: 40, z1: 50, sk: 2.0 },
  { x0: 72, x1: 103, z0: 40, z1: 50, sk: 0.3 },
  { x0: 63, x1: 94, z0: 53, z1: 59, sk: 3.0 },
];
const tankX = (T, z, u) => {
  const zm = 0.5 * (T.z0 + T.z1);
  return T.x0 + (T.x1 - T.x0) * u + T.sk * (z - zm);
};
/** A solid over a sheared bay, between y0(x, z) and y1(x, z); z0 → z1 is a sub-range of the bay; u0 → u1 a sub-range of its chord. */
function slabGeo(T, sign, y0f, y1f, { u0 = 0, u1 = 1, z0 = T.z0, z1 = T.z1, nx = 8, nz = 6 } = {}) {
  const pos = [];
  const idx = [];
  const R = nx + 1;
  const layer = (yf) => {
    const base = pos.length / 3;
    for (let i = 0; i <= nz; i++) {
      const z = z0 + ((z1 - z0) * i) / nz;
      for (let j = 0; j <= nx; j++) {
        const x = tankX(T, z, u0 + ((u1 - u0) * j) / nx);
        pos.push(x, yf(x, z), sign * z);
      }
    }
    return base;
  };
  const a = layer(y0f);
  const b = layer(y1f);
  for (let i = 0; i < nz; i++)
    for (let j = 0; j < nx; j++) {
      const k = i * R + j;
      idx.push(a + k, a + k + 1, a + k + R, a + k + 1, a + k + R + 1, a + k + R);
      idx.push(b + k, b + k + R, b + k + 1, b + k + 1, b + k + R, b + k + R + 1);
    }
  for (const i of [0, nz])
    for (let j = 0; j < nx; j++) {
      const k = i * R + j;
      idx.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1);
    }
  for (const j of [0, nx])
    for (let i = 0; i < nz; i++) {
      const k = i * R + j;
      idx.push(a + k, b + k, a + k + R, a + k + R, b + k, b + k + R);
    }
  return geoOf(pos, idx);
}

/* ───────────── what flies: puffs placed in the shader from a seed and the time ───────────── */
function makePuffs({ count, seed, origin, vel, life = 1, size = [1, 4], rise = 0, wobble = 0, soft = 1.6, c0, c1, c2, mid = 1, additive = false, maxPx = 300, period = 0, gate = 1, order }) {
  const rand = rng(seed);
  const o = new Float32Array(count * 3);
  const v = new Float32Array(count * 3);
  const s = new Float32Array(count * 4);
  const ph = new Float32Array(count);
  const tO = [0, 0, 0];
  const tV = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    ph[i] = origin(rand, tO, i) ?? rand();
    vel(rand, tV, tO, i);
    o.set(tO, i * 3);
    v.set(tV, i * 3);
    s[i * 4] = rand();
    s[i * 4 + 1] = 0.7 + 0.6 * rand();
    s[i * 4 + 2] = 0.6 + 0.8 * rand();
    s[i * 4 + 3] = 0.45 + 0.55 * rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(o, 3));
  geo.setAttribute("aVel", new THREE.BufferAttribute(v, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(s, 4));
  geo.setAttribute("aPh", new THREE.BufferAttribute(ph, 1));
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uPx: { value: 1000 }, uLife: { value: life }, uSize0: { value: size[0] }, uSize1: { value: size[1] },
    uRise: { value: rise }, uWobble: { value: wobble }, uSoft: { value: soft }, uMaxPx: { value: maxPx }, uPeriod: { value: period }, uGate: { value: gate },
    uScale: { value: 1 }, uGrow: { value: 1 }, uMid: { value: mid },
    uC0: { value: new THREE.Color(c0) }, uC1: { value: new THREE.Color(c1 ?? c0) }, uC2: { value: new THREE.Color(c2 ?? c1 ?? c0) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmount, uPx, uLife, uSize0, uSize1, uRise, uWobble, uMaxPx, uPeriod, uGate, uScale, uGrow;
      attribute vec3 aVel; attribute vec4 aSeed; attribute float aPh; varying float vA; varying float vF; varying float vR;
      void main() {
        float life = uLife * aSeed.y;
        float f = fract(uTime / life + aSeed.x);
        float age = f * life;
        float g = 1.0;
        if (uPeriod > 0.0) {
          float c = fract((uTime - age) / uPeriod + aPh);
          g = smoothstep(0.0, 0.04, c) * (1.0 - smoothstep(uGate, uGate + 0.06, c));
        }
        vec3 p = position + aVel * age * uScale;
        p.y += uWobble * f * sin(uTime * 0.9 + aSeed.x * 17.0);
        p.z += uWobble * f * cos(uTime * 0.7 + aSeed.x * 11.0);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        wp.y += 0.5 * uRise * age * age;
        vec4 mv = viewMatrix * wp;
        gl_PointSize = clamp(mix(uSize0, uSize1, f) * uGrow * aSeed.z * uPx / max(1.0, -mv.z), 0.0, uMaxPx);
        gl_Position = projectionMatrix * mv;
        vA = uAmount * aSeed.w * g * smoothstep(0.0, 0.08, f) * pow(clamp(1.0 - f, 0.0, 1.0), 1.3);
        vF = f;
        vR = aSeed.x;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uC0, uC1, uC2; uniform float uSoft, uMid; varying float vA; varying float vF; varying float vR;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float ang = atan(q.y, q.x);
        float r2 = dot(q, q) * 4.0 * (1.0 + 0.28 * sin(ang * 3.0 + vR * 40.0) + 0.14 * sin(ang * 5.0 - vR * 23.0));
        if (r2 > 1.0 || vA < 0.002) discard;
        vec3 col = vF < uMid ? mix(uC0, uC1, vF / max(1e-3, uMid)) : mix(uC1, uC2, (vF - uMid) / max(1e-3, 1.0 - uMid));
        gl_FragColor = vec4(col, clamp(vA * pow(clamp(1.0 - r2, 0.0, 1.0), uSoft), 0.0, 1.0));
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = order ?? (additive ? 6 : 5);
  return { points, u: uniforms };
}

/* ───────────── the sheets: a ribbon along an axis, turned to face the camera, its noise flowing back (fire, smoke, vapour) ───────────── */
function makeRibbon({ nu = 90, ns = 8, mode = 0, axis = [1, 0, 0], c0, c1, c2, c3, freq = 0.05, scroll = 6, wave = 2, wp = 0.7, order = 5 }) {
  const n = (nu + 1) * (ns + 1);
  const aU = new Float32Array(n);
  const aS = new Float32Array(n);
  const idx = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= ns; j++) {
      const k = i * (ns + 1) + j;
      aU[k] = Math.pow(i / nu, 1.3);
      aS[k] = -1 + (2 * j) / ns;
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < ns; j++) {
      const k = i * (ns + 1) + j;
      idx.push(k, k + ns + 1, k + 1, k + 1, k + ns + 1, k + ns + 2);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute("aU", new THREE.BufferAttribute(aU, 1));
  geo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
  geo.setIndex(idx);
  const uniforms = {
    uLen: { value: 100 }, uW0: { value: 2 }, uW1: { value: 20 }, uWp: { value: wp }, uTime: { value: 0 }, uWave: { value: wave }, uRise: { value: 0 },
    uAxis: { value: new THREE.Vector3(...axis).normalize() }, uAmount: { value: 0 }, uFreq: { value: freq }, uScroll: { value: scroll }, uMode: { value: mode },
    uC0: { value: new THREE.Color(c0) }, uC1: { value: new THREE.Color(c1 ?? c0) }, uC2: { value: new THREE.Color(c2 ?? c0) }, uC3: { value: new THREE.Color(c3 ?? c0) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uLen, uW0, uW1, uWp, uTime, uWave, uRise; uniform vec3 uAxis;
      attribute float aU; attribute float aS; varying float vU; varying float vS; varying float vSide;
      void main() {
        float u = aU;
        vec3 P = uAxis * (u * uLen);
        P.y += uWave * u * sin(u * 6.5 - uTime * 2.1);
        P.z += uWave * 0.7 * u * sin(u * 4.6 - uTime * 1.6 + 1.3);
        vec4 wp = modelMatrix * vec4(P, 1.0);
        wp.y += uRise * u * u;
        vec3 ax = normalize(mat3(modelMatrix) * uAxis);
        vec3 toCam = normalize(cameraPosition - wp.xyz);
        vec3 side = cross(ax, toCam);
        float sl = length(side);
        side = sl > 1e-3 ? side / sl : vec3(0.0, 1.0, 0.0);
        float w = mix(uW0, uW1, pow(clamp(u, 0.0, 1.0), uWp));
        // the sheet swells and narrows as it goes (bulges that travel back), never a ruler-straight band
        float a = u * uLen;
        w *= 0.78 + 0.22 * sin(a * 0.031 - uTime * 3.1) + 0.14 * sin(a * 0.013 + 1.7 - uTime * 1.4);
        wp.xyz += side * aS * w;
        vU = u; vS = aS; vSide = sl;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmount, uLen, uFreq, uScroll, uMode; uniform vec3 uC0, uC1, uC2, uC3;
      varying float vU; varying float vS; varying float vSide;
      float hash(vec2 p) { p = mod(p, 251.0); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
      }
      float fbm(vec2 p) { float a = 0.5; float s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
      void main() {
        float a = vU * uLen;
        vec2 q = vec2(a * uFreq - uTime * uScroll, vS * 1.7);
        vec2 w = vec2(fbm(q * 0.55 + vec2(0.0, uTime * 0.35)), fbm(q * 0.55 + vec2(5.2, 1.3 - uTime * 0.25)));
        float n = fbm(q + 1.9 * w);
        float edge = 1.0 - smoothstep(0.35, 1.05, abs(vS) + 0.7 * (n - 0.5) + 0.25 * (w.x - 0.5));
        float side = smoothstep(0.12, 0.45, vSide);
        vec3 col; float al;
        if (uMode < 0.5) {
          // FIRE: a solid root, tongues that tear further back with dark soot between them; hard ragged edges, never a haze
          float n2 = fbm(q * 2.6 + 3.0 * w + vec2(-uTime * uScroll * 1.4, 0.0));
          float ef = 1.0 - smoothstep(0.42, 0.78, abs(vS) + 0.75 * (n - 0.5) + 0.35 * (n2 - 0.5) + 0.25 * (w.x - 0.5));
          float d = (0.75 * n + 0.45 * n2) * ef;
          float th = mix(0.2, 0.6, pow(vU, 0.8));
          float flame = smoothstep(th, th + 0.05, d);
          flame = max(flame, (1.0 - smoothstep(0.0, 0.05, vU)) * smoothstep(0.1, 0.4, ef));
          float soot = smoothstep(th - 0.22, th - 0.04, d) * smoothstep(0.04, 0.2, vU);
          float heat = clamp((1.15 - 1.1 * vU) * (0.55 + 0.75 * n2) * (0.6 + 0.4 * (1.0 - abs(vS))), 0.0, 1.0);
          col = mix(uC2, uC1, smoothstep(0.25, 0.55, heat));
          col = mix(col, uC0, smoothstep(0.62, 0.9, heat));
          col = mix(uC3, col, flame);
          al = max(flame, 0.88 * soot) * smoothstep(0.0, 0.012, vU) * (1.0 - smoothstep(0.75, 1.0, vU));
        } else if (uMode < 1.5) {
          // SMOKE: thick, dark, lit orange from inside near the fire
          // retouche 15/11: brown-black billows, opaque, a ragged rim; lit orange only just behind the fire
          float n2 = fbm(q * 2.2 + 2.0 * w);
          float es = 1.0 - smoothstep(0.5, 0.85, abs(vS) + 0.6 * (n - 0.5) + 0.3 * (n2 - 0.5) + 0.25 * (w.x - 0.5));
          float d = (0.7 * n + 0.4 * n2) * es;
          float sm = smoothstep(0.14, 0.3, d);
          float lit = pow(clamp(1.0 - vU * 3.5, 0.0, 1.0), 2.0) * (1.0 - abs(vS));
          col = uC0 * (0.4 + 1.5 * n2);
          col = mix(col, uC1, clamp(0.6 * lit * (0.3 + n), 0.0, 1.0));
          al = 0.97 * sm * smoothstep(0.0, 0.08, vU) * (1.0 - smoothstep(0.85, 1.0, vU));
        } else {
          // VAPOUR (the kerosene): pale, thin, torn
          float d = n * edge;
          float vp = smoothstep(0.24, 0.6, d);
          col = uC0 * (0.8 + 0.3 * n);
          al = 0.5 * vp * smoothstep(0.0, 0.03, vU) * pow(clamp(1.0 - vU, 0.0, 1.0), 0.7);
        }
        al *= uAmount * side;
        if (al < 0.003) discard;
        gl_FragColor = vec4(col, clamp(al, 0.0, 1.0));
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, u: uniforms };
}

// a light that has a place: a bright core and a long tail
let GLOW_TEX = null;
function glowTexture() {
  if (GLOW_TEX) return GLOW_TEX;
  const N = 64;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2;
      const a = Math.min(1, Math.exp(-r * r * 26) * 0.9 + Math.exp(-r * 4.2) * 0.45) * (1 - smooth(0.82, 1, r));
      const k = (y * N + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = 255;
      data[k + 3] = Math.round(a * 255);
    }
  GLOW_TEX = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  GLOW_TEX.magFilter = GLOW_TEX.minFilter = THREE.LinearFilter;
  GLOW_TEX.needsUpdate = true;
  return GLOW_TEX;
}
/** The reheat dart: a cone along +x (length 1, scaled), brighter at its root, three shock diamonds, additive. */
function dartGeo(r0, r1) {
  const g = new THREE.CylinderGeometry(r1, r0, 1, 24, 24, true);
  g.translate(0, 0.5, 0);
  g.rotateZ(-PI / 2);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = clamp01(p.getX(i));
    const k = Math.pow(1 - h, 1.1) * (0.78 + 0.22 * Math.cos(h * 6 * PI));
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}
const addMat = (color, k) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

/* ───────────── the wheel ───────────── */
const TYRE_PROFILE = [
  [1.6, -0.95], [2.3, -1.0], [2.72, -0.93], [2.95, -0.72], [3.0, -0.47], [2.92, -0.43], [2.92, -0.31], [3.0, -0.27],
  [3.0, 0.27], [2.92, 0.31], [2.92, 0.43], [3.0, 0.47], [2.95, 0.72], [2.72, 0.93], [2.3, 1.0], [1.6, 0.95],
];
const HUB_PROFILE = [[0, 0.86], [0.55, 0.86], [0.95, 0.7], [1.25, 0.82], [1.66, 0.92], [1.66, -0.92], [1.2, -0.8], [0.7, -0.9], [0, -0.9]];
/** A wheel at p (in parent), radius r, width w; `out` the side its hub face looks to (±1 in z). Returns { g, spin }. */
function wheel(parent, p, r, w, tyreMat, M, out) {
  const g = grp(parent, p);
  const spin = grp(g);
  const k = r / 3;
  const kw = w / 2;
  const bk = baker();
  const tyre = new THREE.LatheGeometry(TYRE_PROFILE.map(([a, b]) => new THREE.Vector2(a * k, b * kw)), 56);
  bk.add(tyre, tyreMat, { r: RZA, th: 20 });
  const hub = new THREE.LatheGeometry(HUB_PROFILE.map(([a, b]) => new THREE.Vector2(a * k, b * kw * out)), 40);
  bk.add(hub, M.hub, { r: RZA, th: 30 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    bk.add(cyl(0.17 * k, 0.3, 0.04, 10), M.gear, { p: [Math.cos(a) * 0.82 * k, Math.sin(a) * 0.82 * k, out * 0.88 * kw], r: RZA, edges: false });
  }
  bk.build(spin, { receive: false, opacity: 0.3 });
  const bb = baker();
  bb.add(cyl(1.2 * k, 0.5 * kw, 0.06, 24), M.brake, { p: [0, 0, -out * 0.62 * kw], r: RZA }); // the brake housing (does not turn)
  bb.add(box(0.5 * k, 1.4 * k, 0.4 * kw, 0.08), M.brake, { p: [0, 1.0 * k, -out * 0.7 * kw] });
  bb.build(g, { receive: false });
  return { g, spin };
}

/* ───────────── the aircraft ───────────── */
export function buildConcorde() {
  const group = new THREE.Group();
  group.name = "concorde";

  const M = {
    skin: skinMat(0.42),
    wing: skinMat(0.36, { holes: true }),
    elevon: skinMat(0.2),
    nac: skinMat(0.14),
    duct: new THREE.MeshBasicMaterial({ color: 0x070403 }), // the ducts: black, whatever lights them
    noz: clay({ tone: -0.2, rough: 0.42 }),
    nozIn: clay({ tone: -0.75 }),
    glass: clay({ tone: -1, rough: 0.18, env: 1.1, double: true }),
    gear: clay({ tone: -0.4, rough: 0.5 }),
    chrome: clay({ tone: 0.85, rough: 0.24, env: 1.2 }),
    tyre: clay({ tone: -0.9, rough: 0.82 }),
    hub: clay({ tone: 0.3, rough: 0.45 }),
    brake: clay({ tone: -0.62 }),
    door: clay({ tone: 0.3, rough: 0.5 }),
    well: clay({ tone: -0.95, rough: 0.9 }),
    struct: clay({ tone: 0.62, double: true }),
    frame: clay({ tone: 0.5, double: true }),
    fuel: safe(clay({ tone: 0.0, double: true }), 0.32),
    blade: clay({ tone: 0.15 }),
    spinner: clay({ tone: 0.6, rough: 0.35 }),
    core: clay({ tone: 0.05 }),
    hole: clay({ tone: -1, rough: 0.9 }),
    // the parts that can be at fault: their own materials (never green with `ok`, except tank 5 — a tank that holds)
    t5: alarm({ tone: 0.05 }),
    tyre2: alarm({ tone: -0.9, noOk: true }),
    eng2: alarm({ tone: 0.14, noOk: true }),
    legL: alarm({ tone: -0.4, noOk: true }),
  };
  M.t5.side = THREE.DoubleSide;

  /* ── the airframe ── */
  const air = baker();
  air.add(fuselageGeo(), M.skin, { th: 40 });
  // the wing: pieces so that the elevons are cut out of the trailing edge
  const full = () => 0;
  const one = () => 1;
  for (const s of [1, -1]) {
    const segs = [[ROOT_Z, ELEVONS[0][0], one], [ELEVONS[0][0], ELEVONS[0][1], uCut], [ELEVONS[0][1], ELEVONS[1][0], one], [ELEVONS[1][0], ELEVONS[2][1], uCut], [ELEVONS[2][1], TIP_Z - 0.05, one]];
    for (const [z0, z1, u1] of segs) air.add(wingPiece(s, z0, z1, full, u1), M.wing, { th: 34 });
    for (const [z0, z1] of ELEVONS) air.add(wingPiece(s, z0, z1, (z) => uCut(z) + 0.006, one), M.elevon, { th: 34 });
  }
  // the fin and its rudder (two pieces)
  air.add(finPiece(FIN_Y0, 31, 0, 1), M.skin, { th: 34 });
  air.add(finPiece(31, 60.6, 0, 0.7), M.skin, { th: 34 });
  air.add(finPiece(60.6, FIN.top, 0, 1), M.skin, { th: 34 });
  air.add(finPiece(31.2, 45.6, 0.708, 1), M.elevon, { th: 34 });
  air.add(finPiece(46.0, 60.4, 0.708, 1), M.elevon, { th: 34 });
  // glazing: the windshield (the visor is down) and the visor's own glass on the drooped nose
  air.add(patchGeo(-139.4, (a) => -133.2 - 2.6 * Math.abs(a) / 1.2, -1.2, 1.2, 0.07, 6, 18), M.glass, { edges: false });
  air.add(patchGeo(-151, () => -141.2, -0.6, 0.6, 0.06, 6, 10), M.glass, { edges: false });
  // the row of small windows (unlit: nobody on board on screen), both sides
  const wp = [0, 0, 0];
  for (const side of [1, -1])
    for (let x = -121; x < 78; x += 3.9) {
      if (Math.abs(x + 112) < 3 || Math.abs(x + 57) < 3 || Math.abs(x - 50) < 3) continue;
      const a = side * (PI / 2 - 0.13);
      fusePt(x, a, 0.02, wp);
      air.add(box(0.78, 1.18, 0.3, 0.2, 2), M.glass, { p: wp, r: [a - side * PI / 2, 0, 0], edges: false });
    }
  // the main gear wells and their doors, the nose gear well
  for (const s of [1, -1]) {
    const wy = lowerY(1, 19) - 0.06;
    air.add(box(8.6, 0.12, 7.2, 0.05), M.well, { p: [1.2, wy, s * 19.4], edges: false });
  }
  air.add(box(9.5, 0.12, 3.0, 0.05), M.well, { p: [NOSE_GEAR.x + 0.5, BODY.y - RYB - 0.02, 0], edges: false });
  for (const s of [1, -1]) air.add(box(9.2, 5.6, 0.18, 0.06), M.door, { p: [NOSE_GEAR.x + 0.5, BODY.y - RYB - 2.8, s * 1.7] });
  // the wing tanks' access frames on the intrados (they draw the bays even closed): thin raised strips around each bay
  const rectsL = [];
  for (const s of [1, -1])
    TANKS.forEach((T, ti) => {
      if (T.t5 && s < 0) return;
      const fmat = T.t5 ? M.t5 : M.frame;
      const lo = (d0, d1) => [(x, z) => lowerY(x, z) - d0, (x, z) => lowerY(x, z) - d1];
      const [f0, f1] = lo(0.11, -0.02);
      const du = 0.55 / (T.x1 - T.x0);
      const dz = 0.5;
      air.add(slabGeo(T, s, f0, f1, { u0: 0, u1: du, nx: 1, nz: 8 }), fmat, { edges: false });
      air.add(slabGeo(T, s, f0, f1, { u0: 1 - du, u1: 1, nx: 1, nz: 8 }), fmat, { edges: false });
      air.add(slabGeo(T, s, f0, f1, { z0: T.z0, z1: T.z0 + dz, nx: 10, nz: 1 }), fmat, { edges: false });
      air.add(slabGeo(T, s, f0, f1, { z0: T.z1 - dz, z1: T.z1, nx: 10, nz: 1 }), fmat, { edges: false });
      // inside: spars (front, rear), ribs every ≈ 5, and the fuel
      const [i0, i1] = [(x, z) => lowerY(x, z) + 0.04, (x, z) => upperY(x, z) - 0.08];
      air.add(slabGeo(T, s, i0, i1, { u0: 0, u1: 0.3 / (T.x1 - T.x0), nx: 1, nz: 8 }), M.struct, { edges: false });
      air.add(slabGeo(T, s, i0, i1, { u0: 1 - 0.3 / (T.x1 - T.x0), u1: 1, nx: 1, nz: 8 }), M.struct, { edges: false });
      const nr = Math.max(2, Math.round((T.z1 - T.z0) / 5));
      for (let k = 0; k <= nr; k++) {
        const z = T.z0 + ((T.z1 - T.z0) * k) / nr;
        air.add(slabGeo(T, s, i0, i1, { z0: Math.max(T.z0, z - 0.28), z1: Math.min(T.z1, z + 0.28), nx: 10, nz: 1 }), M.struct, { edges: false });
      }
      // the fuel, cell by cell between the ribs (the ribs and spars stand proud of it: the structure reads)
      const cu = 0.55 / (T.x1 - T.x0);
      for (let k = 0; k < nr; k++) {
        const za = T.z0 + ((T.z1 - T.z0) * k) / nr + 0.3;
        const zb = T.z0 + ((T.z1 - T.z0) * (k + 1)) / nr - 0.3;
        air.add(slabGeo(T, s, (x, z) => lowerY(x, z) + 0.42, (x, z) => upperY(x, z) - 0.3, { u0: cu, u1: 1 - cu, z0: za, z1: zb, nx: 8, nz: 2 }), T.t5 ? M.t5 : M.fuel, { edges: false });
      }
      // the hole `ok` cuts: the bay shrunk by its frame, a cut plane between intrados and extrados (linear in z)
      const zm = 0.5 * (T.z0 + T.z1);
      const xm = 0.5 * (T.x0 + T.x1);
      const yA = 0.5 * (lowerY(xm + T.sk * (T.z0 - zm), T.z0) + upperY(xm + T.sk * (T.z0 - zm), T.z0));
      const yB = 0.5 * (lowerY(xm + T.sk * (T.z1 - zm), T.z1) + upperY(xm + T.sk * (T.z1 - zm), T.z1));
      const bz = (yB - yA) / (T.z1 - T.z0) / s;
      const az = yA - bz * s * T.z0;
      const zz0 = s > 0 ? T.z0 + 0.5 : -T.z1 + 0.5;
      const zz1 = s > 0 ? T.z1 - 0.5 : -T.z0 - 0.5;
      rectsL.push([T.x0 + 0.55, T.x1 - 0.55, zz0, zz1, az, bz, s * T.sk, ti]);
    });
  rectsL.forEach((r, i) => {
    if (i >= NR) return;
    M.wing.userData.skin.uRect.value[i].set(r[0], r[1], r[2], r[3]);
    M.wing.userData.skin.uRectY.value[i].set(r[4], r[5], r[6], 0);
  });
  air.build(group, { opacity: 0.3 });

  /* ── the nacelles: two engines side by side under each wing ── */
  const EZ = ENGINES.z; // n° 1 … 4: 34 26 −26 −34
  const EY = 13.5;
  const BAYW = 8;
  const faces = [];
  const darts = [];
  const hotDiscs = [];
  const engineGroups = [];
  let cutPivot = null;
  const cores = [];
  const WALL = [[18, 8], [96, 8], [108, 9.8], [108, 18.8], [24.5, 18.8]];
  for (let e = 0; e < 4; e++) {
    const z = EZ[e];
    const s = Math.sign(z);
    const outboard = Math.abs(z) > 30;
    const bayMat = e === 1 ? M.eng2 : M.nac;
    const nb = baker();
    const zIn = z - s * BAYW / 2; // the bay's inboard side
    const zOut = z + s * BAYW / 2;
    // walls: the outer one (outboard bays) or the inner one (inboard bays); the splitter belongs to the outboard bay
    const wallAt = outboard ? [zOut, zIn] : [zIn];
    for (const wz of wallAt) {
      if (outboard && wz === zOut && s > 0) continue; // the left outer wall is the cutaway door (built below)
      nb.add(plate(WALL, 0.5, { bevel: 0.08 }), bayMat, { p: [0, 0, wz - 0.25] });
    }
    // the floor (with the lip forward), the boat-tail
    nb.add(box(78, 0.55, BAYW, 0.12), bayMat, { p: [57, 7.9, z] });
    nb.add(box(12.4, 0.5, BAYW, 0.1), bayMat, { p: [102, 8.9, z], r: [0, 0, 0.145] });
    nb.add(box(2.2, 0.32, BAYW, 0.1), bayMat, { p: [19.2, 7.75, z], r: [0, 0, -0.05] }); // the lower lip, sharp
    // the duct, dark: floor, ceiling, sides, and the engine's front behind the compressor
    const ceil = lowerY(28, z) - 0.25;
    nb.add(box(13, 0.08, BAYW - 0.6, 0.02), M.duct, { p: [24.5, 8.25, z], edges: false });
    nb.add(box(13, 0.08, BAYW - 0.6, 0.02), M.duct, { p: [24.5, ceil, z], edges: false });
    for (const k of [-1, 1]) nb.add(box(13, ceil - 8.3, 0.06, 0.02), M.duct, { p: [24.5, (ceil + 8.3) / 2, z + k * (BAYW / 2 - 0.32)], edges: false });
    nb.add(box(73, ceil - 8.3, BAYW - 0.62, 0.05), M.duct, { p: [68, (ceil + 8.3) / 2, z], edges: false });
    // the intake ramp: a panel sloping down from the lip into the duct (it catches the light: the mouth has depth, not a flat black)
    nb.add(box(12.6, 0.18, BAYW - 0.9, 0.04), M.struct, { p: [25.0, ceil - 2.0, z], r: [0, 0, -0.3] });
    // the lips: rims along the raked front edges of the walls
    for (const wz of [zIn, zOut]) strut(nb, [24.6, 18.6, wz], [18.1, 8.0, wz], 0.34, bayMat);
    // the nozzle: the bucket (the reverser's eyelids), the primary nozzle inside, a dark core
    nb.add(new THREE.LatheGeometry([[3.42, 3], [3.42, 15], [3.72, 15], [3.98, 3], [3.98, 0], [3.42, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 40), e === 1 ? M.eng2 : M.noz, { p: [105, EY, z], r: RXA, th: 30 });
    nb.add(new THREE.LatheGeometry([[2.15, 11], [2.4, 11], [2.62, 0], [2.3, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 32), M.nozIn, { p: [104, EY, z], r: RXA, th: 30 });
    nb.add(new THREE.CircleGeometry(2.2, 28), M.duct, { p: [111.5, EY, z], r: [0, PI / 2, 0], edges: false });
    nb.build(group, { receive: false, opacity: 0.3 });
    // the compressor face: a dark disc, eighteen blades, the spinner — it turns with the thrust
    const face = grp(group, [30.6, EY, z]);
    const fb = baker();
    fb.add(cyl(3.2, 0.25, 0.05, 36), M.duct, { r: RXA, edges: false });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      fb.add(box(0.3, 2.3, 0.85, 0.06), M.blade, { p: [0.3, Math.cos(a) * 1.95, Math.sin(a) * 1.95], r: [a, 0, 0], edges: false });
    }
    fb.add(new THREE.LatheGeometry([[0, 1.9], [0.45, 1.5], [0.85, 0.7], [1.0, 0], [0, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24), M.spinner, { r: [0, 0, PI / 2], th: 40 });
    fb.build(face, { receive: false });
    faces.push(face);
    // the reheat: an amber dart and a glow at the exit; the primary nozzle's hot disc
    const eg = grp(group, [116.2, EY, z]);
    const outer = new THREE.Mesh(dartGeo(2.1, 0.55), addMat(C_AMBER, 1.25));
    outer.material.vertexColors = true;
    const inner = new THREE.Mesh(dartGeo(1.05, 0.15), addMat(C_AMBER.clone().lerp(C_PAPER, 0.5), 1.6));
    inner.material.vertexColors = true;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: C_AMBER.clone().multiplyScalar(1.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sprite.position.x = 1.5;
    outer.renderOrder = inner.renderOrder = sprite.renderOrder = 6;
    eg.add(outer, inner, sprite);
    darts.push({ outer, inner, sprite });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 28), addMat(C_AMBER, 1.4));
    disc.position.set(114.6, EY, z);
    disc.rotation.y = PI / 2;
    disc.renderOrder = 6;
    group.add(disc);
    hotDiscs.push(disc);
    engineGroups.push(eg);
  }
  // the cutaway: the left nacelle's outer wall is a door hinged along its top; the two engines' cores behind it
  {
    const zo = EZ[0] + BAYW / 2;
    cutPivot = grp(group, [0, 18.6, zo]);
    const cb = baker();
    cb.add(plate(WALL.map(([x, y]) => [x, y - 18.6]), 0.5, { bevel: 0.08 }), M.nac, { p: [0, 0, -0.25] });
    cb.build(cutPivot, { receive: false, opacity: 0.3 });
    for (const z of [EZ[0], EZ[1]]) {
      const cg = grp(group, [0, EY, z]);
      const kb = baker();
      kb.add(new THREE.LatheGeometry([[0, 32], [2.9, 32], [3.3, 40], [3.3, 58], [2.7, 64], [3.1, 70], [3.1, 96], [2.6, 104], [0, 104]].map(([r, y]) => new THREE.Vector2(r, y)), 32), M.core, { r: RXA, th: 25 });
      for (let x = 42; x < 58; x += 3.2) kb.add(cyl(3.42, 0.5, 0.08, 32), M.hub, { p: [x, 0, 0], r: RXA, edges: false });
      kb.build(cg, { receive: false });
      cg.visible = false;
      cores.push(cg);
    }
  }

  /* ── the gear ── */
  const R_MAIN = GEAR.tyre.r;
  const PIV_Y = lowerY(0, GEAR.track) - 0.25;
  const LEG = PIV_Y - R_MAIN; // pivot → axle
  const spinMain = [];
  const legs = [];
  let tyre2G = null;
  let leftBogie = null;
  for (const s of [1, -1]) {
    const legMat = s > 0 ? M.legL : M.gear;
    const piv = grp(group, [0, PIV_Y, s * GEAR.track]);
    legs.push(piv);
    const lb = baker();
    lb.add(box(4.8, 1.0, 1.2, 0.25), legMat, { p: [0, -0.45, 0] }); // the trunnion (it swings about x)
    lb.add(cyl(1.0, LEG * 0.62, 0.15, 32), legMat, { p: [0, -0.3 - LEG * 0.31, 0] }); // the oleo's outer cylinder
    lb.add(cyl(1.16, 0.62, 0.1, 32), legMat, { p: [0, -0.3 - LEG * 0.62, 0] }); // the gland collar
    lb.add(cyl(0.64, LEG * 0.33, 0.1, 32), M.chrome, { p: [0, -LEG * 0.79, 0] }); // the chromed piston
    lb.add(box(10.8, 0.95, 1.05, 0.22), legMat, { p: [0, -LEG, 0] }); // the bogie beam
    for (const k of [-1, 1]) lb.add(box(1.7, 2.0, 0.34, 0.1), legMat, { p: [0, -LEG + 0.5, k * 0.7] }); // the fork
    for (const dx of [-1, 1]) lb.add(cyl(0.42, 2 * GEAR.bogie.dz + 2.6, 0.05, 16), legMat, { p: [dx * GEAR.bogie.dx, -LEG, 0], r: RZA });
    // the torque link (compas) ahead of the leg: two arms meeting at an apex, its pin
    const ap = [-2.6, -LEG * 0.72, 0];
    strut(lb, [-0.95, -LEG * 0.6, 0], ap, 0.36, legMat);
    strut(lb, ap, [-0.72, -LEG * 0.9, 0], 0.36, legMat);
    lb.add(cyl(0.3, 1.1, 0.05, 12), M.chrome, { p: ap, r: RZA, edges: false });
    // the pitch damper, inboard of the link
    strut(lb, [-0.8, -LEG * 0.66, -s * 0.85], [-4.4, -LEG + 0.35, -s * 0.85], 0.26, M.chrome);
    // the drag brace (two tubes, a knee) forward into the wing; the side brace inboard
    const knee = [-5.2, -LEG * 0.2, 0];
    strut(lb, [-0.5, -LEG * 0.4, 0], knee, 0.42, legMat);
    strut(lb, knee, [-9.8, 0.3, 0], 0.42, legMat);
    lb.add(box(1.0, 1.0, 1.0, 0.2), legMat, { p: knee });
    strut(lb, [0, -LEG * 0.3, -s * 0.7], [0, 0.3, -s * 6.8], 0.38, legMat);
    // the leg door: a fairing on the outboard side
    lb.add(box(3.6, LEG * 0.55, 0.2, 0.08), M.door, { p: [0.3, -LEG * 0.3, s * 1.4] });
    lb.build(piv, { receive: false });
    // the bogie's four wheels
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) {
        const isT2 = s > 0 && dx < 0 && dz < 0; // tyre 2: front, inboard, of the LEFT bogie
        const w = wheel(piv, [dx * GEAR.bogie.dx, -LEG, dz * GEAR.bogie.dz], R_MAIN, GEAR.tyre.w, isT2 ? M.tyre2 : M.tyre, M, dz);
        spinMain.push(w.spin);
        if (isT2) tyre2G = w.g;
      }
    if (s > 0) leftBogie = piv;
  }
  // tyre 2's strips of rubber (they stream back and flap when it bursts) — in the bogie's frame, not turning
  const strips = [];
  for (let i = 0; i < 6; i++) {
    const sg = grp(tyre2G, [0.6 + 0.3 * i, 2.5 - 0.2 * i, -0.75 + 0.3 * i]);
    const m = new THREE.Mesh(box(4.4, 0.14, 0.55, 0.05), M.tyre2);
    m.position.x = 2.2;
    m.castShadow = true;
    sg.add(m);
    sg.visible = false;
    strips.push(sg);
  }
  // the nose gear: a long leg, twin wheels
  const R_NOSE = 2.0;
  const NPIV = BODY.y - RYB - 0.3;
  const NLEG = NPIV - R_NOSE;
  const nosePiv = grp(group, [NOSE_GEAR.x, NPIV, 0]);
  {
    const nb = baker();
    nb.add(box(1.4, 1.0, 3.0, 0.2), M.gear, { p: [0, -0.4, 0] });
    nb.add(cyl(0.72, NLEG * 0.58, 0.12, 28), M.gear, { p: [0, -0.3 - NLEG * 0.29, 0] });
    nb.add(cyl(0.95, 0.9, 0.1, 28), M.gear, { p: [0, -NLEG * 0.62, 0] }); // the steering collar
    nb.add(cyl(0.48, NLEG * 0.36, 0.08, 28), M.chrome, { p: [0, -NLEG * 0.8, 0] });
    nb.add(box(1.2, 1.1, 1.6, 0.2), M.gear, { p: [0, -NLEG, 0] });
    nb.add(cyl(0.3, 2 * NOSE_GEAR.dz + 1.6, 0.05, 14), M.gear, { p: [0, -NLEG, 0], r: RZA });
    const ap = [1.9, -NLEG * 0.75, 0];
    strut(nb, [0.7, -NLEG * 0.64, 0], ap, 0.28, M.gear);
    strut(nb, ap, [0.55, -NLEG * 0.92, 0], 0.28, M.gear);
    strut(nb, [-0.3, -NLEG * 0.35, 0], [-7.5, 0.3, 0], 0.38, M.gear); // the drag strut, forward
    nb.build(nosePiv, { receive: false });
  }
  const spinNose = [];
  for (const dz of [-1, 1]) spinNose.push(wheel(nosePiv, [0, -NLEG, dz * NOSE_GEAR.dz], R_NOSE, 1.3, M.tyre, M, dz).spin);

  /* ── tank 5's panel (magnified ≈ 2×): a plate in the intrados with a dome that bulges, both torn off together; the hole it leaves ── */
  const [PX, PZ] = TANK5.panel;
  const PY = lowerY(PX, PZ);
  const panelG = grp(group, [PX, PY - 0.06, PZ]);
  {
    const pb = baker();
    pb.add(box(TANK5.panelSize, 0.22, TANK5.panelSize, 0.06), M.t5);
    for (let i = 0; i < 12; i++) {
      const k = (i % 3) / 2 - 0.5;
      const side = Math.floor(i / 3);
      const h = TANK5.panelSize * 0.4;
      const p = side === 0 ? [k * 2 * h, -0.12, h] : side === 1 ? [k * 2 * h, -0.12, -h] : side === 2 ? [h, -0.12, k * 2 * h] : [-h, -0.12, k * 2 * h];
      pb.add(cyl(0.11, 0.08, 0.02, 8), M.t5, { p, edges: false });
    }
    pb.build(panelG, { receive: false });
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(TANK5.panelSize * 0.48, 24, 10, 0, TAU, PI / 2, PI / 2), M.t5);
  dome.position.y = -0.08;
  dome.scale.set(1, 0.05, 1);
  panelG.add(dome);
  const hole = new THREE.Mesh(box(TANK5.panelSize * 0.92, 0.04, TANK5.panelSize * 0.92, 0.02), M.hole);
  hole.position.set(PX, PY - 0.03, PZ);
  hole.visible = false;
  group.add(hole);

  /* ── the tyre piece (> 4 kg, magnified) ── */
  const chunk = new THREE.Mesh(box(2.0, 0.7, 1.4, 0.22), M.tyre2);
  chunk.castShadow = true;
  chunk.visible = false;
  group.add(chunk);
  const C0 = [GEAR.tyre2[0], 2 * R_MAIN, GEAR.tyre2[2]];
  const CH = [PX + 1.2, PY - 0.5, PZ + 0.6];
  const CC = [-3, 13, 19.5];

  /* ── the kerosene: a drip (1979), then the jet out of the panel's hole — a pale vapour that stretches behind the wing ── */
  const leakG = grp(group, [PX, PY - 0.3, PZ]);
  const jet = makeRibbon({ nu: 60, ns: 6, mode: 2, axis: [1, -0.16, 0.05], c0: VAPOUR, freq: 0.09, scroll: 9, wave: 1.5, wp: 0.6, order: 4 });
  const drip = makeRibbon({ nu: 30, ns: 2, mode: 2, axis: [0.22, -1, 0], c0: VAPOUR, freq: 0.32, scroll: 12, wave: 0, wp: 1, order: 4 });
  const vapour = makePuffs({
    count: 90, seed: 31, life: 1.0, size: [3, 20], wobble: 3, soft: 1.8, c0: VAPOUR, maxPx: 260, order: 4,
    origin: (r, o) => { o[0] = (r() - 0.5) * 1.5; o[1] = (r() - 0.5) * 0.8; o[2] = (r() - 0.5) * 1.5; },
    vel: (r, v) => { v[0] = 1; v[1] = -0.12 - 0.12 * r(); v[2] = (r() - 0.5) * 0.18; },
  });
  leakG.add(jet.mesh, drip.mesh, vapour.points);

  /* ── THE FIRE: born under the left wing behind the gear, trailing far behind the aircraft ── */
  const ROOT = [5, 12.5, 18.2];
  const trail = grp(group, ROOT);
  const smokeRib = makeRibbon({ nu: 70, ns: 6, mode: 1, axis: [1, 0.02, 0.02], c0: SMOKE_DARK, c1: SMOKE_LIT, freq: 0.024, scroll: 2.4, wave: 4, wp: 0.65, order: 4 });
  const fireRib = makeRibbon({ nu: 100, ns: 8, mode: 0, axis: [1, -0.03, 0.02], c0: FIRE_CORE, c1: FIRE_HOT, c2: FIRE_RED, c3: FIRE_SOOT, freq: 0.05, scroll: 5.5, wave: 2.5, wp: 0.5, order: 5 });
  const firePuffs = makePuffs({
    count: 170, seed: 41, life: 1.0, size: [3, 12], wobble: 2, soft: 0.35, c0: FIRE_CORE, c1: FIRE_RED, c2: FIRE_SOOT, mid: 0.35, maxPx: 300, order: 5,
    origin: (r, o) => { o[0] = r() * 3; o[1] = (r() - 0.5) * 3; o[2] = (r() - 0.5) * 3; },
    vel: (r, v) => { v[0] = 0.55 + 0.45 * r(); v[1] = (r() - 0.6) * 0.09; v[2] = (r() - 0.5) * 0.09; },
  });
  const smokePuffs = makePuffs({
    count: 140, seed: 43, life: 2.6, size: [18, 96], rise: 22, wobble: 10, soft: 0.5, c0: SMOKE_LIT.clone().multiplyScalar(0.35), c1: SMOKE_DARK, mid: 0.3, maxPx: 420, order: 4,
    origin: (r, o) => { o[0] = 20 + r() * 60; o[1] = (r() - 0.5) * 8; o[2] = (r() - 0.5) * 8; },
    vel: (r, v) => { v[0] = 0.6 + 0.4 * r(); v[1] = (r() - 0.3) * 0.08; v[2] = (r() - 0.5) * 0.1; },
  });
  trail.add(smokeRib.mesh, smokePuffs.points, fireRib.mesh, firePuffs.points);
  // the light it throws: under the wing, a bit behind the root (the intrados, the gear, the ground when low)
  const fireLight = new THREE.PointLight(new THREE.Color(0xff8a2a).multiplyScalar(1.35), 0, 0, 2);
  fireLight.position.set(18, -4, 0);
  fireLight.castShadow = false;
  trail.add(fireLight);
  const tailLight = new THREE.PointLight(new THREE.Color(0xff5a1a).multiplyScalar(1.3), 0, 0, 2);
  tailLight.position.set(120, -6, 0);
  trail.add(tailLight);
  // the glow carried on the ground under the fire (placed in the world every frame, stays flat on y = 0)
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTexture(), color: FIRE_HOT.clone().multiplyScalar(0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  decal.renderOrder = 3;
  decal.matrixAutoUpdate = true;
  group.add(decal);

  /* ── surge: flame puffs coughed out of engines 1 and 2's intakes ── */
  const surge = makePuffs({
    count: 90, seed: 51, life: 0.55, size: [3, 13], wobble: 1, soft: 1.5, additive: true, c0: FIRE_HOT.clone().multiplyScalar(0.7), c1: FIRE_RED.clone().multiplyScalar(0.7), mid: 1, maxPx: 200, period: 0.9, gate: 0.45, order: 6,
    origin: (r, o) => { o[0] = 19 + r() * 2; o[1] = 9 + r() * 8; o[2] = 22.5 + r() * 15; return r(); },
    vel: (r, v) => { v[0] = -45 - 40 * r(); v[1] = (r() - 0.4) * 12; v[2] = (r() - 0.5) * 12; },
  });
  group.add(surge.points);

  // the bounce from below: the intrados reads (light clay on the dark, never dark on dark), in the aircraft's frame
  const bounce = new THREE.DirectionalLight(0xffd6a8, 0.6);
  bounce.position.set(0, -200, 0);
  bounce.target.position.set(0, 0, 0);
  bounce.castShadow = false;
  group.add(bounce, bounce.target);

  /* ── anchors ── */
  const nosePt = fusePt(PLANE.nose, 0);
  const T5 = TANKS[0];
  const t5z = 0.5 * (T5.z0 + T5.z1);
  const t5x = tankX(T5, t5z, 0.5);
  const anchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const A = {
    focus: anchor(group, 0, BODY.y, 0),
    fault: anchor(group, 0, 0, 0),
    nose: anchor(group, nosePt[0], nosePt[1], nosePt[2]),
    tank5: anchor(group, t5x, lowerY(t5x, t5z), t5z),
    panel: anchor(panelG, 0, 0, 0),
    tyre2: anchor(tyre2G, 0, 0, 0),
    gearLeft: anchor(leftBogie, 0, -LEG * 0.5, 0),
    engine1: anchor(faces[0], 0, 0, 0),
    engine2: anchor(faces[1], 0, 0, 0),
    nozzles: anchor(group, 121, EY, 0),
    fire: anchor(trail, 0, 0, 0),
    chunk: anchor(chunk, 0, 0, 0),
  };
  const FAULT_AT = { [CULPRIT.tank5]: A.tank5, [CULPRIT.tyre2]: A.tyre2, [CULPRIT.engine2]: A.engine2, [CULPRIT.gear]: A.gearLeft };
  let lastC = -1;
  const N = [1, 1, 1, 1];
  const ribbons = [jet, drip, smokeRib, fireRib];
  const puffs = [vapour, firePuffs, smokePuffs, surge];

  return {
    group,
    A,
    haloR: 24,
    update(S, time, px) {
      const pxs = px || 1000;
      for (let i = 0; i < ribbons.length; i++) ribbons[i].u.uTime.value = time;
      for (let i = 0; i < puffs.length; i++) {
        puffs[i].u.uTime.value = time;
        puffs[i].u.uPx.value = pxs;
      }

      // the part in fault
      const c = Math.round(S.culprit ?? 0);
      const F = clamp01(S.fault ?? 0);
      setAlarm(M.t5, c === CULPRIT.tank5 ? F : 0);
      heal(M.t5, c === CULPRIT.tank5 ? clamp01(S.depuis ?? 0) : 0);
      setAlarm(M.tyre2, c === CULPRIT.tyre2 ? F : 0);
      setAlarm(M.eng2, c === CULPRIT.engine2 ? F : 0);
      setAlarm(M.legL, c === CULPRIT.gear ? F : 0);
      if (c !== lastC) {
        lastC = c;
        (FAULT_AT[c] ?? A.focus).add(A.fault);
        A.fault.position.set(0, 0, 0);
      }
      // what works: the skin opens over the tanks (from the centre out), the fuel shows green
      M.wing.userData.skin.uOpen.value = smooth(0, 1, clamp01(S.ok ?? 0)) * 0.999;

      // the gear: legs swing inward, the nose gear forward; the wheels roll with the distance
      const g = clamp01(S.gear ?? 1);
      legs[0].rotation.x = (1 - g) * PI * 0.5;
      legs[1].rotation.x = -(1 - g) * PI * 0.5;
      nosePiv.rotation.z = -(1 - g) * PI * 0.5;
      const run = S.run ?? 0;
      for (let i = 0; i < spinMain.length; i++) spinMain[i].rotation.z = run / R_MAIN;
      for (let i = 0; i < spinNose.length; i++) spinNose[i].rotation.z = run / R_NOSE;

      // tyre 2 bursts: it flattens, its strips stream back and flap
      const b = clamp01(S.burst ?? 0);
      tyre2G.scale.set(1 + 0.08 * b, 1 - 0.22 * b, 1 + 0.05 * b);
      for (let i = 0; i < strips.length; i++) {
        const st = strips[i];
        st.visible = b > 0.02;
        st.scale.set(0.25 + 0.75 * b, 1, 1);
        st.rotation.z = 0.2 + 0.75 * b * (0.5 + 0.5 * Math.sin(time * 7.3 + i * 1.9));
        st.rotation.y = 0.25 * Math.sin(time * 5.1 + i * 2.7) * b;
      }

      // the tyre piece: up and forward to the intrados under tank 5 (0.85 the hit), then it bounces off and is gone
      const k = clamp01(S.chunk ?? 0);
      chunk.visible = k > 0.002 && k < 0.995;
      if (k <= 0.85) {
        const t = k / 0.85;
        const a = (1 - t) * (1 - t);
        const bb = 2 * (1 - t) * t;
        const cc = t * t;
        chunk.position.set(a * C0[0] + bb * CC[0] + cc * CH[0], a * C0[1] + bb * CC[1] + cc * CH[1], a * C0[2] + bb * CC[2] + cc * CH[2]);
        chunk.scale.setScalar(1);
      } else {
        const r = (k - 0.85) / 0.15;
        chunk.position.set(CH[0] + 9 * r, CH[1] - 3 * r - 9 * r * r, CH[2] + 1.5 * r);
        chunk.scale.setScalar(Math.max(0.001, 1 - r));
      }
      chunk.rotation.set(k * 7.0, k * 3.1, k * 9.3);

      // tank 5's panel: it bulges, then it is blown off and falls behind, tumbling; the hole stays
      const t = clamp01(S.tear ?? 0);
      const bulge = smooth(0, 0.3, t);
      const off = clamp01((t - 0.3) / 0.7);
      dome.scale.y = 0.05 + 0.95 * bulge;
      panelG.position.set(PX + 30 * off, PY - 0.06 - 0.4 * bulge - 48 * off * off, PZ + 3 * off);
      panelG.rotation.set(4.5 * off, 0.6 * off, 2.6 * off);
      panelG.visible = t < 0.985;
      hole.visible = t > 0.3;

      // the engines: blades (they slow and stop with the thrust, never turning back), reheat darts, hot discs
      N[0] = clamp01(S.n1 ?? 1);
      N[1] = clamp01(S.n2 ?? 1);
      N[2] = clamp01(S.n3 ?? 1);
      N[3] = clamp01(S.n4 ?? 1);
      for (let e = 0; e < 4; e++) {
        const n = N[e];
        faces[e].rotation.x = 14 * (1 - n * n) + 9 * time * smooth(0.45, 0.75, n);
        const kd = smooth(0.25, 0.95, n) * (0.94 + 0.06 * Math.sin(time * 2.1 + e * 1.7));
        const d = darts[e];
        const on = kd > 0.01;
        d.outer.visible = d.inner.visible = d.sprite.visible = on;
        d.outer.scale.set(17 * (0.35 + 0.65 * kd), 0.75 + 0.25 * kd, 0.75 + 0.25 * kd);
        d.inner.scale.set(10 * (0.35 + 0.65 * kd), 1, 1);
        d.outer.material.opacity = 0.75 * kd;
        d.inner.material.opacity = 0.9 * kd;
        d.sprite.material.opacity = 0.7 * kd;
        d.sprite.scale.setScalar(9 * (0.5 + 0.5 * kd));
        hotDiscs[e].material.opacity = 0.9 * smooth(0.05, 0.6, n);
        hotDiscs[e].visible = n > 0.03;
      }
      // the cutaway: the left nacelle's outer wall opens upward, the cores show
      const cut = smooth(0, 1, clamp01(S.cutaway ?? 0));
      cutPivot.rotation.x = -1.9 * cut;
      cores[0].visible = cores[1].visible = cut > 0.01;
      // surge: engines 1 and 2 cough flame out of their intakes
      const sg = clamp01(S.surge ?? 0);
      surge.u.uAmount.value = 0.9 * sg;
      surge.points.visible = sg > 0.003;

      // the trail's frame: the gases follow the flight path, not the nose (most of the pitch is taken back out)
      const pitch = (S.pitch ?? 0) * DEG;
      trail.rotation.z = 0.75 * pitch;
      leakG.rotation.z = 0.75 * pitch;

      // the kerosene
      const L = clamp01(S.leak ?? 0);
      const kd0 = smooth(0.003, 0.03, L) * (1 - smooth(0.14, 0.3, L));
      drip.u.uAmount.value = 1.6 * kd0;
      drip.u.uLen.value = 40;
      drip.u.uW0.value = 0.8;
      drip.u.uW1.value = 1.3;
      drip.mesh.visible = kd0 > 0.003;
      const kj = smooth(0.12, 0.7, L);
      const kf = 1 - 0.88 * smooth(0.1, 0.6, clamp01(S.fire ?? 0)); // the fire eats the jet (retouche 15/11: no pale cloud left in the fire)
      jet.u.uAmount.value = 0.95 * kj * kf;
      jet.u.uLen.value = 50 + 190 * kj;
      jet.u.uW0.value = 1.0;
      jet.u.uW1.value = 8 + 18 * kj;
      jet.mesh.visible = kj > 0.003;
      vapour.u.uAmount.value = 0.45 * kj * kf;
      vapour.u.uScale.value = (50 + 150 * kj) / 1.0;
      vapour.points.visible = kj > 0.003;

      // THE FIRE
      const f = clamp01(S.fire ?? 0);
      const len = 40 + 400 * f;
      const on = f > 0.003;
      const breath = 0.9 + 0.07 * Math.sin(time * 1.3) + 0.03 * Math.sin(time * 2.9 + 1.1); // slow, never a flicker
      fireRib.u.uLen.value = len;
      fireRib.u.uW0.value = 3.5 + 3.0 * f;
      fireRib.u.uW1.value = 14 + 36 * f;
      fireRib.u.uAmount.value = smooth(0, 0.06, f);
      smokeRib.u.uLen.value = len * 1.55;
      smokeRib.u.uW0.value = 4 + 3 * f;
      smokeRib.u.uW1.value = 20 + 62 * f;
      smokeRib.u.uRise.value = 130 * f;
      smokeRib.u.uAmount.value = 0.95 * smooth(0.02, 0.3, f);
      firePuffs.u.uScale.value = len * 0.85;
      firePuffs.u.uGrow.value = 0.45 + 0.55 * f;
      firePuffs.u.uAmount.value = 0.2 * smooth(0, 0.1, f);
      smokePuffs.u.uScale.value = (len * 1.3) / 2.6;
      smokePuffs.u.uGrow.value = 0.4 + 0.6 * f;
      smokePuffs.u.uAmount.value = 0.85 * smooth(0.05, 0.4, f);
      fireRib.mesh.visible = smokeRib.mesh.visible = firePuffs.points.visible = smokePuffs.points.visible = on;
      fireLight.intensity = on ? 300 * f * breath : 0;
      tailLight.intensity = on ? 420 * f * breath : 0;
      fireLight.visible = tailLight.visible = on;
      // the glow on the ground: flat at y = 0 under the trail, fading as the aircraft climbs
      const alt = S.alt ?? 0;
      const kg = f * (1 - smooth(60, 560, alt));
      decal.visible = kg > 0.004;
      if (decal.visible) {
        group.updateMatrix();
        _v.set(ROOT[0], ROOT[1], ROOT[2]).applyMatrix4(group.matrix);
        const yaw = group.rotation.y;
        const cx = Math.cos(yaw);
        const cz = -Math.sin(yaw);
        _v2.set(_v.x + cx * len * 0.4, 0.45, _v.z + cz * len * 0.4);
        _e.set(-PI / 2, yaw, 0, "YXZ");
        _q.setFromEuler(_e);
        _m2.compose(_v2, _q, _s.set(len * 1.05, 60 + 40 * f, 1));
        _mi.copy(group.matrix).invert();
        _m.multiplyMatrices(_mi, _m2);
        _m.decompose(decal.position, decal.quaternion, decal.scale);
        decal.material.opacity = 0.75 * kg * breath;
      }
    },
  };
}
