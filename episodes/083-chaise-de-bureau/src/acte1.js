// 01 · MENACE — accroche, promesse, scene: 0 → 12.367 (the opening of acte2). docs/083-actes.md › acte1.js, docs/083-actes-maj.md
import { setAct } from "@kit/overlay.js";
import { SET, POSE0, VIEW, STAGED, BENCHED, RACCORD, ouverture, passe } from "./world.js";
import { OUVERTURE, accoup } from "./plan.js";

export default function acte1({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ gaz: "accroche:gaz", descend: "accroche:descend", toute: "accroche:toute", promesse: "promesse", porte: "promesse:porte", poids: "promesse:poids", peut: "promesse:peut", exploser: "promesse:exploser", scene: "scene", bureau: "scene:bureau", menton: "scene:menton", lache: "scene:lâche" });
  const { A, D: L } = RACCORD, [c1, c2, c3] = OUVERTURE.crans;
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // THE FALL: there at once (plan.js), caught by the edge of the desk; then it lets go three more times, on the words, and never comes back
  ouverture(D);
  st(0, 0.1, { hiTube: 1 }, "none"); // the glint on the gas tube (frame 0 stays FIRST: the loop)
  accoup(D, t.gaz, c1); accoup(D, t.descend, c2); accoup(D, t.toute, c3, 1.15);
  D.punch(t.gaz + 0.12, 0.05);
  const room = t.peut - 0.16; // the breath before « Peut-il »
  path([...passe(POSE0, L.v, 0, { only: "in" }), [1.4, { az: -70, d: 284, el: -6 }], [2.3, { az: -65, d: 262, el: -4 }], [t.toute, { az: -61, d: 240, el: -2, ty: 80 }],
    [t.promesse + 0.45, { ...POSE0, tz: 0, ty: 42, d: 178, az: -58, el: 1, fov: 42, shift: 60 }], [t.poids, { ty: 25, d: 146, az: -50, el: 3, fov: 38, shift: 100 }], [room, { ...A.pose, ty: 19, d: 124, az: -44, shift: 100 }]]);
  // the room stays: the shell alone turns to glass, from the headrest down, and the tube opens
  st(t.promesse, 0.9, { lampe: 0.45, ecran: 0.5 }, "sine.inOut"); st(t.promesse, t.poids - t.promesse, { xray: 1 }, "sine.inOut"); st(t.porte, 0.7, { coupe: 1, hiTube: 0 }, "sine.inOut"); st(t.promesse, 0.4, { fy: 30, fs: 60 }, "none");
  st(t.poids, 0.18, { descente: A.etat.descente }, "power2.in");

  // the same column on its pool of light: the gas goes red
  cut(room, SET.CHAMBRE, { ...A.pose, ty: 24, d: 112, az: -50 }, { ...BENCHED, ...A.etat, rouge: 0 });
  path([[room, { ...A.pose, ty: 24, d: 112, az: -50 }], [t.exploser, { ty: 23, d: 118, az: -46 }], ...passe(A.pose, A.v, A.t[0])]);
  st(t.exploser - 0.32, 0.36, { rouge: 1 }, "power2.out");

  // the same second again: nobody touches anything, and the desk climbs; then the column, exactly as it was left at 7.80
  const S = { ...VIEW.profil, shift: 30 }, let1 = t.bureau - 0.42; // the breath after « touché »
  cut(t.scene - 0.09, SET.CHAMBRE, S, { ...STAGED, descente: 0.1 });
  accoup(D, let1, 0.38, 0.7); st(let1 + 0.06, 0.3, { agrippe: 1 }, "sine.inOut"); accoup(D, t.bureau + 0.08, 0.66, 0.9); accoup(D, t.menton - 0.02, 0.95);
  path([[t.scene - 0.09, S], [t.bureau, { d: 268, az: S.az + 6 }], [t.lache - 0.42, { ty: 98, d: 240, az: S.az + 14 }]]);
  cut(t.lache - 0.4, SET.CHAMBRE, { ...A.pose, d: 200, az: -56 }, { ...STAGED, ...A.etat });
  path([[t.lache - 0.4, { ...A.pose, d: 200, az: -56 }], ...passe(A.pose, A.v, A.t[1], { only: "out" })]);
}
