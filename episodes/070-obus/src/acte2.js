// 02 · AUTOPSIE (1/2) — tobench (13.14) → tosection (28.53): « Alors… on l'ouvre. », the exploded view along the axis,
// then ONE glide along the column, piece by piece as the voice names them, down to the heart (the locks).
// docs/070-actes.md « acte2.js », docs/recette-actes.md « L'ouverture ». The bench, `tilt` 50 the whole act: the axis
// runs diagonal (lower left → upper right), the exploded column fits the width.
//
//   13.14  cut to the bench: the shell whole, solid, rusted, three quarters on its halo — still through « Alors… on l' »
//   14.16  « l'ouvre » : `explode` 0 → 1 linear over 1.4 s (model.js eases every piece power3.out in its own window: the
//          fuse unscrews and leaves FIRST, on the word, then the clamshell, the band, the charge, relay, detonator,
//          striker, the locks last — ≈ 0.11 s apart). The camera pulls back (sine.inOut, from 13.66) as the column
//          grows: no piece leaves 440–1160 (retouche 09/12, board .cache/planches/070/ouverture-v2.jpg).
//   15.56  « corps » → 16.64 « explosif » → 18.88 « fusée » → 20.72 percuteur → 21.60 détonateur → 22.72 relais →
//          23.16–24.30 the fire runs striker → detonator → relay → charge → 25.4 the heart (CLOSE), « cœur » 25.56.
//
// EXACTITUDE: the locks stay ENGAGED all act (`setback` 0, `swing` 0 from BENCHED; nothing here moves them). No
// figure of turns on screen.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, onAxis } from "./world.js";

const TILT = 50;
const at = (s) => {
  const [tx, ty, tz] = onAxis(s, TILT);
  return { tx, ty, tz };
};
const BASE = { roll: 0, side: 0, drift: 0.3, dof: 0, fov: 28 };
// « Alors… » : the shell whole on ≈ 65 % of the width, lifted (shift) so that its base stays above the captions
const WHOLE = { ...BASE, ...at(16), d: 125, az: -25, el: 12, shift: 120 };
// the column apart (≈ 44 cm since the retouche of 09/12), tip to base inside 440–1180, close
// (retouche 09/12, qa « plage lente » 14.5–17: the camera stopped at the settle; now the recul turns on slowly, az
// −25 → −28 → −40, one path with no stop from « on l' » to « explosif »)
const EXPLODED = { ...BASE, ...at(20), d: 194, az: -33, el: 14, shift: 140, side: 35 };
// the glide (D.path): one key per named piece; each key turns 6–12° from the one before
// (targets follow the pieces' lifts in model.js: fuse 11.9, relay 2.2, locks 3.2, striker 5.65)
const BODY = { ...at(18), d: 165, az: -40, el: 13, shift: 70, side: 30 }; // « plein d'explosif »: the clamshell, the charge
const FUSE = { ...at(39), d: 55, az: -16, el: 8, shift: 60 }; //              « la fusée »
const STRIKER = { ...at(33.7), d: 40, az: -22, el: 9, shift: 60 }; //         « un percuteur » (the detonator follows)
const RELAY = { ...at(26.7), d: 42, az: -32, el: 10, shift: 60 }; //          « un relais »
const CHAIN = { ...at(29), d: 70, az: -24, el: 12, shift: 80, side: 40 }; //  the fire: striker → … → the charge
const HEART = { ...VIEW.heart, ...at(31.8) }; //                               « le cœur » (CLOSE, dof): the locks, lifted 3.2
const HEART_OUT = { az: -42, el: 13, d: 22 }; //                               the slow orbit to the cut

export default function acte2({ D, world, co }) {
  // (10/12, Merwan: « plein de vibrations… quand elles sont inutiles on n'en veut pas, ça fait slop IA ») — no punch-in, no shake on a word
  const { cut, st, path, tl } = D;
  const A = world.hero.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode", corps: "corps", explosif: "explosif", fusee: "fusee",
    allumage: "eclate:allumage", percuteur: "percuteur", detonateur: "detonateur", relais: "relais", passe: "eclate:passe",
    charge: "charge", entre: "eclate:entre", coeur: "coeur", verrous: "verrous", tir: "tir", tosection: "tosection",
  });
  setAct(tl, 2, t.ouvre);

  /* ── 1 · « Alors… on l' » : the cut, then nothing moves but the pose's drift */
  cut(t.tobench, SET.BENCH, WHOLE, { ...BENCHED, tilt: TILT, rust: 1, warn: 0, xray: 0, age: 0 });

  /* ── 2 · « l'ouvre » : the cascade along the axis, and the camera that goes with the fuse */
  st(t.explode, 1.4, { explode: 1 }, "none");
  // the recul (sine.inOut) eases in during « on l' » so that it already runs when the fuse leaves on the word: the fuse
  // (its own window, the whole cascade) never leaves 440–1160 (projected: .cache/planches/070/retouche/p2.mjs)
  const settle = t.explode + 1.4;
  // the heart lights the moment the locks settle (the last piece): the brightest thing in the frame
  st(t.explode + 1.15, 0.35, { litLocks: 1 }, "power2.out");
  st(t.fusee - 0.9, 0.5, { litLocks: 0 }, "sine.inOut");

  /* ── 3 · the glide down and up the column, one key per piece the voice names */
  path(
    [
      [t.explode - 0.5, WHOLE],
      [settle, EXPLODED],
      [t.explosif + 0.36, BODY],
      [t.fusee + 0.02, FUSE],
      [t.percuteur, STRIKER],
      [t.relais, RELAY],
      [t.charge, CHAIN],
      [t.coeur - 0.16, HEART],
      [t.tosection, HEART_OUT],
    ],
    { from: "rest", to: "go" },
  );

  // the part the voice names lifts its light (ink); the one before goes down
  const lit = (key, from, to) => {
    st(from - 0.04, 0.3, { [key]: 1 }, "power2.out");
    st(to, 0.3, { [key]: 0 }, "sine.inOut");
  };
  lit("litBody", t.corps, t.explosif - 0.1);
  lit("litCharge", t.explosif, t.fusee - 0.3);
  lit("litFuse", t.fusee, t.percuteur - 0.15);
  lit("litStriker", t.percuteur, t.detonateur - 0.1);
  lit("litDet", t.detonateur, t.relais - 0.1);
  lit("litRelay", t.relais, t.charge + 0.2);

  // the callouts, one at a time, left and right of the diagonal (never on each other, never over the column)
  // L: the label ends at x 300, its leader comes from the right; R: it starts at x 700, its leader comes from the left
  const call = (title, anchor, side, y, from, to) => {
    const c = side === "L" ? co.add({ title, x: 300, y, align: "end", anchor }) : co.add({ title, x: 700, y, anchor });
    c.show(tl, from - 0.55); // the text is in when the word sounds (it fades in from 0.26 s after the dot, over 0.32 s)
    c.hide(tl, to);
  };
  call("Corps", A.shellUp, "L", 700, t.corps, t.explosif - 0.2);
  call("Explosif", A.chargeFront, "R", 1090, t.explosif, t.fusee - 0.45);
  call("Fusée", A.fuse, "L", 600, t.fusee, t.percuteur - 0.3);
  call("Percuteur", A.striker, "R", 1060, t.percuteur, t.detonateur - 0.2);
  call("Détonateur", A.det, "L", 600, t.detonateur, t.relais - 0.2);
  call("Relais", A.relay, "R", 1090, t.relais, t.charge + 0.3);

  /* ── 4 · « qui passe le feu à la charge » : the fire runs down the chain, then goes while the camera dives */
  st(t.passe, t.charge + 0.3 - t.passe, { fire: 1 }, "none");
  // the fire is NOT wound back (its head would run up the chain again, through the locks): it goes in one stroke at
  // the fastest of the dive, the charge already leaving the frame (board 24.6 / 25.1)
  st(t.charge + 0.6, 0.04, { fire: 0, litCharge: 0 }, "none");

  /* ── 5 · « Et entre eux… le cœur : des verrous qui ne s'ouvrent qu'au tir » — the locks, engaged, the brightest */
  st(t.coeur - 0.04, 0.4, { litLocks: 0.85 }, "power2.out"); // not 1: the arms and the sleeve keep their edges
  D.chip("chip-coeur", null, 96, 470, t.coeur, t.tosection - 0.25);
  st(t.tosection - 0.32, 0.24, { litLocks: 0 }, "sine.inOut");
}
