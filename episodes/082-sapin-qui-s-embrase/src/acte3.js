// 03 · RÉPONSE — zero, reponse (`tozero` → `toverdict`): THE CLIMAX, one shot after its cut. docs/082-actes.md › acte3.js
//   the two trees, a small flame in each → along the dry one, the camera climbs WITH the fire, bough by bough → at the star it is thrown
//   back and down: the whole corner burns → it slides past the wall to the watered one → the flame dies → back: both, black and green
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, SET, TESTED, LAB, aim } from "./world.js";

export default function acte3({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ tozero: "tozero", deux: "zero:deux", sapins: "zero:sapins", sec: "reponse:sec", s31: "reponse:31", sept: "reponse:7", mega: "reponse:mégawatts", arrose: "reponse:arrosé", leche: "reponse:lèche", trigger: "trigger", toverdict: "toverdict" });
  setAct(tl, 3, t.tozero);
  const S = world.sapin.A, gap = t.sept - t.s31;

  const lick = aim([LAB.vert[0] - 16, 64, 34], [LAB.vert[0] - 52, 50, 172], { fov: 34, shift: 40 });

  // THE CAMERA — one move, never at rest
  const p0 = aim([8, 92, 0], [190, 12, 590], { fov: 43, shift: 90 });
  cut(t.tozero, SET.LABO, p0, { ...TESTED, burn: 0.1, lick: 0.6, contour: 0.4 }); // a dim hall: the fire will light it
  path([
    [t.tozero, p0],
    [t.deux, aim([0, 96, 0], [60, 12, 560], { fov: 44, shift: 90 })],
    [t.sapins + 0.4, aim([-14, 94, 0], [24, 12, 500], { fov: 44, shift: 80 })],
    [t.sec + 0.05, aim([-74, 84, 14], [-70, 22, 300], { fov: 46, shift: 30 })],
    [t.s31, aim([-84, 92, 26], [-120, 40, 215], { fov: 48, shift: -20 })],
    [t.s31 + gap * 0.5, aim([-74, 128, 10], [-104, 62, 205], { fov: 52, shift: -60 })],
    [t.sept, aim([-66, 112, 0], [-54, 22, 330], { fov: 55, shift: -90 })],
    [t.mega + 0.3, aim([-52, 116, 0], [-20, 12, 410], { fov: 56, shift: -60 })],
    [t.arrose + 0.1, aim([-12, 106, 0], [0, 24, 390], { fov: 52, shift: -30 })],
    [t.arrose + 0.75, aim([34, 84, 16], [14, 42, 270], { fov: 44, shift: 10 })],
    [t.leche, lick],
    [t.trigger - 0.02, { ...lick, az: lick.az + 9, d: lick.d * 0.98 }],
    [t.trigger + 0.62, aim([0, 88, 0], [16, 34, 560], { fov: 44, shift: 60 })],
    [t.toverdict, aim([4, 90, 0], [40, 30, 600], { fov: 44, shift: 70 })],
  ]);

  // THE FIRE — it goes in leaps: a storey catches, a breath, the next one
  const b = [[t.sec - 0.35, 0.1], [t.s31 - 0.25, 0.2], [t.s31 + 0.05, 0.28], [t.s31 + gap * 0.4, 0.46], [t.s31 + gap * 0.6, 0.54], [t.s31 + gap * 0.85, 0.76], [t.mega, 1]];
  for (let i = 1; i < b.length; i++) st(b[i - 1][0], b[i][0] - b[i - 1][0], { burn: b[i][1] }, i % 2 ? "power1.in" : "power1.out");
  st(t.sec, t.sept - t.sec, { contour: 0 }, "sine.inOut");
  st(t.s31, t.mega - t.s31, { mood: 1, gel: 0.1 }, "power1.in");
  st(t.arrose + 0.5, t.trigger + 0.3 - t.arrose - 0.5, { burn: 1.85 }, "sine.inOut"); // it has eaten everything
  // THE LITTLE FLAME — it licks, the needles steam, it shrinks, it is gone on the word
  st(t.leche - 0.35, 0.35, { lick: 1 }, "sine.out"); st(t.leche - 0.1, 0.4, { steam: 1 }, "sine.out");
  st(t.leche + 0.3, t.trigger - t.leche - 0.45, { lick: 0.5 }, "sine.in"); st(t.trigger - 0.15, 0.2, { lick: 0 }, "power1.in"); st(t.trigger, 0.25, { mood: 0, gel: 0 }, "sine.out");

  chip("chip-sec", S.sec, -120, -330, t.deux, t.sec - 0.25); chip("chip-arrose", S.vert, -60, -330, t.deux + 0.1, t.sapins + 0.45);
  keyFigure(tl, { at: t.s31 - 0.05, hideAt: t.sept - 0.28, value: 31, from: 22, count: 0.3, unit: "secondes", kicker: "Sapin sec", tone: "ink" });
  keyFigure(tl, { at: t.sept, hideAt: t.arrose - 0.2, value: 7, count: 0, unit: "mégawatts", kicker: "Sapin sec", tone: "ink" });
  D.punch(t.sapins, 0.05); D.punch(t.mega, 0.06);
}
