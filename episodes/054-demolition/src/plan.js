// DOSSIER 054 — Démolition : WHERE EVERYTHING STANDS. No import: tour.js, site.js, model.js and world.js read it.
// Centimetres, y up. TRUE SCALE (a 95 m tower seen from 200 m fills a vertical frame: no maquette is needed).
//
// THE SITE. The origin is the ground under the tower's axis. The tower's long side runs along x; its MAIN FRONT faces
// +z — toward the barrier, the residents and you, 200 m away on +z. The camera (kit/lib/stage.js, checked:
// position = target + d·(sin az·cos el, sin el, cos az·cos el)): az 0 looks from +z (from the barrier, at the main
// front) · az −90 from −x (the tower's left gable as you see it) · az 90 from +x · el < 0 looks up.
// The key light comes from −x, +y, +z: from the barrier, az between −10 and −45 has it on the front.
//
// THE BENCH. The system (model.js) stands on the bench origin: the ground-floor column's foot at [0, 0, 0], its
// drilled face toward +z, the exploder (`box`) on the floor in front-left of it. In the site, the same column is
// mounted at HERO.at (one of the tower's own columns, the front row) and the box at POST.box (the shot-firer's post,
// on the edge of the perimeter): world.js re-parents them, the cut to the bench matches on the column.
//
// THE STORY (docs/faits/054-demolition.md, contre-vérification): tour Kennedy, Loos (Nord), Sunday 20 July 2025,
// 11:30 — 95 m, 28 storeys, ≈ 800 kg of explosive, 10 mined levels, a 200 m perimeter, ≈ 19 000 t of rubble.
// RECONSTRUCTED (no firing plan is published; `sources` says so): the column grid, WHICH levels are mined, the holes,
// the charges, the lines, where the exploder stands, the order of the firing (bottom → top, as at Amiens 2010) and
// the sizes of the parts (the charge and the detonator are drawn a little larger than life). Nothing of this is
// ever written on screen as a number: no delay in ms, no charge mass, no count of charges.

/* ───────────────────────── the tower (tour.js) ───────────────────────── */
export const TOWER = {
  w: 3000, //          along x (the main front's width)
  d: 1600, //          along z
  levels: 28, //       level 0 (rez-de-chaussée) … 27 — « vingt-huit étages »
  storey: 330, //      floor to floor
  slab: 25, //         a floor slab's thickness
  roof: 28 * 330, //   9240: the roof slab's top
  top: 9500, //        the lift room and the parapet: 95 m
};
/** The floor of level `k` (its slab's top): k · storey. Level 0 stands on the ground. */
export const levelY = (k) => k * TOWER.storey;

/** The column grid (the same on every level): 7 along x × 3 along z, square columns, the outer ones flush with the
 *  fronts. Reconstruction: a tower of 1968 may stand on load-bearing walls (voiles) more than on columns — the script
 *  says « un poteau porteur », the picture shows columns. */
export const COLUMNS = { xs: [-1470, -980, -490, 0, 490, 980, 1470], zs: [-770, 0, 770], size: 60 };

/** The TEN mined levels (« dix niveaux sont minés », Batiweb) — WHICH ten is ours: the three lowest and a regular
 *  step up to the top quarter (Amiens 2010 mined 0-1-4-8-12 of 14). Ordered bottom → top: rank r = index. */
export const MINED = [0, 1, 2, 3, 6, 9, 13, 17, 21, 25];

/** The holes drilled in every column of a mined level: three, on the column's +z face (its −z face for the back row),
 *  at these heights above the level's floor. Same as the hero column's (HOLES below). */
export const HOLE_Y = [80, 150, 220];

/** THE column: level 0, front row, second bay left of the axis — the one the camera dives to on « Alors… on l'ouvre »,
 *  the one model.js builds. tour.js leaves its slot empty while the model stands there (world.js: `hero`). */
export const HERO = { at: [-490, 0, 770], level: 0 };

/** The rubble pile when it is over (fall 1): in the tower's footprint, a few metres beyond it — about three storeys
 *  high (Amiens: « un tas d'environ trois étages, à quelques mètres de l'emprise »). */
export const PILE = { h: 1000, spill: 600 };

/** The crate « 800 kilos » at the tower's foot (promesse, principe): front-left, on the ground. A crate of that mass
 *  of explosive is a cube of less than a metre: its smallness against the tower IS the picture. */
export const CRATE = { at: [-2150, 0, 1350], size: [100, 80, 80] };

/** The « 95 m » dimension line: along the front's right edge, a little off it. */
export const COTE = { x: 2300, z: 900, y0: 0, y1: TOWER.top };

/** The ghost of the WRONG fall (« basculer ») tips about the tower's right foot edge toward +x — toward the right
 *  neighbour — up to `deg`. */
export const GHOST = { pivot: [1500, 0, 0], deg: 38 };

/** The delay rings beside each mined level (« chaque charge attend son tour »): outside the right gable, one per
 *  mined level, facing +z. */
export const RINGS = { x: 1900, z: 400, r: 140 };

/* ───────────────────────── the site (site.js) ───────────────────────── */
/** The perimeter: 200 m around the tower (« deux cents mètres », mairie de Loos). */
export const PERIMETER = { r: 20000 };

/** The barrier on the perimeter, across your line of sight: a row of steel crowd barriers (and the tape), x from x0
 *  to x1, on the circle (z ≈ √(r² − x²)). Police in front of it, inside. */
export const BARRIER = { x0: -1800, x1: 1800, h: 110, police: [[-1100, 19930], [450, 19960], [1500, 19920]] };

/** You: behind the barrier, facing the tower (−z). The residents: a crowd of glass behind and beside you. */
export const YOU = { at: [250, 0, 20260] };
export const CROWD = { x0: -2600, x1: 2600, z0: 20350, z1: 21400, n: 22, seed: 54 };

/** The shot-firer's post on the perimeter's edge, front-left of the barrier: a folding table, the exploder on it.
 *  POST.box: where model.js's `box` stands in the site (on the table top). */
export const POST = { at: [-3200, 0, 19700], table: 75, box: [-3200, 76, 19700] };

/** The firing line across the ground, from the exploder to the hero column's foot (a polyline on the ground, y 2):
 *  site.js draws it and runs `run` along it; tour.js's risers take over at its end (`climb`). */
export const CABLE = [[-3200, 76, 19700], [-3200, 2, 19600], [-2600, 2, 12000], [-900, 2, 2400], [-520, 2, 860]];

/** The neighbours the tower must not touch (« sans toucher les voisins »): two slabs of glass flanking it, the ones
 *  the labels name — site.js builds them (with a storey drawn in the glass, like the tower). Gaps: ≈ 30 m and 25 m. */
export const NEIGHBOURS = [
  { id: "left", x0: -7600, x1: -4500, z0: -900, z1: 500, floors: 9 },
  { id: "right", x0: 4000, x1: 7800, z0: -1300, z1: 300, floors: 11 },
];
export const NEIGHBOUR_STOREY = 280;

/** L06's neighbourhood (buildQuartier, imported as is) as the town behind: its fronts face +z like ours, its street
 *  along x; placed BEHIND the tower so nothing of it stands between you and the tower. Provisional: site.js may move
 *  it (one line here) — never over the cable, the barrier or the neighbours. */
export const QUARTER = { at: [-800, 0, -4200], yaw: 0 };

/* ───────────────────────── the system (model.js) — bench coordinates ───────────────────────── */
/** The hero column, as model.js builds it: the column between the ground slab and the level-1 slab, a stub of each
 *  slab (and of the beams) so that « porteur » reads — what it carries goes on above it. */
export const COLUMN = { size: COLUMNS.size, h: TOWER.storey - TOWER.slab, slab: TOWER.slab, stub: 220 };

/** The three mine holes, drilled from the +z face toward −z (to two thirds of the column), the charge at the bottom,
 *  the stemming in front of it, the detonator in the charge, its leg wire out of the mouth. Drawn ≈ 1.5× life size. */
export const HOLES = { y: HOLE_Y, r: 2.6, depth: 40 };
export const CHARGE = { r: 2.0, len: 16 }; //     at the hole's bottom
export const DETONATOR = { r: 0.7, len: 9 }; //   pushed into the charge from the mouth side, its delay printed on it
/** The firing bus on the column: a small connector block beside the holes, where the line splits into the leg wires. */
export const BUS = { at: [24, 150, 33] };

/** The exploder (exploseur séquentiel): a case on the floor in front-left of the column on the bench; its line runs
 *  on the floor to the bus. In the site, it stands on POST's table. */
export const BOX = { at: [-150, 0, 110], size: [38, 16, 26] };

/** The bench: the system's radius (sizes the bench, its pool, its shadows) and where the light stands. */
export const SYSTEM = { size: 190, centre: [-40, 150, 30] };
