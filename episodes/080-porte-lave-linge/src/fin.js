// La chute, ce que le film doit encore, le like, le prochain dossier, la boucle (`toverdict` → end; docs/080-actes.md › fin.js).
//   chute        the cold lock, open, before the drum at rest: two things that do not know each other. Title struck, corrected
//   débranchée   the plug leaves the wall, the machine dies — then, in the dark machine, the blade alone still glows
//   commentaire  the room again, your child on the handle: the question, in two answers. The film never answers it
//   like         one move with the comment: he lets go, steps back, the door swings open; the camera goes round behind him
//   prochain     the turret and the car, no flash, nothing lights up; the panel alone says « s'abonner »
//   boucle       we come INTO the laundry room: the camera moves in and lands on POSE0 at the speed acte1 leaves it with
// The camera never stops: one D.path per shot, launched at both ends.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, SECTION, LOCK, L, FIRST, POSE0 } from "./world.js";
import { glide } from "@kit/direct.js";

export default function fin({ D }) {
  const { tl, st, cut, path, chip, punch } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", refroidit: "chute:refroidit", laisser: "chute:laisser", chuteEnd: "chute$",
    tocta: "tocta", debranche: "comment:débranchée", ce: "comment:ce", chaud: "comment:chaud",
    commentaire: "comment:commentaire", qa: "comment:suite", qb: "comment:attendre", qEnd: "comment$", like: "like", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", flash: "abo:aucun", photo: "abo:photo", aboEnd: "abo$", toloop: "toloop",
  });
  const REST = { motor: 0, spin: 0 }; // the drum has stopped, for the rest of the film
  const HELD = { power: 0, heat: 1, bend: 1, slide: 0, door: 0 }; // no current, still hot: it holds
  const COLD = { power: 0, heat: 0, bend: 0, slide: 1 };

  /* CHUTE — the blade straight, cold; the drum still, behind. Nothing links them */
  const toPlug = t.tocta;
  // (22/12: in full light, in the machine. « ne surveille pas ton tambour »: the two of them side by side in the steel;
  //  « il refroidit »: the lock alone, close, its blade straight, the still laundry behind)
  const toCold = t.refroidit - 0.2;
  const OPEN = { ...SECTION, ...REST, ...COLD, door: 0, lamp: 1, place: 0.95 };
  cut(t.toverdict, SET.SCENE, VIEW.lock, OPEN);
  path([
    [t.toverdict, { ...VIEW.lock, tx: 12, ty: 46, tz: 30, d: 88, az: 4, el: 4, shift: -60 }],
    [toCold, { ...VIEW.lock, tx: 14, ty: 46, tz: 30, d: 72, az: 17, el: 7, shift: -70 }],
  ]);
  // …and it does what the sentence says: hot and bent, the glow goes down, the blade straightens; once « s'arrêter » is said, clac: the slide lets go
  cut(toCold, SET.SCENE, VIEW.climax, { ...OPEN, heat: 0.95, bend: 1, slide: 0 });
  st(t.refroidit, t.laisser - t.refroidit + 0.2, { heat: 0 }, "sine.inOut");
  st(t.refroidit + 0.5, t.laisser - t.refroidit - 0.3, { bend: 0 }, "sine.inOut");
  st(t.chuteEnd + 0.04, 0.08, { slide: 1 }, "power3.in");
  path([
    [toCold, { ...VIEW.climax, ...L(LOCK.home, -1.2, -0.1, 1), d: 41, az: 38, el: 5, shift: -35, dof: 6 }],
    [t.laisser, { ...L(LOCK.home, -0.6, -0.1, 1), d: 34, az: 47, el: 8 }],
    [toPlug, { ...L(LOCK.home, -0.4, -0.1, 1), d: 31, az: 53, el: 10 }],
  ]);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.refroidit - 0.05, hideAt: toPlug - 0.34 });
  D.verdict(t.pas);

  /* CE QUI EST DÛ — « Et débranchée ? »: the plug comes out, the light of the machine dies with it */
  const toHot = t.ce - 0.08;
  cut(toPlug, SET.SCENE, VIEW.plug, { ...STAGED, ...REST, ...HELD, kid: 0 });
  path([[toPlug, { ...VIEW.plug, d: 92, az: 42 }], [toHot, { d: 74, az: 28, el: 13 }]]);
  st(t.debranche, 0.22, { plug: 0 }, "power2.out");
  st(t.debranche + 0.1, 0.1, { lamp: 0 }, "none");

  /* « Ce verrou tient : il est encore chaud. » — in the dead machine, one thing glows */
  const toComment = t.commentaire - 0.26;
  cut(toHot, SET.SCENE, { ...VIEW.climax, d: 46, az: 51, el: 6, shift: 70 }, { ...SECTION, ...REST, ...HELD, plug: 0, lamp: 0.1 });
  path([[toHot, { ...VIEW.climax, d: 46, az: 51, el: 6, shift: 70 }], [toComment, { d: 36, az: 40, el: 10 }]]);
  punch(t.chaud, 0.05, { hold: 0.1, down: 0.3 });
  chip("chip-stop", null, 96, 470, t.chaud - 0.1, toComment - 0.13);

  /* COMMENTAIRE, then LIKE — one move: from beside your child to behind him, as the door opens before him */
  const toRoad = t.abo - 0.14;
  cut(toComment, SET.SCENE, VIEW.whole, { ...STAGED, ...REST, ...HELD, grip: 1, pull: 0.2 });
  path([
    [toComment, { ...VIEW.open, d: 242, az: -31, el: 3, shift: -330 }], // the wall stands at x −110: further round, the camera is behind it
    [t.qa, { d: 252, az: -26, el: 4 }],
    [t.like - 0.1, { d: 268, az: -18, el: 6, shift: -375 }],
    [toRoad, { d: 262, az: -4, el: 9, shift: -395 }],
  ]);
  duelCall(tl, { from: t.commentaire - 0.2, aAt: t.qa, bAt: t.qb, to: t.qEnd, toneA: "veille", toneB: "signal" });
  const letGo = t.qEnd;
  st(letGo, 1.0, { grip: 0, pull: 0 }, "sine.inOut");
  st(letGo, 0.3, { bend: 0, heat: 0 }, "none");
  st(letGo + 0.3, 0.08, { slide: 1 }, "power3.in");
  st(letGo + 0.55, toRoad - letGo - 0.55, { door: 78 }, "sine.out");
  likeCall(tl, { from: t.like + 0.04, to: toRoad - 0.27, count: 5, every: 0.2, label: (n) => `${n} personne${n > 1 ? "s" : ""}` });

  /* PROCHAIN DOSSIER — the last thing the film says. No flash, nothing lights up on the turret */
  cut(toRoad, SET.ROUTE, { ...VIEW.route, d: 1330, az: 187, el: -1.5 }, { car: 52, fx: -150, fy: 150, fz: 0, fs: 500, mood: 0 });
  st(toRoad, t.toloop - toRoad, { car: 0 }, "none"); // whole in the frame, ≈ 10 m from the mast, on « photo »
  path([
    [toRoad, { ...VIEW.route, d: 1330, az: 187, el: -1.5 }],
    [t.flash, { d: 1090, az: 179, el: 0 }],
    [t.toloop, { d: 940, az: 172, el: 1 }],
  ]);
  nextFile(tl, { showAt: t.prochain - 0.05, factAt: t.flash - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.1 });

  /* LA BOUCLE — « Et quand tu rentres… »: you walk in; the move is the one the first frame is already in */
  cut(t.toloop, SET.SCENE, { ...POSE0, d: 292, az: -11, el: -3 }, { ...FIRST });
  D.loop({ at: t.toloop, rewindAt: t.toloop + 0.001, ease: glide(1.4, 0.6) });
}
