// 01 · MENACE — the hook, the promise, the scene (0 → tobench). From POSE0 and FIRST, no cut on the first frame.
//
// THE HOOK (0 → 3.6). Low in the col's grass, the AS350 solid and lit, coming down toward us, smoke at the cowling, the
// disc turning: it moves by itself from frame 1 (the rotor, the slide along the col — alt −0.26 m/s, travel +0.62 m/s,
// the rates fin.js lands the loop on). « lâche » : a puff at the cowling (blast), the header starts: T+ ticks, the
// descent climbs to 8 m/s — « ne tombe pas comme une pierre » : 8, not a stone (punch on « pas »).
// THE PROMISE. Cut into the bubble, on the lever and the pilot's left hand (the airframe to glass): « baisser » — a ghost
// of the lever and its veille arrow show the gesture to come, the lever itself has not moved; « Levier ». Cut low beside
// the skids: « le sol » — the ground comes up at them, its lines turn signal; « avec quoi ? » — it stops (punch).
// THE SCENE, a cut every 1.7 to 3 s. Back to the cruise (alt 450, the header restarts at T+0 : the engine has just quit):
// the four through the rear-left windows (« trois passagers ») → straight down past the rotor at the mountain
// (« à 2 000 mètres », giant figure) → the rotor head (« ralentit » : the disc turns signal, punch) → a cut back on the lever,
// in the glass airframe, the promise's frame again (« une à deux secondes », giant
// figure ; the ghost again on « baisser »; punch on « levier »). tosystem: the clock stops, the rotor almost stops
// (it still turns), the camera pulls back to VIEW.system — act 2 cuts to the bench from there.
// The header: clock 0 → 0.4 in the hook, 0 → 1.2 in the scene (signal: n2 0.7, lever up); descent 2 → 8 in the hook,
// 2 in the cruise (act 2 sets 2 on the bench).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { FIRST, POSE0, VIEW, STAGED, SYSTEM, turnsOver, NR_LOW } from "./world.js";

const [CX, CY, CZ] = SYSTEM.centre;
/** The loop's rates (fin.js copies them: SINK, FLY): the hook's descent and slide, m/s of film. */
const SINK = 0.8;
const FLY = 3.5; // (retouche 04/12: 0.26 / 0.62 did not move the first half-second — 1.2 vs 9.8 on the 015)

const P = { fov: 30, side: 0, roll: 0, drift: 0.3, dof: 0 };
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
// the lever and the left hand, through the bubble (the airframe in glass: the windscreen post would blur over the lens)
const LEVER = { ...P, ...T(-118, 82, -8), d: 210, az: -80, el: 40, fov: 30, shift: -20, dof: 0 }; // dof 0: the glass blurred the hand
// low beside the skids, the ground coming up under them (the camera stays above the grass down to alt 2.4)
const GROUND = { ...P, ...T(-40, 40, 0), d: 1250, az: -60, el: 10, fov: 44, shift: 80 }; // el 10: the ground reads as a surface
// the four through the rear-left windows: VIEW.cabin a little further (at 620 the white airframe fills the frame)
// el 5: the camera under the disc (y 300) — at el 20 each blade crossed the lens, 4.5 stray frames a second
const CABIN = { ...VIEW.cabin, d: 900, el: 5, shift: 140 }; // d 900: the white airframe burnt the frame at 780
// the rotor head from outside the disc, long lens: at d 420 the near blade swept the lens (« heurté » 29.7)
const HEAD = { ...VIEW.head, d: 900, fov: 18, el: 20 };
// « Alors… » : a cut outside the disc (the pull-back from the lever crossed the blades' plane: 18.67), a slow push to VIEW.system
const PRESYS = { ...VIEW.system, d: 1150, shift: 60 };
// straight down past the helicopter at the mountain, the helicopter under the giant figure
const ABOVE = { ...P, ...T(-30, 120, 0), d: 1700, az: -55, el: 74, fov: 48, shift: -150 };
// (retouche 04/12) inside the cabin, the airframe solid: the pilot's solid left hand closed on the grip (in the glass
// airframe the hand was glass too — only the lever floated)
const LEVER_IN = { ...LEVER, d: 70, fov: 40, shift: 0 };
// the lever again, a little wider and lower in the frame: under the giant figure « 1 à 2 secondes »
const LEVER_IN_WIDE = { ...LEVER_IN, d: 92, shift: -70 };

export default function acte1({ D, world, co }) {
  const { tl, st, now, path, cut, punch } = D;
  const A = world.system.A;
  const t = D.times({
    lache: "accroche:lâche", pas: "accroche:pas",
    promesse: "promesse", baisser: "promesse:baisser", levier: "promesse:levier", mais: "promesse:Mais",
    sol: "promesse:sol", quoi: "promesse:quoi",
    scene: "scene", sous: "scene:Sous", montagne: "scene:montagne", deux: "scene:deux", au: "scene:Au",
    ralentit: "scene:ralentit", une: "scene:une", baisser2: "scene:baisser", levier2: "scene:levier",
    tosystem: "tosystem", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  const cut1 = t.promesse - 0.1; //  the lever
  const cut2 = t.mais - 0.1; //      the skids and the ground
  const cut3 = t.scene - 0.1; //     the cabin, in cruise
  const cut4 = t.sous - 0.1; //      the mountain below
  const cut5 = t.au - 0.1; //        the rotor head

  /* ───────────── the rotor never stops in the air: rotor grows with nr, in the same tweens ───────────── */
  const slow0 = cut5; //               nr starts to sag on the head shot
  const slow1 = t.ralentit - 0.04; //  … and crosses NR_LOW at once on « ralentit »
  const NR_SAG = 0.9;
  const NR_LOWED = 0.86;
  let R = turnsOver(1, 1, slow0);
  // (retouche 04/12) in the lever shot (cut1 → cut2) the rotor is out of frame but a blade's shadow swept the grip
  // (4.07: one dark frame) — held there on a blade angle whose shadow misses the cabin (a whole third of a turn: 6.0
  // read clean at 4.07); it picks up its exact phase at cut2, where it is seen again
  st(0, cut1, { rotor: turnsOver(1, 1, cut1) }, "none");
  now(cut1, { rotor: Math.round(turnsOver(1, 1, cut1) * 3) / 3 });
  now(cut2, { rotor: turnsOver(1, 1, cut2) });
  st(cut2, slow0 - cut2, { rotor: R }, "none");
  R += turnsOver(1, NR_SAG, slow1 - slow0);
  st(slow0, slow1 - slow0, { rotor: R, nr: NR_SAG }, "none");
  st(slow1, 0.06, { nr: NR_LOWED }, "none");
  R += turnsOver(NR_LOWED, NR_LOWED, t.tosystem - slow1);
  st(slow1, t.tosystem - slow1, { rotor: R }, "none");
  // time stops: the rotor slows to a crawl (the blades read one by one) but still turns
  st(t.tosystem, t.tobench - t.tosystem, { rotor: R + 0.16 }, "sine.out");
  if (NR_LOWED >= NR_LOW) throw new Error("acte1: nr must cross NR_LOW on « ralentit »");

  /* ───────────── 0 → cut1 · « Ton moteur lâche. Et ton hélico ne tombe pas comme une pierre. » ───────────── */
  // the slide along the col and the descent, at the loop's rates, to the cut into the ground shot
  st(0, cut2, { alt: FIRST.alt - SINK * cut2, travel: FLY * cut2 }, "none");
  // (retouche 04/12) the camera stays behind on the col while the helicopter slides and sinks past it, then follows: the
  // aim moves with the ground (+x with travel, +y as alt falls), so from frame 1 it is the HELICOPTER that moves in the
  // frame (the first half-second read 1.2 of motion; the 015: 9.8); from 0.6 s the camera pans after it
  const HX = POSE0.tx;
  const HY = POSE0.ty;
  path([
    [0, POSE0],
    [0.6, { tx: HX + 85, ty: HY + 35, az: -37.4, el: -21.6, d: 945 }],
    [1.8, { tx: HX + 65, ty: HY + 48, az: -35.5, el: -20.5, d: 925 }],
    [cut1, { tx: HX + 25, ty: HY + 40, az: -32, el: -19, d: 895 }],
  ]);
  st(t.lache - 0.05, 0.08, { blast: 0.7 }, "power2.out");
  st(t.lache + 0.03, 0.26, { blast: 0 }, "power1.in");
  punch(t.lache, 0.05, { hold: 0.18, down: 0.5 });
  st(t.lache, t.quoi - t.lache, { clock: 0.4 }, "none");
  st(t.lache + 0.1, 1.7, { vz: 8.4 }, "sine.inOut");
  punch(t.pas, 0.06);

  /* ───────────── cut1 · « Pour ça, ta main gauche doit baisser un levier. » ───────────── */
  cut(cut1, null, LEVER_IN, { skin: 1, crew: 1, litLever: 1, ghost: 0, ghostAt: 0.55, fx: -118, fy: 82, fz: -8, fs: 150 });
  path([
    [cut1, LEVER_IN],
    [cut2, { az: -76, el: 38, d: 64 }],
  ]);
  st(t.baisser - 0.5, 0.3, { ghost: 1 }, "power2.out");
  st(t.baisser - 0.08, 0.5, { ghostAt: 0 }, "sine.inOut");
  punch(t.baisser, 0.05);
  const cLever = co.add({ title: "Levier", x: 140, y: 470, tone: "system", anchor: A.grip });
  cLever.show(tl, t.levier - 0.22);
  cLever.hide(tl, cut2 - 0.3);

  /* ───────────── cut2 · « Mais sans moteur… le sol, tu le freines avec quoi ? » ───────────── */
  cut(cut2, null, GROUND, { skin: 1, crew: 1, litLever: 0, ghost: 0, fx: CX, fy: CY, fz: CZ, fs: 900 });
  path([
    [cut2, GROUND],
    [t.quoi, { az: -53, el: 8, d: 1000 }],
  ], { to: "rest" });
  // the ground comes up at the skids, faster and faster; on « quoi » it stops
  st(cut2, t.quoi - cut2, { alt: 2.4, travel: FLY * cut2 + 0.6 * FLY * (t.quoi - cut2) }, "sine.in");
  st(t.sol - 0.05, 0.3, { threat: 1 }, "power2.out");
  punch(t.quoi, 0.06);

  /* ───────────── cut3 · « Avec toi, trois passagers. » — the cruise, the clock restarts ───────────── */
  cut(cut3, null, CABIN, {
    ...STAGED, alt: 450, travel: 0, nose: 0, smoke: 1, lever: 0.55, nr: 1, n2: 0.7, slip: 0, clutch: 1, clock: 0, vz: 2,
    ghostAt: 0.55,
  });
  path([
    [cut3, CABIN],
    [cut4, { az: 47, el: 8, d: 840 }],
  ]);
  st(cut3, t.tobench - cut3, { alt: 446, travel: 110 }, "none");
  st(cut3 + 0.5, t.levier2 - cut3 - 0.5, { clock: 1.2 }, "none");

  /* ───────────── cut4 · « Sous toi, la montagne, à deux mille mètres. » ───────────── */
  cut(cut4, null, ABOVE, {});
  path([
    [cut4, ABOVE],
    [cut5, { az: -47, el: 78, d: 1600 }],
  ]);
  keyFigure(tl, { at: t.deux - 0.12, hideAt: cut5 - 0.26, value: 2000, count: 0.5, unit: "mètres", kicker: "Sous toi, la montagne", tone: "ink" });

  /* ───────────── cut5 · « Au-dessus, ton rotor ralentit. » → « Une à deux secondes… pour baisser le levier. » ───────────── */
  cut(cut5, null, HEAD, { fx: 0, fy: 300, fz: 0, fs: 400 });
  const cut6 = t.une - 0.12; // back on the lever (the promise's frame, a rhyme), the clock running
  path([
    [cut5, HEAD],
    [cut6, { az: -48, el: 22, d: 860 }],
  ]);
  punch(t.ralentit, 0.06);
  // (a first try came down the mast in one move: half a second of glass seats and red lines — a cut reads better)
  cut(cut6, null, LEVER_IN_WIDE, { skin: 1, crew: 1, litLever: 0, ghost: 0, ghostAt: 0.55, fx: -118, fy: 82, fz: -8, fs: 160 });
  path([
    [cut6, LEVER_IN_WIDE],
    [t.levier2 - 0.05, { d: 82, az: -76, el: 38, shift: -55 }],
    [t.tosystem, { d: 86, az: -74, el: 37 }],
  ]);
  keyFigure(tl, { at: t.une - 0.04, hideAt: t.tosystem - 0.3, value: 2, count: 0, prefix: "1 à ", unit: "secondes", kicker: "Pour baisser le levier", tone: "signal" });
  now(t.baisser2 - 0.45, { ghostAt: 0.55, litLever: 1 });
  st(t.baisser2 - 0.45, 0.25, { ghost: 1 }, "power2.out");
  st(t.baisser2 - 0.08, 0.5, { ghostAt: 0 }, "sine.inOut");
  punch(t.levier2, 0.05);

  /* ───────────── tosystem → tobench · « Alors… » — the time stops; the whole chain in the glass helicopter ───────────── */
  cut(t.tosystem, null, PRESYS, { skin: 0, crew: 0.3 }); // the airframe back to glass: the chain reads
  path([
    [t.tosystem, PRESYS],
    [t.tobench, VIEW.system],
  ]);
  st(t.tosystem, 0.4, { ghost: 0 }, "power1.in");
  // the glass seats and people go first: the pull-back reads the chain, not the cabin
  st(t.tosystem, 0.5, { shell: 0.2, crew: 0.1 }, "sine.out"); // 0.2: the red glass washed the bottom
  st(t.tosystem, t.tobench - t.tosystem, { litLever: 0, fx: CX, fy: CY, fz: CZ, fs: 300 }, "sine.inOut");
}

