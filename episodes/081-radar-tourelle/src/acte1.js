// 01 · MENACE — accroche, promesse, scene (0 → `tobench`, 13.26 s). docs/081-actes.md › acte1.js, journal docs/journal/081-acte1.md
//   1  0      « Tu te fais flasher. Aucun éclair. »   the two cars rush at us, pass us on both sides: behind them the turret, dark
//   2  c1     « 135 euros, deux points en jeu. »      your car's face, caught in its frame
//   3  c2     « Deux voitures… la tienne. Comment il sait ? »   over the turret's shoulder, then against its head as they pass below
//   4  c3     « Tu doubles… Ton voisin… La tourelle doit trancher. »   one take: behind you, on to him, then, on « La
//             tourelle », the one that decides, the sun on it
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { reaim, lerp } from "@kit/direct.js";
import { VIEW, SET, STAGED, POSE0, FIRST, H, aim } from "./world.js";

/**
 * A pose from where the camera stands (cam) and what it looks at (to), aimed again at `near` cm of the camera: two keys of a
 * path then never send the aim across the set. `you`: the points are on the ROAD, the camera rides (`follow` 1).
 * `turn`: the azimuth the path is around (no jump from −180 to 180).
 */
function eye(cam, to, { near = 700, you = null, turn = 0, ...extra } = {}) {
  const p = reaim(aim(to, cam, extra), near);
  if (you != null) p.tz -= 100 * you;
  while (p.az - turn > 180) p.az -= 360;
  while (p.az - turn < -180) p.az += 360;
  return p;
}

export default function acte1({ D, world }) {
  const { tl, st, cut, path } = D;
  const CARS = world.voitures.A;
  const t = D.times({
    choc: "choc", eclair: "accroche:éclair", prix: "accroche:135", points: "accroche:points", promesse: "promesse", une: "promesse:une",
    tienne: "promesse:tienne", comment: "promesse:comment", scene: "scene", trop: "scene:vingt-cinq", voisin: "scene:voisin",
    limite: "scene:limite", tourelle: "scene:tourelle", trancher: "scene:trancher", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  // the cuts, each in a breath of the voice
  const c1 = t.prix - 0.1, c2 = t.promesse - 0.16, c3 = t.scene - 0.18, c4 = t.tourelle - 0.2;

  // 1 — they come, faster than we back away; the frame searches, then clamps on « flasher »; then they are gone, and nothing lit
  const Y1 = -62, youIn = (at) => lerp(FIRST.you, Y1, at / c1), HEADC = H(0, -6, 0);
  st(0, c1, { you: Y1, him: Y1 - 0.6 }, "none");
  path([
    [0, POSE0],
    [0.36, { ...POSE0, tx: -112, ty: 54, tz: 262, d: 880, az: -173, el: 1.2, shift: -138 }], // the car is on us from the very first frames
    [t.choc + 0.06, { ...POSE0, tx: -158, ty: 66, tz: 240, d: 740, az: -180, el: 2, shift: -120 }],
    [t.eclair, eye([40, 150, -4250], HEADC, { you: youIn(t.eclair), turn: -170, fov: 40 })],
    [c1, eye([150, 190, -3650], HEADC, { you: youIn(c1), turn: -170, near: 500, fov: 32 })],
  ]);
  st(t.choc - 0.04, 0.08, { lock: 1 }, "power3.out");
  D.punch(t.choc, 0.06, { hold: 0.1, down: 0.25 });
  st(t.choc + 0.24, 0.1, { frameYou: 0 }, "none");

  // 2 — what it costs, on you
  const face = (cam, to) => eye(cam, to, { turn: -170, near: 600, fov: 40, shift: -30 });
  const f0 = face([-420, 36, -760], [-185, 74, -60]);
  cut(c1, SET.ROAD, f0, { ...STAGED, follow: 1, frameYou: 1, lock: 1, guilt: 1, you: -66, him: -61 });
  path([
    [c1, f0],
    [t.points, face([-300, 44, -700], [-178, 78, -60])],
    [c2, face([-150, 60, -610], [-172, 84, -60])],
  ]);
  st(c1, c2 - c1, { you: -92, him: -86 }, "none");

  // 3 — two cars, one kept; then the head itself, while they pass behind it
  const over = (cam, to, near, fov) => eye(cam, to, { turn: 170, near, fov });
  const o0 = over([495, 462, -3060], [420, 70, 1500], 700, 37);
  cut(c2, SET.ROAD, o0, { ...STAGED, frameYou: 1, frameHim: 1, you: 26, him: 27, fz: 200, fs: 900 });
  path([
    [c2, o0],
    [t.une, over([540, 415, -2985], [125, 70, 440], 620, 33)],
    [t.tienne + 0.25, over([585, 400, -2940], [-150, 75, -260], 580, 27)],
    [t.comment + 0.15, over([740, 420, -2830], H(-20, 0, 0), 520, 34)],
    [c3, over([830, 390, -2740], H(-8, -4, 0), 440, 34)],
  ]);
  st(c2, t.tienne - c2, { you: -4, him: -3 }, "none");
  st(t.tienne, c3 - t.tienne, { you: -30, him: -25 }, "none");
  st(t.une, 0.3, { lock: 1 }, "power3.out");
  st(t.tienne - 0.06, 0.16, { frameHim: 0 }, "none");
  st(t.tienne - 0.04, 0.1, { guilt: 1 }, "power3.out");
  st(t.comment - 0.1, 0.15, { frameYou: 0 }, "none");
  D.punch(t.tienne, 0.06, { hold: 0.12, down: 0.35 });

  // 4 — you overtake; on to him; then, in the breath, the one that decides, already big
  const Y4 = [50, 14], X4 = [45.5, 17.5];
  const r0 = eye([-330, 62, 1000], [-110, 80, 100], { fov: 44, shift: -60 });
  cut(c3, SET.ROAD, r0, { ...STAGED, follow: 1, blink: 1, you: Y4[0], him: X4[0], fs: 500 });
  path([
    [c3, r0],
    [t.trop + 0.3, eye([-190, 58, 900], [-125, 90, 0], { fov: 43, shift: -90 })],
    [t.voisin + 0.05, eye([80, 78, 960], [158, 84, 100], { fov: 42, shift: -40 })],
    [t.limite - 0.1, eye([210, 105, 1120], [192, 96, 200], { fov: 40, shift: -40 })],
    [c4, eye([262, 118, 1080], [190, 98, 200], { fov: 40, shift: -40, side: -45 })],
  ]);
  const DECIDES = { ...VIEW.head, d: 760, az: -88, el: -7, fov: 34, shift: 30 };
  cut(c4, SET.ROAD, DECIDES, { ...STAGED, dark: -0.6, fx: H()[0], fy: H()[1], fz: H()[2], fs: 90 });
  path([[c4, DECIDES], [t.trancher + 0.1, { ...DECIDES, az: -60, d: 560, el: -6, shift: 10 }], [t.tobench, { ...VIEW.head, shift: -25 }]]);
  st(t.trancher - 0.1, t.tobench - t.trancher, { dark: 0 }, "sine.inOut"); // the closer, the less light: the panes stay black
  st(c3, t.tobench - c3, { you: Y4[1], him: X4[1] }, "none");
  keyFigure(tl, { at: t.trop + 0.1, hideAt: t.voisin - 0.1, value: 25, count: 0.3, unit: "de trop", kicker: "Limite 90", tone: "signal" });
  D.punch(t.trop, 0.06);
  st(t.voisin, 0.25, { frameHim: 1, lock: 1 }, "power2.out");
  D.chip("chip-lui", CARS.frameHim, -110, -190, t.limite - 0.12, c4 - 0.13);
  D.punch(t.trancher + 0.05, 0.05);
}
