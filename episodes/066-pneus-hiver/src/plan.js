// DOSSIER 066 — Pneus hiver : where everything stands. Centimetres, Y up. No import: route.js, pneu.js, contact.js and
// world.js all read this file, and nothing else, to agree on a place.
//
// TWO FRAMES, one per set (world.js shows one at a time):
//
// THE ROAD (route.js). The origin is on the road's axis, ON the crosswalk's NEAR edge (the edge the cars come to).
// The cars drive toward −z; +x is THEIR RIGHT (cross((0,0,−1),(0,1,0)) = +x), −x their left. Two lanes, side by side:
// YOURS on the LEFT (x = MINE.x), THE OTHER on the right (x = OTHER.x) — a test, not a road scene (`sources` says so).
// A car's position is ONE number in METRES: how far its nose is BEFORE the crosswalk's near edge (+ before it,
// − beyond it). Its nose stands at z = 100·pos, its centre at carZ(pos). The road is flat from far behind to
// ROAD.climbAt, then it climbs (roadY) toward the ski station: anything on the road stands at y = roadY(z).
//
// THE BENCH (pneu.js, contact.js). The origin is where the tyre touches the snow: the tyre stands on it, its centre
// at y = TYRE.r, its axle along x (it rolls along z, toward −z, as on the car); the snow plaque's top is y = 0.
// Its OUTER sidewall (the one that carries the mark) faces −x — the key light's side.
//
// AZIMUTH (kit/lib/stage.js, l. 381: the camera stands at t + d·(sin az · cos el, sin el, cos az · cos el)):
// az 0 stands at +z (BEHIND a car), −90 at −x (a car's LEFT flank, the tyre's outer sidewall), ±180 in front.
// The key light comes from −x, +y, +z: from behind-left. A car seen from the front is lit from behind (its snow lit,
// its face in shadow); the bench tyre's outer sidewall is lit from az −30 to −150.
//
// SCALE: true for the road, the cars, the tyre (≈ 235/50 R19, the test's size: r ≈ 34 cm — it fits 011's arches).
// The tread is close to true (blocks of ≈ 2.6 × 3.4 cm, 8.5 mm deep). WHAT IS NOT TRUE, and so never measured on
// screen: the sipes' opening (a few tenths of a millimetre in reality; drawn wide open: SIPE.open), the snow's bumps
// (BUMP: a maquette), the thermometer. The distances the voice gives are the test's (`sources`): the cars' stops below.

/* ═══════════════════════════════ THE ROAD ═══════════════════════════════ */

/** The car: 011's body (its own plan.js says the same numbers): origin at its centre on the road, nose −z. */
export const CAR = { nose: -235, tail: 235, half: 92, roof: 146, belt: 96, floor: 31, front: -145, rear: 143, wheel: 34, track: 80 };
/** Its four hubs, in the CAR's frame (FL = front-left, the side −x). */
export const HUBS = { FL: [-80, 34, -145], FR: [80, 34, -145], RL: [-80, 34, 143], RR: [80, 34, 143] };
/** The two lanes' centres (x) — the car's centre runs on it. */
export const MINE = { x: -150 };
export const OTHER = { x: 150 };
export const LANE = { w: 300 };
/** The road: its half-width (two lanes), the flat snowy verge, then the banks of ploughed snow; where it starts to
 *  climb (z) and how steeply (6 %); far ahead it bends left (bendAt) — never reached by a car. */
export const ROAD = { half: 300, verge: 160, bank: { h: 70, w: 220 }, climbAt: -2600, slope: 0.06, bendAt: -9000, len: [-30000, 9000] };
/** The crosswalk: from its near edge z0 (the origin) to z1, its bands running ALONG the road (French: 50 cm bands,
 *  50 cm gaps), across the whole road. Half-buried in packed snow: the bands read, the snow between them too. */
export const CROSS = { z0: 0, z1: -400, band: 50, gap: 50, from: -275, to: 275 };
/** Where the cars stop (metres, nose before the near edge): the winter car at the edge; you, in summer tyres, ≈ 19 m
 *  beyond (the test: 30 m against 49 m); in the replay, in winter tyres, at the edge too. `start`: where both noses
 *  are on the first frame (the film is slowed on the road: they come from 30 m, braking). */
export const STOP = { other: 0, summer: -19, winter: 0, start: 9, brakeAt: 30 };
/** The pedestrian (kit figure, glass): crosses along x at z, from the left bank (walk 0) to the right one (walk 1).
 *  Mid-way across YOUR lane at walk ≈ 0.33. */
export const WALKER = { z: -210, from: -460, to: 460 };
/** The ski station the like drives toward: far up the climb, a cluster of lights. */
export const STATION = { at: [-900, 1500, -24000] };

/** Height of the road at z (0 on the flat, then the climb). Anything on the road stands there. */
export const roadY = (z) => (z < ROAD.climbAt ? (ROAD.climbAt - z) * ROAD.slope : 0);
/** A car's nose (z) and centre (z) for a position in metres. */
export const noseZ = (pos) => 100 * pos;
export const carZ = (pos) => 100 * pos - CAR.nose;
/** A hub of a car, in the ROAD's frame (flat-road approximation, good to the camera): lane x, position (m), hub key. */
export const hubAt = (laneX, pos, key = "FL") => {
  const h = HUBS[key];
  const z = carZ(pos) + h[2];
  return [laneX + h[0], roadY(z) + h[1], z];
};

/* ═══════════════════════════════ THE BENCH ═══════════════════════════════ */

/** The tyre: outer radius, width, the rim's radius (19 in: 24.1 cm, its lip 25), the tread's depth, the carcass. */
export const TYRE = { r: 34, w: 22, rim: 24.1, lip: 25, depth: 0.85, shoulder: 1.6 };
/** The tread: `pitches` repeats around the circumference (pitch ≈ 3.24 cm), `rows` blocks across, a circumferential
 *  groove between rows (grooveC), a transverse groove between pitches (grooveT); each block cut by `sipes` zig-zag
 *  sipes across it (the travel's direction is along the block's length). */
export const TREAD = { pitches: 66, rows: 5, block: { l: 2.6, w: 3.4, h: 0.85 }, grooveC: 0.9, grooveT: 0.64, sipes: 3 };
/** A sipe: true width 0.04 cm (0.4 mm); drawn open up to `open` (≈ 10 times true): the opening is a picture. */
export const SIPE = { w: 0.04, open: 0.4, zig: 0.25 };
/** The contact patch: its length along z and its width; the angle it spans on the tyre (± deg from the bottom). */
export const PATCH = { l: 14, w: 20, half: 12 };
/** The exploded tyre: the carcass and its sidewalls rise and part (the tread band stays on the snow, where it touches). */
export const EXPLODE = { rise: 12, part: 7 };
/** The rim, the disc and the caliper (repos only): the disc inboard (+x), the caliper on the disc's rear top quarter. */
export const DISC = { r: 17.5, thick: 3, inset: 7 };
export const CALIPER = { up: 12, back: 9, w: 9, h: 10, d: 14 };
/** The mark on the outer sidewall (−x face): the pictogram's centre at radius r, `at` degrees from the top toward the
 *  front (−z), `size` its height. Generic: a snowflake inside a three-peak mountain (no brand). */
export const MARK = { r: 29.5, at: 35, size: 5.2 };
/** The duel's twin: a second tyre (summer, smooth sidewall), standing behind the hero along z, same orientation. */
export const TWIN = { at: [0, 34, 95] };

/** The snow plaque under the tyre: its top at y = 0, across x and along z. */
export const SLAB = { w: 90, l: 220, h: 8 };
/** The flat strip of tread (eclate): `rows` × `pitches` blocks centred on the origin (the contact patch, unrolled). */
export const STRIP = { pitches: 5, spread: 1.7 };
/** The hero block: the centre row, the centre pitch (at the origin); solo lifts it and grows it (a picture). */
export const SOLO = { lift: 4, grow: 2.6 };
/** The compound: a cube cut from the hero block's heart, pulled out and up; silica grains in it. */
export const CORE = { size: 1, out: [-3.5, 9, 0], grow: 3 };
/** The principle's pair (two loose blocks, grown, on bumpy snow) — side by side ALONG z, seen in profile from −x:
 *  the winter block (veille) in front, the summer one (signal) behind; and the thermometer standing between them. */
export const PAIR = { winter: [0, 0, 40], summer: [0, 0, 52], grow: 2.6, thermo: [6.5, 0, 46], thermoH: 9 };

/** The snow's bumps (a maquette): height above the plaque's top at (x, z), 0 … ≈ BUMP.amp. Deterministic, shared:
 *  contact.js draws the snow with it, pneu.js molds its blocks onto it (`hug`). `roll` (m) slides the snow along +z. */
export const BUMP = { amp: 0.28, len: 1.3 };
export const bumpAt = (x, z) => {
  const k = (2 * Math.PI) / BUMP.len;
  const h = Math.sin(k * x * 0.83 + 0.7) * Math.sin(k * z) + 0.6 * Math.sin(k * 1.7 * z + 1.9 + 0.4 * Math.sin(k * 0.5 * x)) + 0.35 * Math.sin(k * 2.9 * (x + z) + 0.3);
  return BUMP.amp * (0.5 + h / 3.9);
};
/** The depth (cm) the tyre presses into the snow at `press` 1. */
export const CRUSH = { depth: 1.2 };
