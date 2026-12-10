// DOSSIER 070 — 01 MENACE : accroche, promesse, scène (0 → tobench 13.14). Four cuts, each a few frames before its
// sentence: two in the promise (5.58, 8.38), two in the scene (10.12, 11.22).
//
// THE HOOK (0 → 5.24). The first frame is POSE0 / FIRST (B1 « flanc »): low on the flank, the rusty shell on the golden
// horizon, the share's point on the ogive, the spray of clods flying against the sky. It moves on frame 1 BY ITS
// SUBJECT: the clods fall back (`spray` 1 → 0.15), the shell rocks under the blow and settles (`heave` 1 → 0) — and the
// camera is already travelling (a path that leaves at speed). The title card holds the top slot until 5.24: the shell
// stays framed under it (shift < 0).
//   « Ta charrue heurte un obus »         a slow push; the punch on « obus »
//   « Cent ans sans exploser… »           the camera slides up the shell to its nose; on « exploser » the steel turns to
//                                         glass (`xray`): inside, the charge and the fuse INTACT, the locks closed
//   « c'est pour ça qu'il peut encore partir »   close on the fuse; the steel back solid; the fuse pulses signal on « partir »
// THE PROMISE (5.71 → 9.48). Cut: another shell elsewhere in the field rises out of the stubble in the low sun
// (`others`), « ≈ 500 tonnes par an » alone in the top slot, the shell under it. Cut before « Pourquoi le tien »: OURS
// again, the share over it, its fuse still pulsing (« ne s'éteint pas » — punch).
// THE SCENE (10.25 → 12.50). Cut before « Ton moteur »: the tractor in contre-jour, you behind the cab's glass (the
// header reads « Moteur · Tourne »), a push. Cut before « ton soc »: the flank, the share against the ogive, a knock and
// clods on « soc », the punch on « acier », and one move into the fuse (≈ 55 % of the width), the nose up to the right —
// act 2 cuts to the bench on the same diagonal.
//
// EXACTITUDE: nothing arms the shell — `setback` and `swing` stay 0 all act; the knock of the share only rocks the shell
// (`heave`) and throws earth (`spray`).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { POSE0, LOOK, inField, HIT } from "./world.js";

const CLOSE = { dof: LOOK.dof };
const tgt = (p) => ({ tx: p[0], ty: p[1], tz: p[2] });

/* ── the poses ── */
const P = { roll: 0, side: 0, drift: 0.3, dof: 0 };
// the hook: POSE0, a slow push with a turn toward +az (−az brings the plough's dark plates in: never that way)
const PUSH = { d: 98, az: -9, el: 3 };
// up the shell to its nose, still under the title card (shift < 0: the shell under the title, y > 900)
const NOSE0 = { ...tgt(inField(24)), d: 62, az: 6, el: 4, fov: 36, shift: -150, side: 40 };
const NOSE1 = { ...tgt(inField(31)), d: 44, az: 19, el: 5, fov: 32, shift: -110, side: 0, ...CLOSE };
const NOSE2 = { d: 40, az: 22, el: 5, shift: -90 }; // the title has gone; the move runs on into the cut
// THE PROMISE: three other shells, elsewhere in the field (FIELD.others[12], [1], [13], on one line toward the sun),
// rising out of the stubble in the low sun; low (el 8) so all three sit under the giant figure, the big one in front.
// A slow push while the figure holds. (retouche 09/12: el 20 put the two far ones under the figure)
const FAR0 = { ...P, tx: 470, ty: 15, tz: -120, d: 540, az: 30, el: 8, fov: 36, shift: -70 };
const FAR1 = { d: 500, az: 26, el: 7 };
// « Pourquoi le tien… »: OURS, on the flank, the share above it, its fuse pulsing — a push to « pas »
const TIEN0 = { ...P, ...tgt(inField(20)), d: 92, az: -5, el: 3, fov: 38, shift: 0 };
const TIEN1 = { d: 74, az: 3, el: 3 };
// THE SCENE: the tractor in contre-jour, you behind the cab's glass (« Ton moteur tourne »), a push…
const CAB0 = { ...P, tx: -250, ty: 170, tz: -20, d: 860, az: 7, el: 3, fov: 36, shift: 0 };
const CAB1 = { d: 760, az: 14 };
// …then the share's point on the ogive, the flank (« ton soc touche l'acier »), and into the fuse: act 2 cuts to the
// bench on the same diagonal (the nose up to the right)
const SOC0 = { ...P, ...tgt(HIT), d: 60, az: -6, el: 3, fov: 36, shift: 0 };
const SOC1 = { tx: 7, ty: 9, tz: 2, d: 45, az: 8, el: 4, fov: 34 };
const FUSE_END = { ...tgt(inField(30.5)), d: 31, az: 12, el: 5, fov: 32, ...CLOSE };

export default function acte1({ D }) {
  // (10/12, Merwan: « plein de vibrations… quand elles sont inutiles on n'en veut pas, ça fait slop IA ») — no punch-in, no shake on a word
  const { tl, st, now, cut, path } = D;
  const t = D.times({
    choc: "choc", cent: "accroche:Cent", explose: "explose", partir: "partir",
    promesse: "promesse", fig500: "fig500", pourquoi: "promesse:Pourquoi", tien: "tien", pas: "promesse:pas",
    scene: "scene", soc: "soc", acier: "acier", tobench: "tobench",
  });
  setAct(tl, 1, 0);

  // the cuts, each a few frames before the sentence it serves
  const cutFar = t.promesse - 0.13;
  const cutTien = t.pourquoi - 0.12;
  const cutCab = t.scene - 0.13;
  const cutSoc = t.soc - 0.4; // « ton soc » (11.34): the « ton » before « soc », not the « Ton » of « Ton moteur »

  /* ───────────── THE HOOK: one move from frame 0 ───────────── */
  path([
    [0, POSE0],
    [t.cent - 0.1, PUSH],
    [t.explose + 0.4, NOSE0],
    [t.partir - 0.3, NOSE1],
    [cutFar, NOSE2],
  ]);
  // the blow on frame 0: the clods fall back, the shell rocks and settles (it moves by its subject from frame 1)
  st(0, 1.4, { spray: 0.15, heave: 0 }, "power2.out");
  // « exploser »: the steel turns to glass — the charge and the fuse intact, the locks closed (setback, swing stay 0)
  st(t.explose - 0.1, 0.4, { xray: 1 }, "power2.out");
  st(t.partir - 0.55, 0.4, { xray: 0 }, "power2.inOut");
  // « partir »: the fuse pulses signal
  st(t.partir - 0.1, 0.25, { warn: 1 }, "power2.out");

  /* ───────────── THE PROMISE ───────────── */
  cut(cutFar, null, FAR0, { spray: 0, heave: 0, warn: 0.6, others: 0.5 });
  path([[cutFar, FAR0], [cutTien, FAR1]]);
  st(t.promesse + 0.05, 0.9, { others: 1 }, "power2.out"); // it rises out of the stubble
  keyFigure(tl, { at: t.fig500 - 0.15, hideAt: t.fig500 + 1.35, value: 500, prefix: "≈ ", unit: "tonnes par an", kicker: "Retirées en France", tone: "ink" });
  cut(cutTien, null, TIEN0, { others: 0 });
  path([[cutTien, TIEN0], [cutCab, TIEN1]]);

  /* ───────────── THE SCENE ───────────── */
  cut(cutCab, null, CAB0);
  path([[cutCab, CAB0], [cutSoc, CAB1]]);
  cut(cutSoc, null, SOC0);
  path([[cutSoc, SOC0], [t.acier + 0.3, SOC1], [t.tobench - 0.02, FUSE_END]]);
  // « ton soc touche l'acier »: a small knock on the steel — earth, a rock of the shell (nothing moves in the fuse)
  now(cutSoc, { spray: 0.12 });
  // (retouche 09/12: heave 0.6 in 0.08 s rocked the close shot at 5 Hz → parasite 11.63, jolt 11.9; a softer knock)
  st(t.soc - 0.1, 0.16, { spray: 0.75, heave: 0.15 }, "sine.out");
  st(t.soc + 0.08, 0.9, { spray: 0.15, heave: 0 }, "sine.out");
  D.chip("chip-soc", null, 540, 440, t.soc - 0.02, t.acier + 0.2);
  D.chip("chip-fusee", null, 96, 470, t.acier + 0.28, t.tobench - 0.12);
}
