// DOSSIER 059 — the chute, what the film owes, like, next file, the loop (toverdict 63,85 → the end, 92,13).
//   chute        the cannon STOPPED in the fog, at −2 °C (FOGGY): « Le thermomètre » struck on « pas », « Froid et sec »
//                on « froid » — and on « sécheresse » the fog bank slides back down the valley. One slow orbit.
//   commentaire  first what the film owes (« Et plus deux, alors ? »): the dry night, +2 °C, the cannon still off. On
//                « Par air sec » the header's wet-bulb slides −2,0 → −2,8 with the big figure, under the start line: the
//                cannon decides — its valves open one by one, its fan winds up, and on « neiger » its plume shoots out
//                white. Then the question, as a duel over the two piles under the floodlight (grains | flakes), each
//                answer lit on its word, never answered by the film.
//   like         the cannon snowing at +2 °C (the header says it), its plume white: one slow orbit — « c'est fichu »:
//                it is not (a punch on the word)
//   prochain     the same orbit goes on, nothing new of the subject: the next file, classified, its fact on « déplacer »
//   boucle       a cut behind the cannon, near POSE0, the night signal again (FIRST): D.loop brings the camera home
// A title, a figure or a panel has finished leaving BEFORE the cut that follows it. The zone haute, one thing at a
// time: retitle 64,1–69,3 · figure −2,8 71,7–75,1 · duel 75,3–79,3 · like 79,3–82,7 · next 83,3–89,7.
import * as THREE from "three";
import { retitle, likeCall, nextFile, duelCall, keyFigure } from "@kit/blocks.js";
import { SET, POSE0, FIRST, STAGED, FOGGY, VIEW, SYSTEM, PILES, plumeAt } from "./world.js";

const [CX, CY, CZ] = SYSTEM.centre;
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* chute — the whole cannon in the fog bank, under the struck title (the title and its shade end at y ≈ 700) */
const CHUTE = { ...P, tx: -40, ty: 290, tz: 0, d: 1750, az: -42, el: 10, shift: 40, side: 50 };
const CHUTE_END = { ...CHUTE, d: 1550, az: -28, el: 8 };
const L_CANON = { fx: CX, fy: CY, fz: CZ, fs: 900 };
/** The cannon stopped (acte3's last frame): valves shut, fan still, no plume, no air — the lamp veille, the probe alive. */
const STOPPED = { spray: 0, fan: 0, valves: 0, water: 1, nucl: 0, sense: 1, ready: 1 };

/* commentaire (1) — the head 3/4 front, low in the frame: the big figure stands above it */
const DECIDE = { ...P, tx: -60, ty: 300, tz: 0, d: 1250, az: -60, el: 8, shift: -80, side: 60 };
const DECIDE_END = { ...DECIDE, d: 1500, az: -48, el: 10, shift: -70 };
const AIR = new THREE.Vector3(...plumeAt(0.1)); // the air the plume is about to cross: « L'air · Sec »

/* commentaire (2) — the two piles under the floodlight: the cannon's grains (−z, on the left) | the sky's flakes (+z) */
const PILES0 = { ...VIEW.piles, shift: 0 };
const PILES_END = { ...PILES0, d: 420, az: -56 };
const L_PILES = { fx: PILES.at[0], fy: PILES.at[1] + 10, fz: PILES.at[2], fs: 200 };

/* like → prochain — the cannon snowing at +2 °C, its white plume streaming off to the left over the grass; one slow
   orbit under the panels (#net, #next end at y ≈ 860). (From the plume's side, d 3400, the falling snow veils it all.) */
const ORBIT = { ...P, tx: -150, ty: 280, tz: 0, d: 2000, az: -58, el: 18, shift: -150, side: 40 };
const ORBIT_END = { ...ORBIT, d: 1900, az: -26, el: 16, shift: -250 }; // (-200: the ring's rim under #next)
const L_PLUME = { fx: -400, fy: 250, fz: 0, fs: 1400 };

/* boucle — behind the cannon, a little further and to the side of POSE0: the way home is a short push */
const HOME = { ...POSE0, d: 1050, az: 62, el: -2 };
const HOME_MID = { ...POSE0, d: 1000, az: 64, el: -3 };

export default function fin({ D }) {
  const { tl, st, shot, cut, chip } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", verdict: "verdict", cfroid: "cfroid", secheresse: "secheresse",
    tocta: "tocta", airsec: "airsec", trois: "trois", neiger: "neiger", tocomment: "comment:commentaire-0.28",
    commentaire: "commentaire", canon: "canon", ciel: "ciel",
    tolike: "tolike", like: "like", fichu: "fichu", likeEnd: "like$",
    toabo: "toabo", prochain: "prochain", deplacer: "deplacer", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });

  /* ── CHUTE: « Voilà son secret : ce n'est pas le thermomètre qui décide. C'est le froid, et la sécheresse de l'air. » ── */
  cut(t.toverdict, SET.PISTE, CHUTE, { ...STAGED, ...FOGGY, ...STOPPED, fog: 1, mood: 0, gauge: 0, ...L_CANON });
  shot(t.toverdict, t.tocta - t.toverdict, CHUTE_END, "sine.inOut");
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.verdict, swapAt: t.cfroid - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  D.punch(t.verdict, 0.05);
  // « la sécheresse de l'air »: the fog bank slides back down the valley (the thermometer still says −2)
  st(t.cfroid, t.tocta - 0.1 - t.cfroid, { fog: 0.55 }, "sine.inOut"); // (0,55: the bank's front ≈ 25 m below)

  /* ── WHAT THE FILM OWES: « Et plus deux, alors ? Par air sec, ça fait presque moins trois, en température humide :
        assez pour neiger. » — the same +2 as the hook; the cannon decides on the wet-bulb ── */
  cut(t.tocta, SET.PISTE, DECIDE, { ...STAGED, ...STOPPED, thermo: 2, humid: -2.0, fog: 0, mood: 0, gauge: 0, ...L_CANON });
  shot(t.tocta, t.tocomment - t.tocta, DECIDE_END, "sine.inOut");
  chip("chip-sec", AIR, -40, 40, t.airsec - 0.12, t.tocomment - 0.14);
  const figAt = t.trois - 0.15;
  keyFigure(tl, { at: figAt, hideAt: t.commentaire - 0.53, value: 2.8, from: 2.0, count: 0.6, decimals: 1, prefix: "−", unit: "degrés", kicker: "Par air sec · en humide", tone: "veille" });
  st(figAt - 0.6, 0.6, { humid: -2.8 }, "power2.out"); // the header counts with the figure: under −2,5 it turns veille
  const go = t.trois - 0.05; // it is cold enough: the valves open one by one, air to the nucleators, the fan winds up
  st(go, 0.6, { valves: 1 }, "none");
  st(go + 0.05, 0.8, { nucl: 1 }, "sine.out");
  const spin = go + 0.2;
  const full = t.neiger - 0.05;
  st(spin, full - spin, { fan: 1 }, "power2.in");
  st(spin, full - spin, { turns: `+=${(0.25 * (full - spin)).toFixed(3)}` }, "power2.in"); // ends at ≈ 0,5 turn/s
  st(full, t.tocomment - full, { turns: `+=${(0.5 * (t.tocomment - full)).toFixed(3)}` }, "none");
  st(t.neiger - 0.45, 1.0, { spray: 1 }, "sine.out"); // « neiger »: the front runs out from the ring, white

  /* ── « En commentaire : tu préfères la neige du canon… ou celle du ciel ? » ── */
  cut(t.tocomment, SET.PISTE, PILES0, { ...STAGED, thermo: 2, humid: -2.8, piles: 0, mood: 0, gauge: 0, ...L_PILES });
  shot(t.tocomment, t.tolike - t.tocomment, PILES_END, "sine.inOut");
  st(t.tocomment + 0.05, t.canon - 0.1 - (t.tocomment + 0.05), { piles: 1 }, "sine.out");
  duelCall(tl, { from: t.tocomment + 0.04, aAt: t.canon, bAt: t.ciel, to: t.tolike - 0.3, toneA: "veille", toneB: null });
  // the fan keeps turning, off frame or not, to the loop (0,5 turn/s)
  st(t.tocomment, t.toloop - t.tocomment, { turns: `+=${(0.5 * (t.toloop - t.tocomment)).toFixed(3)}` }, "none");

  /* ── LIKE: « Like : pour ton ami qui croit qu'à plus deux, c'est fichu. » ── */
  cut(t.tolike, SET.PISTE, ORBIT, { ...STAGED, thermo: 2, humid: -2.8, mood: 0, gauge: 0, ...L_PLUME });
  shot(t.tolike, t.toloop - t.tolike, ORBIT_END, "sine.inOut");
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  D.punch(t.fichu, 0.05);

  /* ── PROCHAIN DOSSIER — classified, last: the orbit goes on, nothing new of the subject ── */
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.deplacer - 0.1, hideAt: t.toloop - 0.38, railFrom: t.toabo + 0.15, railTo: t.aboEnd + 0.15 });

  /* ── BOUCLE: « Et la nuit, quand il fait… » — back behind the cannon, the night signal: FIRST, the camera home ── */
  // turns: at fan 1 the blades are a disc (the angle does not show); set below 0 so that it still only GROWS to FIRST's 0
  cut(t.toloop, SET.PISTE, HOME, { ...FIRST, turns: -1.0 });
  shot(t.toloop, t.rewind - t.toloop, HOME_MID, "sine.inOut");
  st(t.toloop, t.rewind - t.toloop, { turns: -0.6 }, "none");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: HOME_MID.d });
}
