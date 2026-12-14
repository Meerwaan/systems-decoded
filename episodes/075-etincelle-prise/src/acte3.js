// 03 · RÉPONSE — zero (« Ta fiche s'écarte. Le point fond. S'étire. Explose. ») and reponse (« L'arc s'allume. Ta bobine le
// nourrit. Il arrache du métal. Le courant s'annule… l'arc s'éteint. »), tozero 41.03 → toverdict 51.37.
// docs/075-actes.md « acte3.js », 075-actes-maj.md (the climax outside, the arc's lip in a section insert).
//
// In cuts, one per breath; every cut a few frames before its sentence, its pose complete, its state complete.
//   · 41.03 THE SECTION, macro on the lip, extreme slow motion (`flick` 5/s): the pin slides out of the clip (« s'écarte »), the
//     last point heats and melts into a bead (« fond »), the bead stretches into a molten bridge as the gap opens (« s'étire »),
//     the bridge explodes into vapour (« Explose », a jolt). ONE move closing in and turning 25°, never stopping.
//   · 45.30 THE CLIMAX, outside, grazing (VIEW.climax, half 0, the living room's evening light): 0.4 s of stillness, then the
//     arc lights on « s'allume » — the flash out of the alvéole, the sheaf of droplets — the camera takes the knock and keeps
//     turning round the plug (`flick` 40/s). The biggest, most mobile, most lit shot of the film (standard-064 point 7).
//   · 46.42 THE INSERT, in section (VIEW.climaxIn): the arc itself between the lip and the pin, the current a trace that runs
//     into it (« Ta bobine le nourrit »).
//   · 47.55 OUTSIDE again, the same turn carried on: the sheaf of torn metal (« Il arrache du métal »); the lip pits (`wear`).
//   · 48.80 THE SECTION, low in the frame (VIEW.pointLow) under the current's curve (`wave`): `flick` slows from 4 ms (the peak)
//     to 10 ms — the current falls to its zero on « s'annule… » and the arc dies at 50.44 on « s'éteint », exactly when `flick`
//     crosses 10 (ZERO_MS). The crater is left, black; the curve leaves at 50.9.
import { setAct } from "@kit/overlay.js";
import { VIEW, STAGED, BENCHED, SET, SECTION, ZERO_MS } from "./world.js";

const L = SECTION.x; // the cut plane: the left pin, its clip, its last point

/* ── the poses ── */
// the section: the whole nickel pin, the brass lips round it (« Ta fiche s'écarte »), then closing on the point
const SEC0 = { ...VIEW.point, tx: L, ty: 20.0, tz: -1.0, d: 9, az: -84, el: -2, shift: 30 };
// (p3) the lip and the tip are at y ≈ 20.2: aimed there, pushed to y ≈ 860; the bridge only reads at d < 4 (it is 0.3 cm long)
const SEC_FOND = { tx: L, ty: 20.15, tz: -1.25, d: 5.6, az: -76, el: 3, shift: 90 };
const SEC_ETIRE = { tz: -1.15, d: 3.6, az: -68, el: 6 };
const SEC_BOOM = { d: 4.4, az: -63, el: 7 };
const SEC_AFTER = { d: 6, az: -58, el: 8 };
// outside, grazing from below the plug (VIEW.climax), turning toward the face as the arc burns
const OUT0 = { ...VIEW.climax, d: 27, az: -84, el: -8 };
const OUT_ARC = { d: 24, az: -78, el: -6 };
const OUT_END = { d: 21, az: -71, el: -4 };
// a step wider (VIEW.climaxOut), the same turn: closer, at az −68, the plate's sun side glared white (p2, 48.1)
const OUT2_0 = { ...VIEW.climaxOut, d: 31, az: -79, el: -1 };
const OUT2_END = { d: 27, az: -71, el: 2 };
// the insert: the arc between the lip and the pin, in section
const IN0 = { ...VIEW.climaxIn, d: 7, az: -72 };
const IN_END = { d: 6, az: -62, el: 6 };
// the current's zero: the point under the curve
const LOW0 = { ...VIEW.pointLow, d: 9.6, az: -80 };
const LOW_ZERO = { d: 8.6, az: -86 };
const LOW_END = { d: 8.2, az: -90, el: -2 };

// the light: what it stands around, and how wide
const L_CUT = { fx: L, fy: 19.6, fz: -1.3, fs: 9 };
const L_OUT = { fx: 0, fy: 20, fz: 3, fs: 14 };

export default function acte3({ D }) {
  const { tl, st, cut, path, jolt, punch } = D;
  const t = D.times({
    tozero: "tozero", fond: "zero:fond", point: "zero:point", etire: "zero:S'étire", explose: "explose",
    reponse: "reponse", trigger: "trigger", allume: "reponse:s'allume", ta: "reponse:Ta", il: "reponse:Il",
    courant: "reponse:courant", annule: "reponse:s'annule", eteint: "eteint", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* ───────────── the cuts ───────────── */
  const C_OUT = t.reponse - 0.13; // 45.30, before « L'arc »
  const C_IN = t.ta - 0.1; // 46.42, before « Ta bobine »
  const C_OUT2 = t.il - 0.09; // 47.55, before « Il arrache »
  const C_LOW = t.courant - 0.24; // 48.80, before « Le courant » (48.92; « reponse:Le » would find « bobine le »)

  /* ───────────── « Ta fiche s'écarte. Le point fond. S'étire. Explose. » — the section, macro ───────────── */
  cut(t.tozero, SET.SCENE, SEC0, {
    ...STAGED, half: 1, room: 0.5, run: 1, mood: 1, ...L_CUT,
    pull: 0.8, heat: 0, melt: 0, burst: 0, arc: 0, spray: 0, flick: 0, flow: 0, wear: 0, soot: 0, tug: 0, pedal: 0,
  });
  path([
    [t.tozero, SEC0],
    [t.point - 0.09, SEC_FOND],
    [t.etire + 0.09, SEC_ETIRE],
    [t.explose, SEC_BOOM],
    [C_OUT, SEC_AFTER],
  ], { from: "go", to: "go" });
  // the pin slides out of the clip, the contact narrows to its point and warms (« s'écarte »)
  st(t.tozero + 0.05, t.point - 0.2 - t.tozero, { pull: 1.05, heat: 0.35 }, "sine.inOut");
  // « fond »: white-hot, a bead of molten metal on the lip
  st(t.point - 0.1, 0.7, { heat: 1 }, "power2.out");
  st(t.fond - 0.1, 0.45, { melt: 0.4, pull: 1.08 }, "sine.out");
  // « S'étire »: the gap opens, the bead stretches into a bridge
  st(t.etire - 0.05, 0.85, { melt: 1, pull: 1.38, heat: 0.5 }, "sine.inOut");
  // « Explose »: the bridge bursts into vapour (the bridge vanishes past burst 0.35), the camera takes it
  st(t.explose - 0.04, 0.08, { burst: 0.4 }, "power2.out"); // (retouche) a spark, not a ball: the sheaf (spray) makes the burst
  st(t.explose - 0.04, 0.1, { spray: 0.7 }, "power2.out");
  // a ball of light that swells for two frames and dies small (never a veil); the bridge is gone (melt 0)
  st(t.explose + 0.06, 0.04, { melt: 0 }, "none");
  st(t.explose + 0.08, 0.4, { burst: 0.12, heat: 0.7 }, "power2.out");
  jolt(t.explose, 0.4);
  punch(t.explose, 0.06);
  // the event's clock: extreme slow motion (5 ms per second) up to the arc
  st(t.tozero, t.trigger - t.tozero, { flick: 5 * (t.trigger - t.tozero) }, "none");
  // the plug keeps leaving, slowly, through the whole climax (one value across the cuts: no cut re-sets `pull`)
  st(t.explose + 0.3, t.eteint - t.explose - 0.3, { pull: 1.5 }, "sine.inOut");

  /* ───────────── « L'arc s'allume. » — THE CLIMAX, outside, grazing ───────────── */
  cut(C_OUT, SET.SCENE, OUT0, { ...STAGED, run: 1, mood: 1, ...L_OUT, spray: 0, flow: 0 });
  path([
    [C_OUT, OUT0],
    [t.trigger, OUT_ARC],
    [C_IN, OUT_END],
  ], { from: "go", to: "go" });
  st(t.trigger - 0.03, 0.06, { arc: 1 }, "power3.out");
  st(t.trigger - 0.03, 0.12, { spray: 1 }, "power2.out");
  st(t.trigger + 0.1, 0.5, { burst: 0, heat: 0.6 }, "sine.out");
  jolt(t.trigger, 0.8, 0.6);
  punch(t.allume, 0.07);
  // the clock at 40 ms per second: the arc and the sheaf alive, slowed down
  st(t.trigger, C_LOW - t.trigger, { flick: 5 * (t.trigger - t.tozero) + 40 * (C_LOW - t.trigger) }, "none");

  /* ───────────── « Ta bobine le nourrit. » — the insert: the arc itself, the current running into it ───────────── */
  cut(C_IN, SET.SCENE, IN0, { ...BENCHED, half: 1, room: 0.5, run: 1, mood: 1, ...L_CUT, spray: 1, flow: 1 });
  path([
    [C_IN, IN0],
    [C_OUT2, IN_END],
  ], { from: "go", to: "go" });

  /* ───────────── « Il arrache du métal. » — outside again, the same turn carried on ───────────── */
  cut(C_OUT2, SET.SCENE, OUT2_0, { ...STAGED, run: 1, mood: 1, ...L_OUT, spray: 1, flow: 0 });
  path([
    [C_OUT2, OUT2_0],
    [C_LOW, OUT2_END],
  ], { from: "go", to: "go" });
  st(t.il, C_LOW - 0.1 - t.il, { wear: 0.7 }, "sine.inOut");

  /* ───────────── « Le courant s'annule… l'arc s'éteint. » — the section under the curve ───────────── */
  // `flick` 4.6 ms (the peak) → 9.2 on « s'annule… » (the curve's dot falls to a quarter) → 10 ms (ZERO_MS: the zero), crept up
  // to, on « s'éteint »
  cut(C_LOW, SET.SCENE, LOW0, { ...BENCHED, half: 1, room: 0.5, run: 1, mood: 1, ...L_CUT, spray: 0.6, flow: 1, flick: 4.6 });
  path([
    [C_LOW, LOW0],
    [t.eteint, LOW_ZERO],
    [t.toverdict, LOW_END],
  ], { from: "go", to: "rest" });
  st(C_LOW + 0.05, 0.3, { wave: 1 }, "power2.out");
  const ANN = t.annule + 0.48; // the end of « s'annule… »
  st(C_LOW, ANN - C_LOW, { flick: ZERO_MS - 0.8 }, "none");
  st(ANN, t.eteint - ANN, { flick: ZERO_MS }, "none");
  st(t.eteint, t.toverdict - t.eteint, { flick: ZERO_MS + 0.6 }, "none");
  // the zero: the current stops, then the arc dies in 0.08 s; the lip is left eaten, the pin barely glowing
  st(t.eteint - 0.07, 0.06, { flow: 0 }, "none");
  st(t.eteint, 0.08, { arc: 0, spray: 0 }, "power2.out");
  st(t.eteint, 0.45, { heat: 0.2, wear: 1 }, "sine.out");
  st(t.eteint + 0.05, 0.4, { mood: 0 }, "sine.inOut");
  punch(t.eteint + 0.02, 0.05);
  st(t.eteint + 0.46, 0.25, { wave: 0 }, "power2.in");
}
