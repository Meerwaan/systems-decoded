// (02 · L'USINE) — test : « Une caméra » → « Rejetée », played WHOLE (the L08's c5, re-framed 9:16; no black, no cliff:
// the long keeps the why — « chaque lentille a d'abord été regardée par un autre » — and the C).
//   « Une caméra. »                         low, beside the cuvette: the camera over it, the raking light
//   « Éclairée de biais, son bord dessine un anneau de lumière. »   the field goes dark (dark 1), the camera rises over the
//                                           cuvette: the body black, the edge a ring of light (veille)
//   « Une bulle ? Elle brille. »            the next lens, same pose: the bubble shines (defect 1, signal)
//   « Un bord ébréché ? L'anneau se brise. » the next lens: on « brise » the ring breaks (defect 3, signal at the chip)
//   « Rejetée. »                            the chipped lens under the air jet — the puff right after the word, the lens
//                                           flies off to the bin (wide, from behind the jet)
import * as THREE from "three";
import { VIEW, ST, DY, SX, SZ, RX, LB } from "./world.js";

const F = (t) => Math.round(t * 30) / 30; // a cut on a frame

export default function acte3({ D, world, co }) {
  const { tl, st, now, cut, path, punch } = D;
  const t = D.times({
    test: "test", camera: "test:caméra", eclairee: "test:éclairée", biais: "test:biais", bord: "test:bord", anneau: "test:anneau",
    bulle: "test:bulle", brille: "test:brille", bord2: "test:bord#2", ebreche: "test:ébréché", brise: "test:brise", rejetee: "test:rejetée",
    testEnd: "test$", comment: "comment",
  });
  const MA = world.machines.A;
  const LA = world.lentille.A;
  const lab = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);
  const vRing = new THREE.Vector3(SX + 6.8, DY + 3, SZ); //        the edge of the lens in the cuvette (the ring of light)

  /* « Une caméra. » is said over the objective from below (acte2). « Éclairée de biais, son bord dessine un anneau de
     lumière. » : the cuvette under the raking light, then up over it as the field goes dark */
  const tAt = F(t.eclairee - 0.14);
  const LOW = { ...VIEW.low };
  cut(tAt, null, LOW, { along: ST.scan.x, scan: 1, dark: 0, defect: 0, reject: 0, ...LB(SX, DY, SZ, 600) });
  const tB1 = F(t.bulle - 0.2);
  path([
    [tAt, LOW],
    [t.biais, { d: 84, el: 14 }],
    [t.bord, { ty: DY + 4, d: 70, el: 42, az: -12 }],
    [t.anneau, { ...VIEW.scanTop, d: 52 }],
    [tB1, { d: 46, az: -6 }],
  ]);
  st(t.biais - 0.1, 1.4, { dark: 1 }); //                                the dark field: the body black, the edge a ring of light
  lab("La caméra", "de contrôle", MA.camLens, 96, 520, t.camera - 0.05, tAt);
  lab("Un anneau de lumière", "le bord de ta lentille", vRing, 96, 520, t.anneau + 0.05, tB1);

  /* « Une bulle ? Elle brille. » — « Un bord ébréché ? L'anneau se brise. » : two lenses, two cuts on the same pose */
  const TOP = { ...VIEW.scanTop, d: 50, az: -10 };
  const TOP2 = { d: 45, az: -6 };
  const tB3 = F(t.bord2 - 0.24); //                                « Un bord ébréché ? »
  const tRej = F(t.rejetee - 0.17);
  cut(tB1, null, TOP, { defect: 1 });
  path([[tB1, TOP], [tB3, TOP2]]);
  cut(tB3, null, TOP, { defect: 0 });
  path([[tB3, TOP], [tRej, TOP2]]);
  now(t.brise - 0.05, { defect: 3 }); //                                 « l'anneau se brise »
  punch(t.brise, 0.05, { up: 0.07, hold: 0.12, down: 0.3 });
  lab("Une bulle", "", LA.defect, 96, 520, tB1 + 0.1, tB3 - 0.05, "danger");
  lab("Un bord ébréché", "", LA.defect, 96, 520, t.brise + 0.02, tRej, "danger");

  /* « Rejetée. » : the chipped lens under the air jet; the puff right after the word, it flies off to the bin */
  const JET = { ...VIEW.jet };
  cut(tRej, null, JET, { along: ST.reject.x, scan: 0, dark: 1, defect: 3, ...LB(RX, DY, -140, 500) });
  // the puff right after the word: the lens leaves the cuvette and flies out of the frame (the flight to the bin stays
  // off-screen: a wide of it, re-framed 9:16, read as grey blocks — board r5, 26/11)
  const cAt = F(t.comment - 0.12);
  path([[tRej, JET], [t.testEnd, { d: 172, az: -99 }], [cAt, { d: 160, az: -98 }]]);
  st(t.testEnd + 0.02, 0.44, { reject: 1 }, "power1.out"); //            the puff: the lens flies to the bin
}
