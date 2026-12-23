// 02 · AUTOPSIE, second half — principe, repos, seuil: 21.48 → 33.98 (tozero). docs/083-actes.md › acte2b.js            [SKELETON: cuts, poses, state]
import { keyFigure, followCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, RACCORD, passe } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ principe: "principe", pression: "principe:pression", pousse: "principe:pousse", kg: "principe:kilos", lachee: "repos:lâchée", valve: "repos:valve", porte: "repos:porte", seuil: "seuil", suis: "suis", tozero: "tozero" });
  const { B, C } = RACCORD;
  // the seat empty, the valve open: the tube rises, and is up BEFORE 25.83
  cut(t.principe - 0.16, SET.CHAMBRE, { ...VIEW.tige, ty: 22, d: 48 }, { ...BENCHED, ...B.etat, descente: 0.95, fleches: 0, hiTige: 1 });
  st(t.pression, 0.4, { hiTige: 0, fleches: 1 }); st(t.pousse - 0.2, 1.2, { descente: B.etat.descente }, "sine.inOut");
  path([[t.principe - 0.16, { ...VIEW.tige, ty: 22, d: 48 }], [t.pression - 0.2, { ...B.pose, ty: 27, d: 66, az: -44 }], [t.pousse, { ...B.pose, az: -26 }],
    ...passe(B.pose, B.v, B.t[0]), [26.68, { ...B.pose, az: -36.5, el: 8, d: 82 }], ...passe(B.pose, B.v, B.t[1]), // a small loop round the same picture: 25.83 and 27.53 are one
    [t.valve, { ...C.pose, ty: 40, az: -42, d: 60 }], ...passe(C.pose, C.v, C.t[0]), [t.suis, { ...VIEW.joint, dof: 0, d: 24, az: -14 }], [t.tozero, { ...VIEW.joint, dof: 0, d: 19, az: -4 }]]);
  keyFigure(tl, { at: t.kg - 0.35, hideAt: B.t[1] - 0.34, value: 35, from: 20, count: 0.3, prefix: "≈ ", unit: "kilos", kicker: "Sur un siège vide", tone: "veille" });
  // let go: the valve shuts, someone sits, the top is packed and holds
  st(t.lachee, 0.12, { manette: 0, valve: 0, fleches: 0 }); st(t.valve, 0.5, { personne: 1 }); st(t.valve + 0.3, 0.6, { descente: C.etat.descente, gaz: 1 }, "power2.out");
  // the threshold: it is already going down
  st(t.seuil, t.tozero - t.seuil, { descente: 0.6 }, "sine.in"); followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
