// 02 · AUTOPSIE, first half — ouvre, eclate: 12.37 → 21.40. docs/083-actes.md › acte2.js            [SKELETON: cuts, poses, state]
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, RACCORD, passe } from "./world.js";

export default function acte2({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ ouvre: "ouvre", explode: "explode", eclate: "eclate", piston: "eclate:piston", tige: "eclate:tige", cm: "eclate:centimètre", fixee: "eclate:fixée", tube: "eclate:tube", monte: "eclate:monte", principe: "principe" });
  const { A } = RACCORD, a = world.verin.A;
  setAct(tl, 2, t.ouvre);
  // « Alors… »: the picture of the seam, and the chair turns solid again; « on l'ouvre »: the cascade
  st(A.t[1], 0.7, { rouge: 0, xray: 0, coupe: 0, personne: 0 }, "sine.inOut");
  st(t.explode, 1.3, { eclate: 1 }, "none");
  path([[A.t[1], A.pose], [A.t[1] + 0.2, { az: -39, d: 158.6 }], [t.explode, { d: 168, az: -36, el: 5, ty: 28 }], [t.explode + 1.2, VIEW.eclatee]], { to: "rest" });

  // one organ per shot
  cut(t.eclate + 0.36, SET.CHAMBRE, VIEW.piston, { ...BENCHED, descente: 0.45 }); st(t.piston, 0.3, { hiPiston: 1 }); chip("chip-piston", a.piston, 60, -210, t.eclate + 0.5, t.tige - 0.4);
  path([[t.eclate + 0.36, VIEW.piston], [t.tige - 0.25, { az: -38, d: 42 }]]);
  cut(t.tige - 0.25, SET.CHAMBRE, { ...VIEW.tige, ty: 24 }, { hiPiston: 0, hiTige: 1 });
  path([[t.tige - 0.25, { ...VIEW.tige, ty: 24 }], [t.fixee + 0.2, { ty: 14, az: -36 }], [t.tube - 0.3, { ty: 12, az: -40, d: 48 }]]);
  keyFigure(tl, { at: t.cm + 0.1, hideAt: t.fixee - 0.1, value: 1, count: 0, prefix: "≈ ", unit: "centimètre", kicker: "La tige", tone: "ink" });
  cut(t.tube - 0.28, SET.CHAMBRE, VIEW.course, { ...BENCHED, personne: 1, descente: 0.95, gaz: 0, valve: 1, manette: 1 });
  st(t.monte - 0.1, 1.2, { descente: 0.1 }, "sine.inOut"); path([[t.tube - 0.28, VIEW.course], [t.principe - 0.16, { az: -38, d: 176, el: 0 }]]);
}
