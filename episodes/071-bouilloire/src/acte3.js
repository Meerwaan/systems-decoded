// 03 · RÉPONSE — from « Zéro. » to « Elle se tait. » (tozero → toverdict). The climax.
// In cuts, a shot per breath. Every cut is laid a few frames before its sentence, its pose is complete and so is its
// state ({ ...STAGED, … }): nothing is inherited from the act before.
//
//   46.03  cut → the dry cuve from above (the body in glass): the last drop dances on the bare plate and goes; the giant
//          « 0 % d'eau » holds the top slot, the plate is framed under it.
//   48.20  cut → under the plate (`inside`): the element, the plate that reddens, the current still flowing (veille dashes)
//          — « plus rien ne refroidit… donc le fond surchauffe ».
//   51.98  cut → the safety against the floor, from az ≈ 50 (the cup, the ceramic block, the bronze blade). ONE move
//          (D.path) closes on it while the voice names it; « Il lâche » snaps the blade down IN the frame (no cut on the
//          climax — recette-actes « Le moment fort se voit en entier »), then it backs off as the plate goes dark.
//   60.26  cut → the whole kettle, solid, in its sun: « Elle se tait » (its light goes out, the last steam dies).
// The colours: the plate and the element are the threat (signal, `hot`); the safety is veille only when the voice names
// it and once it has won. At the snap, the green is OFF and the heat is past its peak bloom: the metal of the cup, the
// blade and the open gap read — not a blur of red and green.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED } from "./world.js";

/* ── the poses (found on planches, .cache/planches/071/acte3/) ── */
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the dry cuve from above, the body in glass: the bare plate and its red ring, the last drop on it — framed LOW (shift
// −150), under the giant figure (bouilloire journal: from below, el −10, the camera is under the plate and sees nothing)
const DRY0 = { ...P, tx: 0, ty: 5, tz: 0, d: 46, az: -30, el: 50, fov: 36, shift: -150 };
const DRY1 = { d: 35, az: -16, el: 41, shift: -120 };
// under the plate, from the side of the safety's bracket: the plate's underside and the element, wide
const UNDER0 = { ...P, tx: 3, ty: 4, tz: 1.5, d: 31, az: -8, el: -6 };
const UNDER1 = { d: 27, az: 4 };
const UNDER2 = { d: 24, az: 14, el: -5 };
// the safety, from az ≈ 40 (the cup under the plate, the ceramic block, the blade that drops — the gesture reads best
// from here: az 14 hides the blade behind the bracket, az 70 shows it edge-on). Closer and closer to the snap.
// (retouche 09/12) closer and nearer the plate's level (el −2, not −5: the red underside was a full-width band at the top)
const SAFE0 = { ...P, tx: 4.0, ty: 3.5, tz: 3.2, d: 12, az: 50, el: -2, shift: 150 }; // the picture up: the red underside half out under the header
const SAFE1 = { d: 11.2, az: 47 };
const SAFE2 = { d: 10.4, az: 44 };
// « Il chauffe. Il lâche. »: a cut in the axis onto the contacts, big — the blade drops and the spark flies in the frame
// (the climax had the same picture from 52 to 58: the safety at d 14 → 9 on one slow path)
const CONTACT = { ...P, tx: 4.5, ty: 3.45, tz: 3.3, d: 6.6, az: 41, el: -2, shift: 150 };
const SNAP = { d: 6, az: 38 };
// the pull-back: the plate cools, the safety lit veille, then the whole kettle, solid, in its sun
const BACK = { d: 12, az: 30, el: -4 };
const CALM0 = { ...P, ...VIEW.sunlit, d: 96 };
const CALM1 = { d: 104, az: -42 };

export default function acte3({ D }) {
  const { tl, st, cut, path, jolt, punch, chip, blip } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero", goutte: "goutte", evapore: "zero:évapore",
    tounder: "zero:Plus-0.11", resist: "zero:résistance", donc: "zero:donc", surchauffe: "surchauffe",
    toreponse: "reponse-0.12", attend: "reponse:attend", fusible: "reponse:fusible", il: "reponse:Il",
    chauffe: "chauffe", trigger: "trigger", lache: "reponse:lâche", courant: "courant", coupe: "reponse:coupé",
    elle: "reponse:Elle", toelle: "reponse:Elle-0.12", tait: "tait", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);
  // The current is not drawn in this act (`current` 0: the dark wires stay, without their veille dashes): at this
  // distance the dashes are bars of neon across the frame (planche p2). « Le courant est coupé » is shown by what it
  // feeds — the element and the plate going dark — and by the safety that lights veille.
  const HERE = { ...STAGED, see: 1, water: 0, boil: 0, lost: 0, lid: 0.12, rocker: 1, drop: 1, disc: 0, warm: 0, trip: 0, current: 0, jet: 0, you: 0, leave: 0 };

  /* ── « Zéro. La dernière goutte s'évapore. » ── */
  cut(t.tozero, SET.SCENE, DRY0, { ...HERE, inside: 0, water: 0.03, boil: 0.15, steam: 0.15, hot: 0.55, drop: 0 });
  path([[t.tozero, DRY0], [t.tounder, DRY1]]);
  st(t.tozero, 0.45, { water: 0, boil: 0 }, "sine.out");
  st(t.goutte - 0.4, t.tounder - t.goutte + 0.1, { drop: 1 }, "sine.inOut"); // the bead dances, shrinks, is gone before the cut
  st(t.tozero, t.tounder - t.tozero, { hot: 0.75 }, "sine.in");
  jolt(t.zero, 0.5);
  keyFigure(tl, { at: t.tozero + 0.24, hideAt: t.tounder - 0.3, value: 0, from: 9, count: 0.18, unit: "pour cent d'eau", kicker: "Il reste", tone: "signal" });

  /* ── « Plus rien ne refroidit la résistance, donc le fond surchauffe. » ── */
  cut(t.tounder, SET.SCENE, UNDER0, { ...HERE, inside: 1, steam: 0.15, hot: 0.75 });
  path([[t.tounder, UNDER0], [t.donc, UNDER1], [t.toreponse, UNDER2]]);
  st(t.resist - 0.2, t.surchauffe - t.resist + 0.4, { hot: 1 }, "sine.inOut");
  chip("chip-fond", null, 96, 470, t.surchauffe - 0.05, t.toreponse - 0.12);

  /* ── « Mais contre le fond, une deuxième pièce attend… Il chauffe. Il lâche. Le courant est coupé. Elle se tait. » ── */
  // ONE move from the cut to the end of the act: no cut on the climax, the snap happens in the frame
  cut(t.toreponse, SET.SCENE, SAFE0, { ...HERE, inside: 1, steam: 0.15, hot: 0.8, litSafety: 0 });
  // (retouche 09/12) no veille on « attend » any more: with the red plate it made two neons at once (54.5–57); the label
  // names it, the green comes once, when it has won (« coupé »)
  const contactCut = t.il - 0.12;
  path([
    [t.toreponse, SAFE0],
    [t.attend, SAFE1],
    [contactCut, SAFE2],
  ], { to: "go" });
  chip("chip-securite", null, 96, 470, t.fusible - 0.9, contactCut - 0.04);
  cut(contactCut, SET.SCENE, CONTACT, {});
  path([[contactCut, CONTACT], [t.trigger, SNAP], [t.toelle, BACK]], { to: "go" });
  // « Il chauffe »: the heat climbs — the cup, the blade and the contacts read in their metal
  st(t.il, t.trigger - t.il, { hot: 0.9 }, "sine.in");
  // « Il lâche »: the snap, in the frame — the blade drops, the camera takes the knock, a flash under 0.08
  st(t.trigger, 0.33, { trip: 1 }, "none");
  jolt(t.trigger, 0.9);
  blip("#flash", t.trigger, 0.07, 0.03, 0.35);
  punch(t.lache, 0.06);
  // « Le courant est coupé »: the element and the plate die out, the safety is the system that won
  st(t.trigger + 0.25, t.toelle - t.trigger - 0.25, { hot: 0.12 }, "sine.out");
  st(t.coupe - 0.15, 0.35, { mood: 0, litSafety: 0.6 }, "sine.inOut");
  chip("chip-coupe", null, 96, 470, t.courant - 0.05, t.toelle - 0.15);
  // « Elle se tait »: a cut to the whole kettle, solid, calm in its sun — its light goes out, the last steam dies.
  // (A pull-back from the safety to here crossed the glass body: half a second of haze. A cut is cleaner.)
  cut(t.toelle, SET.SCENE, CALM0, { ...HERE, see: 0, inside: 0, drop: 1, steam: 0.15, hot: 0.12, trip: 1, mood: 0, litSafety: 0 });
  path([[t.toelle, CALM0], [t.toverdict, CALM1]], { to: "go" });
  st(t.tait - 0.1, 0.06, { rocker: 0 }, "none");
  st(t.toelle, t.toverdict - t.toelle, { steam: 0 }, "sine.out");
}
