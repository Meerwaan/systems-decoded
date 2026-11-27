// DOSSIER 059 — Canon à neige : WHERE EVERYTHING STANDS. Centimetres, y up. No import: model.js, gerbe.js, piste.js,
// world.js and the acts all read their numbers here, and nothing else decides a position.
//
// THE FRAME (verified on kit/lib/stage.js: the camera sits at t + d·(sin az·cos el, sin el, cos az·cos el)):
//   · the ORIGIN is the foot of the cannon's tower, on its concrete pad; y = 0 is the pad.
//   · the PISTE climbs toward +x (uphill, the crest, the floodlight) and falls toward −x (downhill, the valley, where the
//     fog comes from): its surface is y = groundAt(x) = x·tan(SLOPE). z runs across the piste (±PISTE.halfWidth).
//   · the cannon shoots DOWNHILL: its barrel points to −x, raised ELEV degrees above the horizontal. Its FRONT (the nozzle
//     ring, the mouth) faces −x, its BACK (the fan's grille) +x.
//   · AZIMUTH: az 0 puts the camera on the +z flank looking toward −z (the cannon side-on, mouth on the LEFT of the
//     picture); az −90 puts it on −x, IN FRONT of the mouth, looking uphill at the cannon (the hook); az +90 behind it,
//     looking downhill (the fog coming up from the valley). The key light comes from −x, +y, +z: film between −20 and −80.
//   · el < 0: the camera below its target, looking up (the hook, under the plume).
//
// SCALE. The cannon, the piste, the fog and the plume are at their TRUE scale (a fan gun on a 3 m tower, a 26 m throw).
// Three things are SCALE MODELS (no size is ever shown on them, `sources` says the picture reconstitutes): the hero drop
// (a real drop is under a millimetre: here DROP.r), the beads of « 1 g / 7 g » (BEADS) and the two piles of the comment
// (PILES) — the grains and flakes are drawn ≈ 50 times their size.
export const DEG = Math.PI / 180;

/* ───────────── the piste ───────────── */
export const SLOPE = 9; // degrees: the piste rises toward +x (≈ 16 %: a blue piste)
const TAN = Math.tan(SLOPE * DEG);
/** The height of the piste's surface at x (it does not depend on z: the piste is a plane, the pad is at the origin). */
export const groundAt = (x) => x * TAN;
export const PISTE = {
  halfWidth: 1800, //  the piste's two edges at z = ±1800 (the decorator's poles stand there)
  x0: -6500, //        downhill end of what is drawn (the valley, under the fog)
  x1: 5200, //         uphill end: the crest line of the piste (beyond it the far crests of the sky dome)
  grassH: 6, //        the grass tufts: ≈ 6 cm high, on the whole piste (« ta piste reste verte »)
};
/** The concrete pad under the tower (level, flush with the slope at x = 0). */
export const PAD = { w: 140, d: 140, h: 12 };

/* ───────────── the cannon (model.js) — a fan gun on a short tower ───────────── */
export const TOWER = { r: 9, h: 300 }; //          the mast: a steel tube Ø 18, from the pad to the swivel
export const PIVOT = [0, 300, 0]; //               the swivel (tourelle) and the barrel's tilt axis
export const ELEV = 20; //                         degrees: the barrel raised above the horizontal, pointing −x
const CE = Math.cos(ELEV * DEG);
const SE = Math.sin(ELEV * DEG);
/** The barrel's frame: u along its axis toward the MOUTH, v its « up », w = z. A point of the barrel is
 *  PIVOT + s·AXIS + r·(cos θ·UPV + sin θ·[0, 0, 1]). */
export const AXIS = [-CE, SE, 0];
export const UPV = [SE, CE, 0];
/** A point of the barrel: s along the axis (cm from the pivot, + toward the mouth), r off it, θ around it (0 = up). */
export const barrelPt = (s, r = 0, th = 0) => [
  PIVOT[0] + s * AXIS[0] + r * Math.cos(th) * UPV[0],
  PIVOT[1] + s * AXIS[1] + r * Math.cos(th) * UPV[1],
  PIVOT[2] + r * Math.sin(th),
];
export const BARREL = { len: 150, rOut: 62, rIn: 55, s0: -75, s1: 75 }; // the cowling (capot): a shell, s from −75 (back) to +75 (mouth)
export const FAN = { s: -22, hub: 15, tip: 52, blades: 7 }; //           the propeller (hélice), its motor behind it at s ≈ −45, the grille at s0
export const RING = { s: 74, r: 66, tube: 4.5, nozzles: 24, ramps: 3 }; // the nozzle ring (couronne) round the mouth: 24 water nozzles in 3 ramps
export const NUCL = { count: 6, from: 120, to: 240 }; //                 the nucleators: 6 on the ring's LOWER half (θ from 120° to 240°), fed with air
export const MOUTH = barrelPt(RING.s); //                                 the centre of the mouth: where the plume starts
export const VALVES = { at: barrelPt(28, -84), count: 3 }; //            the solenoid valves (électrovannes), one per ramp, on a manifold under the barrel
export const COMPRESSOR = { at: [16, 236, 46], size: [44, 30, 34] }; //  the onboard compressor, on the swivel's +z side: air to the nucleators
export const PROBE = { at: [-6, 214, 66], r: 7, h: 20 }; //              the probe (sonde): temperature + humidity, a radiation shield on an arm toward +z
export const CABINET = { at: [-22, 112, 0], size: [22, 56, 40], lamp: [-33.5, 130, 12] }; // the control box on the tower's −x face, its veille lamp
export const HYDRANT = { at: [-95, groundAt(-95), 80] }; //              the pit where the water hose and the power cable come up (regard)
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SYSTEM = { size: 230, centre: [-10, 210, 0] };
/** Where the system stands on the bench: the same place (the cut to the bench matches in place). */
export const BENCHAT = [0, 0, 0];

/* ───────────── the plume (gerbe.js) ───────────── */
/** The plume's axis: a quadratic curve from the mouth, along the barrel, to where it lands downhill. u 0 → 1. */
const P0 = MOUTH;
const P1 = [MOUTH[0] - 1150 * CE, MOUTH[1] + 1150 * SE, 0];
const LANDX = -2600;
export const LAND = [LANDX, groundAt(LANDX), 0]; // the middle of where the snow (or the water) falls
export const plumeAt = (u) => {
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  return [a * P0[0] + b * P1[0] + c * LAND[0], a * P0[1] + b * P1[1] + c * LAND[1], a * P0[2] + b * P1[2] + c * LAND[2]];
};
/** The plume's radius at u: the width of the ring at the mouth, 6 m wide where it lands. */
export const plumeR = (u) => RING.r + 540 * Math.pow(Math.min(1, Math.max(0, u)), 0.8);
/** The near jets (model.js) end here; the plume (gerbe.js) starts here: u at 60 cm out of the mouth. */
export const NEAR = 0.03;
/** The hero drop (scale model ≈ 60 × a real one): it flies along plumeAt(u), a little off the axis. */
export const DROP = { r: 3, off: [0, -30, 45] };
/** The drop that stays water: it leaves the plume at u ≈ 0.5 and splashes on the grass here (scène, réponse). */
export const SPLASH = [-1450, groundAt(-1450), 140];
/** The beads of « chaque gramme parti en gèle environ sept » (scale model): beside the hero drop's close-up. */
export const BEADS = { r: 2.2, gap: 6.5 };

/* ───────────── what stands around (piste.js) ───────────── */
/** The floodlight up the piste, behind the cannon from the hook: the halo the cannon stands black on. */
export const LAMP = { at: [3000, 1347, -1560], pole: [3000, groundAt(3000), -1560] };
/** The second floodlight, down the piste on its −z edge: from behind the cannon (POSE0) its halo stands behind the cowling. */
export const LAMP2 = { at: [-4200, 887, -1650], pole: [-4200, groundAt(-4200), -1650] };
/** The piste's sign (« OUVERTURE SAMEDI » is a chip of index.html, anchored on A.sign: no text in 3D). */
export const SIGN = { at: [-700, groundAt(-700), 620], w: 120, h: 70, post: 130, yaw: -40 };
/** The fog bank: it rolls UP the piste from the valley. Its front at x = mix(from, to, fog); its height and depth. */
export const FOG = { from: -6500, to: 700, h: 480, depth: 2200 };
/** The comment's two piles under the floodlight (scale model): the cannon's grains (−z), the sky's flakes (+z). */
export const PILES = { at: [-320, groundAt(-320), 260], gap: 70, r: 26 };
