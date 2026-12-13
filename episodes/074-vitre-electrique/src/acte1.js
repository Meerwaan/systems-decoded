// 01 · MENACE — accroche, promesse, scene (0 → tobench). Plan: docs/074-actes.md « acte1.js », docs/074-actes-maj.md.
// Journal: docs/journal/074-acte1.md.
//   0 → 3.3    POSE0 (fixed): the glass rising into your hooked index, the low sun behind; it squeezes on « coincé », stops,
//              and goes back down on « redescend » — the camera pushes in, then follows the edge down
//   3.3 → 6.5  CUT into the X-ray door: the glass whole and bare (« elle ne sent pas ton doigt »), then ONE glide down it
//              to the motor lit veille on « moteur »
//   6.5 → 9.9  CUT on the armrest: your other finger on the switch, the camera closes in; it pulls on « bouton »
//   9.9 → 15.7 CUT to the rear bench, then ONE move to the wrist: your child kneels (« s'agenouille »), the knee drives the
//              switch (« bouton »): the glass starts up; the arm goes out (« bras dehors »); the camera closes on the window
//              and the wrist (« La glace monte »), « poignet » turns it signal. Act 2 cuts at tobench.
// The header's « Écart » (`gap`) is the clock: 1.2 → 0 on « coincé », 12 on « redescend », 20 → 2.5 as the glass climbs.
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { STAGED, VIEW, SET, POSE0, glassAt, WRIST_LOW, PINCH_LOW } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, shot, cut, path, punch, chip } = D;
  const t = D.times({
    coince: "choc", redescend: "accroche:redescend", sent: "accroche:sent", promesse: "promesse", moteur: "promesse:moteur",
    bouton: "promesse:bouton", doigt: "promesse:doigt", scene: "scene", genou: "scene:s'agenouille", appuie: "scene:bouton", bras: "scene:bras",
    glace: "scene:glace", poignet: "scene:poignet", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // ── the hook (POSE0, fixed): the glass already rising into your finger; it squeezes on « coincé » ──
  const pinchG = glassAt(PINCH_LOW) + 0.005; // the edge pressed into the finger
  st(0.04, t.coince - 0.09, { glass: pinchG, pinch: 1, gap: 0, amps: 0.95, rpm: 0.3 }, "power1.out"); // the motor strains — moving from frame 1 (retouche brouillon: power1.in sat still for 0.5 s)
  st(t.coince + 0.2, 0.25, { rpm: 0 }, "power2.out"); // …and stalls on the finger
  shot(0, t.redescend - 0.1, { d: 40.5, el: -4 }, glide(2.2, 0.5)); // a push that is already running on frame 1
  punch(t.coince, 0.06);
  // « Ta vitre redescend toute seule »: the glass reverses, the finger lets go (its signal goes), the camera follows the edge
  const low = 0.6; // the glass stops 12 cm down
  st(t.redescend - 0.1, 1.15, { glass: low, rpm: -0.9, pinch: 0, amps: 0.45, gap: 12 }, "power2.out");
  st(t.redescend + 0.95, 0.25, { rpm: 0 }, "power2.out");
  shot(t.redescend - 0.1, t.sent - 0.5 - t.redescend + 0.1, { ty: 121, el: 0, d: 42 }, "sine.inOut");

  // ── « Mais elle ne sent pas ton doigt » — CUT into the door (X-ray card): the glass whole in its rails, bare — nothing on it;
  // then ONE glide down the glass to the motor, which lights on « moteur » (the glass feels nothing: its motor does) ──
  const toDoor = t.sent - 0.5; // in the breath 2.92–3.44
  const door0 = { ...VIEW.motorIn, tx: 75, ty: 98, tz: -50, d: 150, az: -70, el: -8, fov: 40, shift: -100, drift: 0 };
  cut(toDoor, SET.SCENE, door0, { ...STAGED, sun: 0.3, cabin: 0.55, slot: 0, hand: 0, handAt: 0, pinch: 0, xray: 0.8, glass: low, rpm: 0, gap: 12, amps: 0.45, ref: 0.45, press: 0.5 });
  path([
    [toDoor, door0],
    [t.moteur + 0.4, { tx: 74, ty: 66, tz: -44, d: 90, az: -87, el: 8, shift: -40 }], // the motor, lit, in the middle (retouche brouillon: one glide, no waypoint on the way down — qa 4.7)
    [t.moteur + 1.25, { d: 82, az: -93, el: 10, shift: -40 }],
  ], { from: "go", to: "go" });
  st(t.moteur - 0.06, 0.3, { litMotor: 1 }, "power2.out"); // « Son moteur t'a senti »
  punch(t.moteur + 0.04, 0.05);
  chip("chip-moteur", null, 96, 470, t.moteur - 0.04, t.moteur + 1.25);

  // ── « Sauf que tout dépend de ton autre doigt : celui du bouton » — CUT on the armrest, your index on the switch ──
  const toSwitch = t.moteur + 1.5; // in the breath 6.04–6.72
  const sw0 = { ...VIEW.switch, d: 44, az: -126, el: 24, shift: -60 };
  cut(toSwitch, SET.SCENE, sw0, { ...STAGED, slot: 0, hand: 1, handAt: 1, pinch: 0, xray: 0, glass: low, rpm: 0, press: 0, litMotor: 0 });
  path([[toSwitch, sw0], [t.doigt - 0.1, { d: 40, az: -128, el: 26 }]], { from: "go", to: "go" });
  // retouche brouillon (qa: still from 7.0 to 9.5): a CUT in on « doigt », the switch close; the finger takes it on the word
  const sw1 = { ...VIEW.switch, d: 29, az: -134, el: 30, shift: -20 };
  cut(t.doigt - 0.1, SET.SCENE, sw1, {});
  shot(t.doigt - 0.1, t.scene - 0.15 - (t.doigt - 0.1), { d: 26.5, az: -138, el: 31 }, "sine.inOut");
  st(t.doigt, 0.3, { press: 0.15 }, "power2.out"); // « ton autre doigt »: it rests on the switch, the rocker gives a little
  st(t.bouton - 0.04, 0.22, { press: 0.5 }, "power3.out"); // the finger pulls it to its first notch, on « bouton »
  chip("chip-bouton", null, 96, 470, t.bouton - 0.3, t.scene - 0.3);

  // ── the scene: « Derrière, ton enfant s'agenouille sur son bouton, bras dehors » — CUT to the rear bench ──
  const gapG = (cm) => glassAt(WRIST_LOW - cm); // the glass whose edge stands `cm` under the child's wrist
  const toKid = t.scene - 0.12; // in the breath 9.32–10.07
  const kid0 = { ...VIEW.kid, d: 74, az: -64 };
  cut(toKid, SET.SCENE, kid0, { ...STAGED, slot: 1, hand: 0, kid: 1, kneel: 0.35, arm: 0.15, wrist: 0, pinch: 0, xray: 0, press: 0, glass: gapG(20), gap: 20, rpm: 0, amps: 0.45 });
  path([
    [toKid, kid0],
    [t.appuie, { d: 69, az: -59, el: 3 }],
    [t.glace - 0.1, { tx: 70, ty: 116, tz: 53, d: 74, az: -53, el: 2, fov: 54 }], // « La glace monte… »: toward the window
    [t.poignet, { tx: 77, ty: 120, tz: 52, d: 82, az: -48, el: 0, fov: 45, shift: -60 }], // …the arm out, the wrist, the sun
    [t.tobench, { d: 76, az: -46, el: 0 }],
  ], { from: "go", to: "go" });
  st(t.genou - 0.04, 0.75, { kneel: 1 }, "sine.inOut"); // « s'agenouille »
  st(t.appuie - 0.06, 0.18, { press: 1 }, "power3.out"); // the knee drives the switch to its second notch, on « bouton »
  st(t.appuie, 0.3, { rpm: 0.9 }, "power2.out"); // …and the glass starts up
  st(t.bras - 0.04, 0.6, { arm: 1 }, "sine.inOut"); // « bras dehors »
  // the glass climbs (glass and « Écart » tween together, both linear: the header stays true to the picture)
  st(t.appuie, t.poignet - t.appuie, { glass: gapG(4), gap: 4 }, "none");
  st(t.poignet, t.tobench - t.poignet, { glass: gapG(2.5), gap: 2.5, rpm: 0.6 }, "sine.out");

  // ── « La glace monte vers son poignet » — the same move closes on the wrist ──
  st(t.poignet - 0.04, 0.35, { wrist: 0.6 }, "sine.out"); // the threat: the wrist turns signal on « poignet »
  punch(t.poignet, 0.06, { hold: 0.18, down: 0.4 });
  chip("chip-poignet", null, 96, 470, t.poignet - 0.1, t.tobench - 0.2);
}
