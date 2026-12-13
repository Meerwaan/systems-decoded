// DOSSIER 073 — the chute, what the film still owes, the three calls to action, the loop (toverdict → the end).
// docs/073-actes.md « fin.js » (+ 073-actes-maj.md). One move per sentence, nothing still:
//   chute        the whole bathroom in X-ray, the sewer's glow far down and its air stopped dead at each seal — on « l'eau »
//                the three seals light up one after the other (WC, shower, basin). « Le tuyau » struck on « pas »,
//                « L'eau » on « l'eau »; the account name lights on « laisses » (D.verdict). A slow orbit.
//   commentaire  the shower's U in section, DRY, the sewer air through it (« Pourquoi elle puait ? ») · the reflex to take
//                home, as a gesture to make tonight: on « fais-la couler » the shower runs, the camera rises with the
//                water to see it fall into the grille, the U fills, the air is cut off, the seal lights up (« ce soir ») ·
//                then down again to the full U, under the duel (« siphon plein, ou sec ? »)
//   like         the suitcase in front of the half-open door (« ton pote qui part en vacances »)
//   abonnement   the bathroom in its sun, the pan whole, under the next file: nothing of the story comes back
//   boucle       back to the first frame (POSE0 / FIRST: the pan cut, its S green, the sewer air red against the water),
//                one push-in from further out; D.loop brings the camera home on the last frame
// A title or a panel has finished leaving BEFORE the cut that follows it.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";

const numbers = (state) => Object.fromEntries(Object.entries(state).filter(([k, v]) => typeof v === "number" && k !== "set"));
const NOTHING = { flush: 0, door: 0, bag: 0, rain: 0, gas: 0, gasWC: 0, through: 0, vapor: 0, push: 0, ruler: 0, explode: 0 };

/* chute (v4, décors v3: the floor and the wall are SOLID cutaways, no glass) — one travel, a subject at a time:
   « ce n'est pas le tuyau » on the pan cut in two (the pipe, the sewer air stopped dead at its water), « l'eau » lights its
   S; then a cut to the basin's bottle trap (lit on « laisses ») and one glide down to the shower's U (lit as it lands), the
   U the comment cuts into (a push-in raccord, d 160 → 90). The title holds 436 → 840: the subjects under it. */
const TUYAU = { tx: 0, ty: 10, tz: -28, d: 210, az: -72, el: 6, fov: 40, shift: -200, side: 0, roll: 0, drift: 0, dof: 0 };
// retouche v6: d 118 → 54: the U ≥ 60 % of the width, solid, the slab and the tray's mosaic above it, under the title
const U_IN = { ...TUYAU, tx: 149, ty: -9, tz: -23, d: 54, az: -36, el: 16, shift: 0 };
const U_END = { d: 50, az: -30 };
/* commentaire — the U in section from the slab (section 1, under 1: the voile of the slab is gone from 0.95) */
const SEC = { ...VIEW.section, d: 90, el: 14, dof: 0 };

export default function fin({ D }) {
  const { tl, st, cut, path, punch } = D;
  const t = D.times({
    toverdict: "toverdict", pas: "pas", vrai: "chute:l'eau", verdict: "verdict", tocta: "tocta", evaporee: "evaporee",
    couler: "couler", soir: "comment:soir", commentaire: "commentaire", qplein: "qplein", qsec: "qsec",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "prochain", redescend: "redescend",
    aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const tolike = t.like - 0.12; // the cuts sit in the breath, just before their sentence
  const toabo = t.abo - 0.12;

  /* ── CHUTE: « Le secret : ce n'est pas le tuyau qui te protège. C'est l'eau que tu y laisses. » ── */
  const CHUTE = {
    ...STAGED, ...NOTHING, under: 1, wall: 1, see: 0, xray: 0, halfWC: 1, section: 1, level: 1,
    sewer: 0.7, gas: 0.35, gasWC: 0.35, mood: 0, fx: 75, fy: 10, fz: -45, fs: 160,
  };
  cut(t.toverdict, SET.SCENE, TUYAU, CHUTE);
  const tbasin = t.verdict - 0.32; // « … y laisses »: a cut, not a whip past the pan (v4 f2, 53.35: the WC wiped across, blurred)
  path([
    [t.toverdict, TUYAU],
    [tbasin, { d: 186, az: -69 }],
  ]);
  // retouche v5: no more basin from below (53.6, a grey mass) nor the glide down to the U (54.3 a tilted floor smeared, qa
  // heurt 54.4): ONE shot, the shower's U in its place (the tray and its grille above, the U solid in the floor's cutaway),
  // big, lit on « laisses », a slow push — the comment's cut (SEC, az −14, d 90) is the push-in raccord on the same U
  cut(tbasin, SET.SCENE, U_IN, { ...CHUTE, litWC: 1, sun: 0.4 }); // sun 0.4: the sun's glare burnt the grille (54.3)
  path([
    [tbasin, U_IN],
    [t.tocta, U_END],
  ]);
  punch(t.pas, 0.06);
  // « C'est l'eau… »: the pan's S lights on « l'eau »; the basin's and the shower's as the camera reaches them (« … y laisses »)
  st(t.vrai - 0.14, 0.25, { litWC: 1 }, "power2.out");
  st(t.verdict - 0.15, 0.3, { litBasin: 1, litShower: 1 }, "power2.out"); // retouche v5: the U lights on « laisses »
  retitle(tl, { showAt: t.toverdict + 0.2, strikeAt: t.pas, swapAt: t.vrai - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);

  /* ── COMMENTAIRE: « Pourquoi elle puait ? Son eau s'était évaporée : fais-la couler, ce soir. » ── */
  cut(t.tocta, SET.SCENE, SEC, {
    ...STAGED, ...NOTHING, section: 1, under: 1, wall: 0, see: 0, halfWC: 0, level: 0.3, gas: 1, through: 1, sewer: 0.6,
    room: 1, sun: 1, mood: 1, fx: 149, fy: -6, fz: -23, fs: 50,
  });
  path([
    [t.tocta, SEC],
    [t.evaporee, { az: -8, el: 12, d: 84 }],
    // the gesture: the shower runs, the camera rises with the water to see it fall into the grille, the U below
    [t.soir, { tx: 150, ty: 0, d: 115, az: -2, el: 10, shift: 60 }],
    // down again to the full U, under the duel
    [t.commentaire + 0.9, { tx: 149, ty: -6, d: 76, az: 6, el: 8, shift: -170 }],
    [tolike, { az: 14, d: 84 }],
  ]);
  st(t.couler - 0.2, 0.4, { rain: 1 }, "sine.inOut");
  st(t.couler, 1.0, { level: 1 }, "sine.inOut"); // the header goes « Plein » when the water passes the dip
  st(t.couler + 0.28, 0.25, { through: 0 }, "power2.out"); // the water cuts the air off
  st(t.couler + 0.3, 0.9, { gas: 0 }, "sine.out");
  st(t.soir, 0.3, { mood: 0 }, "power2.inOut"); // the system has won: the relief, here
  st(t.couler + 0.85, 0.3, { litShower: 1 }, "power2.out");
  st(t.commentaire + 1.4, 0.6, { rain: 0 }, "sine.inOut");

  /* ── « En commentaire : ta douche oubliée… siphon plein, ou sec ? » ── */
  duelCall(tl, { from: t.commentaire - 0.3, aAt: t.qplein, bAt: t.qsec, to: tolike - 0.3, toneA: "veille", toneB: "signal" });
  punch(t.qsec, 0.06);

  /* ── LIKE: « Like : pour ton pote qui part en vacances. » — the suitcase at the half-open door ── */
  const DOOR = { tx: 195, ty: 45, tz: 125, d: 210, az: -86, el: 3, fov: 44, shift: -150, side: 0, roll: 0, drift: 0, dof: 0 };
  cut(tolike, SET.SCENE, DOOR, {
    ...STAGED, ...NOTHING, door: 0.85, bag: 1, under: 0, see: 0, level: 1, sewer: 0, mood: 0, fx: 175, fy: 80, fz: 120, fs: 220,
  });
  path([
    [tolike, DOOR],
    [toabo, { az: -80, d: 198 }],
  ]);
  likeCall(tl, { from: t.like, to: toabo - 0.3, count: 5, label: (n) => `${n} personnes` });

  /* ── ABONNEMENT: « Abonne-toi : prochain dossier… » — the bathroom in its sun, the pan whole, under the panel ── */
  // retouche 13/12: d 260 → 420, shift −260 → 115: the pan between the panel and the captions (68.4: white words on its cream bowl)
  const ABO = { tx: 0, ty: 30, tz: -25, d: 420, az: -30, el: 10, fov: 34, shift: 115, side: 0, roll: 0, drift: 0, dof: 0 };
  cut(toabo, SET.SCENE, ABO, { ...STAGED, ...NOTHING, under: 0, see: 0, level: 1, sewer: 0, mood: 0 });
  path([
    [toabo, ABO],
    [t.redescend, { az: -20, d: 415 }],
    [t.toloop, { az: -14, d: 412 }],
  ]);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.redescend - 0.9, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « Pendant ce temps, chez toi… » — the first frame, from further out: one push-in lands on it ── */
  const AWAY = { ...POSE0, d: 330 };
  cut(t.toloop, FIRST.set, AWAY, numbers(FIRST));
  D.loop({ at: t.toloop, rewindAt: t.toloop, fromD: AWAY.d });
}
