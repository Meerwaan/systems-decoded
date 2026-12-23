// 03 · RÉPONSE — zero, reponse: 33.98 → 42.53. docs/083-actes.md › acte3.js, docs/083-actes-maj.md
//   1. the shut valve → the seam C → the worn seal, very close: the gas goes round the piston          2. THE CLIMAX, one shot: the tube open, huge, in the lit room → the camera
//   is thrown back while the seat gives way → the whole sitter falls. The piston never moves: the picture turns round it.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, STAGED, RACCORD, passe, secousse } from "./world.js";

const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0 };
/** The tube, open, from the piston to the valve, in the lit room · the whole sitter from the floor, the column in the middle */
const TUBE_OUVERT = { ...P, tx: 0, ty: 33, tz: 0, d: 62, az: -82, el: -6, fov: 50, shift: 40 };
const CORPS = { ...P, tx: 0, ty: 63, tz: -10, d: 182, az: -66, el: -14, fov: 70, shift: -30 };

export default function acte3({ D }) {
  const { tl, st, cut, path, jolt } = D;
  const t = D.times({ tozero: "tozero", zero: "zero", manette: "zero:manette", joint: "zero:joint", use: "zero:usé", reponse: "reponse", contourne: "reponse:contourne", haut: "reponse:haut", baisse: "reponse:baisse", poids: "reponse:poids", gagne: "reponse:gagne", trigger: "trigger", toverdict: "toverdict" });
  const { C } = RACCORD, J = { ...VIEW.joint, dof: 0 }, coupe = t.haut - 0.13, tombe = t.trigger - 0.06, butee = tombe + 0.36;
  setAct(tl, 3, t.zero);

  /* 1 · « Zéro »: from the shut valve down to the seal; at 34.60 the picture of 30.93, at the same speed */
  const from = { ...C.pose, ty: 41, d: 84, az: -46 };
  cut(t.tozero, SET.CHAMBRE, from, { ...BENCHED, ...C.etat });
  path([[t.tozero, from], ...passe(C.pose, C.v, C.t[1]), [t.joint, { ...J, d: 24 }], [t.reponse, { ...J, tx: 0.5, d: 16, az: -13 }], [t.contourne + 0.5, { d: 14.5, az: -20 }], [coupe, { d: 17, az: -34 }]]);
  tl.set("#captions", { opacity: 0 }, C.t[1] - 0.05); tl.set("#captions", { opacity: 1 }, C.t[1] + 0.04); // « Zéro » must not be on the short's first frames
  tl.set("#chip-manette b", { fontSize: 50 }, 0); D.chip("chip-manette", null, 88, 470, C.t[1] + 0.2, t.joint - 0.3);
  st(t.joint, 0.6, { usure: 1, hiJoint: 1 }); D.chip("chip-joint", null, 96, 470, t.joint + 0.05, t.reponse - 0.1);
  st(t.reponse - 0.3, coupe - t.reponse + 0.3, { descente: 0.52 }, "none"); // it goes down, slowly: the points are pushed through the gap, one behind the other

  /* 2 · the top thins out, the weight wins, the fall: no cut */
  cut(coupe, SET.CHAMBRE, TUBE_OUVERT, { ...STAGED, coupe: 1, usure: 1, fy: 55, fs: 100, descente: 0.03 });
  path([[coupe, TUBE_OUVERT], [t.haut + 0.5, { az: -77, d: 60 }], [t.baisse + 0.1, { az: -73, d: 74, ty: 37, shift: 30 }], [t.poids, { az: -69, d: 118, ty: 49, fov: 58, el: -10, shift: 0 }], [tombe - 0.06, CORPS], [butee, { az: -70, ty: 67 }], [t.toverdict, { az: -84, d: 166, ty: 63 }]]); // the aim goes UP while he falls
  tl.set("#captions", { y: 78 }, t.poids - 0.04); tl.set("#captions", { y: 0 }, t.toverdict); // the words under the piston, never on it
  st(t.haut, t.poids - t.haut, { descente: 0.1 }, "sine.in"); st(t.baisse - 0.25, 0.8, { gaz: 0.15 }, "sine.inOut");
  // it slips once: the body is late, the hands leave the desk…
  st(t.gagne - 0.1, 0.26, { descente: 0.22 }, "power2.in"); secousse(D, t.gagne - 0.02, [[0, 0], [0.14, 0.45], [0.42, 0.2]]);
  // …then it lets go: the seat drops from under the hips, the hips follow, the hands fly up
  st(tombe, butee - tombe, { descente: 1 }, "power1.in"); st(tombe + 0.04, 0.14, { leve: 1 }, "power1.out"); st(tombe + 0.18, 0.26, { leve: 0 }, "power1.in");
  secousse(D, tombe, [[0, 0.2], [0.14, 0.85], [0.28, 1], [0.6, 0.85], [0.95, 0.5], [t.toverdict - tombe, 0.35]]);
  jolt(butee, 0.8, 0.45);
}
