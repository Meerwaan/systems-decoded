// 02 · AUTOPSIE (suite) — the principe and the tag at rest: from toprincipe to tozero (docs/065-actes.md → acte2b.js).
//
// « Le buzz » (Merwan): a new picture every 2 to 4 s, and nothing ever still in between. On the bench, three moves
// and two cuts. The cut lands on the lamelle seen ACROSS (its length reads), close: « Pourquoi elle répond ? ». The
// outside field draws through it on « Aimanté », and on « longueur » it lengthens — the camera turns round it at a
// FIXED distance meanwhile, so the growth is the lamelle's, not the lens's. « Comme un diapason » : the fork rises
// beside it and the camera pulls back to hold both (the fork is tall: they fill the whole subject band). On « sa
// note » a cut to the lamelle alone, low in the frame: the giant figure (58 000, « fois par seconde ») holds the
// top slot alone over it, and leaves before « Joue-la ». The camera pulls back to both again; the field pulses and
// on « chante » the lamelle and the fork sing together (the header's « 58 000/s » lights only then: vib < 0.1 until).
// « Ton étiquette n'a pas de pile » : a cut to the store, the tag under the box in the bag, mute, the camera turning
// slowly round it. A few frames before « Dans les bornes », a cut to the whole gate (a long pull-back from the tag ran
// through the bag's dark kraft for a second): the left loop calls on « antenne », the right one listens on « écoute »,
// you walk, and the bag reaches the passage on « entre »; the camera turns and closes in the whole time.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, BAGX, BAGY, LIFT } from "./world.js";

/* ── on the bench (the tag exploded, the lamelle lifted to LIFT.strip; its long axis along x) ── */
const LY = LIFT.strip + 0.05; // the lamelle
// across it (az near 0: its whole length reads), close, from above enough to see its face (el ≥ 20)
// (az kept off −30…−50 on the lamelle: the key light glares on it there — journal of acte2)
const LAM_A = { tx: 0, ty: LY, tz: 0, d: 15, az: -14, el: 30, fov: 30, shift: 0, side: 0, dof: 8 };
const LAM_B = { tx: 0.25, az: -5, el: 24, d: 20 }; // « Aimanté » : the field lines along it (d 15.5: its right end left the frame at 32 s)
const LAM_C = { az: 7, el: 20 }; //          « longueur » : same distance — the growth is the lamelle's
// the lamelle and the fork beside it (the fork stands 9 cm: they fill the subject band, 440–1160)
// (the lamelle low, y ≈ 1100, the prongs' tips ≈ 450: shift pushes the picture up over the captions)
const BOTH = { tx: 1.6, ty: 4.6, tz: -0.6, d: 42, az: -14, el: 20, shift: 120 };
// « 58 000 fois par seconde » : the lamelle alone, low (y ≈ 800–1160) under the giant figure
const LAM_FIG = { tx: 0.2, ty: LY + 0.35, tz: 0, d: 17, az: 10, el: 32, fov: 30, shift: -140, side: 0, dof: 8 };

/* ── in the store ── */
const REST = 110; // you stand where the hook began, 1.1 m before the gate: « elle attend »
// the tag under the box, through the bag's floor, from below: VIEW.tagBag, seen on the planches of magasin.js — it is
// written for the bag at rest (walk −8, no swing); at d 16 from below nothing says where you stand, so the close-up
// holds the bag there and the cut to the gate puts you back at REST (aimed at walk 110, the stride's swing put the
// camera inside the bag)
const TAGB = VIEW.tagBag;
// the whole gate, three-quarter from inside, high enough that the voyants stay under the header and the bag over
// the captions
// (the voyants ≈ y 600, the labels above them; the bag ≈ 1030–1190, over the captions)
const GATE = { tx: 0, ty: 75, tz: 10, d: 600, az: -34, el: 16, fov: 34, shift: 0, side: 0, dof: 0 };

export default function acte2b({ D, world }) {
  const { tl, st } = D;
  const A = world.hero.A;
  const G = world.portique.A;
  const t = D.times({
    toprincipe: "toprincipe", aimante: "aimante", longueur: "longueur", magneto: "magneto", diapason: "diapason",
    k58: "k58", joue: "joue", chante: "chante",
    torepos: "torepos", pile: "pile", antenne: "antenne", ecoute: "ecoute", entre: "entre", tozero: "tozero",
  });

  /* ───── « Pourquoi elle répond ? » — the lamelle alone, across, close ───── */
  D.cut(t.toprincipe, SET.BENCH, LAM_A, { ...BENCHED, explode: 1, core: 1, litStrip: 1 });

  // one move: across it → round it (field, stretch) → back to hold the fork beside it
  const figCut = t.k58 - 0.72; // the figure starts counting here (at − count, faded in 0.06 s before)
  D.path(
    [
      [t.toprincipe, LAM_A],
      [t.aimante + 0.4, LAM_B],
      [t.magneto, LAM_C],
      [t.diapason + 0.9, BOTH],
      [figCut, { az: -20, el: 21, d: 40 }],
    ],
    { from: "go", to: "go" },
  );

  // « Aimanté, ce métal change de longueur » : the field through it, then it lengthens (and stays a little long)
  st(t.aimante - 0.05, 0.5, { field: 0.6 }, "sine.out");
  st(t.longueur - 0.1, 0.5, { stretch: 1 }, "power2.out");
  st(t.longueur + 0.7, 0.9, { stretch: 0.3 }, "sine.inOut");
  D.chip("chip-magneto", null, 96, 470, t.longueur - 0.1, t.diapason - 0.3);

  // « Comme un diapason » : the fork rises beside the lamelle
  st(t.diapason - 0.1, 0.55, { fork: 1 }, "power2.out");
  D.chip("chip-diapason", null, 96, 470, t.diapason + 0.05, figCut - 0.1);

  /* ───── « 58 000 fois par seconde. » — a cut to the lamelle alone, under the giant figure ───── */
  D.cut(figCut, SET.BENCH, LAM_FIG, { ...BENCHED, explode: 1, core: 1, litStrip: 1, fork: 1, field: 0.6, stretch: 0.3 });
  keyFigure(tl, { at: t.k58 - 0.15, hideAt: t.joue - 0.15, value: 58000, count: 0.5, unit: "fois par seconde", kicker: "Sa note", tone: "veille" });

  /* ───── « Joue-la… elle chante. » — back to both; the field pulses, they sing together ───── */
  D.path(
    [
      [figCut, LAM_FIG],
      [t.joue - 0.2, { az: 4, el: 30, d: 16 }],
      [t.chante, { ...BOTH, az: -8 }],
      [t.torepos, { az: -2, d: 39 }],
    ],
    { from: "go", to: "go" },
  );
  st(t.joue - 0.05, 0.4, { field: 1 }, "sine.out");
  st(t.chante - 0.3, 0.5, { vib: 1 }, "power2.out");
  D.punch(t.chante, 0.06);

  /* ───── « Ton étiquette n'a pas de pile : elle attend. » — the store: the tag in the bag, still ───── */
  D.cut(t.torepos, SET.STORE, TAGB, { ...STAGED, walk: -8, peek: 1, fx: BAGX, fy: BAGY, fz: -8, fs: 120 });
  D.chip("chip-pile", null, 96, 470, t.pile - 0.1, t.antenne - 0.4);
  // « Ton étiquette » : the tag glows faintly veille, clear over the bag's kraft (mute and grey, it read poorly)
  st(t.torepos + 0.1, 0.4, { litShell: 0.8 }, "power2.out");

  // round the tag, slowly (« elle attend »)…
  const toGate = t.antenne - 1.0; // a few frames before « Dans les bornes »
  D.path([[t.torepos, TAGB], [toGate, { az: 244, el: -24, d: 15.5 }]], { from: "go", to: "go" });

  /* ───── « Dans les bornes… » — a cut to the whole gate; a slow turn and push while you walk in ───── */
  D.cut(toGate, SET.STORE, { ...GATE, az: -42, d: 650 }, { ...STAGED, walk: REST, peek: 0.65, fx: BAGX, fy: BAGY, fz: 60, fs: 160 });
  D.path(
    [
      [toGate, { ...GATE, az: -42, d: 650 }],
      [t.ecoute, { az: -30, el: 15, d: 570 }],
      [t.tozero, { az: -25, el: 14, d: 540 }],
    ],
    { from: "go", to: "go" },
  );

  // « Dans les bornes, une antenne appelle sur sa note » · « L'autre écoute »
  st(t.antenne - 0.1, 0.4, { emit: 1 }, "sine.out");
  D.chip("chip-emet", G.emitTop, -60, -90, t.antenne - 0.05, t.ecoute - 0.3);
  st(t.ecoute - 0.05, 0.4, { listen: 0.5 }, "sine.out");
  D.chip("chip-ecoute", G.recvTop, -160, -90, t.ecoute - 0.05, t.entre - 0.3);

  // « Et ton sac passe… entre les deux. » — you walk; the bag reaches the passage on « entre »
  const go = t.ecoute - 0.5;
  st(go, t.entre + 0.1 - go, { walk: 18 }, "sine.inOut");
  st(t.entre + 0.1, t.tozero - t.entre - 0.1, { walk: 10 }, "none");
  st(go, t.tozero - go, { fz: 10 }, "sine.inOut");
  D.punch(t.entre, 0.06);
}
