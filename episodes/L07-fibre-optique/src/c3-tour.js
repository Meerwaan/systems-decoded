// c3 · « Étape 4 : la tour de fibrage » · « Étape 5 : une armure, en plein vol » · « Le test : on tire sur chaque mètre »
// HAND.c23 (308,72) → HAND.c34 (447,97). THE CENTREPIECE of the film: the drop (the thumbnail's frame), the fibre that
// runs, the gauge, the coatings, the proof test and its break. The plan, phrase by phrase: docs/L07-actes.md § c3 (and
// docs/L07-actes-maj.md, § 8: everything the voice says is ON the picture, and every element of a busy frame is NAMED).
// Journal: docs/journal/L07-c3.md.
// Every instant is read off the script (D.at). A cut gives a COMPLETE state; `spin`, `wind`, `flow` are SPEEDS (angle =
// time × speed): they change on a cut only, never in a tween. No number is carried by two tweens at once.
// THE WOW of this group (the architect's sfx): `goutte$` (the drop) ; the film's biggest boom after « Net » (test3$).
import * as THREE from "three";
import { SET, AT, ITEM, VIEW, HAND, CLOSE, SHARP, seam, cardAt, onFrame } from "./world.js";
import { TOWER, PROOF, FIBER } from "./plan.js";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";

const TX = TOWER.x;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
/** The header: step 4 cold, then 1 900 °C from « degrés » to the card of step 5 (the only sourced figure here). */
const H4 = { etape: 4, tempOn: 0, temp: 1900, lumOn: 0 };
const HOT = { ...H4, tempOn: 1 };
const H5 = { etape: 5, tempOn: 0, lumOn: 0 };
const H6 = { etape: 6, tempOn: 0, lumOn: 0 };
/** The tower drawing: the furnace hot, the fibre running from the cone to the spool (bare until the cups say otherwise). */
const TWR = (more) => ({ ...AT.usine, ...HOT, heat: 1, draw: 1, drop: 0, coat: 2, uv: 1, flow: 1, wind: 1, mood: 0, ...more });
/** The proof test: its light box around the table, the coated fibre running, the spools turning. */
const PRF = (more) => ({ ...AT.usine, ...H6, fx: PROOF.x, fy: PROOF.y, fs: 1200, heat: 1, draw: 1, coat: 2, wind: 1, pulse: 1, flow: 1, ...more });
/** A pose on the tower's axis. */
const onAxis = (ty, d, az, el, lens = CLOSE, more = {}) => ({ ...VIEW.drop, tx: TX, ty, tz: 0, d, az, el, ...lens, ...more });

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch, quiet, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const FA = world.fabrique.A;
  /** A name on a part (§ 8): three at once at most, ≥ 1.5 s, gone before the next cut; the keywords keep quiet meanwhile. */
  const label = (anchor, title, sub, from, to, { x = 1250, y = 330, tone } = {}) => {
    co.add({ title, sub, x, y, anchor, tone }).show(tl, from).hide(tl, to - 0.24);
    quiet(from, to);
  };
  /** A figure of the dossier, left column (only the ones the plan allows: 125 µm, 10 à 20 m/s, > 750 /s, ± 1 µm, ≈ 1 kg). */
  const fig = (o) => {
    fact(tl, { side: "left", top: 300, ...o });
    quiet(o.from, o.to);
  };

  /* ═════════ 308,72 → 320,6 · « Quatrième étape » — the tower, whole, then up to its top and into the furnace ═════════ */
  // the seam: the rise along the clear preform goes on, a dip under the card, landing at the top of the tower (cold)
  const tCard4 = onFrame(cardAt(D, "tour"));
  const top = seam(D, "c23", "in", { set: SET.USINE, state: { ...AT.usine, ...H4, heat: 0, draw: 0, drop: 0, wind: 1, mood: 0 } });
  threadCall(tl, { from: tCard4 + 0.2, to: tCard4 + 2.6, text: "Tirer dessus ? On y arrive." });
  const tTop = tCard4 + HAND.c23.opt.after; //                                the seam's move has landed
  const WIDE = { ...VIEW.towerWide };
  path(
    [
      [tTop, top],
      [at("tour:spectaculaire") + 0.4, { ...WIDE, d: 3900, ty: 1000 }], //        the dolly back: the whole tower (≈ 85 % of the height)
      [at("tour:suspendue") - 0.3, { ...WIDE, d: 4300, ty: 980, az: -31 }], //   « la préforme est suspendue » — a slow drift
      [at("tour:étages") + 0.5, { ...VIEW.towerTop, d: 820, ty: 1580 }], //       up to the top, one move (no cut)
      [at("tour:four"), { ...VIEW.towerTop, d: 600, ty: 1510, az: -32 }], //     « sa pointe plonge dans un four »
      [F("goutte", -0.1), { ...VIEW.towerTop, d: 560, ty: 1495, az: -32 }], //   slow on (retouche: the dive onto the tip was jerky → a cut)
    ],
    { from: "go", to: "go" },
  );
  // the cut onto the cone's tip, a few frames before « Le verre ramollit » (same axis: the furnace, then its tip)
  cut(F("goutte", -0.1), null, onAxis(1385, 280, -30, -6), { ...AT.usine, ...HOT, heat: 1, draw: 0, drop: 0, wind: 1, mood: 1 });
  label(V(TX, 900), "Tour de fibrage", "plusieurs étages", tCard4 + 2.75, at("tour:suspendue") - 0.2, { x: 1180, y: 520 });
  label(V(TX, 1640), "Préforme", "la barre de verre", at("tour:préforme"), at("goutte") - 0.25, { x: 1180, y: 300 });
  label(V(TX, 1490), "Four", null, at("tour:four") - 0.1, at("goutte") - 0.25, { x: 1180, y: 470, tone: "danger" });
  st(at("tour:plonge") - 0.1, 1.3, { heat: 1 }, "power2.inOut"); //              the furnace glows
  st(at("tour:plonge"), 0.3, { mood: 1 }, "power2.out"); //                       the heat: signal (franc)
  now(at("kDegres"), { tempOn: 1, temp: 1900 }); //                               « presque deux mille degrés »

  /* ═════════ 320,6 → 329,3 · the drop — it forms, stretches, falls, and pulls the first fibre ═════════ */
  // the camera closes on the tip as the drop forms (the thumbnail's frame at « s'étire »), then tilts down with its fall
  path(
    [
      [F("goutte", -0.1), onAxis(1385, 280, -30, -6)],
      [at("goutte:goutte"), onAxis(1390, 200, -29, -8)],
      [at("goutte:étire"), { ...VIEW.thumbDrop, ...CLOSE, d: 150 }], //          the drop, big, orange, its white heart
      [at("goutte:tombe"), { ...VIEW.thumbDrop, ...CLOSE, d: 160, ty: 1380 }],
      [at("goutte:tombe") + 1.0, onAxis(1352, 190, -30, -5)], //                     it falls out of the frame: its thread stays
      [at("kFil"), onAxis(1345, 205, -31, -4)], //                                    « un fil » — the cone's tip and the thread
      [F("goutte:attrape", -0.1), onAxis(1335, 235, -32, -3)],
    ],
    { from: "go", to: "go" },
  );
  st(at("goutte:ramollit") + 0.2, at("goutte:étire") - at("goutte:ramollit") - 0.2, { drop: 0.4 }, "sine.inOut"); // it forms
  st(at("goutte:étire"), at("goutte:tombe") - at("goutte:étire"), { drop: 0.7 }, "sine.inOut"); //                  it stretches
  st(at("goutte:tombe"), 1.25, { drop: 1 }, "power2.in"); //                                                        it falls
  st(at("goutte:tombe"), 1.3, { draw: 1 }, "sine.inOut"); //                « et entraîne derrière elle un fil »
  label(FA.drop, "Goutte de verre", "le verre ramolli", at("goutte:goutte") + 0.05, at("goutte:tombe") - 0.05, { x: 1150, y: 420 });
  label(V(TX, 1300), "Fil de verre", "la future fibre", at("kFil") - 0.1, F("goutte:attrape", -0.12), { x: 1150, y: 520 });
  // « On attrape ce fil en bas. Et on tire. » — the cut goes on down (the same vertical thread, mid-frame): the bottom
  const tBas = F("goutte:attrape", -0.1);
  const BAS = { ...VIEW.capstan, ...CLOSE, tx: TX + 60, ty: 300, d: 760, az: -30, el: 4 };
  cut(tBas, null, BAS, TWR({ mood: 0 }));
  path([[tBas, BAS], [F("proportions", -0.08), { ...BAS, ty: 250, d: 680 }]], { from: "go", to: "go" });
  label(FA.capstan, "La roue qui tire", "le cabestan", at("goutte:attrape") + 0.1, F("proportions", -0.1), { x: 1200, y: 380, tone: "system" });

  /* ═════════ 329,3 → 338,8 · « rien ne se mélange » — the cone: the core in the middle, the cladding round it ═════════ */
  const tProp = F("proportions", -0.08);
  // the clear preform above the furnace (its core lit), then down the hot cone to the thread: the same drawing, smaller
  const PROP = { ...VIEW.proportions, ty: 1615, d: 250, el: 6 };
  cut(tProp, null, PROP, TWR({ mood: 1 }));
  path(
    [
      [tProp, PROP],
      [at("proportions:cœur"), { ...PROP, ty: 1605, d: 215 }], //                  the core in the middle, the cladding round it
      [at("proportions:rétrécit"), { ...PROP, ty: 1530, d: 230, el: 4 }], //        down into the furnace: « tout rétrécit ensemble »
      [at("proportions:proportions"), { ...PROP, ty: 1450, d: 230, el: 2 }],
      [F("vitesse", -0.1), { ...PROP, ty: 1385, d: 200, el: 0 }], //                down to the thread
    ],
    { from: "go", to: "go" },
  );
  label(V(TX, 1610), "Cœur", "le verre qui guide", at("proportions:cœur"), at("proportions:ensemble") + 0.1, { x: 1180, y: 330, tone: "system" });
  label(V(TX + 24, 1640), "Gaine", "le verre autour", at("proportions:gaine"), at("proportions:ensemble") + 0.1, { x: 1180, y: 470 });
  fig({ k: "Le fil, à la sortie", v: "125 microns", s: "de diamètre", from: at("proportions:jusqu") - 0.2, to: F("vitesse", -0.12) });

  /* ═════════ 338,8 → 349,7 · « Et ça va vite » — the fibre runs, the spool turns, the preform sinks ═════════ */
  const tVite = F("vitesse", -0.1);
  // the foot of the tower (retouche: the dive down the tower was a tangle of lines): the thread comes down from above,
  // through the pulley, onto the spool — two things in the frame, both named
  const VITE = { ...VIEW.capstan, ...CLOSE, tx: TX + 170, ty: 200, d: 900, az: -30, el: -4 };
  cut(tVite, null, VITE, TWR());
  path([[tVite, VITE], [F("kKilometre", -0.2), { ...VITE, ty: 190, d: 820, az: -27 }]], { from: "go", to: "go" });
  fig({ k: "Le fil descend à", v: "10 à 20 m/s", from: at("kVingtM") - 0.45, to: F("kKilometre", -0.22) });
  label(V(TX, 330), "Fil de verre", "il file vers le bas", tVite + 0.15, F("kKilometre", -0.22), { x: 1180, y: 330 });
  label(FA.spool, "Bobine", "elle l'enroule", at("kVingtM") - 0.3, F("kKilometre", -0.22), { x: 1250, y: 500 });
  // « Un kilomètre de fibre à la minute » — the spool at the foot of the tower
  const tBob = F("kKilometre", -0.2);
  const BOB = { ...VIEW.capstan, ...CLOSE, tx: TOWER.spool[0], ty: TOWER.spool[1] + 10, d: 340, az: -30, el: 16 };
  cut(tBob, null, BOB, TWR());
  path([[tBob, BOB], [F("vitesse:haut", -0.2), { ...BOB, d: 300, az: -27 }]], { from: "go", to: "go" });
  label(FA.spool, "Bobine", "elle enroule la fibre", tBob + 0.2, F("vitesse:haut", -0.2), { x: 1200, y: 380 });
  // « En haut, la préforme s'enfonce lentement » — the same axis, at the top
  const tHaut = F("vitesse:haut", -0.2);
  const HAUT = { ...VIEW.towerTop, d: 700, ty: 1570 };
  cut(tHaut, null, HAUT, TWR({ mood: 1 }));
  path([[tHaut, HAUT], [F("laser", -0.1), { ...VIEW.towerTop, d: 560, ty: 1520 }]], { from: "go", to: "go" });
  st(at("vitesse:enfonce") - 0.3, 3.2, { feed: 0.3 }, "sine.inOut"); //            it sinks as the fibre eats it
  label(V(TX, 1650), "Préforme", "elle descend", at("vitesse:préforme"), F("laser", -0.12), { x: 1180, y: 300 });
  label(V(TX, 1490), "Four", null, at("vitesse:four") - 0.1, F("laser", -0.12), { x: 1180, y: 470, tone: "danger" });

  /* ═════════ 349,7 → 357,9 · « un laser le surveille » — the gauge, too thick, too thin ═════════ */
  const tLas = F("laser", -0.1);
  const LAS = { ...VIEW.gauge, d: 290, az: -8 };
  cut(tLas, null, LAS, TWR({ mood: 0 }));
  path([[tLas, LAS], [F("menace4", -0.1), { ...VIEW.gauge, d: 230, az: -32 }]], { from: "go", to: "go" });
  st(at("kLaserMot") - 0.05, 0.4, { gauge: 1 }, "power2.out");
  label(FA.gauge, "Laser", "il mesure le diamètre", at("kLaserMot") + 0.15, at("laser:diamètre") + 0.55, { x: 1220, y: 330, tone: "system" });
  fig({ k: "Le diamètre, mesuré", v: "> 750 fois", s: "par seconde", from: at("laser:diamètre") + 0.6, to: at("kEpais") - 0.1 });
  st(at("kEpais") - 0.1, 0.35, { diam: 0.7 }, "power2.out"); //                     « Trop épais ? »
  st(at("laser:tire") - 0.05, 0.5, { diam: 0 }, "sine.inOut"); //                   « On tire plus vite »
  st(at("kFin") - 0.1, 0.35, { diam: -0.7 }, "power2.out"); //                      « Trop fin ? »
  st(at("laser:ralentit") - 0.05, 0.5, { diam: 0 }, "sine.inOut"); //               « On ralentit »

  /* ═════════ 357,9 → 364,9 · « La marge : un micron » — the gauge in signal, then two fibres that meet badly ═════════ */
  const tMarge = F("menace4", -0.1);
  const MARGE = { ...VIEW.gauge, d: 170, az: -14, el: 8 };
  cut(tMarge, null, MARGE, TWR({ gauge: 1, mood: 0 }));
  path([[tMarge, MARGE], [F("menace4:deux", -0.1), { ...MARGE, d: 150 }]], { from: "go", to: "go" });
  st(at("kMicron") - 0.1, 0.4, { diam: 0.85 }, "power2.out"); //                    past the margin: signal
  fig({ k: "La marge", v: "± 1 micron", tone: "signal", from: at("kMicron") - 0.3, to: F("menace4:deux", -0.12) });
  label(V(TX, TOWER.gauge + 45), "Fibre", "le fil de verre", tMarge + 0.1, F("menace4:deux", -0.12), { x: 1000, y: 230 });
  label(FA.gauge, "Laser", "il la mesure", tMarge + 0.1, F("menace4:deux", -0.12), { x: 300, y: 780, tone: "system" });
  // « deux fibres mises bout à bout s'alignent mal » — the splicer's screen: the two cores off (it foreshadows c5)
  const tBout = F("menace4:deux", -0.1);
  const SCR = { ...VIEW.splice, tx: 0, ty: 80, tz: -78, d: 95, az: -30, el: 8, ...CLOSE };
  cut(tBout, SET.BANC, SCR, { ...AT.banc(ITEM.SPLICE), ...H4, align: 0.3, pulse: 1 }, { fade: 0.2, kind: "mix" });
  path([[tBout, SCR], [F("nu", -0.1), { ...SCR, d: 82, az: -22 }]], { from: "go", to: "go" });
  label(V(-12, 82, -78), "Cœurs décalés", "la lumière se perd au raccord", at("menace4:alignent"), F("nu", -0.12), { x: 1220, y: 360, tone: "danger" });

  /* ═════════ 364,9 → 369,9 · « Tant qu'il est nu… » — the bare fibre between the laser beams: even they don't touch it ═════════ */
  const tNu = F("nu", -0.1);
  const NU = { ...VIEW.gauge, d: 230, az: -48, el: 16 };
  cut(tNu, SET.USINE, NU, TWR({ gauge: 1 }), { fade: 0.2, kind: "mix" });
  path([[tNu, NU], [F("armure", -0.9), { ...VIEW.gauge, d: 175, az: -54, el: 14 }]], { from: "go", to: "go" });
  label(V(TX, TOWER.gauge + 22), "Verre nu", "rien ne doit le toucher", at("kNu"), F("armure", -0.95), { x: 1180, y: 330 });
  label(FA.gauge, "Laser", "il mesure sans toucher", at("kNu") + 0.3, F("armure", -0.95), { x: 1180, y: 520, tone: "system" });

  /* ═════════ 369,9 → 381,0 · « Étape 5 » — the new glass, and the microcrack ═════════ */
  // under the card: a whip down the tower onto the bare fibre (SHARP); then the glass itself, close, upright
  const tCard5 = onFrame(cardAt(D, "armure"));
  const WHIP = onAxis(1180, 760, -40, 6, SHARP);
  cut(tCard5, null, WHIP, TWR({ ...H5, gauge: 1 }));
  path(
    [
      [tCard5, WHIP],
      [tCard5 + 1.3, onAxis(1130, 380, -34, 4, SHARP)], //                         the whip settles
      [tCard5 + 2.6, onAxis(1115, 250, -32, 4, SHARP)], //                         the card leaves
    ],
    { from: "go", to: "go" },
  );
  // « étonnamment solide… que sa surface soit intacte » → « une microfissure » — the same thread, close (the proof's
  // fibre, turned upright: the line stays where it was in the frame)
  const tFis = onFrame(tCard5 + 2.6);
  const FIS = { ...VIEW.proofBreak, d: 165, roll: 90 };
  cut(tFis, null, FIS, PRF({ ...H5, coat: 0, tension: 1, wind: 0, pulse: 0, flaw: 0 }));
  // retouche (a still stretch 373–380.5): a slow orbit round the glass, then a closer view cut on « microfissure »
  const tMic = F("kMicrofissure", -0.2);
  path([[tFis, FIS], [tMic, { ...FIS, d: 130, az: -50 }]], { from: "go", to: "go" });
  const MIC = { ...FIS, d: 95, az: -14, el: 12 };
  cut(tMic, null, MIC, PRF({ ...H5, coat: 0, tension: 1, wind: 0, pulse: 0, flaw: 0, mood: 0 }));
  path([[tMic, MIC], [F("armure2", -0.08), { ...MIC, d: 78, az: -30 }]], { from: "go", to: "go" });
  label(FA.breakPoint, "Surface du verre", "intacte", at("armure:surface") - 0.4, at("armure:frottement") + 0.2, { x: 1200, y: 330 });
  st(at("kMicrofissure") - 0.1, 0.35, { flaw: 1 }, "power2.out");
  st(at("kMicrofissure"), 0.3, { mood: 1 }, "power2.out");
  label(FA.breakPoint, "Microfissure", "invisible à l'œil", at("kMicrofissure") + 0.2, F("armure2", -0.1), { x: 1200, y: 330, tone: "danger" });

  /* ═════════ 381,0 → 391,5 · « on l'habille pendant qu'il tombe » — two resins ═════════ */
  // the bare thread going down into the first cup, before it has touched anything
  const tCups = F("armure2", -0.08);
  const CUPS = onAxis(1045, 165, -32, 8);
  cut(tCups, null, CUPS, TWR({ ...H5, coat: 0, uv: 0 }));
  path([[tCups, CUPS], [F("armure2:résine", -0.5), onAxis(1015, 210, -36, 6)]], { from: "go", to: "go" });
  label(FA.cup1, "Pot de résine", "le fil le traverse", at("armure2:tombe"), F("armure2:résine", -0.55), { x: 1200, y: 400 });
  // « Deux couches de résine » — a cut on the same cups, from lower: both of them
  const tRes = F("armure2:résine", -0.5);
  const RES = { ...VIEW.coatCups, d: 360, ty: 955, az: -46, el: 2 };
  cut(tRes, null, RES, TWR({ ...H5, coat: 0, uv: 0 }));
  path([[tRes, RES], [F("rappel2", -0.1), { ...RES, d: 300, ty: 950, az: -32 }]], { from: "go", to: "go" });
  st(at("armure2:molle"), 0.9, { coat: 1 }, "sine.inOut"); //                       « une molle, contre le verre »
  st(at("armure2:dure"), 0.9, { coat: 2 }, "sine.inOut"); //                        « une dure, autour »
  label(FA.cup1, "Résine molle", "elle amortit", at("armure2:molle"), F("rappel2", -0.12), { x: 1200, y: 330 });
  label(FA.cup2, "Résine dure", "elle protège", at("armure2:dure"), F("rappel2", -0.12), { x: 1200, y: 520 });

  /* ═════════ 391,5 → 396,4 · « Mais pas du geste » — the coated fibre goes down; the bend on the bench ═════════ */
  const tProt = F("rappel2", -0.1);
  const PROT = onAxis(880, 150, -36, 4);
  cut(tProt, null, PROT, TWR({ ...H5, coat: 2, uv: 0 }));
  path([[tProt, PROT], [F("rappel2:mais", -0.08), onAxis(870, 130, -34, 4)]], { from: "go", to: "go" });
  label(V(TX, 840), "Fibre habillée", "verre + deux résines", tProt + 0.15, F("rappel2:mais", -0.1), { x: 1180, y: 400 });
  const tGeste = F("rappel2:mais", -0.08);
  const BEND = { ...VIEW.fibreBend };
  cut(tGeste, SET.BANC, BEND, { ...AT.banc(ITEM.FIBRE), ...H5, pulse: 1, core: 1, bend: 0, leak: 0 }, { fade: 0.2, kind: "mix" });
  path([[tGeste, BEND], [F("uv", -0.1), { ...BEND, d: 340 }]], { from: "go", to: "go" });
  st(tGeste + 0.15, 0.9, { bend: 1 }, "sine.inOut");
  st(at("rappel2:geste"), 0.6, { leak: 1 }, "power2.out");
  label(V(-40, FIBER.at[1] + 30), "Un pli", "la lumière s'échappe, le verre tient", at("rappel2:geste") + 0.2, F("uv", -0.12), { x: 1220, y: 330, tone: "danger" });

  /* ═════════ 396,4 → 409,7 · the UV lamps, the first pulley, the spool — « une fissure a pu se glisser » ═════════ */
  const tUv = F("uv", -0.1);
  const UV = { ...VIEW.uvLamps, d: 680, ty: 760 };
  cut(tUv, SET.USINE, UV, TWR({ ...H5, coat: 2, uv: 0 }), { fade: 0.2, kind: "mix" });
  path([[tUv, UV], [F("uv:seulement", 0.4), { ...VIEW.uvLamps, d: 600, ty: 700 }]], { from: "go", to: "go" });
  st(at("kUltra") + 0.05, 1.2, { uv: 1 }, "sine.inOut"); //                         the lamps come on, top to bottom
  label(FA.uv, "Lampes UV", "la résine durcit", at("kUltra") + 0.3, F("uv:seulement", 0.35), { x: 1200, y: 360, tone: "system" });
  // « le fil touche sa première poulie, puis s'enroule sur sa bobine » — on down to the foot of the tower
  const tPoul = F("uv:seulement", 0.4);
  const POUL = { ...VIEW.capstan, d: 520, ...CLOSE };
  cut(tPoul, null, POUL, TWR({ ...H5, coat: 2, uv: 1 }));
  const SPOOL = { ...VIEW.capstan, ...CLOSE, tx: TOWER.spool[0], ty: TOWER.spool[1] + 20, d: 300, az: -30, el: 14 };
  // retouche (403,4 jerky: the pan from the pulley to the spool) → a cut on « bobine », then the slow push
  const tSpool = F("uv:bobine", -0.1);
  path([[tPoul, POUL], [at("kPoulie") + 0.6, { ...POUL, d: 470 }], [tSpool, { ...POUL, d: 450 }]], { from: "go", to: "go" });
  cut(tSpool, null, { ...SPOOL, d: 340 }, TWR({ ...H5, coat: 2, uv: 1 }));
  path(
    [
      [tSpool, { ...SPOOL, d: 340 }],
      [at("doute:kilomètres"), { ...SPOOL, d: 315 }], //                            the full spool
      [onFrame(cardAt(D, "test")), { ...SPOOL, d: 250, side: 260 }], //             slowly in — it holds to the card
    ],
    { from: "go", to: "go" },
  );
  label(V(TX, TOWER.pulley), "Première poulie", null, at("kPoulie") - 0.3, tSpool, { x: 1200, y: 380 });
  label(FA.spool, "Bobine", "des kilomètres de fibre", tSpool + 0.15, at("kFissure") - 0.1, { x: 1200, y: 420 });
  st(at("kFissure"), 0.6, { flaw: 1 }, "power2.out"); //                            a point, barely: « une fissure a pu se glisser »
  label(V(TOWER.spool[0] - 8, TOWER.spool[1] + 30, 26), "Une fissure ?", "cachée sous la résine", at("kFissure") + 0.2, F("doute:savoir", 0.3), { x: 1200, y: 420, tone: "danger" });

  /* ═════════ 409,7 → 416,6 · « Le test » — on tire, toute la longueur, entre des roues ═════════ */
  const tCard6 = onFrame(cardAt(D, "test"));
  threadCall(tl, { from: tCard6 + 0.2, to: tCard6 + 2.6, text: "La fissure ? On va la chercher." });
  const TEST = { ...VIEW.proof, tx: PROOF.x - 150, d: 900, az: -30 };
  cut(tCard6, null, TEST, PRF({ tension: 0 })); //                                  the spool → the proof's pay-out spool, same place
  path(
    [
      [tCard6, TEST],
      [tCard6 + 1.4, { ...VIEW.proof, tx: PROOF.x - 110, d: 760, az: -27 }], //    the whip under the card
      [at("kToute"), { ...VIEW.proof, tx: PROOF.x - 60, d: 690, az: -25 }],
      [F("test2", -0.1), { ...VIEW.proof, tx: PROOF.x, d: 600, az: -24 }],
    ],
    { from: "go", to: "go" },
  );
  label(V(PROOF.x + PROOF.payout[0], PROOF.y - 33), "Bobine de fibre", "toute la longueur passe", at("kToute"), at("test:chaque") + 0.6, { x: 1200, y: 330 });
  label(FA.wheelsA, "Roues", "elles tirent sur le fil", at("test:chaque") + 0.7, F("test2", -0.12), { x: 1200, y: 470, tone: "system" });
  st(at("kRoues") - 0.1, 0.7, { tension: 1 }, "power2.inOut"); //                   they tighten: the fibre goes straight

  /* ═════════ 416,6 → 421,1 · « près d'un kilo », on a hair of glass ═════════ */
  const tKilo = F("test2", -0.1);
  const KILO = { ...VIEW.proof, ...CLOSE, d: 320, el: 8, side: -170 };
  cut(tKilo, null, KILO, PRF({ tension: 1 }));
  path([[tKilo, KILO], [F("test3", -0.1), { ...KILO, d: 270, az: -12 }]], { from: "go", to: "go" });
  fig({ k: "La charge", v: "≈ 1 kg", s: "sur un fil de 125 µm", from: at("kKilo") - 0.15, to: F("test3", -0.12) });

  /* ═════════ 421,1 → 427,6 · the climax: « Il passe » · « Il cache une fissure ? » · « Et il claque. Net. » ═════════ */
  const tSain = F("test3", -0.1);
  const SAIN = { ...VIEW.proof, ...CLOSE, tx: PROOF.x - 30, d: 190, az: -46, el: 6 };
  cut(tSain, null, SAIN, PRF({ tension: 1 }));
  path([[tSain, SAIN], [F("test3:cache", -0.15), { ...SAIN, tx: PROOF.x - 10, d: 175, az: -42 }]], { from: "go", to: "go" });
  const tCache = F("test3:cache", -0.15);
  label(FA.wheelsB, "Roues qui tirent", "≈ 1 kg sur le fil", tSain + 0.05, tCache + 0.1, { x: 1150, y: 300, tone: "system" });
  const BRK = { ...VIEW.proofBreak, d: 160 };
  cut(tCache, null, BRK, PRF({ tension: 1 }));
  path(
    [
      [tCache, BRK],
      [at("test3:effort"), { ...BRK, d: 140 }],
      [at("kClaque"), { ...BRK, d: 108 }], //                                         « tout l'effort se concentre sur elle »
      [F("reponse", -0.08), { ...BRK, d: 165 }], //                                   « Net » — the two ends spring apart
    ],
    { from: "go", to: "go" },
  );
  st(at("test3:fissure") - 0.1, 0.3, { flaw: 1 }, "power2.out");
  st(at("test3:fissure"), 0.3, { mood: 1 }, "power2.out");
  label(FA.breakPoint, "Fissure cachée", null, at("test3:fissure") + 0.15, at("kClaque") - 0.35, { x: 1200, y: 330, tone: "danger" });
  st(at("kClaque"), 0.15, { claque: 1 }, "power2.out"); //                          it breaks: a flash of two frames
  punch(at("kClaque"), 0.06);

  /* ═════════ 427,6 → 434,1 · « Et c'est voulu » — the two ends at rest; « On coupe. On repart. » ═════════ */
  const tVoulu = F("reponse", -0.08);
  const VOULU = { ...VIEW.proof, ...CLOSE, d: 420, az: -20, el: 12 };
  cut(tVoulu, null, VOULU, PRF({ tension: 1, claque: 1, flaw: 0, wind: 0, pulse: 0, mood: 0 }));
  path([[tVoulu, VOULU], [F("reponse:on", -0.08), { ...VOULU, d: 390 }]], { from: "go", to: "go" });
  label(FA.breakPoint, "Cassée ici", "pas chez toi", at("reponse:mieux"), F("reponse:on", -0.1), { x: 1200, y: 330 });
  const tRep = F("reponse:on", -0.08);
  const REP = { ...VIEW.proof, ...CLOSE, tx: PROOF.x + 60, d: 380, az: -36, el: 10 };
  cut(tRep, null, REP, PRF({ tension: 1, claque: 0, flaw: 0, mood: 0 })); //       the break goes on a cut: the fibre runs again
  path([[tRep, REP], [F("mesure", -0.08), { ...REP, tx: PROOF.x + PROOF.takeup[0], ty: PROOF.y - 20, d: 330, az: -48 }]], { from: "go", to: "go" });
  label(V(PROOF.x + 170, PROOF.y), "Fibre testée", "ce qui reste a tenu", tRep + 0.3, F("mesure", -0.1), { x: 600, y: 720, tone: "system" });

  /* ═════════ 434,1 → 441,7 · « Dernier contrôle : la lumière elle-même » — the echo ═════════ */
  const tEcho = F("mesure", -0.08);
  const ECHO = { ...VIEW.echo };
  cut(tEcho, null, ECHO, PRF({ tension: 0, wind: 0, pulse: 0, echo: 0 }));
  path([[tEcho, ECHO], [F("seul", -0.08), { ...VIEW.echo, d: 205, az: -56, el: 19 }]], { from: "go", to: "go" });
  st(at("kImpulsion"), 1.7, { echo: 1 }, "sine.inOut"); //                          the pulse goes out along the spooled fibre
  st(at("kEcho"), 1.7, { echo: 2 }, "sine.inOut"); //                               its echo comes back from the defect
  label(FA.takeup, "Impulsion de lumière", null, at("kImpulsion") + 0.1, at("kEcho") - 0.1, { x: 1200, y: 330, tone: "system" });
  // the echo's flaw: in the take-up spool, (−12, 30, 9,7) — the spool does not turn here (`wind` 0)
  label(V(PROOF.x + PROOF.takeup[0] - 12, PROOF.y - 3, 9.7), "Défaut", "on sait où il est", at("mesure:défaut"), F("seul", -0.1), { x: 100, y: 640, tone: "danger" });

  /* ═════════ 441,7 → 447,97 · « La fibre est prête » — the fibre runs onto the take-up spool (+x): the seam ═════════ */
  const tPrete = F("seul", -0.08);
  const PRETE = { ...VIEW.proof, tx: PROOF.x - 40, d: 640, az: -22, el: 16 };
  cut(tPrete, null, PRETE, PRF({ tension: 1, wind: 1, pulse: 1, echo: 0 }));
  path([[tPrete, PRETE], [onFrame(at("cable-0.9")) - 1.2, { ...VIEW.proof, tx: PROOF.x + 120 }]], { from: "go", to: "go" });
  seam(D, "c34", "out");
}

