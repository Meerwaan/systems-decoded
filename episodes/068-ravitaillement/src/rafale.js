// DOSSIER 068 — THE RAFALE (single seat), SOLID and PAINTED, its fixed refuelling probe on the right of the nose.
// docs/068-decors.md « src/rafale.js ».
//
//   buildRafale() → { group, A, update(P, time, px) }
//   group   its origin is the TIP of the probe (the nozzle); nose −x, up +y, its LEFT +z (plan.js · RAFALE). world.js
//           moves it to (gap·100, −below, abeam) every frame: never moved here.
//   A       anchors: tip (the nozzle), probe (half-way along the probe), nose (the radome's tip: where the bow wave
//           starts), canopy (« toi »: the helmet), tank (the fuselage tanks' middle), walker (the pedestrian's head), tail
//   update  P = { jetSkin, tank, valve, flow, contact, bow, pilot, walker, walk, flown, turb, mood } — plain numbers,
//           sixteen times a frame: nothing allocated.
//
// THE SHAPE is the 015's (rafale.js there: stations, the engine pods with their intakes, delta, canards, fin, the
// two nozzles, ONE canopy), its tables copied here in that file's frame — nose +z, LEFT wing +x, y up, the radome's
// tip at (0, 200, 850) — and turned into ours by `airframe` (a quarter turn about y, scaled to 15.27 m). There it was
// glass; here it is PAINTED: a matt blue-grey (Armée de l'Air), darker than the Phénix, under a paint shader (the
// 064's): a little of its own colour given back in the shade, the low sun's rim on the silhouette (stronger on the
// side that faces the sun: the contre-jour), and the warm light the cloud deck sends back up under the belly.
//   jetSkin 1  the paint; the canopy a smoked bubble (« toi » seen through it); the intakes and the nozzles dark.
//   jetSkin 0  the very same surfaces in glass (asShell) and the 015's fine lines: inside, solid, the fuselage tanks
//              (a dark tub seen from inside) and their fuel, veille, rising with `tank`; with flow × contact a veille
//              thread runs from the probe to the tanks.
// THE PROBE: fixed, from a teardrop fairing on the right shoulder in front of the windscreen, a light tube rising a
// little and leaving the nose's side; its tip ≈ 1.1 m short of the radome's tip, ≈ 55 cm right of the axis. The
// nozzle's poppet backs in with `valve`; `valve` × `contact` lights it veille (faintly).
// THE BOW WAVE (`bow`): ink arcs born at the radome that spread ahead and aside, one after the other — never a cone.
// THE PEDESTRIAN (`walker`, `walk`): the kit's glass figure on a walkway line of its own (fixed in the WORLD: its
// ticks stay while the Rafale and the walker advance), its stride read off `walk` (metres).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, lineMat, edgesOf, fatLine, lathe, box, cyl, makePart, addMesh, setPartOpacity } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { RAFALE, WALKER, SUN, FLIGHT } from "./plan.js";

const VEILLE = new THREE.Color(BRAND.veille);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, u) => a + (b - a) * u;

/* ───────────────────────────────────────────────────────────── the 015's shape tables (its frame) */

function spline(knots) {
  const p = [...knots].sort((a, b) => a[0] - b[0]);
  const m = p.map((_, i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(p.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (z) => {
    if (z <= p[0][0]) return p[0][1];
    if (z >= p.at(-1)[0]) return p.at(-1)[1];
    let i = 0;
    while (p[i + 1][0] < z) i++;
    const h = p[i + 1][0] - p[i][0];
    const u = (z - p[i][0]) / h;
    return (2 * u ** 3 - 3 * u * u + 1) * p[i][1] + (u ** 3 - 2 * u * u + u) * h * m[i] + (3 * u * u - 2 * u ** 3) * p[i + 1][1] + (u ** 3 - u * u) * h * m[i + 1];
  };
}
function skin(rows, { wrap = false, keep } = {}) {
  const n = rows[0].length;
  const pos = new Float32Array(rows.length * n * 3);
  rows.forEach((row, i) => row.forEach((p, j) => pos.set(p, (i * n + j) * 3)));
  const index = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < (wrap ? n : n - 1); j++) {
      if (keep && !keep(i, j)) continue;
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

const NOSE_Z = 850; // the radome's tip, in the 015's frame
const NOSE_Y = 200;
const TAIL_Z = -685; // where the nozzles end
const AROUND = 64;
const SILL = 4;
const A0 = (2 * Math.PI * SILL) / AROUND;
const UPPER = 2 / 1.75;
const K = Math.sin(A0) ** UPPER;
// [z, half-width, keel, crest, shoulder (the canopy's sill line)]
const BODY = [
  [850, 1.5, 198, 202, 200.7], [825, 11, 189, 212, 204], [780, 23, 178, 225, 212], [720, 34, 168, 238, 223],
  [660, 42.5, 161, 248, 234], [612, 46, 158, 256, 243], [575, 48.5, 155, 281, 248], [540, 50, 153, 302, 251],
  [470, 52, 151, 322, 254], [410, 53.5, 150, 318, 256], [352, 54.5, 150, 306, 257], [300, 55, 150, 300, 258],
  [238, 55, 152, 296, 258], [150, 54, 156, 291, 256], [0, 52, 162, 284, 252], [-200, 48, 170, 274, 246],
  [-400, 40, 180, 262, 240], [-540, 28, 196, 250, 236], [-640, 10, 216, 236, 228], [-652, 1.5, 222, 226, 224.5],
];
const body = [1, 2, 3, 4].map((k) => spline(BODY.map((row) => [row[0], row[k]])));
const lowerN = spline([[850, 2], [720, 1.75], [320, 1.75], [120, 2.2], [-652, 2.2]]);
function section(z) {
  const [w, keel, crest, shoulder] = body.map((f) => f(z));
  const mid = (shoulder - K * crest) / (1 - K);
  return { z, w, mid, up: crest - mid, down: mid - keel, lower: 2 / lowerN(z) };
}
function onSection(s, a) {
  const c = Math.cos(a);
  const sn = Math.sin(a);
  const e = sn >= 0 ? UPPER : s.lower;
  return [s.w * Math.sign(c) * Math.abs(c) ** e, s.mid + (sn >= 0 ? s.up : s.down) * Math.sign(sn) * Math.abs(sn) ** e, s.z];
}
const bodyRing = (z) => {
  const s = section(z);
  return Array.from({ length: AROUND }, (_, j) => onSection(s, (2 * Math.PI * j) / AROUND));
};
const CANOPY = { front: 612, arch: 540, rear: 352 };
const canopySurf = (zA, zB) => (u, v) => onSection(section(lerp(zA, zB, u)), A0 + (Math.PI - 2 * A0) * v);

// the engine pods, intake lip to nozzle: [z, centre x, half-width, underside, top]
const POD = [[345, 60, 27, 152, 200], [300, 62, 34, 150, 208], [200, 64, 40, 148, 216], [0, 64, 46, 148, 228], [-250, 60, 47, 152, 234], [-450, 52, 44, 158, 234], [-580, 46, 39, 160, 236], [-615, 45, 36, 163, 235]];
const pod = [1, 2, 3, 4].map((k) => spline(POD.map((row) => [row[0], row[k]])));
const podRing = (z, side, n = 40, inset = 0) => {
  const [xc, w0, under0, top0] = pod.map((f) => f(z));
  const w = w0 - inset;
  const under = under0 + inset;
  const top = top0 - inset;
  return Array.from({ length: n }, (_, j) => {
    const c = Math.cos((2 * Math.PI * j) / n);
    const s = Math.sin((2 * Math.PI * j) / n);
    return [side * (xc + w * Math.sign(c) * Math.abs(c) ** 0.87), (under + top) / 2 + ((top - under) / 2) * Math.sign(s) * Math.abs(s) ** 0.87, z];
  });
};
const NOZZLE = { x: 45, y: 199, from: -612, r: 36.8, lip: 29.5 };
// [span, height, leading edge z, trailing edge z] at the root and at the tip (the fin's span is its height)
const WING = { root: [70, 208, 235, -470], tip: [530, 194, -276, -410] };
const CANARD = { root: [50, 246, 418, 262], tip: [212, 256, 272, 240] };
const FIN = { root: [240, 0, -217, -583], tip: [534, 0, -516, -621] };
function aerofoil({ root, tip }, { thick = 0.045, steps = 6, around = 28 } = {}) {
  const rows = [];
  for (let i = 0; i <= steps + 1; i++) {
    const end = i > steps;
    const [x, y, lead, trail] = root.map((r, k) => lerp(r, tip[k], Math.min(1, i / steps)));
    const chord = lead - trail;
    const row = [];
    for (let j = 0; j < around; j++) {
      const a = (2 * Math.PI * j) / around;
      const t = Math.sin(a) * (0.62 + 0.38 * Math.cos(a)) * chord * thick * 0.5 * (end ? 0.05 : 1);
      row.push([x + (end ? 2 : 0), y + t, (lead + trail) / 2 + Math.cos(a) * chord * 0.5 * (end ? 0.92 : 1)]);
    }
    rows.push(row);
  }
  return skin(rows, { wrap: true });
}
const _a = V();
const _b = V();
const _c = V();
function normalOn(surf, u, v) {
  const e = 2e-3;
  const p = surf(u, v);
  _a.fromArray(surf(u + e, v)).sub(_b.fromArray(surf(u - e, v)));
  _c.fromArray(surf(u, v + e)).sub(_b.fromArray(surf(u, v - e)));
  _a.cross(_c).normalize();
  if (_a.x * p[0] + _a.y * (p[1] - 230) < 0) _a.negate();
  return [_a.x, _a.y, _a.z];
}
function patch(surf, [u0, u1], [v0, v1], nu, nv) {
  const pos = [];
  const nor = [];
  const index = [];
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const u = lerp(u0, u1, i / nu);
      const v = lerp(v0, v1, j / nv);
      pos.push(...surf(u, v));
      nor.push(...normalOn(surf, u, v));
      if (i < nu && j < nv) {
        const a = i * (nv + 1) + j;
        index.push(a, a + 1, a + nv + 2, a, a + nv + 2, a + nv + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setIndex(index);
  return geo;
}
/** A flat cap closing a ring of points (a fan around its centre). */
function cap(ring) {
  const c = ring.reduce((acc, p) => [acc[0] + p[0] / ring.length, acc[1] + p[1] / ring.length, acc[2] + p[2] / ring.length], [0, 0, 0]);
  const pos = [...c, ...ring.flat()];
  const index = [];
  for (let j = 0; j < ring.length; j++) index.push(0, 1 + j, 1 + ((j + 1) % ring.length));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/* ───────────────────────────────────────────────────────────── our frame */

const S = RAFALE.length / (NOSE_Z - TAIL_Z); // 015 → 15.27 m
// the probe tip is our origin; the radome's tip stands RAFALE.radome ahead of it, 55 cm under it and 55 cm to its LEFT
const NOSE_UP = 55;
const NOSE_LEFT = 62;
const OFF = [RAFALE.radome + NOSE_Z * S, -NOSE_UP - NOSE_Y * S, NOSE_LEFT]; // where the 015's origin lands
/** A point of the 015's frame, in ours. */
const ours = ([X, Y, Z]) => V(-Z * S + OFF[0], Y * S + OFF[1], X * S + OFF[2]);
/** A point of ours, in the 015's frame. */
const theirs = (x, y, z) => [(z - OFF[2]) / S, (y - OFF[1]) / S, -(x - OFF[0]) / S];
const TIP15 = theirs(0, 0, 0); // ≈ [-55, 255, 739]
const ROOT15 = [-47, 246, 600]; // where the probe leaves the right shoulder, ahead of the windscreen's foot

/* ───────────────────────────────────────────────────────────── the paint (the 064's, with the sky's light)
   `uLift`: a little of its own colour in the shade; `uRim`: the low sun's edge on the silhouette, stronger where the
   surface faces the sun (the contre-jour from behind); `uBounce`: the warm light the sunlit cloud deck sends up. */
const PAINT_U = {
  uLift: { value: 0.12 },
  uRim: { value: 0.5 },
  uBounce: { value: 0.34 },
  uWarm: { value: new THREE.Color(BRAND.ink) },
  uSun: { value: new THREE.Vector3(...SUN.dir).normalize() },
};
function paint(color, o = {}) {
  const m = solid(color, { rough: o.rough ?? 0.56, metal: o.metal ?? 0.06, env: o.env ?? 0.8, double: true });
  m.userData.finish = false; // paint, not a machined face
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, PAINT_U);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uLift, uRim, uBounce;\nuniform vec3 uWarm, uSun;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  vec3 sdWN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  float sdF = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
  float sdSun = clamp(dot(sdWN, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float sdDown = clamp(-sdWN.y, 0.0, 1.0);
  totalEmissiveRadiance += diffuseColor.rgb * uWarm * (uLift + uBounce * sdDown * sdDown) + uWarm * (uRim * sdF * (0.2 + 0.8 * sdSun * sdSun));`,
      );
  };
  m.customProgramCacheKey = () => "sd068-rafale-paint";
  return m;
}

export function buildRafale() {
  const group = new THREE.Group();
  group.name = "rafale";
  const craft = new THREE.Group(); // what shakes a little in the turbulence (never once locked)
  group.add(craft);
  const airframe = new THREE.Group(); // the 015's frame
  airframe.rotation.y = -Math.PI / 2;
  airframe.scale.setScalar(S);
  airframe.position.set(...OFF);
  craft.add(airframe);
  const A = {};
  const anchorAt = (name, parent, p) => {
    const o = new THREE.Object3D();
    o.position.copy(p);
    parent.add(o);
    A[name] = o;
    return o;
  };

  /* ── materials: the paint mid, the dark (intakes, nozzles' depth, cockpit), the light (probe, missiles) ── */
  const PAINT = paint(0x66717a);
  const PAINT_RADOME = paint(0x606b74, { rough: 0.5 });
  const DARK = solid(0x1b2024, { rough: 0.85, env: 0.5 });
  const NOZ = solid(0x6c6f72, { rough: 0.42, metal: 0.45, env: 1.1 });
  const NOZ_IN = solid(0x2d3135, { rough: 0.6, metal: 0.3, env: 0.7 });
  const MISSILE = paint(0xc9ccce, { rough: 0.5 });
  // the canopy: smoked glass with a SMALL sun glint (a full-strength specular on the dome bloomed into a white blob)
  const CANOPY_M = new THREE.MeshPhysicalMaterial({ color: 0x2f3840, roughness: 0.22, metalness: 0, specularIntensity: 0.22, envMapIntensity: 0.1, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  Object.assign(CANOPY_M.userData, { base: 0.45, transparent: true, depthWrite: false });
  CANOPY_M.userData.finish = false;
  const FRAME = solid(0x3a4046, { rough: 0.5, metal: 0.3 });
  const SUIT = solid(0x3c4247, { rough: 0.8, env: 0.6 });
  const HELMET = solid(0x8f959a, { rough: 0.45, metal: 0.1, env: 1 });
  const VISOR = solid(0x111417, { rough: 0.1, metal: 0.2, env: 1.4 });

  // the X-ray of the same surfaces (the 015's numbers)
  const fx = {
    hull: glass(BRAND.ink, { base: 0, rim: 0.12, power: 3, edge: 0.32, spec: 0, through: 0.22 }),
    wings: glass(BRAND.ink, { base: 0.002, rim: 0.045, power: 3, edge: 0.07, spec: 0, through: 0.2 }),
    canopy: glass(BRAND.ink, { base: 0, rim: 0.2, power: 3, edge: 0.5, spec: 0.7, through: 0.3 }),
  };
  const hull = makePart("hull"); // every painted surface: `jetSkin` fades it
  airframe.add(hull);
  const xray = new THREE.Group();
  airframe.add(xray);
  const panes = [];
  /** One surface, twice: painted (in `hull`) and in glass (in `xray`). */
  const surface = (geo, mat, glassMat = fx.hull, pos, rot) => {
    const mesh = addMesh(hull, geo, mat, { edges: false, pos, rot });
    mesh.castShadow = true;
    if (glassMat) {
      const g = new THREE.Mesh(geo, glassMat);
      if (pos) g.position.set(...pos);
      if (rot) g.rotation.set(...rot);
      xray.add(g);
      panes.push(g);
    }
    return mesh;
  };

  /* ── the fuselage: one skin, open where the canopy sits; the radome a hair darker ── */
  const zs = (() => {
    const breaks = [...Object.values(CANOPY), 640];
    const list = [NOSE_Z - 3, NOSE_Z - 8, -640, -652, ...breaks];
    for (let z = NOSE_Z; z > -640; z -= 12) if (!breaks.some((b) => Math.abs(b - z) < 5)) list.push(z);
    return [...new Set(list)].sort((a, b) => b - a);
  })();
  const rings = zs.map(bodyRing);
  const iRadome = zs.indexOf(640);
  surface(skin(rings.slice(0, iRadome + 1), { wrap: true }), PAINT_RADOME);
  const rest = zs.slice(iRadome);
  surface(skin(rings.slice(iRadome), { wrap: true, keep: (i, j) => !(rest[i] <= CANOPY.front && rest[i + 1] >= CANOPY.rear && j >= SILL && j < AROUND / 2 - SILL) }), PAINT);

  /* ── the engine pods and their intakes (dark mouths under the canards), the two nozzles ── */
  const podZ = [];
  for (let z = POD[0][0]; z > POD.at(-1)[0]; z -= 25) podZ.push(z);
  podZ.push(POD.at(-1)[0]);
  for (const side of [1, -1]) {
    surface(skin(podZ.map((z) => podRing(z, side)), { wrap: true }), PAINT);
    // the lip turns in, then the duct is dark
    const lip = skin([podRing(345, side), podRing(343, side, 40, 3.5), podRing(330, side, 40, 5)], { wrap: true });
    surface(lip, PAINT, null);
    surface(cap(podRing(330, side, 40, 5)), DARK, null);
  }
  const depth = TAIL_Z - NOZZLE.from;
  const ringGeo = lathe([[33.4, 0], [NOZZLE.r, 0], [34.6, -depth * 0.5], [NOZZLE.lip, -depth], [27.2, -depth], [30.6, -depth * 0.42], [33.4, 0]], 64, { bevel: 0.8, round: 1 }).rotateX(-Math.PI / 2);
  const coneGeo = lathe([[0.1, 22], [9, 8], [12, 0], [0.1, 0]], 32, { bevel: 0.6 }).rotateX(-Math.PI / 2);
  for (const side of [1, -1]) {
    const at = [side * NOZZLE.x, NOZZLE.y, NOZZLE.from];
    surface(ringGeo, NOZ, fx.hull, at);
    addMesh(hull, new THREE.CircleGeometry(30, 48), NOZ_IN, { pos: [side * NOZZLE.x, NOZZLE.y, NOZZLE.from - 30], rot: [0, Math.PI, 0], edges: false });
    addMesh(hull, coneGeo, DARK, { pos: [side * NOZZLE.x, NOZZLE.y, NOZZLE.from - 30], edges: false });
  }

  /* ── wings, canards, fin, the wing-tip missiles on their rails ── */
  const wing = aerofoil(WING);
  const canard = aerofoil(CANARD, { thick: 0.05, steps: 4 });
  const missile = new THREE.CapsuleGeometry(8, 290, 6, 20).rotateX(Math.PI / 2);
  const fins = [box(42, 1.4, 20, 0.5), box(1.4, 42, 20, 0.5)];
  for (const side of [1, -1]) {
    surface(side > 0 ? wing : wing.clone().scale(-1, 1, 1), PAINT, fx.wings);
    surface(side > 0 ? canard : canard.clone().scale(-1, 1, 1), PAINT, fx.wings);
    surface(missile, MISSILE, fx.hull, [side * 539, 190, -280]);
    surface(box(5, 9, 220, 1.5), PAINT, null, [side * 535, 196, -330]);
    for (const f of fins) surface(f, MISSILE, null, [side * 539, 190, -415], [0, 0, Math.PI / 4]);
  }
  surface(aerofoil(FIN, { thick: 0.04 }).rotateZ(Math.PI / 2), PAINT, fx.wings);
  surface(new THREE.CapsuleGeometry(8, 120, 6, 16).rotateX(Math.PI / 2), PAINT, fx.hull, [0, 528, -565]);
  // the optronics' bump ahead of the windscreen (OSF): a small dark eye that says « fighter » from the front
  surface(box(15, 12, 26, 5), DARK, null, [0, 250, 650]);

  /* ── the canopy: windscreen and ONE bubble, smoked; two arches; the cockpit under it, dark ── */
  const glassFront = patch(canopySurf(CANOPY.front, CANOPY.arch), [0, 1], [0, 1], 8, 28);
  const glassRear = patch(canopySurf(CANOPY.arch, CANOPY.rear), [0, 1], [0, 1], 26, 28);
  for (const g of [glassFront, glassRear]) {
    const m = addMesh(hull, g, CANOPY_M, { edges: false });
    m.renderOrder = 6;
    const x = new THREE.Mesh(g, fx.canopy);
    xray.add(x);
    panes.push(x);
  }
  const arc = (z, n = 28) => new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, k) => V(...onSection(section(z), A0 + ((Math.PI - 2 * A0) * k) / n))));
  addMesh(hull, new THREE.TubeGeometry(arc(CANOPY.arch), 48, 2.2, 8), FRAME, { edges: false });
  addMesh(hull, new THREE.TubeGeometry(arc(CANOPY.rear + 2), 48, 1.8, 8), FRAME, { edges: false });
  addMesh(hull, box(84, 6, 270, 2), DARK, { pos: [0, 196, 480], edges: false }); // the floor
  addMesh(hull, box(72, 16, 34, 6), DARK, { pos: [0, 244, 590], edges: false }); // the coaming
  for (const side of [1, -1]) addMesh(hull, box(14, 22, 200, 3), DARK, { pos: [side * 38, 226, 470], edges: false }); // the consoles

  /* ── « toi »: a solid, dark silhouette, helmet on, in a seat reclined 27° ── */
  const pilot = makePart("pilot");
  airframe.add(pilot);
  const recline = 27 * (Math.PI / 180);
  const back = V(0, Math.cos(recline), -Math.sin(recline));
  const hips = V(0, 214, 506);
  const seat = addMesh(pilot, box(46, 74, 9, 3), SUIT, { edges: false });
  seat.position.copy(hips).addScaledVector(back, 36).add(V(0, 0, -16));
  seat.rotation.x = recline;
  const torso = addMesh(pilot, new THREE.CapsuleGeometry(14, 30, 4, 16), SUIT, { edges: false });
  torso.scale.set(1.45, 1, 1);
  torso.position.copy(hips).addScaledVector(back, 38);
  torso.rotation.x = recline;
  const helmetAt = hips.clone().addScaledVector(back, 78).add(V(0, 0, 4));
  const helmet = addMesh(pilot, new THREE.SphereGeometry(13.5, 32, 20), HELMET, { edges: false });
  helmet.position.copy(helmetAt);
  const visor = addMesh(pilot, new THREE.SphereGeometry(13.9, 32, 12, -Math.PI * 0.32, Math.PI * 0.64, Math.PI * 0.36, Math.PI * 0.3), VISOR, { edges: false });
  visor.position.copy(helmetAt);

  /* ── the fine lines of the X-ray (the 015's): frames, keel, spars, outlines ── */
  const frames = [];
  const outline = [];
  const run = (list, pts, closed = false) => {
    for (let i = 0; i < pts.length - 1; i++) list.push(...pts[i], ...pts[i + 1]);
    if (closed) list.push(...pts.at(-1), ...pts[0]);
  };
  for (const z of [720, 150, 0, -200, -400, -540]) run(frames, bodyRing(z).filter((_, j) => j % 2 === 0), true);
  for (const j of [0, AROUND / 2, (AROUND * 3) / 4]) run(frames, rings.map((ring) => ring[j]));
  run(frames, rings.filter((_, i) => zs[i] >= CANOPY.front).map((ring) => ring[AROUND / 4]));
  run(frames, rings.filter((_, i) => zs[i] <= CANOPY.rear).map((ring) => ring[AROUND / 4]));
  for (const side of [1, -1]) {
    run(outline, podRing(POD[0][0], side), true);
    run(frames, podRing(0, side).filter((_, j) => j % 2 === 0), true);
    for (const s of [WING, CANARD]) {
      const { root, tip } = s;
      const [x0, y0, x1, y1] = [side * root[0], root[1], side * tip[0], tip[1]];
      run(outline, [[x0, y0, root[2]], [x1, y1, tip[2]], [x1, y1, tip[3]], [x0, y0, root[3]]]);
      for (const f of s === WING ? [0.34, 0.6, 0.84] : [0.5]) run(frames, [[x0, y0, lerp(root[2], root[3], f)], [x1, y1, lerp(tip[2], tip[3], f)]]);
    }
  }
  run(outline, [[0, FIN.root[0], FIN.root[2]], [0, FIN.tip[0], FIN.tip[2]], [0, FIN.tip[0], FIN.tip[3]], [0, FIN.root[0], FIN.root[3]]]);
  const segments = (list, material) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(list);
    const lines = new LineSegments2(geo, material);
    lines.frustumCulled = false;
    lines.renderOrder = 2;
    xray.add(lines);
    return lines;
  };
  const framesMat = lineMat(BRAND.ink, 1.9, { opacity: 0.3 });
  const outlineMat = lineMat(BRAND.ink, 2.3, { opacity: 0.8 });
  segments(frames, framesMat);
  segments(outline, outlineMat);
  asShell([...panes], 20);

  /* ── inside, in X-ray only: the fuselage tanks (a dark tub seen from inside) and the fuel, veille ── */
  const tankPart = makePart("tank");
  airframe.add(tankPart);
  const TANK = { z0: -230, z1: 330, w: 68, y0: 202, h: 66 };
  const tankGeo = box(TANK.w, TANK.h, TANK.z1 - TANK.z0, 10);
  const tankMat = solid(0x2a3035, { rough: 0.85, env: 0.5 });
  tankMat.side = THREE.BackSide;
  addMesh(tankPart, tankGeo, tankMat, { pos: [0, TANK.y0 + TANK.h / 2, (TANK.z0 + TANK.z1) / 2], edgeColor: BRAND.ink, edgeOpacity: 0.55, edgeWidth: 1.8 });
  const fuelMat = glow(BRAND.veille, 0.9, { opacity: 0.85 });
  const fuel = new THREE.Mesh(box(TANK.w - 5, TANK.h - 5, TANK.z1 - TANK.z0 - 5, 8).translate(0, (TANK.h - 5) / 2, 0), fuelMat);
  fuel.position.set(0, TANK.y0 + 2.5, (TANK.z0 + TANK.z1) / 2);
  airframe.add(fuel);
  // the thread of fuel: probe tip → root → under the skin → the tanks' front (dashes that run, ≤ 1/7 of a period a frame)
  const thread = fatLine(
    [TIP15, ROOT15, [-30, 236, 590], [-18, 232, 480], [0, TANK.y0 + TANK.h - 8, TANK.z1 - 4]].map((p) => ours(p).toArray()),
    { color: BRAND.veille, width: 3.4, dashed: true, dashSize: 14, gapSize: 9, opacity: 0, hdr: 1.3 },
  );
  craft.add(thread);

  /* ── the probe: a teardrop fairing on the right shoulder, a light tube, the nozzle and its poppet ── */
  const root = ours(ROOT15);
  const dir = root.clone().negate().normalize(); // root → tip (the tip is our origin)
  const L = root.length();
  const probe = new THREE.Group();
  probe.position.copy(root);
  probe.quaternion.setFromUnitVectors(UP, dir);
  craft.add(probe);
  const probePart = makePart("probe");
  probe.add(probePart);
  const PROBE = solid(0xc3c8cb, { rough: 0.42, metal: 0.25, env: 1.1 });
  const HEAD = solid(0xd9dcdd, { rough: 0.3, metal: 0.4, env: 1.25 });
  HEAD.emissive = new THREE.Color(0);
  const r = RAFALE.probe.r;
  addMesh(probePart, lathe([[0.1, -54], [6, -46], [10.5, -30], [11, -15], [9.2, 0], [r + 0.4, 22], [r, 34]], 40, { bevel: 0 }), PAINT, { edges: false });
  addMesh(probePart, lathe([[0.1, 20], [r, 20], [r, L - 26], [0.1, L - 26]], 40, { bevel: 0.5 }), PROBE, { edgeOpacity: 0.35 });
  addMesh(probePart, lathe([[0.1, L - 27], [r + 0.3, L - 27], [7.6, L - 22], [7.6, L - 11], [6.6, L - 6], [5, L - 2.2], [3.6, L - 1.2], [0.1, L - 1.2]], 48, { bevel: 0.4, round: 2 }), HEAD, { edgeOpacity: 0.4 });
  const poppet = addMesh(probePart, cyl(3.4, 3, 0.6, 32), HEAD, { edges: false });
  const POPPET_Y = L - 0.6;
  poppet.position.y = POPPET_Y;

  /* ── the bow wave: four ink arcs born at the radome, spreading ahead and aside ── */
  const noseAt = ours([0, NOSE_Y, NOSE_Z]);
  const unitU = [];
  for (let k = 0; k <= 40; k++) {
    const t = -1.35 + (2.7 * k) / 40;
    unitU.push([-1 + t * t, 0, t]);
  }
  const waves = [];
  for (let i = 0; i < 4; i++) {
    const w = fatLine(unitU, { color: BRAND.ink, width: 3.2, opacity: 0 });
    w.position.copy(noseAt);
    w.visible = false;
    w.frustumCulled = false;
    craft.add(w);
    waves.push(w);
  }

  /* ── the pedestrian: the kit's glass figure, on a walkway fixed in the world ── */
  const walker = makeFigure({});
  walker.group.position.set(...WALKER.at);
  walker.group.rotation.y = WALKER.heading < 0 ? -Math.PI / 2 : Math.PI / 2; // it faces −x (the flight)
  walker.flesh.transparent = true;
  group.add(walker.group);
  const walkway = new THREE.Group();
  walkway.position.set(0, WALKER.at[1], WALKER.at[2]);
  group.add(walkway);
  const walkLine = [];
  for (let x = -700; x < 1100; x += 40) walkLine.push(x, 0, 0, x + 40, 0, 0);
  for (let x = -700; x <= 1100; x += 50) walkLine.push(x, 0, -14, x, 0, 14);
  const walkGeo = new LineSegmentsGeometry();
  walkGeo.setPositions(walkLine);
  const walkMat = lineMat(BRAND.ink, 2, { opacity: 0 });
  const walkLines = new LineSegments2(walkGeo, walkMat);
  walkLines.frustumCulled = false;
  walkway.add(walkLines);
  const footL = V();
  const footR = V();
  const handL = V();
  const handR = V();
  const BEND = V(0, 0, 1);
  const TOE = V(0, 0, 1);

  /* ── anchors ── */
  anchorAt("tip", craft, V(0, 0, 0));
  anchorAt("probe", craft, root.clone().multiplyScalar(0.5));
  anchorAt("nose", craft, noseAt);
  anchorAt("canopy", craft, ours(helmetAt.toArray()));
  anchorAt("tank", craft, ours([0, TANK.y0 + TANK.h / 2, (TANK.z0 + TANK.z1) / 2]));
  anchorAt("walker", group, V(WALKER.at[0], WALKER.at[1] + 175, WALKER.at[2]));
  anchorAt("tail", craft, ours([0, NOZZLE.y, TAIL_Z]));

  let lastSkin = -1;
  return {
    group, A,
    update(P, time, px) {
      void px; void P.mood;
      // the turbulence: a few centimetres, its phase read off the metres flown (still when time stops)
      const t = P.flown / FLIGHT.ms;
      const shake = P.turb * (1 - clamp01(P.contact));
      craft.position.y = shake * (2.2 * Math.sin(2.1 * t) + 1.1 * Math.sin(3.9 * t + 1.3));
      craft.position.z = shake * 1.2 * Math.sin(1.7 * t + 0.4);
      craft.rotation.x = shake * 0.004 * Math.sin(1.4 * t + 0.5);

      // paint ↔ X-ray
      const k = clamp01(P.jetSkin);
      if (k !== lastSkin) {
        lastSkin = k;
        setPartOpacity(hull, k);
        const x = 1 - k;
        xray.visible = x > 0.004;
        fx.hull.uniforms.uAmount.value = x;
        fx.wings.uniforms.uAmount.value = x;
        fx.canopy.uniforms.uAmount.value = x;
        framesMat.opacity = 0.3 * x;
        outlineMat.opacity = 0.8 * x;
        setPartOpacity(tankPart, x);
      }
      const x = 1 - k;
      fuel.visible = x > 0.004 && P.tank > 0.004;
      fuel.scale.y = Math.max(0.01, clamp01(P.tank));
      fuelMat.opacity = 0.85 * x;
      const pour = clamp01(P.flow) * clamp01(P.contact) * x;
      thread.visible = pour > 0.004;
      thread.material.opacity = pour;
      thread.material.dashOffset = -time * 60;

      // the pilot
      const pv = clamp01(P.pilot);
      setPartOpacity(pilot, pv);

      // the nozzle: the poppet backs in with the valve; locked and open, it glows faintly veille
      const v = clamp01(P.valve);
      poppet.position.y = POPPET_Y - 2.6 * v;
      HEAD.emissive.copy(VEILLE).multiplyScalar(0.3 * v * clamp01(P.contact));

      // the bow wave: arcs born at the radome, one after the other, spreading ahead and aside
      const b = clamp01(P.bow);
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i];
        const u = (time * 0.5 + i / waves.length) % 1;
        const a = b * (0.35 + 0.65 * u);
        w.visible = b > 0.004;
        w.material.opacity = 0.85 * b * Math.pow(Math.sin(Math.PI * u), 0.8);
        w.scale.set(18 + 150 * a, 1, 45 + 165 * a);
      }

      // the pedestrian
      const wv = clamp01(P.walker);
      walker.group.visible = wv > 0.02;
      walkLines.visible = wv > 0.02;
      walkway.position.x = -group.position.x; // its ticks stay in the world while the Rafale advances
      walkMat.opacity = 0.5 * wv;
      if (wv > 0.02) {
        walker.body.uniforms.uAmount.value = wv;
        walker.flesh.opacity = wv;
        const ph = (P.walk / 1.4) * Math.PI * 2;
        const sw = Math.sin(ph);
        const cw = Math.cos(ph);
        walker.leg("L", footL.set(8.6, 8 + 6 * Math.max(0, cw), 33 * sw), BEND, TOE); // the foot swinging forward lifts
        walker.leg("R", footR.set(-8.6, 8 + 6 * Math.max(0, -cw), -33 * sw), BEND, TOE);
        walker.reach("L", handL.set(19, 88, -17 * sw));
        walker.reach("R", handR.set(-19, 88, 17 * sw));
        walker.group.position.y = WALKER.at[1] - 3 + 1.6 * Math.abs(cw);
      }
    },
  };
}
