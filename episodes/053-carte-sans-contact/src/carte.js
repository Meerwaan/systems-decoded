// DOSSIER 053 — Carte sans contact : THE CARD, the system (solid), built against the architect's contract (docs/053-decors.md).
// Card frame (plan.js → CARD): origin at the card's centre (mid-thickness), long side x, short side y, FRONT (+z: the gold module).
//
// What it is, at true scale (ID-1, 85.60 × 53.98 × 0.76 mm):
//   · five laminated sheets, back to front: the back film (and its magnetic stripe), a printed core, THE INLAY (the
//     lightest grey: the coil lies on it), a printed core, the front film. The two front sheets are milled through
//     where the module sits. Three greys: the films darkest, the cores mid, the inlay light.
//   · the coil: ONE wire that runs round the card near its edge — drawn as four turns, never counted — its outer end
//     bridging over the turns to one pad under the module, its inner end to the other.
//   · the module: eight gold contacts and their grooves, the only gold of the film. Under it, IN it: the chip.
// What is not an object is drawn veille ON its conductor — the light that runs round the coil, the current, the
// command arriving, the answer in jolts — and the card NEVER emits: no ring ever leaves it.
//
//   buildCard() → { root, parts, A, update(p, time, px) }
//   parts = { back, coreBack, inlay, coreFront, front, module, chip } — each with its own materials (setPartOpacity)
//   A (anchors, card frame, they follow the exploded view): centre, coil (the coil's right side), module, chip, edge (top edge's middle)
//   p = { explode, see, coil, flow, chip, pulse, dip, litCoil, litModule, litChip }:
//     explode   0 assembled → 1 apart along +z (bench: up): the sheets thicken a little so their edges read, the module
//               highest, the chip just under it — ONE vertical frame
//     see       0 opaque → 1 the front film and both cores turn to glass (edges kept): the coil and the module show through
//     coil      0 → 1 a head of light runs round the coil, turn after turn from the edge inward; 1 the whole coil glows (≤ 2.5)
//     flow      0–1 the current: bright dashes running along the wire to the module (and up to it, on the exploded view)
//     chip      0.08 asleep (a night-light) → 1 awake (a light that has a place: a core and a soft tail)
//     pulse     0 → 1 the terminal's command arriving: a train of small waves of light running along the coil
//     dip       0 → 1 THE ANSWER: progress through the reply's bits (BITS, shared with terminal.js) — the coil drops
//               sharply on every « 1 »; nothing leaves the card
//     litCoil, litModule, litChip   the part the voice names glows faintly (veille)
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glass, glow, setGlow, plate, lineMat, anchor, mergeGeometries } from "@kit/build3d.js";
import { CARD } from "./plan.js";

/** THE REPLY, as bits: the same fixed pattern as the terminal's (terminal.js reads the same `dip`): a « 1 » brakes the
 *  field from BIT_ON[0] to BIT_ON[1] of its slot. dip 0.3 → three jolts, 0.5 → four, 1 → seven. */
export const BITS = [1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0];
export const BIT_ON = [0.12, 0.62];

const VEILLE = new THREE.Color(BRAND.veille);
const WHITE = new THREE.Color(0xffffff);
const COPPER = new THREE.Color(0x6e4126); // the wire at rest: dark copper on the light inlay
const { w: W, h: H, t: T, r: R } = CARD;
const M = CARD.module;
const PITCH = 0.12; // the DRAWN pitch of the turns (plan.js says 0.07: at 0.07 they melt into one band on the exploded view)
const TURNS = 4; // drawn, never counted
const WIRE = 0.032; // the drawn wire, cm: its screen width follows the camera, kept within [MIN_PX, MAX_PX]
const MIN_PX = 2.2;
const MAX_PX = 7;
// where each part rises (cm along +z). The chip rides just under the module: at plan.js's 2.45 the front sheets hide it
// from every three-quarter view (docs/journal/053-carte.md → « À changer ailleurs »)
const CHIP_LIFT = 4.85;
const LIFT = { ...CARD.explode, chip: CHIP_LIFT };
// each part leaves in its own window of `explode` (the top first), and settles with a hint of weight
const STAGGER = { back: [0, 1], coreBack: [0.3, 0.62], inlay: [0.22, 0.62], coreFront: [0.14, 0.62], front: [0.07, 0.62], module: [0, 0.62], chip: [0.1, 0.64] };

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const settle = (u) => {
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return e + Math.sin(Math.PI * u) * Math.sin(Math.PI * u) * 0.05 * (u > 0.5 ? 1 : 0.25);
};

/** A rounded rectangle [x0, y0] → [x1, y1], corner radii [bottom-left, bottom-right, top-right, top-left] (or one). */
function rr(x0, y0, x1, y1, r, path = new THREE.Shape()) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  path.moveTo(x0 + a, y0);
  path.lineTo(x1 - b, y0);
  if (b) path.absarc(x1 - b, y0 + b, b, -Math.PI / 2, 0);
  path.lineTo(x1, y1 - c);
  if (c) path.absarc(x1 - c, y1 - c, c, 0, Math.PI / 2);
  path.lineTo(x0 + d, y1);
  if (d) path.absarc(x0 + d, y1 - d, d, Math.PI / 2, Math.PI);
  path.lineTo(x0, y0 + a);
  if (a) path.absarc(x0 + a, y0 + a, a, Math.PI, 1.5 * Math.PI);
  return path;
}

/** The point at fraction f of a rounded rectangle's perimeter (half sizes hx, hy, corner r), starting at the middle of
 *  its left side and going down (counter-clockwise seen from the front). */
function rrPoint(hx, hy, r, f) {
  const a = hy - r;
  const b = hx - r;
  const q = (Math.PI * r) / 2;
  const L = 4 * a + 4 * b + 4 * q;
  let s = (f - Math.floor(f)) * L;
  const arc = (cx, cy, from) => {
    const ang = from + (s / q) * (Math.PI / 2);
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };
  if (s < a) return [-hx, -s];
  s -= a;
  if (s < q) return arc(-b, -a, Math.PI);
  s -= q;
  if (s < 2 * b) return [-b + s, -hy];
  s -= 2 * b;
  if (s < q) return arc(b, -a, 1.5 * Math.PI);
  s -= q;
  if (s < 2 * a) return [hx, -a + s];
  s -= 2 * a;
  if (s < q) return arc(b, a, 0);
  s -= q;
  if (s < 2 * b) return [b - s, hy];
  s -= 2 * b;
  if (s < q) return arc(-b, a, Math.PI / 2);
  s -= q;
  return [-hx, a - s];
}
const perimeter = (hx, hy, r) => 4 * (hy - r) + 4 * (hx - r) + 2 * Math.PI * r;

/** The halo of a light: a bright core and a long soft tail (one texture, made once). */
let HALO = null;
function haloTexture() {
  if (HALO) return HALO;
  const N = 64;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (x + 0.5) / N - 0.5;
      const dy = (y + 0.5) / N - 0.5;
      const rr2 = Math.sqrt(dx * dx + dy * dy) * 2;
      const a = (Math.exp(-((rr2 / 0.16) ** 2)) * 0.75 + Math.exp(-((rr2 / 0.5) ** 2)) * 0.25) * (1 - smooth(0.82, 1, rr2));
      const i = (y * N + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(255 * clamp01(a));
    }
  }
  HALO = new THREE.DataTexture(data, N, N);
  HALO.magFilter = THREE.LinearFilter;
  HALO.minFilter = THREE.LinearFilter;
  HALO.needsUpdate = true;
  return HALO;
}
/** A halo lying flat in the card's plane: a camera-facing sprite would cut through the gold module at a raking view. */
function haloDisc(size) {
  const mat = new THREE.MeshBasicMaterial({ map: haloTexture(), color: 0x000000, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  s.renderOrder = 6;
  return s;
}

/** A polyline whose colour is written per vertex every frame (no allocation: the colour buffer is rewritten in place).
 *  `wire` (cm) > 0: its screen width follows the camera, kept within [MIN_PX, MAX_PX] — a wire at true scale far away,
 *  never thinner than 2.2 px. */
function colourLine(points, { width = 2.4, wire = 0 } = {}) {
  const geo = new LineGeometry();
  geo.setPositions(points.flat());
  geo.setColors(new Array(points.length * 3).fill(0));
  const mat = lineMat(0xffffff, width, { vertexColors: true });
  const line = new Line2(geo, mat);
  line.renderOrder = 3;
  line.frustumCulled = false;
  if (wire > 0) {
    const base = line.onBeforeRender;
    const at = new THREE.Vector3();
    const eye = new THREE.Vector3();
    line.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
      base.call(this, renderer, scene, camera, geometry, material, group);
      at.setFromMatrixPosition(this.matrixWorld);
      eye.setFromMatrixPosition(camera.matrixWorld);
      const dist = Math.max(0.5, at.distanceTo(eye));
      const perCm = material.resolution.y / (2 * Math.tan(((camera.fov || 30) * Math.PI) / 360)) / dist;
      material.linewidth = Math.min(MAX_PX, Math.max(MIN_PX, wire * perCm));
    };
  }
  const buf = geo.attributes.instanceColorStart.data;
  const n = points.length;
  const set = (i, r, g, b) => {
    const a = buf.array;
    if (i < n - 1) {
      a[i * 6] = r;
      a[i * 6 + 1] = g;
      a[i * 6 + 2] = b;
    }
    if (i > 0) {
      a[(i - 1) * 6 + 3] = r;
      a[(i - 1) * 6 + 4] = g;
      a[(i - 1) * 6 + 5] = b;
    }
  };
  return { line, mat, n, set, done: () => (buf.needsUpdate = true) };
}

/** Fade one material (what setPartOpacity does, for one material, from the part's own opacity). */
function fade(mat, a) {
  mat.opacity = mat.userData.base * a;
  const transparent = mat.userData.transparent || a < 0.999;
  if (mat.transparent !== transparent) {
    mat.transparent = transparent;
    mat.needsUpdate = true;
  }
  mat.depthWrite = mat.userData.depthWrite && a > 0.55;
}

export function buildCard() {
  const root = new THREE.Group();
  const parts = {};

  /* ── the five sheets ── */
  const layer = {};
  {
    let z = -T / 2;
    for (const L of CARD.layers) {
      layer[L.id] = { t: L.t, z0: z + L.t / 2 };
      z += L.t;
    }
  }
  const inlayTop0 = layer.inlay.z0 + layer.inlay.t / 2;
  const cavity = () => rr(M.x - M.w / 2 - 0.005, M.y - M.h / 2 - 0.005, M.x + M.w / 2 + 0.005, M.y + M.h / 2 + 0.005, 0.125, new THREE.Path());
  const outline = (hole) => {
    const s = rr(-W / 2, -H / 2, W / 2, H / 2, R);
    if (hole) s.holes.push(cavity());
    return s;
  };
  // the sheets: three greys (films darkest, cores mid, the inlay light); `rest` = how much of their outline shows when
  // the card is whole (the inner ones are sandwiched: a stack of ten outlines at the card's rim is a smudge)
  const SPEC = {
    back: { color: 0x171a1e, rough: 0.84, env: 0.25, rest: 0.55 },
    coreBack: { color: 0x474e57, rough: 0.86, env: 0.3, see: true, rest: 0 },
    inlay: { color: 0x959ca4, rough: 0.8, env: 0.5, rest: 0 },
    coreFront: { color: 0x474e57, rough: 0.86, env: 0.3, see: true, hole: true, rest: 0 },
    front: { color: 0x1b1f23, rough: 0.84, env: 0.25, see: true, hole: true, rest: 0.9 },
  };
  const sheets = [];
  for (const L of CARD.layers) {
    const spec = SPEC[L.id];
    const part = makePart(L.id);
    const { t, z0 } = layer[L.id];
    const geo = plate(outline(spec.hole), t, { bevel: Math.min(0.004, t / 2.5), round: 2, curveSegments: 10 }).translate(0, 0, -t / 2);
    const mat = solid(spec.color, { rough: spec.rough, metal: 0.05, coat: spec.coat ?? 0, coatRough: 0.6, env: spec.env ?? 0.4 });
    mat.userData.finish = false; // a machining grain on a laminated sheet reads as ripples on water
    const mesh = addMesh(part, geo, mat, { pos: [0, 0, z0], threshold: 40, edgeWidth: 1.8 });
    const edgeMat = mesh.children[0].material;
    let gl = null;
    if (spec.see) {
      // its glass twin: the X-ray of the sheet, its chants catch the light
      const gmat = glass(BRAND.ink, { base: 0.01, rim: 0.22, power: 2.6, edge: 0.55 });
      gl = new THREE.Mesh(geo, gmat); // not in the part's materials: setPartOpacity knows nothing of glass
      gl.position.z = z0;
      gl.renderOrder = 12;
      part.add(gl);
    }
    // on the exploded view each sheet thickens, so that its chant is a band, not a hairline
    const grow = Math.max(4, 0.05 / t);
    sheets.push({ id: L.id, part, mesh, mat, edgeMat, edgeBase: edgeMat.userData.base, gl, see: !!spec.see, rest: spec.rest, grow, t, z0 });
    root.add(part);
    parts[L.id] = part;
  }
  const S = Object.fromEntries(sheets.map((s) => [s.id, s]));

  // the back film's magnetic stripe (ISO 7811: ≈ 12.7 mm wide, ≈ 5.5 mm from the top edge), on its outer face
  const stripeMat = solid(0x0c0e10, { rough: 0.22, metal: 0.2, coat: 0.6 });
  const stripe = addMesh(parts.back, plate(rr(-W / 2, H / 2 - 0.55 - 1.27, W / 2, H / 2 - 0.55, 0), 0.003, { bevel: 0.001 }).translate(0, 0, -0.003), stripeMat, { edges: false });
  stripe.position.z = -T / 2 - 0.0004;
  stripeMat.userData.finish = false;

  /* ── the coil, on the inlay: ONE wire ── */
  const top = new THREE.Group(); // the inlay's top face (it moves when the inlay thickens)
  parts.inlay.add(top);
  const LA = [M.x - 0.42, M.y - 0.3]; // the two pads under the module where the coil's ends land
  const LB = [M.x - 0.42, M.y + 0.3];
  const inset = CARD.coil.inset;
  const turnAt = (u) => {
    const o = inset + PITCH * u;
    return [W / 2 - o, H / 2 - o, Math.max(0.1, 0.36 - 0.06 * u)];
  };
  // the inner end stops on the left side at LB's height (coming down), so that its lead goes straight to LB
  const [ihx, ihy, ir] = turnAt(TURNS);
  const uEnd = TURNS - (LB[1] > 0 ? LB[1] : 0) / perimeter(ihx, ihy, ir);
  const pts = [];
  const sC = []; // where the coil's head of light reaches each vertex (−1: the bridge, lit when the coil is whole)
  const zW = 0.0015; // the wire, just on the inlay
  const zB = 0.008; // the bridge, over the turns
  // LA → the bridge over the turns → the outer end
  const [ohx] = turnAt(0);
  const bridge = [[LA[0], LA[1], zW], [LA[0] - 0.08, LA[1], zB]];
  for (let i = 1; i <= 10; i++) bridge.push([LA[0] - 0.08 + ((-ohx + 0.06 - (LA[0] - 0.08)) * i) / 10, LA[1], zB]);
  bridge.push([-ohx, LA[1], zW]);
  for (const p of bridge) {
    pts.push(p);
    sC.push(-1);
  }
  // the spiral, from the outer end inward, by arc length (≈ 0.055 cm a step)
  const STEPS = 1700;
  for (let i = 1; i <= STEPS; i++) {
    const u = (uEnd * i) / STEPS;
    const [hx, hy, r] = turnAt(u);
    const [x, y] = rrPoint(hx, hy, r, u);
    pts.push([x, y, zW]);
    sC.push((0.95 * u) / uEnd);
  }
  // the inner end → LB
  const last = pts[pts.length - 1];
  for (let i = 1; i <= 8; i++) {
    pts.push([last[0] + ((LB[0] - last[0]) * i) / 8, last[1] + ((LB[1] - last[1]) * i) / 8, zW]);
    sC.push(0.95 + (0.05 * i) / 8);
  }
  const len = new Float32Array(pts.length); // cm along the wire, for the dashes and the waves
  for (let i = 1; i < pts.length; i++) len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
  const sCoil = Float32Array.from(sC);
  const coil = colourLine(pts, { wire: WIRE });
  top.add(coil.line);
  parts.inlay.userData.part.mats.add(coil.mat);
  // the two copper pads the module lands on
  const padMat = solid(0x8a5634, { rough: 0.42, metal: 0.45, env: 1.1 });
  padMat.userData.finish = false;
  for (const [x, y] of [LA, LB]) addMesh(parts.inlay, plate(rr(x - 0.11, y - 0.11, x + 0.11, y + 0.11, 0.03), 0.004, { bevel: 0.0015 }), padMat, { edges: false }).userData.onTop = true;
  const pads = parts.inlay.children.filter((c) => c.userData.onTop);
  // on the exploded view, the current climbs from the pads to the module: two threads of dashes (shown with `flow`)
  const LINK_N = 28;
  const links = [LA, LB].map(([x, y]) => {
    const pl = [];
    for (let i = 0; i < LINK_N; i++) pl.push([0, 0, i / (LINK_N - 1)]);
    const l = colourLine(pl, { width: 3.6 });
    const g = new THREE.Group();
    g.position.set(x, y, zW);
    g.add(l.line);
    top.add(g);
    parts.inlay.userData.part.mats.add(l.mat);
    return { ...l, g };
  });

  /* ── the module: eight gold contacts and their grooves, in the cavity ── */
  parts.module = makePart("module");
  const modTop = T / 2 + 0.003;
  const modBottom = inlayTop0 + 0.001;
  const subMat = solid(0x15181b, { rough: 0.5, metal: 0.1 });
  addMesh(parts.module, plate(rr(M.x - M.w / 2, M.y - M.h / 2, M.x + M.w / 2, M.y + M.h / 2, 0.12), modTop - 0.007 - modBottom, { bevel: 0.002 }), subMat, { pos: [0, 0, modBottom], edgeWidth: 1.8, edgeOpacity: 0.7 });
  const gold = solid(0xc0903e, { rough: 0.52, metal: 0.4, env: 0.85 });
  gold.userData.finish = false;
  {
    const g = 0.045; // the grooves
    const hx = M.w / 2 - 0.02;
    const hy = M.h / 2 - 0.02;
    const rowH = (2 * hy - 3 * g) / 4;
    const geos = [];
    for (const side of [-1, 1]) {
      for (let row = 0; row < 4; row++) {
        const x0 = side < 0 ? -hx : g / 2;
        const x1 = side < 0 ? -g / 2 : hx;
        const y0 = -hy + row * (rowH + g);
        const y1 = y0 + rowH;
        const outer = 0.1;
        const rad = [
          row === 0 && side < 0 ? outer : 0.025,
          row === 0 && side > 0 ? outer : 0.025,
          row === 3 && side > 0 ? outer : 0.025,
          row === 3 && side < 0 ? outer : 0.025,
        ];
        geos.push(plate(rr(M.x + x0, M.y + y0, M.x + x1, M.y + y1, rad), 0.008, { bevel: 0.003, curveSegments: 6 }));
      }
    }
    addMesh(parts.module, mergeGeometries(geos), gold, { pos: [0, 0, modTop - 0.008], threshold: 40, edgeWidth: 1.8, edgeOpacity: 0.8 });
  }
  // named: a faint veille outline round the module
  const modRing = [];
  {
    const sh = rr(M.x - M.w / 2 - 0.05, M.y - M.h / 2 - 0.05, M.x + M.w / 2 + 0.05, M.y + M.h / 2 + 0.05, 0.16);
    for (const v of sh.getPoints(8)) modRing.push([v.x, v.y, modTop + 0.002]);
    modRing.push(modRing[0]);
  }
  const modLit = colourLine(modRing, { width: 2.6 });
  parts.module.add(modLit.line);
  parts.module.userData.part.mats.add(modLit.mat);
  root.add(parts.module);

  /* ── the chip: under the module, in it ── */
  parts.chip = makePart("chip");
  const C = CARD.chip;
  const chipZ = inlayTop0 - C.t / 2 - 0.001;
  const dieMat = solid(0x0b0c0e, { rough: 0.6, metal: 0.2, env: 0.3 });
  dieMat.userData.finish = false;
  addMesh(parts.chip, plate(rr(M.x - C.w / 2, M.y - C.h / 2, M.x + C.w / 2, M.y + C.h / 2, 0.01), C.t, { bevel: 0.003 }), dieMat, { pos: [0, 0, chipZ - C.t / 2], edgeOpacity: 0.95, edgeWidth: 2 });
  // its bond pads, round the edge of the die
  const bondMat = solid(0x9aa1a7, { rough: 0.35, metal: 0.4 });
  bondMat.userData.finish = false;
  {
    const geos = [];
    const e = C.w / 2 - 0.045;
    for (let i = 0; i < 4; i++) {
      const v = -e + (2 * e * i) / 3;
      for (const [x, y] of [[v, -e], [v, e], [-e, v], [e, v]]) if (Math.abs(x) < e + 1e-6 && Math.abs(y) < e + 1e-6 && (Math.abs(Math.abs(x) - e) < 1e-6 || Math.abs(Math.abs(y) - e) < 1e-6)) geos.push(plate(rr(M.x + x - 0.018, M.y + y - 0.018, M.x + x + 0.018, M.y + y + 0.018, 0.004), 0.003, { bevel: 0.001, curveSegments: 2 }));
    }
    addMesh(parts.chip, mergeGeometries(geos), bondMat, { pos: [0, 0, chipZ + C.t / 2], edges: false });
  }
  // its heart: a small square of light on the die, a halo, and (card whole) an aura that shows round the gold module
  const coreMat = glow(BRAND.veille, 0);
  const core = new THREE.Mesh(plate(rr(M.x - 0.085, M.y - 0.085, M.x + 0.085, M.y + 0.085, 0.015), 0.002, { bevel: 0.0008, curveSegments: 3 }), coreMat);
  core.position.z = chipZ + C.t / 2 + 0.0005;
  parts.chip.add(core);
  parts.chip.userData.part.mats.add(coreMat);
  const halo = haloDisc(1.25); // the die sits on its own light
  const aura = haloDisc(2.9); // card whole: under the module, it shows round it through the front sheets
  halo.position.set(M.x, M.y, chipZ - C.t / 2 - 0.0008);
  aura.position.set(M.x, M.y, inlayTop0 + 0.0006);
  parts.chip.add(halo, aura);
  const chipRing = [];
  {
    const a = C.w / 2 + 0.06;
    const sh = rr(M.x - a, M.y - a, M.x + a, M.y + a, 0.04);
    for (const v of sh.getPoints(4)) chipRing.push([v.x, v.y, chipZ + C.t / 2 + 0.002]);
    chipRing.push(chipRing[0]);
  }
  const chipLit = colourLine(chipRing, { width: 2.4 });
  parts.chip.add(chipLit.line);
  parts.chip.userData.part.mats.add(chipLit.mat);
  root.add(parts.chip);

  /* ── anchors ── */
  const [chx, chy] = turnAt(0);
  const A = {
    centre: anchor(parts.inlay, 0, 0, inlayTop0),
    coil: anchor(parts.inlay, chx, -0.45 * chy, inlayTop0),
    module: anchor(parts.module, M.x, M.y, modTop),
    chip: anchor(parts.chip, M.x, M.y, chipZ + C.t / 2),
    edge: anchor(parts.front, 0, H / 2, T / 2),
  };

  // what casts a shadow on the inlay once the card is open: nothing (the inlay is where everything happens)
  const above = [S.coreFront.mesh, S.front.mesh, ...parts.module.userData.part.meshes, ...parts.chip.userData.part.meshes];
  const ORDER = ["back", "coreBack", "inlay", "coreFront", "front", "module", "chip"];
  const DASH = 0.9; // cm: the current's dash period
  const RUN = 2.4; // cm/s: ≈ 1/11 of a period per frame at 30 fps (≤ 1/7)
  const NP = 5; // the command: five small waves
  const PSP = 0.055; // their spacing (fraction of the wire)

  return {
    root, parts, A,
    update(p, time, px) {
      void px;
      const k = clamp01(p.explode ?? 0);
      const see = clamp01(p.see ?? 0);
      const cl = clamp01(p.coil ?? 0);
      const flow = clamp01(p.flow ?? 0);
      const ch = Math.max(0, Math.min(1.2, p.chip ?? 0.08));
      const pulse = p.pulse ?? 0;
      const dip = p.dip ?? 0;
      const litCoil = clamp01(p.litCoil ?? 0);
      const litModule = clamp01(p.litModule ?? 0);
      const litChip = clamp01(p.litChip ?? 0);

      /* the exploded view */
      for (let i = 0; i < ORDER.length; i++) {
        const id = ORDER[i];
        const st = STAGGER[id];
        parts[id].position.z = LIFT[id] * settle(clamp01((k - st[0]) / st[1]));
      }
      const thick = smooth(0.05, 0.6, k);
      for (let i = 0; i < sheets.length; i++) {
        const s = sheets[i];
        const g = 1 + (s.grow - 1) * thick;
        s.mesh.scale.z = g;
        const op = s.part.userData.part.opacity;
        if (s.gl) {
          s.gl.scale.z = g;
          s.gl.material.uniforms.uAmount.value = see * op;
        }
        fade(s.mat, op * (s.see ? 1 - 0.9 * see : 1));
        s.edgeMat.opacity = s.edgeBase * op * (s.rest + (1 - s.rest) * Math.max(thick, s.see ? see : 0));
      }
      const inlayTop = layer.inlay.z0 + (layer.inlay.t / 2) * (1 + (S.inlay.grow - 1) * thick);
      top.position.z = inlayTop;
      for (let i = 0; i < pads.length; i++) pads[i].position.z = inlayTop;
      stripe.position.z = layer.back.z0 - (layer.back.t / 2) * (1 + (S.back.grow - 1) * thick) - 0.0004;
      for (let i = 0; i < above.length; i++) above[i].castShadow = k < 0.2;

      /* the answer: is a « 1 » braking the field right now? */
      let drop = 0;
      if (dip > 0 && dip < 1) {
        const q = dip * BITS.length;
        const b = Math.floor(q);
        const u = q - b;
        if (BITS[b]) drop = smooth(BIT_ON[0], BIT_ON[0] + 0.025, u) * (1 - smooth(BIT_ON[1] - 0.025, BIT_ON[1], u));
      }
      const dipK = 1 - 0.78 * drop;

      /* the coil: its light, written vertex by vertex */
      const hp = cl * 1.07; // the head (it leaves the wire's end when cl reaches 1)
      const moving = cl > 0.001 && cl < 0.999;
      const closed = smooth(0.93, 1, cl); // the bridge lights when the coil is whole
      const pOn = pulse > 0 && pulse < 1;
      const pHead = pulse * (1 + NP * PSP + 0.06) - 0.03;
      const pDim = pOn ? 1 - 0.6 * smooth(0, 0.06, pulse) * (1 - smooth(0.94, 1, pulse)) : 1; // the coil steps back so the waves read
      const shimmer = 0.35 * time;
      for (let i = 0; i < coil.n; i++) {
        const s = sCoil[i];
        let lit;
        let head = 0;
        if (s < 0) lit = closed;
        else {
          lit = 1 - smooth(hp - 0.03, hp, s);
          if (moving) {
            const x = (s - hp + 0.012) / 0.02;
            head = Math.exp(-x * x);
          }
        }
        const L = len[i];
        // alive even when it holds: a very slow ripple along the lit wire
        let I = lit * (1.3 + 0.12 * Math.sin(6.2832 * (L / 3 - shimmer))) + 1.9 * head;
        I *= (1 - 0.5 * flow) * pDim;
        let wh = 0.55 * head;
        if (flow > 0) {
          const d = L / DASH - (RUN / DASH) * time;
          const f = d - Math.floor(d);
          const dash = smooth(0, 0.07, f) * (1 - smooth(0.4, 0.47, f));
          I += flow * dash * 1.9;
          wh += 0.3 * flow * dash;
        }
        if (pOn && s >= 0) {
          let w = 0;
          for (let j = 0; j < NP; j++) {
            const x = (s - (pHead - j * PSP)) / 0.018;
            w += Math.exp(-x * x);
          }
          I += 1.9 * w;
          wh += 0.35 * Math.min(1, w);
        }
        I += 0.55 * litCoil * (1 - lit);
        I *= dipK;
        if (I > 2.5) I = 2.5;
        if (wh > 0.6) wh = 0.6;
        const rest = Math.max(0, 1 - 1.7 * I);
        coil.set(
          i,
          COPPER.r * rest + (VEILLE.r * (1 - wh) + WHITE.r * wh) * I,
          COPPER.g * rest + (VEILLE.g * (1 - wh) + WHITE.g * wh) * I,
          COPPER.b * rest + (VEILLE.b * (1 - wh) + WHITE.b * wh) * I,
        );
      }
      coil.done();

      /* the threads up to the module (exploded view, with the current) */
      const span = parts.module.position.z + modBottom - (parts.inlay.position.z + inlayTop + zW);
      const showLinks = flow > 0.01 && span > 0.3;
      for (let j = 0; j < links.length; j++) {
        const l = links[j];
        l.g.visible = showLinks;
        if (!showLinks) continue;
        l.g.scale.z = span;
        for (let i = 0; i < l.n; i++) {
          const zf = i / (l.n - 1);
          const d = (zf * span) / DASH - (RUN / DASH) * time - 0.37 * j;
          const f = d - Math.floor(d);
          const dash = smooth(0, 0.07, f) * (1 - smooth(0.4, 0.47, f));
          const I = flow * (0.35 + 1.6 * dash) * smooth(0, 0.08, zf) * dipK;
          l.set(i, VEILLE.r * I + 0.3 * dash * I, VEILLE.g * I + 0.3 * dash * I, VEILLE.b * I + 0.3 * dash * I);
        }
        l.done();
      }

      /* the module named */
      modLit.line.visible = litModule > 0.01;
      if (modLit.line.visible) {
        const I = 1.3 * litModule;
        for (let i = 0; i < modLit.n; i++) modLit.set(i, VEILLE.r * I, VEILLE.g * I, VEILLE.b * I);
        modLit.done();
      }

      /* the chip: a night-light → awake; it flicks with the bits it sends */
      const breath = 1 + 0.06 * Math.sin(6.2832 * 0.45 * time);
      const awake = ch * breath + 0.45 * drop * (ch > 0.5 ? 1 : 0);
      setGlow(coreMat, Math.min(2.4, 0.15 + 2.1 * Math.pow(Math.min(1, awake), 0.8) + 0.4 * litChip));
      halo.material.color.copy(VEILLE).multiplyScalar(0.95 * awake);
      aura.material.color.copy(VEILLE).multiplyScalar(3 * awake * (1 - smooth(0.02, 0.25, k)));
      halo.visible = awake > 0.01;
      aura.visible = awake > 0.01 && k < 0.25;
      chipLit.line.visible = litChip > 0.01;
      if (chipLit.line.visible) {
        const I = 1.3 * litChip;
        for (let i = 0; i < chipLit.n; i++) chipLit.set(i, VEILLE.r * I, VEILLE.g * I, VEILLE.b * I);
        chipLit.done();
      }
    },
  };
}
