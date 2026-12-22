// The fall, what the film owes, the like, the next file, the loop (`toverdict` 46.99 → end). docs/081-actes.md › fin.js, journal docs/journal/081-fin.md
//   1  46.99  « Il ne t'a pas flashé par surprise. Il te suivait déjà. »   the instant runs BACKWARD, your frame never lets go; your ribbon lights
//   2  49.94  « Comment il sait ? Une trace chacun. »   from behind, high: the ribbons come to us, side by side, the turret ahead
//   3  cT     « l'avis arrive, tu demandes la photo… ou tu paies ? »   the console: the envelope, then the two choices
//   4  cL     « Like : pour qu'un proche lève le pied. »   your stop lamps
//   5  cS     « Prochain dossier : ton sapin… »   the tree takes fire
//   6  61.31  « Tu fonces vérifier, et là… »   the two cars again: POSE0
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";
import { glide } from "@kit/direct.js";

export default function fin({ D }) {
  const { tl, st, cut, path } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", surprise: "chute:surprise", suivait: "chute:suivait", tocta: "tocta", une: "comment:une", chacun: "comment:chacun",
    en: "comment:en", avis: "comment:avis", demandes: "comment:demandes", qa: "comment:photo", qb: "comment:paies", qEnd: "comment$",
    like: "like", leve: "like:lève", abo: "abo", prochain: "abo:prochain", sec: "abo:sec", embrase: "abo:embrase", aboEnd: "abo$", toloop: "toloop",
  });
  const cT = t.en - 0.14, cL = t.like - 0.16, cS = t.abo - 0.14;

  // 1 · the chute: the second runs backward (the road, the wheels), the frame stays on you; then the ribbon it had on you all along
  const BACK = { ...VIEW.plate, tx: -175, ty: 70, tz: 200, fov: 40, shift: 0, side: -130, dof: 0 };
  cut(t.toverdict, SET.ROAD, { ...BACK, az: 196, el: 6, d: 1000 }, { ...STAGED, follow: 1, frameYou: 1, lock: 1, guilt: 1, you: 0, him: -0.6 });
  path([
    [t.toverdict, { ...BACK, az: 196, el: 6, d: 1000 }],
    [t.surprise, { ...BACK, az: 207, el: 13, d: 1200 }],
    [t.suivait, { ...BACK, az: 219, el: 20, d: 1540, tz: 280, side: -170 }],
    [t.tocta, { ...BACK, az: 228, el: 25, d: 1900, tz: 370, side: -150 }],
  ]);
  st(t.toverdict, t.tocta - t.toverdict - 0.02, { you: 45, him: 44 }, "sine.inOut");
  st(t.suivait, 0.35, { traceYou: 1 }, "power2.out");
  retitle(tl, { showAt: t.chute + 0.05, strikeAt: t.pas, swapAt: t.suivait - 0.05, hideAt: t.tocta - 0.28 });
  D.verdict(t.pas);

  // 2 · one ribbon each
  const EACH = { ...VIEW.chase, tx: 0, ty: 0, tz: 100, fov: 46, shift: 0, d: 1780, az: -13, el: 17 };
  cut(t.tocta, SET.ROAD, EACH, { ...STAGED, follow: 1, guilt: 1, frameYou: 1, frameHim: 1, lock: 0.6, you: 16, him: 15.4 });
  path([[t.tocta, EACH], [t.une, { ...EACH, az: -5, el: 14, d: 1620 }], [cT, { ...EACH, az: 4, el: 11, d: 1470 }]]);
  st(t.tocta, cT - t.tocta - 0.02, { you: 6, him: 5.4 }, "none");
  st(t.une - 0.04, 0.35, { traceYou: 1 }, "power2.out");
  st(t.chacun - 0.08, 0.35, { traceHim: 1 }, "power2.out");

  // 3 · the question: the envelope alone, then the picture you ask for or the card (never « enclosed »)
  cut(cT, SET.TABLE, { ...VIEW.table, az: -18, d: 104 }, { ...STAGED, fx: 0, fy: 0, fz: 0, fs: 40, seal: 0.82 }); // it is already there, still sliding
  path([[cT, { ...VIEW.table, az: -18, d: 104 }], [t.demandes, { ...VIEW.table, az: -10, d: 95 }], [cL, { ...VIEW.table, az: 2, el: 34, d: 101 }]]);
  st(cT, t.avis - 0.15 - cT, { seal: 0.93 }, "none");
  st(t.avis - 0.15, 0.3, { seal: 1 }, "power2.out");
  st(t.demandes + 0.1, 0.6, { open: 1 }, "power3.out");
  duelCall(tl, { from: t.demandes, aAt: t.qa, bAt: t.qb, to: cL - 0.3, word: t.en + 0.1, toneA: "signal", toneB: "veille" }); // the captions' own colours

  // 4 · the like: he is ahead of you, and it is you who lifts
  const LIFT = { ...VIEW.chase, tx: -100, tz: 100, d: 980, az: -9, el: 7, shift: -170 };
  cut(cL, SET.ROAD, LIFT, { ...STAGED, follow: 1, you: -60, him: -68 });
  path([[cL, LIFT], [t.leve, { ...LIFT, tx: -140, az: -1, el: 6, d: 920 }], [cS, { ...LIFT, tx: -165, az: 6, el: 4, d: 840 }]]);
  st(cL, cS - cL - 0.02, { you: -78, him: -90 }, "sine.out");
  st(t.leve - 0.06, 0.12, { brake: 1 }, "none");
  likeCall(tl, { from: t.like + 0.04, to: cS - 0.29, count: 5, every: 0.2, label: (n) => `${n} proche${n > 1 ? "s" : ""}` });

  // 5 · the next file: dry, then in flames
  cut(cS, SET.TREE, { ...VIEW.tree, az: -19, d: 540 }, { ...STAGED, fx: 0, fy: 90, fz: 0, fs: 120 });
  path([[cS, { ...VIEW.tree, az: -19, d: 540 }], [t.sec, { ...VIEW.tree, az: -12, d: 480 }], [t.toloop, { ...VIEW.tree, az: -5, el: 1, d: 405 }]]);
  st(t.sec - 0.05, 0.4, { burn: 0.15 }, "power1.out");
  st(t.embrase - 0.1, 1.2, { burn: 1 }, "power1.in");
  nextFile(tl, { showAt: t.prochain + 0.1, factAt: t.sec, hideAt: t.toloop - 0.66, railFrom: t.prochain + 0.1, railTo: t.aboEnd });

  // 6 · the loop
  cut(t.toloop, SET.ROAD, { ...POSE0, d: POSE0.d * 1.35, az: POSE0.az - 10 }, { ...FIRST, you: FIRST.you + 9, him: FIRST.him + 9 });
  D.loop({ at: t.toloop, rewindAt: t.toloop + 0.001, ease: glide(1.4, 0.6) });
}
