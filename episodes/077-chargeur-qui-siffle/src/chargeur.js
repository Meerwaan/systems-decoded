// DOSSIER 077 — THE SYSTEM: the phone charger (docs/077-decors.md « chargeur.js »; journal docs/journal/077-chargeur.md).
// True scale, SOLID and painted (docs/standard-064.md): a white EU phone charger seated in post A of 075's socket.
//   · THE SHELL: satin white polycarbonate, rounded (r 0.6), in TWO HALF-SHELLS that meet on a real parting line (z 2.4):
//     the front shell (wall side: the round boss in the socket's well, THE TWO PINS — insulating sleeves, nickel tips) and the
//     rear shell (room side: THE USB-C PORT, its stadium opening, its metal rim and tongue). No logo, no text.
//     `see` 0 → 1: the painted shell fades and its GLASS TWIN (glass + asShell) comes in: the parts seen inside, solid.
//   · INSIDE, solid, on THE BOARD (anthracite, matt copper tracks — never a green board): THE DIODE BRIDGE (black, four legs),
//     THE BULK CAPACITOR (dark sleeve, a lighter polarity stripe, a scored silver top), THE TRANSISTOR (TO-220 standing, its
//     nickel TAB), THE TRANSFORMER (an EE ferrite core, its parting line, TWO COPPER WINDINGS with their turns in relief,
//     a cream insulating tape between them, dark bobbin cheeks), THE CONTROLLER (an 8-leg chip: the heart), small SMD parts,
//     the USB-C receptacle on its little daughter board.
//   · THE EXPLODED VIEW along +z (plan.js EXPLODE / explodeOf): the front shell and pins stay seated; a small warm light
//     follows THE CONTROLLER (last out, alone below the board): the best-lit thing of the frame.
//   · NEON only for what changes state: THE CURRENT (`flow`: a dark conductor under veille pulses, a travelling SINE before the
//     bridge, straight pulses after it; tight BARS from the transistor into the primary — `chop` × the packets; after the
//     transistor everything goes by PACKETS), the transistor's tab lit (steady), THE CONTROLLER (`heart`) and its track,
//     THE RINGS of the whine (signal → veille with `mood`: a sharp core and a soft edge, never a disc), the heat (`hot`,
//     `smoke`: a signal ripple on the shell, a wisp, a small spark at the socket's face — never a flame).
//   · THE CABLE: white USB-C, its two overmoulds; a tube rebuilt IN PLACE (centripetal Catmull-Rom, parallel transport) only
//     when `pull` or `unplug` change: down from the port, a loose loop, up the table's left side, over the top to the phone;
//     `unplug` slides its end to the table's front edge and drops it down the front (CABLE.hang). With `see` it turns to glass
//     too and its THREAD shows inside (veille pulses, by packets, thinner with `flow`).
//
//   buildChargeur() → { group, A, update(P, time, px) }
//   group   plan.js coordinates (the charger at CHARGER.axis, its front face at chargerAt(pull)); world.js adds it to the scene
//   A       charger, port, pins, back, usb, transformer, coils, core, transistor, capacitor, bridge, board, controller, track,
//           cableMid, cableEnd   (they follow `pull` and the exploded view)
//   P       pull explode see flow chop gate burst ring whine buzz heart hot smoke cable unplug room mood dread
//
// PASS 4 (17/12, docs/journal/077-chargeur.md « Passe 4 »):
//   · `whine` (0 … 1) now makes the charger LIVE, packet by packet (`ring`): the body JOLTS in its socket (a tilt of ≤ 2.3°
//     about the socket's face, one kick and a small rebound per packet, its direction turning packet after packet — slow
//     enough per frame to stay sharp), the light inside LEAKS through the parting line and the USB-C slot (mood colour,
//     palpitating with each packet), and THE WAVES are no longer flat rings on the wall: thin spherical wavefronts that
//     leave the shell into the air (a fresnel rim: a fine line at their silhouette, a faint body), one per packet.
//   · `dread` (0 … 1, NEW): « tu penses au feu » — the threat IMAGINED, reversible at once: a signal glow rising from under
//     and behind the charger (a light on the faceplate and the wall, a warm halo there), a thin wisp backlit orange off its
//     top, an ember at the plug's lower edge. No pop, no arc (that is `smoke`, the incident).
//   · « on l'ouvre »: every part leaves ALONG THE PINS' AXIS first (+z: it lifts straight off, in cascade), then slides to its
//     place in the fan; the small parts swell more (EXPLODE `grow`, set below); THE TRANSISTOR turns as it leaves to show
//     itself as a TO-220 should be seen: the black body facing the camera, the drilled metal tab above, three legs below.
//   · `chop`: the pulses from the transistor's middle leg to the primary TRAVEL (blobs sliding toward the windings); in burst
//     mode they go BY PACKETS — a group, a gap — on the `ring` clock (each point of the link shows the gate when its charge left).
// Nothing allocated in update; nothing random outside kit/lib/rng.js; what beats with the packets reads `ring`, never `time`.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, anchor, box, cyl, lathe, plate, makePart, addMesh, mergeGeometries, placed } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { CHARGER, CABLE, PHONE, EXPLODE, explodeOf, awayOf, packetOf, PACKET, RING } from "./plan.js";

// THE EXPLODED VIEW, re-set on the real parts (docs/journal/077-chargeur.md « À changer ailleurs »). Seen from VIEW.exploded
// (az −20, el 40: the +z axis runs DOWN the tall frame), the charger opens as a fan below the socket: the board lifts just
// out of the front shell (a tray in its white rim), the bridge up left by the pins, the transistor up right, the capacitor
// left, THE CONTROLLER alone below the board, the transformer right, the USB low left, the rear shell at the bottom, nearest.
// Nothing hides anything (checked by projection, docs/journal/077-chargeur.md).

// THE CASCADE, re-timed (pass 2; plan.js « À changer ailleurs », journal): the lid and the port leave first (0 → 0.1), the inside
// fans out from 0.36 — so at `explode` 0.35 (act 3) the shell stands open and THE TRIO (transformer, transistor, controller)
// sits together on its board, as built. The offsets (the fan of pass 1) are unchanged.

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const TAU = Math.PI * 2;

const glassMat = () => glass(BRAND.ink, { base: 0, rim: 0.24, power: 2.4, edge: 0.55, spec: 0.35, through: 0.25 });

/** A rounded rectangle (or a stadium when r = h / 2), centred, as a THREE.Shape. */
function rrect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}

/** One half of the rounded body: the whole rounded box, every vertex past the parting plane pressed flat onto it. */
function halfShell(w, h, d, r, side, gap) {
  const g = new RoundedBoxGeometry(w, h, d, 5, r);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    pos.setZ(i, side < 0 ? Math.min(z, -gap) : Math.max(z, gap));
  }
  pos.needsUpdate = true;
  return g;
}

/** A winding: a copper cylinder along x with its turns in relief (a lathe around y, turned onto x). */
function windingGeo(x0, x1, r, turns) {
  const prof = [[0.2, 0]];
  const n = turns * 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    prof.push([r + 0.032 * Math.abs(Math.sin(Math.PI * u * turns)), u * (x1 - x0)]);
  }
  prof.push([0.2, x1 - x0]);
  return new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 40).rotateZ(-Math.PI / 2).translate(x0, 0, 0);
}

/** A soft round spot (smoke, glows): a radial gradient drawn once. */
function spotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fade a solid material (painted → gone): transparency switched only when it changes. */
function fade(mat, a) {
  mat.opacity = (mat.userData.base ?? 1) * a;
  const tr = a < 0.999;
  if (mat.transparent !== tr) {
    mat.transparent = tr;
    mat.needsUpdate = true;
  }
  mat.depthWrite = a > 0.5;
}

export function buildChargeur() {
  const group = new THREE.Group();
  group.name = "chargeur";
  const body = new THREE.Group(); // follows `pull`
  group.add(body);
  const R = rng(77);
  const [AX, AY] = CHARGER.axis;
  const B = CHARGER.body, ZS = (B.z[0] + B.z[1]) / 2; // the parting line, z 2.4
  const BZ = 1.30, BF = BZ + 0.08; // the board's centre and its face (components side, +z)

  const nofinish = (m) => ((m.userData.finish = false), m);
  const M = {
    shellF: nofinish(solid(0xf7f7f6, { rough: 0.4, coat: 0.3, coatRough: 0.35 })), // passe 6: a frank white (was 0xefece6, cream)
    shellB: nofinish(solid(0xf7f7f6, { rough: 0.4, coat: 0.3, coatRough: 0.35 })),
    inner: nofinish(solid(0x8a8780, { rough: 0.85 })),
    sleeve: nofinish(solid(0xf2f2f0, { rough: 0.5 })),
    brass: solid(0xdcb768, { rough: 0.2, metal: 0.75 }), // passe 6: THE PINS, brass, catching the raking light when they come out
    nickel: solid(0xc3c6c9, { rough: 0.3, metal: 0.5 }),
    portDark: nofinish(solid(0x0e0f11, { rough: 0.8 })),
    portRim: solid(0xa9acb0, { rough: 0.35, metal: 0.5 }),
    portTongue: nofinish(solid(0x3a3d42, { rough: 0.6 })),
    board: nofinish(solid(0x25292d, { rough: 0.55, coat: 0.25 })),
    track: solid(0x9a6542, { rough: 0.55, metal: 0.35 }),
    pad: solid(0xb7b9bb, { rough: 0.35, metal: 0.45 }),
    black: nofinish(solid(0x1d1f22, { rough: 0.5 })),
    bridgeBody: nofinish(solid(0x2c2f34, { rough: 0.5, coat: 0.18, coatRough: 0.5 })), // passe 6: the coat bloomed white on the TO-220 top at 20.3 s // the bridge and the transistor: a moulded epoxy that catches a highlight
    capSleeve: nofinish(solid(0x2b2f35, { rough: 0.35, coat: 0.4 })),
    capStripe: nofinish(solid(0x6a6e75, { rough: 0.4, coat: 0.4 })),
    capTop: solid(0xb4b7ba, { rough: 0.35, metal: 0.45 }),
    ferrite: nofinish(solid(0x4a4b4f, { rough: 0.85 })),
    copper: nofinish(solid(0xb8703f, { rough: 0.38, metal: 0.45 })),
    copper2: nofinish(solid(0xa8623a, { rough: 0.42, metal: 0.45 })),
    tape: nofinish(solid(0xd9cdb0, { rough: 0.7 })),
    bobbin: nofinish(solid(0x2a2c30, { rough: 0.6 })),
    tab: solid(0x5d6166, { rough: 0.7, metal: 0.3 }), // passe 6: satin, the key no longer blooms on it at 20.5 s
    cable: nofinish(solid(0xf3f3f1, { rough: 0.5 })),
  };
  M.tab.emissive = new THREE.Color(0, 0, 0);
  const cVei = new THREE.Color(BRAND.veille), cSig = new THREE.Color(BRAND.signal), cMix = new THREE.Color();
  const shellBase = new THREE.Color(0xf7f7f6), hotTint = new THREE.Color(0xf0b49a);

  /* ── the parts (plan.js EXPLODE names), each in its own group: the exploded view moves them ── */
  const parts = {};
  const mk = (name) => {
    const p = makePart(name);
    body.add(p);
    parts[name] = p;
    return p;
  };
  const front = mk("front"), back = mk("back"), usb = mk("usb"), transformer = mk("transformer"), transistor = mk("transistor");
  const capacitor = mk("capacitor"), bridge = mk("bridge"), board = mk("board"), controller = mk("controller");
  const inner = [usb, transformer, transistor, capacitor, bridge, board, controller];

  /* ── THE SHELL: two half-shells, their glass twins ── */
  const zMid = ZS, gap = 0.022;
  const shellF = halfShell(B.w, B.h, B.z[1] - B.z[0], B.r, -1, gap).translate(AX, AY, zMid);
  const shellBk = halfShell(B.w, B.h, B.z[1] - B.z[0], B.r, 1, gap).translate(AX, AY, zMid);
  const bossGeo = cyl(CHARGER.boss.r, CHARGER.boss.z[1] - CHARGER.boss.z[0] + 0.1, 0.14, 64).rotateX(Math.PI / 2).translate(AX, AY, (CHARGER.boss.z[0] + CHARGER.boss.z[1] - 0.1) / 2);
  const painted = [];
  const pm = (mesh) => (painted.push(mesh), mesh);
  pm(addMesh(front, shellF, M.shellF, { edges: false }));
  pm(addMesh(front, bossGeo, M.shellF, { edges: false }));
  // the open face of the front half, seen once the rest has flown: the inside of the shell, in its own shadow
  pm(addMesh(front, plate(rrect(B.w - 0.36, B.h - 0.36, B.r - 0.18), 0.02, { bevel: 0.005 }).translate(AX, AY, zMid - gap + 0.002), M.inner, { edges: false }));
  pm(addMesh(back, shellBk, M.shellB, { edges: false }));
  pm(addMesh(back, plate(rrect(B.w - 0.36, B.h - 0.36, B.r - 0.18), 0.02, { bevel: 0.005 }).translate(AX, AY, zMid + gap - 0.022), M.inner, { edges: false }));
  // the USB-C port in the rear face: the metal rim, the dark opening, the tongue
  pm(addMesh(back, plate(rrect(1.0, 0.4, 0.2), 0.02, { bevel: 0.006 }).translate(AX, AY, B.z[1] - 0.012), M.portRim, { edges: false }));
  pm(addMesh(back, plate(rrect(0.86, 0.27, 0.135), 0.02, { bevel: 0.004 }).translate(AX, AY, B.z[1] - 0.006), M.portDark, { edges: false }));
  pm(addMesh(back, box(0.56, 0.07, 0.02, 0.01).translate(AX, AY, B.z[1] + 0.006), M.portTongue, { edges: false }));
  const SHELLS = [M.shellF, M.shellB], PAINTED_MATS = [M.inner, M.portRim, M.portDark, M.portTongue];
  const twins = [];
  const twin = (geo, part) => {
    const mat = glassMat();
    const mesh = new THREE.Mesh(geo, mat);
    asShell(mesh, 20);
    mesh.visible = false;
    part.add(mesh);
    twins.push({ mesh, mat });
  };
  twin(shellF, front);
  twin(bossGeo, front);
  twin(shellBk, back);
  // (pass 4) THE LIGHT INSIDE, leaking through the parting line: a thin band in the seam, lit with each packet (`whine`)
  const seamShape = rrect(B.w + 0.012, B.h + 0.012, B.r + 0.006);
  seamShape.holes.push(rrect(B.w - 0.3, B.h - 0.3, B.r - 0.15));
  const seamMat = glow(BRAND.signal, 0, { additive: true });
  const seamMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(seamShape, { depth: 0.03, bevelEnabled: false, curveSegments: 12 }).translate(AX, AY, zMid - 0.015), seamMat);
  seamMesh.visible = false;
  seamMesh.renderOrder = 3;
  front.add(seamMesh);
  M.portDark.emissive = new THREE.Color(0, 0, 0);

  // THE PINS: an insulating sleeve at the root, a nickel tip; they stay in the socket with the front shell
  for (const s of [-1, 1]) {
    const x = AX + s * CHARGER.pin.dx, r = CHARGER.pin.r;
    addMesh(front, cyl(r, 1.0, 0.03, 32).rotateX(Math.PI / 2).translate(x, AY, CHARGER.boss.z[0] - 0.5), M.sleeve, { edges: false });
    const tip = lathe([[0, -0.9], [0.1, -0.895], [0.17, -0.86], [r, -0.78], [r, 0], [0, 0]], 40, { bevel: 0.012, round: 2 });
    addMesh(front, tip.rotateX(Math.PI / 2).translate(x, AY, CHARGER.boss.z[0] - 1.0), M.brass, { edges: false });
  }
  // passe 6: the pins catch the light once they are out (`pull` ≥ 2.2): their brass lifts a little (a point light there burnt
  // the socket's plate white at 8.9 s)
  M.brass.emissive = new THREE.Color(0, 0, 0);
  const brassGlint = new THREE.Color(0xdcb768);

  /* ── THE BOARD: anthracite, copper tracks, pads, a few small SMD parts ── */
  addMesh(board, box(3.9, 3.9, 0.16, 0.05).translate(AX, AY, BZ), M.board, { edgeOpacity: 0.35, edgeWidth: 1.8 });
  const trackGeos = [];
  const trackSeg = (x0, y0, x1, y1, w = 0.11) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    trackGeos.push(placed(new THREE.BoxGeometry(L + w, w, 0.014), { pos: [(x0 + x1) / 2, (y0 + y1) / 2, BF + 0.007], rotZ: Math.atan2(dy, dx) }));
  };
  const trackPath = (pts, w) => {
    for (let i = 0; i + 1 < pts.length; i++) trackSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w);
  };
  trackPath([[-0.95, 20], [-0.95, 19.45], [-1.15, 19.1]]);
  trackPath([[-1.55, 18.85], [-1.7, 18.85], [-1.7, 20.3], [-1.35, 20.45]]);
  trackPath([[-0.9, 20.5], [-0.45, 19.7], [0.85, 19.7], [1.13, 19.2]]);
  trackPath([[0.95, 20], [0.95, 19.85], [1.6, 19.85]], 0.09);
  trackPath([[0.42, 18.75], [0.75, 18.75], [1.13, 18.6]], 0.08); // THE TRACK: controller → transistor
  trackPath([[-0.12, 18.75], [-0.5, 18.4], [-1.5, 18.4]], 0.07);
  trackPath([[1.4, 21.85], [1.85, 21.6], [1.85, 19.9]], 0.08);
  addMesh(board, mergeGeometries(trackGeos), M.track, { edges: false });
  const padGeos = [];
  for (const [x, y] of [[-0.95, 20], [0.95, 20], [-1.7, 20.3], [1.85, 19.9], [-1.5, 18.4], [1.6, 19.85]]) padGeos.push(placed(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), { pos: [x, y, BF + 0.012], rotX: Math.PI / 2 }));
  addMesh(board, mergeGeometries(padGeos), M.pad, { edges: false });
  // SMD resistors and capacitors: a black or grey body, two silver ends
  const smdBody = [], smdEnd = [];
  for (const [x, y, a] of [[-0.35, 19.2, 0], [0.55, 18.25, 0], [-0.55, 21.75, 1], [1.62, 18.35, 1], [-0.1, 18.25, 0], [0.4, 19.3, 1], [-1.75, 21.75, 0]]) {
    const rz = a ? Math.PI / 2 : 0;
    smdBody.push(placed(box(0.2, 0.11, 0.07, 0.012), { pos: [x, y, BF + 0.035], rotZ: rz }));
    for (const s of [-1, 1]) smdEnd.push(placed(box(0.05, 0.115, 0.075, 0.01), { pos: [x + (a ? 0 : s * 0.11), y + (a ? s * 0.11 : 0), BF + 0.037], rotZ: rz }));
  }
  addMesh(board, mergeGeometries(smdBody), M.black, { edges: false });
  addMesh(board, mergeGeometries(smdEnd), M.pad, { edges: false });

  /* ── THE DIODE BRIDGE: a small black body, four gull-wing legs (near the pins) ── */
  // a DB-class bridge (≈ 10 × 6.6 × 3.8 mm): the size of the real thing, big enough to read in the fan
  const BRX = -1.15, BRY = 18.85, BRZ = BF + 0.06 + 0.19;
  addMesh(bridge, box(1.0, 0.66, 0.38, 0.05).translate(BRX, BRY, BRZ), M.bridgeBody, { edgeOpacity: 0.6, edgeWidth: 1.8 });
  const legGeos = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    legGeos.push(placed(box(0.24, 0.11, 0.035, 0.01), { pos: [BRX + sx * 0.58, BRY + sy * 0.19, BF + 0.12] }));
    legGeos.push(placed(box(0.035, 0.11, 0.15, 0.01), { pos: [BRX + sx * 0.69, BRY + sy * 0.19, BF + 0.06] }));
  }
  addMesh(bridge, mergeGeometries(legGeos), M.pad, { edges: false });
  // its four marks moulded in the top (~ + + −: the AC pair and the DC pair), as small light dots and a bevelled corner
  addMesh(bridge, mergeGeometries([[-0.3, 0.17], [0.3, 0.17], [-0.3, -0.17], [0.3, -0.17]].map(([x, y], i) => placed(new THREE.CylinderGeometry(i < 2 ? 0.06 : 0.045, i < 2 ? 0.06 : 0.045, 0.012, 16), { pos: [BRX + x, BRY + y, BRZ + 0.192], rotX: Math.PI / 2 }))), M.capStripe, { edges: false });

  /* ── THE BULK CAPACITOR: a dark sleeve standing on the board, its polarity stripe, a scored silver top ── */
  const CX = -1.2, CY = 20.95, CZ0 = BF + 0.07, CH = 1.55, CR = 0.55;
  addMesh(capacitor, lathe([[0, 0], [CR - 0.04, 0], [CR, 0.04], [CR, CH - 0.07], [CR - 0.05, CH - 0.02], [CR - 0.06, CH], [0, CH]], 64, { bevel: 0.015, round: 2 }).rotateX(Math.PI / 2).translate(CX, CY, CZ0), M.capSleeve, { edges: false });
  const stripe = new THREE.CylinderGeometry(CR + 0.004, CR + 0.004, CH - 0.2, 24, 1, true, -0.35, 0.7).rotateX(Math.PI / 2).rotateZ(-Math.PI * 0.75).translate(CX, CY, CZ0 + CH / 2);
  addMesh(capacitor, stripe, M.capStripe, { edges: false });
  addMesh(capacitor, cyl(CR - 0.07, 0.03, 0.01, 48).rotateX(Math.PI / 2).translate(CX, CY, CZ0 + CH - 0.012), M.capTop, { edges: false });
  const vent = [placed(new THREE.BoxGeometry(0.62, 0.035, 0.012), { pos: [CX, CY, CZ0 + CH + 0.006], rotZ: Math.PI / 4 }), placed(new THREE.BoxGeometry(0.62, 0.035, 0.012), { pos: [CX, CY, CZ0 + CH + 0.006], rotZ: -Math.PI / 4 })];
  addMesh(capacitor, mergeGeometries(vent), M.black, { edges: false });

  /* ── THE TRANSISTOR: a TO-220 standing on its three legs, its broad face toward the camera's side (−x), its TAB behind ── */
  // a true TO-220 (body 10 × 9 × 4.5 mm, its tab 6 mm above): the real size, which reads in the fan
  const QX = 1.33, QY = 18.85, QZ0 = BF + 0.3, QH = 0.9, QW = 1.0, QT = 0.42, TABH = 0.6;
  addMesh(transistor, box(QT, QW, QH, 0.035).translate(QX, QY, QZ0 + QH / 2), M.bridgeBody, { edgeOpacity: 0.6, edgeWidth: 1.8 });
  const tabShape = rrect(QW, QH + TABH, 0.05);
  tabShape.holes.push(new THREE.Path().absarc(0, (QH + TABH) / 2 - 0.3, 0.18, 0, TAU, true));
  addMesh(transistor, plate(tabShape, 0.12, { bevel: 0.015 }).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(QX + QT / 2, QY, QZ0 + (QH + TABH) / 2), M.tab, { edges: false });
  const qLegs = [];
  for (const dy of [-0.254, 0, 0.254]) qLegs.push(placed(box(0.07, 0.09, 0.32, 0.012), { pos: [QX, QY + dy, BF + 0.16] }));
  addMesh(transistor, mergeGeometries(qLegs), M.pad, { edges: false });
  // (pass 4) its presentation in the fan: legs down, tab up (local +z → world +y), the black face toward az −35 (local −x)
  const Q_ID = new THREE.Quaternion();
  const Q_TO220 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, (55 * Math.PI) / 180, 0, "YXZ"));

  /* ── THE TRANSFORMER: EE ferrite core, two copper windings and their tape, dark bobbin cheeks ── */
  const TX = 0.75, TY = 20.95, TZ = 2.25, TW = 2.2, TH = 1.7, TD = 0.9, LEG = 0.28, SLAB = 0.26;
  const coreGeos = [
    placed(box(TW, LEG, TD, 0.04), { pos: [0, TH / 2 - LEG / 2, 0] }),
    placed(box(TW, LEG, TD, 0.04), { pos: [0, -TH / 2 + LEG / 2, 0] }),
    placed(box(SLAB, TH, TD, 0.04), { pos: [-TW / 2 + SLAB / 2, 0, 0] }),
    placed(box(SLAB, TH, TD, 0.04), { pos: [TW / 2 - SLAB / 2, 0, 0] }),
  ];
  const coreG = new THREE.Group(); // it trembles (buzz)
  coreG.position.set(TX, TY, TZ);
  transformer.add(coreG);
  const coreMesh = addMesh(transformer, mergeGeometries(coreGeos), M.ferrite, { edgeOpacity: 0.4, edgeWidth: 1.8 });
  coreG.add(coreMesh);
  // the line where the two E halves meet, across both outer legs
  const seam = [placed(new THREE.BoxGeometry(0.022, LEG + 0.004, TD + 0.004), { pos: [0, TH / 2 - LEG / 2, 0] }), placed(new THREE.BoxGeometry(0.022, LEG + 0.004, TD + 0.004), { pos: [0, -TH / 2 + LEG / 2, 0] })];
  coreG.add(addMesh(transformer, mergeGeometries(seam), M.black, { edges: false }));
  const wx0 = -TW / 2 + SLAB + 0.03, wx1 = TW / 2 - SLAB - 0.03, wmid = (wx0 + wx1) / 2, WR = 0.52;
  const primary = addMesh(transformer, windingGeo(wx0, wmid - 0.055, WR, 8), M.copper, { edges: false });
  const secondary = addMesh(transformer, windingGeo(wmid + 0.055, wx1, WR, 6), M.copper2, { edges: false });
  const tape = addMesh(transformer, cyl(WR + 0.05, 0.11, 0.015, 48).rotateZ(Math.PI / 2), M.tape, { edges: false });
  const cheeks = addMesh(transformer, mergeGeometries([placed(cyl(WR + 0.06, 0.035, 0.008, 48), { pos: [wx0 - 0.005, 0, 0], rotZ: Math.PI / 2 }), placed(cyl(WR + 0.06, 0.035, 0.008, 48), { pos: [wx1 + 0.005, 0, 0], rotZ: Math.PI / 2 })]), M.bobbin, { edges: false });
  for (const m of [primary, secondary, tape, cheeks]) m.position.set(TX, TY, TZ);
  tape.position.x = TX + wmid;
  // the bobbin's pins down to the board
  const bPins = [];
  for (const x of [-0.7, -0.35, 0.35, 0.7]) bPins.push(placed(new THREE.CylinderGeometry(0.03, 0.03, TZ - TD / 2 - BF, 8), { pos: [TX + x, TY - TH / 2 + 0.12, (TZ - TD / 2 + BF) / 2], rotX: Math.PI / 2 }));
  addMesh(transformer, mergeGeometries(bPins), M.pad, { edges: false });

  /* ── THE CONTROLLER: an SOIC-8 lying on the board, eight gull-wing legs, its pin-1 dimple; lit (`heart`) ── */
  const KX = 0.15, KY = 18.75, KZ = BF + 0.03 + 0.075;
  addMesh(controller, box(0.5, 0.4, 0.15, 0.02).translate(KX, KY, KZ), M.black, { edgeOpacity: 0.5, edgeWidth: 1.8 });
  const kLegs = [];
  for (const sy of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = KX - 0.19 + i * 0.127;
    kLegs.push(placed(box(0.05, 0.12, 0.025, 0.006), { pos: [x, KY + sy * 0.24, KZ - 0.02] }));
    kLegs.push(placed(box(0.05, 0.03, 0.08, 0.006), { pos: [x, KY + sy * 0.3, BF + 0.03] }));
  }
  addMesh(controller, mergeGeometries(kLegs), M.pad, { edges: false });
  const dieMat = glow(BRAND.veille, 0);
  const die = new THREE.Mesh(plate(rrect(0.3, 0.2, 0.03), 0.006, { bevel: 0.002 }).translate(KX + 0.02, KY, KZ + 0.076), dieMat);
  controller.add(die);
  controller.userData.part.mats.add(dieMat);
  addMesh(controller, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 12).rotateX(Math.PI / 2).translate(KX - 0.17, KY - 0.11, KZ + 0.077), M.capStripe, { edges: false });
  const spot = spotTexture();
  const heartHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, color: cVei, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
  heartHalo.position.set(KX, KY, KZ + 0.12);
  heartHalo.scale.set(1.1, 1.1, 1);
  controller.add(heartHalo);
  // the light that follows the controller out (the best-lit thing of the exploded view): warm white, short reach
  const kLight = new THREE.PointLight(0xfff0dc, 0, 5.5, 2);
  kLight.position.set(KX - 0.9, KY + 0.9, KZ + 1.7);
  controller.add(kLight);
  // two smaller keys for the two small black parts out in the fan (the bridge, the transistor): a highlight on their epoxy,
  // their edges off the dark room — weaker than the controller's
  const bLight = new THREE.PointLight(0xfff0dc, 0, 3.2, 2);
  bLight.position.set(BRX - 0.7, BRY + 0.9, BRZ + 1.2);
  bridge.add(bLight);
  const qLight = new THREE.PointLight(0xfff0dc, 0, 3.6, 2); // the trio's (act 3, the shell ajar)
  qLight.position.set(QX - 1.1, QY + 0.7, QZ0 + QH + 0.9);
  transistor.add(qLight);
  const qKey = new THREE.PointLight(0xfff0dc, 0, 9, 2); // pass 4, the fan's: a soft key from the camera's side and above the turned TO-220, never a hot spot
  // placed so that, once the part is turned and grown (1.8), it stands in front, a little left and above: (−2.2, 0.6, 2.6) cm
  qKey.position.set(-2.2, 0.6, 2.6).multiplyScalar(1 / 1.8).applyQuaternion(Q_TO220.clone().invert()).add(new THREE.Vector3(QX, QY, QZ0 + QH / 2));
  transistor.add(qKey);

  // (retouche 15/12) the centre each part swells about in the fan (plan.js EXPLODE `grow`): the part's own body
  const GROW_AT = {
    transformer: [TX, TY, TZ], transistor: [QX, QY, QZ0 + QH / 2], capacitor: [CX, CY, CZ0 + CH / 2],
    bridge: [BRX, BRY, BRZ], controller: [KX, KY, KZ],
  };

  /* ── THE USB-C RECEPTACLE on its little daughter board ── */
  const UZ0 = 3.07, UL = 0.7;
  addMesh(usb, plate(rrect(0.89, 0.32, 0.16), UL, { bevel: 0.025 }).translate(AX, AY, UZ0), M.nickel, { edges: false });
  addMesh(usb, plate(rrect(0.78, 0.22, 0.11), 0.01, { bevel: 0.003 }).translate(AX, AY, UZ0 + UL + 0.002), M.portDark, { edges: false });
  addMesh(usb, box(0.5, 0.06, 0.02, 0.008).translate(AX, AY, UZ0 + UL + 0.01), M.portTongue, { edges: false });
  addMesh(usb, box(1.5, 0.72, 0.08, 0.03).translate(AX, AY - 0.05, UZ0 - 0.05), M.board, { edgeOpacity: 0.35, edgeWidth: 1.8 });

  /* ── THE CURRENT: instanced segments — a dark conductor, veille pulses over it ── */
  // points: [part, x, y, z] (where they stand assembled; they follow their part)
  const FP = [
    [front, -0.95, 20, -1.9], [front, -0.95, 20, 0.95], [board, -0.95, 20, BF + 0.03], [board, -0.95, 19.45, BF + 0.03], // 0-3
    [bridge, BRX, BRY, BRZ + 0.17], [board, -1.7, 18.85, BF + 0.03], [board, -1.7, 20.3, BF + 0.03], [capacitor, CX, CY - CR - 0.02, CZ0 + 0.3], // 4-7
    [board, -0.45, 19.7, BF + 0.03], [board, 0.85, 19.7, BF + 0.03], [transistor, QX, QY, BF + 0.02], // 8-10 (10: the middle leg's foot)
    [transformer, 0.9, 19.75, 2.95], [transformer, TX + (wx0 + wmid) / 2, TY - 0.3, TZ + WR + 0.06], // 11-12
    [transformer, TX + (wmid + wx1) / 2, TY - 0.3, TZ + WR + 0.06], [transformer, TX + 0.45, 19.95, 2.9], [usb, 0.5, 19.72, 3.0], [usb, 0.0, 19.75, 3.74], // 13-16
    [controller, KX, KY, KZ + 0.09], [board, 0.75, 18.75, BF + 0.03], [transistor, QX - 0.03, QY - 0.25, BF + 0.2], // 17-19
  ];
  // the board waypoints (assembled, the current follows the tracks) slide onto the straight link between two parts as the
  // charger opens: in the exploded view the current goes part to part — pins, bridge, capacitor, transistor, transformer, USB
  const VIA = { 3: [2, 4, 0.5], 5: [4, 7, 0.33], 6: [4, 7, 0.66], 8: [7, 10, 0.33], 9: [7, 10, 0.66], 11: [10, 12, 0.5], 14: [13, 15, 0.5], 18: [17, 19, 0.5] };
  const VIA_I = Object.keys(VIA).map(Number);
  const AC_OUT = [-0.6, 21.1, BRZ]; // where the AC turns toward the bridge in the open charger (z follows the bridge out)
  const fpos = FP.map(() => new THREE.Vector3());
  // sections: [from, to, instances, kind, path, kept open]   kind: 0 the sine (AC), 1 pulses (DC), 2 the bars (chop), 3 pulses by packets, 4 the command
  const SEC = [
    [0, 1, 18, 0, 0, 1], [1, 2, 8, 0, 0, 1], [2, 3, 16, 0, 0, 1], [3, 4, 16, 0, 0, 1],
    [4, 5, 6, 1, 0, 1], [5, 6, 10, 1, 0, 1], [6, 7, 6, 1, 0, 1], [7, 8, 8, 1, 0, 0], [8, 9, 10, 1, 0, 0], [9, 10, 8, 1, 0, 0],
    [10, 11, 9, 2, 0, 1], [11, 12, 7, 2, 0, 1], // (pass 4) the chopped pulses: travelling blobs, one per instance
    [13, 14, 6, 3, 1, 0], [14, 15, 6, 3, 1, 0], [15, 16, 6, 3, 1, 0],
    [17, 18, 6, 4, 2, 0], [18, 19, 6, 4, 2, 0],
  ];
  const NI = SEC.reduce((n, s) => n + s[2], 0);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 8, 1, false);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  const dashes = new THREE.InstancedMesh(unitCyl, dashMat, NI);
  const wires = new THREE.InstancedMesh(unitCyl, nofinish(solid(0x15181b, { rough: 0.5 })), NI);
  for (const im of [dashes, wires]) {
    im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    body.add(im);
  }
  dashes.renderOrder = 4;
  const cTmp = new THREE.Color(0, 0, 0);
  for (let i = 0; i < NI; i++) dashes.setColorAt(i, cTmp);
  const secLen = new Float32Array(SEC.length), secS0 = new Float32Array(SEC.length);
  const waveEnd = { s: 0 };
  const VIEWISH = new THREE.Vector3(-0.6, 0.35, 0.72).normalize();
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vD = new THREE.Vector3(), vPerp = new THREE.Vector3(), vMid = new THREE.Vector3();
  const qT = new THREE.Quaternion(), mT = new THREE.Matrix4(), sT = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0);
  const eJolt = new THREE.Euler();
  const placeSeg = (im, i, a, b, r, lenScale = 1) => {
    vD.subVectors(b, a);
    const L = vD.length();
    if (L < 1e-5) {
      sT.set(0, 0, 0);
    } else {
      vD.multiplyScalar(1 / L);
      sT.set(r, L * lenScale, r);
    }
    qT.setFromUnitVectors(UPY, L < 1e-5 ? UPY : vD);
    vMid.addVectors(a, b).multiplyScalar(0.5);
    mT.compose(vMid, qT, sT);
    im.setMatrixAt(i, mT);
  };

  /* ── THE RINGS of the whine: quads with a radial profile (a sharp core, a soft edge), in the wall's plane ── */
  // (pass 4) no longer flat on the wall: THE WAVEFRONTS, spheres that leave the shell into the air. A fresnel rim: a fine line
  // where the sphere turns away (its silhouette, whatever the camera), a faint body; the wall hides their back half. Seen from
  // inside (the camera within a front), the front faces are culled: it simply passes the lens.
  const ringU = [], rings = [];
  const ringGeo = new THREE.SphereGeometry(1, 96, 48);
  const WAVE_REACH = Math.min(RING.reach, 13);
  for (let i = 0; i < RING.keep; i++) {
    const u = { uColor: { value: new THREE.Color() }, uR: { value: 3 }, uA: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
      vertexShader: /* glsl */ `varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uR, uA; varying vec3 vN, vV;
        void main(){
          float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
          float line = smoothstep(0.80, 0.975, g);
          float body = 0.10 * g * g;
          float a = (line + body) * uA;
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.renderOrder = 5;
    m.frustumCulled = false;
    group.add(m);
    rings.push(m);
    ringU.push(u);
  }

  /* ── THE HEAT: the shell's paint warms, a signal ripple at its edges; the wisp; the spark at the socket's face ── */
  const hotU = { uColor: { value: new THREE.Color(BRAND.signal).multiplyScalar(1.15) }, uHot: { value: 0 }, uTime: { value: 0 } };
  const hotMesh = new THREE.Mesh(box(B.w + 0.05, B.h + 0.05, B.z[1] - B.z[0] + 0.05, B.r + 0.02).translate(AX, AY, zMid), new THREE.ShaderMaterial({
    uniforms: hotU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uHot, uTime; varying vec3 vN, vV, vP;
      void main(){
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float rip = 0.55 + 0.45 * sin(vP.y * 3.1 + vP.x * 1.3 - uTime * 1.7) * sin(vP.x * 2.2 - vP.z * 1.4 + uTime * 1.1);
        float a = clamp(uHot * (0.35 + 0.9 * pow(g, 1.4)) * rip, 0.0, 0.85);
        gl_FragColor = vec4(uColor, a);
      }`,
  }));
  hotMesh.renderOrder = 6;
  hotMesh.material.blending = THREE.NormalBlending;
  hotMesh.visible = false;
  body.add(hotMesh);
  // THE WISP: two thin filaments that curl up the wall from the charger's top edge (never puffs): a quad turned to the camera
  // round the world's up, a filament profile in the fragment (narrow at the root, widening and fading as it climbs)
  const smokeU = { uAmt: { value: 0 }, uTime: { value: 0 }, uLit: { value: new THREE.Color(0xefe5d6) }, uDark: { value: new THREE.Color(0x8d8780) } };
  const smokeMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
    uniforms: smokeU, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        vec3 side = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
        c.xyz += side * position.x * length(modelMatrix[0].xyz) + up * position.y * length(modelMatrix[1].xyz);
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uTime; uniform vec3 uLit, uDark; varying vec2 vUv;
      float fil(float x, float y, float ph, float k){
        float c = (0.06 + 0.42 * y) * sin(y * 5.2 * k - uTime * 1.25 + ph) + 0.16 * y * y * sin(y * 10.5 - uTime * 2.0 + 1.7 * ph);
        float w = 0.03 + 0.17 * y;
        float d = (x - c) / w;
        return exp(-d * d);
      }
      void main(){
        float x = vUv.x * 2.0 - 1.0, y = vUv.y;
        float puff = 0.6 + 0.4 * sin(y * 8.5 - uTime * 2.3);
        float a = (fil(x, y, 0.0, 1.0) + 0.55 * fil(x, y, 2.3, 0.8)) * puff;
        a *= smoothstep(0.0, 0.05, y) * pow(1.0 - y, 1.5) * uAmt * 1.3;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(uLit, uDark, 0.5 * y), clamp(a, 0.0, 0.85));
      }`,
  }));
  smokeMesh.position.set(0.3, 22.15, 2.3);
  smokeMesh.scale.set(4.2, 13, 1);
  smokeMesh.renderOrder = 7;
  smokeMesh.frustumCulled = false;
  smokeMesh.visible = false;
  group.add(smokeMesh);
  // passe 6, THE SHIMMER: the air above the shell trembles — a camera-facing sheet (the wisp's billboard) drawn as schlieren:
  // thin bands, a touch lighter and a touch darker than what is behind, that waver and rise. Ink, never a glow
  const shimU = { uAmt: { value: 0 }, uTime: { value: 0 } };
  const shimMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
    uniforms: shimU, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: smokeMesh.material.vertexShader,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uTime; varying vec2 vUv;
      void main(){
        float x = vUv.x * 2.0 - 1.0, y = vUv.y;
        float wob = 0.55 * sin(y * 9.0 - uTime * 3.4) + 0.3 * sin(y * 17.0 - uTime * 5.1 + 1.3);
        float n = sin((x + wob * (0.06 + 0.18 * y)) * 30.0 + sin(y * 6.0 - uTime * 2.2) * 1.4);
        float env = exp(-x * x / (0.28 + 0.5 * y)) * smoothstep(0.0, 0.1, y) * pow(1.0 - y, 1.2);
        float band = smoothstep(0.55, 0.97, abs(n));
        float a = band * env * uAmt * 0.34;
        if (a < 0.004) discard;
        gl_FragColor = vec4(n > 0.0 ? vec3(0.96, 0.96, 0.94) : vec3(0.02, 0.025, 0.035), a);
      }`,
  }));
  shimMesh.scale.set(5.6, 9, 1);
  shimMesh.renderOrder = 7;
  shimMesh.frustumCulled = false;
  shimMesh.visible = false;
  group.add(shimMesh);
  const SPARK = [-2.5, 20.4, 1.35]; // in the gap between the charger and the socket's face, on its LEFT side (seen from az −40 … −80, above the subtitles)
  // the pop: a camera-facing quad (the wisp's billboard), a hot core and a soft halo, drawn over the frame (no depth test)
  const sparkU = { uCol: { value: new THREE.Color(1, 0.6, 0.3) }, uA: { value: 0 } };
  const sparkCore = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: sparkU, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false,
    vertexShader: smokeMesh.material.vertexShader,
    fragmentShader: /* glsl */ `
      uniform vec3 uCol; uniform float uA; varying vec2 vUv;
      void main(){
        vec2 q = vUv * 2.0 - 1.0; float r2 = dot(q, q);
        float core = exp(-r2 * 22.0), halo = 0.5 * exp(-r2 * 4.5);
        float a = uA * (core + halo);
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(uCol, vec3(1.0, 0.82, 0.66), 0.55 * core), clamp(a, 0.0, 1.0)); // signal orange, a hot centre
      }`,
  }));
  sparkCore.renderOrder = 8;
  sparkCore.frustumCulled = false;
  sparkCore.position.set(...SPARK);
  sparkCore.visible = false;
  group.add(sparkCore);
  const sparkMat = glow(BRAND.signal, 2.2, { opacity: 0 });
  sparkMat.transparent = true;
  sparkMat.depthTest = false; // the pop reads over the socket's frame and the charger's lower edge (p8: hidden with the test on)

  const bits = [], bitDir = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 1, 6), sparkMat);
    b.visible = false;
    b.renderOrder = 8;
    group.add(b);
    bits.push(b);
    const a = -0.4 * Math.PI - i * 0.21 * Math.PI + (R() - 0.5) * 0.25;
    bitDir.push([Math.cos(a), Math.sin(a), 0.35 + 0.4 * R()]);
  }

  // (retouche 15/12) THE ARC of the crackle: a jagged bolt jumping from the charger's left edge to the socket's face (≈ 3 cm,
  // two shapes that alternate pop after pop), signal orange; and THE FLASH it throws on the shell (a light always there, 0 off)
  const arcMat = glow(BRAND.ink, 3.2, { opacity: 0 }); // passe 6: a white-hot thread, not a flat orange zigzag (the flash stays signal)
  arcMat.transparent = true;
  arcMat.depthTest = false;
  const arcs = [];
  const YAX = new THREE.Vector3(0, 1, 0), aA = new THREE.Vector3(), aB = new THREE.Vector3();
  for (const sz of [1, -1]) {
    const pts = [[-2.25, 19.3, 1.6], [-2.7, 19.9, 1.35 - 0.25 * sz], [-2.4, 20.5, 1.4 + 0.3 * sz], [-2.9, 21.1, 1.35 - 0.2 * sz], [-2.45, 21.6, 1.35 + 0.2 * sz], [-2.8, 22.1, 1.1]];
    const arc = new THREE.Group();
    for (let i = 0; i + 1 < pts.length; i++) {
      aA.set(...pts[i]);
      aB.set(...pts[i + 1]);
      const L = aA.distanceTo(aB);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 6), arcMat);
      seg.position.copy(aA).add(aB).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(YAX, aB.sub(aA).normalize());
      seg.renderOrder = 9;
      seg.frustumCulled = false;
      arc.add(seg);
    }
    arc.visible = false;
    group.add(arc);
    arcs.push(arc);
  }
  const sparkLight = new THREE.PointLight(BRAND.signal, 0, 9, 2);
  sparkLight.position.set(SPARK[0] - 0.6, SPARK[1] + 0.4, SPARK[2] + 1.2);
  group.add(sparkLight);

  // (pass 4) THE DREAD (`dread`): « tu penses au feu » — a glow that rises from under and behind the charger, an ember at the
  // plug's lower edge, the wisp backlit. All of it in proportion to `dread`: a thought, gone the instant it goes.
  const EMBER = [-2.15, 17.75, 1.2]; // the lower left corner of the body, against the faceplate (seen from az −30 … −90)
  const emberU = { uCol: { value: new THREE.Color(1, 0.42, 0.16) }, uA: { value: 0 } };
  const ember = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: emberU, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false,
    vertexShader: smokeMesh.material.vertexShader, fragmentShader: sparkCore.material.fragmentShader,
  }));
  ember.renderOrder = 8;
  ember.frustumCulled = false;
  ember.position.set(...EMBER);
  ember.visible = false;
  group.add(ember);
  // the glow on the faceplate and the wall, under and behind the body: a warm halo, brighter low, that climbs and breathes
  const dreadU = { uCol: { value: new THREE.Color(BRAND.signal) }, uA: { value: 0 }, uTime: { value: 0 } };
  const dreadGlow = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), new THREE.ShaderMaterial({
    uniforms: dreadU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCol; uniform float uA, uTime; varying vec2 vP;
      void main(){
        vec2 q = vec2(vP.x / 3.6, (vP.y + 2.6) / 4.2);
        float r2 = dot(q, q);
        float heat = 0.75 + 0.25 * sin(vP.y * 2.1 - uTime * 3.3 + sin(vP.x * 1.7 + uTime * 1.3));
        float a = uA * exp(-r2 * 1.6) * heat * (1.0 - 0.45 * smoothstep(-2.0, 4.0, vP.y));
        if (a < 0.003) discard;
        gl_FragColor = vec4(uCol * a, 1.0);
      }`,
  }));
  dreadGlow.position.set(AX, AY, 1.25);
  dreadGlow.renderOrder = 2;
  dreadGlow.frustumCulled = false;
  dreadGlow.visible = false;
  group.add(dreadGlow);
  const dreadLight = new THREE.PointLight(BRAND.signal, 0, 14, 2);
  dreadLight.position.set(AX - 0.6, AY - 3.4, 1.6);
  group.add(dreadLight);
  const smokeLitBase = smokeU.uLit.value.clone(), smokeBack = new THREE.Color(1.0, 0.6, 0.42);

  /* ── THE CABLE: a tube rebuilt in place, its two overmoulds, its glass twin and its thread ── */
  // control points: plugged (S0), the end slid to the table's front edge (S1), fallen down the front (S2)
  const S0 = [
    [0, 20, 5.8], [0, 20, 6.7], [0.5, 17.6, 8.7], [2.7, 11.8, 12.0], [CABLE.low[0], CABLE.low[1], CABLE.low[2]], [9.6, 13.5, 23.5],
    [12.2, 29, 33], [13.4, 43.5, 38.4], [13.8, 50.12, 39.3], [15.3, 50.18, 38.6], [17.2, 50.18, 33.4], [18.35, 50.3, 30.4], [PHONE.port[0] - 1.7, PHONE.port[1], PHONE.port[2]],
  ];
  const S1 = S0.map((p) => p.slice());
  S1[9] = [14.7, 50.18, 39.9]; S1[10] = [15.7, 50.18, 40.9]; S1[11] = [16.6, 50.18, 41.6]; S1[12] = [17.3, 50.2, 42.0];
  const S2 = S0.map((p) => p.slice());
  S2[7] = [13.3, 43.5, 40.6]; S2[8] = [13.82, 50.08, 42.18]; S2[9] = [15.0, 48.6, 42.75]; S2[10] = [15.6, 38, 43.2]; S2[11] = [15.9, 22, 43.7];
  S2[12] = [CABLE.hang[0], CABLE.hang[1], CABLE.hang[2]];
  const NC = S0.length, ctrl = S0.map(() => new THREE.Vector3());
  const NS = NC - 1, SPS = 20, K = NS * SPS + 1;
  const coef = new Float32Array(NS * 12), samp = new Float32Array(K * 3), cum = new Float32Array(K);
  const NR = 140, RS = 10; // rings along the cable, segments around it
  const cpos = new Float32Array((NR + 1) * (RS + 1) * 3), cnor = new Float32Array((NR + 1) * (RS + 1) * 3), cuv = new Float32Array((NR + 1) * (RS + 1) * 2);
  const idx = [];
  for (let j = 0; j <= NR; j++) for (let k = 0; k <= RS; k++) {
    cuv[(j * (RS + 1) + k) * 2] = j / NR;
    cuv[(j * (RS + 1) + k) * 2 + 1] = k / RS;
    if (j < NR && k < RS) {
      const a = j * (RS + 1) + k, b = a + RS + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const cgeo = new THREE.BufferGeometry();
  cgeo.setAttribute("position", new THREE.BufferAttribute(cpos, 3).setUsage(THREE.DynamicDrawUsage));
  cgeo.setAttribute("normal", new THREE.BufferAttribute(cnor, 3).setUsage(THREE.DynamicDrawUsage));
  cgeo.setAttribute("uv", new THREE.BufferAttribute(cuv, 2));
  cgeo.setIndex(idx);
  cgeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(10, 30, 25), 60);
  const cableG = new THREE.Group();
  group.add(cableG);
  const cableMesh = new THREE.Mesh(cgeo, M.cable);
  cableMesh.castShadow = true;
  cableMesh.receiveShadow = true;
  cableMesh.frustumCulled = false;
  cableG.add(cableMesh);
  const cableGlassMat = glassMat();
  const cableGlass = new THREE.Mesh(cgeo, cableGlassMat);
  cableGlass.frustumCulled = false;
  asShell(cableGlass, 20);
  cableGlass.visible = false;
  cableG.add(cableGlass);
  const threadU = { uDark: { value: new THREE.Color(0x101214) }, uLit: { value: cVei.clone().multiplyScalar(1.9) }, uL: { value: 60 }, uPhase: { value: 0 }, uLam: { value: 0.9 }, uAmt: { value: 1 }, uShrink: { value: 0.1 } };
  const thread = new THREE.Mesh(cgeo, new THREE.ShaderMaterial({
    uniforms: threadU,
    vertexShader: /* glsl */ `uniform float uShrink; varying float vS; void main(){ vS = uv.x; vec3 p = position - normal * uShrink; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uDark, uLit; uniform float uL, uPhase, uLam, uAmt; varying float vS;
      void main(){ float ph = vS * uL / uLam - uPhase; float b = pow(clamp(0.5 + 0.5 * cos(6.2831853 * ph), 0.0, 1.0), 2.5); gl_FragColor = vec4(uDark + uLit * b * uAmt, 1.0); }`,
  }));
  thread.frustumCulled = false;
  thread.visible = false;
  cableG.add(thread);
  // the overmoulds: the charger's (in the body: it follows `pull`) and the phone's (it follows the cable's end)
  const omGeo = box(1.12, 0.62, CABLE.overmould, 0.26);
  const omC = new THREE.Mesh(omGeo, M.cable);
  omC.position.set(AX, AY, B.z[1] + CABLE.overmould / 2 + 0.01);
  omC.castShadow = omC.receiveShadow = true;
  body.add(omC);
  const omCGlass = new THREE.Mesh(omGeo, glassMat());
  omCGlass.position.copy(omC.position);
  asShell(omCGlass, 20);
  omCGlass.visible = false;
  body.add(omCGlass);
  const omEnd = new THREE.Group();
  group.add(omEnd);
  const omEGeo = box(1.0, 0.56, 1.7, 0.24).translate(0, 0, 0.85); // along its local +z, from the cable's end
  const omE = new THREE.Mesh(omEGeo, M.cable);
  omE.castShadow = omE.receiveShadow = true;
  omEnd.add(omE);
  const nub = new THREE.Mesh(plate(rrect(0.83, 0.26, 0.13), 0.66, { bevel: 0.02 }).translate(0, 0, 1.7), M.nickel);
  omEnd.add(nub);
  const omEGlass = new THREE.Mesh(omEGeo, glassMat());
  asShell(omEGlass, 20);
  omEGlass.visible = false;
  omEnd.add(omEGlass);
  const cableGlassMats = [cableGlassMat, omCGlass.material, omEGlass.material];
  const cableGlassMeshes = [cableGlass, omCGlass, omEGlass];
  const cMid = anchor(group, ...CABLE.low), cEnd = anchor(group, ...PHONE.port);

  const vt = new THREE.Vector3(), vn = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), vp = new THREE.Vector3(), vq = new THREE.Vector3();
  const ZAX = new THREE.Vector3(0, 0, 1);
  const acc = new Float32Array(3);
  let lastPull = NaN, lastUnplug = NaN, cableL = 60;
  const segCoef = (i) => {
    // centripetal Catmull-Rom on [ctrl i, ctrl i+1], as a cubic per axis (Hermite form)
    const p1 = ctrl[i], p2 = ctrl[i + 1];
    const p0 = i > 0 ? ctrl[i - 1] : null, p3 = i + 2 < NC ? ctrl[i + 2] : null;
    const d1 = Math.max(1e-4, Math.sqrt(p1.distanceTo(p2)));
    const d0 = p0 ? Math.max(1e-4, Math.sqrt(p0.distanceTo(p1))) : d1;
    const d2 = p3 ? Math.max(1e-4, Math.sqrt(p2.distanceTo(p3))) : d1;
    for (let a = 0; a < 3; a++) {
      const x1 = p1.getComponent(a), x2 = p2.getComponent(a);
      const x0 = p0 ? p0.getComponent(a) : 2 * x1 - x2, x3 = p3 ? p3.getComponent(a) : 2 * x2 - x1;
      let t1 = (x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1;
      let t2 = (x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2;
      t1 *= d1;
      t2 *= d1;
      const o = i * 12 + a * 4;
      coef[o] = x1;
      coef[o + 1] = t1;
      coef[o + 2] = -3 * x1 + 3 * x2 - 2 * t1 - t2;
      coef[o + 3] = 2 * x1 - 2 * x2 + t1 + t2;
    }
  };
  const ringC = new Float32Array((NR + 1) * 3);
  function rebuildCable(pull, unplug) {
    const u = clamp01(unplug);
    const k1 = smooth(0, 0.45, u), k2 = u <= 0.45 ? 0 : Math.pow((u - 0.45) / 0.55, 1.6);
    for (let i = 0; i < NC; i++) {
      const a = S0[i], b = S1[i], c = S2[i];
      const x = a[0] + (b[0] - a[0]) * k1, y = a[1] + (b[1] - a[1]) * k1, z = a[2] + (b[2] - a[2]) * k1;
      ctrl[i].set(x + (c[0] - x) * k2, y + (c[1] - y) * k2, z + (c[2] - z) * k2);
    }
    const pz = Math.max(0, pull);
    ctrl[0].z += pz;
    ctrl[1].z += pz;
    ctrl[2].z += pz * 0.6;
    ctrl[3].z += pz * 0.2;
    for (let i = 0; i < NS; i++) segCoef(i);
    let L = 0;
    for (let s = 0; s < K; s++) {
      const i = Math.min(NS - 1, Math.floor(s / SPS)), t = s / SPS - i, o = i * 12;
      for (let a = 0; a < 3; a++) samp[s * 3 + a] = coef[o + a * 4] + t * (coef[o + a * 4 + 1] + t * (coef[o + a * 4 + 2] + t * coef[o + a * 4 + 3]));
      if (s > 0) L += Math.hypot(samp[s * 3] - samp[s * 3 - 3], samp[s * 3 + 1] - samp[s * 3 - 2], samp[s * 3 + 2] - samp[s * 3 - 1]);
      cum[s] = L;
    }
    cableL = L;
    let s = 0;
    for (let j = 0; j <= NR; j++) {
      const want = (L * j) / NR;
      while (s < K - 2 && cum[s + 1] < want) s++;
      const f = clamp01((want - cum[s]) / Math.max(1e-6, cum[s + 1] - cum[s]));
      for (let a = 0; a < 3; a++) ringC[j * 3 + a] = samp[s * 3 + a] + (samp[s * 3 + 3 + a] - samp[s * 3 + a]) * f;
    }
    // parallel transport along the rings
    for (let j = 0; j <= NR; j++) {
      const j0 = Math.max(0, j - 1), j1 = Math.min(NR, j + 1);
      vt.set(ringC[j1 * 3] - ringC[j0 * 3], ringC[j1 * 3 + 1] - ringC[j0 * 3 + 1], ringC[j1 * 3 + 2] - ringC[j0 * 3 + 2]).normalize();
      if (j === 0) {
        vn.crossVectors(vt, Math.abs(vt.y) > 0.9 ? ZAX : UPY).normalize();
      } else {
        vn.addScaledVector(vt, -vt.dot(vn)).normalize();
      }
      vb.crossVectors(vt, vn);
      vc.set(ringC[j * 3], ringC[j * 3 + 1], ringC[j * 3 + 2]);
      for (let k = 0; k <= RS; k++) {
        const ang = (TAU * k) / RS, ca = Math.cos(ang), sa = Math.sin(ang), o = (j * (RS + 1) + k) * 3;
        const nx = vn.x * ca + vb.x * sa, ny = vn.y * ca + vb.y * sa, nz = vn.z * ca + vb.z * sa;
        cnor[o] = nx; cnor[o + 1] = ny; cnor[o + 2] = nz;
        cpos[o] = vc.x + nx * CABLE.r; cpos[o + 1] = vc.y + ny * CABLE.r; cpos[o + 2] = vc.z + nz * CABLE.r;
      }
    }
    cgeo.attributes.position.needsUpdate = true;
    cgeo.attributes.normal.needsUpdate = true;
    // the phone's overmould: from the last ring, along the last tangent
    vp.set(ringC[NR * 3], ringC[NR * 3 + 1], ringC[NR * 3 + 2]);
    vq.set(ringC[NR * 3] - ringC[NR * 3 - 3], ringC[NR * 3 + 1] - ringC[NR * 3 - 2], ringC[NR * 3 + 2] - ringC[NR * 3 - 1]).normalize();
    omEnd.position.copy(vp);
    omEnd.quaternion.setFromUnitVectors(ZAX, vq);
    cEnd.position.copy(vp).addScaledVector(vq, 1.7);
    const jm = Math.round(NR * 0.42);
    cMid.position.set(ringC[jm * 3], ringC[jm * 3 + 1], ringC[jm * 3 + 2]);
  }

  /* ── the anchors ── */
  const A = {
    charger: anchor(back, AX, AY, zMid),
    port: anchor(back, AX, AY, B.z[1]),
    pins: anchor(front, AX, AY, CHARGER.boss.z[0]),
    back: anchor(back, AX, AY, B.z[1]),
    usb: anchor(usb, AX, AY, UZ0 + UL),
    transformer: anchor(transformer, TX, TY, TZ),
    coils: anchor(transformer, TX + wmid, TY, TZ + WR),
    core: anchor(transformer, TX, TY + TH / 2, TZ),
    transistor: anchor(transistor, QX, QY, QZ0 + QH / 2),
    capacitor: anchor(capacitor, CX, CY, CZ0 + CH / 2),
    bridge: anchor(bridge, BRX, BRY, BRZ),
    board: anchor(board, AX, AY, BF),
    controller: anchor(controller, KX, KY, KZ),
    track: anchor(board, 0.75, 18.75, BF + 0.02),
    cableMid: cMid,
    cableEnd: cEnd,
  };
  rebuildCable(0, 0);

  return {
    group, A,
    /** P: pull explode see flow chop gate burst ring whine buzz heart hot smoke cable unplug room mood dread shimmer (world.js FIRST). */
    update(P, time, px) {
      void px;
      const pull = Math.max(0, P.pull);
      const ex = clamp01(P.explode), see = clamp01(P.see), room = clamp01(P.room);
      // (pass 4) THE PACKET'S PULSE, read on `ring`: one kick per packet (0 → 1 → 0 over its « on » part), a small rebound after
      const fr0 = P.ring - Math.floor(P.ring);
      const kick = fr0 < PACKET.on ? Math.sin((Math.PI * fr0) / PACKET.on) : fr0 < PACKET.on + 0.3 ? -0.35 * Math.sin((Math.PI * (fr0 - PACKET.on)) / 0.3) : 0;
      const beat = Math.max(0, kick);
      const assembled = ex < 0.02 ? 1 : 0;
      const whine = clamp01(P.whine) * assembled;
      // THE JOLT: the body tilts about the socket's face, its direction turning packet after packet (≤ 2.3°: a few px at 270, no smear)
      const th = 0.04 * whine * (pull < 0.05 ? 1 : 0) * kick, ang = Math.floor(P.ring) * 2.39996;
      body.quaternion.setFromEuler(eJolt.set(th * Math.cos(ang), th * Math.sin(ang), 0));
      vA.set(AX, AY, 1.0).applyQuaternion(body.quaternion);
      body.position.set(AX - vA.x, AY - vA.y, 1.0 - vA.z + pull);
      const aw = awayOf(ex);
      for (const name in parts) {
        const e = EXPLODE.parts[name], o = e.off, k = explodeOf(ex, name), c = GROW_AT[name];
        const s = 1 + ((e.grow ?? 1) - 1) * k, w = e.away ? aw : 0, a = e.away ?? o;
        // (pass 4) along the pins' axis first (z runs with k), then out to its place in the fan (x, y a beat later)
        const kxy = smooth(0.12, 0.95, k);
        const part = parts[name];
        if (name === "transistor") part.quaternion.slerpQuaternions(Q_ID, Q_TO220, smooth(0.2, 0.9, k));
        // grown (and turned) about its own centre c: position = off + c − R·(s·c); the rear shell and the port then drop out
        part.scale.setScalar(s);
        part.position.set(o[0] * kxy + a[0] * w, o[1] * kxy + a[1] * w, o[2] * k + a[2] * w);
        if (c) part.position.add(vA.set(c[0], c[1], c[2])).sub(vB.set(c[0], c[1], c[2]).multiplyScalar(s).applyQuaternion(part.quaternion));
      }
      // the controller's key keeps its reach on the swollen chip (it is the most lit thing of the fan)
      const sK = parts.controller.scale.x;
      kLight.position.set(KX + (-0.9 / sK), KY + 0.9 / sK, KZ + 1.7 / sK);
      const open = see > 0.02 || ex > 0.02;
      for (let i = 0; i < inner.length; i++) inner[i].visible = open;

      // the shell: painted → X-ray glass. In the autopsy (room < 1) the white recedes a little: the inside leads
      const paint = 1 - smooth(0, 0.75, see);
      const quiet = 0.6 + 0.4 * room;
      const hot = clamp01(P.hot) * (ex < 0.02 ? 1 : 0);
      for (let i = 0; i < SHELLS.length; i++) {
        SHELLS[i].color.copy(shellBase).lerp(hotTint, 0.35 * hot).multiplyScalar(quiet);
        fade(SHELLS[i], paint);
      }
      for (let i = 0; i < PAINTED_MATS.length; i++) fade(PAINTED_MATS[i], paint);
      for (let i = 0; i < painted.length; i++) painted[i].visible = paint > 0.004;
      const gl = smooth(0.1, 1, see);
      for (let i = 0; i < twins.length; i++) {
        twins[i].mat.uniforms.uAmount.value = gl;
        twins[i].mesh.visible = gl > 0.004;
      }

      // the switching: in burst mode the gate follows the packets of `ring` (never `time`)
      const gate = clamp01(P.gate) * (1 - clamp01(P.burst) * (1 - packetOf(P.ring)));
      const chop = clamp01(P.chop);
      M.tab.emissive.copy(cVei).multiplyScalar(0.06 * chop * gate * (open ? 1 : 0)); // pass 4: a metal tab first, a hint of veille
      const heart = clamp01(P.heart);
      dieMat.color.copy(cVei).multiplyScalar(2.2 * heart);
      heartHalo.material.opacity = 0.55 * heart;
      heartHalo.visible = heart > 0.004;
      const kOut = explodeOf(ex, "controller");
      // the shell open, the inside still on its board (`explode` ≈ 0.35, act 3): THE TRIO lit where it sits
      const ajar = smooth(0.08, 0.3, ex) * (1 - smooth(0.36, 0.62, ex));
      const fanLit = 1.25 - 0.5 * room;
      kLight.intensity = 3.6 *  Math.max(kOut, 0.55 * ajar) * fanLit;
      bLight.intensity = 2.4 * explodeOf(ex, "bridge") * fanLit;
      qLight.intensity = 2.6 * 0.8 * ajar * fanLit;
      qKey.intensity = 0.18 * explodeOf(ex, "transistor") * fanLit; // 1.1 burned the tab white at 20.5 s (passe 4)
      kLight.visible = bLight.visible = qLight.visible = qKey.visible = ex > 0.02;

      // the vibration (exaggerated): on each packet the two windings pull together, the tape gives, the core trembles
      const shake = clamp01(P.buzz) * gate;
      primary.position.x = TX + 0.13 * shake;
      secondary.position.x = TX - 0.13 * shake;
      tape.scale.x = 1 - 0.85 * shake;
      coreG.position.set(TX + 0.012 * shake * Math.sin(time * 97), TY + 0.022 * shake * Math.sin(time * 131 + 1.3), TZ);

      // THE CURRENT
      const flow = clamp01(P.flow);
      const vis = (P.flow > 0.004 ? 1 : 0) * Math.max(see, smooth(0.72, 1, ex));
      dashes.visible = wires.visible = vis > 0.004;
      if (vis > 0.004) {
        for (let i = 0; i < FP.length; i++) {
          const f = FP[i];
          fpos[i].set(f[1], f[2], f[3]).multiplyScalar(f[0].scale.x).applyQuaternion(f[0].quaternion).add(f[0].position); // a grown (turned) part carries its points
        }
        const kv = smooth(0.38, 0.8, ex); // the inside leaves from 0.36: until then the current follows the board's tracks
        // the AC, opened: straight out of the pins through the board, then ACROSS to the bridge at its own depth (seen broadside
        // from the fan's poses: the sine reads, then the straight DC leaves the bridge)
        if (kv > 0) fpos[2].lerp(vB.set(AC_OUT[0], AC_OUT[1], AC_OUT[2] + EXPLODE.parts.bridge.off[2] * explodeOf(ex, "bridge")), kv);
        if (kv > 0) for (let j = 0; j < VIA_I.length; j++) {
          const i = VIA_I[j], v = VIA[i];
          vA.lerpVectors(fpos[v[0]], fpos[v[1]], v[2]);
          fpos[i].lerp(vA, kv);
        }
        acc[0] = acc[1] = acc[2] = 0;
        for (let s = 0; s < SEC.length; s++) {
          const sc = SEC[s];
          secS0[s] = acc[sc[4]];
          secLen[s] = fpos[sc[0]].distanceTo(fpos[sc[1]]);
          acc[sc[4]] += secLen[s];
          if (sc[3] === 0) waveEnd.s = acc[0];
        }
        const linkFade = 1 - smooth(0.45, 0.85, ex);
        const barLen = secLen[10] + secLen[11], barPh = (time * 3.0) % 1; // the chopped link (SEC 10, 11)
        const wAmp = 0.09 + 0.24 * kv, r = 0.022 + 0.06 * flow, k = 1.9 * (0.55 + 0.45 * flow) * vis, LAM = 0.7, V = 2.2, ph = (time * V) / LAM, LW = LAM + 0.35 * kv, phW = (time * V) / LW;
        let n = 0;
        for (let s = 0; s < SEC.length; s++) {
          const sc = SEC[s], ia = sc[0], ib = sc[1], cnt = sc[2], kind = sc[3], keep = sc[5] ? 1 : linkFade;
          const pa = fpos[ia], pb = fpos[ib];
          vD.subVectors(pb, pa);
          const segL = secLen[s];
          if (segL > 1e-5) vD.multiplyScalar(1 / segL);
          vPerp.crossVectors(vD, VIEWISH);
          if (vPerp.lengthSq() < 1e-6) vPerp.set(0, 1, 0);
          vPerp.normalize();
          for (let i = 0; i < cnt; i++, n++) {
            const u0 = i / cnt, u1 = (i + 1) / cnt;
            vA.lerpVectors(pa, pb, u0);
            vB.lerpVectors(pa, pb, u1);
            placeSeg(wires, n, vA, vB, r * 0.72 * keep);
            const sAbs = secS0[s] + segL * (u0 + u1) * 0.5;
            let b = 0, rr = r, ls = 1;
            if (kind === 0) {
              // the alternating current: a travelling sine round the wire, dying into the bridge
              const s0 = secS0[s] + segL * u0, s1 = secS0[s] + segL * u1, damp = s === 1 ? 1 - kv : 1; // no sine on the stub through the board
              const e0 = smooth(0, 0.5, s0) * (1 - smooth(waveEnd.s - 0.35, waveEnd.s, s0)) * wAmp * damp;
              const e1 = smooth(0, 0.5, s1) * (1 - smooth(waveEnd.s - 0.35, waveEnd.s, s1)) * wAmp * damp;
              vA.addScaledVector(vPerp, e0 * Math.sin(TAU * (s0 / LW - phW)));
              vB.addScaledVector(vPerp, e1 * Math.sin(TAU * (s1 / LW - phW)));
              b = 0.9;
              rr = r * 0.85;
              ls = 1.08;
            } else if (kind === 1) {
              b = 0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.cos(TAU * (sAbs / LAM - ph)), 2.5);
            } else if (kind === 2) {
              // (pass 4) the chopped current: blobs that TRAVEL from the transistor's leg into the primary (≤ 1/10 of their spacing
              // per frame); in burst mode each one carries the gate of the moment it left — packets and gaps that run to the windings
              const uc = (i + barPh) / cnt, hw = 0.24 / cnt;
              vA.lerpVectors(pa, pb, Math.max(0, uc - hw));
              vB.lerpVectors(pa, pb, Math.min(1, uc + hw));
              const sb = secS0[s] - secS0[10] + segL * uc;
              const gAt = clamp01(P.gate) * (1 - clamp01(P.burst) * (1 - packetOf(P.ring - (sb * 1.3) / Math.max(0.5, barLen))));
              b = 1.15 * chop * gAt * smooth(0, 0.05, sb) * (1 - smooth(barLen - 0.1, barLen, sb));
              rr = r * 1.7;
            } else if (kind === 3) {
              b = gate * (0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.cos(TAU * (sAbs / LAM - ph)), 2.5));
            } else {
              b = heart * (0.35 + 0.65 * gate) * (0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.cos(TAU * (sAbs / 0.5 - ph * 1.4)), 2));
            }
            placeSeg(dashes, n, vA, vB, rr * keep, ls);
            cTmp.copy(cVei).multiplyScalar(k * b * keep);
            dashes.setColorAt(n, cTmp);
          }
        }
        dashes.instanceMatrix.needsUpdate = true;
        dashes.instanceColor.needsUpdate = true;
        wires.instanceMatrix.needsUpdate = true;
      }

      // THE RINGS: one per packet, born on the shell, growing to RING.reach and fading; a little forward as they grow
      // (pass 4) the wavefronts: spheres from the body's middle, one per packet, out into the room as they fade
      cMix.copy(cVei).lerp(cSig, clamp01(P.mood));
      const cz = CHARGER.body.z[1] + pull, w = clamp01(P.whine);
      const fr = P.ring - Math.floor(P.ring);
      for (let i = 0; i < RING.keep; i++) {
        const age = fr + i;
        const u = clamp01(age / RING.keep);
        const s = CHARGER.radius + (WAVE_REACH - CHARGER.radius) * (1 - Math.pow(1 - u, 1.6));
        rings[i].position.set(AX, AY, cz - 1.4 + 0.12 * (s - CHARGER.radius));
        rings[i].scale.setScalar(s);
        ringU[i].uColor.value.copy(cMix).multiplyScalar(2.0);
        ringU[i].uA.value = w * smooth(0, 0.1, age) * (1 - u) * (1 - u) * (1 - 0.3 * u);
        rings[i].visible = w > 0.002;
      }
      // the light inside, through the seam and the USB-C slot: with each packet, while it whines and the shell is painted
      const leak = whine * (1 - see) * beat;
      seamMat.color.copy(cMix).multiplyScalar(2.3 * leak);
      seamMesh.visible = leak > 0.003;
      M.portDark.emissive.copy(cMix).multiplyScalar(0.9 * leak);

      // THE DREAD: the fire imagined — a glow from under and behind, an ember at the plug, the wisp backlit
      const dread = clamp01(P.dread || 0) * assembled;
      dreadGlow.visible = ember.visible = dread > 0.003;
      dreadU.uA.value = 0.85 * dread;
      dreadU.uTime.value = time;
      dreadLight.intensity = 7 * dread * (0.85 + 0.15 * Math.sin(time * 9.1) * Math.sin(time * 5.3));
      emberU.uA.value = Math.min(1, dread * (0.85 + 0.15 * Math.sin(time * 11.3 + 1.1)));
      ember.scale.set(0.8 + 1.2 * dread, 0.8 + 1.2 * dread, 1);

      // THE SHIMMER (passe 6): over the shell's top, following it out of the socket
      const shim = clamp01(P.shimmer || 0) * assembled;
      shimMesh.visible = shim > 0.003;
      shimU.uAmt.value = shim;
      shimU.uTime.value = time;
      shimMesh.position.set(AX, AY + B.h / 2 + 0.15, ZS + pull);
      // the brass pins lit, once they are out
      M.brass.emissive.copy(brassGlint).multiplyScalar(0.45 * smooth(2.2, 3.4, pull) * assembled * (1 - see));

      // THE HEAT
      hotMesh.visible = hot > 0.003;
      hotU.uHot.value = 0.5 * hot;
      hotU.uTime.value = time;
      const sm = clamp01(P.smoke) * (ex < 0.02 ? 1 : 0);
      const wisp = Math.max(sm, 0.6 * dread);
      smokeMesh.visible = wisp > 0.003;
      smokeMesh.position.z = 3.3 + pull; // retouche: off the faceplate's edge, against the dark room (seen from the window side)
      smokeU.uAmt.value = wisp;
      smokeU.uLit.value.copy(smokeLitBase).lerp(smokeBack, (0.6 * dread) / (wisp + 1e-4) * 0.8); // backlit by the dread's glow
      smokeU.uTime.value = time;
      // the spark: a short pop every ≈ 1.3 s (a crackle, not a blink), a few bits flung along the wall
      // a CRACKLE: three pops per 1.3 s (big, smaller, smallest) over an ember that glows in the gap as long as it smokes
      const sph = (time / 1.3 + 0.2308) % 1; // retouche: the big pop lands on « crépitement » (60.80)
      const p1 = sph < 0.09 ? Math.sin((Math.PI * sph) / 0.09) : 0;
      const p2 = sph > 0.33 && sph < 0.39 ? 0.7 * Math.sin((Math.PI * (sph - 0.33)) / 0.06) : 0;
      const p3 = sph > 0.58 && sph < 0.63 ? 0.5 * Math.sin((Math.PI * (sph - 0.58)) / 0.05) : 0;
      const pop = sm * Math.max(p1, p2, p3);
      const bph = sph < 0.33 ? sph / 0.09 : sph < 0.58 ? (sph - 0.33) / 0.06 : (sph - 0.58) / 0.05; // how far the bits have flown
      sparkCore.visible = sm > 0.01;
      sparkU.uA.value = Math.min(1, sm * (0.45 + 0.9 * pop));
      sparkU.uCol.value.setRGB(1, 0.5 + 0.25 * pop, 0.2 + 0.3 * pop);
      sparkCore.scale.set(1.1 + 2.2 * pop, 1.1 + 2.2 * pop, 1);
      sparkMat.opacity = pop;
      const big = Math.floor(time / 1.3 + 0.2308) % 2, arcOn = pop > 0.08 && sph < 0.4; // the bolt on the two bigger pops
      arcMat.opacity = Math.min(1, 1.3 * pop);
      arcs[0].visible = arcOn && big === 0;
      arcs[1].visible = arcOn && big === 1;
      sparkLight.intensity = sm * (0.2 + 5 * pop); // the flash on the shell (an ember's glow between pops)
      for (let i = 0; i < bits.length; i++) {
        const bt = bits[i], d = bitDir[i];
        bt.visible = pop > 0.01;
        if (!bt.visible) continue;
        const run = (0.2 + 1.6 * Math.min(1, bph)) * d[2];
        bt.position.set(SPARK[0] + d[0] * run * 0.6, SPARK[1] + d[1] * run * 0.6, SPARK[2] + 0.25 * run);
        bt.rotation.set(0, 0, Math.atan2(d[1], d[0]) - Math.PI / 2);
        bt.scale.set(1, 0.5 + 0.7 * d[2], 1);
      }

      // THE CABLE
      const showCable = P.cable > 0.5 && ex < 0.02;
      cableG.visible = omEnd.visible = omC.visible = showCable;
      omCGlass.visible = showCable && gl > 0.004;
      if (showCable) {
        if (pull !== lastPull || P.unplug !== lastUnplug) {
          rebuildCable(pull, P.unplug);
          lastPull = pull;
          lastUnplug = P.unplug;
        }
        fade(M.cable, paint);
        for (let i = 0; i < cableGlassMats.length; i++) {
          cableGlassMats[i].uniforms.uAmount.value = gl;
          cableGlassMeshes[i].visible = gl > 0.004 && (i !== 1 || showCable);
        }
        thread.visible = vis > 0.004 && gl > 0.004;
        threadU.uL.value = cableL;
        threadU.uPhase.value = (time * 2.2) / 0.9;
        threadU.uShrink.value = CABLE.r - (0.03 + 0.06 * flow);
        threadU.uAmt.value = vis * gate * (1 - clamp01(P.unplug));
      }
    },
  };
}
