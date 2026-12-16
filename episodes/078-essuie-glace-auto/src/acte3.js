// 03 · RÉPONSE — zero, reponse; tozero (36.56) → toverdict (42.81). docs/078-actes.md › acte3.js, docs/078-actes-maj.md.
// In cuts, one shot per breath of the voice, each one moving (D.path: no still frame over 1.5 s):
//   1  36.56 → 37.30  « Zéro. »  your POV (the first frame's), looking out: the jet arch SLAMS the windscreen (flood 0.6 → 1 on
//                     the word), the giant « 0 seconde » above, a knock on the lens on « Zéro » (no punch: a cut is there)
//   2  37.30 → 39.08  « Les jets noient ton verre. »  the glass in section: the light leaks out at dozens of points (signal),
//                     the return thins (seen 0.6 → 0.35, never 0); punch « noient »
//   3  39.08 → 40.50  « Le calculateur tranche. »  the ECU under the glass dashboard: its flash on « tranche », the wire, then
//                     the camera pulls back to the motor as it lights and its crank starts; punch « tranche »
//   4  40.50 → 42.81  « Les balais partent… sous la brosse. »  THE CLIMAX (point 7 of docs/standard-064.md): low on the
//                     bonnet looking up at the glass, the brush turning over its top; on « partent » both arms leap at
//                     full speed UNDER the strips (never touching: no impact drawn), spray in the daylight; the camera
//                     takes the knock and rises with the arms; punch « brosse ». The chute cuts while it still runs.
// The clock runs in real time from « Zéro » (36.68: 0) — the gantry follows it (plan.js gantryZ); fin.js carries it on.
// The wipers are parked at « Zéro » (wipe 12: act 2b hands over ≤ 12) and leap on `trigger` at ≈ 1.1 cycle/s, the speed
// fin.js keeps until « Off ». Foam ≤ 0.7 (at 1 it makes beige lumps: docs/078-actes-maj.md, point 7); 0.3 on the climax,
// where the lumps sat on the glass in front of the blades even at 0.35 (planche p3).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, POSE0, VIEW, BENCHED, STAGED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
// 1 · your POV again (the first frame's, lowered under the giant figure): the mirror and the sensor's veille at the top,
//     the jets on the glass, the brush beyond (VIEW.glass, against the glass, read as an orange blur: planche p1)
const ZERO0 = { ...POSE0, d: 244, az: -3.5, el: -0.6, shift: -262, drift: 0 };
const ZERO1 = { d: 226, az: 1.5, el: -1.6 };
// 2 · the glass in section, edge-on from the driver's side; a slow turn along the bounces
const DROWN0 = { ...VIEW.coupe, d: 12.5, az: -91 };
const DROWN1 = { d: 14.5, az: -81, el: -9.5 };
// 3 · the ECU close, then back to the motor through the glass dashboard (voiture.js journal « ecu élargi »)
const ECU0 = { ...VIEW.ecu, d: 42, az: 36 };
const ECU1 = { ...T(28, 79, -93), d: 58, az: 24, el: 17 };
// 4 · THE CLIMAX: low over the bonnet, three quarters, the whole glass with the brush turning over its top edge and
//     the blades on it (VIEW.climax at el −16.5 filled half the frame with strips and hid the blades: planche p1); the
//     camera comes in, then rises with the arms (the aim climbs the glass, the lens tilts up)
// (retouche 15/12: tighter and lower — the blades bigger against the brush: d 102 → 90 … 84 → 72, el 2.5–3.5° lower)
// (retouche 2 du 15/12: the brush still came first. The bonnet three quarters (voiture journal « Poses qui cadrent »),
// low over the nose: the arms big across the glass, in focus; the brush on the glass's top edge, behind, soft (dof), a
// band of signal over the frame — a push in with the arms)
// (retouche 3 du 15/12: the arm was a thin grey line, the brush first. From the front, square to the glass: the arm stands
// up the middle of the frame at the top of each stroke, big, pale steel (`shine`), the brush a soft darker band on top
// (`strips` 0.3, dof 10) — a push in with the arms)
const CLIMAX0 = { ...VIEW.climax, ...T(-2, 122, -88), d: 72, az: 158, el: 1.5, fov: 48, dof: 10 };
const CLIMAX1 = { d: 67, az: 156, el: 1 };
const CLIMAX2 = { ...T(-4, 122.5, -88), d: 60, az: 153, el: 0.5 };

/** The wipers' phase when they leap, and at the chute's cut (fin.js goes on at the same speed). */
export const WIPE_PARK = 12;
export const WIPE_CHUTE = 14;
/** The story's clock at the chute's cut (real time from « Zéro »). */
export const CLOCK_CHUTE = 6.13;

export default function acte3({ D }) {
  const { tl, st, cut, path, jolt, punch } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", jets: "zero:jets", noient: "zero:noient", reponse: "reponse",
    tranche: "tranche", trigger: "trigger", brosse: "reponse:brosse", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  // the story's clock, real time from « Zéro » (fin.js carries it on from CLOCK_CHUTE)
  st(t.zero, t.toverdict - t.zero, { clock: CLOCK_CHUTE }, "none");

  /* 1 · « Zéro. » — the jets slam the glass */
  const cJets = t.jets - 0.26; // a few frames before « Les jets »
  cut(t.tozero, SET.SCENE, ZERO0, {
    ...STAGED, clock: 0, wipe: WIPE_PARK, wet: 1, flood: 0.6, jets: 0.85, foam: 0.6, mist: 0.8, driver: 1, thumb: 0, stalk: 1,
    seen: 1, alive: 1, exit: 0,
  });
  st(t.zero - 0.04, 0.35, { flood: 1, jets: 1 }, "power2.out");
  path([[t.tozero, ZERO0], [cJets, ZERO1]]);
  jolt(t.zero, 0.3, 0.45);
  keyFigure(tl, { at: t.tozero, hideAt: cJets - 0.26, value: 0, count: 0, unit: "seconde", kicker: "Les jets sur ton verre", tone: "signal" });

  /* 2 · « Les jets noient ton verre. » — the light leaks out everywhere */
  const cEcu = t.reponse - 0.1;
  cut(cJets, SET.SCENE, DROWN0, {
    ...BENCHED, wipe: WIPE_PARK, coupe: 1, beam: 1, angle: 0, drop: 0, leak: 0.15, seen: 0.6, gauge: 0, ecu: 0, wire: 0,
    cowl: 0, motor: 0, explode: 0, wet: 1, flood: 1, foam: 0.6, exit: 0, stalk: 1,
  });
  st(t.noient - 0.25, 0.5, { leak: 1 }, "power2.out");
  st(t.noient - 0.1, 0.9, { seen: 0.35 }, "sine.out");
  path([[cJets, DROWN0], [cEcu, DROWN1]]);
  punch(t.noient, 0.06);

  /* 3 · « Le calculateur tranche. » — the flash, the wire, the motor */
  const cClimax = t.trigger - 0.53; // in the gap between « tranche » and « Les »
  cut(cEcu, SET.SCENE, ECU0, {
    ...BENCHED, wipe: WIPE_PARK, cowl: 1, coupe: 0, beam: 0, leak: 0, seen: 0.35, ecu: 0.35, wire: 0, motor: 0, angle: 0, drop: 0,
    gauge: 0, explode: 0, wet: 1, flood: 1, foam: 0.6, exit: 0, stalk: 1,
  });
  st(t.tranche - 0.04, 0.06, { ecu: 1.6 }, "power2.out");
  st(t.tranche + 0.1, 0.5, { ecu: 1 }, "sine.out");
  st(t.tranche, 0.35, { wire: 1 }, "power1.in");
  st(t.tranche + 0.3, 0.25, { motor: 1 }, "power2.out");
  st(t.tranche + 0.42, cClimax - t.tranche - 0.42, { wipe: WIPE_PARK + 0.04 }, "power2.in");
  path([[cEcu, ECU0], [t.tranche, { d: 46, az: 32 }], [cClimax, ECU1]]);
  punch(t.tranche, 0.06);

  /* 4 · THE CLIMAX — the arms leap under the brush */
  cut(cClimax, SET.SCENE, CLIMAX0, {
    ...STAGED, wipe: WIPE_PARK + 0.04, wet: 0.3, flood: 0.35, jets: 0.7, foam: 0.3, mist: 0.25, motor: 1, driver: 1, thumb: 0, stalk: 1, // mist 0.9 → 0.5 → 0.25; retouche 2: wet 1 → 0.3, flood 1 → 0.35 (the grey wavy row of beads the blade pushes)
    seen: 0.35, alive: 1, exit: 0, shine: 1, strips: 0.3, // retouche 3: the arms pale steel, the brush darker
  });
  st(t.trigger, t.toverdict - t.trigger, { wipe: WIPE_CHUTE }, "none");
  path([[cClimax, CLIMAX0], [t.trigger, CLIMAX1], [t.toverdict, CLIMAX2]]);
  jolt(t.trigger, 0.4, 0.5);
  punch(t.brosse, 0.06);
}
