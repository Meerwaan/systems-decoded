// 02 · AUTOPSIE — « Alors… on l'ouvre. » and the eclate (17.29 → 27.6). docs/075-actes.md « acte2.js », 075-actes-maj.md « Go ».
//
// THE OPENING (the most crafted shot of the film). A cut, a few frames before « Alors », to the socket whole, plug in, three
// quarters, in the living room's evening light (room, sun, lamp up: the sun's patch on the wall, the lamp's warm key on the
// metal); the camera barely breathes through « Alors… on ». On « l'ouvre » the socket comes apart ALONG THE PLUG'S AXIS (+z,
// toward the lens), one part after the other, ≈ 0.14 s apart, from the outside to the heart (plan.js EXPLODE, explodeOf: each
// part power3.out on its own delay; the global tween is LINEAR): the plug, the white frame, the face and its well, the shutter,
// THE BRASS CLIPS, the base, the terminals, the support. The plug and the frame fly past the lens and leave the frame; the
// camera follows the cascade IN (one path, never stopping): the face and its two alvéoles over the clips (« Derrière les deux
// alvéoles »), then tight, three quarters, on the two brass clips (≥ 70 % of the width) on « une pince à ressort ».
//
// THE SECTION. « serre chaque broche »: a cut into the section (half 1, the plug home again: explode 0) — the pin slides into
// the clip, the leaves open round it and grip (prise.js: `open` follows the pin's tip). « Puis la borne »: the camera glides
// back along the conductor to the terminal holding the wall's cable. « Et entre broche et pince… le dernier point »: it glides to
// the lip, macro; the plug slips (pull 0 → 0.7 → 1.05), the contact patch shrinks to its point, which heats on « point ».
// Hands to acte2b at 27.6: VIEW.point, section, pull 1.05, heat 0.6, explode 0, half 1 (no cut on « Pourquoi ? »).
import { setAct } from "@kit/overlay.js";
import { VIEW, BENCHED, SET, SECTION } from "./world.js";

const L = SECTION.x; // the cut plane: the left pin, its clip, its last point

/* ── the opening ── */
// the socket whole, plug in, three quarters, on the sun's patch (« Alors… »): VIEW.whole, the camera barely breathing
// (retouche 13/12) closer: the socket ≥ 60 % of the width from the cut (d 62 → 50)
const WHOLE = { ...VIEW.whole, az: -52, d: 50 };
const WHOLE_IN = { ...WHOLE, d: 47 };
// the cascade under way, turned to −x (az −56): the parts spread ACROSS the frame (+z reads to the right), the plug and the
// white frame leaving it at right — seen from az −44 the frame flew into the lens, a white blur over half the picture (o1.jpg)
// (retouche 13/12) the white frame fades as it passes the lens (prise.js): the camera already goes IN with the cascade
const MID = { tx: 0.3, ty: 20.2, tz: 8.5, d: 42, az: -58, el: 16, fov: 30, shift: 0, side: 0 };
// « Derrière les deux alvéoles »: the face and its well (its two holes) above right, the brass clips behind it, centre
const FACE = { tx: 0.1, ty: 20.3, tz: 8.6, d: 32, az: -62, el: 19, fov: 30, shift: 0, side: 0 };
// « une pince à ressort »: the two brass clips ≥ 70 % of the width, three quarters, cut out by the lamp's warm key
const HEART = { tx: -0.3, ty: 20.2, tz: 5.8, d: 13.5, az: -56, el: 17, fov: 30, shift: 0, side: 0, dof: 0 };
const HEART_END = { ...HEART, d: 12.8, az: -60 };

/* ── the section ── */
// « serre chaque broche »: the pin gripped by its clip, in section
const SEATED = { ...VIEW.seated, tx: L, ty: 20, tz: -0.9, d: 13, az: -70, el: 8, shift: 0 };
// « Puis la borne, qui tient le câble du mur »: the terminal, its lever, the conductor; the box and the wall cut
const TERMINAL = { ...VIEW.terminal, d: 8.5, el: 10, side: 80 }; // side: the box off the buttons (x > 905), r1.jpg; (retouche) tighter on the terminal
// « Et entre broche et pince… le dernier point »: the lip, macro
const POINT = { ...VIEW.point };

// the light: what it stands around, and how wide
const L_WHOLE = { fx: 0, fy: 20, fz: 4, fs: 14 };
const L_HEART = { fx: 0, fy: 20.2, fz: 6, fs: 9 };
const L_CUT = { fx: L, fy: 19.5, fz: -1.5, fs: 9 };

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, chip, punch, path } = D;
  const A = world.prise.A;
  const t = D.times({
    toopen: "toopen", ouvre: "ouvre", explode: "explode",
    derriere: "eclate", alveoles: "eclate:alvéoles", pince: "eclate:pince", ressort: "eclate:ressort$", serre: "eclate:serre",
    broche: "eclate:broche", brocheEnd: "eclate:broche$", puis: "eclate:Puis", borne: "eclate:borne", mur: "eclate:mur$",
    et: "eclate:Et", dernier: "eclate:dernier", point: "eclate:point", principe: "principe",
  });
  setAct(tl, 2, t.toopen);

  /* ───────────── « Alors… on » — the socket whole, in its evening light; barely a breath of camera ───────────── */
  // run 0.1: the vacuum still « on » in the story (the header says « Branché », not « Éteint »), its hum invisible
  cut(t.toopen, SET.SCENE, WHOLE, {
    ...BENCHED, room: 1, sun: 1, lamp: 1, run: 0.1, ...L_WHOLE,
    pull: 0, explode: 0, half: 0, heat: 0, melt: 0, burst: 0, arc: 0, spray: 0, flick: 0, flow: 0, wear: 0,
  });
  shot(t.toopen, t.explode - 0.1 - t.toopen, WHOLE_IN, "none");

  /* ───────────── « l'ouvre. » — the cascade along the plug's axis, the camera following it in ───────────── */
  // 0.14 s between two parts (EXPLODE delays 0.08 apart): plug 18.19 · frame 18.33 · face 18.47 · shutter 18.61 · CLIPS 18.75 ·
  // base 18.89 · terminals 19.03 · support 19.17; all set by ≈ 19.95
  const EXP_DUR = 1.75;
  st(t.explode, EXP_DUR, { explode: 1 }, "none");
  // the warm key moves in with the clips (the heart is the most lit of the frame)
  st(t.explode + 0.4, 1.6, L_HEART, "sine.inOut");
  path([
    [t.explode - 0.1, WHOLE_IN],
    [t.explode + 0.95, MID],
    [t.alveoles + 0.05, FACE],
    [t.pince - 0.72, HEART], // (retouche) the clips ≥ 70 % by ≈ 20.1, the end of the cascade
    [t.serre - 0.12, HEART_END],
  ], { from: "rest", to: "go" });
  chip("chip-alveole", A.alveole, -90, -190, t.alveoles - 0.1, t.pince - 0.9); // gone before the push onto the clips
  chip("chip-pince", null, 96, 470, t.pince - 0.05, t.serre - 0.2);
  punch(t.pince, 0.06, { hold: 0.15, down: 0.4 });

  /* ───────────── « serre chaque broche. » — the section: the pin slides home, the clip opens round it and grips ───────────── */
  const tCut = t.serre - 0.1;
  cut(tCut, SET.SCENE, SEATED, { ...BENCHED, run: 0.1, ...L_CUT, explode: 0, half: 1, pull: 1.8, heat: 0, melt: 0, arc: 0, flow: 0 });
  st(tCut, t.brocheEnd - tCut, { pull: 0 }, "power2.out");
  shot(tCut, t.puis - 0.2 - tCut, { ...SEATED, d: 11.5, az: -66 }, "sine.inOut");
  chip("chip-broche", null, 96, 470, t.broche - 0.1, t.puis - 0.15);

  /* ───────────── « Puis la borne, qui tient le câble du mur. » — back along the conductor to the terminal ───────────── */
  shot(t.puis - 0.2, t.borne + 0.35 - (t.puis - 0.2), TERMINAL, "sine.inOut");
  shot(t.borne + 0.35, t.et - 0.15 - (t.borne + 0.35), { ...TERMINAL, d: TERMINAL.d * 0.9, az: TERMINAL.az - 6 }, "sine.inOut");
  st(t.puis - 0.2, 0.9, { fx: L, fy: 18.2, fz: -3, fs: 6 }, "sine.inOut");
  // (retouche 13/12: « borne sombre et chargée ») the living room's light comes up round the terminal, then recedes for the lip
  st(t.puis - 0.2, 0.9, { room: 0.75, sun: 1, lamp: 1 }, "sine.inOut");
  st(t.et - 0.15, 0.7, { room: 0.3, sun: 0.5, lamp: 0.6, fs: 9 }, "sine.inOut");
  chip("chip-borne", null, 96, 470, t.borne - 0.1, t.et - 0.2);
  punch(t.borne, 0.06);

  /* ───────────── « Et entre broche et pince… le dernier point. » — the lip, macro; the patch shrinks to its point ───────────── */
  shot(t.et - 0.15, t.dernier - (t.et - 0.15), POINT, "sine.inOut");
  st(t.et - 0.15, 0.9, { fx: L, fy: 19.8, fz: -1.3 }, "sine.inOut");
  st(t.et, t.dernier - 0.1 - t.et, { pull: 0.7 }, "sine.inOut");
  st(t.dernier - 0.1, t.point - 0.02 - (t.dernier - 0.1), { pull: 1.05 }, "sine.inOut");
  st(t.point - 0.12, 0.35, { heat: 0.6 }, "power2.out");
  chip("chip-point", null, 96, 470, t.point - 0.05, t.principe - 0.2);
  punch(t.point, 0.06, { hold: 0.18, down: 0.4 });
}
