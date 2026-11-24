// DOSSIER 049 — the chute, what the film still owes, the calls to action, the loop (toverdict → the end).
//   chute        the hook's own frame, closer: the phone in its holder, its screen. On « pas » the map is struck, on
//                « carte » it goes: only the road, the dot ON the road and the hour in millionths remain (« Il vient
//                d'une horloge »). « Où tu es… c'est une question d'heure » — the hour runs, the camera backs away.
//   commentaire  « Et ces horloges trop lentes ? » the bench, the two clocks side by side (core + twin); on « vite »
//                the satellite's clock overtakes the ground's; « 38 millionièmes » · a cut to the road: « Onze
//                kilomètres de lumière », a stroke of light unrolling into the night · « …toi… le point bleu » the
//                screen and its dot · « …ou les panneaux ? » the sign in the beams. The duel: the film never answers.
//   like         « …celui qui croit que son téléphone parle aux satellites » — under the phone, THE satellite above
//                it, its rings coming DOWN; one marked ring travels satellite → car. Nothing ever goes up (there is
//                no struck arrow in the sets: the one-way rings are the demonstration).
//   prochain     the bench, the phone whole on its light, a slow orbit under the next file. Nothing of the subject
//                is said after it.
//   boucle       « Et pendant qu'elle chauffe… » a cut back into the car, a little wider than the first frame, and
//                the camera settles on POSE0: every number is FIRST's from the cut (D.first), the last frame is the first.
// A title or a panel has finished leaving BEFORE the cut that follows it.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, POSE0 } from "./world.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));

/* chute — the hook's frame, closer (docs/journal/049-model.md « chute ») */
// (the whole phone under the title: its hour at y ≈ 800, the dot on the road at ≈ 1100)
// (retouche: d 56, el 2, shift -110 — the screen's road, its T and the dot read before the strike)
const CHUTE = { ...P, tx: 6, ty: 104, tz: -66, d: 56, az: 23, el: 2, fov: 34, shift: -110 };
const CHUTE_IN = { d: 53, az: 20 };
const CHUTE_OUT = { d: 60, az: 26, el: 4 };
/* the two clocks on the bench (docs/journal/049-satellite.md « clocks ») */
const CLOCKS = { ...P, tx: 7, ty: 81, tz: -7, d: 125, az: -32, el: 8, fov: 30, shift: 60, side: 100 };
const CLOCKS_END = { az: -26, d: 118, side: 115 }; // (retouche: the ground clock clear of the buttons, x < 905)
/* the road at the junction (eta 0): behind the car, low, the night ahead */
// (retouche: further back and higher — the car at y ≈ 1150 for the scale, the stroke rising from just ahead of it)
// (retouche 2, 15/11: el 14 → 6, shift 250 → 80 — the stroke, now under the camera, runs from the car to the horizon
// across the subject's zone, y ≈ 600 → 900, instead of a thread climbing into the header)
const STREAK = { ...P, tx: 0, ty: 250, tz: -800, d: 3000, az: -4, el: 6, fov: 40, shift: 80 };
/* the screen and its dot, then the sign in the beams */
const SCREEN = { ...CHUTE, d: 58, az: 28, el: -2, shift: -230 };
// (eta 0: the sign beyond the junction, over the glass car — you, and what you could have read)
const SIGN = { ...P, tx: 0, ty: 170, tz: -467, d: 1500, az: -6, el: 1, fov: 30, shift: 40 };
/* like: under the phone, THE satellite up through the windscreen, its rings coming down (049-satellite.md « hook ») */
const UNDER = { tx: 6, ty: 106, tz: -66, d: 46, az: -20, el: -38, fov: 56, shift: -320, side: 110, roll: 0, drift: 0, dof: 0 };
const UNDER_END = { az: -12, el: -34 };
/* prochain: the phone whole on its light (049-model.md « bench, plus serré ») */
const ABO = { ...P, tx: 0, ty: 9, tz: 0, d: 74, az: -40, el: 10, fov: 30, shift: -200 };
const ABO_END = { az: -14, d: 70 };
/* boucle: the first frame, a little wider and turned; D.loop brings it to POSE0 */
const AWAY = { ...POSE0, d: 46, az: 27 };

export default function fin({ D }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", carte: "carte", horloge: "horloge", question: "question",
    tocta: "tocta", vite: "vite", trente: "comment:38", avance: "avance", onze: "onze",
    commentaire: "commentaire", pointbleu: "pointbleu", panneaux: "panneaux",
    like: "like", croit: "like:croit", likeEnd: "like$", abo: "abo", prochain: "prochain", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });
  const ROAD0 = { ...STAGED, eta: 0, err: 0, mood: 0 };

  /* ── CHUTE: « Voilà son secret : ton point bleu ne vient pas d'une carte. Il vient d'une horloge. » ── */
  cut(t.toverdict, SET.ROAD, CHUTE, ROAD0);
  shot(t.toverdict, t.horloge - t.toverdict, CHUTE_IN, "sine.inOut");
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.horloge - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.05);
  st(t.pas, 0.3, { strike: 1 }, "power2.out"); // the map struck on « pas »…
  st(t.carte + 0.15, 0.55, { map: 0 }, "sine.inOut"); // …and gone on « carte »: the road, the dot, the hour
  /* « Où tu es… c'est une question d'heure. » — the hour runs; the camera backs away */
  shot(t.horloge, t.tocta - t.horloge, CHUTE_OUT, "sine.inOut");

  /* ── COMMENTAIRE 1: « Et ces horloges trop lentes ? Einstein. Là-haut, le temps passe plus vite : sans réglage… » ── */
  const tostreak = t.onze - 0.36;
  cut(t.tocta, SET.BENCH, CLOCKS, { ...BENCHED, thread: 0, core: 1, twin: 1, beatSat: 0, beatGnd: 0 });
  shot(t.tocta, tostreak - t.tocta, CLOCKS_END, "sine.inOut");
  // the beats (counters, linear): the ground's at one a second; the satellite's slower (« trop lentes ») until
  // « vite », then faster — the time up there runs ahead
  const slowSat = 0.8 * (t.vite - t.tocta);
  st(t.tocta, tostreak - t.tocta, { beatGnd: tostreak - t.tocta }, "none");
  st(t.tocta, t.vite - t.tocta, { beatSat: slowSat }, "none");
  st(t.vite, tostreak - t.vite, { beatSat: slowSat + 1.3 * (tostreak - t.vite) }, "none");
  chip("chip-38", null, 96, 470, t.trente - 0.1, tostreak - 0.15);

  /* ── COMMENTAIRE 2: « Onze kilomètres de lumière. » — a stroke of light unrolling over the road into the night ── */
  const toscreen = t.commentaire - 0.2;
  cut(tostreak, SET.ROAD, STREAK, { ...ROAD0, streak: 0.3 }); // already long on the cut (0 → nothing in frame)
  shot(tostreak, toscreen - tostreak, { d: 2850, az: -8 }, "sine.inOut");
  st(tostreak, t.onze + 1.0 - tostreak, { streak: 1 }, "sine.inOut"); // already leaving the car on the cut
  chip("chip-11", null, 96, 470, t.onze, toscreen - 0.15);

  /* ── COMMENTAIRE 3: « En commentaire : toi… le point bleu, ou les panneaux ? » — the duel, never answered ── */
  const tosign = t.panneaux - 0.32;
  cut(toscreen, SET.ROAD, SCREEN, ROAD0);
  shot(toscreen, tosign - toscreen, { d: 54, az: 25 }, "sine.inOut");
  cut(tosign, SET.ROAD, SIGN, { ...ROAD0, sign: 1 });
  shot(tosign, t.like - 0.12 - tosign, { d: 1400 }, "sine.inOut");
  D.punch(t.panneaux, 0.05);
  duelCall(tl, { from: t.commentaire - 0.3, aAt: t.pointbleu, bAt: t.panneaux, to: t.like - 0.42, toneA: "veille", toneB: "ink" });

  /* ── LIKE: « Like : pour celui qui croit que son téléphone parle aux satellites. » — the rings only come down ── */
  const tolike = t.like - 0.12;
  const toabo = t.abo - 0.12;
  cut(tolike, SET.ROAD, UNDER, { ...ROAD0, rings: 0.2 }); // (retouche: the stream dim, the marked ring stands out)
  shot(tolike, toabo - tolike, UNDER_END, "sine.inOut");
  st(t.croit, t.likeEnd - t.croit, { w1: 1 }, "sine.inOut"); // one marked ring: satellite → car, never the other way
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });

  /* ── PROCHAIN DOSSIER: « Abonne-toi : prochain dossier, la plaque à induction… » — the phone on its light ── */
  cut(toabo, SET.BENCH, ABO, { ...BENCHED, thread: 0 });
  shot(toabo, t.toloop - toabo, ABO_END, "sine.inOut");
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « Et pendant qu'elle chauffe… » — back in the car; the last frame is the first ── */
  cut(t.toloop, SET.ROAD, AWAY, { ...STAGED, ...numbers(D.first) });
  shot(t.toloop, t.rewind - t.toloop, { d: 44, az: 25 }, "none");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: 44 });
}
