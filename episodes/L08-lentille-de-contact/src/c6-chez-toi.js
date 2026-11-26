// c6 — the end of « Étape 5 » (the pierced blister, the cadence, your finger) · « Une lentille peut-elle passer derrière
// ton œil ? » · « Le liquide qui ne doit jamais toucher ta lentille » (the answer, the comment, the like, the rendez-vous,
// the loop) — HAND.c56 (478,07) → the end (590,47). The plan, phrase by phrase: docs/L08-actes.md § c6 (and
// docs/L08-actes-maj.md); journal docs/journal/L08-c6-chez-toi.md.
// Every instant is read off the script (D.at, the verified k… cues); a cut lands ON a frame (onFrame), a few frames before
// its words. A cut inside a place gives what changes; a cut from place to place gives a COMPLETE state. Between two cuts
// the camera rides D.path (it never brakes into a cut). No number is carried by two tweens at once, and no cut sets a
// number that a tween is still carrying. No TikTok block here (they break a long's page): the calls are the voice's.
import * as THREE from "three";
import { glide } from "@kit/direct.js";
import { fact } from "@kit/long.js";
import { threadCall, retitle } from "@kit/blocks.js";
import { SET, ITEM, AT, VIEW, HAND, FIRST, POSE0, CLOSE, SHARP, onFrame, cardAt, heroAt } from "./world.js";
import { ST, FILET, EYE, SEAT } from "./plan.js";

const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const [RX, DY, RZ] = heroAt(ST.reject.x); // the hero slot in front of the air jet: the pierced blister
const BX = RX + 20; //                      the reject bin (machines.js: its floor at y 560, centred on z ST.reject.z)
const AX = EYE.cornea.apex[0]; //           the cornea's top (x)
const FY = FILET.at[1];
const A1 = [-13.72, 3.83, 0.15]; //         the drop on the lens that carries the amoeba (oeil.js · A1)
const SX = SEAT.at[0]; //                   the lens seated on the eye (x)
/** Where the lights stand around (the shadows' box). */
const FOC = (x, y, z, s) => ({ fx: x, fy: y, fz: z, fs: s });

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const OA = world.oeil.A;
  const LA = world.lentille.A;
  /** A label (≥ 1,5 s, gone before the next cut): its text at (x, y) of the 1920 × 1080 picture, its leader on `anchor`. */
  const lab = (title, sub, anchor, x, y, from, to) => co.add({ title, sub, anchor, x, y, align: "start" }).show(tl, from).hide(tl, to);
  const vTear = new THREE.Vector3(-12.78, 2.5, 0.05); //   the tear film under the lens (section)
  const vLensC = new THREE.Vector3(-12.41, 3.9, 0.1); //  the lens, cut (colle)
  const vCornC = new THREE.Vector3(-12.82, 0.6, 0.1); //  the cornea, cut (colle)
  const vRain = new THREE.Vector3(-22, 30, -4); //         the water falling on the face

  // the header on the eye: the step off (« Hors chaîne »), no readout
  const EYE_OFF = { etape: 0, ctrl: 0, oxyOn: 0, tempOn: 0 };

  /* ═════════ 478,07 → 483,55 · « Un opercule percé, une coque fendue… et elle n'est plus stérile. Ce blister-là se jette. » ═════════ */
  // the seam c56 (in): the push into the autoclave goes on into a blister held at the reject station (along = ST.reject.x:
  // the hero slot sits in front of the air jet). HAND.c56.to aims at the bin's own place (z 900), where the blister is not:
  // this half of the seam aims at the blister (c5 lays the out half: its `to` is not read there).
  const h56 = HAND.c56;
  const tIn = onFrame(at(h56.at)); //                            478,07
  const BL = { ...P, ...CLOSE, tx: RX, ty: DY + 5, tz: RZ, az: -8, el: 36 }; // az ≥ −12, el 34–37: no studio panel on the foil
  const BL0 = { ...BL, d: 104 };
  const BL1 = { ...BL, d: 92 };
  D.match(tIn, h56.from, [BL0, BL1], {
    ...h56.opt,
    only: "in",
    set: SET.USINE,
    state: {
      ...AT.usine, fc: 0, bc: 0, close: 0, dose: 0, cure: 0, along: ST.reject.x, ride: 0, rideAt: 0,
      blister: 1, saline: 1, foil: 1, seal: 0, pierce: 0, scan: 0, dark: 0, reject: 0, door: 0, steam: 0,
      etape: 5, ctrl: 0, oxyOn: 0, tempOn: 0, mood: 0, ...FOC(RX, DY, RZ, 300),
    },
  });
  const tBin = F("kJette", -0.93); //                            482,30: « Ce blister-là… »
  path([
    [tIn + h56.opt.after, BL1],
    [at("kFendue"), { d: 84, az: -5, el: 37 }],
    [at("perce:stérile"), { d: 78, az: -2 }],
    [tBin, { d: 74, az: 1, el: 38, ty: DY + 3 }], //             the camera drops with what is about to fall
  ]);
  st(at("kPerce") - 0.12, 0.45, { pierce: 1 }, "power2.out"); //  the foil holed, the cup cracked (signal)
  lab("Opercule percé", "coque fendue", LA.foil, 1240, 330, at("kFendue") - 0.4, tBin - 0.25);

  // CUT (same place, a match on the fall): the air jet blows it off, it falls into the reject bin among the others
  const BIN = { ...P, ...SHARP, tx: BX - 10, ty: 600, tz: ST.reject.z, d: 380, az: -25, el: 52 }; // the rejects (signal rims) on the floor
  cut(tBin, null, BIN, { blister: 0, pierce: 0, ...FOC(BX, 700, 500, 900) });
  const tCad = F("cadence", -0.15); //                            483,80
  path([[tBin, BIN], [at("kJette"), { tx: BX + 12, ty: 592, d: 372 }], [tCad, { tx: BX + 30, ty: 588, d: 380 }]]);
  st(at("kJette") - 0.8, 1.0, { reject: 1 }, "none"); //        the puff, the flight: it lands on « jette »
  punch(at("kJette"), 0.05); //                                   « …se jette. » (the chapter's one punch)

  /* ═════════ 483,94 → 491,79 · « Et la chaîne ne s'arrête jamais… plus d'un milliard et demi par an. Une cinquantaine par seconde… » ═════════ */
  // CUT (same place, the travel to the right goes on): the whole line, the pallets flowing, a low glide along it
  const tDoigt = F("doigt", -0.15); //                            491,95
  const LW0 = { ...VIEW.lineWide, tx: 7600, d: 15500, az: -27, el: 12 };
  cut(tCad, null, LW0, { fc: 1, bc: 1, close: 1, dose: 1, cure: 1, blister: 0, reject: 0, along: 9000, ...FOC(9000, 900, 0, 9000) });
  st(tCad, tDoigt - tCad - 0.05, { along: 11400 }, "none"); //   ≈ 300 cm/s: the stripes of the pallets read
  path([
    [tCad, LW0],
    [at("kChaine") + 1.5, { tx: 8400, d: 13600, az: -24, el: 10 }],
    [at("kMilliard"), { tx: 9900, d: 11200, az: -20, el: 8 }],
    [tDoigt, { tx: 11400, ty: 980, d: 9400, az: -16, el: 6 }],
  ]);
  const fCad = fact(tl, { id: "c6-cadence", k: "Un seul fabricant · pour les États-Unis", v: "> 1,5 MILLIARD / AN", s: "≈ 50 par seconde, en moyenne", from: at("kMilliard") - 0.25, to: tDoigt - 0.06 });
  tl.fromTo(fCad.querySelector(".fact__s"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, at("kSeconde") - 0.15); // said, then shown

  /* ═════════ 492,10 → 500,43 · « Puis un matin, elle arrive au bout de ton doigt… Et si elle passait derrière ton œil ? » ═════════ */
  // CUT (USINE → OEIL, a mix on the movement: the line flows right, your finger rises to the right): your finger, the lens
  // on its tip, your face in glass; then the camera turns toward the temple, the back of the globe in the dark
  const FG0 = { ...P, ...SHARP, tx: -27, ty: -9, tz: 5, d: 100, az: -50, el: 8 };
  cut(tDoigt, SET.OEIL, FG0, { ...AT.oeil, face: 1, onEye: 0, finger: 0.45, o2: 0, through: 1, mood: 0, ...EYE_OFF }, { fade: 0.2 });
  st(tDoigt, at("kPoser") - 0.25 - tDoigt, { finger: 0.88 }, "sine.out"); // it comes up
  st(at("kPoser") - 0.2, 2.2, { finger: 1, onEye: 0.5 }, "sine.inOut"); //  « Il reste à la poser… » : halfway to the eye
  const tCard6 = onFrame(cardAt(D, "flotte")); //                 501,13 (the mid-roll at 500,7 falls before the whip)
  const FG5 = { ...P, ...SHARP, tx: -8, ty: 0, tz: 0, d: 64, az: 8, el: 5 };
  path([
    [tDoigt, FG0],
    [at("kDoigt"), { tx: -24, ty: -6, tz: 4, d: 86, az: -53, el: 10 }],
    [at("kPoser"), { tx: -20, ty: -3, tz: 3, d: 72, az: -52, el: 9 }],
    [at("kPeur"), { tx: -16, ty: -1.5, tz: 2, d: 66, az: -36, el: 7 }],
    [at("kDerriereQ"), { tx: -9, ty: -0.5, tz: 0.5, d: 66, az: -2, el: 6 }], // « derrière ton œil ? » : the temple side
    [tCard6 - 0.4, FG5],
  ]);
  lab("Ta lentille", "au bout de ton doigt", OA.fingertip, 1240, 360, at("kDoigt") - 0.1, at("kPoser") + 0.5);

  /* ═════════ the card « Une lentille peut-elle passer derrière ton œil ? » (501,13) ═════════ */
  // a whip under the card (dip): the push toward the eye goes on into its section, the cornea, the lens on its tears
  // the section close enough for the layers to read (tears 0,12 · lens 0,25 · cornea 0,55 cm): ≈ VIEW.colle
  const FLO = { ...P, tx: AX + 0.2, ty: 2.5, tz: 0, d: 10, az: 4, el: 2, fov: 32 };
  const SC = { ...FLO, ...SHARP };
  D.match(tCard6, [FG5, { ...FG5, d: 50, az: 11 }], [{ ...SC, d: 14, az: 2 }, { ...SC, d: 11.5, az: 3 }], {
    before: 0.4, after: 1.4, fade: 0.25, kind: "dip",
    state: { cut: 1, onEye: 1, finger: 0, face: 0, decenter: 0, o2: 0, through: 1, tears: 1, ...FOC(AX, 2, 0, 20) },
  });
  threadCall(tl, { from: tCard6 + 0.15, to: tCard6 + 2.6, text: "Le liquide interdit ? Juste après." });

  /* ═════════ 502,02 → 509,95 · « Sur ton œil, la lentille ne colle pas. Elle flotte sur tes larmes… et renouvelle un peu la larme dessous. » ═════════ */
  const tE34 = F("kClignement2", -0.5); //                         505,60
  path([
    [tCard6 + 1.4, { ...SC, d: 11.5, az: 3 }],
    [tCard6 + 2.6, { d: 10.7, az: 4 }], //                         sharp as long as the card is there
    [at("kFlotteL"), { d: 10.1, az: 5, ty: 2.6, ...CLOSE }], //    then the layers of a close shot
    [tE34, { d: 9.7, az: 6, ty: 2.7 }],
  ]);
  lab("Film de larmes", "la lentille flotte dessus", vTear, 1240, 380, at("kColleP") + 0.4, tE34 - 0.2);
  // CUT (same place): the eye three-quarters, the lens off-centre; the blink puts it back
  const tSC2 = F("kRenouvelle", -0.15); //                         508,20
  const E34 = { ...VIEW.eye34, d: 58, az: -44 };
  cut(tE34, null, E34, { cut: 0, decenter: 1, ...FOC(-8, 0, 0, 40) });
  path([[tE34, E34], [at("kRecentre"), { d: 54, az: -41 }], [tSC2, { d: 51, az: -39 }]]);
  st(at("kClignement2") - 0.1, 0.13, { blink: 1 }, "sine.in");
  st(at("kClignement2") + 0.03, 0.22, { blink: 0 }, "sine.out");
  st(at("kClignement2") + 0.02, 1.25, { decenter: 0 }, "power2.out"); // « ta paupière la recentre… »
  // CUT (same place, back in the section): the tear under the lens is renewed (its sheen runs down)
  const tSec = F("derriere", -0.15); //                            509,96
  const SC2 = { ...FLO, ...CLOSE, d: 9.6, az: 5, ty: 2.2 };
  cut(tSC2, null, SC2, { cut: 1, ...FOC(AX, 2, 0, 20) });
  path([[tSC2, SC2], [at("kRenouvelle") + 0.8, { d: 10.4, ty: 2 }], [tSec, { d: 11.6, ty: 1.8, az: 3 }]]); // pulling back into the cut

  /* ═════════ 510,11 → 519,39 · « Et non, elle ne peut pas passer derrière… C'est un cul-de-sac. Fermé. » ═════════ */
  // CUT (same place, the same face of the section, wider: the pull-back goes on): the whole eye in half; then the camera
  // follows the fine skin as it folds back and climbs to the lid
  const tCo = F("coince", -0.12); //                               519,42
  const SE0 = { ...VIEW.section, d: 62, ty: 1, az: -8 };
  cut(tSec, null, SE0, { fornix: 0, slip: 0, o2: 0, ...FOC(-6, 2, 0, 40) });
  path([
    [tSec, SE0],
    [at("derriere:fine"), { tx: -6, ty: 3.5, d: 54, az: 3 }],
    [at("kReplie"), { tx: -5.5, ty: 6.5, d: 46, az: 1, el: 2, ...CLOSE }],
    [at("kRemonte") + 0.6, { tx: -5.2, ty: 8.2, d: 39 }],
    [at("kCulDeSac"), { tx: -5, ty: 9, d: 34, az: 0 }], //          VIEW.fornix
    [tCo, { d: 32, az: 3 }],
  ]);
  st(at("derriere:fine") + 0.1, 4.4, { fornix: 1 }, "sine.inOut"); // the veille line runs along the skin, folds, climbs
  lab("Conjonctive", "la fine peau du blanc de l'œil", OA.limbusTop, 1240, 300, at("derriere:fine") + 0.1, at("kReplie") - 0.1);
  lab("Cul-de-sac", "fermé", OA.fornixUp, 1240, 300, at("kCulDeSac") - 0.3, tCo - 0.2);
  punch(at("kFerme"), 0.05); //                                    « Fermé. » (the chapter's one punch)

  /* ═════════ 519,54 → 523,63 · « Au pire, elle se glisse sous la paupière du haut. Elle s'y cache. Elle ne s'y perd pas. » ═════════ */
  // CUT (same place, closer on the same fold): the lens slides up under the lid and stops against the closed fold
  const tCh = F("chute", -0.15); //                                523,56
  const CO = { ...P, ...CLOSE, tx: -7, ty: 7.5, tz: 0, d: 26, az: -3, el: -3 };
  cut(tCo, null, CO, {});
  path([[tCo, CO], [at("kGlisseP"), { ty: 7.8, d: 24.5, az: 4 }], [at("kCache"), { ty: 8.6, d: 23, az: 9 }], [tCh, { ty: 9, d: 22, az: 12 }]]);
  st(at("kGlisseP") - 0.1, 1.7, { slip: 1 }, "sine.inOut");
  lab("Paupière du haut", null, OA.lidUp, 1240, 330, at("kGlisseP") - 0.05, at("kCache") + 0.35);

  /* ═════════ 523,71 → 532,19 · the chute « …un bout de plastique… Tu poses un filet gorgé d'eau… même le pire. » ═════════ */
  // CUT (same place): the lens back on the eye, three-quarters, under the title; the account name lights up on the truth
  const tNet = F("kFiletC", -0.17); //                             527,10
  const CH0 = { ...VIEW.eye34, d: 60, az: -40, el: 10 };
  cut(tCh, null, CH0, { cut: 0, slip: 0, fornix: 0, o2: 0, through: 1, ...FOC(-8, 0, 0, 40) });
  path([[tCh, CH0], [at("kPlastiqueC"), { d: 54, az: -36 }], [tNet, { d: 48, az: -32, el: 11 }]]);
  retitle(tl, { showAt: at("chute") - 0.1, strikeAt: at("kPlastiqueC") + 0.5, swapAt: at("kFiletC"), hideAt: at("chute:forme") + 0.45 });
  D.verdict(at("kFiletC"));
  // CUT (OEIL → BANC, a mix on the shape: the lens's dome becomes the block of the net, at the same place): the net, full
  // of water; a drop comes, it drinks it; « même le pire » : the rim turns signal
  const FL0 = { ...VIEW.filet, d: 80, az: -36 };
  cut(tNet, SET.BANC, FL0, AT.banc(ITEM.FILET, { chain: 2, soak: 1, sil: 0, o2net: 0, block: 0, leach: 0, wetting: 0, mood: 0, ...EYE_OFF }), { fade: 0.2 });
  const tSh = F("du", -0.16); //                                   532,65
  path([[tNet, FL0], [at("chute:boit"), { d: 72, az: -31 }], [tSh - 0.6, { d: 64, az: -27, el: 14 }]]);
  st(at("chute:boit") - 0.5, 0.35, { wetting: 0.05 }, "power2.out"); // the drop lands on the block
  st(at("chute:boit") - 0.05, 1.3, { wetting: 1 }, "sine.inOut"); //   « …boit tout ce qu'on lui donne… »
  st(at("kPire") - 0.4, 0.3, { mood: 1 }); //                       « …même le pire. »

  /* ═════════ the card « Le liquide qui ne doit jamais toucher ta lentille » (531,91) ═════════ */
  // a whip down under the card (dip): the camera falls with the water — from the net to the shower on your face
    const SH = { ...VIEW.shower, side: 320 };
  D.match(tSh, [{ ...VIEW.filet, d: 64, az: -27, el: 14 }, { ...VIEW.filet, d: 58, az: -25, el: 18, ty: FY - 6 }], [{ ...SH, ty: 24, d: 262 }, { ...SH, ty: 17, d: 250 }], {
    set: SET.OEIL, before: 0.6, after: 1.0, fade: 0.25, kind: "dip",
    state: { ...AT.oeil, face: 1, rain: 1, onEye: 1, o2: 0, finger: 0, mood: 1, ...EYE_OFF, ...FOC(-8, 4, -4, 60) },
  });

  /* ═════════ 532,81 → 540,59 · « Le liquide du début, c'est l'eau du robinet. Celle de ta douche. Et toute eau qui n'est pas stérile… » ═════════ */
  const tEy = F("du:toute", -0.3); //                              536,61
  path([[tSh + 1.0, { ...SH, ty: 17, d: 250 }], [at("kRobinet"), { d: 240, az: -40 }], [at("kDouche"), { d: 228, az: -42, ty: 15 }], [tEy, { d: 216, az: -44, ty: 14 }]]);
  lab("L'eau du robinet", "elle n'est pas stérile", vRain, 1240, 330, at("kRobinet") - 0.05, tEy - 0.2);
  // CUT (same place, on the axis: the eye at the same place, closer): the drops on the lens; then the dive into one of them
  const tAm = F("kAccroche", -0.57); //                            547,38
  const EY0 = { ...VIEW.eye34, d: 64, az: -42, el: 11, side: 230 };
  cut(tEy, null, EY0, { mood: 0, ...FOC(-12, 2, 0, 30) });
  path([
    [tEy, EY0],
    [at("kPiscine"), { d: 50, side: 150 }],
    [at("kMer"), { tx: -13, ty: 2.6, tz: 0.1, d: 30, side: 50, az: -44, el: 12 }],
    [at("amibe") + 0.5, { tx: A1[0], ty: A1[1], tz: A1[2], d: 15, side: 0, az: -46, el: 13 }],
    [at("kAmibe"), { d: 13, az: -48, el: 14 }],
    [at("colle"), { d: 12, az: -58, el: 17 }],
    [tAm, { d: 11.4, az: -64, el: 18, ty: A1[1] + 1.2 }],
  ]);
  st(at("kPiscine") - 0.6, 1.9, { rain: 0 }, "sine.inOut"); //    the shower stops as we go into one drop
  now(at("amibe") - 0.05, { amoeba: 0.012 }); //                    the drop on the lens (the cell still too small to see)

  /* ═════════ 540,97 → 545,31 · « Elle n'est pas stérile. Elle peut contenir une amibe microscopique : l'acanthamoeba. » ═════════ */
  st(at("kAmibe") - 0.45, 0.7, { amoeba: 0.2 }, "sine.inOut"); //  the amoeba in the drop (signal)
  now(at("kAmibe") + 0.4, { amoeba: 1 }); //                        (no change on screen: the cell stays in its drop up to 1)
  lab("Acanthamoeba", "une amibe", OA.amoeba, 1240, 360, at("kAcanth") - 0.15, tAm - 0.6);
  D.quiet(at("kAcanth") - 0.3, tAm); //                             the label names it

  /* ═════════ 545,79 → 554,11 · « Sur une lentille, tout change. L'amibe s'accroche au filet… plaquée contre ta cornée… l'attaquer. » ═════════ */
  st(at("kChange") - 0.2, 0.53, { amoeba: 1.4 }, "sine.in"); //   it leaves the drop, rounds the lens's edge
  // CUT (same place, into the section): between the lens and the cornea, it flattens
  const tRare = F("rare", -0.08); //                                554,42
  const CL0 = { ...VIEW.colle, ty: 4.6, d: 11.5 };
  cut(tAm, null, CL0, { cut: 1, o2: 0, ...FOC(AX, 2, 0, 15) });
  st(tAm, 2.15, { amoeba: 2 }, "sine.out"); //                      « …plaquée contre ta cornée »
  path([[tAm, CL0], [at("kPlaquee"), { ty: 2.4, d: 9.8, az: 2 }], [at("kHeures"), { ty: 2.1, d: 9.3, az: 7 }], [at("kAttaquer"), { ty: 1.8, d: 8.6, az: 15 }], [tRare, { ty: 1.8, d: 8.8, az: 18 }]]);
  lab("Ta lentille", null, vLensC, 1240, 330, at("kPlaquee") - 0.1, at("kHeures") + 1.3);
  lab("Ta cornée", null, vCornC, 1240, 700, at("kPlaquee") - 0.1, at("kHeures") + 1.3);
  st(at("kAttaquer") - 0.1, 0.25, { mood: 1 }); //                  « …et l'attaquer. »

  /* ═════════ 554,50 → 562,35 · « C'est rare : bien moins d'un porteur sur dix mille chaque année… abîmer la vue pour de bon. » ═════════ */
  // the pull-back from the amoeba to the whole eye (the section closes behind the camera): small, nothing gory
  const tFace = F("rare:infection", -0.5); //                       560,13
  path([
    [tRare, { ...VIEW.colle, ty: 1.8, d: 8.8, az: 18 }],
    [at("kRare") + 0.9, { ty: 1.6, d: 16, az: 2, el: 3 }],
    [at("kDix"), { tx: -12.5, ty: 1, d: 30, az: -14, el: 6 }],
    [at("kMajorite"), { tx: AX + 1, ty: 0.5, d: 50, az: -32, el: 9 }],
    [tFace, { d: 62, az: -42, el: 10 }],
  ]);
  st(at("kRare") + 1.0, 1.1, { cut: 0 }, "sine.inOut");
  fact(tl, { id: "c6-rare", k: "Chaque année", v: "< 1 SUR 10 000", s: "porteurs de lentilles", tone: "signal", from: at("kDix") - 0.2, to: tFace - 0.06 });

  /* ═════════ 560,31 → 566,9 · « Et cette infection… » · « Alors la règle tient en une ligne : jamais d'eau. Ni pour rincer tes lentilles… » ═════════ */
  // CUT (same place, wider: the eye in its face, under the water); « jamais d'eau » : the water stops, the rim turns veille
  const tRet = F("kEtui", -0.55); //                                566,92
  const FW0 = { ...P, ...SHARP, tx: -9, ty: 6, tz: -4, d: 215, az: -30, el: 9 };
  cut(tFace, null, FW0, { face: 1, rain: 1, amoeba: 0, ...FOC(-8, 4, -4, 60) });
  path([[tFace, FW0], [at("rare:vue"), { d: 205, az: -36 }], [at("regle"), { d: 192, az: -43 }], [at("kJamais"), { d: 178, az: -51, ty: 5 }], [tRet, { d: 160, az: -60, ty: 4 }]]);
  st(at("kJamais") - 0.1, 0.9, { rain: 0 });
  st(at("kJamais") - 0.05, 0.25, { mood: 0 });

  /* ═════════ 567,07 → 570,11 · « …ni pour leur étui. Et on les retire avant la douche ou la baignade. » ═════════ */
  // CUT (same place, low): your finger comes to the eye and takes the lens off
  const tCom = F("comment", -0.17); //                              570,33
  const RT0 = { ...P, ...CLOSE, tx: -22, ty: -3, tz: 3, d: 66, az: -58, el: -8, fov: 34 };
  cut(tRet, null, RT0, { finger: 0, onEye: 1, rain: 0, o2: 0, ...FOC(-14, -2, 2, 40) });
  path([[tRet, RT0], [at("kRetire"), { tx: -20, ty: -2, d: 60, az: -55 }], [tCom, { tx: -21, ty: -2.5, d: 64, az: -52 }]]);
  st(tRet + 0.05, at("kRetire") - 0.1 - tRet, { finger: 1 }, "sine.out"); // the pad comes onto the lens
  st(at("kRetire"), 1.4, { onEye: 0 }, "sine.inOut"); //             « on les retire » : the lens comes off on your finger

  /* ═════════ 570,50 → 575,71 · « Alors dis-moi en commentaire, sans tricher : sous la douche, tes lentilles… tu les gardes, ou tu les retires ? » ═════════ */
  // CUT: your face, the lens on your eye — the shower comes on. Then the two camps, the lens at the same place of the
  // picture each time (a match on the object), and no answer
  const tGar = F("kGardes", -0.2); //                               574,43
  const tRe2 = F("kRetires", -0.15); //                             575,28
  const CM0 = { ...P, ...SHARP, tx: -10, ty: 8, tz: -3, d: 170, az: -40, el: 10, side: 260 };
  cut(tCom, null, CM0, { finger: 0, onEye: 1, rain: 0, face: 1, ...FOC(-8, 4, -4, 60) });
  path([[tCom, CM0], [at("kCommentaire"), { d: 160 }], [at("kDouche2"), { d: 146, az: -42 }], [tGar, { d: 132, az: -44, ty: 6 }]]);
  st(at("kDouche2") - 0.3, 0.8, { rain: 1 }); //                    « sous la douche »
  const DUEL = { ...P, ...CLOSE, d: 70, az: -80, el: 26, side: 460 }; // the eye (≈ 40 %) on the left half
  const GA = { ...DUEL, tx: SX, ty: 0, tz: 0 }; //                  « tu les gardes » : the lens on the eye, the drops on it
  const RE = { ...DUEL, tx: -22.6, ty: -1.8, tz: 1.9 }; //          « ou tu les retires » : the lens on your fingertip
  cut(tGar, null, GA, { ...FOC(-12, 0, 0, 30) });
  path([[tGar, GA], [tRe2, { d: 67, az: -79 }]]);
  cut(tRe2, null, RE, { finger: 1, onEye: 0, ...FOC(-22, -2, 2, 30) });

  /* ═════════ 576,40 → 582,17 · like — the right half left to YouTube's end screen from 575,5: the subject on the left ═════════ */
  const tAbo = F("abo", -0.17); //                                  582,39
  path([[tRe2, RE], [at("like"), { d: 76, az: -77 }], [at("kRince"), { d: 90, az: -70, el: 22 }], [tAbo, { d: 104, az: -63, el: 18, side: 480 }]]);
  st(at("kRince") + 0.3, 1.2, { rain: 0 }); //                      « …et qui les rince au robinet » said: the water goes

  /* ═════════ 582,56 → 586,97 · « On se retrouve très vite, dans une autre usine, devant un autre objet que tu portes sans y penser. » ═════════ */
  // CUT (same place, lower, the same finger): the lens goes back toward the eye
  const tLoop = F("toloop"); //                                     587,23
  const AB0 = { ...P, ...CLOSE, tx: -12, ty: -1, tz: 1, d: 90, az: -70, el: 8, side: 470 }; // finger and eye on the left half
  cut(tAbo, null, AB0, { o2: 0, through: 1, ...FOC(-14, -1, 1, 40) });
  path([[tAbo, AB0], [at("kUsine2"), { d: 86, az: -60 }], [at("kPortes"), { d: 80, az: -53, ty: -0.6 }], [tLoop, { d: 76, az: -48, ty: -0.4 }]]);
  st(tAbo + 0.2, tLoop - tAbo - 0.4, { onEye: 0.35 }, "sine.inOut");

  /* ═════════ 587,36 → 589,69 · « Comme celui-là… sous lequel ton œil respire… » — the first picture ═════════ */
  // CUT (a mix, the lens arrives on the eye): FIRST and a push that lands on POSE0 at the speed the film starts with
  // (c1 leaves POSE0 toward d 33, az −23 with glide(2.4, 1.1)): the last frame is the first one
  const L0 = { ...POSE0, d: 43, az: -12, el: -7.5 };
  cut(tLoop, SET.OEIL, L0, FIRST, { fade: 0.2 });
  D.loop({ at: tLoop, ease: glide(0.9, 1.4) });
}
