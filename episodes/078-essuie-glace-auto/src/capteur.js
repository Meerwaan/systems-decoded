// DOSSIER 078 — THE RAIN SENSOR, THE MIRROR, THE ECU AND ITS WIRE (the system: solid, painted). Brief:
// docs/078-decors.md › capteur.js; journal docs/journal/078-capteur.md.
//
//   buildCapteur() → { group, A, update(p, time, px) }
//     group   parented by world.js to the car's body (voiture.body) at the origin: the CAR's frame (plan.js). Inside it,
//             `sensor` stands on the REAL glass (SENSOR.at − 0.29·N: voiture.js's survey of 067's skin) rotated by RAKE
//             about x — the SENSOR's frame: +x the car's +x, +y = N out through the glass (y 0 its inner face, GLASS.t the
//             outer one), +z = U up the glass. The mirror, the ECU, the wire are in the car's frame
//     A       anchors: sensor (the stack's centre), cover, pcb, optic, gel, led, photo (THE PHOTODIODE), bounce (the first
//             outer bounce), drop, mirror (its head), ecu, gauge
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               mirror alive explode coupe beam angle drop leak seen gauge ecu wire wet flood bay
//
// THE STACK, cabin → glass: the COVER (moulded black plastic, ribs, connector, clips), the BOARD (dark solder mask; on its
// glass side two IR diodes and THE PHOTODIODE — a pale ceramic package with its die, the lightest thing of the system —, on
// its cabin side the micro, the header, passives), the OPTIC (clear polycarbonate: its lenses, the opaque baffle between
// emitter and receiver), the OPTICAL ADHESIVE pad; a bracket stays glued to the glass, the screen's black frit round it
// (seen from outside: the dark window under the mirror where the veille glows — gone in the autopsy, `bay` < 0.6, so the
// sensor stands on the bay's light).
// « ON L'OUVRE » (`explode`, plan.js EXPLODE): each part lifts along −y (into the cabin: off the glass, toward the camera),
// outside first, its own power3.out in its window — drive `explode` LINEARLY (ease "none") over ≈ 1.1 s so the cascade
// keeps its 0.1 s steps. The board turns over on its long axis on the way up (a half turn, straight at both ends): seen
// from the cabin the stack shows the backs of its parts, and the heart must face the eye.
// THE SECTION (`coupe`): every part exists whole and in two halves (x < 0, x > 0); with `coupe` the half on the camera's
// side (−x) fades, each part shows its cut; the glass window x 0 → COUPE.ext: the two plies and the interlayer solid at the
// cut, the rest X-ray. The beam lies in x = 0 (drawn a hair in front of the cut).
// THE BEAM (`beam`): a veille trace revealed by a head of light that runs LED → the optic's prism (bent to 45°) → the
// adhesive → four bounces on the outer face → back down to the photodiode; held at 1, a slow pulse keeps flowing. The
// return thins with `seen` (never below 1.8 px: `seen` ≥ 0.3) — on the drop's bounce, or spread over the four with `flood`.
// `angle`: the normal (ink, dashed) and the 45° arc at the first bounce. `drop`: THE drop, sitting there. `leak` (signal):
// rays escaping into the water — at the drop, and with `flood` at every bounce and dozens of glints along the face.
// Three colours: veille marks what changes state (the diodes firing, the photodiode, the beam, the gauge's level, the ECU,
// the wire's pulses, the sensor alive), signal the light lost to the water; ink the normal, the arc, the gauge's tick.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { solid, glow, glass, asShell, box, plate, makePart, addMesh, setPartOpacity, setGlow, lineMat, fatLine, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { SENSOR, EXPLODE, RAKE, N, GLASS, BEAM, BOUNCE, DROP, COUPE, MIRROR, ECU, WIRE } from "./plan.js";

const VEILLE = 0x5cffb0, SIGNAL = 0xff5b2e, INK = 0xe9e4d8;
const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, u) => a + (b - a) * u;
const out3 = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** The car's real glass is 0.29 cm under SENSOR.at along N (voiture.js journal): the adhesive sits on it. */
const SKIN = 0.29;
/** The gauge's threshold tick, as a level of `seen` (the acts: 0.75 above it, 0.6 under). */
const THRESH = 0.68;
/** The lifts of plan.js EXPLODE, stretched: seen from the cabin's side at ≈ 70° off the glass's normal, the parts need
 *  ≈ 1.4 × their thickness of air between them to read apart at 270 px (journal, p1). */
const LIFT = 1.35;
const [W2, L2] = [SENSOR.size[0] / 2, SENSOR.size[1] / 2]; // 1.75 across, 3 along the glass
const BX = -0.03; // the beam's plane: a hair in front of the cut (x = 0), toward the camera of the section

/* ─────────────────────────── matter (a factory: every part, every half has its own) ─────────────────────────── */
const MAT = {
  cover: () => solid(0x34363b, { rough: 0.38, coat: 0.35, coatRough: 0.35 }),
  dark: () => solid(0x1e1f22, { rough: 0.5, coat: 0.2 }),
  hole: () => solid(0x050506, { rough: 1, env: 0 }),
  pcb: () => solid(0x1d2c24, { rough: 0.32, coat: 0.7, coatRough: 0.2 }),
  trace: () => solid(0x2f4a3b, { rough: 0.3, coat: 0.6 }),
  chip: () => solid(0x18191c, { rough: 0.45, coat: 0.3 }),
  pin: () => solid(0xb9b6ad, { rough: 0.3, metal: 0.5 }),
  led: () => solid(0x494d55, { rough: 0.2, coat: 0.9 }),
  ceramic: () => solid(0xe8e3d6, { rough: 0.32, coat: 0.6 }),
  ledGlow: () => glow(VEILLE, 0.12),
  dieGlow: () => glow(VEILLE, 0.5),
  optic: () => solid(0xb9c8cc, { rough: 0.08, coat: 1, coatRough: 0.06, opacity: 0.58, env: 1.5 }),
  baffle: () => solid(0x121315, { rough: 0.7 }),
  gel: () => solid(0xe8f1ec, { rough: 0.22, coat: 0.7, opacity: 0.92 }), // retouche 2: the coupling layer, pale on the dark glass
  water: () => solid(0xcfe2e8, { rough: 0.03, coat: 1, coatRough: 0.02, opacity: 0.34, env: 1.8, double: true }),
};
const mat = (part, key) => { const m = (part.userData.mm ??= {}); return (m[key] ??= MAT[key]()); };

/** A profile [z, y] (sensor frame) extruded along x from x0 to x1: its two caps are the cuts of the section. */
function prism(profile, x0, x1, bevel = 0.03) {
  return plate(profile.map(([z, y]) => [-z, y]), x1 - x0, { bevel, round: 2 }).rotateY(Math.PI / 2).translate(x0, 0, 0);
}
/** A box clipped to the slab x0 … x1 (null when nothing is left). */
function boxIn(part, key, [cx, cy, cz], [w, h, d], r, [x0, x1], o = {}) {
  const a = Math.max(cx - w / 2, x0), b = Math.min(cx + w / 2, x1);
  if (b - a < 0.004) return null;
  return addMesh(part, box(b - a, h, d, r), mat(part, key), { pos: [(a + b) / 2, cy, cz], ...o });
}
function prismIn(part, key, profile, [xa, xb], r, [x0, x1], o = {}) {
  const a = Math.max(xa, x0), b = Math.min(xb, x1);
  if (b - a < 0.004) return null;
  return addMesh(part, prism(profile, a, b, r), mat(part, key), o);
}
/** A spherical cap (sphere R, height h) on y = cy, bulging toward dir·y; centred on x = 0 it splits with the slab. */
function capGeo(R, h, half = 0, dir = 1, segs = 40) {
  const th = Math.acos(Math.min(1, Math.max(-1, (R - h) / R)));
  const g = half ? new THREE.SphereGeometry(R, segs, 10, half > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI, 0, th) : new THREE.SphereGeometry(R, segs, 10, 0, Math.PI * 2, 0, th);
  if (dir < 0) g.rotateX(Math.PI);
  return g.translate(0, dir * (h - R), 0);
}
function capIn(part, key, [cx, cy, cz], R, h, [x0, x1], dir = -1, o = {}) {
  const centred = Math.abs(cx) < 1e-4;
  const half = centred && x0 > -1e-4 ? 1 : centred && x1 < 1e-4 ? -1 : 0;
  if (!half && (cx < x0 || cx > x1)) return null;
  return addMesh(part, capGeo(R, h, half, dir).translate(cx, cy, cz), mat(part, key), { edges: false, ...o });
}
/** The cut face of a cap (x = 0, facing −x): its circular segment. */
function capCut(R, h, dir = 1) {
  const th = Math.acos((R - h) / R), pts = [];
  for (let i = 0; i <= 24; i++) { const a = -th + (2 * th * i) / 24; pts.push(new THREE.Vector2(R * Math.sin(a), dir * (R * Math.cos(a) - (R - h)))); }
  return new THREE.ShapeGeometry(new THREE.Shape(pts)).rotateY(-Math.PI / 2);
}
const roundRect = (w, h, r) => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};

/** Whole, and its two halves: `cutTo` shows the whole one, or the halves with the camera's (−x) fading. */
function variants(parent, name, build) {
  const v = { full: makePart(name), L: makePart(name + "-L"), R: makePart(name + "-R"), c: -1 };
  build(v.full, [-99, 99], true); build(v.L, [-99, 0], false); build(v.R, [0, 99], false);
  parent.add(v.full, v.L, v.R);
  setPartOpacity(v.L, 0); setPartOpacity(v.R, 0);
  return v;
}
function cutTo(v, c) {
  if (v.c === c) return;
  v.c = c;
  if (c < 0.002) { setPartOpacity(v.full, 1); setPartOpacity(v.L, 0); setPartOpacity(v.R, 0); }
  else { setPartOpacity(v.full, 0); setPartOpacity(v.R, 1); setPartOpacity(v.L, 1 - c); }
}
const glowsOf = (v, key) => [v.full, v.L, v.R].map((p) => p.userData.mm?.[key]).filter(Boolean);

/** A soft round light (a bright core, a long fall-off): for the sprites of the beam's head, the glints, the halo. */
function softDot() {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2);
    const v = r >= 1 ? 0 : Math.pow(1 - r, 2.2) * 0.75 + Math.exp(-r * r * 40) * 0.25;
    const k = (j * n + i) * 4; data[k] = data[k + 1] = data[k + 2] = 255; data[k + 3] = Math.round(255 * Math.min(1, v));
  }
  const t = new THREE.DataTexture(data, n, n); t.needsUpdate = true; t.magFilter = t.minFilter = THREE.LinearFilter;
  return t;
}
/** A wider, flatter glow: a halo that must still read a few centimetres out (round the mirror's head). */
function wideDot() {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2);
    const v = r >= 1 ? 0 : Math.exp(-r * r * 3.2) * (1 - r * r);
    const k = (j * n + i) * 4; data[k] = data[k + 1] = data[k + 2] = 255; data[k + 3] = Math.round(255 * v);
  }
  const t = new THREE.DataTexture(data, n, n); t.needsUpdate = true; t.magFilter = t.minFilter = THREE.LinearFilter;
  return t;
}
function sprite(tex, color, size) {
  const m = new THREE.SpriteMaterial({ map: tex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  m.userData.hue = new THREE.Color(color);
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.renderOrder = 30;
  return s;
}
const lightSprite = (s, k) => { s.visible = k > 0.003; if (s.visible) s.material.color.copy(s.material.userData.hue).multiplyScalar(k); };

/* ═══════════════════════════════════════════════ the build ═══════════════════════════════════════════════ */
export function buildCapteur() {
  const group = new THREE.Group();
  group.name = "capteur";
  const Nv = V(...N);
  const sensor = new THREE.Group();
  sensor.position.set(...SENSOR.at).addScaledVector(Nv, -SKIN);
  sensor.rotation.x = RAKE;
  group.add(sensor);
  sensor.updateMatrix();
  const R = rng(78);
  const dot = softDot(), wide = wideDot();

  /* ── the cover ── */
  const [cy0, cy1] = SENSOR.cover; // −0.75 (its rim, on the optic's flange) … −2.2 (its back)
  const coverG = new THREE.Group(); sensor.add(coverG);
  const T = 0.12; // its wall
  const cover = variants(coverG, "cover", (part, X, whole) => {
    if (whole) {
      // whole, it is a moulded block (its open side, toward the glass, is never seen whole): rounded, a raised panel
      boxIn(part, "cover", [0, (cy0 + cy1) / 2, 0], [2 * W2, cy0 - cy1, 2 * L2], 0.3, X);
      boxIn(part, "cover", [0, cy1 - 0.04, 0.55], [2 * W2 - 0.7, 0.1, 3.9], 0.05, X);
    } else {
    const U_ = [[-L2, cy0], [-L2 + T, cy0], [-L2 + T, cy1 + T], [L2 - T, cy1 + T], [L2 - T, cy0], [L2, cy0], [L2, cy1], [-L2, cy1]];
    prismIn(part, "cover", U_, [-W2 + T, W2 - T], 0.03, X);
    boxIn(part, "cover", [-W2 + T / 2, (cy0 + cy1) / 2, 0], [T, cy0 - cy1, 2 * L2], 0.03, X);
    boxIn(part, "cover", [W2 - T / 2, (cy0 + cy1) / 2, 0], [T, cy0 - cy1, 2 * L2], 0.03, X);
    }
    for (const x of [-0.8, 0, 0.8]) boxIn(part, "cover", [x, cy1 - 0.13, 0.55], [0.16, 0.1, 3.5], 0.03, X); // ribs
    boxIn(part, "dark", [0, cy1 - 0.38, -1.85], [1.7, 0.76, 1.2], 0.1, X); // the connector's shroud
    boxIn(part, "hole", [0, cy1 - 0.765, -1.85], [1.25, 0.02, 0.8], 0.005, X, { edges: false });
    for (const sx of [-1, 1]) for (const z of [-1.7, 1.7]) boxIn(part, "dark", [sx * (W2 + 0.07), cy0 - 0.3, z], [0.14, 0.46, 0.8], 0.03, X); // clips
  });

  /* ── the board (its own frame: centre of the board; +y its glass side; it turns over about z on the way out) ── */
  const [py0, py1] = SENSOR.pcb, PCB_C = (py0 + py1) / 2, T2 = (py0 - py1) / 2;
  const pcbG = new THREE.Group(); pcbG.position.y = PCB_C; sensor.add(pcbG);
  const [phx, , phz] = SENSOR.photo;
  const smd = Array.from({ length: 13 }, () => [mix(-1.25, 1.25, R()), mix(-1.5, 1.5, R()), R()]);
  const pcb = variants(pcbG, "pcb", (part, X) => {
    boxIn(part, "pcb", [0, 0, 0], [3.1, 2 * T2, 5.5], 0.03, X);
    for (const x of [-0.95, -0.32, 0.32, 0.95]) boxIn(part, "trace", [x, T2 + 0.004, -0.1], [0.08, 0.008, 3.6], 0.002, X, { edges: false });
    for (const [lx, , lz] of SENSOR.led) {
      boxIn(part, "led", [lx, T2 + 0.045, lz], [0.5, 0.09, 0.5], 0.03, X);
      capIn(part, "ledGlow", [lx, T2 + 0.09, lz], 0.19, 0.07, X, 1);
    }
    boxIn(part, "ceramic", [phx, T2 + 0.055, phz], [0.98, 0.11, 0.98], 0.03, X); // THE PHOTODIODE: the lightest thing
    boxIn(part, "dieGlow", [phx, T2 + 0.116, phz], [0.52, 0.014, 0.52], 0.002, X, { edges: false });
    for (let i = 0; i < 7; i++) { const [x, z] = smd[i]; boxIn(part, "chip", [x, T2 + 0.035, z], [0.24, 0.07, 0.13], 0.01, X, { edges: false }); }
    // the cabin side: the micro, the header (into the cover's connector), passives
    boxIn(part, "chip", [0.3, -T2 - 0.06, 0.55], [1.15, 0.12, 1.15], 0.02, X);
    for (const s of [-1, 1]) {
      boxIn(part, "pin", [0.3 + s * 0.65, -T2 - 0.018, 0.55], [0.14, 0.035, 1.0], 0.005, X, { edges: false });
      boxIn(part, "pin", [0.3, -T2 - 0.018, 0.55 + s * 0.65], [1.0, 0.035, 0.14], 0.005, X, { edges: false });
    }
    boxIn(part, "chip", [0, -T2 - 0.22, -1.85], [1.2, 0.44, 0.7], 0.04, X);
    for (let k = 0; k < 4; k++) boxIn(part, "pin", [-0.45 + 0.3 * k, -T2 - 0.55, -1.85], [0.08, 0.26, 0.08], 0.005, X, { edges: false });
    for (let i = 7; i < 13; i++) { const [x, z, r] = smd[i]; boxIn(part, r > 0.5 ? "chip" : "dark", [x * 0.8, -T2 - 0.035, z < 0 ? z - 1 : z + 1.1], [0.24, 0.07, 0.13], 0.01, X, { edges: false }); }
  });
  const ledGlows = glowsOf(pcb, "ledGlow"), dieGlows = glowsOf(pcb, "dieGlow");
  const ledSprites = SENSOR.led.map(([lx, , lz]) => { const s = sprite(dot, VEILLE, 0.55); s.position.set(lx, T2 + 0.14, lz); pcbG.add(s); return s; });

  /* ── the optic (clear polycarbonate): flange on the adhesive, its lenses toward the board, the baffle between ── */
  const [oy0, oy1] = SENSOR.optic;
  const opticG = new THREE.Group(); sensor.add(opticG);
  const optic = variants(opticG, "optic", (part, X) => {
    const OP = [[-2.85, oy0], [2.85, oy0], [2.85, oy0 - 0.14], [2.72, oy0 - 0.14], [2.72, oy1], [-2.72, oy1], [-2.72, oy0 - 0.14], [-2.85, oy0 - 0.14]];
    prismIn(part, "optic", OP, [-1.55, 1.55], 0.025, X);
    for (const [lx, , lz] of SENSOR.led) capIn(part, "optic", [lx, oy1, lz], 0.34, 0.06, X, -1);
    capIn(part, "optic", [phx, oy1, phz], 0.46, 0.06, X, -1);
    boxIn(part, "baffle", [0, oy1 + 0.17, 0], [2.9, 0.32, 0.22], 0.02, X);
  });

  /* ── the optical adhesive pad ── */
  const [gy0, gy1] = SENSOR.gel;
  const gelG = new THREE.Group(); sensor.add(gelG);
  const gel = variants(gelG, "gel", (part, X) => {
    prismIn(part, "gel", [[-2.6, gy0 - 0.006], [2.6, gy0 - 0.006], [2.6, gy1], [-2.6, gy1]], [-1.45, 1.45], 0.02, X);
  });
  const LAYERS = [
    { g: coverG, v: cover, e: EXPLODE.cover, y: 0 },
    { g: pcbG, v: pcb, e: EXPLODE.pcb, y: PCB_C, flip: true },
    { g: opticG, v: optic, e: EXPLODE.optic, y: 0 },
    { g: gelG, v: gel, e: EXPLODE.gel, y: 0 },
  ];

  /* ── the bracket glued to the glass (stays), and the screen's black frit round it (seen from outside) ── */
  const bracket = makePart("bracket"); sensor.add(bracket);
  const bm = solid(0x26282c, { rough: 0.5, coat: 0.2 });
  for (const s of [-1, 1]) {
    addMesh(bracket, box(0.32, 0.6, 6.9, 0.05), bm, { pos: [s * 1.98, -0.31, 0] });
    addMesh(bracket, box(3.64, 0.6, 0.32, 0.05), bm, { pos: [0, -0.31, s * 3.29] });
  }
  const fritShape = new THREE.Shape([[-4.3, 4.6], [4.3, 4.6], [5.8, -13.6], [-5.8, -13.6]].map(([x, y]) => new THREE.Vector2(x, y)));
  fritShape.holes.push(new THREE.Path([[-1.9, 3.2], [-1.9, -3.2], [1.9, -3.2], [1.9, 3.2]].map(([x, y]) => new THREE.Vector2(x, y))));
  const frit = makePart("frit"); sensor.add(frit);
  addMesh(frit, plate(fritShape, 0.01, { bevel: 0.002 }).rotateX(-Math.PI / 2).translate(0, -0.035, 0), solid(0x0c0d0e, { rough: 0.8, double: true }), { edges: false });
  // alive: a veille halo just outside the glass (the dark window's glow, from outside), and from the cabin a glow laid on
  // the frit round the sensor (a sprite there is cut by the frit; this one reads round the mirror's head, which hides the
  // sensor from the driver's seat): the story's light only, never in the autopsy
  const halo = sprite(dot, VEILLE, 5); halo.position.set(0, GLASS.t + 0.12, 0); sensor.add(halo);
  const haloInM = new THREE.MeshBasicMaterial({ map: wide, color: VEILLE, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  haloInM.userData.hue = new THREE.Color(VEILLE);
  const haloIn = new THREE.Mesh(new THREE.PlaneGeometry(13, 14).rotateX(-Math.PI / 2), haloInM);
  haloIn.position.set(0, -0.06, 0.6); haloIn.renderOrder = 29; sensor.add(haloIn);

  /* ── the section: the glass window x 0 → COUPE.ext round the sensor ── */
  const [wz0, wz1] = COUPE.z, wl = wz1 - wz0, wzc = (wz0 + wz1) / 2, gt = GLASS.t, ply = GLASS.ply, pvb = GLASS.pvb;
  const win = makePart("coupe"); sensor.add(win);
  // (retouche 2 du 15/12: the cut read as a pale grey band. Real glass in section: a deep, glossy blue-green edge (its
  // iron), each face a bright line — the thickness reads —, the interlayer a matte warm grey between, the beam's veille
  // the brightest thing in it)
  const plyM = solid(0x2f4c4d, { rough: 0.08, coat: 1, coatRough: 0.04, env: 1.5 }), pvbM = solid(0x6e665a, { rough: 0.6 });
  addMesh(win, box(0.05, ply, wl, 0.006), plyM, { pos: [0.025, ply / 2, wzc], edgeColor: 0xd6e2dc });
  addMesh(win, box(0.05, pvb, wl, 0.006), pvbM, { pos: [0.025, ply + pvb / 2, wzc], edges: false });
  addMesh(win, box(0.05, ply, wl, 0.006), plyM, { pos: [0.025, ply + pvb + ply / 2, wzc], edgeColor: 0xd6e2dc });
  const winGlass = glass(INK, { base: 0.012, rim: 0.32, edge: 0.55, spec: 0.5 });
  const winShell = new THREE.Mesh(box(COUPE.ext - 0.05, gt, wl, 0.01), winGlass);
  winShell.position.set(0.05 + (COUPE.ext - 0.05) / 2, gt / 2, wzc); asShell(winShell, 22); win.add(winShell);
  // the water on it: a sheet (`flood`) and beads (`wet`), in the window only
  const sheet = makePart("sheet"); sensor.add(sheet);
  const sheetM = mat(sheet, "water");
  const sheetMesh = addMesh(sheet, box(COUPE.ext, 1, wl, 0.004), sheetM, { pos: [COUPE.ext / 2, gt + 0.5, wzc], edges: false });
  const beads = makePart("beads"); sensor.add(beads);
  for (let i = 0; i < 14; i++) {
    let z = mix(wz0 + 0.5, wz1 - 0.5, R()); if (Math.abs(z - DROP.at[2]) < 0.7) z += 1.6;
    const r = mix(0.08, 0.22, R());
    addMesh(beads, capGeo(r * 1.05, r * 0.75, 0, 1, 20).translate(mix(0.35, COUPE.ext - 0.4, R()), gt, z), mat(beads, "water"), { edges: false });
  }
  // THE drop (its own halves: in the section, its cut shows the light going in)
  const dropG = new THREE.Group(); dropG.position.set(0, gt, DROP.at[2]); sensor.add(dropG);
  const dR = (DROP.r * DROP.r + 0.26 * 0.26) / (2 * 0.26), dH = 0.26;
  const drop = variants(dropG, "drop", (part, X) => {
    capIn(part, "water", [0, 0, 0], dR, dH, X, 1);
    if (X[0] > -1e-4) addMesh(part, capCut(dR, dH), mat(part, "water"), { edges: false });
  });

  /* ── the beam: LED → the optic's prism (45°) → adhesive → four outer bounces → prism → THE photodiode ── */
  const ledTop = py0 + 0.16, dieTop = py0 + 0.13;
  const PATH = [[BX, ledTop, SENSOR.led[0][2]], [BX, -0.3, -2.3], ...BEAM.slice(1, -1).map(([, y, z]) => [BX, y, z]), [BX, -0.3, phz], [BX, dieTop, phz]];
  const cum = [0];
  for (let i = 1; i < PATH.length; i++) cum.push(cum[i - 1] + Math.hypot(PATH[i][1] - PATH[i - 1][1], PATH[i][2] - PATH[i - 1][2]));
  const LTOT = cum[cum.length - 1];
  const BOUNCES = [3, 5, 7, 9]; // PATH indices of the four outer bounces
  const LEGS = [[0, 3], [3, 5], [5, 7], [7, 9], [9, PATH.length - 1]].map(([a, b], k) => {
    const line = fatLine(PATH.slice(a, b + 1), { color: VEILLE, width: 5, dashed: true, dashSize: 0.001, gapSize: 1000, hdr: 1.7 });
    line.renderOrder = 26; line.material.depthTest = true; sensor.add(line);
    return { line, s0: cum[a], len: cum[b] - cum[a], k };
  });
  const head = sprite(dot, VEILLE, 0.42), flow = sprite(dot, VEILLE, 0.3);
  sensor.add(head, flow);
  const headAt = (s, o) => {
    s = Math.min(LTOT, Math.max(0, s));
    let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), a = PATH[i - 1], b = PATH[i];
    o.position.set(BX - 0.02, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
  };
  // the 45°: the normal (dashed) and the arc between it and the incoming ray, at the first bounce
  const [, bY, bZ] = BOUNCE;
  const normal = fatLine([[BX - 0.01, 0.05, bZ], [BX - 0.01, bY + 0.42, bZ]], { color: INK, width: 3, dashed: true, dashSize: 0.045, gapSize: 0.035, hdr: 1.1 });
  normal.renderOrder = 27; sensor.add(normal);
  const arcPts = []; for (let i = 0; i <= 24; i++) { const a = (45 * DEG * i) / 24; arcPts.push([BX - 0.01, bY - 0.27 * Math.cos(a), bZ - 0.27 * Math.sin(a)]); }
  const arc = fatLine(arcPts, { color: INK, width: 4.2, dashed: true, dashSize: 0.001, gapSize: 1000, hdr: 1.5 });
  arc.renderOrder = 27; sensor.add(arc);
  const ARCLEN = 0.27 * 45 * DEG;
  // the leak (signal): a fan into the water at each outer bounce, and glints along the face
  const sig = new THREE.Color(SIGNAL), black = new THREE.Color(0);
  const fans = BOUNCES.map((bi) => {
    const [, y, z] = PATH[bi], pos = [], col = [];
    for (const [a, l] of [[38, 0.55], [53, 0.75], [68, 0.55]]) {
      pos.push(BX - 0.015, y, z, BX - 0.015, y + l * Math.cos(a * DEG), z + l * Math.sin(a * DEG));
      col.push(sig.r, sig.g, sig.b, black.r, black.g, black.b);
    }
    const geo = new LineSegmentsGeometry(); geo.setPositions(pos); geo.setColors(col);
    const fan = new LineSegments2(geo, lineMat(0xffffff, 4.6, { additive: true, vertexColors: true, hdr: 2.4 }));
    fan.renderOrder = 28; sensor.add(fan);
    return { fan, s: cum[bi] };
  });
  const glints = Array.from({ length: 26 }, () => {
    const s = sprite(dot, SIGNAL, mix(0.08, 0.17, R()));
    s.position.set(mix(-0.25, 0.45, R()), gt + mix(0.02, 0.12, R()), mix(-2.4, 2.4, R()));
    s.userData.ph = R() * Math.PI * 2; s.userData.w = mix(1.4, 2.6, R());
    sensor.add(s); return s;
  });

  /* ── the gauge: a solid upright bar below-left of the sensor (car frame: vertical on the screen of VIEW.sensor), facing
     that camera's azimuth; its level = seen, its threshold tick ── */
  const gaugeG = new THREE.Group(); gaugeG.position.copy(V(0, -1.2, 0).applyMatrix4(sensor.matrix)).add(V(-3.1, -3.6, -2.5));
  gaugeG.rotation.y = -38.7 * DEG; group.add(gaugeG);
  const gauge = makePart("gauge"); gaugeG.add(gauge);
  const GL = 4.2;
  addMesh(gauge, box(0.95, GL + 0.55, 0.6, 0.2), solid(0x2c2e33, { rough: 0.4, coat: 0.3 }));
  addMesh(gauge, box(0.55, GL + 0.04, 0.04, 0.01), solid(0x07080a, { rough: 1, env: 0 }), { pos: [0, 0, 0.3], edges: false });
  const fillM = glow(VEILLE, 1.6);
  const fill = addMesh(gauge, new THREE.BoxGeometry(0.5, 1, 0.06), fillM, { pos: [0, 0, 0.32], edges: false });
  addMesh(gauge, box(1.5, 0.16, 0.2, 0.03), solid(INK, { rough: 0.35 }), { pos: [0, -GL / 2 + GL * THRESH, 0.34], edges: false });

  /* ── the interior mirror (car frame): its foot on the glass, the stem, the head and its glass ── */
  const mirror = makePart("mirror"); group.add(mirror);
  const headM = solid(0x2d2f33, { rough: 0.42, coat: 0.3 }), footM = solid(0x232528, { rough: 0.5 });
  const foot = new THREE.Group(); foot.position.set(...MIRROR.foot).addScaledVector(Nv, -0.2); foot.rotation.x = RAKE; mirror.add(foot);
  foot.add(addMesh(mirror, box(2.8, 0.35, 3.8, 0.12), footM, { pos: [0, -0.18, 0] }));
  foot.add(addMesh(mirror, box(1.5, 0.95, 1.5, 0.3), footM, { pos: [0, -0.8, -0.3] }));
  foot.updateMatrix();
  const base = V(0, -1.2, -0.3).applyMatrix4(foot.matrix), joint = V(MIRROR.head[0], MIRROR.head[1] + 1.3, MIRROR.head[2] - 2.1);
  const stemLen = base.distanceTo(joint);
  const stem = addMesh(mirror, new THREE.CylinderGeometry(0.5, 0.6, stemLen, 20), footM, { edges: false });
  stem.position.copy(base).lerp(joint, 0.5); stem.quaternion.setFromUnitVectors(V(0, 1, 0), joint.clone().sub(base).normalize());
  addMesh(mirror, new THREE.SphereGeometry(0.95, 24, 16), footM, { pos: joint.toArray(), edges: false });
  const headG = new THREE.Group(); headG.position.set(...MIRROR.head); headG.rotation.set(-4 * DEG, -17 * DEG, 0, "YXZ"); mirror.add(headG);
  const [mw, mh, md] = MIRROR.size;
  headG.add(addMesh(mirror, plate(roundRect(mw, mh, 3), md, { bevel: 0.6, round: 3 }).translate(0, 0, -md / 2), headM, { threshold: 70 }));
  headG.add(addMesh(mirror, plate(roundRect(mw - 1.2, mh - 1.2, 2.5), 0.05, { bevel: 0.01 }).translate(0, 0, md / 2), solid(0x7f898c, { rough: 0.12, metal: 0.9, env: 0.9 }), { edges: false }));

  /* ── the ECU under the dashboard (car frame): case, finned lid, two connectors, its lit seam and status window ── */
  const ecuG = new THREE.Group(); ecuG.position.set(...ECU.pos); group.add(ecuG);
  const ecuP = makePart("ecu"); ecuG.add(ecuP);
  const [ew, eh, ed] = ECU.size;
  const caseM = solid(0x373a3f, { rough: 0.46, coat: 0.25 }), lidM = solid(0x9a9fa5, { rough: 0.4, metal: 0.4 }), plugM = solid(0x1a1b1e, { rough: 0.5 });
  addMesh(ecuP, box(ew, 2.9, ed, 0.35), caseM, { pos: [0, -eh / 2 + 1.45, 0] });
  addMesh(ecuP, box(ew - 0.6, 0.5, ed - 0.6, 0.18), lidM, { pos: [0, -eh / 2 + 3.15, 0] });
  for (let k = 0; k < 7; k++) addMesh(ecuP, box(0.36, 0.5, ed - 1.8, 0.1), lidM, { pos: [-5.4 + 1.8 * k, -eh / 2 + 3.62, 0] });
  for (const s of [-1, 1]) for (const z of [-3, 3]) addMesh(ecuP, box(1.6, 0.25, 2, 0.08), caseM, { pos: [s * (ew / 2 + 0.75), -eh / 2 + 0.14, z] });
  const plugA = [-ew / 2 - 0.9, -0.2, 1.6], plugB = [2.2, -0.2, -ed / 2 - 0.9];
  addMesh(ecuP, box(1.8, 1.9, 4.2, 0.15), plugM, { pos: plugA });
  addMesh(ecuP, box(4.2, 1.9, 1.8, 0.15), plugM, { pos: plugB });
  const seamM = glow(VEILLE, 0.1), statusM = glow(VEILLE, 0.1);
  const sy = -eh / 2 + 2.92;
  for (const s of [-1, 1]) {
    addMesh(ecuP, new THREE.BoxGeometry(ew + 0.06, 0.07, 0.07), seamM, { pos: [0, sy, s * (ed / 2 + 0.01)], edges: false });
    addMesh(ecuP, new THREE.BoxGeometry(0.07, 0.07, ed + 0.06), seamM, { pos: [s * (ew / 2 + 0.01), sy, 0], edges: false });
  }
  addMesh(ecuP, new THREE.BoxGeometry(3.2, 0.45, 0.06), statusM, { pos: [3.6, -0.6, ed / 2 + 0.03], edges: false });

  /* ── the wire: sensor's connector → down → the ECU's plug A; plug B → the wiper motor. Veille pulses run along it ── */
  const plug = (p, dx = 0) => V(p[0] + dx, p[1], p[2]).add(ecuG.position);
  const exitPt = V(0, cy1 - 0.8, -1.85).applyMatrix4(sensor.matrix);
  const curves = [
    new THREE.CatmullRomCurve3([exitPt, V(0, exitPt.y - 3, exitPt.z + 2.2), V(...WIRE[1]), V(...WIRE[2]), plug(plugA, -2.6).add(V(0, 3, 2)), plug(plugA, -0.9)], false, "centripetal"),
    new THREE.CatmullRomCurve3([plug(plugB).add(V(0, 0, -0.9)), plug(plugB).add(V(0, 4, -5)), V(...WIRE[4]), V(...WIRE[5])], false, "centripetal"),
  ];
  const lens = curves.map((c) => c.getLength()), WTOT = lens[0] + lens[1];
  const sheathM = solid(0x1d1f21, { rough: 0.55, coat: 0.2 });
  const flowU = { uTime: { value: 0 }, uAmount: { value: 0 }, uFront: { value: 0 }, uTot: { value: WTOT }, uColor: { value: new THREE.Color(VEILLE).multiplyScalar(1.5) } };
  const wires = curves.map((c, i) => {
    const sheath = new THREE.Mesh(new THREE.TubeGeometry(c, 220, 0.3, 10), sheathM);
    const pulses = new THREE.Mesh(new THREE.TubeGeometry(c, 220, 0.335, 10), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...flowU, uLen: { value: lens[i] }, uFrom: { value: i ? lens[0] : 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uAmount, uFront, uTot, uLen, uFrom; uniform vec3 uColor; varying vec2 vUv;
        void main() {
          float s = uFrom + vUv.x * uLen;                     // cm from the sensor
          float f = uFront * (uTot + 6.0);                    // the signal's front
          float lit = 1.0 - smoothstep(f - 5.0, f, s);
          float ph = fract((s - uTime * 40.0) / 12.0);        // 12 cm apart, 40 cm/s: ≤ 1/7 of a period a frame
          float pulse = smoothstep(0.0, 0.12, ph) * (1.0 - smoothstep(0.22, 0.42, ph));
          float headLight = exp(-pow((s - f + 2.5) / 2.2, 2.0)) * (1.0 - step(0.999, uFront));
          float a = uAmount * (lit * (0.06 + 0.94 * pulse) + 1.2 * headLight);
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
    }));
    pulses.renderOrder = 12;
    group.add(sheath, pulses);
    return { sheath, pulses };
  });

  /* ── the autopsy's own light (the bay is dimmed): a warm key from the cabin, a cool fill, a lamp on the ECU ── */
  const aim = new THREE.Object3D(); aim.position.copy(V(0, -1.2, 0).applyMatrix4(sensor.matrix)); group.add(aim);
  const keyL = new THREE.SpotLight(0xfff0dc, 0, 120, 34 * DEG, 0.85, 2); keyL.position.copy(aim.position).add(V(-27, -9, 21)); keyL.target = aim;
  const fillL = new THREE.SpotLight(0xdfe8ff, 0, 120, 40 * DEG, 0.9, 2); fillL.position.copy(aim.position).add(V(22, -14, 14)); fillL.target = aim;
  const ecuAim = new THREE.Object3D(); ecuAim.position.copy(ecuG.position); group.add(ecuAim);
  const ecuL = new THREE.SpotLight(0xfff0dc, 0, 160, 38 * DEG, 0.85, 2); ecuL.position.copy(ecuG.position).add(V(-10, 30, 24)); ecuL.target = ecuAim;
  group.add(keyL, fillL, ecuL);

  const A = {
    sensor: anchor(sensor, 0, -1, 0), cover: anchor(coverG, 0, cy1, 0), pcb: anchor(pcbG, 0, 0, 0),
    optic: anchor(opticG, 0, oy1, 0), gel: anchor(gelG, 0, gy1, 0),
    led: anchor(pcbG, SENSOR.led[0][0], T2 + 0.12, SENSOR.led[0][2]), photo: anchor(pcbG, phx, T2 + 0.12, phz),
    bounce: anchor(sensor, ...BOUNCE), drop: anchor(dropG, 0, dH * 0.6, 0), mirror: anchor(headG, 0, 0, 0),
    ecu: anchor(ecuG, 0, eh / 2, 0), gauge: anchor(gaugeG, 0, -GL / 2 + GL * THRESH, 0.35),
  };

  return {
    group, A,
    update(p, time) {
      const bench = clamp01((1 - p.bay) / 0.55);
      keyL.intensity = 2400 * bench; fillL.intensity = 650 * bench; ecuL.intensity = 3600 * bench;

      /* « on l'ouvre »: outside first, each its own ease; the board turns over on the way */
      const ex = clamp01(p.explode);
      for (const L of LAYERS) {
        const u = clamp01((ex - L.e.delay) / L.e.span);
        L.g.position.y = L.y - LIFT * L.e.lift * out3(u);
        if (L.flip) L.g.rotation.z = Math.PI * smooth(0.1, 1, u);
      }
      /* the section */
      const c = clamp01(p.coupe);
      for (const L of LAYERS) cutTo(L.v, c);
      cutTo(drop, c);
      setPartOpacity(win, smooth(0, 0.35, c));
      winGlass.uniforms.uAmount.value = c;
      setPartOpacity(bracket, 1 - c);
      setPartOpacity(frit, smooth(0.6, 0.95, p.bay) * (1 - c));
      setPartOpacity(mirror, clamp01(p.mirror));

      /* alive: the veille in its window (outside, and round the cover from inside); the story's light only */
      const breathe = 0.86 + 0.14 * Math.sin(time * 2.4);
      const alive = clamp01(p.alive) * smooth(0.6, 0.95, p.bay) * (1 - ex) * (1 - c) * breathe;
      lightSprite(halo, 0.75 * alive); lightSprite(haloIn, 0.65 * alive);

      /* the beam */
      const b = clamp01(p.beam), seen = Math.max(0.3, Math.min(1, p.seen));
      const inStack = 1 - smooth(0.02, 0.12, ex); // the path only exists in the closed stack
      const sHead = b * LTOT, arrive = smooth(0.93, 1, b);
      const fl = smooth(0.4, 0.8, p.flood);
      for (const L of LEGS) {
        const reveal = Math.min(L.len, sHead - L.s0);
        const on = reveal > 0.002 && inStack > 0.01;
        L.line.visible = on;
        if (!on) continue;
        const f = L.k === 0 ? 1 : mix(seen, Math.pow(seen, L.k / 4), fl);
        L.line.material.dashSize = reveal + 0.001;
        L.line.material.linewidth = Math.max(1.9, 5 * f);
        L.line.material.color.setHex(VEILLE).multiplyScalar((1.1 + 0.8 * f) * inStack);
      }
      headAt(sHead, head);
      lightSprite(head, b > 0.001 && b < 0.999 ? 2.2 * inStack * (1 - 0.6 * arrive) : 0);
      headAt((time * 5.5) % LTOT, flow);
      lightSprite(flow, 0.9 * smooth(0.985, 1, b) * inStack * (0.4 + 0.6 * seen));
      const fire = smooth(0, 0.03, b);
      for (const m of ledGlows) setGlow(m, 0.12 + 2.2 * fire);
      for (const s of ledSprites) lightSprite(s, 1.1 * fire);
      const die = (0.5 + 1.75 * arrive) * (0.35 + 0.65 * seen) * (0.55 + 0.45 * clamp01(p.alive));
      for (const m of dieGlows) setGlow(m, die);

      /* the 45°, the drop, the leak */
      const an = clamp01(p.angle);
      normal.visible = an > 0.01; normal.material.opacity = an;
      arc.visible = an > 0.01; arc.material.dashSize = ARCLEN * smooth(0.2, 1, an) + 0.001;
      const d = clamp01(p.drop);
      dropG.visible = d > 0.01; dropG.scale.set(Math.max(0.01, d), Math.max(0.01, d * (1.25 - 0.25 * d)), Math.max(0.01, d));
      const lk = clamp01(p.leak);
      for (let i = 0; i < fans.length; i++) {
        const F = fans[i], here = i === 0 ? Math.max(smooth(0.5, 0.9, d), fl) : fl;
        const a = lk * here * smooth(F.s, F.s + 0.25, sHead) * inStack;
        F.fan.visible = a > 0.01; F.fan.material.opacity = a;
      }
      for (const s of glints) lightSprite(s, 1.5 * lk * fl * inStack * (0.55 + 0.45 * Math.sin(time * s.userData.w + s.userData.ph)));

      /* the water in the section */
      setPartOpacity(sheet, c * smooth(0.3, 0.75, p.flood));
      sheetMesh.scale.y = mix(0.04, 0.13, clamp01(p.flood)); sheetMesh.position.y = gt + sheetMesh.scale.y / 2;
      setPartOpacity(beads, c * clamp01(p.wet) * (1 - smooth(0.5, 0.9, p.flood)));

      /* the gauge */
      const g = clamp01(p.gauge);
      setPartOpacity(gauge, g);
      fill.scale.y = GL * seen; fill.position.y = -GL / 2 + (GL * seen) / 2;

      /* the ECU and the wire */
      const e = Math.max(0, p.ecu), ek = 2.0 * Math.min(1, e) + 1.1 * Math.max(0, e - 1);
      setGlow(seamM, 0.04 + 0.4 * ek); setGlow(statusM, 0.08 + 1.15 * ek);
      const w = clamp01(p.wire);
      const sh = smooth(0, 0.12, w);
      for (const W of wires) { W.sheath.visible = sh > 0.01; W.pulses.visible = w > 0.005; }
      flowU.uTime.value = time; flowU.uAmount.value = sh; flowU.uFront.value = w;
    },
  };
}
