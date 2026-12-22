// DOSSIER 082 — Le sapin qui s'embrase: where everything stands. No import. Centimetres, Y up.
//
// ONE FRAME for every place that holds a tree (salon, voisin, coupe): the origin on the floor, under the trunk; the back wall
// at z −150, the ceiling at 262; +z toward the camera. The neighbour's room is the same frame MIRRORED in x (window on the
// left, armchair and lamp on the right), another wall, another armchair. The tree itself is never mirrored.
// AZIMUTH (the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)), checked on the stubs' planche:
//   az 0 = from +z, facing the back wall; az −30 = from the LEFT (−x), az +30 = from the RIGHT (+x); el < 0 looks up.
export const DEG = Math.PI / 180;
export const SET = { SALON: 1, VOISIN: 2, LABO: 3, COULOIR: 4, COUPE: 5, AIGUILLE: 6, CHAISE: 7 };
export const SIZE = 12;

/** 081's tree, to the centimetre: 1.90 m, 7 turns of garland, 74 balls, the star. */
export const TREE = { h: 190, r: 62, low: 28 }; //     `low`: the lowest whorl; under it the trunk is bare and the foot is seen
export const ROOM = { wall: -150, side: 235, ceil: 262 };
export const WINDOW = { x: 104, y: 138, w: 96, h: 150 }; // yours; the neighbour's at −x
export const LAMP = [-72, 150, -124]; //                    the standard lamp; the neighbour's at −x

/** THE FOOT (coupe.js › buildPied, the same object in every place): a bowl of water, the trunk held by screws. */
export const PIED = { r: 17, rim: 18, inside: 14, low: 4 };
/** THE TRUNK: its cut at y0, in the bowl. `heart`: share of the radius that never carries water. The sapwood is the pale
 *  ring from `heart` to `sap`, right under the bark: THE WATER ONLY EVER GOES THERE. */
export const TRUNK = { y0: 7, r0: 5.2, r1: 0.8, heart: 0.55, sap: 0.9 };
export const waterY = (w) => PIED.low + (PIED.rim - 1.5 - PIED.low) * w; // `water` 0–1; the cut is under water above ≈ 0.25

/** THE OPENING (`explode` 0–1, laid on 1 s, linear): the cascade runs DOWN the tree, from the star to the cut. sapin.js moves
 *  the foliage (openLift, per whorl), coupe.js everything else (PIECES). Nothing swaps: at 0 the parts are in their place. */
export const OPEN = { tiers: 6, y0: 14, step: 32, base: 84, gap: 14, delay: 0.06, span: 0.3 };
export const ease3 = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const easeL = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; // the whorls: read while they rise
export const openLift = (y, o) => {
  const k = Math.min(5, Math.max(0, Math.floor((y - OPEN.y0) / OPEN.step)));
  return (OPEN.base + OPEN.gap * k) * easeL((o - (5 - k) * OPEN.delay) / OPEN.span);
};
export const OPEN_GLSL = /* glsl */ `
  uniform float uOpen;
  float ease3(float x) { x = 1.0 - clamp(x, 0.0, 1.0); return 1.0 - x * x * x; }
  float easeL(float x) { return smoothstep(0.0, 1.0, x); }
  float openLift(float y) { float k = clamp(floor((y - 14.0) / 32.0), 0.0, 5.0); return (84.0 + 14.0 * k) * easeL((uOpen - (5.0 - k) * 0.06) / 0.3); }
  float openLiftSoft(float y) { float k = clamp((y - 14.0) / 32.0 - 0.5, 0.0, 5.0); return (84.0 + 14.0 * k) * easeL((uOpen - (5.0 - k) * 0.06) / 0.3); }`;
/** The parts: [when it starts, how long, its travel in x, y, z]. `grow`: the trunk swells as the camera comes in (a magnifier). */
export const PIECES = {
  trunk: { at: 0.32, span: 0.36, by: [0, 30, 0], grow: 1.6 }, //    it leaves its foot, which stays on the floor with its water
  front: { at: 0.46, span: 0.36, by: [-24, 0, 14] }, //             (with the trunk) the front half swings away: the wood, open
  slice: { at: 0.56, span: 0.34, by: [0, 19, 4], tilt: 0.95 }, //   THE HEART: the cut, a disc of pale wood, turned to us
  bough: { at: 0.44, span: 0.4, by: [9, 0, 6] }, //                 (with the trunk)
  needle: { at: 0.6, span: 0.4, by: [2, 1, 3], grow: 10, turn: -1.1 }, //       (with the bough) one needle leaves its tip, hangs down (`turn`) and becomes giant
};
export const BOUGH = { y: 24, L: 40, yaw: -0.7 }; // the hero bough, on the trunk; at 1 the opened trunk stands from y 37 to ≈ 83

/** THE FIRE (sapin.js chars the needles with it, feu.js draws it): where it starts, when it reaches a point (`burn` 0–1). */
export const IGN = [-20, 58, 36], SPREAD = [0.0042, 0.0045, 0.006];
export const arrival = (x, y, z) => Math.hypot(x - IGN[0], z - IGN[2]) * SPREAD[0] + Math.max(y - IGN[1], 0) * SPREAD[1] + Math.max(IGN[1] - y, 0) * SPREAD[2];
export const ARRIVE = `float arrive(vec3 p) { vec3 d = p - vec3(${IGN.map((x) => x.toFixed(1)).join()}); return length(d.xz) * ${SPREAD[0]} + max(d.y, 0.0) * ${SPREAD[1]} + max(-d.y, 0.0) * ${SPREAD[2]}; }`;
export const radiusAt = (y) => TREE.r * Math.pow(Math.min(1, Math.max(0, 1 - (y - 12) / (TREE.h - 10))), 0.88) + 2;

/** THE TEST: two identical corners of a living room, open to us, a wall between them. Left: dry. Right: watered. */
export const LAB = { sec: [-72, 0, 0], vert: [72, 0, 0], wall: -110, half: 150, h: 236, front: 40 };
/** THE CORRIDOR: its own frame, the origin at the foot of the living room's door (left wall, its hinge at z 0). We look toward
 *  −z: the front door, open on the night. */
export const HALL = { x: [-58, 72], ceil: 250, door: { z: [-92, -8], h: 206 }, end: -430, exit: { x: [-38, 48], h: 212 }, tree: [6, 0, -545] };
/** THE NEEDLES (macro, their own frame, no scale): side by side, one above the other, their stalk at x −L/2. */
export const NEEDLE = { L: 40, r: 4.4, wet: 9, dry: -9 };
