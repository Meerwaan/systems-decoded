// DOSSIER 055 — Roulette du dentiste : THE MOUTH, maquette ×10, seen like an X-ray — and inside it, FULL, the hero molar's
// three layers (enamel, dentin, pulp and its nerve) and the heat that crosses them.
//
// Frame (plan.js MOLAR): origin at the hero molar's neck, +y occlusal, −x mesial (the front of the mouth), +z buccal (the
// camera's side: no cheek there), −z lingual (the tongue).
//   buildMouth() → { group, A, halo, update(p, time, px) }
//   halo   an Object3D world.js moves every frame behind the handpiece's head (away from the camera): the soft light the
//          full head stands on. Its brightness is p.halo.
//   A      contact enamel dentin pulp nerve gum root crown upper neighbour (the layer anchors sit ON the section plane:
//          the callouts point at the right band of the cut, and roughly at it through the glass when the tooth is whole)
//   update(p): mouth 0–1 (the X-ray shell: gum, bone, neighbours, the upper arch, the tongue) · section 0–1 (0 the molar
//     whole, its enamel a glass you read the dentin and the pulp through; 1 cut open along x–y through the contact, the
//     camera's half gone: the three layers in plain section) · heat 0–1 (the front of the heat from the contact: 0 → 0.4
//     the enamel, 0.4 → 0.85 the dentin, 0.85 → 1 it touches the pulp) · spot 0–1 (the hot spot at the bite, signal: it
//     grows and goes down the bur) · hot 0–1 (the pulp turns signal) · safe 0–1 (veille: the pulp by 0.6, then at 1 the
//     whole tooth) · bite 0–1 (the cavity's depth) · dust 0–1 (enamel dust thrown from the bite) · litEnamel litDentin
//     litPulp 0–1 (the layer the voice names: a liseré) · halo 0–1 · lean (degrees, read if world.js passes it: the bur's
//     tilt, which the cavity and the dust follow; 24 otherwise)
//
// HOW IT IS MADE. The four layers are signed-distance functions written ONCE (the constants below) and evaluated twice:
// in JS, to mesh them (surface nets, at build), and in GLSL (generated from the same numbers) to draw the cut exactly —
// the outer shell's back faces, where the plane uncovers them, find where the eye's ray crosses the plane, classify that
// point (enamel / dentin / pulp / nerve / cavity / outside) and write their depth ON the plane. No stencil, no cap mesh.
// The pulp is hollow in the cut (its walls, the nerve full inside); the cavity is a capsule along the bur that the
// shaders subtract. The heat lives in the matter: a front at a distance from the contact, a trail behind it, the spot.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, anchor } from "@kit/build3d.js";
import { MOLAR, TEETH, UPPER, GUM, HAND } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const DEG = Math.PI / 180;
const f = (v) => {
  const s = (+v).toFixed(4);
  return s === "-0.0000" ? "0.0000" : s;
};
const v3 = (a) => `vec3(${f(a[0])}, ${f(a[1])}, ${f(a[2])})`;
const c3 = (c) => `vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)})`;

/* ───────────────────────────── the shapes (cm of the maquette, MOLAR frame) ───────────────────────────── */

/** Where the section stops (through the decay, the canals and the nerve) and where it starts (clear of the tooth). */
const ZC = 0.55;
const ZTOP = 5.7;
/** The cavity: a capsule of this radius along the bur (the bur's end is 0.5), this long above its bottom. */
const CAVR = 0.62;
const CAV_LEN = 5;

/** A tooth: a superellipse in plan that bulges at mid-height, cusps on top (a height field), a trunk, roots. */
const HERO = {
  a0: 4.55, aK: 0.95, aNeck: 0.16, b0: 4.0, bK: 1.0, bNeck: 0.2, top: 7.6, n: 2.5,
  base: 5.5, s2: 3.4,
  // mesiobuccal, distobuccal, distal, mesiolingual, distolingual: x, z, height
  cusps: [[-3.1, 2.5, 1.75], [0.5, 2.7, 1.65], [3.6, 1.5, 1.25], [-2.8, -2.5, 1.95], [1.9, -2.6, 1.85]],
  dip: 0, dipAt: [MOLAR.contact[0], MOLAR.contact[2]], // the distal pit where the decay is (depth set below)
  trunk: 3.8,
  roots: [
    { a: [-2.4, -1.4, 0.2], b: [-2.0, -13.6, 0.2], r1: 1.75, r2: 0.55 },
    { a: [2.4, -1.4, 0.2], b: [3.0, -13.1, 0.2], r1: 1.7, r2: 0.55 },
  ],
  zr: 0.2, zs: 1.5, // roots flattened mesiodistally: wider toward the cheek and the tongue
  dbase: 4.15, dk: 0.42, // the enamel-dentin junction: under the cusps, flatter (enamel ≈ 2.2–2.5 there, ≈ 1.2 in the pit)
};
const PREMOLAR = {
  a0: 3.0, aK: 0.55, aNeck: 0.16, b0: 3.3, bK: 0.75, bNeck: 0.18, top: 8.0, n: 2.4, base: 5.6, s2: 3.0,
  cusps: [[0, 1.6, 2.2], [0, -1.9, 1.3]], dip: 0, dipAt: [0, 0], trunk: 3,
  roots: [{ a: [0, -1.4, 0], b: [0.3, -13.8, 0], r1: 1.55, r2: 0.5 }], zr: 0, zs: 1.5,
};
const MOLAR2 = {
  a0: 4.3, aK: 0.95, aNeck: 0.16, b0: 3.8, bK: 1.0, bNeck: 0.2, top: 7.1, n: 2.5, base: 5.2, s2: 3.2,
  cusps: [[-2.8, 2.3, 1.6], [2.3, 2.3, 1.45], [-2.6, -2.3, 1.75], [2.2, -2.4, 1.6]], dip: 0, dipAt: [0, 0], trunk: 3.6,
  roots: [
    { a: [-2.2, -1.4, 0.2], b: [-1.4, -12.8, 0.2], r1: 1.6, r2: 0.55 },
    { a: [2.2, -1.4, 0.2], b: [2.6, -12.2, 0.2], r1: 1.55, r2: 0.55 },
  ],
  zr: 0.2, zs: 1.5,
};

/** The pulp: a chamber, four horns under the cusps, two canals down the roots (wider than life: 0.62, to be read). */
const CH = { c: [0, 0, 0.25], h: [2.75, 2.2, 1.9], r: 1.1 };
const HORNS = [[-2.05, 0.85], [-1.85, 0.2], [0.9, 0.9], [1.25, 0.2]].map(([x, z]) => ({ a: [x, 1.2, z], b: [x * 1.02, 3.15, z], r1: 0.5, r2: 0.5 }));
const CANALS = [
  { a: [-2.2, -1.4, 0.45], b: [-2.0, -13.2, 0.45], r1: 0.62, r2: 0.28 },
  { a: [2.2, -1.4, 0.45], b: [3.0, -12.7, 0.45], r1: 0.62, r2: 0.28 },
];
/** The nerve: a thread up each canal, across the chamber, a branch into the two horns that the cut opens. */
const NERVE = [
  [[-2.02, -12.9, 0.5], [-2.2, -5.5, 0.5], 0.12, 0.168],
  [[-2.2, -5.5, 0.5], [-2.25, -1.3, 0.5], 0.168, 0.184],
  [[-2.25, -1.3, 0.5], [-0.9, 0.5, 0.5], 0.184, 0.208],
  [[3.0, -12.4, 0.5], [2.55, -5.5, 0.5], 0.12, 0.168],
  [[2.55, -5.5, 0.5], [2.25, -1.3, 0.5], 0.168, 0.184],
  [[2.25, -1.3, 0.5], [0.9, 0.5, 0.5], 0.184, 0.208],
  [[-0.9, 0.5, 0.5], [0.9, 0.5, 0.5], 0.208, 0.208],
  [[-0.9, 0.5, 0.5], [-1.95, 2.95, 0.55], 0.16, 0.104],
  [[0.9, 0.5, 0.5], [1.05, 2.95, 0.55], 0.16, 0.104],
];

function smin(a, b, k) {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return b + (a - b) * h - k * h * (1 - h);
}
const smax = (a, b, k) => -smin(-a, -b, k);
function capT(px, py, pz, a, b, r1, r2) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  const h = clamp01((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(qx - bx * h, qy - by * h, qz - bz * h) - (r1 + (r2 - r1) * h);
}
function toothFns(T) {
  const sUp = (y) => Math.pow(Math.max(Math.sin(clamp01(y / T.top) * Math.PI), 0), 0.75);
  const hA = (y) => (y >= 0 ? T.a0 + T.aK * sUp(y) : T.a0 + T.aNeck * y);
  const hB = (y) => (y >= 0 ? T.b0 + T.bK * sUp(y) : T.b0 + T.bNeck * y);
  const plan = (x, z, A, B) => (Math.pow(Math.pow(Math.abs(x) / A, T.n) + Math.pow(Math.abs(z) / B, T.n), 1 / T.n) - 1) * Math.min(A, B);
  const cusps = (x, z) => {
    let s = 0;
    for (const [cx, cz, h] of T.cusps) s += h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / T.s2);
    return s;
  };
  const topH = (x, z) => T.base + cusps(x, z) - T.dip * Math.exp(-((x - T.dipAt[0]) ** 2 + (z - T.dipAt[1]) ** 2) / 0.9);
  const outer = (x, y, z) => {
    let c = smax(plan(x, z, hA(y), hB(y)), y - topH(x, z), 0.9);
    c = smax(c, -(y + T.trunk), 0.7);
    const zq = T.zr + (z - T.zr) / T.zs;
    let r = 1e3;
    for (const R of T.roots) r = Math.min(r, capT(x, y, zq, R.a, R.b, R.r1, R.r2));
    return smin(c, r, 0.9);
  };
  const dej = (x, y, z) => {
    const t = 0.2 + smooth(0, 2.5, y);
    return smax(plan(x, z, hA(y) - t, hB(y) - t), y - (T.dbase + T.dk * cusps(x, z)), 0.9);
  };
  return { outer, dej, topH };
}
function roundBox(x, y, z, B) {
  const qx = Math.abs(x - B.c[0]) - (B.h[0] - B.r), qy = Math.abs(y - B.c[1]) - (B.h[1] - B.r), qz = Math.abs(z - B.c[2]) - (B.h[2] - B.r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - B.r;
}
function pulpD(x, y, z) {
  let d = roundBox(x, y, z, CH);
  for (const H of HORNS) d = smin(d, capT(x, y, z, H.a, H.b, H.r1, H.r2), 0.5);
  for (const C of CANALS) d = smin(d, capT(x, y, z, C.a, C.b, C.r1, C.r2), 0.5);
  return d;
}
function nerveD(x, y, z) {
  let d = 1e3;
  for (const [a, b, r1, r2] of NERVE) d = Math.min(d, capT(x, y, z, a, b, r1, r2));
  return d;
}

// the distal pit: deep enough that the enamel's surface at the contact is the fossa's floor (MOLAR.fossa)
{
  const { topH } = toothFns(HERO);
  HERO.dip = Math.max(0, topH(MOLAR.contact[0], MOLAR.contact[2]) - MOLAR.fossa);
}
const HEROF = toothFns(HERO);

/* ───────────────────────────── meshing: surface nets ───────────────────────────── */

const CORNERS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
/** A closed smooth mesh of `sdf < 0` inside the box lo..hi, cells of h; normals from the field's gradient. */
function surfaceNets(sdf, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const V = new Float32Array(nx * ny * nz);
  let n = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[n++] = sdf(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const at = (i, j, k) => V[i + nx * (j + ny * k)];
  const cx = nx - 1, cy = ny - 1, cz = nz - 1;
  const cell = new Int32Array(cx * cy * cz).fill(-1);
  const pos = [];
  const val = new Float32Array(8);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      val[c] = at(i + CORNERS[c][0], j + CORNERS[c][1], k + CORNERS[c][2]);
      if (val[c] < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of EDGES) {
      const va = val[a], vb = val[b];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb);
      const A = CORNERS[a], B = CORNERS[b];
      sx += A[0] + t * (B[0] - A[0]); sy += A[1] + t * (B[1] - A[1]); sz += A[2] + t * (B[2] - A[2]);
      m++;
    }
    cell[i + cx * (j + cy * k)] = pos.length / 3;
    pos.push(lo[0] + (i + sx / m) * h, lo[1] + (j + sy / m) * h, lo[2] + (k + sz / m) * h);
  }
  const C = (i, j, k) => cell[i + cx * (j + cy * k)];
  const tri = [];
  // the four cells round a crossed edge, in order: counter-clockwise seen from +x and +z, clockwise from +y — the winding
  // follows from which end of the edge is inside (a test on the quad's own normal flips on steep, non-planar quads)
  const quad = (q0, q1, q2, q3, flip) => {
    if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) return;
    if (flip) tri.push(q0, q2, q1, q0, q3, q2);
    else tri.push(q0, q1, q2, q0, q2, q3);
  };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v0 = at(i, j, k);
    const inside = v0 < 0;
    if (i < cx && j > 0 && k > 0 && j < cy && k < cz && inside !== at(i + 1, j, k) < 0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !inside);
    if (j < cy && i > 0 && k > 0 && i < cx && k < cz && inside !== at(i, j + 1, k) < 0) quad(C(i - 1, j, k - 1), C(i, j, k - 1), C(i, j, k), C(i - 1, j, k), inside);
    if (k < cz && i > 0 && j > 0 && i < cx && j < cy && inside !== at(i, j, k + 1) < 0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !inside);
  }
  const P = new Float32Array(pos);
  const N = new Float32Array(pos.length);
  const e = h * 0.5;
  for (let q = 0; q < P.length; q += 3) {
    const x = P[q], y = P[q + 1], z = P[q + 2];
    const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  geo.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(tri) : new Uint16Array(tri), 1));
  geo.computeBoundingSphere();
  return geo;
}

/* ───────────────────────────── the shaders ───────────────────────────── */

const ink = new THREE.Color(BRAND.ink);
const sig = new THREE.Color(BRAND.signal);
const vei = new THREE.Color(BRAND.veille);

const GLSL_SDF = (() => {
  const T = HERO;
  const cus = T.cusps.map(([x, z, h]) => `{ vec2 d = xz - vec2(${f(x)}, ${f(z)}); s += ${f(h)} * exp(-dot(d, d) / ${f(T.s2)}); }`).join("\n  ");
  const roots = T.roots.map((R) => `capT(q, ${v3(R.a)}, ${v3(R.b)}, ${f(R.r1)}, ${f(R.r2)})`);
  const horns = HORNS.map((H) => `d = smin(d, capT(p, ${v3(H.a)}, ${v3(H.b)}, ${f(H.r1)}, ${f(H.r2)}), 0.5);`).join("\n  ");
  const canals = CANALS.map((Cn) => `d = smin(d, capT(p, ${v3(Cn.a)}, ${v3(Cn.b)}, ${f(Cn.r1)}, ${f(Cn.r2)}), 0.5);`).join("\n  ");
  const nerve = NERVE.map(([a, b, r1, r2]) => `d = min(d, capT(p, ${v3(a)}, ${v3(b)}, ${f(r1)}, ${f(r2)}));`).join("\n  ");
  return /* glsl */ `
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float capT(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(r1, r2, h); }
float sUp(float y) { return pow(max(sin(clamp(y / ${f(T.top)}, 0.0, 1.0) * 3.14159265), 0.0), 0.75); }
float hA(float y) { return y >= 0.0 ? ${f(T.a0)} + ${f(T.aK)} * sUp(y) : ${f(T.a0)} + ${f(T.aNeck)} * y; }
float hB(float y) { return y >= 0.0 ? ${f(T.b0)} + ${f(T.bK)} * sUp(y) : ${f(T.b0)} + ${f(T.bNeck)} * y; }
float planD(vec2 xz, float A, float B) { return (pow(pow(abs(xz.x) / A, ${f(T.n)}) + pow(abs(xz.y) / B, ${f(T.n)}), ${f(1 / T.n)}) - 1.0) * min(A, B); }
float cusps(vec2 xz) { float s = 0.0;
  ${cus}
  return s; }
float topH(vec2 xz) { vec2 d = xz - vec2(${f(T.dipAt[0])}, ${f(T.dipAt[1])}); return ${f(T.base)} + cusps(xz) - ${f(T.dip)} * exp(-dot(d, d) / 0.9); }
float outerD(vec3 p) {
  float c = smax(planD(p.xz, hA(p.y), hB(p.y)), p.y - topH(p.xz), 0.9);
  c = smax(c, -(p.y + ${f(T.trunk)}), 0.7);
  vec3 q = vec3(p.x, p.y, ${f(T.zr)} + (p.z - ${f(T.zr)}) / ${f(T.zs)});
  return smin(c, min(${roots.join(", ")}), 0.9);
}
float dejD(vec3 p) { float t = 0.2 + smoothstep(0.0, 2.5, p.y); return smax(planD(p.xz, hA(p.y) - t, hB(p.y) - t), p.y - (${f(T.dbase)} + ${f(T.dk)} * cusps(p.xz)), 0.9); }
float pulpD(vec3 p) {
  vec3 q = abs(p - ${v3(CH.c)}) - ${v3(CH.h.map((v) => v - CH.r))};
  float d = length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - ${f(CH.r)};
  ${horns}
  ${canals}
  return d;
}
float nerveD(vec3 p) { float d = 1e3;
  ${nerve}
  return d; }
`;
})();

const VS = /* glsl */ `
uniform mat4 uInvModel;
varying vec3 vL; varying vec3 vW; varying vec3 vN; varying vec3 vCapN;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vL = (uInvModel * w).xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vCapN = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// colours in the working (linear) space. Three greys for three layers, the nerve a pale thread, the decay near black.
const FS = /* glsl */ `
uniform float uZP, uBiteOn, uFront, uHeatAmp, uSpot, uSpotR, uHot, uPV, uTV, uLitE, uLitD, uLitP, uAlphaC, uAlphaR, uDentA;
uniform mat4 uInvModel, uProjM;
uniform vec3 uCav0, uCav1, uContact, uSpotC, uAxis;
varying vec3 vL; varying vec3 vW; varying vec3 vN; varying vec3 vCapN;
${GLSL_SDF}
const vec3 INK = ${c3(ink)};
const vec3 SIG = ${c3(sig)};
const vec3 VEI = ${c3(vei)};
const vec3 ENAMEL = vec3(0.66, 0.645, 0.6);
const vec3 ENAMEL_CUT = vec3(0.70, 0.685, 0.64);
const vec3 DENTIN = vec3(0.30, 0.25, 0.185);
const vec3 DENTIN_CUT = vec3(0.25, 0.205, 0.15);
const vec3 ROOT = vec3(0.27, 0.225, 0.17);
const vec3 PULP = vec3(0.028, 0.021, 0.02);
const vec3 NERVE = vec3(0.4, 0.37, 0.33);
const vec3 DECAY = vec3(0.045, 0.038, 0.032);
const vec3 KEY = vec3(-0.5508, 0.7210, 0.4206);
float cavD(vec3 p) { return uBiteOn > 0.5 ? capT(p, uCav0, uCav1, ${f(CAVR)}, ${f(CAVR)}) : 1e3; }
vec3 lightUp(vec3 base, vec3 N, vec3 V, float gloss, float wrap) {
  float diff = clamp((dot(N, KEY) + wrap) / (1.0 + wrap), 0.0, 1.0);
  float hemi = 0.5 + 0.5 * N.y;
  float sp = pow(clamp(dot(N, normalize(KEY + V)), 0.0, 1.0), 42.0) * gloss;
  return base * (0.13 + 0.92 * diff + 0.1 * hemi) + vec3(sp);
}
float stainAt(vec3 P) {
  float d = length(P - uContact) + 0.22 * sin(P.x * 4.3 + P.z * 3.1) * sin(P.y * 3.9 + P.x * 1.3);
  return 1.0 - smoothstep(0.75, 1.65, d);
}
// the heat: a front at uFront from the contact, an orange trail behind it, the hot spot at the bite
vec3 warm(vec3 col, vec3 P) {
  float d = length(P - uContact);
  float x = (d - uFront) / 0.7;
  float band = exp(-x * x) * uHeatAmp;
  float tr = d < uFront ? smoothstep(uFront - 2.6, uFront, d) * uHeatAmp : 0.0;
  col = mix(col, col * 0.4 + SIG * 0.5, tr * 0.5);
  col += SIG * band * 3.2;
  float s = uSpot * pow(clamp(1.0 - length(P - uSpotC) / uSpotR, 0.0, 1.0), 1.6);
  return mix(col, SIG * 2.6, clamp(s, 0.0, 1.0));
}
// the pulp's light, through the dentin around it: a light that has a place, at the heart of the tooth
vec3 heart(vec3 col, vec3 P) {
  if (uHot + uPV < 0.002) return col;
  float g = exp(-max(pulpD(P), 0.0) / 0.9);
  return col + (SIG * uHot * 0.7 + VEI * uPV * 0.2) * g;
}
float rim(float d, float w, float a, float b) { return 1.0 - smoothstep(a, b, abs(d) / max(w, 1e-5)); }
void main() {
  vec3 P = vL;
  if (P.z > uZP) discard;
  vec3 V = normalize(cameraPosition - vW);
#if KIND == 1
  if (gl_FrontFacing) {
    // the outer shell: enamel on the crown (a glass while the tooth is whole), the roots full
    if (cavD(P) < 0.0) discard;
    vec3 N = normalize(vN);
    float crown = smoothstep(-0.3, 0.3, P.y);
    float fres = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.2);
    float st = stainAt(P) * crown;
    vec3 base = mix(mix(ROOT, ENAMEL, crown), DECAY, st);
    vec3 col = lightUp(base, N, V, mix(0.04, 0.5, crown) * (1.0 - st), 0.35);
    col += ENAMEL * fres * 0.3 * crown;
    col += INK * (uLitE * crown + uLitD * (1.0 - crown)) * 1.1 * fres * fres; // a lip, not a new colour
    col = heart(warm(col, P), P);
    col += VEI * uTV * (0.03 + 0.3 * fres);
    float a = mix(mix(uAlphaR, 1.0, fres), mix(uAlphaC, 1.0, fres), crown);
    gl_FragColor = vec4(col, max(a, st));
    gl_FragDepth = gl_FragCoord.z;
  } else {
    // THE CUT: where the eye's ray crosses the plane z = uZP, what layer is there
    vec3 camL = (uInvModel * vec4(cameraPosition, 1.0)).xyz;
    vec3 dir = P - camL;
    if (camL.z <= uZP || dir.z > -1e-5) discard;
    float t = (uZP - camL.z) / dir.z;
    vec3 Q = camL + dir * t;
    vec3 QW = cameraPosition + (vW - cameraPosition) * t;
    float dO = outerD(Q), dD = dejD(Q), dP = pulpD(Q), dN = nerveD(Q);
    float wO = fwidth(dO), wD = fwidth(dD), wP = fwidth(dP);
    if (dO > 0.0 || cavD(Q) < 0.0) discard;
    vec3 col;
    if (dN < 0.0) {
      col = mix(mix(NERVE, SIG * 2.2, uHot), VEI * 1.5, uPV);
      col += INK * uLitP * 0.5;
    } else if (dP < 0.0) {
      discard; // the chamber is hollow: its walls and the nerve show behind the plane
    } else {
      float up = step(0.0, Q.y);
      bool enamel = dD > 0.0 && Q.y > 0.0;
      col = enamel ? ENAMEL_CUT : DENTIN_CUT;
      col = mix(col, DECAY, stainAt(Q) * (enamel ? 0.95 : 0.6));
      col *= 1.0 - 0.5 * rim(dD, wD, 0.5, 1.5) * up; // the enamel-dentin junction, a fine dark line
      col *= 0.66 + 0.34 * clamp((dot(vCapN, KEY) + 0.5) / 1.5, 0.0, 1.0);
      col += INK * 0.4 * rim(dO, wO, 0.5, 1.6); // the cut's edge
      float LO = rim(dO, wO, 0.8, 2.8), LD = rim(dD, wD, 0.8, 2.8) * up, LP = rim(dP, wP, 0.8, 2.8);
      col += INK * 1.6 * (uLitE * max(LO * up, LD) + uLitD * max(max(LD, LP), LO * (1.0 - up)) + uLitP * LP);
      col = heart(warm(col, Q), Q);
      col += VEI * uTV * 0.05;
    }
    gl_FragColor = vec4(col, 1.0);
    vec4 clip = uProjM * viewMatrix * vec4(QW, 1.0);
    gl_FragDepth = clamp(0.5 * clip.z / clip.w + 0.5, 0.0, 1.0);
  }
#elif KIND == 2
  // the dentin's crown, seen through the enamel while the tooth is whole
  if (cavD(P) < 0.0) discard;
  vec3 N = normalize(vN);
  float fres = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.0);
  vec3 col = lightUp(DENTIN, N, V, 0.06, 0.5) + DENTIN * fres * 0.45;
  col += INK * uLitD * fres * fres;
  col = heart(warm(col, P), P);
  col += VEI * uTV * (0.02 + 0.2 * fres);
  gl_FragColor = vec4(col, uDentA);
#elif KIND == 3
  // the pulp: outside seen through the layers, inside (the hollow of the cut) its walls — dark at rest
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float fres = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.0);
  vec3 col = lightUp(PULP, N, V, 0.02, 0.4) + INK * 0.025 * fres;
  col = col * (1.0 - uHot) + SIG * uHot * (0.75 + 0.9 * fres);
  col = mix(col, VEI * (0.3 + 0.5 * fres), uPV);
  col += INK * uLitP * 0.3 * fres;
  gl_FragColor = vec4(col, 1.0);
#elif KIND == 4
  // the nerve: a pale thread
  vec3 N = normalize(vN);
  float fres = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.0);
  vec3 col = lightUp(NERVE, N, V, 0.25, 0.4);
  col = mix(col, SIG * (1.6 + 0.8 * fres), uHot);
  col = mix(col, VEI * (1.2 + 0.6 * fres), uPV);
  col += INK * uLitP * 0.6;
  gl_FragColor = vec4(col, 1.0);
#else
  // the cavity's walls (the capsule's inside, only where there is tooth)
  if (outerD(P) > 0.0) discard;
  vec3 N = -normalize(vN);
  bool en = dejD(P) > 0.0 && P.y > 0.0;
  vec3 base = en ? ENAMEL_CUT * 0.85 : DENTIN_CUT;
  base = mix(base, DECAY, stainAt(P) * 0.7);
  float ao = clamp(dot(P - uCav0, uAxis) / 1.4 + 0.45, 0.25, 1.0);
  vec3 col = warm(lightUp(base, N, V, 0.05, 0.5) * ao, P);
  gl_FragColor = vec4(col, 1.0);
#endif
}`;

/* the enamel dust: streaks thrown from the bite, drawn on the GPU from the time (period ≈ 0.6 s: alive on frame 0) */
const DUST_VS = /* glsl */ `
attribute vec4 aSeed; attribute vec2 aCorner;
uniform float uTime, uAmount, uWidth; uniform vec3 uOrigin, uAxis, uSide; uniform vec2 uRes;
varying float vA; varying float vS;
vec3 at(float t, vec3 v) { return uOrigin + v * t + vec3(0.0, -24.0, 0.0) * (0.5 * t * t); }
void main() {
  float life = fract(uTime * 1.6 + aSeed.x);
  float t = life * 0.6;
  float az = aSeed.z * 6.2831853;
  vec3 out1 = cos(az) * uSide + sin(az) * cross(uAxis, uSide);
  vec3 v = normalize(out1 * cos(aSeed.w) + uAxis * sin(aSeed.w)) * aSeed.y;
  vec4 ch = projectionMatrix * modelViewMatrix * vec4(at(t, v), 1.0);
  vec4 ct = projectionMatrix * modelViewMatrix * vec4(at(max(t - 0.05, 0.0), v), 1.0);
  vec2 sh = ch.xy / max(ch.w, 1e-4) * uRes * 0.5, st = ct.xy / max(ct.w, 1e-4) * uRes * 0.5;
  vec2 d = sh - st; float L = length(d);
  vec2 dn = L > 1e-3 ? d / L : vec2(0.0, 1.0);
  vec2 nn = vec2(-dn.y, dn.x);
  vec4 c = aCorner.x > 0.5 ? ch : ct;
  vec2 off = nn * aCorner.y * uWidth + dn * (aCorner.x > 0.5 ? 0.5 : -0.5) * uWidth;
  c.xy += off * 2.0 / uRes * c.w;
  gl_Position = c;
  vA = uAmount * smoothstep(0.0, 0.06, life) * (1.0 - smoothstep(0.45, 1.0, life)) * (0.55 + 0.45 * aSeed.y / 24.0);
  vS = aCorner.y;
}`;
const DUST_FS = /* glsl */ `
uniform vec3 uColor; varying float vA; varying float vS;
void main() { gl_FragColor = vec4(uColor, vA * (1.0 - vS * vS)); }`;

function radial(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of stops) grad.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* the gum and the bone (X-ray): a ridge along the arch, the gum line low at the teeth and up between them */
const GAPS = [-15.2, -5.7, 6.1, 17.4];
function jawD(x, y, z, shrink, drop) {
  let pap = 0;
  for (const g of GAPS) pap += Math.exp(-((x - g) ** 2) / 2.4);
  const top = 0.7 + 1.5 * pap - drop;
  const w = 6.0 + 1.1 * smooth(0, -9, y) - 0.5 * smooth(-12, -24, y) - shrink;
  let d = smax(Math.abs(z) - w, y - top, 1.6);
  d = smax(d, -(y + GUM.depth - shrink), 3.5);
  return smax(d, Math.abs(x - 1) - 31, 4);
}

export function buildMouth() {
  const group = new THREE.Group();
  const { contact } = MOLAR;

  /* ─── the X-ray shell ─── */
  const gumMat = glass(BRAND.ink, { base: 0, rim: 0.13, edge: 0.3, through: 0.2 });
  const boneMat = glass(BRAND.ink, { base: 0, rim: 0.07, edge: 0.18 });
  const toothGlass = glass(BRAND.ink, { base: 0, rim: 0.22, edge: 0.5, spec: 0.3, through: 0.22 });
  const tongueMat = glass(BRAND.ink, { base: 0, rim: 0.1, edge: 0.22 });
  const shellMats = [gumMat, boneMat, toothGlass, tongueMat];
  const shell = new THREE.Group();
  const jawGeo = surfaceNets((x, y, z) => jawD(x, y, z, 0, 0), [-35, -27.5, -8.6], [37, 3.6, 8.6], 0.45);
  const boneGeo = surfaceNets((x, y, z) => jawD(x, y, z, 0.9, 2.0), [-35, -27.5, -8.6], [37, 3.6, 8.6], 0.5);
  const gum = new THREE.Mesh(jawGeo, gumMat);
  const bone = new THREE.Mesh(boneGeo, boneMat);
  const premolarGeo = surfaceNets(toothFns(PREMOLAR).outer, [-4.2, -15, -4.6], [4.6, 8.6, 4.6], 0.28);
  const molar2Geo = surfaceNets(toothFns(MOLAR2).outer, [-5.8, -14, -5.2], [5.8, 7.6, 5.4], 0.28);
  const pre = new THREE.Mesh(premolarGeo, toothGlass);
  pre.position.x = TEETH[0].x;
  const mo2 = new THREE.Mesh(molar2Geo, toothGlass);
  mo2.position.x = TEETH[1].x;
  // the upper arch, mouth open: the same teeth upside down, their necks at UPPER.neck, and its gum
  const outerGeo = surfaceNets(HEROF.outer, [-5.9, -14.7, -5.4], [5.9, 8.0, 5.4], 0.2);
  const upperGum = new THREE.Mesh(jawGeo, gumMat);
  upperGum.scale.y = -1;
  upperGum.position.y = UPPER.neck;
  const up1 = new THREE.Mesh(outerGeo, toothGlass);
  const up2 = new THREE.Mesh(premolarGeo, toothGlass);
  const up3 = new THREE.Mesh(molar2Geo, toothGlass);
  for (const [m, x] of [[up1, 0.6], [up2, TEETH[0].x + 0.4], [up3, TEETH[1].x - 0.4]]) {
    m.scale.y = -1;
    m.position.set(x, UPPER.neck, 0);
  }
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), tongueMat);
  tongue.scale.set(GUM.tongue.r * 2, GUM.tongue.r * 0.55, GUM.tongue.r * 0.8);
  tongue.position.set(0, GUM.tongue.y, GUM.tongue.z);
  shell.add(bone, gum, pre, mo2, upperGum, up1, up2, up3, tongue);
  asShell(bone, 18);
  asShell([gum, pre, mo2, upperGum, up1, up2, up3, tongue], 20);
  group.add(shell);

  /* ─── the hero molar, full ─── */
  const U = {
    uZP: { value: ZTOP }, uInvModel: { value: new THREE.Matrix4() }, uProjM: { value: new THREE.Matrix4() },
    uBiteOn: { value: 0 }, uCav0: { value: new THREE.Vector3() }, uCav1: { value: new THREE.Vector3() }, uAxis: { value: new THREE.Vector3(0, 1, 0) },
    uContact: { value: new THREE.Vector3(...contact) }, uFront: { value: 0 }, uHeatAmp: { value: 0 },
    uSpot: { value: 0 }, uSpotR: { value: 1 }, uSpotC: { value: new THREE.Vector3(...contact) },
    uHot: { value: 0 }, uPV: { value: 0 }, uTV: { value: 0 }, uLitE: { value: 0 }, uLitD: { value: 0 }, uLitP: { value: 0 },
    uAlphaC: { value: 0.24 }, uAlphaR: { value: 0.6 }, uDentA: { value: 0.82 },
  };
  const mat = (kind, o) => new THREE.ShaderMaterial({ uniforms: U, defines: { KIND: kind }, vertexShader: VS, fragmentShader: FS, fog: false, ...o });
  const tooth = new THREE.Group();
  const outer = new THREE.Mesh(outerGeo, mat(1, { transparent: true, side: THREE.DoubleSide }));
  outer.renderOrder = 2;
  outer.onBeforeRender = (r, s, camera) => {
    U.uProjM.value = camera.projectionMatrix;
  };
  // the dentin body: the crown's core under the enamel, then the roots just under their surface (the enamel stops at the neck)
  const dentinD = (x, y, z) => {
    const k = smooth(-0.6, 0.3, y);
    return (HEROF.outer(x, y, z) + 0.18) * (1 - k) + (k > 0 ? HEROF.dej(x, y, z) * k : 0);
  };
  const dentinGeo = surfaceNets(dentinD, [-5.6, -14.6, -5.2], [5.6, 6.2, 5.2], 0.2);
  const dentin = new THREE.Mesh(dentinGeo, mat(2, { transparent: true }));
  dentin.renderOrder = 1;
  const pulpGeo = surfaceNets(pulpD, [-3.9, -13.9, -1.9], [4.2, 4.1, 2.4], 0.12);
  const pulp = new THREE.Mesh(pulpGeo, mat(3, { side: THREE.DoubleSide }));
  const nerveGeo = surfaceNets(nerveD, [-2.7, -13.3, 0.1], [3.4, 3.3, 0.9], 0.06);
  const nerve = new THREE.Mesh(nerveGeo, mat(4, {}));
  const cavity = new THREE.Mesh(new THREE.CapsuleGeometry(CAVR, CAV_LEN, 8, 28), mat(5, { side: THREE.BackSide }));
  cavity.visible = false;
  tooth.add(pulp, nerve, cavity, dentin, outer);
  for (const m of tooth.children) m.frustumCulled = false;
  group.add(tooth);

  // how far the heat has to go: from the contact to the dentin, to the pulp
  const nearest = (geo) => {
    const a = geo.attributes.position.array;
    let m = 1e9;
    for (let i = 0; i < a.length; i += 3) m = Math.min(m, Math.hypot(a[i] - contact[0], a[i + 1] - contact[1], a[i + 2] - contact[2]));
    return m;
  };
  const dE = nearest(dentinGeo);
  const dP = nearest(pulpGeo);
  const front = (h) => (h < 0.4 ? 0.35 + ((dE - 0.35) * h) / 0.4 : h < 0.85 ? dE + ((dP - 0.12 - dE) * (h - 0.4)) / 0.45 : dP - 0.12 + (0.22 * (h - 0.85)) / 0.15);

  /* ─── the enamel dust ─── */
  const NDUST = 72;
  const rnd = seeded(55);
  const seedA = new Float32Array(NDUST * 16);
  const cornerA = new Float32Array(NDUST * 8);
  const idx = [];
  for (let i = 0; i < NDUST; i++) {
    const s = [rnd(), 9 + 15 * rnd(), rnd(), 0.12 + 0.8 * rnd()];
    for (let v = 0; v < 4; v++) {
      seedA.set(s, (i * 4 + v) * 4);
      cornerA.set([v < 2 ? 0 : 1, v % 2 ? 1 : -1], (i * 4 + v) * 2);
    }
    const o = i * 4;
    idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NDUST * 12), 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seedA, 4));
  dustGeo.setAttribute("aCorner", new THREE.BufferAttribute(cornerA, 2));
  dustGeo.setIndex(idx);
  const DU = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uWidth: { value: 1.15 }, uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    uOrigin: { value: new THREE.Vector3(...contact) }, uAxis: { value: new THREE.Vector3(0, 1, 0) }, uSide: { value: new THREE.Vector3(1, 0, 0) },
    uColor: { value: ink.clone().multiplyScalar(1.25) },
  };
  const dust = new THREE.Mesh(dustGeo, new THREE.ShaderMaterial({ uniforms: DU, vertexShader: DUST_VS, fragmentShader: DUST_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  dust.frustumCulled = false;
  dust.renderOrder = 5;
  group.add(dust);

  /* ─── the glow at the bite, and the halo the full head stands on (world.js moves it behind the head) ─── */
  const spotMat = new THREE.SpriteMaterial({ map: radial([[0, 1], [0.18, 0.6], [0.5, 0.14], [1, 0]]), color: sig.clone(), transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending });
  const spotGlow = new THREE.Sprite(spotMat);
  spotGlow.renderOrder = 6;
  const haloMat = new THREE.SpriteMaterial({ map: radial([[0, 1], [0.4, 0.8], [0.72, 0.28], [1, 0]]), color: ink.clone(), transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(46, 46, 1);
  halo.renderOrder = 4;
  group.add(spotGlow, halo);

  /* ─── the anchors: the layers on the section plane ─── */
  const scan = (fn, x, z, from, to) => {
    for (let y = from; y > to; y -= 0.02) if (fn(x, y, z) < 0) return y;
    return to;
  };
  const eTop = scan(HEROF.outer, -3.4, ZC, 9, 0), eDej = scan(HEROF.dej, -3.4, ZC, 9, 0);
  const dDej = scan(HEROF.dej, -0.4, ZC, 9, 0), dRoof = scan(pulpD, -0.4, ZC, dDej, -2);
  const A = {
    contact: anchor(group, ...contact),
    enamel: anchor(group, -3.4, (eTop + eDej) / 2, ZC),
    dentin: anchor(group, -0.4, (dDej + dRoof) / 2, ZC),
    pulp: anchor(group, 0, -0.4, ZC),
    nerve: anchor(group, -2.17, -7, 0.52),
    gum: anchor(group, -6.0, -1.0, 6.4),
    root: anchor(group, 3.5, -8, ZC),
    crown: anchor(group, 0, HEROF.topH(-2.8, -2.5), 0),
    upper: anchor(group, 0, UPPER.y, 0),
    neighbour: anchor(group, TEETH[1].x, TEETH[1].h, 0),
  };

  // the bur's axis (world.js: HAND.axis tipped by `lean` round z), the cavity along it
  const AX = new THREE.Vector3(...HAND.axis).normalize();
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);
  const tilt = new THREE.Vector3();
  const bottom = new THREE.Vector3();
  const C = U.uContact.value;

  return {
    group, A, halo,
    update(p, time) {
      const sh = clamp01(p.mouth ?? 1);
      const sec = smooth(0, 1, clamp01(p.section ?? 0));
      U.uZP.value = ZTOP + (ZC - ZTOP) * sec;
      for (const m of shellMats) m.uniforms.uAmount.value = sh * (1 - 0.55 * sec);
      // whole, the crown is a glass you read the layers through; once the cut starts it is full
      const solid = smooth(0, 0.35, clamp01(p.section ?? 0));
      U.uAlphaC.value = 0.24 + 0.76 * solid;
      U.uAlphaR.value = 0.6 + 0.4 * solid;
      U.uDentA.value = 0.72 + 0.28 * solid;
      dentin.visible = solid < 0.995;

      const lean = -(p.lean ?? 24) * DEG;
      tilt.set(AX.x * Math.cos(lean) - AX.y * Math.sin(lean), AX.x * Math.sin(lean) + AX.y * Math.cos(lean), AX.z);
      const depth = clamp01(p.bite ?? 0) * MOLAR.biteDepth;
      bottom.copy(C).addScaledVector(AX, -depth);
      const on = depth > 0.02;
      U.uBiteOn.value = on ? 1 : 0;
      cavity.visible = on;
      U.uCav0.value.copy(bottom).addScaledVector(tilt, CAVR);
      U.uCav1.value.copy(U.uCav0.value).addScaledVector(tilt, CAV_LEN);
      U.uAxis.value.copy(tilt);
      cavity.position.copy(U.uCav0.value).addScaledVector(tilt, CAV_LEN / 2);
      cavity.quaternion.setFromUnitVectors(Y, tilt);

      const h = clamp01(p.heat ?? 0);
      U.uFront.value = front(h);
      U.uHeatAmp.value = smooth(0, 0.05, h);
      const s = clamp01(p.spot ?? 0);
      U.uSpot.value = s;
      U.uSpotR.value = 0.45 + 1.1 * s;
      U.uSpotC.value.copy(bottom).addScaledVector(tilt, -0.55 * s);
      spotGlow.visible = s > 0.01;
      spotGlow.position.copy(bottom).addScaledVector(tilt, 0.2);
      spotGlow.scale.setScalar(1.6 + 3.4 * s);
      spotMat.color.copy(sig).multiplyScalar(1.3 * s);

      const safe = clamp01(p.safe ?? 0);
      const pv = smooth(0, 0.6, safe);
      U.uPV.value = pv;
      U.uTV.value = smooth(0.6, 1, safe);
      U.uHot.value = clamp01(p.hot ?? 0) * (1 - pv);
      U.uLitE.value = clamp01(p.litEnamel ?? 0);
      U.uLitD.value = clamp01(p.litDentin ?? 0);
      U.uLitP.value = clamp01(p.litPulp ?? 0);

      DU.uTime.value = time;
      DU.uAmount.value = clamp01(p.dust ?? 0);
      DU.uOrigin.value.copy(bottom).addScaledVector(tilt, depth + 0.3);
      DU.uAxis.value.copy(tilt);
      DU.uSide.value.crossVectors(tilt, Z).normalize();

      haloMat.opacity = 0.42 * clamp01(p.halo ?? 0);
      U.uInvModel.value.copy(group.matrixWorld).invert();
    },
  };
}
