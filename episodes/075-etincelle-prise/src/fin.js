// La chute, ce que le film doit encore, les appels à l'action — et le prochain dossier en tout dernier. docs/075-actes.md « fin.js ».
//   chute     « Le piège : l'étincelle vient de ton appareil allumé, pas de ta prise. » — the living room after, the vacuum silent,
//             the plug on the parquet; the retitle strikes « Ta prise » as the voice says « ton appareil » (the account lights on « pas »)
//             « C'est ta prise qui paie. » — the section, close: the contact's lip eaten, the crater black, the pin barely warm
//   comment   « Ce geste ? Éteins l'appareil, » — the vacuum's foot switch goes down by itself, the motor dies
//             « puis débranche. » — the plug slides out of a dead socket: no arc, it drops to the parquet
//             « En commentaire : autour de tes prises… propre, ou noir ? » — the two posts, A black, B clean; the duel, never answered
//   like      « Like pour ton ami qui tire le câble. » — the cord pulled by its sheath: it kinks at the relief, the plug tilts, stuck
//   abo       « Abonne-toi : prochain dossier… » — a slow orbit of the living room at evening (the sofa, the lamp): nothing of the
//             socket comes back; the next file and its chevrons
//   boucle    « En sortant de ta douche… » — back to the hook's axis, a step back: the plug slips, the point melts, the spark lights
//             (72.0), and the camera returns to POSE0 while every number glides to FIRST: the last frame is the first.
// A title or a panel has finished leaving BEFORE the cut that follows it. Every cut sits 0.06–0.13 s before its sentence.
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, FIRST, POSE0, SECTION } from "./world.js";

const L = SECTION.x; // the cut plane: the left pin, its contact, the eaten lip

// the living room after: from the hook's axis, low along the plinth, the socket left, the plug on the parquet, the vacuum
// silent at the vanishing point; the camera follows the cord toward it on « ton appareil »
// (camera ≈ (−40, 18, 7) all along: it pans from the socket and the plug to the vacuum, ≈ 26° in 2 s)
const CHUTE0 = { tx: 4, ty: 16, tz: 4, d: 46, az: -86, el: -1, fov: 50, shift: -130, side: 40, roll: 0, drift: 0.3, dof: 0 };
const CHUTE1 = { tx: 100, tz: 24, d: 140, az: -95.5, side: 0 };
const CHUTE2 = { d: 128 };
// the eaten lip, in section, close and from below (« C'est ta prise qui paie »): the plug gone (pull 3), the crater under the
// upper leaf's lip faces the lens. acte3 left on pointLow d 8.2 az −90 el −2: closer, lower (the exploded view read worse)
// (retouche 2, 13/12) replaced: the socket from the front, light three quarters, in the lit living room — close on post A's
// left alvéole (the soot, the well's eaten rim), then a step back to the socket whole, on the duel's axis (DUO0)
const CRATER0 = { tx: -0.95, ty: 20, tz: 0.5, d: 13, az: -26, el: 6, fov: 34, shift: -60, side: 0, roll: 0, drift: 0.2, dof: 0 };
const CRATER1 = { tx: 1.6, tz: 1, d: 44, az: -30 };
// the vacuum's foot switch (« Éteins l'appareil »). (retouche 2) the vacuum whole, ≈ 42 % of the width, from the room's front
// and above, over the pedestal table's lit lamp (it stood between the old camera and the body): the two pedals on the back's
// top face the lens; a slow push toward them
const PEDAL0 = { tx: 116, ty: 14, tz: 26, d: 320, az: -34, el: 38, fov: 34, shift: 0, side: 40, roll: 0, drift: 0.2, dof: 0 };
const PEDAL1 = { tx: 112, d: 290, az: -31, el: 39 };
// the plug slides out of a dead socket (« puis débranche »), three quarters, then drops
const PLUG0 = { ...VIEW.plug, d: 36, az: -44, el: 8, shift: 0 };
const PLUG1 = { d: 40, az: -36, el: 14, ty: 18 };
// the two posts side by side, under the duel (« propre, ou noir ? »): A (black) left, B (clean) right
const DUO0 = { tx: 3.55, ty: 20, tz: 1, d: 54, az: -30, el: 6, fov: 34, shift: -60, side: 0, roll: 0, drift: 0.2, dof: 0 };
const DUO_B = { tx: 4.4, az: -24 }; //  « propre »: a touch toward B
const DUO_A = { tx: 2.6, az: -20, d: 50 }; // « noir »: back toward A
// the cord tugged by its sheath (the like), under the panel
const TUG0 = { ...VIEW.tug, d: 50, az: -58, el: 12, shift: -300 };
const TUG1 = { d: 44, az: -48, el: 10 };
// the living room at evening, the sofa and the lamp (habillage's pose): a slow orbit under the next file
const SOFA0 = { tx: 170, ty: 70, tz: 60, d: 340, az: -26, el: 8, fov: 40, shift: -260, side: 0, roll: 0, drift: 0.2, dof: 0 };
const SOFA1 = { tx: 190, az: -8, d: 320 };

export default function fin({ D }) {
  const { tl, st, cut, path, shot, punch } = D;
  const t = D.times({
    toverdict: "toverdict", chute: "chute", appareil: "chute:appareil", pas: "verdict", prise: "chute:prise", cest: "chute:c'est",
    tocta: "tocta", eteins: "comment:éteins", puis: "comment:puis", debranche: "comment:débranche", en: "comment:en",
    commentaire: "comment:commentaire", autour: "comment:autour", propre: "comment:propre", noir: "comment:noir",
    like: "like", tire: "like:tire", likeEnd: "like$", abo: "abo", prochain: "abo:prochain", quelqu: "abo:quelqu'un",
    aboEnd: "abo$", toloop: "toloop", rewind: "rewind",
  });
  const C_CRATER = t.cest - 0.1; //    55.20
  const C_PLUG = t.puis - 0.06; //     58.92
  const C_DUO = t.en - 0.1; //         59.95
  const C_TUG = t.like - 0.13; //      63.75
  const C_ABO = t.abo - 0.12; //       66.00
  const QUIET = { run: 0, pull: 9, arc: 0, heat: 0, melt: 0, burst: 0, spray: 0, flick: 0, wear: 1, soot: 0, tug: 0, pedal: 0, mood: 0 };

  /* ───────────── chute — the living room after; the retitle turns on « ton appareil » ───────────── */
  cut(t.toverdict, SET.SCENE, CHUTE0, { ...STAGED, ...QUIET, fs: 180, fx: 30, fy: 0, fz: 10 });
  path([
    [t.toverdict, CHUTE0],
    [t.appareil + 0.2, CHUTE1],
    [C_CRATER, CHUTE2],
  ], { from: "rest", to: "go" });
  retitle(tl, { showAt: t.chute + 0.1, strikeAt: t.appareil - 0.12, swapAt: t.appareil + 0.3, hideAt: C_CRATER - 0.27 });
  D.verdict(t.pas);
  punch(t.prise, 0.05, { hold: 0.08, down: 0.22 }); // let go before the cut (55.20)

  /* ───────────── « C'est ta prise qui paie. » — the eaten lip, in section ───────────── */
  cut(C_CRATER, SET.SCENE, CRATER0, { ...STAGED, ...QUIET, wear: 1, soot: 1 }); // the plug on the parquet (pull 9), out of shot
  path([
    [C_CRATER, CRATER0],
    [t.tocta, CRATER1],
  ], { from: "go", to: "go" });

  /* ───────────── « Ce geste ? Éteins l'appareil, » — the foot switch, the motor dies ───────────── */
  cut(t.tocta, SET.SCENE, PEDAL0, { ...STAGED, ...QUIET, run: 1, pull: 0, wear: 0, fs: 120, fx: 104, fy: 20, fz: 24 });
  path([
    [t.tocta, PEDAL0],
    [C_PLUG, PEDAL1],
  ], { from: "go", to: "go" });
  st(t.eteins - 0.04, 0.14, { pedal: 1 }, "power3.out");
  st(t.eteins + 0.04, 0.45, { run: 0 }, "power2.out"); // the motor dies on « l'appareil »: the header reads « Éteint »

  /* ───────────── « puis débranche. » — out of a dead socket: no arc, it drops ───────────── */
  cut(C_PLUG, SET.SCENE, PLUG0, { ...STAGED, ...QUIET, run: 0, pedal: 1, pull: 0, wear: 0, fs: 14, fx: 0, fy: 20, fz: 4 });
  path([
    [C_PLUG, PLUG0],
    [C_DUO, PLUG1],
  ], { from: "go", to: "go" });
  st(t.debranche, 0.4, { pull: 3.4 }, "power2.in"); //   slides out, the pins leave the alvéoles cold
  st(t.debranche + 0.4, C_DUO - t.debranche - 0.42, { pull: 9 }, "power2.in"); // and drops to the parquet

  /* ───────────── « En commentaire : autour de tes prises… propre, ou noir ? » ───────────── */
  cut(C_DUO, SET.SCENE, DUO0, { ...STAGED, ...QUIET, wear: 1, soot: 1 });
  path([
    [C_DUO, DUO0],
    [t.propre, DUO_B],
    [t.noir, DUO_A],
    [C_TUG, { d: 47, az: -16 }],
  ], { from: "go", to: "go" });
  duelCall(tl, { from: t.autour - 0.1, word: t.commentaire, aAt: t.propre, bAt: t.noir, to: C_TUG - 0.3, toneA: "veille", toneB: "signal" });
  punch(t.noir, 0.05, { hold: 0.18, down: 0.4 });

  /* ───────────── LIKE — « ton ami qui tire le câble » ───────────── */
  cut(C_TUG, SET.SCENE, TUG0, { ...STAGED, ...QUIET, pull: 0, wear: 0, soot: 0, fs: 14, fx: 0, fy: 18, fz: 6 });
  path([
    [C_TUG, TUG0],
    [t.tire, TUG1],
    [C_ABO, { d: 42, az: -44 }],
  ], { from: "go", to: "go" });
  st(t.tire - 0.02, 0.28, { tug: 1 }, "power3.out");
  likeCall(tl, { from: t.like, to: C_ABO - 0.3, count: 5, label: (n) => `${n} amis prévenus` });

  /* ───────────── PROCHAIN DOSSIER — the living room at evening, nothing of the socket ───────────── */
  cut(C_ABO, SET.SCENE, SOFA0, { ...STAGED, ...QUIET, fs: 200, fx: 160, fy: 0, fz: 60 });
  path([
    [C_ABO, SOFA0],
    [t.toloop, SOFA1],
  ], { from: "go", to: "go" });
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.quelqu - 0.1, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });

  /* ───────────── la boucle — the hook's axis, a step back; the spark lights, then everything glides to FIRST ───────────── */
  const IGN = t.rewind - 0.1; // 72.02: the spark, on « douche »
  const LOOP_D = POSE0.d * 1.18;
  cut(t.toloop, SET.SCENE, { ...POSE0, d: POSE0.d * 1.3 }, {
    ...STAGED, ...FIRST, run: 1, pull: 0.9, arc: 0, heat: 0, melt: 0, burst: 0, spray: 0, wear: 0, soot: 0, flick: -1310,
  });
  shot(t.toloop, t.rewind - t.toloop, { d: LOOP_D }, "sine.in");
  st(t.toloop, t.rewind - t.toloop, { pull: 1.15, flick: -580 }, "none");
  st(IGN - 0.2, 0.18, { heat: FIRST.heat, melt: FIRST.melt }, "power2.in");
  st(IGN - 0.02, 0.05, { burst: 0.7 }, "power2.out");
  st(IGN + 0.03, 0.07, { burst: 0 }, "power2.in");
  st(IGN, 0.06, { arc: FIRST.arc }, "power3.out");
  st(IGN, 0.08, { spray: FIRST.spray }, "power2.out");
  D.loop({ at: t.toloop, rewindAt: t.rewind, fromD: LOOP_D, ease: "sine.out" });
}
