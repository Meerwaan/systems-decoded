// c3 — the end of « Noël 1961 » (the torn edges of 1957, the Merkur machine, the patent, « des milliards ») and
// « Étape 1 : deux moules en plastique » (three ways, the press, the two shells, a curve barely wrong) — from HAND.c23
// (176,1) to HAND.c34 (273,6). The plan: docs/L08-actes.md § c3-wichterle.js (+ docs/L08-actes-maj.md); journal
// docs/journal/L08-c3-wichterle.md.
// Every instant is read off the script (D.at); a cut lands ON a frame (F / onFrame), a few frames before its words. Inside
// a place a cut gives what changes; from place to place a COMPLETE state ({ ...AT.x, … }) — so every tween ends BEFORE
// the next cut that gives a complete state (AT.* carries REST).
// The camera never stops: one D.path between two cuts. A cut matched on the movement: the path that leaves ends on the
// move a → b (its last 0.6 s), the next opens on c and goes on to carry(a, b, c) (the same turn, the same ratio of
// distance per second). A cut matched on the object: the same thing at the same place of the picture (on the axis).
import * as THREE from "three";
import { SET, ITEM, KIND, AT, VIEW, HAND, CLOSE, SHARP, heroAt, seam, onFrame, cardAt } from "./world.js";
import { ST } from "./plan.js";
import { carry, glide } from "@kit/direct.js";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const P0 = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 }; // the base of a pose written here (carry reads fov, roll…)
const LB = (x, y, z, s) => ({ fx: x, fy: y, fz: z, fs: s }); // where the lights stand around (the shadows' box)
const A1200 = 1200; //                     the hero pallet waiting at the press: the first place UP on the belt (below it, the lift)
const [HX, HY, HZ] = heroAt(A1200); //     its hero mould (780, 930, −140)
const [DX, DY, DZ] = heroAt(ST.dose.x); // the hero mould under the nozzle: c4's light box (HAND.c34)
const TEAR = V(-3.5, 8.6, 2.6); //         the biggest tear of the 1957 lens (lentille.js NOTCH −0.95, the mould lifted 5.6)
const MOULD0 = V(-120, 192.4, 40); //      the Merkur's front mould (machines.js A.merkurMould)

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, punch, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt);
  const M = world.machines.A; // dynamo, latheTool, pressMould, nozzleTip
  /** A label of the frame (« tout montrer, tout nommer »): one at a time, gone before the next cut. */
  const lab = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);
  const MK = (more) => AT.banc(ITEM.MERKUR, { merkur: 0, spin: 0, pour: 0, depth: 0, four: 0, cut: 0, ...more });

  /* ═════════ 176,1 → 182,43 · « Vers 1957, il en tire une centaine de lentilles dans des moules fermés. Leurs bords se déchirent. » ═════════ */
  // the seam: c2's glide round the Prague dish goes on round the 1957 mould (closed), the item changes on the cut (mix 0.15)
  const T0 = onFrame(at(HAND.c23.at)); //                                 176,1
  const pIn = seam(D, "c23", "in", { set: SET.BANC, state: AT.banc(ITEM.TORN, { kind: KIND.TORN }) });
  const tOpen = F("kFermes", -0.2); //                                    180,1: the lid swings open (behind, away from us)
  const tTear = F("kDechirent", 0.78); //                                 182,43: the cut-in on the tear
  const A1 = { ...pIn, tx: TEAR.x, ty: TEAR.y, tz: TEAR.z, d: 42, az: -16, el: 41 };
  const B1 = { ...A1, d: 39.5, az: -17 };
  path([
    [T0 + HAND.c23.opt.after, pIn], //                                    the mould closed, ≈ 45 %
    [tOpen, { tx: 4, ty: 8, d: 57, az: -12, el: 37 }],
    [tOpen + 1.0, { tx: 1, ty: 7.5, d: 52, az: -11, el: 41 }], //         into the open mould: the lens, its torn edges (signal)
    [tTear - 0.6, A1], //                                                 toward the biggest tear
    [tTear, B1],
  ], { from: "rest" });
  st(tOpen, 1.0, { demold: 1 }, "power2.inOut");
  punch(at("kDechirent"), 0.05, { up: 0.06, hold: 0.12, down: 0.3 }); //   « déchirent » — the chapter's one punch (over by 182,13)
  lab("Moule fermé", "vers 1957", V(0, 11.6, 0), 1250, 330, T0 + 1.3, tOpen + 0.2);

  /* ═════════ 182,43 → 190,8 · « Un bord déchiré… au contrôle. » · « Puis le ministère… arrête ses recherches. Wichterle continue… chez lui. » ═════════ */
  // on the axis: the same tear at the same place, closer; then the pull-back in the dimmed light (nothing, nobody else)
  const C1 = { ...A1, d: 22, ...CLOSE };
  cut(tTear, null, C1);
  const tNoel = F("noel", -0.18); //                                      190,8
  const A2 = { ...C1, tx: 0, ty: 7, tz: 0, d: 62, az: -30, el: 38 };
  const B2 = { ...A2, d: 68 };
  path([
    [tTear, C1],
    [tTear + 0.6, carry(A1, B1, C1, 1)],
    [at("kControle") - 0.4, { d: 20, az: -25, el: 40 }], //              the tear, ≈ 40 %
    [at("kMinistere") + 0.4, { tx: -2.5, ty: 8.2, tz: 2, d: 27, az: -28, el: 40 }],
    [at("kChezLui") - 1.0, { tx: -0.5, ty: 7.4, tz: 0.4, d: 46, az: -30, el: 39 }],
    [tNoel - 0.6, A2], //                                                 the whole mould again, the same angle as the bench that comes
    [tNoel, B2],
  ]);
  st(at("kMinistere") - 0.15, 0.9, { pool: 0.06 }, "sine.inOut"); //      the bench's light goes down (186,22 → 187,12)
  st(at("kChezLui") - 0.25, 0.6, { pool: 0.3 }, "sine.inOut"); //         …and comes back, at home (189,84 → 190,44)
  lab("Bord déchiré", "le défaut qu'on cherchera au contrôle", TEAR, 1250, 330, tTear + 0.2, at("kControle") + 0.5, "danger");

  /* ═════════ 190,8 → 196,07 · « Noël 1961. Il prend le jeu de construction de son fils, un Merkur. Pour moteur… » ═════════ */
  // the pull-back goes on (a cut on the movement): the same bench, the same angle; the kit of strips laid out (SHARP)
  const MF = { ...VIEW.merkurFlat };
  cut(tNoel, SET.BANC, MF, MK());
  const tDyn = F("kDynamo", -0.4); //                                     196,07: the cut-in as the dynamo takes off
  const A3 = { ...P0, tx: -150, ty: 55, tz: 10, d: 470, az: -32, el: 26, ...SHARP };
  const B3 = { ...A3, d: 440 };
  path([
    [tNoel, MF],
    [tNoel + 0.6, carry(A2, B2, MF, 1)],
    [at("kMerkur") - 0.2, { tx: -20, ty: 25, tz: 30, d: 920, az: -37, el: 33 }], // the strips, ≈ 60 %
    [tDyn - 0.6, A3], //                                                  toward where the dynamo will stand
    [tDyn, B3],
  ]);
  // the machine builds itself, piece by piece (machines.js: the dynamo's window 0.46 → 0.66 = 196,15 → 196,8, on « dynamo… vélo »)
  st(at("kMerkur") - 0.05, 2.65, { merkur: 0.7 }, "sine.inOut"); //       194,56 → 197,21
  fact(tl, { id: "c3-noel", k: "Prague", v: "NOËL 1961", s: "chez lui", from: at("noel") - 0.05, to: at("kMerkur") - 1.3 });
  lab("Un jeu Merkur", "celui de son fils", V(0, 1, -40), 1250, 330, at("kMerkur") - 1.0, tDyn - 0.05);

  /* ═════════ 196,07 → 200,9 · « …une dynamo de vélo. Et il bâtit une machine qui fait tourner de petits moules ouverts. » ═════════ */
  const C3 = { ...A3, d: 290, ...CLOSE }; //                              on the axis: the dynamo flies in and lands
  cut(tDyn, null, C3);
  const tMould = F("tourne", -0.18); //                                   200,9
  const A4 = { ...P0, tx: MOULD0.x, ty: 194, tz: MOULD0.z, d: 360, az: -27, el: 28, ...CLOSE };
  const B4 = { ...A4, d: 320 };
  path([
    [tDyn, C3],
    [tDyn + 0.6, carry(A3, B3, C3, 1)],
    [at("kBatit") - 0.1, { tx: -130, ty: 70, tz: 30, d: 330, az: -31, el: 25 }], // the dynamo seated
    [at("kOuverts") - 1.0, { tx: -40, ty: 125, tz: 30, d: 640, az: -28, el: 22, ...SHARP }], // the whole machine, built, turning
    [tMould - 0.6, A4], //                                                into its front mould (on the axis of the next shot)
    [tMould, B4],
  ]);
  st(at("kBatit") - 0.1, 2.3, { merkur: 1 }, "sine.inOut"); //            197,75 → 200,05: spindles, belt, the nuts last
  now(at("kOuverts") - 1.05, { spin: 1 }); //                             199,16 « tourner » (a step: speeds are steps, seen wide)
  lab("Dynamo de vélo", "le moteur", M.dynamo, 1250, 330, at("kDynamo") + 0.45, at("kBatit") + 1.3);

  /* ═════════ 200,9 → 205,9 · « Dans chaque moule, une goutte de liquide. En tournant, elle s'étale en coupe jusqu'au bord. » ═════════ */
  const MM = { ...VIEW.merkurMould, d: 64 }; //                           the open mould turning, ≈ 40 %
  cut(tMould, null, MM);
  const tCurve = F("kVite", -0.9); //                                     205,9
  const A5 = { ...MM, d: 45, az: -14, el: 20 };
  const B5 = { ...A5, d: 44, az: -12.5, el: 19 };
  path([
    [tMould, MM],
    [tMould + 0.6, carry(A4, B4, MM, 1)],
    [at("kGoutteM") + 0.5, { d: 52, az: -22, el: 28 }],
    [at("kEtale") + 0.3, { d: 48, az: -18, el: 24 }],
    [tCurve - 0.6, A5],
    [tCurve, B5],
  ]);
  st(at("kGoutteM") - 0.25, 1.3, { pour: 1 }, "none"); //                 201,88: the drop falls (→ 0,5), the liquid lies (→ 0,75)
  st(at("kEtale") - 0.1, 1.3, { depth: 0.5 }, "sine.inOut"); //           203,99 → 205,29: it spreads into a cup
  lab("Moule ouvert", "une goutte de liquide", MOULD0, 1250, 330, tMould + 0.4, tCurve - 0.05);

  /* ═════════ 205,9 → 210,93 · « Plus le moule tourne vite, plus la courbe se creuse. Et cette courbe… c'est ta correction. » ═════════ */
  // the same mould at the same place, in section at the rim's level: the liquid's curve; the speed steps up ON the cut
  const MC = { ...VIEW.merkurCut, d: 36 };
  cut(tCurve, null, MC, { cut: 1, spin: 1.6 });
  const tFour = F("quatre", -0.15); //                                    210,93
  const A6 = { ...MC, ty: 192, d: 29.5, az: 9 };
  const B6 = { ...A6, d: 28.9, az: 10 };
  path([
    [tCurve, MC],
    [tCurve + 0.6, { d: 35.2 }],
    [at("kCreuse") + 0.2, { ty: 192, d: 32, az: 4 }],
    [tFour - 0.6, A6],
    [tFour, B6],
  ]);
  st(at("kCreuse") - 0.5, 1.4, { depth: 1 }, "sine.inOut"); //            207,63 → 209,03: the curve hollows
  lab("La courbe", "c'est ta correction", MOULD0, 1250, 330, at("kCreuse") - 0.3, tFour - 0.05, "system");

  /* ═════════ 210,93 → 216,9 · « Les quatre premières lentilles souples sortent de la machine ce Noël-là. …des milliers. » ═════════ */
  // the front mould at the same place, whole, from three-quarters: its lens lifts off and falls out of the bottom of the
  // picture; a cut on that fall (retouche 26/11: the tilt down after them was jerky at 211,9, and the four were ≈ 70 px):
  // low over the bench, along the row, the four drop in one after the other — the row ≈ 40 % of the width
  const FR0 = { ...P0, tx: MOULD0.x, ty: 192, tz: MOULD0.z, d: 260, az: -26, el: 20, ...CLOSE };
  cut(tFour, null, FR0, { cut: 0, spin: 1 });
  const tRow = F("kQuatre", 0.55); //                                     211,84: a few frames before « lentilles »
  const FRa = { ...FR0, d: 257, az: -25.5 }; //                           A6 → B6 goes on (d × 0,98, az + 1 every 0,6 s)
  const FRb = { ...FR0, d: 252, az: -24.5 };
  path([
    [tFour, FR0],
    [tRow - 0.6, FRa],
    [tRow, FRb],
  ]);
  const tDocs = F("monde", -0.15); //                                     216,9
  // the near lens low left (≈ 140 px), the far one (≈ 72 px) under the label, clear of it; the row ≈ 45 % of the width
  const ROW = { ...P0, tx: 2, ty: 8, tz: 184, d: 265, az: -66, el: 14, ...SHARP };
  cut(tRow, null, ROW);
  const A7 = { ...ROW, d: 236, az: -57 }; // chef 26/11: a visible track along the row (qa: 4 s without visible motion)
  const B7 = { ...A7, el: 19 }; //                                        a crane up, over them
  path([
    [tRow, ROW],
    [tRow + 0.6, carry(FRa, FRb, ROW, 1)],
    [tDocs - 0.6, A7],
    [tDocs, B7],
  ]);
  st(at("kQuatre") - 0.1, 2.4, { four: 1 }, "none"); //                   211,19 → 213,59 (one after the other)
  lab("Les 4 premières", "lentilles souples", V(0, 1, 175), 1250, 330, at("kQuatre") + 1.6, at("kMilliers") - 1.35);

  /* ═════════ 216,9 → 222,6 · « Les droits de son invention partent aux États-Unis. En 1971, la lentille souple y est mise en vente. » ═════════ */
  // the crane goes on into the top view (mix): a piece of the dossier, US 3 408 429 (reconstitution), slides in from the left
  const DC = { ...VIEW.docs, d: 68, el: 64 };
  cut(tDocs, null, DC, AT.banc(ITEM.DOCS, { doc: 2, docIn: 0 }), { fade: 0.2 });
  const tOne = F("relance2", -0.15); //                                   222,6
  const A8 = { ...DC, tx: 4.5, tz: -3, d: 42, az: -2, el: 72 }; //       into its drawing of the spinning mould (right, upper half)
  const B8 = { ...A8, d: 39 };
  path([
    [tDocs, DC],
    [tDocs + 0.6, carry(A7, B7, DC, 1)],
    [at("kEtatsUnis"), { d: 62, az: -6, el: 70 }], //                      the page ≈ 45 %
    [at("kVente") - 0.8, { tx: 1.5, tz: -1, d: 54, az: -3, el: 72 }],
    [tOne - 0.6, A8],
    [tOne, B8],
  ]);
  st(tDocs + 0.05, 1.1, { docIn: 1 }, "power2.out"); //                   the page slides in
  st(at("kEtatsUnis") - 0.2, 0.6, { docIn: 2 }, "sine.inOut"); //         its line lights (veille)
  fact(tl, { id: "c3-1971", k: "Mise en vente", v: "1971", s: "aux États-Unis", from: at("kVente") - 2.81, to: tOne - 0.15 });

  /* ═════════ 222,6 → 225,7 · « Mais sa machine les faisait une à une. » ═════════ */
  // the drawing's mould → the real one at the same place (mix); the push goes on
  const ONE = { ...VIEW.merkurMould, d: 60, az: -30, el: 26 };
  cut(tOne, null, ONE, MK({ merkur: 1, spin: 1, pour: 1, depth: 0.5 }), { fade: 0.2 });
  const tLine = F("kMilliards", -0.2); //                                 225,7
  const A9 = { ...ONE, d: 47, az: -21, el: 25 };
  const B9 = { ...A9, d: 45.5, az: -20 };
  path([
    [tOne, ONE],
    [tOne + 0.6, carry(A8, B8, ONE, 1)],
    [at("kUneAUne") + 0.6, { d: 51, az: -25 }],
    [tLine - 0.6, A9],
    [tLine, B9],
  ]);
  lab("Un seul moule", "une lentille à la fois", MOULD0, 1250, 330, tOne + 0.4, tLine - 0.05);

  /* ═════════ 225,7 → 230,77 · « Aujourd'hui, il en faut des milliards chaque année. Alors comment… gouttes… parfaites ? » ═════════ */
  // one mould → the whole line, full, its pallets rolling (mix, the push goes on); the mid-roll at 230,5 falls on it
  const LW = { ...VIEW.lineWide, d: 16500 };
  cut(tLine, SET.USINE, LW, { ...AT.usine, along: 1500, etape: 0, oxyOn: 0, tempOn: 0, mood: 0 }, { fade: 0.25 });
  const tCard = onFrame(cardAt(D, "trois")); //                           230,77: the card « Étape 1 »
  st(tLine, tCard - 0.1 - tLine, { along: 2700 }, "none"); //             ≈ 240 cm/s, ends before the card's cut
  path([
    [tLine, LW],
    [tLine + 0.6, carry(A9, B9, LW, 1)],
    [at("kParfaites") - 1.2, { d: 13500, az: -31, el: 13 }], //            the line, full, its pallets rolling
    [tCard, { d: 11500, az: -38, el: 14.5 }],
  ]);
  lab("Une ligne de moulage", "aujourd'hui", V(9000, 1250, 0), 1250, 330, tLine + 0.4, at("kParfaites") - 0.4);

  /* ═════════ 230,77 → 244,1 · the card « Étape 1 : deux moules en plastique » · « Il existe trois façons de faire une lentille… » ═════════ */
  // a dip under the card and a whip round the three stations (SHARP under the card); then one station per way, on its word
  const TR0 = { ...VIEW.trio, az: -46, d: 600 };
  cut(tCard, SET.BANC, TR0, AT.banc(ITEM.TRIO, { fc: 1, bc: 1, close: 0, spin: 0.6, depth: 0.5, diamond: 0, etape: 1 }), { fade: 0.25, kind: "dip" });
  threadCall(tl, { from: tCard + 0.15, to: tCard + 2.6, text: "Des milliards de gouttes parfaites. Comment ?" });
  const tPress = F("moules", -0.15); //                                   244,1
  path([
    [tCard, TR0],
    [tCard + 0.9, { az: -24, d: 540 }], //                                 the whip, braking
    [at("trois") + 1.4, { az: -19, d: 510 }], //                           the three stations, ≈ 80 %
    [at("kDiamant") - 0.3, { tx: -128, ty: 62, tz: 0, d: 190, az: -30, el: 18, ...CLOSE }], // the lathe
    [at("kCentrifuger") - 0.5, { tx: -124, d: 165, az: -34, el: 17 }],
    [at("kCentrifuger") + 0.3, { tx: 0, ty: 66, d: 170, az: -28, el: 20 }], // the spinning mould
    [at("kMouler") - 0.4, { tx: 6, d: 150, az: -24, el: 22 }],
    [at("kMouler") + 0.5, { tx: 120, ty: 100, d: 250, az: -24, el: 16 }], //  the two shells
    [at("kJetables") - 0.2, { ty: 96, d: 214, az: -22, el: 15 }],
    [tPress, { ty: 94, d: 205, az: -21.5 }], //                            settles on « Première étape, donc : les moules »
  ], { to: "rest" });
  st(at("kDiamant") - 0.2, 2.6, { diamond: 1 }, "none"); //               234,61 → 237,21: the cut from the edge to the centre
  lab("Au diamant", "dans un bloc sec", M.latheTool, 1250, 330, at("kDiamant") - 0.1, at("kCentrifuger") - 0.4);
  lab("Centrifugée", "comme Wichterle", V(0, 64, 0), 1250, 330, at("kCentrifuger") + 0.25, at("kMouler") - 0.3);
  lab("Moulée", "la plupart des lentilles jetables", V(120, 84, 0), 1250, 330, at("kMouler") + 0.3, tPress - 0.05);

  /* ═════════ 244,1 → 251,93 · « Première étape, donc : les moules. Du plastique fondu est injecté dans une presse. En quelques secondes… » ═════════ */
  // the shells → the press's mould block at the same place (mix), the pull-back to the whole press, one cycle, the shells out
  const PM = { ...P0, tx: -1300, ty: 1350, tz: 0, d: 1100, az: -32, el: 12, ...CLOSE };
  cut(tPress, SET.USINE, PM, { ...AT.usine, along: A1200, fc: 0, bc: 0, close: 0, dose: 0, press: 0, etape: 1, oxyOn: 0, tempOn: 0, mood: 0, ...LB(-600, 1100, 0, 3200) }, { fade: 0.25 });
  const tPl = at("kPresse") - 1.85; //                                 246,68 « plastique »
  const tSec = F("kDemiCoques", 0.85); //                                 251,93: the cut-in on the hero shell, in section
  const tLay = F("kDemiCoques", -0.12); //                                250,97: a few frames before « demi-coques »
  path([
    [tPress, PM],
    [tPress + 1.4, { tx: -1350, ty: 1300, d: 2200, az: -33, el: 11 }],
    [tPl + 0.6, { ...VIEW.press, d: 4600 }], //       the press ≈ 70 %
    [at("kQuelques") + 0.1, { tx: -1350, ty: 1250, d: 4200, az: -33, el: 11 }],
    [tLay - 0.6, { tx: -1250, ty: 1260, tz: -20, d: 3500, az: -31, el: 11 }], // pushing in as the robot takes the shells…
    [tLay, { tx: -1200, ty: 1265, tz: -25, d: 3100, az: -30.5, el: 11 }], //  …and leaves with them, to the right
  ], { from: "rest" });
  // retouche 26/11 (the pan after the shells was jerky at 251,0, the shells ≈ 1 % of the picture): a cut on the robot's
  // exit — it leaves right, it comes in from the left — the hero's pallet, close, the eight shells laid in their places
  const LAY0 = { ...P0, tx: 830, ty: 1010, tz: -120, d: 1000, az: -14, el: 12, ...SHARP };
  cut(tLay, null, LAY0, LB(900, 1000, -100, 1800));
  const A12 = { ...LAY0, tx: 800, ty: 985, tz: -132, d: 910, az: -13, el: 11 };
  const B12 = { ...A12, tx: 780, ty: 965, tz: -140, d: 800, az: -12, el: 10 };
  path([
    [tLay, LAY0],
    [tSec - 0.6, A12],
    [tSec, B12], //                                                       the hero's shell at the centre
  ]);
  // one cycle (machines.js): clamp, inject (247,75 → 248,7 « injecté »), cool · open, eject, the robot lifts the eight shells ·
  // it turns them cup up and lays them on the hero's pallet; FC (the hero's own shell) only once they are down (actes-maj 5)
  st(tPl + 0.3, 2.6, { press: 0.62 }, "none"); //      247,0 → 249,6
  st(tPl + 2.9, 1.0, { press: 0.86 }, "none"); //      249,6 → 250,6
  st(tPl + 3.9, 1.3, { press: 1 }, "none"); //         250,6 → 251,9 (0,995 at 251,85)
  now(Math.ceil((tPl + 3.9 + 1.3 * (0.135 / 0.14)) * 30) / 30, { fc: 1 }); // the first frame at press ≥ 0.995
  lab("Presse à injection", "du plastique fondu", M.pressMould, 1250, 330, tPl, at("kQuelques") - 0.1);

  /* ═════════ 251,93 → 256,67 · « …des demi-coques de moins d'un millimètre d'épaisseur. L'une est creuse : elle donnera la face avant. » ═════════ */
  const SEC0 = { ...P0, tx: HX, ty: HY + 5, tz: HZ, d: 40, az: 0, el: 3, fov: 32, ...CLOSE }; // cut 1: the front curve in section, ∪
  cut(tSec, null, SEC0, { cut: 1, ...LB(HX, HY, HZ, 160) });
  const tBC = F("kBombeeBC", -0.3); //                                    256,67
  const A13 = { ...SEC0, d: 35, az: 7, el: 8 };
  const B13 = { ...A13, d: 34.5, az: 7.5 };
  path([
    [tSec, SEC0],
    [at("kCreuseFC"), { d: 37, az: 4, el: 6 }],
    [tBC - 0.6, A13],
    [tBC, B13],
  ]);
  lab("Demi-coque", "en plastique, très fine", V(HX + 7, HY + 6, HZ), 1250, 330, tSec + 0.15, at("kCreuseFC") - 0.3);
  lab("Creuse", "elle donnera la face avant", V(HX + 3, HY + 5, HZ), 1250, 330, at("kCreuseFC") - 0.05, tBC - 0.05);

  /* ═════════ 256,67 → 261,43 · « L'autre est bombée : elle donnera la face arrière. Leur surface deviendra celle de ta lentille. » ═════════ */
  // out on the axis (the same shell at the same place), the back curve comes down into the picture; then the camera rakes
  // the cup's surface — its ∪ at the centre, where the lens on the eye will be
  const SEC2 = { ...SEC0, d: 58, az: 7.5, el: 8 };
  cut(tBC, null, SEC2, { bc: 1, close: 0 });
  st(tBC + 0.1, 1.2, { close: 0.3 }, "power2.out"); //                    BC down from 60 to ≈ 7 above (256,77 → 257,97)
  const tEye = F("courbure", -0.17); //                                   261,43
  const A14 = { ...SEC2, ty: HY + 5.5, d: 30, az: 4, el: 5 };
  const B14 = { ...A14, d: 27.5 };
  path([
    [tBC, SEC2],
    [at("kBombeeBC") + 0.9, { ty: HY + 10, d: 54 }],
    [at("kSurface") - 0.2, { ty: HY + 8, d: 44, el: 6 }],
    [tEye - 0.6, A14],
    [tEye, B14],
  ]);
  lab("Bombée", "elle donnera la face arrière", V(HX + 7, HY + 14, HZ), 1250, 330, at("kBombeeBC") + 0.1, at("kSurface") - 0.15);

  /* ═════════ 261,43 → 266,17 · « Une courbure à peine fausse… et sur ton œil, la lentille flotte, ou elle serre. » ═════════ */
  // the cup's ∪ → the lens on the cornea in section, rolled a quarter turn: the same « smile » at the same place (mix);
  // the push goes on to the lens's edge, where it floats (−1), then grips (+1, its ring signal)
  const EYE = { ...VIEW.sectionCornea, tx: VIEW.sectionCornea.tx + 1.2, ty: 0, roll: -90 };
  cut(tEye, SET.OEIL, EYE, { ...AT.oeil, etape: 1, mood: 0, oxyOn: 0, tempOn: 0, cut: 1, onEye: 1, kind: KIND.SOFT, fit: 0, tears: 1, o2: 0, through: 0 }, { fade: 0.25 });
  const tUni = F("unique", -0.17); //                                     266,17
  const A15 = { ...EYE, tx: -10.6, ty: 5.8, d: 13.0 };
  const B15 = { ...A15, d: 12.4 };
  path([
    [tEye, EYE],
    [tEye + 0.6, carry(A14, B14, EYE, 1)],
    [at("kFlotte") - 0.95, { tx: -11.0, ty: 3.5, d: 15 }],
    [at("kFlotte") - 0.1, { tx: -10.7, ty: 5.3, d: 13.4 }],
    [tUni - 0.6, A15],
    [tUni, B15],
  ]);
  st(at("kFlotte") - 0.35, 0.5, { fit: -1 }, "sine.inOut"); //             264,34 → 264,84: too flat, it floats
  st(at("kSerre") - 0.3, 0.45, { fit: 1 }, "sine.inOut"); //               265,39 → 265,84: too steep, it grips
  punch(at("kSerre"), 0.05, { up: 0.06, hold: 0.1, down: 0.25 }); //       « serre » — the chapter's one punch (over by 266,1)
  lab("Ta lentille", "sur ta cornée", V(-10.4, 6.0, 0), 1250, 330, tEye + 0.3, at("kFlotte") - 0.2);

  /* ═════════ 266,17 → 273,6 · « Ces moules-là ne servent qu'une fois. Reste à les remplir… C'est là que tout peut rater… » ═════════ */
  // back to the line (mix, the push goes on): the hero's pallet of fresh shells; it leaves for the nozzle (+x) and the camera
  // goes ahead of it to the nozzle, settles on HAND.c34.from[0] (to: rest) — the seam pushes in under the card « Étape 2 »
  // and c4 opens on the pallet arriving at the needles (along ST.dose.x − 450 at 273,6, rolling at ≈ 500 cm/s)
  const W1 = { ...P0, tx: 1250, ty: 1000, tz: -60, d: 1500, az: -30, el: 18, ...SHARP };
  cut(tUni, SET.USINE, W1, { ...AT.usine, along: A1200, etape: 1, fc: 1, bc: 0, close: 0, dose: 0, nozzle: 0, cut: 0, press: 0, ride: 0, mood: 0, oxyOn: 0, tempOn: 0, ...LB(DX, DY + 30, DZ, 2400) }, { fade: 0.25 });
  const T34 = onFrame(at(HAND.c34.at)); //                                273,6
  const tGo = F("kRemplir", 0.04); //                                     268,63: the pallet leaves
  const A34 = ST.dose.x - 450; //                                         c4's along on the seam
  const mean = (A34 - A1200) / (T34 - tGo);
  st(tGo, T34 - tGo, { along: A34 }, glide(0, 500 / mean)); //             from rest, it lands at c4's speed (power2.out: 2 × 450 / 1.8)
  const tW2 = F("kRemplir", 0.7); //                                      269,29: a few frames before « une goutte »
  const A16 = { ...W1, tx: 1310, d: 1230, az: -35.8, el: 19 };
  const B16 = { ...A16, tx: 1330, d: 1175, az: -36.5 };
  path([
    [tUni, W1],
    [tUni + 0.6, carry(A15, B15, W1, 1)],
    [at("kRemplir") - 0.5, { tx: 1290, d: 1290, az: -35, el: 19 }], //    the pallet, its eight shells; it starts to roll on « remplir »
    [tW2 - 0.6, A16],
    [tW2, B16],
  ]);
  // retouche 26/11 (the camera ran along the belt's rollers: a strobe at 269,7, a veil at 271,5, jerky at 270,0 and 271,6):
  // a cut on its way — it rolls right, we wait where it goes — the nozzle, the camera almost still over the rollers, the
  // pallets rolling in under it; it settles on HAND.c34.from[0] (to: rest) and the seam pushes in under the card
  const W2 = { ...HAND.c34.from[0], tx: ST.dose.x - 50, d: 2050, az: -27, el: 12.5 };
  cut(tW2, null, W2);
  path([
    [tW2, W2],
    [tW2 + 0.6, carry(A16, B16, W2, 1)],
    [T34 - HAND.c34.opt.before, HAND.c34.from[0]], //                    272,0: the nozzle, waiting
  ], { to: "rest" });
  seam(D, "c34", "out");
  lab("Moules neufs", "un seul usage", V(HX, HY + 10, HZ), 1250, 330, tUni + 0.3, at("kRemplir") - 0.2);
  lab("La buse", "elle va déposer la goutte", M.nozzleTip, 1250, 330, at("kRater") - 1.1, T34 - 0.25);
}
