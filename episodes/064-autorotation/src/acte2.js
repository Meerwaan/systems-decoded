// 02 · AUTOPSIE — « …on l'ouvre. » and the exploded chain (tobench → toprincipe).
//
// Act 1 leaves the system alone inside the glass helicopter, time stopped (VIEW.system). The cut puts the same chain on
// the bench at the same place of the picture (benchCut); on « on » it comes apart and the camera pulls back with it to
// the whole exploded view. Then, cut on the lever (the lightest part, on its halo) — « Ton levier, le pas collectif » :
// it goes up, and down. One move follows the linkage up to the rotor head: « toutes les pales » light up, and on
// « d'un coup » the lever drops — the three blades flatten together (read on the right blade, seen from az −70). Down the
// mast to the gearbox (« la boîte de transmission »), along the shaft to the engine (« ton moteur »), and back to what
// lies between them: the freewheel, cut open, its rollers wedged and glowing veille — « la roue libre », the heart.
// The maquette turns slowly all act long (`rotor`, linear: the freewheel's rings turn with it, their marks in line —
// it drives). The header's clock stays where act 1 stopped it. Act 2b cuts to the scene at toprincipe.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, BENCHCUT_ORIGIN, BENCH } from "./world.js";

const [BX, BY, BZ] = BENCH.at;
/** A point of the system's frame, on the bench. */
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY, tz: z + BZ });
/** The light around a point of the system's frame, on the bench. */
const L = (x, y, z, fs) => ({ fx: x + BX, fy: y + BY, fz: z + BZ, fs });

// the whole chain apart: wider than VIEW.exploded, so that the lever stays above the captions
const EXPLODED = { ...VIEW.exploded, d: 1450, el: 26, shift: 40 }; // (retouche: at d 1300 shift 80 the blades rose into the header)
// the close-ups ON THE EXPLODED chain (docs/journal/064-model.md « Poses qui cadrent »)
const CL = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: VIEW.leverBench.dof };
const LEVER = { ...CL, ...B(-118, 77, 37), d: 230, az: -50, el: 24, shift: 40, dof: 0 }; // dof 0: « Pas collectif » read blurred
const LEVER_B = { ...LEVER, d: 215, az: -44, el: 21 };
// low, almost level with the disc: lever up, the blades show their faces; lever down, they turn edge-on (all three)
const HEAD = { ...CL, ...B(0, 375, 0), d: 400, az: -70, el: 6, shift: 30 };
const HEAD_B = { ...HEAD, d: 380, az: -76, el: 4 };
// el 34: looking down the mast foreshortens it (at el 18 it climbed through the header)
const BOX = { ...CL, ...B(0, 230, 0), d: 660, az: -40, el: 34, shift: -40 };
const BOX_B = { ...BOX, d: 625, az: -34, el: 32 };
const ENGINE = { ...CL, ...B(200, 220, 0), d: 420, az: -30, el: 16, shift: 130 };
const WHEEL = { ...CL, ...B(74, 257, 72), d: 215, az: -40, el: 14, shift: 40 };
const WHEEL_B = { ...WHEEL, d: 200, az: -46, el: 15 };

/** The maquette's slow turn: `rotor` (turns) at a film instant — 0.02 (the pitch reads on the right blade) at `zero`. */
const SPIN = 0.03;

export default function acte2({ D, co, world }) {
  const { tl, st, shot, path, punch } = D;
  const A = world.system.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    eclate: "eclate", levier: "eclate:levier", collectif: "eclate:collectif", change: "eclate:change",
    pales: "eclate:pales", coup: "eclate:coup", sous: "eclate:Sous", boite: "eclate:transmission",
    entre: "eclate:Et", moteur: "eclate:moteur", roue: "eclate:roue", eclateEnd: "eclate$",
    toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.ouvre);
  const rotorAt = (time) => 0.02 + SPIN * (time - (t.pales + t.coup) / 2);

  /* ───────────── « …on l'ouvre. » — the same chain on the bench, in place; on « on » it comes apart ───────────── */
  const bench = benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: VIEW.system, origin: BENCHCUT_ORIGIN,
    state: {
      ...BENCHED, lever: 0.55, rotor: rotorAt(t.tobench), nr: 1, n2: 1, slip: 0, clutch: 1, clock: 1.2, vz: 2,
      explode: 0, section: 0, gauge: 0,
    },
  });
  // the maquette turns slowly, the whole act (its freewheel turns with it, engaged)
  st(t.tobench, t.toprincipe - t.tobench, { rotor: rotorAt(t.toprincipe) }, "none");
  st(t.explode, 0.9, { explode: 1 }, "power2.out");
  const cutLever = t.levier - 0.2;
  shot(t.tobench + 0.02, cutLever - (t.tobench + 0.02), EXPLODED, "sine.out", bench.d);
  st(t.tobench + 0.02, 0.9, { fs: 420 }, "sine.out");

  /* ───────────── « Ton levier, le pas collectif, » — cut on the lever: it goes up, and down ───────────── */
  D.cut(cutLever, null, LEVER, { ...L(-118, 77, 37, 150), litLever: 1 });
  st(t.collectif - 0.25, 0.45, { lever: 0.85 }, "sine.inOut");
  st(t.collectif + 0.25, 0.45, { lever: 0.55 }, "sine.inOut");
  const cLever = co.add({ title: "Pas collectif", x: 140, y: 470, tone: "system", anchor: A.grip });
  cLever.show(tl, t.collectif - 0.2);
  cLever.hide(tl, t.change + 0.1);

  /* ───────────── « change l'angle de toutes les pales d'un coup. » — up the linkage to the head; the blades flatten together ───────────── */
  // one move from the lever to the end of the shaft, through every part the voice names, never stopping on one
  // (retouche 04/12) four cuts where the one move went too fast (« heurté » 23.1 lever → head; 27.0 box → engine,
  // a blur): on « de toutes les pales », on « moteur », on « la roue »
  const kHead = t.pales - 0.5;
  const kEngine = t.moteur - 0.12;
  const kWheel = t.roue - 0.2;
  path([
    [cutLever, LEVER],
    [t.change, LEVER_B],
    [kHead, { ...LEVER_B, d: 205 }],
  ], { from: "rest" });
  D.cut(kHead, null, HEAD, L(0, 375, 0, 400));
  // and a cut on « Sous elles » (the move down the mast to the box read « heurté » 24.8)
  const kBox = t.sous - 0.1;
  path([
    [kHead, HEAD],
    [kBox, HEAD_B],
  ]);
  D.cut(kBox, null, BOX, {});
  path([
    [kBox, BOX],
    [kEngine, BOX_B],
  ]);
  D.cut(kEngine, null, ENGINE, {});
  path([
    [kEngine, ENGINE],
    [kWheel, { ...ENGINE, d: 400 }],
  ]);
  D.cut(kWheel, null, WHEEL, {});
  path([
    [kWheel, WHEEL],
    [t.toprincipe, WHEEL_B],
  ]);
  st(t.change + 0.2, 0.4, { litLever: 0 }, "sine.inOut");
  st(t.pales - 0.12, 0.3, { litBlades: 1 }, "sine.out");
  const cBlades = co.add({ title: "Pales", x: 140, y: 460, tone: "system", anchor: A.head });
  cBlades.show(tl, t.pales - 0.12);
  // the full stroke, so the blades' angle reads: up on « l'angle » (they twist up), down on « d'un coup » (flat, all three)
  st(t.change + 0.3, 0.6, { lever: 1 }, "sine.inOut");
  st(t.coup - 0.06, 0.4, { lever: 0 }, "power2.out");
  cBlades.hide(tl, t.sous - 0.05);

  /* ───────────── « Sous elles, la boîte de transmission. » — down the mast ───────────── */
  st(t.sous, t.boite - 0.1 - t.sous, L(0, 230, 0, 260), "sine.inOut");
  st(t.sous, 0.3, { litBlades: 0 }, "sine.inOut");
  st(t.boite - 0.15, 0.3, { litBox: 1 }, "sine.out");
  const cBox = co.add({ title: "Transmission", x: 140, y: 460, tone: "system", anchor: A.box });
  cBox.show(tl, t.boite - 0.12);
  cBox.hide(tl, t.entre - 0.05);

  /* ───────────── « Et entre elle et ton moteur… la roue libre. » — along the shaft to the engine, back to the heart ───────────── */
  st(t.entre, t.moteur - t.entre, L(200, 220, 0, 300), "sine.inOut");
  st(t.entre, 0.3, { litBox: 0 }, "sine.inOut");
  st(t.moteur - 0.12, 0.3, { litEngine: 1 }, "sine.out");
  const cEngine = co.add({ title: "Moteur", x: 940, y: 520, align: "end", tone: "system", anchor: A.engine });
  cEngine.show(tl, t.moteur - 0.12);
  cEngine.hide(tl, t.roue - 0.34);
  st(t.roue - 0.5, 0.4, { litEngine: 0 }, "sine.inOut");
  st(t.roue - 0.5, t.roue - (t.roue - 0.5), L(74, 257, 72, 60), "sine.inOut");
  // the freewheel opens on its word: the rings, the rollers wedged between them, veille
  st(t.roue - 0.3, 0.45, { section: 1 }, "sine.inOut");
  st(t.roue - 0.1, 0.3, { litWheel: 1 }, "sine.out");
  punch(t.roue, 0.06);
  const cWheel = co.add({ title: "Roue libre", x: 140, y: 470, tone: "system", anchor: A.wheel });
  cWheel.show(tl, t.roue - 0.12);
  cWheel.hide(tl, t.toprincipe - 0.3);

}
