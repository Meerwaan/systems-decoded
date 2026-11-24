// DOSSIER 051 — the chute, what the film still owes, the calls to action, the next file, the loop (toverdict → the end).
// docs/051-actes.md « ## fin.js », docs/051-actes-maj.md first. Calm shots that keep moving: slow orbits, no stops.
//   chute        a cut to the icebreaker in plain ice, from its port bow (the same stem act 3 left, 35° round): « ne
//                tape pas » struck on « pas » (punch, the account name lights up); « Il pèse dessus » — the weight
//                arrow, the plate bends, cracks, its blocks turn; « il se balance » — the hull rolls one side, then
//                the other (heel −4 → +5, the tanks following)
//   commentaire  a cut to the map (apart 11 000): the line between the two ships; « le vent » the easterly's arrows;
//                « six jours » counted (days 0 → 6), the pack closing; the map turns and comes down toward the
//                icebreaker's beacon · a cut to « toi, coincé là-bas »: the trapped ship, the helicopter over it,
//                the icebreaker behind (apart 1 200, a long lens: both answers in the frame) — the duel, unanswered
//   like         a cut to the « presque droite » stem against the ridge: it crushes the edge, nothing gives
//   abonnement   the icebreaker whole, in its open channel, the camera orbiting astern; the next file over it, its
//                chairlift's clamp opening on « lâche » and closing on « rattrape »
//   boucle       a cut to the first frame's axis, further back: the camera pushes in to POSE0 at the speed act 1
//                leaves it with, the floes closing (close 0.45 → 0.55): the last frame IS the first.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, STAGED, FIRST, POSE0 } from "./world.js";
import { APART } from "./plan.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* chute — the retitle (and its shade) holds the top zone: the ship stands under it */
const CH0 = { ...P, tx: 0, ty: 600, tz: -2500, d: 34000, az: -128, el: 12, fov: 30, shift: -170 };
// « Il pèse dessus » : in on the stem and its plate…
const CH1 = { tx: 0, ty: 100, tz: -4300, d: 21000, az: -120, el: 10, shift: -200 };
// …« il se balance » : out again on the whole hull, turning on
const CH2 = { tx: 0, ty: 600, tz: -2200, d: 31000, az: -112, el: 10, shift: -170 };
const CH3 = { d: 30500, az: -107 };
const L_CH = { fx: 0, fy: 300, fz: -3500, fs: 15000 };

/* commentaire 1 — the map (apart 11 000): the line in a diagonal, turning, coming down toward the icebreaker */
const MAP0 = { ...P, tx: -1300, ty: 0, tz: -553000, d: 2400000, az: -152, el: 74, fov: 50, shift: 120, drift: 0 };
const MAP1 = { d: 2150000, az: -141 };
const MAP2 = { tx: -900, tz: -420000, d: 1850000, az: -130, el: 72 };
const L_MAP = { fx: -1300, fy: 0, fz: -553000, fs: 600000 };

/* commentaire 2 — « toi, coincé là-bas » : the trapped ship and its helicopter, the icebreaker 1.2 km behind */
// (from 490 m beyond the trapped ship, 42 m up, nearly on the line of the two ships — placed by projection: the helicopter
// x 370 y 891, under #duel (it ends at y ≈ 820) · the trapped ship x 402 y 1153 · the icebreaker 1.2 km further, x 694 y 978)
const HE0 = { ...P, tx: -4578, ty: 2917, tz: -119643, d: 48634, az: -174.07, el: 1.51, fov: 32, shift: -40 };
const HE1 = { d: 47200, az: -172.6 };
const L_HE = { fx: -2000, fy: 300, fz: -90000, fs: 120000 };

/* like — the « presque droite » stem against the ridge, in profile; #net ends at y ≈ 764 */
const LK0 = { ...P, tx: 0, ty: 300, tz: -3800, d: 13000, az: -106, el: 8, fov: 30, shift: -60 };
const LK1 = { d: 12000, az: -114, el: 9 };
const L_LK = { fx: 0, fy: 150, fz: -5200, fs: 6000 };

/* abonnement — the ship whole, from astern-port, orbiting; #next is tall: the ship is low in the frame */
// (seen at 93.4 with d 44 000, shift −290: the hull ran into the captions and its bow under the buttons — smaller, higher, left)
// retouche 15/11: side 50 → 165 (the ship ran under TikTok's buttons, x > 905; seen at side 190 on 89.0: x 40–852,
// its stern in the 53 px TikTok crops — 165 puts it at x ≈ 65–877)
const AB0 = { ...P, tx: 0, ty: 300, tz: -1000, d: 48000, az: -62, el: 10, fov: 30, shift: -250, side: 165 };
const AB1 = { d: 47000, az: -48 };
const AB2 = { d: 46000, az: -34, el: 9.5, side: 160 };

/* boucle — POSE0's axis, further back; the push-in keeps one pace (by ratio) across the rewind cue */
const LP0 = { ...POSE0, d: POSE0.d * 1.12, el: POSE0.el + 1 };

export default function fin({ D }) {
  const { tl, st, cut, chip, punch, path, shot } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", pese: "pese3", pris: "pris", balance: "balance", tocta: "tocta",
    vent: "vent", jours: "jours", commentaire: "commentaire", duelA: "duelA", duelB: "duelB",
    like: "like", likeEnd: "like$", abo: "abo", prochain: "prochain", gare: "abo:chaque", aboEnd: "abo$",
    lache: "lache", rattrape: "rattrape", toloop: "toloop", rewind: "rewind",
  });
  const END = window.__EPISODE.duration - 0.07; // (D.loop lands on POSE0 there)

  /* ── CHUTE: « Voilà son secret : un brise-glace ne tape pas la glace. Il pèse dessus. Et pris, il ne force pas : il se balance. » ── */
  cut(t.toverdict, SET.ICE, CH0, {
    ...STAGED, ...L_CH, shok: 0, crowd: 0, heli: 0, line: 0, wind: 0, apart: APART.hook, close: 0.8, wake: 1, run: 3, mood: 0,
    ridge: 0, crest: 0, grip: 0, bend: 0, crack: 0, crush: 0, tumble: 0, straight: 0, push: 0, section: 0, tanks: 0, pump: 0,
    heel: 0, prop: 0.6, bowWater: 0,
  });
  path([[t.toverdict, CH0], [t.pese + 0.3, CH1], [t.balance - 0.3, CH2], [t.tocta, CH3]], { to: "go" });
  st(t.toverdict, t.tocta - t.toverdict, { run: 8 }, "none"); // it goes on, slowly: the ice files by
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.pese - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  punch(t.pas, 0.05);
  // « Il pèse dessus » : the weight, the plate bends… and gives
  st(t.pese - 0.05, 0.35, { push: 1 }, "power2.out");
  st(t.pese, 0.9, { bend: 1 }, "sine.inOut");
  st(t.pese + 0.85, 0.8, { crack: 1 }, "power1.in");
  st(t.pese + 1.3, 1.6, { tumble: 0.6 }, "sine.inOut");
  st(t.pris - 0.1, 0.6, { push: 0.3 }, "sine.inOut");
  // « il se balance » : one side, then the other (the water of the tanks goes with it)
  const swing = t.balance - 0.85;
  st(swing, t.balance - swing, { heel: -4, tanks: -1 }, "sine.inOut");
  st(t.balance, t.tocta - t.balance, { heel: 5, tanks: 1 }, "sine.inOut");

  /* ── COMMENTAIRE 1: « Et qui l'a bloqué, le Xuelong ? Le vent et la marée : six jours, la banquise s'est serrée autour de lui. » ── */
  const toHeli = t.commentaire - 0.12;
  cut(t.tocta, SET.ICE, MAP0, {
    ...STAGED, ...L_MAP, apart: APART.real, run: 0, shok: 1, crowd: 0, heli: 0, line: 1, wind: 0, close: 0.8, wake: 0, mood: 1,
    bend: 0, crack: 0, tumble: 0, push: 0, heel: 0, tanks: 0, prop: 0.3, days: 0,
  });
  path([[t.tocta, MAP0], [t.jours, MAP1], [toHeli, MAP2]], { to: "go" });
  st(t.vent - 0.05, 0.7, { wind: 1 }, "power2.out");
  chip("chip-vent", null, 96, 470, t.vent, t.jours - 0.3);
  st(t.jours, toHeli - 0.35 - t.jours, { days: 6 }, "none");
  st(t.jours, toHeli - 0.2 - t.jours, { close: 1 }, "sine.inOut");
  chip("chip-jours", null, 96, 470, t.jours - 0.05, toHeli - 0.25);

  /* ── COMMENTAIRE 2: « En commentaire : toi, coincé là-bas : le brise-glace… ou l'hélico ? » ── */
  // (apart back to 1 200 on this cut: the map showed only beacons)
  cut(toHeli, SET.ICE, HE0, { ...STAGED, ...L_HE, apart: APART.hook, run: 0, shok: 1, crowd: 1, heli: 1, line: 0, wind: 0, close: 1, wake: 0, mood: 1, prop: 0.3 });
  const toLike = t.like - 0.12;
  path([[toHeli, HE0], [toLike, HE1]], { to: "go" });
  duelCall(tl, { from: t.commentaire + 0.05, word: t.commentaire, aAt: t.duelA, bAt: t.duelB, to: toLike - 0.33, toneA: "veille", toneB: "signal" });

  /* ── LIKE: « Like pour celui qui croit qu'il suffit de pousser plus fort. » — the straight stem crushes, nothing gives ── */
  cut(toLike, SET.ICE, LK0, {
    ...STAGED, ...L_LK, apart: APART.hook, run: 0, shok: 0, crowd: 0, heli: 0, close: 0.9, wake: 0.4, mood: 0,
    crest: 1, straight: 1, push: 1, crush: 0, bend: 0, crack: 0, tumble: 0, prop: 1,
  });
  const toAbo = t.abo - 0.12;
  path([[toLike, LK0], [toAbo, LK1]], { to: "go" });
  st(t.like + 0.25, t.likeEnd - t.like - 0.1, { crush: 1 }, "sine.inOut");
  likeCall(tl, { from: t.like, to: toAbo - 0.3, count: 5, label: (n) => `${n} personnes` });

  /* ── ABONNEMENT: « Abonne-toi : prochain dossier, le télésiège débrayable. À chaque gare, il lâche le câble… puis le rattrape. » ── */
  cut(toAbo, SET.ICE, AB0, {
    ...STAGED, apart: APART.hook, run: 0, shok: 0, crest: 0, straight: 0, push: 0, crush: 0, close: 0.85, wake: 1, mood: 0, prop: 0.6,
  });
  path([[toAbo, AB0], [t.gare, AB1], [t.toloop, AB2]], { to: "go" });
  st(toAbo, t.toloop - toAbo, { run: 8 }, "none"); // it goes, in its own channel
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.gare - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  // the chairlift: the chair comes into the station on the cable · « lâche » the clamp opens, the chair slows ·
  // « rattrape » the clamp closes, the chair leaves with the cable
  const OPEN = "M398 4 L430 38 L462 4";
  const SHUT = "M418 22 L430 38 L442 22";
  tl.fromTo("#next-chair", { x: -300 }, { x: -60, duration: t.lache - t.gare + 0.1, ease: "none" }, t.gare - 0.1);
  tl.to("#next-clamp", { attr: { d: OPEN }, duration: 0.22, ease: "power2.out" }, t.lache);
  tl.to("#next-chair", { x: 30, duration: t.rattrape - t.lache, ease: "power2.out" }, t.lache);
  tl.to("#next-clamp", { attr: { d: SHUT }, duration: 0.16, ease: "power2.in" }, t.rattrape);
  tl.to("#next-chair", { x: 200, duration: t.toloop - 0.38 - t.rattrape, ease: "power2.in" }, t.rattrape);

  /* ── BOUCLE: « Juste au moment où… » — back on the first frame's axis; the floes close as the hook has them close ── */
  cut(t.toloop, SET.ICE, LP0, { ...STAGED, ...FIRST, close: 0.45 });
  // one pace by ratio from the cut to the end: the rewind cue splits it where the time splits
  const k = Math.pow(LP0.d / POSE0.d, (END - t.rewind) / (END - t.toloop));
  shot(t.toloop, t.rewind - t.toloop, { ...POSE0, d: POSE0.d * k, el: POSE0.el + (k - 1) / (LP0.d / POSE0.d - 1) }, "none", LP0.d);
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: POSE0.d * k, ease: "none" });
}
