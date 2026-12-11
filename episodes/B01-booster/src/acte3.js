// 03 · RÉPONSE — « Zéro. » → « …rien ne revient dans la boîte. » (tozero → toverdict). The climax: the strongest shot of
// the film. In cuts, one shot per breath; every cut is laid a few frames before its sentence, its pose complete and its
// state complete ({ ...STAGED, …LIVE }): nothing is inherited from the act before.
//
//   « Zéro. Tu tournes la clé. »        the cluster from the driver's seat, dim (act 1 saw it die there): the header's
//                                        clock beats at 0; on « tournes » the key turns and the cluster wakes up, 7:52 lit.
//   « Ton démarreur réclame… ne suit pas. »  the bay in X-ray: the pinion thrown in, the crank drags and stalls; the
//                                        battery's own red trickle leaves the + post and dies; the header dives (4,2 V).
//   « Le courant part de la boîte. Il longe ta batterie, droit au démarreur. »  ONE move that follows the current: from
//                                        the booster whole in the low sun (its head leaves the port) the camera pulls back
//                                        and down along the lead, the car turning to glass, past the + post, down the
//                                        starter cable to the starter — the head arrives on « démarreur ».
//   « Qui tourne. »                      the starter and the ring gear close (X-ray): it runs up to speed.
//   « Le moteur prend. »                 THE CLIMAX: the whole car, solid and painted, the low sun behind it, pulling back
//                                        and turning while it catches on « prend » (it shakes on its mounts, the steam
//                                        rolls out in the sun, the camera takes the knock) — no cut on the word.
//   « La porte se referme : rien ne revient dans la boîte. »  the booster, its top shell rising off the tray: the gate
//                                        open, the current through it — it slams shut on « referme »; the red return runs
//                                        up the lead and butts on the shut door on « revient ».
// mood 1 (signal) from « Zéro » to « prend », 0 after (the system has won). clock 0 → +9 (real seconds), volts 12,4 → 4,2
// (the dive) → « — » once the booster's current runs.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, BOOSTER, VOLTS } from "./world.js";

const [BX, BY, BZ] = BOOSTER.rest.at;

/* ── the poses ── */
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the cluster from the driver's seat (the décor's verified `dash`, raised over the captions): act 1 saw it die on
// « Plus rien » — here it wakes on « tournes ». (VIEW.key, the key itself, is black: the cabin has no light on it.)
const KEY0 = { ...VIEW.dash, shift: 330 };
const KEY1 = { ...KEY0, d: VIEW.dash.d * 0.86, az: VIEW.dash.az - 3 };
// the bay in X-ray: battery, the starter cable, the starter — a slow push and a turn while the starter drags
const XRAY0 = { ...P, tx: -8, ty: 52, tz: 40, d: 270, az: -44, el: 34, fov: 34, shift: 40 }; // el ≥ 30: over the wheel, off the booster's mirror angle
const XRAY1 = { ...XRAY0, d: 245, az: -38, el: 31 };
// the booster whole on its wing, three quarters, the low sun behind it (acte2's « Alors… » frame, a step back)
const BOOST = { ...P, tx: BX, ty: BY + 3, tz: BZ, d: 74, az: -57, el: 11, fov: 30, shift: 120 }; // az −36…−40 at el ≈ 10 burns its top
// retouche vendeur 10/12: a packshot orbit on « Le courant part de la boîte » (away from the sun's burn), then a CUT on
// « Il longe » to the bay in X-ray — the one move from the box to the battery was a quarter turn in a second (qa 60,4 s)
const BOOST_END = { ...BOOST, d: 66, az: -71, el: 14 };
const BAY0 = { ...P, tx: -22, ty: 72, tz: 50, d: 180, az: -46, el: 26, fov: 32, shift: 60 };
// the starter and the ring gear close (X-ray): the décor's verified pose
// retouche 09/12: dof 0 (the ring blurred into a smear at 270 px) and a step back and up: the whole ring gear reads as a wheel
const STARTER0 = { ...VIEW.starter, dof: 0, d: 115, ty: 42, tz: 33, el: 18, shift: 40 };
const STARTER1 = { ...STARTER0, d: 100, az: VIEW.starter.az - 5 };
// the whole car, solid, the sun above its bonnet: from a step closer, pulling back and turning
// (el −3 on an aim a metre up: the lens ≈ 40 cm off the frosted road, looking up, the sun just over the roof)
// retouche 09/12: the whole car from the start (d 900 cut its nose), and the orbit runs the other way: from the sun's halo
// behind the steam (az −42) to its disc clear of the bonnet (az −34) — the sun comes out as the engine catches
// retouche vendeur 10/12: a wider orbit at an even pace (az −55 → −38: the headlamps face the lens, the sun's disc comes
// out over the bonnet as it catches) — the car in contre-jour (voiture.js drops the key on the whole-car shots), its
// headlamps, their light on the frost and its dash lighting up with `idle` on « prend »
const CAR0 = { ...VIEW.car, tx: 150, ty: 90, d: 1250, az: -55, el: -2, shift: 150 };
const CAR1 = { ...CAR0, tx: 132, d: 1170, az: -38, el: -3 }; // tx 132: its nose and its lit headlamps stay in the frame
// the booster with its top shell up (explode 0.45): the board and the gate in the tray, the lead leaving the port
// retouche vendeur 10/12: it orbits (az −72 → −53: 64–67 s turned at 4–7 °/s), never into the sun's burn (az ≥ −45)
const GATE0 = { ...P, dof: 0, tx: -16, ty: 94, tz: 85, d: 50, az: -72, el: 21, fov: 30, shift: 170 };
const GATE1 = { ...GATE0, d: 44, az: -53, el: 22 };

/* ── the state ── */
// what this act finds: the clamps on, live, the gate open, the cells lit, the battery not empty
const LIVE = { cable: 1, clamp: 1, black: 1, doubt: 0, led: 1, gate: 1, live: 1, cells: 1, charge: 0.55, dead: 1, explode: 0, lift: 0, you: 0, frost: 0.8, key: 0, pinion: 0, idle: 0 };
// the light: what it stands around, and how wide
const L_KEY = { fx: 112, fy: 95, fz: 30, fs: 60 }; // acte1's L_DASH
const L_BAY = { fx: -10, fy: 60, fz: 40, fs: 120 };
const L_BOOST = { fx: BX, fy: BY, fz: BZ, fs: 30 };
const L_STARTER = { fx: 9.6, fy: 40, fz: 32, fs: 60 };
const L_CAR = { fx: 110, fy: 70, fz: 0, fs: 260 };

/** A length of time between two cues, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D, world }) {
  const { tl, st, now, shot, cut, path, jolt, punch, chip } = D;
  const VA = world.voiture.A;
  const t = D.times({
    tozero: "tozero", zero: "zero", tournes: "tournes", cle: "zero:clé",
    toxray: "zero:Ton-0.12", reclame: "reclame", ta: "zero:Ta", suit: "suit",
    toboost: "reponse-0.12", part: "part", boite: "reponse:boîte", il: "reponse:Il", longe: "longe", batterie: "reponse:batterie",
    demarreur: "demarreur", tostarter: "reponse:Qui-0.12", tourne: "tourne",
    tocar: "reponse:moteur-0.2", trigger: "trigger",
    togate: "reponse:porte-0.32", referme: "referme", rien: "reponse:rien", revient: "revient",
    toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  /* « Zéro. » — the key, tight; the header's clock beats at 0 */
  cut(t.tozero, SET.CAR, KEY0, { ...STAGED, ...LIVE, dash: 0.45, warn: 0, crank: 0, trickle: 0, flow: 0, back: 0, clock: 0, volts: VOLTS.rest, mood: 1, ...L_KEY });
  shot(t.tozero, span(t.tozero, t.toxray), KEY1, "sine.inOut");
  tl.fromTo("#hud-clock", { scale: 1 }, { scale: 1.22, duration: 0.14, ease: "power2.out", transformOrigin: "100% 50%", immediateRender: false }, t.zero);
  tl.to("#hud-clock", { scale: 1, duration: 0.4, ease: "power2.out" }, t.zero + 0.16);
  st(t.zero, span(t.zero, t.toverdict), { clock: 9 }, "none");
  // « Tu tournes la clé. » — it turns on the word, the cluster wakes up
  st(t.tournes - 0.05, 0.38, { key: 1 }, "power3.out");
  st(t.tournes + 0.12, 0.3, { dash: 1, warn: 1 }, "power2.out");

  /* « Ton démarreur réclame son courant. Ta batterie ne suit pas. » — the bay in X-ray */
  cut(t.toxray, SET.CAR, XRAY0, { ...STAGED, ...LIVE, skin: 0, key: 1, dash: 1, warn: 1, crank: 0, trickle: 0, flow: 0, back: 0, mood: 1, charge: 0.04, ...L_BAY }); // retouche: the gauge all but out under the load — it reads dead
  shot(t.toxray, span(t.toxray, t.toboost), XRAY1, "sine.inOut");
  st(t.reclame - 0.05, 0.22, { pinion: 1 }, "power3.out");
  st(t.reclame + 0.1, span(t.reclame + 0.1, t.suit + 0.3), { crank: 0.45 }, "sine.out"); // it drags… and stalls
  st(t.reclame + 0.15, 0.35, { volts: VOLTS.dive }, "power2.out");
  st(t.reclame + 0.1, span(t.reclame + 0.1, t.suit + 0.35), { trickle: 1 }, "sine.out"); // the battery's own red trickle leaves the + post and dies

  /* « Le courant part de la boîte. Il longe ta batterie, droit au démarreur. » — ONE move that follows the current */
  cut(t.toboost, SET.CAR, BOOST, { ...STAGED, ...LIVE, skin: 1, key: 1, dash: 1, warn: 1, pinion: 1, crank: 0.45, trickle: 0, flow: 0, back: 0, volts: VOLTS.dive, mood: 1, ...L_BOOST });
  const cBay = t.il - 0.12;
  shot(t.toboost, span(t.toboost, cBay), BOOST_END, "none");
  cut(cBay, SET.CAR, BAY0, { skin: 0, fs: 110, fx: -14, fy: 66, fz: 52 }); // the car turns to glass on the cut
  path([
    [cBay, BAY0],
    [t.demarreur + 0.25, { tx: -8, ty: 52, tz: 40, d: 255, az: -40, el: 32, fov: 34, shift: 40 }],
  ], { from: "go", to: "go" });
  st(t.part - 0.1, span(t.part - 0.1, t.boite + 0.25), { flow: 0.12 }, "sine.in"); // the head leaves the port
  st(t.part + 0.1, 0.3, { volts: 0 }, "power2.out"); // the booster carries the starter: « — »
  st(t.boite + 0.25, span(t.boite + 0.25, t.batterie + 0.2), { flow: 0.55 }, "none"); // along the lead, past the + post
  st(t.batterie + 0.2, span(t.batterie + 0.2, t.demarreur), { flow: 1 }, "sine.out"); // down the starter cable: it arrives on « démarreur »
  st(t.demarreur, span(t.demarreur, t.tocar), { crank: 4.6 }, "power2.in"); // the starter runs up to speed (≈ 5.6 turns/s at the end)

  /* « Qui tourne. » — the starter and the ring gear close */
  cut(t.tostarter, SET.CAR, STARTER0, { ...STAGED, ...LIVE, skin: 0, key: 1, dash: 1, warn: 1, pinion: 1, flow: 1, volts: 0, mood: 1, ...L_STARTER });
  shot(t.tostarter, span(t.tostarter, t.tocar), STARTER1, "sine.out");
  punch(t.tourne, 0.05, { up: 0.08, hold: 0.08, down: 0.26 }); // let go before the cut on « Le moteur »
  chip("chip-demarreur", null, 96, 470, t.tostarter + 0.04, t.tocar - 0.16);

  /* « Le moteur prend. » — THE CLIMAX: the whole car, solid, the sun behind it; it catches on « prend », no cut on it */
  cut(t.tocar, SET.CAR, CAR0, { ...STAGED, ...LIVE, skin: 1, key: 1, dash: 1, warn: 1, pinion: 1, flow: 1, volts: 0, mood: 1, ...L_CAR });
  shot(t.tocar, span(t.tocar, t.togate), CAR1, "none", CAR0.d);
  st(t.tocar, span(t.tocar, t.toverdict), { crank: 4.6 + 5.5 * span(t.tocar, t.toverdict) }, "none");
  st(t.trigger, 0.5, { idle: 1 }, "power2.out");
  st(t.trigger, 0.12, { pinion: 0 }, "power2.in");
  st(t.trigger, 0.35, { mood: 0, warn: 0 }, "power2.out"); // the system has won: veille, the battery light goes out
  jolt(t.trigger, 0.6);

  /* « La porte se referme : rien ne revient dans la boîte. » — the booster, its top shell rising: the gate */
  cut(t.togate, SET.CAR, GATE0, { ...STAGED, ...LIVE, explode: 0.22, skin: 1, key: 1, dash: 1, warn: 0, pinion: 0, idle: 1, flow: 1, volts: 0, mood: 0, ...L_BOOST });
  shot(t.togate, span(t.togate, t.toverdict), GATE1, "none");
  st(t.togate + 0.02, 0.5, { explode: 0.45 }, "power3.out"); // the shell lifts: the board, the gate open, the current through it
  st(t.referme - 0.04, 0.16, { gate: 0 }, "power3.in"); // it slams on the word
  now(t.referme + 0.12, { flow: 0 }); // the booster's current stops behind the shut door
  st(t.referme + 0.12, 0.3, { live: 0 }, "power2.out");
  st(t.rien - 0.1, span(t.rien - 0.1, t.revient), { back: 1 }, "power1.in"); // the return runs up the lead… and butts on « revient »
}
