// DOSSIER B01 — Booster de batterie : where everything stands. NO IMPORT. Centimetres, Y up, TRUE SCALE.
//
// THE CAR'S FRAME (one frame for the whole film but the `abo` kitchen): origin on the ground, under the middle of the
// front axle. The NOSE points −x, the REAR +x; the car's LEFT (driver's side, France) is +z, its right −z (the kerb).
// The stage (kit/lib/stage.js l. 381): camera = target + d·(sin az·cos el, sin el, cos az·cos el) — az 0 stands at +z
// (looks at the car's LEFT FLANK), az −90 stands at −x (looks at its FRONT), az 90 at +x (its rear), ±180 at −z (right flank).
// Verified on the stubs (docs/journal/B01-architecte.md). The studio's KEY comes from (−30, 52, 38): front-left-high; its
// RIM from (36, 16, −42): rear-right, low. THE LOW SUN stands on the rim's side (SUN.dir, same heading, lower): every shot
// from the front-left (az −30 … −70) has the sun behind the car — contre-jour — and the key fills the faces we see.
//
// The booster is generic: no brand, no logo, no text, no figure on its case or its screen; never « 3000 A » anywhere.
// Everything here is plausible and to scale, not one car's drawings: `sources` says the picture reconstructs.

export const DEG = Math.PI / 180;

/* ── THE CAR: a compact five-door hatchback (≈ 4.25 m), SOLID and PAINTED (pale warm grey, matt, frosted), transverse
   engine. `skin` takes it to X-ray (glass + fine lines) to see the starter and the flywheel. ── */
export const CAR = {
  length: 425, width: 178, height: 146,
  nose: -88, //            x of the front bumper's face
  tail: 337, //            x of the rear bumper's face
  wheelbase: 262, track: 152, wheelR: 32, tyreW: 20,
  belt: 92, //             y of the wing tops / bonnet's closed edge (the waist of the car)
  bonnet: { from: -84, to: 66, hinge: [66, 98], open: 72 * DEG }, // hinged at the windscreen's foot, opens up to 72°
  screen: { foot: [68, 100], top: [152, 138] }, //           the windscreen's foot and top (x, y), across the car
  roof: { from: 152, to: 300, y: 146 },
  boot: { hinge: [300, 128], lip: [337, 62], floor: 64, open: 84 * DEG }, // the tailgate, hinged at the roof's end
  paint: "pale warm grey, matt (≈ ink × 0.62)", //          the body; the frost whitens its top faces
};

/* ── THE ENGINE BAY, under the open bonnet (seen through `skin` < 1 for what is low and behind) ── */
export const ENGINE = {
  block: { at: [-2, 72, -8], size: [42, 46, 60] }, // the transverse block + head, centre; crank axis along z
  crank: { x: -2, y: 50 }, //                         the crankshaft's axis (along z)
  cylinders: [-27, -9, 9, 27], //                     z of the four cylinders (bore ≈ 7.5, stroke ≈ 8.6): the pistons pump with `crank`
  gearbox: { at: [0, 50, 46], size: [36, 38, 30] }, // under the battery, on the left
  flywheel: { z: 26, r: 14, teeth: 120 }, //          the ring gear, on the crank's +z end, between block and gearbox
  starter: { at: [9.6, 40.2, 39], length: 16.4, r: 4.4, pinionR: 1.2, teeth: 10 }, // axis 15.2 cm from the crank's at −40° (ring 14 + pinion 1.2); body z 31 → 48; pinion slides z 29.6 → 26
  alternator: { at: [-22, 80, -40], r: 6.5, pulleyR: 3 }, // front of the engine, on the belt's end (−z)
  pulley: { at: [-2, 50, -42], r: 7 }, //             the crank pulley; the belt runs to the alternator: it turns crank × 7/3
  earth: [8, 96, 16], //                             THE MASS: a steel lifting eye on top of the head, far from the battery
};

/* ── THE BATTERY (lead-acid, 12 V), in X-ray, dead — the 068 vignette's battery (NEXT.battery) moved into the bay ── */
export const BATTERY = {
  at: [-30, 58, 44], //    its base centre, on its tray over the gearbox; front-left of the bay
  size: [27, 19, 17.5], // x (along the car) × y × z
  terminals: [[-9, 0, 5], [9, 0, 5]], // local (x, ·, z) on the lid; the FIRST is + (toward the nose), the second −
  postH: 2.6, //           the lead posts' height above the bosses (bosses 0.7): post top = at.y + 19 + 0.7 + 2.6
  neck: { lead: 1.6, li: 5.5 }, // the « goulet » radii (cm) drawn at each pack's output in the principle: narrow and frosted / wide
};

/* ── THE STARTER CIRCUIT (the car's own cables, read by model.js for the flows) ── */
export const WIRES = {
  // + terminal → down the front of the gearbox → the starter's solenoid (thick, red-sheathed); model.js draws it and runs `flow` on it
  starter: [[-39, 82, 49], [-38, 70, 58], [-20, 46, 58], [6, 36, 44], [14.1, 45.5, 45]],
  // alternator → + terminal (thin): the green trickle of the chute (« ton alternateur fera le reste ») runs on it
  alternator: [[-22, 86, -34], [-30, 90, -6], [-36, 86, 26], [-39, 82, 45]],
  // − terminal → the body (the car's own earth strap), drawn dark
  earth: [[-21, 82, 49], [-14, 82, 62], [-8, 88, 74]],
};

/* ── THE BOOSTER, SOLID and PAINTED, generic (the 068 vignette's booster, NEXT.booster, grown into the system) ── */
export const BOOSTER = {
  size: [17, 3.5, 8], //    long (local x) × thick (y) × wide (z) — a pocket booster, lying flat
  rest: { at: [-18, 92.2, 84], yaw: -0.5 }, // on the left wing's top, by the open bay (y: the wing's top + 0.2)
  held: { at: [-96, 118, 140], yaw: -1.1, tilt: 0.35 }, // `lift` 1: raised in your gloved hand toward a lens low at front-left
  port: [8.5, 1.75, 0], //  local: the cable's plug, on the +x end
  // the lead from the booster to the clamp box (« sur le câble, un boîtier »), then two leads to the clamps
  lead: 32, smart: { size: [9, 3.2, 5] }, legs: 46, cableR: 0.8,
  // THE ÉCLATÉ, along the booster's long axis (local −x → +x, the way the current leaves: cells → board → gate → port → box → clamps).
  // Offsets (cm, local x) at explode 1, in cascade, outer first: shell halves part in y (±7), then the clamp box, the board
  // with its gate, the cell pack last — the pack ends ≈ 40 cm from the battery, both in one frame (the principle).
  explode: { shellTop: [0, 17, 0], shellBottom: [0, 0, 0], smart: [0, 1.2, 0], board: [-1.5, 9, 0], gate: [-1.5, 10.5, 0], cells: [-10, 3.5, 0] }, // what model.js OPEN does: the bottom shell stays on the wing; the box lies on the wing at booster-local (13, ·, −9.9), turned toward the bay
  cells: { count: 3, d: 2.1, l: 7.0 }, //   the lithium cells (pouch or cylinders: three in series, hidden by the board until explode)
};

/* ── THE CLAMPS (068's clamp: steel jaws, handles; red + / black −). Where each one bites ── */
export const CLAMP = {
  length: 10, //           jaws → handles (068: CL)
  // red on the + post; black on THE MASS (ENGINE.earth); `swap` 1 puts them the wrong way: red on −, black on +
  hover: [-14, 104, 34], // where the black clamp hesitates (« pas n'importe où »), between the − post and the earth eye
};

/* ── THE CABIN: what the close-ups see through the windscreen or from the driver's seat ── */
export const DASH = {
  cluster: [112, 100, 38], //  the instrument cluster (driver's side): the battery warning light (signal) and the clock « 7:52 »
  wheel: [126, 92, 38], wheelR: 19,
  key: [116, 80, 20], //       the key in the ignition, right of the column; `key` turns it (0 off → 1 start, 70°)
  seat: [190, 50, 38],
};

/* ── WHAT'S AROUND: a residential street at dawn, frost ── */
export const STREET = {
  kerb: -112, //               z of the kerb (the car is parked along the pavement on its right)
  pavement: 220, //            its width (z −112 → −332), a low wall / hedge beyond
  parked: [[-600, 0], [560, 4], [1150, -2]], // x, z of the other parked cars (`street`: same body, frosted, dark windows)
  ground: 6000, //             frosted asphalt to the horizon (the dome hazes the far)
};

/* ── THE LOW SUN (the dome's; the stage's rim light stands on the same heading) ── */
export const SUN = { dir: [36, 9, -42], warm: [1, 0.78, 0.55] }; // heading ≈ 139° (rear-right), elevation ≈ 9°

/* ── THE EXHAUST, YOUR BREATH, YOU ── */
export const EXHAUST = { at: [338, 24, -48] }; //          right rear: the white steam once the engine runs (`idle`)
export const YOU = { at: [-60, 0, 128], face: -0.9 }; //   the glass figure, standing at the front-left of the bay (yaw, rad)

/* ── THE BOOT (the comment: an empty boot, the booster's place drawn in dots) ── */
export const BOOT = { slot: [318, 66, 34], slotSize: [20, 10] };

/* ── THE NEXT FILE (`abo`): the 071 kitchen and its kettle, imported as they are, far from the car ── */
export const KITCHEN = { at: [0, 0, 9000] };

/** The header's second readout: your battery's voltage (≈ — order of magnitude). Rest ≈ 12.4 V [O, vendor tables];
 *  cold, cranking alone: it dives to ≈ 4.2 V then ≈ 8 V [S, PowerStream citing an Ohio State thesis]. Nothing else
 *  is ever shown: 0 (or less) prints « — ». */
export const VOLTS = { rest: 12.4, dive: 4.2, crank: 8 };
