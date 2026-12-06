// 01 · MENACE — 0 → `tobench`. One movement on the road, no cut: the act starts on POSE0 / FIRST and hands act 2
// VIEW.tyreRoad (the other's front-left tyre, stopped at the edge — the bench cut matches on it).
//
//   the wheel     0 → 4.7    the camera RIDES with your front-left tyre (its move is the car's, same curve: the tyre
//                            holds in the frame while the snow streams under it — the subject moves from frame 1, fast
//                            at first, braking). « 50 » giant; punch on « continue »; « Pneus été » on the tyre
//   the two       4.7 → 6.3  the camera swings out to your left flank: through your glass car, the other one and its
//                            veille rims. On « Arrêtée » it settles at the edge and its nose rebounds
//   your tyre     6.3 → 12.4 along your car to its front-left tyre (front three-quarters), still rolling, its spray;
//                            « 30 » giant (the header counts down with it); on « symbole » the empty frame lights
//   the scene     12.4 → 18.5 a pull-back by ratio, up behind the cars: the other at the edge, you sliding onto the
//                            bands, someone crossing (punch); time stops; the ruler runs 20 m on, « + 20 » giant
//   the tyre      18.5 → 20.9 a dive by ratio onto the other's front-left tyre (« tient dans un pneu »), held
//
// The cars move on the voice, not on physics (the film is slowed on the road): both brake together from STOP.start;
// the other settles at the edge on « Arrêtée », you are still rolling (30 in the header), creep on, slide onto the
// crosswalk on « glisses » and freeze on « traverse ».
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, POSE0, KMH_LEFT } from "./world.js";
import { MINE, OTHER, STOP, hubAt } from "./plan.js";

const P = { fov: 32, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the cars' travel (metres before the crosswalk's near edge) ── */
const M1 = 1.6; //   you, on « Arrêtée » (the other at the edge, 0) — retouche 07/12: 1.6 m to slide on through « essai »
const M2 = 0; //     you, when the camera reaches your tyre
const M3 = -0.1; //  you, when the camera leaves it (a slow roll: the empty frame turns 17°, it stays readable)
const M4 = -0.3; //  you, on « glisses »
const M5 = -1.5; //  you, frozen on the crosswalk (« traverse »)
const W0 = 0.05; //  the pedestrian steps off the left bank…
const W1 = 0.28; //  …and stands in front of your bonnet (route journal: 0.25–0.3)

/** An ease that leaves at `s0` times its mean speed and lands at `s1` times it (cubic). */
const glide = (s0, s1) => (u) => s0 * u + (3 - 2 * s0 - s1) * u * u + (s0 + s1 - 2) * u * u * u;
/** Your braking 0 → « Arrêtée »: fast at first, still rolling at the end (≈ 0.3 m/s). */
const BRAKE = glide(2.0, 0.2);
/** The part of an ease between 0 and `k` of its course, stretched over a whole move: a shot that rides a car for
 *  part of its move. */
const part = (ease, k0, k1) => (u) => (ease(k0 + u * (k1 - k0)) - ease(k0)) / (ease(k1) - ease(k0));

const hubZ = (pos) => hubAt(MINE.x, pos, "FL")[2];
const [MX, MY] = hubAt(MINE.x, 0, "FL");
const [OX, OY, OZ] = hubAt(OTHER.x, STOP.other, "FL");

export default function acte1({ D, world }) {
  const { tl, st, now, shot, cut, chip, punch } = D;
  const A = world.route.A;
  const t = D.times({
    k50: "accroche:50", choc: "choc", ete: "accroche:été", hiver: "accroche:hiver", arret: "arret",
    promesse: "promesse", essai: "promesse:essai", k30: "promesse:30", diff: "promesse:différence", symbole: "promesse:symbole",
    scene: "scene", glisses: "scene:glisses", pieton: "pieton", il: "scene:Il", k20: "scene:20", ce: "scene:Ce", pneu: "scene:pneu",
    tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ═════ the wheel: 0 → « Arrêtée » ═════ */
  const ride = 4.7; // the camera rides your tyre until here, then swings out
  const kRide = ride / t.arret;
  const mRide = STOP.start + (M1 - STOP.start) * BRAKE(kRide); // where you are then
  st(0, t.arret, { mine: M1, fz: hubZ(M1) - 300 }, BRAKE);
  st(0, t.arret, { other: STOP.other }, "sine.out"); // the other settles at the edge ON the word
  // the first half-second the tyre also sinks in the frame (the giant « 50 » takes the top slot above it)
  const sink = t.k50 - 0.2;
  const kSink = sink / t.arret;
  const mSink = STOP.start + (M1 - STOP.start) * BRAKE(kSink);
  shot(0, sink, { ...POSE0, tz: hubZ(mSink), d: 360, shift: -70, az: -31 }, part(BRAKE, 0, kSink));
  // retouche 07/12 (quasi fixe 1 → 4.7): three moves, each riding the car — after the punch on « continue » the camera
  // drops and pushes onto the contact and its spray; after « été » it swings round toward your flank
  const mAt = (time) => STOP.start + (M1 - STOP.start) * BRAKE(time / t.arret);
  const kick = t.choc + 0.15;
  const turn = t.ete + 0.28;
  shot(sink, kick - sink, { ...POSE0, tz: hubZ(mAt(kick)), d: 350, shift: 20, az: -36, el: 4 }, part(BRAKE, kSink, kick / t.arret));
  shot(kick, turn - kick, { ...POSE0, tz: hubZ(mAt(turn)), ty: 20, d: 290, shift: 170, az: -47, el: -1 }, part(BRAKE, kick / t.arret, turn / t.arret));
  shot(turn, ride - turn, { ...POSE0, tz: hubZ(mRide), ty: 26, d: 300, shift: 170, az: -80, el: 3 }, part(BRAKE, turn / t.arret, kRide));
  st(t.arret - 0.45, 0.45, { kmhOther: 0 }, "power1.in"); // the header's « Hiver » falls to 0 on « Arrêtée »
  st(t.arret, 0.45, { dipOther: 0 }, "back.out(2.2)"); // its nose comes up and rocks back: stopped
  // the hookTitle (« Pneus été / sur la neige ») holds the top slot until the accroche is said: no giant « 50 »
  // keyFigure(tl, { at: t.k50 - 0.15, hideAt: t.choc + 0.55, value: 50, count: 0, unit: "kilomètres-heure", kicker: "Tu freines à", tone: "ink" });
  punch(t.choc, 0.06);
  // the hookTitle « Pneus *été* » names your tyre while the voice says it: no chip over it
  // chip("chip-ete", A.mineFL, 0, -330, t.ete - 0.05, ride - 0.15);

  // the two: from your left flank, low — your tyre in front, the other's beyond, through your glass car
  const TWO = { ...P, tx: (MX + OX) / 2 - 20, ty: 40, tz: (hubZ(M1) + OZ) / 2, d: 720, az: -68, el: 7, fov: 36, shift: 130, drift: 0.2 };
  shot(ride, t.arret + 0.3 - ride, TWO, "sine.inOut");
  chip("chip-hiver", A.otherFL, 0, -230, t.hiver - 0.05, t.promesse - 0.3);
  st(t.arret, 0.6, { fx: (MX + OX) / 2, fz: OZ - 100, fs: 500 }, "sine.inOut");

  /* ═════ your tyre: « Dans un essai, tu roules encore à trente. La différence ? Un seul symbole, sur tes pneus. » ═════ */
  const push = t.diff + 0.25; // the push onto the tyre (the figure is gone)
  const reach = t.symbole - 0.1; // the camera is on your tyre
  const leave = t.scene - 0.16; // it pulls back
  // retouche 07/12: you slide on 1.6 m through « essai… trente », the camera follows you (it was 0.5 m, a still frame)
  const ROLL = glide(0.75, 0.3);
  st(t.arret, reach - t.arret, { mine: M2 }, ROLL);
  const mRoll = (time) => M1 + (M2 - M1) * ROLL((time - t.arret) / (reach - t.arret));
  const follow = (time) => 0.65 * hubZ(mRoll(time)) + 0.35 * OZ;
  st(reach, leave - reach, { mine: M3 }, "none");
  st(t.k30 - 0.5, 0.5, { kmh: KMH_LEFT }, "power1.out"); // the header counts down with the giant figure
  // VIEW.mineTyre aimed at the empty frame on the sidewall (MARK: r 29.5, 35° from the top toward the front, turning
  // with the wheel — aimed where it is on « symbole »), not at the hub: centred under the top slot
  const mk = (35 + ((100 * 0.04) / 34) * (180 / Math.PI)) * (Math.PI / 180);
  const markAt = (pos) => ({ tx: MX - 11, ty: MY + 29.5 * Math.cos(mk), tz: hubZ(pos) - 29.5 * Math.sin(mk) });
  const TYRE_IN = { ...VIEW.mineTyre, ...markAt(-0.04), d: 185, shift: 40, drift: 0.2 };
  // the two tyres side by side under the giant « 30 »: yours still rolling (signal), the other's still (veille)
  const mid = t.k30 - 0.3;
  const TWO1 = { ...TWO, tx: TWO.tx - 15, tz: follow(mid), az: -76, el: 6, d: 670, shift: 120 };
  const TWO2 = { ...TWO, tx: TWO.tx - 30, tz: follow(push), az: -96, el: 8, d: 570, shift: 110 };
  shot(t.arret + 0.3, mid - t.arret - 0.3, TWO1, "sine.in");
  shot(mid, push - mid, TWO2, "sine.out");
  shot(push, reach - push, TYRE_IN, "sine.inOut", TWO2.d);
  shot(reach, leave - reach, { ...TYRE_IN, tz: markAt(M3).tz, az: -130, el: 11 }, "none"); // rides the slow roll
  st(t.promesse, reach - t.promesse, { fx: MX, fy: MY, fz: hubZ(M2), fs: 80 }, "sine.inOut");
  st(reach, leave - reach, { fz: hubZ(M3) }, "none");
  keyFigure(tl, { at: t.k30 - 0.15, hideAt: push + 0.05, value: KMH_LEFT, from: 50, unit: "kilomètres-heure", kicker: "Tu roules encore à", tone: "signal" });
  st(t.symbole - 0.1, 0.3, { markMine: 1 }, "power2.out");
  punch(t.symbole, 0.06);
  st(leave, 0.3, { markMine: 0 }, "sine.in");

  /* ═════ the scene: « Elle s'est arrêtée au bord du passage piéton. Tu glisses dessus… et quelqu'un traverse. » ═════ */
  const SCENE = { ...VIEW.scene };
  const SCENE2 = { ...SCENE, az: -52, el: 22, d: 1850 }; // a slow orbit while the ruler runs
  // retouche 07/12: the pull-back lands on the two cars at the bands (« au bord du passage piéton »), drifts in on you as
  // you slide; a cut before « et quelqu'un traverse » onto your bonnet and the pedestrian; a cut before « Il » to the wide
  const edge = t.scene + 1.35;
  const EDGE = { ...SCENE, tx: 40, ty: 20, tz: 40, d: 1050, az: -58, el: 22 };
  const EDGE2 = { ...EDGE, tx: -20, tz: -20, d: 950, az: -50, el: 19 };
  const meet = t.pieton - 0.48;
  const PED = { ...P, tx: -235, ty: 90, tz: -190, d: 820, az: -142, el: 10, fov: 34, shift: 110, drift: 0.2 };
  shot(leave, edge - leave, EDGE, "sine.inOut", TYRE_IN.d);
  st(leave, edge - leave, { fx: 0, fy: 40, fz: -60, fs: 900 }, "sine.inOut");
  shot(edge, meet - edge, EDGE2, "sine.inOut");
  cut(meet, null, PED, { fx: -200, fy: 60, fz: -190, fs: 500 });
  shot(meet, t.il - 0.1 - meet, { ...PED, tx: -210, d: 740, az: -148 }, "sine.out");
  st(leave, t.glisses - 0.08 - leave, { mine: M4 }, "none");
  st(t.glisses - 0.08, t.pieton - t.glisses + 0.08, { mine: M5 }, "power1.out");
  // someone steps out from the left bank as you slide, and stands in front of your bonnet on « traverse »
  st(t.pieton - 0.75, 0.3, { walker: 1 }, "sine.out");
  st(t.pieton - 0.75, 0.85, { walk: W1 }, "sine.out");
  now(t.pieton - 0.76, { walk: W0 });
  punch(t.pieton, 0.06);
  chip("chip-pieton", A.walker, 0, -150, t.pieton - 0.3, t.il - 0.35); // out before the cut to the wide
  // time stops: the spray falls (the header keeps the 30 you still had)
  st(t.pieton + 0.3, 0.6, { skid: 0.55 }, "sine.out");

  /* ═════ « Il te faut encore vingt mètres. » ═════ */
  const dive = t.ce - 0.1;
  cut(t.il - 0.1, null, SCENE, { fx: -60, fy: 40, fz: -500, fs: 900 });
  shot(t.il - 0.1, dive - t.il + 0.1, SCENE2, "sine.inOut");
  st(t.il + 0.3, 1.1, { ruler: 1 }, "sine.inOut");
  keyFigure(tl, { at: t.k20 - 0.15, hideAt: dive + 0.95, value: 20, prefix: "+", unit: "mètres", kicker: "Il te faut encore", tone: "signal" });

  /* ═════ « Ce qui te manque tient dans un pneu. » — onto the other's front-left tyre, stopped at the edge ═════ */
  const land = t.pneu + 0.2;
  shot(dive, land - dive, { ...VIEW.tyreRoad, drift: 0.15 }, "sine.inOut", SCENE2.d);
  st(dive, land - dive, { fx: OX, fy: OY, fz: OZ, fs: 60 }, "sine.inOut");
}
