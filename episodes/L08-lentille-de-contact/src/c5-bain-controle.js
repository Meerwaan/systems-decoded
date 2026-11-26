// c5 — « Étape 4 : le démoulage et le bain » · « Le test : un œil pour chaque lentille » · « Étape 5 : scellée, puis cuite »
// (to the autoclave) — HAND.c45 (368,98) → HAND.c56 (478,08). The plan, phrase by phrase: docs/L08-actes.md § c5 (and
// docs/L08-actes-maj.md); journal docs/journal/L08-c5-bain-controle.md.
// Every instant is read off the script (D.at, the verified k… cues); a cut lands ON a frame (onFrame), a few frames before
// its words. A cut inside a place gives what changes; a cut from place to place gives a COMPLETE state. Between two cuts
// the camera rides D.path (it never brakes into a cut). No number is carried by two tweens at once, and no cut sets a
// number that a tween is still carrying (each tween below ends before the next cut that writes it).
import * as THREE from "three";
import { SET, ITEM, AT, VIEW, HAND, CLOSE, SHARP, onFrame, cardAt, heroAt, seam } from "./world.js";
import { ST, FILET } from "./plan.js";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";

const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const [, DY] = heroAt(0); //                 the top of a pallet (the base of the hero's mould, cuvette, blister)
const [MX, , MZ] = heroAt(ST.demold.x); //   the hero slot at each station
const [BX, , BZ] = heroAt(ST.bath.x);
const [SX, , SZ] = heroAt(ST.scan.x);
const [RX, , RZ] = heroAt(ST.reject.x);
const [KX, , KZ] = heroAt(ST.pack.x);
const [CX, , CZ] = heroAt(ST.autoclave.x);
const FY = FILET.at[1];
/** Where the lights stand around (the shadows' box), per shot scale. */
const FOC = (x, s, y = DY) => ({ fx: x, fy: y, fz: -140, fs: s });

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch } = D;
  const { tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const MA = world.machines.A;
  const LA = world.lentille.A;
  /** A label (≥ 1,5 s, gone before the next cut): its text at (x, y) of the 1920 × 1080 picture, its leader on `anchor`. */
  const lab = (title, anchor, x, y, from, to, align = "start") => co.add({ title, x, y, align, anchor }).show(tl, from).hide(tl, to);
  const vMould = new THREE.Vector3(BX + 8.5, DY + 3, BZ); //     FC's cut face, beside the floating lens
  const vRing = new THREE.Vector3(SX + 6.8, DY + 3, SZ); //       the edge of the lens in the cuvette (the ring of light)
  const vLens = new THREE.Vector3(SX, DY + 3.5, SZ); //           its centre
  const vCup = new THREE.Vector3(KX + 4, DY + 2, KZ); //          the salt water in the blister's cup
  const vNet = new THREE.Vector3(-6, FY + 4, 4); //               the silicone links, in the block of the net
  const vDrop = new THREE.Vector3(-4.8, FY + 10.6, 0); //         the drop on the block's top

  // the line after the UV: both shells, the lens cured inside (AT does not say the header: it is said here, every place cut)
  const LINE0 = { ...AT.usine, fc: 1, bc: 1, close: 1, dose: 1, cure: 1, oxyOn: 0, tempOn: 0, mood: 0 };
  const LENS_ON = { ...LINE0, bc: 0, demold: 1, along: ST.bath.x, ride: 0, bath: 1, ...FOC(BX, 500) }; // in the bath, BC gone

  /* ═════════ 368,98 → 371,57 · the card « Étape 4 » — the seam c45 (in): the pallet arrives under the heater ═════════ */
  // HAND.c45 as seam() lays it, but SHARP under the card (HAND.c45.to carries VIEW.demold's CLOSE)
  const h45 = HAND.c45;
  const tCard4 = onFrame(at(h45.at));
  const p0 = D.match(tCard4, h45.from, { ...h45.to, ...SHARP }, {
    ...h45.opt,
    only: "in",
    set: SET.USINE,
    state: { ...LINE0, along: ST.demold.x - 60, ride: 1, rideAt: ST.demold.x, heat: 0, grip: 0, demold: 0, etape: 4, ctrl: 0, ...FOC(MX, 700) },
  });
  st(tCard4, 1.4, { along: ST.demold.x }, "power2.out"); //  the same way as the tunnel's exit (+x), slowing under the heater
  threadCall(tl, { from: tCard4 + 0.15, to: tCard4 + 2.6, text: "Celles qu'on jette ? On y arrive." });

  /* ═════════ 369,88 → 377,49 · « Quatrième étape. On chauffe la coque arrière, et on sépare les deux… » ═════════ */
  const tSec = F("kResteFC", -0.2); //                          374,09: into the section, the lens left on FC
  path([
    [tCard4 + h45.opt.after, p0],
    [tCard4 + 2.65, { d: 72, az: -29 }], //                     the card gone: then the lens of a close shot
    [at("kSepare") + 0.4, { d: 66, az: -26, el: 15, ...CLOSE }],
    [tSec, { d: 62, az: -23 }],
  ]);
  st(at("kChauffe"), 1.3, { heat: 1 }); //                      the pads come down on BC and warm (ink)
  st(at("kSepare"), 1.2, { demold: 1, grip: 1 }); //            the fingers close and lift BC with its ring (one tween: the same course)
  // the mould in section (cut 1): the lens stays on FC; the camera rises to BC and its ring of surplus
  const tBath = F("bain", -0.18); //                            377,70
  const DSEC = { ...P, ...CLOSE, tx: MX, ty: DY + 8, tz: MZ, d: 34, az: 0, el: 4, fov: 32 };
  cut(tSec, null, DSEC, { cut: 1, ...FOC(MX, 300) });
  path([
    [tSec, DSEC],
    [at("kAnneauPart") - 0.1, { ty: DY + 12, d: 38, az: 4 }],
    [tBath, { ty: DY + 52, d: 58, az: 8, el: 3 }],
  ]);
  lab("lentille", LA.dropTip, 1240, 720, at("kResteFC") + 0.1, at("kAnneauPart") + 0.6); // gone before the camera leaves it
  lab("anneau de surplus", LA.ring, 1240, 320, at("kAnneauPart") + 0.1, tBath - 0.3);

  /* ═════════ 377,88 → 385,25 · « Puis la lentille plonge dans un bain. Et là, le filet se met à boire… » ═════════ */
  // the bath (the tank 70 %): the water rises over the pallet while the camera dives toward the hero's mould
  const BW = { ...P, ...SHARP, tx: BX + 150, ty: DY - 30, tz: BZ + 60, d: 1700, az: -32, el: 18 };
  cut(tBath, null, BW, { cut: 0, bc: 0, demold: 0, heat: 0, grip: 0, along: ST.bath.x, ride: 0, bath: 0, ...FOC(BX, 2500) });
  const tNet = F("kBoire", -0.3); //                            380,95
  path([
    [tBath, BW],
    [at("kPlonge") + 0.6, { tx: BX + 80, ty: DY, tz: BZ + 20, d: 950, el: 22 }],
    [tNet, { tx: BX, ty: DY + 8, tz: BZ, d: 120, el: 34 }],
  ]);
  st(at("kPlonge"), 1.6, { bath: 1 }, "power1.inOut"); //       the water covers the moulds ≈ the splash (kBoire − 1,15)
  // the dive into the mould becomes the net of molecules (a detail that becomes the next place's detail)
  const NET = { ...VIEW.filet, d: 72, az: -34 };
  cut(tNet, SET.BANC, NET, { ...AT.banc(ITEM.FILET), chain: 2, trig: 0, soak: 0, sil: 0, leach: 0, wetting: 0, etape: 4, ctrl: 0 }, { fade: 0.2, kind: "dip" });
  const tSwell = F("kGonfleBain", -0.17); //                    382,20
  path([[tNet, NET], [tSwell, { d: 62, az: -28 }]]);
  st(at("kBoire") - 0.05, 0.95, { soak: 1 }, "power2.out"); //   the water goes in, the block swells
  // back to the lens in the water, at the same place of the picture: it grows and floats off FC
  const BH = { ...VIEW.bathHero, d: 60, az: -34, el: 17 };
  cut(tSwell, SET.USINE, BH, { ...LENS_ON, swell: 0, etape: 4, ctrl: 0 }, { fade: 0.15 });
  const tCalc = F("kPrevu", -0.2); //                           386,25
  path([[tSwell, BH], [at("kDefinitive"), { d: 54, az: -27, ty: DY + 14, el: 16 }], [tCalc, { d: 52, az: -23 }]]);
  st(at("kGonfleBain"), 2.3, { swell: 1 });

  /* ═════════ 385,80 → 390,13 · « Ce gonflement est prévu dès le dessin du moule… qu'une fois mouillée. » ═════════ */
  // in section: the wet lens, floating, is wider than the hollow it was born in (the two sizes side by side)
  const BSEC = { ...P, ...CLOSE, tx: BX, ty: DY + 12, tz: BZ, d: 54, az: 0, el: 15, fov: 32 };
  cut(tCalc, null, BSEC, { cut: 1, ...FOC(BX, 300) });
  const tMen = F("menage", -0.18); //                           390,35
  path([[tCalc, BSEC], [at("kMouillee2") - 0.6, { d: 50, az: 5 }], [tMen, { d: 48, az: 7 }]]);
  lab("moule", vMould, 1240, 760, tCalc + 0.3, tMen - 0.3);
  lab("lentille mouillée", LA.dropTip, 1240, 320, at("kPrevu") + 0.9, tMen - 0.3);

  /* ═════════ 390,53 → 395,81 · « Le bain fait aussi le ménage… On n'en veut pas sur ton œil. » ═════════ */
  const NC = { ...VIEW.filetClose, d: 48, az: -30 };
  cut(tMen, SET.BANC, NC, { ...AT.banc(ITEM.FILET), chain: 2, trig: 0, soak: 1, sil: 0, leach: 0, wetting: 0, etape: 4, ctrl: 0 }, { fade: 0.2 });
  const tWet = F("mouille", -0.18); //                          396,10
  path([[tMen, NC], [at("kSort"), { d: 44, az: -25 }], [tWet, { d: 40, az: -20, ty: FY + 2 }]]);
  st(at("kSort"), 1.6, { leach: 1 }); //                        the loose molecules leave into the water

  /* ═════════ 396,28 → 404,77 · « Et le silicone pose un problème… un agent qui la rend mouillable. » ═════════ */
  const NW = { ...VIEW.filet, d: 78, az: -36 };
  cut(tWet, null, NW, { sil: 1, wetting: 0, leach: 1 });
  const tRap = F("rappel", -0.19); //                           405,10
  path([
    [tWet, NW],
    [at("kRepousse"), { d: 70, az: -32 }],
    [at("kGlisserait"), { tx: -4, ty: FY + 8, tz: 0, d: 50, az: -28, el: 18, ...CLOSE }],
    [at("kTraite"), { d: 40, el: 22 }],
    [tRap, { d: 34, az: -22, el: 24 }],
  ]);
  st(at("kGlisserait") - 0.3, 0.8, { wetting: 0.05 }, "power2.out"); // a tear that beads off the silicone
  st(at("kTraite"), 2.2, { wetting: 1 }); //                    treated: it spreads
  lab("silicone", vNet, 1240, 320, tWet + 0.3, at("kGlisserait") - 0.25);
  lab("une larme", vDrop, 260, 330, at("kGlisserait") + 0.1, tRap - 0.3); // left, off the white disk it spreads into

  /* ═════════ 405,29 → 411,33 · « Retiens bien ça : ce filet boit l'eau qu'on lui donne. Ici, une eau pure. Chez toi… pas forcément. » ═════════ */
  const BR = { ...VIEW.bathHero, d: 66, az: -40, el: 16 };
  cut(tRap, SET.USINE, BR, { ...LENS_ON, swell: 1, cut: 0, etape: 4, ctrl: 0 }, { fade: 0.2 });
  const tCardT = onFrame(cardAt(D, "test")); //                 411,93
  path([[tRap, BR], [at("kBoitRappel"), { d: 60, az: -35 }], [at("kChezToi"), { d: 54, az: -30 }], [tCardT, { d: 50, az: -26 }]]);
  lab("eau pure", MA.bathSurface, 1240, 320, at("kPure") - 0.2, tCardT - 0.3);
  st(at("kChezToi"), 0.35, { mood: 1 }, "power2.out"); //       chez toi: the threat
  punch(at("rappel:forcément"), 0.05); //                       the chapter's word (over by 411,82, before the card's cut)

  /* ═════════ 411,93 → 414,53 · the card « Le test » — the next pallet steps under the cameras ═════════ */
  const RIG = { ...VIEW.scanRig, tx: ST.scan.x - 420, d: 1180 };
  const SCAN = { ...LINE0, bc: 0, demold: 1, swell: 1, ride: 0, scan: 1, dark: 0, defect: 0, reject: 0, sample: 0, bath: 0, etape: 4, ctrl: 1 };
  cut(tCardT, null, RIG, { ...SCAN, along: ST.scan.x - 1500, ...FOC(ST.scan.x, 2500) }, { fade: 0.25, kind: "dip" });
  st(tCardT + 0.4, 2.6, { along: ST.scan.x }, "sine.inOut"); // one pallet pitch: the next eight lenses under the eight cameras
  const tTop = onFrame(at("test2") - 0.07); //                  416,83

  /* ═════════ 412,82 → 416,61 · « Chaque lentille passe devant une caméra. Pas une sur mille. Toutes. » ═════════ */
  path([[tCardT, RIG], [at("kCamera"), { tx: ST.scan.x - 250, d: 980 }], [tTop, { tx: ST.scan.x - 120, d: 760, el: 14 }]]);
  punch(at("kToutes"), 0.06, { up: 0.08, hold: 0.1, down: 0.25 }); // over by 416,77, before the cut

  /* ═════════ 416,90 → 424,61 · « Elle baigne dans l'eau salée, éclairée de biais… Et chaque défaut… s'allume. » ═════════ */
  // low, the raking light and the cuvette — then up over it as the field goes dark: the ring of light
  const LOW = { ...P, ...CLOSE, tx: SX - 60, ty: DY + 26, tz: SZ, d: 260, az: -14, el: 10 };
  cut(tTop, null, LOW, { ...FOC(SX, 600) });
  const tB1 = onFrame(at("test3") - 0.22); //                   424,83
  path([
    [tTop, LOW],
    [at("kBiais"), { tx: SX - 40, ty: DY + 18, d: 200 }],
    [at("kSombre"), { tx: SX, ty: DY + 4, d: 90, el: 42, az: -12 }],
    [at("kAnneauLum"), { ...VIEW.scanTop, d: 40 }],
    [tB1, { d: 33, az: -6 }],
  ]);
  st(at("kBiais"), 1.4, { dark: 1 }); //                        the dark field: the body black, the edge a ring of light
  lab("anneau de lumière", vRing, 1240, 320, at("kAnneauLum") + 0.1, tB1 - 0.3);

  /* ═════════ 425,06 → 430,13 · « Une bulle ? Elle brille. Une poussière ? Elle brille. Un bord ébréché ? L'anneau se brise. » ═════════ */
  // three lenses, three cuts on the same pose (the cuvette at the same place)
  const TOP = { ...VIEW.scanTop, d: 37, az: -10 };
  const TOP2 = { d: 33, az: -6 };
  const tB2 = onFrame(at("kPoussiere") - 0.2); //               426,43
  const tB3 = onFrame(at("kEbreche") - 0.25); //                428,27
  const tRej = onFrame(at("test4") - 0.17); //                  430,33
  cut(tB1, null, TOP, { defect: 1 });
  path([[tB1, TOP], [tB2, TOP2]]);
  cut(tB2, null, TOP, { defect: 2 });
  path([[tB2, TOP], [tB3, TOP2]]);
  cut(tB3, null, TOP, { defect: 0 });
  path([[tB3, TOP], [tRej, TOP2]]);
  now(at("kBrise") - 0.05, { defect: 3 }); //                   « l'anneau se brise »
  lab("bulle", LA.defect, 1240, 320, tB1 + 0.08, tB2 - 0.08);
  lab("poussière", LA.defect, 1240, 320, tB2 + 0.08, tB3 - 0.08);
  lab("bord ébréché", LA.defect, 1240, 320, at("kBrise") + 0.05, tRej - 0.1);

  /* ═════════ 430,52 → 432,45 · « La machine ne discute pas. Rejetée. » — the film's biggest « wow » (sfx at test4$) ═════════ */
  // the chipped lens under the air jet, the bin beyond: the puff right AFTER « Rejetée », the lens flies to the bin
  const JET = { ...P, ...CLOSE, tx: RX + 4, ty: DY + 8, tz: RZ + 12, d: 150, az: -100, el: 40 };
  // scan 0: the cameras of the next stations go up out of the way; the cuvette stays (dark 1 shows it)
  cut(tRej, null, JET, { along: ST.reject.x, scan: 0, dark: 1, defect: 3, ...FOC(RX, 500) });
  // a few frames before the puff: wide from behind the jet — the cuvette, the lens's streak and the bin (z 900) in one frame
  // (the bin's floor stays hidden by the pallet from here: the flight reads, the landing is off-screen)
  const tFly = onFrame(at("test4$") - 0.1); //                  432,37
  const tObj = onFrame(at("kVoulu") - 0.17); //                 432,93
  path([[tRej, JET], [tFly, { d: 140, az: -98 }]]);
  lab("jet d'air", MA.jet, 1240, 320, at("kDiscute") - 0.4, Math.min(at("kRejetee") + 0.3, tFly - 0.07));
  const WIDE = { ...P, ...SHARP, tx: RX + 10, ty: DY - 50, tz: 250, d: 900, az: -165, el: 16 };
  cut(tFly, null, WIDE);
  path([[tFly, WIDE], [tObj, { d: 885, az: -164 }]]);
  st(at("test4$") + 0.02, 0.44, { reject: 1 }, "power1.out"); // 432,47 → 432,91

  /* ═════════ 432,84 → 439,41 · « Et c'est voulu. Avant de toucher ton œil, chaque lentille a d'abord été regardée par un autre… » ═════════ */
  // the objective of the camera, from below (the next lens under it) → your eye at the same place (a match on the shape)
  const OBJ = { ...P, ...CLOSE, tx: SX, ty: DY + 72, tz: SZ, d: 96, az: -26, el: -30 };
  cut(tObj, null, OBJ, { along: ST.scan.x, scan: 1, reject: 0, defect: 0, dark: 1, ...FOC(SX, 600) });
  const tEye = onFrame(at("kRegardee") - 0.16); //              436,03
  path([[tObj, OBJ], [tEye, { d: 78, az: -20, el: -32 }]]);
  const EYE = { ...VIEW.eye34, d: 68, az: -50 };
  cut(tEye, SET.OEIL, EYE, { ...AT.oeil, onEye: 0, finger: 0, o2: 1, through: 0, face: 0, tears: 1, mood: 0, etape: 4, ctrl: 1, oxyOn: 0, tempOn: 0 }, { fade: 0.2 });
  const tVis = onFrame(at("kVisible") - 0.17); //               438,83
  path([[tEye, EYE], [tVis, { d: 60, az: -44 }]]);
  // « Ce qui passe… est sans défaut visible » : the next lens, its ring whole (never « parfaite »)
  const TOPV = { ...VIEW.scanTop, d: 38, az: -14 };
  cut(tVis, SET.USINE, TOPV, { ...SCAN, along: ST.scan.x, dark: 1, ...FOC(SX, 600) }, { fade: 0.2 });
  const tMes = onFrame(at("kPrelevees") - 0.35); //             441,43
  path([[tVis, TOPV], [tMes, { d: 33, az: -8 }]]);
  lab("anneau intact", vRing, 1240, 320, tVis + 0.3, tMes - 0.3);

  /* ═════════ 440,10 → 449,95 · « Et dans chaque lot, quelques-unes sont prélevées et mesurées… » · « La lentille est prête… et la cuire. » ═════════ */
  const MES = { ...P, ...CLOSE, tx: SX, ty: DY + 13, tz: SZ - 70, d: 190, az: -36, el: 20 };
  cut(tMes, null, MES, { dark: 0, sample: 0 });
  const tCard5 = onFrame(cardAt(D, "blister")); //              450,70
  const tRide = at("kSterile") - 0.6; //                        446,23: the lens leaves the bench of the gauge, the camera rides with it
  path([
    [tMes, MES],
    [at("kPuissance"), { d: 160, az: -30, ty: DY + 12, tz: SZ - 40 }],
    [at("sterile") + 0.2, { d: 150, az: -27 }],
    [at("kSterile"), { d: 200, az: -33, el: 18, ty: DY + 24, tz: SZ }],
    [at("kCuire"), { d: 300, az: -39, el: 16 }],
    [tCard5, { d: 340, az: -41 }],
  ]);
  st(at("kPrelevees") - 0.2, 1.4, { sample: 1 }); //            the gauge swings over the lens
  lab("puissance", vLens, 1240, 320, at("kPuissance") - 0.1, at("sterile") + 0.4);
  lab("diamètre", vRing, 1240, 420, at("kDiametre") - 0.05, at("sterile") + 0.9);
  st(at("sterile") - 0.1, 1.0, { sample: 0 }); //               it swings away (hidden before the pallet moves: it rides along)
  now(tRide, { ride: 1, rideAt: ST.scan.x }); //                along = rideAt here: no jump
  st(tRide + 0.1, tCard5 - 0.034 - (tRide + 0.1), { along: ST.scan.x + 700 }, "sine.in"); // leaves, faster and faster, into the card

  /* ═════════ 450,70 → 453,30 · the card « Étape 5 » — the pallet arrives under the sealer (the same way, the same speed) ═════════ */
  const PK = { ...VIEW.pack, ...SHARP, d: 92, az: -12, el: 34 };
  cut(tCard5, null, PK, {
    ...LINE0, fc: 0, bc: 0, along: ST.pack.x - 300, ride: 1, rideAt: ST.pack.x, scan: 0, dark: 0, defect: 0, sample: 0,
    blister: 0.02, saline: 0, foil: 0, seal: 0, pierce: 0, etape: 5, ctrl: 0, ...FOC(KX, 700),
  }, { fade: 0.25, kind: "dip" });
  st(tCard5, 1.7, { along: ST.pack.x }, "sine.out");

  /* ═════════ 451,61 → 459,55 · « Cinquième étape. La lentille est déposée dans une petite coque… scellé dessus, à chaud. » ═════════ */
  const tClave = F("autoclave", -0.14); //                      459,80
  path([
    [tCard5, PK],
    [tCard5 + 2.7, { d: 82, az: -7, ...CLOSE }],
    [at("kSalee2"), { d: 74, az: -3 }],
    [at("kScelle"), { d: 68, az: 1, el: 35 }],
    [tClave, { d: 64, az: 4 }],
  ]);
  st(tCard5 + 2.75, 1.8, { blister: 1 }); //                    the cup, the lens laid in (« coque » 454,39)
  st(at("kSalee2") - 0.1, 1.1, { saline: 1 });
  st(at("kOpercule") - 0.1, 0.9, { foil: 0.65 }, "power2.out"); // the foil comes down
  st(at("kScelle") - 0.25, 0.9, { seal: 1 }, "power2.in"); //   the hot platen
  st(at("kScelle") + 0.5, 0.6, { foil: 1 }); //                 sealed (the sound at blister$ + 0,04)
  lab("eau salée", vCup, 1240, 720, at("kSalee2") - 0.1, at("kOpercule") + 0.3);
  lab("opercule d'aluminium", LA.foil, 1240, 320, at("kOpercule") + 0.4, tClave - 0.3);

  /* ═════════ 459,94 → 466,03 · « Le tout part à l'autoclave : une grande cocotte-minute industrielle. Vapeur… 121 degrés. » ═════════ */
  const CW = { ...VIEW.autoclave, tx: ST.autoclave.x - 700, d: 4400, az: -44 };
  cut(tClave, null, CW, { along: ST.autoclave.x - 2600, ride: 0, seal: 0, door: 0, steam: 0, ...FOC(ST.autoclave.x, 4000, 800) });
  st(tClave + 0.05, 2.1, { along: ST.autoclave.x }, "power2.out"); // the trolley rolls in
  const tIn = onFrame(at("kVapeur") - 0.15); //                 463,43
  path([[tClave, CW], [at("kCocotte"), { d: 4000, az: -41 }], [tIn, { d: 3600, az: -38 }]]);
  st(at("kCocotte"), 1.2, { door: 1 }); //                      the door shuts
  lab("autoclave", MA.autoclaveDoor, 1240, 300, at("kAutoclave"), tIn - 0.35);
  // inside, the same push: the hero's blister is the subject, the steam rises around it, the shell's wall behind
  // (az −14 / el 24 at « degrés »: no reflection on the foil, the background soft)
  const CM = { ...P, ...SHARP, tx: CX, ty: DY + 40, tz: CZ, d: 420, az: -20, el: 24 }; // chef 26/11: SHARP, the tray and the wall carry the push (qa: no visible motion)
  cut(tIn, null, CM, { ...FOC(CX, 2000) });
  const tBox = onFrame(at("kEnferme") - 0.2); //                469,10
  path([[tIn, CM], [at("kDegres"), { d: 340, az: -14 }], [tBox, { d: 290, az: -10, el: 25 }]]);
  st(tIn + 0.02, 1.1, { steam: 1 }, "power1.out"); //          from the cut: the wisps rise round the blister (machines.js `plume`) till « personne »
  now(at("kDegres") - 0.1, { tempOn: 1, temp: 121 }); //        the header: « 121 °C »

  /* ═════════ 466,43 → 470,11 · « Vingt à trente minutes. De quoi rendre stérile tout ce qui est enfermé dans la boîte. » ═════════ */
  fact(tl, { id: "c5-duree", k: "Stérilisation", v: "20 À 30 MIN", from: at("duree") + 0.15, to: tBox - 0.05 });
  // into the steam, on a blister of the tray
  const BOX = { ...P, ...SHARP, tx: CX, ty: DY + 6, tz: CZ, d: 104, az: -12, el: 36 }; // chef 26/11: SHARP (see CM)
  cut(tBox, null, BOX, { ...FOC(CX, 400) });

  /* ═════════ 470,51 → 478,27 · « Oui, on cuit ta lentille dans sa boîte… plus personne ne l'ouvrira avant toi. » ═════════ */
  const h56 = HAND.c56;
  const tOut = onFrame(at(h56.at)) - h56.opt.before; //         476,87: the seam's push starts here, from h56.from[0]
  // a real push that follows the voice: « on cuit » it starts to close in, « intacte » the blister fills the frame
  path([[tBox, BOX], [at("kCuit"), { d: 88, az: -5 }], [at("kIntacte"), { d: 68, az: 4, el: 35 }], [tOut, { d: 58, az: 10 }]]);
  // « plus personne… » : out of the steam, the whole cooker — the cycle over, its door opens; the push goes on into c6
  cut(tOut, null, h56.from[0], { ...FOC(ST.autoclave.x, 4000, 800) });
  st(at("kPersonne") - 0.12, 0.9, { steam: 0 });
  st(at("kPersonne"), 0.9, { door: 0 });
  now(at("kPersonne"), { tempOn: 0 });
  seam(D, "c56", "out");
}
