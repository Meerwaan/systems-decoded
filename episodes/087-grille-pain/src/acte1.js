// 01 · MENACE — accroche, promesse, scene (0 → `tobench`). docs/087-actes.md › acte1.js
//   yours smokes, thick; someone, beside it, comes at it with a table knife (the mistake: it never touches): toward the jammed slice, the lever
//   still down, up with the smoke · CUT into the slot, 600 ·
//   CUT the same, whole, the knife in hand · CUT the cord, to the wall · CUT « Stop »: the arm stops dead, draws back · CUT the smoke
//   hits the cabinet · CUT the shell turns to glass on the dying wires, then solid again: act 2 takes the portrait where this one leaves it.
// Every shot is a D.path that enters and leaves moving. The wires stay dying (`fils` 0.18, in the slot too: there the room's light shows them) the whole act: is the current cut? nobody says.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, SET, STAGED, POSE0 } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({
    fume: "choc", coincee: "accroche:coincée", temps: "accroche:temps", encore: "accroche:encore", promesse: "promesse", six: "promesse:600", tu: "promesse:tu", couteau: "promesse:couteau",
    le: "promesse:courant", coupe: "promesse:coupé", scene: "scene", rien: "scene:rien", fumee: "scene:fumée", placard: "scene:placard", ces: "scene:ces", tension: "scene:tension", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  // the cuts, each in the breath before its sentence
  const c1 = t.promesse - 0.16, c2 = t.tu - 0.1, c3 = t.le - 0.28, c4 = t.scene - 0.18, c5 = t.fumee - 0.2, c6 = t.ces - 0.14;

  // 1 — « Ton grille-pain fume. Ta tartine est coincée. Temps écoulé… elle fume encore. »
  path([
    [0, POSE0],
    [t.fume + 0.1, { ...POSE0, d: 103, tz: 10.8, az: 72.5, el: -1 }],
    [t.coincee + 0.1, { ...POSE0, tx: -7, ty: 26.5, tz: 12.4, d: 101, az: 70, el: 1, shift: -20 }], // the slice, jammed, the tip of the knife over the worktop, short of it
    [t.temps - 0.04, { ...POSE0, tx: -6.5, ty: 26.5, tz: 12.2, d: 95, az: 68, el: 2, shift: -30 }], // the short version leaves here: the hand still whole in the frame
    [t.temps + 0.66, { ...POSE0, tx: 0, ty: 18, tz: 2, d: 62, az: 61, el: 3, shift: -80, side: 60 }], //  the lever, still down
    [t.encore, { ...POSE0, tx: -1, ty: 23, tz: 2, d: 62, az: 48, el: -4, shift: -60, side: 20 }],
    [c1, { ...POSE0, tx: -1, ty: 27, tz: 2, d: 65, az: 41, el: -8, shift: -60, side: 0 }], // up with the smoke
  ]);
  // the knife comes in, wavers on « fume », comes again, stops short on « coincée »; it withdraws when the camera leaves for the lever
  st(0, 0.62, { geste: 0.9 }, "sine.out"); st(t.fume + 0.1, 0.5, { geste: 0.76 }, "sine.inOut"); st(t.fume + 0.65, t.coincee - t.fume - 0.55, { geste: 1 }, "sine.inOut"); st(t.temps, 0.5, { geste: 0 }, "sine.inOut");
  st(0, t.coincee, { nappe: 0.6 }, "none"); st(t.coincee, c1 - t.coincee, { char: 0.88, nappe: 0.75 }, "none");
  D.punch(t.fume, 0.06); D.punch(t.encore, 0.05, { hold: 0.1, down: 0.25 });

  // 2 — « Dedans, des fils peuvent dépasser 600 degrés. » : down over the burnt slice, its crumb still brown; the rear slot open beside it, ribbon under ribbon; the kitchen dimmed, dark behind the figure
  const S0 = { ...VIEW.slot, dof: 0, tx: -4.5, ty: 17, tz: -4.8, d: 48, az: -42, el: 48, shift: -115 };
  cut(c1, SET.CUISINE, S0, { ...STAGED, char: 0.62, fumee: 0.18, fils: 0.18, tremble: 0.4, room: 0.7, sun: 0 }); // thin smoke: it would veil the wires
  path([[c1, S0], [t.six, { ...S0, d: 44, az: -35, el: 50, shift: -125 }], [c2, { ...S0, d: 41, az: -29, el: 51, shift: -130 }]]);
  keyFigure(tl, { at: t.six - 0.12, hideAt: c2 - 0.26, value: 600, from: 0, count: 0.3, unit: "degrés", kicker: "Ces fils peuvent dépasser", tone: "signal" });

  // 3 — « Tu cherches un couteau. » : the same person, same place, seen whole against the window: the knife is found, it comes toward the toaster
  cut(c2, SET.CUISINE, VIEW.room, { ...STAGED, who: 3, geste: 0.05, epais: 0.55 });
  path([[c2, VIEW.room], [c3, { ...VIEW.room, tx: -48, d: 238, az: 80, el: 6, shift: -105 }]]);
  st(c2, c3 - c2, { geste: 0.6 }, "sine.inOut");

  // 4 — « Le courant est coupé ? » : along the cord, up to the plug
  const K0 = { ...VIEW.cord, tx: 12, ty: 12, tz: -18, d: 64, az: 47, el: 14, shift: 0 };
  cut(c3, SET.CUISINE, K0, STAGED);
  path([[c3, K0], [t.coupe, { ...K0, tx: 8, ty: 17, tz: -25, d: 47, az: 37, el: 12 }], [c4, { ...K0, tx: 6.5, ty: 19.5, tz: -28, d: 34, az: 28, el: 9, shift: 20, dof: 5 }]]);

  // 5 — « Stop. N'y mets rien. » : the arm stops dead on the word, draws back on « rien »
  const R1 = { ...VIEW.room, tx: -50, ty: -11, tz: 43, d: 230, az: 78, el: 4, shift: -110 };
  cut(c4, SET.CUISINE, R1, { ...STAGED, who: 3, geste: 0.6, epais: 0.55 });
  path([[c4, R1], [t.rien, { ...R1, tx: -52, d: 219, az: 82, shift: -125 }], [c5, { ...R1, tx: -53, d: 214, az: 85, shift: -130 }]]);
  st(c4, t.scene + 0.08 - c4, { geste: 0.88 }, "none"); st(t.rien - 0.12, 0.42, { geste: 0.1 }, "sine.inOut");

  // 6 — « La fumée touche le placard. » : from below, the column hits the cabinet and spreads
  const F0 = { ...VIEW.smoke, d: 94, az: 54, el: -12, shift: 0 };
  cut(c5, SET.CUISINE, F0, { ...STAGED, char: 0.9, fumee: 1, nappe: 0.3, epais: 0.55 });
  path([[c5, F0], [t.placard, { ...F0, ty: 40, d: 82, az: 44, el: -15 }], [c6, { ...F0, ty: 42, d: 74, az: 37, el: -18 }]]);
  st(c5, t.placard + 0.25 - c5, { nappe: 1 }, "sine.in");

  // 7 — « Ces fils sont peut-être sous tension. » : glass for one sentence; solid again in the breath; act 2's first pose is this last one
  const G1 = { ...VIEW.whole, d: 90, az: 44, el: 11 };
  const G0 = { ...G1, tx: 1, ty: 11, d: 104, az: 30, el: 6, shift: 40 };
  cut(c6, SET.CUISINE, G0, { ...STAGED, char: 0.85, nappe: 0.8 });
  path([[c6, G0], [t.tension, { ...G0, d: 93, az: 38, el: 9, shift: 55 }], [t.tobench, G1]]);
  st(c6, 0.35, { xray: 1 }); st(t.tension + 0.25, t.tobench - t.tension - 0.27, { xray: 0 });
  D.punch(t.tension, 0.05, { hold: 0.1, down: 0.3 });
}
