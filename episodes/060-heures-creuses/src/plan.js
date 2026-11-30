// DOSSIER 060 — Heures creuses : the plan of the sets. Centimetres, y up. NO import here: model.js, couloir.js,
// reseau.js and world.js all read it — it is what lets them be built at the same time.
//
// AXES AND AZIMUTH (kit/lib/stage.js, checked: the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)):
//   az 0 stands on +z (in the couloir, facing the wall) · az −90 on −x (the left) · ±180 behind the wall (the bathroom).
//   el < 0: the camera looks UP (contre-plongée). The key light comes from −x, +y, +z: film with az between −20 and −70.
//
// SET HOME (couloir.js + model.js): 016's room, at 016's own origin — its wall is the plane z = 0, the couloir on
// the +z side, the wall's thickness to z = −10, the BATHROOM behind it (z < −10). The 016 wall is imported as it is
// (episodes/016-disjoncteur/src/wall.js): its numbers below are COPIES of 016's plan, never to be changed here.
// In the consumer unit, the row from the left: THE CONTACTOR (slot −1: the end of the row, nothing on its −x side,
// the camera sees its works from the left) · 016's differential (slots 0–1) · THE 2 A BREAKER (slot 2: 016's own
// breaker, model.js, at 016's HOME) · 016's breakers (slots 3–8, wall.js). The Linky hangs LEFT of the board and
// LOWER (out of the hook's frame, revealed by the pull-back: « à côté, le Linky »). The water heater hangs high in the
// bathroom, ≈ 1 m behind the wall and 1.9 m right of the contactor: from the hook's camera (3/4 from the left, low)
// its element shows LEFT of the contactor, behind the glass wall, about the contactor's size on screen. The 20 A
// line runs from the contactor down into the wall, right under the board, up to the ceiling, across to the heater.
// SET BENCH (model.js): the system alone on its pool — the contactor's base at the origin, as in the row (the 2 A
// on its right as in the row), the Linky ABOVE them (« le Linky au-dessus »). benchCut matches on the contactor.
// SET MAP (reseau.js): L02's France (L02-poste-haute-tension/src/ligne.js · buildMap, its own plan: 200 m across,
// x east, −z north), and the grid's curve standing over it. A maquette: no size is ever shown on it.
// SET ROOF (reseau.js): the next file's siren on a roof ridge, at its own origin.
//
// TRUE SIZES (sources: the facts file says « illustrative » where nothing is sourced): a module is 1.8 cm wide (016);
// the contactor is one module, 20 A, two contacts (Hager ETS221B, [S]); the Linky ≈ 13.5 × 17.5 × 5.5 cm
// (illustrative); the heater a 75 L wall-hung tank (illustrative: no volume is said). Nothing shows a size.

/* ─────────────────────────── 016's values (016-disjoncteur/src/plan.js) — copies, do not edit ─────────────────────────── */
export const WALL = { x0: -260, x1: 210, h: 250, thick: 10 };
export const BOARD = { at: [-180, 165, 0], w: 36, h: 30, d: 9, rowY: 165, front: 7 };
export const MODULE = { w: 1.8, h: 8.5, d: 7 };
export const ROW = { x0: -187.2, diff: [0, 1], hero: 2, last: 8 };
/** x of a slot's centre in the row. */
export const slotX = (slot) => ROW.x0 + slot * MODULE.w;
/** Where a module stands in the row: the middle of its base, its back on the rail (z 0.5), its face toward +z. */
export const slotAt = (slot) => [slotX(slot), BOARD.rowY - MODULE.h / 2, 0.5];

/* ─────────────────────────── the system (model.js) ─────────────────────────── */
/** The contactor (contacteur jour-nuit): slot −1. ITS BASE IS THE SYSTEM'S ORIGIN (the root of model.js stands here). */
export const SLOT = { cjn: -1, brk: 2 };
export const HOME = slotAt(SLOT.cjn); // [-189, 160.75, 0.5]
/** The contactor's case, like a module (its works in the y–z plane, seen from −x, as 016's breaker). */
export const CJN = { w: 1.8, h: 8.5, d: 7, face: 7, knobY: 5.6 };
/** The 2 A breaker of the command circuit: 016's breaker (model.js) at slot 2 — relative to the contactor. */
export const BRK = { at: [slotX(SLOT.brk) - slotX(SLOT.cjn), 0, 0] }; // [5.4, 0, 0]
/** The Linky: the middle of its base, its back on the wall, relative to the contactor — at home and on the bench. */
export const LINKY = {
  w: 13.5, h: 17.5, d: 5.5,
  home: [-222 - HOME[0], 118 - HOME[1], -HOME[2]], // left of the board and lower: [-33, -42.75, -0.5]
  bench: [2.7, 12, -0.5], //                          above the contactor and the 2 A
  screen: { w: 6.4, h: 3.2, y: 12.2 }, //             its display (the 24 h dial is drawn on it), from its base
  dry: { y: 3.5 }, //                                 the dry contact's relay inside it, near the terminals
};
/**
 * The command circuit, in the system's frame (the contactor's base = 0), at home: 2 A → the Linky's C1 · C2 → the
 * coil (A1). `cmd` runs a head of light along A then B (0 → 0.45 → 1). On the bench model.js draws its own, shorter.
 */
export const CMD = {
  A: [[5.4, 0.2, 3.5], [5.4, -3, 3.5], [-6, -6, 3.2], [-9.5, -6, 3.2], [-31, -30, 2.5], [-31, -38, 2.5]],
  B: [[-35, -38, 2.5], [-35, -28, 2.5], [-11, -5, 3.2], [0, -4, 3.2], [0, 0.4, 3.0]],
};
/** The Linky's supply, coming down from above (the grid): `downlink` runs a pulse down it into the Linky. */
export const SUPPLY = { from: [-33, 40, 2.5], to: [-33, -25.25, 2.5] };
/** ≈ the radius of the system on the bench (sizes the bench, its pool, its shadows). */
export const SYSTEM = { size: 14 };
/** Where the contactor stands on the bench (benchCut's origin: HOME there, this here). */
export const BENCHAT = [0, 0, 0];

/* ─────────────────────────── the place (couloir.js) ─────────────────────────── */
/** The couloir (+z) and the placard around the board and the Linky: its opening, its door (open, hinged on the left). */
export const COULOIR = { depth: 140, h: WALL.h, x0: -260, x1: 210 };
export const PLACARD = { x0: -246, x1: -150, y0: 0, y1: 222, depth: 32, door: { hinge: [-246, 0, 32], w: 96, open: 110 } };
/** The bathroom behind the wall: its far wall at z = −190. */
export const BATH = { z0: -10, z1: -140 };
/** The water heater (75 L, wall-hung high in the bathroom, ≈ 1 m behind the wall): the middle of the tank's bottom. */
export const TANK = { at: [0, 180, -114], r: 22, h: 66, cover: 10 };
/** Its element: from the bottom flange, straight up; the thermostat's rod beside it. */
export const ELEMENT = { from: [0, 181, -114], len: 28, r: 1.1, thermo: [4.5, 181, -114], thermoLen: 22 };
/** The 20 A line, in the HOME frame: from the contactor's lower terminals into the wall, up to the ceiling, across
 *  the bathroom, down the far wall to the heater's cover. `power` runs a thick head of ink along it. */
export const LINE20 = [
  [-189, 160.9, 3.8], [-189, 152, 3.8], [-189, 146, -5], [-40, 146, -5], [-40, 242, -5], [-40, 244, -16],
  [-40, 244, -138], [-40, 175, -138], [-40, 175, -114], [-12.5, 175, -114],
];
/** The light that runs over the row (`scan`), from the right end (slot 8) to the contactor (slot −1). */
export const SCAN = { from: 8, to: SLOT.cjn };

/* ─────────────────────────── the grid (reseau.js) ─────────────────────────── */
/** L02's map (copy of L02-poste-haute-tension/src/plan.js · MAP, read-only here): 200 m across. */
export const MAP = { w: 20000 };
/** The grid's curve over the map: a vertical ribbon along x (time 11:00 → 14:00), its foot on the map's mid-line. */
export const CURVE = { x0: -9000, x1: 9000, z: 600, h: 6000, limit: 0.8, from: 11, to: 14 };
/** The rows of consumer units around the one of the film, in the HOME frame (the film's board is (0, 0, 0) of it). */
export const ROWS = { nx: 9, ny: 5, nz: 9, dx: 420, dy: 280, dz: 700, origin: [-180, 165, 0] };
/** The siren on its roof (set ROOF): the foot of its mast on the ridge. */
export const SIREN = { at: [0, 0, 0], mast: 260, ridge: 900 };
