// DOSSIER 079 — the chute, what the film still owes, the calls to action, the next file last, the loop (toverdict → end).
//   chute        the hose's end, macro, from below (the drop against the lit brass above): a slow low orbit, a drop every
//                1.1 s · « Une panne » struck on « pas », « Preuve de vie » on « preuve » · on « L'inquiétant » the drops
//                stop and the scale grows over the end, in the same shot (no cut under the title), the header turns red
//   commentaire  the heater's foot, the group, the hose: the camera closes on the lever; the hand comes on « Chaque mois »
//                and lifts it on « manette », the hose fills · « Rien ? » a cut, another angle, the same gesture: the
//                outlet is scaled shut, nothing runs; the valve opens (section) on « contrôler » to show why · the duel:
//                « ça goutte » the dripping end, « c'est sec » the scaled one — two macros, the same frame
//   like         the hose's end: the hand with the plug comes and STOPS 3 cm short on « boucher », then backs off; the drop
//                falls on
//   abonnement   from the heater to the washing machine's porthole, one pan: the next file (080) over it
//   boucle       a cut a little before POSE0, the state of FIRST: the camera slides into the first frame (pearl at 0.05)
// A title or a panel has finished leaving BEFORE the cut that follows it. Nothing of the group after the next file.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0, CLOCK, AT, LOOK } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.2, dof: 0 };
const CLOSE = { dof: LOOK.dof };
const [DX, DY, DZ] = AT.drop;

/* chute — the hose's end from below, the drop against the brass and the heater's foot (drop ≈ 16 px at 270, y ≈ 1 100) */
// retouche 15/12: no more grey void (the dof 8 blurred the room away): level, the funnel under the drop, the laundry's wall
// behind, nearly sharp (dof 1)
// retouche 2: the drop ≥ 30 px at 270 (d 38 → 14, the hose's end and the drop alone, the funnel under the frame), against
// the bulb's warm pool on the wall behind (ballon.js `pool`, room > 0.5); the duel keeps the wider frame (END_W)
const END_A = { ...P, tx: DX, ty: 26.0, tz: DZ, d: 14, az: -22, el: 6, fov: 30, shift: -60, dof: 1 };
const END_B = { az: -14, el: 7, d: 13.6 };
const END_C = { az: -6, el: 8, d: 13.2 };
const END_D = { az: 2, el: 9, d: 12.8 };
const END_W = { ...P, tx: DX, ty: 24.7, tz: DZ, d: 38, az: -22, el: 8, fov: 32, shift: -100, dof: 1 };
const ROOM_LIT = 0.6; // the laundry seen behind the drop (the bulb on the wall): a real place
const L_END = { fx: DX, fy: DY, fz: DZ, fs: 30 };

/* commentaire — the heater's foot, the group and its hose, then the lever (the hand comes from the right) */
const FOOT = { ...P, tx: 92, ty: 58, tz: 33, d: 100, az: -30, el: 2, fov: 34, shift: -60 }; // retouche 2: d 135 → 100 (the group ≈ 35 % → ≈ 47 % of the width)
const NEAR_LEVER = { tx: 92, ty: 64, d: 92, az: -22, el: 7, shift: -50 };
const LEVER = { tx: 94, ty: 64, tz: 34, d: 78, az: -18, el: 10, fov: 32, shift: -40, ...CLOSE }; // retouche: tight on fingers + lever
const LEVER_END = { d: 72, az: -14 };
// « Rien ? » — the same gesture, another angle (from the left: the outlet and its crust, the valve that will open)
const DRY_LEVER = { ...P, ...CLOSE, tx: 93, ty: 60, tz: 33, d: 84, az: -44, el: 8, fov: 32, shift: -90 };
const DRY_LEVER_END = { d: 76, az: -34, el: 10, shift: -170 }; // the duel comes over it: the cut valve under the panel
const L_GROUP = { fx: 90, fy: 58, fz: 33, fs: 60 };

/* like — the hose's end, the hand with the plug (it comes from the front right and stops short) */
// retouche 3: the hand from the right at the mouth's height; the mouth high (y ≈ 950), the funnel hidden (world.js): nothing
// white in the captions' band
const PLUG = { ...P, ...CLOSE, tx: 100, ty: 26, tz: 38, d: 82, az: -22, el: 22, fov: 32, shift: 120 };
const PLUG_END = { d: 76, az: -16, el: 23 };

/* abonnement — from the heater to the porthole: a pan to the left, the panel over it */
const ABO = { ...P, tx: 78, ty: 100, tz: 31, d: 260, az: -16, el: 2, fov: 40, shift: -120 };
const ABO_MID = { tx: 40, ty: 74, tz: 50, d: 225, az: -10, el: 3, fov: 38, shift: -190 };
const ABO_END = { tx: 2, ty: 46, tz: 69, d: 175, az: -4, el: 5, fov: 36, shift: -270 };
const L_ABO = { fx: 40, fy: 70, fz: 45, fs: 180 };

/* boucle — a little short of POSE0 (lower, further round): the slide into the first frame is the last move */
const LOOP_IN = { ...POSE0, ty: 66.5, az: 7, d: 60 };

const numbers = (F) => Object.fromEntries(Object.entries(F).filter(([k, v]) => typeof v === "number" && k !== "set"));

export default function fin({ D, world }) {
  const { tl, st, now, cut, path, chip } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", preuve: "chute:preuve", inq: "chute:L'inquiétant", sort: "sort",
    tocta: "tocta", chaque: "comment:Chaque", soulev: "comment:soulève", manette: "manette", rien: "comment:Rien",
    controle: "controle", commentaire: "commentaire", duelA: "duelA", ou: "comment:ou", duelB: "duelB",
    like: "like", boucher: "boucher", likeEnd: "like$", abo: "abo", prochain: "prochain", machine: "abo:machine",
    porte: "porte", aboEnd: "abo$", toloop: "toloop", rewind: "rewind", rien0: "chute:rien",
  });
  // the story clock runs on, second for second, from where act 3 left it (03:12:06)
  st(t.toverdict, t.toloop - t.toverdict, { clock: CLOCK.hook + (2 + t.toloop - t.toverdict) / 60 }, "none");

  /* ── CHUTE: « Voilà son secret : ces gouttes ne sont pas une panne. C'est sa preuve de vie. L'inquiétant, c'est quand rien ne sort. » ── */
  const tocrust = t.rien0 - 0.2; // on « quand »: the mouth is shut by « rien ne sort »
  cut(t.toverdict, SET.SCENE, END_A, { ...STAGED, ...L_END, room: ROOM_LIT, skin: 1, heat: 1, drip: 1, drop: 0, bead: 0, jet: 0, lift: 0, lever: 0,
    section: 0, tartre: 0, hand: 0, plug: 0, lit: 0, litSoupape: 0, litRobinet: 0, litClapet: 0, mood: 0, bar: 6.6 });
  path([[t.toverdict, END_A], [t.pas, END_B], [tocrust, END_C], [t.tocta, END_D]]);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.preuve - 0.05, hideAt: tocrust - 0.15 });
  D.verdict(t.pas);
  D.punch(t.pas, 0.06);
  // the drops stop once the last one has landed (the rhythm is (time / 1.1) % 1: its crown fades at 0.97), then the scale
  // grows over the mouth — nothing will come out — and the pressure climbs into the red
  const stopAt = 1.1 * (Math.floor(tocrust / 1.1 - 0.97) + 0.97);
  now(stopAt, { drip: 0 });
  st(tocrust, 0.7, { tartre: 1 }, "power2.out");
  st(tocrust, t.tocta - 0.1 - tocrust, { bar: 7.0 }, "sine.inOut");

  /* ── COMMENTAIRE: « Le tien ne goutte jamais ? Chaque mois, soulève sa manette. » ── */
  cut(t.tocta, SET.SCENE, FOOT, { ...STAGED, ...L_GROUP, skin: 1, drip: 0, tartre: 0, bar: 6.6, section: 0, lit: 0 });
  path([[t.tocta, FOOT], [t.chaque, NEAR_LEVER], [t.manette, LEVER], [t.rien - 0.12, LEVER_END]]);
  // retouche 3: the hand pinches the lever by « mois » (thumb on top, index under), and lifts it ON « soulève »
  st(t.chaque, 0.5, { hand: 1 }, "power2.out");
  st(t.soulev - 0.06, 0.4, { lever: 1 }, "power2.inOut");
  st(t.soulev + 0.3, 0.45, { jet: 1 }, "sine.out");
  chip("chip-manette", null, 96, 470, t.soulev - 0.1, t.rien - 0.3);

  /* « Rien ? Fais-le contrôler. » — the same gesture, scaled shut: nothing runs; the valve opens to show the crust */
  cut(t.rien - 0.12, SET.SCENE, DRY_LEVER, { ...STAGED, ...L_GROUP, skin: 1, hand: 1, lever: 0, jet: 0, tartre: 1, drip: 0, bar: 6.6 });
  // the scale has glued the valve: the fingers pull, the lever barely gives and falls back
  path([[t.rien - 0.12, DRY_LEVER], [t.duelA - 0.1, DRY_LEVER_END]]);
  st(t.rien, 0.18, { lever: 0.07 }, "power2.out");
  st(t.rien + 0.3, 0.25, { lever: 0 }, "power2.in");
  st(t.controle - 0.2, 0.6, { section: 1 }, "power2.inOut");

  /* « En commentaire : ça goutte… ou c'est sec ? » — two macros, the same frame: dripping, then scaled */
  const duelOut = t.like - 0.5;
  duelCall(tl, { from: t.commentaire - 0.1, aAt: t.duelA, bAt: t.duelB, to: duelOut, toneA: "veille", toneB: "signal" });
  cut(t.duelA - 0.1, SET.SCENE, { ...END_W, az: -16 }, { ...STAGED, ...L_END, room: ROOM_LIT, skin: 1, hand: 0, lever: 0, section: 0,
    jet: 0, tartre: 0, drip: 1, bar: 6.6 });
  path([[t.duelA - 0.1, { ...END_W, az: -16 }], [t.ou - 0.1, { az: -10, el: 9, d: 37 }]]);
  cut(t.ou - 0.1, SET.SCENE, { ...END_W, az: -8, el: 9, d: 37 }, { ...STAGED, ...L_END, room: ROOM_LIT, skin: 1, drip: 0, tartre: 1, bar: 6.6 });
  path([[t.ou - 0.1, { ...END_W, az: -8, el: 9, d: 37 }], [t.like - 0.12, { az: 0, el: 10, d: 36 }]]);
  D.punch(t.duelB, 0.05, { up: 0.08, hold: 0.18, down: 0.4 });

  /* ── LIKE: « Like : pour celui qui allait le boucher. » — the plug comes and STOPS 3 cm short; the drops go on ── */
  // plug 0.002: the hand not there yet, but the funnel hidden from the cut on (world.js), never popping out mid-shot
  cut(t.like - 0.12, SET.SCENE, PLUG, { ...STAGED, ...L_END, skin: 1, tartre: 0, drip: 0, plug: 0.002, bar: 6.6 }); // drip 0: no crown in mid-air over the hidden funnel
  path([[t.like - 0.12, PLUG], [t.abo - 0.1, PLUG_END]]);
  st(t.like + 0.2, t.boucher - t.like - 0.2, { plug: 1 }, "power2.out");
  st(t.boucher + 0.2, t.abo - 0.1 - t.boucher - 0.2, { plug: 0.6 }, "power2.in");
  likeCall(tl, { from: t.like, to: t.abo - 0.36, count: 5, label: (n) => `${n} personnes` });

  /* ── ABONNEMENT: « Abonne-toi : prochain dossier, ta machine a fini… et garde ta porte encore deux minutes. » ── */
  cut(t.abo - 0.1, SET.SCENE, ABO, { ...STAGED, ...L_ABO, skin: 1, plug: 0, drip: 0, tartre: 0, bar: 6.6 });
  path([[t.abo - 0.1, ABO], [t.machine, ABO_MID], [t.toloop, ABO_END]]);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.machine - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  D.punch(t.porte, 0.05);

  /* ── BOUCLE: « Et pendant qu'elle attend… » — back under the heater: the camera slides into the first frame ── */
  cut(t.toloop, SET.SCENE, LOOP_IN, { ...STAGED, ...numbers(FIRST), bead: 0 });
  D.loop({ at: t.toloop, rewindAt: t.toloop, ease: "none" });
  void VIEW;
}
