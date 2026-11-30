// DOSSIER 060 — the end (toverdict → the last frame). The order of the end since 018: the chute, what the film still
// owes and the comment, the like, the next file LAST, the loop. A title or a panel has left before the cut after it.
//   chute        the bench, the Linky's 24 h dial close: its eight cases of heures creuses sit in the night — « Seulement
//                la nuit » struck on « plus » (the account name lights up); on « celles que le réseau choisit » a pulse
//                comes down the meter's supply and three cases leave the night for midday, under the needle
//   commentaire  home: the contactor's handle in profile (« ce dernier mot »), then the contactor whole, the element behind
//                it through the wall — on auto the meter closes it and the element heats; in marche forcée the lever
//                tilts, the meter lets go on « heures pleines » and the contacts stay closed, the element still hot;
//                the duel (the film never answers), the lever stopped between the two
//   like         the whole board from below: a light runs over its modules one by one and lands on the contactor on « tableau »
//   prochain     the roof, the next file's siren: one cycle on « un seul cycle », three on « trois », the last rings travel
//                out until the cut (nothing of the subject comes back)
//   boucle       back under the board, the hook's picture: the meter closes, the command runs, the coil pulls, and in the
//                last quarter of a second the armature starts to fall — the last frame IS the first (POSE0 + FIRST), the
//                clack of act 1 finishes that same move
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, ROOFED, FIRST, POSE0, HOME, BOARD, SIREN } from "./world.js";

const [HX, HY, HZ] = HOME;
const CY = HY + 4.25; // the contactor's middle (world.js)
const CZ = HZ + 3.5;
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* chute — the dial turns a little toward the camera while it closes in (8° of az: parallax, not a zoom) */
const DIAL_END = { d: 29, az: -10, el: 9 };

/* commentaire — the handle reads by the tilt of its lever, in profile, its case SOLID (xray 0: the écorché behind it is a
   tangle at 270 px). Two moves: (1) from the handle out to the hook's picture, closer — the case opens on the way, the
   element glows behind it on the left (at el −8 it stays at the contactor's height); (2) a cut back on the lever for
   « marche forcée », out again to show the element still hot in heures pleines, in again under the duel (the lever below
   the panel, left of TikTok's buttons) */
const HOME_LIGHT = { fx: HX, fy: CY, fz: CZ, fs: 40 };
const KNOB_OUT = { d: 28, az: -67, el: 2, shift: 25, side: -50, dof: 6 };
const AUTO_WIDE = { ty: CY, tz: CZ, d: 52, az: -68, el: -8, shift: -30, side: -150, dof: 0 };
const AUTO_END = { d: 49, az: -67, el: -7 };
const FORCED = { ...P, dof: 4, tx: HX, ty: HY + 5.6, tz: HZ + 6.7, d: 25, az: -68, el: -4, shift: 20, side: -25 };
const FORCED_TILT = { d: 27, az: -69, el: -5 };
const PLEINES = { ty: CY + 0.5, tz: CZ + 2, d: 46, az: -69, el: -8, shift: -20, side: -140, dof: 0 };
const DUEL = { ty: HY + 5.6, tz: HZ + 6.7, d: 31, az: -65, el: -3, shift: 18, side: -30, dof: 4 };
const DUEL_END = { d: 33, az: -62, el: -1 };

/* like — the row from below, under the panel (#net ends at y ≈ 860), turning a little (VIEW.board → 8° of az) */
const BOARD_LIGHT = { fx: BOARD.at[0], fy: BOARD.at[1], fz: 4, fs: 60 };
const BOARD_POSE = { ...VIEW.board, shift: -40 };
const BOARD_END = { d: 138, az: -22, el: -12, shift: -40 };

/* prochain — from further and higher down to the siren's head, then a slow turn while it sounds; the head stays under
   #next (it ends at y ≈ 920) */
const [SX, SY, SZ] = SIREN.at;
const ROOF_WIDE = { ...P, fov: 32, tx: SX, ty: SY + 235, tz: SZ, d: 1000, az: -40, el: -0.5, shift: -210, side: 40 };
const ROOF_NEAR = { ...VIEW.siren, az: -33 };
const ROOF_END = { d: 830, az: -26, el: -5 };

/* boucle — the hook's picture, a little further and higher: one pull-in that settles on POSE0 */
const BACK = { ...POSE0, d: 82, az: -67, el: -5, shift: -30, side: -130 };

export default function fin({ D }) {
  const { tl, st, shot, cut, chip, path, punch } = D;
  const t = D.times({
    toverdict: "toverdict", heures: "chute:heures", plus: "verdict", vrai: "vrai", reseau: "chute:réseau", tocta: "tocta",
    mot: "comment:mot", sur: "comment:sur", auto: "comment:auto", suit: "comment:suit", compteur: "comment:compteur",
    marche: "comment:marche", forcee: "comment:forcée", heuresP: "comment:heures", pleines: "comment:pleines",
    commentaire: "comment:commentaire", auto2: "auto2", forcee2: "forcee2",
    like: "like", pour: "like:pour", tableau: "like:tableau", likeEnd: "like$",
    abo: "abo", prochain: "abo:prochain", son: "abo:son", test: "abo:test", cycle: "cycle", vraie: "abo:vraie",
    trois: "trois", aboEnd: "abo$", toloop: "toloop", pendant: "boucle:pendant", rewind: "rewind",
  });
  const tEnd = D.tEnd;

  /* ── CHUTE: « Voilà son secret : heures creuses ne veut *plus* dire seulement la nuit. Ça veut dire : celles que le
        +réseau+ choisit pour toi. » ── */
  cut(t.toverdict, SET.BENCH, VIEW.dial, { ...BENCHED, archive: 0, hour: 12, hc: 1, plage: 0 });
  shot(t.toverdict, t.tocta - t.toverdict, DIAL_END, "sine.inOut");
  // the received idea comes with « heures creuses », struck on « plus »; the truth takes its place on « celles »
  retitle(tl, { showAt: t.heures - 0.05, strikeAt: t.plus, swapAt: t.vrai - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.plus);
  punch(t.plus, 0.06);
  // the grid writes the calendar: a pulse down the meter's supply, then three cases slide from the night to midday
  st(t.vrai - 0.7, 0.7, { downlink: 1 }, "sine.in");
  st(t.vrai - 0.04, t.reseau + 0.95 - t.vrai, { plage: 1 }, "sine.inOut");

  /* ── COMMENTAIRE: « Et ce dernier mot ? Sur auto, ton ballon suit le compteur. En marche forcée, il chauffe aussi en
        heures pleines. En commentaire : ta manette, auto… ou marche forcée ? » ── */
  const knobClose = { ...VIEW.knob, drift: 0.2 };
  cut(t.tocta, SET.HOME, knobClose, { ...STAGED, ...HOME_LIGHT, shell: 0.6, halo: 1, xray: 0, mood: 0, plage: 1, hc: 1 });
  const toForced = t.marche - 0.12;
  path([
    [t.tocta, knobClose],
    [t.sur, KNOB_OUT],
    [t.compteur + 0.15, AUTO_WIDE],
    [toForced, AUTO_END],
  ]);
  st(t.mot - 0.1, 0.4, { litKnob: 1 }, "power2.out"); // « ce dernier mot »: the handle
  // auto: the case opens on the way out; the meter closes its dry contact, the command runs to the coil, the coil pulls,
  // the contacts close on « compteur », the 20 A line runs and the element heats — the hook's picture, explained
  st(t.auto, 0.8, { xray: 0.7 }, "sine.inOut");
  chip("chip-auto", null, 96, 470, t.auto - 0.08, toForced - 0.14);
  st(t.suit - 0.3, 0.12, { dry: 1 }, "power2.out");
  st(t.suit - 0.25, t.compteur - t.suit + 0.05, { cmd: 1 }, "sine.inOut");
  st(t.compteur - 0.2, 0.25, { coil: 1 }, "power2.out");
  st(t.compteur, 0.1, { shut: 1 }, "power3.in");
  st(t.compteur + 0.09, 0.05, { clack: 1 }, "none");
  st(t.compteur + 0.14, 0.12, { clack: 0 }, "power2.out");
  st(t.compteur + 0.1, 0.45, { power: 1 }, "sine.inOut");
  st(t.compteur + 0.2, toForced - 0.04 - t.compteur - 0.2, { hot: 1, convect: 1 }, "sine.out");
  // marche forcée: a cut back on the lever, solid, which tilts on « forcée »; out again — at « heures pleines » the meter
  // lets go (dry, command, coil) and the contacts stay closed: the element is still hot, the header reads « pleines »
  cut(toForced, SET.HOME, FORCED, { xray: 0 });
  path([
    [toForced, FORCED],
    [t.forcee + 0.4, FORCED_TILT],
    [t.pleines, PLEINES],
    [t.auto2, DUEL],
    [t.like - 0.12, DUEL_END],
  ]);
  st(t.forcee - 0.05, 0.4, { knob: 1 }, "power2.inOut");
  st(t.heuresP, 0.3, { dry: 0, cmd: 0, coil: 0 }, "power2.out");
  st(t.pleines, 0.01, { hc: 0 }, "none");
  chip("chip-pleines", null, 96, 470, t.heuresP - 0.12, t.commentaire - 0.08);
  // the question: the lever stops between the two answers, the header goes back to creuses — the film does not answer
  const duelAt = t.commentaire + 0.12;
  st(duelAt - 0.1, 0.8, { knob: 0.5 }, "sine.inOut");
  st(duelAt + 0.3, 0.01, { hc: 1 }, "none");
  duelCall(tl, { from: duelAt, aAt: t.auto2, bAt: t.forcee2, to: t.like - 0.45, toneA: "veille", toneB: "signal" });

  /* ── LIKE: « +Like+ : pour quelqu'un qui n'a jamais regardé son *tableau*. » ── */
  cut(t.like - 0.12, SET.HOME, BOARD_POSE, { ...STAGED, ...BOARD_LIGHT, shell: 0.6, halo: 1, mood: 0, scan: 0, plage: 1, hc: 1 });
  shot(t.like - 0.12, t.abo - t.like, BOARD_END, "sine.inOut");
  // a look over the board, module by module, that lands on the contactor on « tableau »
  st(t.pour - 0.1, t.tableau - t.pour + 0.1, { scan: 1 }, "none");
  punch(t.tableau, 0.05, { hold: 0.12, down: 0.3 }); // (let go before the cut)
  likeCall(tl, { from: t.like, to: t.abo - 0.12 - 0.3, count: 5, label: (n) => `${n} personnes` });

  /* ── PROCHAIN DOSSIER: « Abonne-toi : prochain dossier, la sirène du premier mercredi. Son test : un seul cycle. La
        vraie alerte en fait *trois*. » ── */
  cut(t.abo - 0.12, SET.ROOF, ROOF_WIDE, { ...ROOFED, hc: 1 });
  path([
    [t.abo - 0.12, ROOF_WIDE],
    [t.son, ROOF_NEAR],
    [t.toloop, ROOF_END],
  ]);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.son - 0.08, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  // one cycle for « son test », three for « la vraie alerte » — and the last rings keep travelling out until the cut
  st(t.test, t.cycle + 0.3 - t.test, { cycles: 1 }, "sine.inOut");
  st(t.vraie - 0.05, t.trois + 0.12 - t.vraie, { cycles: 3 }, "sine.inOut");
  st(t.trois + 0.12, t.toloop - 0.02 - t.trois - 0.12, { cycles: 3.8 }, "none");

  /* ── BOUCLE: « Et pendant qu'elle hurle… » — the first frame, the move that ends in act 1's clack ── */
  cut(t.toloop, FIRST.set, BACK, { ...FIRST, dry: 0, cmd: 0, coil: 0, shut: 0, hot: 0, power: 0 });
  const settle = tEnd - 0.24; // the camera has landed on POSE0; the armature starts to fall
  shot(t.toloop, settle - t.toloop, POSE0, "sine.out", BACK.d);
  st(t.pendant - 0.05, 0.1, { dry: FIRST.dry }, "power2.out");
  st(t.pendant, t.rewind - 0.1 - t.pendant, { cmd: FIRST.cmd }, "sine.inOut");
  st(t.rewind - 0.2, 0.3, { coil: FIRST.coil }, "power2.out");
  st(t.rewind, settle - t.rewind, { hot: FIRST.hot, power: FIRST.power }, "sine.inOut");
  // every number not yet the first frame's (the armature only) glides back in the last quarter of a second, falling
  D.loop({ at: t.toloop, rewindAt: settle, ease: "power1.in" });
}
