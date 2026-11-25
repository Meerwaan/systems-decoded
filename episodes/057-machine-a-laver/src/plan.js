// DOSSIER 057 — Machine à laver : the plan of the set. Centimetres, y up, the kitchen floor is y = 0. No import here:
// model.js, cuisine.js and world.js all read it — it is what lets them be built at the same time.
//
// THE ORIGIN is the centre of the washing machine's footprint on the floor, where it was installed (walk 0). Its DOOR
// (the porthole) faces +z; x runs to the RIGHT as you stand in front of it. It stands where 047 put its dishwasher:
// at the end of 009's run, under the worktop that continues it, its back against the kitchen wall (z −30).
// Azimuth (kit/lib/stage.js line 381, checked: the camera stands at t + d·(sin az · cos el, sin el, cos az · cos el)):
// az 0 stands at +z — IN FRONT of the porthole —, az −90 at −x (its LEFT flank, the sink's side), ±180 behind it
// (−z: through the kitchen wall, the back panel and its transport bolts). The key light comes from −x, +y, +z:
// front-left; a camera between az −20 and −70 has it at its shoulder.
//
// ONE SCALE, TRUE: a generic 60 cm front-loading washing machine (no maker's model), its parts at their usual
// places (sizes from service pictures; never written on screen). Reconstituted, `sources` says so: where the springs
// and the dampers are (springs above, dampers below — the usual layout, the voice never says it), the shape of the
// two concrete blocks, the three transport bolts. No motor, no belt (not sourced in this file: never drawn).
// The kitchen is 047's (047-lave-vaisselle/src/cuisine.js, itself 009's kitchen moved): imported unchanged, it keeps
// its own plan; ITS origin is this origin (its dishwasher stood exactly here).

/* ───────────── THE CABINET (model.js: the carrosserie, X-ray glass) ───────────── */
/** The body (without its feet): 60 wide, 85 high, 57 deep; the front face at z 30, the back panel at z −27. */
export const CAB = { x0: -30, x1: 30, y0: 2.5, y1: 85, z0: -27, z1: 30, wall: 0.8 };
/** The control strip along the top of the front (the programme knob at the left, the display at the right). */
export const PANEL = { y0: 75, y1: 85, knob: [-17, 80, 30.6], knobR: 4.2, display: [9, 80.5, 30.2] };
/** The door: the porthole's ring and its glass bulge, hinged on the left (never opened in this film). */
export const DOOR = { centre: [0, 46, 30], ringR: 21, glassR: 15.5, bulge: 6 };
/** The four adjustable feet (their centres on the floor). */
export const FEET = [[-25, 0, -22], [25, 0, -22], [-25, 0, 25], [25, 0, 25]];
export const FOOT = { r: 2.6, h: 2.5 };
/** The corner that gets dented (« s'abîme à chaque essorage »): the front-right bottom corner, the side the camera sees. */
export const DENT = [29, 8, 29];

/* ───────────── THE SUSPENDED UNIT (model.js: solid — the system) ───────────── */
/** The tub (cuve): plastic, a cylinder lying along z; its front bellows (the gasket) run to the door. */
export const TUB = { centre: [0, 47, -1], r: 27, z0: -22, z1: 20, bellows: { r: 17, z1: 30 } };
/** The drum (tambour): perforated stainless steel, inside the tub, three lifters. Inner radius 23 cm: the counter's
 *  radius (main.js, `kgOf`): « un kilo de linge mal placé » sits against it. */
export const DRUM = { centre: [0, 47, -1], r: 23.5, rIn: 23, z0: -18, z1: 17, lifters: 3 };
/** The laundry: spread round the drum's wall (clump 0) → one ball stuck to one side (clump 1, ≈ 9 cm). */
export const LAUNDRY = { ballR: 9 };
/** The two counterweights (contrepoids), concrete, bolted to the tub by long bolts (two each):
 *  TOP — a slab astride the tub, its underside curved to the tub; FRONT — a thick C-ring round the tub's mouth,
 *  open at the bottom, between the tub and the door. Together « environ vingt-cinq kilos » (never displayed). */
export const WEIGHT_TOP = { x0: -21, x1: 21, y0: 72, y1: 81, z0: -13, z1: 13 };
export const WEIGHT_FRONT = { centre: [0, 47, 23.5], rIn: 18.5, rOut: 27, z0: 20.5, z1: 26.5, open: 70 }; // `open`: degrees left open at the bottom
/** Springs (ressorts): the tub HANGS from them — from lugs on its upper flanks to the cabinet's top rails. */
export const SPRINGS = [{ from: [-23, 66, -8], to: [-26.5, 84, -8] }, { from: [23, 66, -8], to: [26.5, 84, -8] }];
/** Dampers (amortisseurs): from lugs under the tub to the cabinet's base. */
export const DAMPERS = [{ from: [-12, 22, -4], to: [-19, 4, -4] }, { from: [12, 22, -4], to: [19, 4, -4] }];
/** The three transport bolts: their heads on the back panel (z0 of the cabinet), their rods through it into lugs on
 *  the tub's back (`depth` long). `bolt` 0 screwed in → 1 out and dropped behind; `caps` the plastic caps in the holes. */
export const BOLTS = { heads: [[-17, 66], [17, 66], [0, 25]], headR: 2.2, rodR: 0.7, depth: 9 };

/* ───────────── THE MOTION (model.js reads these constants; the acts move the numbers) ───────────── */
/** The cabinet's hammering (`knock` = its amplitude): hops of up to `hop` cm, a rock of `rock`°, at `hz` in FILM time —
 *  a readable cadence (the real one is the drum's, far too fast to read: reconstituted, `sources` says so). */
export const KNOCK = { hz: 3, hop: 1.4, rock: 1.2 };
/** Walking (`walk`, cm forward along +z): the cabinet also turns a little as it walks (a machine twists as it goes). */
export const WALK = { turn: 0.25, max: 18 }; // turn: degrees per cm, toward −x · max: the walk never goes past this
/** The free tub's swing (`sway` = its amplitude): up to `cm` across and `deg` of tilt, at `hz` (film time). */
export const SWAY = { hz: 1.6, cm: 2.6, deg: 2.2 };
/** The drum: `drum` is the ANGLE (turns) where the laundry and its arrow are drawn — a stroboscope the acts tween at
 *  ≤ 0.5 turn per second; the steel itself is smeared by `rpm` (≥ 200: a smooth cylinder, never a flicker). */
export const SPIN = { smear: 200 };

/* ───────────── THE BENCH (world.js, model.js) ───────────── */
/** The plan point that sits at the bench's origin: the tub's bottom just over the pool. */
export const BENCH_FROM = [0, 18, -1];
/** Bench props, in BENCH coordinates: the twin tub WITHOUT concrete (principe: « plus la cuve est lourde… »), and
 *  the 500-kilo weight (a cast-iron weight with its ring, ≈ 36 cm) that drops beside the tub. */
export const BENCH = { twin: [80, 0, 0], weight: [-66, 0, 14], weightH: 36 };
/** ≈ the radius of the suspended unit: sizes the bench, its light, its shadows. */
export const SYSTEM = { size: 40 };

/* ───────────── THE ROOM (cuisine.js, around 047's kitchen) ───────────── */
/** 047's kitchen: its room turns at x 120 (its right wall); its sink at x −171. The moving boxes stand right of the
 *  machine, in the corner, and in the room. YOU stand among them, facing the machine. */
export const ROOM = { cornerX: 120, wallZ: -30 };
export const BOXES = [
  // [x, z, w, d, h, turn°, y0] — the stacks right of the machine (behind it in the hook) and three in the room
  [62, -6, 50, 40, 40, 4, 0], [64, -4, 44, 36, 32, -6, 40], [98, 26, 36, 34, 44, 12, 0],
  [70, 58, 40, 40, 36, -10, 0], [-170, 130, 46, 40, 38, 20, 0], [46, 128, 34, 30, 30, -24, 0],
];
export const YOU = { x: 92, z: 104, turn: -128 }; // turn: where you face (degrees about y; 0 faces +z)
/** The skid marks: they run from each front foot's start to where it is (`walk`). */
export const MARKS = { w: 3.2 };
