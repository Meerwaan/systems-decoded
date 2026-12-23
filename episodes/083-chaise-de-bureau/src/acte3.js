// 03 · RÉPONSE — zero, reponse: 33.98 → 42.53. docs/083-actes.md › acte3.js            [SKELETON: cuts, poses, state]
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, STAGED, RACCORD, passe, secousse, CHUTE } from "./world.js";

export default function acte3({ D }) {
  const { tl, st, cut, path, jolt } = D;
  const t = D.times({ tozero: "tozero", zero: "zero", joint: "zero:joint", use: "zero:usé", reponse: "reponse", contourne: "reponse:contourne", haut: "reponse:haut", baisse: "reponse:baisse", poids: "reponse:poids", trigger: "trigger", toverdict: "toverdict" });
  const { C } = RACCORD;
  setAct(tl, 3, t.zero);
  // « Zéro »: from the shut valve down to the seal; at 34.60 the picture of 30.93, at the same speed
  const from = { ...C.pose, ty: 41, d: 84, az: -46 };
  cut(t.tozero, SET.CHAMBRE, from, { ...BENCHED, ...C.etat });
  path([[t.tozero, from], ...passe(C.pose, C.v, C.t[1]), [t.joint, { ...VIEW.joint, dof: 0, d: 24 }], [t.reponse, { ...VIEW.joint, dof: 0, d: 15, az: -12 }], [t.haut - 0.15, { ...VIEW.joint, dof: 0, d: 20, az: -2 }]]);
  tl.set("#captions", { opacity: 0 }, C.t[1] - 0.05); tl.set("#captions", { opacity: 1 }, C.t[1] + 0.04); // « Zéro » must not be on the short's first frames
  st(t.joint, 0.6, { usure: 1, hiJoint: 1, mood: 0 }); st(t.reponse, t.haut - 0.15 - t.reponse, { descente: 0.53 }, "sine.in"); // the macro
  // the top thins out, then THE CLIMAX, one shot, no cut on the fall
  cut(t.haut - 0.13, SET.CHAMBRE, { ...VIEW.climax, d: 150 }, { ...STAGED, coupe: 1, usure: 1, fy: 60, fs: 90, descente: 0.3 }); st(t.haut, t.trigger - t.haut, { descente: 0.42 }, "sine.in"); st(t.haut, t.baisse - t.haut + 0.4, { gaz: 0.35 });
  path([[t.haut - 0.13, { ...VIEW.climax, d: 150 }], [t.poids, { az: -56, d: 160 }], [t.trigger + 0.35, { az: -48, d: 170 }], [t.toverdict, { az: -43, d: 160, ty: 50 }]]);
  st(t.trigger, 0.42, { descente: 1 }, "power2.in"); secousse(D, t.trigger, CHUTE(1)); jolt(t.trigger + 0.42, 0.8, 0.5);
}
