// CR03 — acte2.js · reservoir → t2 (toreservoir → tot3): the wing tanks, « 4 kilos par seconde »; 16:42:31 the top, the strip;
// 16:43:03 V1. Reprise 15/11 (docs/CR03-actes-maj.md): the subject FILLS the frame — no plane seen from below against a black sky,
// no strip from above on an amber slab. Three places, each opened by a cut a few frames before its sentence, each ONE move (D.path):
//   A  toreservoir → tot1   cut (the runway from above → under its left wing, on the ground): the Concorde waiting at the threshold,
//                           the camera at the wheels' height. « ailes » the tanks light green through the intrados, « roues » tank 5,
//                           right above the bogie, circled; « Six fois » the move in under tank 5; « percé » it turns red, a thread
//                           of kerosene drips (leak 0.08, the 1979 case); « pire » the gauge, « 4 » the needle, « seconde » the mark.
//   B  tot1 → tot2          cut (under the wing → behind it, low: the same aircraft, its four nozzles): « Top » they light, it
//                           rolls away down the runway, the camera follows. « Sur la piste » cut to the strip lying on the asphalt,
//                           low, broadside, the runway running away behind it to the threshold where the Concorde's reheat glows:
//                           « titane » red and circled, « 43 » the rule unrolls.
//   C  tot2 → tot3          cut (the strip on the ground → the nose gear on the ground): riding with it, ahead and low on its left,
//                           the V1 line across the runway coming; the nose gear on it ON « V1 » (the stopping bar off: retouche
//                           15/11, it read as a slab); « non-retour » the camera lifts a little: the line behind the gear.
// Hands over at tot3 (acte2b cuts to tyre 2): piste, run ≈ 6 700, v1 1, stop 1, ruler 1, culprit 0.
import { feutre } from "@kit/reconstitution.js";
import { STAGED, SET, lit } from "./world.js";
import { STRIP } from "./plan.js";

/** What every cut to the runway says (nothing inherited from the act before). */
const CLEAN = {
  culprit: 0, fault: 0, ok: 0, depuis: 0, gauge: 0, debit: 0, mark: 0,
  burst: 0, chunk: 0, surge: 0, cutaway: 0, tear: 0, leak: 0, fire: 0,
  stop: 0, v1: 0, ruler: 0, found: 0, soot: 0, traj: 0, bourget: 0, inspect: 0,
};
/** On the runway's axis, before the bend (run < 12 800), alt 0, pitch 0: a point of the aircraft is simply (local x − run, y, z). */
const on = (run, [x, y, z]) => [x - run, y, z];
const aim = ([tx, ty, tz]) => ({ tx, ty, tz });

export default function acte2({ D, world }) {
  const { st, cut, path, punch, chip } = D;
  const t = D.times({
    toreservoir: "toreservoir", ailes: "reservoir:ailes", roues: "reservoir:roues", six: "reservoir:Six", perce: "reservoir:percé",
    pire: "reservoir:pire", quatre: "quatre1", seconde: "reservoir:seconde", retiens: "retiens",
    tot1: "tot1", top: "top", bord: "t1:109", sur: "t1:Sur", lamelle: "lamelle1", titane: "t1:titane", cm43: "t1:43",
    cm: "t1:centimètres", tot2: "tot2", vdeux: "vdeux", nonretour: "t2:non", tot3: "tot3",
  });

  /* ───────────── A · « Et ton kérosène ? » — under its left wing, at the threshold ───────────── */
  // The aircraft waits at the threshold (run 0: its local frame is the world's). The camera at the wheels' height, outside the left
  // gear: the fuselage above, the intrados across the frame, the bogie below — the sky's low amber glow behind. On the ground keep
  // ty + d·sin(el) ≥ 1.5 (every key below stays ≥ 3).
  // (retouche « cadre plein » 15/11: at 21.5 the fuselage was a band at the top over an empty dark ground) the cut lands close on
  // the left gear: the leg and its wheels fill the bottom half, the intrados and the fuselage above; then it pulls up to the tanks.
  const A0 = { tx: -6, ty: 8, tz: 18, d: 60, az: 14, el: -5, fov: 32, shift: -150, side: 0, dof: 0 };
  cut(t.toreservoir, SET.PISTE, A0, {
    ...STAGED.piste, ...lit([-18, 16, 20], 130), ...CLEAN, run: 0, alt: 0, pitch: 0, bank: 0,
    n1: 0.3, n2: 0.3, n3: 0.3, n4: 0.3, gear: 1,
  });
  path([
    [t.toreservoir, A0],
    [t.ailes, { tx: -11, ty: 12, tz: 18, az: 16, el: -6.5, d: 80, shift: -70 }], // the tanks read green on the intrados
    // (retouche 15/11: 22.5–25 s read still) « roues »: under the wing, onto tank 5 right above the bogie
    [t.roues, { tx: -13, ty: 15, tz: 16, az: 26, el: -7.5, d: 84, shift: 0 }],
    [t.six, { az: 33, el: -8, d: 76 }],
    [t.perce, { az: 42, el: -8, d: 70 }], // tank 5 and its panel, the bogie under it
    [t.quatre, { az: 47, el: -8.5, d: 66 }],
    [t.retiens, { az: 51, el: -8.5, d: 63 }],
    [t.tot1 - 0.02, { az: 54, el: -9, d: 60 }],
  ]);
  st(t.six, t.perce - t.six, lit([-13, 15, 16], 130), "sine.inOut"); // the light follows the camera in (its size kept: no pool jump)
  // « ailes »: the wing tanks light green · « roues »: tank 5, right above the bogie, circled
  st(t.ailes, 0.35, { ok: 1 }, "power2.out");
  feutre(D, { id: "feutre-a2-tank5", anchor: world.concorde.A.tank5, w: 300, h: 150, from: t.roues, to: t.six + 0.85, seed: 3 });
  chip("chip-six", null, 96, 470, t.six - 0.1, t.pire - 0.2);
  // « percé »: tank 5 red, a thin drip from a small hole (the 1979 case: not the 60 kg/s jet); the green tanks go dark: one subject
  st(t.perce, 0.12, { culprit: 2, fault: 1 }, "power2.out");
  st(t.perce, 0.3, { ok: 0 }, "power2.out");
  st(t.perce, 0.9, { leak: 0.08 }, "power2.out");
  punch(t.perce, 0.06);
  // « Le pire cas : 4 kilos par seconde »: the gauge, the needle to 4, the mark 4 lit and kept
  st(t.pire - 0.05, 0.3, { gauge: 1 }, "power2.out");
  st(t.pire + 0.1, t.quatre - t.pire - 0.1, { debit: 4 }, "power2.out");
  punch(t.quatre, 0.06);
  st(t.seconde, 0.25, { mark: 1 }, "power2.out");
  st(t.tot1 - 0.12, 0.1, { gauge: 0 }, "power2.in");

  /* ───────────── B · 16:42:31 — the top, it rolls; then the strip on the runway ───────────── */
  // Behind it, low: the delta, the fin, the four nozzles in a row; the runway and the sky's glow ahead of it.
  const SUR = t.sur - 0.1;
  const runAt = (time) => 600 * Math.min(1, Math.max(0, (time - t.top) / (SUR - t.top))) ** 2; // power1.in, as the tween below
  const NOZ = [112, 14, 0];
  const B0 = { ...aim(NOZ), d: 320, az: 81, el: 3, fov: 30, shift: 40, side: 0, dof: 0 };
  cut(t.tot1, SET.PISTE, B0, {
    ...STAGED.piste, ...lit([40, 18, 0], 170), ...CLEAN, run: 0, alt: 0, pitch: 0, bank: 0,
    n1: 0.3, n2: 0.3, n3: 0.3, n4: 0.3, gear: 1,
  });
  // « Top »: full reheat, the four nozzles light; it starts rolling, the light rolls with it
  st(t.top, 0.45, { n1: 1, n2: 1, n3: 1, n4: 1 }, "power2.out");
  punch(t.top, 0.06);
  st(t.top, SUR - t.top, { run: 600, ...lit(on(600, [40, 18, 0]), 170) }, "power1.in");
  // it keeps rolling toward the strip (far up the runway): ≈ 2.5 km → 1.4 km away during the strip shot, growing in the long lens
  st(SUR, t.tot2 - SUR, { run: 600 + 720 * (t.tot2 - SUR) }, "none");
  chip("chip-bord", null, 96, 470, t.bord - 0.1, t.sur - 0.1);
  path([
    [t.tot1, B0],
    [t.top, { az: 75, el: 5, d: 290 }],
    [t.bord, { ...aim(on(runAt(t.bord), NOZ)), az: 70, el: 5.5, d: 300 }],
    [SUR - 0.02, { ...aim(on(runAt(SUR), NOZ)), az: 64, el: 7, d: 330 }],
  ]);
  // The strip, low and broadside (the camera on the far side, looking back up the runway toward the threshold): the strip across
  // the foreground, the runway's edge lights running away behind it, the Concorde's reheat at the end. ONE light for the shot
  // (no fs tween: the floor's pool must never cross the asphalt — the 36–39 s stray frames of the earlier draft).
  const STR = [STRIP.at[0], 0.4, STRIP.at[2]];
  // fs 12: the floor's pool sits under the asphalt (y = 0.001125 · fs < 0.03) for the whole shot — no amber slab, the strip lit
  // on the dark asphalt; shift −150 brings the horizon (its glow, the edge line) down into the frame
  // (retouche 15/11: the strip was small and thin, the bottom half empty, the Concorde a dot) a LONG LENS (fov 10) from 27 → 25.5
  // dead along the runway's axis (az ≈ −90: the Concorde stays in frame): the strip across ≈ 80 % of the width at y ≈ 1 160, the
  // runway compressed behind it up to the horizon (y ≈ 560, under the HUD), the Concorde coming head-on and growing on it. Aimed at the strip
  // itself (ty 0.08); camera height 0.08 + d·sin(el) ≥ 1.5 — the lower the camera, the shorter the empty runway between the two.
  // (retouche « cadre plein » 15/11: the long lens left a thin strip in an empty ocre field and the Concorde a dot on the horizon)
  // a CLOSE-UP instead: fov 30 at d 7.2 → 6.4, three-quarter (az −58: the Concorde is out of frame), el 12 — its top face, its
  // thickness, its curl and bevel read; ≈ 80 % of the width just above the captions, the near asphalt under it, the horizon's glow
  // tucked under the HUD. Camera height 0.05 + d·sin(el) ≥ 1.5.
  const L0 = { ...aim([STR[0], 0.05, STR[2]]), d: 7.2, az: -58, el: 12, fov: 30, shift: -210, side: 0, dof: 0 };
  cut(SUR, null, L0, lit(STR, 12));
  path([
    [SUR, L0],
    [t.lamelle, { az: -57, el: 12.3, d: 7.0 }],
    [t.cm, { az: -55, el: 13, d: 6.7 }],
    [t.tot2 - 0.02, { az: -54, el: 13.5, d: 6.4 }],
  ]);
  // « titane »: the strip red, circled · « 43 centimètres »: the rule unrolls to its length
  st(t.titane, 0.12, { culprit: 1, fault: 1 }, "power2.out");
  punch(t.titane, 0.06);
  feutre(D, { id: "feutre-a2-strip", anchor: world.piste.A.strip, w: 920, h: 330, from: t.titane, to: t.tot2 - 0.15, seed: 5 });
  st(t.cm43, t.cm - t.cm43 + 0.35, { ruler: 1 }, "power1.out");

  /* ───────────── C · 16:43:03 — V1: the nose gear on the line, the bar turns red ───────────── */
  // Ahead of it and low on its left, the camera riding with it: the drooped nose, the fuselage, the nose gear, the V1 line across
  // the runway coming. The nose gear reaches the line ON « V1 » — by construction (plan.js STOP) the bar's tip passes the end of the
  // runway at that very instant: it turns red by itself. « non-retour »: the camera lifts and falls back a little.
  const R2 = 5500;
  const rate = 700 / (t.vdeux - t.tot2); // ≈ 270 per second, steady
  const runC = (time) => R2 + rate * (time - t.tot2);
  const NG = [-91, 6, 0]; // the nose gear
  // (retouche « cadre plein » 15/11: fuselage at the top, a small nose gear, the bottom empty; heurté 42.3 s) a longer lens, lower,
  // more from the front: the fuselage across the whole top, the nose gear and the left bogie big in the middle — less runway in the
  // frame to stream past; ONE steady move (az, el, d linear in time from tot2 to tot3: no acceleration around « V1 »).
  const C0 = { ...aim(on(R2, NG)), d: 160, az: -70, el: 3, fov: 22, shift: -160, side: 0, dof: 0 };
  cut(t.tot2, SET.PISTE, C0, {
    ...STAGED.piste, ...lit(on(R2, [-60, 14, 0]), 60), ...CLEAN, run: R2, alt: 0, pitch: 0, bank: 0,
    // (retouche 15/11) stop 0: the stopping bar (120 wide, fill 0.2) read as a green then red slab over the bottom half from this
    // low camera — the V1 line alone, a clean amber line across the runway (acte2b's cut sets stop 0 anyway)
    n1: 1, n2: 1, n3: 1, n4: 1, gear: 1, v1: 1, stop: 0, ruler: 1,
  });
  st(t.tot2, t.tot3 - t.tot2, { run: runC(t.tot3), ...lit(on(runC(t.tot3), [-60, 14, 0]), 60) }, "none");
  punch(t.vdeux, 0.06);
  const mid = (t.tot2 + t.vdeux) / 2;
  const rideC = (time) => {
    const f = (time - t.tot2) / (t.tot3 - t.tot2);
    return { ...aim(on(runC(time), NG)), az: -70 + 10 * f, el: 3 + 3 * f, d: 160 + 30 * f };
  };
  path([
    [t.tot2, C0],
    [mid, rideC(mid)],
    [t.vdeux, rideC(t.vdeux)],
    [t.nonretour, rideC(t.nonretour)], // « non-retour »: it has lifted a little and fallen back, the line behind the gear
    [t.tot3 - 0.02, rideC(t.tot3 - 0.02)],
  ]);
}
