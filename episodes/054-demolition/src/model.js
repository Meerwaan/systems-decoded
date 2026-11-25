// DOSSIER 054 — Démolition : THE SYSTEM, solid, at human scale, in centimetres, y up (plan.js · « the bench »).
// Brief: docs/054-decors.md § model.js · journal: docs/journal/054-model.md.
//
// One ground-floor column of reinforced concrete between its two slabs, drilled for the firing: three mine holes in
// its +z face, a charge at the bottom of each, the stemming in front of it, a delay detonator pushed into the charge,
// its leg wire out of the mouth to the bus on the column; the firing line on the floor to the exploder. Concrete in
// three values (the formwork's grain procedural, the cut faces lighter, the charges' cream the brightest); the cut
// runs THROUGH the holes' axes (plane x = 0): the half toward the camera (`cap`) slides off and dissolves, the holes
// read in section — the charge at the bottom of its hole. Nothing ever written on a part: no delay, no count.
//
//   buildSystem() → {
//     root,      the hero column and all that is on it; its origin: the column's foot (bench origin; site: HERO.at)
//     box,       the exploder — a separate root: on the bench at BOX.at (world.js), in the site on POST's table
//     parts,     by name, each with its OWN materials: column, top (the upper slab, the column's top, what sags),
//                slice (the slab of concrete the charges cut out), holes, charges, dets, wires, bus, line, exploder,
//                load — and cap (the half of the slice that opens), stems (the stemming), rebars, frags
//     A,         anchors: box, line, bus, hole, charge, det, column, slice, top, load — and stem, ring (the middle
//                detonator's delay ring), wire, section (the cut face), rebar
//     update(p, time, px)  — p: plain numbers, every frame, sixteen times (no allocation):
//       bench    1 on the bench (slab stubs, beams, the line on the floor) · 0 in the site (the column alone, a short
//                lead from site.js's cable end up to the bus)
//       explode  0 assembled → 1 apart. 0 → .22 the cap slides 25 cm toward −x and turns to glass (gone by .36): the
//                holes in section · .42 → .6 the stemming leaves · .48 → .82 the charges slide out along the axis ·
//                .6 → .94 the detonators out of them, the leg wires lift · .36 → .8 the exploder rises (left, clear)
//                — `holeClose` at .4: the charge still at the bottom of its open hole
//       load     the floors above (a ghost of glass out of frame) and three ink weight arrows on the slab
//       shear    0 → .25 a white core at each mouth (bottom → top), the charges gone · .25 → 1 the slice in fragments,
//                thrown out and landing on the slab; the bent rebars stay
//       sag      0 → 1 the top (slab, column top, load) comes down into the gap — the rebars fold
//       delays   0 → 1 each detonator's ring draws its arc: a third, two thirds, the whole turn (bottom → top)
//       run      0 → .8 a head of light along the line from the exploder to the bus · .8 → 1 up the three leg wires
//                to the detonators; behind the head the wire stays veille
//       litBox litLine litCharge litHole litColumn litDet   the part the voice names: its edges veille, a faint glow
//       mood     0 veille → 1 signal (the charges' bands, the fire's halo)
//   }
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { mergeGeometries as mergeAll } from "three/addons/utils/BufferGeometryUtils.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, glass, asShell, anchor, box as rbox, cyl, lathe, lineMat, edgesOf } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { COLUMN, HOLES, CHARGE, DETONATOR, BUS, BOX } from "./plan.js";

/* ───────────────────────── numbers ───────────────────────── */
const S = COLUMN.size; //            60
const HS = S / 2; //                 30
const H = COLUMN.h; //               305: the column's top (the upper slab sits on it)
const SLAB = COLUMN.slab; //         25
const STUB = COLUMN.stub; //         220
const YS = HOLES.y; //               80, 150, 220
const R = HOLES.r; //                2.6
const ZF = HS; //                    the drilled face
const ZB = ZF - HOLES.depth; //      −10: the holes' bottom
const Y_LO = YS[0] - 25; //          55: the slice the charges cut out
const Y_HI = YS[2] + 25; //          245
const GAP = Y_HI - Y_LO; //          190
const FLOOR = 0.5; //                the ground slab's top, a hair above the bench's floor
const FL = FLOOR + 0.9; //           the line's axis on the floor
const CH0 = ZB, CH1 = ZB + CHARGE.len; //                 −10 → 6: the charge
const DT0 = CH1 - 5.5, DT1 = DT0 + DETONATOR.len; //      0.5 → 9.5: the detonator, its tail toward the mouth
const ST0 = DT1 + 0.8, ST1 = ZF - 2.5, STR = R - 0.28; //  the stemming
const PULL = { stem: 46, charge: 84, det: 108 }; //      explode, along +z
const BOXMOVE = [120, 50, 18]; //                         explode: the exploder rises and comes under the row of charges (right)
const CAP_SLIDE = 25;
const DROP = 16; //                                       the arrows' length over the slab

const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);
const WHITE = new THREE.Color(1, 1, 1);
const UP = new THREE.Vector3(0, 1, 0);
const TV = new THREE.Vector3();
const TC = new THREE.Color();

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (u) => {
  const v = clamp01(u);
  return v * v * (3 - 2 * v);
};
const win = (k, a, b) => smooth((k - a) / (b - a));
const bump = (x, c, w) => {
  const d = (x - c) / w;
  return d > -1 && d < 1 ? (1 - d * d) * (1 - d * d) : 0;
};

/* ───────────────────────── concrete: the formwork's grain, the cut faces lighter ───────────────────────── */
const f1 = (v) => v.toFixed(1);
// procedural, in the part's own centimetres; the fine grain fades out before a pixel can hold it (nothing crawls)
function grainCompile(shader) {
  Object.assign(shader.uniforms, this.userData.grain);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vPosC;\nvarying vec3 vNrmC;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPosC = position;\nvNrmC = normal;");
  shader.fragmentShader = shader.fragmentShader
    .replace(
      "#include <common>",
      `#include <common>
varying vec3 vPosC; varying vec3 vNrmC; uniform float uCutAll; uniform vec3 uCutTone;
float sdH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sdN(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sdH(i), sdH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(sdH(i + vec3(0.0, 1.0, 0.0)), sdH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(sdH(i + vec3(0.0, 0.0, 1.0)), sdH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(sdH(i + vec3(0.0, 1.0, 1.0)), sdH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}`,
    )
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
{
  vec3 nC = normalize(vNrmC);
  // the cut: the section through the holes (x = 0) and the two faces the charges break (y = ${f1(Y_LO)}, ${f1(Y_HI)})
  float sec = step(0.9, abs(nC.x)) * step(abs(vPosC.x), 0.35);
  float brk = step(0.9, abs(nC.y)) * max(step(abs(vPosC.y - ${f1(Y_LO)}), 0.35), step(abs(vPosC.y - ${f1(Y_HI)}), 0.35));
  float cut = clamp(max(uCutAll, max(sec, brk)), 0.0, 1.0);
  float broad = sdN(vPosC * vec3(0.045, 0.012, 0.045));
  vec3 q = vPosC * 0.65;
  float keep = 1.0 - smoothstep(0.3, 0.75, length(fwidth(q)));
  float fineN = 0.55 * sdN(q) + 0.45 * sdN(q.zxy * 1.73 + 11.0); // two octaves off the grid: no squares
  vec3 q2 = vPosC * 1.9 + 7.0;
  float pits = smoothstep(0.84, 0.95, sdN(q2) * 0.6 + sdN(q2 * 2.03 + 3.1) * 0.4) * (1.0 - smoothstep(0.25, 0.6, length(fwidth(q2 * 2.0))));
  float g = 0.9 + 0.17 * broad + keep * (fineN - 0.5) * mix(0.06, 0.2, cut) - pits * mix(0.12, 0.22, cut);
  diffuseColor.rgb = mix(diffuseColor.rgb, uCutTone, cut) * g;
}`,
    );
}
function concrete(color, { cutAll = 0, cutTone = 0xa29d92 } = {}) {
  const mat = solid(color, { rough: 0.9, metal: 0, env: 0.55 });
  mat.userData.finish = false;
  mat.userData.grain = { uCutAll: { value: cutAll }, uCutTone: { value: new THREE.Color(cutTone) } };
  mat.onBeforeCompile = grainCompile;
  return mat;
}

/* ───────────────────────── a line of light: a head that runs along a tube, the wire lit behind it ───────────────────────── */
function runCompile(shader) {
  Object.assign(shader.uniforms, this.userData.run);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying float vS;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvS = uv.x;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying float vS;\nuniform float uHead, uLen, uLit;\nuniform vec3 uGlow;")
    .replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
{
  float dR = uHead - vS * uLen; // > 0 behind the head (cm)
  float core = exp(-min(dR * dR / 10.0, 60.0));
  float trail = step(0.0, dR) * (0.2 + 0.85 * exp(-clamp(dR, 0.0, 2000.0) / 38.0)); // clamped: exp() of a large positive is inf, and 0 × inf is not a number
  totalEmissiveRadiance += uGlow * (2.4 * core + trail + 0.32 * uLit);
}`,
    );
}
function runMat(color) {
  const mat = solid(color, { rough: 0.62, metal: 0 });
  mat.userData.finish = false;
  mat.userData.run = { uHead: { value: -1e4 }, uLen: { value: 1 }, uLit: { value: 0 }, uGlow: { value: VEILLE.clone() } };
  mat.onBeforeCompile = runCompile;
  return mat;
}

/** A ball of light with no edge (003 shaft.js): brightest where it faces the eye, nothing at its rim. */
const softGlow = (power = 2.2, depthTest = true) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(0, 0, 0) }, uPower: { value: power } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor * f, 1.0);
      }`,
  });

/* ───────────────────────── hand-drawn edges ───────────────────────── */
function segs(list, { color = BRAND.ink, width = 2, opacity = 0.72 } = {}) {
  const g = new LineSegmentsGeometry();
  g.setPositions(list.flat());
  const o = new LineSegments2(g, lineMat(color, width, { opacity }));
  o.renderOrder = 2;
  return o;
}
const V = (x, z, y0, y1) => [x, y0, z, x, y1, z];
const Hz = (x0, z0, x1, z1, y) => [x0, y, z0, x1, y, z1];
const rim = (x0, x1, z0, z1, y) => [Hz(x0, z0, x1, z0, y), Hz(x1, z0, x1, z1, y), Hz(x1, z1, x0, z1, y), Hz(x0, z1, x0, z0, y)];
/** Segments of an arc in the plane z = const: (cx + r sin a, cy + r cos a). */
function arc(out, cx, cy, z, r, a0, a1, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const b = a0 + ((a1 - a0) * (i + 1)) / n;
    out.push([cx + r * Math.sin(a), cy + r * Math.cos(a), z, cx + r * Math.sin(b), cy + r * Math.cos(b), z]);
  }
  return out;
}

/** One half of the slice (sign +1: x ≥ 0, sign −1: x ≤ 0), its three holes carved as half-cylinders on the cut plane. */
function halfGeo(sign) {
  const pts = [[0, Y_LO], [HS * sign, Y_LO], [HS * sign, Y_HI], [0, Y_HI]];
  for (let i = YS.length - 1; i >= 0; i--) {
    const y = YS[i];
    pts.push([0, y + R]);
    for (let s = 1; s < 14; s++) {
      const a = Math.PI / 2 - (Math.PI * s) / 14;
      pts.push([sign * R * Math.cos(a), y + R * Math.sin(a)]);
    }
    pts.push([0, y - R]);
  }
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const front = new THREE.ExtrudeGeometry(shape, { depth: ZF - ZB, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, ZB);
  const back = new THREE.BoxGeometry(HS, GAP, ZB + HS).translate((HS / 2) * sign, (Y_LO + Y_HI) / 2, (ZB - HS) / 2).toNonIndexed();
  front.clearGroups();
  back.clearGroups();
  return mergeAll([front, back]);
}

/** A tube that can change its path (morph target): `a` assembled, `b` apart. uv.x runs along it (the head). */
function morphTube(a, b, r, segments, mat, radial = 7) {
  const cA = new THREE.CatmullRomCurve3(a.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const cB = new THREE.CatmullRomCurve3(b.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const gA = new THREE.TubeGeometry(cA, segments, r, radial, false);
  const gB = new THREE.TubeGeometry(cB, segments, r, radial, false);
  gA.morphAttributes.position = [gB.attributes.position];
  gA.morphAttributes.normal = [gB.attributes.normal];
  const mesh = new THREE.Mesh(gA, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const N = 160;
  const tA = new Float32Array((N + 1) * 3);
  const tB = new Float32Array((N + 1) * 3);
  for (let i = 0; i <= N; i++) {
    cA.getPointAt(i / N, TV).toArray(tA, i * 3);
    cB.getPointAt(i / N, TV).toArray(tB, i * 3);
  }
  return { mesh, mat, lenA: cA.getLength(), lenB: cB.getLength(), tA, tB, N };
}
/** Where the head stands at fraction u of tube `t` morphed by w. */
function along(t, u, w, out) {
  const f = clamp01(u) * t.N;
  const i = Math.min(t.N - 1, Math.floor(f));
  const s = f - i;
  const j = i * 3;
  const ax = t.tA[j] + (t.tA[j + 3] - t.tA[j]) * s;
  const ay = t.tA[j + 1] + (t.tA[j + 4] - t.tA[j + 1]) * s;
  const az = t.tA[j + 2] + (t.tA[j + 5] - t.tA[j + 2]) * s;
  const bx = t.tB[j] + (t.tB[j + 3] - t.tB[j]) * s;
  const by = t.tB[j + 1] + (t.tB[j + 4] - t.tB[j + 1]) * s;
  const bz = t.tB[j + 2] + (t.tB[j + 5] - t.tB[j + 2]) * s;
  return out.set(ax + (bx - ax) * w, ay + (by - ay) * w, az + (bz - az) * w);
}

/** A ring around the z axis, drawn from twelve o'clock toward −x: its lit arc is a drawRange. */
class Ring extends THREE.Curve {
  constructor(r) {
    super();
    this.r = r;
  }
  getPoint(t, out = new THREE.Vector3()) {
    const a = Math.PI / 2 + t * Math.PI * 2;
    return out.set(this.r * Math.cos(a), this.r * Math.sin(a), 0);
  }
}

function fade(mat, a) {
  mat.opacity = mat.userData.base * a;
  const tr = mat.userData.transparent || a < 0.999;
  if (mat.transparent !== tr) {
    mat.transparent = tr;
    mat.needsUpdate = true;
  }
  mat.depthWrite = mat.userData.depthWrite && a > 0.55;
}
const lineOpacity = (obj, a) => {
  obj.material.opacity = obj.material.userData.base * a;
  obj.visible = a > 0.004;
};

/* ───────────────────────── the system ───────────────────────── */
export function buildSystem() {
  const root = new THREE.Group();
  const box = new THREE.Group();
  root.name = "system";
  box.name = "exploder-root";
  const rand = rng(5401);

  /* ── the column: below the slice, the slice (two halves), above it ── */
  const column = makePart("column");
  const colMat = concrete(0x7a776f);
  addMesh(column, new THREE.BoxGeometry(S, Y_LO, S).translate(0, Y_LO / 2, 0), colMat, { edges: false });
  const colLines = segs([
    V(HS, HS, FLOOR, Y_LO), V(HS, -HS, FLOOR, Y_LO), V(-HS, HS, FLOOR, Y_LO), V(-HS, -HS, FLOOR, Y_LO),
    ...rim(-HS, HS, -HS, HS, FLOOR + 0.05),
  ]);
  const rimLo = segs(rim(-HS, HS, -HS, HS, Y_LO), { opacity: 0.8 });
  column.add(colLines, rimLo);
  // the ground slab (bench only): a stub of it, darker than the column — the column is what reads
  const slabMat = concrete(0x5d5a55);
  const lowSlab = addMesh(column, rbox(2 * STUB, SLAB, 2 * STUB, 0.8).translate(0, FLOOR - SLAB / 2, 0), slabMat, { edgeOpacity: 0.5 });

  const slice = makePart("slice");
  const sliceMat = concrete(0x7a776f);
  addMesh(slice, halfGeo(1), sliceMat, { edges: false });
  const mouthR = [];
  for (const y of YS) arc(mouthR, 0, y, ZF + 0.02, R, 0, Math.PI);
  const sliceLines = segs([V(HS, HS, Y_LO, Y_HI), V(HS, -HS, Y_LO, Y_HI), ...mouthR]);
  const secList = [V(0, -HS, Y_LO, Y_HI), [0, Y_LO, -HS, 0, Y_LO, HS], [0, Y_HI, -HS, 0, Y_HI, HS]];
  const breaks = [Y_LO, YS[0] - R, YS[0] + R, YS[1] - R, YS[1] + R, YS[2] - R, YS[2] + R, Y_HI];
  for (let i = 0; i < breaks.length; i += 2) secList.push(V(0, HS, breaks[i], breaks[i + 1]));
  const secLines = segs(secList, { opacity: 0.8 });
  const grooveList = [];
  for (const y of YS) {
    grooveList.push([0, y + R, ZB, 0, y + R, ZF], [0, y - R, ZB, 0, y - R, ZF]);
    arc(grooveList, 0, y, ZB + 0.03, R, 0, Math.PI);
  }
  const grooveLines = segs(grooveList, { opacity: 0.85 });
  slice.add(sliceLines, secLines, grooveLines);

  // the half toward the camera: solid, then glass, then nothing
  const cap = makePart("cap");
  const capGeo = halfGeo(-1);
  const capMat = concrete(0x7a776f);
  addMesh(cap, capGeo, capMat, { edges: false });
  const capGlassMat = glass(BRAND.ink, { base: 0, rim: 0.32, edge: 0.45, through: 0.2 });
  const capGlass = new THREE.Mesh(capGeo, capGlassMat);
  asShell(capGlass, 20);
  cap.add(capGlass);
  const mouthL = [];
  for (const y of YS) arc(mouthL, 0, y, ZF + 0.02, R, Math.PI, 2 * Math.PI);
  const capOuter = segs([V(-HS, HS, Y_LO, Y_HI), V(-HS, -HS, Y_LO, Y_HI), ...mouthL]);
  const capInner = segs([V(0, HS, Y_LO, Y_HI), V(0, -HS, Y_LO, Y_HI), ...rim(-HS, 0, -HS, HS, Y_LO), ...rim(-HS, 0, -HS, HS, Y_HI)], { opacity: 0.5 });
  cap.add(capOuter, capInner);
  // the cap's half of each bore (dark, like the slice's)
  const linerMat = (() => {
    const m = solid(0x2a2926, { rough: 0.95, double: true });
    m.polygonOffsetFactor = -2;
    m.polygonOffsetUnits = -4;
    m.userData.finish = false;
    return m;
  })();
  const capLiner = linerMat.clone();
  capLiner.userData = { ...linerMat.userData };
  for (const y of YS) {
    addMesh(cap, new THREE.CylinderGeometry(R, R, ZF - ZB, 20, 1, true, Math.PI, Math.PI).rotateX(Math.PI / 2).translate(0, y, (ZF + ZB) / 2), capLiner, { edges: false });
  }

  const top = makePart("top");
  const topMat = concrete(0x7a776f);
  addMesh(top, new THREE.BoxGeometry(S, H - Y_HI, S).translate(0, (Y_HI + H) / 2, 0), topMat, { edges: false });
  const topLines = segs([V(HS, HS, Y_HI, H), V(HS, -HS, Y_HI, H), V(-HS, HS, Y_HI, H), V(-HS, -HS, Y_HI, H), ...rim(-HS, HS, -HS, HS, H - 0.05)]);
  const rimHi = segs(rim(-HS, HS, -HS, HS, Y_HI), { opacity: 0.8 });
  top.add(topLines, rimHi);
  // the upper slab and its beams (bench only): the façade beam along x, flush with the drilled face; one beam inward
  const stubs = new THREE.Group();
  top.add(stubs);
  const upMat = concrete(0x5d5a55);
  const addTo = (grp, geo, mat, o) => {
    const m = addMesh(top, geo, mat, o);
    grp.add(m);
    return m;
  };
  addTo(stubs, rbox(2 * STUB, SLAB, STUB + 70, 0.8).translate(0, H + SLAB / 2, -(STUB - 70) / 2), upMat, { edgeOpacity: 0.5 });
  addTo(stubs, rbox(STUB - HS, 40, 30, 0.6).translate((STUB + HS) / 2, H - 20, 15), upMat, { edgeOpacity: 0.45 });
  addTo(stubs, rbox(STUB - HS, 40, 30, 0.6).translate(-(STUB + HS) / 2, H - 20, 15), upMat, { edgeOpacity: 0.45 });
  addTo(stubs, rbox(30, 40, STUB - HS, 0.6).translate(0, H - 20, -(STUB + HS) / 2), upMat, { edgeOpacity: 0.45 });

  /* ── the holes: the bores' dark walls and bottoms (the slice's half) ── */
  const holes = makePart("holes");
  const holeMat = linerMat;
  for (const y of YS) {
    addMesh(holes, new THREE.CylinderGeometry(R, R, ZF - ZB, 20, 1, true, 0, Math.PI).rotateX(Math.PI / 2).translate(0, y, (ZF + ZB) / 2), holeMat, { edges: false });
    addMesh(holes, new THREE.CircleGeometry(R, 20, -Math.PI / 2, Math.PI).translate(0, y, ZB + 0.06), holeMat, { edges: false });
  }

  /* ── the charges, the stemming, the detonators ── */
  const charges = makePart("charges");
  const chargeMat = solid(0xe8e1d0, { rough: 0.78, metal: 0 });
  const bandMat = glow(BRAND.signal, 1.25);
  const hc = CHARGE.len / 2;
  const cartridge = lathe([[0, -hc], [CHARGE.r - 0.55, -hc], [CHARGE.r, -hc + 0.8], [CHARGE.r, hc - 0.8], [CHARGE.r - 0.55, hc], [0, hc]], 40, { bevel: 0.2 }).rotateX(Math.PI / 2);
  const band = cyl(CHARGE.r + 0.05, 3.4, 0.05, 40).rotateX(Math.PI / 2);
  for (const y of YS) {
    addMesh(charges, cartridge.clone().translate(0, y, (CH0 + CH1) / 2), chargeMat, { edgeOpacity: 0.55 });
    addMesh(charges, band.clone().translate(0, y, (CH0 + CH1) / 2), bandMat, { edges: false });
  }
  const stems = makePart("stems");
  const stemMat = concrete(0x57534c, { cutAll: 1, cutTone: 0x67625a });
  for (const y of YS) addMesh(stems, cyl(STR, ST1 - ST0, 0.3, 28).rotateX(Math.PI / 2).translate(0, y, (ST0 + ST1) / 2), stemMat, { edgeOpacity: 0.4 });

  const dets = makePart("dets");
  const shellMat = solid(0xc9c6bf, { rough: 0.32, metal: 0.45 });
  const plugMat = solid(0x2b2c2e, { rough: 0.6 });
  const hd = DETONATOR.len / 2;
  const dr = DETONATOR.r;
  const shell = lathe([[0, -hd], [dr - 0.1, -hd], [dr, -hd + 0.3], [dr, hd - 1.6], [dr - 0.1, hd - 1.35], [dr - 0.1, hd - 0.95], [dr, hd - 0.7], [dr, hd], [0, hd]], 32, { bevel: 0.05 }).rotateX(Math.PI / 2);
  const plug = cyl(dr - 0.12, 1.1, 0.12, 20).rotateX(Math.PI / 2);
  const RING_SEG = 64;
  const RING_RAD = 6;
  const ringLitGeo = new THREE.TubeGeometry(new Ring(dr + 0.6), RING_SEG, 0.3, RING_RAD, false);
  const ringTrackGeo = new THREE.TubeGeometry(new Ring(dr + 0.6), RING_SEG, 0.17, RING_RAD, true);
  const ringMat = glow(BRAND.veille, 2.1);
  const trackMat = glow(BRAND.ink, 0.5, { opacity: 0.55 });
  const rings = [];
  const tracks = [];
  const DZ = (DT0 + DT1) / 2;
  for (const y of YS) {
    addMesh(dets, shell.clone().translate(0, y, DZ), shellMat, { edgeOpacity: 0.5 });
    addMesh(dets, plug.clone().translate(0, y, DZ + hd + 0.5), plugMat, { edgeOpacity: 0.5 });
    const ring = addMesh(dets, ringLitGeo.clone(), ringMat, { edges: false, pos: [0, y, DZ + 1.8] });
    ring.geometry.setDrawRange(0, 0);
    rings.push(ring);
    tracks.push(addMesh(dets, ringTrackGeo, trackMat, { edges: false, pos: [0, y, DZ + 1.8] }));
  }

  /* ── the bus: a connector block on the column, where the line splits into the leg wires ── */
  const bus = makePart("bus");
  const [BX, BY, BZ] = BUS.at;
  addMesh(bus, rbox(10, 18, 6, 0.7), solid(0x303337, { rough: 0.55, metal: 0.15 }), { pos: [BX, BY, BZ] });
  const screwMat = solid(0xc4c0b6, { rough: 0.35, metal: 0.45 });
  for (let i = 0; i < 3; i++) addMesh(bus, cyl(0.9, 0.7, 0.12, 18).rotateX(Math.PI / 2), screwMat, { pos: [BX + 1.6, BY - 5 + 5 * i, BZ + 3.3], edgeOpacity: 0.5 });
  addMesh(bus, cyl(1.3, 1.4, 0.15, 18), solid(0x1f2124, { rough: 0.7 }), { pos: [BX, BY - 9.6, BZ], edgeOpacity: 0.5 });

  /* ── the leg wires: bus → mouth → along the stemming → the detonator's tail; apart, they lift over the charge ── */
  const wires = makePart("wires");
  const wireTubes = [];
  YS.forEach((y, i) => {
    const ey = BY - 5 + 5 * i;
    const e = [BX - 5, ey, BZ];
    const a = [
      e, [BX - 9, ey + (y - ey) * 0.08, BZ + 0.3], [12, y + (ey - y) * 0.72, 32.4], [3.5, y + (ey - y) * 0.16 + 1.5, 32.2],
      [-1.4, y + 1.7, 31.2], [-1.5, y + 1.75, 28.6], [-1.5, y + 1.75, 19], [-1.5, y + 1.75, 11.6], [-0.6, y + 0.7, 10.3], [0, y, DT1 + 0.6],
    ];
    const zt = DT1 + 0.6 + PULL.det;
    const b = [e, [BX - 9, ey + 2, BZ + 4], [12, y + (ey - y) * 0.5 + 7, 52], [6, y + 11, 76], [2, y + 10.5, zt - 14], [0.6, y + 6.5, zt + 3], [0.1, y + 2.2, zt + 1.4], [0, y, zt]];
    const t = morphTube(a, b, 0.28, 110, runMat(0xbdb8ad), 6);
    t.mesh.renderOrder = 1;
    wires.add(t.mesh);
    wires.userData.part.mats.add(t.mat);
    t.head = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 10), softGlow(2.0));
    t.head.renderOrder = 30;
    root.add(t.head);
    wireTubes.push(t);
  });

  /* ── the firing line on the floor: exploder → the column's foot → up its face → the bus ── */
  const line = makePart("line");
  const [OX, , OZ] = BOX.at;
  const T = [OX + 13, 6 + FLOOR, OZ + 14];
  const tail = [[-15, FL, 56], [11, FL, 40], [16.6, FL, 33.4], [17.1, 5, 31.1], [17.3, 60, 31.0], [18, 118, 31.0], [21, 135.5, 31.4], [BX, BY - 10.4, BZ]];
  const lineA = [T, [T[0] + 0.4, 4, T[2] + 3], [T[0] + 2.5, FL, T[2] + 6], [-110, FL, 118], [-62, FL, 84], ...tail];
  const TB = [T[0] + BOXMOVE[0], T[1] + BOXMOVE[1], T[2] + BOXMOVE[2]];
  const lineB = [TB, [TB[0] + 0.5, TB[1] - 5, TB[2] + 3], [TB[0] + 1.5, TB[1] - 22, TB[2] + 5], [TB[0] + 2.5, FL, TB[2] + 5], [4, FL, 104], [12, FL, 58], ...tail.slice(2)];
  const cable = morphTube(lineA, lineB, 1.1, 260, runMat(0x9a968f), 8);
  line.add(cable.mesh);
  line.userData.part.mats.add(cable.mat);
  cable.head = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 10), softGlow(2.0));
  cable.head.renderOrder = 30;
  root.add(cable.head);
  // in the site: a short lead from site.js's cable end (plan.js CABLE, last point) up the column to the bus
  const leadPts = [[-30, 1.2, 90], [-12, 1.2, 62], ...tail.slice(1)];
  const lead = morphTube(leadPts, leadPts, 1.1, 120, runMat(0x9a968f), 8);
  line.add(lead.mesh);
  line.userData.part.mats.add(lead.mat);

  /* ── the load: the floors above (a ghost of glass, out of frame) and the weight arrows ── */
  const load = makePart("load");
  const ghostMat = glass(BRAND.ink, { base: 0, rim: 0.06, edge: 0.05, through: 0.1 });
  const ghostLines = [];
  const ghost = [];
  const ghostBox = (w, h, d, x, y, z) => {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z);
    const m = new THREE.Mesh(g, ghostMat);
    const e = edgesOf(g, { opacity: 0.32, width: 1.8 });
    m.add(e);
    ghostLines.push(e);
    load.add(m);
    ghost.push(m);
  };
  ghostBox(980, SLAB, 760, 0, H + SLAB / 2, -200);
  for (let k = 1; k <= 4; k++) {
    for (const x of [-490, 0, 490]) ghostBox(S, H, S, x, k * (H + SLAB) + H / 2, 0);
    ghostBox(980, SLAB, 760, 0, k * (H + SLAB) + H + SLAB / 2, -200);
  }
  asShell(ghost, 22);
  const arrows = new THREE.Group();
  const arrowMats = [];
  const headGeo = new THREE.ConeGeometry(9, 24, 24).rotateX(Math.PI);
  for (const x of [-150, 0, 150]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 230, 12), glow(BRAND.ink, 0.95, { opacity: 0 }));
    shaft.position.set(x, H + SLAB + DROP + 24 + 115, 30);
    const tip = new THREE.Mesh(headGeo, glow(BRAND.ink, 1.05, { opacity: 0 }));
    tip.position.set(x, H + SLAB + DROP + 12, 30);
    arrows.add(shaft, tip);
    arrowMats.push(shaft.material, tip.material);
  }
  load.add(arrows);
  top.add(load);

  /* ── what the charges leave: the bent rebars, the fragments ── */
  const rebars = makePart("rebars");
  const steel = solid(0x7a746b, { rough: 0.45, metal: 0.4 });
  const barGeo = new THREE.CylinderGeometry(1.5, 1.5, 1, 10);
  const BARS = [[24, 24], [-24, 24], [24, -24], [-24, -24], [24, 0], [-24, 0]].map(([x, z]) => {
    const l = Math.hypot(x, z);
    const lo = addMesh(rebars, barGeo, steel, { edges: false });
    const hi = addMesh(rebars, barGeo, steel, { edges: false });
    return { x, z, ox: x / l, oz: z / l, lo, hi, kink: 0.7 + 0.6 * rand() };
  });
  rebars.visible = false;

  const frags = makePart("frags");
  const fragGeo = new THREE.IcosahedronGeometry(1, 0);
  const fragOuter = concrete(0x7a776f);
  const fragCut = concrete(0x7a776f, { cutAll: 1 });
  const G = 980;
  const FR = [];
  for (let i = 0; i < 46; i++) {
    const big = 4 + 7 * rand();
    const sx = big * (0.7 + 0.5 * rand());
    const sy = big * (0.6 + 0.5 * rand());
    const sz = big * (0.7 + 0.5 * rand());
    const m = addMesh(frags, fragGeo, i % 2 ? fragCut : fragOuter, { edgeOpacity: 0.45 });
    m.scale.set(sx, sy, sz);
    const p0 = [-26 + 52 * rand(), Y_LO + 8 + (GAP - 16) * rand(), -26 + 52 * rand()];
    const phi = (rand() - 0.5) * 2 * (0.35 + 1.5 * rand()); // most go out the drilled face (+z)
    const sp = 90 + 170 * rand();
    const v = [Math.sin(phi) * sp, -30 + 170 * rand(), Math.cos(phi) * sp];
    const rest = FLOOR + 0.75 * sy;
    const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * G * Math.max(0, p0[1] - rest))) / G;
    const axis = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    FR.push({ m, p0, v, rest, tl, axis, spin: 5 + 9 * rand() });
  }
  frags.visible = false;

  /* ── the fire: a white core at each mouth, a halo around it ── */
  const flashes = YS.map((y) => {
    const core = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 14), softGlow(2.4));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(17, 24, 14), softGlow(1.5, false));
    core.position.set(0, y, ZF + 5);
    halo.position.set(0, y, ZF + 6);
    core.renderOrder = 31;
    halo.renderOrder = 30;
    core.visible = halo.visible = false;
    root.add(core, halo);
    return { core, halo };
  });

  /* ── the exploder (exploseur séquentiel): rugged case, key, firing button under its cover, screen, two terminals ── */
  const exploder = makePart("exploder");
  const [bw, , bd] = BOX.size;
  const caseMat = solid(0x2c2f33, { rough: 0.6, metal: 0.15 });
  const deckMat = solid(0x3c4045, { rough: 0.5, metal: 0.15 });
  const bumpMat = solid(0x1b1d20, { rough: 0.8 });
  const brightMat = solid(0xcfcabd, { rough: 0.32, metal: 0.4 });
  addMesh(exploder, rbox(bw, 12, bd, 1.6), caseMat, { pos: [0, 6, 0] });
  addMesh(exploder, rbox(bw - 3, 1.2, bd - 3, 0.4), deckMat, { pos: [0, 12.6, 0], edgeOpacity: 0.6 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) addMesh(exploder, rbox(4.2, 12.8, 4.2, 1.1), bumpMat, { pos: [sx * (bw / 2 - 1.6), 6.4, sz * (bd / 2 - 1.6)], edgeOpacity: 0.5 });
    addMesh(exploder, rbox(1.4, 3.2, 12, 0.6), bumpMat, { pos: [sx * (bw / 2 + 0.5), 8.4, 0], edgeOpacity: 0.5 });
  }
  // the screen (back left): no digit, a bar that fills with the sequence
  addMesh(exploder, rbox(14, 0.9, 7, 0.35), solid(0x14171a, { rough: 0.4 }), { pos: [-6, 13.6, -6], edgeOpacity: 0.6 });
  addMesh(exploder, new THREE.PlaneGeometry(12.2, 5.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x050607 }), { pos: [-6, 14.08, -6], edges: false });
  const barTrack = addMesh(exploder, new THREE.PlaneGeometry(10.6, 1.5).rotateX(-Math.PI / 2), glow(BRAND.ink, 0.35, { opacity: 0.5 }), { pos: [-6, 14.1, -6], edges: false });
  const barFill = addMesh(exploder, new THREE.PlaneGeometry(1, 1.5).rotateX(-Math.PI / 2), glow(BRAND.veille, 1.6), { pos: [-6, 14.12, -6], edges: false });
  void barTrack;
  const led = addMesh(exploder, cyl(0.7, 0.5, 0.1, 16), glow(BRAND.veille, 0.6), { pos: [5, 13.45, -7.5], edges: false });
  // the key (front left)
  addMesh(exploder, cyl(2.3, 0.7, 0.15, 28), brightMat, { pos: [-9, 13.5, 5.5], edgeOpacity: 0.5 });
  addMesh(exploder, cyl(1.3, 0.5, 0.1, 20), solid(0x6a6762, { rough: 0.4, metal: 0.4 }), { pos: [-9, 14.0, 5.5], edgeOpacity: 0.5 });
  const key = new THREE.Group();
  key.position.set(-9, 14.2, 5.5);
  exploder.add(key);
  const keyMat = solid(0xd9d4c8, { rough: 0.3, metal: 0.4 });
  const keyBlade = addMesh(exploder, rbox(0.35, 2.0, 1.0, 0.1), keyMat, { pos: [0, 1.0, 0], edgeOpacity: 0.6 });
  const keyBow = addMesh(exploder, rbox(0.45, 2.6, 3.4, 0.4), keyMat, { pos: [0, 3.2, 0], edgeOpacity: 0.6 });
  key.add(keyBlade, keyBow);
  // the firing button (front right) under its hinged cover
  addMesh(exploder, cyl(3.1, 1.0, 0.2, 32), bumpMat, { pos: [8, 13.7, 4.5], edgeOpacity: 0.5 });
  addMesh(exploder, cyl(2.0, 1.0, 0.25, 32), glow(BRAND.signal, 1.3), { pos: [8, 14.6, 4.5] });
  const hinge = new THREE.Group();
  hinge.position.set(8, 14.2, 0.6);
  exploder.add(hinge);
  const coverGeo = rbox(7.6, 3.0, 7.8, 0.7).translate(0, 1.5, 3.9);
  const coverGlass = new THREE.Mesh(coverGeo, glass(BRAND.ink, { base: 0.02, rim: 0.5, edge: 0.6, spec: 0.5 }));
  asShell(coverGlass, 24);
  const coverEdges = edgesOf(coverGeo, { opacity: 0.75, width: 1.8 });
  hinge.add(coverGlass, coverEdges);
  exploder.userData.part.mats.add(coverEdges.material);
  // the two terminals, on the face toward the camera, right — where the line leaves
  for (const x of [11.2, 14.8]) {
    addMesh(exploder, cyl(1.2, 1.0, 0.15, 18).rotateX(Math.PI / 2), bumpMat, { pos: [x, 6, bd / 2 + 0.4], edgeOpacity: 0.5 });
    addMesh(exploder, cyl(0.85, 1.6, 0.15, 18).rotateX(Math.PI / 2), brightMat, { pos: [x, 6, bd / 2 + 1.5], edgeOpacity: 0.5 });
  }
  box.add(exploder);

  root.add(column, slice, cap, top, holes, charges, stems, dets, bus, wires, line, rebars, frags);

  /* ── the parts the voice names: their solids (a faint glow) and their edges (veille) ── */
  const litGroup = (...partsOrLines) => {
    const solids = [];
    const lines = [];
    for (const o of partsOrLines) {
      const mats = o.userData?.part ? [...o.userData.part.mats] : [o.material];
      for (const m of mats) {
        if (m.isLineMaterial) {
          m.userData.c0 = m.color.clone();
          lines.push(m);
        } else if (m.emissive) solids.push(m);
      }
    }
    return { solids, lines, k: -1 };
  };
  const LIT = {
    column: litGroup(column, slice, cap, top, colLines, rimLo, sliceLines, secLines, capOuter, capInner, topLines, rimHi),
    hole: litGroup(holes, grooveLines),
    charge: litGroup(charges),
    det: litGroup(dets),
    box: litGroup(exploder),
  };
  LIT.column.solids = LIT.column.solids.filter((m) => m !== slabMat && m !== upMat); // the slabs are not the column
  // the column's hand-drawn lines are not in a part's materials (they are added with .add): register them
  for (const o of [colLines, rimLo]) column.userData.part.mats.add(o.material);
  for (const o of [sliceLines, secLines, grooveLines]) slice.userData.part.mats.add(o.material);
  for (const o of [capOuter, capInner]) cap.userData.part.mats.add(o.material);
  for (const o of [topLines, rimHi]) top.userData.part.mats.add(o.material);
  const setLit = (g, k) => {
    if (g.k === k) return;
    g.k = k;
    for (let i = 0; i < g.solids.length; i++) g.solids[i].emissive.copy(VEILLE).multiplyScalar(0.11 * k);
    for (let i = 0; i < g.lines.length; i++) g.lines[i].color.copy(g.lines[i].userData.c0).lerp(VEILLE, k);
  };

  const parts = { column, top, slice, holes, charges, dets, wires, bus, line, exploder, load, cap, stems, rebars, frags };
  const A = {
    box: anchor(exploder, 0, 17, 0),
    line: anchor(line, -62, FL, 84),
    bus: anchor(bus, BX, BY, BZ + 3),
    hole: anchor(holes, 0, YS[1], ZF),
    charge: anchor(charges, 0, YS[1], (CH0 + CH1) / 2),
    det: anchor(dets, 0, YS[1], DT1),
    column: anchor(column, -HS, 40, HS),
    slice: anchor(slice, 0, (Y_LO + Y_HI) / 2, ZF),
    top: anchor(top, STUB * 0.6, H + SLAB, 70),
    load: anchor(load, 0, H + 900, 0),
    stem: anchor(stems, 0, YS[1], (ST0 + ST1) / 2),
    ring: anchor(dets, 0, YS[1] + DETONATOR.r + 0.6, DZ + 1.8),
    wire: anchor(wires, 8, YS[1] + 1, 32.4),
    section: anchor(slice, 0, YS[1] + 30, ZB),
    rebar: anchor(rebars, -24, (Y_LO + Y_HI) / 2, 24),
  };

  const bandCol = new THREE.Color();
  const runGlow = (t, head, len, lit) => {
    const u = t.mat.userData.run;
    u.uHead.value = head;
    u.uLen.value = len;
    u.uLit.value = lit;
  };

  return {
    root, box, parts, A,
    update(p, time, px) {
      const bench = (p.bench ?? 1) > 0.5;
      const k = clamp01(p.explode ?? 0);
      const shear = clamp01(p.shear ?? 0);
      const sag = clamp01(p.sag ?? 0);
      const mood = clamp01(p.mood ?? 0);
      const L = clamp01(p.load ?? 0);
      const run = clamp01(p.run ?? 0);
      const gone = shear >= 0.25;

      lowSlab.visible = bench;
      stubs.visible = bench;

      /* the opening */
      const kCap = win(k, 0, 0.22);
      const kGlass = win(k, 0.04, 0.2);
      const kGone = win(k, 0.24, 0.36);
      cap.position.x = -CAP_SLIDE * kCap;
      fade(capMat, 1 - kGlass);
      fade(capLiner, 1 - kGlass);
      capGlassMat.uniforms.uAmount.value = 0.9 * kGlass * (1 - kGone);
      lineOpacity(capOuter, 1 - 0.55 * kGlass - 0.45 * kGone);
      lineOpacity(capInner, kGlass * (1 - kGone));
      cap.visible = !gone && kGone < 0.999;
      lineOpacity(secLines, kCap);
      lineOpacity(grooveLines, kCap);
      lineOpacity(rimLo, Math.max(kCap, gone ? 1 : 0));
      lineOpacity(rimHi, Math.max(kCap, gone ? 1 : 0));

      const eStem = win(k, 0.42, 0.6);
      stems.position.z = PULL.stem * eStem;
      fade(stemMat, 1 - win(k, 0.5, 0.6));
      const eC = win(k, 0.48, 0.82);
      charges.position.z = PULL.charge * eC;
      const eD = win(k, 0.6, 0.94);
      const dz = PULL.charge * eC + (PULL.det - PULL.charge) * eD;
      dets.position.z = dz;
      const wW = dz / PULL.det;
      for (let i = 0; i < wireTubes.length; i++) wireTubes[i].mesh.morphTargetInfluences[0] = wW;
      const eB = win(k, 0.36, 0.8);
      const eUp = win(k, 0.36, 0.6); // it rises first, then comes across
      const eX = win(k, 0.5, 0.8);
      exploder.position.set(BOXMOVE[0] * eX, (bench ? FLOOR : 0) + BOXMOVE[1] * eUp, BOXMOVE[2] * eX);
      cable.mesh.morphTargetInfluences[0] = eB;

      /* the firing: the cores, the slice in fragments, the rebars */
      slice.visible = !gone;
      holes.visible = !gone;
      const live = shear < 0.07;
      charges.visible = live;
      dets.visible = live;
      stems.visible = live && eStem < 0.999;
      wires.visible = shear < 0.1;
      bus.visible = shear < 0.1;
      line.visible = shear < 0.1;
      cable.mesh.visible = bench;
      lead.mesh.visible = !bench;
      TC.copy(VEILLE).lerp(SIGNAL, mood);
      for (let i = 0; i < flashes.length; i++) {
        const f = shear > 0.002 ? bump(shear, 0.08 + 0.025 * i, 0.09) : 0;
        const fl = flashes[i];
        fl.core.visible = fl.halo.visible = f > 0.002;
        if (f > 0.002) {
          fl.core.material.uniforms.uColor.value.copy(WHITE).multiplyScalar(3.0 * f);
          fl.halo.material.uniforms.uColor.value.copy(TC).multiplyScalar(0.7 * f * f);
          fl.core.scale.setScalar(0.8 + 0.7 * f);
          fl.halo.scale.setScalar(0.6 + 0.6 * f);
        }
      }
      frags.visible = gone;
      rebars.visible = gone;
      if (gone) {
        const tau = 1.2 * clamp01((shear - 0.25) / 0.75);
        for (let i = 0; i < FR.length; i++) {
          const fr = FR[i];
          const t = Math.min(tau, fr.tl);
          const slide = tau > fr.tl ? (1 - Math.exp(-(tau - fr.tl) * 5)) * 0.05 : 0;
          fr.m.position.set(
            fr.p0[0] + fr.v[0] * (t + slide),
            Math.max(fr.rest, fr.p0[1] + fr.v[1] * t - 0.5 * G * t * t),
            fr.p0[2] + fr.v[2] * (t + slide),
          );
          fr.m.quaternion.setFromAxisAngle(fr.axis, fr.spin * t);
        }
        const yTop = Y_HI - GAP * sag;
        const half = (yTop - Y_LO) / 2;
        for (let i = 0; i < BARS.length; i++) {
          const b = BARS[i];
          const bow = b.kink * (6 + 7 * smooth((shear - 0.25) / 0.3)) + 20 * sag;
          const mx = b.x + b.ox * bow;
          const mz = b.z + b.oz * bow;
          const my = Y_LO + half;
          placeBar(b.lo, b.x, Y_LO - 4, b.z, mx, my, mz);
          placeBar(b.hi, mx, my, mz, b.x, yTop + 4, b.z);
        }
      }
      top.position.y = -GAP * sag;

      /* the load */
      for (let i = 0; i < ghost.length; i++) ghost[i].visible = L > 0.003;
      ghostMat.uniforms.uAmount.value = 0.85 * L;
      for (let i = 0; i < ghostLines.length; i++) lineOpacity(ghostLines[i], L);
      for (let i = 0; i < arrowMats.length; i++) arrowMats[i].opacity = L;
      arrows.visible = L > 0.003;
      arrows.position.y = -DROP * 0.5 * (0.5 + 0.5 * Math.sin(time * 2.4));

      /* the delays: each ring draws its turn */
      const dl = clamp01(p.delays ?? 0);
      for (let i = 0; i < rings.length; i++) {
        const n = Math.round(RING_SEG * ((i + 1) / rings.length) * dl);
        rings[i].geometry.setDrawRange(0, n * RING_RAD * 6);
        rings[i].visible = n > 0;
        tracks[i].visible = dl > 0.003;
      }

      /* the run: the line (0 → .8), then the three leg wires (.8 → 1) */
      const litL = clamp01(p.litLine ?? 0);
      const r1 = clamp01(run / 0.8);
      const lenC = cable.lenA + (cable.lenB - cable.lenA) * eB;
      runGlow(cable, run > 0 ? r1 * lenC : -1e4, lenC, litL);
      cable.head.visible = bench && run > 0 && r1 < 1 && line.visible;
      if (cable.head.visible) {
        along(cable, r1, eB, cable.head.position);
        cable.head.material.uniforms.uColor.value.copy(VEILLE).multiplyScalar(1.6);
      }
      runGlow(lead, -1e4, lead.lenA, litL);
      const r2 = clamp01((run - 0.8) / 0.2);
      for (let i = 0; i < wireTubes.length; i++) {
        const t = wireTubes[i];
        const len = t.lenA + (t.lenB - t.lenA) * wW;
        runGlow(t, run > 0.8 ? r2 * len : -1e4, len, litL);
        t.head.visible = run > 0.8 && r2 < 1 && wires.visible;
        if (t.head.visible) {
          along(t, r2, wW, t.head.position);
          t.head.material.uniforms.uColor.value.copy(VEILLE).multiplyScalar(1.4);
        }
      }

      /* the exploder: armed with the sequence — the key turned, the cover up, the bar filling */
      const armed = smooth(run * 25);
      key.rotation.y = (Math.PI / 2) * armed;
      hinge.rotation.x = -1.85 * armed;
      const fill = run;
      barFill.visible = fill > 0.005;
      barFill.scale.x = 10.6 * fill;
      barFill.position.x = -6 - 5.3 + 5.3 * fill;
      const litB = clamp01(p.litBox ?? 0);
      led.material.color.copy(VEILLE).multiplyScalar(0.5 + 1.5 * Math.max(litB, armed));

      /* the charges' bands: the threat (signal) or the system (veille), held frank */
      bandCol.copy(VEILLE).lerp(SIGNAL, mood);
      bandMat.color.copy(bandCol).multiplyScalar(1.25);

      setLit(LIT.column, clamp01(p.litColumn ?? 0));
      setLit(LIT.hole, clamp01(p.litHole ?? 0));
      setLit(LIT.charge, clamp01(p.litCharge ?? 0));
      setLit(LIT.det, clamp01(p.litDet ?? 0));
      setLit(LIT.box, litB);
      void px;
    },
  };
}

/** A straight bar between two points (a unit cylinder along y, scaled). */
function placeBar(mesh, x0, y0, z0, x1, y1, z1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const l = Math.max(0.01, Math.hypot(dx, dy, dz));
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.scale.set(1, l, 1);
  mesh.quaternion.setFromUnitVectors(UP, TV.set(dx / l, dy / l, dz / l));
}
