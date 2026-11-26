// CR05 — Air Transat 236 : THE A330 (avion.js), a clay maquette of « le noir chaud » (kit/lib/reconstitution.js). The 023's plane
// (023/avion.js — its shapes copied here, the original untouched): satin clay in three values, fine light edges, ONE part in red at a
// time (`culprit`, `fault`), what works in green (`ok`), amber for the heat (the exhausts, the combustion chamber) and the windows.
//
//   buildAvion() → { group, A, update(S, time, px) }
//   group   the plane, in its own frame (plan.js: nose −x, up +y, left +z); world.js adds it to the scene, piste.js hangs the slides on it
//   A       anchors (Object3D, in the frame that turns with the plane) for the acts, the labels and the red circle:
//           engL engR (the nacelles' centres) · fanL fanR (the fans' faces) · tankL tankR (the tanks' middles) · xfeed (the valve) ·
//           lineX (the crossfeed line, between the valve and the right feed) · pipes (where the two tubes touch) · fuelTube · hydHose ·
//           elbow · crack · jet (where the leak trails aft of the right nacelle) · chamber (the right engine's) · rat · ratDoor ·
//           gearL (the left main bogie) · window (LOOKOUT) · nose · tail
//   S       the state (world.js FIRST); read here: engL engR fuelL fuelR xfeed pumpsR wingcut bodycut cowl rub crack leak gear tires rat
//           cabin look pitch bank culprit fault ok depuis — and `time` for everything that turns (fans, RAT, dashes, the rub)
//
// WHAT IT IS, true scale (plan.js):
//   · THE AIRFRAME — the 023's skin (fuselage, belly fairing, swept wings and winglets, fin, stabiliser, flap-track canoes, pylons) in
//     solid clay: the fuselage the lightest, the wings a step darker, the nacelles dark. Doors and the cockpit's panes drawn on it, one
//     row of windows a side in warm amber (`cabin`).
//   · THE ENGINES (`engL`, `engR`) — running: the fan a blur, the core nozzle glowing amber; dead: cold, the fan's blades windmilling
//     slowly. The fan's phase is time × 0.12 turn/s + a term of the engine's life: it turns faster WHILE it spools down, never backwards.
//   · THE FUEL — one tank a wing (TANKS): `wingcut` lifts its skin panels top AND bottom, under them the tank (its spars, ribs and floor:
//     red when `culprit` 6) and the fuel, a solid on its floor whose height follows the tonnes (`fuelL`, `fuelR`), green with `ok`.
//     `bodycut` lifts the crown of the fuselage over the centre box: the crossfeed valve (its handle along the line = open, across =
//     shut) and the lines. The flows are deduced from the state: a tank feeds its engine while it has fuel, the engine draws (it runs,
//     or the leak drinks) and — on the right — its pumps run; the valve open, the LEFT tank also feeds the right engine. Veille dashes
//     run along the lines. `culprit` 2: the valve and the line from it to the right engine in red; `depuis` heals them.
//   · THE RIGHT NACELLE OPENED (`cowl`) — its two cowl halves swing up on their top hinge and fade; inside the fan case, the core, the
//     COMBUSTION CHAMBER (amber while `engR` runs, the green fuel running into its manifold), the gearbox, the HP fuel pump and the
//     hydraulic pump, and THE TWO TUBES side by side, touching: the rigid fuel tube (light) and the braided hydraulic flexible (darker)
//     with its 90° elbow and its nut. `rub` shakes the flexible against the tube, `crack` wears the tube then opens an L crack in it,
//     `leak` jets fuel out of it and, in flight, trails it aft of the nacelle in red. `culprit` 1: the two tubes red, the crack brighter.
//   · THE RAT (`rat`, green: what works), THE GEAR (`gear`; `tires` locked, smoking, flattened, red), THE LOOKOUT (`look`: a figure
//     leaning at the right window over the wing, against the window's light — drawn in the pane).
// Nothing is allocated in update (sixteen calls a frame); nothing depends on a clock or on Math.random.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { RECON, clay, alarm, setAlarm, heal, safe } from "@kit/reconstitution.js";
import { solid, lineMat, lathe, box, cyl, plate, anchor, makePart, addMesh, setPartOpacity, mergeGeometries } from "@kit/build3d.js";
import { FUSE, WING, ENGINES, TAIL, GEAR, BAY, LOOKOUT, CABIN, DOORS, TANKS, XFEED, LINES, PIPES, RAT, CULPRIT } from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const US = (a, b, n = 6) => Array.from({ length: n }, (_, k) => lerp(a, b, k / (n - 1)));

const PAPIER = new THREE.Color(RECON.papier);
const AMBRE = new THREE.Color(RECON.ambre);
const ALARME = new THREE.Color(RECON.alarme);
const VEILLE = new THREE.Color(RECON.veille);
const WARM = AMBRE.clone().lerp(PAPIER, 0.45); // the cabin's light
const CRACK_DARK = new THREE.Color(0x120b08);
const ENG = ENGINES;
const [BX, , BZ] = BAY.at;

/* ───────────────────────────────────────────────────────────── shapes (the 023's) */

// a smooth curve through [x, value] knots (Hermite, tangents from the neighbours)
function spline(knots) {
  const p = [...knots].sort((a, b) => a[0] - b[0]);
  const m = p.map((_, i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(p.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p.at(-1)[0]) return p.at(-1)[1];
    let i = 0;
    while (p[i + 1][0] < x) i++;
    const h = p[i + 1][0] - p[i][0];
    const u = (x - p[i][0]) / h;
    return (2 * u ** 3 - 3 * u * u + 1) * p[i][1] + (u ** 3 - 2 * u * u + u) * h * m[i] + (3 * u * u - 2 * u ** 3) * p[i + 1][1] + (u ** 3 - u * u) * h * m[i + 1];
  };
}

/** A skin through rows of points (`rows[i][j]` = [x, y, z]). `wrap`: each row closes on itself. `keep(i, j)`: which panels exist. */
function skin(rows, { wrap = false, keep } = {}) {
  const n = rows[0].length;
  const pos = new Float32Array(rows.length * n * 3);
  rows.forEach((row, i) => row.forEach((p, j) => pos.set(p.slice(0, 3), (i * n + j) * 3)));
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

// THE FUSELAGE, station by station: [x, half-width, keel, crest] — an Airbus nose, a long tube, the tail cone up to the APU.
const BODY = [
  [-2900, 2, -52, -40],
  [-2886, 52, -110, 14],
  [-2852, 104, -162, 72],
  [-2795, 156, -205, 128],
  [-2715, 204, -238, 176],
  [-2610, 243, -261, 220],
  [-2490, 267, -275, 252],
  [-2360, 279, -281, 273],
  [-2220, 282, -282, 282],
  [1480, 282, -282, 282],
  [1800, 279, -262, 282],
  [2100, 266, -200, 279],
  [2400, 236, -115, 270],
  [2650, 186, -25, 254],
  [2850, 118, 60, 228],
  [2950, 62, 112, 200],
  [2980, 30, 138, 184],
];
const body = [1, 2, 3].map((k) => spline(BODY.map((row) => [row[0], row[k]])));
const AROUND = 72;
function section(x) {
  const [w, keel, crest] = body.map((f) => f(x));
  return { x, w, mid: (keel + crest) / 2, hh: (crest - keel) / 2 };
}
/** A point of the skin: station `x`, angle `a` around the axis (0 = the left side, +z; π/2 = the crown). `lift` cm outward. */
function onSkin(x, a, lift = 0) {
  const s = section(x);
  return [x, s.mid + (s.hh + lift) * Math.sin(a), (s.w + lift) * Math.cos(a)];
}
const ringAt = (x) => Array.from({ length: AROUND }, (_, j) => onSkin(x, (TAU * j) / AROUND));
const angleOfY = (x, y) => {
  const s = section(x);
  return Math.asin(Math.max(-1, Math.min(1, (y - s.mid) / s.hh)));
};

// THE WING (the left one, +z; the right one its mirror): leading edge swept 31°, a kinked trailing edge, 5° of dihedral, a winglet.
const TAN_LE = Math.tan(31 * DEG);
const KINK = 1000;
const TIPZ = WING.span / 2; // 3015
const LE0 = WING.x - WING.root / 2;
const wingLE = (z) => LE0 + z * TAN_LE;
const wingChord = (z) => (z < KINK ? lerp(WING.root, 640, z / KINK) : lerp(640, WING.tip, (z - KINK) / (TIPZ - KINK)));
const wingY = (z) => WING.y + z * Math.tan(WING.dihedral * DEG);
const wingThick = (z) => lerp(0.135, 0.105, z / TIPZ);
const STAB = { le: 2120, root: 560, tip: 190, semi: TAIL.stab / 2, y: 55, tan: Math.tan(32 * DEG), dihedral: 6, thick: 0.1 };
const stabLE = (z) => STAB.le + z * STAB.tan;
const stabChord = (z) => lerp(STAB.root, STAB.tip, z / STAB.semi);
const stabY = (z) => STAB.y + z * Math.tan(STAB.dihedral * DEG);
const FIN = { le: 1880, root: 880, tip: 330, y: 250, h: TAIL.fin, tan: Math.tan(38 * DEG), thick: 0.1 };
const finLE = (y) => FIN.le + (y - FIN.y) * FIN.tan;
const finChord = (y) => lerp(FIN.root, FIN.tip, (y - FIN.y) / FIN.h);

/** An aerofoil section around: `a` 0 at the leading edge; thickest a third of the way back. */
const foilAround = 28;
function foil(lead, chord, thick, j) {
  const a = (TAU * j) / foilAround;
  const c = Math.cos(a);
  const u = 0.5 - 0.5 * c;
  const t = Math.sin(a) * (0.62 + 0.38 * c) * chord * thick * 0.5;
  return [lead + u * chord, t];
}
/** The rows of a horizontal lifting surface for one side `s` (+1 left, −1 right): stations along z, closed at the tip. */
function liftRows(s, zs, LE, CH, Y, TH) {
  return zs.map((z, i) => {
    const end = i === zs.length - 1;
    const row = [];
    for (let j = 0; j < foilAround; j++) {
      const [x, t] = foil(LE(z), CH(z), TH(z) * (end ? 0.05 : 1), j);
      row.push([x, Y(z) + t, s * (z + (end ? 4 : 0))]);
    }
    return row;
  });
}
// the same aerofoil, at a chord fraction `u` (0 leading edge → 1 trailing edge): its half-thickness, and points on it
const uOfJ = (j) => 0.5 - 0.5 * Math.cos((TAU * j) / foilAround);
const halfT = (z, u) => {
  const c = 1 - 2 * u;
  return Math.sqrt(Math.max(0, 1 - c * c)) * (0.62 + 0.38 * c) * wingChord(z) * wingThick(z) * 0.5;
};
const onWing = (s, z, u, dy = 0) => [wingLE(z) + u * wingChord(z), wingY(z) + dy, s * z];
const wTop = (s, z, u, inset = 0) => onWing(s, z, u, halfT(z, u) - inset);
const wBot = (s, z, u, inset = 0) => onWing(s, z, u, -halfT(z, u) + inset);

// The wing's stations (the 023's, with the tank's two ends among them) and the tank's opening: panels j 3 → 8 on top, 20 → 25 under,
// between rows TI0 and TI1 (z TANKS.from → TANKS.to). The front and rear spars of the tank stand exactly on the opening's edges.
// (the wing starts in the fuselage's wall, z 200: no skin of it inside the fuselage, where it would roof over the centre box)
const WZ = [200, 265, TANKS.from, 600, KINK, 1500, 2000, TANKS.to, TIPZ - 30, TIPZ];
const TI0 = 2, TI1 = 7;
const UF = uOfJ(3), UR = uOfJ(8); // ≈ 0.11, 0.61
const TZ = [TANKS.from, 600, KINK, 1500, 2000, TANKS.to];
const inTankTop = (i, j) => i >= TI0 && i < TI1 && j >= 3 && j < 8;
const inTankBot = (i, j) => i >= TI0 && i < TI1 && j >= 20 && j < 25;
const UFEED = 0.165; // the feed line runs along the front spar, between it and the fuel

// THE FUSELAGE'S OPENINGS: the RAT's door (its own panel of skin, hinged on its +z edge), the crown over the centre box (`bodycut`)
const HOLE = { x0: BX - 24, x1: BX - 24 + RAT.door, z0: BZ - 45, z1: BZ + 45 };
const LID = { x0: -660, x1: 60, y: 60 };
const XS = (() => {
  const list = [];
  for (let x = -2900; x < -2700; x += 10) list.push(x);
  for (let x = -2700; x < -2200; x += 25) list.push(x);
  for (let x = -2200; x < 1480; x += 60) list.push(x);
  for (let x = 1480; x < 2980; x += 30) list.push(x);
  list.push(2980, HOLE.x0, HOLE.x1, LID.x0, LID.x1);
  return [...new Set(list)].sort((a, b) => a - b);
})();
const midX = (i) => (XS[i] + XS[i + 1]) / 2;
const panelAt = (i, j) => onSkin(midX(i), (TAU * (j + 0.5)) / AROUND);
const inHole = (i, j) => {
  const xm = midX(i);
  if (xm < HOLE.x0 || xm > HOLE.x1) return false;
  const p = panelAt(i, j);
  return p[1] < 0 && p[2] > HOLE.z0 && p[2] < HOLE.z1;
};
const inLid = (i, j) => {
  const xm = midX(i);
  return xm > LID.x0 && xm < LID.x1 && panelAt(i, j)[1] > LID.y;
};

// THE NACELLE (the 023's profile, [radius, x from the lip]; its tail redrawn as a core nozzle — the hot ring — and a plug)
const INLET = [[118, 72], [118, 22], [123, 6], [133, -1], [143, 4], [149, 40], [150, 110]];
const COWL = [[150, 110], [150, 140], [147, 280], [136, 390], [112, 466]];
const AFT = [[112, 466], [97, 468], [92, 472], [84, 500], [62, 500], [52, 514], [30, 534], [0, 548]];
const NAC = [...INLET, ...COWL.slice(1), ...AFT.slice(1)];
const SPIN = [[0, 22], [10, 30], [22, 44], [32, 60], [38, 74], [0, 74]];
const PYLON = [[40, 130], [470, 130], [640, 206], [860, 240], [860, 268], [330, 268], [40, 152]];
// the right engine's core, seen once its cowl is off (engine frame: x from the lip): casing, the chamber's band
const CORE_P = [[0, 108], [60, 110], [86, 126], [82, 200], [72, 262], [76, 284], [76, 334], [70, 352], [64, 400], [58, 440], [56, 470]];
const CHAMBER = { x: 309, r: 80, w: 44 }; // the band glows amber while the engine burns
const toPlane = (lx, ly, lz) => [ENG.x - ENG.len / 2 + lx, ENG.y + ly, -ENG.z + lz]; // the right engine's frame → the plane's

// THE TWO TUBES (plane's frame; PIPES: the fuel tube's run at y −432, z −930, the flexible pressed against it at z −934)
const TY = PIPES.at[1], TZF = PIPES.at[2], TZH = PIPES.at[2] - PIPES.fuelR - PIPES.hydR;
const FUEL_TUBE = [[-412, -190, -945], [-404, -232, -920], [-396, -290, -872], [-386, -350, -866], [-374, -400, -890], [-358, -425, -918], [-344, TY, TZF], [-330, TY, TZF], [-315, TY, TZF], [-300, TY, TZF], [-285, TY, TZF], [-270, TY, TZF], [-253, TY, TZF]];
const ELBOW_C = [-296, TY, TZH - 10]; // the 90° elbow: from +z (out of the pump) to −x (along the tube), radius 10
const HOSE_IN = [[-286, -441, -992], [-286, -436, -982], [-286, -433, -970], [-286, TY, -959], [-286, TY, -951], [-286, TY, ELBOW_C[2]]];
const HOSE_RUN = [[-299.4, TY, TZH], [-315, TY, TZH], [-330, TY, TZH], [-346, TY, TZH], [-361, -429, -943], [-377, -414, -972], [-391, -374, -1044], [-404, -320, -1058], [-412, -262, -1046], [-420, -205, -1006]];
const FUEL_IN = [[-235, TY, TZF], [-232, -428, -936], [-240, -424, -946], [-262, -421, -955], [-284, -420, -960], [-300, -419, -960]];
const CRACK = { x0: -307, x1: -299, th: Math.PI * 0.75 }; // on the fuel tube, 45° under where the flexible presses (seen from below)
const crackAt = [(CRACK.x0 + CRACK.x1) / 2, TY - PIPES.fuelR * Math.SQRT1_2, TZF - PIPES.fuelR * Math.SQRT1_2];

/* ───────────────────────────────────────────────────────────── matters that light up */

// The fan, seen down its intake. Alive: a smooth blur. Dead: its blades show, windmilling slowly.
const fanMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uSpin: { value: 0 }, uPhase: { value: 0 }, uCol: { value: PAPIER.clone() } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uSpin, uPhase; uniform vec3 uCol; varying vec2 vUv;
      void main() {
        vec2 q = (vUv - 0.5) * 2.0;
        float r = length(q);
        if (r > 1.0) discard;
        float th = atan(q.y, q.x);
        float b = fract((th + r * 0.9) / 6.2831853 * 22.0 + uPhase * 22.0);
        float tri = abs(b - 0.5) * 2.0;
        float fw = max(fwidth(tri), 1e-4);
        float blade = smoothstep(0.42 - fw, 0.42 + fw, tri);
        float show = smoothstep(0.06, 0.25, 1.0 / (fw * 22.0));
        blade = mix(0.58, blade, show);
        float lit = mix(mix(0.045, 0.36, blade), 0.19, uSpin);
        lit *= mix(0.6, 1.0, smoothstep(0.25, 0.85, r));
        float rub = (r - 0.93) / 0.05;
        lit += 0.07 * exp(-rub * rub); // the casing's rub strip
        gl_FragColor = vec4(uCol * lit * (1.0 - smoothstep(0.96, 1.0, r)), 1.0);
      }`,
  });

// the core nozzle's hot ring, facing aft
const ringMat = (rIn, rOut) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uK: { value: 0 }, uIn: { value: rIn }, uOut: { value: rOut }, uCol: { value: AMBRE.clone() } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK, uIn, uOut; uniform vec3 uCol; varying vec2 vUv;
      void main() {
        if (uK < 0.003) discard;
        float r = length(vUv * 2.0 - 1.0) * uOut;
        float a = smoothstep(uIn, uIn + 4.0, r) * (1.0 - smoothstep(uOut - 8.0, uOut, r));
        float hot = 1.0 - 0.45 * smoothstep(uIn, uOut, r);
        gl_FragColor = vec4(uCol * uK * a * hot, 1.0);
      }`,
  });

// a window of the cabin: a rounded rectangle of light, its core and a soft spill
const windowMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: WARM.clone() }, uAmount: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aLit; varying vec2 vUv; varying float vLit;
      void main() { vUv = uv; vLit = aLit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vUv; varying float vLit;
      void main() {
        if (uAmount < 0.003) discard;
        vec2 q = (vUv - 0.5) * 2.0;
        vec2 d = abs(q) - vec2(0.42, 0.5) + 0.3;
        float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.3;
        float fw = max(fwidth(sd), 1e-4);
        float core = 1.0 - smoothstep(-fw, fw, sd);
        float spill = exp(-max(sd, 0.0) * 4.5) * 0.16;
        gl_FragColor = vec4(uColor * (core * 0.95 + spill) * vLit * uAmount, 1.0);
      }`,
  });

// THE LOOKOUT's window: the pane dark, the cabin's warm light in it, and against that light a figure leaning in (`look`)
const lookoutMat = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { uWarm: { value: WARM.clone() }, uPane: { value: new THREE.Color(0x120c09) }, uCabin: { value: 1 }, uLook: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uWarm, uPane; uniform float uCabin, uLook; varying vec2 vUv;
      float sdE(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
      float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
      void main() {
        vec2 q = (vUv - 0.5) * 2.0;
        vec2 d = abs(q) - vec2(0.84, 1.0) + 0.6;
        float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.6;
        float fw = max(fwidth(sd), 1e-4);
        if (sd > fw) discard;
        float light = uCabin * (0.8 + 0.2 * (1.0 - 0.5 * length(q)));
        // the figure, in centimetres on the pane (26 × 36): a head and shoulders in PROFILE, facing aft (+x, toward the wing), that
        // leans to the glass with uLook — closer (bigger), higher, the head bowed to look down at the wing
        vec2 p = q * vec2(13.0, 18.0);
        float L = smoothstep(0.0, 1.0, uLook);
        float sc = mix(0.6, 0.72, L);
        vec2 b = (p - vec2(mix(-4.0, -1.0, L), mix(0.0, 3.0, L))) / sc; // the cranium's centre at the origin
        float body = smin(sdE(b - vec2(-1.2, -14.5), vec2(4.6, 7.0)), sdE(b - vec2(-3.0, -27.0), vec2(17.0, 8.5)), 3.0); // neck, shoulders
        float a = 0.22 * L;
        vec2 hp = mat2(cos(a), sin(a), -sin(a), cos(a)) * (b - vec2(-1.0, -10.0)) + vec2(-1.0, -10.0);
        float head = smin(sdE(hp - vec2(-0.5, 1.5), vec2(9.6, 9.2)), sdE(hp - vec2(4.5, -4.0), vec2(5.6, 7.6)), 2.0); // cranium, face
        head = smin(head, length(hp - vec2(10.0, -2.2)) - 1.9, 0.8); //  the nose
        head = smin(head, length(hp - vec2(7.2, -10.6)) - 2.6, 1.5); // the chin
        float fig = smin(head, body, 1.5) * sc;
        float bw = max(fwidth(fig), 1e-4);
        float on = smoothstep(0.0, 0.2, uLook);
        float m = (1.0 - smoothstep(-bw, bw, fig)) * on;
        vec3 col = mix(uPane, uWarm * 1.3, light);
        col += uWarm * 0.55 * light * exp(-max(fig, 0.0) * 0.45) * on; // the cabin's light wrapping the profile
        col = mix(col, uPane * 0.55, m);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

// A FLOW TUBE: a fuel line drawn as a stroke that never gets thinner than `minPx` on screen, its body dark (or the colour of the
// alarm material it follows: red at fault, green with ok) and veille dashes running along it by time, light on a dark conductor.
function flowTube(points, { r = LINES.r, period = 70, duty = 0.5, minPx = 12, body = 0x2b2725, closed = false, curve: given } = {}) {
  const curve = given ?? new THREE.CatmullRomCurve3(points.map((p) => V(...p)), closed, "centripetal");
  const len = curve.getLength();
  const geo = given ? null : new THREE.TubeGeometry(curve, Math.max(24, Math.round(len / 6)), r, 10, closed);
  const u = {
    uR: { value: r }, uLen: { value: len }, uScale: { value: 2000 }, uMin: { value: minPx },
    uBody: { value: new THREE.Color(body) }, uDash: { value: VEILLE.clone().multiplyScalar(1.2) },
    uFlow: { value: 0 }, uOffset: { value: 0 }, uPeriod: { value: period }, uDuty: { value: duty },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */ `
      uniform float uR, uLen, uScale, uMin; varying float vS; varying vec3 vN;
      void main() {
        vec3 c = position - normal * uR;
        vec4 mc = modelViewMatrix * vec4(c, 1.0);
        float r = max(uR, uMin * 0.5 * max(-mc.z, 1.0) / max(uScale, 1.0));
        vN = normalize(normalMatrix * normal);
        vS = uv.x * uLen;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(c + normal * r, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBody, uDash; uniform float uFlow, uOffset, uPeriod, uDuty; varying float vS; varying vec3 vN;
      void main() {
        float shade = 0.42 + 0.58 * clamp(vN.z, 0.0, 1.0);
        float x = (vS - uOffset) / uPeriod;
        float ph = fract(x);
        float fw = max(fwidth(x), 1e-4);
        float d = smoothstep(0.0, 2.0 * fw, ph) * (1.0 - smoothstep(uDuty - 2.0 * fw, uDuty, ph));
        d = mix(uDuty, d, clamp(0.25 / fw - 0.5, 0.0, 1.0)); // dashes finer than a pixel melt into their mean
        vec3 col = mix(uBody * shade, uDash * (0.78 + 0.22 * shade), d * uFlow);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return { geo, mat, u, len };
}

// drops that fly from a point and fall (the 023's spray): each one a streak; `uDensity` how many of them fly
function makeSpray(count, seed, { dir, reach, half, width, rate, fall, color }) {
  const rand = rng(seed);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const dirs = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const d = V(...dir(rand)).normalize();
    dirs.set([d.x, d.y, d.z], i * 3);
    seeds.set([lerp(reach[0], reach[1], Math.pow(rand(), 1.3)), lerp(half[0], half[1], rand()), rand(), lerp(width[0], width[1], rand())], i * 4);
  }
  geo.setAttribute("aDir", new THREE.InstancedBufferAttribute(dirs, 3));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = count;
  const uniforms = {
    uAt: { value: V() }, uTime: { value: 0 }, uAmount: { value: 0 }, uReach: { value: 1 }, uScale: { value: 2200 }, uRes: { value: RES },
    uColor: { value: color.clone() }, uFall: { value: fall }, uRate: { value: rate }, uDensity: { value: 1 },
  };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime, uScale, uReach, uFall, uRate, uDensity; uniform vec2 uRes; uniform vec3 uAt;
        attribute vec3 aDir; attribute vec4 aSeed; varying vec2 vQ; varying float vA;
        void main() {
          float life = fract(aSeed.z + uTime * uRate * (0.8 + 0.4 * fract(aSeed.z * 7.3)));
          float fly = 1.0 - (1.0 - life) * (1.0 - life);
          vec3 c = uAt + aDir * aSeed.x * uReach * fly;
          c.y -= uFall * life * life;
          float h = aSeed.y * mix(1.0, 0.4, life);
          vec3 way = normalize(aDir + vec3(0.0, -0.6 * life * uFall / max(aSeed.x * uReach, 1.0), 0.0));
          vec4 a = projectionMatrix * modelViewMatrix * vec4(c - way * h, 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(c + way * h, 1.0);
          vQ = position.xy;
          vA = pow(1.0 - life, 1.4) * smoothstep(0.0, 0.06, life) * step(fract(aSeed.z * 17.13), uDensity);
          if (a.w < 1.0 || b.w < 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec2 run = (b.xy / b.w - a.xy / a.w) * uRes;
          float len = length(run);
          run = len > 1e-4 ? run / len : vec2(1.0, 0.0);
          vec4 p = position.x < 0.0 ? a : b;
          float wide = max(2.0, aSeed.w * uScale / p.w);
          p.xy += vec2(-run.y, run.x) * position.y * (wide / uRes) * p.w;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vA;
        void main() {
          if (uAmount < 0.003 || vA < 0.002) discard;
          float a = (1.0 - vQ.y * vQ.y) * pow(clamp(1.0 - abs(vQ.x), 0.0, 1.0), 1.2);
          gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  mesh.visible = false;
  return { mesh, uniforms };
}

// the leak's trail in flight: two crossed ribbons streaming aft of the nacelle, widening, dropping a little, fading
function makeTrail(len, { w0 = 10, w1 = 150, sag = 150, waves = 7 } = {}) {
  const N = 64;
  const pos = [], side = [], au = [], idx = [];
  for (let i = 0; i <= N; i++) {
    for (const sd of [-1, 1]) {
      pos.push((i / N) * len, 0, 0);
      side.push(sd);
      au.push(i / N);
    }
    if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  geo.setAttribute("aU", new THREE.Float32BufferAttribute(au, 1));
  geo.setIndex(idx);
  const shared = { uAmt: { value: 0 }, uTime: { value: 0 }, uCol: { value: ALARME.clone() } };
  const ribbon = (wide) =>
    new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: { ...shared, uWide: { value: wide } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform vec3 uWide; attribute float aSide, aU; varying float vU, vSide;
          void main() {
            float w = ${w0.toFixed(2)} + ${(w1 - w0).toFixed(2)} * pow(aU, 0.8);
            vec3 p = position + uWide * aSide * w;
            p.y -= ${sag.toFixed(2)} * aU * aU;
            vU = aU; vSide = aSide;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uCol; uniform float uAmt, uTime; varying float vU, vSide;
          void main() {
            if (uAmt < 0.003) discard;
            float a = uAmt * pow(clamp(1.0 - vU, 0.0, 1.0), 1.5) * smoothstep(0.0, 0.03, vU) * (1.0 - vSide * vSide);
            float s = 0.62 + 0.38 * sin(6.2831853 * (vU * ${waves.toFixed(1)} - uTime * 1.6) + vSide * 1.7);
            gl_FragColor = vec4(uCol * a * s, 1.0);
          }`,
      }),
    );
  const group = new THREE.Group();
  for (const w of [V(0, 1, 0), V(0, 0, 1)]) {
    const m = ribbon(w);
    m.frustumCulled = false;
    m.renderOrder = 6;
    group.add(m);
  }
  return { group, u: shared };
}

// a soft round spot (sprites: the exhausts' halo, the tyres' smoke)
function softTexture() {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.4, "rgba(255,255,255,0.42)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Quads laid on the skin ({ c, n, w, h, lit }): the windows, the cockpit's panes. `uv` across (x) and up. */
function quads(list) {
  const pos = [], uv = [], lit = [], idx = [];
  const right = V(1, 0, 0), n = V(), up = V(), p = V();
  for (const q of list) {
    n.set(...q.n).normalize();
    up.crossVectors(n, right).normalize();
    if (up.y < 0) up.negate();
    const b = pos.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      p.set(...q.c).addScaledVector(right, (u - 0.5) * q.w).addScaledVector(up, (v - 0.5) * q.h);
      pos.push(p.x, p.y, p.z);
      uv.push(u, v);
      lit.push(q.lit ?? 1);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("aLit", new THREE.Float32BufferAttribute(lit, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/* ───────────────────────────────────────────────────────────── the plane */

export function buildAvion() {
  const group = new THREE.Group();
  const plane = new THREE.Group(); // pitch and bank turn it, about the origin
  plane.rotation.order = "ZYX"; //    bank about the plane's own axis, then pitch
  group.add(plane);
  const A = {};
  const soft = softTexture();
  const EDGE = { edgeColor: RECON.papier, edgeOpacity: 0.36, edgeWidth: 1.8 };
  const put = (part, geo, mat, o = {}) => addMesh(part, geo, mat, { ...EDGE, ...o });
  const segments = (list, material, parent = plane) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(list);
    const lines = new LineSegments2(geo, material);
    lines.frustumCulled = false;
    lines.renderOrder = 2;
    parent.add(lines);
    return lines;
  };
  const run = (list, pts, closed = false) => {
    for (let i = 0; i < pts.length - 1; i++) list.push(...pts[i], ...pts[i + 1]);
    if (closed) list.push(...pts.at(-1), ...pts[0]);
  };

  /* ── the clays: three values — the fuselage light, the wings a step darker, the nacelles dark; the story's parts on their own ── */
  const hullMat = clay({ tone: 0.3, double: true });
  const lidMat = clay({ tone: 0.3, double: true }); //      the crown over the centre box (it fades: its own)
  const wingMat = clay({ tone: 0.08, double: true });
  const panelMat = clay({ tone: 0.08, double: true }); //   the tanks' skin panels (they fade)
  const darkMat = clay({ tone: -0.68, double: true }); //   the bays, the centre box
  const paneMat = solid(0x16100c, { rough: 0.2, metal: 0, env: 1.5 }); // the cockpit's panes: dark and glossy
  paneMat.userData.finish = false;

  const air = makePart("airframe");
  plane.add(air);

  // the fuselage, cut under the RAT's door and over the centre box
  const rings = XS.map(ringAt);
  put(air, skin(rings, { wrap: true, keep: (i, j) => !inHole(i, j) && !inLid(i, j) }), hullMat, { threshold: 80, edgeOpacity: 0.28 });
  const lid = makePart("lid");
  plane.add(lid);
  put(lid, skin(rings, { wrap: true, keep: inLid }), lidMat, { threshold: 80, edgeOpacity: 0.28 });
  // the belly fairing between the wings
  {
    const fr = [];
    for (let x = -640; x <= 1000; x += 40) {
      const u = (x + 640) / 1640;
      const b = smooth(0, 0.3, u) * smooth(1, 0.72, u);
      const ring = [];
      for (let j = 0; j < 48; j++) {
        const a = (TAU * j) / 48;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        ring.push([x, -238 + (sn < 0 ? 62 : 30) * b * sn, (60 + 245 * b) * Math.sign(c) * Math.pow(Math.abs(c), 0.8)]);
      }
      fr.push(ring);
    }
    // only its part outside the fuselage: inside, it would roof over the centre box
    put(air, skin(fr, { wrap: true, keep: (i, j) => {
      const p = fr[i][(j + 1) % 48], q = fr[i + 1][j];
      const y = (p[1] + q[1]) / 2, z = (p[2] + q[2]) / 2;
      return y * y + z * z > 268 * 268;
    } }), hullMat, { edges: false });
  }

  // the wings (their tank panels apart), the winglets, the stabiliser, the fin, the flap-track canoes
  const panTop = makePart("panelsTop");
  const panBot = makePart("panelsBottom");
  plane.add(panTop, panBot);
  for (const s of [1, -1]) {
    const rows = liftRows(s, WZ, wingLE, wingChord, wingY, wingThick);
    put(air, skin(rows, { wrap: true, keep: (i, j) => !inTankTop(i, j) && !inTankBot(i, j) }), wingMat, { threshold: 35 });
    put(panTop, skin(rows, { wrap: true, keep: inTankTop }), panelMat, { threshold: 35, edgeOpacity: 0.55 });
    put(panBot, skin(rows, { wrap: true, keep: inTankBot }), panelMat, { threshold: 35, edgeOpacity: 0.55 });
    const wl = [];
    for (let k = 0; k <= 5; k++) {
      const u = k / 5;
      const lead = wingLE(TIPZ) + 15 + u * 160;
      const chord = lerp(WING.tip - 20, 95, u) * (k === 5 ? 0.92 : 1);
      const row = [];
      for (let j = 0; j < foilAround; j++) {
        const [x, t] = foil(lead, chord, k === 5 ? 0.004 : 0.09, j);
        row.push([x, wingY(TIPZ) + 8 + u * 262, s * (TIPZ + 6 + u * 28 + t)]);
      }
      wl.push(row);
    }
    put(air, skin(wl, { wrap: true }), wingMat, { threshold: 35 });
    put(air, skin(liftRows(s, [0, 300, 600, STAB.semi - 20, STAB.semi], stabLE, stabChord, stabY, () => STAB.thick), { wrap: true }), wingMat, { threshold: 35 });
    for (const z of [520, 1250, 1750, 2250]) {
      const c = wingChord(z);
      const geo = new THREE.CapsuleGeometry(16, c * 0.62, 6, 14).rotateZ(Math.PI / 2).scale(1, 1.25, 0.8).translate(wingLE(z) + c * 0.82, wingY(z) - 0.06 * c - 14, s * z);
      put(air, geo, wingMat, { threshold: 50, edgeOpacity: 0.25 });
    }
  }
  {
    const rows = [];
    const ys = [FIN.y - 40, FIN.y, FIN.y + 220, FIN.y + 480, FIN.y + FIN.h - 20, FIN.y + FIN.h];
    ys.forEach((y, i) => {
      const yy = Math.max(FIN.y, y);
      const end = i === ys.length - 1;
      const row = [];
      for (let j = 0; j < foilAround; j++) {
        const [x, t] = foil(finLE(yy) - (i === 0 ? 30 : 0), finChord(yy) + (i === 0 ? 60 : 0), FIN.thick * (end ? 0.05 : 1), j);
        row.push([x, y + (end ? 4 : 0), t]);
      }
      rows.push(row);
    });
    put(air, skin(rows, { wrap: true }), wingMat, { threshold: 35 });
  }

  /* ── drawn on the skin: the doors, the cockpit's panes ── */
  const WIN_Y = 25;
  const lines = [];
  const lifted = (x, a, l = 1.2) => onSkin(x, a, l);
  const paneList = [];
  for (const side of [1, -1]) {
    const A_ = (a) => (side > 0 ? a : Math.PI - a);
    for (const xd of DOORS.x) {
      const pts = [];
      const a0 = angleOfY(xd, -92);
      const a1 = angleOfY(xd, 96);
      for (let k = 0; k <= 8; k++) pts.push(lifted(xd - 53, A_(lerp(a0, a1, k / 8))));
      for (let k = 0; k <= 4; k++) pts.push(lifted(xd - 53 + (106 * k) / 4, A_(a1)));
      for (let k = 0; k <= 8; k++) pts.push(lifted(xd + 53, A_(lerp(a1, a0, k / 8))));
      for (let k = 0; k <= 4; k++) pts.push(lifted(xd + 53 - (106 * k) / 4, A_(a0)));
      run(lines, pts);
    }
    for (const [x0, x1, a0, a1] of [[-2768, -2722, 66, 88], [-2716, -2672, 54, 82], [-2664, -2624, 46, 74], [-2616, -2584, 42, 66]]) {
      const xm = (x0 + x1 + 10) / 2;
      const am = ((a0 + a1) / 2) * DEG;
      const sct = section(xm);
      paneList.push({ c: onSkin(xm, side > 0 ? am : Math.PI - am, 0.8), n: [0, Math.sin(am), side * Math.cos(am)], w: (x1 - x0) * 0.92, h: (a1 - a0) * DEG * sct.hh * 0.92 });
    }
  }
  segments(lines, lineMat(RECON.papier, 1.8, { opacity: 0.34 }));
  {
    const m = new THREE.Mesh(quads(paneList), paneMat);
    plane.add(m);
  }

  /* ── the windows: one row a side, warm; the lookout's apart (its pane draws the figure) ── */
  const winList = [];
  const PITCH = 53.3;
  for (const side of [1, -1]) {
    for (let x = CABIN.from; x <= CABIN.to; x += PITCH) {
      if (DOORS.x.some((d) => Math.abs(d - x) < 85)) continue;
      if (side < 0 && Math.abs(x - LOOKOUT.at[0]) < 95) continue; // the lookout's neighbours are set on its own pitch (below)
      const a = angleOfY(x, WIN_Y);
      const p = onSkin(x, side > 0 ? a : Math.PI - a, 1.2);
      winList.push({ c: p, n: [0, p[1] / 282, p[2] / 282], w: 23, h: 33, lit: side > 0 ? 0.6 : 0.5 });
    }
  }
  // the lookout's two neighbours, lit brighter, one pitch either side: in its close shot the skin reads as a row of windows, a fuselage
  for (const x of [LOOKOUT.at[0] - PITCH, LOOKOUT.at[0] + PITCH]) {
    const a = Math.PI - angleOfY(x, WIN_Y);
    const p = onSkin(x, a, 1.2);
    winList.push({ c: p, n: [0, p[1] / 282, p[2] / 282], w: 23, h: 33, lit: 0.85 });
  }
  const winMat = windowMat();
  {
    const m = new THREE.Mesh(quads(winList), winMat);
    m.frustumCulled = false;
    m.renderOrder = 4;
    plane.add(m);
  }
  const lookMat = lookoutMat();
  {
    const lx = LOOKOUT.at[0];
    const a = Math.PI - angleOfY(lx, WIN_Y);
    const p = onSkin(lx, a, 1.4);
    const m = new THREE.Mesh(quads([{ c: p, n: [0, Math.sin(a), Math.cos(a)], w: 26, h: 36 }]), lookMat);
    plane.add(m);
    A.window = anchor(plane, ...p);
  }

  /* ── the RAT's bay (a dark box over the opening) and its door (the skin's own panel, hinged on its +z edge) ── */
  {
    const yb = (z) => -Math.sqrt(Math.max(0, section(BX).w ** 2 - z * z)) + 0.6;
    const YR = -190;
    const zs = US(HOLE.z0, HOLE.z1, 6);
    const geos = [
      skin(zs.map((z) => [[HOLE.x0, yb(z), z], [HOLE.x0, YR, z]])),
      skin(zs.map((z) => [[HOLE.x1, yb(z), z], [HOLE.x1, YR, z]])),
      skin([HOLE.x0, HOLE.x1].map((x) => [[x, yb(HOLE.z0), HOLE.z0], [x, YR, HOLE.z0]])),
      skin([HOLE.x0, HOLE.x1].map((x) => [[x, yb(HOLE.z1), HOLE.z1], [x, YR, HOLE.z1]])),
      skin([[[HOLE.x0, YR, HOLE.z0], [HOLE.x0, YR, HOLE.z1]], [[HOLE.x1, YR, HOLE.z0], [HOLE.x1, YR, HOLE.z1]]]),
    ];
    put(air, mergeGeometries(geos), darkMat, { edges: false });
  }
  const yHinge = -Math.sqrt(section(BX).w ** 2 - HOLE.z1 ** 2);
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0, yHinge, HOLE.z1);
  plane.add(doorPivot);
  const door = makePart("ratDoor");
  doorPivot.add(door);
  put(door, skin(rings, { wrap: true, keep: inHole }).translate(0, -yHinge, -HOLE.z1), hullMat, { threshold: 80, edgeOpacity: 0.5 });
  A.ratDoor = anchor(door, (HOLE.x0 + HOLE.x1) / 2, -Math.sqrt(section(BX).w ** 2 - BZ * BZ) - yHinge, BZ - HOLE.z1);

  /* ── the engines: nacelle, pylon, spinner, fan, the hot ring of the core nozzle ── */
  const spinMat = clay({ tone: 0.55 });
  const pylonMat = clay({ tone: 0.05 });
  const engines = [];
  let cowl = null;
  let inner = null;
  const chamberMat = clay({ tone: 0.35 });
  chamberMat.emissive = AMBRE.clone();
  chamberMat.emissiveIntensity = 0;
  const bandGlow = new THREE.MeshBasicMaterial({ color: AMBRE.clone(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  let bandMesh = null;
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(ENG.x - ENG.len / 2, ENG.y, s * ENG.z);
    plane.add(g);
    const part = makePart(s > 0 ? "engL" : "engR");
    g.add(part);
    const nacMat = clay({ tone: -0.42, double: true });
    if (s > 0) put(part, lathe(NAC, 96, { bevel: 1.6 }).rotateZ(-Math.PI / 2), nacMat);
    else {
      put(part, lathe(INLET, 96, { bevel: 1.2 }).rotateZ(-Math.PI / 2), nacMat);
      put(part, lathe(AFT, 96, { bevel: 1.2 }).rotateZ(-Math.PI / 2), nacMat);
      // the cowl: two halves hinged at the top (the inboard one toward +z), that swing up and fade
      const cp = makePart("cowl");
      g.add(cp);
      const cowlMat = clay({ tone: -0.42, double: true });
      const half = (phi0) => new THREE.LatheGeometry(COWL.map(([r, y]) => new THREE.Vector2(r, y)), 48, phi0, Math.PI).rotateZ(-Math.PI / 2).translate(0, -ENG.r, 0);
      const hin = new THREE.Group();
      const hout = new THREE.Group();
      hin.position.y = hout.position.y = ENG.r;
      cp.add(hin, hout);
      hin.add(put(cp, half(-Math.PI / 2), cowlMat, { threshold: 40, edgeOpacity: 0.5 }));
      hout.add(put(cp, half(Math.PI / 2), cowlMat, { threshold: 40, edgeOpacity: 0.5 }));
      cowl = { part: cp, hin, hout };
      // what the open cowl shows: the fan case, the core, the chamber, the gearbox and its two pumps
      const ip = makePart("core");
      g.add(ip);
      inner = ip;
      const caseMat = clay({ tone: -0.62, double: true });
      put(ip, lathe([[137, 58], [137, 128]], 72).rotateZ(-Math.PI / 2), caseMat, { edges: false });
      put(ip, lathe(CORE_P, 72, { bevel: 1 }).rotateZ(-Math.PI / 2), clay({ tone: -0.12 }), { edgeOpacity: 0.3 });
      put(ip, lathe([[CHAMBER.r - 3.5, CHAMBER.x - CHAMBER.w / 2], [CHAMBER.r, CHAMBER.x - CHAMBER.w / 2 + 5], [CHAMBER.r, CHAMBER.x + CHAMBER.w / 2 - 5], [CHAMBER.r - 3.5, CHAMBER.x + CHAMBER.w / 2]], 72, { bevel: 0.8 }).rotateZ(-Math.PI / 2), chamberMat, { edgeOpacity: 0.3 });
      bandMesh = new THREE.Mesh(new THREE.TorusGeometry(CHAMBER.r + 1.5, 7, 12, 72).rotateY(Math.PI / 2).translate(CHAMBER.x, 0, 0), bandGlow);
      bandMesh.renderOrder = 5;
      ip.add(bandMesh);
      put(ip, box(170, 30, 40, 4).translate(300, -117, 62), clay({ tone: -0.6 }), { edgeOpacity: 0.4 }); // inboard of the tubes: they show from below
      const pumpMat = clay({ tone: 0.15 });
      put(ip, cyl(6.5, 18, 0.8, 32).rotateZ(Math.PI / 2).translate(376, -97, 30), pumpMat, { edgeOpacity: 0.4 }); // the HP fuel pump
      put(ip, cyl(8, 22, 0.8, 32).translate(334, -117, -32), pumpMat, { edgeOpacity: 0.4 }); //                      the hydraulic pump
      for (const m of ip.userData.part.meshes) m.castShadow = false; // the core would shade the two tubes under it
    }
    put(part, lathe(SPIN, 48, { bevel: 0.6 }).rotateZ(-Math.PI / 2), spinMat, { edgeOpacity: 0.3 });
    put(part, plate(PYLON, 30, { bevel: 8, round: 3 }).translate(0, 0, -15), pylonMat, { threshold: 40 });
    const fan = new THREE.Mesh(new THREE.CircleGeometry(118, 72).rotateY(-Math.PI / 2), fanMat());
    fan.position.x = 70;
    fan.renderOrder = 3;
    part.add(fan);
    const ring = new THREE.Mesh(new THREE.RingGeometry(62, 84, 72).rotateY(Math.PI / 2), ringMat(62, 84));
    ring.position.x = 500.8;
    ring.renderOrder = 5;
    part.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: AMBRE.clone(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    halo.position.set(540, 0, 0);
    halo.scale.setScalar(300);
    halo.renderOrder = 6;
    part.add(halo);
    engines.push({ s, fan: fan.material.uniforms, ring: ring.material.uniforms, halo, rate: s > 0 ? 413 / (156.5 * 0.12 * 22) : 0.93 }); // left fan: a whole number of blade pitches over the 156.5 s film, so the loop seam steps like any frame
  }
  A.engL = anchor(plane, ENG.x, ENG.y, ENG.z);
  A.engR = anchor(plane, ENG.x, ENG.y, -ENG.z);
  A.fanL = anchor(plane, ENG.x - ENG.len / 2 + 70, ENG.y, ENG.z);
  A.fanR = anchor(plane, ENG.x - ENG.len / 2 + 70, ENG.y, -ENG.z);
  A.chamber = anchor(plane, ...toPlane(CHAMBER.x, 0, 0));

  /* ── the fuel: a tank a wing (spars, ribs, floor — red when they are the incident), the fuel in it, the centre box ── */
  const tankMat = alarm({ tone: -0.55, noOk: true }); // dark: an empty tank is a hollow; red when it is the incident
  tankMat.side = THREE.DoubleSide;
  const tanks = makePart("tanks");
  plane.add(tanks);
  const fuels = [];
  for (const s of [1, -1]) {
    const us = US(UF, UR, 6);
    const geos = [
      skin(TZ.map((z) => [wBot(s, z, UF, 0.5), wTop(s, z, UF)])), // the front spar
      skin(TZ.map((z) => [wBot(s, z, UR, 0.5), wTop(s, z, UR)])), // the rear spar
      skin(TZ.map((z) => us.map((u) => wBot(s, z, u, 1.5)))), //      the floor
      ...[TZ[0], TZ.at(-1)].map((z) => skin(us.map((u) => [wBot(s, z, u, 0.5), wTop(s, z, u)]))), // the end ribs
    ];
    put(tanks, mergeGeometries(geos), tankMat, { threshold: 40, edgeOpacity: 0.5 });
    // the fuel: a solid on the floor, from just behind the feed line to the rear spar; its top lowered by `aDrop × (1 − fill)`
    const fu = US(UFEED + 0.04, UR - 0.012, 6);
    const ringF = (z, squeeze = 1) => {
      const xm = wingLE(z) + 0.5 * (fu[0] + fu.at(-1)) * wingChord(z);
      const sq = (p) => [xm + (p[0] - xm) * squeeze, p[1], p[2]];
      const pts = fu.map((u) => [...sq(wBot(s, z, u, 3)), 0]);
      for (let k = fu.length - 1; k >= 0; k--) {
        const b = wBot(s, z, fu[k], 3);
        const t = wTop(s, z, fu[k], 3);
        pts.push([...sq(t), t[1] - b[1]]);
      }
      return pts;
    };
    const rowsF = [ringF(TZ[0], 0.02), ...TZ.map((z) => ringF(z)), ringF(TZ.at(-1), 0.02)];
    const pos = [], drop = [];
    const n = rowsF[0].length;
    for (let i = 0; i < rowsF.length - 1; i++) {
      for (let j = 0; j < n; j++) {
        const a = rowsF[i][j], b = rowsF[i][(j + 1) % n], c = rowsF[i + 1][(j + 1) % n], d = rowsF[i + 1][j];
        for (const p of [a, b, c, a, c, d]) {
          pos.push(p[0], p[1], p[2]);
          drop.push(p[3]);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aDrop", new THREE.Float32BufferAttribute(drop, 1));
    geo.computeVertexNormals();
    const mat = clay({ tone: 0.72, double: true });
    const fill = { value: 1 };
    // as it drains, the fuel lowers (half) and RECEDES from the tip to the root (uLim, |z|): seen from above, the wing empties
    const lim = { value: TANKS.to };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uFill = fill;
      sh.uniforms.uLim = lim;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float aDrop; uniform float uFill; varying float vSpan;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y -= 0.5 * aDrop * (1.0 - uFill);\nvSpan = abs(position.z);");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uLim; varying float vSpan;")
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vSpan > uLim) discard;");
    };
    mat.customProgramCacheKey = () => "cr05-fuel";
    safe(mat, 0.62);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    plane.add(mesh);
    fuels.push({ mesh, fill, lim });
  }
  const zMid = (TANKS.from + TANKS.to) / 2;
  A.tankL = anchor(plane, ...onWing(1, zMid, 0.4));
  A.tankR = anchor(plane, ...onWing(-1, zMid, 0.4));

  // the centre box (under the crown that `bodycut` lifts): a dark tray, the crossfeed valve and its handle
  const centre = makePart("centre");
  plane.add(centre);
  {
    const T = { x0: -520, x1: -80, y0: -252, y1: -214, z: 150 };
    const cx = (T.x0 + T.x1) / 2, cy = (T.y0 + T.y1) / 2, L = T.x1 - T.x0, H = T.y1 - T.y0;
    put(centre, box(L, 4, 2 * T.z, 1).translate(cx, T.y0, 0), darkMat, { edgeOpacity: 0.3 });
    for (const z of [-T.z, T.z]) put(centre, box(L, H, 4, 1).translate(cx, cy, z), darkMat, { edgeOpacity: 0.3 });
    for (const x of [T.x0, T.x1]) put(centre, box(4, H, 2 * T.z, 1).translate(x, cy, 0), darkMat, { edgeOpacity: 0.3 });
  }
  const xMat = alarm({ tone: 0.45 }); //  the valve, and (by reference) the line from it to the right engine: culprit 2
  const feedMat = alarm({ tone: -0.5 }); // the left feed and the line from the left pump to the valve
  const valve = new THREE.Group();
  valve.position.set(...XFEED.at);
  centre.add(valve);
  valve.add(put(centre, cyl(17, 40, 1.5, 40).rotateX(Math.PI / 2), xMat, { edgeOpacity: 0.45 }));
  for (const z of [-20, 20]) valve.add(put(centre, cyl(23, 6, 1, 40).rotateX(Math.PI / 2).translate(0, 0, z), xMat, { edgeOpacity: 0.45 }));
  valve.add(put(centre, cyl(9, 18, 1, 32).translate(0, 22, 0), xMat, { edgeOpacity: 0.45 }));
  const handle = new THREE.Group();
  handle.position.y = 34;
  valve.add(handle);
  handle.add(put(centre, box(14, 6, 96, 2.5), xMat, { edgeOpacity: 0.55 }));
  handle.add(put(centre, cyl(6, 8, 1, 24).translate(0, 0, 0), xMat, { edgeOpacity: 0.45 }));
  A.xfeed = anchor(plane, ...XFEED.at);
  // the pumps at the tanks' inboard ends
  const pumpMatW = clay({ tone: 0.0 });
  const spar = (s, z, dy) => [wingLE(z) + UFEED * wingChord(z), wingY(z) + dy, s * z];
  for (const s of [1, -1]) put(centre, cyl(12, 28, 1.2, 32).translate(...spar(s, TANKS.pump, -12)), pumpMatW, { edgeOpacity: 0.4 });

  // the lines: from each pump out along the front spar and down the pylon into its engine; from each pump in to the valve
  const tubes = [];
  const tube = (pts, ref, o = {}) => {
    const t = flowTube(pts, o);
    const mesh = new THREE.Mesh(t.geo, t.mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    plane.add(mesh);
    const r = { mesh, u: t.u, ref, len: t.len };
    tubes.push(r);
    return r;
  };
  const feedPath = (s) => [spar(s, TANKS.pump, -12), spar(s, 700, -12), spar(s, 880, -14), [wingLE(960) + UFEED * wingChord(960), wingY(960) - 32, s * 960], [-330, -150, s * ENG.z], [-400, -186, s * ENG.z]];
  const crossPath = (s) => [spar(s, TANKS.pump, -12), spar(s, 345, -14), [-238, -197, s * 200], [-232, -204, s * 100], [-230, -205, s * (XFEED.r + 2)]];
  const feedL = tube(feedPath(1), feedMat);
  const crossL = tube(crossPath(1), feedMat); //                          pump L → valve
  const crossR = tube([...crossPath(-1)].reverse(), xMat); //             valve → pump R
  const feedR = tube(feedPath(-1), xMat);
  A.lineX = anchor(plane, -236, -200, -150);

  /* ── the right nacelle's insides: the two tubes, the crack, the leak; the fuel into the chamber ── */
  const pipes = makePart("pipes");
  plane.add(pipes);
  const tubeMat = alarm({ tone: 0.6, rough: 0.35, peak: 0.8 }); //   the rigid fuel tube (« nouveau modèle »): light, smooth
  const hoseMat = alarm({ tone: -0.25, rough: 0.7, peak: 0.45 }); //  the braided hydraulic flexible (« ancien modèle »)
  const fitMat = alarm({ tone: 0.3, rough: 0.4, peak: 0.6 }); //     its elbow and its nut
  hoseMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vBraid;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvBraid = uv;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vBraid;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec2 q = vec2(vBraid.x * 190.0, vBraid.y * 8.0);
          float a = abs(fract(q.x + q.y) - 0.5), b = abs(fract(q.x - q.y) - 0.5);
          float fw = max(fwidth(q.x) + fwidth(q.y), 1e-4);
          float w = clamp(0.35 / fw - 0.4, 0.0, 1.0);
          float braid = mix(0.5, smoothstep(0.08, 0.3, min(a, b)), w);
          diffuseColor.rgb *= mix(0.62, 1.12, braid);
        }`,
      );
  };
  hoseMat.customProgramCacheKey = () => "cr05-braid";
  const tubeCurve = new THREE.CatmullRomCurve3(FUEL_TUBE.map((p) => V(...p)), false, "centripetal");
  put(pipes, new THREE.TubeGeometry(tubeCurve, 200, PIPES.fuelR, 16, false), tubeMat, { edges: false });
  // the wear where the flexible presses (light, polished), then the L crack
  const wearMat = clay({ tone: 1, rough: 0.22 });
  wearMat.transparent = true;
  wearMat.opacity = 0;
  wearMat.emissive = PAPIER.clone();
  wearMat.emissiveIntensity = 0.22; // polished by the rubbing: it shines even in the core's shade
  const wear = new THREE.Mesh(new THREE.CylinderGeometry(PIPES.fuelR + 0.05, PIPES.fuelR + 0.05, 40, 14, 1, true, Math.PI - 0.95, 1.25).rotateZ(-Math.PI / 2).translate(-318, TY, TZF), wearMat);
  pipes.add(wear);
  const crackMat = (leg) =>
    new THREE.ShaderMaterial({
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
      uniforms: { uGrow: { value: 0 }, uOpen: { value: 0 }, uColor: { value: CRACK_DARK.clone() } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uGrow, uOpen; uniform vec3 uColor; varying vec2 vUv;
        void main() {
          ${leg === 1 ? "float along = 1.0 - vUv.y; float side = vUv.x;" : "float along = vUv.x; float side = vUv.y;"}
          float mid = 0.5 + 0.3 * sin(along * 41.0) * sin(along * 17.0 + 1.3); // a jagged line, not a slot
          float across = abs(side - mid) * 2.0;
          float w = mix(0.16, 0.42, uOpen) * (1.0 - 0.55 * along);
          if (along > uGrow || across > w) discard;
          gl_FragColor = vec4(uColor * mix(1.25, 0.8, across / max(w, 1e-3)), 1.0);
        }`,
    });
  const crackR = PIPES.fuelR + 0.1;
  const crack1 = new THREE.Mesh(new THREE.CylinderGeometry(crackR, crackR, CRACK.x1 - CRACK.x0, 4, 1, true, CRACK.th - 0.3, 0.6).rotateZ(-Math.PI / 2).translate((CRACK.x0 + CRACK.x1) / 2, TY, TZF), crackMat(1));
  const crack2 = new THREE.Mesh(new THREE.CylinderGeometry(crackR, crackR, 1.2, 12, 1, true, CRACK.th, 1.15).rotateZ(-Math.PI / 2).translate(CRACK.x0 + 0.6, TY, TZF), crackMat(2));
  pipes.add(crack1, crack2);
  A.crack = anchor(plane, ...crackAt);
  A.fuelTube = anchor(plane, -325, TY, TZF);
  A.pipes = anchor(plane, -322, TY, TZF - PIPES.fuelR);
  // the flexible: out of the hydraulic pump, its elbow and nut, then pressed along the tube; it shakes with `rub`
  const hose = new THREE.Group();
  pipes.add(hose);
  hose.add(put(pipes, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(HOSE_IN.map((p) => V(...p)), false, "centripetal"), 40, PIPES.hydR, 14, false), hoseMat, { edges: false }));
  hose.add(put(pipes, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(HOSE_RUN.map((p) => V(...p)), false, "centripetal"), 160, PIPES.hydR, 14, false), hoseMat, { edges: false }));
  hose.add(put(pipes, new THREE.TorusGeometry(10, 2.5, 12, 16, Math.PI / 2).rotateX(Math.PI / 2).translate(...ELBOW_C), fitMat, { edges: false }));
  hose.add(put(pipes, new THREE.CylinderGeometry(3.6, 3.6, 3.2, 6).rotateZ(Math.PI / 2).translate(ELBOW_C[0] - 1.6, TY, TZH), fitMat, { threshold: 30, edgeOpacity: 0.5 }));
  A.hydHose = anchor(hose, -325, TY, TZH);
  A.elbow = anchor(hose, ELBOW_C[0] + 10 * Math.SQRT1_2, TY, ELBOW_C[2] + 10 * Math.SQRT1_2);
  // the fuel running into the chamber (veille dashes): from the HP pump to the manifold round the chamber
  const fuelIn = tube(FUEL_IN, null, { r: 1.1, period: 9, duty: 0.55, minPx: 3, body: 0x22302a });
  const mani = (() => {
    const geo = new THREE.TorusGeometry(CHAMBER.r + 4, 1.1, 8, 120).rotateY(Math.PI / 2).translate(...toPlane(CHAMBER.x - 9, 0, 0));
    const t = flowTube(null, { r: 1.1, period: 12, duty: 0.55, minPx: 3, body: 0x22302a, curve: { getLength: () => TAU * (CHAMBER.r + 4) } });
    const mesh = new THREE.Mesh(geo, t.mat);
    plane.add(mesh);
    const r = { mesh, u: t.u, ref: null, len: t.len };
    tubes.push(r);
    return r;
  })();
  // the leak: a spray at the crack, and in flight its trail aft of the nacelle
  const spray = makeSpray(48, 41, {
    dir: (r) => [0.15 + (r() - 0.5) * 0.5, -0.55, -0.8 + (r() - 0.5) * 0.4],
    reach: [8, 65],
    half: [0.6, 2.2],
    width: [0.25, 0.6],
    rate: 1.5,
    fall: 30,
    color: ALARME.clone().multiplyScalar(1.4),
  });
  spray.uniforms.uAt.value.set(crackAt[0], crackAt[1] - 0.4, crackAt[2] - 0.4);
  plane.add(spray.mesh);
  const jet = makeTrail(55, { w0: 0.3, w1: 7, sag: 0, waves: 4 });
  jet.group.position.set(crackAt[0], crackAt[1] - 0.3, crackAt[2] - 0.3);
  jet.group.quaternion.setFromUnitVectors(V(1, 0, 0), V(0.15, -0.55, -0.8).normalize());
  pipes.add(jet.group);
  const JET = [-150, -448, -ENG.z];
  A.jet = anchor(plane, ...JET);
  const drops = makeSpray(56, 31, {
    dir: (r) => [1, -0.03 - r() * 0.05, (r() - 0.5) * 0.06],
    reach: [1200, 2800],
    half: [25, 70],
    width: [2.5, 5],
    rate: 0.32,
    fall: 220,
    color: ALARME.clone().multiplyScalar(1.4),
  });
  drops.uniforms.uAt.value.set(...JET);
  plane.add(drops.mesh);
  const trail = makeTrail(2500);
  trail.group.position.set(...JET);
  plane.add(trail.group);

  /* ── the RAT: its arm swings down out of the bay, the propeller turns with a veille veil — it keeps the controls ── */
  const ratArmMat = safe(clay({ tone: 0.3 }), 0.5);
  const ratPodMat = safe(clay({ tone: 0.05 }), 0.5);
  const ratBladeMat = safe(clay({ tone: 0.75 }), 0.55);
  const ratPivot = new THREE.Group();
  ratPivot.position.set(BX + 14, -212, BZ);
  plane.add(ratPivot);
  const rat = makePart("rat");
  ratPivot.add(rat);
  put(rat, cyl(9, 26, 1, 24).rotateX(Math.PI / 2), ratArmMat, { edgeOpacity: 0.4 });
  put(rat, box(RAT.arm, 13, 10, 3).translate(RAT.arm / 2, 0, 0), ratArmMat, { edgeOpacity: 0.45 });
  const pod = new THREE.Group();
  pod.position.x = RAT.arm;
  pod.rotation.z = 100 * DEG;
  rat.add(pod);
  pod.add(put(rat, new THREE.CapsuleGeometry(12, 34, 6, 18).rotateZ(Math.PI / 2), ratPodMat, { threshold: 50, edgeOpacity: 0.3 }));
  const prop = new THREE.Group();
  prop.position.x = -30;
  pod.add(prop);
  prop.add(put(rat, lathe([[0, 0], [11, 0], [9.5, 8], [5, 15], [0, 18]], 32, { bevel: 0.5 }).rotateZ(Math.PI / 2), ratBladeMat, { edgeOpacity: 0.3 }));
  for (const k of [0, 1]) {
    const b = new THREE.Group();
    b.rotation.x = k * Math.PI;
    prop.add(b);
    const blade = put(rat, box(3, RAT.prop - 9, 14, 1.2).translate(-3, (RAT.prop - 9) / 2 + 9, 0), ratBladeMat, { edgeOpacity: 0.45 });
    blade.rotation.y = 22 * DEG;
    b.add(blade);
  }
  const veilU = { uAmt: { value: 0 }, uCol: { value: VEILLE.clone() } };
  const veil = new THREE.Mesh(
    new THREE.CircleGeometry(RAT.prop + 2, 64).rotateY(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: veilU,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uAmt; uniform vec3 uCol; varying vec2 vUv;
        void main() {
          if (uAmt < 0.003) discard;
          float r = length(vUv * 2.0 - 1.0);
          if (r > 1.0) discard;
          float a = (0.1 + 0.55 * smoothstep(0.45, 0.96, r)) * (1.0 - smoothstep(0.96, 1.0, r)) * smoothstep(0.14, 0.22, r);
          gl_FragColor = vec4(uCol * a * uAmt, 1.0);
        }`,
    }),
  );
  veil.position.x = -32;
  veil.renderOrder = 6;
  pod.add(veil);
  A.rat = anchor(pod, -10, 0, 0);
  // the belly's light: every light of the stage comes from above, the belly was black. A warm bounce from below and in front, aimed UP
  // at the bay (it lights neither the sea nor a floor), that rises as the door opens and takes a little of the veil's green: the door,
  // the arm and the skin round the bay read. Nothing at `rat` 0.
  const BELLY_WARM = AMBRE.clone().lerp(PAPIER, 0.5);
  const bellyLight = new THREE.SpotLight(BELLY_WARM.clone(), 0, 1400, 42 * DEG, 0.9, 0);
  bellyLight.castShadow = false;
  bellyLight.position.set(BX - 330, -720, BZ + 260);
  bellyLight.target.position.set(BX + 60, -285, BZ);
  plane.add(bellyLight, bellyLight.target);

  /* ── the landing gear: two four-wheel bogies under the wing roots, the nose gear; the tyres red when they give ── */
  const legMat = clay({ tone: 0.4 });
  const hubMat = clay({ tone: 0.6 });
  const tireMat = alarm({ tone: -0.85, rough: 0.85, noOk: true, peak: 0.95 });
  const GROUND0 = -(FUSE.r + GEAR.h);
  const gears = [];
  const mainWheels = [];
  const wheel = (part, parent, r, w, x, z, list) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    parent.add(g);
    const tireGeo = lathe([[r * 0.66, -w / 2], [r * 0.9, -w / 2], [r, -w * 0.3], [r, w * 0.3], [r * 0.9, w / 2], [r * 0.66, w / 2]], 64, { bevel: 2 }).rotateX(Math.PI / 2);
    g.add(put(part, tireGeo, tireMat, { edgeOpacity: 0.3 }));
    g.add(put(part, cyl(r * 0.66, w * 0.84, 1.2, 40).rotateX(Math.PI / 2), hubMat, { edgeOpacity: 0.4 }));
    if (list) list.push({ g, r });
  };
  const smoke = [];
  for (const s of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(GEAR.main[0], -175, s * GEAR.main[1]);
    plane.add(pivot);
    const leg = makePart("gear");
    pivot.add(leg);
    const axle = GROUND0 + 64 + 175;
    put(leg, cyl(14, 120, 2, 32).translate(0, -60, 0), legMat, { edgeOpacity: 0.4 });
    put(leg, cyl(10.5, -axle - 60, 1.5, 32).translate(0, axle / 2 - 30, 0), hubMat, { edgeOpacity: 0.4 });
    put(leg, box(196, 15, 15, 3).translate(0, axle, 0), legMat, { edgeOpacity: 0.4 });
    const bogie = new THREE.Group();
    bogie.position.y = axle;
    leg.add(bogie);
    for (const dx of [-72, 72]) for (const dz of [-46, 46]) wheel(leg, bogie, 64, 38, dx, dz, mainWheels);
    gears.push({ pivot, s, main: true });
    if (s > 0) A.gearL = anchor(bogie, 0, 0, 0);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xb3aaa1, transparent: true, depthWrite: false, opacity: 0, fog: false }));
      sp.visible = false;
      sp.renderOrder = 6;
      plane.add(sp);
      smoke.push({ sp, s, i });
    }
  }
  {
    const pivot = new THREE.Group();
    pivot.position.set(GEAR.nose, -215, 0);
    plane.add(pivot);
    const leg = makePart("noseGear");
    pivot.add(leg);
    const axle = GROUND0 + 52 + 215;
    put(leg, cyl(9, -axle, 1.5, 32).translate(0, axle / 2, 0), hubMat, { edgeOpacity: 0.4 });
    put(leg, box(14, 14, 70, 3).translate(0, axle, 0), legMat, { edgeOpacity: 0.4 });
    const bogie = new THREE.Group();
    bogie.position.y = axle;
    leg.add(bogie);
    for (const dz of [-24, 24]) wheel(leg, bogie, 52, 30, 0, dz, null);
    gears.push({ pivot, s: 0, main: false });
  }

  A.nose = anchor(plane, FUSE.nose + 6, -46, 0);
  A.tail = anchor(plane, finLE(FIN.y + FIN.h) + FIN.tip / 2, FIN.y + FIN.h, 0);

  /* ───────────────────────────────────────────────────────── update */
  const glowC = new THREE.Color();
  const CRACKS = [crack1, crack2];
  const LINES_T = [feedL, crossL, crossR, feedR];
  const CORE_T = [fuelIn, mani];
  const FLOWS = new Float32Array(4);
  // a line's body follows its alarm material's FAULT only (dark → red; healed → green), never `ok`: the green is the fuel (the dashes)
  const DARK_BODY = new THREE.Color(0x2b2725);
  const RED_LINE = ALARME.clone().multiplyScalar(0.85);
  const GREEN_LINE = VEILLE.clone().multiplyScalar(0.55);
  const bodyFrom = (u, mat) => {
    const { k = 0, heal: h = 0 } = mat.userData;
    if (h > 0.5) u.value.copy(DARK_BODY).lerp(GREEN_LINE, 2 * h - 1);
    else u.value.copy(DARK_BODY).lerp(RED_LINE, k * (1 - 2 * h));
  };

  function update(S, time = 0, px = 2000) {
    plane.rotation.z = -(S.pitch ?? 0) * DEG; // + nose up
    plane.rotation.x = (S.bank ?? 0) * DEG; //   + the LEFT wing down
    const c = Math.round(S.culprit ?? 0);
    const k = clamp01(S.fault ?? 0);
    const dep = clamp01(S.depuis ?? 0);
    const engL = clamp01(S.engL ?? 0), engR = clamp01(S.engR ?? 0);
    const leak = clamp01(S.leak ?? 0);

    /* the engines: the fan's blur and its windmill, the hot ring */
    for (const e of engines) {
      const life = e.s > 0 ? engL : engR;
      e.fan.uSpin.value = smooth(0.06, 0.85, life);
      e.fan.uPhase.value = time * 0.12 * e.rate + 2.2 * (1 - life * life);
      const hot = smooth(0.04, 0.85, life);
      e.ring.uK.value = 1.7 * hot;
      e.halo.visible = hot > 0.01;
      e.halo.material.opacity = 0.3 * hot;
    }

    /* the right nacelle: the cowl swings up and fades; the chamber burns while the engine runs */
    const cw = clamp01(S.cowl ?? 0);
    const ang = 98 * DEG * smooth(0, 0.65, cw);
    cowl.hin.rotation.x = -ang;
    cowl.hout.rotation.x = ang;
    setPartOpacity(cowl.part, 1 - smooth(0.4, 0.95, cw));
    const open = cw > 0.01;
    inner.visible = open;
    pipes.visible = open;
    const burn = smooth(0.04, 0.8, engR);
    chamberMat.emissiveIntensity = 1.2 * burn;
    bandGlow.color.copy(AMBRE).multiplyScalar(0.55 * burn);
    bandMesh.visible = burn > 0.01;
    // the rub, the wear, the crack
    const rub = clamp01(S.rub ?? 0);
    hose.position.z = -0.32 * rub * (0.5 + 0.5 * Math.sin(time * TAU * 9.3 + 0.8 * Math.sin(time * TAU * 2.1)));
    hose.position.y = 0.12 * rub * Math.sin(time * TAU * 13.7);
    const cr = clamp01(S.crack ?? 0);
    wear.visible = cr > 0.02;
    wearMat.opacity = 0.85 * smooth(0.03, 0.4, cr);
    const pk = c === CULPRIT.pipes ? k : 0;
    setAlarm(tubeMat, pk);
    setAlarm(hoseMat, pk);
    setAlarm(fitMat, pk);
    glowC.copy(ALARME).lerp(PAPIER, 0.3).multiplyScalar(2.2);
    for (let i = 0; i < 2; i++) {
      const m = CRACKS[i];
      const g = i === 0 ? smooth(0.45, 0.8, cr) : smooth(0.78, 1, cr);
      m.visible = g > 0.001;
      m.material.uniforms.uGrow.value = g;
      m.material.uniforms.uOpen.value = clamp01(smooth(0.6, 1, cr) + 0.5 * leak);
      m.material.uniforms.uColor.value.copy(CRACK_DARK).lerp(glowC, Math.max(pk, 0.6 * smooth(0.02, 0.3, leak)));
    }
    // the leak: the spray at the crack (with the cowl open), the trail in flight
    spray.mesh.visible = open && leak > 0.003;
    spray.uniforms.uAmount.value = 0.4 + 0.6 * leak;
    spray.uniforms.uDensity.value = 0.15 + 0.85 * leak;
    spray.uniforms.uRate.value = 0.7 + 1.4 * leak;
    spray.uniforms.uTime.value = time;
    spray.uniforms.uScale.value = px;
    const tr = smooth(0.01, 0.35, leak);
    drops.mesh.visible = tr > 0.003;
    drops.uniforms.uAmount.value = tr;
    drops.uniforms.uDensity.value = 0.12 + 0.88 * leak;
    drops.uniforms.uReach.value = 0.3 + 0.7 * leak;
    drops.uniforms.uTime.value = time;
    drops.uniforms.uScale.value = px;
    jet.group.visible = open && leak > 0.03;
    jet.u.uAmt.value = 0.9 * smooth(0.03, 0.5, leak);
    jet.u.uTime.value = time;
    trail.group.visible = leak > 0.05;
    trail.u.uAmt.value = 0.95 * smooth(0.05, 1, leak);
    trail.u.uTime.value = time;

    /* the tanks: the panels lift (top up, bottom down) and fade; the fuel's height; red when the empty tanks are the incident */
    const wc = clamp01(S.wingcut ?? 0);
    const lift = 70 * smooth(0, 0.45, wc);
    panTop.position.y = lift;
    panBot.position.y = -lift;
    const po = 1 - smooth(0.22, 0.55, wc);
    setPartOpacity(panTop, po);
    setPartOpacity(panBot, po);
    tanks.visible = wc > 0.005;
    for (let i = 0; i < 2; i++) {
      const t = (i === 0 ? S.fuelL : S.fuelR) ?? 0;
      fuels[i].fill.value = clamp01(t / TANKS.cap);
      fuels[i].lim.value = lerp(TANKS.from, TANKS.to, fuels[i].fill.value);
      fuels[i].mesh.visible = wc > 0.005 && t > 0.02;
    }
    setAlarm(tankMat, c === CULPRIT.tanks ? k : 0);

    /* the centre box: the crown lifts and fades; the valve's handle along the line (open) or across (shut) */
    const bc = clamp01(S.bodycut ?? 0);
    lid.position.y = 150 * smooth(0, 0.5, bc);
    setPartOpacity(lid, 1 - smooth(0.25, 0.6, bc));
    const inside = bc > 0.005 || wc > 0.005;
    centre.visible = inside;
    handle.rotation.y = (1 - clamp01(S.xfeed ?? 0)) * (Math.PI / 2);
    const xk = c === CULPRIT.xfeed ? k : 0;
    setAlarm(xMat, xk);
    heal(xMat, c === CULPRIT.xfeed ? dep : 0);
    setAlarm(feedMat, 0);

    /* the flows, from the state alone: who has fuel, who draws it, which way the valve stands */
    const hasL = smooth(0.03, 0.3, S.fuelL ?? 0), hasR = smooth(0.03, 0.3, S.fuelR ?? 0);
    const drawL = smooth(0.02, 0.2, engL);
    const drawR = Math.max(smooth(0.02, 0.2, engR), smooth(0.02, 0.2, leak));
    const thru = smooth(0.55, 0.95, S.xfeed ?? 0);
    const pumps = smooth(0.2, 0.8, S.pumpsR ?? 0);
    const fX = hasL * thru * drawR;
    FLOWS[0] = hasL * drawL;
    FLOWS[1] = FLOWS[2] = fX;
    FLOWS[3] = Math.max(hasR * pumps * drawR, fX);
    for (let i = 0; i < 4; i++) {
      LINES_T[i].mesh.visible = inside;
      LINES_T[i].u.uFlow.value = FLOWS[i];
    }
    for (let i = 0; i < 2; i++) {
      CORE_T[i].mesh.visible = open;
      CORE_T[i].u.uFlow.value = burn * smooth(0.2, 0.6, cw);
    }
    for (const t of tubes) {
      if (!t.mesh.visible) continue;
      t.u.uOffset.value = time * (t.ref || t === feedL || t === crossL ? LINES.dash : LINES.dash * 0.12);
      t.u.uScale.value = px;
      if (t.ref) bodyFrom(t.u.uBody, t.ref);
    }

    /* the RAT: the door opens, the arm swings down, the propeller turns */
    const r = clamp01(S.rat ?? 0);
    rat.visible = r > 0.005;
    doorPivot.rotation.x = -105 * DEG * smooth(0, 0.35, r);
    ratPivot.rotation.z = -100 * DEG * smooth(0.2, 1, r);
    prop.rotation.x = time * TAU * 4.2;
    veilU.uAmt.value = 0.85 * smooth(0.75, 1, r);
    veil.visible = r > 0.75;
    bellyLight.intensity = 1.8 * smooth(0, 0.15, r);
    bellyLight.color.copy(BELLY_WARM).lerp(VEILLE, 0.22 * smooth(0.75, 1, r));

    /* the gear, the tyres */
    const g = clamp01(S.gear ?? 0);
    for (const G of gears) {
      G.pivot.visible = g > 0.01;
      if (G.main) G.pivot.rotation.x = G.s * (1 - g) * 86 * DEG;
      else G.pivot.rotation.z = -(1 - g) * 92 * DEG;
    }
    const ty = clamp01(S.tires ?? 0);
    setAlarm(tireMat, 0.85 * ty);
    const squash = 1 - 0.12 * ty;
    for (const w of mainWheels) {
      w.g.scale.y = squash;
      w.g.position.y = -w.r * (1 - squash);
    }
    for (const m of smoke) {
      const ph = (time * 0.62 + m.i / 6 + (m.s > 0 ? 0 : 0.09)) % 1;
      const on = ty > 0.01 && g > 0.5;
      m.sp.visible = on;
      if (!on) continue;
      m.sp.position.set(GEAR.main[0] + 110 + ph * 420, GROUND0 + 22 + ph * 110, m.s * (GEAR.main[1] + (m.i % 2 ? 30 : -30) * ph));
      m.sp.scale.setScalar(50 + 260 * ph);
      m.sp.material.opacity = 0.62 * ty * Math.pow(Math.sin(Math.PI * ph), 1.2);
    }

    /* the cabin, the lookout */
    const cab = clamp01(S.cabin ?? 0);
    winMat.uniforms.uAmount.value = cab;
    lookMat.uniforms.uCabin.value = cab;
    lookMat.uniforms.uLook.value = clamp01(S.look ?? 0);
  }
  update({ engL: 1, engR: 1, cabin: 1 }, 0, 2000);
  return { group, A, update };
}
