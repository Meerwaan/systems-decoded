// 01 · MENACE — accroche → scene (0 → « Alors… »), the L08's eye re-framed 9:16.
//   A  POSE0: your eye in profile, the lens on it, the oxygen streaming in from the left (the L08's image 0) — a rush in
//      from frame 1, one blink at once (the subject moves in the first half-second); the cut a few frames before « Tu »
//   A' « Tu poses un plastique dessus. » — the lid opens three-quarters on the lens: its rim catches the light
//   B  « Sans vaisseau sanguin, ta cornée prend son oxygène dans l'air. » — the bare cornea (onEye 0), the pairs dive in
//   C  « Chez toi, un liquide ne doit jamais toucher ta lentille. Lequel ? » — the lens on your fingertip, near the eye.
//      NEVER water, a tap, a shower here (it is the long's answer)
//   scene « Pose-la » — the lens goes from the pad onto the eye; « un mur entre ton œil et l'air » — in section, the
//      oxygen stops against it; « ta cornée gonfle » (starve); « plus fin qu'une feuille de papier » — on the bench, the
//      lens's centre in section beside the paper's edge (the object we open next)
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { SET, AT, ITEM, KIND, VIEW, POSE0, AX, LENS, STEP } from "./world.js";

const F = (t) => Math.round(t * 30) / 30; // a cut on a frame

export default function acte1({ D, world, co }) {
  const { tl, st, now, shot, cut, path, punch } = D;
  const t = D.times({
    respire: "accroche:respire", tu: "accroche:tu", plastique: "accroche:plastique", dessus: "accroche:dessus",
    promesse: "promesse", vaisseau: "promesse:vaisseau", cornee: "promesse:cornée", oxygene: "promesse:oxygène", air: "promesse:l'air",
    curiosite: "curiosite", liquide: "curiosite:liquide", jamais: "curiosite:jamais", lentille: "curiosite:lentille", lequel: "curiosite:lequel",
    scene: "scene", mur: "scene:mur", entre: "scene:entre", sans: "scene:sans", gonfle: "scene:gonfle", et: "scene:et#2", centre: "scene:centre",
    feuille: "scene:feuille", papier: "scene:papier", sceneEnd: "scene$", ouvre: "ouvre",
  });
  const OE = world.oeil.A;
  const LA = world.lentille.A;
  const pin = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const aAir = pin(world.oeil.eye.group, AX - 5, 3.2, 0); //                 the air in front of the cornea (the oxygen comes in there)
  const aCorneaCut = pin(world.oeil.eye.group, AX + 0.85, 3.0, 0); //         in section: inside the cornea's crescent, above the axis
  const aPaper = pin(world.lentille.bench, 19 - 9 - 1, LENS.at[1] + 2.5, 0); // the paper's cut edge (PAPER: at x 19, w 18)
  /** A label of the frame (« tout montrer, tout nommer »): one at a time, gone before the next cut. */
  const lab = (title, sub, anchor, x, y, from, to, tone) => co.add({ title, sub, anchor, x, y, align: "start", tone }).show(tl, from).hide(tl, to - 0.24);

  // act 1 lit on the very first frame (a zero-length tween at 0 is not drawn by a seek to 0)
  document.querySelectorAll(".hud__acts span").forEach((span, i) => {
    span.style.opacity = i === 0 ? "1" : "0.4";
    span.style.color = i === 0 ? "#e9e4d8" : "rgba(233, 228, 216, 0.62)";
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* A — « Ton œil respire. » : the first frame (FIRST + POSE0, no cut); the camera already rushing in on frame 1, and the
     eye blinks at once (open on frame 1 and on the last: the loop) — the subject moves from the first half-second */
  const tBlink = F(t.tu - 0.12); //                                            the cut, a few frames before « Tu poses »
  // (qa 26/11: 1,4 then 3,1 then 4,4 at the first half-second) — a rush in, fast then settling, turning; one blink
  shot(0, tBlink, { ...POSE0, d: 35, az: -18, el: -5 }, glide(3.6, 0.6));
  st(0.12, 0.16, { blink: 1 }, "sine.in"); //                                  the lid comes down…
  st(0.28, 0.24, { blink: 0 }, "sine.out"); //                                 …and opens

  /* A' — « Tu poses un plastique dessus. » : three-quarters on the lens, its rim catching the light */
  const A2 = { ...VIEW.lensFace, d: 50, az: -80 };
  cut(tBlink, null, A2, {});
  const bAt = F(t.promesse - 0.14);
  path([
    [tBlink, A2],
    [t.plastique, { d: 45, az: -83, el: 7 }],
    [bAt, { d: 41, az: -86, el: 7 }],
  ]);
  lab("Ta lentille", "un plastique sur ton œil", LA.lensApex, 96, 520, t.plastique - 0.05, bAt);
  punch(t.plastique, 0.05, { up: 0.07, hold: 0.12, down: 0.35 });

  /* B — « Sans vaisseau sanguin, ta cornée prend son oxygène dans l'air. » : the bare cornea, the oxygen diving into it */
  const B0 = { ...VIEW.cornea, d: 44, az: -54, el: 9 };
  cut(bAt, null, B0, { onEye: 0, finger: 0, mood: 0 });
  const cAt = F(t.curiosite - 0.14);
  path([
    [bAt, B0],
    [t.cornee, { d: 39, az: -58, el: 9 }],
    [t.air, { d: 35, az: -62, el: 8 }],
    [cAt, { tx: AX + 0.5, d: 33, az: -64, el: 8 }],
  ]);
  lab("Ta cornée", "aucun vaisseau sanguin", OE.apex, 96, 520, t.vaisseau - 0.05, t.oxygene - 0.1);
  lab("L'oxygène de l'air", "il entre directement", aAir, 96, 560, t.oxygene - 0.05, cAt, "system");
  now(t.oxygene - 0.2, { oxyOn: 1, oxy: 100, oxyBad: 0 }); //                 the header: « Oxygène · 100 % » (veille)

  /* C — « Chez toi, un liquide ne doit jamais toucher ta lentille. Lequel ? » : the lens on your fingertip, near the eye */
  const C0 = { ...VIEW.fingerTop, d: 72 };
  cut(cAt, null, C0, { onEye: 0, finger: 1, face: 0, o2: 1, through: 1, mood: 0, fx: -20, fy: -4, fz: 4, fs: 60 });
  const sAt = F(t.scene - 0.14);
  path([
    [cAt, C0],
    [t.liquide, { d: 68, az: -31 }],
    [t.lentille, { d: 60, az: -33, el: 21 }],
    [t.lequel, { d: 55, az: -34, el: 20 }],
    [sAt, { d: 53, az: -35, el: 20 }],
  ]);
  st(t.jamais - 0.1, 0.35, { mood: 1 }, "power2.out"); //                       « jamais » : the rim turns signal
  lab("Ta lentille", "", LA.lensApex, 96, 520, t.lentille - 0.05, sAt);

  /* scene — « Pose-la : tu glisses un mur… » : low three-quarters; the lens goes from the pad onto the eye */
  const S0 = { ...VIEW.fingerLow };
  cut(sAt, null, S0, { mood: 0, oxyOn: 0 });
  const s2 = F(t.entre - 0.12);
  path([
    [sAt, S0],
    [t.mur, { tx: -16, ty: -1.5, d: 66, az: -24, el: -8 }],
    [s2, { tx: AX - 1, ty: 0, tz: 0, d: 54, az: -18, el: -4 }], //                the push-in goes on into the section
  ]);
  st(sAt + 0.05, t.mur - 0.1 - sAt, { onEye: 1 }, "power2.inOut"); //          « Pose-la » : the lens goes onto the eye
  st(t.mur - 0.05, 1.0, { finger: 0 }, "sine.inOut"); //                        the finger goes away (gone before the cut)

  /* « …entre ton œil et l'air. Sans assez d'oxygène, ta cornée gonfle. » : in section, the oxygen stops against the lens */
  const SC0 = { ...VIEW.section, d: 32, az: 10, el: 3 };
  cut(s2, null, SC0, { cut: 1, face: 0, finger: 0, onEye: 1, o2: 1, through: 0, starve: 0 });
  const s4 = F(t.et - 0.12);
  path([
    [s2, SC0],
    [t.sans, { d: 28, az: 8, el: 3 }],
    [t.gonfle, { d: 24, az: 6, el: 2 }],
    [s4, { d: 21, az: 5, el: 2 }],
  ]);
  st(t.sans - 0.2, 0.6, { through: 0.15 }, "sine.inOut"); //                    a little oxygen only
  st(t.gonfle - 0.25, 1.3, { starve: 1 }, "power2.inOut"); //                   the cornea swells and clouds
  st(t.gonfle - 0.1, 0.3, { mood: 1 }, "power2.out");
  lab("Ta lentille", "un mur entre ton œil et l'air", LA.lensApex, 96, 560, s2 + 0.15, t.sans);
  lab("Ta cornée", "elle gonfle", aCorneaCut, 96, 560, t.gonfle - 0.05, s4, "danger");
  punch(t.gonfle, 0.05, { up: 0.08, hold: 0.14, down: 0.4 });

  /* « Et ce mur, au centre… souvent plus fin qu'une feuille de papier. » : the bench, the lens's centre in section, the paper */
  // (qa 26/11: 16,5–19,5 s still — thin lines on black move few pixels) a dolly along the section: close on the lens's
  // centre, then sliding out toward the paper's edge, turning
  const TH0 = { ...VIEW.thickness, tx: -1, d: 30, az: 14, el: 4 };
  cut(s4, SET.BANC, TH0, AT.banc(ITEM.LENS, { kind: KIND.SOFT, cut: 1, named: 4, explode: 0, dry: 0, crack: 0, mood: 0, oxyOn: 0, step: STEP.LENS }), { fade: 0.15 });
  const oAt = F(t.ouvre - 0.12);
  path([
    [s4, TH0],
    [t.centre, { tx: 1.5, d: 32, az: 2 }],
    [t.feuille, { tx: 6, d: 40, az: -16, el: 10 }],
    [oAt, { tx: 7, d: 43, az: -24, el: 12 }],
  ]);
  lab("Ta lentille", "au centre", LA.lensApex, 96, 560, s4 + 0.3, t.feuille - 0.1);
  lab("Une feuille de papier", "", aPaper, 96, 560, t.feuille - 0.05, oAt);
  now(t.sceneEnd, {});
}
