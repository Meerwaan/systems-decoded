// 02 · AUTOPSIE — ouvre, eclate (`tobench` 13.26 → `principe` − 0.18 = 22.10 s): THE TURRET OPENS. docs/081-actes.md › acte2.js
// Three shots, each one move that never settles: the head opens and we go into it · the echoes on the road · behind the lenses, the heart.
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, BENCHED, STAGED, aim, H } from "./world.js";

const mix = (a, b, k) => {
  const o = { ...b };
  for (const n in b) o[n] = n === "d" ? a.d * (b.d / a.d) ** k : a[n] + (b[n] - a[n]) * k;
  return o;
};
const turn = (p, az, el = 0, d = 1, more = {}) => ({ ...p, az: p.az + az, el: p.el + el, d: p.d * d, ...more });

export default function acte2({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({
    tobench: "tobench", explode: "explode", eclate: "eclate", lance: "eclate:lance", chaque: "eclate:chaque", voiture: "eclate:voiture",
    renvoie: "eclate:renvoie", camera: "eclate:caméra", projo: "eclate:projecteur", coeur: "eclate:cœur", calc: "eclate:calculateur", principe: "principe",
  });
  setAct(tl, 2, t.tobench);

  // « Alors… » the head, whole, smoked, the sun on two of its faces — « on l'ouvre. » it comes apart on the word, the front first, the
  // heart last (tourelle.js › GO); the camera leaves a breath before the front does, or the front would leave the frame
  const o = t.explode, SHOW = turn(VIEW.show, 0, 0, 1.06, { shift: 22 }), X = VIEW.exploded, c1 = t.chaque - 0.1;
  // the antenna, close; then round its flank while the fronts leave it: it stays the biggest thing there
  const ANT = aim(H(0, -34, 165), H(-190, -58, 400), { fov: 37.7, shift: 20 });
  // on its flank: the antenna on the left of the frame, its fronts leaving toward the right, the road's side (voitures.js, « near »)
  const FLANK = (d, more) => ({ ...aim(H(0, -48, 182), H(-150, -52, 290), { fov: 37.7, shift: 20, side: -75 }), d, ...more });
  cut(t.tobench, SET.ROAD, turn(SHOW, 6, 1, 1.1), { ...BENCHED, reveal: 1, you: 70, him: 66 });
  path([
    [t.tobench, turn(SHOW, 6, 1, 1.1)], [o - 0.07, SHOW],
    [o + 0.1, mix(SHOW, X, 0.62)], [o + 0.24, mix(SHOW, X, 0.86)], [o + 0.42, turn(X, -2.5, 0, 1.035)], [o + 0.95, X],
    // « Une antenne lance ses ondes. » on into it
    [t.eclate, mix(X, ANT, 0.42)], [t.eclate + 0.32, ANT], [t.lance + 0.3, FLANK(196)], [c1, turn(FLANK(206), -5, 1)],
  ]);
  st(t.tobench, c1 - t.tobench, { you: 48, him: 44 }, "none");
  st(o, 0.78, { explode: 1 }, "none"); // whole from 14.85: the picture holds half a second, still gliding
  st(t.eclate - 0.12, 0.5, { reveal: 0 }, "sine.inOut"); // …and the front opens the way as we go in
  st(t.eclate + 0.05, 0.3, { hiAnt: 1 });
  st(t.lance, c1 - t.lance, { wave: 1 }, "none");
  chip("chip-antenne", null, 96, 470, t.eclate + 0.1, c1 - 0.13);

  // « Chaque voiture renvoie son écho. » the wave reaches both; two echoes leave, one per car
  const W = { ...VIEW.front, tx: 0, ty: 60, tz: -150, d: 1640, az: 173, el: 18, fov: 40, shift: 0 }, c2 = t.camera - 0.24;
  cut(c1, SET.ROAD, turn(W, -7, 3, 1.14), { ...STAGED, follow: 1, you: 62, him: 61.4, wave: 0.84 });
  path([[c1, turn(W, -7, 3, 1.14)], [t.renvoie, W], [c2, turn(W, 5, -2, 0.97)]]);
  st(c1, c2 - c1, { you: 48, him: 48.6 }, "none");
  st(c1, t.voiture + 0.1 - c1, { wave: 1 }, "none");
  st(t.renvoie - 0.05, 0.65, { echoYou: 1 }, "none");
  st(t.renvoie + 0.2, 0.6, { echoHim: 1 }, "none");

  // « Une caméra, un projecteur. » from one to the other — « Au cœur : le calculateur. » and behind them
  const HEART = { side: -62, shift: -14 }; // the label's corner stays free
  const c3 = t.principe - 0.18;
  cut(c2, SET.ROAD, turn(VIEW.camera, -9, -3, 1.15), { ...BENCHED, explode: 1, hiCam: 1 });
  path([
    [c2, turn(VIEW.camera, -9, -3, 1.15)], [t.camera + 0.45, VIEW.camera], [t.projo + 0.1, turn(VIEW.optics, -11, 0, 1.06, { side: -25 })],
    [t.coeur - 0.3, mix(turn(VIEW.optics, -15, 1, 1, { side: -50 }), turn(VIEW.brain, -8, 0, 1.2, HEART), 0.4)], [t.coeur + 0.2, turn(VIEW.brain, -5, 0, 1.13, HEART)], [c3, turn(VIEW.brain, 7, 1, 1, HEART)],
  ]);
  st(c2, c3 - c2, { you: 66, him: 62 }, "none");
  st(t.projo - 0.18, 0.25, { hiCam: 0, hiPro: 1 });
  st(t.coeur - 0.22, 0.3, { hiPro: 0, hiCpu: 1 });
  st(t.coeur, t.calc + 0.15 - t.coeur, { feed: 1 }, "none");
  chip("chip-camera", null, 96, 470, t.camera, t.projo - 0.2);
  chip("chip-projecteur", null, 560, 1090, t.projo, t.coeur - 0.36);
  chip("chip-calculateur", null, 96, 446, t.calc - 0.05, c3 - 0.13);
}
