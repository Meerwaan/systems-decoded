// DOSSIER 068 — THE SYSTEM, solid: the Phénix's left wing pod (≈ Cobham/Eaton 905E), its 27 m hose, the drogue and its
// coupling. docs/068-decors.md « src/model.js ».
//
//   buildSystem() → { root, A, parts, update(P, time, px) }
//   root    added by world.js to the SKY set, in WORLD coordinates (plan.js: the hero pod at POD.at, the drogue's coupling
//           at the origin when at rest). Never moved by world.js.
//   A       anchors (Object3D, they follow what they mark): pod, rat, reel, brake, pump, exit, hoseMid, basket, coupling, twin
//   parts   { pod, cowl, rat, pump, reel, brake, hose, basket, coupling, valve, twin, air, para }, each with ITS materials
//   update  P = { trail, reel, brake, cowl, turb, flown, dodge, slack, whip, ring, alarm, valve, flow, contact, air, para,
//           litPod, litReel, litHose, litBasket, tip, mood } — plain numbers (tip: a THREE.Vector3, the probe tip in the
//           world), sixteen times a frame: nothing allocated.
//
// THE POD is painted like the Phénix (light grey, matt): a smooth spindle — the ram-air turbine's spinner and its four
// dark blades on the nose (turned by `flown`: the shutter smears them, frozen when the sky is frozen), the cowled bay,
// the tail whose open tunnel holds the hose (and the drogue, stowed). Its cowl is two side panels hinged along the top
// (either side of the pylon) that swing up and out on `cowl`. Inside, solid and metallic: the pump behind the turbine,
// the drum across the pod (spoked flanges — the wraps of hose show between the spokes; the spokes say it turns), its
// brake (a caliper on the left flange: clamped at `brake` 1, it lifts off and its pads part at 0).
// THE HOSE is one tube re-laid every call on a curve from the tunnel's bottom to the coupling: straight in the tunnel,
// then a drooping curve (steep at the pod, flat at the drogue — the drag pulls it back, the weight pulls it down). Its
// shader draws the fine bands (every 55 cm, gone before they are thinner than a pixel), the fuel (`flow`: wide veille
// dashes running DOWN to the coupling, ≤ 1/7 of their period a frame) and the whip (`whip`: a signal wave climbing
// from the drogue to the pod, with the S it throws in the hose).
// THE DROGUE (the heart, the lightest thing): its frame's origin is where the probe tip locks (the world's origin at
// rest); +x looks back. The coupling's body (fitting, latches, the throat and its poppet valve that recedes on `valve`),
// the hub collar, twenty-four ribs flaring back and the fabric crown between their ends, scalloped like a shuttlecock.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, setGlow, cyl, box, lathe, plate, fatLine, mergeGeometries } from "@kit/build3d.js";
import { POD, DROGUE, APPROACH, PHENIX } from "./plan.js";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const VEI = new THREE.Color(BRAND.veille);
const SIG = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);

// three greys and the hero
const G = {
  paint: 0xb6bbbf, //  the pod, like the Phénix: light grey, matt
  spin: 0x7f878e, //   the spinner
  blade: 0xa7aeb3, //  the turbine's blades (light: the sky behind the nose is dark)
  bay: 0x6b737a, //    inside the bay: frames, bulkheads (mid-dark, never a hole)
  cast: 0x4e565d, //   the pump's casting
  steel: 0x858d94, //  pipes, brackets, the hub collar
  mach: 0xb9bfc4, //   machined: the drum's flanges, the coupling's latches
  drum: 0x9aa2a8, //   the drum's core
  rubber: 0x5a6168, // the hose: dark rubber, lifted a little (0x3c4248 vanished on the clouds: retouche 07/12)
  coupling: 0xc4c9cd, // the coupling's body
  rib: 0x7f878e, //    the ribs (darker than the crown: they draw the corolla on the light)
  crown: 0xe2e0d9, //  the fabric crown: the lightest thing of the film's system
  poppet: 0xd6dadd,
  caliper: 0x8e969c,
  pad: 0x3a4045,
};
const metal = (c, o = {}) => solid(c, { rough: 0.48, metal: 0.25, ...o });
const paint = (c, o = {}) => {
  const m = solid(c, { rough: 0.62, metal: 0.06, ...o });
  m.userData.finish = false; // a painted skin: no machining rings
  return m;
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const settle = (u) => ease(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
/** A y-axis geometry turned onto +x (the lathe's (r sinφ, y, r cosφ) becomes (y, −r sinφ, r cosφ)). */
const alongX = (geo) => geo.rotateZ(-Math.PI / 2);
const latheX = (profile, seg = 64, o = {}) => alongX(lathe(profile, seg, o));
/** A band of the pod's skin around x, from x0 to x1, between the angles phi0 and phi0 + len (φ 0: left +z, π/2: down). */
const band = (r, x0, x1, phi0, len, seg) => alongX(new THREE.LatheGeometry([new THREE.Vector2(r, x0), new THREE.Vector2(r, x1)], seg, phi0, len));
const tube = (pts, r, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 10, false);

/* ── the pod's numbers (pod frame: x along the pod, nose −x; relative to POD.at) ≈ ── */
const R = POD.r; //            42: the skin
const NOSE = -182; //          where the spinner meets the nose cowl
const BAY = [-120, 95]; //     the cowled bay (the panels), its two bulkheads
const LIP = 182; //            the tail's lip, the tunnel's mouth
const TUN = { r: 36.5, bottom: 95.5 }; // the tunnel: the hose comes out of its bottom; the drogue stows in it
const STOW = 136; //           x of the drogue's origin when stowed (its crown sticks out of the tail ≈ 30 cm)
const TOP = 0.32; //           half-angle of the fixed top strip (the pylon sits on it)
const KEEL = 1.08; //          half-angle of the fixed keel (the bay is a trough: the panels are the upper sides)
const OPEN = 112 * DEG; //     how far the panels swing up and out
const RAT_RAD_PER_M = 1.86; // the turbine's turn per metre flown (≈ 1.4 turn a frame at true speed: a smooth blur)
const DRUM = { core: 11, flange: 33, half: 20, layer: 9 }; // the drum (across, axis z): wraps of Ø 9 cm, four a layer
const BRAKE_AT = 140 * DEG; // the caliper's place on the left flange (front, up): seen from the front-left
const HOSE_N = 120; //         rings along the hose
const HOSE_S = 12; //          sides
const HOSE_R = 4.5;
const HOSE_MIN_PX = 5; //       the hose's least radius on screen (px of the 1920 frame): never a hair in a wide shot

export function buildSystem() {
  const root = new THREE.Group();
  root.name = "system";
  const A = {};
  const mark = (parent, name, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    A[name] = o;
    return o;
  };

  /* ═════════════════════════════ the hero pod ═════════════════════════════ */
  const podG = new THREE.Group();
  podG.position.set(...POD.at);
  root.add(podG);

  /* the skin: nose cowl, top and keel strips, the tail and its tunnel */
  const pod = makePart("pod");
  podG.add(pod);
  const mPaint = paint(G.paint, { double: true });
  const noseProfile = [[15, NOSE], [24, -178], [32.5, -169], [38.6, -154], [41.5, -136], [R, BAY[0]]];
  const tailProfile = [[R, BAY[1]], [R, 150], [41.3, 163], [39.6, 176], [38.6, LIP], [37.2, LIP], [TUN.r, 176], [TUN.r, TUN.bottom], [0, TUN.bottom]];
  const noseGeo = latheX(noseProfile, 64);
  const tailGeo = latheX(tailProfile, 64, { bevel: 0.5, round: 2 });
  addMesh(pod, noseGeo, mPaint, { edgeOpacity: 0.55 });
  addMesh(pod, tailGeo, mPaint, { edgeOpacity: 0.55 });
  addMesh(pod, band(R, BAY[0], BAY[1], 1.5 * Math.PI - TOP, 2 * TOP, 8), mPaint, { edgeOpacity: 0.6 });
  addMesh(pod, band(R, BAY[0], BAY[1], 0.5 * Math.PI - KEEL, 2 * KEEL, 32), mPaint, { edgeOpacity: 0.6 });
  // the bay (shown only when the cowl opens): two bulkheads, two longerons
  const bay = new THREE.Group();
  pod.add(bay);
  const mBay = metal(G.bay, { rough: 0.7, metal: 0.18 });
  for (const [x, s] of [[BAY[0] + 0.7, 1], [BAY[1] - 0.7, -1]]) {
    const m = addMesh(pod, alongX(cyl(40.6, 1.4, 0.3, 48)), mBay, { pos: [x, 0, 0], edgeOpacity: 0.4 });
    bay.add(m);
    void s;
  }
  // the bay's right wall (a frame the right bearing and the pipes hang on): through the open left side, no sky shows
  bay.add(addMesh(pod, band(R - 2.2, BAY[0] + 1.4, BAY[1] - 1.4, 0.5 * Math.PI + KEEL - 0.05, Math.PI - TOP - KEEL + 0.1, 24), mBay, { edgeOpacity: 0.35 }));
  for (const z of [-16, 16]) bay.add(addMesh(pod, box(BAY[1] - BAY[0] - 2, 3, 4.5, 0.6), mBay, { pos: [(BAY[0] + BAY[1]) / 2, -34.5, z], edgeOpacity: 0.4 }));
  mark(podG, "pod", 0, 0, 0);

  /* the cowl: two side panels, each hinged along the top strip's edge, swinging up and out */
  const cowl = makePart("cowl");
  podG.add(cowl);
  const mCowl = paint(G.paint, { double: true });
  const panelLen = Math.PI - TOP - KEEL;
  const hinge = [R * Math.cos(TOP), R * Math.sin(TOP)]; // y, |z| of each hinge
  const pivL = new THREE.Group();
  const pivR = new THREE.Group();
  pivL.position.set(0, hinge[0], hinge[1]);
  pivR.position.set(0, hinge[0], -hinge[1]);
  cowl.add(pivL, pivR);
  const panelL = addMesh(cowl, band(R + 0.3, BAY[0], BAY[1], -0.5 * Math.PI + TOP, panelLen, 28), mCowl, { edgeOpacity: 0.7 });
  const panelR = addMesh(cowl, band(R + 0.3, BAY[0], BAY[1], 0.5 * Math.PI + KEEL, panelLen, 28), mCowl, { edgeOpacity: 0.7 });
  panelL.position.set(0, -hinge[0], -hinge[1]);
  panelR.position.set(0, -hinge[0], hinge[1]);
  pivL.add(panelL);
  pivR.add(panelR);
  // a row of latches along each panel's lower edge (small, darker: they say « it opens here »)
  const mLatch = metal(G.steel);
  for (const [piv, phi, panel] of [[pivL, 0.5 * Math.PI - KEEL - 0.05, panelL], [pivR, 0.5 * Math.PI + KEEL + 0.05, panelR]]) {
    for (const x of [-80, -10, 60]) {
      const y = -(R + 0.6) * Math.sin(phi);
      const z = (R + 0.6) * Math.cos(phi);
      const l = addMesh(cowl, box(9, 1.2, 2.4, 0.4), mLatch, { pos: [x, y + panel.position.y, z + panel.position.z], edges: false });
      l.rotation.x = -phi + Math.PI / 2;
      piv.add(l);
    }
  }

  /* the ram-air turbine on the nose: the spinner and four blades (they turn with `flown`) */
  const rat = makePart("rat");
  podG.add(rat);
  const ratRotor = new THREE.Group();
  rat.add(ratRotor);
  const mSpin = metal(G.spin, { rough: 0.45, metal: 0.25 });
  const mBlade = metal(G.blade, { rough: 0.5, metal: 0.2 });
  const spinnerGeo = latheX([[0, -212], [4.5, -209.5], [9.2, -203.5], [12.8, -195], [14.6, -188], [15, NOSE]], 48, { crease: 30 });
  const ratBlades = mergeGeometries([0, 1, 2, 3].map((k) => box(7.5, POD.rat.r - 9, 1.5, 0.6).rotateY(28 * DEG).translate(-193, 9 + (POD.rat.r - 9) / 2, 0).rotateX(k * Math.PI / 2)));
  ratRotor.add(addMesh(rat, spinnerGeo, mSpin, { edgeOpacity: 0.35 }));
  const bladesMesh = addMesh(rat, ratBlades, mBlade, { edges: false });
  ratRotor.add(bladesMesh);
  mark(podG, "rat", -188, 0, 0);

  /* the pump, behind the turbine (pod frame) */
  const pump = makePart("pump");
  podG.add(pump);
  pump.position.set(...POD.pump.at);
  const mCast = metal(G.cast, { rough: 0.6, metal: 0.25 });
  const mPipe = metal(G.steel, { rough: 0.4, metal: 0.45 });
  addMesh(pump, latheX([[0, -24], [11, -24], [13, -21], [15, -15], [POD.pump.r, -8], [POD.pump.r, 18], [13, 23], [0, 23]], 48, { bevel: 0.6, round: 2 }), mCast, { edgeOpacity: 0.5 });
  addMesh(pump, alongX(cyl(18.5, 2.2, 0.4, 48)), mPipe, { pos: [-14, 0, 0], edgeOpacity: 0.5 });
  addMesh(pump, alongX(cyl(18.5, 2.2, 0.4, 48)), mPipe, { pos: [12, 0, 0], edgeOpacity: 0.5 });
  const bolts = mergeGeometries([...Array(10)].map((_, k) => alongX(cyl(1.1, 1.6, 0.2, 10)).translate(0, 16.8 * Math.cos((k * TAU) / 10), 16.8 * Math.sin((k * TAU) / 10))));
  addMesh(pump, bolts.clone().translate(-12.6, 0, 0), mPipe, { edges: false });
  addMesh(pump, bolts.clone().translate(13.4, 0, 0), mPipe, { edges: false });
  // feed in from the pylon (top), and out to the drum's rotary joint (right hub, −z)
  const px0 = POD.pump.at;
  const rel = (x, y, z) => [x - px0[0], y - px0[1], z - px0[2]];
  addMesh(pump, tube([rel(-112, 41, 0), rel(-112, 30, 0), rel(-112, 14, 0)], 3.6, 8), mPipe, { edges: false });
  addMesh(pump, tube([rel(-96, 9, -6), rel(-70, 16, -18), rel(-20, 15, -27), rel(20, 6, -29), rel(37, 0, -29)], 3.2, 48), mPipe, { edges: false });
  mark(podG, "pump", ...POD.pump.at);

  /* the reel: the drum across the pod (axis z), spoked flanges, the wraps of hose; fixed: axle, bearings, rotary joint */
  const reel = makePart("reel");
  podG.add(reel);
  reel.position.set(...POD.reel.at);
  const drum = new THREE.Group();
  reel.add(drum);
  const mFlange = metal(G.mach, { rough: 0.42, metal: 0.25 });
  const mCore = metal(G.drum, { rough: 0.5, metal: 0.2 });
  const mWrap = solid(G.rubber, { rough: 0.5, metal: 0 });
  mWrap.userData.finish = false;
  const flange = (() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, DRUM.flange, 0, TAU, false);
    const spoke = 0.17;
    for (let k = 0; k < 5; k++) {
      const a0 = (k * TAU) / 5 + spoke;
      const a1 = ((k + 1) * TAU) / 5 - spoke;
      const h = new THREE.Path();
      h.absarc(0, 0, DRUM.flange - 4.5, a0, a1, false);
      h.absarc(0, 0, DRUM.core - 1.5, a1, a0, true);
      h.closePath();
      s.holes.push(h);
    }
    return plate(s, 2.4, { bevel: 0.45, curveSegments: 32 });
  })();
  addMesh(reel, flange, mFlange, { pos: [0, 0, DRUM.half], edgeOpacity: 0.55 });
  addMesh(reel, flange.clone(), mFlange, { pos: [0, 0, -DRUM.half - 2.4], edgeOpacity: 0.55 });
  addMesh(reel, cyl(DRUM.core, DRUM.half * 2, 0.4, 48).rotateX(Math.PI / 2), mCore, { edgeOpacity: 0.5 });
  addMesh(reel, cyl(5.5, 2 * DRUM.half + 9, 0.5, 32).rotateX(Math.PI / 2), mFlange, { edgeOpacity: 0.5 });
  for (const m of [...reel.children]) if (m.isMesh) drum.add(m);
  // the wraps: the inner layer always there; the outer layer shrinks into it as the hose pays out (`trail`)
  const wrapIn = [];
  const wrapOut = [];
  const wrapZ = [-15, -5, 5, 15];
  const rIn = DRUM.core + HOSE_R;
  const rOut = rIn + DRUM.layer;
  for (const z of wrapZ) {
    const a = addMesh(reel, new THREE.TorusGeometry(rIn, HOSE_R - 0.15, 12, 56), mWrap, { pos: [0, 0, z], edges: false });
    const b = addMesh(reel, new THREE.TorusGeometry(rOut, HOSE_R - 0.15, 12, 64), mWrap, { pos: [0, 0, z], edges: false });
    a.rotation.z = 0.3;
    b.rotation.z = 0.3;
    drum.add(a, b);
    wrapIn.push(a);
    wrapOut.push(b);
  }
  // fixed: bearing supports down to the keel, the rotary joint on the right hub, the hose from the drum to the tunnel
  addMesh(reel, box(9, 30, 3, 0.5), mBay, { pos: [0, -15, -27], edgeOpacity: 0.4 });
  for (const z of [-27, 27]) addMesh(reel, cyl(6, 5, 0.6, 24).rotateX(Math.PI / 2), mPipe, { pos: [0, 0, z], edgeOpacity: 0.45 });
  for (const s of [-1, 1]) { // the left side: two slim struts from the bearing down to the keel, clear of the hub
    const m = addMesh(reel, box(2.6, 36, 2.2, 0.4), mPipe, { pos: [s * 9.5, -15.5, 27], edgeOpacity: 0.4 });
    m.rotation.z = s * 0.6;
  }
  addMesh(reel, cyl(5, 7, 0.6, 24).rotateX(Math.PI / 2), mPipe, { pos: [0, 0, -31.5], edgeOpacity: 0.45 });
  const mHoseIn = solid(G.rubber, { rough: 0.5 });
  mHoseIn.userData.finish = false;
  const rx = POD.reel.at[0];
  addMesh(reel, tube([[44 - rx, -rIn, -4], [62 - rx, -13, -2], [80 - rx, -5, 0], [TUN.bottom + 1 - rx, 0, 0]], HOSE_R, 24), mHoseIn, { edges: false });
  mark(podG, "reel", ...POD.reel.at);

  /* the brake: a caliper on the left flange's rim; clamped (1) it hugs the flange, released it lifts and its pads part */
  const brake = makePart("brake");
  podG.add(brake);
  brake.position.set(...POD.reel.at);
  const cal = new THREE.Group(); // radial frame: local +x out along the radius, +y along the rim
  cal.rotation.z = BRAKE_AT;
  brake.add(cal);
  const calMove = new THREE.Group();
  cal.add(calMove);
  const mCal = metal(G.caliper, { rough: 0.45, metal: 0.35 });
  const mPad = solid(G.pad, { rough: 0.7 });
  const zf = DRUM.half + 1.2; // the left flange's mid-plane
  calMove.add(addMesh(brake, box(3.6, 15, 12, 0.7), mCal, { pos: [DRUM.flange + 2.0, 0, zf], edgeOpacity: 0.6 }));
  for (const s of [-1, 1]) calMove.add(addMesh(brake, box(6, 13, 2.2, 0.5), mCal, { pos: [DRUM.flange - 1.2, 0, zf + s * 4.9], edgeOpacity: 0.6 }));
  calMove.add(addMesh(brake, cyl(3, 4.5, 0.5, 24).rotateX(Math.PI / 2), mCal, { pos: [DRUM.flange - 1.2, 0, zf + 8.1], edgeOpacity: 0.55 }));
  const pads = [-1, 1].map((s) => {
    const p = addMesh(brake, box(5, 11, 1.4, 0.3), mPad, { pos: [DRUM.flange - 2.0, 0, zf + s * 2.0], edges: false });
    calMove.add(p);
    return p;
  });
  // the arm that holds it, down to the left bearing (nothing floats)
  {
    const a = new THREE.Vector3(DRUM.flange + 3.2, 0, zf + 3);
    const b = new THREE.Vector3(6, 0, 27);
    const d = b.clone().sub(a);
    const g = cyl(1.4, d.length(), 0.3, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...a.clone().addScaledVector(d, 0.5).toArray());
    cal.add(addMesh(brake, g, mCal, { edges: false }));
  }
  mark(podG, "brake", POD.reel.at[0] + DRUM.flange * Math.cos(BRAKE_AT), POD.reel.at[1] + DRUM.flange * Math.sin(BRAKE_AT), zf);

  /* ═════════════════════════════ the drogue (its frame: origin where the probe locks, +x back) ═════════════════════════════ */
  const drogue = new THREE.Group();
  root.add(drogue);
  const crownG = new THREE.Group(); // ribs and crown (they swell a little in the air)
  drogue.add(crownG);

  const coupling = makePart("coupling");
  drogue.add(coupling);
  const mCoup = metal(G.coupling, { rough: 0.32, metal: 0.45 });
  const mThroat = solid(0x30363b, { rough: 0.55, metal: 0.2 });
  addMesh(coupling, latheX([[0, -40], [5.6, -40], [6.1, -38], [6.1, -33], [8.6, -32], [9.6, -29], [10, -10], [11.6, -7], [11.6, 6], [10.4, 8], [7.4, 8]], 64, { bevel: 0.45, round: 2 }), mCoup, { edgeOpacity: 0.6 });
  addMesh(coupling, latheX([[7.4, 8], [6.6, 6], [6.6, -9], [0, -9]], 48, { crease: 30 }), mThroat, { edges: false });
  const mLat = metal(G.mach, { rough: 0.4, metal: 0.4 });
  for (const k of [0, 1, 2]) {
    const a = (k * TAU) / 3 + 0.5;
    const m = addMesh(coupling, box(9, 2.4, 4, 0.5), mLat, { pos: [-2, 11.4 * Math.cos(a), 11.4 * Math.sin(a)], edgeOpacity: 0.5 });
    m.rotation.x = a;
  }
  const mCollar = metal(G.steel, { rough: 0.4, metal: 0.4 });
  addMesh(coupling, latheX([[11.7, -6], [13.6, -4.5], [14.8, 7], [14.2, 10.5], [11.7, 10.5]], 64, { bevel: 0.4, round: 2 }), mCollar, { edgeOpacity: 0.5 });
  mark(drogue, "coupling", 0, 0, 0);

  const valve = makePart("valve");
  drogue.add(valve);
  const poppet = new THREE.Group();
  valve.add(poppet);
  const mPop = metal(G.poppet, { rough: 0.3, metal: 0.4 });
  poppet.add(addMesh(valve, latheX([[0, -7], [5.6, -7], [6.1, -5], [5.6, -2.4], [3.2, -1.4], [0, -1.1]], 48, { bevel: 0.3, round: 2 }), mPop, { edgeOpacity: 0.45 }));
  const mRing = glow(BRAND.veille, 1.3, { opacity: 0 });
  const ringMesh = addMesh(valve, alongX(new THREE.TorusGeometry(13.2, 0.7, 10, 64).rotateX(Math.PI / 2)), mRing, { pos: [11.2, 0, 0], edges: false });
  ringMesh.renderOrder = 4;

  const basket = makePart("basket");
  crownG.add(basket);
  const mRib = metal(G.rib, { rough: 0.45, metal: 0.35 });
  const mCrown = solid(G.crown, { rough: 0.85, metal: 0, double: true });
  mCrown.userData.finish = false;
  // fabric: seen from inside (its back faces), the low sun comes THROUGH it — a warm transmitted light, not a glow
  const crownU = { uTrans: { value: INK.clone().multiplyScalar(0.16) } };
  mCrown.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, crownU);
    sh.fragmentShader = "uniform vec3 uTrans;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  if (!gl_FrontFacing) totalEmissiveRadiance += uTrans;");
  };
  mCrown.customProgramCacheKey = () => "sd068-crown";
  const ribs = DROGUE.canopy.ribs;
  const RIB = { from: [7, 14.6], to: [DROGUE.canopy.len + 1, DROGUE.canopy.r + 0.5] };
  const ribLen = Math.hypot(RIB.to[0] - RIB.from[0], RIB.to[1] - RIB.from[1]);
  const ribAng = Math.atan2(RIB.to[1] - RIB.from[1], RIB.to[0] - RIB.from[0]);
  const ribGeo = mergeGeometries([...Array(ribs)].map((_, k) =>
    box(ribLen, 1.1, 2.4, 0.35).rotateZ(ribAng).translate((RIB.from[0] + RIB.to[0]) / 2, (RIB.from[1] + RIB.to[1]) / 2, 0).rotateX((k * TAU) / ribs)));
  addMesh(basket, ribGeo, mRib, { edges: false });
  // rib feet on the collar
  addMesh(basket, mergeGeometries([...Array(ribs)].map((_, k) => box(4, 2, 3.2, 0.4).translate(8, 14.6, 0).rotateX((k * TAU) / ribs))), mRib, { edges: false });
  // the crown: a conical band from x 50 to the rim, sagging a little between the ribs, its hem scalloped
  const crownGeo = (() => {
    const x0 = 50;
    const r0 = RIB.from[1] + ((x0 - RIB.from[0]) / (RIB.to[0] - RIB.from[0])) * (RIB.to[1] - RIB.from[1]) - 0.9;
    const g = alongX(new THREE.LatheGeometry([new THREE.Vector2(r0, x0), new THREE.Vector2(r0 + 2.1, x0 + 6), new THREE.Vector2(RIB.to[1] - 0.8, RIB.to[0])], ribs * 6));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), z = p.getZ(i), x = p.getX(i);
      const ang = Math.atan2(z, y);
      const between = (1 - Math.cos(ribs * ang)) / 2; // 0 on a rib, 1 half-way
      const k = 1 - 0.035 * between;
      p.setY(i, y * k);
      p.setZ(i, z * k);
      if (x > RIB.to[0] - 1) p.setX(i, x - 3.2 * between);
    }
    g.computeVertexNormals();
    return g;
  })();
  addMesh(basket, crownGeo, mCrown, { edgeOpacity: 0.75, threshold: 50 });
  mark(drogue, "basket", 40, 0, 0);

  /* the principle: the air streaming through the corolla (comet heads running back) and the drag arrow */
  const air = makePart("air");
  drogue.add(air);
  const airU = { uT: { value: 0 }, uAmount: { value: 0 }, uColor: { value: INK.clone().multiplyScalar(1.15) } };
  const mAir = new THREE.ShaderMaterial({
    uniforms: airU,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vP; varying float vNear;
      void main() {
        vP = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNear = smoothstep(180.0, 420.0, -mv.z); // close to the lens a filet is a white ribbon: it melts away
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uAmount; uniform vec3 uColor; varying vec3 vP; varying float vNear;
      void main() {
        if (uAmount < 0.003) discard;
        float q = fract((uT - vP.x + length(vP.yz) * 1.7) / 110.0);
        float head = pow(clamp(1.0 - q, 0.0, 1.0), 2.5) * smoothstep(0.0, 0.025, q);
        float ends = smoothstep(-120.0, -70.0, vP.x) * (1.0 - smoothstep(150.0, 230.0, vP.x));
        gl_FragColor = vec4(uColor * (0.035 + 0.6 * head) * ends * vNear * uAmount, 1.0);
      }`,
  });
  air.userData.part.mats.add(mAir);
  const bump = (x, a, b) => (x <= a || x >= b ? 0 : Math.sin((Math.PI * (x - a)) / (b - a)) ** 2);
  const airGeos = [];
  for (const [r0, lift, n, off] of [[22, 9, 8, 0.5], [48, 11, 8, 0]]) {
    for (let k = 0; k < n; k++) {
      const a = ((k + off) * TAU) / n;
      const pts = [];
      for (let x = -120; x <= 250; x += 10) {
        const r = r0 + lift * bump(x, -30, 150) - 3 * bump(x, 140, 260);
        pts.push([x, r * Math.cos(a), r * Math.sin(a)]);
      }
      airGeos.push(tube(pts, 0.32, 64)); // fine filets (Ø 1.3 cm made ribbons in the close-ups: retouche 07/12)
    }
  }
  const airMesh = new THREE.Mesh(mergeGeometries(airGeos), mAir);
  airMesh.renderOrder = 6;
  airMesh.frustumCulled = false;
  air.add(airMesh);
  const mArrow = glow(BRAND.ink, 1.1, { opacity: 0 });
  addMesh(air, alongX(cyl(2.4, 80, 0.3, 16)).translate(135, 0, 0), mArrow, { edges: false });
  addMesh(air, alongX(cyl(7.5, 20, 0.3, 24, 0.01)).translate(184, 0, 0), mArrow, { edges: false });

  /* a parachute's ghost over the corolla: the dome behind it (the pull), its lines to the coupling */
  const para = makePart("para");
  drogue.add(para);
  const paraPts = [];
  const domeAt = (a, u) => { // u 0 the rim → 1 the apex
    const s = (u * Math.PI) / 2;
    const r = 56 * Math.cos(s);
    return [80 + 58 * Math.sin(s), r * Math.cos(a), r * Math.sin(a)];
  };
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + 0.2;
    paraPts.push([...Array(13)].map((_, i) => domeAt(a, i / 12)));
    paraPts.push([[-4, 0, 0], domeAt(a, 0)]);
  }
  paraPts.push([...Array(49)].map((_, i) => domeAt((i * TAU) / 48, 0)));
  paraPts.push([...Array(49)].map((_, i) => domeAt((i * TAU) / 48, 0.55)));
  const paraLines = paraPts.map((pts) => fatLine(pts, { color: BRAND.ink, width: 3.2, opacity: 0 }));
  const mPara = paraLines[0].material;
  for (const l of paraLines) {
    l.material = mPara;
    l.renderOrder = 5;
    para.add(l);
  }
  para.userData.part.mats.add(mPara);

  /* ═════════════════════════════ the hose (one tube, re-laid every call) ═════════════════════════════ */
  const hose = makePart("hose");
  root.add(hose);
  const nV = (HOSE_N + 1) * HOSE_S;
  const hPos = new Float32Array(nV * 3);
  const hNor = new Float32Array(nV * 3);
  const hS = new Float32Array(nV);
  const idx = [];
  for (let i = 0; i < HOSE_N; i++) {
    for (let j = 0; j < HOSE_S; j++) {
      const a = i * HOSE_S + j;
      const b = i * HOSE_S + ((j + 1) % HOSE_S);
      const c = (i + 1) * HOSE_S + j;
      const d = (i + 1) * HOSE_S + ((j + 1) % HOSE_S);
      idx.push(a, b, c, b, d, c);
    }
  }
  const hoseGeo = new THREE.BufferGeometry();
  hoseGeo.setAttribute("position", new THREE.BufferAttribute(hPos, 3).setUsage(THREE.DynamicDrawUsage));
  hoseGeo.setAttribute("normal", new THREE.BufferAttribute(hNor, 3).setUsage(THREE.DynamicDrawUsage));
  hoseGeo.setAttribute("aS", new THREE.BufferAttribute(hS, 1).setUsage(THREE.DynamicDrawUsage));
  hoseGeo.setIndex(idx);
  const mHose = solid(G.rubber, { rough: 0.36, metal: 0 });
  mHose.userData.finish = false;
  // uFocal: the camera's focal in pixels — far off, the hose never draws thinner than HOSE_MIN_PX of radius (a wide shot
  // read it as a 2 px hair at 270 px: retouche 07/12); close up it keeps its true Ø 9 cm
  const hoseU = { uFlow: { value: 0 }, uFlowAt: { value: 0 }, uWhipAt: { value: 0 }, uWhipK: { value: 0 }, uLit: { value: 0 }, uFocal: { value: 2600 }, uVei: { value: VEI }, uSig: { value: SIG } };
  mHose.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, hoseU);
    sh.vertexShader =
      "attribute float aS;\nvarying float vS;\nuniform float uFocal;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
  vS = aS;
  float sdDepth = max(-(modelViewMatrix * vec4(transformed, 1.0)).z, 1.0);
  transformed += objectNormal * max(0.0, ${HOSE_MIN_PX.toFixed(1)} * sdDepth / uFocal - ${HOSE_R.toFixed(1)});`,
      );
    sh.fragmentShader =
      "uniform float uFlow, uFlowAt, uWhipAt, uWhipK, uLit;\nuniform vec3 uVei, uSig;\nvarying float vS;\n" +
      sh.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float sdW = max(fwidth(vS), 1e-4);
          float sdD = abs(fract(vS / 55.0 + 0.5) - 0.5) * 55.0;
          float sdBand = (1.0 - smoothstep(1.3 - sdW, 1.3 + sdW, sdD)) * (1.0 - smoothstep(0.3, 0.6, sdW));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.32, 0.34), 0.5 * sdBand);`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float sdF = fract((vS + uFlowAt) / 90.0);
          float sdE = clamp(sdW / 90.0, 0.004, 0.2) * 2.0;
          float sdDash = smoothstep(0.0, 0.05 + sdE, sdF) * (1.0 - smoothstep(0.47 - sdE, 0.52, sdF));
          sdDash = mix(sdDash, 0.5, smoothstep(4.0, 12.0, sdW));
          float sdQ = (vS - uWhipAt) / 90.0;
          float sdRim = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
          totalEmissiveRadiance += vec3(0.36, 0.31, 0.24) * sdRim; // the low sun's warm edge: the hose reads as a line on the clouds
          totalEmissiveRadiance += uVei * (uFlow * (0.22 + 1.45 * sdDash) + 0.12 * uLit) + uSig * (uWhipK * 1.2 * exp(-sdQ * sdQ));`,
        );
  };
  mHose.customProgramCacheKey = () => "sd068-hose";
  const hoseMesh = new THREE.Mesh(hoseGeo, mHose);
  hoseMesh.frustumCulled = false;
  hoseMesh.receiveShadow = true;
  hose.add(hoseMesh);
  hose.userData.part.mats.add(mHose);

  const exit = mark(root, "exit", POD.at[0] + LIP, POD.at[1], POD.at[2]);
  const hoseMid = mark(root, "hoseMid", 0, 0, 0);

  /* ═════════════════════════════ the twin pod (right wing): exterior, its drogue stowed ═════════════════════════════ */
  const twin = makePart("twin");
  twin.position.set(POD.at[0], POD.at[1], PHENIX.at[2] - PHENIX.pods.z);
  root.add(twin);
  const mTwin = paint(G.paint);
  addMesh(twin, noseGeo, mTwin, { edgeOpacity: 0.55 });
  addMesh(twin, tailGeo, mTwin, { edgeOpacity: 0.55 });
  addMesh(twin, band(R, BAY[0], BAY[1], 0, TAU, 64), mTwin, { edges: false });
  const twinRotor = new THREE.Group();
  twin.add(twinRotor);
  const mTwinSpin = metal(G.spin, { rough: 0.45, metal: 0.25 });
  const mTwinBlade = metal(G.blade, { rough: 0.5, metal: 0.2 });
  twinRotor.add(addMesh(twin, spinnerGeo, mTwinSpin, { edges: false }), addMesh(twin, ratBlades, mTwinBlade, { edges: false }));
  const mTwinCrown = solid(G.crown, { rough: 0.85, double: true });
  mTwinCrown.userData.finish = false;
  const mTwinRib = metal(G.rib);
  addMesh(twin, crownGeo, mTwinCrown, { pos: [STOW, 0, 0], edgeOpacity: 0.6, threshold: 50 });
  addMesh(twin, ribGeo, mTwinRib, { pos: [STOW, 0, 0], edges: false });
  A.twin = twin;

  const parts = { pod, cowl, rat, pump, reel, brake, hose, basket, coupling, valve, twin, air, para };

  /* ═════════════════════════════ scratch (nothing allocated in update) ═════════════════════════════ */
  const H0 = new THREE.Vector3(POD.at[0] + TUN.bottom, POD.at[1], POD.at[2]); // the hose leaves the tunnel's bottom
  const E = new THREE.Vector3(); //  where the straight run in the tunnel ends
  const D = new THREE.Vector3(); //  the drogue's origin
  const F = new THREE.Vector3(); //  the hose's end (the coupling's fitting)
  const B1 = new THREE.Vector3();
  const B2 = new THREE.Vector3();
  const ax = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);
  const UP = new THREE.Vector3(0, 1, 0);
  const T = new THREE.Vector3();
  const S = new THREE.Vector3();
  const N = new THREE.Vector3();
  const q = new THREE.Vector3();
  const eul = new THREE.Euler();
  const STOWED = new THREE.Vector3(POD.at[0] + STOW, POD.at[1], POD.at[2]);
  const C = new Float32Array((HOSE_N + 1) * 3); // ring centres
  const TB = new Float32Array(HOSE_N + 1); //       the curve's parameter of each ring (−1 in the tunnel)
  const CUM = new Float32Array(HOSE_N + 1);
  const EXIT_DIR = new THREE.Vector3(Math.cos(14 * DEG), -Math.sin(14 * DEG), 0);
  const tmp = new THREE.Vector3();
  const lit = new THREE.Color();

  const bez = (t, out) => {
    const m = 1 - t;
    const a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
    return out.set(
      a * E.x + b * B1.x + c * B2.x + d * F.x,
      a * E.y + b * B1.y + c * B2.y + d * F.y,
      a * E.z + b * B1.z + c * B2.z + d * F.z,
    );
  };

  return {
    root, A, parts,
    update(P, time, px) {
      /* ── the pod ── */
      const cw = clamp01(P.cowl);
      pivL.rotation.x = -OPEN * settle(clamp01(cw / 0.85));
      pivR.rotation.x = OPEN * settle(clamp01((cw - 0.15) / 0.85));
      const inside = cw > 0.004;
      bay.visible = inside;
      pump.visible = inside;
      reel.visible = inside;
      brake.visible = inside;
      const spin = P.flown * RAT_RAD_PER_M;
      ratRotor.rotation.x = spin;
      twinRotor.rotation.x = spin + 0.7;
      drum.rotation.z = P.reel * TAU;
      const out = clamp01(1 - P.trail);
      const so = lerp(rIn / rOut - 0.04, 1, Math.sqrt(out));
      for (const w of wrapOut) {
        w.scale.set(so, so, 1);
        w.visible = out > 0.01;
      }
      const br = clamp01(P.brake);
      calMove.position.x = 2.4 * (1 - br);
      pads[0].position.z = zf - 2.0 - 1.2 * (1 - br);
      pads[1].position.z = zf + 2.0 + 1.2 * (1 - br);
      mPad.emissive.copy(VEI).multiplyScalar(1.1 * br * P.litReel);
      mCal.emissive.copy(VEI).multiplyScalar(0.3 * br * P.litReel);
      mFlange.emissive.copy(VEI).multiplyScalar(0.018 * P.litReel);
      mPaint.emissive.copy(VEI).multiplyScalar(0.012 * P.litPod);
      mCowl.emissive.copy(mPaint.emissive);

      /* ── where the drogue is: trailed out, dancing (phase off `flown`), pushed aside, kicked by the whip, or on the probe ── */
      const ph = P.flown * 0.0302; // ≈ 1.5 s a breath at the true speed
      const free = 1 - clamp01(P.contact);
      const tb = P.turb;
      const wh = clamp01(P.whip);
      const kick = wh > 0 && wh < 0.5 ? Math.sin((Math.PI * wh) / 0.5) : 0;
      const dg = ease(clamp01(P.dodge));
      D.set(
        tb * 4 * Math.sin(0.71 * ph + 0.4),
        tb * (11 * Math.sin(ph) + 4 * Math.sin(2.31 * ph + 1)) + APPROACH.dodge[1] * dg + 26 * kick,
        tb * (9 * Math.sin(0.83 * ph + 2) + 3 * Math.sin(1.93 * ph + 0.4)) + APPROACH.dodge[2] * dg - 90 * kick,
      );
      D.x += APPROACH.dodge[0] * dg;
      D.multiplyScalar(free).addScaledVector(P.tip, 1 - free);
      const tr = clamp01(P.trail);
      D.lerpVectors(STOWED, D, tr);
      drogue.position.copy(D);
      // its axis: along the wind (+x), a little nose-up wobble, swung by the kick; straight on the probe
      const yaw = free * (tb * 0.05 * Math.sin(0.9 * ph + 1) - 0.1 * dg - 0.38 * kick);
      const pitch = free * (-0.035 + tb * 0.045 * Math.sin(1.1 * ph + 2) + 0.12 * kick);
      drogue.quaternion.setFromEuler(eul.set(0, yaw * tr, pitch * tr));
      ax.copy(X).applyQuaternion(drogue.quaternion);
      const swell = 1 + 0.07 * clamp01(P.air);
      crownG.scale.set(1, swell, swell);
      poppet.position.x = -5.8 * clamp01(P.valve);
      setGlow(mRing, P.alarm > 0.5 ? 1.3 : 0.8, P.alarm > 0.5 ? SIG : VEI); // veille dosed: plugged, it burnt out the coupling
      mRing.opacity = clamp01(P.ring);
      ringMesh.visible = P.ring > 0.004;
      mCrown.emissive.copy(VEI).multiplyScalar(0.03 * P.litBasket);
      mCoup.emissive.copy(VEI).multiplyScalar(0.012 * P.litBasket);
      // the air and the parachute
      airU.uAmount.value = clamp01(P.air);
      airU.uT.value = time * 190;
      mArrow.opacity = clamp01(P.air);
      air.visible = P.air > 0.004;
      mPara.opacity = 0.95 * clamp01(P.para);
      para.visible = P.para > 0.004;

      /* ── the hose: straight in the tunnel, then a drooping curve to the fitting ── */
      F.copy(D).addScaledVector(ax, -40);
      E.set(Math.min(POD.at[0] + LIP - 50, Math.max(H0.x + 0.5, F.x - 1)), H0.y, H0.z); // the bend starts in the tunnel
      const Ls = E.x - H0.x;
      const chord = E.distanceTo(F);
      B1.copy(E).addScaledVector(EXIT_DIR, 0.36 * chord);
      B2.copy(F).addScaledVector(ax, -0.36 * chord);
      // the curve's length (a 12-step polyline)
      let Lb = 0;
      bez(0, q);
      for (let k = 1; k <= 12; k++) {
        bez(k / 12, tmp);
        Lb += tmp.distanceTo(q);
        q.copy(tmp);
      }
      const L = Ls + Lb;
      const shortK = clamp01(Lb / 600);
      const sl = clamp01(P.slack);
      const wAt = 1 - wh;
      const env = wh > 0 && wh < 1 ? Math.pow(Math.sin(Math.PI * wh), 0.7) : 0;
      for (let i = 0; i <= HOSE_N; i++) {
        const s = (i / HOSE_N) * L;
        if (s <= Ls || Lb < 1e-3) {
          q.set(H0.x + Math.min(s, Ls), H0.y, H0.z);
          TB[i] = -1;
        } else {
          const t = (s - Ls) / Lb;
          TB[i] = t;
          bez(t, q);
          const sp = Math.sin(Math.PI * t);
          // the turbulence: a slow ripple
          q.z += tb * shortK * sp * 9 * Math.sin(TAU * 1.3 * t - ph * 1.2);
          q.y += tb * shortK * sp * 6 * Math.sin(TAU * 0.9 * t - ph * 0.9 + 1);
          // the slack: a bight near the drogue, thrown into an S sideways
          const k = clamp01((t - 0.48) / 0.52);
          const kb = Math.sin(Math.PI * k);
          q.y -= sl * shortK * 115 * kb * kb;
          q.z += sl * shortK * 55 * Math.sin(TAU * k) * kb;
          // the whip: an S-kink climbing from the drogue to the pod
          if (env > 0) {
            const u = (t - wAt) / 0.075;
            const sk = u * Math.exp(-u * u) * 2.33 * env * (0.75 + 0.5 * (1 - t)) * sp;
            q.z -= 125 * sk;
            q.y += 50 * sk;
          }
        }
        C[i * 3] = q.x;
        C[i * 3 + 1] = q.y;
        C[i * 3 + 2] = q.z;
        CUM[i] = i === 0 ? 0 : CUM[i - 1] + Math.hypot(q.x - C[i * 3 - 3], q.y - C[i * 3 - 2], q.z - C[i * 3 - 1]);
      }
      const total = CUM[HOSE_N];
      let mid = 0;
      let wRing = HOSE_N;
      let wBest = 9;
      for (let i = 0; i <= HOSE_N; i++) {
        if (CUM[i] <= total / 2) mid = i;
        if (TB[i] >= 0 && Math.abs(TB[i] - wAt) < wBest) {
          wBest = Math.abs(TB[i] - wAt);
          wRing = i;
        }
      }
      hoseMid.position.set(C[mid * 3], C[mid * 3 + 1], C[mid * 3 + 2]);
      for (let i = 0; i <= HOSE_N; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(HOSE_N, i + 1);
        T.set(C[b * 3] - C[a * 3], C[b * 3 + 1] - C[a * 3 + 1], C[b * 3 + 2] - C[a * 3 + 2]);
        if (T.lengthSq() < 1e-8) T.copy(X);
        T.normalize();
        S.crossVectors(T, UP);
        if (S.lengthSq() < 1e-6) S.set(0, 0, 1);
        S.normalize();
        N.crossVectors(S, T);
        const sFromEnd = total - CUM[i];
        for (let j = 0; j < HOSE_S; j++) {
          const th = (j / HOSE_S) * TAU;
          const c = Math.cos(th), s = Math.sin(th);
          const nx = c * N.x + s * S.x, ny = c * N.y + s * S.y, nz = c * N.z + s * S.z;
          const v = i * HOSE_S + j;
          hNor[v * 3] = nx;
          hNor[v * 3 + 1] = ny;
          hNor[v * 3 + 2] = nz;
          hPos[v * 3] = C[i * 3] + HOSE_R * nx;
          hPos[v * 3 + 1] = C[i * 3 + 1] + HOSE_R * ny;
          hPos[v * 3 + 2] = C[i * 3 + 2] + HOSE_R * nz;
          hS[v] = sFromEnd;
        }
      }
      hoseGeo.attributes.position.needsUpdate = true;
      hoseGeo.attributes.normal.needsUpdate = true;
      hoseGeo.attributes.aS.needsUpdate = true;
      hoseU.uFlow.value = clamp01(P.flow);
      hoseU.uFlowAt.value = time * 300;
      hoseU.uWhipAt.value = total - CUM[wRing];
      hoseU.uWhipK.value = env;
      hoseU.uLit.value = clamp01(P.litHose);
      hoseU.uFocal.value = px;
      void exit; void lit; void P.mood;
    },
  };
}
