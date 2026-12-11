// DOSSIER B01 — the chute, what the film still owes, the calls to action, the next file LAST, the loop (toverdict → end).
//   chute        the bay wide, the engine running, the booster still on the wing and its leads live: « La boîte ne
//                recharge pas ta batterie » — the gauge does not move (struck title: « Recharge » → « Prend le relais »);
//                on « alternateur » the leads go dark and the alternator's green trickle runs into the battery: the relay
//   comment      the question of the hook, paid, on the hook's own battery (POSE0's family, closer): « quelques
//                watt-heures » takes a thin slice off its gauge; « ne peut plus pousser » — its narrow frosted neck jams red
//                · the boot opens on « coffre », empty, the booster's place in dots; the duel, never answered by the film
//   like         the street at dawn, the parked cars frosted (« celui dont la voiture dort dehors »)
//   abo          the 071 kitchen: the kettle boils on « bout », its switch pops right after. Framed LOW (the dark underside
//                of the wall cupboards behind the header, not the light metro tiles), under the #next panel
//   boucle       back to the first frame: FIRST everywhere, POSE0 a little further, the frost growing again
// A title or a panel has finished leaving BEFORE the cut that follows it. Every instant is a cue of the script.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED, FIRST, POSE0, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };

/* chute — the retitle and its shade hold y 436 → 840: the bay sits under them */
// retouche 09/12: the drifts run at an even pace (ease none) and wide enough to stay over 4 °/s (npm run camera)
// retouche vendeur 10/12: the booster in the FOREGROUND on its wing, its leads live, the running engine behind it (« elle
// prend le relais »); the lens orbits it at an even pace (az −24 → +8), under the retitle
const WIDE = { ...VIEW.wide, tx: -18, ty: 90, tz: 80, d: 112, az: -24, el: 18, fov: 30, shift: -40, side: 80 }; // side: clear of TikTok's buttons
const WIDE_END = { ...WIDE, d: 102, az: 8, el: 21 };
/* comment — the hook's battery, closer than POSE0 (the gauge, the + post, the neck) */
const BATT = { ...POSE0, ...CLOSE, tx: -30, ty: 72, tz: 44, d: 82, az: -32, el: 28, fov: 34, shift: -30 };
const BATT_END = { ...BATT, ty: 74, d: 72, az: -60, el: 26 }; // retouche vendeur 10/12: a wider orbit (73–79 s turned at 4–5 °/s)
/* the boot, from behind (the sun behind the lens): #duel holds y 436 → ≈ 700 */
// retouche 09/12: higher and closer — the lens looks down onto the boot's floor: the empty place in dots reads (≈ 120 px)
// retouche vendeur 10/12: the boot LIT (two lamps, voiture.js), its place in veille dots and the booster's ghost pulsing in
// it — never set down; a wider orbit (az 96 → 124)
const BOOT = { ...VIEW.boot, tx: 312, ty: 70, tz: 25, d: 440, az: 96, el: 34, shift: -150 };
const BOOT_END = { ...BOOT, ty: 62, d: 395, az: 124, el: 40 };
/* the like — #net holds y 436 → ≈ 764 */
// retouche vendeur 10/12: « je veux le même » — the booster in the foreground on the frosted wing, sharp, its LED alive,
// the frosted street at dawn behind it (the bonnet shut: the houses, the road's sheen toward the low sun); a travelling
// along the wing (az −6 → −28: never into the sun's burn on its top, az −36…−40)
const STREET = { ...VIEW.street, tx: -16, ty: 93, tz: 84, d: 98, az: -6, el: 12, fov: 30, shift: -80, side: 80, dof: 3 }; // side: clear of TikTok's buttons
const STREET_END = { ...STREET, tx: -19, d: 86, az: -28, el: 10 };
/* the next file — #next holds y 442 → ≈ 860: the kettle under it, seen low */
const KETTLE = { ...VIEW.kettle, d: 250, el: -3, shift: -95, az: VIEW.kettle.az + 10 };
const KETTLE_END = { ...KETTLE, d: 220, az: VIEW.kettle.az - 14 }; // retouche vendeur 10/12: a wider orbit (it turned at 4–5 °/s)

/** Everything the car set needs on a cut, whatever an act left: the engine at rest, nothing named. */
const CALM = { ...STAGED, key: 0, crank: 0, pinion: 0, idle: 0, explode: 0, lift: 0, doubt: 0, you: 0, dead: 1, dash: 1, warn: 0, frost: FIRST.frost };

export default function fin({ D }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", relais: "relais", alternateur: "alternateur", chuteEnd: "chute$",
    tocta: "tocta", watt: "watt", peut: "comment:peut", pousser: "pousser", commentaire: "commentaire", coffre: "coffre",
    redemarrer: "redemarrer", rien: "rien",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "prochain", bout: "abo:bout", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });

  /* ── CHUTE: « La boîte ne recharge pas ta batterie. Quelques secondes, elle prend le relais. Ton alternateur fera le
     reste. » — the engine runs, the booster's leads still live; the gauge holds; on « alternateur » the relay ── */
  cut(t.toverdict, SET.CAR, WIDE, {
    ...CALM, idle: 1, crank: 40, cable: 1, clamp: 1, black: 1, live: 1, led: 1, charge: 0.55, volts: 0, clock: 9, mood: 0,
    fx: -20, fy: 88, fz: 66, fs: 90,
  });
  shot(t.toverdict, t.tocta - t.toverdict, WIDE_END, "none", WIDE.d);
  st(t.toverdict, t.tocta - t.toverdict, { crank: 40 + 5 * (t.tocta - t.toverdict), clock: 9 + (t.tocta - t.toverdict) }, "none");
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.relais - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.06);
  st(t.alternateur - 0.1, 0.5, { live: 0, led: 0 }, "power2.out");
  st(t.alternateur, 1.2, { charging: 1 }, "sine.out");
  // retouche vendeur 10/12: fixed under the retitle, left, over the alternator's green trickle (anchored on ALT it rose
  // into the retitle in the booster's foreground frame)
  chip("chip-alternateur", null, 70, 880, t.alternateur, t.tocta - 0.15);

  /* ── COMMENT: « Il lui manquait quoi ? Un démarrage coûte quelques watt-heures : ta batterie n'est pas vide. Elle ne
     peut plus pousser. » — the hook's battery, its gauge, its neck ── */
  cut(t.tocta, SET.CAR, BATT, {
    ...CALM, cable: FIRST.cable, clamp: FIRST.clamp, black: FIRST.black, live: 0, led: 0, charge: 0.55, volts: FIRST.volts,
    warn: 1, mood: 0, fx: FIRST.fx, fy: FIRST.fy, fz: FIRST.fz, fs: FIRST.fs,
  });
  shot(t.tocta, t.commentaire - 0.4 - t.tocta, BATT_END, "none", BATT.d);
  st(t.watt - 0.1, 0.6, { charge: 0.5 }, "power2.inOut");
  st(t.peut - 0.1, 0.4, { neck: 1 }, "power2.out");
  st(t.pousser - 0.1, 0.4, { rush: 0.6 }, "power2.out");

  /* « En commentaire : dans ton coffre, ce soir, de quoi redémarrer… ou rien ? » — the boot opens, empty */
  cut(t.commentaire - 0.4, SET.CAR, BOOT, {
    ...CALM, cable: FIRST.cable, clamp: FIRST.clamp, black: FIRST.black, charge: 0.5, volts: FIRST.volts, mood: 0,
    boot: 0, slot: 0, fx: 318, fy: 66, fz: 34, fs: 60,
  });
  shot(t.commentaire - 0.4, t.like - 0.1 - (t.commentaire - 0.4), BOOT_END, "none", BOOT.d);
  // retouche: the hatch rises through « En commentaire : dans ton » and is open ON « coffre » (it crossed the lens at 81,0)
  st(t.commentaire - 0.2, Math.max(0.6, t.coffre - 0.1 - (t.commentaire - 0.2)), { boot: 1 }, "power2.inOut");
  st(t.coffre, 0.5, { slot: 1 }, "sine.out");
  duelCall(tl, { from: t.commentaire - 0.3, aAt: t.redemarrer, bAt: t.rien, to: t.like - 0.38, toneA: "veille", toneB: "signal" });
  D.punch(t.rien, 0.05, { hold: 0.15, down: 0.4 });

  /* ── LIKE: « Like : pour celui dont la voiture dort dehors, cet hiver. » — the street at dawn ── */
  cut(t.like - 0.1, SET.CAR, STREET, {
    ...CALM, bonnet: 0, cable: 0, clamp: 0, black: 0, live: 1, led: 0, charge: 0.5, volts: FIRST.volts, street: 1, mood: 0,
    fx: -18, fy: 92, fz: 84, fs: 40,
  });
  shot(t.like - 0.1, t.abo - t.like, STREET_END, "none", STREET.d);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => (n === 1 ? "1 voisin" : `${n} voisins`) });

  /* ── ABO: « Abonne-toi : prochain dossier, ta bouilloire. Elle s'éteint quand l'eau bout… sans aucun thermomètre. » ── */
  cut(t.abo - 0.1, SET.NEXT, KETTLE, { ...BENCHED });
  shot(t.abo - 0.1, t.toloop - (t.abo - 0.1), KETTLE_END, "none", KETTLE.d);
  st(t.abo + 0.2, t.bout - 0.1 - (t.abo + 0.2), { kboil: 1 }, "sine.in");
  st(t.bout + 0.12, 0.12, { ksnap: 1 }, "power3.out");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « Et un matin de gel… » — the first frame, the frost growing back ── */
  const AWAY = POSE0.d * 1.15;
  cut(t.toloop, SET.CAR, { ...POSE0, d: AWAY }, { ...STAGED, ...FIRST, frost: FIRST.frost * 0.85 });
  st(t.toloop, t.rewind - t.toloop, { frost: FIRST.frost }, "sine.inOut");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: AWAY });
}
