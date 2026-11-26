// c2 · « Pourquoi ta lentille doit laisser passer l'air » (70,36 → 117,33, mid-roll after) · « Avant : du verre soufflé
// sur l'œil » (118,77 → 161,25) · the start of « Noël 1961 » (Prague, 162,69 → 176,13) — from HAND.c12 (69,46) to
// HAND.c23 (176,11). The plan, phrase by phrase: docs/L08-actes.md § c2-oeil.js; journal docs/journal/L08-c2-oeil.md
// (every cut and its match). Places: OEIL → BANC (the net) → OEIL → BANC (the Prague gel, the patent).
// Every instant is read off the script (D.at); a cut lands ON a frame (onFrame), a few frames before its words. A cut
// inside a place gives what changes; a cut from place to place gives a COMPLETE state ({ ...AT.x, … }, the header too).
// No number is carried by two tweens at once, and no cut sets a number a running tween carries.
import * as THREE from "three";
import { fact } from "@kit/long.js";
import { threadCall } from "@kit/blocks.js";
import { SET, ITEM, KIND, AT, VIEW, HAND, CLOSE, SHARP, seam, onFrame, cardAt } from "./world.js";
import { EYE, GEL } from "./plan.js";

const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const AX = EYE.cornea.apex[0]; // the cornea's top (x): the eye looks −x
const OFF = { oxyOn: 0, oxyBad: 0, tempOn: 0 }; // the header's readout off (« — »)

export default function ({ D, world, co }) {
  const { at, st, now, cut, path, match, punch } = D;
  const A = (ref) => at(ref);
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const OE = world.oeil.A, LA = world.lentille.A, MA = world.machines.A;
  const pin = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const aAir = pin(world.oeil.eye.group, AX - 5, 3.2, 0); //          OEIL: the air in front of the cornea
  const aTears = pin(world.oeil.eye.group, AX - 0.1, 2.2, 0); //      OEIL in section: the tear film on the cornea
  const aCorneaCut = pin(world.oeil.eye.group, AX + 0.85, 3.0, 0); // OEIL in section: inside the cornea's crescent
  const aChains = pin(world.oeil.filet.group, -6, 5, 6); //           BANC (FILET): the chains, front top
  const aWater = pin(world.oeil.filet.group, 5, -2, 8); //            …the water between them
  const aGel = pin(world.lentille.bench, GEL.at[0], GEL.at[1] + 0.8, GEL.at[2]); // BANC (GEL): the disc
  const aDish = pin(world.lentille.bench, GEL.at[0] - 8, GEL.at[1] + 0.3, 6); //   …the water in its dish
  /** A named part: drawn at `from`, gone at `to` (before the next cut). x, y: where the label sits (px, 1920 × 1080). */
  const label = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(D.tl, from).hide(D.tl, to - 0.24);

  /* ═════════ 69,47 → 77,0 · principe « Ta cornée, la vitre bombée devant ton iris, est transparente parce qu'aucun
     vaisseau sanguin ne la traverse. Pas de sang… » ═════════ */
  // SEAM IN (HAND.c12, under the card « Pourquoi ta lentille doit laisser passer l'air », dip 0.25): the hollow of the
  // lens's back (c1) → the cornea's dome in profile at the same place (a match on the curve); the push goes on (sine.out)
  const t0 = onFrame(at(HAND.c12.at));
  const S0 = seam(D, "c12", "in", {
    set: SET.OEIL,
    state: { ...AT.oeil, o2: 1, onEye: 0, through: 1, cut: 0, mood: 0, oxyOn: 1, oxy: 100, oxyBad: 0, tempOn: 0, etape: 0, ctrl: 0 },
  });
  const tS0 = t0 + HAND.c12.opt.after;
  // the camera turns from the profile to three-quarters (SHARP under the card, CLOSE once it is gone): the loops of the
  // limbus stop at the clear cornea
  const tC1 = F("kDonc", -0.17);
  path([
    [tS0, S0],
    [A("kVitre") + 0.7, { az: -12, el: 3, d: 38, ...SHARP }], //                     the card leaves (72,06)
    [A("kTransparente"), { tx: AX + 0.5, ty: 1, az: -24, el: 5, d: 33, ...CLOSE }], // « transparente »
    [A("kDonc") - 2.64, { az: -32, el: 7, d: 30 }], //                                 « aucun vaisseau sanguin »
    [A("kDonc") - 0.92, { az: -38, el: 8, d: 28.5 }], //                               « Pas de sang… »
    [tC1, { az: -41, el: 8, d: 27.5 }], //                                           the orbit goes on into the cut
  ], { from: "rest" });
  label("Ta cornée", "transparente : aucun vaisseau", OE.apex, 1240, 300, A("kVitre") + 0.85, tC1);
  label("Les vaisseaux", "ils s'arrêtent à son bord", OE.limbusTop, 1240, 560, A("kDonc") - 2.6, tC1);

  /* ═════════ 77,0 → 79,23 · « …donc pas d'oxygène apporté par le sang. » ═════════ */
  // CUT 1 (77,0, OEIL → OEIL): the orbit lands square on the eye cut in two (section, 60 %); then a push toward the cornea
  // that the next cut carries on (axial)
  const SEC0 = { ...VIEW.section };
  cut(tC1, null, SEC0, { cut: 1 });
  const tC2 = F("larmes", -0.17);
  path([
    [tC1, SEC0],
    [A("kDonc") + 1.0, { tx: -9, ty: 0.8, d: 56 }],
    [tC2, { tx: AX + 0.3, ty: 2, d: 38 }],
  ]);
  label("Pas de sang", "pas d'oxygène apporté par le sang", aCorneaCut, 1240, 330, tC1 + 0.3, tC2);

  /* ═════════ 79,23 → 85,47 · larmes « Alors elle le prend dehors. L'oxygène de l'air se dissout dans tes larmes et
     entre dans la cornée. Toute la journée. » ═════════ */
  // CUT 2 (79,23, OEIL → OEIL): the push goes on, axial, into the tears and the cornea (the lens off: the open eye)
  const SC0 = { ...VIEW.sectionCornea, d: 24, az: 5 };
  cut(tC2, null, SC0, { cut: 1, onEye: 0, through: 1 });
  const tC3 = F("mur", -0.15);
  path([
    [tC2, SC0],
    [A("kDissout"), { d: 20.5, az: 5 }], //      « se dissout dans tes larmes » : the pairs slow down in the film
    [A("kJournee") - 1.04, { d: 19.5, az: 4 }], // « entre dans la cornée »
    [A("kJournee"), { d: 23, az: 3 }], //        « Toute la journée » : the camera pulls back
    [tC3, { tx: AX + 0.2, ty: 1.6, d: 31 }],
  ]);
  label("Tes larmes", "l'oxygène s'y dissout", aTears, 1240, 300, A("kDissout") - 0.1, tC3, "system");
  label("Ta cornée", "il y entre", aCorneaCut, 1240, 640, A("kJournee") - 1.45, tC3);

  /* ═════════ 85,47 → 91,4 · mur « Pose une lentille, et tu glisses un mur entre ton œil et l'air. Ce mur doit laisser
     passer l'oxygène. Dans un gel classique… » ═════════ */
  // CUT 3 (85,47, OEIL → OEIL): back in on the cornea at the same place (on « Pose une lentille »); one blink and the lens
  // is there (the pairs stop against it); « doit laisser passer » : they cross
  const SC1 = { ...VIEW.sectionCornea, d: 22, az: 8, el: 3 };
  cut(tC3, null, SC1, {});
  st(A("kMur") - 0.24, 0.14, { blink: 1 }, "sine.in"); //   the lid comes down…
  now(A("kMur") - 0.1, { onEye: 1, through: 0, ...OFF }); // …the lens is seated under it (the header leaves the open eye)
  st(A("kMur") - 0.1, 0.24, { blink: 0 }, "sine.out"); //   …and opens on it
  st(A("kMur") + 2.2, 1.1, { through: 1 }, "sine.inOut"); // « Ce mur doit laisser passer l'oxygène »
  const tM1 = F("kClassique", -0.17);
  path([
    [tC3, SC1],
    [A("kMur"), { d: 20.5, az: 7 }],
    [A("kMur") + 1.4, { d: 19.8, az: 6 }],
    [tM1 - 1.8, { d: 19.5, az: 6, el: 2 }],
  ], { to: "rest" });
  label("Ta lentille", "un mur entre ton œil et l'air", LA.lensApex, 1240, 300, A("kMur") + 0.2, tM1 - 1.0);
  label("L'oxygène", "il doit la traverser", aAir, 1240, 640, A("kMur") + 2.3, tM1 - 0.4, "system");

  /* ═════════ 91,4 → 96,37 · « …il passe par l'eau : plus il y a d'eau, plus il en passe. » ═════════ */
  // MATCH 1 (91,4, OEIL → BANC, dip 0.2): the camera dives into the lens in section (sine.in) and comes out INTO the gel
  // at the scale of its molecules, still pushing in (sine.out): the net, its water, the oxygen through the water
  const DIVE = { ...SC1, tx: AX + 0.25, ty: 2.5, d: 5.6, el: 2 };
  const FC0 = { ...VIEW.filetClose, d: 90 };
  const FC1 = { ...VIEW.filetClose, d: 48 };
  match(tM1, [SC1, DIVE], [FC0, FC1], {
    set: SET.BANC,
    state: AT.banc(ITEM.FILET, { chain: 2, trig: 1, soak: 0.6, sil: 0, o2net: 1, ...OFF, etape: 0 }),
    before: 1.8, after: 1.0, fade: 0.2, kind: "dip",
  });
  st(A("kClassique") + 1.92, 1.0, { soak: 1 }, "sine.inOut"); // « plus il y a d'eau » : the net swells, more oxygen
  const tC4 = F("kSilicone", -0.17);
  path([
    [tM1 + 1.0, FC1],
    [A("kClassique") + 1.92, { d: 45, az: -26 }],
    [A("kSilicone") - 1.45, { d: 43, az: -29, el: 9 }],
    [tC4, { d: 42, az: -32 }],
  ], { from: "rest" });
  label("Le filet du gel", "", aChains, 1240, 300, tM1 + 1.1, tC4);
  label("L'eau", "l'oxygène passe par elle", aWater, 1240, 620, tM1 + 1.3, tC4, "system");

  /* ═════════ 96,37 → 101,7 · silicone « Les lentilles récentes ajoutent du silicone. Lui laisse passer l'oxygène sans
     avoir besoin d'eau : plusieurs fois plus qu'un gel classique. » ═════════ */
  // CUT 4 (96,37, BANC → BANC): the turn goes on from further round (az −32 → −46, the same way): silicone links come
  // into the chains, the water drains (soak 0.4) and the oxygen still runs, faster, along them
  const FS0 = { ...VIEW.filetClose, tx: 2, d: 40, az: -46, el: 10 };
  cut(tC4, null, FS0, {});
  st(A("kSilicone"), 1.0, { sil: 1 }, "sine.inOut");
  st(A("kSansEau"), 1.2, { soak: 0.4 }, "sine.inOut");
  D.quiet(A("kSilicone") - 0.2, A("kSilicone") + 2.4); // the label names it on the chains
  const tM2 = F("manque", -0.19);
  path([
    [tC4, FS0],
    [A("kSilicone") + 0.6, { d: 38.5, az: -49 }],
    [A("kSansEau"), { d: 37, az: -53, el: 11 }],
    [tM2 - 1.0, { d: 39, az: -56 }],
  ], { to: "rest" });
  label("Le silicone", "l'oxygène passe sans eau", aChains, 1240, 300, A("kSilicone") + 0.15, tM2 - 0.3, "system");

  /* ═════════ 101,7 → 105,4 · manque « Sans assez d'oxygène, la cornée gonfle et la vue se trouble. » ═════════ */
  // MATCH 2 (101,7, BANC → OEIL, dip 0.2): the camera pulls out of the gel (sine.in) and out of the lens in section (sine.out)
  // — the soft lens on the cornea, little oxygen through (0.15): the cornea swells and clouds
  const FS1 = { ...FS0, d: 39, az: -56, el: 11 };
  const SCm0 = { ...VIEW.sectionCornea, tx: AX + 0.25, ty: 2.5, d: 7 };
  const SCm1 = { ...VIEW.sectionCornea, d: 13 };
  match(tM2, [FS1, { ...FS1, d: 78 }], [SCm0, SCm1], {
    set: SET.OEIL,
    state: { ...AT.oeil, cut: 1, onEye: 1, o2: 1, through: 0.15, mood: 0, ...OFF, etape: 0 },
    before: 1.0, after: 1.0, fade: 0.2, kind: "dip",
  });
  st(A("kGonfle"), 1.3, { starve: 1 }, "power2.inOut");
  const tC5 = F("kPousser", -2.2);
  path([
    [tM2 + 1.0, SCm1],
    [A("kGonfle"), { d: 17, az: 5 }],
    [A("kTrouble"), { d: 19.5, az: 5 }],
    [tC5, { d: 21, az: 4 }],
  ], { from: "rest" });
  label("Ta cornée", "elle gonfle, la vue se trouble", aCorneaCut, 1240, 330, A("kGonfle") - 0.05, tC5, "danger");

  /* ═════════ 105,4 → 110,07 · « À la longue, des vaisseaux sanguins se mettent à pousser vers le centre… pour aller
     chercher l'air. » ═════════ */
  // CUT 5 (105,4, OEIL → OEIL): the same cornea at the same place, whole and three-quarters, the rim signal: the vessels
  // grow in from the limbus toward the centre. Punch « pousser ».
  const CO1 = { ...P, ...CLOSE, tx: AX, ty: 1, tz: 0, d: 31, az: -48, el: 8 };
  cut(tC5, null, CO1, { cut: 0, mood: 1 });
  st(A("kPousser") - 1.2, 3.1, { vessels: 1 }, "sine.inOut");
  punch(A("kPousser"), 0.05);
  const tC6 = F("nuit", -0.15);
  path([
    [tC5, CO1],
    [A("kPousser") - 1.1, { d: 29.5, az: -50, el: 9 }],
    [A("kPousser"), { d: 28.5, az: -51 }],
    [A("kPousser") + 1.3, { d: 30, az: -49 }],
    [tC6, { d: 33.5, az: -45 }],
  ]);
  label("Des vaisseaux sanguins", "vers le centre", OE.limbusTop, 1240, 330, A("kPousser") - 1.1, tC6, "danger");

  /* ═════════ 110,07 → 117,87 · nuit « Paupière fermée, ton œil n'en reçoit plus qu'environ un tiers. Et laisser passer
     l'air… c'est justement ce que les premières lentilles ne savaient pas faire. » ═════════ */
  // CUT 6 (110,07, OEIL → OEIL): the pull-back goes on, wider (the eye at the same place, the bare eye): the lid shuts —
  // « ≈ 33 % » signal in the header — then opens slowly while the camera keeps pulling back (the relance, to the card)
  const E34a = { ...VIEW.eye34, d: 50, az: -40, el: 8 };
  cut(tC6, null, E34a, { vessels: 0, starve: 0, mood: 0, onEye: 0, through: 1 });
  st(A("nuit") + 0.05, 0.55, { shut: 1 }, "sine.inOut");
  now(A("kFermee") + 0.1, { oxyOn: 1, oxy: 33, oxyBad: 1 });
  st(A("kTiersNuit") + 0.78, 2.6, { shut: 0 }, "sine.inOut"); // « Et laisser passer l'air… » : the lid opens again
  now(A("kTiersNuit") + 1.45, { oxyOn: 0, oxyBad: 0 });
  const tW = onFrame(cardAt(D, "verre"));
  path([
    [tC6, E34a],
    [A("kFermee") + 0.3, { d: 53, az: -42 }],
    [A("kTiersNuit"), { d: 56, az: -44, el: 9 }],
    [A("kTiersNuit") + 1.85, { d: 59, az: -47 }],
    [A("kPremieres") + 0.25, { d: 63, az: -50, side: -120 }],
    [tW - 0.6, { d: 66, az: -54, side: -260 }], //   the eye drifts right: the card takes the left
  ], { to: "rest" });
  label("Paupière fermée", "l'oxygène vient de la paupière", OE.lidUp, 1240, 330, A("kFermee") + 0.2, A("kTiersNuit") + 1.4, "danger");

  /* ═════════ 117,87 · the card « Avant : du verre soufflé sur l'œil » (mid-roll before it) ═════════ */
  // MATCH 3 (117,87, OEIL → OEIL, under the card): a whip round the eye — the turn speeds up into the cut and goes on at
  // the same speed on the other side, where the 1888 glass shell sits on the white. The open thread under the card.
  const W0 = { ...E34a, d: 66, az: -54, el: 9, side: -260 };
  const W1 = { ...W0, d: 64, az: -68 };
  const W2 = { ...VIEW.eye34, d: 64, az: -22, el: 8, side: -260, ...SHARP };
  const W3 = { ...W2, d: 62, az: -42, el: 9 };
  match(tW, [W0, W1], [W2, W3], { state: { kind: KIND.GLASS, onEye: 1, through: 0, shut: 0, ...OFF }, before: 0.6, after: 0.9 });
  threadCall(D.tl, { from: tW + 0.15, to: tW + 2.5, text: "Une lentille qui laisse passer l'air ? Pas encore." });

  /* ═════════ 118,77 → 128,77 · verre « En 1888, en Europe, les premières lentilles de contact sont en verre soufflé.
     De grandes coques posées sur tout le blanc de l'œil. Environ deux centimètres de large. » ═════════ */
  // one long glide: the eye and its shell three-quarters (55 %), then along the shell's edge on the white (punch « soufflé »)
  const tC8 = F("verre2", -0.16);
  path([
    [tW + 0.9, W3],
    [A("kSouffle") - 2.61, { d: 60, az: -46 }], //                            « en Europe » (the card leaves at 120,47)
    [A("kSouffle"), { d: 54, az: -50, side: 0, ...CLOSE }], //                 « soufflé » (back to the centre once the card is gone)
    [A("kBlanc") - 1.36, { d: 52, az: -46, el: 11 }], //                       « De grandes coques »
    [A("kBlanc"), { tx: AX + 2, ty: 1, d: 52, az: -40, el: 15 }], //          « sur tout le blanc de l'œil » : from above, the rim on the white
    [A("kBlanc") + 1.56, { tx: AX + 2.5, d: 50, az: -35, el: 17 }], //        « deux centimètres »
    [tC8, { d: 49, az: -33, el: 17 }],
  ], { from: "rest" });
  punch(A("kSouffle"), 0.05);
  fact(D.tl, { id: "c2-1888", k: "En 1888", v: "VERRE SOUFFLÉ", s: "les premières lentilles", from: A("kSouffle") - 0.4, to: A("kBlanc") - 1.45 });
  label("Une coque de verre", "posée sur le blanc de l'œil", LA.lensEdge, 1240, 330, A("kBlanc") - 1.3, A("kBlanc") + 0.95);
  fact(D.tl, { id: "c2-2cm", k: "De large", v: "≈ 2 CM", from: A("kBlanc") + 0.98, to: tC8 - 0.22 });

  /* ═════════ 128,77 → 134,47 · verre2 « Elles corrigent la vue. Mais le verre ne laisse pas passer l'air. L'œil les
     supporte mal… et pas longtemps. » ═════════ */
  // CUT 7 (128,77, OEIL → OEIL): the same shell, in section on the cornea: the pairs stop against the glass; the cornea
  // starves, the rim goes signal
  const SCg = { ...VIEW.sectionCornea, d: 27, az: 4 };
  cut(tC8, null, SCg, { cut: 1, through: 0 });
  st(A("kSupporte"), 0.5, { starve: 0.6 }, "power2.inOut");
  st(A("kSupporte"), 0.35, { mood: 1 }, "power2.inOut");
  const tC9 = F("pmma", -0.15);
  path([
    [tC8, SCg],
    [A("kPasserAir"), { d: 23.5, az: 5 }],
    [A("kSupporte"), { d: 21.5, az: 5 }],
    [tC9, { d: 25, az: 3 }],
  ]);
  label("Le verre", "l'air ne passe pas", LA.lensApex, 1240, 300, A("kPasserAir") - 0.95, A("kSupporte") - 0.05, "danger");
  label("Ta cornée", "elle manque d'air", aCorneaCut, 1240, 640, A("kSupporte") + 0.1, tC9, "danger");

  /* ═════════ 134,47 → 142,9 · pmma « Puis vient le plastique. Le plexiglas, celui des cockpits d'avion. En 1949, on
     taille des lentilles plus petites, posées sur la cornée seule. » ═════════ */
  // CUT 8 (134,47, OEIL → OEIL): the pull-back goes on, the whole eye three-quarters: the 1949 lens of plexiglas, small,
  // on the cornea alone; « posées sur la cornée seule » : the camera pushes in on it
  const E34p = { ...VIEW.eye34, tx: AX + 0.5, d: 38, az: -36 };
  cut(tC9, null, E34p, { cut: 0, kind: KIND.PMMA, onEye: 1, through: 0.05, starve: 0, mood: 0 });
  const tC10 = F("pmma2", -0.17);
  path([
    [tC9, E34p],
    [A("kPlexiglas"), { d: 42, az: -40 }],
    [A("kSeule") - 3.76, { d: 45, az: -44 }], //                 « En 1949 »
    [A("kSeule") - 0.96, { d: 36, az: -42, el: 10 }], //         « posées »
    [tC10, { d: 31, az: -38 }],
  ]);
  label("Le plexiglas", "celui des cockpits d'avion", LA.lensApex, 1240, 330, A("kPlexiglas") + 0.05, A("kSeule") - 3.9);
  fact(D.tl, { id: "c2-1949", k: "En 1949", v: "PLEXIGLAS", s: "des lentilles plus petites", from: A("kSeule") - 3.85, to: A("kSeule") - 1.15 });
  label("Plus petite", "posée sur la cornée seule", LA.lensEdge, 1240, 330, A("kSeule") - 1.0, tC10);

  /* ═════════ 142,9 → 149,37 · pmma2 « Seul problème : le plexiglas ne laisse passer presque aucun oxygène. La lentille
     tient parce qu'elle bouge… » ═════════ */
  // CUT 9 (142,9, OEIL → OEIL): the push-in goes on into the section: almost no pair crosses the plexiglas
  const SCp = { ...VIEW.sectionCornea, d: 18, az: 6 };
  cut(tC10, null, SCp, { cut: 1 });
  const tC11 = F("kClignement", -0.17);
  path([
    [tC10, SCp],
    [A("kClignement") - 5.4, { d: 19, az: 5 }],
    [A("kClignement") - 3.1, { d: 20.5, az: 5 }],
    [A("kClignement") - 1.1, { d: 22, az: 4 }],
    [tC11, { d: 23, az: 4 }],
  ]);
  label("Le plexiglas", "presque aucun oxygène ne passe", LA.lensApex, 1240, 300, A("kClignement") - 5.4, tC11, "danger");

  /* ═════════ 149,37 → 152,9 · « …à chaque clignement, elle glisse, et un peu de larme fraîche passe dessous. » ═════════ */
  // CUT 10 (149,37, OEIL → OEIL): the cornea whole, three-quarters: one blink drags the lens off centre, it glides back
  const COp = { ...VIEW.cornea, d: 29, az: -30, el: 7 };
  cut(tC11, null, COp, { cut: 0 });
  st(A("kClignement") - 0.08, 0.15, { blink: 1 }, "sine.in");
  st(A("kClignement") + 0.07, 0.22, { blink: 0 }, "sine.out");
  st(A("kClignement") - 0.03, 0.3, { decenter: 0.8 }, "power2.out");
  st(A("kGlisse"), 1.0, { decenter: 0 }, "sine.inOut");
  const tC13 = F("dur", -0.16);
  path([
    [tC11, COp],
    [A("kGlisse"), { d: 28, az: -32 }],
    [A("kFraiche"), { d: 27.5, az: -34 }],
    [tC13, { d: 28, az: -36 }],
  ]);
  label("À chaque clignement", "elle glisse : la larme passe dessous", LA.lensEdge, 1240, 330, A("kClignement") + 0.2, tC13, "system");

  /* ═════════ 152,9 → 161,8 · dur « Une lentille dure, qu'on sent sur l'œil. Pour faire mieux, il fallait une matière
     presque impossible : un plastique mou, transparent… et plein d'eau. » ═════════ */
  // CUT 11 (152,9, OEIL → OEIL): a little back, the same eye: the lid catches the hard edge; « impossible » : one more blink
  // and the hard lens is gone; the pull-back drifts the eye to the right, where the dish will be under the next card
  const E34d = { ...VIEW.eye34, d: 40, az: -38, el: 9 };
  cut(tC13, null, E34d, {});
  st(A("kDure") - 0.07, 0.15, { blink: 1 }, "sine.in");
  st(A("kDure") + 0.08, 0.22, { blink: 0 }, "sine.out");
  st(A("kDure") - 0.05, 0.3, { decenter: 0.5 }, "power2.out");
  st(A("kDure") + 0.45, 0.9, { decenter: 0 }, "sine.inOut");
  st(A("kImpossible") - 0.12, 0.13, { blink: 1 }, "sine.in");
  now(A("kImpossible") + 0.01, { onEye: 0, through: 1 });
  st(A("kImpossible") + 0.01, 0.24, { blink: 0 }, "sine.out");
  const tCard = onFrame(cardAt(D, "prague"));
  path([
    [tC13, E34d],
    [A("kDure") + 0.8, { d: 38, az: -40 }],
    [A("kImpossible"), { d: 44, az: -44 }],
    [A("kImpossible") + 1.6, { d: 54, az: -48, el: 10, side: -160 }],
    [tCard, { d: 66, az: -52, side: -400 }],
  ]);
  label("Une lentille dure", "on la sent sur l'œil", LA.lensEdge, 1240, 330, A("kDure") + 0.18, A("kImpossible") - 0.2);
  label("Il fallait", "un plastique mou… et plein d'eau", OE.apex, 1240, 330, A("kImpossible") + 0.95, tCard - 0.1, "system");

  /* ═════════ 161,8 → 165,37 · the card « Noël 1961 : un jeu de construction » · prague « Prague, années cinquante.
     Le chimiste Otto Wichterle… » ═════════ */
  // CUT 12 (161,8, OEIL → BANC, dip 0.25, under the card): the eye on the right of the picture → the Prague dish at the same
  // place (round on round); the left stays dark for the card; then the camera rises (tilt up) toward the patent
  const G0 = { ...VIEW.gel, d: 100, az: -44, el: 28, side: -420, ...SHARP };
  cut(tCard, SET.BANC, G0, AT.banc(ITEM.GEL, { kind: KIND.GEL, dry: 1, bath: 0, ...OFF, etape: 0 }), { fade: 0.25, kind: "dip" });
  const tC14 = F("kWichterle", -0.17);
  path([
    [tCard, G0],
    [A("kWichterle") - 1.88, { d: 84, az: -41, el: 30, side: -400 }], //          the card holds to 164,39
    [A("kWichterle") - 0.84, { d: 58, az: -38, el: 36, side: -180, ...CLOSE }], // « Le chimiste » : in on the disc
    [tC14, { d: 46, az: -36, el: 44, side: -60 }],
  ]);

  /* ═════════ 165,37 → 169,57 · « …Otto Wichterle et son collègue Drahoslav Lím mettent au point un gel qui… » ═════════ */
  // CUT 13 (165,37, BANC → BANC): the tilt goes on, onto the page of their patent (a reconstitution): the line of their
  // names lights up; then the camera tips back down (the match into the next cut)
  const DC0 = { ...VIEW.docs, d: 80, el: 62 };
  cut(tC14, null, DC0, AT.banc(ITEM.DOCS, { doc: 1, docIn: 1, ...OFF, etape: 0 }));
  st(A("kWichterle") + 0.75, 0.8, { docIn: 2 }, "sine.inOut");
  const tC15 = F("kBoit", -0.17);
  path([
    [tC14, DC0],
    [A("kWichterle") + 1.12, { d: 77, el: 67 }],
    [A("kBoit") - 1.43, { d: 75, el: 71, az: -10 }],
    [tC15, { d: 73, el: 66 }],
  ]);
  fact(D.tl, { id: "c2-noms", k: "Brevet US 2 976 576", v: "WICHTERLE · LÍM", s: "Otto Wichterle et Drahoslav Lím", from: A("kWichterle") - 0.05, to: tC15 - 0.3 });

  /* ═════════ 169,57 → 176,13 · « …un gel qui boit l'eau. N'importe quelle eau. Sec, il est dur. Mouillé, il devient
     souple… et reste transparent. » ═════════ */
  // CUT 14 (169,57, BANC → BANC): the tilt down goes on, onto the dish: water comes in; « Mouillé » : the disc drinks,
  // swells and clears. SEAM OUT (HAND.c23): the camera glides left along the dish into the 1957 mould (c3)
  const G1 = { ...VIEW.gel, d: 42, az: -34, el: 40, side: 0 };
  cut(tC15, null, G1, AT.banc(ITEM.GEL, { kind: KIND.GEL, dry: 1, bath: 0, ...OFF, etape: 0 }));
  st(A("kBoit"), 1.6, { bath: 1 }, "sine.inOut");
  st(A("kMouille"), 2.2, { dry: 0 }, "sine.inOut");
  const tOut = onFrame(at(HAND.c23.at)) - HAND.c23.opt.before;
  path([
    [tC15, G1],
    [A("kSec"), { d: 40.5, az: -37, el: 30 }],
    [A("kMouille"), { d: 40, az: -39, el: 27 }],
    [tOut, HAND.c23.from[0]],
  ], { to: "rest" });
  label("L'eau", "le gel la boit", aDish, 1240, 640, A("kBoit") + 0.1, A("kSec") - 0.1, "system");
  label("Le gel de Wichterle", "sec : dur", aGel, 1240, 330, A("kBoit") + 0.3, A("kMouille") - 0.1);
  label("Mouillé", "souple… et transparent", aGel, 1240, 330, A("kMouille") + 0.1, tOut + 1.0, "system");
  seam(D, "c23", "out"); // gel az −40 → az −30, d 48 (sine.in) into the cut on the 1957 mould (c3)
}
