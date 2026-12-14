// DOSSIER 074 — La vitre anti-pincement : WHERE EVERYTHING STANDS. No import: habitacle.js, portiere.js, levevitre.js,
// world.js and the acts read it.
//
// Centimetres, Y up, TRUE SCALE: a five-door compact (≈ 405 × 178 × 146) parked at the kerb on an evening street, the sun
// low over the roofs ahead and to the right. Origin: on the ground, on the car's centreline (x 0), at the B-pillar (z 0).
//   +x  the car's right: the passenger side, THE HERO DOORS, then the pavement     −x  the driver's side
//   −z  forward (the nose, the windscreen)                                         +z  rearward (the hatch)
// Camera (kit/lib/stage.js l. 381): position = target + d·(sin az·cos el, sin el, cos az·cos el)
//   az 0 the camera behind the target (+z), looking forward · az ±180 in front (−z), looking rearward
//   az −90 on the −x side: INSIDE the cabin, looking at the right doors (their door cards) · az +90 outside, on the pavement
//   el < 0: from below. Checked on the stubs' planche (docs/journal/074-architecte.md): at az −90 the windscreen is on the LEFT
//   of the frame, at az −130 the camera sits in the front of the cabin looking back at the rear door.
// LIGHT: the studio key comes from −x, +y, +z (kit): it lights the door cards (they face −x). THE SUN is outside on the
//   +x / −z side, low: seen from inside (az −60 … −120) it stands BEHIND the glass — the contre-jour of the whole film.
//
// TWO OPENINGS on the right, the same outline (a simplification: « l'image reconstitue »): the FRONT one (your door: the hook,
// the promise) and the REAR one (your child's: the scene, act 3). THE HERO DOOR (portiere.js + levevitre.js) stands in one of
// them (`slot`: 0 front, 1 rear — changed on a cut only); habitacle.js fills the other with a plain painted door (`glass2`).
// The left doors are habitacle.js's too (plain, never opened).

export const DEG = Math.PI / 180;
/** ≈ the size of what the light stands around: the stage's softbox and shadow scale (world.js, main.js). */
export const SIZE = 30;

/** The car (outside), parked: wheels on the road, its right side along the kerb. */
export const CAR = {
  length: 405, width: 178, height: 146, nose: -250, tail: 155,
  axleF: -150, axleR: 110, wheelR: 31, track: 152,
  sill: 36, //       the rocker panel's top: the door's bottom edge
  roof: 146, //       outside
  cowl: [-142, 98], // the windscreen's base [z, y] — its top at the roof's front [ROOF_FRONT]
  roofFront: [-62, 140], // [z, y] inside, where the windscreen meets the headliner
  hatch: [[112, 140], [150, 96]], // the rear window, top [z, y] → bottom
};

/** The cabin (inside). Headliner, carpet, the two rows; the dashboard ahead. */
export const CABIN = {
  floor: 30, //          the carpet's top
  headliner: 138,
  trimX: 68, //           the door cards' face (±x), between the armrest and the belt
  dash: { z: [-150, -100], top: 100, x: [-72, 72] }, // the dashboard's top surface and its depth
  seatF: { x: [-37, 37], z: -38, cushion: 52, back: [-12, 118], w: 50 }, // front seats: centres ±37, cushion top 52, backrest from z −12 up to 118
  bench: { x: [-62, 62], z: [36, 92], cushion: 58, back: [92, 112], w: 124 }, // the rear bench: cushion top 58 from z 36 to 92, backrest at z 92 up to 112
  wheel: { at: [-37, 92, -92], r: 19, tilt: 24 }, // the steering wheel (the driver's side)
  mirror: { at: [0, 128, -86] }, //                  the rear-view mirror (the like: the parent seen in it)
};

/** The two right-side openings (z of the door's front edge, u = 0) and the right doors' outline in DOOR-LOCAL coords:
 *  u along the car (0 at the hinge, the door's front edge → +z), y the world's y. A point (u, y) of the hero door sits at
 *  world z = SLOT[slot] + u. Same outline in both openings. */
export const SLOT = [-100, 4]; // [front, rear]; the B-pillar is z −4 … +4
export const DOOR = {
  length: 96,
  bottom: CAR.sill, // the door's bottom edge
  belt: 96, //         the waist: the window's bottom edge, the door card's top
  top: 134, //         the window opening's top (the frame and its seal)
  // the window opening: belt from u 4 to u 92; the top edge from u 4 to u 76; the rear edge slanted (92, 96) → (76, 134)
  opening: [[4, 96], [92, 96], [76, 134], [4, 134]],
  skin: 88, //          outer skin, x (the belt; 89 at mid-height)
  inner: 73, //         the inner panel (sheet metal, its access holes), x
  hinge: [0, 0], //     [u, …] the hinges at u 0 (doors never open in this film)
};

/** The door card (inside face of the door, plastic + cloth insert). */
export const CARD = {
  face: CABIN.trimX, // x of its upper face
  armrest: { u: [26, 80], top: 70, x: [58, 68] }, // the armrest: top surface y 70, standing out to x 58
  pull: { u: [56, 76], y: [70, 80] }, //           the pull handle's recess above the armrest's back
  handle: { u: 14, y: 86, x: 67 }, //               the inner door handle
  speaker: { u: 24, y: 50, r: 8 }, //               the speaker grille
  pocket: { u: [32, 90], y: [40, 50] }, //          the door pocket
  insert: { u: [10, 90], y: [74, 92] }, //           the cloth insert band
};

/** THE SWITCH: a rocker in the armrest's front end (the closing side is the front edge: you PULL it up, or push… whatever the
 *  car — the film asks you). `press` 0 at rest · 0.5 held at its first notch (manual: the glass moves while held)
 *  · 1 the second notch (« d'un coup »: one-touch up). */
export const SWITCH = { u: 33, y: 71.2, x: 62, size: [4.2, 1.2, 2.2], tilt: 12 /* degrees at press 1 */ };

/** THE GLASS: tinted, 4.5 mm, curved a little; it leans inward toward the top (tumblehome 6°).
 *  Its plane: x(y) = GLASS.x0 − (y − DOOR.belt)·GLASS.lean. Its top edge: topY(glass). Height 50 (its bottom inside the door). */
export const GLASS = { x0: 79.5, lean: Math.tan(6 * DEG), thick: 0.45, height: 50, u: [5, 91], down: 93, travel: 42 };
/** The top edge's y for `glass` 0 (down, 3 cm under the belt) … 1 (shut: 1 cm into the top seal). */
export const topY = (g) => GLASS.down + GLASS.travel * g;
/** …and back: the `glass` at which the top edge reaches y. */
export const glassAt = (y) => (y - GLASS.down) / GLASS.travel;
/** The glass plane's x at height y. */
export const glassX = (y) => GLASS.x0 - (y - DOOR.belt) * GLASS.lean;

/** The seals (joints): the run channel along the opening's top and sides (black EPDM, 2 × 2 cm), the two belt strips. */
export const SEAL = { channel: 2, belt: { y: DOOR.belt, x: [76.5, 82.5] } };

/** THE REGULATOR (levevitre.js), inside the door between the inner panel (x 73) and the skin (x 88), true parts, true sizes
 *  (AN7559 fig. 2, EP1271739: a cable regulator, two rails; sizes: the image reconstitutes).
 *  rails: two guides (u 26 and u 70) along the glass's lean, y 38 → 95; a carriage on each clamps the glass's bottom edge.
 *  drive: motor + worm + wheel + drum, between the rails, low, on the inboard side (x 73 … 77); the cable leaves the drum
 *  in two sheaths, runs up rail A, across, down rail B (the « X » loop), each carriage clamped on it.
 *  ecu: the door's computer, a box on the inner panel, wired to the motor — « il écoute le moteur ». */
export const REG = {
  rails: { u: [26, 70], y: [38, 95], w: 2.4, depth: 1.6 }, // the rails stand in the glass's plane, 1 cm inboard of it
  carriage: { h: 6, w: 5 }, //                               bottom edge of the glass = topY(glass) − GLASS.height
  drum: { u: 48, y: 58, x: 75.5, r: 3, w: 1.8 }, //            the cable drum, its axis along x
  wheel: { r: 3.6 }, //                                       the worm wheel, coaxial with the drum, outboard of it
  motor: { u: [52, 63], y: 61.5, x: 74, r: 2.6 }, //           the DC motor (brushes), axis along u, its worm on the shaft end at u 51
  worm: { u: [48.5, 52], r: 0.9 },
  ecu: { u: 62, y: 74, x: 72, size: [9, 6.5, 2.2] }, //        the door ECU (calculateur), board inside the cover
  wire: [[57, 64], [60, 70], [62, 74]], //                     the motor's lead to the ECU, [u, y] points on the inner panel
  ratio: 60, //                                                the rotor turns ≈ 60 times for one drum turn (worm 1:60, reconstituted)
};

/** The current gauge (a 3D glyph « collée au fil »): a bar beside the motor's lead, the reference line (`ref`, green) and the
 *  limit line at its top (amps 1 = the 100 N line). Shown with `gauge`. */
export const GAUGE = { u: 68.5, y: [58, 82], x: 70.5, w: 2.4 };
/** The 10 kg kettlebell of the principle: hooked by a strap over the glass's top edge at u 48, hanging on the cabin side. */
export const KG = { u: 48, drop: 26, r: 10.5 };
/** The test rod of the comment (« elle rencontre une tige »): Ø 2.5 cm, across the opening at y 128, from inside out. */
export const ROD = { u: 44, y: 128, r: 1.25, len: 40 };

/** « Alors… on l'ouvre » — THE EXPLODED DOOR, on its assembly axis: everything leaves the door INTO THE CABIN (−x), the
 *  outermost first, in cascade; the glass rises out of its rails (+y, its true axis). explodeOf(part, explode) → [dx, dy, a]
 *  (a: how far that part is along, 0 … 1). Parts, in their order: card (the door card, armrest, switch), sheet (the
 *  moisture barrier film), ecu (cover + board), motor, gear (worm + wheel housing), drum; rails + cable stay in the door;
 *  glass last. Cascade: one part every 0.09 of `explode`, each travels over 0.4 (power3.out shape). */
export const EXPLODE = {
  order: ["card", "sheet", "ecu", "motor", "gear", "drum", "glass"],
  dx: { card: -70, sheet: -52, ecu: -38, motor: -27, gear: -17, drum: -7, glass: 0 },
  dy: { card: 0, sheet: 4, ecu: 6, motor: 0, gear: 0, drum: 0, glass: 30 },
  step: 0.09, span: 0.4,
};
export function explodeOf(part, e) {
  const i = EXPLODE.order.indexOf(part);
  if (i < 0) return [0, 0, 0];
  const t = Math.min(1, Math.max(0, (e - i * EXPLODE.step) / EXPLODE.span));
  const a = 1 - Math.pow(1 - t, 3);
  return [EXPLODE.dx[part] * a, EXPLODE.dy[part] * a, a];
}

/** The people (habitacle.js): solid matte silhouettes (no face, no fingernails), never glass, never blood. */
// YOU (the front passenger): your right hand at the hero door in the FRONT slot. handAt 0: the index hooked over the glass's
// top edge at u 40, against the top seal (the hook) · 1: the index on the switch (the promise, the comment).
export const HAND = { pinch: { u: 40, y: DOOR.top - 2 }, onSwitch: { u: SWITCH.u, y: SWITCH.y + 1 }, finger: 1.8 };
// YOUR CHILD (≈ 5 years, 110 cm): on the rear bench, right seat; kneels facing the door (`kneel`), one knee on the armrest's
// switch, the right arm out through the window (`arm`): the forearm over the glass, THE WRIST against the top seal at u 50.
export const KID = { seat: [38, CABIN.bench.cushion, 62], height: 110, wrist: { u: 50, y: DOOR.top - 2.6, r: 2.5 } };
/** The wrist's underside — where the glass's edge touches it (the HUD's « 0 cm »): glass ≈ 0.86. */
export const WRIST_LOW = KID.wrist.y - KID.wrist.r;
export const PINCH_LOW = HAND.pinch.y - HAND.finger / 2;
// THE PARENT at the wheel (the like): a silhouette, seen in the rear-view mirror.
export const DRIVER = { seat: [-37, CABIN.seatF.cushion, -38] };

/** Outside: the street at sunset (habitacle.js). The kerb along the right side, the pavement, low houses, trees; the sun low
 *  ahead-right. SUN.dir points FROM the sun INTO the car (unit). The sun's disc stands far along −SUN.dir. */
export const STREET = { kerb: 118, pavement: [118, 330], facades: 520, far: 4000 };
export const SUN = { dir: [-0.62, -0.2, 0.76], disc: 3200, elev: 11.5 /* degrees above the horizon */ };

/** The header (main.js): « Écart » the gap between the glass's edge and what it is about to pinch, in cm (the story's clock —
 *  the voice's « Zéro »); « Force » the motor's push past its normal effort, 0 … 100 N (R21 5.8.3.1.1), read off `amps`. */
export const FORCE = { limit: 100 };
export const forceOf = (amps, ref) => Math.max(0, Math.min(1, (amps - ref) / Math.max(0.05, 1 - ref))) * FORCE.limit;
