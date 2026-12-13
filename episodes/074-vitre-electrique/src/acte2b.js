// 02 · AUTOPSIE (2/2) — principe, repos (toprincipe → tozero). docs/074-actes.md « acte2b.js », docs/074-actes-maj.md (consigne 3).
// One subject per shot (never the whole door panel): the bell on the glass · the motor · the gauge · the motor under « 100 »
// · the bell under « ≈ 10 » · the ECU and its learnt line · the child's wrist (act 3's first pose).
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, glassAt, WRIST_LOW } from "./world.js";

const L = { side: 0, roll: 0, drift: 0.3 };
// « Plus la glace est freinée » — the 10 kg bell hanging from the glass's top edge, the street behind (dark on light)
const BELL = { ...L, tx: 62, ty: 104, tz: 44, d: 120, az: -112, el: 6, fov: 38, shift: 0, dof: 0 };
// « ≈ 10 kilos » — the bell alone, low under the giant figure (its handle under y ≈ 820)
const BELL_LOW = { ...L, tx: 46, ty: 92, tz: 36, d: 135, az: -112, el: 8, fov: 38, shift: -270, dof: 0 };
// « donc plus il tire de courant » — the current gauge alone: the bar, the green reference, the limit (CLOSE)
const GAUGE = { ...L, tx: 70.5, ty: 70, tz: 72.5, d: 34, az: -96, el: -4, fov: 34, shift: -40, dof: 8 };
// « Et elle recule avant cent newtons » — the motor alone, low under the giant figure; the ECU above the frame (CLOSE)
const MOTOR_LOW = { ...L, tx: 74, ty: 61, tz: 58, d: 42, az: -124, el: 4, fov: 34, shift: -230, dof: 8 };

export default function acte2b({ D }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    toprincipe: "toprincipe", plus2: "principe:moteur", donc: "principe:donc", courant: "principe:courant", et: "principe:recule",
    cent: "cent", dix: "dix", repos: "repos", calculateur: "repos:calculateur", donc2: "repos:Donc", trop: "repos:trop",
    poignet: "repos:poignet", tozero: "tozero",
  });
  const B = { ...BENCHED, card: 0, xray: 0, explode: 0, gauge: 1, ref: 0.45, litMotor: 0, litECU: 0, listen: 0, gap: 2.5 };

  /* « Plus la glace est freinée, » — the glass rises with 10 kg on its edge: it slows */
  cut(t.toprincipe, SET.SCENE, BELL, { ...B, kg: 1, glass: 0.42, rpm: 0.8, amps: 0.45 });
  st(t.toprincipe + 0.1, 1.1, { glass: 0.5, rpm: 0.35, amps: 0.6 }, "power2.out");
  shot(t.toprincipe, 1.2, { d: 112 }, "sine.inOut");

  /* « plus le moteur force, » — the motor, its worm slowing */
  const c1 = t.plus2 - 0.36; // in the breath 26.92–27.24
  cut(c1, SET.SCENE, { ...VIEW.motor, d: 46 }, { ...B, kg: 1, glass: 0.5, rpm: 0.35, amps: 0.6 });
  st(c1 + 0.1, 0.9, { rpm: 0.15, amps: 0.75, glass: 0.52 }, "sine.inOut");
  shot(c1, t.donc - 0.12 - c1, { d: 42 }, "sine.inOut");

  /* « donc plus il tire de courant. » — the gauge alone: the bar climbs past its green line, in signal */
  cut(t.donc - 0.12, SET.SCENE, GAUGE, { ...B, kg: 1, glass: 0.52, rpm: 0.15, amps: 0.75 });
  st(t.donc, t.courant + 0.15 - t.donc, { amps: 0.94 }, "power1.in");
  shot(t.donc - 0.12, t.et - 0.3 - (t.donc - 0.12), { d: 31 }, "sine.inOut");
  D.punch(t.courant, 0.06);
  chip("chip-courant", null, 96, 470, t.donc + 0.3, t.et - 0.45);

  /* « Et elle recule avant cent newtons : » — the motor alone under the giant 100: it reaches the limit, it reverses */
  cut(t.et - 0.3, SET.SCENE, MOTOR_LOW, { ...B, kg: 1, glass: 0.53, rpm: 0.15, amps: 0.94 });
  st(t.et - 0.2, t.cent - (t.et - 0.2), { amps: 1 }, "power1.in");
  st(t.cent + 0.04, 0.25, { rpm: -1 }, "power2.out"); // it turns back: the glass goes down
  st(t.cent + 0.04, 0.9, { glass: 0.47 }, "sine.out");
  st(t.cent + 0.35, 0.6, { amps: 0.5 }, "sine.inOut"); // the header holds 100 N under the figure, then lets go
  shot(t.et - 0.3, t.dix - 0.2 - (t.et - 0.3), { d: 39 }, "sine.inOut");
  keyFigure(tl, { at: t.cent - 0.15, hideAt: t.cent + 0.78, value: 100, unit: "newtons", kicker: "Elle recule avant", tone: "veille" });

  /* « environ dix kilos. » — the bell alone under the giant ≈ 10 */
  cut(t.dix - 0.2, SET.SCENE, BELL_LOW, { ...B, kg: 1, glass: 0.47, rpm: 0, amps: 0.45 });
  shot(t.dix - 0.2, t.repos - 0.1 - (t.dix - 0.2), { d: 130 }, "sine.inOut");
  keyFigure(tl, { at: t.dix - 0.12, hideAt: t.repos - 0.36, value: 10, prefix: "≈ ", unit: "kilos", kicker: "Soit environ", tone: "ink" });

  /* « Le calculateur apprend l'effort normal. » — the ECU lights, its green line rises with the bar (what it has learnt) */
  cut(t.repos - 0.1, SET.SCENE, VIEW.gaugeClose, { ...B, kg: 0, glass: 0.45, rpm: 0.6, amps: 0.45, ref: 0.45 });
  st(t.calculateur, 0.35, { litECU: 1, listen: 0.6 }, "power2.out");
  st(t.calculateur + 0.3, t.donc2 - t.calculateur - 0.3, { amps: 0.56, ref: 0.55, glass: 0.62 }, "sine.inOut");
  /* « Donc l'effort en trop… » — the bar climbs over the line it learnt: the part above it in signal */
  st(t.donc2, t.trop + 0.2 - t.donc2, { amps: 0.86, rpm: 0.3 }, "power2.in");
  shot(t.repos - 0.1, t.trop + 0.15 - (t.repos - 0.1), { d: 44 }, "sine.inOut");

  /* « …c'est un poignet. » — cut to the child's wrist, the glass's edge two fingers under it */
  const c7 = t.poignet - 0.44; // in the breath 36.20–36.57
  cut(c7, SET.SCENE, VIEW.wrist, { ...STAGED, slot: 1, kid: 1, kneel: 1, arm: 1, wrist: 0, hand: 0, handAt: 0, pinch: 0, press: 1, xray: 0, glass: glassAt(WRIST_LOW - 2.5), rpm: 0.5, amps: 0.5, ref: 0.45, gap: 2.5 });
  st(c7, t.tozero - c7, { glass: glassAt(WRIST_LOW - 1), gap: 1 }, "none");
  st(t.poignet, 0.3, { wrist: 0.5 }, "power2.out");
  D.punch(t.poignet, 0.06);
}
