// c1 · « Ton œil respire l'air » (0 → 29,65) and « On l'ouvre » (31,39 → 68,85) — from the first frame (FIRST, POSE0,
// no cut) to HAND.c12 (69,46). The plan, phrase by phrase: docs/L08-actes.md § c1-ouverture.js; journal
// docs/journal/L08-c1-ouverture.md (every cut and its match).
// Places: OEIL → USINE → OEIL → USINE → BANC. In the first 30 s a new view every 3 to 5 s, the first one before 3 s.
// Every instant is read off the script (D.at); a cut lands ON a frame (onFrame), a few frames before its words. A cut
// inside a place gives what changes; a cut from place to place gives a COMPLETE state ({ ...AT.x, … }, the header too).
// No number is carried by two tweens at once, and no cut sets a number a running tween carries.
import * as THREE from "three";
import { glide } from "@kit/direct.js";
import { fact } from "@kit/long.js";
import { SET, ITEM, KIND, AT, VIEW, HAND, POSE0, CLOSE, SHARP, seam, onFrame, heroAt } from "./world.js";
import { ST, EYE, LENS, PAPER } from "./plan.js";

const P = { fov: 28, shift: 0, side: 0, roll: 0, drift: 0.3 };
const AX = EYE.cornea.apex[0]; //               the cornea's top (x): the eye looks −x
const [SX, DY, SZ] = heroAt(ST.scan.x); //       the hero's slot under the inspection camera (VIEW.hook6 is written there)
const [RX, RY, RZ] = heroAt(ST.reject.x); //    the hero's slot at the reject station (where the air jet chases it)
const LY = LENS.at[1]; //                        the hero lens on the bench (its rim plane)

export default function ({ D, world, co }) {
  const { at, st, now, shot, cut, path, match, punch } = D;
  const A = (ref) => at(ref);
  const F = (ref, dt = 0) => onFrame(at(ref) + dt); // a cut ON a frame
  const OE = world.oeil.A, LA = world.lentille.A, MA = world.machines.A;
  const pin = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const aAir = pin(world.oeil.eye.group, AX - 5, 3.2, 0); //          OEIL: the air in front of the cornea (the oxygen comes in there)
  const aCorneaCut = pin(world.oeil.eye.group, AX + 0.85, 3.0, 0); // OEIL in section: inside the cornea's crescent, above the axis
  const aPaper = pin(world.lentille.bench, PAPER.at[0] - PAPER.w / 2 - 1, PAPER.at[1] + 2.5, 0); // BANC: the paper's cut edge (seen on board b3)
  const aChains = pin(world.oeil.filet.group, -6, 5, 6); //           BANC (FILET): the chains, front top
  const aWater = pin(world.oeil.filet.group, 5, -2, 8); //            …the water between them
  /** A named part: drawn at `from`, gone at `to` (before the next cut). x, y: where the label sits (px, 1920 × 1080). */
  const label = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(D.tl, from).hide(D.tl, to - 0.24);
  /** A place on the line: the hero pallet at `station`, the lights round the hero, the header off. */
  const U = (station, fs, more = {}) => {
    const [hx, hy, hz] = heroAt(station);
    return { ...AT.usine, along: station, ride: 0, rideAt: 0, fx: hx, fy: hy, fz: hz, fs, oxyOn: 0, tempOn: 0, ...more };
  };
  const EYE_ON = { oxyOn: 1, oxy: 100, oxyBad: 0, tempOn: 0 }; // the header on the eye: the open air, 100 %

  /* ═════════ 0 → 6,4 · accroche « Ton œil respire. Ta cornée n'a aucun vaisseau sanguin : elle prend son oxygène
     directement dans l'air. » ═════════ */
  // the first frame: FIRST + POSE0 (no cut) — the eye in profile, the oxygen streaming in from the left, the signal rim
  // behind; the camera is already rushing on frame 1 (glide) and keeps its speed into the cut
  const tBlink = onFrame(1.5); //                              « Ton œil respire. » → the breath: one blink, the cut on the closed lid
  shot(0, tBlink, { ...POSE0, d: 33.2, az: -23, el: -4 }, glide(2.4, 1.1));
  st(1.32, tBlink - 1.32, { blink: 1 }, "sine.in"); //       the lid comes down…
  st(tBlink, 0.24, { blink: 0 }, "sine.out"); //              …and opens on the next view (a match on the action)
  // CUT 1 (1,5, OEIL → OEIL): on the blink — the lid closes in profile, opens three-quarters on the bare cornea
  // (onEye 0: « directement dans l'air »). The rim turns veille: the living eye.
  const CO0 = { ...P, ...CLOSE, tx: AX, ty: 1, tz: 0, d: 31, az: -48, el: 8 };
  cut(tBlink, null, CO0, { onEye: 0, finger: 0, mood: 0 });
  path([
    [tBlink, CO0],
    [A("kVaisseau"), { d: 28, az: -53, el: 9 }], //            « aucun vaisseau » : the loops of the limbus stop at the clear cornea
    [A("kDirect"), { d: 25.5, az: -58, el: 9 }], //            « directement dans l'air » : the pairs dive into the tears
    [F("promesse", -0.14), { tx: AX + 0.5, d: 24, az: -61, el: 8 }], // the orbit goes on into the cut
  ]);
  label("Ta cornée", "aucun vaisseau sanguin", OE.apex, 1240, 300, A("kVaisseau") - 0.05, F("promesse", -0.14));
  label("L'oxygène de l'air", "il entre directement", aAir, 1240, 420, A("kDirect") - 0.1, F("promesse", -0.14), "system");
  now(A("kDirect") - 0.3, EYE_ON); //                         the header: « Oxygène · 100 % » (veille)

  /* ═════════ 6,4 → 10,9 · promesse « Et plus de 150 millions de gens posent un plastique dessus. » ═════════ */
  // CUT 2 (6,4, OEIL → OEIL): an axial cut back — the eye stays at the centre of the frame, the orbit keeps turning the
  // same way (az −36 → −40); your face of glass, your finger coming in from the left edge with the lens on its pad
  const t2 = F("promesse", -0.14);
  const EW0 = { ...P, ...CLOSE, tx: -21, ty: -3, tz: 3, d: 76, az: -62, el: -4, fov: 36 };
  cut(t2, null, EW0, { face: 1, finger: 0.3, onEye: 0 });
  st(t2 + 0.05, 1.85, { finger: 1 }, "sine.inOut"); //       the finger comes up to the eye…
  st(A("kDessus") - 0.6, 1.0, { onEye: 1 }, "power2.inOut"); // « dessus » : …the lens goes from the pad onto the eye
  st(A("kDessus") + 0.55, 1.15, { finger: 0 }, "sine.inOut"); // the finger goes away (gone before the cut)
  path([
    [t2, EW0],
    [A("kDessus"), { tx: -17, ty: -1.5, tz: 1.5, d: 64, az: -64, el: -3 }],
    [F("promesse:feuille", -0.32), { tx: AX - 1, ty: 0, tz: 0, d: 54, az: -66, el: -2 }], // the push-in goes on into the section
  ]);
  fact(D.tl, { id: "c1-millions", k: "Porteurs de lentilles", v: "> 150 MILLIONS", s: "dans le monde", from: A("promesse:cent") - 0.05, to: A("promesse:plastique") - 0.06 });

  /* ═════════ 10,9 → 14,9 · « Au centre, souvent plus fin qu'une feuille de papier. Un plastique que l'air doit
     traverser. » — THE PROMISE OF THE TITLE, said and shown: the oxygen crosses the plastic ═════════ */
  // CUT 3 (10,9, OEIL → OEIL): the push-in goes on, into the section (cut 1) — the lens on the cornea at the same place of
  // the frame (centre): a line barely thicker than the tears; the oxygen piles a little, then crosses
  const t3 = F("promesse:feuille", -0.32);
  const SC0 = { ...VIEW.sectionCornea, d: 22.5, az: 10, el: 3 };
  cut(t3, null, SC0, { cut: 1, face: 0, finger: 0, onEye: 1, through: 0.45 });
  st(A("kTraverser") - 0.35, 0.9, { through: 1 }, "power2.inOut"); // « traverser » : the pairs go through the lens
  path([
    [t3, SC0],
    [A("kTraverser"), { d: 19.5, az: 7, el: 2 }],
    [F("paradoxe:fabriquer", -0.14), { d: 16.5, az: 4, el: 2 }], // the push-in goes on into the factory
  ]);
  label("Ta lentille", "plus fine qu'une feuille", LA.lensApex, 1240, 290, t3 + 0.3, F("paradoxe:fabriquer", -0.14));
  label("Ta cornée", "", aCorneaCut, 1240, 380, t3 + 0.5, F("paradoxe:fabriquer", -0.14));
  label("L'oxygène", "traverse le plastique", aAir, 260, 700, A("kTraverser") + 0.05, F("paradoxe:fabriquer", -0.14), "system");

  /* ═════════ 14,9 → 18,55 · « Et pourtant, pour le fabriquer… il faudra chasser l'air, jusqu'à la dernière bulle. » ═════════ */
  // CUT 4 (14,9, OEIL → USINE, mix 0.2): the lens in section at the centre of the frame → the lens being born in section
  // between its two plastic shells, at the centre; the push-in goes on. A bubble (signal) caught in the liquid; the
  // shells close, the surplus rings out; « dernière bulle » : it goes; the light comes on and the lens sets (veille).
  const t4 = F("paradoxe:fabriquer", -0.14);
  const HK0 = { ...VIEW.hook4, d: 17.5, az: 8, el: 5 };
  cut(t4, SET.USINE, HK0, U(ST.uv.x, 120, { fc: 1, bc: 1, dose: 1, close: 0.6, bubble: 1, cure: 0, uv: 0, n2: 0, cut: 1, mood: 0 }), { fade: 0.2 });
  st(t4 + 0.05, 1.3, { close: 1 }, "power2.out"); //          the dome comes down: the liquid spreads to the edge
  st(A("kDerniere") - 0.1, 0.45, { bubble: 0 }, "power2.in"); // « dernière bulle » : the bubble is chased out
  st(A("paradoxe:bulle") - 0.02, 0.4, { uv: 1 }, "power2.out"); // born without air: the light…
  st(A("paradoxe:bulle"), 0.42, { cure: 0.75 }, "power2.out"); //  …and the gel sets from the centre (over before the cut)
  path([
    [t4, HK0],
    [A("miniature"), { d: 15.2, az: 6, el: 5 }], //             the thumbnail's picture
    [A("kDerniere"), { d: 14.2, az: 4, el: 5.5 }],
    [F("curiosite", -0.07), { d: 13.3, az: 2, el: 6 }],
  ]);
  label("Une bulle d'air", "il faut la chasser", LA.bubble, 1240, 330, t4 + 0.35, A("kDerniere") + 0.2, "danger");
  punch(A("paradoxe:bulle"), 0.05, { up: 0.06, hold: 0.1, down: 0.3 }); // punch « bulle » — over before the cut

  /* ═════════ 18,55 → 23,9 · curiosite « Et chez toi, il y a un liquide qu'il ne doit jamais toucher. Lequel… tu le
     sauras à la fin. » ═════════ */
  // CUT 5 (18,6, USINE → OEIL, mix 0.2): the lens at the centre of the frame → your eye (the lens on it) at the centre:
  // your face of glass under falling water (which water: not said — the drops read at this scale only: at d < 100 the
  // shutter's sixteen instants thin them out). At « Lequel » an axial cut in, the drops coming down on the eye.
  const t5 = F("curiosite", -0.07);
  D.quiet(t5, t5 + 0.3); //                                   the keyword « bulle » ends before the cut
  const RA0 = { ...P, ...SHARP, tx: AX + 2, ty: 4, tz: -4, d: 230, az: -38, el: 10 };
  cut(t5, SET.OEIL, RA0, { ...AT.oeil, ...EYE_ON, onEye: 1, o2: 1, through: 1, tears: 1, face: 1, rain: 1, mood: 0 }, { fade: 0.2 });
  path([
    [t5, RA0],
    [A("kLiquide"), { d: 205, az: -36, el: 10 }],
    [F("kLequel", -0.2), { d: 182, az: -34, el: 11 }],
  ]);
  label("Ton œil", "la lentille dessus", OE.apex, 1240, 330, t5 + 0.4, F("kLequel", -0.2));
  // CUT 6 (21,6, OEIL → OEIL): the same axis, closer — « Lequel… » : the drops come down on the lens
  const t6 = F("kLequel", -0.2);
  const RA1 = { ...RA0, ...CLOSE, tx: AX + 1, ty: 2, tz: -1, d: 92, az: -33, el: 12 };
  cut(t6, null, RA1, {});
  path([
    [t6, RA1],
    [F("defi", -0.14), { d: 76, az: -30, el: 12 }],
  ]);

  /* ═════════ 23,9 → 29,6 · defi « Mais avant de quitter l'usine, chaque lentille passera sous un œil qui ne pardonne
     rien. Au moindre défaut… elle est jetée. » ═════════ */
  // CUT 7 (23,9, OEIL → USINE, mix 0.2): the push-in goes on — the inspection station, the file of pallets, the eight
  // cameras coming down on their cuvettes (the raking light on)
  const t7 = F("defi", -0.14);
  const SR0 = { ...VIEW.scanRig, d: 1250, az: -40, el: 11 };
  cut(t7, SET.USINE, SR0, U(ST.scan.x, 1400, { ride: 1, rideAt: ST.scan.x, fc: 0, scan: 0, dark: 0, mood: 0 }), { fade: 0.2 });
  st(t7 + 0.1, 1.4, { scan: 1 }, "power2.inOut"); //          « passera sous un œil » : the cameras come down
  path([
    [t7, SR0],
    [A("kQuitter") + 1.2, { d: 1080, az: -36, el: 14 }],
    [F("kPardonne", -0.12), { tx: SX - 60, ty: 1040, tz: SZ, d: 900, az: -30, el: 20 }], // pushing in and tilting down toward the hero
  ]);
  label("La caméra de contrôle", "", MA.camLens, 1240, 300, t7 + 0.9, F("kPardonne", -0.12));
  // CUT 8 (27,0, USINE → USINE): the tilt down goes on, onto the hero's cuvette seen by that camera: the dark field, the
  // lens a ring of light. The pallet stands at the reject station (along: ST.reject.x, the camera rides it from
  // VIEW.hook6, written at the scan station), where the air jet will chase it.
  const t8 = F("kPardonne", -0.12);
  const H6 = { ...VIEW.hook6, d: 40, az: -22, el: 52 };
  cut(t8, null, H6, { along: ST.reject.x, ride: 1, rideAt: ST.scan.x, scan: 1, dark: 1, defect: 0, fs: 160, fx: RX, fy: RY, fz: RZ });
  // the bin of the rejects (machines.js: floor at y 560, beside the line at z ST.reject.z), seen from 4 m above its rim;
  // the lens lands at its centre, among the five already rejected (signal edges). The camera RIDES (ride 1, rideAt
  // ST.scan.x, along ST.reject.x: +700 in x): a pose is written as if the bin stood 700 cm upstream (RX − RIDE_DX).
  // A whip from the cuvette to the bin (10 m) measured 172 °/s (npm run camera): it is a CUT, matched on the flight —
  // the lens leaves the top of the frame, the cut, it falls into the bin (lands ≈ 30,6).
  const RIDE_DX = ST.reject.x - ST.scan.x;
  const BIN = { ...P, ...SHARP, tx: RX - RIDE_DX + 30, ty: 575, tz: ST.reject.z - 20, d: 400, az: -20, el: 75 };
  const tBin = onFrame(A("kJetee") + 0.45);
  path([
    [t8, H6],
    [A("kDefaut"), { d: 36, az: -18, el: 56 }],
    [tBin, { d: 33, az: -15, el: 58 }],
  ]);
  // CUT 9 (29,9, USINE → USINE): the bin, the lens falling into it; a slow push-in, then nothing moves through « Alors… »
  // (31,4 → 31,9) — the card « On l'ouvre » comes in over it at 30,49
  cut(tBin, null, { ...BIN, d: 440 }, { fx: RX + 30, fy: 700, fz: 700, fs: 900 });
  path([
    [tBin, { ...BIN, d: 440 }],
    [A("ouvre") - 0.2, BIN],
  ], { to: "rest" });
  now(A("kDefaut") - 0.08, { defect: 1 }); //                « défaut » : the bubble shines (signal)
  label("Un défaut", "une bulle", LA.defect, 1240, 330, A("kDefaut") + 0.05, A("kJetee") + 0.05, "danger");
  st(A("kJetee") - 0.05, 1.75, { reject: 1 }, "sine.inOut"); // « jetée » : the air jet — it flies over to the bin (lands ≈ 30,6)

  /* ═════════ 31,39 → 32,61 · ouvre « Alors… on l'ouvre. » ═════════ */
  // CUT 10 (32,03 = tobench, USINE → BANC, mix 0.15, on a still frame and on « on »): the rejected lens at the centre of
  // the bin → the lens at the centre of the bench; it opens on « l'ouvre » (the three clicks are in sfx)
  const t9 = F("tobench");
  const LN0 = { ...VIEW.lens };
  cut(t9, SET.BANC, LN0, AT.banc(ITEM.LENS, { kind: KIND.SOFT, explode: 0, named: 0, cut: 0, dry: 0, crack: 0, oxyOn: 0, tempOn: 0, mood: 0 }), { fade: 0.15 });
  st(A("explode"), 0.7, { explode: 1 }, "power3.out");

  /* ═════════ 33,33 → 44,93 · eclate « Ta lentille, d'abord. Environ 14 millimètres de large. Une face avant, bombée…
     Une face arrière, creusée… Et tout autour, un bord très fin. » — one move, four views ═════════ */
  path([
    [t9, LN0],
    [A("eclate") + 0.3, { ty: LY + 2, d: 42, az: -30, el: 16 }], //           the exploded view, ≈ 62 % of the width
    [A("kQuatorze"), { d: 41, az: -25, el: 14 }],
    [A("kBombee"), { ty: LY + 7.5, d: 37, az: -20, el: 26 }], //                 from above: the front face, domed
    [A("kCreusee"), { ty: LY - 3, d: 36, az: -14, el: -14 }], //               from below: the back face, hollow
    [A("kBord"), { ...VIEW.lensEdge }], //                                     close on the edge (CLOSE)
    [F("epaisseur", -0.16), { d: 27.5, az: -64 }],
  ]);
  fact(D.tl, { id: "c1-diametre", k: "De large", v: "≈ 14 MM", from: A("eclate:quatorze") - 0.05, to: A("kBombee") - 0.15 });
  now(A("kBombee") - 0.1, { named: 1 });
  now(A("kCreusee") - 0.1, { named: 2 });
  now(A("kBord") - 0.1, { named: 3 });
  label("Face avant", "bombée : elle corrige ta vue", LA.frontFace, 1240, 300, A("kBombee") + 0.05, A("kCreusee") - 0.15);
  label("Face arrière", "creusée : elle épouse ton œil", LA.backFace, 1240, 640, A("kCreusee") + 0.05, A("kBord") - 0.15);
  label("Le bord", "très fin", LA.lensEdge, 1240, 330, A("kBord") + 0.05, F("epaisseur", -0.16));

  /* ═════════ 44,9 → 50,55 · epaisseur « Au centre, souvent moins d'un dixième de millimètre. Et ce n'est même pas un
     plastique plein. » ═════════ */
  // CUT 11 (44,9, BANC → BANC): the thin edge → the thin centre, in section, the paper's cut edge beside it
  const t10 = F("epaisseur", -0.16);
  const TH0 = { ...VIEW.thickness, d: 21, az: 4 };
  const THa = { ...VIEW.thickness, d: 18, az: 1 };
  cut(t10, null, TH0, { explode: 0, named: 4, cut: 1 });
  path([
    [t10, TH0],
    [A("kDixieme"), { d: 19.5, az: 2.5 }],
    [A("kPlein") - 0.65, THa],
  ], { to: "rest" });
  fact(D.tl, { id: "c1-dixieme", k: "Au centre", v: "< 0,1 MM", from: A("epaisseur:moins") - 0.05, to: A("kPlein") - 0.3 });
  label("Ta lentille, au centre", "", LA.lensApex, 1240, 330, t10 + 0.3, A("kPlein") - 0.4, "system");
  label("Une feuille de papier", "", aPaper, 1240, 640, t10 + 0.5, A("kPlein") - 0.4);

  /* ═════════ 50,55 → 57,7 · coeur « Regarde de plus près. C'est un filet de molécules, maille après maille. Et entre les
     mailles… de l'eau. Entre un tiers et deux tiers de son poids. » ═════════ */
  // CUT 12 (50,55, BANC → BANC, a match on the movement): « pas un plastique plein » — the dive into the centre's
  // section goes on, into the net of molecules (dry at first); then the water lights up between the meshes
  const t11 = onFrame(A("coeur") + 0.9);
  const FIa = { ...VIEW.filet, d: 130, az: -32, el: 13 };
  const FIb = { ...VIEW.filet, d: 76, az: -30, el: 12 };
  const fi1 = match(t11, [THa, { ...THa, tx: 0.8, ty: LY + 3.68, d: 8 }], [FIa, FIb], // the dive aims INTO the centre's section
    { set: SET.BANC, state: AT.banc(ITEM.FILET, { chain: 2, soak: 0, oxyOn: 0, tempOn: 0 }), before: t11 - (A("kPlein") - 0.65), after: 1.2 });
  punch(A("kFilet"), 0.05); //                               punch « filet »
  st(A("kMailles") + 0.1, 1.6, { soak: 1 }, "sine.inOut"); // « entre les mailles… de l'eau » : the net drinks and swells
  path([
    [t11 + 1.2, fi1],
    [A("kMailles"), { tx: 2, d: 66, az: -22, el: 10 }], //     along the chains
    [A("kTiers"), { tx: 2.5, d: 64, az: -15, el: 9 }],
    [F("gel", -0.18) - 0.7, { tx: 2, d: 68, az: -11, el: 9 }],
    [F("gel", -0.18), { tx: 1, d: 76, az: -9, el: 10 }], //     the block pulls back…
  ]);
  label("Des chaînes de molécules", "liées en filet", aChains, 1240, 300, A("kFilet") + 0.3, A("kMailles") - 0.05);
  label("De l'eau", "entre les mailles", aWater, 1240, 560, A("kMailles") + 0.5, F("gel", -0.18));
  fact(D.tl, { id: "c1-eau", k: "Eau dans le gel", v: "⅓ À ⅔", s: "de son poids", from: A("coeur:tiers") - 0.35, to: F("gel", -0.18) - 0.1 });

  /* ═════════ 57,7 → 63,35 · gel « Ta lentille est un gel. Mouillée, elle est souple. Sèche, elle devient dure… et
     cassante. » ═════════ */
  // CUT 13 (57,7, BANC → BANC): …and becomes the lens, at the same place of the frame, still pulling back
  const t12 = F("gel", -0.18);
  const LG0 = { ...VIEW.lens, d: 33, az: -36, el: 24 };
  cut(t12, null, LG0, AT.banc(ITEM.LENS, { kind: KIND.SOFT, explode: 0, named: 0, cut: 0, dry: 0, crack: 0, oxyOn: 0, tempOn: 0, mood: 0 }));
  st(A("kSeche"), 1.0, { dry: 1 }, "power2.inOut"); //       « sèche » : hard, cloudy, smaller
  st(A("kCassante"), 0.4, { crack: 1 }, "power2.out"); //    « cassante » : a crack runs across it
  path([
    [t12, LG0],
    [A("kMouillee"), { d: 37, az: -31, el: 21 }],
    [A("kSeche"), { d: 34, az: -27, el: 19 }],
    [A("kCassante"), { ...CLOSE, d: 29, az: -23, el: 17 }],
    [F("avant", -0.13), { d: 27.5, az: -21, el: 16 }],
  ]);
  label("Mouillée", "souple", LA.lensEdge, 1240, 330, A("kMouillee") + 0.05, A("kSeche") - 0.1, "system");
  label("Sèche", "dure… et cassante", LA.lensEdge, 1240, 330, A("kSeche") + 0.1, F("avant", -0.13), "danger");

  /* ═════════ 63,35 → 69,46 · avant « Et ce gel, tu le poses sur un organe qui respire. Alors comment l'oxygène
     passe-t-il… à travers ? » ═════════ */
  // CUT 14 (63,35, BANC → BANC): the lens at the same place, whole and wet again; the camera goes under it — the
  // hollow that lies on your eye — and holds it; then the seam pushes into the hollow (HAND.c12, a match on the curve)
  const t13 = F("avant", -0.13);
  const AV0 = { ...VIEW.lens, d: 46, az: -44, el: 26 };
  const BACK = { ...VIEW.lensBack, d: 56 };
  cut(t13, null, AV0, { dry: 0, crack: 0 });
  path([
    [t13, AV0],
    [A("kOrgane"), { ty: LY + 1, d: 40, az: -34, el: 2 }],
    [A("kOrgane") + 1.7, { d: 45, az: -25, el: -12 }],
    [A(HAND.c12.at) - 1.4, BACK],
  ], { to: "rest" });
  label("Face arrière", "contre ton œil", LA.backFace, 1240, 640, A("kOrgane") + 0.1, A(HAND.c12.at) - 1.0);
  seam(D, "c12", "out"); // lensBack d 56 → 46 (sine.in) into the cut on the cornea's dome (c2)
}

