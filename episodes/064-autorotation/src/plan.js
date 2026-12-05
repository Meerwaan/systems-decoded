// DOSSIER 064 — Hélicoptère sans moteur : WHERE EVERYTHING STANDS. Centimetres, Y up. No import: every set reads it.
//
// THE HELICOPTER'S FRAME (helico.js, model.js): the origin is on the ground plane of the skids, right under the rotor
// mast. NOSE TOWARDS −x, up +y. Facing −x, the pilot's RIGHT is −z and his LEFT is +z: the +z flank is the helicopter's
// LEFT side. The AS350's pilot sits on the RIGHT (−z); the collective is at his LEFT hand, between the two front seats.
// AZIMUTH (kit/lib/stage.js: camera = t + d·(sin az·cos el, sin el, cos az·cos el), checked): az 0 stands at +z and sees
// the LEFT flank; az −90 stands at −x and sees the NOSE; az ±180 the right flank; az 90 the tail. The key light comes
// from −x, +y, +z: front-left, high. Most shots: az −20 … −70 (the nose and the left flank, through the glass bubble).
//
// THE WORLD'S FRAME: the helicopter stays at the origin (world.js turns it by `nose`, the flare's attitude, about the
// mast foot) and THE GROUND MOVES (029, 037): col.js draws the ground at y = −alt·100, slid by `travel` (metres flown
// forward, the ground goes +x under a nose that points −x). alt 0 = the skids on the grass.
//
// SCALE. An Airbus AS350 B2 « Écureuil » silhouette at ≈ its true size (≈ 10.7 m rotor, ≈ 10.9 m fuselage): helico.js
// and col.js are true-ish. The SYSTEM (model.js) is a MAQUETTE at the subject's scale: its parts are where they are in
// the helicopter, but their sizes are chosen to read (the freewheel, a ≈ 15 cm part, is drawn ≈ 26 cm across). No size
// is ever shown or said; `sources` says the picture reconstitutes.

export const DEG = Math.PI / 180;

/** The airframe (helico.js). x from nose to tail, y heights, z half-widths. Approximate silhouette, nothing displayed. */
export const AIRFRAME = {
  nose: -250, //        tip of the glass bubble
  cabinRear: 60, //     rear wall of the cabin (the bulkhead the BTP deck sits on)
  floor: 62, //         cabin floor height (above the skids' plane)
  roof: 195, //         cabin roof / transmission deck
  halfWidth: 88, //     cabin half-width
  deckTop: 240, //      top of the engine and transmission cowlings
  boomFrom: 190, //     tail boom: from x …
  boomTo: 760, //       … to x
  boomY: 175, //        boom axis height at its root (it rises a little to the fin)
  boomR: [34, 16], //   boom radius at root, at tip
  fin: [720, 290], //   the vertical fin's top (x, y)
  stab: { x: 640, y: 185, half: 110 }, // the horizontal stabiliser
};
export const SKIDS = { z: 120, from: -185, to: 135, r: 4.5, cross: [-115, 70], belly: 48 }; // two skids at z ±120, two cross tubes
export const TAIL_ROTOR = { at: [790, 240, 28], r: 93, blades: 2 }; // on the LEFT (+z) side of the fin

/** The four people. SEATS: x, z of the hip; y the seat. Pilot on the RIGHT front (−z). Three passengers. */
export const SEATS = {
  pilot: [-120, 95, -42],
  front: [-120, 95, 42], //   the left front passenger
  rearL: [-20, 95, 45],
  rearR: [-20, 95, -45],
};
export const DOOR = { hinge: [-160, 70, 88], w: 95, h: 120 }; // the left front door (+z flank), hinged at its front edge

/** THE ROTOR (model.js). The mast's axis is x = 0, z = 0. Three blades (AS350: Starflex head, three blades). */
export const ROTOR = {
  hub: [0, 300, 0], //  the head's centre
  r: 535, //            blade tip radius in the helicopter (bench: see BENCH.span)
  root: 45, //          blade root radius (the sleeve)
  chord: 35,
  blades: 3,
  pitchDown: -2, //     degrees: the blades' angle, lever fully DOWN (flat: « tes pales s'aplatissent »)
  pitchUp: 16, //       degrees: lever fully UP (shown exaggerated ×≈2.2 to read; never stated)
};
export const MAST = { from: 215, to: 300, r: 7 };
export const SWASH = { y: [250, 268], r: 22 }; // the swashplate slides along the mast: y at lever 0, at lever 1
export const BTP = { at: [0, 220, 0], size: [70, 55, 60] }; // la boîte de transmission principale, on the deck under the mast
export const SHAFT = { from: [35, 215, 0], to: [72, 215, 0], r: 4 }; // the short drive shaft from the BTP back to the engine
export const FREEWHEEL = { at: [80, 215, 0], r: 13, len: 16 }; // la roue libre, in the engine's output module (≈ maquette)
export const ENGINE = { from: [92, 215, 0], to: [215, 215, 0], r: 26 }; // the turboshaft (Arriel), lying aft on the deck
export const COWL = { exhaust: [225, 232, 0] }; // where the smoke and the detonation come out

/** THE COLLECTIVE. Pivot on the floor at the pilot's left; the grip forward and up. `lever` 0 = DOWN (bottom stop),
 *  1 = UP (top stop). The lever turns about the z axis: angle = LEVER.down + lever·(LEVER.up − LEVER.down). */
export const LEVER = {
  pivot: [-70, 66, -8],
  len: 62,
  down: 8 * DEG, //  angle above the horizontal, pointing −x (forward), at lever 0
  up: 32 * DEG, //   at lever 1 (≈ the real travel, a little more to read)
  grip: 14, //       the twist-grip's length at its end
};
/** The linkage, lever → swashplate: under the floor aft, a bellcrank, up the bulkhead to the servos. Polyline (cm). */
export const LINKAGE = [[-70, 58, -8], [-10, 52, -8], [-10, 140, -8], [-8, 205, -18], [0, 250, -22]];

/** The dual tachometer (NR rotor / N2 engine): on the panel in the helicopter; beside the freewheel on the bench. */
export const GAUGE = {
  panel: { at: [-205, 128, -22], r: 7 }, //    true-ish size, pilot side, facing aft-up
  bench: { at: [88, 253, 26], r: 15 }, //      on the bench: above the freewheel, facing the camera (−x, +z)
};

/** The bench: the helicopter's origin goes to BENCHAT on it (the floor of the cabin ≈ on the pool). */
export const BENCH = {
  at: [0, -55, 0],
  span: 0.3, //   blades cut at 30 % of their length on the bench (they fade out): a maquette, the chain in one frame
  size: 190, //   ≈ radius of the system on the bench: sizes the pool, the light, the shadows
};
/** The system's centre (helicopter frame): what the light and the « whole » shots aim at. */
export const SYSTEM = { centre: [10, 190, 0], size: 190 };

/** THE COL (col.js), in the GROUND's frame (y = 0 the landing spot's grass, before `alt` and `travel` move it):
 *  a grassy saddle at ≈ 2 000 m between two rising ridges, the valley falling away on both ends (Col de Véry, Savoie, reconstituted). */
export const COL = {
  axis: 0, //          the saddle runs along x (the helicopter flies along it, nose −x)
  flat: 1800, //       half-width (z) of the near-flat saddle floor
  ridge: [3200, 700], // the ridges either side: at |z| ≈ 3 200 they stand ≈ 700 above the saddle
  wall: [-3400, 1400], // the rock wall in shadow on the RIGHT (−z) side: z −3 400, top 1 400 up — behind the helicopter as the hook sees it
  crests: 60000, //    far crests on the horizon, ink lines
  sun: [0.55, 0.12, -0.83], // the low sun's direction (unit-ish): ≈ 7° above the horizon, towards +x −z — its halo in the sky dome (ink), never a lamp
  spot: [0, 0, 0], //  where the skids touch at alt 0 (travel at landing: TRAVEL.land)
  slide: 900, //       the slide on the grass after touchdown (≈ 9 m, « Tu glisses »; length not sourced: illustrative)
};
/** The descent, metres. Illustrative heights (no height is sourced): the voice only says the ground altitude (2 000 m). */
export const FLIGHT = { cruise: 450, hook: 22, flare: 12, land: 0 };
