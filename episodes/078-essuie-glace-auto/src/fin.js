// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier.
// docs/078-actes.md › fin.js. toverdict (42.81) → the end (66.13). Every shot moves (D.path), the clock runs on in real
// time to the like (the brush rolls over the roof and away), then holds.
//   chute 1   42.81 → 46.25  « Il ne voit pas la pluie : il voit ton verre perdre sa lumière. »  your POV, the storm on
//             the glass, the wipers racing, the sensor's veille under the mirror; a push toward it. retitle: « La pluie »
//             struck on « pas », « Ton verre s'éteint » on « perdre », gone before the cut. The account name lights (verdict)
//   chute 2   46.25 → 49.05  « Pour lui, un lavage, c'est un orage. »  the bay whole: gantry, foam, jets, the tubes, the
//             daylight; a slow orbit (never past the left wall); punch « orage »
//   comment   49.05 → 52.98  « Qui les arrête ? Toi : les manuels disent Off avant un lavage. »  your hand on the stalk,
//             the camera closing in from the rim to the ring; on « Off » the thumb turns it AUTO → OFF (two notches); the
//             wipers stop out of shot (they are parked when we see them again). Chips « Auto », then « Off »
//             52.98 → 55.60  « En commentaire : Auto… ou Off ? »  the bay again (orage's orbit carried on, lowered): the
//             white car, its blades still, the brush rolled on to the tail; duelCall, each answer on its word, BOTH stay lit
//             in the stalk's own colours (AUTO's notch veille, OFF ink): the film never answers
//   like/abo  55.60 → 64.26  ONE orbit round the car rolling out into the low sun (likeCall, then nextFile + chevrons)
//   boucle    64.26 → end    a cut back into your POV a little behind POSE0, FIRST's state (the brush at the nose, the
//             clock at −6), the wipers sweeping; D.loop brings the camera and every number back to the first frame
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, STAGED, FIRST, POSE0 } from "./world.js";
import { WIPE_CHUTE, CLOCK_CHUTE } from "./acte3.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
const POV0 = { ...VIEW.pov, d: 192, az: -9.5, el: -3 };
const POV1 = { d: 172, az: -4.5, el: -4.8 };
const POV2 = { ...T(0, 127, -140), d: 150, az: 0.5, el: -6.2 };
// the bay: az −158 → −166 only (past −150 at this distance the camera leaves through the left wall)
const BAY0 = { ...VIEW.bay, d: 660, az: -157, el: 14 };
const BAY1 = { d: 630, az: -161.5, el: 16 };
const BAY2 = { d: 605, az: -166, el: 18 };
// your hands, then the stalk (voiture.js journal: never from above; the hand kept short and soft)
// (retouche 15/12: the hand read as a toy for 3.9 s. « Qui les arrête ? » is now the racing blades from your seat; the
// cut on « Toi » goes to the ring alone — its AUTO notch, the thumb's tip on its ribs, the rest of the hand soft below)
const RACE0 = { ...VIEW.pov, d: 178, az: -3, el: -4.2 };
const RACE1 = { d: 168, az: 0.5, el: -5 };
const STALK1 = { ...VIEW.stalk, ...T(-20.5, 92, -39.3), d: 16, az: 70, el: 40, fov: 32, dof: 8 };
const STALK2 = { d: 14.5, az: 64, el: 42 };
// the bay again, the orbit of « orage » carried on (az −167 → −171: the left wall is past −150 at this distance): the white
// car whole, its blades parked, the brush rolled on to the tail; lowered under the duel. (The bonnet low, VIEW.climax,
// showed a white wall and a dark glass once the brush had left, p2; the car's face high, a dark glass and foam, p4.)
const STILL0 = { ...VIEW.bay, d: 604, az: -163.5, el: 19, shift: -110 };
const STILL1 = { d: 578, az: -174, el: 14.5 };
// the car rolling out into the low sun, then one slow orbit under the panels (the car under y ≈ 790)
// (the car held at exit ≈ 600: at 700 with the orbit at az 161 it came in cropped on the right, planche p2 61 s)
// `npm run camera`: 3 °/s was a still from 55.7 to 64.3 s — the orbit turns ≈ 30° and rises 10°; it pulls back and opens
// the lens (fov 40 → 50) as the car turns three quarters, so that its length still fits the frame
const OUT0 = { ...VIEW.out, d: 468, az: 187, el: 1.5, shift: -170 };
const OUT1 = { d: 482, az: 177, el: 3.5 };
const OUT2 = { d: 515, az: 167, el: 7, fov: 45 };
const OUT3 = { d: 560, az: 157, el: 11, fov: 50 };
// the loop: your POV a little behind the first frame (D.loop pushes in to POSE0, the way act 1 goes on pushing)
const LOOP = { ...POSE0, d: 292 };

/** The wipers' speed after the leap (cycles/s, act 3's), and where they park after « Off ». */
const WIPE_RATE = 1.09;
const WIPE_OFF = 24;

export default function fin({ D }) {
  const { tl, st, cut, path, chip, punch } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", pas: "verdict", perdre: "perdre", pour: "chute:pour", orage: "chute:orage",
    tocta: "tocta", toi: "toi", off: "comment:off", commentaire: "comment:commentaire", qauto: "qauto", qoff: "qoff",
    tolike: "tolike", like: "like", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", aboEnd: "abo$",
    toloop: "toloop", rewind: "rewind", touche: "touche",
  });

  /* the story's clock: real time from « Zéro » (36.68) to the like, then held */
  st(t.toverdict, t.tolike - t.toverdict, { clock: CLOCK_CHUTE + (t.tolike - t.toverdict) }, "none");
  /* the wipers: at act 3's speed until « Off », then they settle to their park */
  const wOff = WIPE_CHUTE + WIPE_RATE * (t.off - t.toverdict);
  st(t.toverdict, t.off - t.toverdict, { wipe: wOff }, "none");
  st(t.off, 0.85, { wipe: WIPE_OFF }, "sine.out");

  /* CHUTE 1 — what it really sees */
  const cBay = t.pour - 0.08;
  cut(t.toverdict, SET.SCENE, POV0, {
    ...STAGED, clock: CLOCK_CHUTE, wipe: WIPE_CHUTE, wet: 1, flood: 1, jets: 0.8, foam: 0.6, mist: 0.8, driver: 1, thumb: 0,
    stalk: 1, seen: 0.35, alive: 1, exit: 0, spin: 1,
  });
  path([[t.toverdict, POV0], [t.perdre - 0.2, POV1], [cBay, POV2]]);
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.pas, swapAt: t.perdre - 0.05, hideAt: cBay - 0.26 });
  D.verdict(t.pas);

  /* CHUTE 2 — for it, a wash is a storm */
  cut(cBay, SET.SCENE, BAY0, { ...STAGED, wet: 1, flood: 1, jets: 1, foam: 0.7, mist: 0.9, driver: 1, thumb: 0, stalk: 1, exit: 0 });
  path([[cBay, BAY0], [t.orage, BAY1], [t.tocta, BAY2]]);
  punch(t.orage, 0.06);

  /* COMMENT — you: the stalk, AUTO → OFF on « Off » */
  const cStill = t.commentaire - 0.2; // the breath before « En commentaire »
  const cToi = t.toi - 0.08; // a few frames before « Toi »
  cut(t.tocta, SET.SCENE, RACE0, { ...STAGED, thumb: 1, driver: 1, stalk: 1, wet: 1, flood: 1, jets: 0.8, foam: 0.6, exit: 0 });
  path([[t.tocta, RACE0], [cToi, RACE1]]);
  cut(cToi, SET.SCENE, STALK1, {});
  path([[cToi, STALK1], [cStill, STALK2]]);
  st(t.off - 0.05, 0.3, { stalk: 0 }, "power2.inOut");
  chip("chip-auto", null, 96, 470, cToi + 0.1, t.off - 0.3);
  chip("chip-off", null, 96, 470, t.off - 0.02, cStill - 0.16);

  /* « En commentaire : Auto… ou Off ? » — the blades still, the brush goes; the film does not answer */
  cut(cStill, SET.SCENE, STILL0, { ...STAGED, thumb: 0, driver: 1, stalk: 0, wet: 1, flood: 0.8, jets: 0.5, foam: 0.3, mist: 0.8, exit: 0 });
  path([[cStill, STILL0], [t.tolike, STILL1]]);
  duelCall(tl, { from: t.commentaire - 0.08, word: t.commentaire, aAt: t.qauto, bAt: t.qoff, to: t.tolike - 0.3, toneA: "veille", toneB: null });

  /* LIKE, then the NEXT FILE — one orbit round the car in the sun */
  // (retouche 15/12: overexposed at 57.0, the white ate the car: the spray's sun shaft down (mist 0.4 → 0.1), the bay's
  // light a little lower)
  cut(t.tolike, SET.SCENE, OUT0, { ...STAGED, thumb: 0, driver: 1, stalk: 0, jets: 0, flood: 0.3, wet: 0.6, foam: 0.25, mist: 0, bay: 0.4, exit: 380 });
  st(t.tolike, t.abo + 0.6 - t.tolike, { exit: 600 }, "sine.out");
  st(t.abo + 0.6, t.toloop - t.abo - 0.6, { exit: 640 }, "none"); // still creeping into the sun: never a frozen car
  path([[t.tolike, OUT0], [t.abo, OUT1], [t.prochain + 1.6, OUT2], [t.toloop, OUT3]]);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.prochain + 0.7, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* BOUCLE — back to the first frame: FIRST's state, the wipers already sweeping into its phase */
  // (retouche 15/12: the loop's sine.inOut glide stopped the blades on the last frames, they sweep on frame 0. Linear:
  // the wipers arrive at FIRST.wipe at act 1's own speed (0.794 cycle/s), and the camera still pushing, as shot 1 does)
  const WR = (3 - FIRST.wipe) / t.touche; // act 1: FIRST.wipe → 3 by « touché », linear
  cut(t.toloop, SET.SCENE, LOOP, { ...FIRST, wipe: FIRST.wipe - WR * (D.tEnd - t.toloop) });
  st(t.toloop, t.rewind - t.toloop, { wipe: FIRST.wipe - WR * (D.tEnd - t.rewind) }, "none");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: LOOP.d, ease: "none" });
}
