// DOSSIER 061 — Sirène : the plan of the set. Centimetres, y up, the STREET is y = 0. No import here:
// sirene.js, ville.js, panache.js and world.js all read it — it is what lets them be built at the same time.
//
// THE PLACE (a reconstitution, `sources` says so): a street of Rouen at dawn, the siren on the flat roof of a
// six-storey building, the smoke of a burning factory drifting over the town. Not « the » siren of Rouen, not a
// recording of 26/09/2019: a siren of the national network, ONE (two sirens at most ever on screen).
//
// THE COMPASS (for the words only; nothing is shown): −z is the SOUTH-WEST (the port, the factory on the horizon),
// +z the NORTH-EAST (where the smoke drifts, over the town and over the camera). The street runs along x; +x leads
// to the school at its end. The siren's building stands on the street's −z side; its façade faces +z.
//
// THE AZIMUTH (kit/lib/stage.js, checked: camera = t + d·(sin az · cos el, sin el, cos az · cos el)):
//   az 0     the camera on the +z side of its target, looking toward −z (toward the factory)
//   az −90   the camera on the −x side, looking toward +x (down the street, toward the school)
//   az −30   from the north-east and a little west: the siren in front, the smoke and the factory BEHIND it (the hook)
//   az 180   from the south-west, looking north-east (the street seen from behind the siren)
//
// THE SCALE. The building, the street, the siren: true scale. The factory, its glow and the plume: a MAQUETTE at the
// subject's scale (true order of magnitude — ≈ 2.5 km away, a plume 100 to 150 m high — but no length is ever shown,
// `sources` says so). They do not take the fog (world.js keeps a thin fog for the town only).

/* ─────────────── the signal (arrêté du 23/03/2007; facts: docs/faits/061-sirene.md) ─────────────── */
export const SIGNAL_ = {
  cycle: 101, //     seconds: ONE cycle of the national signal (1 min 41 s) — the TEST is one cycle
  cycles: 3, //      the ALERT: three cycles…
  gap: 5, //         …separated by five seconds of silence (what the chute lights up)
  end: 30, //        the END of the alert: 30 s of one continuous tone, no rise and fall
  holes: 8, //       holes in the rotor and in the stator (« en général 8 », the arrêté's annex)
  hz: 380, //        puffs per second: the fundamental (= rotation × holes)
  rpm: 2850, //      ≈ 380 × 60 / 8 — a calculation, said « près de trois mille tours par minute »
};

/* ─────────────── the town (ville.js) ─────────────── */
/** The siren's building: a flat roof (a terrace with its parapet), six storeys. Its façade on the street faces +z. */
export const BLDG = { x0: -900, x1: 900, z0: -700, z1: 500, h: 1800, parapet: 100 };
/** The street, along x: façade to façade from z 500 to z 1700 (pavements 200 cm each side, roadway 800). */
export const STREET = { x0: -9000, x1: 9000, z0: 500, z1: 1700, walk: 200 };
/** The building across the street (where you live): z 1700 → 2700, five storeys and a slate roof. */
export const ACROSS = { x0: -1100, x1: 1300, z0: 1700, z1: 2700, h: 1500, ridge: 450 };
/** Your door, in the façade across (its middle, on the pavement's edge of the façade), 120 wide, 230 high. */
export const DOOR = { at: [420, 0, 1700], w: 120, h: 230 };
/** You, on the pavement across the street, in front of your door (where you stand when the siren sounds). */
export const YOU = { at: [180, 0, 1520], height: 176 };
/** The school that closes the street at +x: its façade faces −x, its windows lit veille on « enfants ». */
export const SCHOOL = { x: 6200, z0: 400, z1: 1800, h: 1100 };
/** The parent (the like): runs along the pavement from `from` toward the school, slows, stops at `stop`. */
export const PARENT = { from: [-600, 0, 1560], stop: [2600, 0, 1560] };
/** The pigeons on the parapet, on the street side, either side of the mast (they burst off on the first frame). */
export const PIGEONS = { z: 470, x0: -700, x1: 200, y: 1900, n: 9 };
/** The prefecture, far to the west: a grand building of glass whose order runs to the siren's cabinet (eclate). */
export const PREFECTURE = { at: [-42000, 0, -26000], w: 6000, h: 2400 };

/* ─────────────── the smoke and the sky (panache.js) ─────────────── */
/** The factory on fire, at the port (a maquette: ≈ 2.5 km), its red glow at the foot of the column. */
export const FACTORY = { at: [35000, 0, -240000], w: 30000 };
/** The plume: it rises from the factory to `top`, bends with the wind and runs NE over the town (+z), high:
 *  its belly at `belly` over the siren's building, its far edge out of the frame. 0 → 1 (`plume`) is how far it has run. */
export const PLUME = { top: 15000, belly: 9000, width: 22000, wind: [-0.15, 0, 1] };

/* ─────────────── the system (sirene.js) — its own frame: origin at the MAST'S FOOT, on the roof ─────────────── */
/** Where the mast stands on the roof (world): near the street-side corner, so that the roof shot plunges into the street. */
export const MAST = { at: [-320, 1800, 320], h: 300, r: 6 };
/** The head (local, above the mast): a VERTICAL axis. From the bottom: the motor, the turbine housing with the rotor
 *  under the stator, a crown of eight horns (pavillons), one on each stator hole, a conical rain cap. */
export const MOTOR = { y0: 0, h: 34, r: 15 }; //                    finned, three-phase
export const HOUSING = { y0: 34, h: 18, r: 28 }; //                 the turbine's drum: air in by its underside grille
export const ROTOR = { y: 46, r: 25, t: 1.6, holeR: 4.5, holeAt: 17 }; //   the disc that turns: 8 holes (SIGNAL_.holes)
export const STATOR = { y: 49, r: 27, t: 2.2, holeR: 4.5, holeAt: 17 }; //  the disc that stays: 8 holes, the same circle
export const HORNS = { y: 51, len: 34, r0: 4.5, r1: 13, tilt: 12 }; //      eight pavillons, out and slightly down
export const CAP = { y: 56, h: 26, r: 40 }; //                      the rain cap: a flat cone over the crown
/** The head's size (local, from the mast's top): ≈ 82 cm high, ≈ 130 cm across the horns. */
export const HEAD = { h: 82, r: 65 };
/** The control cabinet at the mast's foot (local), its door facing the street (+z): the contactor, the green
 *  watch-light, the radio antenna on its roof, the cable that climbs the mast to the motor. */
export const CABINET = { at: [-110, 0, 40], w: 60, h: 100, d: 30, antenna: 70 };

/* ─────────────── where things are, in the world ─────────────── */
/** The head's base (the motor's bottom) in the town: what benchCut takes as its origin. */
export const HOME = [MAST.at[0], MAST.at[1] + MAST.h, MAST.at[2]];
/** On the bench the mast is hidden and the head's base stands on the bench's origin; the cabinet stands beside it
 *  (sirene.js `bench` layout). The system's root is therefore lowered by the mast's height. */
export const BENCHAT = [0, -MAST.h, 0];
/** The system on the bench: ≈ its radius (sizes the bench, its pool, its shadows) and its middle (local to the bench). */
export const SYSTEM = { size: 90, centre: [0, 40, 0] };
/** Useful points, world: the head's middle (the crown of horns), the cabinet's door. */
export const HEADAT = [HOME[0], HOME[1] + STATOR.y, HOME[2]];
export const CABAT = [MAST.at[0] + CABINET.at[0], MAST.at[1] + CABINET.h / 2, MAST.at[2] + CABINET.at[2] + CABINET.d / 2];
