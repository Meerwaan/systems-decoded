// DOSSIER 073 — Le siphon : WHERE EVERYTHING STANDS. No import: salle.js, siphon.js, world.js and the acts read it.
//
// Centimetres, Y up, TRUE SCALE (a bathroom of an upstairs floor, morning). Origin: on the finished floor (tile top, y 0),
// at the WC's axis (x 0), under the front edge of its bowl (z 0).
//   +x  toward the shower and the door (right wall x 200)      −x  toward the window wall (x −90): the low MORNING sun
//   +z  toward the room and the camera (no front wall)          −z  the back wall (its face at z −68), the duct behind it
// Camera (kit/lib/stage.js l. 381): position = target + d·(sin az·cos el, sin el, cos az·cos el)
//   az 0 looks from +z (the room) · az −90 from −x (the window side) · az +90 from +x (the door side) · el < 0: from below.
//   The studio key comes from −x, +y, +z, like the sun: az −20 … −60 sees the lit faces; az +30 … +60 is the contre-jour
//   (the window behind the subject, on the left of the frame).
// Two section planes, each facing its camera:
//   the WC's S-bend lies in the plane x = 0 (YZ): `halfWC` takes away the −x half → its cut face looks toward −x (az −60 … −90)
//   the shower's U lies in the plane z = SHOWER.z (XY): `section` takes away the +z half → its cut face looks toward +z (az −40 … +10)
// Each section is a CUT (solid porcelain / PVC faces, the water a solid volume), never a glass ghost.

export const DEG = Math.PI / 180;
/** ≈ the size of what the light stands around: the stage's softbox and shadow scale (world.js, main.js). */
export const SIZE = 40;

/** The floor build-up: tiles (1), screed (6), concrete slab (20); under it the dark storey below, where the pipes run. */
export const FLOOR = { y: 0, tiles: [-1, 0], screed: [-7, -1], slab: [-27, -7], tile: 60, joint: 0.3 };
/** The room. No front wall (+z): the camera lives there. Ceiling at 250. */
export const ROOM = { x0: -90, x1: 200, zBack: -68, zFront: 230, ceiling: 250 };
/** The back wall: tiled (white 30 × 60 faience) up to 120, painted above. Behind its face, the duct (gaine) holding the stack. */
export const WALL = { face: -68, finish: 1.5, faience: 120, duct: { x: [30, 70], z: [-92, -69.5] } };
/** The window in the left wall (frosted glass: light, no view), and the morning sun it lets in. */
export const WINDOW = { x: ROOM.x0, centre: [ROOM.x0, 160, -10], w: 60, h: 80, sill: 120 };
/** Sun direction (unit-ish, pointing INTO the room, from −x +y +z like the key) and where its patches land. */
export const SUN = { dir: [0.822, -0.567, -0.041], floorPatch: [140, 4.5, -20] /* on the tray: the drain in the sun */, wallPatch: [200, 8, -15] /* the foot of the right wall */ };
/** The door in the right wall: hinged at its back edge, it swings into the room (door 0 shut … 1 open 80°). */
export const DOOR = { x: ROOM.x1, z: [80, 163], h: 204, hinge: [ROOM.x1, 0, 80], open: 80 };
/** The suitcase (cabin size, hard shell) standing in front of the door; its handle up. */
export const BAG = { at: [150, 0, 125], size: [40, 56, 24], rotY: -20 };

/** THE WC: a classic floor-standing pan with its close-coupled cistern, outlet DOWN through the floor (S-bend: Cumming's
 *  shape). Bowl rim at 40, the pan 36 wide, its front at z 0. Water spot (the bowl's visible water = the seal's surface)
 *  at y 27; the passage under the bowl's back rises to the WEIR (crest y 27) then falls to the outlet horn at the floor.
 *  The seal: crest 27 − dip 22 = 5 cm (« environ cinq centimètres »: an order of magnitude for a pan, sources). */
export const WC = {
  x: 0, width: 36, rim: 40, front: 0, back: -50,
  cistern: { z: [-68, -50], y: [41, 82], w: 38, button: [0, 82, -59] },
  seat: { y: 41, open: 0 },
  water: 27, // the seal's surface (the water spot in the bowl, and the weir crest)
  dip: 22, //  the top of the passage at the bowl's throat: the seal is water − dip = 5
  // the S-bend's centre line in the plane x 0 (y, z): bowl throat → up to the weir → down to the outlet horn
  // [y, z] pairs; the weir's centre line at y 30 = crest 27 + bore 2.75 (+ wall): the bore's floor there IS the crest
  trap: [[16, -16], [19, -24], [30, -31], [20, -37], [6, -36], [0, -34]], // bore Ø 5.5 (inner), walls ≈ 1 thick
  bore: 2.75,
  outlet: [0, 0, -34], // the horn's axis, on the floor flange
};

/** THE SHOWER: an extra-flat tray (top at 4), its drain at the tray's centre. Under the round grille (Ø 11), the drain body
 *  (a funnel), then THE U-BEND (the siphon), in the plane z −23: down at x 155, across, up to the crest at x 143, out toward −x
 *  in a 40 pipe. Crest y −6 (the water's surface when full), dip −11 (the top of the U's inner bend): the seal is 5 cm. */
export const TRAY = { x: [110, 200], z: [-68, 22], top: 4 };
export const SHOWER = {
  z: -23, at: [155, 4, -23], // the drain's centre on the tray
  grille: { r: 5.5, h: 0.4 },
  body: { y: [-4, 4], r: 4.5 }, //       the funnel under the grille (collar on the tray, nut under it)
  u: { inX: 155, outX: 143, bottom: -16, crest: -6, dip: -11, bore: 2 }, // the U's legs (x), its inner bottom, crest, dip, inner radius
  outlet: [141, -8, -23], //            where the 40 pipe leaves the U, toward −x
  open: 0.5, //                          `level` below this: the dip is uncovered, the seal is broken (the air passes)
  mixer: [175, 105, -68], head: [175, 205, -60], // the mixer valve on the back wall; the shower head on its rail
};
/** `level` → the water's surface in the U (y): 1 full (at the crest) … 0.5 at the dip (open) … 0 a film at the bottom. */
export const levelY = (level) => SHOWER.u.bottom + Math.max(0, Math.min(1, level)) * (SHOWER.u.crest - SHOWER.u.bottom);

/** The washbasin on the back wall (the chute lights its trap too): basin top at 85, a bottle trap under it. */
export const BASIN = { at: [70, 85, -50], w: 55, d: 42, trap: [70, 60, -58], seal: [58, 63] /* dip, surface */ };

/** THE STACK (colonne de chute, Ø 110, dark grey PVC): in the duct behind the back wall, from above the ceiling (it goes on
 *  to the roof: primary ventilation) down through the slab into the dark storey below, where it bends toward the sewer. */
export const STACK = { x: 50, z: -82, r: 5.5, top: 270, bend: -170, sewer: [50, -230, -170] };
/** The pipes into the stack (centre lines, cm). Each joins it with a branch (culotte). */
export const PIPES = {
  wc: { r: 5.5, points: [[0, 0, -34], [0, -48, -34], [0, -54, -42], [0, -54, -82], [44, -58, -82]] },
  shower: { r: 2, points: [[141, -8, -23], [62, -10, -23], [56, -11, -30], [56, -12, -76], [55, -13, -80]] },
  basin: { r: 2, points: [[70, 58, -62], [70, 58, -68], [60, 56, -82], [55, 55, -82]] },
};
/** Where the sewer air glows (the threat, signal): the stack's far end, under the floor, out of reach. */
export const SEWER = { at: STACK.sewer, r: 40 };

/** The principle's ruler, beside the U's section: from the dip to the crest (5 cm), no figure on it (the voice says it). */
export const RULER = { at: [SHOWER.u.outX - 4.5, SHOWER.u.dip, SHOWER.z + 1], h: SHOWER.u.crest - SHOWER.u.dip };

/** « on l'ouvre »: the shower drain comes apart UP its own vertical axis (x 155, z −23), out of the tray's hole, in cascade
 *  from the outside in: grille, collar nut, body, then the U itself; the 40 pipe slides back along its own axis (−x).
 *  Lifts in cm at explode 1; `delay` is the fraction of the tween each part waits (≈ 0.09 s apart on a 1.1 s tween). */
export const EXPLODE = {
  grille: { lift: [0, 36.5, 0], delay: 0 },
  nut: { lift: [0, 33.5, 0], delay: 0.08 },
  body: { lift: [0, 25.5, 0], delay: 0.16 },
  u: { lift: [0, 20, 0], delay: 0.24 },
  pipe: { lift: [-6, 0, 0], delay: 0.3 },
};
/** The share of `explode` a part has done (0 … 1, eased out): the same cascade in every file. */
export function explodeOf(k, part) {
  const e = EXPLODE[part];
  if (!e) return 0;
  const span = 1 - e.delay;
  const t = Math.max(0, Math.min(1, (k - e.delay) / span));
  return 1 - Math.pow(1 - t, 3);
}

/** The flush cycle (`flush` 0 → 1), read by siphon.js: phases so that the acts only ramp one number.
 *  0 rest · 0.05 the button pressed, the rim's water pours in · 0.12–0.45 the bowl swirls and empties, the S-bend runs full,
 *  the water rushes down the pipe · 0.45 the bowl's last gulp: the seal is momentarily broken · 0.5–0.95 the refill: the
 *  spot rises, the seal reforms (5 cm) · 1 rest again (identical to 0). */
export const FLUSH = { press: 0.05, empty: [0.12, 0.45], gulp: 0.45, refill: [0.5, 0.95] };
