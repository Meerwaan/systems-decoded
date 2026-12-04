// DOSSIER 061 — Sirène : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by sirene.js, ville.js, panache.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Two sets. The TOWN: a street of Rouen at dawn under the plume of a burning factory, seen like an X-ray — the
// building, its flat roof and its pigeons, the street, you on the pavement, your door, the school at the end; and
// solid in all that glass the only thing that matters: the siren on its mast and its cabinet. The BENCH: that same
// siren alone on its pool of light — the head, the cabinet beside it, no mast. ONE object, re-parented: the cut from
// one to the other matches on it, in place (benchCut, origin HOME).
// Three colours. signal is the threat: the fire at the factory's foot, the plume's underside, the smoke in the street,
// the silence counter. veille is the system alive: the order that runs from the prefecture, the current to the
// motor, the pressure fronts when the siren sounds, the watch-light, the school's windows, the end-of-alert tone.
// ink is the rest.
//
// THE STORY (docs/faits/061-sirene.md; a reconstitution): Rouen, 26/09/2019, the plume of the factory over the town
// at dawn — « vers huit heures, cinq heures après le début » is all the voice says. Your siren starts its cycle
// (1 min 41 s); at zero it stops; five seconds of silence; it starts again: the alert is THREE cycles, the test ONE.
// The end of the alert is 30 s of one continuous tone. Nobody is hurt; no siren « saves » Rouen.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  SIGNAL_, BLDG, STREET, ACROSS, DOOR, YOU, SCHOOL, PARENT, PIGEONS, PREFECTURE, FACTORY, PLUME,
  MAST, MOTOR, HOUSING, ROTOR, STATOR, HORNS, CAP, HEAD, CABINET, HOME, BENCHAT, SYSTEM, HEADAT, CABAT,
} from "./plan.js";
import { buildSiren } from "./sirene.js";
import { buildVille } from "./ville.js";
import { buildPanache } from "./panache.js";

export const SET = { BENCH: 0, TOWN: 1 };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SIZE = SYSTEM.size;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens, on the CLOSE-UPS only (the poses that spread CLOSE): the pair rotor-stator in focus, the horns melt
 *  `air`    off: no gain proven at 270 px (the plume is its own light)
 *  `finish` the surface of the solid parts: machining grain and handling marks that break the reflections
 *  Every pose says its lens (dof 0 unless it spreads CLOSE): a cut never inherits the blur of the shot before. */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

const [HX, HY, HZ] = HOME;
const [MX, MY, MZ] = MAST.at;

// The first frame is the hook, « Ta sirène hurle. » : low at the mast's foot, looking up at the siren from the
// north-east side — its horns flaring over the lens, the rotor a blur, the fronts leaving it; behind and above it,
// far, the black column of the factory, red at its foot. The title card holds the top slot: the siren sits under it.
// PROVISIONAL (candidate A, set on bouchons): the planche of candidates (docs/061-actes.md) chooses it, pasted here
// before the acts are staged.
export const POSE0 = { tx: HX, ty: HY + 40, tz: HZ, d: 330, az: -28, el: -24, fov: 46, shift: -120, side: 40, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.TOWN,
  /* ── the town (ville.js) ── */
  shell: 1, //    the X-ray of the town: buildings, roofs, street (0–1)
  day: 0, //      0 Rouen at dawn under the plume · 1 a Wednesday at noon, clear (the test): windows off, hard shadows.
  //              Read by ville.js AND panache.js. Switched on a cut only (never tweened in a shot).
  pigeons: 0.12, // the pigeons of the parapet: 0 perched · → 1 burst off and gone (0.12: already leaving on frame 0)
  you: 1, //      you on the pavement across the street, a body of glass (0–1)
  look: 0, //     you raise your head toward the sound (0 → 1)
  leave: 0, //    you turn away to go on under the smoke (« tu crois que c'est fini ») (0 → 1)
  home: 0, //     you walk to your door and in; the door shuts as it reaches 1 (« Tu rentres, à l'abri »)
  crowd: 0, //    Wednesday noon: people in the street who do not raise their heads (0–1; with day 1 only)
  school: 0, //   the school's windows lit veille (« tes enfants » — they are already sheltered) (0–1)
  parent: 0, //   the like: a parent running toward the school · 0 hidden · → 0.85 running, slowing · 1 stopped
  /* ── the sky (panache.js) ── */
  plume: 0.75, // the factory's plume: 0 none · 0.5 the column stands and bends · 1 run over the town, out of the frame NE
  fire: 1, //     the red glow at the factory's foot and on the plume's underside (0–1)
  murk: 0, //     the smoke come down into the street: it darkens it, signal from underneath (0–1)
  /* ── the system (sirene.js) ── */
  spin: 1, //     the rotor's speed: 0 still · 1 full speed (≈ 2 850 tr/min: a blur) — the motor's hum, the horns' shiver
  turns: 0, //    the rotor's angle in turns when it is SLOW (spin < 0.3): the acts tween it (principe: holes crossing holes)
  waves: 1, //    the pressure fronts leaving the horns (0 silence → 1 sounding); their spacing follows `spin`
  range: 0.35, // how far the fronts travel: 0 around the head · 1 across the whole town under the plume
  steady: 0, //   0 the rise-and-fall of the national signal · 1 one continuous tone (the end of the alert)
  puffs: 0, //    the principe: one puff drawn at each hole crossing a hole (0–1), on the pair isolated
  pair: 0, //     the core isolated: 0 the whole head · 1 only the rotor and the stator (the rest fades to its edges)
  explode: 0, //  on the bench: 0 assembled → 1 apart (the cap up, the crown of horns opened outward, the motor down)
  order: 0, //    the prefecture's order: a veille head of light that runs to the cabinet's antenna (0 → 1 arrived)
  power: 1, //    the contactor shut and the current climbing the cable to the motor (0 off · 0.1 the clack · 1 at the motor)
  watch: 0, //    the cabinet's green watch-light (at rest, « elle attend ») (0–1)
  litCab: 0, litMotor: 0, litRotor: 0, litStator: 0, // the part the voice names glows faintly veille (0–1)
  /* ── the header (main.js) ── */
  chrono: 101, // seconds left in the current cycle (101 → 0): the header's clock, « 1:41 »
  cyc: 1, //      which cycle is sounding (1 – 3); 0 none (the header shows « — »)
  ofThree: 0, //  0 « Cycle 1 » · 1 « Cycle 1 / 3 » (the three is not shown before the voice says it)
  quiet: 0, //    the seconds of silence after zero (0 – 5): the header's second counter turns signal and counts
  cal: 0, //      1: the header reads the test's date, « Test · mer. 2/12 » (repos)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: HX, fy: HY + 40, fz: HZ, fs: 900, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). Starting points, set on
 *  BOUCHONS: the builders give better ones in their journals (docs/journal/061-sirene.md, -ville.md, -panache.md). */
// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
export const VIEW = {
  hook: POSE0,
  /* ── the town ── */
  // [A] the hook pulled back a little (« avance »): the plume runs to the frame's edge over the town
  hookWide: { ...P, tx: HX, ty: HY + 60, tz: HZ, d: 520, az: -30, el: -16, fov: 46, shift: -200, side: 40 },
  // from the parapet, wide: the roofs of Rouen, the plume over them toward the north-east (scene « panache »)
  roofs: { ...P, tx: 1500, ty: 1200, tz: 5000, d: 6200, az: -160, el: 18, fov: 46, shift: 0 },
  // plunging into the street from the roof's edge: you on the pavement across, your door, the street toward the school
  street: { ...P, tx: 450, ty: 60, tz: 1520, d: 1500, az: -137, el: 60, fov: 40, shift: 0 },
  // down in the street, low, behind you: you, the siren up on its roof, the smoke (« tu restes dehors »)
  under: { ...P, tx: 330, ty: 260, tz: 1480, d: 680, az: -110, el: -8, fov: 50, shift: 0 },
  // up the mast to the head (« c'est elle qu'on ouvre »): act 2 cuts to the bench from it
  mast: { ...P, tx: HX, ty: HY + 30, tz: HZ, d: 380, az: -32, el: 8, fov: 34, shift: -40 },
  // the cabinet at the mast's foot, its door open on the contactor (eclate « l'armoire »)
  cabinet: { ...P, ...CLOSE, tx: CABAT[0], ty: CABAT[1], tz: CABAT[2], d: 260, az: -38, el: 14, fov: 30, shift: 100 },
  // down the street to the school at its end (« tes enfants », the like)
  school: { ...P, tx: 4000, ty: 400, tz: 1200, d: 2814, az: -87, el: -5, fov: 34, shift: 0 },
  // the prefecture far away and the siren: the order's whole run, high (eclate « préfecture »)
  order: { ...P, tx: -39000, ty: 800, tz: -24000, d: 17000, az: -122, el: 40, fov: 40, shift: 0 },
  /* ── on the bench (the head's base on the origin, the cabinet beside it) ── */
  whole: { ...P, tx: -70, ty: 55, tz: -25, d: 700, az: -34, el: 14, fov: 30, shift: 120 },
  exploded: { ...P, tx: -45, ty: 85, tz: -20, d: 820, az: -30, el: 20, fov: 30, shift: 120 },
  cabBench: { ...P, ...CLOSE, tx: -125, ty: 60, tz: -52, d: 240, az: -28, el: 12, fov: 30, shift: 100 },
  motorBench: { ...P, ...CLOSE, tx: 0, ty: MOTOR.y0 + MOTOR.h / 2, tz: 0, d: 200, az: -30, el: 12, shift: 100 },
  // THE PAIR: the rotor under the stator, three-quarter from above (the holes read as holes)
  pair: { ...P, ...CLOSE, tx: 0, ty: 90, tz: 0, d: 170, az: -30, el: 30, fov: 30, shift: 120 },
  door: { ...P, tx: 420, ty: 120, tz: 1700, d: 600, az: -165, el: 8, fov: 40, shift: 0 },
  noon: { ...P, tx: 1000, ty: 120, tz: 1100, d: 2500, az: -90, el: 4, fov: 40, shift: 0 },
  rotorBelow: { ...P, ...CLOSE, tx: HX, ty: HY + 46, tz: HZ, d: 150, az: -35, el: -40, fov: 34, shift: 0 },
};

/** What a cut to the bench sets, whatever came before: the head whole, still, silent, nobody, no sky. */
export const BENCHED = {
  shell: 0, you: 0, crowd: 0, parent: 0, pigeons: 1, school: 0, plume: 0, fire: 0, murk: 0,
  spin: 0, turns: 0, waves: 0, range: 0, steady: 0, puffs: 0, pair: 0, explode: 0, order: 0, power: 0, watch: 0,
  litCab: 0, litMotor: 0, litRotor: 0, litStator: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: SYSTEM.centre[0], fy: SYSTEM.centre[1], fz: SYSTEM.centre[2], fs: SIZE,
};
/** What a cut to the town sets: dawn, the plume over the town, you on the pavement, the siren sounding. The header's
 *  numbers (chrono, cyc, ofThree, quiet, cal) are the acts': a cut never touches them. */
export const STAGED = {
  shell: 1, day: 0, you: 1, look: 0, leave: 0, home: 0, crowd: 0, school: 0, parent: 0, pigeons: 1,
  plume: 1, fire: 1, murk: 0,
  spin: 1, turns: 0, waves: 1, range: 0.6, steady: 0, puffs: 0, pair: 0, explode: 0, order: 0, power: 1, watch: 0,
  litCab: 0, litMotor: 0, litRotor: 0, litStator: 0,
  mood: 1, gel: 0, fx: HX, fy: HY, fz: HZ, fs: 900,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const ville = buildVille();
  const sky = buildPanache();
  const siren = buildSiren();
  const town = new THREE.Group();
  const mount = new THREE.Group(); // the mast's foot on the roof
  mount.position.set(MX, MY, MZ);
  town.add(ville.group, sky.group, mount);
  const bench = makeBench(SIZE);
  const benchMount = new THREE.Group(); // on the bench the root is lowered by the mast: the head's base on the origin
  benchMount.position.set(...BENCHAT);
  bench.group.add(benchMount);
  scene.add(town, bench.group);
  stage.grade.gel.set(0xff5b2e);

  return {
    siren, ville, sky, bench, town,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const onBench = S.set === SET.BENCH;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      town.visible = !onBench;
      const home = onBench ? benchMount : mount;
      if (siren.root.parent !== home) home.add(siren.root);
      siren.update({
        bench: onBench ? 1 : 0, spin: S.spin, turns: S.turns, waves: onBench ? Math.min(S.waves, 1) : S.waves,
        range: onBench ? 0 : S.range, steady: S.steady, puffs: S.puffs, pair: S.pair,
        explode: onBench ? S.explode : 0, order: S.order, power: S.power, watch: S.watch,
        litCab: S.litCab, litMotor: S.litMotor, litRotor: S.litRotor, litStator: S.litStator, day: onBench ? 0 : S.day,
      }, time, px);
      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        ville.update({
          shell: S.shell, day: S.day, pigeons: S.pigeons, you: S.you, look: S.look, leave: S.leave, home: S.home,
          crowd: S.crowd, school: S.school, parent: S.parent, murk: S.murk,
        }, time, px);
        sky.update({ day: S.day, plume: S.plume, fire: S.fire, murk: S.murk }, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      stage.air.amount = 0;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      // a thin fog for the town (the plume and the factory ignore it: panache.js materials have fog: false)
      scene.fog.density = onBench ? bench.fog(d) : 0.00003;
    },
  };
}

export {
  SIGNAL_, BLDG, STREET, ACROSS, DOOR, YOU, SCHOOL, PARENT, PIGEONS, PREFECTURE, FACTORY, PLUME,
  MAST, MOTOR, HOUSING, ROTOR, STATOR, HORNS, CAP, HEAD, CABINET, HOME, BENCHAT, SYSTEM, HEADAT, CABAT,
};
