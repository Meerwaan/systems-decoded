// c4 · « Du fil au câble » · « Au fond de l'océan » · « De la plage à ta rue » — HAND.c34 (447,97) → HAND.c45 (583,62).
// The fibre becomes a cable, crosses an ocean, comes up under a beach and is blown along the old ducts of your street.
// The plan, phrase by phrase: docs/L07-actes.md § c4 (and docs/L07-actes-maj.md, § 8: everything the voice says is ON
// the picture, and every element of a busy frame is NAMED — three labels at most, ≥ 1.5 s, gone before the next cut).
// Journal: docs/journal/L07-c4.md.
// Every instant is read off the script (D.at). A cut gives a COMPLETE state; `flow` is a SPEED (changed on a cut only).
// No number is carried by two tweens at once. One D.punch per chapter at most: « relance » (ocean), « s'arrête » (street).
import * as THREE from "three";
import { SET, ITEM, AT, VIEW, HAND, CLOSE, SHARP, seam, cardAt, onFrame } from "./world.js";
import { SEA, SHIP, LAND, MULTI, SUBSEA } from "./plan.js";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
/** The header: the step of the journey, no readout in this group (« quelques pour cent » is never a figure). */
const H7 = { etape: 7, tempOn: 0, lumOn: 0 };
const H8 = { etape: 8, tempOn: 0, lumOn: 0 };
const H9 = { etape: 9, tempOn: 0, lumOn: 0 };
/** The ship's origin (x) at a given `sail` (plan.js · SHIP.path). */
const shipX = (sail) => SHIP.path[0] + sail * (SHIP.path[1] - SHIP.path[0]);
/** A camera pose (complete): the lens is said every time (CLOSE on the near shots, SHARP on the wide ones). */
const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const pose = (tx, ty, tz, d, az, el, lens = SHARP, side = 0) => ({ ...P, tx, ty, tz, d, az, el, ...lens, side });
/** The bench shots keep the right third free for the names (§ 8: never on the subject). */
const L = 230;
/** The sea, as this group shows it: the cable whole and lit, every repeater relaunching it (AT.mer), nothing broken. */
const SEA0 = { ...AT.mer, ...H8, ship: 0, sail: 0.5, pay: 0, plough: 1, amp: 1, anchor: 0, fault: 0, grapnel: 0, mend: 0, loop: 0, pulse: 1, flow: 1, mood: 0 };
/** The land: the street's ground cut away, the cable blown into duct B (the room and the homes off). */
const LAND0 = { ...AT.terre, ...H9, beach: 1, ducts: 1, blow: 0, crushed: 0, homes: 0, talk: 0, landing: 0, room: 0, pinch: 0, pulse: 1, flow: 1, mood: 0 };

export default function ({ D, world, co }) {
  const { at, st, cut, path, match, punch, quiet, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const MA = world.voyage.mer.A;
  const TA = world.voyage.terre.A;
  const BA = world.fibre.A;
  /** A name on a part (§ 8): three at once at most, ≥ 1.5 s, gone before the next cut; the keywords keep quiet meanwhile. */
  const label = (anchor, title, sub, from, to, { x = 1420, y = 330, tone } = {}) => {
    co.add({ title, sub, x, y, anchor, tone }).show(tl, from).hide(tl, to - 0.24);
    quiet(from, to);
  };
  /** A figure of the dossier, left column (only the three the plan allows). */
  const fig = (o) => {
    fact(tl, { side: "left", top: 300, ...o });
    quiet(o.from, o.to);
  };

  /* ═════════ 447,97 → 457,95 · « Alors on l'assemble » — the marked fibres, the tubes, the strength member, the jacket ═════════ */
  // the seam: the fibre running onto the spool (+x) → the marked fibres on the bench, the same direction (HAND.c34)
  const tCard7 = onFrame(cardAt(D, "cable"));
  const MULTI0 = { ...AT.banc(ITEM.MULTI), ...H7, assemble: 0, pulse: 0, mood: 0 };
  const m0 = seam(D, "c34", "in", { set: SET.BANC, state: MULTI0 });
  const tIn = tCard7 + HAND.c34.opt.after;
  const MY = MULTI.at[1];
  // the camera closes on the loose fibres and their ink marks (« une couleur pour la reconnaître »)
  const tTubes = F("cable:tubes", -0.2);
  path(
    [
      [tIn, m0],
      [at("cable:couleur"), pose(-70, MY, 0, 270, -30, 18, CLOSE, L)],
      [tTubes, pose(-50, MY + 2, 0, 235, -26, 16, CLOSE, L)],
    ],
    { from: "go", to: "go" },
  );
  label(V(-40, MY + 6, 16), "Fibres", "chacune sa marque d'encre", at("cable:couleur") + 0.05, tTubes, { x: 1420, y: 340 });
  // a cut back on the same axis: the whole cable being built (tubes, strength member, jacket), ≥ 60 % of the width at the end
  const tTien = F("voisins:tien", -0.2);
  const BUILD = pose(-10, MY, 0, 470, -36, 15, SHARP, L);
  cut(tTubes, null, BUILD, {});
  path([[tTubes, BUILD], [tTien, pose(0, MY, 0, 350, -32, 13, SHARP, L)]], { from: "go", to: "go" });
  st(tTubes + 0.05, 1.15, { assemble: 1 }, "power2.inOut"); //                   « dans des tubes »
  st(at("cable:renforts") - 0.05, 0.9, { assemble: 2 }, "power2.inOut"); //       « des renforts »
  st(at("cable:une#2") + 0.0, 1.0, { assemble: 3 }, "power2.inOut"); //            « une gaine » — « Voilà un câble » closed
  label(V(40, MY + 14, 8), "Tubes", "douze fibres dans chacun", tTubes + 0.25, tTien, { x: 1420, y: 330 });
  label(V(MULTI.len / 2 + 6, MY, 0), "Renfort central", null, at("cable:renforts"), tTien, { x: 1420, y: 430 });
  label(V(-60, MY + 30, 6), "Gaine", null, at("cable:une#2"), tTien, { x: 1420, y: 530 });

  /* ═════════ 457,95 → 461,45 · « Bientôt le tien… pas seulement le tien » — the cable seen from its end ═════════ */
  const tRoute = F("depart", -0.13);
  const END = pose(MULTI.len / 2, MY, 0, 215, 64, 10, CLOSE, 160);
  const END1 = pose(MULTI.len / 2, MY, 0, 172, 60, 9, CLOSE, 160);
  const END2 = pose(MULTI.len / 2, MY, 0, 160, 59, 9, CLOSE, 160);
  cut(tTien, null, END, { assemble: 3 });
  path([[tTien, END], [tRoute - 0.6, END1]], { from: "go", to: "go" });
  label(V(MULTI.len / 2 + 8, MY + 4, 0), "Ton câble", "des dizaines de fibres", tTien + 0.3, tRoute, { x: 1420, y: 360 });

  /* ═════════ 461,45 → 467,33 · « Reste à l'emmener jusqu'à toi… a peut-être traversé un océan » — the sea, the ship ═════════ */
  // a cut on the movement (the push into the cable's end goes on into the sea), a short melt between the two places
  const tCard8 = onFrame(cardAt(D, "mer"));
  const WIDE = { ...VIEW.seaWide };
  const w0 = match(tRoute, [END1, END2], WIDE, { set: SET.MER, state: { ...SEA0, ...H7, ship: 1, sail: 0.49, pay: 1, plough: 0 }, fade: 0.2 });
  st(tRoute, tCard8 - tRoute, { sail: 0.5 }, "none"); //                                  the ship goes on, slowly
  // (retouche 15/11: 462–467 sat still at d 6600 — now one slow push and turn toward the ship and the falling cable)
  const WIDE_A = { ...WIDE, tx: -13600, ty: -1250, d: 4900, az: -28, el: 9 };
  const WIDE_B = { ...WIDE, tx: -13500, ty: -1230, d: 4800, az: -27.5, el: 9 };
  path([[tRoute + 0.9, w0], [tCard8 - 0.6, WIDE_A]], { from: "go", to: "go" });
  label(MA.shipStern, "Navire câblier", null, at("depart:voyage"), tCard8 - 0.1, { x: 1420, y: 300 });
  label(V(-13700, -1000, 0), "Câble", "il descend au fond", at("depart:voyage") + 0.3, tCard8 - 0.1, { x: 1420, y: 600 });

  /* ═════════ 467,33 → 480,08 · carte 8 « Au fond de l'océan » — the subsea cable, its layers built word by word ═════════ */
  const SY = SUBSEA.at[1];
  const SE = SUBSEA.len / 2;
  const SUB_A = pose(-30, SY, 0, 520, -62, 16);
  const s0 = match(tCard8, [WIDE_A, WIDE_B], SUB_A, { set: SET.BANC, state: { ...AT.banc(ITEM.SUBSEA), ...H8, layers: 0, explode: 0, named: 0, pulse: 0, mood: 0 }, fade: 0.25, kind: "dip", after: 0.6 });
  const tNavire = F("navire", -0.15);
  const tLarge = at("mer:large") - 0.2; //                                            « Au large » (not « autour »)
  // a whip under the card (SHARP), then one slow move from the side to three-quarters off the end: the rings pile up
  const SUB_END = pose(SE - 10, SY, 0, 250, 46, 11, CLOSE, L);
  path(
    [
      [tCard8 + 0.6, s0],
      [tCard8 + 1.7, pose(30, SY, 0, 360, -22, 14)], //                                     the whip lands on the cable
      [tCard8 + 2.6, pose(50, SY, 0, 330, -14, 13)], //                                     the card leaves: still sharp
      [at("mer:acier"), pose(80, SY, 0, 290, 12, 12, CLOSE, L)],
      [tLarge, SUB_END],
      [tNavire - 0.6, pose(20, SY, 0, 470, -30, 14)], //                                    « au large… » the whole cut-away
    ],
    { from: "go", to: "go" },
  );
  st(at("mer:acier") - 0.15, 0.55, { layers: 1 }, "power2.out"); //  « un tube d'acier »
  st(at("mer:fils") - 0.1, 0.55, { layers: 2 }, "power2.out"); //    « des fils d'acier »
  st(at("mer:cuivre") - 0.1, 0.55, { layers: 3 }, "power2.out"); //  « du cuivre »
  st(at("mer:gaine") - 0.1, 0.6, { layers: 4 }, "power2.out"); //    « une gaine de plastique épaisse »
  st(tLarge + 0.1, 1.4, { explode: 1 }, "power2.inOut"); //           the layers step out: the cut-away, whole
  label(V(-40, SY + 12, 0), "Câble sous-marin", "ses fibres au centre", tCard8 + 2.5, at("mer:fils"), { x: 1420, y: 600 }); // 470: which cable
  label(V(SE + 14, SY, 0), "Fibres", null, at("mer:fibres"), at("mer:cuivre"), { x: 1420, y: 300 });
  label(V(SE + 6, SY + 4, 0), "Tube d'acier", null, at("mer:acier") - 0.1, at("mer:une"), { x: 1420, y: 400 });
  label(V(SE, SY + 14, 0), "Fils d'acier", null, at("mer:fils") - 0.05, tLarge, { x: 1420, y: 500 });
  label(V(SE - 4, SY - 16, 0), "Cuivre", null, at("mer:cuivre") - 0.05, tLarge, { x: 1420, y: 300 });
  label(V(SE - 10, SY + 28, 0), "Gaine épaisse", "plastique", at("mer:une"), tLarge + 0.2, { x: 1420, y: 400 });
  label(V(0, SY + 30, 0), "Câble sous-marin", "≈ un tuyau d'arrosage", tLarge + 0.25, tNavire, { x: 1420, y: 300 });

  /* ═════════ 480,08 → 489,12 · « Un navire câblier l'emporte, enroulé dans ses cuves… jusqu'au fond » ═════════ */
  // the cable leaves the bench and the stern at the same place of the picture; a short melt between the two places
  const tMais = F("charrue:mais", -0.12);
  const tDown = F("navire:et", -0.12); //                                                   « et laisse filer le câble »
  const SAIL0 = 0.5, SAIL1 = 0.512;
  const STERN = { ...VIEW.shipStern, tx: -12250, d: 2500 };
  const x0 = shipX(SAIL0);
  const n0 = match(tNavire, [pose(20, SY, 0, 470, -30, 14), pose(18, SY, 0, 490, -31, 14)], STERN, { set: SET.MER, state: { ...SEA0, ship: 1, sail: SAIL0, pay: 1, plough: 0 }, fade: 0.2 });
  st(tNavire, tMais - tNavire, { sail: SAIL1 }, "none"); //                              « il avance lentement »
  const dx = shipX(SAIL1) - x0;
  const touch = x0 + SHIP.stern - 1.25 * 2600; //                                          where the cable meets the bottom (≈)
  path(
    [
      [tNavire + 0.9, n0],
      [at("navire:cuves"), { ...VIEW.shipStern, tx: x0 - 150, ty: 10, d: 1600, az: -38, el: 20 }], //  the tanks, the coiled cable
      [at("navire:il") + 0.2, { ...VIEW.shipStern, tx: x0 - 250 + dx * 0.4, ty: -60, d: 1750, az: -38, el: 16 }],
      [tDown, { ...VIEW.shipStern, tx: x0 - 250 + dx * 0.55, ty: -70, d: 1800, az: -38, el: 15 }],
    ],
    { from: "go", to: "go" },
  );
  // (retouche 15/11: the dive along the cable was one fast move, 483.6 heurté — now a cut on « et laisse filer », already
  //  half-way down the cable, and a slow glide to the bottom)
  cut(tDown, null, pose(x0 - 3000, -1900, 0, 2000, -42, 8), {});
  path(
    [
      [tDown, pose(x0 - 3000, -1900, 0, 2000, -42, 8)],
      [at("navire:fond"), pose(x0 - 3600, -2500, 0, 1800, -41, 8)], //                     down along the cable
      [tMais, pose(touch - 400, -3080, 0, 1500, -40, 9)], //                                « simplement posé » on the bottom
    ],
    { from: "go", to: "go" },
  );
  label(V(x0 + 300, 120, 0), "Navire câblier", null, at("navire:un") + 0.1, at("navire:cuves") - 0.05, { x: 1420, y: 300 });
  label(V(x0 + SHIP.tanks[0][0], 40, 0), "Cuves", "le câble enroulé dedans", at("navire:cuves"), at("navire:laisse"), { x: 1420, y: 330 });
  label(MA.cableTouch, "Câble posé sur le fond", null, at("charrue:au"), tMais, { x: 1420, y: 420 });

  /* ═════════ 489,12 → 498,27 · « Mais près des côtes… une charrue… et enterre le câble » ═════════ */
  const tRep = F("repeteur", -0.12);
  const PL0 = 0.5, PL1 = 0.56;
  const plX = (p) => SEA.plough[0] + p * (SEA.plough[1] - SEA.plough[0]);
  const PLO = pose(plX(PL0) + 60, SEA.shelf + 40, 0, 700, -58, 15);
  cut(tMais, SET.MER, PLO, { ...SEA0, ship: 0, plough: PL0 });
  st(tMais, tRep - tMais, { plough: PL1 }, "none"); //                                     the plough walks, the trench closes behind it
  path(
    [
      [tMais, PLO],
      [at("charrue:charrue"), pose(plX(PL0 + 0.02) + 60, SEA.shelf + 40, 0, 640, -54, 11)],
      [at("charrue:enterre"), pose(plX(PL0 + 0.035) + 40, SEA.shelf + 30, 0, 600, -46, 14)], //  the lips close behind it
      [tRep, pose(plX(PL1) + 20, SEA.shelf + 20, 0, 700, -38, 18)],
    ],
    { from: "go", to: "go" },
  );
  label(MA.plough, "Charrue", "tirée par le navire", tMais + 0.15, at("charrue:environ") - 0.05, { x: 1420, y: 300 });
  label(V(plX(PL0 + 0.02) - 160, SEA.shelf + 5, 0), "Sillon", "il se referme sur le câble", at("charrue:sillon") - 0.1, at("charrue:environ") - 0.05, { x: 1420, y: 420 });
  fig({ k: "Le câble, enterré", v: "≈ 1 m", s: "sous le fond", from: at("charrue:environ"), to: tRep - 0.1 });

  /* ═════════ 498,27 → 506,49 · « après cent kilomètres… un amplificateur la relance » — the deep plain, the repeater ═════════ */
  const RY = SEA.deep + 50;
  const tAutre = F("repeteur2:puis", -0.1);
  const tPuis2 = F("repeteur2:puis#2", -0.12); //                                          the second « Puis un autre »: the cut
  const DEEP = pose(SEA.repeater - 1300, RY, 0, 900, -64, 9, CLOSE);
  cut(tRep, SET.MER, DEEP, { ...SEA0, amp: 0 }); //                                         the light arrives weak: no relaunch yet
  path(
    [
      [tRep, DEEP],
      [at("repeteur2"), { ...VIEW.repeater, tx: SEA.repeater - 300, d: 640, az: -48, el: 11 }], //  the repeater comes into the frame
      [at("repeteur2:relance"), { ...VIEW.repeater, d: 540 }],
      [tAutre, { ...VIEW.repeater, d: 500, az: -36 }],
    ],
    { from: "go", to: "go" },
  );
  st(at("repeteur2:relance") - 0.05, 0.45, { amp: 1 }, "power2.out"); //                  « la relance »
  punch(at("repeteur2:relance"), 0.05);
  label(V(SEA.repeater - 420, SEA.deep + 12, 0), "La lumière faiblit", "après cent kilomètres", at("repeteur:après") - 0.1, at("repeteur2:un") - 0.05, { x: 1420, y: 340 });
  label(MA.repeater, "Répéteur", "il relance la lumière", at("repeteur2:un"), tPuis2, { x: 1420, y: 340 });

  /* ═════════ 506,49 → 509,27 · « Puis un autre. Puis un autre, jusqu'à l'autre rive » — the line of repeaters ═════════ */
  // (retouche 15/11: the repeater stays, named, through the first « Puis un autre »; the ×10 pull-back over the grid
  //  becomes a cut on the second one, then a slow pull-back)
  const tCuivre = F("repeteur2:c'est", -0.12);
  const LINE = pose(-14000, -2500, 0, 6600, -56, 14);
  const MIDL = pose(-15000, -2700, 0, 5200, -50, 13);
  path([[tAutre, { ...VIEW.repeater, d: 500, az: -36 }], [tPuis2, { ...VIEW.repeater, d: 560, az: -31 }]], { from: "go", to: "go" });
  cut(tPuis2, null, MIDL, {});
  path([[tPuis2, MIDL], [tCuivre - 0.6, LINE]], { from: "go", to: "go" });
  label(V(-11000, -1750, 0), "Répéteurs", "un tous les 50 à 100 km", tPuis2 + 0.15, tCuivre, { x: 1420, y: 330 });

  /* ═════════ 509,27 → 512,09 · « C'est le cuivre qui les alimente » — the section, the copper lit ═════════ */
  const tAncre = F("ancres:ancres", -0.15);
  const CU = pose(SE - 10, SY, 0, 215, 66, 10, CLOSE, L);
  const c0 = match(tCuivre, [LINE, { ...LINE, d: 9500 }], CU, { set: SET.BANC, state: { ...AT.banc(ITEM.SUBSEA), ...H8, layers: 4, explode: 0, named: 3, pulse: 0, mood: 0 }, fade: 0.2, after: 0.6 });
  path([[tCuivre + 0.6, c0], [tAncre, pose(SE - 10, SY, 0, 190, 70, 10, CLOSE, L)]], { from: "go", to: "go" });
  label(V(SE - 2, SY - 17, 0), "Cuivre", "il alimente les répéteurs", tCuivre + 0.2, tAncre, { x: 1420, y: 600 });

  /* ═════════ 512,09 → 518,59 · « Les ancres et les chaluts… plus d'une centaine de pannes… personne ne plonge » ═════════ */
  const tGrap = F("grappin", -0.12);
  const ANC = pose(SEA.anchor - 160, SEA.shelf + 60, -140, 800, -18, 14); //  (retouche: closer, the anchor fills the frame)
  cut(tAncre, SET.MER, ANC, { ...SEA0, anchor: 0, fault: 0 });
  st(tAncre + 0.02, 2.9, { anchor: 1 }, "power1.inOut"); //                               it drags across, hooks the cable
  st(at("ancres:ancres"), 0.3, { mood: 1 }, "power2.out"); //                              the threat: signal (franc)
  st(at("ancres:pannes") - 0.05, 0.25, { fault: 1 }, "power2.out"); //                    broken: the light stops there
  path(
    [
      [tAncre, ANC],
      [at("ancres:pannes"), pose(SEA.anchor - 60, SEA.shelf + 50, -100, 720, -24, 16)],
      [tGrap, pose(SEA.anchor, SEA.shelf - 20, -60, 1250, -30, 24)], //                     « personne ne plonge » — the dark around
    ],
    { from: "go", to: "go" },
  );
  label(MA.anchor, "Ancre", null, at("ancres:ancres") - 0.05, at("ancres:pannes") - 0.1, { x: 1420, y: 300, tone: "danger" });
  label(V(SEA.anchor + 500, SEA.shelf + 15, 0), "Câble", null, at("ancres:ancres") + 0.1, at("ancres:pannes") - 0.1, { x: 1420, y: 600 });
  fig({ k: "Chaque année", v: "> 100 pannes", s: "câbles sous-marins", tone: "signal", from: at("ancres:pannes"), to: tGrap - 0.1 });

  /* ═════════ 518,59 → 524,55 · « on le repêche… un grappin… accroche le câble et remonte un bout » ═════════ */
  const tBord = F("grappin:à", -0.1);
  const SAILR = 0.1137; //                                                                    the bow above the repair
  const GR = pose(SEA.repair - 150, SEA.deep + 150, 0, 800, -35, 12); //  (retouche: closer, a new view qa can see)
  const REPAIR = { ...SEA0, ship: 1, sail: SAILR, anchor: 0, fault: 1, grapnel: 0, mood: 0 };
  cut(tGrap, SET.MER, GR, REPAIR, { fade: 0.25, kind: "dip" });
  st(at("grappin:traîne") - 0.1, 2.0, { grapnel: 1 }, "power1.inOut"); //                 dragged across, it hooks the cable
  st(at("grappin:remonte") - 0.1, tBord - at("grappin:remonte") - 0.05, { grapnel: 2 }, "power2.in"); // one end up to the bow
  path(
    [
      [tGrap, GR],
      [at("grappin:accroche"), pose(SEA.repair - 60, SEA.deep + 140, 0, 720, -33, 11)],
      [tBord, pose(SEA.repair, SEA.deep + 900, 0, 2300, -38, 6)], //                       the end rises: the camera tilts with it
    ],
    { from: "go", to: "go" },
  );
  label(MA.grapnel, "Grappin", null, at("grappin:grappin") - 0.05, at("grappin:remonte"), { x: 1420, y: 300 });
  label(V(SEA.repair + 40, SEA.deep + 12, 0), "Câble coupé", null, at("grappin:sur"), at("grappin:remonte"), { x: 1420, y: 600, tone: "danger" });

  /* ═════════ 524,55 → 530,66 · « À bord on raccorde un tronçon neuf… trop long » — the bow, the arc ═════════ */
  const tBoucle = F("grappin2:on", -0.1);
  const xr = shipX(SAILR);
  const BOW = pose(xr + 650, -120, 0, 1500, -45, 9); //                                     (retouche: closer, 2400 → 1500)
  cut(tBord, null, BOW, { grapnel: 2 });
  st(at("grappin:tronçon") - 0.1, 1.2, { mend: 1 }, "power2.inOut"); //                   the new length spliced in
  path(
    [
      [tBord, BOW],
      [at("grappin2"), pose(xr + 600, -260, 0, 1700, -44, 8)],
      [tBoucle, pose(xr + 500, -900, 0, 3000, -40, 7)], //                                 « trop long »: the arc (4300 left it empty)
    ],
    { from: "go", to: "go" },
  );
  label(V(xr + 300, 110, 0), "Navire câblier", null, tBord + 0.15, at("grappin2"), { x: 1420, y: 300 });
  label(V(xr + 640, -120, 0), "Tronçon neuf", "raccordé fibre par fibre", at("grappin:tronçon"), at("grappin2"), { x: 1420, y: 420 });
  label(V(xr - 450, -700, 0), "Câble réparé", "trop long", at("grappin2:câble"), tBoucle, { x: 1420, y: 420 });

  /* ═════════ 530,66 → 534,11 · « une grande boucle, à plat sur le fond » ═════════ */
  const tRive = F("rive", -0.12);
  const LOOP = { ...VIEW.loopTop };
  cut(tBoucle, null, LOOP, {});
  st(tBoucle + 0.05, at("grappin2:à") - tBoucle + 0.2, { loop: 1 }, "power2.inOut"); //   the bight goes down and lies flat
  path([[tBoucle, LOOP], [tRive, { ...LOOP, d: 1600, az: -28 }]], { from: "go", to: "go" });
  label(MA.loop, "Boucle", "à plat sur le fond", at("grappin2:boucle") - 0.1, tRive, { x: 1420, y: 340 });

  /* ═════════ 534,11 → 541,66 · « L'océan est traversé… là où un seul geste peut tout éteindre » — the light runs ashore ═════════ */
  const tCard9 = onFrame(cardAt(D, "plage"));
  const RIVE = pose(-2700, -720, 0, 1750, -35, 6);
  // (retouche 15/11: 7,5 s in one dark view — now a cut on « les derniers kilomètres », closer to the shore)
  const tLes = F("rive:les", -0.12);
  const RIVE2 = pose(-800, -380, 0, 1400, -32, 8);
  const RIVE_A = pose(-700, -330, 0, 1150, -31, 8);
  const RIVE_B = pose(-560, -300, 0, 1140, -31, 8);
  cut(tRive, SET.MER, RIVE, { ...SEA0, ship: 0, plough: 0 });
  path([[tRive, RIVE], [tLes, pose(-2300, -660, 0, 1700, -35, 6)]], { from: "go", to: "go" });
  cut(tLes, null, RIVE2, {});
  path([[tLes, RIVE2], [tCard9 - 0.6, RIVE_A]], { from: "go", to: "go" });
  label(V(-2000, -640, 0), "Câble", "la lumière arrive", tRive + 0.2, tLes, { x: 1420, y: 600 });
  label(V(-300, -60, 0), "La côte", null, tLes + 0.15, tCard9 - 0.1, { x: 1420, y: 330 });

  /* ═════════ 541,66 → 548,72 · carte 9 « De la plage à ta rue » — under the beach, in a drilled duct ═════════ */
  // the same move toward the coast lands on the beach: the cable comes up the same way, a dip under the card
  const tStat = F("plage:plus", -0.08);
  const BEACH = { ...VIEW.beach };
  const b0 = match(tCard9, [RIVE_A, RIVE_B], BEACH, { set: SET.TERRE, state: { ...LAND0, ducts: 0 }, fade: 0.25, kind: "dip", after: 0.9 });
  threadCall(tl, { from: tCard9 + 0.2, to: tCard9 + 2.6, text: "Le geste ? Toujours là." });
  path(
    [
      [tCard9 + 0.9, b0],
      [tCard9 + 2.6, { ...BEACH, tx: 760, d: 2800, az: -21 }], //                           the card leaves: still sharp
      [at("plage:plage"), pose(860, -200, 0, 2150, -27, 16)],
      [tStat, pose(950, -205, 0, 1850, -31, 20)], //                                         the duct reads: a tube round the cable
    ],
    { from: "go", to: "go" },
  );
  label(V(200, -285, 0), "Câble", "il sort de l'eau", tCard9 + 2.6, at("plage:souvent"), { x: 1420, y: 460 }); //   545: every part named
  label(V(1000, 0, -260), "Plage", null, tCard9 + 2.7, tStat, { x: 1420, y: 300 });
  label(TA.beachDuct, "Conduit foré", "le câble passe dedans", at("plage:conduit") - 0.1, tStat, { x: 1420, y: 600 });

  /* ═════════ 548,72 → 552,97 · « Plus de 99 % des données entre continents arrivent comme ça » ═════════ */
  const tRue = F("fourreaux", -0.12);
  const LAND_A = pose(LAND.landing - 150, -170, 0, 1100, -34, 15);
  const LAND_B = pose(LAND.landing + 150, -160, 0, 1000, -33, 15);
  cut(tStat, null, LAND_A, {});
  path([[tStat, LAND_A], [tRue, LAND_B]], { from: "go", to: "go" });
  // (retouche 15/11: 552,8 heurté — the match's whip and the panel's exit together; now the panel leaves first, then a cut)
  fig({ k: "Entre continents", v: "> 99 %", s: "des données passent par ces câbles", tone: "veille", from: at("plage:plus"), to: tRue - 0.55 });

  /* ═════════ 552,97 → 562,11 · « sous tes pieds… les tuyaux existent déjà… le vieux téléphone en cuivre » ═════════ */
  const tSouffle = F("souffle", -0.12);
  const STREET = pose(3000, -50, 0, 1600, -30, 17);
  cut(tRue, null, STREET, { ducts: 0 });
  st(at("fourreaux:sous") - 0.05, 1.1, { ducts: 1 }, "power2.inOut"); //                 the ground cut away: the old ducts
  path(
    [
      [tRue, STREET],
      [at("fourreaux:tuyaux"), pose(3500, -80, 0, 1150, -30, 14)],
      [at("fourreaux:vieux"), pose(3800, -90, 0, 760, -28, 12, CLOSE)], //                  the old copper cable inside
      [tSouffle, pose(3950, -88, 0, 700, -28, 12, CLOSE)],
    ],
    { from: "go", to: "go" },
  );
  label(V(2900, 2, 0), "Sous la rue", null, at("fourreaux:pieds"), at("fourreaux:tuyaux") - 0.1, { x: 1420, y: 300 });
  label(V(3700, LAND.duct + 6, 0), "Vieux fourreaux", "les tuyaux du téléphone", at("fourreaux:tuyaux"), tSouffle, { x: 1420, y: 330 });
  label(V(3850, LAND.duct - 2, 0), "Câble de cuivre", "le vieux téléphone", at("fourreaux:cuivre") - 0.1, tSouffle, { x: 1420, y: 600 });

  /* ═════════ 562,11 → 570,11 · « on la souffle… de l'air comprimé file dans le tuyau » ═════════ */
  const tBouche = F("bouche", -0.12);
  const tAir = F("souffle:de", -0.1);
  const PIT = { ...VIEW.pit, tx: LAND.pit - 120, d: 820, az: -32 };
  cut(tSouffle, null, PIT, { ...LAND0, blow: 0 });
  path([[tSouffle, PIT], [tAir, { ...VIEW.pit, tx: LAND.pit - 40, d: 740, az: -30, el: 15 }]], { from: "go", to: "go" });
  label(V(LAND.pit - 140, 40, -300), "Touret", "le câble neuf", tSouffle + 0.2, tAir, { x: 1420, y: 300 });
  label(TA.pit, "Chambre de tirage", null, tSouffle + 0.4, tAir, { x: 1420, y: 600 });
  // the head blown along duct B: the camera rides with it, slowly (the duct's lines run along the move)
  const headX = (b) => LAND.pit + b * (LAND.crushed - 74 - LAND.pit);
  st(at("souffle:souffle"), tBouche - at("souffle:souffle"), { blow: 0.7 }, "none");
  const bAt = (t) => (0.7 * (t - at("souffle:souffle"))) / (tBouche - at("souffle:souffle"));
  const HEAD = (t, d) => pose(headX(bAt(t)) + 40, LAND.duct + 4, 0, d, -32, 10, CLOSE);
  cut(tAir, null, HEAD(tAir, 460), {});
  path([[tAir, HEAD(tAir, 460)], [tBouche, HEAD(tBouche, 430)]], { from: "go", to: "go" });
  label(TA.blowHead, "Tête du câble", null, tAir + 0.3, tBouche, { x: 1420, y: 330 });
  label(V(headX(0.05), LAND.duct + 2, 0), "Air comprimé", "il pousse le câble", at("souffle:l'air"), tBouche, { x: 1420, y: 600 });

  /* ═════════ 570,11 → 575,76 · « Un tuyau écrasé… et le câble s'arrête. Parfois il faut rouvrir le sol » ═════════ */
  const tRacc = F("raccord", -0.12);
  const CR = pose(headX(0.7) + 120, LAND.duct + 8, 0, 560, -30, 12, CLOSE);
  cut(tBouche, null, CR, {});
  st(at("bouche:écrasé") - 0.1, 0.5, { crushed: 1 }, "power2.out"); //                    the duct crushed (signal)
  st(at("bouche:et") - 0.2, at("bouche:arrête") - at("bouche:et") + 0.25, { blow: 1 }, "power2.in"); // the head butts
  st(at("bouche:arrête"), 0.25, { mood: 1 }, "power2.out");
  punch(at("bouche:arrête") + 0.05, 0.05);
  path(
    [
      [tBouche, CR],
      [at("bouche:arrête"), pose(LAND.crushed - 90, LAND.duct + 12, 0, 470, -30, 12, CLOSE)],
      [tRacc, pose(LAND.crushed - 60, -10, 0, 950, -30, 30)], //                            « rouvrir le sol »: up to the street
    ],
    { from: "go", to: "go" },
  );
  label(TA.crushed, "Tuyau écrasé", null, at("bouche:écrasé"), at("bouche:parfois"), { x: 1420, y: 330, tone: "danger" });
  label(TA.blowHead, "Tête du câble", "bloquée", at("bouche:câble") - 0.1, at("bouche:parfois"), { x: 1420, y: 600 });
  label(V(LAND.crushed - 60, 0, 120), "Le sol", "à rouvrir", at("bouche:parfois"), tRacc, { x: 1420, y: 300 });

  /* ═════════ 575,76 → 583,62 · « aucun câble ne va d'un bout à l'autre… Bout à bout. Au micron. » — the pit, the seam ═════════ */
  const tSeam = onFrame(at(HAND.c45.at));
  const tOut = tSeam - HAND.c45.opt.before;
  const RAC = { ...VIEW.pit, d: 900, az: -38, el: 18 };
  cut(tRacc, null, RAC, { ...LAND0, blow: 1, crushed: 1, mood: 0 });
  path([[tRacc, RAC], [at("raccord:tôt"), { ...VIEW.pit, d: 760, az: -34, el: 17 }], [tOut, HAND.c45.from[0]]], { from: "go", to: "go" });
  label(TA.pit, "Chambre de tirage", "là où on raccorde", tRacc + 0.15, at("raccord:raccorder") - 0.1, { x: 1420, y: 600 });
  label(V(LAND.pit - 220, LAND.duct + 4, 0), "Un câble arrive", null, at("raccord:raccorder") - 0.1, tOut, { x: 1420, y: 330 });
  label(V(LAND.pit + 220, LAND.duct + 4, 0), "Un autre repart", null, at("raccord:raccorder") + 0.1, tOut, { x: 1420, y: 460 });
  seam(D, "c45", "out");
}
