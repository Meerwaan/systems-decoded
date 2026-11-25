// La chute, ce qui est dû et le commentaire, le like, le prochain dossier, la boucle — docs/054-actes.md § fin.js
// (toverdict 61,61 → 90,8). The last frame IS the first (POSE0, FIRST).
//   chute     « Voilà son secret » — the pile, and time runs back: the tower rises out of it, the header's counter counts
//             down; « Quelques secondes » is struck on « pas » and becomes « Des mois » (the header turns the months
//             back); the camera dives to the low front: « on vide la tour » (gut), « on affaiblit ses murs » (weaken).
//             ONE move, no cut: the title lives across it
//   comment   « Et ce qui l'empêche de basculer ? » the ghost tips toward the right neighbour… and rises back into the
//             tower as « Le plan de tir » lights (the ten levels, their rings, the charges, the impulse up the riser);
//             « niveau par niveau » they fire bottom → top (the header counts), « à quelques millièmes de seconde » the
//             base folds straight down. Then the duel behind the barrier: « tu regardes… ou tu pars ? » — the film never
//             answers: neither side lit veille
//   like      the pile in its footprint, both neighbours intact, the dust settling
//   abo       a cut back to the pile and both neighbours whole, one slow orbit; the next file, classified, last
//   boucle    the cut to the tower's foot (POSE0's place), the state slides back to FIRST from « regarde »
// Every chip has left before the cut that follows it; a chip another act also shows keeps that act's placement.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";

const P = { fov: 36, side: 0, roll: 0, drift: 0.2, dof: 0 };
/* chute: close on the pile (its foot above the captions), then back as the tower rises out of it, until it stands whole
   (its top under the title's shade) */
const PILEC = { ...P, tx: 200, ty: 1600, tz: 800, d: 15000, az: -27, el: 6, fov: 36, shift: 135 };
const CHUTE0 = { tx: 300, ty: 4300, tz: 0, d: 34000, az: -22, el: 5, shift: 250 };
const CHUTE1 = { tx: 0, ty: 4000, d: 30500, az: -15, el: 6, shift: 240 };
/* the low front, levels 0 → 9: the flats behind the windows (gut), the wall panels of levels 0–3 (weaken) */
// (retouche 21/11: d 7000 → 4600, a bay ≈ 245 px — at 7000 gut 0 → 1 hardly read at 270 px; GUT2 pulls back for weaken)
const GUT = { tx: -300, ty: 1500, tz: 800, d: 4600, az: -30, el: 4, fov: 40, shift: 300 };
const GUT2 = { tx: -500, ty: 1350, d: 6300, az: -41, el: 6 };
/* the tower whole, top below the header (the top mined level must be seen), the right neighbour in the frame */
const GHOSTP = { ...P, tx: 2200, ty: 4200, tz: 0, d: 38000, az: -18, el: 6, fov: 44, shift: 150 };
const XR1 = { tx: 1300, d: 37000, az: -23 };
const XR2 = { tx: 800, ty: 4400, d: 35500, az: -28, el: 5 };
const XR3 = { tx: 600, ty: 4300, d: 34000, az: -33, el: 6 };
/* the duel: behind you at the barrier (act 1's place, no drift), the camera low (1,5 m) and 6 m behind you, 1,2 m to
   your right, a wide lens: the WHOLE tower stands under the duel panel (y ≈ 725 → 1240), between its two neighbours,
   you bottom-left (head ≈ 385/1186, « Toi » ≈ 345/1058). The camera pushes 1,7 m toward the tower: you grow and slide
   down-left (head → 300/1252), away from TikTok's buttons; the tower does not move (retouche 21/11) */
const DUEL0 = { ...VIEW.barrier, tx: 0, ty: 4000, tz: 0, d: 21216, az: 1.02, el: -10.46, fov: 80, side: -57, shift: -61 };
const DUEL1 = { ...DUEL0, d: 21046 };
/* like: the pile, closer; abo: a cut back along the same side, high, the pile and BOTH neighbours whole under the
   #next panel (bbox x ≈ 70 → 880, y ≈ 840 → 1230), then one slow orbit of 10° (retouche 21/11) */
const PILE0 = { ...P, tx: 0, ty: 600, tz: 1200, d: 12500, az: -22, el: 9, fov: 40, shift: 60 };
const PILE1 = { d: 15000, az: -8, el: 11 };
const NEXT0 = { ...P, tx: 100, ty: 900, tz: -300, d: 49000, az: -32, el: 28, fov: 40, side: 50, shift: -95 };
const NEXT1 = { az: -22 };
/* the loop: the tower's foot, a little further and to the left of POSE0, gliding into it */
const LOOP0 = { ...POSE0, d: POSE0.d * 1.12, az: POSE0.az - 8, el: POSE0.el + 3 };
const LOOP1 = { ...POSE0, d: POSE0.d * 1.05, az: POSE0.az - 4, el: POSE0.el + 1.4 };

export default function fin({ D, world }) {
  const { tl, st, shot, cut, path, chip, punch } = D;
  const tw = world.tour.A;
  const si = world.site.A;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", mois: "mois", vide: "chute:vide", affaiblit: "chute:affaiblit",
    murs: "chute$", tocta: "tocta", basculer: "comment:basculer", plan: "comment:plan", appuis: "comment:appuis",
    quelques: "comment:quelques", milliemes: "comment:millièmes", commentaire: "comment:commentaire", tu: "comment:tu",
    duelA: "duelA", duelB: "duelB", like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain",
    dentiste: "abo:dentiste", jusqua: "abo:jusqu'à", aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const toDuel = t.commentaire - 0.28; // « En commentaire » 75,49: the cut a few frames before
  const toLike = t.like - 0.19; // « Like » 79,85

  /* ── chute: « Voilà son secret : la démolition ne dure pas quelques secondes. Elle dure des mois… » ── */
  const kept = { gut: 1, weaken: 1 }; // the tower as the months left it, until the loop
  cut(t.toverdict, SET.SITE, PILEC, { ...STAGED, fall: 1, fire: 1, dust: 0, safe: 1, mood: 0 });
  path([
    [t.toverdict, PILEC],
    [t.toverdict + 1.75, CHUTE0],
    [t.mois - 0.9, CHUTE1],
    [t.vide - 0.2, GUT],
    [t.tocta - 0.03, GUT2],
  ]);
  // time runs back: the counter goes 10 → 0 while the pile still hides the flashes, then the tower stands again
  st(t.toverdict + 0.39, 0.7, { fire: 0 }, "sine.inOut");
  st(t.toverdict + 0.39, 1.3, { fall: 0 }, "sine.inOut");
  st(t.toverdict + 0.5, 0.9, { safe: 0 }, "sine.inOut");
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.mois - 0.05, hideAt: t.vide - 0.22 });
  D.verdict(t.pas);
  punch(t.pas, 0.06);
  // « on vide la tour »: the window frames and the flats go, the bare grid stays
  st(t.vide - 0.16, 0.8, { gut: 1 }, "sine.inOut");
  chip("chip-videe", null, 96, 470, t.vide + 0.02, t.affaiblit - 0.24);
  // « on affaiblit ses murs »: the wall panels of the low levels are cut and come out of the front
  st(t.affaiblit - 0.16, t.murs + 0.5 - (t.affaiblit - 0.16), { weaken: 1 }, "sine.inOut");
  chip("chip-murs", null, 96, 470, t.affaiblit - 0.08, t.tocta - 0.27);

  /* ── comment: « Et ce qui l'empêche de basculer ? Le plan de tir. Des appuis retirés niveau par niveau… » ── */
  cut(t.tocta, SET.SITE, GHOSTP, { ...STAGED, ...kept, mood: 0 });
  path([
    [t.tocta, GHOSTP],
    [t.plan - 0.16, XR1],
    [t.quelques - 0.6, XR2],
    [toDuel - 0.02, XR3],
  ]);
  st(t.tocta + 0.22, t.basculer + 0.32 - (t.tocta + 0.22), { ghost: 0.6 }, "sine.inOut");
  chip("chip-bascule", tw.ghost, -260, 96, t.basculer - 0.28, t.plan - 0.4); // (act 1's placement)
  st(t.plan - 0.4, 0.7, { ghost: 0 }, "sine.inOut"); // it rises back into the tower as the plan lights
  st(t.plan - 0.16, 0.6, { mined: 1 }, "sine.out");
  st(t.plan - 0.1, 0.9, { delays: 1, charges: 1 }, "sine.inOut");
  st(t.plan - 0.16, 1.0, { climb: 1 }, "sine.inOut");
  chip("chip-plan", null, 96, 470, t.plan - 0.06, t.quelques - 0.3);
  // « niveau par niveau »: one level every ≈ 0,29 s, slowed down (the header's counter climbs)
  st(t.appuis - 0.1, t.milliemes + 0.4 - (t.appuis - 0.1), { fire: 1 }, "none");
  st(t.appuis - 0.1, 3.0, { dust: 0.12 }, "none");
  // « à quelques millièmes de seconde d'écart »: and it folds on itself, straight down
  st(t.milliemes + 0.47, toDuel - 0.05 - (t.milliemes + 0.47), { fall: 0.25 }, "sine.in");
  chip("chip-ms", null, 96, 470, t.quelques - 0.14, toDuel - 0.25);

  /* ── « En commentaire : le jour du tir, tu regardes… ou tu pars ? » ── */
  cut(toDuel, SET.SITE, DUEL0, { ...STAGED, ...kept, perimeter: 1, mood: 0 });
  shot(toDuel, toLike - toDuel, DUEL1, "none"); // a steady push, the plan lives to the cut
  duelCall(tl, { from: t.commentaire - 0.1, word: t.commentaire, aAt: t.duelA, bAt: t.duelB, to: toLike - 0.34, toneA: null, toneB: null });
  punch(t.duelB, 0.06);
  chip("chip-toi", si.you, -40, -128, t.tu - 0.06, toLike - 0.46); // (act 1's placement)

  /* ── like, then the next file: the pile, both neighbours intact, one slow orbit ── */
  cut(toLike, SET.SITE, PILE0, { ...STAGED, ...kept, perimeter: 1, fall: 1, fire: 1, dust: 0.93, safe: 1, mood: 0 });
  path([
    [toLike, PILE0],
    [t.abo - 0.13, PILE1],
  ]);
  // « Abonne-toi » 82,44: the cut back a few frames before (nothing reset: the dust keeps settling), then the orbit
  cut(t.abo - 0.1, null, NEXT0);
  path([
    [t.abo - 0.1, NEXT0],
    [t.toloop - 0.02, NEXT1],
  ]);
  st(toLike, t.toloop - toLike, { dust: 1 }, "sine.out"); // the dust settles (past 0.9: thin, low, away from the pile)
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} potes` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.jusqua - 0.04, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── boucle: « En attendant, regarde bien… » → « Devant toi, la tour plie. » ── */
  cut(t.toloop, SET.SITE, LOOP0, { ...STAGED, run: FIRST.run, climb: FIRST.climb, mood: FIRST.mood });
  shot(t.toloop, t.rewind - t.toloop, LOOP1, "sine.out");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: LOOP1.d }); // fall, fire, dust glide back to FIRST from « regarde »
}
