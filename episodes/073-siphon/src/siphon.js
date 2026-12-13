// DOSSIER 073 — THE SYSTEM (docs/073-decors.md « siphon.js »), v3 (13/12, to the 064 standard). Everything the water stands
// in, at true scale, SOLID, painted and lit; the X-rays only to see inside (see, xray), the neon only on the water of a seal
// (lit*) and on the sewer air (gas, gasWC, sewer):
//   · THE WC: a classic floor-standing pan in glazed warm-white porcelain (clear-coated, low roughness: the white turns grey
//     in the shade, a highlight, a cast shadow). Turned/lofted volumes, never boxes: the bowl's egg under a rolled rim band,
//     the narrow-waisted foot, and THE S-BEND moulded in the ceramic as an elliptical tube that stands proud of the foot's
//     flanks (the S reads on the side of the pan), the rear deck, the close-coupled cistern (a rounded loft, its lid, the
//     chrome dual-flush plate), the thick seat on the rim, the raised lid and its skirt, chrome hinges, the bolt caps.
//     INSIDE: the S's bore (WC.trap, Ø 5.5) and its water (5 cm seal: crest 27, dip 22).
//     `see`  the porcelain turns to X-ray from the foot up (a slanted line, higher at the back): the S and its water stay solid
//     `halfWC` the −x half slides away and fades: the cut face is solid white porcelain (two pieces: the S runs between them)
//     `flush` the cycle (plan.js FLUSH): the rim's wash, the water spot swirling and emptying in a vortex, the S running full,
//            the water rushing down the drain (seen with `xray`), the gulp (the seal broken), the refill
//   · THE SHOWER DRAIN on the tray: chrome grille (radial slots, a sharp highlight), chrome collar + PVC funnel body, the PVC
//     collar nut, THE U (off-white satin PVC: the hero), its slip nut, the 40 pipe with its sockets and clamps, the U resting
//     on a saddle. `explode` lifts them up the drain's axis; `section` takes the +z half away (PVC cut faces, the water a
//     volume whose surface is levelY(level) ± push); `xray` turns the PVC (U, body, pipes, stack) to glass: the water inside,
//     solid, with its two surfaces.
//   · the basin's chrome bottle trap (its water glows with litBasin), the stack (dark-grey PVC Ø 11, its sockets and collars),
//     down to the sewer's signal glow (breathing, discreet). The sewer air: signal volutes up the stack and the 40 pipe to the
//     U's water (they pile up there and die), through it when the seal is open (`through`), out of the grille and up into the
//     room as A LIT SMOKE (normal blending, shaded toward the window: it takes the light, never washes to white).
//   ALL PIPES ARE SOLID, ALWAYS: no ghost through the floor or the wall — salle.js cuts the floor and the wall open
//   (`under`, `wall`); here those two numbers do nothing.
//
//   buildSiphon() → { group, parts, A, update(p, time, px) }
//   parts  wc, grille, nut, body, u, pipe (makePart groups, own materials; the shower's follow the exploded view)
//   A      wc, wcSeal, weir, outlet, cistern, grille, seal, dip, crest, uBottom, pipe, stack, sewer, basinSeal
//   p      flush see halfWC level section explode push gas gasWC through vapor sewer litWC litShower litBasin ruler rain xray
//          (under wall room mood: read, unused)
// Nothing allocated in update; everything from p and time. Cuts are fragment discards in OBJECT space (geometries are baked in
// plan.js coordinates; parts only translate/turn), so a lifted U is still cut at its own plane.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, anchor, makePart, addMesh, plate, lathe, box, cyl, mergeGeometries } from "@kit/build3d.js";
import { WC, SHOWER, levelY, BASIN, STACK, PIPES, SEWER, RULER, explodeOf, SUN, WINDOW } from "./plan.js";

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** The exploded view, up the drain's axis: cm at explode 1 (plan.js EXPLODE). Tilts: toward the camera (az −36). */
const LIFT = { grille: 36.5, nut: 33.5, body: 25.5, u: 20, pipe: -6 };
const TILT = { grille: 26 * DEG, nut: 18 * DEG };
const TILT_AXIS = new V3(Math.cos(-36 * DEG), 0, -Math.sin(-36 * DEG)).normalize();

/* ─────────────────────────────────────────────────────────── geometry helpers */

function frames(P, hint) {
  const n = P.length, T = [], B = [], N = [];
  for (let i = 0; i < n; i++) T.push(new V3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize());
  const b = hint ? new V3(...hint) : Math.abs(T[0].y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
  b.addScaledVector(T[0], -b.dot(T[0])).normalize();
  B.push(b);
  const q = new THREE.Quaternion();
  for (let i = 1; i < n; i++) {
    q.setFromUnitVectors(T[i - 1], T[i]);
    const bi = B[i - 1].clone().applyQuaternion(q);
    bi.addScaledVector(T[i], -bi.dot(T[i])).normalize();
    B.push(bi);
  }
  for (let i = 0; i < n; i++) N.push(new V3().crossVectors(T[i], B[i]));
  return { T, B, N };
}
const arcLen = (P) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); return S; };

/** An indexed geometry from arrays; the winding is turned to agree with the given normals (checked on one real triangle). */
function finishGeo(pos, nor, aS, idx) {
  const e1 = new V3(), e2 = new V3(), c = new V3();
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, d] = [idx[k], idx[k + 1], idx[k + 2]];
    e1.set(pos[b * 3] - pos[a * 3], pos[b * 3 + 1] - pos[a * 3 + 1], pos[b * 3 + 2] - pos[a * 3 + 2]);
    e2.set(pos[d * 3] - pos[a * 3], pos[d * 3 + 1] - pos[a * 3 + 1], pos[d * 3 + 2] - pos[a * 3 + 2]);
    c.crossVectors(e1, e2);
    if (c.lengthSq() < 1e-8) continue;
    if (c.x * nor[a * 3] + c.y * nor[a * 3 + 1] + c.z * nor[a * 3 + 2] < 0) for (let m = 0; m < idx.length; m += 3) [idx[m + 1], idx[m + 2]] = [idx[m + 2], idx[m + 1]];
    break;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
  g.setIndex(idx);
  return g;
}

/** A tube along the points (own frames: `hint` is the first ring's cos axis, e.g. the normal of a planar curve). */
function tubeGeo(P, r, { radial = 24, inward = false, caps = false, hint } = {}) {
  const { T, B, N } = frames(P, hint);
  const S = arcLen(P);
  const pos = [], nor = [], aS = [], idx = [];
  const d = new V3();
  const W = radial + 1;
  for (let i = 0; i < P.length; i++) {
    for (let j = 0; j <= radial; j++) {
      const f = (j / radial) * TAU;
      d.copy(B[i]).multiplyScalar(Math.cos(f)).addScaledVector(N[i], Math.sin(f));
      pos.push(P[i].x + r * d.x, P[i].y + r * d.y, P[i].z + r * d.z);
      const s = inward ? -1 : 1;
      nor.push(s * d.x, s * d.y, s * d.z);
      aS.push(S[i]);
    }
  }
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < radial; j++) { const a = i * W + j, b = (i + 1) * W + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const tube = finishGeo(pos, nor, aS, idx);
  if (!caps) return tube;
  const n = P.length - 1;
  return mergeGeometries([tube, ring(P[0], T[0], B[0], N[0], 0, r, -1, 0, radial), ring(P[n], T[n], B[n], N[n], 0, r, 1, S[n], radial)]);
}
/** A flat ring (or disc, ri 0) across a tube's end, facing sgn·T. */
function ring(C, T, B, N, ri, ro, sgn, s, radial = 24) {
  const pos = [], nor = [], aS = [], idx = [];
  const d = new V3();
  for (let j = 0; j <= radial; j++) {
    const f = (j / radial) * TAU;
    d.copy(B).multiplyScalar(Math.cos(f)).addScaledVector(N, Math.sin(f));
    pos.push(C.x + ri * d.x, C.y + ri * d.y, C.z + ri * d.z, C.x + ro * d.x, C.y + ro * d.y, C.z + ro * d.z);
    nor.push(sgn * T.x, sgn * T.y, sgn * T.z, sgn * T.x, sgn * T.y, sgn * T.z);
    aS.push(s, s);
  }
  for (let j = 0; j < radial; j++) { const a = 2 * j; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  return finishGeo(pos, nor, aS, idx);
}
/** The two ends of a walled pipe (the lips between bore and outside). */
function lips(P, ri, ro, hint) {
  const { T, B, N } = frames(P, hint);
  const S = arcLen(P);
  const n = P.length - 1;
  return mergeGeometries([ring(P[0], T[0], B[0], N[0], ri, ro, -1, 0), ring(P[n], T[n], B[n], N[n], ri, ro, 1, S[n])]);
}
/** A flat strip between two polylines, facing `nrm`. */
function ribbon(L, R, nrm, S) {
  const pos = [], nor = [], aS = [], idx = [];
  for (let i = 0; i < L.length; i++) {
    pos.push(L[i].x, L[i].y, L[i].z, R[i].x, R[i].y, R[i].z);
    nor.push(...nrm, ...nrm);
    aS.push(S ? S[i] : 0, S ? S[i] : 0);
  }
  for (let i = 0; i < L.length - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  return finishGeo(pos, nor, aS, idx);
}
/** A polyline with its corners rounded (quadratic arcs of `radius`). */
function rounded(points, radius, steps = 10) {
  const P = points.map((p) => new V3(...p));
  const out = [P[0].clone()];
  for (let i = 1; i < P.length - 1; i++) {
    const d1 = new V3().subVectors(P[i - 1], P[i]), d2 = new V3().subVectors(P[i + 1], P[i]);
    const r = Math.min(radius, d1.length() * 0.45, d2.length() * 0.45);
    const p0 = P[i].clone().addScaledVector(d1.normalize(), r), p2 = P[i].clone().addScaledVector(d2.normalize(), r);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push(new V3().addScaledVector(p0, (1 - t) * (1 - t)).addScaledVector(P[i], 2 * (1 - t) * t).addScaledVector(p2, t * t));
    }
  }
  out.push(P.at(-1).clone());
  return out;
}
/** A polygon in the plane x = 0 ([z, y] points), facing −x, nudged to `x`. */
function capGeo(pts, x = 0, s = -1) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))));
  g.rotateY(-Math.PI / 2);
  g.translate(x, 0, 0);
  g.deleteAttribute("uv");
  g.setAttribute("aS", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(s), 1));
  return g;
}
const withS = (g, s = 0) => {
  if (g.attributes.uv) g.deleteAttribute("uv");
  g.setAttribute("aS", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(s), 1));
  return g;
};

/** An elliptical tube along a curve in the plane x 0 (the S moulded in the pan): in-plane radius rb(s), half-width ax(s) in x. */
function ellTube(P, nIn, axOf, rbOf, radial = 48) {
  const S = arcLen(P);
  const pos = [], nor = [], aS = [], idx = [];
  const W = radial + 1;
  for (let i = 0; i < P.length; i++) {
    const ax = axOf(S[i]), rb = rbOf(S[i]);
    const [nz, ny] = nIn[i];
    for (let j = 0; j <= radial; j++) {
      const f = (j / radial) * TAU, c = Math.cos(f), s = Math.sin(f);
      pos.push(P[i].x + ax * s, P[i].y + rb * c * ny, P[i].z + rb * c * nz);
      const gx = s / ax, gy = (c / rb) * ny, gz = (c / rb) * nz, gl = Math.hypot(gx, gy, gz) || 1;
      nor.push(gx / gl, gy / gl, gz / gl);
      aS.push(S[i]);
    }
  }
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < radial; j++) { const a = i * W + j, b = (i + 1) * W + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  // the start's cap (buried in the bowl's egg): a flat ellipse
  const c0 = pos.length / 3;
  const T0 = new V3().subVectors(P[0], P[1]).normalize();
  pos.push(P[0].x, P[0].y, P[0].z); nor.push(T0.x, T0.y, T0.z); aS.push(0);
  const ax0 = axOf(0), rb0 = rbOf(0), [nz0, ny0] = nIn[0];
  for (let j = 0; j <= radial; j++) {
    const f = (j / radial) * TAU;
    pos.push(P[0].x + ax0 * Math.sin(f), P[0].y + rb0 * Math.cos(f) * ny0, P[0].z + rb0 * Math.cos(f) * nz0);
    nor.push(T0.x, T0.y, T0.z); aS.push(0);
  }
  const tube = finishGeo(pos.slice(0, c0 * 3), nor.slice(0, c0 * 3), aS.slice(0, c0), idx);
  const capIdx = [];
  for (let j = 0; j < radial; j++) capIdx.push(0, j + 1, j + 2);
  const cap = finishGeo(pos.slice(c0 * 3), nor.slice(c0 * 3), aS.slice(c0), capIdx);
  return mergeGeometries([tube, cap]);
}

/* ─────────────────────────────────────────────────────────── the pan's shape (super-ellipse rings) */
// each ring: height y, half-width a, front zf, back zb, squareness sq (the plane x 0 reads zf/zb directly: the section's outline)
const EGG = 0.1; // the bowl a little narrower at the front
const seq = (u, q) => Math.sign(u) * Math.pow(Math.abs(u), 2 / q);
// the bowl's egg, under the rim: ≈ 1.8 cm of porcelain outside the bowl's inside (IN)
const EGG_OUT = [
  { y: 12.8, a: 3.4, zf: -12.6, zb: -20.4, sq: 2.2 }, { y: 14.2, a: 6.4, zf: -11.4, zb: -21.4, sq: 2.2 }, { y: 16.5, a: 8.5, zf: -10.3, zb: -22.3, sq: 2.2 },
  { y: 20, a: 10.8, zf: -8.7, zb: -23.6, sq: 2.25 }, { y: 25, a: 13.5, zf: -6.6, zb: -26.4, sq: 2.3 },
  { y: 29, a: 15.2, zf: -4.6, zb: -28.2, sq: 2.35 }, { y: 32, a: 15.6, zf: -3.0, zb: -29.6, sq: 2.4 },
  { y: 33.6, a: 16.6, zf: -2.0, zb: -31, sq: 2.5 },
];
// the rim's band: the shelf under it, a rolled lower lip, the vertical band, the rolled top
const BAND = [
  { y: 33.6, a: 16.6, zf: -2.0, zb: -31, sq: 2.5 }, { y: 34.0, a: 17.2, zf: -1.1, zb: -48.6 }, { y: 34.3, a: 17.7, zf: -0.5, zb: -49.4 },
  { y: 34.8, a: 17.95, zf: -0.12, zb: -49.9 }, { y: 38.6, a: 18, zf: 0, zb: -50 }, { y: 39.7, a: 17.8, zf: -0.25, zb: -49.8 },
  { y: 40, a: 17.2, zf: -0.8, zb: -49.2 },
];
const RIM = [{ y: 40, a: 16.2, zf: -1.9, zb: -47.8 }, { y: 39.6, a: 15.6, zf: -2.5, zb: -46.8 }];
const IN = [
  { y: 38.5, a: 15.2, zf: -3.0, zb: -44.5 }, { y: 36.5, a: 14.5, zf: -3.8, zb: -35.5 }, { y: 34, a: 13.6, zf: -4.8, zb: -27.8 },
  { y: 31, a: 12.4, zf: -6.0, zb: -26.2 }, { y: 27, a: 10.6, zf: -8.0, zb: -24.6 }, { y: 22, a: 7.6, zf: -10.4, zb: -21.6 },
  { y: 18, a: 4.8, zf: -12.4, zb: -19.6 }, { y: 15.2, a: 2.6, zf: -13.9, zb: -18.1 }, { y: 14.1, a: 0.6, zf: -15.4, zb: -16.6 },
  { y: 14.0, a: 0.02, zf: -15.98, zb: -16.02 },
];
// the foot: a flared base on the floor, a narrow waist, rising into the egg; its back stops on the S's outlet leg
const PED = [
  { y: 0, a: 10.0, zf: -9.0, zb: -38.5, sq: 3.0 }, { y: 0.8, a: 10.0, zf: -9.0, zb: -38.5, sq: 3.0 }, { y: 2.2, a: 9.3, zf: -9.6, zb: -38.2, sq: 2.9 },
  { y: 6, a: 8.0, zf: -10.2, zb: -37.4, sq: 2.7 }, { y: 10, a: 7.4, zf: -10.4, zb: -36.6, sq: 2.6 }, { y: 14, a: 7.9, zf: -10.3, zb: -35.4, sq: 2.5 },
  { y: 18, a: 9.0, zf: -9.6, zb: -33.4, sq: 2.4 }, { y: 21, a: 10.2, zf: -9.0, zb: -31.2, sq: 2.35 }, { y: 25, a: 6, zf: -12, zb: -26, sq: 2.3 },
];
// the cistern: a rounded block, a touch narrower at its foot
const CIST = [
  { y: 40.9, a: 17.6, zf: -51.0, zb: -66.6, sq: 5, egg: 0 }, { y: 41.6, a: 18.3, zf: -50.5, zb: -67.1, sq: 5, egg: 0 }, { y: 43, a: 18.6, zf: -50.2, zb: -67.3, sq: 5, egg: 0 },
  { y: 79.4, a: 18.9, zf: -50.0, zb: -67.3, sq: 5, egg: 0 }, { y: 80.7, a: 18.7, zf: -50.2, zb: -67.1, sq: 5, egg: 0 },
];
function ringPt(R, th, inset, out) {
  const c = Math.cos(th), s = Math.sin(th), q = R.sq ?? 2.6;
  const b = (R.zf - R.zb) / 2, cz = (R.zf + R.zb) / 2;
  return out.set(Math.max(0, R.a - inset) * seq(s, q) * (1 - (R.egg ?? EGG) * c), R.y, cz + Math.max(0, b - inset) * seq(c, q));
}
/** A loft of rings. `probe`: a ring whose +x side must face +x (outward); the winding is turned until it does. */
function ringSurface(rings, segs = 72, inset = 0, probe = -1) {
  const nr = rings.length;
  const pos = new Float32Array(nr * segs * 3);
  const p = new V3();
  for (let i = 0; i < nr; i++) for (let j = 0; j < segs; j++) { ringPt(rings[i], (j / segs) * TAU, inset, p); pos.set([p.x, p.y, p.z], (i * segs + j) * 3); }
  const idx = [];
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < segs; j++) {
    const a = i * segs + j, b = (i + 1) * segs + j, c = (i + 1) * segs + ((j + 1) % segs), d = i * segs + ((j + 1) % segs);
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (probe >= 0 && g.attributes.normal.getX(probe * segs + segs / 4) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
  return withS(g, 0);
}
/** The bowl's inside at height y (interpolated), into `o` {a, zf, zb}: the water's surface follows it. */
function inAt(y, o) {
  const L = IN.length;
  if (y >= IN[0].y) { o.a = IN[0].a; o.zf = IN[0].zf; o.zb = IN[0].zb; return o; }
  for (let i = 1; i < L; i++) {
    if (y >= IN[i].y) {
      const t = (y - IN[i].y) / (IN[i - 1].y - IN[i].y);
      o.a = IN[i].a + t * (IN[i - 1].a - IN[i].a); o.zf = IN[i].zf + t * (IN[i - 1].zf - IN[i].zf); o.zb = IN[i].zb + t * (IN[i - 1].zb - IN[i].zb);
      return o;
    }
  }
  o.a = 0; o.zf = IN[L - 1].zf; o.zb = IN[L - 1].zb;
  return o;
}
const zbAt = (y) => inAt(y, { a: 0, zf: 0, zb: 0 }).zb; // build time only

/* ─────────────────────────────────────────────────────────── shader patches (object-space cuts) */
const VEILLE = new THREE.Color(BRAND.veille);
function patch(mat, key, uniforms, { decl = "", frag = "", color = "", emit = "" }) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aS;\nvarying float vSdS;\nvarying vec3 vSdO;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvSdS = aS;\nvSdO = transformed;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying float vSdS;\nvarying vec3 vSdO;\n${decl}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${frag}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${color}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${emit}`);
  };
  mat.customProgramCacheKey = () => `sd073-${key}`;
  return mat;
}
const HC = "float sdHc(vec3 p) { return min(uSeeY + 0.55 * (-p.z - 20.0), uSeeY + 12.0); }";
// the porcelain: gone under the X-ray line (see), gone on the far side of x 0 (the cut); a faint lip along the X-ray line
const porcelain = (mat, U) => patch(mat, "porc", U, {
  decl: `uniform float uSeeY, uSide, uCut, uLip;\n${HC}`,
  frag: "float sdh = sdHc(vSdO); if (vSdO.y < sdh) discard; if (uCut > 0.5 && vSdO.x * uSide < 0.0) discard;",
  emit: "totalEmissiveRadiance += vec3(1.0, 0.96, 0.88) * uLip * (1.0 - smoothstep(0.0, 0.5, vSdO.y - sdh));",
});
const cutX = (mat, U) => patch(mat, "cutX", U, { decl: "uniform float uSide, uCut;", frag: "if (uCut > 0.5 && vSdO.x * uSide < 0.0) discard;" });
const cutZ = (mat, U) => patch(mat, "cutZ", U, { decl: "uniform float uSide, uCut;", frag: "if (uCut > 0.5 && (vSdO.z + 23.0) * uSide > 0.0) discard;" });

/** The X-ray of the porcelain: a rim of light where it turns away, only UNDER the see line (where the porcelain is gone). */
function xray(SEE_Y, side, cut) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    uniforms: { uSeeY: SEE_Y, uSide: { value: side }, uCut: cut, uAmt: { value: 0 }, uCol: { value: new THREE.Color(BRAND.ink) } },
    vertexShader: /* glsl */ `varying vec3 vO; varying vec3 vN; varying vec3 vV;
      void main() { vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float uSeeY, uSide, uCut, uAmt; uniform vec3 uCol; varying vec3 vO; varying vec3 vN; varying vec3 vV;
      ${HC}
      void main() {
        if (uAmt < 0.003) discard;
        float hc = sdHc(vO);
        if (vO.y > hc) discard;
        if (uCut > 0.5 && vO.x * uSide < 0.0) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float l = 0.012 + 0.4 * pow(g, 2.6) + 0.4 * smoothstep(0.82, 0.98, g) + 0.4 * (1.0 - smoothstep(0.0, 0.6, hc - vO.y));
        gl_FragColor = vec4(uCol * l * uAmt, 1.0);
      }`,
  });
}
/** The X-ray of the PVC (`xray`): a fine rim where it turns away, the near face only; cut with the U (z −23) when `cut`. */
function pvcGlass(amt, cut, side) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    uniforms: { uAmt: amt, uCut: cut, uSide: { value: side }, uCol: { value: new THREE.Color(BRAND.ink) } },
    vertexShader: /* glsl */ `varying vec3 vO; varying vec3 vN; varying vec3 vV;
      void main() { vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float uAmt, uCut, uSide; uniform vec3 uCol; varying vec3 vO; varying vec3 vN; varying vec3 vV;
      void main() {
        if (uAmt < 0.003) discard;
        if (uCut > 0.5 && (vO.z + 23.0) * uSide > 0.0) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float l = 0.02 + 0.22 * pow(g, 3.0) + 0.45 * smoothstep(0.86, 0.98, g);
        gl_FragColor = vec4(uCol * l * uAmt, 1.0);
      }`,
  });
}
/** Water: lit, glossy; its surface band brighter (diffuse, never emitted); glows veille with uLit. */
const WATER = 0x7fa4ad;

/* ─────────────────────────────────────────────────────────── the system */
export function buildSiphon() {
  const group = new THREE.Group();
  group.name = "siphon";
  const parts = {};
  for (const k of ["wc", "grille", "nut", "body", "u", "pipe"]) { parts[k] = makePart(k); group.add(parts[k]); }
  const plain = (parent, geo, mat, { shadow = true, order } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadow; m.receiveShadow = !mat.isShaderMaterial && !mat.isMeshBasicMaterial;
    if (order !== undefined) m.renderOrder = order;
    parent.add(m);
    return m;
  };
  const ONE = { value: 1 };
  const merge = (gs) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)));
  const ZERO = { value: 0 };
  const T0 = { value: 0 };
  const chrome = (o = {}) => solid(o.color ?? 0xdde1e4, { metal: 0.5, rough: o.rough ?? 0.14, env: 1.5, opacity: o.opacity ?? 1 });

  /* ══ THE WC ══ */
  const wc = parts.wc;
  const SEE_Y = { value: -30 };
  const CUT_WC = { value: 0 };
  const LIP = { value: 0 };
  const porc = (side, cut, o = {}) => porcelain(solid(o.color ?? 0xe7e6e1, { rough: o.rough ?? 0.22, coat: o.coat ?? 0.7, coatRough: o.coatRough ?? 0.14 /* retouche 13/12: 0.1 burnt a star on the seat in the sun */, env: 1.0, opacity: o.opacity ?? 1 }), { uSeeY: SEE_Y, uSide: { value: side }, uCut: cut, uLip: LIP });
  const porcP = porc(1, CUT_WC);
  const porcM = porc(-1, ONE, { opacity: 0.999 });
  const porcT = porc(1, ZERO);
  const seatP = porc(1, CUT_WC, { color: 0xe4e3de, rough: 0.26, coat: 0.5, coatRough: 0.2 /* retouche 13/12 (12,1 → 13,07): the star still burnt at 0.14 */ });
  const seatM = porc(-1, ONE, { color: 0xe4e3de, rough: 0.26, coat: 0.5, coatRough: 0.2 /* retouche 13/12 (12,1 → 13,07): the star still burnt at 0.14 */, opacity: 0.999 });
  const lidT = porc(1, ZERO, { color: 0xdedcd7, rough: 0.26, coat: 0.5 });

  // THE S-BEND's centre line in the plane x 0 (needed by the foot: the S is moulded in it)
  const trapPts = new THREE.CatmullRomCurve3(WC.trap.map(([y, z]) => new V3(0, y, z)), false, "centripetal").getSpacedPoints(96);
  const trapS = arcLen(trapPts);
  const Lt = trapS.at(-1);
  let iW = 0;
  trapPts.forEach((p, i) => { if (p.y > trapPts[iW].y) iW = i; });
  const sW = trapS[iW];
  // in-plane normals: (z, y) → left normal (−Ty, Tz): toward the CORE (under the S's turns)
  const trapN = trapPts.map((p, i) => {
    const a = trapPts[Math.max(0, i - 1)], b = trapPts[Math.min(trapPts.length - 1, i + 1)];
    const tz = b.z - a.z, ty = b.y - a.y, l = Math.hypot(tz, ty);
    return [-ty / l, tz / l]; // [z, y]
  });
  const bore = WC.bore;
  const RB = 4.4; // the S's porcelain: its in-plane outer radius (bore 2.75 + a 1.65 wall)
  const sAx = (s) => 4.8 + 3.8 * sm(0, 10, s) - 0.5 * sm(Lt - 10, Lt, s); // its half-width across: it stands proud of the foot
  const sRb = (s) => 3.4 + (RB - 3.4) * sm(0, 6, s);

  const bowlGeo = ringSurface(EGG_OUT, 96, 0, 3);
  const bandGeo = ringSurface([...BAND, ...RIM, ...IN], 96, 0, 3);
  const pedGeo = ringSurface(PED, 80, 0, 4);
  const sGeo = ellTube(trapPts, trapN, sAx, sRb, 48);
  const deckGeo = withS(box(33, 7.4, 22, 2.4).translate(0, 36.6, -55.3));
  const panGeos = [bowlGeo, bandGeo, pedGeo, sGeo, deckGeo];
  const panMeshes = panGeos.map((g) => plain(wc, g, porcP));
  // the seat (thick, rolled) on the rim; the lid raised against the cistern, its skirt facing the room
  const seOutline = (a, zf, zb, n = 96) => Array.from({ length: n }, (_, j) => { const p = ringPt({ y: 0, a, zf, zb }, (j / n) * TAU, 0, new V3()); return new THREE.Vector2(p.x, -p.z); });
  const seatShape = new THREE.Shape(seOutline(17.4, -0.7, -45));
  seatShape.holes.push(new THREE.Path(seOutline(12.0, -4.8, -37).reverse()));
  const seatGeo = withS(plate(seatShape, 2.4, { bevel: 0.95, round: 4, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, 40.35, 0));
  const seatMesh = plain(wc, seatGeo, seatP);
  const hingeAt = (g) => g.translate(0, 0, 45.8).rotateX(-95 * DEG).translate(0, 42.4, -45.8);
  const lidGeo = withS(hingeAt(plate(new THREE.Shape(seOutline(17.6, -0.4, -45.5)), 1.9, { bevel: 0.85, round: 4, curveSegments: 12 }).rotateX(-Math.PI / 2)));
  const skirt = new THREE.Shape(seOutline(16.7, -1.3, -44.6));
  skirt.holes.push(new THREE.Path(seOutline(15.2, -2.8, -43.1).reverse()));
  const skirtGeo = withS(hingeAt(plate(skirt, 1.3, { bevel: 0.4, round: 2, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, -1.25, 0)));
  plain(wc, lidGeo, lidT);
  plain(wc, skirtGeo, lidT);
  // the cistern (whole, never cut): a rounded loft, its lid, the chrome dual-flush plate
  const cistGeo = ringSurface(CIST, 96, 0, 2);
  const cistLidShape = new THREE.Shape(Array.from({ length: 96 }, (_, j) => { const q = ringPt({ y: 0, a: 19.5, zf: -49.4, zb: -67.6, sq: 5, egg: 0 }, (j / 96) * TAU, 0, new V3()); return new THREE.Vector2(q.x, -q.z); }));
  const cistLidGeo = withS(plate(cistLidShape, 2.5, { bevel: 1.0, round: 4, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, 80.55, 0));
  plain(wc, cistGeo, porcT);
  plain(wc, cistLidGeo, porcT);
  const flushPlate = makePart("flushPlate");
  wc.add(flushPlate);
  const plateMat = chrome({ color: 0xd8dcdf, rough: 0.18 });
  addMesh(flushPlate, box(16.4, 0.6, 8.2, 0.3).translate(0, 83.32, -58.5), plateMat, { edgeOpacity: 0.5 });
  const btnMat = chrome({ color: 0xe8ebed, rough: 0.1 });
  addMesh(flushPlate, box(8.6, 0.5, 6.8, 0.9).translate(-3.25, 83.75, -58.5), btnMat, { edgeOpacity: 0.5 });
  addMesh(flushPlate, box(5.4, 0.5, 6.8, 0.9).translate(4.75, 83.75, -58.5), btnMat, { edgeOpacity: 0.5 });
  // the hinges: a chrome block on the deck each side, its pivot under the raised lid
  const hingeMat = chrome({ color: 0xd4d8dc, rough: 0.16 });
  const hingeMatM = chrome({ color: 0xd4d8dc, rough: 0.16, opacity: 0.999 });
  const hingeGeo = (x) => merge([withS(box(3.4, 1.5, 4.4, 0.6).translate(x, 41.05, -47.4)), withS(cyl(1.05, 4.0, 0.25, 32).rotateZ(Math.PI / 2).translate(x, 42.4, -45.8))]);
  plain(wc, hingeGeo(7.6), hingeMat);
  // the bolt caps at the foot, each side
  const capCapGeo = (x) => withS(new THREE.SphereGeometry(1.45, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.8, 1).translate(x, 0, -21.5));
  plain(wc, capCapGeo(10.6), porcP);
  // the minus half (what `halfWC` takes away): the same geometry, the other side of x 0
  const minus = new THREE.Group();
  wc.add(minus);
  for (const g of panGeos) plain(minus, g, porcM, { shadow: false });
  plain(minus, seatGeo, seatM, { shadow: false });
  plain(minus, capCapGeo(-10.6), porcM, { shadow: false });
  plain(minus, hingeGeo(-7.6), hingeMatM, { shadow: false });
  // the X-ray of the porcelain (see)
  const glassP = xray(SEE_Y, 1, CUT_WC);
  const glassT = xray(SEE_Y, 1, ZERO);
  for (const g of panGeos) plain(wc, g, glassP, { shadow: false, order: 20 });
  plain(wc, cistGeo, glassT, { shadow: false, order: 20 });

  // the S's walls and bore, in the plane x 0
  const wall = (k) => trapPts.map((p, i) => [p.z + k * trapN[i][0], Math.max(0, p.y + k * trapN[i][1])]);
  const core = wall(bore), outer = wall(-bore), porcOut = wall(-RB);
  // the dip's wall comes out of the bowl's back where it is behind the bowl's inside
  let iExit = 0;
  for (let i = 0; i < outer.length; i++) if (outer[i][0] < zbAt(outer[i][1]) - 0.15) { iExit = i; break; }
  const yExit = outer[iExit][1];
  // the deck's underside meets the S's porcelain on its outlet side
  const DECK_Y = 32.9;
  let iTop = 0;
  porcOut.forEach((q, i) => { if (q[1] > porcOut[iTop][1]) iTop = i; });
  let iD = iTop;
  while (iD < porcOut.length - 1 && porcOut[iD][1] > DECK_Y) iD++;
  const front = [
    ...PED.filter((r) => r.y <= 18).map((r) => [r.zf, r.y]), ...EGG_OUT.filter((r) => r.y >= 20).map((r) => [r.zf, r.y]),
    ...BAND.slice(1).map((r) => [r.zf, r.y]), ...RIM.map((r) => [r.zf, r.y]), ...IN.slice(0, -1).map((r) => [r.zf, r.y]),
  ];
  const capA = [...front, ...core, [core.at(-1)[0], 0]];
  const capB = [
    [outer.at(-1)[0], 0], ...outer.slice(iExit).reverse(),
    ...IN.filter((r) => r.y > yExit + 0.3).reverse().map((r) => [r.zb, r.y]), ...RIM.slice().reverse().map((r) => [r.zb, r.y]),
    [-49.2, 40], [-50, 40.3], [-64.4, 40.3], [-66.3, 38.4], [-66.3, 34.8], [-64.4, DECK_Y], [porcOut[iD][0], DECK_Y],
    ...porcOut.slice(iD + 1), [porcOut.at(-1)[0], 0],
  ];
  const capMat = solid(0xf6f3ed, { rough: 0.5 });
  capMat.userData.finish = false; // retouche 13/12: the stage's finish striped the cut face in close-up (moiré)
  const caps = new THREE.Group();
  wc.add(caps);
  const capFace = makePart("wcCut");
  caps.add(capFace);
  addMesh(capFace, capGeo(capA), capMat, { edgeColor: 0x2a2f34, edgeWidth: 1.8, edgeOpacity: 0.6, threshold: 10 });
  addMesh(capFace, capGeo(capB), capMat, { edgeColor: 0x2a2f34, edgeWidth: 1.8, edgeOpacity: 0.6, threshold: 10 });
  const boreMat = cutX(solid(0x9a9fa3, { rough: 0.45 }), { uSide: { value: 1 }, uCut: ONE });
  boreMat.userData.finish = false;
  plain(caps, tubeGeo(trapPts, bore, { inward: true, hint: [1, 0, 0] }), boreMat, { shadow: false });

  // the water: the bowl's (a volume under the surface), the S's (a tube), their cut faces
  const UW = {
    uLevel: { value: WC.water }, uSW: { value: sW }, uHead: { value: sW }, uTail: { value: sW }, uFlow: { value: 0 },
    uTime: { value: 0 }, uLit: { value: 0 }, uCut: CUT_WC, uVeille: { value: VEILLE },
  };
  const waterMat = patch(solid(WATER, { rough: 0.06, env: 1.2, double: true }), "wcWater", UW, {
    decl: "uniform float uLevel, uSW, uHead, uTail, uFlow, uTime, uLit, uCut; uniform vec3 uVeille;",
    frag: "if (uCut > 0.5 && vSdO.x < -0.06) discard; if (vSdS < uSW) { if (vSdO.y > uLevel) discard; } else if (vSdS > uHead || vSdS < uTail) discard;",
    color: "float sdSt = uFlow * smoothstep(0.7, 1.0, 0.5 + 0.5 * sin(vSdS * 0.55 - uTime * 11.0)); float sdBand = vSdS < uSW ? 1.0 - smoothstep(0.0, 0.7, uLevel - vSdO.y) : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.94, 0.95), 0.4 * sdSt + 0.45 * sdBand); diffuseColor.rgb *= 1.0 - 0.75 * uLit;",
    emit: "totalEmissiveRadiance += uVeille * uLit * (1.2 + 1.25 * sdBand);",
  });
  waterMat.userData.finish = false;
  plain(wc, tubeGeo(trapPts, bore - 0.06, { caps: true, hint: [1, 0, 0] }), waterMat, { shadow: false });
  plain(wc, ringSurface(IN.filter((r) => r.y < 34), 64, 0.12), waterMat, { shadow: false });
  const faceL = [], faceR = [];
  trapPts.forEach((p, i) => {
    const k = bore - 0.06;
    faceL.push(new V3(-0.04, p.y + k * trapN[i][1], p.z + k * trapN[i][0]));
    faceR.push(new V3(-0.04, p.y - k * trapN[i][1], p.z - k * trapN[i][0]));
  });
  const waterFaces = new THREE.Group();
  caps.add(waterFaces);
  plain(waterFaces, ribbon(faceL, faceR, [-1, 0, 0], trapS), waterMat, { shadow: false });
  const cav = [...IN.slice(0, -1).filter((r) => r.y < 35).reverse().map((r) => [r.zf - 0.1, r.y]), ...IN.slice(0, -1).filter((r) => r.y < 35).map((r) => [r.zb + 0.1, r.y])];
  plain(waterFaces, capGeo(cav, -0.04, -1), waterMat, { shadow: false });
  // the S in X-ray: its bore wall as glass (only under the see line, like the porcelain)
  plain(wc, tubeGeo(trapPts, bore + 0.9, { hint: [1, 0, 0] }), glassP, { shadow: false, order: 19 });

  // the bowl's surface (the water spot): a disc that follows the bowl's inside at its level; its vortex and the foam's arms
  const discPos = [], discR = [], discT = [], discIdx = [];
  const RR = 12, SEG = 72;
  for (let k = 0; k <= RR; k++) for (let j = 0; j <= SEG; j++) {
    const r = k / RR, th = (j / SEG) * TAU;
    discPos.push(r * seq(Math.sin(th), 2.6) * (1 - EGG * Math.cos(th)), 0, r * seq(Math.cos(th), 2.6));
    discR.push(r); discT.push(j / SEG);
  }
  for (let k = 0; k < RR; k++) for (let j = 0; j < SEG; j++) { const a = k * (SEG + 1) + j, b = a + SEG + 1; discIdx.push(a, b, a + 1, b, b + 1, a + 1); }
  const discGeo = new THREE.BufferGeometry();
  discGeo.setAttribute("position", new THREE.Float32BufferAttribute(discPos, 3));
  discGeo.setAttribute("aR", new THREE.Float32BufferAttribute(discR, 1));
  discGeo.setAttribute("aT", new THREE.Float32BufferAttribute(discT, 1));
  discGeo.setIndex(discIdx);
  discGeo.computeVertexNormals();
  const SU = { uTime: UW.uTime, uSwirl: { value: 0 }, uFunnel: { value: 0 }, uLit: UW.uLit, uCut: CUT_WC, uVeille: { value: VEILLE } };
  const discMat = solid(0x4b7782, { rough: 0.05, env: 1.4, double: true });
  discMat.userData.finish = false;
  discMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, SU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aR; attribute float aT; uniform float uFunnel; varying float vDR; varying float vDT; varying vec3 vDW;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDR = aR; vDT = aT; transformed.y -= uFunnel * pow(1.0 - clamp(aR, 0.0, 1.0), 2.2);")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvDW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTime, uSwirl, uLit, uCut; uniform vec3 uVeille; varying float vDR; varying float vDT; varying vec3 vDW;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (uCut > 0.5 && vDW.x < -0.06) discard;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float sdR = clamp(vDR, 0.0, 1.0);
        float sdArms = 0.5 + 0.5 * sin(vDT * 6.2832 * 3.0 + sdR * 15.0 - uTime * 5.0); // retouche 13/12: three arms that SPIRAL (were nearly radial at 270 px)
        float sdFoam = uSwirl * smoothstep(0.38, 0.8, sdArms) * (0.3 + 0.7 * sdR);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.45 + 0.55 * smoothstep(0.0, 0.6, sdR)), vec3(0.97, 0.98, 0.98), 0.92 * sdFoam);
        diffuseColor.rgb *= 1.0 - 0.75 * uLit * (1.0 - sdFoam);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, sdFoam);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uVeille * uLit * (1.1 + 1.3 * smoothstep(0.78, 1.0, sdR)) * (1.0 - 0.85 * sdFoam);"); // the foam stays white on the lit seal
  };
  discMat.customProgramCacheKey = () => "sd073-disc";
  const disc = plain(wc, discGeo, discMat, { shadow: false });
  // the rim's wash: streaks of water spiralling down the bowl's inside during the flush (translucent, never emitted)
  const WU = { uTime: UW.uTime, uWash: { value: 0 }, uCut: CUT_WC };
  const washMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: WU,
    vertexShader: /* glsl */ `varying vec3 vO; void main() { vO = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uTime, uWash, uCut; varying vec3 vO;
      void main() {
        if (uWash < 0.003) discard;
        if (uCut > 0.5 && vO.x < 0.0) discard;
        float th = atan(vO.x, vO.z + 22.0) / 6.2832;
        float sp = fract(th * 11.0 + (40.0 - vO.y) * 0.075 - uTime * 0.7);
        float st = 1.0 - smoothstep(0.0, 0.22, abs(sp - 0.5));
        float a = uWash * st * (0.35 + 0.65 * smoothstep(14.0, 36.0, vO.y));
        gl_FragColor = vec4(vec3(0.55, 0.68, 0.74), 0.5 * a);
      }`,
  });
  plain(wc, ringSurface([...RIM.slice(1), ...IN], 64, 0.18), washMat, { shadow: false, order: 5 });

  /* ══ X-RAY OF THE PVC (`xray`) and what fades with it ══ */
  const XR = { value: 0 };
  const fadeP = []; //  solid PVC materials that fade out as `xray` goes up
  const glassFree = pvcGlass(XR, ZERO, 1);
  const glassZ = pvcGlass(XR, { value: 0 }, 1); // cut with the U: uCut follows `section`
  const removed = []; // the +z halves: [mesh, material, fades with xray]
  const halfPair = (part, geo, mP, mM, fade = false) => {
    const a = plain(part, geo, mP);
    const b = plain(part, geo, mM, { shadow: false });
    b.visible = false;
    removed.push([b, mM, fade]);
    return a;
  };
  const CUT_U = glassZ.uniforms.uCut;
  const pvc = (color, side, cut, o = {}) => cutZ(solid(color, { rough: o.rough ?? 0.42, coat: o.coat ?? 0, coatRough: 0.35, opacity: o.opacity ?? 1 }), { uSide: { value: side }, uCut: cut });
  /** A PVC piece in the plane of the U's section: its +z half goes with `section`, it turns to glass with `xray` (`glassIt`). */
  const pvcPair = (part, geo, color, { rough = 0.42, coat = 0, fade = true, glassIt = false, shadow = true } = {}) => {
    const mP = pvc(color, 1, CUT_U, { rough, coat, opacity: fade ? 0.999 : 1 });
    const mM = pvc(color, -1, ONE, { rough, coat, opacity: 0.999 });
    if (fade) fadeP.push(mP);
    const a = halfPair(part, geo, mP, mM, fade);
    a.castShadow = shadow;
    if (glassIt) plain(part, geo, glassZ, { shadow: false, order: 22 });
    return a;
  };

  // the drain under the floor (grey PVC Ø 11): its rubber connector on the floor flange, a socket at the bend
  const PU = { uPH: { value: 0 }, uPT: { value: 0 } };
  const drainPts = rounded(PIPES.wc.points, 7);
  const Lp = arcLen(drainPts).at(-1);
  const drain = makePart("drain");
  group.add(drain);
  const drainMat = solid(0xa3a8ac, { rough: 0.4, opacity: 0.999 });
  const drainIn = solid(0x464b50, { rough: 0.6, opacity: 0.999 });
  fadeP.push(drainMat, drainIn);
  plain(drain, tubeGeo(drainPts, PIPES.wc.r, { radial: 40 }), drainMat);
  plain(drain, mergeGeometries([tubeGeo(drainPts, PIPES.wc.r - 0.4, { radial: 40, inward: true }), lips(drainPts, PIPES.wc.r - 0.4, PIPES.wc.r)]), drainIn, { shadow: false });
  plain(drain, tubeGeo(drainPts, PIPES.wc.r + 0.02, { radial: 40 }), glassFree, { shadow: false, order: 22 });
  plain(drain, withS(cyl(6.6, 3.4, 0.35, 48).translate(WC.outlet[0], -1.75, WC.outlet[2])), solid(0x34383c, { rough: 0.75 }));
  const sockMat = solid(0x9ba0a4, { rough: 0.4, opacity: 0.999 });
  fadeP.push(sockMat);
  plain(drain, withS(cyl(PIPES.wc.r + 0.7, 7, 0.3, 48).translate(0, -26, -34)), sockMat);
  // the flush's water rushing down it (seen when the PVC is glass)
  const flowMat = patch(solid(WATER, { rough: 0.08 }), "flow", PU, { decl: "uniform float uPH, uPT;", frag: "if (vSdS > uPH || vSdS < uPT) discard;" });
  flowMat.userData.finish = false;
  const flow = plain(drain, tubeGeo(drainPts, PIPES.wc.r - 0.9, { radial: 32 }), flowMat, { shadow: false });

  /* ══ THE SHOWER DRAIN ══ */
  const [DX, , DZ] = SHOWER.at;
  // the grille: chrome, sixteen radial slots, a hub and its screw
  const gShape = new THREE.Shape();
  gShape.absarc(0, 0, SHOWER.grille.r, 0, TAU, false);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU, ca = Math.cos(a), sa = Math.sin(a), w = 0.24;
    const r0 = 1.7, r1 = 4.7;
    gShape.holes.push(new THREE.Path([[r0, -w], [r1, -w], [r1, w], [r0, w]].map(([x, y]) => new THREE.Vector2(x * ca - y * sa, x * sa + y * ca))));
  }
  const grilleMat = solid(0xe6eaed, { metal: 0.75, rough: 0.08, env: 2.2 }); // passe 3: a true chrome (0.5 metal, rough 0.1, env 1.5: it read satin grey)
  addMesh(parts.grille, withS(plate(gShape, 0.45, { bevel: 0.1, round: 2, curveSegments: 48 }).rotateX(-Math.PI / 2)), grilleMat, { edgeOpacity: 0.45, threshold: 40 });
  addMesh(parts.grille, withS(cyl(0.75, 0.35, 0.12, 32).translate(0, 0.55, 0)), chrome({ color: 0xc9cdd1, rough: 0.2 }), { edges: false });
  // the collar nut, under the tray: a ribbed PVC ring
  const nutMat = solid(0xc6c9cb, { rough: 0.45 });
  addMesh(parts.nut, withS(lathe([[4.7, 0.8], [6.0, 0.8], [6.0, 2.2], [4.7, 2.2]], 64, { bevel: 0.14, round: 2 })), nutMat, { edgeOpacity: 0.5 });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    addMesh(parts.nut, withS(box(0.7, 1.4, 0.8, 0.12).translate(6.25, 1.5, 0).rotateY(a)), nutMat, { edges: false });
  }
  // the body: chrome collar on the tray, PVC funnel down to the U's inlet
  const BODY = [[2.35, -4.4], [2.35, -3.6], [4.6, -1.5], [4.6, -0.4], [4.8, 0.2], [4.8, 3.95], [4.2, 3.95], [4.2, -1.4], [2.0, -3.6], [2.0, -4.4], [2.35, -4.4]];
  const FLANGE = [[5.55, 3.95], [6.9, 3.95], [6.9, 4.15], [6.5, 4.42], [5.55, 4.42], [5.55, 3.95]];
  const latheAt = (prof) => withS(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 72).translate(DX, 0, DZ));
  const bodyMesh = pvcPair(parts.body, latheAt(BODY), 0xd4d5d1, { rough: 0.38, coat: 0.2, glassIt: true });
  const flangeP = cutZ(chrome({ color: 0xc8ccd0, rough: 0.2 }), { uSide: { value: 1 }, uCut: CUT_U });
  const flangeM = cutZ(chrome({ color: 0xc8ccd0, rough: 0.2, opacity: 0.999 }), { uSide: { value: -1 }, uCut: ONE });
  const flangeMesh = halfPair(parts.body, latheAt(FLANGE), flangeP, flangeM);
  const faceMat = solid(0xeeece6, { rough: 0.55 });
  faceMat.userData.finish = false;
  const sectionFaces = [];
  const zFace = DZ + 0.012;
  const profFace = (prof, sgn) => withS(new THREE.ShapeGeometry(new THREE.Shape(prof.map(([r, y]) => new THREE.Vector2(DX + sgn * r, y)))).translate(0, 0, zFace));
  for (const s of [1, -1]) {
    sectionFaces.push(addMesh(parts.body, profFace(BODY, s), faceMat, { edgeColor: 0x2a2f34, edgeWidth: 1.8, edgeOpacity: 0.55 }));
    sectionFaces.push(addMesh(parts.body, profFace(FLANGE, s), faceMat, { edgeColor: 0x2a2f34, edgeWidth: 1.8, edgeOpacity: 0.55 }));
  }
  // THE U, in the plane z −23: inlet leg at 155, bend (centre 149, −7, R 6: bore top at the bottom = −11, the dip), outlet leg at
  // 143, the hump over to the outlet (its bore floor at −6: the crest), then the stub that the 40 pipe takes
  const UP = [];
  const pushXY = (x, y) => UP.push(new V3(x, y, DZ));
  for (let k = 0; k <= 4; k++) pushXY(155, -3.6 - (3.4 * k) / 4);
  for (let k = 1; k <= 28; k++) { const a = (-k / 28) * Math.PI; pushXY(149 + 6 * Math.cos(a), -7 + 6 * Math.sin(a)); }
  pushXY(143, -6.5);
  for (let k = 1; k <= 10; k++) { const a = (k / 10) * (Math.PI / 2); pushXY(140.5 + 2.5 * Math.cos(a), -6.5 + 2.5 * Math.sin(a)); }
  pushXY(138.8, -4.12); pushXY(137, -4.25);
  const UR = { ri: SHOWER.u.bore, ro: SHOWER.u.bore + 0.42 };
  const U_COL = 0xdcdcd6; // off-white satin PVC: the lightest grey of the system
  const uOuter = pvcPair(parts.u, tubeGeo(UP, UR.ro, { hint: [0, 0, 1], radial: 40 }), U_COL, { rough: 0.36, coat: 0.25, glassIt: true });
  const uInner = pvcPair(parts.u, mergeGeometries([tubeGeo(UP, UR.ri, { hint: [0, 0, 1], radial: 40, inward: true }), lips(UP, UR.ri, UR.ro, [0, 0, 1])]), 0x55595d, { rough: 0.6, shadow: false });
  // the slip nut where the 40 pipe takes the U's stub: a ribbed ring
  const slipGeo = merge([withS(cyl(2.85, 2.6, 0.3, 48).rotateZ(Math.PI / 2).translate(137.6, -4.25, DZ)),
    ...Array.from({ length: 10 }, (_, k) => withS(box(2.2, 0.5, 0.6, 0.12).translate(137.6, 3.0, 0).rotateX((k / 10) * TAU).translate(0, -4.25, DZ)))]);
  pvcPair(parts.u, slipGeo, 0xcfd0cc, { rough: 0.4 });
  // its cut faces: two strips each side of the centre line
  const inPlane = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty); return [-ty / l, tx / l]; };
  const strips = (P, ri, ro, z, S) => {
    const out = [];
    for (const sg of [1, -1]) {
      const L = [], R = [];
      P.forEach((p, i) => { const [nx, ny] = inPlane(P, i); L.push(new V3(p.x + sg * ri * nx, p.y + sg * ri * ny, z)); R.push(new V3(p.x + sg * ro * nx, p.y + sg * ro * ny, z)); });
      out.push(ribbon(L, R, [0, 0, 1], S));
    }
    return mergeGeometries(out);
  };
  sectionFaces.push(addMesh(parts.u, strips(UP, UR.ri, UR.ro, zFace), faceMat, { edgeColor: 0x2a2f34, edgeWidth: 1.8, edgeOpacity: 0.55, threshold: 30 }));
  // the U's water: a tube from the inlet's top to the hump, its cut face, its two surfaces (seen in X-ray); surface = levelY ± push
  const UWU = { uL: { value: SHOWER.u.crest }, uPush: { value: 0 }, uCut: CUT_U, uLit: { value: 0 }, uVeille: { value: VEILLE } };
  const uWaterMat = patch(solid(WATER, { rough: 0.06, env: 1.2, double: true }), "uWater", UWU, {
    decl: "uniform float uL, uPush, uCut, uLit; uniform vec3 uVeille;",
    frag: "if (uCut > 0.5 && vSdO.z > -22.95) discard; float sdSurf = uL + uPush * (vSdO.x > 149.0 ? 1.0 : -1.0); if (vSdO.y > sdSurf) discard;",
    color: "float sdB = 1.0 - smoothstep(0.0, 0.55, sdSurf - vSdO.y); float sdDeep = smoothstep(0.0, 9.0, sdSurf - vSdO.y); diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.25 * sdDeep), vec3(0.9, 0.95, 0.96), 0.5 * sdB); diffuseColor.rgb *= 1.0 - 0.75 * uLit;",
    // retouche 13/12: a VOLUME, not a neon slab — a deep core, its rim where the tube turns away (Fresnel), the surface band (≤ 2.5)
    emit: "float sdFr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0); totalEmissiveRadiance += uVeille * uLit * (0.38 + 1.15 * sdFr + 0.95 * sdB);",
  });
  uWaterMat.userData.finish = false;
  const UWP = UP.slice(0, UP.findIndex((p) => p.x < 140.6) + 1);
  plain(parts.u, tubeGeo(UWP, UR.ri - 0.04, { hint: [0, 0, 1], radial: 32, caps: true }), uWaterMat, { shadow: false });
  const wL = [], wR = [];
  UWP.forEach((p, i) => { const [nx, ny] = inPlane(UWP, i); const k = UR.ri - 0.04; wL.push(new V3(p.x + k * nx, p.y + k * ny, DZ + 0.03)); wR.push(new V3(p.x - k * nx, p.y - k * ny, DZ + 0.03)); });
  const uWaterFace = plain(parts.u, ribbon(wL, wR, [0, 0, 1]), uWaterMat, { shadow: false });
  // the two surfaces (inlet side x > 149, outlet side), horizontal discs clipped to the bore: legs while the water stands in
  // them, the bend's chord once it is down there
  const surfMat = (side) => {
    const U = { uY: { value: 0 }, uSideX: { value: side }, uCut: CUT_U, uLit: UWU.uLit, uVeille: { value: VEILLE } };
    const m = patch(solid(0x9cc0c7, { rough: 0.04, env: 1.4, double: true }), "uSurf", U, {
      decl: "uniform float uY, uSideX, uCut, uLit; uniform vec3 uVeille;",
      frag: `if ((vSdO.x - 149.0) * uSideX < 0.0) discard; if (uCut > 0.5 && vSdO.z > -22.95) discard;
        float sdZ = vSdO.z + 23.0; float sdD;
        if (uY > -7.0) { float lx = vSdO.x - (uSideX > 0.0 ? 155.0 : 143.0); sdD = sqrt(lx * lx + sdZ * sdZ); }
        else { float rr = length(vec2(vSdO.x - 149.0, uY + 7.0)) - 6.0; sdD = sqrt(rr * rr + sdZ * sdZ); }
        if (sdD > ${(UR.ri - 0.05).toFixed(2)}) discard;`,
      color: "diffuseColor.rgb *= 1.0 - 0.75 * uLit;",
      emit: "totalEmissiveRadiance += uVeille * uLit * 2.4;",
    });
    m.userData.finish = false;
    m.userData.U = U;
    return m;
  };
  const surfGeo = withS(new THREE.PlaneGeometry(18, 5, 1, 1).rotateX(-Math.PI / 2).translate(149, 0, DZ));
  const surfIn = plain(parts.u, surfGeo, surfMat(1), { shadow: false });
  const surfOut = plain(parts.u, surfGeo, surfMat(-1), { shadow: false });
  // the saddle the U rests on (stays in the slab when the U is lifted out)
  pvcPair(group, withS(merge([withS(box(7.5, 2.2, 5.2, 0.4).translate(149, -16.6, DZ)), withS(box(10, 0.8, 6.5, 0.3).translate(149, -18.0, DZ))])), 0xb9bdbf, { rough: 0.5, fade: false });
  // passe 3 (standard 064): with the floor cut open (`under`), a raking light comes in through the opening, from the front
  // right, low under the floor line: the U reads satin PVC (its gradient, a highlight), its shadow on the saddle and the slab
  // face behind; range 70 cm and a narrow cone — the rest of the under-floor keeps its dark. Off in X-ray and in the exploded view.
  const U_KEY = 3800; // v6: 2600 → 3800, the light moved further out (below)
  const uKey = new THREE.SpotLight(0xfff6ec, 0, 70, 0.62, 0.7, 2);
  // retouche v6: lower and further out (170, −1.5, −2 → 176, −9, 12): a hair under the tray it burnt its front edge and the
  // slab face white — the milky veil over the U on the low frames (36.3)
  uKey.position.set(176, -9, 12);
  uKey.target.position.set(149, -12, DZ);
  uKey.castShadow = true;
  uKey.shadow.mapSize.setScalar(1024);
  uKey.shadow.bias = -0.0004;
  uKey.shadow.normalBias = 0.05;
  uKey.shadow.camera.near = 2;
  uKey.shadow.camera.far = 70;
  group.add(uKey, uKey.target);
  // the 40 pipe: from the U's stub, along x in the plane (its run is cut too), then into the duct to the stack
  const pipePts = rounded([[137, -4.3, DZ], ...PIPES.shower.points.slice(1)], 5);
  const PR = { ri: PIPES.shower.r - 0.3, ro: PIPES.shower.r };
  const PIPE_COL = 0xa6abaf;
  pvcPair(parts.pipe, tubeGeo(pipePts, PR.ro, { hint: [0, 0, 1], radial: 32 }), PIPE_COL, { glassIt: true });
  pvcPair(parts.pipe, mergeGeometries([tubeGeo(pipePts, PR.ri, { hint: [0, 0, 1], inward: true }), lips(pipePts, PR.ri, PR.ro, [0, 0, 1])]), 0x45494d, { rough: 0.6, shadow: false });
  // its socket and its clamps (a ring and a strap down to the slab)
  const clampGeo = (x) => merge([withS(cyl(PR.ro + 0.32, 1.3, 0.15, 40).rotateZ(Math.PI / 2).translate(x, -4.3 - (137 - x) * 0.0074, DZ)),
    withS(box(1.3, 9, 0.8, 0.2).translate(x, -11.2, DZ + 0.0)), withS(box(3.4, 0.6, 3.4, 0.2).translate(x, -15.9, DZ))]);
  for (const x of [122, 96]) pvcPair(parts.pipe, clampGeo(x), 0x8a9094, { rough: 0.45, metal: 0.3, fade: false });
  pvcPair(parts.pipe, withS(cyl(PR.ro + 0.55, 5, 0.25, 40).rotateZ(Math.PI / 2).translate(72, -9.4, DZ)), 0x9ea3a7, { glassIt: true });
  const run = [new V3(137, -4.3, DZ), new V3(PIPES.shower.points[1][0] + 4, PIPES.shower.points[1][1] + 0.3, DZ)];
  sectionFaces.push(addMesh(parts.pipe, strips(run, PR.ri, PR.ro, zFace), faceMat, { edges: false }));
  // the tray's hole (seen when the drain comes out of it)
  const hole = plain(group, withS(new THREE.CircleGeometry(4.8, 48).rotateX(-Math.PI / 2).translate(DX, SHOWER.at[1] + 0.02, DZ)), solid(0x111416, { rough: 0.9 }), { shadow: false });
  // the stream down the grille (rain), into the U
  const RU = { uTime: UW.uTime, uRain: { value: 0 } };
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: RU,
    vertexShader: /* glsl */ `varying float vY; void main() { vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uTime, uRain; varying float vY;
      void main() { if (uRain < 0.003) discard; float st = smoothstep(0.35, 0.95, fract(vY * 0.4 + uTime * 2.4));
        gl_FragColor = vec4(vec3(0.78, 0.86, 0.88), uRain * (0.25 + 0.45 * st)); }`,
  });
  const rain = plain(group, new THREE.CylinderGeometry(0.3, 0.22, 1, 12, 1, true).translate(0, -0.5, 0), rainMat, { shadow: false });
  rain.position.set(DX, 4.2, DZ);
  // the ruler: a bar from the dip to the crest, two lines across the U, no figure
  const rulerMat = glow(BRAND.ink, 1.3, { opacity: 1 });
  const rulerG = new THREE.Group();
  parts.u.add(rulerG);
  const rBar = plain(rulerG, box(0.32, RULER.h, 0.32, 0.08).translate(0, RULER.h / 2, 0), rulerMat, { shadow: false });
  rBar.position.set(RULER.at[0], RULER.at[1], RULER.at[2] + 0.5);
  const tickDip = plain(rulerG, box(13.2, 0.16, 0.16, 0.05).translate(6.6, 0, 0), rulerMat, { shadow: false });
  tickDip.position.set(RULER.at[0] - 0.6, SHOWER.u.dip, RULER.at[2] + 0.5);
  const tickCrest = plain(rulerG, box(19.6, 0.16, 0.16, 0.05).translate(9.8, 0, 0), rulerMat, { shadow: false });
  tickCrest.position.set(RULER.at[0] - 0.6, SHOWER.u.crest, RULER.at[2] + 0.5);

  /* ══ THE BASIN'S BOTTLE TRAP ══ */
  const [BX, , BZ] = BASIN.trap;
  const basinMat = chrome({ opacity: 0.999 });
  const bottle = plain(group, withS(lathe([[0, 52.6], [2.9, 52.6], [3.4, 53.3], [3.4, 66.5], [3.0, 67.3], [1.7, 67.5], [1.7, 71.5], [0, 71.5]], 64, { bevel: 0.15, round: 2 }).translate(BX, 0, BZ)), basinMat);
  const dipTube = plain(group, withS(cyl(1.45, 9.6, 0.05, 24).translate(BX, BASIN.seal[0] + 4.8, BZ)), chrome());
  const basinOut = rounded([[BX, 64.5, BZ - 3], [BX, 64.5, -68], [60, 58, -82], [STACK.x + 5.2, 56, STACK.z]], 5);
  plain(group, tubeGeo(basinOut.filter((p) => p.z >= -68.2), 1.6), chrome());
  const bPipe = solid(PIPE_COL, { rough: 0.42, opacity: 0.999 });
  fadeP.push(bPipe);
  plain(group, tubeGeo(basinOut.filter((p) => p.z <= -67.8), 1.9), bPipe);
  plain(group, withS(cyl(2.8, 0.6, 0.1, 32).rotateX(Math.PI / 2).translate(BX, 64.5, -67.7)), chrome());
  const basinWaterMat = glow(BRAND.veille, 0);
  const basinWater = plain(group, withS(cyl(3.05, BASIN.seal[1] - 52.9, 0.05, 32).translate(BX, (52.9 + BASIN.seal[1]) / 2, BZ)), basinWaterMat, { shadow: false });

  /* ══ THE STACK, its sockets and collars; the sewer ══ */
  // the sewer's glow climbing its PVC from below (uSew): the threat comes from its foot, discreet
  const STU = { uSew: { value: 0 }, uSig: { value: new THREE.Color(BRAND.signal) } };
  const stackMat = patch(solid(0x6a7075, { rough: 0.45, opacity: 0.999 }), "stack", STU, {
    decl: "uniform float uSew; uniform vec3 uSig;",
    emit: "float sdRim = pow(clamp(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.2); totalEmissiveRadiance += uSig * uSew * (0.06 + 0.35 * sdRim) * (1.0 - smoothstep(-220.0, -20.0, vSdO.y));",
  });
  const stackIn = solid(0x2a2e31, { rough: 0.8, opacity: 0.999 });
  fadeP.push(stackMat, stackIn);
  const stackPts = rounded([[STACK.x, STACK.top, STACK.z], [STACK.x, STACK.bend - 20, STACK.z], [STACK.x, SEWER.at[1] - 2, STACK.z - 50], [SEWER.at[0], SEWER.at[1], SEWER.at[2]]], 32, 16);
  const stack = makePart("stack");
  group.add(stack);
  plain(stack, tubeGeo(stackPts, STACK.r, { radial: 48 }), stackMat);
  plain(stack, mergeGeometries([tubeGeo(stackPts, STACK.r - 0.45, { radial: 40, inward: true }), lips(stackPts, STACK.r - 0.45, STACK.r)]), stackIn, { shadow: false });
  plain(stack, tubeGeo(stackPts, STACK.r + 0.02, { radial: 48 }), glassFree, { shadow: false, order: 22 });
  const sleeveMat = solid(0x737a7f, { rough: 0.45, opacity: 0.999 });
  fadeP.push(sleeveMat);
  for (const [y, h] of [[-58, 16], [-13, 9], [56, 8]]) plain(stack, withS(cyl(STACK.r + 0.9, h, 0.35, 48).translate(STACK.x, y, STACK.z)), sleeveMat);
  const collarMat = solid(0xa9aeb2, { metal: 0.4, rough: 0.3 });
  for (const y of [25, 125, 215]) {
    plain(stack, withS(cyl(STACK.r + 0.7, 2.2, 0.2, 48).translate(STACK.x, y, STACK.z)), collarMat);
    plain(stack, withS(box(1.2, 1.2, 4.5, 0.2).translate(STACK.x, y, STACK.z - STACK.r - 2.6)), collarMat);
  }
  // the sewer's glow: a heart and a long tail, breathing (the threat; never brighter than the porcelain)
  const sewerU = { uK: { value: 0 }, uSize: { value: SEWER.r * 2.2 }, uCol: { value: new THREE.Color(BRAND.signal) } };
  const sewerMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: sewerU,
    vertexShader: /* glsl */ `uniform float uSize; varying vec2 vUv;
      void main() { vUv = uv; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uSize; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `uniform float uK; uniform vec3 uCol; varying vec2 vUv;
      void main() { float r = length(vUv * 2.0 - 1.0); float core = exp(-r * r * 16.0); float tail = exp(-r * 3.4) * (1.0 - smoothstep(0.75, 1.0, r));
        gl_FragColor = vec4(uCol * uK * (1.2 + 0.0 * r) * (core + 0.35 * tail), 1.0); }`,
  });
  const sewerGlow = plain(group, new THREE.PlaneGeometry(1, 1), sewerMat, { shadow: false, order: 30 });
  sewerGlow.position.set(...SEWER.at);
  sewerGlow.frustumCulled = false;

  /* ══ THE SEWER AIR IN THE PIPES: volutes along one path, stack → 40 pipe → U → up to the grille (additive: a glow in the
   *  dark of a pipe, seen through a cut, the X-ray or the grille's slots) ══ */
  const gasPts = [
    ...rounded([[STACK.x, -165, STACK.z], [STACK.x, -14, STACK.z], [55, -13, -80], [56, -12, -76], [56, -11, -30], [62, -10, DZ], [137, -4.3, DZ]], 4, 8),
    new V3(140.5, -4.1, DZ), new V3(142.6, -5.2, DZ), new V3(143, -6.5, DZ), new V3(143, -9.5, DZ),
    ...Array.from({ length: 13 }, (_, k) => { const a = Math.PI + (k / 12) * Math.PI; return new V3(149 + 4.3 * Math.cos(a), -7 + 4.3 * Math.sin(a), DZ); }),
    new V3(155, -6, DZ), new V3(155, -3.6, DZ), new V3(155, 0.5, DZ), new V3(155, 4.6, DZ),
  ];
  const gS = arcLen(gasPts);
  const GL = gS.at(-1);
  const STEP = 0.5;
  const GN = Math.floor(GL / STEP) + 1;
  const gasLut = new Float32Array(GN * 3);
  for (let k = 0, i = 0; k < GN; k++) {
    const s = k * STEP;
    while (i < gasPts.length - 2 && gS[i + 1] < s) i++;
    const t = clamp01((s - gS[i]) / Math.max(1e-6, gS[i + 1] - gS[i]));
    gasLut[k * 3] = gasPts[i].x + t * (gasPts[i + 1].x - gasPts[i].x);
    gasLut[k * 3 + 1] = gasPts[i].y + t * (gasPts[i + 1].y - gasPts[i].y);
    gasLut[k * 3 + 2] = gasPts[i].z + t * (gasPts[i + 1].z - gasPts[i].z);
  }
  const sNear = (x, y, z) => { let best = 0, bd = 1e9; for (let k = 0; k < GN; k++) { const d = (gasLut[k * 3] - x) ** 2 + (gasLut[k * 3 + 1] - y) ** 2 + (gasLut[k * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = k; } } return best * STEP; };
  const sStackTop = sNear(STACK.x, -14, STACK.z), sU0 = sNear(137, -4.3, DZ), sLeg0 = sNear(143, -6.5, DZ), sGrille = sNear(155, 4.6, DZ);
  const NV = 200;
  const GU = { uTime: UW.uTime, uCol: { value: new THREE.Color(BRAND.signal).multiplyScalar(1.6) } };
  // a streak along the path: instanceMatrix column 0 = tangent × length, column 1.x = width, column 3 = centre
  const puffVert = /* glsl */ `varying vec2 vUv; varying vec3 vC;
    void main() { vUv = uv; vC = instanceColor; vec4 c = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
      vec3 tw = (modelViewMatrix * vec4(instanceMatrix[0].xyz, 0.0)).xyz; float W = instanceMatrix[1].x;
      float pl = length(tw.xy); vec2 ax = pl > 1e-4 ? tw.xy / pl : vec2(0.0, 1.0); vec2 ay = vec2(-ax.y, ax.x);
      c.xy += ax * position.x * max(W, pl) + ay * position.y * W; gl_Position = projectionMatrix * c; }`;
  const NOISE = /* glsl */ `float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }`;
  const puffFrag = /* glsl */ `uniform float uTime; uniform vec3 uCol; varying vec2 vUv; varying vec3 vC;
    ${NOISE}
    void main() {
      float a = vC.r;
      if (a < 0.002) discard;
      vec2 p = vUv * 2.0 - 1.0;
      float n = noise(p * 2.3 + vec2(vC.b * 17.0, uTime * 0.35)) + 0.5 * noise(p * 4.7 - vec2(uTime * 0.5, vC.b * 9.0));
      float d = length(p) + 0.75 * (n / 1.5 - 0.5);
      float body = 1.0 - smoothstep(0.1, 1.0, d);
      float core = 1.0 - smoothstep(0.0, 0.5, d + 0.25 * (n - 0.75));
      gl_FragColor = vec4(uCol * (0.6 * body + 0.4 * core * body) * a, 1.0);
    }`;
  const puffGeo = new THREE.PlaneGeometry(1, 1);
  const volMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: GU, vertexShader: puffVert, fragmentShader: puffFrag });
  const vols = new THREE.InstancedMesh(puffGeo, volMat, NV);
  const tmpC = new THREE.Color(0, 0, 0);
  const M4 = new THREE.Matrix4();
  for (let i = 0; i < NV; i++) { vols.setColorAt(i, tmpC); vols.setMatrixAt(i, M4); }
  vols.frustumCulled = false; vols.castShadow = false; vols.renderOrder = 31;
  group.add(vols);

  /* ══ THE PLUME: the sewer air out of the grille, up into the room — a smoke that takes the window's light ══ */
  const NP = 150;
  // retouche 13/12: lit by the WINDOW wherever the camera stands (uL, view space, updated each frame), a sun rim on the side
  // facing it, and brightest where a puff crosses the sun's beam (the axis from the window along SUN.dir)
  const SUN_D = new THREE.Vector3(...SUN.dir).normalize();
  const PLU = {
    uTime: UW.uTime, uCol: { value: new THREE.Color(BRAND.signal) }, uSun: { value: new THREE.Color(0xffe2c4) },
    uLw: { value: SUN_D.clone().negate() }, uWin: { value: new THREE.Vector3(...WINDOW.centre) }, uSunD: { value: SUN_D },
  };
  // retouche v6: SOFT SMOKE, no more lumpy balls. Each puff is a camera-facing sprite (column 0: x size, y vertical stretch,
  // z angle of its smoke pattern) filled with a domain-warped fbm that turns and drifts with the timeline's time (uTime):
  // a dense signal-red core, edges dissolving into a transparent red veil. Lit as a VOLUME, never as a surface: the side
  // toward the window (screen-space uL) brighter, the far side deeper red — never white, never brown.
  const plumeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, uniforms: PLU,
    vertexShader: /* glsl */ `uniform vec3 uWin, uSunD; varying vec2 vUv; varying vec3 vC; varying float vB, vAn, vCeil;
      void main() { vUv = uv; vC = instanceColor; vec4 c = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
        vec3 q = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz - uWin; vB = 1.0 - smoothstep(30.0, 85.0, length(q - uSunD * dot(q, uSunD)));
        float sz = instanceMatrix[0].x, sy = 1.0 + instanceMatrix[0].y; vAn = instanceMatrix[0].z;
        // the header line: a puff whose visible top would climb past y ≈ 470 px (ndc 0.51) thins out (the smoke dissolves
        // before it, never behind the HUD), wherever the camera stands
        vec4 ct = projectionMatrix * vec4(c.x, c.y + 0.3 * sz * sy, c.z, 1.0); vCeil = 1.0 - smoothstep(0.42, 0.6, ct.y / ct.w);
        c.xy += vec2(position.x, position.y * sy + 0.18 * (sy - 1.0)) * sz; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `uniform float uTime; uniform vec3 uCol, uSun, uLw; varying vec2 vUv; varying vec3 vC; varying float vB, vAn, vCeil;
      ${NOISE}
      float fbm(vec2 p) { float v = 0.0, w = 0.5; mat2 R = mat2(0.8, -0.6, 0.6, 0.8);
        for (int i = 0; i < 5; i++) { v += w * noise(p); p = R * p * 2.03 + 3.1; w *= 0.5; } return v / 0.97; }
      void main() {
        if (vC.r * vCeil < 0.002) discard;
        vec2 p = vUv * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;
        float ca = cos(vAn), sa = sin(vAn);
        vec2 q = mat2(ca, sa, -sa, ca) * p * 1.25 + vec2(vC.b * 23.0, vC.b * 11.0);
        // domain warp: the pattern curls on itself as the puff rises and turns
        vec2 w = vec2(fbm(q * 1.1 + vec2(0.0, -uTime * 0.22)), fbm(q * 1.1 + vec2(5.2, 1.3) + vec2(uTime * 0.17, 0.0)));
        float n = fbm(q * 1.7 + 1.6 * w + vec2(0.0, -uTime * 0.35));
        float fall = exp(-r2 * 2.6) * (1.0 - smoothstep(0.6, 1.0, r2));
        // dense where the noise and the centre agree; the edge only keeps the noise's ridges (wisps), then nothing
        float dens = fall * smoothstep(0.28, 0.78, n + 0.32 * fall - 0.1);
        if (dens < 0.003) discard;
        vec3 uL = normalize((viewMatrix * vec4(uLw, 0.0)).xyz);
        vec2 L2 = normalize(uL.xy + vec2(1e-4));
        float side = 0.5 + 0.5 * dot(p, L2);
        // self-shadow: what is dense and on the far side goes deep red; thin smoke lets the light through
        float lit = clamp(0.16 + 1.05 * side - 0.4 * dens * (1.0 - side) + 0.3 * (n - 0.5), 0.1, 1.25);
        float fwd = pow(clamp(-uL.z + 0.15, 0.0, 1.0), 1.5) * (1.0 - dens) * (0.4 + 0.6 * vB);
        float hot = 1.0 - vC.g; // 1 at the grille and in the core
        vec3 red = uCol * (0.62 + 0.38 * vB);
        vec3 col = red * lit * (0.85 + 0.35 * hot) + mix(uCol, uSun, 0.3) * (0.3 * fwd + 0.3 * vB * pow(side, 3.0) * (1.0 - 0.5 * dens));
        col = min(col, vec3(1.0, 0.62, 0.45)); // never toward white
        gl_FragColor = vec4(col, clamp(dens * vC.r * vCeil * (1.7 + 0.8 * hot), 0.0, 0.92));
      }`,
  });
  const plume = new THREE.InstancedMesh(puffGeo, plumeMat, NP);
  for (let i = 0; i < NP; i++) { plume.setColorAt(i, tmpC); plume.setMatrixAt(i, M4); }
  plume.frustumCulled = false; plume.castShadow = false; plume.renderOrder = 34;
  group.add(plume);

  /* ══ THE SEWER AIR ON THE WC SIDE (`gasWC`): up the drain from the stack, up the S's outlet leg, and stopped dead against
   *  the S's water on its outlet side (the weir at rest; the water's front while the flush runs). A hair behind the cut plane
   *  (x +0.5): the cut face clips them to the bore. In the drain they show through the X-ray (or salle.js's cut floor). ══ */
  const wcGasPts = [...rounded(PIPES.wc.points.slice().reverse(), 7).slice(0, -1), ...trapPts.slice().reverse()].map((p) => new V3(p.x + 0.5, p.y, p.z));
  const wS = arcLen(wcGasPts);
  const WL = wS.at(-1);
  const WSTEP = 0.25;
  const WN = Math.floor(WL / WSTEP) + 1;
  const wLut = new Float32Array(WN * 3);
  for (let k = 0, i = 0; k < WN; k++) {
    const s = k * WSTEP;
    while (i < wcGasPts.length - 2 && wS[i + 1] < s) i++;
    const t = clamp01((s - wS[i]) / Math.max(1e-6, wS[i + 1] - wS[i]));
    for (let c = 0; c < 3; c++) wLut[k * 3 + c] = wcGasPts[i].getComponent(c) + t * (wcGasPts[i + 1].getComponent(c) - wcGasPts[i].getComponent(c));
  }
  const wHorn = WL - Lt; // arc where the drain meets the S (the horn)
  const NWG = 90;
  // on the hook and the loop (halfWC 1, the camera above the tiles) the drain's air under the floor starts from the floor
  const wcClip = { value: 0 };
  const wcVert = puffVert
    .replace("varying vec2 vUv;", "uniform float uClip; varying vec2 vUv;")
    .replace("vC = instanceColor;", "vC = instanceColor; float wy = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).y; vC.r *= 1.0 - uClip * smoothstep(5.0, 20.0, cameraPosition.y) * (1.0 - smoothstep(-6.0, 0.0, wy));");
  const wVolMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...GU, uClip: wcClip }, vertexShader: wcVert, fragmentShader: puffFrag });
  const wVols = new THREE.InstancedMesh(puffGeo, wVolMat, NWG);
  for (let i = 0; i < NWG; i++) { wVols.setColorAt(i, tmpC); wVols.setMatrixAt(i, M4); }
  wVols.frustumCulled = false; wVols.castShadow = false; wVols.renderOrder = 31;
  group.add(wVols);

  // the evaporation: fine wisps off the U's two surfaces
  const NW = 6;
  const wispMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: UW.uTime, uCol: { value: new THREE.Color(BRAND.ink) } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vC;
      void main() { vUv = uv; vC = instanceColor; vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sz = length(instanceMatrix[0].xyz); c.xy += vec2(position.x * sz * 0.32, (position.y + 0.5) * sz * 1.6); gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `uniform float uTime; uniform vec3 uCol; varying vec2 vUv; varying vec3 vC;
      void main() { if (vC.r < 0.002) discard; float x = vUv.x - 0.5;
        float wob = sin(vUv.y * 7.0 + uTime * 1.2 + vC.b * 6.0) * 0.2 * vUv.y;
        float line = exp(-pow((x - wob) / 0.055, 2.0)) * (0.5 + 0.5 * smoothstep(0.2, 0.8, fract(vUv.y * 1.7 - uTime * 0.35 + vC.b * 3.0)));
        float fade = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float pulse = 0.55 + 0.45 * sin(vUv.y * 9.0 - uTime * 2.0 + vC.b * 4.0);
        gl_FragColor = vec4(uCol * 0.85 * line * fade * pulse * vC.r, 1.0); }`,
  });
  const wisps = new THREE.InstancedMesh(puffGeo, wispMat, NW);
  for (let i = 0; i < NW; i++) { wisps.setColorAt(i, tmpC); wisps.setMatrixAt(i, M4); }
  wisps.frustumCulled = false; wisps.renderOrder = 33;
  group.add(wisps);

  /* ══ anchors ══ */
  const A = {
    wc: anchor(wc, WC.x, WC.rim, WC.front - 4),
    wcSeal: anchor(wc, WC.x, WC.water, -27),
    weir: anchor(wc, WC.x, WC.water, trapPts[iW].z),
    outlet: anchor(wc, ...WC.outlet),
    cistern: anchor(wc, WC.x, 83.3, -59),
    grille: anchor(parts.grille, 0, 0.4, 0),
    seal: anchor(parts.u, 149, SHOWER.u.crest, DZ),
    dip: anchor(parts.u, 149, SHOWER.u.dip, DZ),
    crest: anchor(parts.u, 140.5, SHOWER.u.crest, DZ),
    uBottom: anchor(parts.u, 149, -15, DZ),
    pipe: anchor(parts.pipe, 100, -6.6, DZ),
    stack: anchor(group, STACK.x, 0, STACK.z),
    sewer: anchor(group, ...SEWER.at),
    basinSeal: anchor(group, BX, BASIN.seal[1], BZ),
  };

  // the flush, phase by phase (plan.js FLUSH), into F: no allocation
  const F = { level: WC.water, head: 0, tail: 0, flow: 0, wash: 0, funnel: 0, swirl: 0, ph: 0, pt: 0 };
  const flushState = (fl) => {
    const f = clamp01(fl);
    const press = sm(0.04, 0.12, f), drainK = sm(0.12, 0.45, f), gulp = sm(0.43, 0.5, f), refill = sm(0.5, 0.95, f);
    F.level = WC.water + 3.5 * press - 14.5 * drainK + 3.5 * gulp + 7.5 * refill;
    F.head = sm(0.09, 0.16, f);
    F.tail = sm(0.42, 0.52, f);
    F.flow = press * (1 - sm(0.42, 0.5, f));
    F.wash = sm(0.04, 0.09, f) * (1 - sm(0.3, 0.45, f)) + 0.35 * sm(0.5, 0.56, f) * (1 - sm(0.85, 0.95, f));
    F.funnel = 5 * sm(0.12, 0.2, f) * (1 - sm(0.4, 0.47, f));
    F.swirl = sm(0.05, 0.12, f) * (1 - sm(0.47, 0.56, f)) + 0.25 * sm(0.5, 0.6, f) * (1 - sm(0.85, 0.97, f));
    F.ph = sm(0.1, 0.42, f) * (Lp + 60);
    F.pt = Math.max(F.ph - 55, sm(0.42, 0.72, f) * (Lp + 60));
  };
  const RING = { a: 0, zf: 0, zb: 0 };
  const PK = ["grille", "nut", "body", "u", "pipe"];
  const pvcShadow = [uOuter, bodyMesh, flangeMesh];

  return {
    group, parts, A,
    /** Every frame, sixteen times per frame: depends on p and time only, nothing allocated. */
    update(p, time) {
      UW.uTime.value = time;
      /* ── the WC ── */
      const see = clamp01(p.see);
      SEE_Y.value = see < 0.1 ? -30 + 280 * see : see < 0.5 ? -2 + 75 * (see - 0.1) : 28 + 144 * (see - 0.5);
      LIP.value = 0.45 * sm(0.02, 0.1, see) * (1 - sm(0.9, 1, see));
      glassP.uniforms.uAmt.value = sm(0.02, 0.12, see);
      glassT.uniforms.uAmt.value = sm(0.02, 0.12, see);
      const h = clamp01(p.halfWC);
      const cut = h > 0.004;
      CUT_WC.value = cut ? 1 : 0;
      caps.visible = cut;
      const mo = 1 - sm(0.2, 0.85, h);
      minus.visible = cut && mo > 0.004;
      minus.position.x = -24 * sm(0, 1, h);
      porcM.opacity = mo; seatM.opacity = mo; hingeMatM.opacity = mo;
      porcM.depthWrite = seatM.depthWrite = hingeMatM.depthWrite = mo > 0.6;
      const shadowOn = see < 0.02;
      for (let i = 0; i < panMeshes.length; i++) panMeshes[i].castShadow = shadowOn;
      seatMesh.castShadow = shadowOn;

      flushState(p.flush);
      UW.uLevel.value = F.level;
      UW.uHead.value = sW + F.head * (Lt - sW);
      UW.uTail.value = sW + F.tail * (Lt - sW);
      UW.uFlow.value = F.flow;
      UW.uLit.value = clamp01(p.litWC);
      inAt(F.level, RING);
      disc.visible = F.level > 14.4;
      disc.position.set(0, F.level, (RING.zf + RING.zb) / 2);
      disc.scale.set(Math.max(0.01, RING.a - 0.12), 1, Math.max(0.01, (RING.zf - RING.zb) / 2 - 0.12));
      SU.uSwirl.value = F.swirl;
      SU.uFunnel.value = Math.min(F.funnel, Math.max(0, F.level - 14.5));
      WU.uWash.value = F.wash;
      PU.uPH.value = F.ph; PU.uPT.value = F.pt;

      /* ── the X-ray of the PVC ── */
      const xr = clamp01(p.xray ?? globalThis.SD?.force?.xray ?? 0); // the fallback: `look` before world.js passes `xray`
      const op = 1 - 0.985 * sm(0.05, 0.6, xr);
      XR.value = sm(0.15, 0.75, xr);
      for (let i = 0; i < fadeP.length; i++) { fadeP[i].opacity = op; fadeP[i].depthWrite = op > 0.6; }
      flow.visible = xr > 0.02 && F.ph > F.pt + 0.5;

      /* ── the shower drain: exploded, sectioned ── */
      const k = clamp01(p.explode);
      uKey.intensity = U_KEY * sm(0.3, 1, clamp01(p.under ?? 0)) * (1 - sm(0.05, 0.6, xr)) * (1 - sm(0, 0.3, k));
      for (let i = 0; i < PK.length; i++) {
        const key = PK[i];
        const e = explodeOf(k, key);
        const part = parts[key];
        if (key === "pipe") part.position.set(LIFT.pipe * e, 0, 0);
        else if (key === "grille") { part.position.set(DX, 3.95 + LIFT.grille * e, DZ); part.quaternion.setFromAxisAngle(TILT_AXIS, TILT.grille * e); }
        else if (key === "nut") { part.position.set(DX, LIFT.nut * e, DZ); part.quaternion.setFromAxisAngle(TILT_AXIS, TILT.nut * e); }
        else part.position.set(0, LIFT[key] * e, 0);
      }
      hole.visible = k > 0.005;
      const sc = clamp01(p.section);
      const scut = sc > 0.004;
      CUT_U.value = scut ? 1 : 0;
      const ro = 1 - sm(0.1, 0.8, sc);
      const slide = 9 * sm(0, 1, sc);
      for (let i = 0; i < removed.length; i++) {
        const m = removed[i][0], mat = removed[i][1];
        const o = ro * (removed[i][2] ? op : 1);
        m.visible = scut && o > 0.004;
        m.position.z = slide;
        mat.opacity = o;
        mat.depthWrite = o > 0.6;
      }
      for (let i = 0; i < sectionFaces.length; i++) sectionFaces[i].visible = scut;
      for (let i = 0; i < pvcShadow.length; i++) pvcShadow[i].castShadow = !scut && op > 0.5;
      uInner.castShadow = false;
      const L = Math.max(levelY(p.level), -15.7);
      const push = clamp01(p.push);
      UWU.uL.value = L;
      UWU.uPush.value = push;
      UWU.uLit.value = clamp01(p.litShower);
      uWaterFace.visible = scut;
      const sIn = L + push, sOut = L - push;
      surfIn.visible = surfOut.visible = (xr > 0.02 || UWU.uLit.value > 0.02) && L > -15.6;
      surfIn.position.y = sIn; surfOut.position.y = sOut;
      surfIn.material.userData.U.uY.value = sIn; surfOut.material.userData.U.uY.value = sOut;

      // the stream (rain): from the grille down to the inlet's surface
      const rn = clamp01(p.rain);
      RU.uRain.value = rn * (1 - sm(0.02, 0.2, k));
      rain.visible = RU.uRain.value > 0.003;
      rain.scale.y = Math.max(0.1, 4.2 - sIn);
      // the ruler
      const r = clamp01(p.ruler);
      rulerG.visible = r > 0.004;
      rBar.scale.y = Math.max(0.001, sm(0, 0.6, r));
      rulerMat.opacity = sm(0, 0.3, r);
      tickDip.scale.x = tickCrest.scale.x = Math.max(0.001, sm(0.3, 1, r));

      // the evaporation: three wisps per surface, while the surface is in the legs
      const lift = parts.u.position.y;
      const vap = clamp01(p.vapor);
      const low = sIn < -10.6;
      const dy = L + 7;
      const chord = Math.sqrt(Math.max(0, 64 - dy * dy)) - 0.8;
      for (let i = 0; i < NW; i++) {
        const inlet = i < 3;
        const sy = low ? L : inlet ? sIn : sOut;
        const j = i % 3;
        const a = vap * (sy > -15.2 ? 1 : 0) * (0.55 + 0.15 * j);
        const wx = low ? 149 + (inlet ? 1 : -1) * Math.min(chord, 4.4 + 0.8 * j) : (inlet ? 155 : 143) + (j - 1) * 0.75;
        M4.makeScale(4 + j, 4 + j, 4 + j).setPosition(wx, sy + lift, DZ - 0.6);
        wisps.setMatrixAt(i, M4);
        tmpC.setRGB(a, 0, (i * 0.37) % 1);
        wisps.setColorAt(i, tmpC);
      }
      wisps.instanceMatrix.needsUpdate = true;
      wisps.instanceColor.needsUpdate = true;
      wisps.visible = vap > 0.003;

      /* ── the sewer air in the pipes ── */
      const gas = clamp01(p.gas);
      const through = clamp01(p.through);
      const open = sm(0.52, 0.47, clamp01(p.level));
      const sStop = sLeg0 + Math.min(3, Math.max(-0.8, -6.5 - sOut));
      const front = sStop + open * through * (GL - sStop);
      const Lc = GL + 30;
      vols.visible = gas > 0.003 && k < 0.02;
      if (vols.visible) {
        for (let i = 0; i < NV; i++) {
          let s = ((((i / NV) * Lc + time * 15) % Lc) + Lc) % Lc;
          let a = gas * sm(0, 18, s) * (s < GL ? 1 : 0);
          if (s > front) {
            const ex = s - front;
            s = front - 5 * (1 - Math.exp(-ex / 5));
            a *= Math.exp(-ex / 10);
          }
          const kk = Math.min(GN - 1, Math.max(0, Math.round(s / STEP)));
          const seed = (i * 0.618034) % 1;
          const size = s < sStackTop ? 10.5 : s < sU0 ? 1.7 : 1.9;
          // in the pipes they come in gusts, with gaps: never a neon tube
          a *= (s < sStackTop ? 0.45 : 0.15) + (s < sStackTop ? 0.55 : 0.85) * Math.pow(0.5 + 0.5 * Math.sin(i * 0.83 + 1.7), 2);
          a *= (s < sStackTop ? 0.55 : 0.3) * (0.75 + 0.5 * seed);
          const k0 = Math.max(0, kk - 2) * 3, k1 = Math.min(GN - 1, kk + 2) * 3;
          let tx = gasLut[k1] - gasLut[k0], ty = gasLut[k1 + 1] - gasLut[k0 + 1], tz = gasLut[k1 + 2] - gasLut[k0 + 2];
          const tl = Math.hypot(tx, ty, tz) || 1;
          const len = s < sStackTop ? size * 1.5 : size * 2.4;
          tx = (tx / tl) * len; ty = (ty / tl) * len; tz = (tz / tl) * len;
          M4.set(tx, size, 0, gasLut[kk * 3], ty, 0, 0, gasLut[kk * 3 + 1], tz, 0, 0, gasLut[kk * 3 + 2], 0, 0, 0, 1);
          vols.setMatrixAt(i, M4);
          tmpC.setRGB(a, 0, seed);
          vols.setColorAt(i, tmpC);
        }
        vols.instanceMatrix.needsUpdate = true;
        vols.instanceColor.needsUpdate = true;
      }

      /* ── the plume in the room: born at the grille, it rises, curls, widens and takes the light ── */
      const reach = through * 175; // passe 3: higher (150), the plume reaches the window's height
      plume.visible = gas > 0.003 && through > 0.003 && k < 0.02;
      if (plume.visible) {
        const LIFE = 4.6;
        for (let i = 0; i < NP; i++) {
          const seed = (i * 0.7548777) % 1;
          const ph = (i * 0.618034) % 1;
          const u = (((time / LIFE + ph) % 1) + 1) % 1;
          const age = u * LIFE;
          const hh = 118 * (1 - Math.exp(-age / 1.8)) + 9 * age; // passe 3: 96 + 7/s — up to ≈ 1.5 m
          const rr = 1.5 + 0.56 * hh; // v6 0.56: soft smoke, wider //                         retouche 13/12: 0.17 → 0.27 (the climax: the plume ≥ 60 % of the width); v5 0.36: wider, held lower
          const th = seed * TAU + age * (0.9 + 0.8 * seed);
          const sway = Math.sin(hh * 0.045 + time * 0.35 + seed * 2.1);
          // retouche v5: a dense core and thinner outer billows (rf: 0 on the axis … 1 at the edge), smaller puffs spread wider
          const rf = Math.sqrt((i * 0.38196601) % 1);
          const x = DX + rr * Math.cos(th) * (0.15 + 0.75 * rf) + sway * 0.16 * hh - 0.05 * hh;
          const z = DZ + rr * Math.sin(th) * (0.15 + 0.75 * rf) + 0.1 * hh;
          const size = 1.15 * (3 + 0.4 * hh) * (0.7 + 0.6 * seed) * (1.15 - 0.3 * rf); // retouche 13/12: 0.33 → 0.5 ; v5 0.4, core bigger
          let a = gas * sm(0, 0.3, age) * Math.pow(1 - u, 1.1) * (0.55 + 0.45 * seed) * (1 - 0.4 * rf);
          a *= hh < reach ? 1 : Math.exp(-(hh - reach) / 6);
          if (open < 0.5) a *= sm(3, 16, hh); // the seal back: cut dead at the grille, what passed drifts on
          // v6: column 0 = (size, vertical stretch with age, angle of the smoke pattern: it turns as it rises)
          M4.set(size, 0, 0, x, 0.55 * u, 0, 0, 4.6 + hh, seed * TAU + age * 0.5 * (seed - 0.5) + 0.3 * time * (seed - 0.5), 0, 0, z, 0, 0, 0, 1);
          plume.setMatrixAt(i, M4);
          tmpC.setRGB(a, Math.min(1, sm(0, 40, hh) * (0.45 + 0.55 * rf) + 0.35 * rf), seed); // g: 0 = hot (grille, core)
          plume.setColorAt(i, tmpC);
        }
        plume.instanceMatrix.needsUpdate = true;
        plume.instanceColor.needsUpdate = true;
      }

      /* ── the sewer air, WC side: stopped against the S's water ── */
      const gw = clamp01(p.gasWC ?? 0);
      wVols.visible = gw > 0.003;
      wcClip.value = clamp01(p.halfWC ?? 0);
      if (wVols.visible) {
        let sStopT = 0;
        if (UW.uHead.value > UW.uTail.value + 0.05) sStopT = UW.uHead.value;
        else for (let i = iW; i >= 0; i--) if (trapPts[i].y <= F.level) { sStopT = trapS[i]; break; }
        const wFront = WL - sStopT - 1;
        const wLc = wFront + 24;
        for (let i = 0; i < NWG; i++) {
          let s = (((i / NWG) * wLc + time * 12) % wLc + wLc) % wLc;
          const seed = (i * 0.618034) % 1;
          let a = gw * sm(0, 14, s) * 0.42 * (0.75 + 0.5 * seed);
          if (s > wFront) {
            const ex = s - wFront;
            s = wFront - 3 * (1 - Math.exp(-ex / 3));
            a *= Math.exp(-ex / 9);
          }
          const inDrain = s < wHorn;
          a *= (inDrain ? 0.35 : 0.5) + (inDrain ? 0.65 : 0.5) * Math.pow(0.5 + 0.5 * Math.sin(i * 0.83 + 1.7), 2);
          const kk = Math.min(WN - 1, Math.max(0, Math.round(s / WSTEP)));
          const size = inDrain ? 7.5 : 3.8;
          const len = inDrain ? size * 1.8 : size * 1.7;
          const k0 = Math.max(0, kk - 4) * 3, k1 = Math.min(WN - 1, kk + 4) * 3;
          let tx = wLut[k1] - wLut[k0], ty = wLut[k1 + 1] - wLut[k0 + 1], tz = wLut[k1 + 2] - wLut[k0 + 2];
          const tl = Math.hypot(tx, ty, tz) || 1;
          tx = (tx / tl) * len; ty = (ty / tl) * len; tz = (tz / tl) * len;
          M4.set(tx, size, 0, wLut[kk * 3], ty, 0, 0, wLut[kk * 3 + 1], tz, 0, 0, wLut[kk * 3 + 2], 0, 0, 0, 1);
          wVols.setMatrixAt(i, M4);
          tmpC.setRGB(a, 0, seed);
          wVols.setColorAt(i, tmpC);
        }
        wVols.instanceMatrix.needsUpdate = true;
        wVols.instanceColor.needsUpdate = true;
      }

      /* ── the basin, the sewer ── */
      const lb = clamp01(p.litBasin);
      basinMat.opacity = 1 - 0.72 * lb;
      basinMat.depthWrite = lb < 0.4;
      bottle.castShadow = lb < 0.4;
      basinWater.visible = dipTube.visible = lb > 0.004;
      setGlow(basinWaterMat, 2.2 * lb);
      sewerU.uK.value = clamp01(p.sewer) * (0.82 + 0.18 * Math.sin(time * 1.1));
      sewerGlow.visible = p.sewer > 0.003;
      STU.uSew.value = sewerU.uK.value;
    },
  };
}
