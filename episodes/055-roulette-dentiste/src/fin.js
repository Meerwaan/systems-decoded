// FIN — la chute, ce que le film doit encore, les trois appels à l'action, le prochain dossier en dernier, la boucle.
// 57,53 (toverdict) → 84,23. Five shots, every one moving (no still frame), each cut a few frames before its sentence:
//   A  57,53  MOUTH, the molar cut open, low     « Ta dent ne craint pas la vitesse. Elle craint la chaleur. Et l'eau
//            n'est pas là que pour rincer : elle refroidit ta dent. » — the title struck (retitle), the front walks to the
//            pulp on « chaleur », the white rinse turns green on « refroidit » and the heat goes back
//   B  63,62  CABINET, the pedal                 « Et s'il lâche la pédale ? L'air se coupe. » — the shoe lifts, the plate
//            tips back, the air's tail leaves the pedal and empties the tube
//   C  65,82  BENCH, the head exploded           « Pas la rotation : elle tourne encore… » — the turbine alone in its blur,
//            slowing down for ≈ 2 s (no dead stop), then the comment's duel while the head closes round it
//   D  73,36  CABINET, from your feet            the like, then the next file — one slow orbit (az 64 → 54) to the loop
//   E  81,96  MOUTH, the water close             « Toujours de l'eau, parce que… » — back to POSE0 and FIRST (D.loop)
// Labels: this act's own ids only (chip-<nom>-f, docs/055-actes-maj.md point 7), one placement per id.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, POSE0, VIEW, STAGED, BENCHED, CABINED, FIRST, BENCH_AT, LOOK } from "./world.js";

const VEILLE = "#5cffb0";
const [, BY] = BENCH_AT;
const LENS = { roll: 0, side: 0, drift: 0.3, dof: 0 };

/** A — the molar cut open, seen low: the bite just under the title, the pulp chamber below it. */
const CH0 = { ...LENS, tx: 1.6, ty: 2.6, tz: 0.5, d: 46, az: -32, el: -2, fov: 40, shift: 30, side: -20 };
/** C — the turbine alone, exploded (its two bearings out to the left), close. */
const ROT0 = { ...LENS, tx: -5, ty: BY + 17, tz: 0, d: 84, az: -36, el: 16, fov: 28, shift: 60, dof: LOOK.dof };
/** B — the pedal, closer and low at the floor: the glass shoe and the plate tipping back read at 270 px (retouche 21/11). */
const PEDAL = { ...VIEW.pedal, tx: -48, ty: 10, tz: 82, d: 170, az: -22, el: 5 };
/** D — the chair from your feet, close on the two of them (the dentist's head, your mouth), both under the top panel
 *  (retouche 21/11: the wide d 580 was a tangle of glass, the like panel over both heads). */
const CHAIR = { ...VIEW.chair, tx: -88, ty: 98, tz: 34, d: 430, az: 64, el: 30, shift: -90, side: 0 };
/** E — the water at the bur, close; the loop pulls back from it to POSE0. */
const LOOP0 = { ...POSE0, tx: 3.2, ty: 5.5, d: 40, az: -30, el: -6, fov: 42, shift: 60 };

export default function fin({ D, world }) {
  const { tl, st, cut, path, punch, chip } = D;
  const { hero, mouth, cabinet } = world;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", chaleur: "chute:chaleur", leau: "chute:l'eau",
    rincer: "chute:rincer", refroidit: "chute:refroidit",
    tocta: "tocta", lache: "comment:lâche", pedale: "comment:pédale", lair: "comment:l'air",
    torotation: "torotation", rotation: "comment:rotation", tourne: "comment:tourne", encore: "comment:encore",
    toduel: "toduel", glace: "comment:glace", froid: "comment:froid",
    tolike: "tolike", like: "like", ami: "like:ami", dentiste: "like:dentiste", likeEnd: "like$",
    toabo: "toabo", abo: "abo", prochain: "abo:prochain", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind",
  });

  /* ── A · LA CHUTE — « Ta dent ne craint pas la vitesse. Elle craint la chaleur. » ── */
  cut(t.toverdict, SET.MOUTH, CH0, {
    ...STAGED, section: 1, lift: 0, bite: 0.6, lean: 24, spin: 0.5, air: 1, spray: 1, mist: 1, cool: 0, carry: 0,
    dust: 1, safe: 0, heat: 0, spot: 0, hot: 0, mood: 0, gauge: 0.25,
    litNozzles: 0.6, litRotor: 0, litBur: 0, litBearings: 0, litEnamel: 0, litDentin: 0, litPulp: 0,
  });
  path([
    [t.toverdict, CH0],
    [t.chaleur, { az: -26, d: 43 }],
    [t.refroidit, { az: -20, el: 0, d: 41 }],
    [t.tocta - 0.02, { az: -15, d: 40 }],
  ]);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.chaleur - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.pas);
  tl.to("#hud-count", { opacity: 0.25, duration: 0.25, ease: "sine.out" }, t.pas); // the speed is not the threat
  // « la chaleur »: the front crosses the enamel into the dentin, the nerve starts to redden
  st(t.chaleur, 0.9, { heat: 0.62, hot: 0.35, spot: 0.25 }, "power2.out");
  chip("chip-pulpe-f", mouth.A.dentin, -60, 60, t.chaleur, t.tocta - 0.5);

  /* « Et l'eau n'est pas là que pour rincer : elle refroidit ta dent. » */
  chip("chip-eau-f", hero.A.jet, 70, 60, t.leau, t.tocta - 0.5);
  st(t.leau + 0.1, t.refroidit - t.leau - 0.1, { heat: 0.8, hot: 0.6 }, "sine.inOut"); // the heat keeps walking while it rinses
  st(t.rincer, 0.8, { dust: 0.4 }, "sine.inOut"); // the white water carries the dust away
  st(t.refroidit, 0.5, { cool: 1 }, "sine.out"); // the rinse turns green: it cools
  st(t.refroidit, 0.9, { heat: 0, hot: 0, spot: 0 }, "power2.out");
  st(t.refroidit + 0.1, 0.6, { safe: 1 }, "power2.out");
  tl.to("#chip-pulpe-f", { color: VEILLE, duration: 0.3, ease: "sine.out" }, t.refroidit);
  punch(t.refroidit, 0.06, { up: 0.08, hold: 0.2, down: 0.45 });

  /* ── B · « Et s'il lâche la pédale ? L'air se coupe. » ── */
  cut(t.tocta, SET.CABINET, PEDAL, { ...CABINED, room: 0.4, press: 1, foot: 1, air: 1, calm: 0.6, mood: 0, spin: 0.5, spray: 1, mist: 1, cool: 1 });
  path([
    [t.tocta, PEDAL],
    [t.torotation - 0.02, { az: -16, el: 7, d: 160 }],
  ]);
  st(t.lache, 0.45, { foot: 0 }, "power2.out"); // the shoe lifts…
  st(t.lache + 0.05, 0.4, { press: 0 }, "power2.out"); // …and the plate tips back up
  chip("chip-pedale-f", cabinet.A.pedal, -200, 330, t.pedale, t.torotation - 0.14);
  st(t.lair, t.torotation - t.lair, { air: 1.24 }, "none"); // the air's tail leaves the pedal and empties the tube
  chip("chip-coupe-f", cabinet.A.tube, -150, -90, t.lair, t.torotation - 0.14); // left of the tube: clear of the app's right crop

  /* ── C · « Pas la rotation : elle tourne encore une fraction de seconde, parfois plus. » ── */
  cut(t.torotation, SET.BENCH, ROT0, { ...BENCHED, explode: 1, skin: 0, spin: 0.5, turn: 0, air: 1.4, litRotor: 0, litBur: 0, litBearings: 0, litNozzles: 0, mood: 0 });
  tl.to("#hud-count", { opacity: 1, duration: 0.3, ease: "sine.out" }, t.torotation); // the turns, falling
  st(t.torotation, 1.0, { air: 2 }, "none"); // the last of the air leaves the cups: nothing drives the wheel
  st(t.torotation, 2.9, { spin: 0 }, "power2.out"); // a long blurred tail: the cups come out of the blur on « encore »
  st(t.tourne - 0.2, 3.6, { turn: 1.4 }, "power2.out"); // the last slow turns, slowing: no dead stop
  st(t.rotation, 0.4, { litRotor: 0.5 }, "sine.out");
  st(t.toduel, 0.6, { litRotor: 0 }, "sine.inOut");
  chip("chip-turbine-f", hero.A.rotor, -90, 150, t.rotation, t.tourne - 0.1);
  chip("chip-encore-f", hero.A.rotor, -225, 150, t.tourne, t.toduel - 0.18);

  /* « En commentaire : son sifflement te glace… ou te laisse froid ? » — the head closes round its wheel */
  path([
    [t.torotation, ROT0],
    [t.encore, { az: -41, d: 80 }],
    [t.toduel, { az: -46, el: 18, d: 78 }],
    [t.glace, { tx: 2, ty: BY + 15, d: 102, az: -42, el: 14, shift: -200, dof: 0 }], // the head's top clear of the duel panel
    [t.tolike - 0.02, { az: -34, d: 120 }],
  ]);
  st(t.toduel + 0.1, 2.6, { explode: 0 }, "sine.inOut");
  duelCall(tl, { from: t.toduel, aAt: t.glace, bAt: t.froid, to: t.tolike - 0.3, toneA: "signal", toneB: "veille" });

  /* ── D · LIKE « pour ton ami qui a peur du dentiste », then the next file — one slow orbit ── */
  cut(t.tolike, SET.CABINET, CHAIR, {
    ...CABINED, room: 1, press: 1, foot: 1, air: 1, spin: 0.5, spray: 1, mist: 1, cool: 1, calm: 1, mood: 0,
    fx: -90, fy: 100, fz: 35, fs: 70, // the light on the two heads, not on the whole chair
  });
  path([
    [t.tolike, CHAIR],
    [t.toloop - 0.02, { az: 54 }],
  ]);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  chip("chip-toi-f", cabinet.A.mouth, -60, 80, t.ami, t.toabo - 0.12); // under your head, clear of the app's buttons
  chip("chip-dentiste-f", cabinet.A.dentist, -390, 105, t.dentiste, t.toabo - 0.12); // left of his head, under the like panel
  // « Abonne-toi : prochain dossier… » — classified, and last: nothing of the subject comes back after it
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ── E · « Toujours de l'eau, parce que… » — the water close, then back to the first frame ── */
  cut(t.toloop, SET.MOUTH, LOOP0, { ...FIRST, spray: 1, mist: 1, cool: 1, litNozzles: 1, heat: 0, hot: 0, spot: 0 });
  // one long glide back (≈ 2 s instead of a push then a 1,3 s pull: the most jerky move of the film, qa 21,4 at 83,8)
  D.loop({ at: t.toloop, rewindAt: t.toloop + 0.3, fromD: LOOP0.d });
}
