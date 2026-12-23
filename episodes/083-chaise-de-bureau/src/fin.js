// The fall, what the film still owes, the like, the next file, the loop: 42.53 → 61.93. docs/083-actes.md › fin.js
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0, RACCORD, passe, aim } from "./world.js";

export default function fin({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({ toverdict: "toverdict", chute: "chute", vide: "verdict", change: "chute:changé", tocta: "tocta", rare: "comment:rare", ouvre: "comment:l'ouvre", en: "comment:en", tient: "comment:tient", descend: "comment:descend", like: "like", likeEnd: "like$", abo: "abo", voiture: "abo:voiture", demarre: "abo:démarre", alors: "abo:alors", cle: "abo:clé", aboEnd: "abo$", toloop: "toloop" });
  const L = RACCORD.D;

  /* THE FALL — the whole tube under the title, nothing outside; on « changé de côté » the last of the gas crosses over, and it is all there, below */
  const tube = { ...VIEW.entier, ty: 19, d: 222, az: -46, el: 3, shift: -20 };
  cut(t.toverdict, SET.CHAMBRE, tube, { ...BENCHED, descente: 0.82, usure: 1, gaz: 0.2 });
  st(t.change - 0.12, 0.62, { descente: 1 }, "power2.inOut");
  path([[t.toverdict, tube], [t.vide, { az: -38, d: 216 }], [t.change, { az: -28, d: 208 }], [t.tocta, { az: -14, d: 138, ty: 20, el: 7, shift: 30 }]]);
  for (const s of ["#retitle-a", "#retitle-b"]) tl.set(s, { left: "50%", xPercent: -50 }, 0);
  tl.set("#retitle-k", { textAlign: "center" }, 0);
  retitle(tl, { showAt: t.chute + 0.05, strikeAt: t.vide, swapAt: t.change - 0.1, hideAt: 44.84 });
  D.verdict(t.vide);

  /* WHAT IS OWED — the same chair, whole, shut: someone takes the weight off, pulls the lever, the seat comes up. Nothing blows. */
  const calme = { ...VIEW.chaise, d: 318, ty: 62, az: -46, el: 3, shift: -110 };
  cut(t.tocta, SET.CHAMBRE, calme, { ...STAGED, descente: 1 });
  st(t.tocta + 0.1, 0.55, { geste: 1 }); st(t.rare - 0.05, 0.15, { manette: 1 }); st(t.rare, 0.35, { leve: 0.5 });
  st(t.rare + 0.1, t.ouvre - 0.35 - t.rare, { descente: FIRST.descente }, "sine.inOut");
  st(t.ouvre - 0.3, 0.12, { manette: 0 }); st(t.ouvre - 0.2, 0.3, { leve: 0 }); st(t.ouvre - 0.1, 0.55, { geste: 0 });
  st(L.t[0] - 0.24, 0.22, { elan: FIRST.elan, leve: FIRST.leve }, "sine.in"); // the state of the first frame, at 49.467
  /* …and the question: the seat does not move */
  const question = { ...VIEW.profil, tx: 0, ty: 84, tz: -8, d: 402, az: -88, el: 2, fov: 36, shift: -222 };
  path([[t.tocta, calme], [t.rare + 0.2, { ...calme, az: -58, d: 296, ty: 68 }], ...passe(POSE0, L.v, L.t[0]), [t.tient, { ...question, az: -80, d: 384 }], [t.like - 0.12, question]]);
  st(t.en + 0.02, 0.45, { elan: 0, leve: 0 });
  duelCall(tl, { from: t.en + 0.2, aAt: t.tient, bAt: t.descend, to: t.like - 0.42, toneA: "veille", toneB: "signal" });

  /* THE LIKE — someone sits down on it, whole, and takes the seat up by the lever. No tool, nothing open. */
  const assis = { ...VIEW.chaise, tx: 0, ty: 70, tz: -10, d: 480, az: -94, el: 4, fov: 36, shift: -330 };
  cut(t.like - 0.12, SET.CHAMBRE, assis, { ...STAGED, descente: 0.8, debout: 0.7, gaz: 0, ecran: 0.12 }); st(t.like + 0.35, 0.6, { ecran: 1 }); // the screen wakes once the body is off it (it would burn the chest)
  st(t.like - 0.1, 0.75, { debout: 0 }); st(t.like + 0.6, 0.35, { geste: 1 }); st(t.like + 0.95, 0.8, { descente: 0.15, manette: 1 });
  path([[t.like - 0.12, assis], [t.like + 0.8, { az: -89, d: 442 }], [t.abo - 0.15, { az: -85, d: 402 }]]);
  likeCall(tl, { from: t.like, to: t.likeEnd - 0.05, count: 5, label: (n) => (n > 1 ? `${n} personnes` : "1 personne") });

  /* THE NEXT FILE — from the key to the headlights; they come on, sweep the hall; back on the key, asleep in their light */
  const R = VIEW.rue;
  cut(t.abo - 0.15, SET.RUE, R, { phares: 0, cle: 1, manette: 0 });
  st(t.demarre, 0.22, { phares: 1 }, "power2.out"); st(t.alors - 0.1, t.toloop - t.alors + 0.1, { phares: 2 }, "sine.inOut");
  path([[t.abo - 0.15, R], [t.voiture, aim([-12, 92, 0], [-16, 101, 222], { fov: 40, shift: -170 })], [t.demarre + 0.35, aim([-9, 91, 0], [-12, 101, 182], { fov: 40, shift: -170 })], [t.cle, aim([-16, 92, 0], [-18, 101, 206], { fov: 40, shift: -170 })], [t.toloop, aim([-14, 92, 0], [-21, 101, 180], { fov: 40, shift: -170 })]]);
  nextFile(tl, { showAt: t.voiture - 0.1, factAt: t.cle - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* THE LOOP — the same street from the bedroom window; back round the sitter, wide, down to the floor: the first frame, at the speed it leaves at */
  const T = D.tEnd; // the way back ends ON the hand-over (never before: the kit's last move, 0.01 s long, came out as a ghost of another pose in the render)
  cut(t.toloop, SET.CHAMBRE, VIEW.fenetre, { ...STAGED, descente: FIRST.descente });
  st(T - 0.26, 0.24, { elan: FIRST.elan, leve: FIRST.leve }, "sine.in");
  path([[t.toloop, VIEW.fenetre], [t.toloop + 0.55, aim([40, 140, -95], [-150, 185, -10], { fov: 44, shift: -70 })], [t.toloop + 1.15, aim([10, 100, -45], [-265, 130, 50], { fov: 48, shift: -190 })], ...passe(POSE0, L.v, T, { only: "out" })]);
  D.loop({ at: t.toloop, rewindAt: T }); window.SD.stage.cut(T); // the shutter opens after it: the last two frames are the first one
}
