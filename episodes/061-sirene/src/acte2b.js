// 02 · AUTOPSIE, second half — principe, repos: from the cut on the pair (topair) to the cut back to town (tozero).
//
// THE PRINCIPE, on the bench, in close-up on the pair (the rest of the head is glass): « Pourquoi elle hurle ? » —
// the rotor stands still, its holes half-way between the stator's: shut. « croise » : it turns and its eight holes
// come under the eight — a ring of air jumps from each; « bouffée » : the next crossing, the next puff. « Huit trous »
// is a label on the rotor; « trois mille tours » : the rotor runs away into a blur (the camera backs off a hair, the
// motor comes into the frame with its label); « trois cent quatre-vingts » : the giant figure, the puffs merged into a
// stream, the pair framed under it. « C'est sa note » : the camera backs off to the whole open head, the horns solid
// again, the fronts leaving them.
// THE REPOS, in town, one frame of the head on its mast: at rest in the dark before dawn, its rotor still
// (« Elle attend, des semaines ») ; the header turns to the test's date (« Demain ») ; cut to the same head at noon
// on « midi » : the rotor blurs, one train of fronts passes, once (« Un seul cycle »), then nothing.
// « Mais le jour de l'alerte… » : cut to dawn under the plume, the rotor seen from below (its best shot in town),
// a blur that slows into crescents on « finit ». Act 3 cuts on « Zéro » from there.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, HOME } from "./world.js";

const [HX, HY, HZ] = HOME;

/* ── on the bench: the pair (explode 1, pair 1: rotor and stator at y ≈ 80–100) ── */
const PAIR_IN = { ...VIEW.pair, ty: 88, az: -42, el: 32, d: 260, shift: 0 }; // the cut: the eight holes facing the eight
const PAIR_CROSS = { ...VIEW.pair, az: -26, el: 36, d: 230, shift: 0 }; // closing in on the crossing holes
const PAIR_RUN = { ...VIEW.pair, az: -18, el: 26, d: 270, ty: 80, shift: -40 }; // backs off: the motor comes in
const PAIR_FIG = { ...VIEW.pair, az: -30, el: 24, d: 420, ty: 85, shift: -260 }; // the pair under the figure (d 420 + explode 0.65: the lifted cap clears the header)
const OPEN_NOTE = { ...VIEW.exploded, d: 700, az: -36, el: 20, shift: 40 }; // the whole head open, its fronts leaving

/* ── in town: the head on its mast, at rest, then the same head at noon (the cabinet is out of these frames) ── */
const REST_A = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0, tx: HX, ty: HY + 35, tz: HZ, d: 420, az: -46, el: 2, shift: -20 };
const REST_B = { ...REST_A, az: -56, d: 400 };
const NOON_A = { ...REST_A, az: -60, el: 6, d: 380 };
const NOON_B = { ...NOON_A, az: -70, el: 8, d: 360 };
/* ── dawn again: the rotor from below (VIEW.rotorBelow: its best shot in town) ── */
// retouche 01/12: backed off (was d 175 → 150, shift 0): the glass drum filled the frame and ran into the header
const BELOW_A = { ...VIEW.rotorBelow, az: -28, d: 245, shift: -70 };
const BELOW_B = { ...VIEW.rotorBelow, az: -40, d: 220, shift: -70 };

export default function acte2b({ D, world }) {
  const { tl, st, now, shot, cut, chip } = D;
  const A = world.siren.A;
  const t = D.times({
    topair: "topair", pourquoi: "pourquoi", croise: "croise", bouffee: "bouffee", huit: "huit", k3000: "k3000",
    k380: "k380", note: "note", attend: "attend", semaines: "semaines", demain: "demain", midi: "midi", seul: "seul",
    jour: "jour", finit: "finit", tozero: "tozero",
  });

  /* ───────────── « Pourquoi elle hurle ? » — the pair, still, its holes shut ───────────── */
  cut(t.topair, SET.BENCH, PAIR_IN, { ...BENCHED, explode: 1, pair: 1, turns: -1 / 16, litRotor: 0.25 });
  // the cycle's clock runs on (main.js): 51.4 at topair → 0.3 at tozero, linear (acte3 takes it to 0 on « Zéro »)
  st(t.topair, t.tozero - t.topair, { chrono: 0.3 }, "none");
  shot(t.topair + 0.02, t.croise - 0.3 - t.topair, PAIR_CROSS, "sine.inOut");

  /* ───────────── « À chaque trou qui croise un trou fixe, une bouffée d'air. » ───────────── */
  // a crossing ON « croise », the next ON « bouffée »: a ring of air jumps from each stator hole at each
  st(t.croise - 0.25, 0.2, { puffs: 1 }, "sine.out");
  st(t.croise - 0.75, 0.75, { turns: 0 }, "sine.in");
  st(t.croise, t.bouffee - t.croise, { turns: 1 / 8 }, "none");
  // then it gathers speed (still under the blur: the holes go by faster)
  st(t.bouffee, t.k3000 - t.bouffee, { turns: 0.75 }, "power2.in");
  shot(t.croise - 0.3, t.huit + 0.2 - (t.croise - 0.3), PAIR_RUN, "sine.inOut");

  /* ───────────── « Huit trous, près de trois mille tours par minute : » ───────────── */
  chip("chip-trous", A.rotor, -40, 110, t.huit - 0.08, t.k3000 - 0.1);
  st(t.k3000 - 0.1, 1.1, { spin: 1 }, "power1.in");
  chip("chip-tours", A.motor, -30, 90, t.k3000 + 0.05, t.k380 - 0.75);

  /* ───────────── « trois cent quatre-vingts bouffées par seconde. » — the giant figure, the pair under it ───── */
  shot(t.huit + 0.2, t.k380 - 0.75 - (t.huit + 0.2), PAIR_FIG, "sine.inOut");
  // retouche 01/12: the cap (lift 95) came down out of the header while the figure is up; back to 1 on « note »
  st(t.huit + 0.2, t.k380 - 0.75 - (t.huit + 0.2), { explode: 0.65 }, "sine.inOut");
  keyFigure(tl, { at: t.k380 - 0.15, hideAt: t.note - 0.3, value: 380, count: 0.6, unit: "bouffées par seconde", kicker: "Sa note", tone: "veille" });
  D.punch(t.k380, 0.06);
  st(t.k380 - 0.3, 0.8, { waves: 1 }, "sine.out");
  shot(t.k380 - 0.75, t.note - 0.3 - (t.k380 - 0.75), { ...PAIR_FIG, az: -38, el: 22, d: 440 }, "sine.inOut");

  /* ───────────── « C'est sa note. » — the fronts leave the horns, the head closes up ───────────── */
  // the head stays open (the town cut closes it): the pair gives the horns back, the fronts leave them
  st(t.note - 0.3, 0.5, { pair: 0, puffs: 0, explode: 1 }, "sine.inOut");
  shot(t.note - 0.3, t.attend - 0.12 - (t.note - 0.3), OPEN_NOTE, "sine.inOut", 360);

  /* ───────────── « Elle attend, des semaines. » — the roof at night, the green light watching ───────────── */
  const tRest = t.attend - 0.12;
  cut(tRest, SET.TOWN, REST_A, {
    ...STAGED, day: 0, plume: 0, fire: 0, murk: 0, you: 0, pigeons: 0,
    spin: 0, turns: 0, waves: 0, range: 0, power: 0, watch: 1, mood: 0,
    fx: HX, fy: HY + 40, fz: HZ, fs: 600,
  });
  const tNoon = t.midi - 0.12;
  shot(tRest + 0.02, tNoon - tRest - 0.02, REST_B, "sine.inOut");
  now(t.demain - 0.1, { cal: 1 });

  /* ───────────── « … à midi ou autour, elle fait son test. Un seul cycle. » ───────────── */
  cut(tNoon, SET.TOWN, NOON_A, {
    ...STAGED, day: 1, plume: 0, fire: 0, murk: 0, you: 0, crowd: 1, pigeons: 0,
    spin: 0, turns: 0, waves: 0, range: 0.6, power: 1, watch: 1, mood: 0,
    fx: HX, fy: HY + 40, fz: HZ, fs: 600,
  });
  st(tNoon + 0.1, 0.7, { spin: 1 }, "power1.in");
  st(tNoon + 0.3, 0.5, { waves: 1, pigeons: 0.6 }, "sine.out");
  st(t.seul + 0.35, 0.6, { waves: 0, spin: 0 }, "sine.in"); // ends before the dawn cut (no overlap with its spin)
  chip("chip-test", A.head, 60, 230, t.seul - 0.08, t.jour - 0.3);
  shot(tNoon + 0.02, t.jour - 0.12 - tNoon - 0.02, NOON_B, "sine.inOut");

  /* ───────────── « Mais le jour de l'alerte… son cycle finit. » — dawn, the rotor from below, slowing ───────────── */
  const tDawn = t.jour - 0.12;
  // spin 0.75: the same full blur as 1, a quarter less shiver (the shiver at 41–58 Hz aliased into jumps up close)
  cut(tDawn, SET.TOWN, BELOW_A, { ...STAGED, pair: 1, spin: 0.75, waves: 1, range: 0.6, cal: 0 });
  shot(tDawn + 0.02, t.tozero - tDawn - 0.02, BELOW_B, "sine.inOut");
  st(t.finit - 0.6, t.tozero - (t.finit - 0.6), { spin: 0.4 }, "sine.out");
  D.punch(t.finit, 0.06, { hold: 0.12, down: 0.35 });
}
