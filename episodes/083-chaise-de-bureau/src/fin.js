// The fall, what the film still owes, the like, the next file, the loop: 42.53 → 61.93. docs/083-actes.md › fin.js            [SKELETON: cuts, poses, state]
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0, RACCORD, passe } from "./world.js";

export default function fin({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ toverdict: "toverdict", chute: "chute", vide: "verdict", change: "chute:changé", tocta: "tocta", rare: "comment:rare", ouvre: "comment:l'ouvre", en: "comment:en", tient: "comment:tient", descend: "comment:descend", like: "like", likeEnd: "like$", abo: "abo", voiture: "abo:voiture", demarre: "abo:démarre", cle: "abo:clé", aboEnd: "abo$", toloop: "toloop", rewind: "rewind" });
  const L = RACCORD.D;
  /* the fall: the whole tube, the seat down, nothing outside */
  cut(t.toverdict, SET.CHAMBRE, VIEW.entier, { ...BENCHED, personne: 1, descente: 1, gaz: 0.2, usure: 1 });
  path([[t.toverdict, VIEW.entier], [t.tocta, { az: -22, d: 74, el: 9 }]]);
  retitle(tl, { showAt: t.chute + 0.05, strikeAt: t.vide, swapAt: t.vide + 0.55, hideAt: t.tocta - 0.42 }); D.verdict(t.vide);
  /* the comment: the tube shut and whole, in the room; at 49.47 the first frame, to the letter (the short loops there) */
  cut(t.tocta, SET.CHAMBRE, { ...VIEW.chaise, d: 200, ty: 40, az: -58 }, { ...STAGED, descente: 1 });
  st(t.tocta + 0.3, 0.5, { geste: 1 }); st(t.rare, 0.15, { manette: 1 }); st(t.rare, t.ouvre - 0.2 - t.rare, { descente: FIRST.descente }, "sine.inOut"); // the sitter takes the seat up, by the lever…
  st(t.ouvre - 0.15, 0.12, { manette: 0 }); st(t.ouvre, 0.6, { geste: 0 }); st(L.t[0] - 0.24, 0.22, { elan: FIRST.elan, leve: FIRST.leve }, "sine.in"); // …lets go: the state of the first frame at 49.47
  path([[t.tocta, { ...VIEW.chaise, d: 200, ty: 40, az: -58 }], [t.ouvre, { ...POSE0, az: POSE0.az - 6, d: POSE0.d + 24 }], ...passe(POSE0, L.v, L.t[0]), [t.tient, { ...VIEW.profil, az: -70, d: 300 }], [t.like - 0.2, { ...VIEW.profil, az: -82, d: 290 }]]);
  st(t.en + 0.1, 0.4, { elan: 0, leve: 0, trait: 1, traitY: FIRST.descente });
  duelCall(tl, { from: t.en + 0.2, aAt: t.tient, bAt: t.descend, to: t.like - 0.32, toneA: "veille", toneB: "signal" });
  /* the like: someone sits back, whole, and takes the seat up */
  cut(t.like - 0.12, SET.CHAMBRE, VIEW.chaise, { ...STAGED, descente: 0.8, debout: 0.7, gaz: 0 }); st(t.like, 0.7, { debout: 0 }); st(t.like + 0.6, 0.3, { geste: 1 }); st(t.like + 0.9, 0.8, { descente: 0.15, manette: 1 });
  path([[t.like - 0.12, VIEW.chaise], [t.abo - 0.17, { az: -40, d: 300 }]]);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.1, count: 5, label: (n) => (n > 1 ? `${n} personnes` : "1 personne") });
  /* the next file */
  cut(t.abo - 0.15, SET.RUE, VIEW.rue, { phares: 0, cle: 1, manette: 0 }); st(t.demarre, 0.25, { phares: 1 }, "power2.out");
  path([[t.abo - 0.15, VIEW.rue], [t.toloop, { d: 205, az: 2 }]]);
  nextFile(tl, { showAt: t.voiture - 0.1, factAt: t.cle - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  /* the loop: from the window back down to the floor */
  cut(t.toloop, SET.CHAMBRE, VIEW.fenetre, { ...STAGED, descente: FIRST.descente });
  st(t.rewind - 0.24, 0.22, { elan: FIRST.elan, leve: FIRST.leve }, "sine.in"); // the seat lets go: the state of the first frame
  D.shot(t.toloop, t.rewind - t.toloop, { d: 150, az: -58 }, "sine.in");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: 150 });
}
