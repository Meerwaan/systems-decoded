// 03 · RÉPONSE — tozero (50.24) → tochute (65.51): « Zéro », your hand goes to the shell, four accidents in five; the
// hand stops, the engine off, you do not move it, the call, the démineurs; far from everything, it goes — and the blast
// runs on under « Voilà le piège » until fin.js cuts to the bench.
// In cuts, one shot per breath, each cut laid 0.1–0.15 s before its sentence, its pose complete and its state complete
// ({ ...HERE, … }, built on STAGED): nothing is inherited from acte2b (which leaves the shell buried, `sink` 40, `cut` 1).
//
// EXACTITUDE: your hand stops 6 cm off the rust and never touches it (`reach` ≤ 1: tracteur.js stops it there); no lock
// moves (`setback`, `swing` 0); at the site it is the démineurs' charge (`donor`) that goes first — the blast starts
// on the donor, the shell's own charge (`burst`) a few hundredths later, set off by it; the striker never fires; no
// place is named, no chip at the site.
// Point 7 of the 064 standard: the climax is the biggest, most mobile, brightest shot of the film — ONE move with no
// cut from the pit (the shell and the charge against it) up and back over the bare plain as the wire runs away
// (« loin de tout »), the column rising into a frame already wide, the camera taking the blow and still climbing.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED } from "./world.js";

/* ── the poses (found with `look`) ── */
const P = { fov: 36, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the shell big in its furrow, seen from beyond it: you crouch behind it, your hand coming down from the top
// (retouche 09/12: from az 150 your standing glass shins read as « two tubes with balls » over a small shell → from
// above, the rusty shell alone on the soil, your hand coming into the frame from the top)
const YOU0 = { ...P, tx: 0, ty: 12, tz: 2, d: 130, az: 15, el: 50, shift: 0 };
const YOU1 = { ...YOU0, d: 118, az: 22 };
// the hand above the rust, under the giant figure: the subject held low (y 800–1160)
const HAND0 = { ...P, ...VIEW.hand, tx: 2, ty: 12, tz: 2, d: 118, az: 30, el: 22, shift: 0 };
const HAND1 = { ...HAND0, d: 108, az: 38 };
// the hand stopped, lower, from the fuse's side: the gap between the fingers and the rust
// (retouche 09/12: az 45 el 8 put the plough's dark plates and your glass leg in the frame → from above, the soil behind)
const STOP0 = { ...P, tx: 2, ty: 12, tz: 2, d: 85, az: 0, el: 40, shift: 0 };
const STOP1 = { ...STOP0, d: 80, az: 5 };
// the tractor against the sun, its cab, its exhaust: you back at the wheel, the smoke dies
const CAB0 = { ...P, tx: -320, ty: 150, tz: -20, d: 1100, az: 25, el: 3, shift: 40 };
const CAB1 = { ...CAB0, d: 1040, az: 21 };
// ONE shot for « Tu ne le déplaces pas. Tu préviens… »: close on you and the shell, you stand up, the stake goes in;
// the camera pulls back as you take two steps back, phone at your ear — the shell and its stake at your feet
// (retouche 09/12: from az 54 the tractor and its plough stood behind you — clutter → from above, the soil behind: the
// shell, its stake and pennant, you stepping back at the edge)
const STILL0 = { ...P, tx: 5, ty: 8, tz: 0, d: 220, az: -10, el: 50, fov: 38, shift: 40 };
const CALL1 = { ...P, tx: 0, ty: 10, tz: 8, d: 270, az: -4, el: 52, fov: 38, shift: 40 };
// the démineurs walking in from their van (VIEW.squad)
const SQUAD0 = { ...VIEW.squad };
const SQUAD1 = { ...VIEW.squad, d: 740, az: -4 };
// the site: the pit, the charge against the shell (VIEW.pit) → up and back over the bare plain → the column (VIEW.blast)
const PIT = { ...VIEW.pit };
const RISE = { tx: 0, ty: 20, tz: 0, d: 440, el: 24, dof: 0 };
const WIDE = { tx: 0, ty: 430, d: 1900, az: 30, el: 2, fov: 46, shift: 0 };
const BLAST = { ...VIEW.blast, az: 24 };

/* ── the state ── */
// the field as this act finds it: the shell in its furrow at the hook's depth, solid and rusty, locks engaged
const HERE = { ...STAGED, sink: 0, rust: 1, age: 0, warn: 0.3, advance: 0, engine: 1, you: 1, reach: 0, call: 0, stake: 0, squad: 0, spray: 0 };

export default function acte3({ D }) {
  // (10/12, Merwan: « plein de vibrations… quand elles sont inutiles on n'en veut pas, ça fait slop IA ») — no punch-in, no shake on a word
  const { tl, cut, shot, st, path } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", reflexe: "reflexe", sortir: "sortir", fig: "fig4sur5", touche: "touche",
    toreponse: "toreponse", stops: "stops", coupes: "coupes", moteur: "reponse:moteur", deplaces: "deplaces",
    previens: "previens", mairie: "reponse:mairie", demineurs: "demineurs", chargent: "reponse:chargent",
    loin: "loin", tout: "reponse:tout", trigger: "trigger", tochute: "tochute",
  });
  const tMoteur = t.coupes - 0.12; // « Tu coupes le moteur »: the cut in the breath before « Tu »
  const tStill = t.deplaces - 0.37; // « Tu ne le déplaces pas »
  const tCall = t.previens - 0.23; // « Tu préviens… »
  const tSquad = t.demineurs - 0.2; // « Les démineurs… »
  const tPit = t.loin - 0.17; // « Et loin de tout… »
  setAct(tl, 3, t.zero);

  /* 50.24 « Zéro. Ton premier réflexe : le sortir de là » — you beside it, your hand already going */
  cut(t.tozero, SET.FIELD, YOU0, { ...HERE });
  shot(t.tozero, t.fig - 0.14 - t.tozero, YOU1, "sine.inOut");
  st(t.tozero + 0.25, t.fig - 0.2 - t.tozero - 0.25, { reach: 0.7 }, "sine.inOut"); // crouched by « réflexe »

  /* 53.10 « Quatre accidents sur cinq, c'est quelqu'un qui l'a touché » — the hand over the rust, under the figure;
     the steel turns to glass: the old explosive in grains, signal */
  const tHand = t.fig - 0.14;
  cut(tHand, SET.FIELD, HAND0, { ...HERE, reach: 0.7 });
  shot(tHand, t.toreponse - tHand, HAND1, "sine.inOut");
  keyFigure(tl, { at: t.fig - 0.14, hideAt: t.toreponse - 0.26, value: 4, count: 0, unit: "accidents sur cinq", kicker: "Manipulation", tone: "signal" });
  st(tHand + 0.2, 0.4, { xray: 1 }, "power2.out");
  st(tHand + 0.5, 1.4, { age: 1 }, "sine.inOut");
  st(t.touche - 0.6, 0.6, { reach: 1 }, "power2.out");

  /* 55.95 « Ta main s'arrête » — the same hand, lower, from the other side: it holds; the clock stops (main.js) */
  cut(t.toreponse, SET.FIELD, STOP0, { ...HERE, reach: 1 });
  shot(t.toreponse, tMoteur - t.toreponse, STOP1, "sine.inOut");
  D.chip("chip-stop", null, 96, 470, t.stops - 0.02, tMoteur - 0.16);

  /* 57.00 « Tu coupes le moteur » — back at the wheel: the smoke dies, the ripples stop */
  cut(tMoteur, SET.FIELD, CAB0, { ...HERE, you: 0 });
  shot(tMoteur, tStill - tMoteur, CAB1, "sine.inOut");
  st(t.moteur, 0.5, { engine: 0 }, "power2.out");

  /* 57.95 « Tu ne le déplaces pas » — the shell untouched in its furrow; you stand up beside it, the stake goes in */
  cut(tStill, SET.FIELD, STILL0, { ...HERE, engine: 0, reach: 0.5 });
  shot(tStill, tSquad - tStill, CALL1, "sine.inOut");
  st(tStill + 0.05, 0.45, { reach: 0 }, "power2.out");
  st(t.deplaces + 0.08, 0.5, { stake: 1 }, "power2.out");

  /* 59.16 « Tu préviens la mairie ou la gendarmerie » — two steps back, phone at your ear (the same shot) */
  st(tCall - 0.1, 1.3, { call: 1 }, "sine.inOut"); // (retouche 09/12: 0.6 s, two fast steps → the jolt at 59.4)
  D.chip("chip-mairie", null, 560, 470, t.mairie - 0.1, tSquad - 0.16);

  /* 61.00 « Les démineurs s'en chargent » — they walk in from their van; the relief starts here (mood 0) */
  cut(tSquad, SET.FIELD, SQUAD0, { ...HERE, engine: 0, stake: 1, call: 1, squad: 0.45, mood: 0 });
  shot(tSquad, tPit - tSquad, SQUAD1, "sine.inOut");
  st(tSquad, tPit - tSquad, { squad: 1 }, "none");
  D.chip("chip-demineurs", null, 96, 470, t.demineurs + 0.05, tPit - 0.14);

  /* 62.35 « Et loin de tout… il part » — the site: ONE move, no cut, until fin.js cuts to the bench */
  cut(tPit, SET.FIELD, PIT, { ...HERE, site: 1, tractor: 0, engine: 0, you: 0, donor: 0.35, mood: 0, warn: 0 });
  path([[tPit, PIT], [t.tout, RISE], [t.trigger - 0.08, WIDE], [t.tochute, BLAST]], { from: "go", to: "go" });
  st(tPit + 0.12, t.tout + 0.15 - tPit - 0.12, { donor: 1 }, "sine.inOut"); // the wire runs away, far
  // the démineurs' charge first (the column starts on it), the shell's own a few hundredths later, set off by it
  st(t.trigger, 2.5, { blast: 1 }, "none");
  st(t.trigger + 0.04, 0.3, { burst: 1 }, "power2.out");
  D.jolt(t.trigger + 0.04, 0.3, 0.6); // the blast, softer (10/12)
}
