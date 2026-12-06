// DOSSIER 067 — Freinage d'urgence : where everything stands. Centimetres, Y up. No import: rue.js, voiture.js,
// systeme.js and world.js all read this file, and nothing else, to agree on a place.
//
// ONE FRAME, the STREET's (there is no studio bench: the car is opened IN the street, on the halo of the wet asphalt
// under the low sun — docs/standard-064.md, « un vrai lieu »).
// The origin is on the axis of YOUR lane, on the CONFLICT LINE: the line (along x) the child runs across, out of the
// gap between the two parked cars. Your car drives toward −z; +x is ITS RIGHT (the near kerb, the parking strip and
// its parked cars, the pavement the child comes from); −x its left (the oncoming lane, the far side).
// Your car's position is ONE number in METRES, `drive`: how far its NOSE is BEFORE the conflict line (+ before it).
// Its nose stands at z = 100·drive, its centre at carZ(drive).
//
// THE CAR'S FRAME (voiture.js, systeme.js): origin at the car's centre ON the ground, nose toward −z, +x its right.
// The hero's body pivots (dive) about the front axle line; systeme.js's `root` is parented to that pivoting body, so
// the radar, the camera, the control unit and the hydraulic block dive with it.
//
// AZIMUTH (kit/lib/stage.js l. 381: the camera stands at t + d·(sin az · cos el, sin el, cos az · cos el)), checked on
// the planche: az 0 stands at +z (BEHIND your car), −90 at −x (its LEFT flank), ±180 in front of it (looking +z, into
// the sun). The SUN is low at the +z end of the street, a little to the −x side (SUN below): a camera in front of the
// car looks into it — the car is seen against the light, on the glare of the wet road (the 064's contre-jour).
//
// SCALE: true everywhere (a 4.7 m saloon — 011's proportions, the same CAR numbers —, a child of 1.15 m: Euro NCAP's
// child target is 1 154 mm). WHAT IS NOT TRUE, and so never measured on screen: the sensors' placement and the data
// lines (reconstituted, `sources`), the radar's fan and the camera's cone (drawn short), the learned shapes (a few, a
// maquette — never a catalogue), the 19 m band (it is the distance AT THE MINIMUM REQUIRED deceleration, 5 m/s²: never
// shown as the distance the car really needs — docs/faits/067-contre-verification.md, point 3).

/* ═══════════════════════════════ THE CAR (car frame) ═══════════════════════════════ */

/** 011's saloon numbers (its own plan.js says the same): nose, tail, half-width, roof, belt line, floor, axles, wheel
 *  radius, half-track. A voiture.js that lofts its own painted body keeps these so every pose below stays true. */
export const CAR = { nose: -235, tail: 235, half: 92, roof: 146, belt: 96, floor: 31, front: -145, rear: 143, wheel: 34, track: 80 };
/** The four hubs (FL = front-left, the side −x). */
export const HUBS = { FL: [-80, 34, -145], FR: [80, 34, -145], RL: [-80, 34, 143], RR: [80, 34, 143] };
/** The windscreen: from the scuttle (bottom) to the roof's front edge (top), on the car's axis. */
export const SCREEN = { bottom: [0, 100, -112], top: [0, 140, -40] };
/** How far the body dives on its nose at dive = 1 (degrees, about the front axle line) — and the brake lights. */
export const DIVE = { deg: 2.2, pivotZ: -145 };
export const LAMPS = { stop: [[-72, 98, 230], [72, 98, 230]], high: [0, 138, 205], head: [[-66, 70, -228], [66, 70, -228]] };

/** THE SYSTEM, in the car frame (reconstituted: the brand-free layout of a radar + camera AEB). Sizes are true-ish. */
export const RADAR = { pos: [0, 50, -226], size: [12, 9, 4] }; //   behind the grille's badge, facing −z
export const EYE = { pos: [0, 134, -46], size: [14, 6, 9] }; //     behind the windscreen's top, at the mirror's foot
export const ECU = { pos: [22, 62, -96], size: [18, 4, 13] }; //    under the dashboard, at the car's middle
export const HYDRO = { pos: [-52, 70, -172], size: [16, 12, 12] }; // the hydraulic block, engine bay, front-left
/** The caliper on each disc: at the hub, toward the back of the disc and up (where its piston pushes the pads). */
export const CALIPER = { r: 22, at: 35 }; // radius on the disc, angle above the rear horizontal (degrees)
/** Where the explode pulls each part (cm, car frame, at explode = 1): the grille/bumper cover forward, the bonnet up,
 *  the radar forward and up, the camera up out of the roof line, the control unit out to the right, the block up. */
export const EXPLODE = {
  cover: [0, 0, -70], bonnet: [0, 60, -20], radar: [0, 30, -120], eye: [0, 55, -10], ecu: [60, 100, 20], hydro: [-40, 80, -30],
};

/** You, at the wheel (left-hand drive): the seat, your head, your right foot AWAY from the pedals (it never moves:
 *  « ton pied n'a pas bougé »), the two pedals, the dashboard screen (the menu of the comment and the like). */
export const DRIVER = { seat: [-38, 50, 20], head: [-38, 118, 18], foot: [-34, 30, -62] };
export const PEDALS = { brake: [-40, 34, -88], accel: [-24, 30, -90] };
export const DASH = { screen: [0, 104, -84], warn: [-38, 100, -92] };

/* ═══════════════════════════════ THE STREET ═══════════════════════════════ */

/** The cross-section, along x: your lane (axis x = 0), its edge, the right parking strip, the kerb, the pavement, the
 *  façades; to the left the oncoming lane, the far parking strip, kerb, pavement, façades. Lengthwise the street runs
 *  from far behind your car (+z, toward the sun) to far ahead (−z). */
export const STREET = {
  lane: 320, // your lane's width (x −160 → +160)
  park: 220, // a parking strip's width
  kerb: 14, // the kerb's height
  right: { park: [160, 380], walk: [380, 700], face: 700 },
  left: { lane: [-480, -160], park: [-700, -480], walk: [-1020, -700], face: -1020 },
  len: [-24000, 24000],
};
/** Where a car lies, its nose at 100·drive. */
export const carZ = (drive) => 100 * drive - CAR.nose;

/** The parked cars (voiture.js, role "parked"; all face −z like yours). The first two frame THE GAP the child comes
 *  out of: P1 the big one before it (it hides the child from you), P2 the small one after it. Then the street's others,
 *  both sides (the promesse's « file de voitures neuves »: their sensors light). */
export const PARKED = [
  { x: 270, z: 300, k: 1 }, //     P1 — the big one, nose at z ≈ +65
  { x: 270, z: -262, k: 0.82 }, // P2 — the small one, its tail at z ≈ −70: the gap ≈ 1.35 m at z ≈ 0
  { x: 270, z: 950, k: 1 },
  { x: 270, z: 1560, k: 0.9 },
  { x: -590, z: -420, k: 0.9 },
  { x: -590, z: 420, k: 1 },
  { x: -590, z: 1250, k: 0.86 },
];
export const GAP = { x: 270, z: 0 };

/** The pedestrian: a child of 1.15 m in a hooded raincoat (a silhouette: no face). `kidX` / `kidZ` place the feet;
 *  `kidYaw` turns the body (0 faces −x: running across, from the gap toward the far side; 90 faces +z: your car). */
export const KID = { h: 115, stride: 70, from: [300, 0], edge: 160, stop: [130, 0], back: [330, 10] };
/** The ball (r 11) rolls out of the gap ahead of the child, across your lane, toward −x. */
export const BALL = { r: 11, z: -35, from: 240, to: -520 };
/** The shopping bag set on the road (promesse, comment: « quelqu'un… ou un sac ? »), near the gap. */
export const BAG = { pos: [120, 0, -95], size: [34, 40, 18] };

/** THE STORY (a scenario: Euro NCAP's CPNCO — a child running out from behind parked cars; `sources`). 50 km/h; the
 *  control unit decides when the distance left is just under the 19 m band (decide); the car stops STOP_AT metres
 *  short of the conflict line (it brakes harder than the 5 m/s² minimum: nothing on screen measures it). The header's
 *  « avant le choc » is decide / speed = 1.3 s, frozen from the trigger. */
export const STORY = { kmh: 50, decide: 18.5, stopAt: 3.0, band: 19.3, halt: 3.0 };
export const TTC_DECIDE = Math.round((STORY.decide / (STORY.kmh / 3.6)) * 10) / 10; // 1.3 s

/** The low sun, seen from the street (unit vector TOWARD it): at the +z end of the street, a little toward −x (22°), 6°
 *  up. In the camera's convention a camera at az ≈ −22 stands between the sun and the car; at az ≈ 158 it looks into
 *  the sun. */
export const SUN = { dir: [-0.373, 0.105, 0.922], az: -22, el: 6 };

/** The principle (seen from above): the band of the stopping distance laid on your lane in front of the bumper, the
 *  line of the distance left to the pedestrian. */
export const BAND = { w: 150, lift: 1 };
/** The learned shapes (comment): a few silhouettes in a row behind the pedestrian and the bag, in the camera's view. */
export const LEARNED = { n: 6, z: -260, x: [-120, 300], h: 70 };
