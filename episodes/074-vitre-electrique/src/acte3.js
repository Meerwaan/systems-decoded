// 03 · RÉPONSE — zero, reponse (tozero → toverdict). docs/074-actes.md « acte3.js », docs/074-actes-maj.md « Passes 3 et 4 ».
// Four plans, one per breath: the wrist under the giant 0 · the motor slowing · the gauge past its limit · THE CLIMAX —
// the first frame's fingers at the child's door in a tight low three quarters, soft in a corner; the glass's
// edge behind them, into the same low sun: it stops, goes veille, and goes down out of them (the strongest plan, point 7).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, POSE0, SLOT, glassAt, WRIST_LOW, PINCH_LOW } from "./world.js";

const L = { side: 0, roll: 0, drift: 0.3 };
// « Le moteur ralentit » — the worm, its wheel and the motor's can, three quarters, alone (CLOSE)
const MOTOR = { ...L, tx: 70, ty: 62, tz: 58, d: 44, az: -120, el: 6, fov: 34, shift: 120, dof: 8, focus: 1 };
// « son courant monte. Il passe la limite. » — the gauge whole, its limit line (ink, at the top) under the top slot (CLOSE)
const GAUGE = { ...L, tx: 70.5, ty: 75, tz: 70, d: 55, az: -100, el: 0, fov: 34, shift: -40, dof: 8, focus: 1 };
// THE CLIMAX — ONE switch (retouche brouillon, 13/12): "bord" or "v4". Both: the glass's edge goes veille on « inverse »,
// the camera pushes on the word, the glass drops 7 cm out of the fingers in power2.in (fastest just before its butée at
// 45.68: the motion blur; the 074-inversion sound stays at 43.82) and the chute cuts at 45.78 the same way.
//   "bord" a low three quarters from inside, looking back along the glass's top (essais rb/bord-1…3: C3): the edge
//          cut out in veille against the dark seal and headliner, the low sun from the side glinting on it, the first
//          frame's fingers soft at the left; the frame follows the edge down (it stays above the captions)
//   "v4"   the fallback: POSE0 moved to the rear door (z + 104), the fingers soft in front, the edge and the façades into
//          the sun (docs/journal/074-acte3.md, porte-064-v4 at 43.9)
const CLIMAX = "v4";
const BORD = { ...L, tx: 77, ty: 126, tz: SLOT[1] + 56, d: 70, az: -122, el: -8, fov: 28, shift: -150, drift: 0, dof: 8, focus: 1 }; // rb/bord-3: C3
const V4 = { ...POSE0, tz: POSE0.tz + (SLOT[1] - SLOT[0]), drift: 0, dof: 10, focus: 1.7 };

export default function acte3({ D }) {
  const { tl, st, shot, cut, chip, path } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", touche: "zero:touche", moteur: "zero:moteur", ralentit: "zero:ralentit", son: "zero:son",
    monte: "zero:monte", reponse: "reponse", limite: "reponse:limite", calculateur: "reponse:calculateur", inverse: "inverse",
    trigger: "trigger", redescend: "reponse:redescend", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);
  const touch = glassAt(WRIST_LOW);

  /* « Zéro. La glace touche. » — the wrist, low under the giant 0; the edge reaches it on « Zéro », presses on « touche » */
  cut(t.tozero, SET.SCENE, VIEW.wrist, { ...STAGED, slot: 1, kid: 1, kneel: 1, arm: 1, wrist: 0.5, hand: 0, handAt: 0, pinch: 0, press: 1, xray: 0, glass: glassAt(WRIST_LOW - 1), rpm: 0.5, gap: 1, amps: 0.55, ref: 0.55 });
  st(t.tozero, t.zero + 0.05 - t.tozero, { glass: touch, gap: 0 }, "none");
  st(t.touche, 0.3, { wrist: 0.6, amps: 0.62, glass: touch + 0.004 }, "power2.out");
  shot(t.tozero, t.moteur - 0.25 - t.tozero, { d: 50, az: -25 }, "sine.inOut");
  keyFigure(tl, { at: t.zero - 0.12, hideAt: t.moteur - 0.5, value: 0, unit: "centimètre", kicker: "Entre la glace et son poignet", tone: "signal" });

  /* « Le moteur ralentit : » — cut (breath 39.00–39.36) into the door: the motor alone, its worm slowing */
  const c2 = t.moteur - 0.24;
  const B = { ...BENCHED, card: 0, xray: 0, explode: 0, gauge: 1, kg: 0, ref: 0.55, litMotor: 0, litECU: 0, listen: 0, mood: 1, glass: touch + 0.004, gap: 0 };
  cut(c2, SET.SCENE, MOTOR, { ...B, rpm: 0.8, amps: 0.62 });
  st(t.ralentit, 0.55, { rpm: 0.2, amps: 0.8 }, "power2.out");
  path([[c2, MOTOR], [t.son - 0.18, { d: 40, az: -112, el: 8 }]]);

  /* « son courant monte. Il passe la limite. » — cut (breath 40.28–40.63) on the gauge: the bar climbs red, crosses the line */
  const c3 = t.son - 0.17;
  cut(c3, SET.SCENE, GAUGE, { ...B, rpm: 0.2, amps: 0.8 });
  st(t.monte - 0.1, 0.45, { amps: 0.96 }, "power2.out");
  st(t.limite - 0.1, 0.4, { amps: 1.1 }, "power2.in");
  path([[c3, GAUGE], [t.monte, { d: 52, az: -103 }], [t.limite + 0.3, { d: 49, az: -107, el: 2 }]]);
  D.punch(t.monte, 0.06);
  chip("chip-limite", null, 96, 470, t.reponse, t.calculateur - 0.45); // out (0.12 s) before the cut

  /* « Le calculateur inverse. La glace redescend. » — THE CLIMAX (cut in the breath 42.72–43.08): your fingers hooked at
     the child's door, soft in front, the glass's edge squeezing them into the sun; on « inverse » it stops and goes veille,
     then goes down out of them (7 cm, the header's « Écart »); the camera closes in and turns 6° (the edge crosses the frame) */
  const c4 = t.calculateur - 0.3;
  const C0 = CLIMAX === "bord" ? BORD : V4;
  cut(c4, SET.SCENE, C0, { ...STAGED, slot: 1, kid: 0, kneel: 0, arm: 0, wrist: 0, hand: 1, handAt: 0, pinch: 0.85, press: 1, strip: 0, card: 1, xray: 0, glass: glassAt(PINCH_LOW), rpm: 0.2, amps: 1.1, ref: 0.55, gap: 0 });
  st(c4, t.inverse - c4, { pinch: 1 }, "sine.in");
  st(t.inverse, 0.18, { rpm: 0, litMotor: 1 }, "power2.out"); // it stops dead: the edge goes veille (habitacle.js glintYou)
  st(t.inverse + 0.12, t.trigger + 0.2 - t.inverse, { rpm: -1, amps: 0.5 }, "power2.inOut"); // the motor turned back
  st(t.inverse + 0.12, 0.4, { pinch: 0 }, "sine.out"); // the threat lets go: the finger straightens, its signal goes
  st(t.trigger, t.toverdict - 0.1 - t.trigger, { glass: glassAt(PINCH_LOW - 7), gap: 7 }, "power2.in"); // down out of the fingers, faster and faster (blur), the butée on 45.68
  st(t.toverdict - 0.45, 0.35, { rpm: 0 }, "sine.out"); // it rests: the chute takes over
  st(t.redescend - 0.3, 0.35, { mood: 0 }, "sine.inOut"); // the system has won
  if (CLIMAX === "bord") path([[c4, C0], [t.inverse - 0.05, { d: 69 }], [t.inverse + 0.55, { d: 62, az: -124 }], [t.toverdict, { d: 61, az: -127, ty: 122 }]]); // the push on « inverse », then the frame follows the edge down
  else path([[c4, C0], [t.inverse - 0.05, { d: 44.5 }], [t.inverse + 0.55, { d: 41, az: -28 }], [t.toverdict, { d: 40, az: -24, shift: 80 }]]); // v4's 6°, its push now on « inverse »
  D.punch(t.redescend, 0.05);
}
