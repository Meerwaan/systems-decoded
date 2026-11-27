// 03 · RÉPONSE — from « Le thermomètre descend. » to « …et il s'arrête. » (tozero → toverdict). The fog, the wet-bulb
// that climbs past the start line, the valves that shut, the fan that winds down. In cuts, one shot per breath; every
// cut is laid a few frames before its sentence, its pose complete, its state complete ({ ...STAGED, … }): nothing is
// inherited from act 2.
//
// THE GAUGE CARRIES THE FIRST HALF. From the cut to « Trop chaud » the top slot holds the two needles (`gauge`, main.js
// draws it): the ink one (the thermometer) slides from +2 down to −2 on « descend… moins deux »; the wet-bulb's, still at
// −2,8 under the line, climbs past it on « remonte » and turns signal — the two meet at −2. The 3D sits UNDER it (the
// subject under y 800): the cannon and its plume, and the fog bank rolling up the piste until it swallows them.
//
// Where the camera stands, and why:
//   · behind the cannon, low (the hook's world, on the axis act 2 leaves on): its cowling and grille under the gauge,
//     its plume going away down the valley toward the warm horizon — where the fog comes from. ONE slow push while the
//     fog rolls up (« l'air se gorge d'eau »: its label stands on the bank) and takes the cannon. (VIEW.wide, beside
//     the piste, is a white veil with the real plume in it: not used);
//   · the cannon in the fog, three quarters front, low: « Moins deux, en température humide » with the gauge still up,
//     then the gauge leaves and the frame rises onto the ring for « Trop chaud » (the punch) and « Trop de gouttes »;
//   · under the plume, close, on the grass (the rain in signal is only legible from close, never in a wide frame): the
//     drops come down dark instead of white; one falls into the frame and splashes, signal, on « piste »;
//   · the valves under the barrel, side-on (VIEW.valves): the three of them in a row, lit; on « ferment » they clack one
//     after the other, each coil going dark and the dark chasing the water out of its feed;
//   · into the mouth (VIEW.fan): the ring dark, the last of the plume leaving, and the fan's disc breaking into seven
//     sharp blades that slow — no cut on it; the same shot backs away from it to the whole cannon standing still in
//     the fog, its lamp still veille. The light turns veille on « s'arrête » (it has spared the piste).
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, FOGGY, DRY, SPLASH, FAN, barrelPt, SYSTEM } from "./world.js";

/* ── the poses (found with `look`) ── */
const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [CX, CY, CZ] = SYSTEM.centre;
const FANAT = barrelPt(FAN.s);
// behind the cannon, low (the hook's world, on the axis act 2 leaves on: an axial cut-in): its cowling and grille under
// the gauge, the plume going away down the valley, the warm horizon — and the fog bank coming up from it. VIEW.wide
// (beside the piste) is veiled by the real plume: never used. A step closer while the fog comes
const WIDE0 = { ...P, tx: -250, ty: 300, tz: 0, d: 1700, az: 68, el: 2, fov: 36, shift: -150, side: 130 };
const WIDE1 = { ...WIDE0, d: 1350, az: 62, el: 3 };
// the cannon in the fog, three quarters front and low: the ring under the gauge, then up into the frame for « chaud »
const FOGC0 = { ...P, tx: -70, ty: 325, tz: 0, d: 1600, az: -54, el: 3, shift: -120, side: 20 };
const FOGC1 = { ...FOGC0, d: 950, az: -60, el: 4, shift: 0 };
// under the plume, low and ACROSS the piste (camera on +z, looking −z), where the drop that stays water lands: the
// light's pool makes a band of grey grass the dark drop crosses, and above it the unlit far grass, black, on which the
// rain's signal streaks read (VIEW.splash looked down at black grass: no rain at 270 px, the drop in frame 0,15 s). NOT
// a camera that falls with the drop: tried (57.3 s: a grey wall of fog at 3 m up, the drop out of frame)
const RAIN0 = { ...P, tx: SPLASH[0] + 10, ty: SPLASH[1] + 35, tz: SPLASH[2], d: 380, az: 10, el: 7, fov: 30, shift: 150, side: 0 };
const RAIN1 = { ...RAIN0, d: 330, el: 6 };
const RAIN2 = { ...RAIN1, d: 300, el: 9 };
// the valves, side-on, a little closer and turning as they shut
const VALV0 = { ...P, ...VIEW.valves, d: 250 };
const VALV1 = { ...VALV0, d: 215, az: -16 };
// into the mouth (act 2's « L'hélice lance les gouttes », the same view): the ring dark, the fan behind it
const FAN0 = { ...P, ...VIEW.fan, d: 560 };
const FAN1 = { ...FAN0, d: 500 };
// the whole cannon, standing still in the fog (lower than VIEW.whole: its head clear of the header)
const WHOLE = { ...P, ...VIEW.whole, d: 1450, shift: -20 };

/* ── the light: what it stands around, and how wide ── */
const L_WIDE = { fx: -250, fy: 260, fz: 0, fs: 1500 };
const L_WIDE1 = { fx: -100, fy: 250, fz: 0, fs: 1100 };
const L_CANON = { fx: CX, fy: CY, fz: CZ, fs: 900 };
const L_HEAD = { fx: -30, fy: 290, fz: 0, fs: 500 };
const L_RAIN = { fx: SPLASH[0], fy: SPLASH[1] + 60, fz: SPLASH[2], fs: 400 };
const L_VALVES = { fx: -45, fy: 234, fz: 0, fs: 160 };
const L_FAN = { fx: FANAT[0], fy: FANAT[1], fz: FANAT[2], fs: 420 };

/** The fan's turns at full speed (film time): its angle only shows when it slows, but it never jumps. */
const TURN = 0.5;
/** A length of time between two cues, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D, world, co }) {
  const { tl, st, shot, cut, chip, punch } = D;
  const t = D.times({
    tozero: "tozero", descend: "descend", zmoins: "zmoins", gorge: "gorge", remonte: "remonte",
    toreponse: "toreponse", chaud: "chaud",
    torain: "retombent-0.1", retombent: "retombent", tapiste: "tapiste",
    tovannes: "tovannes", rvannes: "rvannes", trigger: "trigger", ferment: "ferment",
    rhelice: "rhelice", ralentit: "ralentit", assez: "assez", froid: "reponse:froid", arrete: "arrete",
    toverdict: "toverdict",
  });
  const A = world.canon.A;
  setAct(tl, 3, t.tozero);

  /** The header answers a word: a beat on the wet-bulb's readout. */
  const beat = (at, k = 1.18) => {
    tl.fromTo("#hud-count", { scale: 1 }, { scale: k, duration: 0.14, ease: "power2.out", transformOrigin: "100% 50%", immediateRender: false }, at);
    tl.to("#hud-count", { scale: 1, duration: 0.36, ease: "power2.out" }, at + 0.16);
  };

  const spin = t.rhelice + 0.01;

  /* ───────────── « Le thermomètre descend. Moins deux. » ───────────── */
  // behind the cannon, the dry night still: the plume white, the fog bank 33 m down the valley. The gauge comes into
  // the top slot; its ink needle slides from +2 to −2 while the voice says it (the header counts down with it)
  cut(t.tozero, SET.PISTE, WIDE0, { ...STAGED, ...DRY, fog: 0.45, mood: 1, gauge: 0, turns: TURN * t.tozero, ...L_WIDE });
  // the fan turns at full speed until « L'hélice »: its angle grows with the film, never jumps. AFTER the cut, never
  // before: at one instant GSAP plays them in the order written, and a seek that jumps past 48,39 (a render that starts
  // mid-film, the director's check of the last frame) would let the cut's `turns` win over this tween — the slow-down
  // at `spin` then took 24,2 as its start and spun 6,6 turns in 2,4 s: the blades strobed (qa, 61,57–61,70)
  st(t.tozero, span(t.tozero, spin), { turns: TURN * spin }, "none");
  // LAMP2's halo stands right behind the gauge on this axis: the floodlights dim while the gauge comes in, so its
  // track reads on the night (the cut keeps act 2's light; STAGED's flood 1 comes back on the next cut)
  st(t.tozero + 0.06, 0.6, { flood: 0.35 }, "sine.inOut");
  shot(t.tozero, span(t.tozero, t.toreponse), WIDE1, "sine.inOut", WIDE0.d);
  st(t.tozero, span(t.tozero, t.toreponse), L_WIDE1, "sine.inOut");
  st(t.tozero + 0.1, 0.35, { gauge: 1 }, "power2.out");
  st(t.descend - 0.05, span(t.descend - 0.05, t.zmoins + 0.45), { thermo: -2 }, "sine.inOut");

  /* ───────────── « Mais l'air se gorge d'eau. » ───────────── */
  // the fog rolls up the piste the whole time, fastest on this sentence; its label stands on the bank, left of the
  // cannon and under the gauge (fixed: its front crosses the cannon before « remonte », a label riding it would too)
  st(t.tozero, span(t.tozero, t.toreponse - 0.12), { fog: 1 }, "sine.inOut");
  chip("chip-gorge", null, 96, 1040, t.gorge - 0.05, t.remonte - 0.1);

  /* ───────────── « Et la température humide… remonte. » ───────────── */
  // the wet-bulb's needle climbs past the start line and turns signal (the header with it): the two needles meet at −2.
  // The fog has the cannon
  st(t.remonte - 0.1, 0.75, { humid: FOGGY.humid }, "power2.out");
  punch(t.remonte, 0.05, { up: 0.06, hold: 0.12, down: 0.4 }); // let go before the cut

  /* ───────────── « Moins deux, en température humide. Trop chaud. » ───────────── */
  // the cannon in the fog, still running. The gauge holds while the voice reads it, then leaves; the frame rises onto
  // the head, and « chaud » hits (it has let go before the cut, on « retomberaient »)
  cut(t.toreponse, SET.PISTE, FOGC0, { ...STAGED, ...FOGGY, fog: 1, mood: 1, gauge: 1, ...L_CANON });
  shot(t.toreponse, span(t.toreponse, t.torain), FOGC1, "sine.inOut", FOGC0.d);
  st(t.toreponse, span(t.toreponse, t.torain), L_HEAD, "sine.inOut");
  st(t.chaud - 0.43, 0.25, { gauge: 0 }, "power2.in");
  punch(t.chaud, 0.06);

  /* ───────────── « Trop de gouttes retomberaient en eau, sur ta piste. » ───────────── */
  // « Trop de gouttes » is still on the cannon, its drops leaving the ring; the cut comes on « retomberaient »: under
  // the plume, close, on the grass (the rain in signal only reads from close: `frozen` 0 here, never in a wide frame).
  // The drops come down as signal streaks — water, not snow; one falls into the frame and hits on « piste », its
  // splash spreading, signal. `fog` 0.6 on this shot alone: the rain is drawn at 12 % behind the fog's front (gerbe.js
  // `fogged`), and from the grass the fog does not show anyway. The drop starts 1,2 m above the grass (`splash` 0.71:
  // h = 5,64 m × (1 − tf²)) and comes down at ≈ 1 m/s, a raindrop's slow motion: in the frame for ≈ 0,9 s, not 0,15
  const fall0 = t.torain + 0.04;
  cut(t.torain, SET.PISTE, RAIN0, { ...STAGED, ...FOGGY, fog: 0.6, mood: 1, gauge: 0, frozen: 0, splash: 0.71, ...L_RAIN });
  shot(t.torain, span(t.torain, t.tapiste), RAIN1, "sine.inOut", RAIN0.d);
  shot(t.tapiste, span(t.tapiste, t.tovannes), RAIN2, "sine.out", RAIN1.d);
  st(fall0, span(fall0, t.tapiste), { splash: 0.8 }, "none");
  st(t.tapiste, span(t.tapiste, t.tovannes - 0.05), { splash: 1 }, "power2.out");

  /* ───────────── « Alors ses vannes se ferment. » ───────────── */
  // the valves under the barrel, side-on, the three of them lit; named on « vannes »; on « ferment » they clack one
  // after the other (middle, back, front), each coil going dark and the dark chasing the water out of its feed
  cut(t.tovannes, SET.PISTE, VALV0, { ...STAGED, ...FOGGY, fog: 1, mood: 1, gauge: 0, ...L_VALVES });
  shot(t.tovannes, span(t.tovannes, t.rhelice - 0.08), VALV1, "sine.inOut", VALV0.d);
  st(t.rvannes - 0.05, 0.3, { litValves: 1 }, "sine.out");
  const cValves = co.add({ title: "Vannes", x: 300, y: 560, align: "start", tone: "system", anchor: A.valves });
  cValves.show(tl, t.rvannes - 0.05).hide(tl, t.rhelice - 0.32);
  const shut = t.trigger - 0.07;
  st(shut, 0.55, { valves: 0 }, "none");
  punch(t.ferment, 0.05, { up: 0.06, hold: 0.1, down: 0.22 });

  /* ───────────── « L'hélice ralentit. » ───────────── */
  // into the mouth: the ring is dark, the last of the plume leaves it; the fan's disc breaks into seven blades that
  // slow — the move does not stop on it
  const tofan = t.rhelice - 0.08;
  cut(tofan, SET.PISTE, FAN0, { ...STAGED, ...FOGGY, fog: 1, mood: 1, gauge: 0, valves: 0, litValves: 0, ...L_FAN });
  shot(tofan, span(tofan, t.assez - 0.2), FAN1, "sine.out", FAN0.d);
  st(tofan, 1.2, { spray: 2 }, "sine.in");
  st(tofan + 0.1, 1.2, { nucl: 0 }, "sine.inOut");
  st(spin, 1.95, { fan: 0 }, "sine.inOut");
  st(spin, 2.4, { turns: TURN * spin + (TURN * 2.4) / 2 }, "power2.out"); // its speed carries on, then dies
  const cFan = co.add({ title: "Hélice", x: 300, y: 520, align: "start", tone: "system", anchor: A.fan });
  cFan.show(tl, t.rhelice + 0.02).hide(tl, t.assez - 0.1);

  /* ───────────── « Plus assez froid… et il s'arrête. » ───────────── */
  // the same shot backs away to the whole cannon, still in the fog; « froid »: the wet-bulb's readout answers (−2,0,
  // signal); « s'arrête »: the light turns veille — the lamp on the cabinet is still on
  const back = t.assez - 0.2;
  shot(back, span(back, t.toverdict), WHOLE, "sine.inOut", FAN1.d);
  st(back, span(back, t.toverdict), L_CANON, "sine.inOut");
  beat(t.froid + 0.05);
  st(t.arrete, 0.5, { mood: 0 }, "sine.inOut");
}
