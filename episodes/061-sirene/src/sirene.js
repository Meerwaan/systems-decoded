// DOSSIER 061 — Sirène : THE SYSTEM, solid. Centimetres, y up, its own frame: the origin is the MAST'S FOOT on the
// roof (plan.js MAST … CABINET). An electromechanical siren of the national network, VERTICAL axis — not « the » siren
// of Rouen, no maker, no plate. Journal: docs/journal/061-sirene.md.
//
//   buildSiren() → {
//     root,                    what the world re-parents: on the roof (town) or on the bench (lowered by the mast)
//     parts,                   by name, each with ITS OWN materials: mast, cabinet, motor, housing, rotor, stator, horns, cap
//     A: { head, crown, cap, motor, rotor, stator, pair, cabinet, contactor, watch, antenna, horn },  anchors (Object3D)
//     update(p, time, px)      every frame, sixteen times: plain numbers, no allocation
//   }
//   p = { bench, spin, turns, waves, range, steady, puffs, pair, explode, order, power, watch,
//         litCab, litMotor, litRotor, litStator, day }   (each one: world.js · FIRST)
//
// THE HEAD (local to the mast's top, from the bottom up): the finned three-phase motor and its terminal box (the cable
// goes in there) · the turbine's drum, a grille under it (the air goes in) · the ROTOR, a disc with eight real holes
// (the hero: the lightest grey) · the STATOR, a fixed disc with the same eight holes, bolted on the drum · a crown of
// eight horns, one on each stator hole (a throat, an elbow, a bell that flares out and a little down, a rolled lip) ·
// the conical rain cap on its post. The rotor's frame: hole k at angle k·45° (angle = atan2(−z, x), what rotation.y adds).
//
// WHAT THE NUMBERS DO
//   spin     ≤ 0.25 the holed disc (its angle: `turns` only) · above, a disc whose holes are smeared over an arc that
//            grows with spin (a uniform ghost ring at 0.75+), turning slowly on top · the motor and horns shiver
//   turns    the rotor's angle in turns (0: the eight holes face the eight) — one crossing every 1/8
//   puffs    one ring of air jumps from every stator hole at each crossing (read on `turns`), the open holes glow;
//            with spin they become a steady stream ; `pair` lifts the stator a little so the rotor shows under it
//   waves / range / steady   the pressure fronts: screen-space rings leaving the horn mouths, brighter toward the
//            eight horns; range 0 around the head → 1 across the whole town; steady 0 the rise-and-fall (groups of
//            bright and dim fronts, the spacing breathing) · 1 one even tone
//   order    a veille head of light from the prefecture, in a high arc, down into the antenna (bench: from the top)
//   power    0.1 the contactor's poles shut (a flash), then a head of light climbs the cable to the motor; 1 the motor
//            glows faintly veille and the cable stays lit, dimly
//   explode  (bench) cap up, the crown opens outward, the stator rises a hair over the rotor, the drum to a ghost,
//            the motor stays down; the cabinet's door opens
//   pair     everything but the rotor and the stator turns to glass (outlines only)
import * as THREE from "three";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glass, asShell, lineMat, explode, cyl, box, lathe, plate, anchor, setPartOpacity, mergeGeometries, placed } from "@kit/build3d.js";
import { SIGNAL_, MAST, STATOR, PREFECTURE } from "./plan.js";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const frac = (x) => x - Math.floor(x);
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const settle = (u) => easeInOut(u) + Math.sin(Math.PI * u) ** 2 * 0.055 * (u > 0.5 ? 1 : 0.25);

const N = SIGNAL_.holes; // 8 holes, 8 horns
const PER = TAU / N;
const HOLE_AT = STATOR.holeAt; // 17
const HOLE_R = STATOR.holeR; // 4.5
// the side the camera usually stands on (az −30…−45): where the cable climbs, where the terminal box and labels sit
const CX = -0.6;
const CZ = 0.8;

/** The head, local to the mast's top (y 0 = the motor's foot). */
const G = {
  motor: { y0: 1.5, y1: 31.5, r: 14.5 },
  box: { r: 17.5, y: 14 }, //                     the terminal box, on the camera side
  drum: { y0: 34.6, y1: 48.5, r: 28.5, rin: 26.8 },
  rotor: { y: 44.6, t: 1.6, r: 25 }, //           the disc's underside
  stator: { y: 48.5, t: 2.2, r: 29.5 },
  throat: 53, //                                  where the elbow starts, over a stator hole
  elbow: 7, //                                    the elbow's radius; it turns 90° + the tilt
  tilt: 12, //                                    the bells point out and 12° down
  bell: { len: 40, r0: 4.6, r1: 13 },
  cap: { y: 65, h: 24, r: 41 },
};
const STATOR_TOP = G.stator.y + G.stator.t;
const ARC = (90 + G.tilt) * DEG;
const ELBOW_END = [HOLE_AT + G.elbow + G.elbow * Math.cos(Math.PI - ARC), G.throat + G.elbow * Math.sin(Math.PI - ARC)];
const BELL_DIR = [Math.cos(-G.tilt * DEG), Math.sin(-G.tilt * DEG)];
const MOUTH = [ELBOW_END[0] + BELL_DIR[0] * G.bell.len, ELBOW_END[1] + BELL_DIR[1] * G.bell.len]; // ≈ (64.6, 51.5)

/** The cabinet: its group's origin is its foot (centre). Town: at plan.js CABINET.at; bench: beside the head. */
const CAB = { w: 60, h: 100, d: 30, plinth: 5 };
const CAB_TOWN = [-110, 0, 40];
const CAB_BENCH = [-125, MAST.h, -52]; // between two horns (157.5°), clear of the opened crown
const ANTENNA_TIP = [20, 176, -6];

const COL = { dark: 0x464c53, mid: 0x646b73, light: 0x8a9199, horn: 0x9ba2a9, steel: 0x9aa1a8, hero: 0xbfc5cb, hole: 0x15191c };
const VEILLE = new THREE.Color(BRAND.veille);

/* ───────────────────────────── small makers ───────────────────────────── */

/** A disc r, thickness t (y 0 → t), with N real holes at HOLE_AT, and a hub hole. */
function holedDisc(r, t, hub) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, TAU, false);
  for (let k = 0; k < N; k++) {
    const h = new THREE.Path();
    h.absarc(Math.cos(k * PER) * HOLE_AT, Math.sin(k * PER) * HOLE_AT, HOLE_R, 0, TAU, true);
    s.holes.push(h);
  }
  if (hub) {
    const h = new THREE.Path();
    h.absarc(0, 0, hub, 0, TAU, true);
    s.holes.push(h);
  }
  return plate(s, t, { bevel: 0.25, curveSegments: 40 }).rotateX(-Math.PI / 2);
}

/** An annulus r0 → r1, thickness t (y 0 → t). */
function ring(r0, r1, t) {
  return lathe([[r0, 0], [r1, 0], [r1, t], [r0, t]], 96, { bevel: Math.min(0.3, t / 3) });
}

/** A glow that keeps its size in pixels (a light seen from far: a bright core, a soft tail). */
function glowPoints(positions, size, color = BRAND.veille) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: 0 }, uSize: { value: size } },
    vertexShader: /* glsl */ `
      uniform float uSize;
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float d2 = dot(q, q);
        if (d2 > 1.0) discard;
        float f = (0.55 * exp(-d2 * 6.0) + 0.9 * exp(-d2 * 70.0)) * (1.0 - d2);
        gl_FragColor = vec4(uColor * (uK * f), 1.0);
      }`,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  return pts;
}

/** The current in a cable: a sheath that lights from the start of the path to `uHead` (arc-length), a bright front. */
function currentMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: { uHead: { value: 0 }, uLit: { value: 0 }, uFront: { value: 0 }, uLen: { value: 100 }, uColor: { value: VEILLE.clone() } },
    vertexShader: /* glsl */ `
      varying float vS;
      void main() { vS = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uHead, uLit, uFront, uLen; uniform vec3 uColor; varying float vS;
      void main() {
        float behind = 1.0 - smoothstep(uHead - 0.004, uHead + 0.004, vS);
        float cm = max(uHead - vS, 0.0) * uLen; // centimetres behind the front
        float l = behind * (uLit + uFront * (0.25 + 1.6 * exp(-cm / 14.0)));
        gl_FragColor = vec4(uColor * l, 1.0);
      }`,
  });
}

/** A circle of radius 1 in the xz plane, as a fat screen-space line. */
function loopGeometry(n, lobes) {
  const pos = [];
  const col = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    pos.push(Math.cos(a), 0, -Math.sin(a));
    const b = lobes ? 0.42 + 0.58 * Math.cos((N / 2) * a) ** 2 : 1;
    col.push(b, b, b);
  }
  const g = new LineGeometry();
  g.setPositions(pos);
  if (lobes) g.setColors(col);
  return g;
}

/** A path drawn as a fat line that only shows a stretch behind a moving head (dash tricks: no new geometry). */
function trail(points, width, hdr) {
  const g = new LineGeometry();
  g.setPositions(points.flatMap((q) => [q.x, q.y, q.z]));
  const mat = lineMat(BRAND.veille, width, { dashed: true, additive: true, hdr, dashSize: 1, gapSize: 1e7 });
  const line = new Line2(g, mat);
  line.computeLineDistances();
  line.renderOrder = 5;
  line.frustumCulled = false;
  let total = 0;
  for (let i = 1; i < points.length; i++) total += points[i].distanceTo(points[i - 1]);
  return { line, mat, total };
}
/** Show `len` cm of the path behind the point at `s` cm from its start. */
function showTrail(t, s, len) {
  t.line.visible = len > 0.5;
  t.mat.dashSize = Math.max(len, 0.01);
  t.mat.gapSize = t.total * 4;
  t.mat.dashOffset = len - s;
}

/** The glass twin of a part (pair, explode): the same meshes, outlines only, in the same parent. */
function ghostOf(part) {
  const mat = glass(BRAND.ink, { base: 0, rim: 0.32, power: 2.6, edge: 0.55 });
  const pairs = [];
  const meshes = [];
  const walk = (src) => {
    const dst = src.isGroup || !src.isMesh ? new THREE.Group() : new THREE.Mesh(src.geometry, mat);
    dst.position.copy(src.position);
    dst.rotation.copy(src.rotation);
    dst.scale.copy(src.scale);
    if (dst.isMesh) meshes.push(dst);
    else pairs.push([src, dst]);
    for (const c of src.children) {
      if (c.isGroup || (c.isMesh && c.material?.isMeshStandardMaterial && c.visible)) dst.add(walk(c));
    }
    return dst;
  };
  const root = walk(part);
  asShell(meshes, 20);
  root.visible = false;
  return { root, mat, pairs };
}

/* ───────────────────────────── the siren ───────────────────────────── */

export function buildSiren() {
  const root = new THREE.Group();
  const head = new THREE.Group(); // everything above the mast
  head.position.y = MAST.h;
  root.add(head);
  const V = new THREE.Vector3();

  /* ── the mast: tube, base plate with gussets and bolts, top flange, collars; the cable that climbs it ── */
  const mast = makePart("mast");
  const mastMat = solid(COL.dark, { rough: 0.55, metal: 0.35 });
  const plateMat = solid(COL.mid, { rough: 0.6, metal: 0.3 });
  addMesh(mast, cyl(MAST.r, MAST.h - 5, 0.4, 32), mastMat, { pos: [0, 2 + (MAST.h - 5) / 2, 0] });
  addMesh(mast, box(40, 2, 40, 0.4), plateMat, { pos: [0, 1, 0] });
  {
    const bolts = [];
    const gussets = [];
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * (TAU / 4);
      bolts.push(placed(cyl(1.5, 1.6, 0.3, 6), { pos: [Math.cos(a) * 16, 2.8, -Math.sin(a) * 16] }));
      const a2 = i * (TAU / 4);
      gussets.push(placed(plate([[0, 0], [12, 0], [0, 26]], 1.2, { bevel: 0.2 }).translate(0, 0, -0.6), { pos: [Math.cos(a2) * MAST.r, 2, -Math.sin(a2) * MAST.r], rotY: a2 }));
    }
    addMesh(mast, mergeGeometries(bolts), plateMat);
    addMesh(mast, mergeGeometries(gussets), mastMat);
  }
  addMesh(mast, cyl(18, 3, 0.4, 48), plateMat, { pos: [0, MAST.h - 1.5, 0] }); // the top flange, under the motor
  for (const y of [70, 150, 230]) addMesh(mast, cyl(9, 2.5, 0.3, 32), plateMat, { pos: [0, y, 0] });
  const R = (x, y, z) => new THREE.Vector3(x, y, z);
  const townPath = new THREE.CatmullRomCurve3([
    R(-80, 10, 40), R(-74, 2.4, 38), R(-40, 1.4, 26), R(-13, 3.4, 12), R(-4.44, 9, 5.92), R(-4.44, 150, 5.92),
    R(-4.44, 283, 5.92), R(-11.9, 291, 15.8), R(-11.9, 297, 15.8), R(-10.5, MAST.h + 7, 14),
  ], false, "centripetal");
  const cableMat = solid(0x262b30, { rough: 0.8 });
  addMesh(mast, new THREE.TubeGeometry(townPath, 260, 1.2, 8), cableMat, { edges: false });
  const townCurrent = currentMat();
  townCurrent.uniforms.uLen.value = townPath.getLength();
  mast.add(new THREE.Mesh(new THREE.TubeGeometry(townPath, 260, 1.55, 8), townCurrent));

  /* ── the cabinet: a hollow box, its door on the street side (+z) hinged at +x, the contactor inside ── */
  const cabinet = makePart("cabinet");
  const cabMat = solid(COL.mid, { rough: 0.62, metal: 0.25 });
  const cabDark = solid(COL.dark, { rough: 0.7, metal: 0.2 });
  const panelMat = solid(0xb4bac0, { rough: 0.6, metal: 0.15 });
  const poleMat = solid(COL.hero, { rough: 0.45, metal: 0.3 });
  const bodyH = CAB.h - CAB.plinth;
  const by = CAB.plinth + bodyH / 2;
  addMesh(cabinet, box(CAB.w + 2, CAB.plinth, CAB.d + 2, 0.4), cabDark, { pos: [0, CAB.plinth / 2, 0] });
  addMesh(cabinet, box(CAB.w, bodyH, 1.5, 0.3), cabMat, { pos: [0, by, -CAB.d / 2 + 0.75] });
  addMesh(cabinet, box(1.5, bodyH, CAB.d, 0.3), cabMat, { pos: [-CAB.w / 2 + 0.75, by, 0] });
  addMesh(cabinet, box(1.5, bodyH, CAB.d, 0.3), cabMat, { pos: [CAB.w / 2 - 0.75, by, 0] });
  addMesh(cabinet, box(CAB.w - 3, 1.5, CAB.d - 1.5, 0.3), cabMat, { pos: [0, CAB.plinth + 0.75, 0] });
  addMesh(cabinet, box(CAB.w + 4, 2.5, CAB.d + 4, 0.6), cabDark, { pos: [0, CAB.h + 1.25, 0] }); // the rain roof
  // inside: the mounting plate, a rail, the contactor, three breakers, the radio module, the terminal strip
  addMesh(cabinet, box(CAB.w - 8, 80, 1, 0.2), panelMat, { pos: [0, 50, -CAB.d / 2 + 2] });
  addMesh(cabinet, box(46, 3.5, 1.2, 0.2), poleMat, { pos: [0, 72, -CAB.d / 2 + 3] });
  addMesh(cabinet, box(13, 16, 10, 0.6), cabDark, { pos: [-9, 70, -CAB.d / 2 + 8] }); // the contactor's body
  const poles = new THREE.Group(); // its three poles: they drop when it shuts
  cabinet.add(poles);
  for (const x of [-13, -9, -5]) addMesh(cabinet, box(2.6, 3.4, 5, 0.3), poleMat, { pos: [x, 79.5, -CAB.d / 2 + 8] });
  for (const m of cabinet.children.slice(-3)) poles.add(m);
  const breakers = [];
  for (const x of [6, 11.5, 17]) breakers.push(placed(box(5, 13, 8, 0.4), { pos: [x, 70, -CAB.d / 2 + 7] }));
  addMesh(cabinet, mergeGeometries(breakers), cabDark);
  addMesh(cabinet, box(16, 18, 7, 0.6), cabDark, { pos: [10, 44, -CAB.d / 2 + 6] }); // the radio receiver
  const terms = [];
  for (let i = 0; i < 10; i++) terms.push(placed(box(2.6, 6, 5, 0.3), { pos: [-17 + i * 3.4, 24, -CAB.d / 2 + 5] }));
  addMesh(cabinet, mergeGeometries(terms), poleMat);
  const wires = [];
  for (const x of [-13, -9, -5]) wires.push(placed(cyl(0.55, 40, 0.1, 8), { pos: [x, 42, -CAB.d / 2 + 4] }));
  addMesh(cabinet, mergeGeometries(wires), cableMat, { edges: false });
  // the door: hinged on its +x edge, it swings out toward +x (away from the camera's usual −x side)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(CAB.w / 2, CAB.plinth, CAB.d / 2);
  cabinet.add(doorPivot);
  const doorMeshes = [
    addMesh(cabinet, box(CAB.w, bodyH, 1.6, 0.5), cabMat, { pos: [-CAB.w / 2, bodyH / 2, 0.8] }),
    addMesh(cabinet, box(2.2, 12, 2.2, 0.5), poleMat, { pos: [-CAB.w + 5, bodyH / 2, 2.6] }),
    addMesh(cabinet, cyl(2.4, 1.4, 0.3, 24).rotateX(Math.PI / 2), cabDark, { pos: [-CAB.w / 2 - 12, bodyH - 16, 2.2] }),
  ];
  for (const y of [8, 11, 14, 17]) doorMeshes.push(addMesh(cabinet, box(26, 0.9, 1.2, 0.3), cabDark, { pos: [-CAB.w / 2, y, 2] }));
  for (const m of doorMeshes) doorPivot.add(m);
  const watchLens = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 8), new THREE.MeshBasicMaterial({ color: 0x1b2a22 }));
  watchLens.position.set(-CAB.w / 2 - 12, bodyH - 16, 3);
  doorPivot.add(watchLens);
  const watchGlow = glowPoints([-CAB.w / 2 - 12, bodyH - 16, 3.6], 30);
  doorPivot.add(watchGlow);
  // the antenna on the roof
  addMesh(cabinet, box(6, 3, 6, 0.4), cabDark, { pos: [ANTENNA_TIP[0], CAB.h + 4, ANTENNA_TIP[2]] });
  addMesh(cabinet, cyl(0.75, ANTENNA_TIP[1] - CAB.h - 5.5, 0.1, 10), poleMat, { pos: [ANTENNA_TIP[0], (ANTENNA_TIP[1] + CAB.h + 5.5) / 2, ANTENNA_TIP[2]] });
  addMesh(cabinet, new THREE.SphereGeometry(1.3, 12, 8), poleMat, { pos: ANTENNA_TIP, edges: false });
  // a lamp inside, under the roof: the open cabinet is read by its contents, never a dark hole
  const cabLamp = new THREE.PointLight(BRAND.ink, 0, 120, 2);
  cabLamp.position.set(-6, 88, 6);
  cabinet.add(cabLamp);
  const tipGlow = glowPoints(ANTENNA_TIP, 34);
  cabinet.add(tipGlow);
  const flash = glowPoints([-9, 74, -CAB.d / 2 + 14], 56);
  cabinet.add(flash);

  /* ── the bench cable: short, on the floor, from the cabinet to the terminal box ── */
  const benchCable = makePart("cable");
  const benchPath = new THREE.CatmullRomCurve3([
    R(-95, MAST.h + 10, -52), R(-88, MAST.h + 1.4, -50), R(-62, MAST.h + 1.25, -30), R(-34, MAST.h + 1.25, 4),
    R(-16, MAST.h + 1.6, 16), R(-11.5, MAST.h + 3, 15), R(-10.5, MAST.h + 7, 14),
  ], false, "centripetal");
  addMesh(benchCable, new THREE.TubeGeometry(benchPath, 160, 1.2, 8), solid(0x262b30, { rough: 0.8 }), { edges: false });
  const benchCurrent = currentMat();
  benchCurrent.uniforms.uLen.value = benchPath.getLength();
  benchCable.add(new THREE.Mesh(new THREE.TubeGeometry(benchPath, 160, 1.55, 8), benchCurrent));
  const currentHead = glowPoints([0, 0, 0], 40);
  root.add(mast, cabinet, benchCable, currentHead);

  /* ── the motor ── */
  const motor = makePart("motor", { lift: 0 });
  const motorMat = solid(COL.dark, { rough: 0.55, metal: 0.35 });
  const motorSteel = solid(COL.mid, { rough: 0.5, metal: 0.35 });
  addMesh(motor, cyl(17.5, 2, 0.3, 48), motorSteel, { pos: [0, 1, 0] });
  addMesh(motor, lathe([[0, G.motor.y0], [12.5, G.motor.y0], [G.motor.r, 3.5], [G.motor.r, 29.5], [12.5, G.motor.y1], [0, G.motor.y1]], 64, { bevel: 0.5 }), motorMat);
  {
    const fins = [];
    for (let i = 0; i < 18; i++) {
      const a = ((i + 0.5) / 18) * TAU;
      fins.push(placed(box(2.6, 22, 0.9, 0.2), { pos: [Math.cos(a) * 15.6, 16.5, -Math.sin(a) * 15.6], rotY: a }));
    }
    addMesh(motor, mergeGeometries(fins), motorMat);
  }
  addMesh(motor, cyl(7, 3.6, 0.3, 32), motorSteel, { pos: [0, 33.2, 0] }); // the shaft's collar, into the drum
  const tbox = new THREE.Group(); // the terminal box, facing the camera side
  tbox.position.set(CX * G.box.r, G.box.y, CZ * G.box.r);
  tbox.rotation.y = Math.atan2(CX, CZ);
  motor.add(tbox);
  for (const m of [
    addMesh(motor, box(9, 9, 5, 0.6), motorSteel, { pos: [0, 0, 0] }),
    addMesh(motor, box(7.4, 7.4, 0.8, 0.3), motorMat, { pos: [0, 0, 2.7] }),
    addMesh(motor, cyl(1.7, 2.6, 0.2, 16), motorMat, { pos: [0, -5.6, 0] }),
  ]) tbox.add(m);

  /* ── the drum of the turbine: its wall with the stator's flange, the grille under it ── */
  const housing = makePart("housing", { lift: 14, delay: 0.15 });
  const drumMat = solid(COL.mid, { rough: 0.55, metal: 0.3 });
  addMesh(housing, lathe([[G.drum.rin, G.drum.y0], [G.drum.r, G.drum.y0], [G.drum.r, 47.2], [30.5, 47.2], [30.5, G.drum.y1], [G.drum.rin, G.drum.y1]], 96, { bevel: 0.3 }), drumMat);
  {
    for (const [a, b] of [[15.5, 17.5], [21.4, 22.6], [26.2, 28.5]]) addMesh(housing, ring(a, b, 1.2), drumMat, { pos: [0, G.drum.y0 - 0.6, 0] });
    const g = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.push(placed(box(11, 1.2, 1.4, 0.2), { pos: [Math.cos(a) * 22.2, G.drum.y0, -Math.sin(a) * 22.2], rotY: a }));
    }
    addMesh(housing, mergeGeometries(g), drumMat);
  }

  /* ── the rotor: the hero. Holed disc (slow) / a disc whose holes are smeared (fast), in a group that turns ── */
  const rotor = makePart("rotor", { lift: 34, delay: 0.25 });
  const rotorSpin = new THREE.Group();
  rotor.add(rotorSpin);
  const heroMat = solid(COL.hero, { rough: 0.38, metal: 0.4 });
  const rotorDisc = addMesh(rotor, holedDisc(G.rotor.r, G.rotor.t, 2.2), heroMat, { pos: [0, G.rotor.y, 0] });
  const hub = addMesh(rotor, cyl(5.2, 4, 0.4, 32), heroMat, { pos: [0, G.rotor.y - 1, 0] });
  const shaft = addMesh(rotor, cyl(2.2, 10, 0.2, 16), solid(COL.steel, { rough: 0.4, metal: 0.4 }), { pos: [0, G.rotor.y - 5, 0] });
  rotorSpin.add(rotorDisc, hub, shaft);
  // the blur: a ring whose alpha, per vertex, is what the holes leave of the disc over an arc of `smear`
  const BLUR = { r0: 5.4, r1: G.rotor.r, seg: 384, rows: 14 };
  const blurGeo = new THREE.RingGeometry(BLUR.r0, BLUR.r1, BLUR.seg, BLUR.rows).rotateX(-Math.PI / 2);
  const blurCol = new Float32Array((BLUR.seg + 1) * (BLUR.rows + 1) * 4).fill(1);
  blurGeo.setAttribute("color", new THREE.BufferAttribute(blurCol, 4));
  const blurMat = solid(COL.hero, { rough: 0.45, metal: 0.35, double: true });
  blurMat.vertexColors = true;
  blurMat.transparent = true;
  blurMat.userData.finish = false;
  const blurDisc = new THREE.Mesh(blurGeo, blurMat);
  blurDisc.position.y = G.rotor.y + G.rotor.t / 2;
  blurDisc.visible = false;
  rotorSpin.add(blurDisc);
  const rowW = []; // the half-width (radians) of a hole at each row's radius
  for (let j = 0; j <= BLUR.rows; j++) {
    const r = BLUR.r0 + (j / BLUR.rows) * (BLUR.r1 - BLUR.r0);
    const c = (r * r + HOLE_AT * HOLE_AT - HOLE_R * HOLE_R) / (2 * r * HOLE_AT);
    rowW.push(Math.abs(r - HOLE_AT) < HOLE_R ? Math.acos(Math.min(1, Math.max(-1, c))) : 0);
  }
  const covered = (x, w) => {
    const q = Math.floor(x / PER);
    return q * 2 * w + Math.min(x - q * PER, 2 * w);
  };
  let blurAt = -1;
  function smearBlur(s) {
    if (Math.abs(s - blurAt) < 1e-4) return;
    blurAt = s;
    for (let j = 0; j <= BLUR.rows; j++) {
      const w = rowW[j];
      for (let i = 0; i <= BLUR.seg; i++) {
        const th = (i / BLUR.seg) * TAU;
        let cov = 0;
        if (w > 0) {
          if (s < 1e-3) {
            const d = Math.abs(frac(th / PER + 0.5) - 0.5) * PER;
            cov = d < w ? 1 : 0;
          } else cov = (covered(th + w, w) - covered(th - s + w, w)) / s;
        }
        blurCol[(j * (BLUR.seg + 1) + i) * 4 + 3] = 1 - cov;
      }
    }
    blurGeo.attributes.color.needsUpdate = true;
  }

  /* ── the stator: the fixed holed disc, bolted on the drum; the puffs jump from its holes ── */
  const stator = makePart("stator", { lift: 44, delay: 0.2 });
  const statorMat = solid(COL.light, { rough: 0.45, metal: 0.4 });
  addMesh(stator, holedDisc(G.stator.r, G.stator.t, 0), statorMat, { pos: [0, G.stator.y, 0] });
  {
    const bolts = [];
    for (let k = 0; k < 16; k++) {
      const a = ((k + 0.5) / 16) * TAU;
      bolts.push(placed(cyl(1.1, 1, 0.2, 6), { pos: [Math.cos(a) * 27.6, STATOR_TOP + 0.5, -Math.sin(a) * 27.6] }));
    }
    addMesh(stator, mergeGeometries(bolts), solid(COL.mid, { rough: 0.5, metal: 0.35 }));
  }
  addMesh(stator, cyl(6, 1.2, 0.3, 32), statorMat, { pos: [0, STATOR_TOP + 0.6, 0] });
  const holeAt = [];
  for (let k = 0; k < N; k++) holeAt.push(Math.cos(k * PER) * HOLE_AT, STATOR_TOP + 0.4, -Math.sin(k * PER) * HOLE_AT);
  const holeGlow = glowPoints(holeAt, 46);
  stator.add(holeGlow);
  // the puffs: three slow rings per hole (one born at each crossing), four for the stream when it runs fast
  const puffGeo = loopGeometry(40, false);
  const puffs = [];
  for (let c = 0; c < 7; c++) {
    const mat = lineMat(BRAND.veille, c < 3 ? 3.4 : 2.6, { additive: true, hdr: 1.7 });
    const rings = [];
    for (let k = 0; k < N; k++) {
      const l = new Line2(puffGeo, mat);
      l.position.set(Math.cos(k * PER) * HOLE_AT, STATOR_TOP, -Math.sin(k * PER) * HOLE_AT);
      l.renderOrder = 5;
      l.frustumCulled = false;
      stator.add(l);
      rings.push(l);
    }
    puffs.push({ mat, rings });
  }

  /* ── the crown of horns: one per stator hole — a throat, an elbow, a bell, a rolled lip ── */
  const horns = makePart("horns", { lift: 40, delay: 0.1 });
  const hornMat = solid(COL.horn, { rough: 0.5, metal: 0.3, double: true });
  const hornIn = solid(COL.hole, { rough: 0.9, double: true });
  const bellPts = [];
  for (let i = 0; i <= 18; i++) {
    const s = i / 18;
    bellPts.push(new THREE.Vector2(G.bell.r0 * Math.pow(G.bell.r1 / G.bell.r0, Math.pow(s, 1.9)), s * G.bell.len));
  }
  const toBell = (g) => g.rotateZ(-ARC).translate(ELBOW_END[0], ELBOW_END[1], 0);
  const bellOut = toBell(new THREE.LatheGeometry(bellPts, 48));
  const bellIn = toBell(new THREE.LatheGeometry(bellPts.map((v) => new THREE.Vector2(Math.max(0.4, v.x - 0.6), v.y)), 48));
  const lip = toBell(new THREE.TorusGeometry(G.bell.r1 - 0.1, 0.8, 10, 48).rotateX(Math.PI / 2).translate(0, G.bell.len, 0));
  const plug = toBell(new THREE.CircleGeometry(G.bell.r0, 24).rotateX(Math.PI / 2).translate(0, 2, 0));
  const elbow = new THREE.TorusGeometry(G.elbow, G.bell.r0, 14, 22, ARC).rotateZ(Math.PI - ARC).translate(HOLE_AT + G.elbow, G.throat, 0);
  const throat = cyl(G.bell.r0, G.throat - STATOR_TOP + 0.6, 0.2, 24).translate(HOLE_AT, (G.throat + STATOR_TOP - 0.6) / 2, 0);
  const collar = cyl(6.2, 1.2, 0.3, 24).translate(HOLE_AT, STATOR_TOP + 0.6, 0);
  const hornGroups = [];
  for (let k = 0; k < N; k++) {
    const hg = new THREE.Group();
    hg.rotation.y = k * PER;
    horns.add(hg);
    const ms = [
      addMesh(horns, bellOut, hornMat, { edges: false }),
      addMesh(horns, bellIn, hornIn, { edges: false }),
      addMesh(horns, lip, hornMat, { edges: false }),
      addMesh(horns, plug, hornIn, { edges: false }),
      addMesh(horns, elbow, hornMat, { edges: false }),
      addMesh(horns, throat, hornMat),
      addMesh(horns, collar, hornMat),
    ];
    for (const m of ms) hg.add(m);
    hornGroups.push(hg);
  }

  /* ── the rain cap on its post ── */
  const cap = makePart("cap", { lift: 95, delay: 0 });
  const capMat = solid(COL.mid, { rough: 0.5, metal: 0.3 });
  addMesh(cap, lathe([[0, 1.6], [36, 0], [G.cap.r - 1, -2.6], [G.cap.r, -2.2], [G.cap.r, 0.6], [0, G.cap.h]], 96, { bevel: 0.4 }).translate(0, G.cap.y, 0), capMat);
  addMesh(cap, cyl(3, G.cap.y - STATOR_TOP + 1, 0.2, 24), solid(COL.mid, { rough: 0.5, metal: 0.35 }), { pos: [0, (G.cap.y + STATOR_TOP) / 2, 0] });

  head.add(motor, housing, rotor, stator, horns, cap);
  const parts = { mast, cabinet, motor, housing, rotor, stator, horns, cap };
  const headParts = [motor, housing, rotor, stator, horns, cap];

  // their glass twins (pair, explode)
  const ghosts = new Map();
  for (const part of [mast, cabinet, benchCable, motor, housing, horns, cap]) {
    const g = ghostOf(part);
    part.parent.add(g.root);
    ghosts.set(part, g);
  }
  function show(part, presence, ghost) {
    setPartOpacity(part, presence * (1 - ghost));
    const g = ghosts.get(part);
    const k = presence * ghost;
    g.root.visible = k > 0.003;
    g.mat.uniforms.uAmount.value = 0.85 * k;
    if (g.root.visible) for (const [s, d] of g.pairs) {
      d.position.copy(s.position);
      d.rotation.copy(s.rotation);
    }
  }

  /* ── the pressure fronts: rings that leave the horn mouths (brighter toward the eight horns) ── */
  const fronts = new THREE.Group();
  head.add(fronts);
  const frontGeo = loopGeometry(160, true);
  const FRONTS = 7;
  const frontRings = [];
  for (let i = 0; i < FRONTS; i++) {
    const mat = lineMat(BRAND.veille, 3.6, { additive: true, hdr: 2.3, vertexColors: true });
    const l = new Line2(frontGeo, mat);
    l.renderOrder = 5;
    l.frustumCulled = false;
    fronts.add(l);
    frontRings.push(l);
  }

  /* ── the order of the prefecture: a high arc to the antenna (town), a fall from above (bench) ── */
  const antennaTown = R(CAB_TOWN[0] + ANTENNA_TIP[0], CAB_TOWN[1] + ANTENNA_TIP[1], CAB_TOWN[2] + ANTENNA_TIP[2]);
  const fromPref = R(PREFECTURE.at[0] - MAST.at[0], PREFECTURE.h - MAST.at[1], PREFECTURE.at[2] - MAST.at[2]);
  const orderTown = new THREE.CubicBezierCurve3(fromPref, fromPref.clone().add(R(0, 14000, 0)), antennaTown.clone().add(R(0, 14000, 0)), antennaTown);
  const antennaBench = R(CAB_BENCH[0] + ANTENNA_TIP[0], CAB_BENCH[1] + ANTENNA_TIP[1], CAB_BENCH[2] + ANTENNA_TIP[2]);
  const orderBench = new THREE.LineCurve3(antennaBench.clone().add(R(0, 520, 0)), antennaBench);
  const routes = [orderTown, orderBench].map((curve) => {
    const pts = curve.getSpacedPoints(curve.isLineCurve3 ? 24 : 160);
    const long = trail(pts, 2.6, 1.1);
    const short = trail(pts, 6, 2.2);
    root.add(long.line, short.line);
    return { curve, long, short };
  });
  const orderHead = glowPoints([0, 0, 0], 46);
  root.add(orderHead);

  /* ── a light from under the head (the street's bounce at dawn): the undersides are what the hook sees ── */
  const under = new THREE.DirectionalLight(BRAND.ink, 0);
  under.position.set(-120, MAST.h - 260, 220);
  under.target.position.set(0, MAST.h + 50, 0);
  root.add(under, under.target);
  // the fire's glow from the factory side (−z), low: a signal edge on the flank of the head, at dawn
  const back = new THREE.DirectionalLight(BRAND.signal, 0);
  back.position.set(60, MAST.h + 120, -400);
  back.target.position.set(0, MAST.h + 50, 0);
  root.add(back, back.target);

  const A = {
    head: anchor(head, 0, STATOR_TOP, 0),
    crown: anchor(horns, CX * 48, 52, CZ * 48),
    horn: anchor(hornGroups[5], MOUTH[0], MOUTH[1], 0),
    cap: anchor(cap, 0, G.cap.y + G.cap.h, 0),
    motor: anchor(motor, CX * 16, 18, CZ * 16),
    rotor: anchor(rotor, CX * G.rotor.r, G.rotor.y + 0.8, CZ * G.rotor.r),
    stator: anchor(stator, CX * G.stator.r, G.stator.y + 1.1, CZ * G.stator.r),
    pair: anchor(rotor, 0, 47.5, 0),
    cabinet: anchor(cabinet, 0, CAB.h + 3, 0),
    contactor: anchor(cabinet, -9, 72, -CAB.d / 2 + 13),
    watch: anchor(doorPivot, -CAB.w / 2 - 12, bodyH - 16, 3),
    antenna: anchor(cabinet, ...ANTENNA_TIP),
  };

  return {
    root, parts, A,
    update(p, time) {
      const bench = p.bench > 0.5;
      const e = bench ? clamp01(p.explode) : 0;
      const pair = clamp01(p.pair);
      const spin = clamp01(p.spin);

      /* the layout */
      const cab = bench ? CAB_BENCH : CAB_TOWN;
      cabinet.position.set(cab[0], cab[1], cab[2]);
      show(mast, bench ? 0 : 1, pair);
      show(cabinet, 1, pair);
      show(benchCable, bench ? 1 : 0, pair);
      show(motor, 1, pair);
      show(housing, 1, Math.max(pair, 0.92 * smooth(0.1, 0.6, e)));
      show(horns, 1, pair);
      show(cap, 1, pair);

      /* the exploded view: lifts, the crown opening outward, the stator a hair over the rotor */
      explode(headParts, e);
      stator.position.y += 5 * pair;
      const out = 34 * settle(clamp01((e - 0.1) / 0.6));
      const shiver = 0.06 * spin;
      for (let k = 0; k < N; k++) hornGroups[k].position.set(Math.cos(k * PER) * out, 0, -Math.sin(k * PER) * out);
      horns.position.x = shiver * Math.sin(time * 2 * Math.PI * 9.3);
      horns.position.z = shiver * Math.sin(time * 2 * Math.PI * 11.7 + 1.1);
      motor.position.x = shiver * Math.sin(time * 2 * Math.PI * 7.9 + 0.4);
      motor.position.z = shiver * Math.sin(time * 2 * Math.PI * 13.1 + 2.2);

      /* the cabinet's door: open for the order, the named cabinet, the exploded view */
      const door = smooth(0, 1, Math.max(1.6 * e, 2 * p.litCab, 3.4 * (p.order - 0.65)));
      doorPivot.rotation.y = 1.75 * door;
      cabLamp.intensity = 2600 * door;

      /* the rotor */
      const fast = spin > 0.25;
      const drift = smooth(0.25, 0.45, spin) * time * 0.6;
      rotorSpin.rotation.y = TAU * (p.turns + drift);
      rotorDisc.visible = !fast;
      blurDisc.visible = fast;
      if (fast) smearBlur(PER * Math.pow(clamp01((spin - 0.25) / 0.5), 1.1));

      /* the puffs: one ring of air from every stator hole at each crossing; a stream when it runs fast */
      const cross = p.turns * N;
      const wFast = smooth(0.2, 0.55, spin);
      const pf = clamp01(p.puffs);
      for (let c = 0; c < 7; c++) {
        const slow = c < 3;
        const age = slow ? frac(cross + 0.15) + c : frac(time * 1.9 + (c - 3) / 4) * 2.2;
        const life = clamp01(age / 2.2);
        const a = slow
          ? pf * (c < 2 ? 1 : 0) * (1 - wFast) * smooth(0, 0.1, age) * (1 - smooth(0.4, 1.5, age))
          : pf * wFast * smooth(0, 0.1, age) * (1 - smooth(0.45, 2.2, age));
        const { mat, rings } = puffs[c];
        mat.opacity = Math.min(1, a);
        const y = STATOR_TOP + 1 + 24 * (1 - (1 - life) * (1 - life));
        const r = HOLE_R * (1.0 + 0.9 * Math.pow(life, 0.7));
        for (let k = 0; k < N; k++) {
          rings[k].visible = a > 0.004;
          rings[k].position.y = y;
          rings[k].scale.set(r, 1, r);
        }
      }
      const opened = Math.pow(clamp01(1 - Math.abs(frac(cross + 0.5) - 0.5) / 0.5), 2);
      holeGlow.material.uniforms.uK.value = pf * (2.4 * opened * (1 - wFast) + 1.2 * wFast) + 0.5 * p.litStator;

      /* the fronts: born at the horn mouths, out to the whole town with `range` */
      const phi = 1.25 * time + (1 - p.steady) * 0.3 * Math.sin((TAU * time) / 4.6);
      const base = Math.floor(phi);
      const fr = phi - base;
      const r0 = MOUTH[0] + out;
      const r1 = r0 + 190 + 26000 * p.range * p.range;
      const amp = clamp01(p.waves) * (0.3 + 0.7 * smooth(0.15, 0.8, spin));
      fronts.position.y = MOUTH[1] + horns.position.y;
      for (let i = 0; i < FRONTS; i++) {
        const u = (fr + i) / FRONTS;
        const j = base - i;
        const bright = 1 - (1 - p.steady) * 0.55 * (0.5 - 0.5 * Math.cos((TAU * j) / 5));
        const r = r0 + (r1 - r0) * Math.pow(u, 2);
        const ring = frontRings[i];
        ring.scale.set(r, 1, r);
        const a = amp * bright * smooth(0, 0.05, u) * Math.pow(1 - u, 1.1);
        ring.visible = a > 0.004;
        ring.material.opacity = a;
      }

      /* the order */
      const o = clamp01(p.order);
      for (let i = 0; i < 2; i++) {
        const route = routes[i];
        const on = (i === 0) !== bench && o > 0.001;
        const s = o * route.long.total;
        const gone = 1 - smooth(0.9, 1, o);
        showTrail(route.long, s, on ? route.long.total * 0.4 * gone : 0);
        showTrail(route.short, s, on ? route.short.total * 0.06 * gone : 0);
        if (on) route.curve.getPointAt(o, V);
      }
      if (o > 0.001) orderHead.position.copy(V);
      orderHead.material.uniforms.uK.value = o > 0.001 ? 2.6 * (1 - smooth(0.97, 1, o)) : 0;
      tipGlow.material.uniforms.uK.value = 1.6 * smooth(0.9, 1, o);

      /* the power: the contactor's clack, the current up the cable, the motor alive */
      const pw = clamp01(p.power);
      const shut = smooth(0.07, 0.1, pw);
      poles.position.y = -1.4 * shut;
      flash.material.uniforms.uK.value = 3 * shut * (1 - smooth(0.1, 0.2, pw)) * (door > 0.3 || !bench ? 1 : 0.4);
      const run = clamp01((pw - 0.12) / 0.82);
      const arrive = smooth(0.9, 1, pw);
      // once there, the current stays lit only while the motor turns (in town; the bench keeps it: « elle lance le moteur »)
      const alive = arrive * (bench ? 1 : smooth(0.05, 0.4, spin));
      const cur = bench ? benchCurrent : townCurrent;
      const other = bench ? townCurrent : benchCurrent;
      other.uniforms.uLit.value = 0;
      other.uniforms.uFront.value = 0;
      cur.uniforms.uHead.value = run * 1.01;
      cur.uniforms.uLit.value = 0.22 * shut * (pw > 0.12 ? 1 : 0) * (1 - arrive + alive);
      cur.uniforms.uFront.value = 1.4 * (pw > 0.12 ? 1 : 0) * (1 - arrive + 0.15 * alive);
      const path = bench ? benchPath : townPath;
      currentHead.visible = pw > 0.12 && arrive < 0.999;
      if (currentHead.visible) path.getPointAt(Math.min(run, 1), currentHead.position);
      currentHead.material.uniforms.uK.value = 2.4 * (1 - arrive);

      /* what glows faintly veille: the named part, and the motor once the current is there */
      motorMat.emissive.copy(VEILLE).multiplyScalar(0.025 * alive * (bench ? 1 : 0.5) + 0.12 * p.litMotor);
      cabMat.emissive.copy(VEILLE).multiplyScalar(0.1 * p.litCab);
      heroMat.emissive.copy(VEILLE).multiplyScalar(0.14 * p.litRotor);
      blurMat.emissive.copy(VEILLE).multiplyScalar(0.14 * p.litRotor);
      statorMat.emissive.copy(VEILLE).multiplyScalar(0.14 * p.litStator);
      watchGlow.material.uniforms.uK.value = 2.2 * p.watch;
      watchLens.material.color.setRGB(0.1 + 0.25 * p.watch, 0.16 + 0.8 * p.watch, 0.13 + 0.5 * p.watch);

      /* the light from under, in town */
      under.intensity = bench ? 0 : 2.4 - 1.4 * clamp01(p.day);
      back.intensity = bench ? 0 : 1.6 * (1 - clamp01(p.day));
    },
  };
}
