// c5 — « La soudure : deux fils de verre » · « Une fibre pour trente-deux foyers » — from HAND.c45 (583,62) to HAND.c56
// (708,78). The plan, phrase by phrase: docs/L07-actes.md § c5 (+ docs/L07-actes-maj.md). Journal: docs/journal/L07-c5.md.
// Every instant is read off the script (D.at); a cut lands ON a frame (F), a few frames before its words. A cut inside a
// place gives what changes; a cut from place to place gives a COMPLETE state. The camera rides D.path between cuts.
// Merwan (15/11): every element in the frame is NAMED (callouts, three at most, ≥ 1.5 s, gone before the next cut).
// Punches: `kNet` (chapter « La soudure ») and `kRessort` (chapter « Une fibre pour trente-deux foyers »).
import * as THREE from "three";
import { SET, ITEM, AT, VIEW, FIRST, SHARP, CLOSE, seam, onFrame, cardAt } from "./world.js";
import { SPLICE, LAND } from "./plan.js";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";

const DEG = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SY = SPLICE.at[1]; // the joint's height (the fibres meet at x = 0)
const RM = LAND.room;

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt);
  const FA = world.fibre.A; // splicePoint, arcPoint, couplerIn, couplerOut
  const TA = world.voyage.terre.A; // central, cabinet, building, box, homes[]
  // a callout from `from` to `to` (it leaves 0.24 s before `to`: gone by the next cut)
  const lab = (title, sub, x, y, anchor, from, to, tone) => co.add({ title, sub, x, y, align: "start", anchor, tone }).show(tl, from).hide(tl, to - 0.24);

  // anchors the sets do not give: the splicer's screen (its two views), and the sleeve that slides over the joint
  const scr = new THREE.Group();
  scr.position.set(0, SY + 50, -78);
  scr.rotation.set(-10 * DEG, -30 * DEG, 0, "YXZ");
  const view1 = new THREE.Object3D();
  view1.position.set(-26, 12, 0);
  const view2 = new THREE.Object3D();
  view2.position.set(26, 12, 0);
  scr.add(view1, view2);
  const sleeveA = new THREE.Object3D();
  sleeveA.position.set(-92, SY + 9, 0);
  world.places[SET.BANC].add(scr, sleeveA);

  /* the poses (posed on boards b1–b3 of .cache/planches/L07/c5-soudure) */
  const SPW = { ...VIEW.splice, ty: SY + 22, tz: -14, d: 300, el: 22, ...SHARP }; //        the splicer whole: screen, cameras, grooves
  const TIGHT = { ...VIEW.spliceTight, d: 72, az: -40, el: 14, ...CLOSE }; //               the two ends, the electrodes, the cores
  // the cleaver, close and low (retouche 15/11: at d 118 it read as a heap of grey blocks): the fibre across the frame,
  // the clamps on it, the blade under it, the anvil above — the gesture reads (board .cache/planches/L07/retouches/c5)
  const CLV = { ...VIEW.cleaver, tx: SPLICE.cleaver[0] - 2, ty: SY + 2, d: 88, az: -20, el: 8, ...CLOSE };
  const FACE = { ...VIEW.cleaver, tx: SPLICE.cleaver[0] + 5, d: 22, az: 80, el: -6, ...CLOSE }; // the cleaved face, end on (≈ 50 % of the height)
  const SCREEN = { ...VIEW.splice, tx: 0, ty: SY + 50, tz: -78, d: 150, az: -30, el: 10, ...SHARP }; // the splicer's screen, square on
  const WELD = { ...VIEW.spliceTight, d: 120, az: -30, el: 10, ...CLOSE }; //               the welded fibre, the light through the joint
  const ROW = { ...VIEW.homes, tx: 7400, ty: 150, tz: 0, d: 2000, az: -24, el: 20, ...SHARP }; // a row of homes, their windows
  const COUP = { ...VIEW.coupler, d: 230, ...SHARP }; //                                     the coupler: the tree and the 32 outputs

  /* ═════════ « La soudure : deux fils de verre fondus ensemble » — the card (583,62) ═════════ */
  // the seam: the two ends in the pit's joint box → the same two ends on the splicer, same place in the picture (c4 lays "out")
  const r0 = seam(D, "c45", "in", { set: SET.BANC, state: { ...AT.banc(ITEM.SPLICE), etape: 10, pulse: 1, align: 0.3 } });
  const t0 = onFrame(at("soudure") - 0.9) + 1.4; // HAND.c45.opt.after: where the seam's move hands over

  /* « Souviens-toi du cœur : neuf microns. Pour que la lumière passe d'une fibre à l'autre, les deux cœurs doivent se faire face. Exactement. » */
  const tTight = F("soudure:pour", -0.4); // the card has gone (586,22): the push goes on into the joint (the same joint, centre of frame)
  path([[t0, r0], [tTight, { ...VIEW.splice, d: 150, ...SHARP }]]);
  cut(tTight, null, TIGHT, {});
  lab("Cœur", "le verre qui guide · 9 microns", 1260, 250, V(-4, SY, 0), tTight + 0.1, F("kFace", -0.3));
  lab("Deux bouts de fibre", "pas encore face à face", 1260, 880, V(14, SY + 1.2, -0.9), tTight + 1.2, F("kFace", 1.2));
  const tClv = F("clivage", -0.1);
  path([[tTight, TIGHT], [tClv, { ...TIGHT, d: 62, az: -18 }]]);

  /* « D'abord, la coupe. Pas aux ciseaux : le verre s'écraserait. On tend la fibre, on la raye d'un trait minuscule… et elle casse net. Une face lisse, bien droite. » */
  // cut inside the bench (objet: the fibre lying across the frame → the fibre in the cleaver, the same line)
  const tFace = F("clivage:une", -0.1);
  cut(tClv, null, CLV, { align: 0, cleave: 0 }); // align 0: the cleaver shows (fibre.js)
  // three names, off the subject: the machine (its base), the fibre (left of the blade), the blade (under the fibre)
  lab("Cliveuse", "la machine qui coupe le verre", 300, 860, V(SPLICE.cleaver[0] - 30, SY - 16, SPLICE.cleaver[2] + 30), F("kCoupe", -0.1), tFace);
  lab("Fibre", "le verre à couper", 300, 250, V(SPLICE.cleaver[0] - 28, SY, SPLICE.cleaver[2]), F("clivage:tend", -0.1), tFace);
  st(at("clivage:tend") - 0.1, 0.6, { cleave: 1 }); //                    the clamps close on the fibre
  st(at("kRaye") - 0.1, 0.7, { cleave: 2 }, "power1.inOut"); //            the blade comes up and scores it
  lab("Lame", "un trait minuscule", 1300, 880, V(SPLICE.cleaver[0] + 5, SY - 8, SPLICE.cleaver[2]), F("kRaye", -0.05), F("kNet", -0.3));
  st(at("kNet") - 0.37, 0.42, { cleave: 3 }, "none"); //                   the anvil comes down: it breaks on « net »
  punch(at("kNet"), 0.05);
  path([[tClv, CLV], [at("kRaye"), { ...CLV, d: 77, az: -15, el: 6 }], [tFace, { ...CLV, d: 69, az: -10, el: 5 }]]);

  // cut on the axis (forme: the fibre's end → the same end, seen face on)
  cut(tFace, null, { ...FACE, d: 26 }, {});
  lab("Face coupée", "lisse et droite", 1180, 300, V(SPLICE.cleaver[0] + 5, SY + 1, SPLICE.cleaver[2]), tFace + 0.1, F("clivage2", -0.05));
  /* « Une coupe à peine de travers… et la machine la refuse. On recommence. » */
  st(at("clivage2:peine") - 0.05, 0.5, { skew: 1 }, "sine.inOut"); //       the face tilts (7°)
  const tScr = onFrame(at("clivage2:peine") + 0.55);
  path([[tFace, { ...FACE, d: 26 }], [tScr, { ...FACE, d: 21, az: 74 }]]);
  // cut to what the splicer sees (forme: the tilted face → the same face, magnified on its screen)
  cut(tScr, null, { ...SCREEN, d: 195 }, {});
  now(at("kRefuse") - 0.05, { mood: 1 }); //                               refused: the rim light turns signal
  const tSpw = F("clivage2:on", -0.08);
  lab("Écran de la soudeuse", "la face penchée : refusée", 1180, 250, scr, tScr + 0.03, tSpw); // the screen named (retouche 15/11)
  path([[tScr, { ...SCREEN, d: 195 }], [tSpw, { ...SCREEN, d: 176 }]]);

  /* « La machine, c'est la soudeuse. Deux caméras regardent les fibres sous deux angles. Des moteurs les alignent au micron près. » */
  // « On recommence »: a clean face (skew 0 on the cut), the splicer whole (forme: the screen at the top of the frame)
  cut(tSpw, null, { ...SPW, d: 340, az: -30 }, { skew: 0, mood: 0, align: 0.3, cleave: 0 });
  const tScr2 = F("soudeuse:des", -0.5);
  lab("Soudeuse", "elle soude les deux fibres", 1380, 860, V(40, SY - 8, 26), tSpw + 0.15, tScr2); // named from the cut (605 had no name)
  lab("Caméras", "deux angles", 1300, 250, V(0, SY + 31, 31), F("kCameras", -0.05), tScr2);
  path([[tSpw, { ...SPW, d: 340, az: -30 }], [tScr2, { ...SPW, d: 290, az: -22 }]]);
  // a dive into the screen (plongée dans un détail: the screen at the top of the splicer → the screen filling the frame)
  cut(tScr2, null, { ...SCREEN, d: 175 }, {});
  lab("Caméra 1", null, 300, 250, view1, tScr2 + 0.15, F("arc", -0.1));
  lab("Caméra 2", null, 1500, 250, view2, tScr2 + 0.35, F("arc", -0.1));
  st(at("kAlignent") - 0.25, 1.0, { align: 1 }, "power2.inOut"); //         the motors bring the cores face to face
  const tArc = F("arc", -0.06);
  path([[tScr2, { ...SCREEN, d: 175 }], [tArc, { ...SCREEN, d: 150, az: -26 }]]);

  /* « Puis un arc électrique jaillit entre deux électrodes. Un éclair bref. Les deux bouts de verre fondent… et n'en font plus qu'un. » */
  // back to the joint (objet: the two cores aligned on the screen → the same two ends, aligned, between the electrodes)
  cut(tArc, null, { ...TIGHT, d: 56, az: -32, el: 12 }, {});
  lab("Arc électrique", null, 1260, 250, FA.arcPoint, F("arc:jaillit", -0.1), F("arc:éclair", 0.3));
  lab("Électrodes", null, 1260, 880, V(0, SY, 16), F("arc:électrodes", -0.1), F("arc:les", 0));
  st(at("arc:jaillit") - 0.05, 0.08, { arc: 1 }, "power2.out"); //         one short flash
  st(at("arc:jaillit") + 0.15, 0.45, { arc: 0 }, "power2.in");
  st(at("arc:fondent") - 0.1, 0.25, { arc: 0.5 }, "sine.out"); //          the glow of the melt
  st(at("arc:fondent") + 0.15, 0.9, { arc: 0 }, "sine.in");
  st(at("arc:fondent") - 0.1, 1.35, { fused: 1 }, "power2.inOut"); //      … « n'en font plus qu'un »
  const tWeld = F("perte", -0.08);
  path([[tArc, { ...TIGHT, d: 56, az: -32, el: 12 }], [tWeld, { ...TIGHT, d: 48, az: -8, el: 12 }]]);

  /* « Une bonne soudure perd environ un pour cent de la lumière. C'est moins qu'un simple connecteur. Le raccord le plus discret de tout le réseau. » */
  cut(tWeld, null, { ...WELD, d: 130, az: -36 }, {}); // pull back on the same joint: the light runs through it
  lab("Soudure", null, 1180, 300, FA.splicePoint, tWeld + 0.2, F("perte:connecteur", -0.3));
  now(at("perte:pour") - 0.12, { lumOn: 1, lum: 99, lumBad: 0 }); //       the header: 99 % of the light left
  const tDisc = F("perte:connecteur", -0.3);
  path([[tWeld, { ...WELD, d: 130, az: -36 }], [tDisc, { ...WELD, d: 108, az: -27 }]]);
  // the other side, close: you cannot see where the joint is (mouvement: the light keeps running left to right)
  cut(tDisc, null, { ...WELD, d: 34, az: 32, el: 8 }, {});
  now(at("perte$") + 0.05, { lumOn: 0 });
  const tBad = F("menace5", -0.08);
  path([[tDisc, { ...WELD, d: 34, az: 32, el: 8 }], [tBad, { ...WELD, d: 28, az: 24, el: 8 }]]);

  /* « Mais une poussière sur le verre, une bulle dans la soudure… et la lumière bute. C'est ici que le micron de l'usine prend tout son sens. » */
  cut(tBad, null, { ...TIGHT, d: 48, az: -40, el: 16 }, { mood: 1 });
  lab("Poussière", "sur le verre", 1180, 280, V(-12, SY + 3, 0), F("menace5:poussière", -0.05), F("menace5:bulle", 0.35), "danger");
  lab("Bulle", "dans la soudure", 1180, 760, V(0, SY, 0), F("menace5:bulle", -0.05), F("kBute", -0.05), "danger");
  st(at("kBute") - 0.15, 0.3, { pulse: 0 }, "power2.in"); //               the light stops at the joint
  const tMic = F("menace5:c'est", -0.07);
  path([[tBad, { ...TIGHT, d: 48, az: -40, el: 16 }], [tMic, { ...TIGHT, d: 40, az: -32, el: 14 }]]);
  // to the screen: the two cores a hair apart, brought into line (« le micron de l'usine »)
  cut(tMic, null, { ...SCREEN, d: 165 }, { pulse: 1, align: 0.9 });
  st(tMic + 0.2, 1.9, { align: 1 }, "sine.inOut");
  const tMan = F("manchon", -0.08);
  path([[tMic, { ...SCREEN, d: 165 }], [tMan, { ...SCREEN, d: 140 }]]);

  /* « On ramène enfin un petit manchon sur la soudure, on le chauffe, il se resserre. Et on passe à la suivante. Fibre après fibre. » */
  const MAN = { ...VIEW.splice, tx: -46, ty: SY + 2, tz: 0, d: 180, az: -28, el: 18, ...CLOSE };
  cut(tMan, null, MAN, { mood: 0, sleeve: 0 });
  st(at("manchon:sur") - 0.2, 0.9, { sleeve: 1 }, "power2.inOut"); //      it slides over the joint
  tl.to(sleeveA.position, { x: 0, duration: 0.9, ease: "power2.inOut" }, at("manchon:sur") - 0.2); // its label follows it
  st(at("manchon:chauffe") - 0.1, 1.0, { sleeve: 2 }, "power2.inOut"); //  heated, it shrinks
  lab("Manchon", "il protège la soudure", 1180, 280, sleeveA, F("kManchonMot", -0.05), F("manchon:suivante", -0.4));
  const tRue = F("pastien", -0.1);
  path([[tMan, MAN], [at("manchon:resserre") + 0.2, { ...MAN, tx: -12, d: 150, az: -24 }], [tRue, { ...SPW, d: 360, az: -18 }]]);

  /* « Soudure après soudure, la fibre atteint ta rue. Et c'est là qu'on découvre une chose étonnante : ce fil… tu le partages. » */
  // place → place (mouvement: the pull-back goes on; the lit fibre runs into the street's cabinet)
  // retouche 15/11: closer (d 1900 → 1150), the street's cabinet in front with the lit fibre running into it, the homes
  // behind — at d 1900 the street was thin lines and « Ta rue » a speck
  const ST0 = { ...VIEW.street, tx: 6300, ty: 80, tz: 250, d: 1150, az: -40, el: 14, ...SHARP };
  cut(tRue, SET.TERRE, ST0, { ...AT.terre, etape: 10, homes: 0, pulse: 1 }, { fade: 0.2 });
  lab("Armoire de rue", "la fibre y arrive", 300, 250, TA.cabinet, tRue + 0.15, F("pastien:et", 0.6));
  lab("Ta rue", "les maisons du quartier", 1180, 250, TA.homes[2], F("pastien:la", 0), F("pastien:et", 0.6));
  const tCard = onFrame(cardAt(D, "partage"));
  // the camera rises over the dark homes; the move holds through the breath of the mid-roll (644,9)
  path([[tRue, ST0], [at("pastien:découvre"), { ...ST0, tx: 6340, ty: 130, d: 1300, az: -37, el: 18 }], [tCard, { ...ST0, tx: 6400, ty: 220, d: 1600, az: -33, el: 25 }]]);

  /* ═════════ « Une fibre pour trente-deux foyers » — the card (644,70) ═════════ */
  /* « Depuis le central, une seule fibre part vers ton quartier. Et elle dessert trente-deux foyers. Parfois soixante-quatre. » */
  const CEN = { ...VIEW.homes, tx: LAND.central + 100, ty: 150, tz: -800, d: 1700, az: -50, el: 18, ...SHARP }; // the central (glass), the fibre leaving it
  cut(tCard, null, CEN, { etape: 11 }, { fade: 0.2, kind: "dip" });
  threadCall(tl, { from: tCard + 0.1, to: tCard + 2.5, text: "Partagé ? Avec qui ?" });
  lab("Central", "d'où part la fibre", 1180, 260, TA.central, tCard + 2.65, F("partage:dessert", -0.25));
  const tRow = F("partage:dessert", -0.25);
  path([[tCard, CEN], [tRow, { ...CEN, tx: LAND.central + 500, d: 1600, az: -34 }]]);
  // cut inside the street (mouvement: along the fibre, toward the homes)
  cut(tRow, null, { ...ROW, d: 2300, az: -28 }, { homes: 0 });
  st(at("kTrenteDeux") - 0.25, 0.9, { homes: 1 }, "power2.inOut"); //       the 32 windows light up
  fact(tl, { id: "c5-trente-deux", k: "Une seule fibre", v: "→ 32 FOYERS", s: "parfois 64", tone: "veille", side: "right", from: at("kTrenteDeux") + 0.05, to: F("coupleur", -0.15) });
  const tCab = F("coupleur", -0.1);
  path([[tRow, { ...ROW, d: 2300, az: -28 }], [tCab, { ...ROW, d: 1950, az: -21 }]]);

  /* « Le secret tient dans une petite pièce de verre, rangée dans une armoire de ta rue : un coupleur. La lumière y entre par un fil… et ressort par trente-deux. Sans moteur. Sans réglage. Sans courant. » */
  const CAB = { ...VIEW.cabinet, d: 700, az: -30, ...CLOSE };
  cut(tCab, null, CAB, {});
  lab("Armoire de rue", null, 1180, 280, TA.cabinet, F("coupleur:rangée", -0.5), F("kCoupleurMot", -0.25));
  const tCp = F("kCoupleurMot", -0.25);
  path([[tCab, CAB], [tCp, { ...CAB, d: 520, az: -20 }]]);
  // place → place (objet: the cassette at the centre of the cabinet → the coupler at the same place)
  cut(tCp, SET.BANC, { ...COUP, d: 260, az: -34 }, { ...AT.banc(ITEM.COUPLER), etape: 11, pulse: 1, split: 0 }, { fade: 0.2 });
  lab("Coupleur", "une petite pièce de verre", 1180, 260, V(0, 24, 0), tCp + 0.2, F("coupleur:entre", 0.1));
  lab("Entrée · un fil", null, 300, 760, FA.couplerIn, F("coupleur:entre", -0.1), F("coupleur:sans", -0.1));
  lab("32 sorties", null, 1180, 760, FA.couplerOut, F("kRessort", -0.45), F("coupleur:sans", -0.1));
  st(at("coupleur:entre") - 0.15, 0.8, { split: 0.3 }, "sine.out"); //      the light comes in
  st(at("kRessort") - 0.3, 1.0, { split: 1 }, "power1.inOut"); //           … and leaves by thirty-two
  punch(at("kRessort"), 0.05);
  const tS1 = F("coupleur:sans", -0.1);
  path([[tCp, { ...COUP, d: 260, az: -34 }], [tS1, { ...COUP, d: 215, az: -24 }]]);
  // three still pictures of the block, one per « sans » (cuts inside the bench, on the block at the same place)
  const S1 = { ...COUP, d: 170, az: -70, el: 14 };
  const S2 = { ...COUP, d: 200, az: 24, el: 30 };
  const S3 = { ...COUP, d: 205, az: -10, el: 62 };
  const tS2 = F("coupleur:réglage", -0.2);
  const tS3 = F("coupleur:courant", -0.25);
  const tMiette = F("miette", -0.1);
  cut(tS1, null, S1, {});
  path([[tS1, S1], [tS2, { ...S1, d: 162 }]]);
  cut(tS2, null, S2, {});
  path([[tS2, S2], [tS3, { ...S2, d: 192 }]]);
  cut(tS3, null, S3, {});

  /* « Chaque foyer ne reçoit donc qu'une miette : environ trois pour cent de la lumière. Et ça suffit. » */
  // no cut: the top view pushes on toward the 32 outputs
  const OUT = { ...COUP, tx: 50, d: 150, az: -10, el: 58, ...SHARP };
  lab("Ta part", "une sortie sur 32", 1300, 880, FA.couplerOut, F("miette:miette", -0.1), F("kSuffit", -0.15));
  now(at("miette:trois") - 0.1, { lumOn: 1, lum: 3, lumBad: 0 });
  const tBud = F("budget", -0.1);
  path([[tS3, S3], [tMiette, { ...S3, tx: 20, d: 185, az: -8 }], [tBud, { ...OUT, d: 135, az: -4 }]]);

  /* « Mieux : entre le central et ton salon, le réseau a le droit de perdre plus de 99 pour cent de la lumière. Il n'arrive qu'une lueur. Ton boîtier la lit quand même. » */
  const BUD = { ...COUP, tx: 20, d: 240, az: 62, el: 22, ...SHARP }; // from the outputs, looking back at the light that came in
  cut(tBud, null, BUD, {});
  now(at("budget:99") - 0.1, { lum: 0.5 }); //                             « < 1 % »
  const tBox = F("budget:il", -0.1);
  path([[tBud, BUD], [tBox, { ...BUD, d: 200, az: 50 }]]);
  // place → place (objet: the faint light at the end of one output → the light at the back of your box)
  const BOX = { ...VIEW.room, d: 190, az: -58, ...CLOSE };
  cut(tBox, SET.TERRE, BOX, { ...FIRST, etape: 11, pulse: 0.4, lumOn: 1, lum: 0.5, lumBad: 0 }, { fade: 0.2 });
  lab("Ta box", "le boîtier optique", 1180, 260, TA.box, F("budget:boîtier", -0.2), F("budget2:geste", -0.15));
  /* « Sauf si tu fais le geste dont je t'ai parlé. On y arrive. » — the camera on the fine cable; nothing happens */
  now(at("budget2") - 0.05, { lumOn: 0 });
  const tTous = F("tous", -0.1);
  path([[tBox, BOX], [at("budget2"), { ...BOX, d: 160, az: -52 }], [tTous, { ...VIEW.room, tx: RM[0] - 10, ty: RM[1] + 8, tz: RM[2] + 100, d: 130, az: -46, el: 24, ...CLOSE }]]);

  /* « Mais alors, tes voisins reçoivent la même lumière que toi ? Oui. Tout ce qui descend arrive chez tout le monde. Chaque boîtier ne garde que ce qui lui est adressé. » */
  // your room → the row of homes (a dip: we leave the flat)
  cut(tTous, null, { ...ROW, d: 2400, az: -36 }, { ...AT.terre, etape: 11, homes: 0, pulse: 1 }, { fade: 0.2, kind: "dip" });
  lab("Tes voisins", null, 1250, 560, TA.homes[2], F("tous:voisins", -0.1), F("tous:tout", -0.1));
  lab("Toi", "ton immeuble", 1100, 250, TA.building, F("tous:toi", -0.6), F("tous:tout", 0.3));
  st(at("tous:arrive") - 0.45, 0.8, { homes: 1 }, "power2.inOut"); //       all the windows light together
  const tRow2 = F("tous:chaque", -0.1);
  // no cut on « Chaque boîtier » (a closer row read as an empty grid: board f4 « row2 »): the push goes on to the row
  const tUp = F("montant", -0.1);
  path([[tTous, { ...ROW, d: 2400, az: -36 }], [tRow2, { ...ROW, d: 2000, az: -22 }], [tUp, { ...ROW, d: 1750, az: -12, el: 18 }]]);

  /* « Et dans l'autre sens ? Ta lumière à toi remonte par la même fibre. Elle ne gêne pas celle qui descend : elle n'a pas la même couleur. Deux infrarouges qui se croisent sans se mélanger. » */
  cut(tUp, SET.BANC, { ...COUP, d: 240, az: -24, el: 34 }, { ...AT.banc(ITEM.COUPLER), etape: 11, pulse: 0.55, split: 1 }, { fade: 0.2 });
  lab("Lumière qui descend", "vers les foyers", 260, 250, FA.couplerIn, tUp + 0.2, F("kMonte", 0.1), "system");
  lab("Ta lumière qui remonte", null, 260, 250, FA.couplerOut, F("kMonte", 0.1), F("montant:elle", 0.85));
  D.quiet(at("kMonte"), at("montant:elle") + 0.9); //                       the callout says it better than « même »
  st(at("kMonte") - 0.15, 1.0, { upstream: 0.6 }, "power2.inOut");
  // no cut: the camera rises over the block and closes on the input guide, where the two lights cross (a close look
  // at the guide blooms: board f3 « croisent »)
  const tRole = F("role", -0.08);
  path([[tUp, { ...COUP, d: 240, az: -24, el: 34 }], [at("kCouleurs"), { ...COUP, tx: -10, d: 215, az: -24, el: 38 }], [tRole, { ...COUP, tx: -20, d: 205, az: -10, el: 44 }]]);

  /* « Et pour ne pas parler tous en même temps, les boîtiers du quartier émettent à tour de rôle. Si vite que tu ne t'en aperçois jamais. » */
  cut(tRole, null, S3, {}); // from above, the whole tree
  now(at("kRole") - 0.12, { turns: 1 }); //                                one output at a time sends (a SPEED: set, never ramped)
  const tHomes = F("role:si", -0.1);
  path([[tRole, S3], [tHomes, { ...S3, d: 186, az: 10 }]]);
  // place → place: the homes answering in turn, and the camera sinking toward your building (HAND.c56.from)
  const HT0 = { ...VIEW.homes, d: 5000, az: -26, el: 26 };
  cut(tHomes, SET.TERRE, HT0, { ...AT.terre, etape: 11, homes: 1, talk: 1, pulse: 1 }, { fade: 0.2 });

  /* « Il ne reste que les derniers mètres. Ceux de ton immeuble. De ton mur. De ta prise. » */
  lab("Ton immeuble", null, 1180, 300, TA.building, F("metres:immeuble", -0.4), onFrame(at("chez") - 0.9) - 0.6);
  const tOut = onFrame(at("chez") - 0.9) - 2.6; // HAND.c56.opt.before: the seam's move leaves VIEW.homes from here
  path([[tHomes, HT0], [at("metres"), { ...VIEW.homes, d: 4500, az: -23, el: 24 }], [tOut, { ...VIEW.homes }]], { to: "rest" });
  seam(D, "c56", "out");
}
