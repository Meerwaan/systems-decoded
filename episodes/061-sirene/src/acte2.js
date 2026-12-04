// 02 · AUTOPSIE, first half — « Alors… on l'ouvre. » and the exploded view: from the cut to the bench (tobench) to
// the cut on the pair (topair, acte2b).
//
// Act 1 leaves the head at the top of its mast (VIEW.mast). Between « Alors… » and « on » the same head stands on the
// bench at the same place of the picture (benchCut), alone on its pool, the cabinet beside it; on « on » it comes
// apart — the cap up, the crown of horns opening outward — and the camera pulls back to the whole exploded view.
// Then the voice follows the order down the chain, one part per sentence, each with its gesture:
//   « L'ordre de la préfecture » — a veille head of light falls from above the frame…
//   « …arrive dans l'armoire »   — …into the antenna; the cabinet lights, its door open on the contactor
//   « Elle lance le moteur »     — the contactor clacks, the current runs down the cable to the motor, which lights
//   « Il fait tourner le rotor : un disque percé » — the rotor turns, slowly enough for its eight holes to read
//   « Et face à lui… le stator : percé, mais fixe » — the stator lights over it; the rotor goes on turning under the
//      still stator, and everything else turns to glass: the pair alone, the horns spread round it.
// Seam out (topair): acte2b cuts to VIEW.pair, BENCHED + explode 1, pair 1 — this act ends on that frame (turns on a
// whole eighth: the eight holes face the eight, as acte2b's turns 0).
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, HOME, VIEW, BENCHED, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };
/* ── the poses (bench: the head's base on the origin, the cabinet at (−125, 0, −52)) ── */
// the whole exploded view, turned a little from the cut so the pull-back also orbits
const OPEN = { ...VIEW.exploded, tx: -32, ty: 90, d: 940, az: -28, el: 20 };
// the cabinet low in the frame, its antenna rising into the top slot: the order falls down it from above the frame
const CAB_HIGH = { ...VIEW.cabBench, ty: 95, d: 620, az: -26, el: 0, shift: 60, dof: 0 };
// the cabinet's open door, the contactor inside, the cable leaving it toward the motor
const CAB_IN = { ...VIEW.cabBench, ty: 75, d: 320, az: -34, el: 8, shift: 60 };
// the motor at the foot of the open head
const MOTOR_ON = { ...VIEW.motorBench, ty: 20, d: 230, az: -44, el: 14, shift: 120, fov: 30, ...CLOSE };
// retouche 01/12: the cut onto the motor lands a little wider and pushes in (no pan from the cabinet)
const MOTOR_CUT = { ...MOTOR_ON, d: 265, az: -40 };
// the rotor seen from under (exploded: the pair at y ≈ 85): the whole holed disc on its shaft, the stator over it
const ROTOR = { ...VIEW.pair, ty: 84, d: 150, az: -22, el: -25, fov: 34, shift: 60 };
// retouche 01/12: the cut under the pair, a little wider, then a slow push to ROTOR
const ROTOR_CUT = { ...ROTOR, d: 172, az: -18 };
// rising over the pair: the stator on top, the rotor under it — « face à lui »
const FACE = { ...VIEW.pair, ty: 90, d: 200, az: -22, el: 24, shift: 120 };

// the light: what it stands around, and how wide
const L_HEAD = { fx: BENCHED.fx, fy: BENCHED.fy, fz: BENCHED.fz, fs: BENCHED.fs };
const L_WIDE = { fx: -45, fy: 50, fz: -20, fs: 160 };
const L_CAB = { fx: -125, fy: 70, fz: -52, fs: 80 };
const L_MOTOR = { fx: 0, fy: 20, fz: 0, fs: 70 };
const L_PAIR = { fx: 0, fy: 86, fz: 0, fs: 70 };

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, now, chip, punch } = D;
  const A = world.siren.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode", eclate: "eclate",
    prefecture: "prefecture", armoire: "armoire", clack: "bContact", elle: "eclate:Elle", moteur: "moteur",
    il: "eclate:Il", rotor: "rotor", disque: "disque", face: "face", stator: "stator", mais: "eclate:mais",
    fixe: "fixe", topair: "topair",
  });
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… on l'ouvre. » — the head alone on its halo; it comes apart on « on » ───────────── */
  const pose = benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.mast, origin: HOME, state: { ...BENCHED, ...L_HEAD } });
  st(t.explode, 1.1, { explode: 1 }, "sine.inOut");
  const back = t.eclate - 0.1 - (t.tobench + 0.02);
  shot(t.tobench + 0.02, back, OPEN, "sine.out", pose.d); // retouche: backs off at once (the cap off the header)
  st(t.explode, back, L_WIDE, "sine.inOut");

  /* ───────────── « L'ordre de la préfecture arrive dans l'armoire. » ───────────── */
  // the camera looks up the antenna, the order comes into the frame from above and the camera comes down with it:
  // it lands in the antenna on « armoire »
  shot(t.eclate - 0.1, t.prefecture + 0.2 - t.eclate, CAB_HIGH, "sine.inOut");
  st(t.eclate, t.prefecture + 0.2 - t.eclate, L_CAB, "sine.inOut"); // retouche: the cabinet lit while it is framed
  // (most of its fall is above the frame: quick there, then its last metre and a half down the antenna)
  st(t.eclate, t.prefecture - t.eclate, { order: 0.72 }, "none");
  st(t.prefecture, t.armoire - t.prefecture, { order: 1 }, "none");
  chip("chip-prefecture", null, 96, 470, t.prefecture, t.armoire - 0.12);
  st(t.armoire - 0.05, 0.3, { litCab: 1 }, "sine.out");
  chip("chip-armoire", A.cabinet, 0, -40, t.armoire, t.moteur - 0.4); // retouche: gone before the cut onto the motor

  /* ───────────── « Elle lance le moteur. » — the clack, the current down to the motor ───────────── */
  shot(t.armoire, t.clack - t.armoire + 0.2, CAB_IN, "sine.inOut");
  now(t.clack, { power: 0.1 });
  st(t.elle, t.moteur - t.elle, { power: 1 }, "sine.in");
  // retouche: a clean cut onto the motor a few frames before « moteur », then a slow push
  const tMotor = t.moteur - 0.12;
  cut(tMotor, SET.BENCH, MOTOR_CUT, L_MOTOR);
  shot(tMotor, t.il - 0.1 - tMotor, MOTOR_ON, "sine.out");
  st(t.moteur - 0.1, 0.3, { litCab: 0, litMotor: 0.12 }, "sine.out");
  chip("chip-moteur", A.motor, -40, 30, t.moteur, t.il - 0.4); // retouche: out before the cut under the pair

  /* ───────────── « Il fait tourner le rotor : un disque percé. » ───────────── */
  // retouche: a clean cut under the pair a few frames before « Il » (was a 60° orbit in 1.3 s), then a slow push
  cut(t.il - 0.1, SET.BENCH, ROTOR_CUT, L_PAIR);
  shot(t.il - 0.1, t.rotor + 0.6 - (t.il - 0.1), ROTOR, "sine.out");
  st(t.rotor - 0.1, 0.4, { litMotor: 0, litRotor: 0.6 }, "sine.out");
  // slow enough for the holes to read: one turn and a quarter from « rotor » to the cut, ending on a whole eighth
  st(t.rotor - 0.2, t.topair - (t.rotor - 0.2), { turns: 1.25 }, "none");
  chip("chip-rotor", A.rotor, -60, 40, t.rotor, t.face - 0.15);

  /* ───────────── « Et face à lui… le stator : percé, mais fixe. » ───────────── */
  shot(t.rotor + 0.6, t.stator - t.rotor - 0.6, FACE, "sine.inOut");
  st(t.stator - 0.1, 0.3, { litStator: 1 }, "sine.out");
  chip("chip-stator", A.stator, 40, -150, t.stator, t.topair - 0.15);
  punch(t.stator, 0.06);
  // « mais fixe »: the pair alone, the horns spread round it, the camera onto acte2b's frame
  st(t.mais, t.fixe + 0.4 - t.mais, { pair: 1 }, "sine.inOut");
  // the light goes back to acte2b's (BENCHED: nothing lit) before its cut on the same frame
  st(t.fixe, t.topair - 0.05 - t.fixe, { litRotor: 0, litStator: 0 }, "sine.inOut");
  shot(t.stator + 0.9, t.topair - (t.stator + 0.9), VIEW.pair, "sine.inOut");
  chip("chip-pavillons", null, 96, 470, t.mais, t.topair - 0.15); // fixed: the glass horns spread at the top of the frame

  // the cycle's clock goes on running (main.js): ≈ 82 at tobench → 51.4 at topair, linear across acte2 and acte2b
  st(t.tobench, t.topair - t.tobench, { chrono: 51.4 }, "none");
}
