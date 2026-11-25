// c2 — « Étape 1 : un verre né d'une flamme » · « Étape 2 : couche après couche » · « Étape 3 : du blanc au transparent »
// HAND.c12 (180,38) → HAND.c23 (308,72), the factory (USINE): the liquid and its still, the flame and the white soot,
// the lathe (core, then cladding), the furnace (chlorine, then the white turning clear), the preform and its core.
// The plan: docs/L07-actes.md § c2 (and docs/L07-actes-maj.md § 8: everything the voice says is ON the picture, every
// element of a busy frame NAMED — ≤ 3 callouts at once, ≥ 1.5 s, gone before the next cut). Journal: docs/journal/L07-c2.md.
// Every instant is read off the script (D.at). A cut gives what changes; `spin`, `flow` are SPEEDS (angle = time × speed):
// they change on a cut only. No number is carried by two tweens at once.
import * as THREE from "three";
import { SET, AT, VIEW, HAND, CLOSE, SHARP, seam, cardAt, onFrame } from "./world.js";
import { LATHE, SINTER } from "./plan.js";
import { threadCall } from "@kit/blocks.js";

const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const LX = LATHE.x;
const LY = LATHE.y;
const SX = SINTER.x;
/** A complete pose in the factory. */
const pose = (tx, ty, d, az, el, lens = CLOSE, more = {}) => ({ ...P, tx, ty, tz: 0, d, az, el, ...lens, ...more });

export default function ({ D, world, co }) {
  const { at, st, now, cut, shot, path, punch, quiet, tl } = D;
  const F = (t) => onFrame(typeof t === "number" ? t : at(t)); // a cut ON a frame
  const A = world.fabrique.A;
  const pin = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  // anchors on the parts themselves (they move with them)
  const aTank = A.tank; //                                   the liquid's surface
  const aDregs = A.dregs; //                                 the metals at the bottom
  const aFlame = A.flame; //                                 on the burner's carriage (it travels)
  const aSmoke = pin(A.flame, 0, 34, 0); //                  the white smoke above the flame
  const aRod = pin(A.rod, -70, 0, 0); //                     the bare rod, left of the burner's run
  const aCore = pin(A.sootBody, -40, 2.4, 2.4); //           LATHE: the core layers, on the opened quarter
  const aClad = pin(A.sootBody, -70, 9.5, 9.5); //           LATHE: the cladding layers, on the opened quarter
  const aFront = pin(A.sootBody, -30, 4.3, 4.3); //          LATHE: the frontier (r = coreBody / 2)
  const aDust = pin(A.sootBody, 28, 9.4, 0.4); //               LATHE: the dust between two layers
  const aBody = pin(A.sootBody, 40, 17, 0); //               LATHE: the white body's top
  const aLayer = pin(A.sootBody, 40, 5, 0); //               LATHE: the first layers (deposit ≤ 0.25)
  const aSinter = A.sinterBody; //                           SINTER: the body (it moves with sink)
  const aGlass = pin(A.sinterBody, 0, -40, 0); //            SINTER: the clear part (bottom up)
  const aMouth = A.furnaceMouth;
  const aEnd = A.preformEnd; //                              the preform's polished end: its core
  const aEndClad = pin(A.preformEnd, 7.5, 0, 4); //          …and its cladding ring
  const aChuck = pin(A.rod, -134, 17, 0); //                 LATHE: the left chuck's top (the lathe itself)
  const aCoreN = pin(A.sootBody, -15, 2.4, 2.4); //          LATHE close-up (240–247): the core, inside the close frame
  const aCladN = pin(A.sootBody, -15, 9.5, 9.5); //          …and the cladding
  const aRing = pin(aMouth, 40, SINTER.hot[0] + 64 - 480, 0); // SINTER: the 2nd heating ring (y 204), on its rim
  /** A named part: drawn at `from`, gone before `to` (the next cut); the keywords keep quiet meanwhile. */
  const label = (title, sub, anchor, x, y, from, to, tone) => {
    co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);
    quiet(from, to);
  };

  /* ═════════ 180,38 → 216,96 · ÉTAPE 1 « un verre né d'une flamme » — the liquid, the still, the flame, the smoke ═════════ */
  // the seam: the glide along the 1960s rod goes on; a dip under the card lands on the still, the same glide
  const tCard1 = onFrame(cardAt(D, "etape1"));
  const p0 = seam(D, "c12", "in", { set: SET.USINE, state: { ...AT.usine, etape: 1, boil: 0, vapour: 0 } });
  threadCall(tl, { from: tCard1 + 0.2, to: tCard1 + 2.6, text: "Pas de sable ? Alors quoi ?" });
  const tIn = tCard1 + HAND.c12.opt.after;
  // « Pas de sable. Pas de four de verrier. » — down onto the tank; « Un liquide » (184.54): its surface, big
  const surf = pose(0, 100, 300, -28, 24);
  path(
    [
      [tIn, p0],
      [at("kLiquide") - 0.3, pose(10, 112, 430, -30, 18)], //   the tank whole, the column beside it
      [186.4, surf], //                                         the surface ≥ 40 % of the height
      [at("distille") + 0.2, { tx: 0, ty: 96, d: 290, az: -25, el: 22 }], // « Pourquoi un liquide ? »
      [at("kBouillir") + 0.1, { tx: 20, ty: 110, d: 380, az: -28, el: 14 }], // the bubbles: back a little
      [194.3, { tx: 170, ty: 300, d: 600, az: -30, el: 8 }], //  « sa vapeur… » — up the column with it
    ],
    { from: "go", to: "go" },
  );
  label("Le liquide", "tétrachlorure de silicium", aTank, 1240, 300, at("kLiquide"), 188.5);
  st(at("kBouillir") - 0.1, 0.8, { boil: 1 }, "power2.out");
  st(at("kBouillir") + 1.2, 0.8, { vapour: 1 }, "power1.out");
  // « les métaux restent au fond » (194.46): a cut back down, the dregs at the bottom of the tank
  const t3 = F(194.3);
  const dregs = pose(0, 45, 280, -26, 8);
  cut(t3, null, dregs, {});
  shot(t3, 1.15, { ...dregs, tx: 8, d: 272 }, "sine.inOut");
  label("Les métaux", "ils restent au fond", aDregs, 1360, 560, t3 + 0.1, 196.75, "danger");
  // « on l'envoie dans une flamme » — matched on the movement: the camera runs +x after the vapour and lands on the
  // lathe, the flame already burning (a cut a few frames before « flamme », 197.06)
  const t4 = F(196.75);
  const b1 = pose(LX - 170, 128, 380, -30, 12);
  const b2 = pose(LX - 60, 130, 360, -29, 12);
  D.match(t4, [{ ...dregs, tx: 8, d: 272 }, { ...dregs, tx: 70, d: 280 }], [b1, b2], { before: 1.3, after: 1.4, state: { flame: 1 } });
  label("La flamme", "la vapeur y réagit", aFlame, 560, 640, t4 + 1.45, 200.3); // after the match has landed
  label("Le tour à verre", "il fait tourner la tige", aChuck, 480, 260, t4 + 1.45, 200.3);
  st(198.7, 1.0, { soot: 1 }, "power2.out"); //            « … une fumée blanche » (199.58)
  punch(at("kBlanche") + 0.03, 0.05);
  // « Chaque grain de cette fumée est un grain de verre pur » — closer on the smoke
  path(
    [
      [t4 + 1.4, b2],
      [200.4, pose(LX - 10, 142, 330, -26, 10)],
      [203.4, { ty: 152, d: 280, az: -22 }],
    ],
    { from: "go", to: "go" },
  );
  label("Fumée de verre", "chaque grain : du verre pur", aSmoke, 1220, 260, 200.4, 203.3, "system");

  // menace1 — « l'ennemi se compte en atomes » (205.94): the rim turns signal, signal points in the smoke
  const t5 = F(203.4);
  // the camera FOLLOWS the burner's carriage (fabrique.js: travel = LATHE.travel / 2 · sin(2πt / 6)) at 60 % of its run:
  // the smoke stays in the frame while the picture closes in on it
  const trav = (t) => (LATHE.travel / 2) * Math.sin((t * Math.PI * 2) / 6);
  const tEnd1 = 211.3;
  // retouche 15/11: 80 % of the run (not 60) and lower/closer, so the smoke sits near the centre, bigger
  const m1 = pose(LX + 0.8 * trav(t5), 148, 280, -44, 8);
  cut(t5, null, m1, {});
  st(at("kAtomes") - 0.08, 0.25, { mood: 1 }, "power2.out");
  const mk = [[t5, m1]];
  for (let t = t5 + 0.6; t < tEnd1 - 0.3; t += 0.6) {
    const u = (t - t5) / (tEnd1 - t5);
    mk.push([t, { tx: LX + 0.8 * trav(t), ty: 148 + 8 * u, d: 280 * Math.pow(185 / 280, u), az: -44 + 8 * u }]);
  }
  mk.push([tEnd1, { tx: LX + 0.8 * trav(tEnd1), ty: 156, d: 185, az: -36 }]);
  path(mk, { from: "rest", to: "go" });
  label("La flamme", "", aFlame, 330, 820, t5 + 0.2, 206.9);
  label("Fer, cuivre", "quelques atomes sur un milliard", aSmoke, 1220, 260, 207.0, 210.1, "danger");

  // attraper — « Reste à l'attraper… sans jamais la toucher » (216.26): the bare rod turning, the smoke flying to it
  const t6 = F(211.3);
  const r1 = pose(LX - 40, 142, 300, -34, 12);
  cut(t6, null, r1, { mood: 0, spin: 1 });
  path([[t6, r1], [214.2, { tx: LX - 20, d: 260, az: -32 }], [216.96, { tx: LX, ty: 140, d: 240, az: -30, el: 14 }]], { from: "rest", to: "go" });
  label("La tige", "elle tourne, rien ne la touche", aRod, 1220, 300, 213.3, 216.96);

  /* ═════════ 216,96 → 269,02 · ÉTAPE 2 « couche après couche » — the lathe ═════════ */
  // under the card: the same rod at the same place, the camera pulled back (SHARP)
  const tCard2 = onFrame(cardAt(D, "preforme"));
  cut(tCard2, null, { ...VIEW.lathe, ...SHARP }, { etape: 2, deposit: 0, doped: 0, flame: 1, soot: 1, spin: 1 });
  path(
    [
      [tCard2, { ...VIEW.lathe, ...SHARP }],
      [at("kTige") + 0.2, { d: 480, az: -28 }],
      [221.5, { tx: LX - 30, d: 430, az: -27, el: 12, ...CLOSE }], // « La flamme va et vient »
      [224.85, { tx: LX + 20, d: 400, az: -28 }],
    ],
    { from: "go", to: "go" },
  );
  label("La tige", "elle tourne sur elle-même", aRod, 1220, 300, at("kTige") + 0.3, 221.4);
  label("La flamme", "elle va et vient", aFlame, 1220, 720, 221.6, 224.85);
  // « la fumée de verre s'y dépose » (224.98): the body grows — « Une couche. Puis une autre. Puis une autre. »
  const t7 = F(224.85);
  const l1 = pose(LX - 70, LY, 300, -30, 18);
  cut(t7, null, l1, {});
  st(at("kDepose"), 3.5, { deposit: 0.25 }, "none");
  path([[t7, l1], [228.95, { tx: LX + 50 }]], { from: "go", to: "go" }); // the lateral travelling
  label("Les couches", "une à chaque passage", aLayer, 1220, 300, 225.7, 228.95);

  // recette — « une pincée de germanium » (232.66): the quarter opens, the core layers veille; « silice pure… la gaine »
  const t8 = F(228.95);
  const c1 = pose(LX - 80, LY + 2, 210, -40, 16);
  cut(t8, null, c1, {});
  st(at("kGermanium") - 0.1, 0.9, { doped: 1 }, "power2.inOut");
  st(at("kSilice") - 0.05, 2.6, { deposit: 0.6 }, "power1.inOut");
  path([[t8, c1], [232.6, { tx: LX - 50, d: 180, az: -36, el: 20 }], [235.9, { tx: LX - 30, d: 160, az: -32, el: 22 }], [239.75, { tx: LX - 10, d: 170, az: -30 }]], { from: "go", to: "go" });
  label("Le cœur", "verre + germanium", aCore, 330, 790, 233.6, 239.75, "system");
  label("La gaine", "silice pure", aClad, 1220, 300, at("kSilice"), 239.75);

  // rappel1 — « la frontière… le mur où la lumière ricoche » (241.54): close on the line between the two
  const t9 = F(239.75);
  const f1 = pose(LX - 60, LY + 5, 110, -30, 30);
  cut(t9, null, f1, { flame: 0, soot: 0 });
  path([[t9, f1], [243.2, { tx: LX - 20, d: 100 }], [245.4, { tx: LX + 10, d: 110 }], [247.1, { tx: LX + 20, d: 190, el: 24 }]], { from: "go", to: "go" });
  label("La frontière", "le mur où la lumière ricoche", aFront, 1240, 830, 240.0, 243.3, "system");
  label("Le cœur", "le verre qui guide", aCoreN, 330, 280, 240.0, 247.1, "system");
  label("La gaine", "silice pure", aCladN, 1560, 690, 240.0, 247.1);

  // menace2 — « une poussière » (248.77): a signal point between two layers; « le cœur ne guide plus rien »
  const t10 = F(247.1);
  const u1 = pose(LX + 22, LY + 9, 120, -24, 14);
  cut(t10, null, u1, {});
  st(at("kPoussiere") - 0.1, 0.3, { dust: 1 }, "power2.out");
  st(at("kPoussiere") - 0.1, 0.25, { mood: 1 }, "power2.out");
  path([[t10, u1], [252.3, { d: 80, az: -22 }]], { from: "rest", to: "go" });
  label("Une poussière", "prise entre deux couches", aDust, 1220, 300, at("kPoussiere"), 252.3, "danger");

  // plusieurs — the whole lathe again, the flame going and coming, the body growing « couche par couche »
  const t11 = F(252.3);
  const w1 = pose(LX - 40, LY, 620, -30, 14, SHARP);
  cut(t11, null, w1, { mood: 0, dust: 0, doped: 0, flame: 1, soot: 1 });
  st(252.5, 6.3, { deposit: 0.9 }, "none");
  path([[t11, w1], [255.6, { tx: LX, d: 560 }], [259.35, { tx: LX + 30, d: 520, az: -29 }]], { from: "go", to: "go" });

  // craie — « un gros cylindre blanc » (261.03): close on the white body, the flame gone, the turn slower
  const t12 = F(259.35);
  const k1 = pose(LX + 40, LY + 2, 175, -42, 20);
  cut(t12, null, k1, { flame: 0, soot: 0, spin: 0.3 });
  st(260.4, 0.9, { deposit: 1 }, "power2.out");
  // retouche 15/11 (qa: still 261–265.5): a slow quarter-orbit along the body instead of a 20 cm drift
  path([[t12, k1], [263.3, { tx: LX + 65, d: 160, az: -33, el: 17 }], [267.25, { tx: LX + 90, d: 150, az: -24, el: 13 }]], { from: "go", to: "go" });
  label("Préforme (encore blanche)", "un cylindre de suie, poreux", aBody, 1220, 830, t12 + 0.25, 267.25);
  // « …il reste un ennemi : l'eau » (267.38): the same white body, hanging at the furnace — the water in its pores
  const t13 = F(267.25);
  const h1 = pose(SX, SINTER.top, 150, -30, 8);
  cut(t13, null, h1, { sink: 0, sinter: 0, water: 1, chlorine: 0, section: 0 });
  shot(t13, 1.74, { ...h1, ty: SINTER.top + 12, d: 160 }, "sine.inOut");
  label("L'eau", "piégée dans les pores", aSinter, 1220, 300, t13 + 0.05, 269.02, "danger");

  /* ═════════ 269,02 → 308,72 · ÉTAPE 3 « du blanc au transparent » — the furnace, the preform ═════════ */
  const tCard3 = onFrame(cardAt(D, "frittage"));
  const s1 = pose(SX, 560, 700, -34, 8, SHARP);
  cut(tCard3, null, s1, { etape: 3 });
  st(271.0, 2.0, { sink: 1 }, "power1.inOut"); //           « Le cylindre descend dans un four » (272.50)
  path([[tCard3, s1], [271.0, { ty: 540, d: 640 }], [273.0, { ty: 300, d: 600, ...CLOSE }], [276.55, { ty: 260, d: 520, az: -31 }]], { from: "go", to: "go" });
  label("Le four", "", aMouth, 1220, 300, 271.7, 273.6);
  st(at("kChlore") - 0.1, 0.6, { chlorine: 1 }, "power2.out");
  st(274.5, 1.4, { water: 0 }, "power2.inOut"); //          « il arrache l'eau »
  now(at("kChlore"), { tempOn: 1, temp: 1100 }); //         the only sourced figure: drying with chlorine, 950–1 250 °C
  label("Le chlore", "il arrache l'eau", aSinter, 1220, 300, 273.8, 276.55);

  // frittage2 — « on chauffe plus fort… le blanc devient transparent » (283.30): the front climbs, the glass clears
  const t14 = F(276.55);
  const z1 = pose(SX, 230, 420, -30, 6);
  cut(t14, null, z1, { chlorine: 0, tempOn: 0 });
  st(279.0, 4.4, { sinter: 1 }, "power1.inOut");
  path([[t14, z1], [279.0, { ty: 175, d: 330 }], [281.2, { ty: 250, d: 320 }], [283.4, { ty: 320, d: 330 }], [286.6, { ty: 280, d: 300, az: -26 }]], { from: "go", to: "go" });
  punch(at("kTransparent") + 0.03, 0.05);
  label("Verre transparent", "la même matière, sans les vides", aGlass, 1220, 300, 283.9, 286.6, "system");

  // menace3 — « S'il reste de l'eau… une bulle » (289.70): signal in the clear glass
  const t15 = F(286.6);
  const q1 = pose(SX, 215, 170, -24, 4);
  cut(t15, null, q1, { water: 0.4 });
  st(at("kBulle") - 0.1, 0.3, { bubble: 1 }, "power2.out");
  path([[t15, q1], [291.45, { d: 140, az: -22 }]], { from: "rest", to: "go" });
  label("Le four", "l'anneau qui chauffe", aRing, 330, 820, t15 + 0.2, 291.45);
  label("De l'eau", "elle absorbe la lumière", aGlass, 1220, 300, t15 + 0.2, 289.55, "danger");
  label("Une bulle", "elle disperse la lumière", aSinter, 1220, 300, 289.7, 291.45, "danger");

  // paradoxe — « on l'appelle la préforme »: the clear bar rises out of the furnace; « regarde bien au centre » (294.94)
  const t16 = F(291.45);
  const v1 = pose(SX, 330, 760, -32, 6, SHARP);
  cut(t16, null, v1, { water: 0, bubble: 0 });
  st(291.6, 2.4, { sink: 0 }, "power2.inOut");
  path([[t16, v1], [294.0, { ty: 560, d: 640 }], [294.75, { ty: 575, d: 620 }]], { from: "go", to: "go" });
  label("La préforme", "une barre de verre", aSinter, 1220, 300, 293.0, 294.75);
  const t17 = F(294.75);
  const e1 = { ...VIEW.preformEnd };
  cut(t17, null, e1, {});
  st(295.25, 0.6, { section: 1 }, "power2.out"); //         « Le cœur est déjà là » (295.42)
  path([[t17, e1], [299.12, { d: 112, az: -27 }]], { from: "go", to: "rest" });
  label("Le cœur", "", aEnd, 1220, 300, 295.4, 299.12, "system");
  label("La gaine", "", aEndClad, 1220, 720, at("paradoxe:gaine"), 299.12);
  // « en énorme » (299.22): the camera pulls back at once — the whole bar
  const pb = pose(SX, 610, 700, -30, 4, SHARP); // the bar whole (530 → 710) over the furnace mouth
  shot(299.12, 0.75, pb, "power3.out", 112);
  label("La préforme", "la fibre, en énorme", aSinter, 1220, 400, 299.95, 305.6);
  label("Le four", "", aMouth, 330, 820, 300.3, 305.6);

  // seuil — « l'étirer en un fil… abonne-toi, on y arrive »: nothing cuts the call; the slow glide that the seam carries on
  const from0 = HAND.c23.from[0];
  path([[299.87, pb], [303.4, { ty: 560, d: 720, el: 5 }], [onFrame(at(HAND.c23.at)) - HAND.c23.opt.before, from0]], { from: "rest", to: "rest" });
  seam(D, "c23", "out");
}
