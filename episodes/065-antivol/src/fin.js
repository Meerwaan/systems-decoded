// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier.
//   chute        at the till, a few minutes earlier: the box slides onto the pad, « Elle part » is struck; the camera
//                pushes in through the box turning to glass: the pad's field detunes the bias strip, the lamelle stays —
//                deaf (the salvo sweeps it, it does not move)
//   commentaire  back in the bag, the gate ringing: the coque turns signal on « toi »; the band still magnetised (the till
//                missed it); then the side pocket: another store's tag. Pull back to you between the red bornes, the duel
//   like         the gate quiet, green: someone else crosses, nothing rings
//   prochain     the exit from high, the doors open on the night; the next file, last
//   boucle       back under the bag walking to the bornes, onto the first frame (POSE0, FIRST: the gate already red)
// A title or a panel has finished leaving BEFORE the cut that follows it. Classic shots, and `D.path` glides where a shot would brake to a stop (retouche 04/12).
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";

export default function fin({ D }) {
  const { tl, st, shot } = D;
  const t = D.times({
    choc: "choc", toverdict: "toverdict", caisse: "caisse", pas: "verdict", champ: "champ", desaccorde: "desaccorde",
    reste: "reste", sourde: "sourde", tocta: "tocta", toi: "comment:toi", sonne: "comment:sonne", souvent: "souvent", parfois: "parfois",
    autre: "autre", commentaire: "commentaire", arretes: "arretes", continues: "continues", tolike: "tolike",
    like: "like", likeEnd: "like$", toabo: "toabo", prochain: "prochain", neige: "abo:neige", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  const TOP = [96, 470]; // a chip's fixed place in the top slot (one thing there at a time)
  const L_POCKET = { fx: VIEW.pocket.tx, fy: VIEW.pocket.ty, fz: VIEW.pocket.tz, fs: 40, mood: 0 }; // the light on the other store's tag

  /* ── CHUTE ── « Voilà le secret : à la caisse, ta lamelle ne part pas. » — the hero till, the box still solid */
  const TILL = { tx: -190, ty: 95, tz: 472, d: 150, az: -65, el: 28, fov: 32, shift: -140, side: 0, roll: 0, drift: 0.3, dof: 0 };
  D.cut(t.toverdict, SET.STORE, TILL, { ...STAGED, walk: -400, atTill: 1, slide: 0, glassBox: 0, mood: 0 });
  shot(t.toverdict, t.pas + 0.35 - t.toverdict, { tz: 400, az: -56, d: 140 }, "sine.inOut");
  st(t.caisse - 0.1, 1.0, { slide: 1 }, "sine.inOut");
  retitle(tl, { showAt: t.caisse - 0.15, strikeAt: t.pas, swapAt: t.sourde - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.06, { hold: 0.14, down: 0.4 });
  // « Un champ la désaccorde. » — push in on the pad, the box turns to glass: the tag on the pad, the field rises
  // a cut on « Un champ », from high above through the lid alone (at el 50 the box's glass side veiled the pad
  // 68.2–70.9; the dive from the till to el 70 was heurté: retouche 04/12)
  shot(t.pas + 0.35, t.champ - 0.12 - (t.pas + 0.35), { tz: 392, az: -52, d: 128 }, "sine.in");
  D.cut(t.champ - 0.12, SET.STORE, { ...VIEW.tillTag, el: 70, d: 62, dof: 0, drift: 0.3 }, { ...STAGED, walk: -400, atTill: 1, slide: 1, glassBox: 1, mood: 0 });
  shot(t.champ - 0.12, t.champ + 0.5 - (t.champ - 0.12), { ...VIEW.tillTag, el: 70, dof: 0 }, "sine.out");
  st(t.pas + 0.2, 0.3, { glassBox: 1 }, "sine.inOut");
  st(t.champ - 0.1, 0.5, { zap: 1 }, "sine.out");
  st(t.desaccorde - 0.2, 0.6, { bias: 0, litBias: 1 }, "sine.inOut");
  // « Elle reste là… mais sourde. » — the field goes, the lamelle stays; the salvo sweeps it, it does not move
  shot(t.champ + 0.5, t.tocta - (t.champ + 0.5), { az: -26, el: 72, d: 42 }, "sine.inOut");
  st(t.reste - 0.2, 0.5, { zap: 0, litBias: 0, core: 0.5 }, "sine.inOut");
  st(t.sourde - 0.1, 0.7, { sweep: 1 }, "sine.inOut");
  D.punch(t.sourde, 0.05);

  /* ── COMMENTAIRE ── « Alors pourquoi toi ? » — in your bag again, the gate ringing; the accused coque turns signal */
  // (the bag close-ups keep `alarm` 0: the passage lamp washes the kraft pink; the gate is red again in the wide)
  const BAG = { alarm: 0, walk: -8, peek: 1, glassBox: 1, vib: 0.3, mood: 1 };
  D.cut(t.tocta, SET.STORE, { ...VIEW.tagBag, d: 30, az: 222 }, { ...STAGED, ...BAG });
  st(t.toi - 0.1, 0.3, { blame: 1 }, "power2.out");
  // « Le plus souvent, la caisse ne l'a pas rendue sourde. » — closer on the tag: its band still magnetised, lit
  shot(t.tocta, t.souvent + 0.6 - t.tocta, { ...VIEW.tagBag, d: 17, az: 230 }, "sine.inOut", 30);
  shot(t.souvent + 0.6, t.parfois - 0.15 - (t.souvent + 0.6), { az: 238, el: -25, d: 15 }, "sine.inOut");
  st(t.souvent - 0.2, 0.4, { litBias: 1 }, "sine.out");
  D.chip("chip-ratee", null, TOP[0], TOP[1], t.souvent - 0.05, t.parfois - 0.3);
  // « Parfois, l'étiquette vient d'un autre magasin. » — the side pocket: another tag rises there
  // close, and lit where it rises (at d 22 it read tiny and grey on the kraft at 77.5: retouche 04/12)
  D.cut(t.parfois - 0.15, SET.STORE, { ...VIEW.pocket, az: -115, el: 8, d: 19 }, { ...STAGED, ...BAG, blame: 1, stray: 0, ...L_POCKET });
  st(t.parfois, 0.5, { stray: 1 }, "sine.out");
  shot(t.parfois - 0.15, t.commentaire - 0.4 - (t.parfois - 0.15), { az: -106, el: 12, d: 14.5 }, "sine.inOut");
  D.chip("chip-autre", null, TOP[0], TOP[1], t.autre - 0.1, t.commentaire - 0.5);
  // « En commentaire : le portique sonne… tu t'arrêtes, ou tu continues ? » — pull back to you between the red bornes
  const WIDE = { tx: 4, ty: 78, tz: -8, d: 560, az: -160, el: -4, fov: 34, shift: -210, side: 0, roll: 0, drift: 0.3, dof: 0 };
  // a cut, not a pull-back (from the pocket to the wide in 2.4 s the camera turned at 177 °/s: retouche 04/12), then
  // a slow glide that never stops until the like
  D.cut(t.commentaire - 0.4, SET.STORE, { ...WIDE, az: -150, d: 610 }, { ...STAGED, ...BAG, blame: 1, stray: 1 });
  D.path([[t.commentaire - 0.4, { ...WIDE, az: -150, d: 610 }], [t.commentaire + 1.8, WIDE], [t.tolike, { az: -176, d: 505 }]], { from: "go", to: "go" });
  st(t.sonne - 0.1, 0.2, { alarm: 1, blame: 0 }, "power2.out");
  duelCall(tl, { from: t.commentaire - 0.4, aAt: t.arretes, bAt: t.continues, to: t.tolike - 0.3, toneA: "signal", toneB: "veille" });

  /* ── LIKE ── « Like : pour ton ami qui a déjà rougi entre deux bornes. » — the gate quiet, someone else crosses */
  const LOW = { tx: 0, ty: 70, tz: 0, d: 600, az: -34, el: 8, fov: 34, shift: -255, side: 0, roll: 0, drift: 0.3, dof: 0 };
  D.cut(t.tolike, SET.STORE, LOW, { ...STAGED, walk: -1200, alarm: 0, passer: 0.04, mood: 0 });
  st(t.tolike, t.toabo - t.tolike, { passer: 0.6 }, "none");
  D.path([[t.tolike, LOW], [t.toabo, { az: -54, d: 545 }]], { from: "go", to: "go" }); // never still (82, 85 were)
  likeCall(tl, { from: t.like, to: t.toabo - 0.3, count: 5, label: (n) => `${n} personnes` });

  /* ── PROCHAIN DOSSIER ── the reverse angle, from the night outside: the doors slide open; the panel, last */
  const HIGH = { tx: 0, ty: 80, tz: 0, d: 860, az: 200, el: 20, fov: 30, shift: -230, side: 0, roll: 0, drift: 0.3, dof: 0 };
  D.cut(t.toabo, SET.STORE, HIGH, { ...STAGED, walk: -400, alarm: 0, mood: 0 });
  D.path([[t.toabo, HIGH], [t.toloop, { az: 168, el: 23, d: 760 }]], { from: "go", to: "go" }); // never still (86, 91, 92 were)
  st(t.neige - 0.4, 1.6, { door: 1 }, "sine.inOut");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.2, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE ── « Et en sortant du magasin… » — under the bag walking to the bornes, onto the first frame.
   * Act 1 walks the bag at (FIRST.walk + 8) / choc cm/s from frame 0: the loop walks it at about that pace, linearly,
   * so the seam does not stop it (D.loop would glide `walk` to a halt: its own glide is pushed to the last frame). */
  const pace = (FIRST.walk + 8) / t.choc;
  const back = pace * (D.tEnd - 1 / 30 - 0.001 - t.toloop);
  // the camera rides with the bag (its aim `back` further in), then settles onto POSE0 as the bag walks into place
  D.cut(t.toloop, SET.STORE, { ...POSE0, tz: POSE0.tz + back, d: POSE0.d * 1.15 }, { ...FIRST, walk: FIRST.walk + back });
  // both land on the LAST frame (tEnd − 1/30), not after it: the last frame is the first (walk 110, POSE0) — landing at
  // tEnd left the bag 2 cm short and the camera still settling on the last frame (retouche 04/12)
  const last = D.tEnd - 1 / 30 - 0.001;
  st(t.toloop, last - t.toloop, { walk: FIRST.walk }, "none");
  shot(t.toloop, last - t.toloop, POSE0, "sine.inOut");
  D.loop({ at: t.toloop, rewindAt: D.tEnd - 0.001 });
}
