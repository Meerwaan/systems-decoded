// c4 — « Étape 2 : une goutte, sous vide » · « Étape 3 : la lumière, à l'abri de l'air » — HAND.c34 (273,61) → HAND.c45
// (368,98). THE CENTREPIECE of the film: the drop that becomes a lens between the two shells. The plan, phrase by phrase:
// docs/L08-actes.md § c4-goutte.js (+ docs/L08-actes-maj.md); journal docs/journal/L08-c4-goutte.md.
// Every instant is read off the script (D.at); a cut lands ON a frame (F / onFrame), a few frames before its words. Inside
// a place a cut gives what changes; from place to place a COMPLETE state ({ ...AT.x, … }) — so every tween ends BEFORE the
// next place-to-place cut (AT.* carries REST: it would set back a number a running tween still carries).
// The camera never stops: one D.path between two cuts. A cut matched on the movement: the path that leaves ends on the
// move a → b (its last 0.6 s, `to: "go"`), the next opens on c and goes on to carry(a, b, c) (the same turn, the same
// ratio of distance per second). The grammar of scale: we DIVE into the liquid to reach the molecules (a push carried
// through a mix), we come back OUT of them with a pull-back.
import * as THREE from "three";
import { SET, ITEM, KIND, AT, VIEW, HAND, CLOSE, SHARP, heroAt, seam, onFrame, cardAt } from "./world.js";
import { ST, FILET, QUARTZ } from "./plan.js";
import { carry } from "@kit/direct.js";
import { fact } from "@kit/long.js";
import { rng } from "@kit/rng.js";

const [DX, DY, DZ] = heroAt(ST.dose.x); // the hero mould's base at the nozzle (y 930)
const [VX, , VZ] = heroAt(ST.vac.x); //    …under the vacuum bell
const [UX, , UZ] = heroAt(ST.uv.x); //     …in the UV tunnel
const [QX, QY, QZ] = [QUARTZ.x, QUARTZ.y, QUARTZ.z]; // the quartz-and-glass pair (« une autre méthode »)
const LB = (x, y, z, s) => ({ fx: x, fy: y, fz: z, fs: s }); // where the lights stand around (the shadows' box)
const EYE_AIM = 1.2; // the eye's shot aims this far inside the lens's apex (+x): the arc's bottom sits a little below centre
const SOAK0 = 0.72; // oeil.js · the net at soak 0 is drawn at 72 %

/** The trigger of the net nearest the camera (az ≈ −30), replayed from oeil.js · buildFilet: rng(23), per chain x y z,
 *  dx dy dz, then three draws per bead (12 chains of 20). World position at soak 0. */
function triggerNearCamera() {
  const r = rng(23);
  const [BX, BY, BZ] = FILET.box;
  const HX = BX / 2, HY = BY / 2, HZ = BZ / 2;
  let best = [0, 0, 0];
  let score = -1e9;
  for (let c = 0; c < 12; c++) {
    const x = (r() * 2 - 1) * (HX - 3), y = (r() * 2 - 1) * (HY - 3), z = (r() * 2 - 1) * (HZ - 3);
    let dx = r() * 2 - 1, dy = (r() * 2 - 1) * 0.6, dz = r() * 2 - 1;
    const l = Math.hypot(dx, dy, dz);
    dx /= l; dy /= l; dz /= l;
    const s = [x - dx * 1.3, y - dy * 1.3, z - dz * 1.3];
    for (let j = 0; j < 20; j++) { r(); r(); r(); }
    const k = -0.45 * s[0] + 0.9 * s[2] + 0.15 * s[1];
    if (k > score) { score = k; best = s; }
  }
  return new THREE.Vector3(FILET.at[0] + best[0] * SOAK0, FILET.at[1] + best[1] * SOAK0, FILET.at[2] + best[2] * SOAK0);
}

export default function ({ D, world, co }) {
  const { at, st, now, shot, cut, path, punch, tl } = D;
  const F = (ref, dt = 0) => onFrame(at(ref) + dt);
  const L = world.lentille.A; //  dropTip (the liquid's top), ring (the surplus), edgeMask
  const M = world.machines.A; //  bellRim, uvLamp, quartzMask
  const O = world.oeil.A; //      seat (the lens on the eye), netHole (where the oxygen stopped the net)
  /** A label of the frame (« tout montrer, tout nommer »): one at a time, gone before the next cut. */
  const lab = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);
  const TRIG = triggerNearCamera();
  const nh = O.netHole ? O.netHole.position : new THREE.Vector3();
  const HOLE = new THREE.Vector3(FILET.at[0] + nh.x * SOAK0, FILET.at[1] + nh.y * SOAK0, FILET.at[2] + nh.z * SOAK0);
  const BANC = (more) => AT.banc(ITEM.FILET, { chain: 0, soak: 0, trig: 0, block: 0, oxyOn: 0, tempOn: 0, ...more });
  const USINE = { ...AT.usine, ride: 0, rideAt: 0, mood: 0, oxyOn: 0, oxyBad: 0, tempOn: 0, fc: 1, bc: 1, dose: 1, close: 1 };

  /* ═════════ 273,6 → 275,6 · under the card « Étape 2 : une goutte, sous vide » — the pallet rolls in under the nozzle ═════════ */
  const T0 = onFrame(at(HAND.c34.at));
  const p0 = seam(D, "c34", "in", {
    set: SET.USINE,
    state: { ...USINE, etape: 2, along: ST.dose.x - 450, bc: 0, close: 0, dose: 0, nozzle: 0, cut: 0, ...LB(DX, DY + 30, DZ, 2400) },
  });
  st(T0, 1.8, { along: ST.dose.x }, "power2.out"); //                     the pallet slows to a stop under the needles
  st(T0 + 1.3, 1.0, { nozzle: 1 }, "power2.inOut"); //                    the eight needles come down (274,9 → 275,9)

  /* ═════════ 275,6 → 282,25 · « Deuxième étape. Une buse dépose une goutte dans la demi-coque creuse. 60 microlitres… » ═════════ */
  // the cut-in on the axis: the wide push of the seam goes on into the nozzle and its mould (the card's tail: SHARP)
  const tA = T0 + HAND.c34.opt.after;
  const T1 = F("kBuse", -0.35); //                                        275,45 (chef 26/11: before the parasite frame at 275,50 of the wide push)
  const b1 = { ...p0, d: p0.d * 0.84 };
  shot(tA, T1 - tA, b1, "sine.in");
  // retouche 26/11: the CUP is the subject (it was 15 % of the width on a big bright pallet). Low, at the bottom under
  // the card's tail (≈ 25 %), then the push settles on its hollow (≈ 40 %). The needle's tip is 68 cm above the cup: it
  // cannot share a frame with a cup this big — the drop is seen letting go in the next plan.
  const DOSE = { ...VIEW.dose, ...SHARP, ty: DY + 20, d: 92, el: 6 };
  cut(T1, null, DOSE, LB(DX, DY + 30, DZ, 300));
  const T2 = onFrame(at("kGoutte") + 0.3); //                             277,1: the drop lets go
  const H5 = { ...VIEW.hook5, ...CLOSE }; //                              low, the cup at the bottom, the drop high
  path([
    [T1, DOSE],
    [T1 + 0.6, { ...carry(p0, b1, DOSE, 0.6) }],
    [T2, { ...DOSE, ty: DY + 11, d: 58, az: -30, el: 6 }], // the cup ≈ 40 %, centred: its hollow waits for the drop
  ]);
  st(T1 + 0.4, 0.9, { dose: 0.14 }, "sine.inOut"); //                      the drop swells at the tip
  const tLand = at("kMicrolitres") - 0.75; //                             278,26: it lands (the sound « goutte-dose »)
  st(T2 - 0.1, tLand - (T2 - 0.1), { dose: 0.72 }, "none"); //            lets go (277,17), falls, lands
  st(tLand, 1.2, { dose: 1 }, "power1.out"); //                           it settles, a lens of liquid
  st(tLand + 0.45, 1.0, { nozzle: 0 }, "power2.inOut"); //                the needles go back up
  // the same drop at the same place of the picture (upper third), then the camera cranes down with it, rises over the
  // rim and DIVES into the liquid
  const T3 = F("recette", -0.17); //                                      282,25
  const H5a = { ...H5, ty: DY + 56, el: -1 };
  cut(T2, null, H5a, LB(DX, DY + 20, DZ, 160));
  const k3a = { ...H5, ty: DY + 7, d: 17, el: 40, az: -26, fov: 34 };
  const k3b = { ...k3a, d: 13 };
  path([
    [T2, H5a],
    [tLand, { ty: DY + 22, d: 46, el: -4 }],
    [tLand + 1.15, { ty: DY + 13, d: 40, el: 8, az: -28 }],
    [280.75, { ty: DY + 7, d: 30, el: 40, az: -26, fov: 34 }],
    [T3 - 0.6, k3a],
    [T3, k3b],
  ]);
  lab("La goutte", "dans la demi-coque creuse", L.dropTip, 1300, 330, T2 + 0.2, at("kMicrolitres") - 0.1);
  fact(tl, { id: "c4-60ul", k: "La goutte", v: "60 microlitres", s: "un liquide clair", side: "left", from: at("kMicrolitres") - 0.05, to: T3 - 0.15 });

  /* ═════════ 282,25 → 288,1 · « Dedans, de petites molécules… Et un déclencheur, qui attend la lumière. » ═════════ */
  // the dive goes on at the scale of the molecules (a mix: the liquid melts into the block of the net)
  const FIL = { ...VIEW.filet, d: 96 };
  cut(T3, SET.BANC, FIL, BANC({ mood: 0, etape: 2 }), { fade: 0.2 });
  const T4 = F("exces", -0.18); //                                        288,1
  const k4a = { ...VIEW.filet, d: 56, az: -42, el: 10 };
  const k4b = { ...k4a, d: 64, az: -43 };
  path([
    [T3, FIL],
    [T3 + 0.6, carry(k3a, k3b, FIL, 1)],
    [at("kAccrocher"), { d: 64, az: -36, el: 12 }], //                    they brush past each other
    [at("kDeclencheur") - 0.1, { d: 54, az: -40, el: 10 }],
    [T4 - 0.6, k4a],
    [T4, k4b], //                                                         and back OUT of them
  ]);
  lab("Petites molécules", "elles ne demandent qu'à s'accrocher", new THREE.Vector3(FILET.at[0] - 3, FILET.at[1] + 4, FILET.at[2] + 4), 1320, 254, T3 + 0.7, at("kDeclencheur") - 0.5);
  lab("Le déclencheur", "il attend la lumière", TRIG, 1540, 760, at("kDeclencheur") - 0.25, T4 - 0.1, "system");

  /* ═════════ 288,1 → 294,6 · « On en met trop, exprès. Quand les coques se refermeront, le surplus débordera… en anneau. » ═════════ */
  // out of the molecules: the mould in section, the drop bulging in its cup, the back shell comes down from above
  const MC = { ...VIEW.mouldCut }; //                                     cut 1: the liquid between the shells, in section
  const MCc = { ...MC, d: 21 };
  cut(T4, SET.USINE, MCc, { ...USINE, etape: 2, along: ST.vac.x, close: 0, cut: 1, bubble: 0, cure: 0, bell: 0, vac: 0, nozzle: 0, uv: 0, n2: 0, ...LB(VX, DY, VZ, 400) }, { fade: 0.2 });
  const T5 = onFrame(at("kDanger") + 0.55); //                            294,6
  const k5a = { ...MC, d: 29.5, az: -8, el: 4 };
  const k5b = { ...k5a, d: 28, az: -9 };
  path([
    [T4, MCc],
    [T4 + 0.6, carry(k4a, k4b, MCc, 1)],
    [at("kSurplus") - 0.45, { d: 30, ty: DY + 10 }], //                   room above for the shell coming down
    [at("kAnneau") - 0.3, { d: 31, az: -5, ty: DY + 8 }],
    [T5 - 0.6, k5a],
    [T5, k5b],
  ]);
  st(at("kSurplus") - 0.25, 1.7, { close: 1 }, "power2.inOut"); //       291,1 → 292,8: BC down, the liquid spreads, the ring
  lab("Le liquide", "en trop, exprès", L.dropTip, 1180, 300, T4 + 0.5, at("kSurplus") - 0.5);
  lab("Le surplus", "en anneau", L.ring, 1240, 760, at("kAnneau") - 0.35, T5 - 0.1);

  /* ═════════ 294,6 → 300,15 · « Car le vrai danger, ici, c'est l'air. Une seule bulle… et la lentille naît trouée. » ═════════ */
  // the cut-in on the gap between the shells (the same place of the picture); the rim light turns signal
  const BB = { ...MC, tx: VX + 1.6, ty: DY + 5.2, d: 16, az: -12, el: 6 };
  cut(T5, null, BB, { mood: 1 });
  const T6 = F("kDescend", -0.22); //                                     300,15
  const k6a = { ...BB, d: 12.6, az: -17.5 };
  const k6b = { ...BB, d: 12.3, az: -18 };
  path([
    [T5, BB],
    [T5 + 0.6, carry(k5a, k5b, BB, 1)],
    [at("kBulleSeule") - 0.1, { d: 14.5, az: -14 }],
    [at("kTrouee") - 0.1, { d: 13, az: -17 }],
    [T6 - 0.6, k6a],
    [T6, k6b],
  ]);
  st(at("kBulleSeule") - 0.18, 0.4, { bubble: 1 }, "power2.out"); //    296,35: the bubble (signal)
  punch(at("kBulleSeule"), 0.06); //                                     « bulle » — the chapter's one punch
  st(at("kTrouee") - 0.35, 0.75, { cure: 1 }, "sine.inOut"); //          the front reaches the bubble on « trouée »: the hole

  /* ═════════ 300,15 → 303,4 · « Alors la deuxième coque descend sous vide. Il reste moins d'un centième de l'air ambiant. » ═════════ */
  const VAC = { ...VIEW.vac, ty: DY + 34, d: 280 };
  cut(T6, null, VAC, { bubble: 0, cure: 0, close: 0, bell: 0, vac: 0, mood: 0, ...LB(VX, DY + 60, VZ, 900) });
  const T7 = F("kEtale2", -0.6); //                                       303,4
  const k7a = { ...VAC, d: 236, az: -25 };
  const k7b = { ...VAC, d: 222, az: -24 };
  path([
    [T6, VAC],
    [T6 + 0.6, carry(k6a, k6b, VAC, 1)],
    [at("kCentieme") - 0.3, { d: 255, az: -27 }],
    [T7 - 0.6, k7a],
    [T7, k7b],
  ]);
  st(T6 + 0.05, 0.85, { bell: 1 }, "power2.inOut"); //                   the eight bells come down and seal
  st(T6 + 1.0, 1.4, { vac: 1 }, "sine.inOut"); //                         the air pumped out
  st(at("kReste") - 0.1, 1.8, { close: 0.4 }, "sine.inOut"); //          BC comes down inside the bell, to the drop
  now(at("kCentieme") - 0.12, { oxyOn: 1, oxy: 0.9, oxyBad: 0 }); //     « < 1 % »
  lab("La cloche à vide", "l'air est pompé", M.bellRim, 1180, 300, T6 + 0.75, T7 - 0.1);

  /* ═════════ 303,4 → 311,55 · « Le liquide s'étale entre les deux… sans une bulle. » · « …ce n'est encore qu'un liquide… le figer. » ═════════ */
  const MC2 = { ...MC, d: 36 };
  cut(T7, null, MC2, LB(VX, DY, VZ, 400)); //                             the push goes on into the section
  const T8 = F("kEnnemi", -0.18); //                                      311,55
  const k8a = { ...MC, d: 14.5, az: -12, el: 5 };
  const k8b = { ...k8a, d: 11 };
  path([
    [T7, MC2],
    [T7 + 0.6, carry(k7a, k7b, MC2, 1)],
    [at("kSansBulle") + 0.2, { d: 27, az: -2 }],
    [308.2, { d: 25, az: -9, el: 5 }],
    [at("kFiger") - 0.05, { d: 23.5, az: -11 }],
    [T8 - 0.6, k8a], //                                                   « il faut le figer »: into the liquid again
    [T8, k8b],
  ]);
  st(T7 + 0.1, 2.35, { close: 1 }, "sine.inOut"); //                      it spreads, rings out, seats on the click (305,86)
  lab("Le liquide", "s'étale, sans une bulle", L.dropTip, 1180, 300, at("kEtale2") + 0.1, at("kSansBulle") + 0.4);
  lab("Encore liquide", "il faut le figer", L.dropTip, 1180, 300, at("fige") + 0.3, at("kFiger") - 0.4);

  /* ═════════ 311,55 → 313,87 · « Et là, un deuxième ennemi attend… l'oxygène. » ═════════ */
  const FC0 = { ...VIEW.filetClose, d: 58 };
  cut(T8, SET.BANC, FC0, BANC({ block: 0.3, mood: 1, etape: 2 }), { fade: 0.2 });
  const T9 = onFrame(cardAt(D, "uv")); //                                 313,87 — the card « Étape 3 »
  path([
    [T8, FC0],
    [T8 + 0.6, carry(k8a, k8b, FC0, 1)],
    [T9, { d: 46, az: -26 }],
  ]);
  st(T8 + 0.8, 0.8, { block: 0.65 }, "power2.out"); //                   the oxygen pairs (signal) waiting between the beads

  /* ═════════ 313,87 → 318,9 · card « Étape 3 : la lumière, à l'abri de l'air » · « …un tunnel de lumière ultraviolette. » ═════════ */
  const UVW = { ...VIEW.uvWide, tx: ST.uv.x - 700, d: 3600 }; //          SHARP: the tunnel ≈ 80 % of the width
  cut(T9, SET.USINE, UVW, { ...USINE, etape: 3, along: ST.uv.x - 2100, cut: 0, cure: 0, uv: 0, n2: 1, bell: 0, vac: 0, nozzle: 0, ...LB(ST.uv.x, 900, 0, 6000) }, { fade: 0.25, kind: "dip" });
  const T10 = F("kDeclenche", -0.19); //                                  318,9
  const k10a = { ...VIEW.uvWide, tx: ST.uv.x - 170, d: 3000 };
  const k10b = { ...k10a, tx: ST.uv.x - 100, d: 2850 };
  path([
    [T9, UVW],
    [at("kTunnel") - 0.5, { tx: ST.uv.x - 420, d: 3350 }],
    [T10 - 0.6, k10a],
    [T10, k10b],
  ]);
  st(T9, T10 - 0.1 - T9, { along: ST.uv.x }, "power1.inOut"); //        the pallets ride into the tunnel (≈ 4 m/s)
  st(at("kUltra") - 0.15, 0.5, { uv: 1 }, "power2.out"); //              « ultraviolette »: the tubes light (veille)
  lab("Le tunnel ultraviolet", "", M.uvLamp, 1180, 300, at("kTunnel") - 0.3, T10 - 0.1, "system");

  /* ═════════ 318,9 → 328,3 · « Le déclencheur capte la lumière… et réveille les molécules. » · « …Le filet se tisse. » ═════════ */
  const FC1 = { ...VIEW.filetClose, d: 52 };
  cut(T10, SET.BANC, FC1, BANC({ mood: 0, etape: 3 }), { fade: 0.2 });
  const T11 = F("kSolide", -0.5); //                                      328,3
  const k11a = { ...VIEW.filet, d: 70, az: -42 };
  const k11b = { ...k11a, d: 64, az: -43 };
  path([
    [T10, FC1],
    [T10 + 0.6, carry(k10a, k10b, FC1, 1)],
    [at("kReveille"), { d: 44, az: -27 }],
    [at("kChaines") - 0.6, { ...VIEW.filet, d: 62, az: -34, el: 10, ty: FILET.at[1] + 0.5 }], // wider: the chains across the block
    [at("kLient") + 0.8, { d: 72, az: -40, el: 12 }],
    [T11 - 0.6, k11a],
    [T11, k11b], //                                                       the push goes on into the mould
  ]);
  st(T10 + 0.1, 1.6, { trig: 1 }, "none"); //                             the triggers spark one by one (veille)
  st(at("kReveille") - 0.1, 1.0, { chain: 0.3 }, "power2.inOut"); //    « réveille »: the first links
  st(at("kChaines") - 0.25, 1.3, { chain: 1 }, "power2.inOut"); //      long chains
  st(at("kLient") - 0.1, 1.5, { chain: 2 }, "power2.inOut"); //         bound into a net
  punch(at("kTisse"), 0.06); //                                          « filet » — the chapter's one punch
  lab("Les déclencheurs", "ils captent la lumière", TRIG, 1540, 760, T10 + 0.35, at("kReveille") + 0.3, "system");
  lab("Les chaînes", "", HOLE, 1540, 330, at("kChaines") + 0.1, at("kTisse") - 0.7);

  /* ═════════ 328,3 → 330,15 · « Le liquide devient solide. » — the lens is born between the shells ═════════ */
  const UH = { ...VIEW.uvHero, d: 28 };
  cut(T11, SET.USINE, UH, { ...USINE, etape: 3, along: ST.uv.x, cut: 1, cure: 0, uv: 1, n2: 1, ...LB(UX, DY, UZ, 400) }, { fade: 0.2 });
  const T12 = F("kBloque", -0.22); //                                     330,15
  const k12a = { ...VIEW.uvHero, d: 23.6 };
  const k12b = { ...k12a, d: 22 };
  path([
    [T11, UH],
    [T11 + 0.6, carry(k11a, k11b, UH, 1)],
    [T12 - 0.6, k12a],
    [T12, k12b],
  ]);
  st(T11 + 0.1, 1.5, { cure: 1 }, "sine.inOut"); //                       the veille front runs through the liquid

  /* ═════════ 330,15 → 337,0 · « Mais l'oxygène bloque cette réaction… Contre le moule, il en faut environ 300 fois moins… » ═════════ */
  const FC2 = { ...VIEW.filetClose, d: 56, az: -22 };
  cut(T12, SET.BANC, FC2, BANC({ chain: 1.2, trig: 1, mood: 1, etape: 3 }), { fade: 0.2 });
  const T13 = F("kParadoxe2", -0.57); //                                  337,0
  const AIMH = { tx: HOLE.x, ty: HOLE.y, tz: HOLE.z };
  const k13a = { ...FC2, ...AIMH, d: 30, az: -14 };
  const k13b = { ...k13a, d: 33, az: -13 };
  path([
    [T12, FC2],
    [T12 + 0.6, carry(k12a, k12b, FC2, 1)],
    [at("kPrendPas") - 0.25, { ...AIMH, d: 34, az: -20 }],
    [at("kFois") - 1.0, { d: 27, az: -16 }],
    [T13 - 0.6, k13a],
    [T13, k13b],
  ]);
  st(T12 + 0.2, 1.6, { block: 1 }, "power2.inOut"); //                   the signal pairs: the chains stop around them, a hole
  now(at("kFois") - 0.1, { oxyOn: 1, oxy: 0.33, oxyBad: 0 }); //         « ÷ 300 »
  lab("L'oxygène", "il bloque le filet", HOLE, 1540, 330, T12 + 0.75, at("kPrendPas") - 0.15, "danger");
  lab("Un trou", "là, ça ne prend pas", HOLE, 1540, 330, at("kPrendPas") + 0.05, at("kFois") - 0.4);

  /* ═════════ 337,0 → 345,25 · « Voilà le paradoxe. Cette lentille est faite pour laisser passer l'oxygène… à l'abri… sous azote. » ═════════ */
  // the lens setting in its mould (the thumbnail) → the same arc on your eye, at the same place → back: the paradox, in
  // the header too: 100 % on the eye, ÷ 300 at the mould
  const HK = { ...VIEW.hook4, ...CLOSE };
  const HKc = { ...HK, d: 14 };
  const USINE_UV = { ...USINE, etape: 3, along: ST.uv.x, cut: 1, uv: 1, n2: 1, oxyOn: 1, oxy: 0.33, ...LB(UX, DY, UZ, 400) };
  cut(T13, SET.USINE, HKc, { ...USINE_UV, cure: 0.45 }, { fade: 0.2 });
  const T14 = F("kParadoxe2", 0.83); //                                   338,4
  path([
    [T13, HKc],
    [T13 + 0.6, carry(k13a, k13b, HKc, 1)],
    [T14, { d: 16 }],
  ]);
  st(T13, T14 - 0.05 - T13, { cure: 0.7 }, "none"); //                    it sets, the front running
  // rolled a quarter turn: the lens's front looks DOWN, the arc is the same « smile » as in the mould (the air below)
  const EYE = { ...VIEW.sectionCornea, tx: VIEW.sectionCornea.tx + EYE_AIM, ty: 0, roll: -90 };
  cut(T14, SET.OEIL, EYE, { ...AT.oeil, etape: 3, mood: 0, oxyOn: 1, oxy: 100, oxyBad: 0, cut: 1, onEye: 1, o2: 1, through: 1, tears: 1, face: 0, kind: KIND.SOFT, fit: 0 }, { fade: 0.25 });
  const T15 = F("kAbri", -0.16); //                                       341,85
  path([
    [T14, EYE],
    [T15 - 1.2, { d: 18.4 }],
    [T15, { d: 17.6 }],
  ]);
  lab("Ta lentille", "l'oxygène la traverse", world.lentille.A.lensApex, 1300, 330, T14 + 0.45, T15 - 0.1, "system");
  cut(T15, SET.USINE, { ...HK, d: 15 }, { ...USINE_UV, cure: 0.75 }, { fade: 0.2 });
  st(T15, 2.2, { cure: 0.95 }, "none");
  const T16 = F("masque", -0.15); //                                      345,25
  path([
    [T15, { ...HK, d: 15 }],
    [at("kAbri") + 1.0, { d: 18, az: 9 }],
    [T16 - 0.6, { d: 34, az: 16, el: 8, ty: DY + 7 }], //               a short pull-back, the turn going on (the mould stays big)
    [T16, { d: 37, az: 22, el: 9, ty: DY + 7.5 }],
  ]);
  lab("Sous azote", "à l'abri de l'oxygène", L.dropTip, 1300, 330, at("kAbri") + 1.6, T16 - 0.1);

  /* ═════════ 345,25 → 356,0 · « Une autre méthode… des moules en quartz et en verre… Un masque… l'ombre… rinçage à l'eau pure. » ═════════ */
  const QR = { ...VIEW.quartzRig, d: 160, az: -32 };
  cut(T16, null, QR, { quartz: 1, mask: 0, rinse: 0, cut: 1, uv: 0, n2: 0, cure: 0, oxyOn: 0, ...LB(QX, QY, QZ, 500) }, { fade: 0.2 }); // another machine: a short mix
  const T17 = onFrame(at("bord") - 0.12); //                              356,0
  const QE = { tx: QX + 7.1, ty: QY + 6, tz: QZ }; //                     the lens's edge in the pair (where the mask stops the light)
  const k17a = { ...VIEW.quartz, ...QE, d: 40, az: 10, el: 23 };
  const k17b = { ...k17a, d: 38.5, az: 10.5 };
  path([
    [T16, QR],
    [T16 + 0.6, { d: 156, az: -26 }], //                                  the turn goes on the same way across the cut
    [at("kQuartz") + 0.25, { ...VIEW.quartz, d: 80, az: -8, el: 20 }], // from above the rollers (never among them)
    [at("kMasque") - 0.1, { ...VIEW.quartz, d: 62, az: 3, el: 23 }],
    [at("kOmbre") - 0.2, { tx: QX + 5.5, ty: QY + 6.5, d: 42, az: 8, el: 23 }],
    [T17 - 0.6, k17a],
    [T17, k17b],
  ]);
  st(at("kMasque") - 0.1, 1.2, { mask: 1 }, "power2.out"); //            the UV through the mask: the centre sets
  st(at("kRincage") - 0.1, 1.5, { rinse: 1 }, "sine.inOut"); //          the rim left in the shadow is washed away
  lab("Quartz et verre", "réutilisés", M.quartzMask, 1180, 300, at("kQuartz") - 0.1, at("kMasque") - 0.3);
  lab("Le masque", "il arrête la lumière", M.quartzMask, 1180, 300, at("kMasque") + 0.1, at("kOmbre") - 0.45, "system");
  lab("Dans l'ombre", "le bord reste liquide, puis rincé", L.edgeMask, 1180, 760, at("kOmbre") - 0.05, T17 - 0.1);

  /* ═════════ 356,0 → 361,15 · « Là, le bord n'est même pas moulé. Il est dessiné par la lumière. À peu près l'épaisseur d'un cheveu. » ═════════ */
  // the same edge at the same place of the picture (the centre), seen from the other side, from above the rollers (a
  // close-up under d 25 is a white haze: the mask's column and the rollers melt in the lens's blur — board b4)
  // retouche 26/11 (qa: 4,5 s without visible motion): the lamp is off at the cut (the edge dark, the lens still liquid)
  // and lights on « dessiné par la lumière » — the front runs out to the mask's ring and stops there: the edge, drawn;
  // the orbit is wider (17°) and pushes in on « cheveu »
  const EDGE = { ...k17b, d: 34, az: -32, el: 26 };
  cut(T17, null, EDGE, { mask: 0 });
  const T18 = F("seuil", -0.18); //                                       361,15
  const k18a = { ...EDGE, d: 29, az: -15.5 };
  const k18b = { ...EDGE, d: 29.8, az: -15 };
  path([
    [T17, EDGE],
    [T17 + 0.6, carry(k17a, k17b, EDGE, 1)],
    [at("kDessine") + 0.1, { d: 31.5, az: -25 }],
    [T18 - 0.6, k18a], //                                                 « l'épaisseur d'un cheveu »: closer to the edge
    [T18, k18b], //                                                       it starts to pull back
  ]);
  st(at("kDessine") - 0.05, 1.5, { mask: 1 }, "sine.inOut"); //          358,16 → 359,66: the light draws the edge
  lab("Le bord", "dessiné par la lumière", L.edgeMask, 1180, 760, at("kDessine") - 0.3, at("kCheveu") - 0.2, "system");

  /* ═════════ 361,15 → 368,97 · « La lentille est née. Il reste à la laver… puis à la regarder… abonne-toi, on y arrive. » ═════════ */
  // back on the plastic pair in the tunnel, set; the pallet rolls out (+x) and the camera rides with it, pulling back —
  // into HAND.c45 (the dip under the card « Étape 4 », after the mid-roll at 368,6)
  const UHx = { ...VIEW.uvHero, d: 21 };
  cut(T18, null, UHx, { quartz: 0, mask: 0, rinse: 0, cure: 1, uv: 1, n2: 1, cut: 1, ride: 1, rideAt: ST.uv.x, along: ST.uv.x + 1200, ...LB(UX + 1200, DY, UZ, 500) });
  const tOut = onFrame(at(HAND.c45.at)) - HAND.c45.opt.before; //         367,57: the seam's move leaves from here
  path([
    [T18, UHx],
    [T18 + 0.6, carry(k18a, k18b, UHx, 1)],
    [at("kRegarder") - 0.8, { d: 30, az: -8, el: 6 }], //             close on the born lens while the tunnel slides behind
    [at("kAbonne") - 1.2, { d: 52, az: -24, el: 10 }],
    [tOut, HAND.c45.from[0]],
  ], { to: "rest" });
  const tRoll = at("kNee") - 0.05;
  st(tRoll, onFrame(at(HAND.c45.at)) - 0.25 - tRoll, { along: ST.uv.x + 2300, fx: UX + 2300 }, "sine.inOut"); // out of the tunnel at ≈ 366,0 (≤ 2,5 m/s: the riding camera sees the line slide by)
  st(at("kAbonne") - 1.4, 1.0, { uv: 0 }, "power2.inOut"); //            out of the light
  lab("Ta lentille", "née sous la lumière", L.dropTip, 1180, 300, at("kNee") - 0.15, at("kRegarder") - 0.2, "system");
  tl.to(".hud__brand", { color: "#5cffb0", duration: 0.2 }, at("kAbonne")); //   « abonne-toi » : the account name
  tl.to(".hud__brand", { color: "rgba(233, 228, 216, 0.62)", duration: 0.3 }, at("seuil$") + 0.1);
  seam(D, "c45", "out");
}
