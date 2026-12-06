// DOSSIER 067 — Freinage d'urgence : THE SYSTEM, solid. Brief: docs/067-decors.md › systeme.js. The automatic
// emergency braking of your car, as the real parts of a radar + camera AEB (layout RECONSTITUTED, `sources`; no brand):
//   · THE RADAR behind the grille's badge: a die-cast housing finned at its back, the seal, a DOMED radome of mat dark
//     plastic (lit, never lit up), the side connector and latch, two ears bolted to a stamped bracket whose feet stand
//     on the bumper beam; `radar` lights one status diode on its flank.
//   · THE CAMERA under the windscreen's top, parallel to the glass: the black frit, the bracket glued on it, the housing
//     clipped in, the lens looking level down the road (glass, glint), the ribbed anti-glare hood in a V under the line
//     of sight; out of the car a piece of windscreen comes with it. `eye` lights a fine ring round the lens.
//   · THE CONTROL UNIT under the dashboard (the heart): a die-cast case, nine machined fins, four ears bolted on a
//     stamped tray whose back flange bolts to the cross-car beam, two connectors; `ecu` draws one fine bead round its top.
//   · WHAT HOLDS THEM (`mounts`, never exploded): the bumper beam and its crash boxes, the cross-car beam, the arm off
//     the left inner wing under the hydraulic block. In the X-ray, the cables and brake lines are there as things.
//   · THE HYDRAULIC BLOCK in the engine bay, front left: the machined block (the clearest piece), its sealing plugs, the
//     coils' dark cover and socket, the pump's motor, the four line unions on top, rubber-mounted on its bracket.
//   · THE LINES: two black data cables (radar → unit ← camera, along the bumper beam and the A-pillar), the command cable
//     (unit → block, through the bulkhead), four steel brake lines (block → the four calipers, under the floor for the
//     rear). They follow their parts through the exploded view (each end carries its part's offset).
//   · ON THE STREET (`ground`): the radar's fan on the road (a calm sweep, range arcs drifting out), the camera's cone,
//     the radar's track and its echo rings on the pedestrian, the camera's frame round it (« PIÉTON » is an HTML chip on
//     A.box) and the grey one round the bag, the 19 m band and the distance left, the learned shapes.
// THE SENSORS DO NOT SEE THROUGH THE PARKED CARS: the fan and the cone are cut at the parking strip's edge (x 150 →
// 158), and the track and the frame are held off while the pedestrian is in the gap (kidX > 160, gate to 168).
// Three greys: rubber and plastic dark; cast aluminium and steel middle; what is machined clear. metal ≤ 0.45.
//
//   buildSysteme() → { root, ground, A, update(S, time, px) }
//     root    the CAR's frame (plan.js): world.js adds it to the hero's pivoting body (it dives with it)
//     ground  the STREET's frame: world.js adds it to the scene
//     A       anchors: radar, eye, ecu, hydro, caliperFL, box (the frame's top-left corner, where « PIÉTON » hangs),
//             boxBag, bandEnd (the band's far end), distEnd (the pedestrian's feet)
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               sys explode radar eye ecu beam cone wires flow cmd fluid lock box boxBag band dist tooShort learned seen
//             and, to place what it draws on the street: drive kidX kidZ
import * as THREE from "three";
import { solid, glow, fatLine, edgesOf, anchor, box, cyl, lathe, plate, placed, makePart, addMesh, setPartOpacity, mergeGeometries, setGlow } from "@kit/build3d.js";
import { RADAR, EYE, ECU, HYDRO, SCREEN, EXPLODE, KID, BAG, BAND, STORY, LEARNED, carZ } from "./plan.js";

const VEILLE = 0x5cffb0, SIGNAL = 0xff5b2e, INK = 0xe9e4d8;
const G = { black: 0x15181b, dark: 0x262b30, mid: 0x5d646b, cast: 0x7b8289, clear: 0xb9bfc4 };
const V3 = (p) => new THREE.Vector3(p[0], p[1], p[2]);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (x, a, b) => clamp01((x - a) / (b - a));
const smooth = (u) => u * u * (3 - 2 * u);
// leaves fast, settles with a slight overshoot (the kit's explode)
const settle = (u) => smooth(u) + Math.sin(Math.PI * u) ** 2 * 0.055 * (u > 0.5 ? 1 : 0.25);
const lyingZ = (g) => g.rotateX(Math.PI / 2); // a lathe's axis y → z
const lyingX = (g) => g.rotateZ(-Math.PI / 2); // y → +x
const hex = (r, h) => cyl(r, h, 0.06, 6);

/* ─────────────────────────────────────────── shaders */

// a line's light: a dim ink sheen (wires), a fill that runs from its start (cmd, fluid) and pulses (flow)
// Where a line's vertex goes. Routed (uTaut 0): along the car, each end carried by its part's offset (uWin: how far
// along the line the start's offset reaches). Taut (uTaut 1, the exploded view): a clean arc from plug to plug, a true
// tube round it (its ring rebuilt from aRing), so nothing dangles in the air.
const LINE_HEAD = /* glsl */ `
  uniform vec3 uOffA, uOffB, uA, uB; uniform float uTaut, uArc, uR, uWin;
  attribute vec2 aRing;
  vec3 lnRing(float s) {
    vec3 d = (uB + uOffB) - (uA + uOffA) + vec3(0.0, uArc * 3.14159265 * cos(3.14159265 * s), 0.0);
    vec3 t = normalize(d + vec3(1e-4, 0.0, 0.0));
    vec3 ref = abs(t.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 n = normalize(cross(t, ref));
    return n * aRing.x + cross(t, n) * aRing.y;
  }
  vec3 lnPos(vec3 p, float s, vec3 ring) {
    vec3 routed = p + mix(uOffA, uOffB, smoothstep(0.0, uWin, s));
    vec3 c = mix(uA + uOffA, uB + uOffB, s) + vec3(0.0, uArc * sin(3.14159265 * s), 0.0);
    return mix(routed, c + uR * ring, uTaut);
  }`;
const LINE_VS = /* glsl */ `
  ${LINE_HEAD}
  varying float vS;
  void main() {
    vS = uv.x;
    vec3 p = lnPos(position, uv.x, lnRing(uv.x));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const LINE_FS = /* glsl */ `
  uniform vec3 uColor, uInk; uniform float uBase, uK, uFill, uPulse, uPhase, uLen, uPeriod;
  varying float vS;
  void main() {
    float s = vS * uLen;
    float f = uFill * (uLen + 10.0);
    float lit = (1.0 - smoothstep(f - 5.0, f, s)) * step(0.002, uFill);
    float head = exp(-pow((s - f + 3.0) / 4.0, 2.0)) * step(0.002, uFill) * (1.0 - step(uLen + 4.0, f));
    float ph = fract((s - uPhase) / uPeriod);
    float pul = smoothstep(0.0, 0.22, ph) * (1.0 - smoothstep(0.22, 0.5, ph)) * uPulse;
    float a = max(lit * 0.75 + head * 1.1, pul);
    vec3 c = uInk * uBase + uColor * uK * a;
    if (max(c.r, max(c.g, c.b)) < 0.004) discard;
    gl_FragColor = vec4(c, 1.0);
  }`;

// the radar's fan, flat on the road: a soft wedge, two edge lines, range arcs drifting out, one calm sweep
const FAN_VS = /* glsl */ `
  varying vec3 vP; varying vec3 vW;
  void main() {
    vP = position;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FAN_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uK, uHalf, uR, uSweep, uDrift;
  varying vec3 vP; varying vec3 vW;
  void main() {
    float r = length(vP.xz);
    float ang = atan(vP.x, max(-vP.z, 1e-3));
    float e = uHalf - abs(ang);
    float inside = smoothstep(-0.004, 0.02, e);
    float fall = (1.0 - smoothstep(0.3 * uR, uR, r)) * smoothstep(4.0, 30.0, r);
    float fw = max(fwidth(ang), 1e-5);
    float edge = 1.0 - smoothstep(fw * 0.8, fw * 2.4, abs(e));
    float ring = fract((r - uDrift) / 260.0);
    float fr = max(fwidth(r) / 260.0, 1e-5);
    float arc = (1.0 - smoothstep(fr, fr * 3.0, abs(ring - 0.5) - 0.012)) * step(0.0, e);
    float sw = exp(-pow((ang - uSweep) / 0.05, 2.0));
    float clip = 1.0 - smoothstep(142.0, 156.0, vW.x); // never past your lane's edge: the parked cars hide the rest
    float a = (inside * (0.09 + 0.55 * sw) + edge * 0.7 + arc * 0.3) * fall * clip;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * uK * a, 1.0);
  }`;

// the camera's cone: four faint faces, their edges crisp (barycentric), fading far, cut at the parking strip and the road
const CONE_VS = /* glsl */ `
  attribute vec3 aB; varying vec3 vB; varying vec3 vW;
  void main() {
    vB = aB;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const CONE_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uK, uScan;
  varying vec3 vB; varying vec3 vW;
  void main() {
    if (vW.y < 0.5) discard;
    float depth = 1.0 - vB.x;
    float e1 = vB.y / max(fwidth(vB.y), 1e-5), e2 = vB.z / max(fwidth(vB.z), 1e-5);
    float edge = 1.0 - smoothstep(0.8, 2.2, min(e1, e2));
    float scan = exp(-pow((fract(depth * 2.0 - uScan) - 0.5) / 0.05, 2.0)) * 0.12;
    float a = (0.025 + scan) * (1.0 - 0.5 * depth) + edge * 0.7;
    a *= smoothstep(0.0, 0.04, depth) * (1.0 - smoothstep(0.7, 1.0, depth));
    a *= 1.0 - smoothstep(142.0, 156.0, vW.x);
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * uK * a, 1.0);
  }`;

const additive = (uniforms, vs, fs) =>
  new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

/** A radome: a rounded footprint w × h, a straight lip `lip` deep, then its face bulging `bulge` more toward −z (a
 *  smooth grid: the light runs over it as one soft highlight — a moulded dome, never a flat lit slab). Back at z = 0. */
function pillow(w, h, lip, bulge, r) {
  const shell = box(w, h, lip, r).translate(0, 0, -lip / 2);
  const NX = 40, NY = 30, pos = [], idx = [];
  const cw = w - 1.2 * r, ch = h - 1.2 * r;
  for (let j = 0; j <= NY; j++)
    for (let i = 0; i <= NX; i++) {
      const u = -1 + (2 * i) / NX, v = -1 + (2 * j) / NY;
      const q = Math.min(1, (u ** 4 + v ** 4) ** 0.25);
      pos.push((u * cw) / 2, (v * ch) / 2, -lip + 0.03 - bulge * (1 - q * q) ** 0.8);
    }
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, c = a + NX + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  const cap = new THREE.BufferGeometry();
  cap.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cap.setIndex(idx);
  cap.computeVertexNormals();
  return { shell, cap };
}

/* ─────────────────────────────────────────── the learned shapes (flat cut-outs) */

const rrect = (w, h, r) => {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const disc = (r, hole = 0) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  if (hole) {
    const h = new THREE.Path();
    h.absarc(0, 0, hole, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
};
const T = 1.2; // their thickness
const flat = (shape) => plate(shape, T, { bevel: 0.2, round: 1, curveSegments: 12 });
/** A limb of length l and width w hanging from (x, y), turned by `a` (rad, + forward = +x). */
const limb = (x, y, l, w, a) => placed(flat(rrect(w, l, w / 2)), { pos: [x + (Math.sin(a) * l) / 2, y - (Math.cos(a) * l) / 2, 0], rotZ: a });
const bar = (x0, y0, x1, y1, w) => {
  const l = Math.hypot(x1 - x0, y1 - y0);
  return placed(flat(rrect(w, l, w / 2)), { pos: [(x0 + x1) / 2, (y0 + y1) / 2, 0], rotZ: Math.atan2(-(x1 - x0), y1 - y0) });
};
function person(h, { stride = 0.35, arm = 0.35, head = 0.085 } = {}) {
  const hip = 0.47 * h, sh = 0.78 * h;
  return mergeGeometries([
    placed(flat(disc(head * h)), { pos: [0.01 * h, 0.9 * h, 0] }),
    placed(flat(rrect(0.21 * h, 0.35 * h, 0.06 * h)), { pos: [0, 0.63 * h, 0], rotZ: -0.05 }),
    limb(0.02 * h, hip, 0.48 * h, 0.09 * h, stride),
    limb(-0.02 * h, hip, 0.48 * h, 0.09 * h, -stride * 0.85),
    limb(0.02 * h, sh, 0.37 * h, 0.07 * h, -arm),
    limb(-0.02 * h, sh, 0.37 * h, 0.07 * h, arm * 0.9),
  ]);
}
function cyclist(h) {
  const r = 0.2 * h, y = r, xr = -0.33 * h, xf = 0.36 * h, crank = [0, 0.24 * h], seat = [-0.1 * h, 0.5 * h], bars = [0.28 * h, 0.56 * h];
  return mergeGeometries([
    placed(flat(disc(r, r - 0.04 * h)), { pos: [xr, y, 0] }),
    placed(flat(disc(r, r - 0.04 * h)), { pos: [xf, y, 0] }),
    bar(xr, y, crank[0], crank[1], 0.035 * h),
    bar(crank[0], crank[1], seat[0], seat[1], 0.035 * h),
    bar(xr, y, seat[0], seat[1], 0.03 * h),
    bar(seat[0], seat[1] - 0.04 * h, bars[0], bars[1] - 0.04 * h, 0.035 * h),
    bar(bars[0], bars[1], xf, y, 0.035 * h),
    bar(seat[0], seat[1] + 0.02 * h, 0.1 * h, 0.82 * h, 0.14 * h), // the back, leaning
    placed(flat(disc(0.075 * h)), { pos: [0.17 * h, 0.93 * h, 0] }),
    bar(0.08 * h, 0.78 * h, bars[0], bars[1], 0.055 * h), // the arm
    bar(seat[0] + 0.02 * h, seat[1], 0.1 * h, 0.36 * h, 0.08 * h), // thigh
    bar(0.1 * h, 0.36 * h, crank[0] + 0.05 * h, crank[1] - 0.06 * h, 0.07 * h), // shin
  ]);
}

/* ─────────────────────────────────────────── the system */

export function buildSysteme() {
  const root = new THREE.Group();
  const ground = new THREE.Group();
  const parts = [];
  const hang = (name, pos) => {
    const p = makePart(name);
    p.position.set(pos[0], pos[1], pos[2]);
    root.add(p);
    parts.push(p);
    return p;
  };
  /** A mesh of `part`, hung in `group` (a sub-frame of the part). */
  // the parts' outlines step back (a fine line in the bevels, never a wireframe): the light draws the volumes
  const EDGE = 0.42;
  const put = (part, group, geo, mat, o = {}) => {
    const m = addMesh(part, geo, mat, { ...o, edgeOpacity: (o.edgeOpacity ?? 0.6) * EDGE, edgeWidth: o.edgeWidth ?? 1.3 });
    if (group !== part) group.add(m);
    return m;
  };
  // three greys: dark moulded plastic and rubber; die-cast aluminium and stamped steel; what is machined, clear
  const M = {
    cast: solid(0x8a9197, { rough: 0.56, metal: 0.32 }), //   die-cast aluminium: grainy, lit by its gradient
    fin: solid(0xaaaeb1, { rough: 0.5, metal: 0.2 }), //    its fins and machined faces, the clearest
    steel: solid(0x687077, { rough: 0.42, metal: 0.45 }), //  stamped steel brackets, bolts
    plastic: solid(0x2f353b, { rough: 0.6, coat: 0.18, coatRough: 0.5 }), // dark moulded plastic, mat
    housing: solid(0x4b5259, { rough: 0.5, coat: 0.25, coatRough: 0.4 }), // the camera's body, a step lighter
    hood: solid(0x30363c, { rough: 0.78, coat: 0.1, coatRough: 0.6 }), //                the anti-glare hood, deep mat
    rubber: solid(0x17191c, { rough: 0.9 }),
    plug: solid(0x41474e, { rough: 0.5, coat: 0.15 }), //     the connectors' shells
    dome: solid(0x394047, { rough: 0.5, coat: 0.55, coatRough: 0.22, double: true }), // the radome: mat dark plastic
    label: solid(0xb3b8bc, { rough: 0.85 }),
  };
  for (const k in M) M[k].userData.finish = false; // the machining rings moiré on flat faces

  /* ══ THE RADAR (its frame: centre of the housing, the radome toward −z) ══ */
  // a 77 GHz front radar as it is bolted in: a die-cast housing finned at its back, the rubber seal, a DOMED radome of
  // mat dark plastic (lit by the street, never lit up), the side connector and its latch, two ears bolted to a stamped
  // bracket whose feet sit on the bumper beam (the beam is in `mounts`). Its life: one status diode on its flank.
  const radar = hang("radar", RADAR.pos);
  const beadMat = glow(VEILLE, 1, { opacity: 0.999 });
  {
    put(radar, radar, box(12, 9, 2.6, 0.7), M.cast, { pos: [0, 0, 0.7] });
    for (let i = 0; i < 7; i++) put(radar, radar, box(0.55, 7.2, 1.6, 0.18), M.fin, { pos: [-4.8 + i * 1.6, -0.2, 2.75] });
    put(radar, radar, box(12.3, 9.3, 0.45, 0.22), M.rubber, { pos: [0, 0, -0.75], edges: false });
    const dome = pillow(11.4, 8.4, 0.9, 1.1, 0.8);
    put(radar, radar, dome.shell, M.dome, { pos: [0, 0, -0.95], edgeOpacity: 0.5 });
    put(radar, radar, dome.cap, M.dome, { pos: [0, 0, -0.95], edges: false });
    // the connector on the right side, its latch, the cable's boot
    put(radar, radar, box(2.8, 3.6, 3.0, 0.35), M.plug, { pos: [7.4, -0.6, 0.7] });
    put(radar, radar, box(1.9, 0.6, 2.4, 0.15), M.steel, { pos: [7.5, 1.45, 0.7] });
    put(radar, radar, lyingX(cyl(1.0, 2.2, 0.15, 20)), M.rubber, { pos: [9.7, -0.6, 0.8], edges: false });
    // the two ears, bolted to the stamped bracket; its uprights come down to two feet on the bumper beam
    for (const s of [-1, 1]) {
      put(radar, radar, box(2.6, 2.6, 1.1, 0.2), M.cast, { pos: [s * 7.3, 2.9, 1.8] });
      put(radar, radar, lyingZ(hex(0.75, 0.7)), M.steel, { pos: [s * 7.3, 2.9, 1.0], edges: false });
      put(radar, radar, box(1.8, 13.4, 0.5, 0.15), M.steel, { pos: [s * 7.6, -2.7, 2.6] });
      put(radar, radar, box(3.4, 0.5, 5.2, 0.15), M.steel, { pos: [s * 7.6, -9.25, 4.6] });
      put(radar, radar, hex(0.7, 0.6), M.steel, { pos: [s * 7.6, -8.7, 5.6], edges: false });
    }
    put(radar, radar, box(17, 1.6, 0.5, 0.15), M.steel, { pos: [0, -8.2, 2.6] }); // the bracket's cross strap
  }
  // its life: one status diode on the housing's flank, by the radome (a frame of light round the face read as a screen)
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), beadMat);
  bead.position.set(-6.02, 2.7, 0.25);
  radar.add(bead);
  put(radar, radar, lyingX(cyl(0.85, 0.3, 0.06, 24)), M.rubber, { pos: [-6.05, 2.7, 0.25], edges: false }); // its bezel

  /* ══ THE CAMERA: built in a frame parallel to the windscreen (y its normal, −z down the slope), 0.5 under the glass ══ */
  // the module as it hangs at the mirror's foot: the black frit printed on the glass, the bracket glued on it, the
  // housing clipped in, the lens looking level down the road (its glass, its glint), the ribbed anti-glare hood that
  // fans out in a V under the line of sight down to the glass, the connector at the back. Out of the car, a piece of
  // the windscreen comes with it (it is glued: that is how it is held). Its life: a fine ring round the lens.
  const eye = hang("eye", EYE.pos);
  const tilt = new THREE.Group();
  eye.add(tilt);
  const alpha = Math.atan2(SCREEN.top[1] - SCREEN.bottom[1], SCREEN.top[2] - SCREEN.bottom[2]);
  tilt.rotation.x = -alpha;
  const glassY = SCREEN.bottom[1] + (EYE.pos[2] - SCREEN.bottom[2]) * Math.tan(alpha);
  tilt.position.y = glassY - EYE.pos[1] - 0.5 / Math.cos(alpha);
  const LENS = [0, -2.7, -6.9]; // the lens's centre, tilt frame
  const ca = Math.cos(alpha), sa = Math.sin(alpha);
  /** A piece built level (world-aligned, forward −z) at `at`, turned into the tilt frame. */
  const level = (g, at) => g.rotateX(alpha).translate(at[0], at[1], at[2]);
  const lensMat = solid(0x080b0e, { rough: 0.06, coat: 1, coatRough: 0.03, env: 2.2 });
  lensMat.userData.finish = false;
  const ringMat = glow(VEILLE, 1, { opacity: 0.999 });
  const glintMat = glow(INK, 0.85, { opacity: 0.999, double: true });
  const paneMat = new THREE.MeshStandardMaterial({ color: 0xa9bac2, roughness: 0.06, metalness: 0, transparent: true, opacity: 0, depthWrite: false });
  let lensRing, pane, paneEdge, fritMat;
  {
    // the frit (black print on the glass) with its window where the camera looks, and the bracket glued on it
    const frit = rrect(19, 26, 1.6);
    const win = new THREE.Path([new THREE.Vector2(-7.4, -12.2), new THREE.Vector2(-3.2, -4.5), new THREE.Vector2(3.2, -4.5), new THREE.Vector2(7.4, -12.2)]);
    frit.holes.push(win);
    fritMat = solid(0x141618, { rough: 0.7, opacity: 0.999 });
    tilt.add(new THREE.Mesh(plate(frit, 0.1, { bevel: 0.02 }).rotateX(Math.PI / 2).translate(0, 0.48, -4), fritMat));
    // the bracket: a thin rim round the housing, no bigger (from below, a wide plate read as a black puck)
    put(eye, tilt, plate(rrect(11.8, 10.6, 1.0), 0.5, { bevel: 0.15 }).rotateX(Math.PI / 2).translate(0, 0.38, 2.6), M.plastic, { edgeOpacity: 0.5 });
    // the housing clipped under it, its imager's ribs, the lens nose
    put(eye, tilt, box(10.5, 3.4, 9.5, 0.9), M.housing, { pos: [0, -2.2, 2.6] });
    for (const s of [-1, 1]) put(eye, tilt, box(0.7, 2.6, 3.2, 0.2), M.plastic, { pos: [s * 5.6, -1.2, 3] }); // the clips
    for (let i = 0; i < 5; i++) put(eye, tilt, box(0.45, 0.8, 6.6, 0.15), M.cast, { pos: [-3.6 + i * 1.8, -4.2, 3.0] });
    put(eye, tilt, box(6.4, 4.2, 4.6, 0.8), M.housing, { pos: [0, -2.8, -3.4] });
    // the barrel, looking level down the road, its bright bezel, the glass, the glint, the ring
    const barrel = lyingZ(lathe([[0, -1.5], [1.75, -1.5], [1.75, -1.1], [1.55, -0.9], [1.55, 1.2], [1.9, 1.4], [1.9, 1.8], [0, 1.8]], 48, { bevel: 0.08, round: 2 }));
    put(eye, tilt, level(barrel, [LENS[0], LENS[1] + 0.9 * sa, LENS[2] + 1.6]), M.plastic, { edgeOpacity: 0.5 });
    put(eye, tilt, level(lyingZ(lathe([[1.3, -0.25], [1.72, -0.25], [1.72, 0.25], [1.3, 0.25]], 48, { bevel: 0.06 })), LENS), M.fin, { edgeOpacity: 0.3 });
    put(eye, tilt, level(lyingZ(cyl(1.3, 0.4, 0.1, 40)), LENS), lensMat, { edges: false });
    put(eye, tilt, level(new THREE.RingGeometry(0.42, 0.72, 20, 1, 1.9, 1.1).rotateY(Math.PI).translate(0, 0, -0.26), LENS), glintMat, { edges: false });
    lensRing = new THREE.Mesh(level(new THREE.TorusGeometry(1.52, 0.075, 8, 64).translate(0, 0, -0.3), LENS), ringMat);
    tilt.add(lensRing);
    // the anti-glare hood: a level floor under the line of sight, from below the lens down to the glass, ribbed,
    // flaring in a V, and its two walls that close it up to the glass
    const S0 = [0, LENS[1] - 1.6 * ca, LENS[2] - 1.6 * sa];
    const SL = (0.5 - S0[1]) / sa; // the floor's length, till it meets the glass
    const W0 = 2.6, W1 = 7.2;
    const floor = new THREE.Shape([new THREE.Vector2(-W0, 0), new THREE.Vector2(W0, 0), new THREE.Vector2(W1, -SL), new THREE.Vector2(-W1, -SL)]);
    put(eye, tilt, level(plate(floor, 0.35, { bevel: 0.08 }).rotateX(Math.PI / 2), S0), M.hood, { edgeOpacity: 0.55 });
    for (let k = 1; k <= 6; k++) {
      const s = (k * SL) / 7, w = 2 * (W0 + ((W1 - W0) * s) / SL) - 0.6;
      put(eye, tilt, level(box(w, 0.3, 0.35, 0.1).translate(0, 0.15, -s), S0), M.hood, { edges: false });
    }
    const H = SL * Math.tan(alpha), LW = Math.hypot(W1 - W0, SL);
    const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(LW, 0), new THREE.Vector2(LW, 0.5), new THREE.Vector2(0, Math.min(H, 2.2))]); // low walls
    for (const s of [-1, 1])
      put(eye, tilt, level(plate(tri, 0.3, { bevel: 0.06 }).translate(0, 0, -0.15).rotateY(Math.atan2(SL, s * (W1 - W0))).translate(s * W0, 0, 0), S0), M.hood, { edgeOpacity: 0.55 });
    // the connector at the back, its latch, the cable's boot
    put(eye, tilt, box(4.4, 2.4, 2.8, 0.3), M.plug, { pos: [0, -2.3, 8.2] });
    put(eye, tilt, box(3, 0.5, 2, 0.12), M.steel, { pos: [0, -3.6, 8.2] });
    put(eye, tilt, lyingZ(cyl(0.95, 1.6, 0.12, 20)), M.rubber, { pos: [0, -2.3, 10.2], edges: false });
    // out of the car, the piece of windscreen it is glued to
    const paneGeo = box(22, 0.5, 26, 0.2).translate(0, 0.75, -4);
    pane = new THREE.Mesh(paneGeo, paneMat);
    pane.renderOrder = 4;
    paneEdge = edgesOf(paneGeo, { color: INK, width: 1.2, opacity: 0 });
    pane.add(paneEdge);
    tilt.add(pane);
  }
  const at = (group, p) => { group.updateMatrix(); return V3(p).applyMatrix4(group.matrix).add(V3(EYE.pos)); };
  const EYE_PLUG = at(tilt, [0, -2.3, 10.8]).toArray();

  /* ══ THE CONTROL UNIT ══ */
  // a die-cast case, nine machined fins on its top, four ears bolted onto a stamped tray whose back flange bolts to the
  // cross-car beam (in `mounts`), two black connectors with their levers and boots, a label; `ecu` draws one fine
  // bead round the top of the case — the one light of its frame.
  const ecu = hang("ecu", ECU.pos);
  const rimMat = glow(VEILLE, 1, { opacity: 0.999 });
  {
    put(ecu, ecu, box(18, 2.6, 13, 0.5), M.cast, { pos: [0, -0.5, 0] });
    put(ecu, ecu, box(16.6, 0.5, 11.6, 0.2), M.cast, { pos: [0, 0.95, 0] });
    for (let i = 0; i < 9; i++) put(ecu, ecu, box(15.8, 1.7, 0.42, 0.14), M.fin, { pos: [0, 2.05, -5.2 + i * 1.3] });
    put(ecu, ecu, box(0.1, 1.5, 6, 0.04), M.label, { pos: [9.02, -0.5, 0.5], edges: false });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        put(ecu, ecu, box(2.8, 0.5, 2.6, 0.15), M.cast, { pos: [sx * 10.3, -1.55, sz * 4.4] });
        put(ecu, ecu, hex(0.65, 0.5), M.steel, { pos: [sx * 10.6, -1.05, sz * 4.4], edges: false });
      }
    // the stamped tray it sits on, its back flange down to the cross-car beam, two bolts
    put(ecu, ecu, box(23.5, 0.45, 14.5, 0.15), M.steel, { pos: [0, -2.05, 0] });
    put(ecu, ecu, box(16, 5, 0.45, 0.15), M.steel, { pos: [0, -4.3, 7.25] });
    for (const sx of [-1, 1]) put(ecu, ecu, lyingZ(hex(0.75, 0.6)), M.steel, { pos: [sx * 5, -5.2, 7.0], edges: false });
    for (const sx of [-1, 1]) {
      put(ecu, ecu, box(6.2, 2.8, 3, 0.3), M.plug, { pos: [sx * 4.5, -0.2, -7.9] });
      put(ecu, ecu, box(5.4, 0.5, 2.6, 0.12), M.steel, { pos: [sx * 4.5, 1.45, -7.9] });
      put(ecu, ecu, lyingZ(cyl(1.2, 1.4, 0.15, 20)), M.rubber, { pos: [sx * 4.5, -0.2, -9.9], edges: false });
    }
  }
  // the bead, round the top of the case
  let rimMesh;
  {
    const w = 17.1 / 2, d = 12.1 / 2, r = 0.8, pts = [];
    const corner = (cx, cz, a0) => { for (let i = 0; i <= 4; i++) { const a = a0 + (i / 4) * (Math.PI / 2); pts.push(new THREE.Vector3(cx + r * Math.cos(a), 0, cz + r * Math.sin(a))); } };
    corner(w - r, d - r, 0); corner(-w + r, d - r, Math.PI / 2); corner(-w + r, -d + r, Math.PI); corner(w - r, -d + r, 1.5 * Math.PI);
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "centripetal"), 160, 0.075, 8, true), rimMat);
    rim.position.y = 0.82;
    ecu.add(rim);
    rimMesh = rim;
  }

  /* ══ WHAT HOLDS THEM, in the car (it stays when the parts come out): the bumper beam and its crash boxes (the radar's
     bracket stands on it), the cross-car beam under the dashboard (the control unit's tray bolts to it), the arm off the
     left inner wing (the hydraulic block's rubber feet sit on it). Read in the X-ray, and when the bonnet lifts. ══ */
  const mounts = makePart("mounts");
  root.add(mounts);
  {
    const box2 = solid(0x50575d, { rough: 0.55, metal: 0.35 });
    box2.userData.finish = false;
    put(mounts, mounts, box(150, 9, 5, 1.2), M.steel, { pos: [0, 36, -221] });
    for (const s of [-1, 1]) put(mounts, mounts, box(7, 8, 17, 0.8), box2, { pos: [s * 72, 36, -210] });
    const XB = [ECU.pos[1] - 4, ECU.pos[2] + 9.7]; // the cross-car beam, where the unit's back flange meets it
    put(mounts, mounts, lyingX(cyl(2.2, 156, 0.2, 28)), M.steel, { pos: [0, XB[0], XB[1]] });
    for (const s of [-1, 1]) put(mounts, mounts, box(1, 9, 9, 0.2), M.steel, { pos: [s * 78.5, XB[0], XB[1]] });
    put(mounts, mounts, box(35, 0.8, 11, 0.2), M.steel, { pos: [-61.25, 62.9, -172] });
    put(mounts, mounts, box(0.8, 12, 11, 0.2), M.steel, { pos: [-78.1, 68.5, -172] });
    put(mounts, mounts, placed(box(0.6, 6, 8, 0.1), { pos: [-74.5, 65.6, -172], rotZ: -0.75 }), M.steel); // the gusset
    for (const y of [66, 73]) put(mounts, mounts, lyingX(hex(0.8, 0.7)), M.steel, { pos: [-77.4, y, -172], edges: false });
  }

  /* ══ THE HYDRAULIC BLOCK ══ */
  const hydro = hang("hydro", HYDRO.pos);
  {
    const alu = solid(G.clear, { rough: 0.38, metal: 0.45 });
    alu.userData.finish = false; // the machining rings read as a moiré on its flat faces
    const cast = solid(0x6f767d, { rough: 0.5, metal: 0.35 });
    const dark = solid(G.dark, { rough: 0.55, metal: 0.05, coat: 0.2 });
    const black = solid(G.black, { rough: 0.85 });
    const steel = solid(G.mid, { rough: 0.4, metal: 0.45 });
    // the machined block: a body and its milled shoulder on top (two flats), never a pattern of plugs on its faces
    put(hydro, hydro, box(9, 6.6, 10, 0.35), alu, { pos: [0.5, -1.2, 0] });
    put(hydro, hydro, box(8.4, 2.6, 9.4, 0.3), alu, { pos: [0.5, 3.3, 0], edgeOpacity: 0.55 });
    // one accumulator cap low on the front face, off-centre (the only thing on it)
    put(hydro, hydro, lyingZ(lathe([[0, 0], [1.5, 0], [1.6, 0.25], [1.6, 0.7], [1.2, 0.9], [0, 0.9]], 40, { bevel: 0.05 })).rotateX(Math.PI), steel, { pos: [2.6, -2.6, -5.0], edgeOpacity: 0.4 });
    put(hydro, hydro, box(3, 8.6, 9.6, 0.4), dark, { pos: [6.5, 0, 0] }); // the coils' cover
    put(hydro, hydro, box(1.6, 3.2, 4.6, 0.2), black, { pos: [8.7, 1, 0], edgeOpacity: 0.5 }); // its socket
    const can = lathe([[0, 0], [3.4, 0], [3.6, 0.4], [3.6, 4.4], [3.3, 4.8], [1.3, 4.8], [1.3, 5.5], [0, 5.5]], 48, { bevel: 0.08, round: 2 }).rotateZ(Math.PI / 2);
    put(hydro, hydro, can.translate(-4, -0.6, 0), cast, { edgeOpacity: 0.5 }); // the pump's motor
    for (const x of [-2, 1.5]) for (const z of [-2.6, 2.6]) put(hydro, hydro, hex(0.78, 1.0), steel, { pos: [x, 5.0, z], edgeOpacity: 0.4 });
    for (const z of [-1.4, 1.4]) put(hydro, hydro, hex(1.0, 0.8), steel, { pos: [3.5, 4.9, z], edgeOpacity: 0.4 }); // the master cylinder's two inlets, on top too
    put(hydro, hydro, box(13, 0.8, 11, 0.2), dark, { pos: [0.5, -5.0, 0], edgeOpacity: 0.45 }); // the bracket
    for (const [x, z] of [[-3, -3.5], [4, -3.5], [0.5, 3.8]]) put(hydro, hydro, cyl(1.1, 1.3, 0.2, 24), black, { pos: [x, -6.05, z], edges: false });
  }

  /* ══ THE LINES (car frame). Each end carries the offset of the part it plugs into ══ */
  const OFF = { radar: new THREE.Vector3(), eye: new THREE.Vector3(), ecu: new THREE.Vector3(), hydro: new THREE.Vector3(), none: new THREE.Vector3() };
  const [Rx, Ry, Rz] = RADAR.pos, [Cx, Cy, Cz] = ECU.pos, [Hx, Hy, Hz] = HYDRO.pos;
  const PLUG = { a: [Cx + 4.5, Cy - 0.2, Cz - 9.4], b: [Cx - 4.5, Cy - 0.2, Cz - 9.4] };
  const OUT = (x, z) => [Hx + x, Hy + 5.6, Hz + z];
  const CAL = { FL: [-66, 47.5, -127], FR: [66, 47.5, -127], RL: [-66, 47.5, 161], RR: [66, 47.5, 161] };
  const LINES = [
    { kind: "data", a: "radar", b: "ecu", r: 0.55, pts: [[Rx + 8.8, Ry - 0.6, Rz + 0.8], [Rx + 13, Ry - 0.6, Rz + 1.6], [17, 47, -214], [21, 50, -192], [25, 60, -160], [27, 68, -128], [PLUG.a[0], PLUG.a[1], PLUG.a[2] - 3], PLUG.a] },
    { kind: "data", a: "eye", b: "ecu", r: 0.55, pts: [EYE_PLUG, [EYE_PLUG[0], EYE_PLUG[1] + 1.5, EYE_PLUG[2] + 4], [-24, 141, -37], [-54, 137, -48], [-63, 122, -72], [-64, 104, -98], [-46, 86, -108], [-12, 76, -112], [8, 71, -111], [PLUG.b[0], PLUG.b[1], PLUG.b[2] - 3], PLUG.b] },
    { kind: "cmd", a: "ecu", b: "hydro", r: 0.5, pts: [[PLUG.b[0] - 1.4, PLUG.b[1] - 1, PLUG.b[2]], [PLUG.b[0] - 1.4, PLUG.b[1] - 1, PLUG.b[2] - 3], [10, 66, -116], [-12, 64, -124], [-30, 66, -142], [-37, 70, -162], [Hx + 13, Hy + 1, Hz], [Hx + 9.5, Hy + 1, Hz]] },
    { kind: "fluid", wheel: "F", a: "hydro", b: "none", r: 0.5, pts: [OUT(-2, -2.6), [Hx - 2, Hy + 9.5, Hz - 2.6], [Hx - 7, Hy + 10, Hz + 2], [-69, 70, -154], [-69, 58, -136], [CAL.FL[0] - 0.5, CAL.FL[1] + 1.5, CAL.FL[2] - 1], CAL.FL] },
    { kind: "fluid", wheel: "F", a: "hydro", b: "none", r: 0.5, pts: [OUT(1.5, -2.6), [Hx + 1.5, Hy + 10.5, Hz - 2.6], [Hx + 6, Hy + 11, Hz + 10], [-36, 80, -130], [30, 80, -128], [56, 68, -130], [CAL.FR[0] - 1.5, CAL.FR[1] + 4, CAL.FR[2] - 1], CAL.FR] },
    { kind: "fluid", wheel: "R", a: "hydro", b: "none", r: 0.5, pts: [OUT(-2, 2.6), [Hx - 2, Hy + 9, Hz + 5], [-60, 68, -150], [-44, 40, -126], [-12, 22, -100], [-12, 22, 112], [-40, 30, 146], [-62, 44, 159], CAL.RL] },
    { kind: "fluid", wheel: "R", a: "hydro", b: "none", r: 0.5, pts: [OUT(1.5, 2.6), [Hx + 1.5, Hy + 9, Hz + 6], [-52, 68, -150], [-36, 40, -126], [-6, 22, -100], [-6, 22, 112], [36, 30, 146], [60, 44, 159], CAL.RR] },
  ];
  const lineGroup = new THREE.Group();
  root.add(lineGroup);
  const RAD = 10;
  /** A tube along `curve`, with each vertex's place on its ring (aRing) for the taut tube of the exploded view. */
  const tubeGeo = (curve, seg, r) => {
    const g = new THREE.TubeGeometry(curve, seg, r, RAD, false);
    const n = g.attributes.position.count, ring = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const v = ((i % (RAD + 1)) / RAD) * Math.PI * 2; ring[i * 2] = Math.cos(v); ring[i * 2 + 1] = Math.sin(v); }
    g.setAttribute("aRing", new THREE.BufferAttribute(ring, 2));
    return g;
  };
  const P0L = { radar: V3(RADAR.pos), eye: V3(EYE.pos), ecu: V3(ECU.pos), hydro: V3(HYDRO.pos) };
  const lines = LINES.map((L) => {
    const curve = new THREE.CatmullRomCurve3(L.pts.map(V3), false, "centripetal");
    const len = curve.getLength();
    const seg = Math.max(32, Math.ceil(len / 1.2));
    const pA = V3(L.pts[0]), pB = V3(L.pts[L.pts.length - 1]);
    // each end's offset: its part's, plus the plug pushed out as the part grows in the exploded view
    const plugA = L.a === "none" ? new THREE.Vector3() : pA.clone().sub(P0L[L.a]);
    const plugB = L.b === "none" ? new THREE.Vector3() : pB.clone().sub(P0L[L.b]);
    const taut = L.kind !== "fluid"; // part to part: taut in the exploded view; the brake lines stay routed to the wheels
    const offs = {
      uOffA: { value: new THREE.Vector3() }, uOffB: { value: new THREE.Vector3() }, uA: { value: pA }, uB: { value: pB },
      uTaut: { value: 0 }, uArc: { value: taut ? Math.min(14, 0.08 * pA.distanceTo(pB)) : 0 }, uWin: { value: taut ? 1 : 0.3 },
    };
    const mat = L.kind === "fluid" ? solid(G.mid, { rough: 0.35, metal: 0.45, opacity: 0.999 }) : solid(G.black, { rough: 0.55, metal: 0.05, opacity: 0.999 });
    mat.userData.finish = false;
    const tubeR = { uR: { value: L.r } };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, offs, tubeR);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>\n${LINE_HEAD}`)
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvec3 lnR = lnRing(uv.x);\nobjectNormal = normalize(mix(objectNormal, lnR, uTaut));")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = lnPos(transformed, uv.x, lnR);");
    };
    mat.customProgramCacheKey = () => "sd067-line2";
    const tube = new THREE.Mesh(tubeGeo(curve, seg, L.r), mat);
    tube.frustumCulled = false;
    const lr = L.r * (L.kind === "fluid" ? 1.6 : 1.4);
    const U = {
      ...offs,
      uR: { value: lr },
      uColor: { value: new THREE.Color(L.kind === "fluid" ? SIGNAL : VEILLE) },
      uInk: { value: new THREE.Color(INK) },
      uBase: { value: 0 }, uK: { value: 0 }, uFill: { value: 0 }, uPulse: { value: 0 }, uPhase: { value: 0 },
      uLen: { value: len }, uPeriod: { value: 34 },
    };
    const light = new THREE.Mesh(tubeGeo(curve, seg, lr), additive(U, LINE_VS, LINE_FS));
    light.material.side = THREE.FrontSide;
    light.frustumCulled = false;
    light.renderOrder = 5;
    lineGroup.add(tube, light);
    return { ...L, tube, mat, light, U, plugA, plugB, taut };
  });

  /* ══ ON THE STREET ══ */
  // the radar's fan (its apex follows the radar; flat on the road)
  const FAN_R = 1600, FAN_HALF = 0.3;
  const fanU = { uColor: { value: new THREE.Color(VEILLE) }, uK: { value: 0 }, uHalf: { value: FAN_HALF }, uR: { value: FAN_R }, uSweep: { value: 0 }, uDrift: { value: 0 } };
  const fan = new THREE.Mesh(new THREE.PlaneGeometry(2 * FAN_R, FAN_R).rotateX(-Math.PI / 2).translate(0, 0, -FAN_R / 2), additive(fanU, FAN_VS, FAN_FS));
  fan.frustumCulled = false;
  fan.renderOrder = 6;
  ground.add(fan);

  // the camera's cone, hung on the camera (it follows the exploded view), looking level down the road
  const coneU = { uColor: { value: new THREE.Color(VEILLE) }, uK: { value: 0 }, uScan: { value: 0 } };
  const cone = (() => {
    const apex = at(tilt, LENS).sub(V3(EYE.pos));
    const Lc = 950, hw = 0.45 * Lc, up = 0.1 * Lc, dn = 0.12 * Lc;
    const c = [[hw, up], [-hw, up], [-hw, -dn], [hw, -dn]].map(([x, y]) => new THREE.Vector3(apex.x + x, apex.y + y, apex.z - Lc));
    const pos = [], bary = [];
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      pos.push(apex.x, apex.y, apex.z, p.x, p.y, p.z, q.x, q.y, q.z);
      bary.push(1, 0, 0, 0, 1, 0, 0, 0, 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aB", new THREE.Float32BufferAttribute(bary, 3));
    const m = new THREE.Mesh(g, additive(coneU, CONE_VS, CONE_FS));
    m.frustumCulled = false;
    m.renderOrder = 6;
    eye.add(m);
    return m;
  })();

  // the radar's track on the pedestrian: a beam, its halo, two echo rings at its feet
  const lockCore = glow(VEILLE, 1, { opacity: 0.999 });
  const lockHalo = glow(VEILLE, 1, { additive: true, opacity: 0.999 });
  const unitBeam = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(Math.PI / 2);
  const lockM = new THREE.Mesh(unitBeam, lockCore);
  const lockH = new THREE.Mesh(unitBeam, lockHalo);
  lockH.renderOrder = 6;
  const echoMat = glow(VEILLE, 1, { additive: true, double: true, opacity: 0.999 });
  const ringGeo = new THREE.RingGeometry(0.88, 1, 64).rotateX(-Math.PI / 2);
  const echoes = [0, 1].map(() => { const m = new THREE.Mesh(ringGeo, echoMat); m.renderOrder = 6; return m; });
  ground.add(lockM, lockH, ...echoes);

  // the camera's frame round the pedestrian, the grey one round the bag: corner brackets and a faint full outline
  const frame = (w, h, color, k) => {
    const g = new THREE.Group();
    const c = Math.min(w, h) * 0.24;
    const corners = [
      [[-w / 2, h - c, 0], [-w / 2, h, 0], [-w / 2 + c, h, 0]],
      [[w / 2 - c, h, 0], [w / 2, h, 0], [w / 2, h - c, 0]],
      [[w / 2, c, 0], [w / 2, 0, 0], [w / 2 - c, 0, 0]],
      [[-w / 2 + c, 0, 0], [-w / 2, 0, 0], [-w / 2, c, 0]],
    ];
    const lines = corners.map((pts) => fatLine(pts, { color, width: 5, opacity: 0.999, hdr: k }));
    const thin = fatLine([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], [-w / 2, 0, 0]], { color, width: 1.8, opacity: 0.999, hdr: k * 0.8 });
    for (const l of [...lines, thin]) { l.renderOrder = 7; g.add(l); }
    ground.add(g);
    return { g, lines, thin };
  };
  const BOX = { w: 74, h: KID.h + 22 };
  const kidFrame = frame(BOX.w, BOX.h, VEILLE, 1.5);
  const bagFrame = frame(BAG.size[0] + 26, BAG.size[1] + 20, INK, 1.15); // ink, no label: seen, not classed
  bagFrame.g.position.set(BAG.pos[0], 0, BAG.pos[2]);

  // the band (fill, two edges, its two ends) and the distance (a measure with its two ticks), flat on your lane
  const flatUnit = () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const runUnit = flatUnit().translate(0, 0, -0.5); // from z 0 to −1: scaled by a length, it unrolls ahead
  const lift = (m, y) => { m.position.y = y; m.renderOrder = 6; ground.add(m); return m; };
  const bandFillMat = glow(VEILLE, 0.5, { additive: true, opacity: 0.999 });
  const bandEdgeMat = glow(VEILLE, 1.3, { opacity: 0.999 });
  const bandEndMat = glow(VEILLE, 2.0, { opacity: 0.999 });
  for (const m of [bandEdgeMat, bandEndMat]) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const bandFill = lift(new THREE.Mesh(runUnit, bandFillMat), BAND.lift);
  const bandEdges = [-1, 1].map(() => lift(new THREE.Mesh(runUnit, bandEdgeMat), BAND.lift + 0.2));
  const bandEnd = lift(new THREE.Mesh(flatUnit(), bandEndMat), BAND.lift + 0.3);
  const bandStart = lift(new THREE.Mesh(flatUnit(), bandEdgeMat), BAND.lift + 0.3);
  const distMat = glow(INK, 1.25, { opacity: 0.999 });
  Object.assign(distMat, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const distLine = lift(new THREE.Mesh(runUnit, distMat), BAND.lift + 0.2);
  const distTicks = [0, 1].map(() => lift(new THREE.Mesh(flatUnit(), distMat), BAND.lift + 0.3));
  const DIST_X = BAND.w / 2 + 32;

  // the learned shapes: a few flat silhouettes in a row behind the pedestrian and the bag (never a catalogue)
  const shapeMat = glow(0x9d988e, 0.55, { opacity: 0.999, double: true });
  const shapes = new THREE.Group();
  {
    const h = LEARNED.h;
    const kinds = [person(h * 1.12), person(h * 0.78, { stride: 0.25, head: 0.1 }), cyclist(h * 1.05), person(h * 1.05, { stride: 0.06, arm: 0.1 }), person(h * 1.1, { stride: -0.32, arm: -0.3 }), person(h * 0.75, { stride: 0.3, head: 0.1 })];
    const xs = [-150, -88, -12, 62, 128, 186].slice(0, LEARNED.n);
    xs.forEach((x, i) => {
      const m = new THREE.Mesh(kinds[i % kinds.length], shapeMat);
      m.position.set(x, 0, LEARNED.z + (i % 2 ? 18 : -10));
      m.rotation.y = 0.05 * (i - 2.5);
      shapes.add(m);
    });
  }
  ground.add(shapes);

  /* ══ anchors ══ */
  const A = {
    radar: anchor(radar, 0, 0, -2.2), eye: anchor(eye, 0, -3, -4), ecu: anchor(ecu, 0, 2, 0), hydro: anchor(hydro, 0.5, 5, 0),
    caliperFL: anchor(root, ...CAL.FL),
    box: anchor(kidFrame.g, -BOX.w / 2, BOX.h, 0), boxBag: anchor(bagFrame.g, -(BAG.size[0] + 26) / 2, BAG.size[1] + 20, 0),
    bandEnd: anchor(ground, 0, 0, 0), distEnd: anchor(ground, 0, 0, 0),
  };

  /* ══ state ══ */
  const P0 = { radar: V3(RADAR.pos), eye: V3(EYE.pos), ecu: V3(ECU.pos), hydro: V3(HYDRO.pos) };
  const WIN = { radar: [0, 0.7], hydro: [0.1, 0.8], eye: [0.2, 0.9], ecu: [0.3, 1] };
  // the exploded view's magnifier: each part grows as it comes out, so it reads at 270 px beside a 4.7 m car
  const GROW = { radar: 2.2, hydro: 2.0, eye: 2.0, ecu: 1.8 };
  const SCALE = { radar: 1, hydro: 1, eye: 1, ecu: 1, none: 1 };
  const PARTS = { radar, eye, ecu, hydro };
  const KEYS = Object.keys(PARTS);
  const BEAM = [lockM, lockH];
  const hue = new THREE.Color();
  const cVeille = new THREE.Color(VEILLE), cSignal = new THREE.Color(SIGNAL);
  const showMat = (m, k) => { m.opacity = k; };

  return {
    root, ground, A,
    update(S, time) {
      const on = clamp01(S.sys);
      root.visible = on > 0.01;
      /* ── the parts and the exploded view ── */
      for (let i = 0; i < KEYS.length; i++) {
        const key = KEYS[i], w = WIN[key], u = settle(ramp(S.explode, w[0], w[1])), e = EXPLODE[key];
        OFF[key].set(e[0] * u, e[1] * u, e[2] * u);
        PARTS[key].position.copy(P0[key]).add(OFF[key]);
        SCALE[key] = 1 + (GROW[key] - 1) * smooth(ramp(S.explode, w[0], w[1]));
        PARTS[key].scale.setScalar(SCALE[key]);
        setPartOpacity(PARTS[key], on);
      }
      // inside the painted car, nothing glows through the body: the lights live once the part is out or the car is glass
      const out = Math.max(ramp(S.explode, 0.03, 0.3), clamp01(S.xray || 0)) * on;
      const kr = clamp01(S.radar) * out;
      setGlow(beadMat, 1.8 * kr);
      bead.visible = kr > 0.01;
      const kv = clamp01(S.eye) * out;
      setGlow(ringMat, 1.1 * kv);
      lensRing.visible = kv > 0.01;
      const ke = clamp01(S.ecu) * out;
      setGlow(rimMat, 0.75 * ke);
      rimMesh.visible = ke > 0.01;
      setPartOpacity(mounts, on);
      // the piece of windscreen the camera is glued to: only once it is out of the car (in, the car's own glass is there)
      const kp = smooth(ramp(S.explode, 0.25, 0.7)) * on;
      pane.visible = kp > 0.01;
      paneMat.opacity = 0.1 * kp;
      paneEdge.material.opacity = 0.16 * kp;
      fritMat.opacity = 0.999 * on * (1 - kp);
      fritMat.visible = kp < 0.99;
      // in the X-ray, the cables and the brake lines are there as things (black, steel), lit or not
      const xr = clamp01(S.xray || 0) * on;

      /* ── the lines ── */
      const wires = clamp01(S.wires) * on;
      const tautK = smooth(ramp(S.explode, 0.25, 0.85));
      for (let i = 0; i < lines.length; i++) {
        const L = lines[i], U = L.U;
        U.uOffA.value.copy(L.plugA).multiplyScalar(SCALE[L.a] - 1).add(OFF[L.a]);
        U.uOffB.value.copy(L.plugB).multiplyScalar(SCALE[L.b] - 1).add(OFF[L.b]);
        U.uTaut.value = L.taut ? tautK : 0;
        let act = 0;
        if (L.kind === "data") {
          act = clamp01(S.flow);
          U.uFill.value = 0;
          U.uPulse.value = act;
          U.uPhase.value = time * 85;
          U.uK.value = 1.7 * on;
        } else if (L.kind === "cmd") {
          act = clamp01(S.cmd);
          U.uFill.value = smooth(act);
          U.uPulse.value = act * 0.6;
          U.uPhase.value = time * 85;
          U.uK.value = 1.6 * on;
        } else {
          act = clamp01(S.fluid);
          U.uFill.value = L.wheel === "F" ? clamp01(act * 1.7) : ramp(act, 0.35, 1);
          U.uPulse.value = 0;
          U.uK.value = 1.25 * on; // they must read through the X-rayed car, down to the caliper
        }
        U.uBase.value = 0.3 * wires * (1 - act);
        const vis = Math.max(wires, act * on);
        const solidK = Math.max(vis, xr);
        L.tube.visible = solidK > 0.01;
        L.mat.opacity = Math.min(0.999, solidK * 1.5);
        L.light.visible = vis > 0.01;
      }

      /* ── the street ── */
      const nose = 100 * S.drive;
      const radarZ = carZ(S.drive) + RADAR.pos[2] + OFF.radar.z;
      const gate = clamp01((168 - S.kidX) / 8); // nothing green on the pedestrian while it hides in the gap
      // the fan
      const kb = clamp01(S.beam) * on;
      fan.visible = kb > 0.01;
      fan.position.set(OFF.radar.x, 1.6, radarZ);
      fanU.uK.value = 1.2 * kb;
      fanU.uSweep.value = FAN_HALF * 0.82 * Math.sin(time * 0.9);
      fanU.uDrift.value = time * 70;
      // the cone
      const kc = clamp01(S.cone) * on;
      cone.visible = kc > 0.01;
      coneU.uK.value = 1.4 * kc;
      coneU.uScan.value = time * 0.35;
      // the track
      const kl = clamp01(S.lock) * gate;
      const vis = kl > 0.01;
      lockM.visible = lockH.visible = vis;
      echoes[0].visible = echoes[1].visible = vis;
      if (vis) {
        const ry = RADAR.pos[1] + OFF.radar.y, ty = 58;
        const dx = S.kidX - OFF.radar.x, dy = ty - ry, dz = S.kidZ - radarZ;
        const ll = Math.max(1, Math.hypot(dx, dy, dz));
        const grow = Math.min(1, kl * 1.25); // it shoots out from the radar, then holds
        const len = ll * grow;
        for (let i = 0; i < 2; i++) {
          const m = BEAM[i];
          m.position.set(OFF.radar.x + (dx / ll) * len * 0.5, ry + (dy / ll) * len * 0.5, radarZ + (dz / ll) * len * 0.5);
          m.lookAt(S.kidX, ty, S.kidZ);
        }
        lockM.scale.set(1.3, 1.3, len);
        lockH.scale.set(4.5, 4.5, len);
        setGlow(lockCore, 1.9 * kl);
        setGlow(lockHalo, 0.35 * kl);
        for (let i = 0; i < 2; i++) {
          const f = (time * 0.6 + i * 0.5) % 1;
          echoes[i].position.set(S.kidX, 2.2, S.kidZ);
          echoes[i].scale.setScalar(22 + 70 * f);
          echoes[i].visible = f < 0.97 && grow >= 1;
        }
        setGlow(echoMat, 1.2 * kl);
      }
      // the frames: the pedestrian's turns toward the car's camera
      const kbx = clamp01(S.box) * gate;
      kidFrame.g.visible = kbx > 0.01;
      kidFrame.g.position.set(S.kidX, 0, S.kidZ);
      kidFrame.g.rotation.y = Math.atan2(-S.kidX, carZ(S.drive) + EYE.pos[2] - S.kidZ);
      for (const l of kidFrame.lines) { showMat(l.material, kbx); l.material.linewidth = 5 + clamp01(S.seen) * 1.5; }
      showMat(kidFrame.thin.material, 0.45 * kbx);
      const kbg = clamp01(S.boxBag);
      bagFrame.g.visible = kbg > 0.01;
      bagFrame.g.rotation.y = Math.atan2(-BAG.pos[0], carZ(S.drive) + EYE.pos[2] - BAG.pos[2]);
      for (const l of bagFrame.lines) showMat(l.material, kbg);
      showMat(bagFrame.thin.material, 0.45 * kbg);
      // the band
      const kband = clamp01(S.band);
      const len = Math.max(1, STORY.band * 100 * smooth(kband));
      const bOn = kband > 0.01;
      bandFill.visible = bandEnd.visible = bandStart.visible = bOn;
      bandEdges[0].visible = bandEdges[1].visible = bOn;
      hue.copy(cVeille).lerp(cSignal, clamp01(S.tooShort));
      bandFillMat.userData.hue.copy(hue);
      setGlow(bandFillMat, 0.32 * kband);
      bandEdgeMat.userData.hue.copy(hue);
      setGlow(bandEdgeMat, 1.3);
      bandEdgeMat.opacity = kband;
      bandEndMat.userData.hue.copy(hue);
      setGlow(bandEndMat, 2.0);
      bandEndMat.opacity = kband;
      bandFill.position.z = nose;
      bandFill.scale.set(BAND.w, 1, len);
      for (let i = 0; i < 2; i++) {
        bandEdges[i].position.set((i ? 1 : -1) * (BAND.w / 2 - 4), BAND.lift + 0.2, nose);
        bandEdges[i].scale.set(8, 1, len);
      }
      bandStart.position.set(0, BAND.lift + 0.3, nose - 4);
      bandStart.scale.set(BAND.w, 1, 8);
      bandEnd.position.set(0, BAND.lift + 0.3, nose - len + 6);
      bandEnd.scale.set(BAND.w + 16, 1, 12);
      A.bandEnd.position.set(0, 0, nose - len);
      // the distance left
      const kd = clamp01(S.dist);
      const dl = Math.max(1, nose - S.kidZ) * smooth(kd);
      const dOn = kd > 0.01;
      distLine.visible = distTicks[0].visible = distTicks[1].visible = dOn;
      distMat.opacity = kd;
      distLine.position.set(DIST_X, BAND.lift + 0.2, nose);
      distLine.scale.set(14, 1, dl);
      distTicks[0].position.set(DIST_X, BAND.lift + 0.3, nose - 3);
      distTicks[1].position.set(DIST_X, BAND.lift + 0.3, nose - dl + 3);
      distTicks[0].scale.set(64, 1, 12);
      distTicks[1].scale.set(64, 1, 12);
      A.distEnd.position.set(S.kidX, 0, S.kidZ);
      // the learned shapes
      const kls = clamp01(S.learned);
      shapes.visible = kls > 0.01;
      shapeMat.opacity = kls;
    },
  };
}
