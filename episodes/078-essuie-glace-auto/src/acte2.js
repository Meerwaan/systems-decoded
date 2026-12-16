// 02 · AUTOPSIE — ouvre, eclate; tobench (13.56) → toprincipe (24.76). docs/078-actes.md › acte2.js, docs/078-actes-maj.md.
//
// « Alors… »: a cut on the sensor whole, behind the mirror (gone), three quarters from below inside: plain, lit by the
// autopsy's two spots on the dimmed bay, a slow push that is not a still. « …on l'ouvre. »: on « ouvre » the stack comes
// apart along the glass's normal into the cabin — cover, board (it turns over), optic block, adhesive, 0.09 apart
// (capteur.js owns each part's power3.out and delay: `explode` runs "none") — and the camera PUSHES into the cascade,
// exploded (d 46) → explodedClose (d 39, az −74), sine.out 1.2 s. « Le capteur de pluie : » a slow orbit round the open
// stack, its label. Then ONE move, from the board to the photodiode (D.path): « des diodes tirent » close on the board,
// the beam's head leaves; « une colle optique le fait entrer dans ton verre »: the stack closes, the glass opens in
// section, the camera swings to the side of the adhesive, the beam enters the glass; « Il ricoche dehors… » it follows
// the head up the glass, bounce after bounce; « …et revient au cœur : une photodiode » down to it, lit veille. Act 2b cuts
// on the first bounce (coupeLow): the match is the beam.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, LOOK } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses (complete where a cut opens, else only what changes along the path) ── */
// « Alors… »: a little back and to the front of `exploded` — the push toward it is slow (it moves, it is not a still)
// (aimed between the shut sensor and the open stack's middle: the pieces come toward the lens as it pushes in)
// (retouche 15/12: the shut sensor ≈ 40 % high left → ≥ 50 %, centred in 440–1160: closer, longer lens, lower; the
// close-up's dof on every pose of the opening; the camera now really pushes through the cascade, d 43.5 → 42 → 41)
const WHOLE = { ...VIEW.exploded, ...T(0, 130.4, -53.8), d: 45, az: -63, el: -27, roll: -6, fov: 30, shift: 60, dof: LOOK.dof };
// the push's two ends: the open stack laid on a diagonal (a dutch roll: the axis of the stack, the glass's normal, is
// nearly vertical — rolled 25° it spans ≥ 60 % of the width and still fits between the header and the captions)
const PUSH0 = { ...VIEW.exploded, ...T(0, 130.1, -53.6), d: 43.5, az: -65, el: -26, roll: -8, fov: 30.5, shift: 70, dof: LOOK.dof };
// (az −74 → −62: from −74 a dark « rod » of the car crossed the cascade, bottom right — planche retouche/rod5)
const OPEN = { ...VIEW.explodedClose, d: 42, az: -62, roll: -25, shift: 230, dof: 5 };
// « Le capteur de pluie : » the open stack, a slow orbit that keeps turning toward the board's side
const ORBIT = { ...OPEN, d: 41, az: -58, el: -23, roll: -22, shift: 225 }; // (−66 → −58: the orbit goes on the same way from −62)
// the cut before « une colle optique » (retouche 15/12: the board → the adhesive swung 103 °/s at 19 s): the glass's
// section from the side, a little back from GEL; the path pushes in to it
const GEL0 = { ...VIEW.coupe, ...T(0, 131.5, -54.7), d: 16, az: -80, el: -12, dof: 0, shift: 210 };
// the board, close: its diodes, the photodiode at its other end (explode 1)
// (VIEW.board at d 15 lays the board across the whole frame, its diodes under the captions: back off, aim at the diodes' end)
const BOARD = { ...VIEW.board, ...T(0, 123.9, -51.3), d: 22, shift: -60 };
const BOARD2 = { ...T(0, 124.2, -51.0), d: 20, az: -54, el: -29, shift: -40 };
// the adhesive in section (capteur journal: the beam enters the glass at coupe 0.6)
const GEL = { ...T(0, 131.6, -54.6), d: 13, az: -84, el: -10, dof: 0, shift: 230 }; // the entry point above the captions
// the zigzag: the first bounce (0, 131.46, −55.81) → the last outer one (0, 132.92, −53.19)
const RIC0 = { ...T(0, 131.8, -54.9), d: 12.5, az: -90, el: -6, shift: 140 };
const RIC1 = { ...T(0, 132.45, -53.6), d: 12, az: -82, el: -3, shift: 60 };
// the photodiode (explode 0: world ≈ 0, 132.04, −51.79), from the side, a little below, the last bounce above it
const HEART = { ...T(0, 132.25, -52.5), d: 10, az: -76, el: -13 };
const HEART2 = { ...T(0, 132.15, -52.3), d: 9, az: -70, el: -16 };

// the light (stage.focus): round the open stack (its middle ≈ 5 cm into the cabin), then round the glass
const L_STACK = { fx: 0, fy: 127.4, fz: -51.9, fs: 14 };
const L_GLASS = { fx: 0, fy: 131.6, fz: -54.0, fs: 8 };

export default function acte2({ D }) {
  const { st, shot, cut, path, punch, chip } = D;
  const t = D.times({
    tobench: "tobench", ouvre: "ouvre", explode: "explode",
    capteur: "eclate:capteur", pluie: "eclate:pluie", des: "eclate:des", diodes: "diodes", tirent: "eclate:tirent",
    une: "eclate:une", colle: "colle", entrer: "eclate:entrer", verre: "eclate:verre", ricoche: "ricoche",
    revient: "eclate:revient", coeur: "coeur", photodiode: "photodiode", toprincipe: "toprincipe",
  });
  setAct(D.tl, 2, t.ouvre);

  /* ───────────── « Alors… » — the sensor whole, plain, lit; a slow push ───────────── */
  // the whole state: the bay dimmed (the autopsy's spots on), the glass calm behind (wet ≤ 0.25, flood 0), the stack shut.
  // `wipe` is not set: the wipers stay parked where act 1 left them, the header's « Balayages » carries on.
  cut(t.tobench, SET.SCENE, WHOLE, {
    ...BENCHED, explode: 0, coupe: 0, beam: 0, angle: 0, drop: 0, leak: 0, seen: 1, gauge: 0, ecu: 0, wire: 0,
    cowl: 0, motor: 0, wet: 0, flood: 0, foam: 0, mist: 0.15, clock: -1.74, ...L_STACK, // retouche 2: wet 0, foam 0 (no beads, no bubbles behind the stack)
    // retouche 15/12: a calmer ground (grey strips blurred, white sky):
    // the bay lower, the brushes slow (set on the cut only: `spin` multiplies time, a tween would whip them)
    bay: 0.25, spin: 0.35,
    // retouche 2 du 15/12: the dark rod that crossed the cascade bottom right is the car's body behind the glass (it went
    // with `xray`): the body in X-ray for the opening and the board only (the bay is hidden there: nothing else shows)
    xray: 1,
  });
  // into the push already moving (sine.in): on « ouvre » the camera leans in harder
  shot(t.tobench, t.explode - t.tobench, PUSH0, "sine.in");

  /* ───────────── « …on l'ouvre. » — the cascade on the word, the camera pushes in ───────────── */
  st(t.explode, 1.1, { explode: 1 }, "none");
  shot(t.explode, 1.2, OPEN, "sine.out");

  /* ───────────── « Le capteur de pluie : » — the open stack, a slow orbit, its name ───────────── */
  const orbitFrom = t.explode + 1.2;
  const toBoard = t.des - 0.06; // the cut sits a few frames before « des diodes »
  path([[orbitFrom, OPEN], [toBoard, ORBIT]], { from: "rest", to: "go" });
  chip("chip-capteur", null, 560, 446, t.capteur, toBoard - 0.14); // the empty corner of the diagonal, top right
  punch(t.pluie, 0.06, { hold: 0.12, down: 0.38 }); // let go before the cut (17.18 < 17.25)

  /* ───────────── one move: the board → the adhesive → the zigzag → the photodiode ───────────── */
  cut(toBoard, SET.SCENE, BOARD, {});
  path([[toBoard, BOARD], [t.une - 0.08, BOARD2]], { from: "go", to: "go" });
  cut(t.une - 0.08, SET.SCENE, GEL0, { xray: 0 }); // a few frames before « une colle » (the body solid again)
  path([
    [t.une - 0.08, GEL0],
    [t.entrer - 0.2, GEL],
    [t.ricoche - 0.08, RIC0],
    [t.revient - 0.05, RIC1],
    [t.photodiode - 0.3, HEART],
    [t.toprincipe, HEART2],
  ], { from: "go", to: "go" });
  // « des diodes tirent de l'infrarouge » — the beam's head leaves the emitters
  chip("chip-diodes", null, 96, 446, t.diodes - 0.04, t.une - 0.22);
  st(t.tirent - 0.06, 0.55, { beam: 0.12 }, "sine.out");
  // « une colle optique le fait entrer dans ton verre » — the stack closes, the glass opens in section, the beam goes in
  st(t.une - 0.28, 0.6, { explode: 0 }, "none");
  st(t.une - 0.1, 0.7, { coupe: 1 }, "sine.inOut");
  st(t.une - 0.1, 1.0, L_GLASS, "sine.inOut");
  chip("chip-colle", null, 96, 446, t.colle, t.ricoche - 0.26);
  st(t.entrer - 0.16, t.verre - t.entrer + 0.2, { beam: 0.3 }, "sine.inOut");
  punch(t.verre, 0.06);
  // « Il ricoche dehors… » — bounce after bounce, up the glass
  st(t.ricoche - 0.08, t.revient - t.ricoche - 0.02, { beam: 0.85 }, "none");
  // « …et revient au cœur : une photodiode » — back down to it, lit
  st(t.revient - 0.1, t.coeur - t.revient + 0.12, { beam: 1 }, "sine.out");
  chip("chip-coeur", null, 96, 446, t.photodiode - 0.18, t.toprincipe - 0.16);
  punch(t.photodiode, 0.06, { hold: 0.18, down: 0.45 });
}
