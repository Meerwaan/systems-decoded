// chute, comment, like, abo, boucle (toverdict → end). The plan, phrase by phrase: docs/063-actes.md § fin.js.
//   chute    the torn note and the stained one side by side on the counter; « Abîmé » struck on « pas », « Présumé
//            volé » in its place; the evidence seal on « preuve »; the account name lights up (D.verdict)
//   comment  the stained note in your palm (« il vaut combien ? »), « Rien »; then the veille line back from your palm
//            to the burst safe, the camera pulling back with it (« la victime »); the duel, never answered for you
//   like     the counter by day, the cashier's change sliding into your palm
//   abo      the camera rises slowly over the counter under the classified next file — the LAST thing said
//   boucle   cut to the pavement at night: the façade bursts again and the camera lands on POSE0 (D.loop)
// One thing at a time in the top slot: retitle → chip-toi → chip-victime → duel → net → next, each gone before the
// next comes; the chip-preuve sits UNDER the stained note while the retitle holds the top slot.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";

export default function fin({ D, world }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    toverdict: "toverdict", tache: "chute:taché", pas: "verdict", vole: "chute:volé", preuve: "chute:preuve", tocta: "tocta",
    combien: "comment:combien", rien: "comment:rien", remb: "comment:remboursement", victime: "comment:victime",
    commentaire: "comment:commentaire", monnaie: "comment:monnaie", verifies: "comment:vérifies", jamais: "comment:jamais",
    like: "like", abo: "abo", prochain: "abo:prochain", moteur: "abo:Moteur", aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const END = window.__EPISODE.duration;

  /* chute — the torn note left, the stained one right, on the counter at night; a slow orbit over them */
  cut(t.toverdict, SET.STATION, COUNTER, { ...STAGED, pair: 1, marked: 1 });
  shot(t.toverdict, t.tocta - t.toverdict, { ...COUNTER, az: -42, el: 38, d: 128 }, "sine.inOut");
  retitle(tl, { showAt: t.tache - 0.25, strikeAt: t.pas, swapAt: t.vole - 0.05, hideAt: t.tocta - 0.42 });
  D.punch(t.pas, 0.06);
  D.verdict(t.pas);
  st(t.preuve - 0.35, 0.5, { seal: 1 }, "sine.out");
  chip("chip-preuve", world.notes.taint.root, -60, 120, t.preuve - 0.1, t.tocta - 0.3);

  /* comment — the note in your palm; « rien »; the line back to the safe, the camera pulling back with it */
  cut(t.tocta, SET.STATION, VIEW.palm, { ...STAGED, palm: 1, marked: 1 });
  shot(t.tocta, t.remb - 0.12 - t.tocta, { ...VIEW.palm, az: -38, el: 44, d: 70 }, "sine.inOut");
  D.punch(t.rien, 0.05);
  chip("chip-toi", null, 96, 470, t.rien - 0.12, t.remb - 0.2);
  st(t.remb - 0.06, t.victime - t.remb + 0.1, { trace: 1 }, "sine.inOut");
  cut(t.remb - 0.12, SET.STATION, TRACE0, { ...STAGED, palm: 1, marked: 1 });
  shot(t.remb - 0.12, t.victime - t.remb + 0.22, TRACE, "sine.inOut");
  shot(t.victime + 0.1, t.like - 0.12 - t.victime - 0.1, { ...TRACE, az: -96, el: 30, d: 640, shift: -300 }, "sine.inOut");
  chip("chip-victime", null, 96, 470, t.victime - 0.15, t.monnaie - 0.55);
  duelCall(tl, { from: t.monnaie - 0.3, word: t.commentaire, aAt: t.verifies, bAt: t.jamais, to: t.like - 0.4, toneA: "veille", toneB: "signal" });

  /* like — the counter by day, the change passing hand to hand */
  cut(t.like - 0.12, SET.STATION, TILL, { ...STAGED, day: 1, mood: 0, palm: 1, give: 0, marked: 1 });
  shot(t.like - 0.12, t.abo - t.like, { ...TILL, az: -22, d: 205 }, "sine.inOut");
  st(t.like, t.abo - t.like - 0.1, { give: 1 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.abo - 0.42, count: 5, label: (n) => `${n} caissier${n > 1 ? "s" : ""}` });

  /* abo — the next file, classified, last: the camera rises slowly over the counter */
  // retouche 01/12: a small rise closer on the hands (az −10 el 50 d 260 put the torn pieces on the panel's right edge)
  shot(t.abo - 0.12, t.toloop - t.abo + 0.1, { ...TILL, az: -26, el: 40, d: 185 }, "sine.inOut");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.moteur - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* boucle — back to the pavement at night: the façade cracks, bursts, and the camera lands on the first frame */
  cut(t.toloop, SET.STATION, { ...POSE0, d: 380 }, { ...STAGED, burst: 0, flash: 0.25, smoke: 0.2, marked: 0 });
  st(t.toloop + 0.15, END - 0.07 - t.toloop - 0.15, { burst: FIRST.burst, flash: FIRST.flash, smoke: FIRST.smoke }, "sine.in");
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: 380 });
}

// the chute's pair, pushed left of TikTok's buttons and under the retitle
const COUNTER = { ...VIEW.counter, d: 140, side: 40 };
// the veille line from your palm back to the safe: seen from behind your hand, the line runs up to the safe's glow
// retouche 01/12: closer on your hand and higher (at d 850 the palm was tiny at y ≈ 1600)
const TRACE0 = { ...VIEW.palm, dof: 0, tx: -320, ty: 95, tz: -260, d: 520, az: -115, el: 24, fov: 40, shift: 180 }; // palm low, safe high
const TRACE = { ...VIEW.palm, dof: 0, tx: -180, ty: 75, tz: -160, d: 700, az: -105, el: 34, fov: 40, shift: -120 };
// the like by day: the cashier's hand AND your palm above the captions (VIEW.till left your palm under y 1600)
const TILL = { ...VIEW.till, d: 220, shift: 150 };
