// 01 · MENACE — accroche, promesse, scene: 0 → 13.11 (tobench). docs/083-actes.md › acte1.js            [SKELETON: cuts, poses, state]
import { setAct } from "@kit/overlay.js";
import { SET, POSE0, VIEW, STAGED, RACCORD, ouverture, secousse, passe, CHUTE } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ descend: "accroche:descend", promesse: "promesse", exploser: "promesse:exploser", scene: "scene", bureau: "scene:bureau", lache: "scene:lâche" });
  const { A, D: L } = RACCORD;
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // the fall is there at once (plan.js), then goes on, slower, all by itself
  ouverture(D);
  st(2.05, t.promesse - 2.05, { descente: A.etat.descente }, "sine.inOut"); secousse(D, t.descend, CHUTE(0.4));
  path([...passe(POSE0, L.v, 0, { only: "in" }), [1.3, { az: -70, d: 302 }], [2.2, { az: -66, d: 284 }], [t.promesse, { ...POSE0, ty: 45, d: 210, az: -50, el: -4, fov: 42, shift: 0 }],
    [t.promesse + 1.6, { ...A.pose, d: 180, az: -47 }], ...passe(A.pose, A.v, A.t[0])]);
  st(t.promesse - 0.1, 0.01, { nuit: 1, fy: 36, fs: 50 }, "none"); st(t.promesse, 0.8, { xray: 1, coupe: 1 }, "sine.inOut"); st(t.exploser, 0.4, { rouge: 1 }, "power2.out");

  // the same second again, in profile: the whole body goes down behind the desk; then the column, exactly as it was left at 7.80
  cut(t.scene - 0.09, SET.CHAMBRE, VIEW.profil, { ...STAGED, descente: 0.1 });
  st(t.bureau, 1.5, { descente: 0.95 }, "power2.in"); secousse(D, t.bureau + 0.5, CHUTE(0.8));
  path([[t.scene - 0.09, VIEW.profil], [t.bureau, { d: 272, az: -90 }], [t.lache - 0.42, { ty: 96, d: 256, az: -80 }]]);
  cut(t.lache - 0.4, SET.CHAMBRE, { ...A.pose, d: 200, az: -56 }, { ...STAGED, ...A.etat });
  path([[t.lache - 0.4, { ...A.pose, d: 200, az: -56 }], ...passe(A.pose, A.v, A.t[1], { only: "out" })]);
}
