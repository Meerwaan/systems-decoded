// 03 · RÉPONSE — from « Le ballon passe » to « Et ta voiture… pile » (tozero → toverdict). The climax, in cuts: one shot
// per breath of the voice, each laid 0.12 s before its sentence, each with a complete pose and a complete state.
//
// TIME. The decision is shown in SLOW MOTION and the braking in REAL TIME (a speed ramp on the trigger): from the ball
// to « Les freins serrent » your car covers 30 → 18.5 m in 11 s while the header counts « avant le choc » down
// (ttc = drive / 13.9, the same keys as `drive`, from the moment the child leaves the gap); on the trigger the clock
// freezes at 1.3 s and the speed falls 50 → 0. The two close-ups of the braking (the disc, the pedal) are tied to the
// car and see no street: across the cut to the wide shot the car is already at 6.5 m, and it stops at 3 m on « pile »
// — the last 3.5 m at the deceleration a real stop from 22 km/h takes.
//
// THE SHOTS (docs/067-actes.md › acte3.js, docs/067-actes-maj.md; poses read on .cache/planches/067/acte3/p1-p3):
//   A  the gap, from the oncoming lane, low: the ball rolls out toward us; the child comes out from behind P1 — not
//      POSE0: from your lane P2 hides the gap and the child enters the frame from nowhere
//   C  « Il court. Droit devant ton capot. » in front of the child, long lens: the child crossing big in the foreground,
//      your car's face coming at him behind
//   D  « Le radar : ça traverse. » above your bumper, long lens: the fan on the wet road, the track jumps to the child
//   E  « La caméra : un piéton. » the camera's eye (flat grey), the frame round him on « piéton »
//   F  « Le calculateur : trop court. » the street from above: the stopping band unrolls past him and turns signal
//   G  « Une alerte. » the cluster through the glass car: the triangle lights
//   H  « Les freins serrent. » the front-left disc through the glass car: the command, the lines fill, the caliper bites
//   I  « Sans ton pied. » the pedal, outlined: the foot never moved
//   J  « Et ta voiture… pile. » THE CLIMAX (point 7 of docs/standard-064.md): in front on the left, low, into the low
//      sun (retouche 07/12) — the child big in the foreground, your car whole behind him, nose down in its spray,
//      sliding at us and stopping; the camera takes the knock; mood → veille on « pile », not before.
// The label on screen says « PIÉTON », never « ENFANT ».
import { setAct } from "@kit/overlay.js";
import { STAGED, aim, onCar } from "./world.js";
import { STORY, EYE, DASH, PEDALS } from "./plan.js";

const P = { fov: 34, side: 0, roll: 0, drift: 0.15, dof: 0 };
const CLOSE = { dof: 8 };
const KMH_S = STORY.kmh / 3.6; // 13.9 m/s: the header's « avant le choc » is drive / KMH_S

/* ── the poses ── */
// A · the gap from the far side of your lane, at a child's height: P2 on the left, P1 on the right
const GAP0 = aim([300, 60, -20], [-350, 55, -150], { ...P, fov: 30, shift: 30 });
const GAP1 = aim([300, 62, -10], [-300, 56, -110], { ...P, fov: 30, shift: 30 });
// C · in front of the child, long lens: he crosses from left to right, your car's face behind him
const KID0 = aim([60, 80, 1400], [160, 120, -1100], { ...P, fov: 14, shift: 30 });
const KID1 = aim([30, 80, 1300], [140, 118, -1060], { ...P, fov: 14, shift: 30 });
// D · above your bumper, looking where the radar looks (tied to the car: a pose per instant)
const RADARV = (drive, kidX) => aim([kidX, 55, 0], onCar([-20, 120, -260], drive), { ...P, fov: 12, shift: 40 });
// E · the camera's eye (behind the windscreen, at EYE): the child, framed low so « PIÉTON » hangs above him
const EYEV = (drive, kidX) => aim([kidX, 62, 0], onCar(EYE.pos, drive), { ...P, fov: 13, shift: -110, drift: 0 });
// F · the street from above, behind your car: your car at the bottom, the band, the child at the top
const TOP0 = aim([0, 0, 1150], [-1000, 4300, 3700], { ...P, fov: 34, shift: 0 });
const TOP0W = { ...TOP0, d: Math.round(TOP0.d * 1.1), shift: 60 }; // the child at the top, your car's nose at the bottom
const TOP1W = { ...TOP0W, d: Math.round(TOP0W.d * 0.94) };
// G · the cluster from your shoulder, through the glass car
const WARNV = (drive) => ({ ...aim(onCar(DASH.warn, drive), onCar([-5, 128, 10], drive), { ...P, fov: 32, shift: 40 }), ...CLOSE });
// H · the front-left disc (VIEW.brakes, tied to the car)
// retouche 3 (07/12): from the side, face-on to the disc — the oblique view stacked the glass tyre, the disc and the
// hydraulic block into one blur (58.5 s); face-on the tyre rings the disc and the caliper sits on it (planche retouche3/p3 « H face »)
const BRAKESV = (drive) => ({ ...aim(onCar([-80, 44, -138], drive), onCar([-356, 54, -138], drive), { ...P, fov: 32, shift: 110 }), ...CLOSE }); // el ≈ 2°: the far disc hides behind this one (at 9° it showed above it, an « 8 »)
// I · the pedal (VIEW.pedal, tied to the car)
const PEDALV = (drive) => { const p = aim(onCar(PEDALS.brake, drive), onCar([-150, 95, -10], drive), { ...P, fov: 32, shift: 120 }); return { ...p, ...CLOSE, d: Math.round(p.d * 1.7) }; };
// J · the climax. (Was three-quarters behind on the left, low, sun in our back — LOW1 = aim([55, 75, 350],
// [-400, 70, 1750], fov 34): in the oncoming lane, clear of the parked cars; the child at x ≤ −40 to be seen past the nose.)
// retouche 07/12: LOW0–2 left the child tiny at the edge and cut your car on the right. The climax is now IN FRONT,
// low, from the oncoming lane (x −300), into the low sun: the child big in the foreground left of your nose, your car
// whole behind him, sliding toward us and stopping on « pile » (planche retouche/a4 « CL_A », pulled back)
// retouche 3 (07/12): closer and lower (d 1305 → ≈ 980, the lens 25 cm off the wet road): your car ≈ 70 % of the
// width, the child big in front of its left headlamp; and it moves: a push and a slide from further left into the stop
// (planche retouche3/p3 « J1 »)
const FACE1 = aim([-20, 70, 330], [-250, 25, -560], { ...P, fov: 30, shift: 40 });
const FACE0 = aim([-20, 70, 330], [-330, 32, -800], { ...P, fov: 30, shift: 40 });
const FACE2 = { ...FACE1, d: Math.round(FACE1.d * 0.95), az: FACE1.az + 1.5 };

/* ── the state ── */
// what every cut of this act sets: the street solid, rolling in the rain, nothing of the principle
const HERE = { ...STAGED, kid: 1, ball: 1, radar: 1, eye: 1, headlamps: 1, lamps: 0, clamp: 0, dive: 0, spray: 0.35, mood: 1 };
const OFF = { seen: 0, beam: 0, lock: 0, box: 0, band: 0, dist: 0, tooShort: 0, xray: 0, wires: 0, cmd: 0, fluid: 0, pedalMark: 0, warn: 0 };

export default function acte3({ D, world }) {
  const { tl, st, now, shot, cut, chip, jolt, punch } = D;
  const t = D.times({
    zero: "zero", tozero: "tozero", dehors: "dehors", il: "zero:Il",
    leRadar: "reponse", traverse: "reponse:traverse", la: "reponse:La", pieton: "reponse:piéton",
    leCalc: "reponse:Le#2", calc: "reponse:calculateur", court: "reponse:court",
    une: "reponse:Une", alert: "alert", les: "reponse:Les", trigger: "trigger", sans: "reponse:Sans",
    et: "reponse:Et", halt: "halt", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  // the cuts, a few frames before their sentence
  const cA = t.tozero, cC = t.il - 0.12, cD = t.leRadar - 0.12, cE = t.la - 0.12, cF = t.leCalc - 0.12;
  const cG = t.une - 0.12, cH = t.les - 0.12, cI = t.sans - 0.12, cJ = t.et - 0.12;
  const span = (a, b) => Math.max(0.05, b - a);
  const KK = [[cC, 165], [cD, 130], [cJ, -62], [t.halt, -70]]; // the child's x from « Il court » (slow motion)
  const kidAt = (time) => {
    for (let i = 1; i < KK.length; i++) if (time <= KK[i][0]) return KK[i - 1][1] + (KK[i][1] - KK[i - 1][1]) * Math.min(1, Math.max(0, (time - KK[i - 1][0]) / (KK[i][0] - KK[i - 1][0])));
    return KK.at(-1)[1];
  };

  /* ── A · (first: the tweens that start on this cut leave from its state) · « Le ballon passe. L'enfant sort d'entre les voitures. » ── */
  cut(cA, null, GAP0, {
    ...HERE, ...OFF, drive: 30, kmh: 50, ttc: -1, kidX: 420, kidZ: 200, kidYaw: 0, kidStep: 0, ballX: 240,
    fx: 220, fy: 60, fz: 0, fs: 900,
  });
  shot(cA, span(cA, cC), GAP1, "sine.inOut");

  /* ── the car: slow motion to the trigger, real time after (linear keys: the poses tied to it are linear too) ── */
  const DK = [[cA, 30], [cC, 25], [cD, 21.5], [cF, STORY.band + 0.45], [t.trigger, STORY.decide]];
  const driveAt = (time) => {
    for (let i = 1; i < DK.length; i++) if (time <= DK[i][0]) {
      const [a, da] = DK[i - 1], [b, db] = DK[i];
      return da + (db - da) * Math.min(1, Math.max(0, (time - a) / (b - a)));
    }
    return DK.at(-1)[1];
  };
  for (let i = 1; i < DK.length; i++) st(DK[i - 1][0], span(DK[i - 1][0], DK[i][0]), { drive: DK[i][1] }, "none");
  // the trigger: the brake close-ups see the car creep (the wheel turns slowly: no strobing spokes) …
  const dH1 = STORY.decide - 0.5, dI1 = STORY.decide - 0.9;
  st(t.trigger, span(t.trigger, cI), { drive: dH1 }, "none");
  st(cI, span(cI, cJ), { drive: dI1 }, "none");
  // … and the wide shot sees the last 3.5 m, decelerating to a stop on « pile »
  now(cJ, { drive: STORY.halt + 3.5 });
  st(cJ, span(cJ, t.halt), { drive: STORY.halt }, "power1.out");
  // the header: « —,— » while the child is hidden, then drive / 13.9 (same keys), frozen at 1.3 on the trigger
  now(cC, { ttc: driveAt(cC) / KMH_S });
  st(cC, span(cC, cD), { ttc: driveAt(cD) / KMH_S }, "none");
  st(cD, span(cD, cF), { ttc: driveAt(cF) / KMH_S }, "none");
  st(cF, span(cF, t.trigger), { ttc: 1.3 }, "none");
  st(t.trigger, span(t.trigger, cJ), { kmh: 22 }, "none");
  st(cJ, span(cJ, t.halt), { kmh: 0 }, "none");
  // the braking: the command, the lines, the calipers, the brake lights, the nose down, the spray
  st(t.trigger - 0.2, 0.2, { cmd: 1 }, "power2.out");
  st(t.trigger, 0.3, { fluid: 1 }, "power1.out");
  st(t.trigger + 0.15, 0.2, { clamp: 1, lamps: 1 }, "power2.out");
  st(t.trigger + 0.15, 0.35, { dive: 1, spray: 1 }, "power2.out");
  // the stop: the nose comes back up past level and settles; the spray falls; the light turns veille on « pile »
  st(t.halt, 0.2, { dive: -0.35 }, "power2.out");
  st(t.halt + 0.2, 0.6, { dive: 0 }, "sine.inOut");
  st(t.halt, 0.6, { spray: 0 }, "power2.out");
  st(t.halt, 0.25, { mood: 0 }, "power2.out");

  /* ── the child and the ball ── */
  // he ends in front of your left headlamp (x −70): seen past the nose from the climax's camera
  // hidden behind P1 on the pavement; out on « sort »: into the gap, then out of it (sensors see him from 165)
  // retouche 07/12: out on « L'enfant » (≈ sort − 0.45), not on « sort »: at 49 s the gap was empty and dark
  st(t.dehors - 0.5, 0.25, { kidStep: 1 }, "power2.out");
  st(t.dehors - 0.5, 0.6, { kidX: 300, kidZ: 0 }, "none");
  st(t.dehors + 0.1, span(t.dehors + 0.1, cC), { kidX: 165 }, "none");
  // slow motion from « Il court »: he crosses your lane, and stops in front of your nose as the car stops
  for (let i = 1; i < KK.length; i++) st(KK[i - 1][0], span(KK[i - 1][0], KK[i][0]), { kidX: KK[i][1] }, i === KK.length - 1 ? "power1.out" : "none");
  st(cJ + 0.3, span(cJ + 0.3, t.halt), { kidStep: 0 }, "sine.inOut");
  st(t.halt + 0.15, 0.6, { kidYaw: 70 }, "sine.inOut"); // he turns to the car
  st(cA, 1.0, { ballX: 0 }, "none");
  st(cA + 1.0, span(cA + 1.0, t.toverdict), { ballX: -520 }, "power1.out");

  /* ── C · « Il court. Droit devant ton capot. » ── */
  cut(cC, null, KID0, { ...OFF, fx: 60, fy: 60, fz: 1000, fs: 2600 });
  shot(cC, span(cC, cD), KID1, "sine.inOut");

  /* ── D · « Le radar : ça traverse. » ── */
  cut(cD, null, RADARV(driveAt(cD), kidAt(cD)), { ...OFF, fx: 60, fy: 40, fz: 1000, fs: 2600 });
  shot(cD, span(cD, cE), RADARV(driveAt(cE), kidAt(cE)), "none");
  st(cD + 0.02, 0.35, { beam: 1 }, "power2.out");
  st(t.traverse - 0.05, 0.3, { lock: 1 }, "power2.out");

  /* ── E · « La caméra : un piéton. » ── */
  cut(cE, null, EYEV(driveAt(cE), kidAt(cE)), { ...OFF, seen: 1, fx: 60, fy: 60, fz: 600, fs: 1600 });
  shot(cE, span(cE, cF), EYEV(driveAt(cF), kidAt(cF)), "none");
  st(t.pieton - 0.22, 0.18, { box: 1 }, "power2.out"); // retouche 07/12: frame and label fully in ON « piéton »
  chip("chip-pieton", world.sys.A.box, 0, -104, t.pieton - 0.2, cF - 0.14);

  /* ── F · « Le calculateur : trop court. » ── */
  cut(cF, null, TOP0W, { ...OFF, box: 1, dist: 1, fx: 0, fy: 0, fz: 1100, fs: 2800 });
  shot(cF, span(cF, cG), TOP1W, "sine.inOut");
  st(t.calc, span(t.calc, t.court), { band: 1 }, "power1.inOut");
  st(t.court - 0.04, 0.16, { tooShort: 1 }, "power2.out");
  chip("chip-trop", null, 96, 760, t.court + 0.02, cG - 0.14);

  /* ── G · « Une alerte. » ── */
  cut(cG, null, WARNV(driveAt(cG)), { ...OFF, xray: 1, fx: -38, fy: 100, fz: 100 * driveAt(cG) + 150, fs: 700 });
  shot(cG, span(cG, cH), WARNV(driveAt(cH)), "none");
  st(t.alert - 0.06, 0.12, { warn: 1 }, "power2.out");

  /* ── H · « Les freins serrent. » (the command and the lines run in the shared tweens above) ── */
  cut(cH, null, BRAKESV(driveAt(cH)), { ...OFF, xray: 1, wires: 1, cmd: 0, fluid: 0, fx: -80, fy: 40, fz: 100 * driveAt(cH) + 90, fs: 700 });
  shot(cH, span(cH, t.trigger), BRAKESV(driveAt(t.trigger)), "none");
  shot(t.trigger, span(t.trigger, cI), BRAKESV(dH1), "none");

  /* ── I · « Sans ton pied. » ── */
  cut(cI, null, PEDALV(dH1), { ...OFF, xray: 1, pedalMark: 1, cmd: 1, fluid: 1, fx: -40, fy: 40, fz: 100 * dH1 + 150, fs: 700 });
  shot(cI, span(cI, cJ), PEDALV(dI1), "none");

  /* ── J · « Et ta voiture… pile. » — the strongest shot of the film ── */
  cut(cJ, null, FACE0, { ...OFF, fx: 0, fy: 60, fz: 450, fs: 1300 });
  shot(cJ, span(cJ, t.halt), FACE1, "power1.out");
  shot(t.halt + 0.05, span(t.halt + 0.05, t.toverdict), FACE2, "sine.out");
  jolt(t.halt, 0.7);
  punch(t.halt, 0.06, { up: 0.08, hold: 0.2, down: 0.4 });
}
