// DOSSIER 057 — Machine à laver : THE SYSTEM — a generic 60 cm front-loading washing machine (plan.js: CAB, PANEL,
// DOOR, FEET, TUB, DRUM, WEIGHT_TOP, WEIGHT_FRONT, SPRINGS, DAMPERS, BOLTS), standing on the origin, porthole to +z.
// docs/057-decors.md → « model.js » says what to build and the closed list of pictures to get right.
//
// TWO MATTERS:
//   · the CABINET (carrosserie) is X-ray glass (one shell, order 21; the door its own shell, 19) and fine lines — but a
//     washing machine in a third of a second: the porthole's ring and its bulging glass (the softbox in it), the control
//     strip, its knob and display; seams (top plate, strip, kick panel, filter flap), the back panel and its three holes.
//     Four solid adjustable feet. It walks (`walk`) and hammers (`knock`) — everything inside goes with it.
//   · the SUSPENDED UNIT is solid, three greys (metal ≤ 0.45): the tub (dark plastic, two halves joined at a flange — it
//     opens there on the bench), its bellows to the door, the drum (perforated stainless, the lightest after the
//     concrete; smooth as soon as `rpm` ≥ SPIN.smear: never holes that flicker), three lifters, the laundry (ten bundles:
//     a ring round the wall → one ball stuck to one side, ink → signal), the two CONCRETE counterweights (the heart:
//     light, matte, pores, broken edges — a saddle on top, a C-ring in front) and their four long bolts; it hangs from
//     two coil springs, two telescopic dampers under it. Free, it swings (`sway`) in the still cabinet.
//   · the three TRANSPORT BOLTS: signal hex heads on the back panel, washer, long rod and its spacer into a boss of the
//     tub; each head also carries a small point of light that reads THROUGH the machine (« trois points rouges »).
//   · the blow: the ARROW (thick, signal, drawn over everything), `through` (signal heads run from the tub along the
//     bolts into the panels and the feet, which light up), `soak` (veille heads die in the springs and dampers), the
//     DENTED corner (creases, the bent edge, three chips that fall to the tiles).
//   · the BENCH only: the exploded view (staggered: the slab up with its bolts above it, the C-ring forward and down with
//     its bolts out in front, the tub's halves apart, the drum and its laundry in the middle), `solo`, the TWIN tub
//     without concrete, the 500-kilo cast-iron weight.
//
//   buildSystem() → { root, parts, A, update(p, time, px) }
//   root    plan.js coordinates; world.js puts it in the scene (origin) or on the bench (at −BENCH_FROM)
//   parts   cab door panel feet tub bellows drum laundry weightTop weightFront weightBolts springs dampers bolts caps
//           arrow twin weight500 — each has ITS OWN materials (kit makePart: setPartOpacity works on the solid ones)
//   A       cab door panel foot dent back tub drum laundry arrowTip weightTop weightFront springL springR damperL
//           damperR bolts bolt0 bolt1 bolt2 twin weight500 — Object3D anchors that follow what they mark
//           (laundry and arrowTip turn with `drum`; springs and dampers: their middle, as they stretch)
//   p       bench cab walk knock sway rpm drum clump pull through soak bolt caps dent skin hang explode solo twin shove
//           weight litWeights litSprings litCab litTub litDrum litBolts   (world.js FIRST says what each does)
// Everything depends on `p` and `time` only; nothing is allocated in update (called sixteen times per frame).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, lineMat, edgesOf, fatLine, anchor, lathe, box, cyl, plate, makePart, addMesh, mergeGeometries, placed } from "@kit/build3d.js";
import {
  CAB, PANEL, DOOR, FEET, DENT, TUB, DRUM, LAUNDRY, WEIGHT_TOP, WEIGHT_FRONT, SPRINGS, DAMPERS, BOLTS,
  KNOCK, WALK, SWAY, SPIN, BENCH, BENCH_FROM,
} from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
// leaves fast, lands with a slight overshoot: parts have weight
const settle = (u) => { const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; return e + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25); };
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const DARK = new THREE.Color(0x1d2226);
const VEILLE_L = VEILLE.clone().multiplyScalar(1.4); // lines that glow a little (bloom)
const SIGNAL_L = SIGNAL.clone().multiplyScalar(1.4);

/* ───────────── textures (made here, seeded: no file, no Math.random) ───────────── */
function finishTex(data, N) {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
/** The drum's perforation: staggered round holes with a lit punched lip. Mipmapped: far away, a flat grey. */
function holesTexture() {
  const N = 32, data = new Uint8Array(N * N * 4), r = 5.2;
  const C = [[N / 2, N / 2], [0, 0], [N, 0], [0, N], [N, N]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let hole = 0, lip = 0;
    for (const [cx, cy] of C) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      hole = Math.max(hole, 1 - smooth(r - 0.8, r + 0.6, d));
      lip = Math.max(lip, smooth(r, r + 0.8, d) * (1 - smooth(r + 1.2, r + 2.6, d)));
    }
    const v = Math.round(255 * clamp01(0.9 - 0.8 * hole + 0.1 * lip));
    const i = (y * N + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = 255;
  }
  return finishTex(data, N);
}
/** Cast concrete: a cloudy grey, specks of aggregate, small dark pores (the cast's air bubbles). */
function concreteTexture() {
  const N = 128, rnd = seeded(5701), v = new Float32Array(N * N), data = new Uint8Array(N * N * 4);
  for (const [cells, amp] of [[6, 0.1], [24, 0.05]]) {
    const g = new Float32Array(cells * cells);
    for (let i = 0; i < g.length; i++) g[i] = rnd() - 0.5;
    const at = (i, j) => g[(j % cells) * cells + (i % cells)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = (x / N) * cells, fy = (y / N) * cells, x0 = Math.floor(fx), y0 = Math.floor(fy);
      const sx = smooth(0, 1, fx - x0), sy = smooth(0, 1, fy - y0);
      const n = lerp(lerp(at(x0, y0), at(x0 + 1, y0), sx), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), sx), sy);
      v[y * N + x] += n * amp;
    }
  }
  for (let i = 0; i < 1400; i++) v[(rnd() * N * N) | 0] += (rnd() - 0.5) * 0.07;
  for (let i = 0; i < 55; i++) {
    const cx = rnd() * N, cy = rnd() * N, rr = 0.5 + rnd() * 1.1, depth = 0.12 + rnd() * 0.2;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const px = Math.floor(cx) + dx, py = Math.floor(cy) + dy;
      const d = Math.hypot(px + 0.5 - cx, py + 0.5 - cy);
      v[((py + N) % N) * N + ((px + N) % N)] -= depth * (1 - smooth(rr - 0.6, rr + 0.5, d));
    }
  }
  for (let i = 0; i < N * N; i++) {
    const c = Math.round(255 * clamp01(0.92 + v[i]));
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = c;
    data[i * 4 + 3] = 255;
  }
  const t = finishTex(data, N);
  t.repeat.set(1 / 13, 1 / 13); // ExtrudeGeometry's uv are in centimetres: one tile per 13 cm
  return t;
}
/** A soft point of light: a bright core and a short tail (rgb and alpha alike: it also serves as a shadow). */
function dotTexture() {
  const N = 64, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2);
    const a = clamp01(0.62 * Math.exp(-((d / 12) ** 2)) + 0.6 * Math.exp(-((d / 4.2) ** 2))) * (1 - smooth(22, 31, d));
    const i = (y * N + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = data[i + 3] = Math.round(255 * a);
  }
  const t = finishTex(data, N);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/* ───────────── parts and their fading ───────────── */
function part(name) {
  return makePart(name);
}
/** Fade a part's own materials: solids and lines by opacity, glass by uAmount. Cached: nothing done if unchanged. */
function setA(m, a) {
  const u = m.uniforms;
  if (u && u.uAmount) { u.uAmount.value = a; return; }
  m.opacity = (m.userData.base ?? 1) * a;
  const tr = !!m.userData.transparent || a < 0.999;
  if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
  if (m.userData.depthWrite !== undefined) m.depthWrite = m.userData.depthWrite && a > 0.55;
}
function fade(p, a) {
  const u = p.userData;
  if (u.fa === a) return;
  u.fa = a;
  p.visible = a > 0.004;
  const list = u.list;
  for (let i = 0; i < list.length; i++) setA(list[i], a);
  const meshes = u.part.meshes;
  for (let i = 0; i < meshes.length; i++) meshes[i].castShadow = a > 0.6;
}
const fadeList = (list, a) => { for (let i = 0; i < list.length; i++) setA(list[i], a); };
const reg = (p, mat) => p.userData.part.mats.add(mat);

/** A glass mesh in a shell, its own outline (fine), no shadow. */
function see(p, geo, mat, pos, shell, edge) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  p.add(m);
  reg(p, mat);
  shell.push(m);
  let e = null;
  if (edge) {
    e = edgesOf(geo, edge);
    m.add(e);
    reg(p, e.material);
  }
  return { m, e };
}
/** Line segments [x1,y1,z1,x2,y2,z2, …] as one fat-line mesh. */
function segments(list, color, width, opacity) {
  const mesh = new LineSegments2(new LineSegmentsGeometry().setPositions(list), lineMat(color, width, { opacity }));
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return mesh;
}
const circleSegs = (out, cx, cy, cz, r, n, plane = "xy") => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU;
    if (plane === "xy") out.push(cx + r * Math.cos(a), cy + r * Math.sin(a), cz, cx + r * Math.cos(b), cy + r * Math.sin(b), cz);
  }
};
const polySegs = (out, pts, closed = false) => {
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) out.push(...pts[i], ...pts[(i + 1) % n]);
};

/** A helix of `turns` coils along +y, its ends drawn onto the axis (the hooks' shanks). */
class Helix extends THREE.Curve {
  constructor(r, len, turns) {
    super();
    Object.assign(this, { r, len, turns });
  }
  getPoint(t, target = new THREE.Vector3()) {
    const k = smooth(0, 1, Math.min(1, t / 0.07, (1 - t) / 0.07));
    const a = t * this.turns * TAU;
    return target.set(this.r * k * Math.cos(a), t * this.len, this.r * k * Math.sin(a));
  }
}

function spriteMat(color, k, depthTest = true) {
  return new THREE.SpriteMaterial({
    map: DOT, color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, depthTest, fog: false,
  });
}
let DOT = null;

export function buildSystem() {
  DOT = dotTexture();
  const HOLES = holesTexture();
  const CRETE = concreteTexture();

  const root = new THREE.Group();
  root.name = "machine";
  const frame = new THREE.Group(); // the cabinet's frame: walk + knock
  frame.name = "frame";
  const unit = new THREE.Group(); // the suspended unit, written about the tub's centre: sway
  unit.name = "unit";
  root.add(frame);
  frame.add(unit);
  const [TX, TY, TZ] = TUB.centre;
  unit.position.set(TX, TY, TZ);
  const rz = (z) => z - TZ; // a plan z → the unit's z
  const ry = (y) => y - TY;

  const doorShell = [], cabShell = [], tubShell = [], twinShell = [];
  const cabLines = [], cabGlass = []; // recoloured by litCab and the blow

  /* ═════════════ 1 · THE CABINET — X-ray glass, fine lines ═════════════ */
  const cab = part("cab");
  const cw = CAB.x1 - CAB.x0, ch = CAB.y1 - CAB.y0, cd = CAB.z1 - CAB.z0;
  const xg = (o) => { const m = glass(BRAND.ink, o); cabGlass.push(m); return m; };
  const body = see(cab, box(cw, ch, cd, 2.6, 3), xg({ base: 0.002, rim: 0.12, power: 2.4, edge: 0.26, spec: 0.14, through: 0.16 }),
    [(CAB.x0 + CAB.x1) / 2, (CAB.y0 + CAB.y1) / 2, (CAB.z0 + CAB.z1) / 2], cabShell, { width: 2.2, opacity: 0.62 });
  cabLines.push(body.e.material);
  {
    // the seams: the top plate all round, the strip, the kick panel, the filter flap, the back's service panel, its holes and screws
    const s = [], X0 = CAB.x0 - 0.1, X1 = CAB.x1 + 0.1, Zb = CAB.z0 - 0.12, Zf = CAB.z1 + 0.12, yT = CAB.y1 - 2.7;
    polySegs(s, [[X0, yT, Zb], [X1, yT, Zb], [X1, yT, Zf], [X0, yT, Zf]], true);
    polySegs(s, [[CAB.x0 + 1.2, PANEL.y0, Zf], [CAB.x1 - 1.2, PANEL.y0, Zf]]);
    polySegs(s, [[CAB.x0 + 1.2, 10, Zf], [CAB.x1 - 1.2, 10, Zf]]);
    polySegs(s, [[17.5, 3.8, Zf], [27, 3.8, Zf], [27, 8.6, Zf], [17.5, 8.6, Zf]], true);
    polySegs(s, [[-24, 8, Zb], [24, 8, Zb], [24, 79, Zb], [-24, 79, Zb]], true);
    for (const [x, y] of BOLTS.heads) {
      const c = [];
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; c.push([x + 2.8 * Math.cos(a), y + 2.8 * Math.sin(a), Zb]); }
      polySegs(s, c, true);
    }
    for (const [x, y] of [[-26.5, 5], [26.5, 5], [-26.5, 81], [26.5, 81]]) {
      const c = [];
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.push([x + 0.75 * Math.cos(a), y + 0.75 * Math.sin(a), Zb]); }
      polySegs(s, c, true);
    }
    const seams = segments(s, BRAND.ink, 1.8, 0.42);
    cab.add(seams);
    reg(cab, seams.material);
    cabLines.push(seams.material);
  }
  // the dent: the front-right bottom corner pushed in — creases on both faces, the corner edge bent, three chips
  const dentG = new THREE.Group();
  cab.add(dentG);
  const [Dx, Dy, Dz] = DENT;
  const dentSegs = [];
  {
    const Zf = CAB.z1 + 0.15, Xr = CAB.x1 + 0.15, o = [Dx - 1.6, Dy];
    for (const [x, y] of [[22.2, 11.2], [22.8, 5], [26, 13.8], [28.6, 3.2], [24.4, 8.2]]) dentSegs.push(o[0], o[1], Zf, x, y, Zf);
    for (const [y, z] of [[11.4, 22.4], [4.8, 23], [13.6, 26.2], [8.4, 24]]) dentSegs.push(Xr, Dy, Dz - 1.6, Xr, y, z);
    polySegs(dentSegs, [[Xr, 15.5, Zf], [Dx - 0.3, Dy + 1.2, Dz - 0.3], [Dx - 0.6, Dy, Dz - 0.6], [Dx - 0.3, Dy - 1.4, Dz - 0.3], [Xr, 3, Zf]]);
  }
  const dentLines = segments(dentSegs, BRAND.signal, 3, 1);
  dentLines.material.color.copy(SIGNAL_L);
  dentG.add(dentLines);
  reg(cab, dentLines.material);
  const chipMat = solid(BRAND.signal, { rough: 0.55, double: true });
  const chips = [];
  {
    const rnd = seeded(29);
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + rnd() * 0.6; const r = 1.1 + rnd() * 0.7; pts.push([r * Math.cos(a), r * 0.75 * Math.sin(a)]); }
      const m = new THREE.Mesh(plate(pts, 0.18, { bevel: 0.04 }), chipMat);
      dentG.add(m);
      chips.push({ m, at: 0.3 + 0.2 * k, from: [Dx + 0.4 - k * 1.2, Dy + 1.5 - k * 1.6, Dz + 0.6 + k * 0.3], to: [Dx + 1.4 + k * 2.2, 0.1, Dz + 3 + k * 2.4 - (k === 1 ? 4.5 : 0)], spin: [3 + k, 2 - k, 1.5 + k * 0.7] });
    }
  }
  reg(cab, chipMat);

  /* the door: the porthole's ring and its bulging glass (its own shell, before the cabinet's), handle, hinges */
  const door = part("door");
  const [dx, dy, dz] = DOOR.centre;
  {
    const ringGeo = lathe([[DOOR.glassR - 0.3, -0.4], [DOOR.glassR, 1.6], [DOOR.glassR + 1.6, 3.4], [DOOR.ringR - 1.4, 3.8], [DOOR.ringR + 0.3, 2.3], [DOOR.ringR + 0.6, -0.2]], 96, { bevel: 0.35, round: 2 }).rotateX(Math.PI / 2);
    const ring = see(door, ringGeo, xg({ base: 0.005, rim: 0.36, power: 2.0, edge: 0.6, spec: 0.4, through: 0.2 }), [dx, dy, dz], doorShell, { width: 2.3, opacity: 0.86 });
    cabLines.push(ring.e.material);
    const capR = (DOOR.glassR ** 2 + DOOR.bulge ** 2) / (2 * DOOR.bulge), capA = Math.asin(DOOR.glassR / capR);
    const capGeo = new THREE.SphereGeometry(capR, 64, 20, 0, TAU, 0, capA).rotateX(-Math.PI / 2);
    see(door, capGeo, xg({ base: 0.004, rim: 0.3, power: 1.8, edge: 0.25, spec: 0.8, through: 0.2 }), [dx, dy, dz + capR * Math.cos(capA)], doorShell, null);
    const small = xg({ base: 0.006, rim: 0.3, power: 2.0, edge: 0.5, through: 0.2 });
    for (const [geo, pos] of [[box(3, 8.5, 2.4, 0.9), [dx + DOOR.ringR + 0.9, dy, dz + 2.2]], [box(2.6, 5, 2, 0.6), [dx - DOOR.ringR - 1.2, dy + 8, dz + 1.2]], [box(2.6, 5, 2, 0.6), [dx - DOOR.ringR - 1.2, dy - 8, dz + 1.2]]]) {
      const h = see(door, geo, small, pos, doorShell, { width: 1.8, opacity: 0.6 });
      cabLines.push(h.e.material);
    }
  }
  /* the control strip: its plate, the programme knob and its pointer, the display, three buttons */
  const panel = part("panel");
  {
    const zf = CAB.z1 + 0.55;
    const pm = xg({ base: 0.003, rim: 0.16, power: 2.2, edge: 0.3, through: 0.18 });
    const strip = see(panel, box(cw - 0.8, PANEL.y1 - PANEL.y0 - 0.6, 1.1, 0.45), pm, [0, (PANEL.y0 + PANEL.y1) / 2, zf], cabShell, { width: 1.9, opacity: 0.55 });
    cabLines.push(strip.e.material);
    const km = xg({ base: 0.008, rim: 0.42, power: 1.9, edge: 0.65, spec: 0.35, through: 0.2 });
    const [kx, ky] = PANEL.knob, kR = PANEL.knobR;
    const knob = see(panel, lathe([[0, 0], [kR, 0], [kR, 1.9], [kR - 0.5, 2.7], [0, 2.9]], 64, { bevel: 0.25, round: 2 }).rotateX(Math.PI / 2), km, [kx, ky, zf + 0.55], cabShell, { width: 2.2, opacity: 0.85 });
    cabLines.push(knob.e.material);
    const tick = see(panel, box(0.8, 2.6, 0.7, 0.2), km, [kx, ky + 2.2, zf + 3.6], cabShell, { width: 1.8, opacity: 0.8 });
    cabLines.push(tick.e.material);
    const [sx, sy] = PANEL.display;
    const disp = see(panel, box(12, 4.4, 0.6, 0.4), xg({ base: 0.03, rim: 0.2, power: 2, edge: 0.4, through: 0.15 }), [sx, sy, zf + 0.75], cabShell, { width: 1.8, opacity: 0.7 });
    cabLines.push(disp.e.material);
    for (const x of [19.4, 23.2, 27]) {
      const b = see(panel, lathe([[0, 0], [1.25, 0], [1.25, 0.5], [0, 0.75]], 32, { bevel: 0.15 }).rotateX(Math.PI / 2), km, [x, sy, zf + 0.55], cabShell, { width: 1.8, opacity: 0.7 });
      cabLines.push(b.e.material);
    }
  }
  /* the four adjustable feet (solid): a rubber pad, a threaded stem, a lock nut */
  const feet = part("feet");
  const footMetal = solid(0x6c747b, { rough: 0.42, metal: 0.4 });
  const footRubber = solid(0x2b3035, { rough: 0.85 });
  footMetal.emissive.copy(SIGNAL);
  footMetal.emissiveIntensity = 0;
  footRubber.emissive.copy(SIGNAL);
  footRubber.emissiveIntensity = 0;
  for (const [x, , z] of FEET) {
    addMesh(feet, lathe([[0, 0], [2.9, 0], [2.9, 0.7], [2.3, 1.3], [0, 1.3]], 48, { bevel: 0.15, round: 2 }), footRubber, { pos: [x, 0, z] });
    addMesh(feet, cyl(1.0, 1.0, 0.1, 24), footMetal, { pos: [x, 1.8, z], edges: false });
    addMesh(feet, cyl(1.8, 0.7, 0.12, 6), footMetal, { pos: [x, 2.1, z] });
  }
  frame.add(cab, door, panel, feet);

  /* ═════════════ 2 · THE SUSPENDED UNIT — solid, three greys ═════════════ */
  /* the tub: two halves joined by a flange (its seam), lugs for the springs and dampers, bosses for the bolts, ribs */
  const tub = part("tub");
  const tubBack = new THREE.Group(), tubFront = new THREE.Group();
  tub.add(tubBack, tubFront);
  const tubMat = solid(0x434a51, { rough: 0.5, coat: 0.35, coatRough: 0.45, double: true });
  tubMat.emissive.copy(VEILLE);
  tubMat.emissiveIntensity = 0;
  const tubGlassMat = glass(BRAND.ink, { base: 0.003, rim: 0.32, power: 2.2, edge: 0.5, spec: 0.3, through: 0.22 });
  const tubEdges = [];
  const backGeo = lathe([[0, -21.7], [7.6, -21.7], [9, -21.1], [23.6, -21.1], [26.2, -20.3], [27, -18.4], [27, -1.3], [28.6, -1.3], [28.6, -0.06], [26.4, -0.06]], 112, { bevel: 0.4, round: 2 }).rotateX(Math.PI / 2);
  const frontGeo = lathe([[26.4, 0.06], [28.6, 0.06], [28.6, 1.3], [27, 1.3], [27, 15], [26.2, 17.6], [24, 19.8], [20.5, 21.1], [18.2, 21.6], [17.4, 21.7]], 112, { bevel: 0.4, round: 2 }).rotateX(Math.PI / 2);
  const tubPiece = (g, geo, pos, rot, edges = true) => {
    const m = addMesh(tub, geo, tubMat, { pos, rot, edgeOpacity: 0.55, edges });
    g.add(m); // addMesh put it in `tub`: move it into its half
    if (edges) tubEdges.push(m.children[0].material);
    return m;
  };
  tubPiece(tubBack, backGeo);
  tubPiece(tubFront, frontGeo);
  // the tub as glass (skin 0): the same two shells
  for (const [g, geo] of [[tubBack, backGeo], [tubFront, frontGeo]]) {
    const m = new THREE.Mesh(geo, tubGlassMat);
    g.add(m);
    tubShell.push(m);
  }
  {
    // the back: the bearing hub and six ribs; the seam's studs on the front half's flange
    const back = [cyl(8.4, 2.6, 0.4, 48, 6.6).rotateX(-Math.PI / 2).translate(0, 0, -22.9)];
    for (let i = 0; i < 6; i++) back.push(placed(box(1.4, 15, 2.2, 0.3), { pos: [Math.cos((i / 6) * TAU + 0.5) * 16.6, Math.sin((i / 6) * TAU + 0.5) * 16.6, -22.1], rotZ: (i / 6) * TAU + 0.5 + Math.PI / 2 }));
    tubPiece(tubBack, mergeGeometries(back));
    const studs = [];
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; studs.push(placed(cyl(0.75, 3.2, 0.12, 12).rotateX(Math.PI / 2), { pos: [27.9 * Math.cos(a), 27.9 * Math.sin(a), 0] })); }
    tubPiece(tubFront, mergeGeometries(studs), null, null, false);
    // the springs' lugs (upper flanks) and the dampers' lugs (under), on the back half; the transport bolts' bosses
    for (const s of [...SPRINGS, ...DAMPERS]) {
      const [x, y, z] = s.from, lx = x - TX, ly = ry(y), a = Math.atan2(ly, lx), up = s.from[1] > TY;
      tubPiece(tubBack, box(4.4, up ? 5.4 : 4.4, 5.2, 0.6), [Math.cos(a) * (up ? 27.4 : 26.8), Math.sin(a) * (up ? 27.4 : 26.8), rz(z)], [0, 0, a - Math.PI / 2]);
      tubPiece(tubBack, cyl(1.45, 5.6, 0.15, 24).rotateX(Math.PI / 2), [lx, ly, rz(z)]); // the eye
    }
    for (const [x, y] of BOLTS.heads) tubPiece(tubBack, cyl(2.7, 4.2, 0.3, 32).rotateX(Math.PI / 2), [x - TX, ry(y), rz(TUB.z0) - 2]);
    // the bosses of the weights' bolts (hidden, assembled; seen on the bench)
    for (const x of [-12, 12]) tubPiece(tubBack, cyl(2.2, 4, 0.2, 24), [x, 25.6, 1]);
  }
  /* the bellows (the door gasket): folded rubber from the tub's mouth to the door */
  const bellows = part("bellows");
  const rubber = solid(0x23272b, { rough: 0.82, double: true });
  addMesh(bellows, lathe([[17.6, rz(20)], [18.6, rz(21.4)], [16.9, rz(22.9)], [18.8, rz(24.5)], [16.9, rz(26.1)], [18.5, rz(27.6)], [16.7, rz(28.9)], [16.2, rz(30.2)]], 96, { bevel: 0.45, round: 2 }).rotateX(Math.PI / 2), rubber, { edgeOpacity: 0.45 });

  /* the drum: perforated stainless (smooth once it spins), three lifters, a bright front lip */
  const drum = part("drum");
  const drumSpin = new THREE.Group(); // turns with `drum` (a stroboscope); the laundry turns with it
  drum.add(drumSpin);
  const holed = solid(0xd2d7db, { rough: 0.4, metal: 0.3, double: true });
  holed.map = HOLES;
  const smear = solid(0xcdd2d6, { rough: 0.5, metal: 0.22, double: true });
  const lipMat = solid(0xd3d8dc, { rough: 0.26, metal: 0.42, double: true });
  for (const m of [holed, smear, lipMat]) { m.emissive.copy(VEILLE); m.emissiveIntensity = 0; }
  const dLen = DRUM.z1 - DRUM.z0, dMid = rz((DRUM.z0 + DRUM.z1) / 2);
  const barrelGeo = new THREE.CylinderGeometry(DRUM.r, DRUM.r, dLen, 128, 1, true).rotateX(Math.PI / 2);
  HOLES.repeat.set(64, 15);
  const barrelHoled = addMesh(drum, barrelGeo, holed, { pos: [0, 0, dMid], edgeOpacity: 0.5 }); // the holes do not turn: they would flicker
  const barrelSmooth = addMesh(drum, barrelGeo, smear, { pos: [0, 0, dMid], edgeOpacity: 0.5 });
  addMesh(drum, lathe([[0, 1.6], [5.5, 1.6], [6.4, 0.6], [14, 0.6], [15, 0], [DRUM.r, 0]], 96, { bevel: 0.3, round: 2 }).rotateX(Math.PI / 2), smear, { pos: [0, 0, rz(DRUM.z0)], edgeOpacity: 0.4 });
  addMesh(drum, lathe([[DRUM.r, 0], [DRUM.r, 1.1], [21.2, 2.4], [18.3, 2.9], [17.5, 2.5]], 96, { bevel: 0.3, round: 2 }).rotateX(Math.PI / 2), lipMat, { pos: [0, 0, rz(DRUM.z1)], edgeOpacity: 0.7 });
  const lifterMat = solid(0xb3b8bc, { rough: 0.5, coat: 0.2 });
  lifterMat.emissive.copy(VEILLE);
  lifterMat.emissiveIntensity = 0;
  for (let i = 0; i < DRUM.lifters; i++) {
    const g = new THREE.Group();
    g.rotation.z = (60 + i * 120) * DEG;
    drumSpin.add(g);
    const m = addMesh(drum, plate([[-3.6, 0], [3.6, 0], [1.4, 4.4], [-1.4, 4.4]], dLen - 4, { bevel: 0.6, round: 2 }), lifterMat, { pos: [0, -DRUM.rIn - 0.2, dMid - (dLen - 4) / 2] });
    g.add(m);
  }

  /* the laundry: ten bundles of cloth — a ring round the wall (clump 0) → one ball stuck to one side (clump 1) */
  const laundry = part("laundry");
  const laundrySpin = new THREE.Group();
  laundry.add(laundrySpin);
  const BALL = { r: DRUM.rIn - LAUNDRY.ballR, z: 6 };
  const lumpGeos = [0, 1, 2].map((s) => {
    const g = new THREE.SphereGeometry(1, 22, 16), P = g.attributes.position, r = seeded(70 + s), ph = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const k = 1 + 0.15 * Math.sin(3.1 * x + ph[0]) * Math.sin(2.7 * y + ph[1]) + 0.09 * Math.sin(5.3 * z + ph[2] + 2 * x) + 0.05 * Math.sin(9 * y + 4 * z);
      P.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return g;
  });
  const lumps = [];
  {
    const N = 10, rnd = seeded(4242);
    for (let k = 0; k < N; k++) {
      // in the ball: a point of a small sphere (golden spiral)
      const t = (k + 0.5) / N, phi = Math.acos(1 - 2 * t), th = k * 2.39996;
      const o = [4.6 * Math.sin(phi) * Math.cos(th), 4.6 * Math.cos(phi), 4.6 * Math.sin(phi) * Math.sin(th)];
      const rT = BALL.r + o[1];
      const mat = solid(new THREE.Color().lerpColors(new THREE.Color(0x8a857b), INK, 0.35 + 0.5 * rnd()), { rough: 0.92 });
      mat.emissive.copy(VEILLE);
      mat.emissiveIntensity = 0;
      const m = addMesh(laundry, lumpGeos[k % 3], mat, { edges: false });
      laundrySpin.add(m);
      lumps.push({
        m, mat, cloth: mat.color.clone(), sig: SIGNAL.clone().multiplyScalar(0.78 + 0.22 * rnd()),
        a0: ((k + 0.5) / N) * TAU - Math.PI + (rnd() - 0.5) * 0.2, r0: DRUM.rIn - 2.3, z0: -6 + ((k * 7) % 10) * 1.7,
        a1: o[0] / rT, r1: rT, z1: BALL.z + o[2],
        s0: [6.6 + rnd(), 2.3, 5.4 + rnd()], s1: [4.4 + rnd() * 0.8, 4.0 + rnd() * 0.6, 4.4 + rnd() * 0.8], tw: (rnd() - 0.5) * 0.8,
      });
    }
  }
  /* the arrow: from the ball outward along the radius, thick, signal, drawn over everything */
  const arrow = part("arrow");
  const arrowMat = glow(BRAND.signal, 1.5);
  arrowMat.depthTest = false;
  const shaft = addMesh(arrow, new THREE.CylinderGeometry(1.35, 1.35, 1, 20), arrowMat, { edges: false });
  const head = addMesh(arrow, new THREE.ConeGeometry(3.6, 7.5, 24), arrowMat, { edges: false });
  head.rotation.z = Math.PI; // points outward (−y in the laundry's frame, where the ball is at angle 0)
  shaft.renderOrder = head.renderOrder = 35;
  arrow.position.z = BALL.z;
  laundrySpin.add(arrow);

  /* the two concrete counterweights: the heart — light, matte, pores, broken edges, a veille edge when named */
  const crete = () => {
    const m = solid(0xd6d1c6, { rough: 0.95 });
    m.map = CRETE;
    m.bumpMap = CRETE;
    m.bumpScale = 0.25;
    m.emissive.copy(VEILLE);
    m.emissiveIntensity = 0;
    return m;
  };
  const creteLines = [];
  const weightTop = part("weightTop");
  const wt = WEIGHT_TOP, saddle = TUB.r + 0.6, legX = 19, topY = ry(wt.y1);
  const topMat = crete();
  {
    const legY = Math.sqrt(saddle * saddle - legX * legX), a0 = Math.atan2(legY, legX), out = [[-wt.x1, topY], [wt.x1, topY], [wt.x1, legY + 1.5], [legX, legY]];
    for (let i = 1; i < 24; i++) { const a = a0 + (i / 24) * (Math.PI - 2 * a0); out.push([saddle * Math.cos(a), saddle * Math.sin(a)]); }
    out.push([-legX, legY], [-wt.x1, legY + 1.5]);
    const depth = wt.z1 - wt.z0;
    const m = addMesh(weightTop, plate(out, depth, { bevel: 0.7, round: 1 }), topMat, { pos: [0, 0, rz((wt.z0 + wt.z1) / 2) - depth / 2], edgeWidth: 2.2 });
    creteLines.push(m.children[0].material);
    // the two counterbores where its bolts sit
    for (const x of [-12, 12]) { const c = addMesh(weightTop, cyl(2.6, 0.8, 0.2, 32), topMat, { pos: [x, topY - 0.3, rz(0)], edgeWidth: 2 }); creteLines.push(c.children[0].material); }
  }
  const weightFront = part("weightFront");
  const wf = WEIGHT_FRONT, frontMat = crete();
  {
    const half = (wf.open / 2) * DEG, s = new THREE.Shape();
    const aS = -Math.PI / 2 + half, aE = -Math.PI / 2 - half + TAU;
    s.moveTo(wf.rOut * Math.cos(aS), wf.rOut * Math.sin(aS));
    s.absarc(0, 0, wf.rOut, aS, aE, false);
    s.lineTo(wf.rIn * Math.cos(aE), wf.rIn * Math.sin(aE));
    s.absarc(0, 0, wf.rIn, aE, aS, true);
    s.closePath();
    const m = addMesh(weightFront, plate(s, wf.z1 - wf.z0, { bevel: 0.7, round: 1, curveSegments: 48 }), frontMat, { pos: [0, 0, rz(wf.z0)], edgeWidth: 2.2 });
    creteLines.push(m.children[0].material);
  }
  /* their four long bolts: two down through the slab, two back through the ring */
  const weightBolts = part("weightBolts");
  const boltSteel = solid(0x8f979e, { rough: 0.38, metal: 0.45 });
  const longBolt = (len) => mergeGeometries([cyl(1.55, 1.1, 0.15, 6).translate(0, 0.55 + 0.3, 0), cyl(2.1, 0.3, 0.05, 32).translate(0, 0.15, 0), cyl(0.62, len, 0.1, 16).translate(0, -len / 2, 0)]);
  const topBolts = new THREE.Group(), frontBolts = new THREE.Group();
  weightBolts.add(topBolts, frontBolts);
  for (const x of [-12, 12]) { const m = addMesh(weightBolts, longBolt(22), boltSteel, { pos: [x, topY + 0.1, rz(0)] }); topBolts.add(m); }
  const fbR = (wf.rIn + wf.rOut) / 2;
  for (const a of [32, 148]) {
    const m = addMesh(weightBolts, longBolt(16), boltSteel, { pos: [fbR * Math.cos(a * DEG), fbR * Math.sin(a * DEG), rz(wf.z1)], rot: [Math.PI / 2, 0, 0] });
    frontBolts.add(m);
  }
  unit.add(tub, bellows, drum, laundry, weightTop, weightFront, weightBolts);

  /* ═════════════ 3 · WHAT IT HANGS FROM: springs above, dampers under ═════════════ */
  const springs = part("springs");
  const springMat = solid(0xa2aab0, { rough: 0.34, metal: 0.45 });
  springMat.emissive.copy(VEILLE);
  springMat.emissiveIntensity = 0;
  const dampers = part("dampers");
  const damperBody = solid(0x4b5258, { rough: 0.45, metal: 0.3, coat: 0.2 });
  const damperRod = solid(0xc1c7cc, { rough: 0.22, metal: 0.45 });
  for (const m of [damperBody, damperRod]) { m.emissive.copy(VEILLE); m.emissiveIntensity = 0; }
  const legs = [];
  const Y = new THREE.Vector3(0, 1, 0);
  for (const s of SPRINGS) {
    const from = new THREE.Vector3(...s.from), to = new THREE.Vector3(...s.to), L0 = from.distanceTo(to);
    const g = new THREE.Group();
    springs.add(g);
    const coil = addMesh(springs, new THREE.TubeGeometry(new Helix(2.05, L0, 11), 520, 0.44, 8, false), springMat, { edges: false });
    g.add(coil);
    for (const y of [0, L0]) { const eye = addMesh(springs, new THREE.TorusGeometry(1.15, 0.44, 8, 20), springMat, { edges: false, pos: [0, y, 0] }); g.add(eye); }
    addMesh(springs, box(5.6, 1.5, 6.4, 0.35), springMat, { pos: [s.to[0] - Math.sign(s.to[0]) * 0.4, CAB.y1 - CAB.wall - 0.9, s.to[2]] }); // the bracket under the top
    legs.push({ g, from, to, L0, kind: "spring" });
  }
  for (const s of DAMPERS) {
    const from = new THREE.Vector3(...s.from), to = new THREE.Vector3(...s.to);
    const g = new THREE.Group();
    dampers.add(g);
    g.add(addMesh(dampers, cyl(1.95, 11, 0.3, 32), damperBody, { pos: [0, 5.5 + 1.2, 0] }));
    g.add(addMesh(dampers, cyl(1.5, 3.0, 0.2, 24).rotateX(Math.PI / 2), damperBody, { pos: [0, 0, 0] }));
    const rod = new THREE.Group();
    g.add(rod);
    rod.add(addMesh(dampers, cyl(0.62, 12, 0.1, 16), damperRod, { pos: [0, -6, 0], edges: false }));
    rod.add(addMesh(dampers, cyl(1.4, 2.8, 0.2, 24).rotateX(Math.PI / 2), damperBody, { pos: [0, 0, 0] }));
    addMesh(dampers, box(6, 2.6, 5.6, 0.4), damperBody, { pos: [s.to[0], CAB.y0 + 1.3, s.to[2]] }); // the bracket on the base
    legs.push({ g, rod, from, to, kind: "damper" });
  }
  frame.add(springs, dampers); // they join the frame (cabinet) to the unit: update() stretches them

  /* ═════════════ 4 · THE TRANSPORT BOLTS (signal) and their caps ═════════════ */
  const bolts = part("bolts");
  const capsP = part("caps");
  const headMat = solid(BRAND.signal, { rough: 0.42, metal: 0.22 });
  headMat.emissive.copy(SIGNAL);
  const rodMat = solid(0x8b9399, { rough: 0.36, metal: 0.45 });
  const sleeveMat = solid(0x9aa0a5, { rough: 0.6, coat: 0.2 }); // the plastic spacer: light, so the long rod reads
  const capMat = solid(0x2e3338, { rough: 0.6, coat: 0.3 });
  const boltG = [];
  BOLTS.heads.forEach(([x, y], k) => {
    const g = new THREE.Group();
    g.position.set(x, y, CAB.z0);
    bolts.add(g);
    const parts3 = [
      [cyl(BOLTS.headR, 1.6, 0.2, 6).rotateX(Math.PI / 2), headMat, [0, 0, -1.25]],
      [cyl(BOLTS.headR * 1.3, 0.35, 0.05, 32).rotateX(Math.PI / 2), rodMat, [0, 0, -0.25]],
      [cyl(BOLTS.rodR, 10.2, 0.1, 16).rotateX(Math.PI / 2), rodMat, [0, 0, 5.1]],
      [cyl(1.3, 4.6, 0.2, 24).rotateX(Math.PI / 2), sleeveMat, [0, 0, 2.3]],
    ];
    for (const [geo, mat, pos] of parts3) g.add(addMesh(bolts, geo, mat, { pos, edgeOpacity: mat === headMat ? 0.7 : 0.6 }));
    const pt = new THREE.Sprite(spriteMat(BRAND.signal, 1.25, false)); // the red point, read through the whole machine
    pt.position.set(0, 0, -2.4);
    pt.scale.set(7.5, 7.5, 1);
    pt.renderOrder = 40;
    g.add(pt);
    const cap = addMesh(capsP, lathe([[0, 0], [2.6, 0], [2.6, 0.45], [2.0, 0.95], [0, 1.05]], 40, { bevel: 0.12, round: 2 }).rotateX(-Math.PI / 2), capMat, { pos: [x, y, CAB.z0 - 0.05] });
    boltG.push({ g, x, y, pt, cap, side: k === 1 ? 1 : -1 });
  });
  frame.add(bolts, capsP);

  /* ═════════════ 5 · THE BLOW: where it goes (`through`, signal) and where it dies (`soak`, veille) ═════════════ */
  const blow = new THREE.Group();
  frame.add(blow);
  const zb = CAB.z0 - 0.35, xl = CAB.x0 - 0.35, xr = CAB.x1 + 0.35, yb = CAB.y0 + 0.3, zf = CAB.z1 + 0.35, yt = CAB.y1 + 0.35, tz = TUB.z0 - 0.4;
  const [b0, b1, b2] = BOLTS.heads;
  const PATHS = [
    [[b0[0], b0[1], tz], [b0[0], b0[1], zb], [xl, b0[1], zb], [xl, yb, zb], [FEET[0][0], 1.3, FEET[0][2]]],
    [[b1[0], b1[1], tz], [b1[0], b1[1], zb], [xr, b1[1], zb], [xr, yb, zb], [FEET[1][0], 1.3, FEET[1][2]]],
    [[b2[0], b2[1], tz], [b2[0], b2[1], zb], [b2[0], yb, zb], [xl, yb, zb], [xl, yb, zf], [FEET[2][0], 1.3, FEET[2][2]]],
    [[b2[0], b2[1], tz], [b2[0], b2[1], zb], [b2[0], yb, zb], [xr, yb, zb], [xr, yb, zf], [FEET[3][0], 1.3, FEET[3][2]]],
    [[b1[0], b1[1], zb], [b1[0], yt, zb], [xr, yt, zb], [xr, yt, zf], [xr, DENT[1], zf]],
  ].map((pts) => {
    const line = fatLine(pts, { color: BRAND.signal, width: 3.4, dashed: true, additive: true, hdr: 1.5, opacity: 0.95 });
    line.material.gapSize = 1e5;
    line.material.dashSize = 0.001;
    line.frustumCulled = false;
    blow.add(line);
    const V = pts.map((q) => new THREE.Vector3(...q)), cum = [0];
    for (let i = 1; i < V.length; i++) cum.push(cum[i - 1] + V[i].distanceTo(V[i - 1]));
    const hd = new THREE.Sprite(spriteMat(BRAND.signal, 1.9));
    hd.scale.set(7, 7, 1);
    hd.renderOrder = 6;
    blow.add(hd);
    return { line, hd, V, cum, len: cum[cum.length - 1] };
  });
  const along = (P, s, out) => {
    const c = P.cum;
    let i = 1;
    while (i < c.length - 1 && c[i] < s) i++;
    const seg = c[i] - c[i - 1];
    return out.lerpVectors(P.V[i - 1], P.V[i], seg > 0 ? clamp01((s - c[i - 1]) / seg) : 0);
  };
  const soakHeads = legs.map(() => {
    const s = new THREE.Sprite(spriteMat(BRAND.veille, 1.7));
    s.scale.set(7, 7, 1);
    s.renderOrder = 6;
    blow.add(s);
    return s;
  });

  /* ═════════════ 6 · THE BENCH PROPS: the twin without concrete, the 500-kilo weight ═════════════ */
  const twin = part("twin");
  twin.position.set(TX + BENCH.twin[0], TY + BENCH.twin[1], TZ + BENCH.twin[2]);
  const twinTub = solid(0x434a51, { rough: 0.5, coat: 0.35, coatRough: 0.45, double: true });
  const twinGlass = glass(BRAND.ink, { base: 0.003, rim: 0.32, power: 2.2, edge: 0.5, spec: 0.3, through: 0.22 });
  const twinTubMeshes = [];
  for (const geo of [backGeo, frontGeo]) {
    twinTubMeshes.push(addMesh(twin, geo, twinTub, { edgeOpacity: 0.55 }));
    const gm = new THREE.Mesh(geo, twinGlass);
    twin.add(gm);
    twinShell.push(gm);
  }
  const twinSteel = solid(0xcdd2d6, { rough: 0.5, metal: 0.22, double: true });
  addMesh(twin, barrelGeo, twinSteel, { pos: [0, 0, dMid], edgeOpacity: 0.5 });
  addMesh(twin, lathe([[DRUM.r, 0], [DRUM.r, 1.1], [21.2, 2.4], [18.3, 2.9], [17.5, 2.5]], 96, { bevel: 0.3, round: 2 }).rotateX(Math.PI / 2), twinSteel, { pos: [0, 0, rz(DRUM.z1)], edgeOpacity: 0.7 });
  const twinSpin = new THREE.Group();
  twin.add(twinSpin);
  const twinBall = solid(BRAND.signal, { rough: 0.9 });
  for (let k = 0; k < 7; k++) {
    const L = lumps[k];
    const m = addMesh(twin, lumpGeos[k % 3], twinBall, { edges: false, pos: [L.r1 * Math.sin(L.a1), -L.r1 * Math.cos(L.a1), L.z1], rot: [0, 0, L.a1] });
    m.scale.set(...L.s1);
    twinSpin.add(m);
  }
  const twinArrowMat = glow(BRAND.signal, 1.5);
  twinArrowMat.depthTest = false;
  const tShaft = addMesh(twin, new THREE.CylinderGeometry(1.35, 1.35, 1, 20), twinArrowMat, { edges: false });
  const tHead = addMesh(twin, new THREE.ConeGeometry(3.6, 7.5, 24), twinArrowMat, { edges: false });
  tHead.rotation.z = Math.PI;
  tShaft.renderOrder = tHead.renderOrder = 35;
  const twinArrow = new THREE.Group();
  twinArrow.add(tShaft, tHead);
  twinArrow.position.z = BALL.z;
  twinSpin.add(twinArrow);

  const weight500 = part("weight500");
  const iron = solid(0x5d656e, { rough: 0.55, metal: 0.38, coat: 0.2 }); // un cran plus clair (21/11) : sortait sombre sur sombre
  const WH = BENCH.weightH;
  const w500 = new THREE.Group(); // the falling body (its root stays on the floor: the shadow)
  weight500.add(w500);
  {
    const bodyH = WH - 11.5;
    w500.add(addMesh(weight500, box(38, 3.2, 28, 0.8), iron, { pos: [0, 1.6, 0] }));
    w500.add(addMesh(weight500, plate([[-17, 0], [17, 0], [11.5, bodyH], [-11.5, bodyH]], 24, { bevel: 1.1, round: 2 }), iron, { pos: [0, 3.2, -12] }));
    w500.add(addMesh(weight500, box(14, 7.5, 0.9, 0.3), iron, { pos: [0, 3.2 + bodyH * 0.45, 12.2] })); // the cast plate (blank)
    w500.add(addMesh(weight500, box(9, 2.6, 9, 0.6), iron, { pos: [0, 3.2 + bodyH + 1.3, 0] }));
    w500.add(addMesh(weight500, new THREE.TorusGeometry(5.2, 1.5, 16, 40), iron, { pos: [0, 3.2 + bodyH + 2.6 + 4.6, 0], edges: false }));
  }
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: DOT, transparent: true, opacity: 0, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(70, 60).rotateX(-Math.PI / 2), shadowMat);
  shadow.position.y = 0.06;
  shadow.renderOrder = 1;
  weight500.add(shadow);
  const settleRing = segments((() => { const s = []; circleSegs(s, 0, 0, 0, 25, 48); return s; })(), BRAND.ink, 2, 0);
  settleRing.rotation.x = -Math.PI / 2;
  settleRing.position.y = 0.08;
  weight500.add(settleRing);
  const weightAt = [BENCH.weight[0] + BENCH_FROM[0], BENCH.weight[1] + BENCH_FROM[1], BENCH.weight[2] + BENCH_FROM[2]];
  weight500.position.set(...weightAt);
  root.add(twin, weight500);

  /* every part: its own list of materials, fixed now (fade walks an array: no iterator in update) */
  const parts = { cab, door, panel, feet, tub, bellows, drum, laundry, weightTop, weightFront, weightBolts, springs, dampers, bolts, caps: capsP, arrow, twin, weight500 };
  for (const p of Object.values(parts)) p.userData.list = [...p.userData.part.mats];
  const tubSolidMats = [tubMat];
  asShell(doorShell, 19);
  asShell(cabShell, 21);
  asShell(tubShell, 14);
  asShell(twinShell, 15);

  /* ═════════════ the anchors ═════════════ */
  const A = {
    cab: anchor(cab, 0, CAB.y1, CAB.z1), door: anchor(door, dx, dy, dz), panel: anchor(panel, PANEL.knob[0], PANEL.knob[1], CAB.z1 + 3),
    foot: anchor(feet, FEET[3][0], 0, FEET[3][2]), dent: anchor(cab, ...DENT), back: anchor(cab, 0, 46, CAB.z0),
    tub: anchor(tubBack, -25.2, 9.4, -11), drum: anchor(drum, -13.6, 13.6, rz(DRUM.z1) + 1.6),
    laundry: anchor(laundrySpin, 0, -BALL.r, BALL.z), arrowTip: anchor(head, 0, 3.75, 0),
    weightTop: anchor(weightTop, -8, topY, rz(4)), weightFront: anchor(weightFront, fbR * Math.cos(140 * DEG), fbR * Math.sin(140 * DEG), rz(wf.z1)),
    springL: anchor(springs, ...SPRINGS[0].to), springR: anchor(springs, ...SPRINGS[1].to),
    damperL: anchor(dampers, ...DAMPERS[0].to), damperR: anchor(dampers, ...DAMPERS[1].to),
    bolts: anchor(bolts, 0, 50, CAB.z0 - 1.5),
    bolt0: anchor(boltG[0].g, 0, 0, -2), bolt1: anchor(boltG[1].g, 0, 0, -2), bolt2: anchor(boltG[2].g, 0, 0, -2),
    twin: anchor(twin, 0, TUB.r, 0), weight500: anchor(w500, 0, WH, 0),
  };
  const legAnchors = [A.springL, A.springR, A.damperL, A.damperR];

  // kept between frames: nothing allocated in update
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpD = new THREE.Vector3(), unitAt = new THREE.Vector3(TX, TY, TZ);
  const last = { cab: -1, crete: -1, cl: -1, tub: -1 };
  const smearAt = SPIN.smear;

  const ex = (e, d0, span) => settle(clamp01((e - d0) / span));
  function setArrow(sh, hd, pull, grp, on) {
    const L = 32 * clamp01(pull);
    grp.visible = pull > 0.02 && on > 0.004;
    sh.scale.set(1, Math.max(0.01, L), 1);
    sh.position.set(0, -DRUM.rIn - L / 2, 0);
    hd.position.set(0, -DRUM.rIn - L - 3.6, 0);
  }

  return {
    root, parts, A,
    update(p = {}, time = 0) {
      const {
        bench = 0, cab: kCab = 1, walk = 0, knock = 0, sway = 0, rpm = 0, drum: turns = 0, clump = 0, pull = 0, through = 0, soak = 0,
        bolt = 0, caps: kCaps = 0, dent = 0, skin = 1, hang = 1, explode = 0, solo = 0, twin: kTwin = 0, shove = 0, weight = 0,
        litWeights = 0, litSprings = 0, litCab = 0, litTub = 0, litDrum = 0, litBolts = 0,
      } = p;
      const onBench = bench > 0.5;
      const theta = turns * TAU;

      /* the cabinet walks and hammers; the unit goes with it (locked) or swings inside it (free) */
      const w = Math.min(WALK.max, walk);
      const ph = time * KNOCK.hz * TAU;
      frame.position.set(0, knock * KNOCK.hop * Math.max(0, Math.sin(ph)), w);
      frame.rotation.set(knock * 0.45 * DEG * Math.sin(ph + 1.9), -w * WALK.turn * DEG, knock * KNOCK.rock * DEG * Math.sin(ph + 0.7));
      const sp = time * SWAY.hz * TAU;
      unit.position.set(TX + sway * SWAY.cm * Math.sin(sp), TY + sway * SWAY.cm * 0.35 * Math.sin(2 * sp + 0.6), TZ);
      unit.rotation.set(0, 0, sway * SWAY.deg * DEG * Math.sin(sp + 0.4));
      // the bench's shove: the blow along the ball's direction — ours barely moves, the twin is thrown, both come back
      const kick = Math.sin(Math.PI * clamp01(shove)) * (1 - 0.25 * clamp01(shove));
      const bx = Math.sin(theta), by = -Math.cos(theta);
      if (onBench) {
        unit.position.x += 3 * kick * bx;
        unit.position.y += 1.2 * kick * by;
        unit.rotation.z += -1 * DEG * kick * bx;
      }
      twin.position.set(TX + BENCH.twin[0] + 10 * kick * bx, TY + BENCH.twin[1] + 3 * kick * by, TZ + BENCH.twin[2]);
      twin.rotation.z = -6 * DEG * kick * bx;

      /* the cabinet and what belongs to it */
      const ca = onBench ? 0 : clamp01(kCab);
      fade(cab, ca); fade(door, ca); fade(panel, ca); fade(feet, ca);

      /* the springs and dampers: from their lug on the unit to their point on the cabinet */
      const ghost = 1 - 0.85 * clamp01(solo);
      const hangA = clamp01(hang) * ghost;
      fade(springs, hangA); fade(dampers, hangA);
      unit.updateMatrix();
      const soakU = clamp01(soak);
      const soakI = Math.pow(1 - soakU, 1.3) * smooth(0, 0.06, soakU);
      for (let i = 0; i < legs.length; i++) {
        const l = legs[i];
        tmpA.copy(l.from).sub(unitAt).applyMatrix4(unit.matrix); // the lug, with the unit (frame coordinates)
        tmpB.copy(l.to);
        if (l.kind === "spring") {
          tmpD.subVectors(tmpB, tmpA);
          const len = tmpD.length();
          l.g.position.copy(tmpA);
          l.g.quaternion.setFromUnitVectors(Y, tmpD.divideScalar(len));
          l.g.scale.set(1, len / l.L0, 1);
        } else {
          tmpD.subVectors(tmpA, tmpB);
          const len = tmpD.length();
          l.g.position.copy(tmpB);
          l.g.quaternion.setFromUnitVectors(Y, tmpD.divideScalar(len));
          l.rod.position.set(0, len, 0);
        }
        legAnchors[i].position.lerpVectors(tmpA, tmpB, 0.5);
        const s = soakHeads[i];
        s.visible = soakI > 0.01 && hangA > 0.1 && !onBench;
        if (s.visible) {
          s.position.lerpVectors(tmpA, tmpB, 0.85 * soakU);
          s.material.opacity = soakI * hangA;
        }
      }
      const springGlow = 0.55 * clamp01(litSprings) + 0.9 * Math.sin(Math.PI * soakU);
      springMat.emissiveIntensity = damperBody.emissiveIntensity = springGlow;
      damperRod.emissiveIntensity = springGlow * 0.6;

      /* the drum: the steel smeared once it spins; the lifters and the laundry at `drum` turns (a stroboscope) */
      const spun = rpm >= smearAt;
      barrelHoled.visible = !spun;
      barrelSmooth.visible = spun;
      drumSpin.rotation.z = theta;
      laundrySpin.rotation.z = theta;
      const c = smooth(0, 1, clamp01(clump)), cc = smooth(0.2, 0.95, clump);
      const dl = 0.35 * clamp01(litDrum);
      for (let i = 0; i < lumps.length; i++) {
        const L = lumps[i];
        const a = lerp(L.a0, L.a1, c), r = lerp(L.r0, L.r1, c);
        L.m.position.set(r * Math.sin(a), -r * Math.cos(a), lerp(L.z0, L.z1, c));
        L.m.rotation.set(0, 0, a + L.tw * (1 - c));
        L.m.scale.set(lerp(L.s0[0], L.s1[0], c), lerp(L.s0[1], L.s1[1], c), lerp(L.s0[2], L.s1[2], c));
        if (last.cl !== cc) L.mat.color.copy(L.cloth).lerp(L.sig, cc);
        L.mat.emissiveIntensity = dl * (1 - cc);
      }
      last.cl = cc;
      holed.emissiveIntensity = smear.emissiveIntensity = lipMat.emissiveIntensity = lifterMat.emissiveIntensity = 0.22 * clamp01(litDrum);

      /* the tub: solid plastic ↔ glass; its veille when named */
      const sk = clamp01(skin);
      tub.visible = ghost > 0.004;
      fadeList(tubSolidMats, ghost * sk);
      fadeList(tubEdges, ghost * (0.35 + 0.65 * sk));
      tubGlassMat.uniforms.uAmount.value = ghost * (1 - sk);
      tubMat.emissiveIntensity = 0.3 * clamp01(litTub);
      if (last.tub !== litTub) {
        for (let i = 0; i < tubEdges.length; i++) tubEdges[i].color.copy(INK).lerp(VEILLE_L, clamp01(litTub));
        tubGlassMat.uniforms.uColor.value.copy(INK).lerp(VEILLE, clamp01(litTub));
        last.tub = litTub;
      }
      fade(bellows, ghost);
      fade(drum, ghost);
      fade(laundry, ghost * ghost); // a red ball would pull the eye off the concrete
      fade(arrow, ghost * ghost);
      setArrow(shaft, head, pull, arrow, ghost * ghost);
      fade(weightBolts, 0.25 + 0.75 * ghost);
      fade(weightTop, 1);
      fade(weightFront, 1);

      /* the concrete: its veille edge, a breath of veille on it at full */
      const lw = clamp01(litWeights);
      if (last.crete !== lw) {
        const k = Math.min(1, lw * 2.6);
        for (let i = 0; i < creteLines.length; i++) creteLines[i].color.copy(DARK).lerp(VEILLE_L, k);
        topMat.emissiveIntensity = frontMat.emissiveIntensity = 0.1 * lw;
        last.crete = lw;
      }

      /* the transport bolts: in → pulled out (their long rods show) → out and dropped behind; then the caps */
      const showBolts = onBench ? 0 : 1;
      fade(bolts, showBolts);
      fade(capsP, showBolts * smooth(0, 0.35, kCaps));
      headMat.emissiveIntensity = 0.2 + 1.3 * clamp01(litBolts);
      for (let k = 0; k < boltG.length; k++) {
        const B = boltG[k];
        const bk = clamp01((bolt - 0.04 * k) / 0.92);
        const out = smooth(0, 0.82, bk);
        const drop = clamp01((bk - 0.82) / 0.18), dE = smooth(0, 1, drop);
        B.g.position.set(B.x, B.y - (B.y - 1.9) * drop * drop, CAB.z0 - 10.6 * out + 8.4 * dE);
        B.g.rotation.set(0.25 * dE * (k - 1), B.side * 90 * DEG * dE, 0);
        B.pt.material.opacity = 0.85 * clamp01(litBolts) * (1 - smooth(0.1, 0.6, bk));
        B.pt.visible = B.pt.material.opacity > 0.01;
        const cs = 0.55 + 0.45 * smooth(0, 1, kCaps);
        B.cap.scale.set(cs, cs, cs);
      }

      /* the dent: creases and the bent corner, chips that fall to the tiles */
      const dn = onBench ? 0 : clamp01(dent);
      dentG.visible = dn > 0.01 && ca > 0.01;
      dentLines.material.opacity = smooth(0, 0.4, dn) * ca;
      for (let i = 0; i < chips.length; i++) {
        const C = chips[i];
        const f = clamp01((dn - C.at) / 0.22);
        C.m.visible = dn > C.at - 0.05;
        const g = f * f;
        C.m.position.set(lerp(C.from[0], C.to[0], f), lerp(C.from[1], C.to[1], g), lerp(C.from[2], C.to[2], f));
        C.m.rotation.set(C.spin[0] * f, C.spin[1] * f, C.spin[2] * f);
      }

      /* the blow goes THROUGH: heads along the bolts into the panels, the cabinet's lines and the feet light up */
      const th = onBench ? 0 : clamp01(through);
      const run = clamp01(th / 0.8), spread = smooth(0.62, 0.92, th);
      blow.visible = !onBench;
      for (let i = 0; i < PATHS.length; i++) {
        const P = PATHS[i];
        const s = run * P.len;
        P.line.visible = s > 0.05;
        P.line.material.dashSize = Math.max(0.001, s);
        P.line.material.opacity = 0.95 * (1 - 0.3 * spread);
        P.hd.visible = th > 0.001 && th < 0.97;
        if (P.hd.visible) {
          along(P, s, P.hd.position);
          P.hd.material.opacity = 1 - smooth(0.82, 0.97, th);
        }
      }
      footMetal.emissiveIntensity = 0.5 * spread;
      footRubber.emissiveIntensity = 0.18 * spread;
      const keyCab = litCab * 10 + spread;
      if (last.cab !== keyCab) {
        const lc = clamp01(litCab);
        for (let i = 0; i < cabLines.length; i++) cabLines[i].color.copy(INK).lerp(VEILLE_L, lc).lerp(SIGNAL_L, 0.85 * spread);
        for (let i = 0; i < cabGlass.length; i++) cabGlass[i].uniforms.uColor.value.copy(INK).lerp(VEILLE, 0.55 * lc).lerp(SIGNAL, 0.6 * spread);
        last.cab = keyCab;
      }

      /* the bench: the exploded view, staggered */
      const e = onBench ? clamp01(explode) : 0;
      const eSlab = ex(e, 0, 0.55), eTopB = ex(e, 0.1, 0.55), eRing = ex(e, 0.2, 0.55), eFrontB = ex(e, 0.28, 0.55), eHalf = ex(e, 0.34, 0.55), eBell = ex(e, 0.42, 0.55);
      weightTop.position.set(0, 26 * eSlab, 0);
      topBolts.position.set(0, 48 * eTopB, 0);
      weightFront.position.set(0, -8 * eRing, 40 * eRing);
      frontBolts.position.set(0, -8 * eFrontB, 58 * eFrontB);
      tubFront.position.set(0, 0, 22 * eHalf);
      tubBack.position.set(0, 0, -20 * eHalf);
      bellows.position.set(0, 0, 27 * eBell);

      /* the twin: the same tub without concrete, its ball and its arrow */
      const tw = onBench ? clamp01(kTwin) : 0;
      fade(twin, tw);
          if (tw > 0.004) {
        setA(twinTub, tw * sk);
        twinGlass.uniforms.uAmount.value = tw * (1 - sk);
        twinSpin.rotation.z = theta;
      } else twinGlass.uniforms.uAmount.value = 0;
      setArrow(tShaft, tHead, pull, twinArrow, tw);

      /* the 500-kilo weight: it falls, lands, squashes a little and settles; the floor gives a little */
      const wv = onBench ? clamp01(weight) : 0;
      fade(weight500, wv > 0.001 ? 1 : 0);
      if (wv > 0.001) {
        const fall = clamp01(wv / 0.78), b = clamp01((wv - 0.78) / 0.22);
        const sq = 0.08 * Math.exp(-7 * b) * Math.cos(9 * b) * (b > 0 ? 1 : 0);
        w500.position.y = 150 * (1 - fall * fall) - 0.5 * smooth(0, 1, b);
        w500.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
        shadowMat.opacity = 0.6 * smooth(0.25, 0.78, wv);
        settleRing.material.opacity = 0.5 * Math.sin(Math.PI * b);
        settleRing.visible = b > 0 && b < 1;
      }
    },
  };
}
