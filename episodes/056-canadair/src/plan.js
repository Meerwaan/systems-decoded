// DOSSIER 056 — Canadair : where everything stands. No import: canadair.js, mer.js, cote.js and world.js read it.
// Centimetres, Y up. Every size here is the CL-415's at about its true scale (span 28.6 m, feuxdeforet.fr [S]);
// what no source gives (the tanks' shape, where exactly the four doors sit and which edge they hinge on, the scoops'
// size — drawn bigger than the real ≈ 10 cm to read) is DRAWN, not measured: `sources` says so, nothing of it is shown
// as a number.
//
// TWO FRAMES (docs/056-decors.md, « Les deux repères »):
//   · THE PLANE'S — the scene's origin. The CL-415 stands at the origin and never travels: nose toward −z, its RIGHT
//     wing (starboard) toward +x, y 0 = the keel at the step (the « redan », the hull's step). world.js only tilts it, by
//     `pitch`, `bank` about PIVOT, and LOWERS THE MAP by `alt` (the sea is at y −alt·100). canadair.js draws in this frame.
//   · THE MAP'S — the sea, the coast, the boats (mer.js, cote.js), in cm too: y 0 = the sea's level, the scooping axis
//     along −z from TOUCH (z 0, where the hull touches), the shore and the burning hill at +z (BEHIND the plane while
//     it scoops), your boat in the middle of the 400 m. world.js moves the map under the plane:
//       over 0  the plane is at map (0, alt, −run·100), heading −z (the sea: the scooping run)
//       over 1  the plane is at map (DROP.x, alt, DROP.z + run·100), heading +z (over the hill: the map turned half a
//               turn, the hill ahead, the sea behind) — `over` changes on a cut only
//
// Camera azimuth (kit/lib/stage.js, checked: the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)):
//   az 0     on +z: BEHIND the plane, looking at its tail toward the nose (on the sea: toward your boat ahead)
//   az −90   on −x: its LEFT flank (port) · az 90 its right (starboard)
//   az ±180  on −z: IN FRONT of it, looking back at its nose (on the sea: toward the hill behind it)
// The key light comes from −x, +y, +z (behind-left): the plane is most often filmed with az between −20 and −160.
export const DEG = Math.PI / 180;

/* ── the plane: a CL-415 (Canadair, today DHC-515), its frame ── */
/** Overall, about true (length 19.82 m, span 28.63 m [S]). `nose` and `tail` are the hull's ends, z. */
export const PLANE = { length: 1982, span: 2863, nose: -1060, tail: 922 };
/** What world.js tilts the plane about (≈ its centre of gravity, under the wing): pitch and bank turn about it. */
export const PIVOT = [0, 150, -60];

/** THE HULL — a flying boat: a boat's hull with wings (Wikipédia [S]). The LOWER hull is the boat (its V bottom, its
 *  chines, the step); the UPPER fuselage (cabin, cockpit, tail cone) sits on it — in the exploded view it lifts off
 *  and leaves « une coque de bateau ». `split` is the height of that seam (just over the cabin floor). */
export const HULL = {
  beam: 250, //     max width (the chines) · the fuselage above is 235 wide
  chine: 46, //     the chines' height at the step (the V bottom's deadrise: keel 0 → chine 46)
  deck: 300, //     the cabin roof, at the wing
  forefoot: 95, //  the bow's bottom at the nose (the forebody curves up from the keel to it)
  split: 130, //    the seam between the boat hull and the fuselage on it
  cockpit: [-880, -640], // the cockpit's glazing, z (front, back), on the upper fuselage
};
/** THE STEP (« redan », « une marche ») at the keel: the forebody's bottom (y 0) stops, the afterbody's starts `h`
 *  higher and rises toward the tail (y 165 at z 700). The scoops are just BEHIND it (Wikipédia, résumé du manuel [S]). */
export const STEP = { z: 0, h: 22, tailRise: 165 };
/** The afterbody's bottom height at z (≥ 0): from the step's top to the tail. */
export const afterY = (z) => STEP.h + (STEP.tailRise - STEP.h) * Math.min(1, Math.max(0, z / 700)) ** 1.4;

/** THE CABIN FLOOR (« le plancher ») — the tanks are UNDER it, in the hull, low and in the middle ([S]). */
export const FLOOR = { y: 112, z0: -560, z1: 300, w: 220, t: 4 };
/** THE TANKS — two, side by side (port, starboard), low and centred, under the floor: together 6 137 L when full
 *  (fiche DHC-515 [P]); the number of compartments is NOT said (sources disagree). Each: x from `x0` to `x1` on its
 *  side (mirrored), y from `y0` to `y1`, z from `z0` to `z1` (≈ 3.06 m³ each). */
export const TANKS = { x0: 8, x1: 105, y0: 30, y1: 105, z0: -300, z1: -10 };
/** THE SCOOPS (« écopes », probes) — two, retractable, under the belly just aft of the step ([S]). `x` each side
 *  (mirrored), `z` their axis, `len` the housing along z, `w` its width, `drop` how far the probe reaches under the
 *  afterbody's bottom when out (its mouth then in the water, facing −z: the sea comes at it), `mouth` its opening
 *  (drawn ≈ twice the real ≈ 10 × 12 cm, to read). The duct climbs from the mouth into its tank's floor (`duct`). */
export const SCOOP = { x: 42, z: 46, len: 34, w: 14, drop: 32, mouth: [20, 16], duct: { top: 72, toZ: 18 } };
/** THE FOUR DOORS (« trappes ») in the hull's bottom, under the tanks, two left, two right (BEAD-air photo n° 6 [P]).
 *  Latched by the controls, OPENED BY THE WATER'S WEIGHT, each with a damper to the airframe (BEAD-air § 2.2 [P]).
 *  Each: centre (x, z), `l` along z, `w` across; hinged on its OUTBOARD edge (drawn: no source gives the side), it
 *  swings down to `open` degrees; its damper runs from its inboard edge up to a hull frame (`damper` cm above). */
export const DOORS = {
  list: [[-56, -232], [-56, -82], [56, -232], [56, -82]],
  l: 136, w: 78, open: 72, damper: 70,
};
/** The bottom's height at (x, z) on the forebody (the V): what the doors and the tanks' floor follow. */
export const bottomY = (x, z) => (z <= STEP.z ? 0 : afterY(z)) + Math.min(1, Math.abs(x) / (HULL.beam / 2)) * HULL.chine;

/** THE WING — high, on top of the fuselage, straight. `y` its lower surface at the root, `le` its leading edge (z),
 *  `chord`, `thick`. THE ENGINES — two turboprops on it (`x` each side), their thrust line `y`, the propeller's plane
 *  `propZ` (ahead of the leading edge), its radius `r` (≈ 3.97 m wide, four blades), the nacelle from `propZ` to `aft`. */
export const WING = { y: 330, le: -250, chord: 350, thick: 62, tipChord: 300 };
export const ENGINE = { x: 420, y: 362, propZ: -470, aft: 130, r: 199, blades: 4, nacelle: 92 };
/** THE TAIL — a fin and, on its top, the horizontal tail (a T-tail). */
export const TAIL = { fin: { z0: 560, z1: 922, top: 885, chord: 380 }, stab: { y: 860, z: 790, span: 1000, chord: 200 } };
/** THE FLOATS — two, near the wing tips, on pylons under the wing ([S]): they keep the plane level on the water. `x`
 *  each side (mirrored), `y0` their bottom with the plane level (the sea at y 40 while scooping: 18 cm clear; a
 *  bank of ≈ 1° puts one in the water), centre `z`, `len`, `w`, `h`. */
export const FLOAT = { x: 1210, y0: 58, z: -60, len: 330, w: 82, h: 72 };

/** THE EXPLODED VIEW (canadair.js, `explode` 0 → 1), cm in the plane's frame: what lifts off what, in ONE vertical
 *  frame seen three-quarter low (VIEW.exploded). The boat hull (« coque »), its step and its four doors stay; the
 *  fuselage lifts off it; the wing (engines, floats on it) higher and its halves apart; the floor lifts over the
 *  tanks, the tanks a little out of the hull; the scoops drop under it. The tail goes with the fuselage. */
export const EXPLODE = {
  fuselage: [0, 330, 0],
  wing: [0, 560, 0], wingApart: 260, // each half also slides ±260 cm outward
  floor: [0, 200, 0],
  tanks: [0, 72, 0], tanksApart: 34, // each tank also ±34 cm outward
  doors: [0, -60, 0],
  scoops: [0, -150, 0],
};

/* ── the system on the bench ── */
/** ≈ the plane's radius: sizes the bench, its light, its shadows. */
export const SIZE = 1450;
/** On the bench the plane is held `y` above the bench's floor (the exploded scoops stay over it): BENCHAT is where
 *  the plane's origin stands there. */
export const BENCHAT = [0, 300, 0];
/** Where the light stands around the plane (its centre), and its size. */
export const SYSTEM = { centre: [0, 200, -60], size: SIZE };

/* ── the water: what the tanks hold, how fast it comes ── */
/** 6 137 L full (fiche DHC-515 [P]), in 12 s (« pour la capacité pleine » [P]), over ≈ 410 m of run (feuxdeforet.fr,
 *  Wikipédia [S]) at ≈ 130 km/h (70 kt [S]). ≈ 510 L/s on average (calcul [O]: the voice says « environ cinq cents »). */
export const WATER = { litres: 6137, seconds: 12, run: 410, kmh: 130 };
/** The header's countdown (main.js): what is left of the 12 s, read from `run` (0 at the touch, 410 m when full). */
export const fillLeft = (run) => WATER.seconds * Math.min(1, Math.max(0, 1 - run / WATER.run));

/* ── the map (cm, y 0 = the sea) ── */
/** Where the hull touches the sea: the scooping run starts here and goes −z. */
export const TOUCH = { z: 0 };
/** The 400 m of sea « à raser » (the run, ≈ 410 m [S]) — the band the picture marks on the sea, `w` wide. */
export const STRIP = { z0: 0, z1: -41000, w: 5000 };
/** The whole axis the plane needs: more than a kilometre of open sea (1 340 m to come down from 15 m, scoop and
 *  climb back to 15 m, Wikipédia [S]) — from `from` (it comes down) to `to` (back at 15 m). */
export const AXIS = { from: 45000, to: -89000, w: 9000 };
/** « Reste à cinq cents mètres, au moins » (bateaux.com [S], a floor, not a rule): how far from the axis. */
export const SAFE = { d: 50000 };
/** YOUR BOAT — a small open motorboat of glass (≈ 6.5 m), in the MIDDLE of the 400 m, beside the keel's line (the
 *  plane's right wing tip passes ≈ 1.5 m from its side: the float skims by it). Its bow toward +z (it faces the
 *  plane). `x`, `z` its centre; `deck` the deck's height; `prow` the stem's tip (from the centre, along its bow). */
export const BOAT = { x: 1700, z: -20500, len: 650, beam: 240, deck: 55, prow: 325, yaw: 0 };
/** Your friend's boat (the like): IN the axis, further on, past the run's end — standing, phone up, filming. */
export const PAL = { x: -700, z: -36000, len: 560, beam: 220, yaw: 70 };
/** The diver (the comment): 3 m under the surface, near the axis. Nothing tells his size against a scoop. */
export const DIVER = { x: 600, z: -26000, depth: 300 };
/** THE SHORE and THE BURNING HILL — a maquis hill behind the run (a scenario: `sources`). The shore at `shore` (z),
 *  the crest at `crestZ` (`crestY` high), running along x from `x0` to `x1`; past the crest it falls to `backY`. */
export const HILL = { shore: 95000, crestZ: 170000, crestY: 26000, backZ: 240000, backY: 15000, x0: -260000, x1: 260000 };
/** The ground's height (cm) at map (x, z): 0 on the sea, the hill rising from the shore to its crest. Pure math. */
export function hillY(x, z) {
  if (z <= HILL.shore) return 0;
  const wave = 1 + 0.12 * Math.sin(x / 37000) + 0.07 * Math.sin(x / 14000 + 1.3);
  if (z <= HILL.crestZ) {
    const s = (z - HILL.shore) / (HILL.crestZ - HILL.shore);
    return HILL.crestY * wave * s * s * (3 - 2 * s);
  }
  const s = Math.min(1, (z - HILL.crestZ) / (HILL.backZ - HILL.crestZ));
  return (HILL.crestY + (HILL.backY - HILL.crestY) * s * s * (3 - 2 * s)) * wave;
}
/** THE FIRE FRONT on the hill's flank, facing the sea: its foot at `z`, from `x0` to `x1` (≈ 1 km of front). */
export const FRONT = { z: 140000, x0: -45000, x1: 55000 };
/** Where the water lands (`over` 1: the plane passes over it at run 0, heading +z), and how high over the ground the
 *  plane drops (drawn: the drop height is NOT sourced — nothing shows it as a number). */
export const DROP = { x: 6000, z: 140000, above: 4000 };
/** The drop's altitude (m above the sea) world.js and the acts use for `alt` over the hill. */
export const DROP_ALT = (hillY(DROP.x, DROP.z) + DROP.above) / 100;

/** The next file's teaser (057, the washing machine), alone on the bench (SET.NEXT): ≈ 60 × 85 × 60 cm standing on
 *  the bench's floor, its door and drum facing +z (a camera at az 0…−40 sees into it, lit by the key), the drum's
 *  centre at `drum`, radius `drumR`; its two concrete blocks (« environ vingt-cinq kilos », 057) solid inside. */
export const NEXT = { w: 60, h: 85, d: 60, drum: [0, 48, 6], drumR: 24 };
