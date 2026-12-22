// 02 · AUTOPSIE — principe, repos, seuil (`principe` − 0.2 → `tozero`). docs/082-actes.md › acte2b.js, docs/journal/082-acte2b.md
//   principe  two needles, ONE heat, both in the frame: the full one steams and stays green, the empty one reddens. Down on the empty one
//             for the figure, and back on both for « plus de frein »: the comparison is the last thing seen
//   repos     the water leaves the trunk, the nights pass, the tree stays beautiful and dries; into a bulb
//   seuil     out of the same bulb, in the test bay: the camera never stops, the second tree comes in, green, its water going up
import { followCall, keyFigure } from "@kit/blocks.js";
import { VIEW, SET, STAGED, BENCHED, TESTED, LAB, aim } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ principe: "principe", bruler: "principe:brûler", eau: "principe:eau", vapeur: "principe:vapeur", mange: "principe:mange", chaleur: "principe:chaleur", seche: "principe:sèche", dix: "principe:10", deau: "principe:d'eau", frein: "principe:frein", repos: "repos", boit: "repos:boit", il: "repos:sèche", decore: "repos:décoré", allume: "repos:allumé", seuil: "seuil", debout: "seuil:debout", suis: "suis", regarde: "seuil:regarde", tozero: "tozero" });
  const c1 = t.principe - 0.2, c2 = t.repos - 0.16, c3 = t.seuil - 0.16;

  // ── two needles, the same heat
  const N = { ...VIEW.needles, tx: 0, ty: 0, el: 6, shift: 130 }, n0 = { ...N, ty: 7, d: 112, az: -34, shift: 40 };
  cut(c1, SET.AIGUILLE, n0, { ...BENCHED, bench: 0, fx: 0, fy: 0, fz: 0, fs: 60 });
  path([
    [c1, n0], [t.bruler + 0.35, { ...N, d: 158, az: -26 }], [t.vapeur, { ...N, d: 146, az: -13 }], [t.chaleur, { ...N, d: 150, az: -3 }],
    [t.dix - 0.12, { ...N, tx: 3, ty: -9, d: 81, az: 5, shift: -62 }], [t.frein - 0.42, { ...N, tx: 6, ty: -9, d: 76, az: 11, shift: -62 }],
    [t.frein + 0.05, { ...N, d: 146, az: 17 }], [c2, { ...N, d: 150, az: 21 }],
  ]);
  st(t.bruler - 0.15, 0.8, { heat: 1 }); st(t.vapeur - 0.1, 0.5, { steam: 1 }); st(t.mange, 0.4, { heat: 0.75 }); st(t.seche - 0.1, 0.8, { heat: 1.5 });
  st(t.seche - 0.1, t.frein - 0.3 - t.seche, { ember: 1 }, "none");
  tl.set("#chip-vapeur", { color: "#5cffb0" }, 0); // the water's colour (a live chip is signal by default)
  chip("chip-vapeur", null, 560, 450, t.vapeur - 0.02, t.mange - 0.1);
  keyFigure(tl, { at: t.dix - 0.1, hideAt: t.frein - 0.4, value: 10, count: 0, prefix: "< ", unit: "pour cent d'eau", kicker: "Aiguille sèche", tone: "signal" });

  // ── it stops drinking: the green goes down the trunk, two nights, the tree is whole again: beautiful, and dry
  const r0 = { ...VIEW.trunk, tx: 0, ty: 28, d: 150, az: -34, el: 6, shift: 60 };
  const bulb = { ...VIEW.trunk, tx: 14, ty: 92, tz: 38, d: 96, az: 10, el: -4, shift: 100, dof: 8 };
  cut(c2, SET.SALON, r0, { ...STAGED, dry: 0, shed: 0, water: 0.6, xray: 1, sap: 0.9 });
  path([[c2, r0], [t.il, { ...r0, ty: 60, d: 250, az: -20, shift: 30 }], [t.decore, aim([0, 92, 0], [-20, 66, 330], { fov: 36, shift: 0 })], [t.allume - 0.1, { ...bulb, tx: 9, tz: 26, d: 172, az: 3, dof: 0, shift: 50 }], [c3, bulb]]);
  st(c2 + 0.05, t.il - c2 - 0.1, { sap: 0, water: 0.05 }, "none");
  st(t.boit, t.decore + 0.2 - t.boit, { days: 2 / 3, dry: 0.85, shed: 1 }, "none"); st(t.il - 0.1, t.decore - t.il, { xray: 0 });

  // ── THE THRESHOLD: out of the same bulb, and there are two of them. No stop, no panel; the end of the move is the climax's
  const here = { ...bulb, tx: LAB.sec[0] + bulb.tx };
  cut(c3, SET.LABO, here, { ...TESTED, lights: 1, shed: 1 });
  path([
    [c3, here], [c3 + 0.42, { ...here, tx: LAB.sec[0] + 26, tz: 26, d: 172, az: 6, dof: 0, shift: 80 }], [t.debout - 0.15, aim([-18, 92, 0], [-26, 86, 305], { fov: 40, shift: 60 })], [t.suis - 0.05, aim([18, 92, 0], [12, 70, 445], { fov: 40, shift: 80 })],
    [t.regarde - 0.1, aim([16, 92, 0], [60, 46, 470], { fov: 41, shift: 90 })], [t.tozero, aim([4, 92, 0], [130, 18, 535], { fov: 43, shift: 92 })],
  ]);
  st(t.debout - 0.15, 0.6, { xray: 0.2 }, "sine.inOut"); st(t.regarde, t.tozero - t.regarde - 0.05, { lights: 0.25 }, "sine.inOut");
  followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
