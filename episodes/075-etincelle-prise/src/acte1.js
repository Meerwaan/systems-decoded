// 01 · MENACE — accroche, promesse, scene (0 → « Alors… », toopen 17.29). docs/075-actes.md « acte1.js », 075-actes-maj.md.
//
// THE HOOK (POSE0 / FIRST: the face of the socket in the low sun, the plug half out, the spark already burning). The plug keeps
//   coming out (`pull` 1.4 → 1.9 at 2.45), the event runs in real time (`flick` 1000/s) and the camera already slides in
//   (glide). The arc dies at 2.45 (`flick` 2450: a zero of the current), the plug goes on sliding; the plate is clean.
// THE PROMISE, a cut (3.95, the title card leaves at ≈ 4.1): the slit, macro, the SAME instant in slow motion — `flick` from
//   ≈ 14/s, slowing down into the freeze (8.4): the droplets and the arc hang in the air on « lequel ? ». « ronge »: the soot
//   creeps round the alvéole. The arc holds across the zeros of the current here: at a gap this small it re-strikes every
//   half-cycle (the principle — « il s'éteint quand le courant s'annule » — is the wide gap, act 3).
// THE SCENE, three cuts, before the event: the living room (the vacuum running, the lamp lit, the socket in its wall), the plug
//   that slips (`pull` 0 → 0.5), the section on the lip where the contact narrows to a point (`pull` 0.6 → 1.05, `heat`), then
//   the current converging into it (`flow`). Act 2 cuts at 17.29 on the whole socket: nothing is inherited.
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { POSE0, VIEW, STAGED, SET, LOOK } from "./world.js";

const P = { side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: LOOK.dof };
// the hook's slide: from POSE0, closer and a little more on the gap's side (the title card still holds the top: shift −150)
const HOOK_END = { ...POSE0, tx: -0.4, tz: 2.2, d: 33, az: -46, el: -2 };
// the slit, macro (candidate C), under the title card on the cut, rising as it leaves
// (d 18 az −30, the candidate as drawn on stubs, burnt into a white-orange veil on the real set: further, more profile, the
// arc's spill tamed — `arc` 0.5 in this shot: the light has a place, the plate and the plug read round it)
// (retouche 13/12) dof 0: the plate in the foreground, out of focus, spread into a white-orange veil (5.0, 8.4)
const SLIT = { ...P, tx: -0.6, ty: 20, tz: 1.6, d: 24, az: -42, el: 6, fov: 34, shift: -150, dof: 0 };
// the living room: high along the back wall from the french window's side — the socket in its wall at the bottom, the cord
// along the plinth, the vacuum running, the lamp lit and the sofa beyond, the parquet
// (grazing at y 40, 2 m before the socket, wide: the lamp's shade lit at the top, the socket and its plug left, the cord, the
// vacuum in the middle, the sofa beyond, the parquet below), then a dolly toward the vacuum
// (retouche 13/12: « gris et vide, l'aspirateur fait jouet ») from the SOFA side, low, in contre-jour toward the french window:
// the vacuum near, ≈ 40 % of the width; its cord along the plinth to the socket (left), the low sun raking that wall; the
// pedestal table and its lit lamp, the frame above (habillage.js 6); a slow push in. `sun` 1.8 and `lamp` 1.3 in this shot only.
const ROOM = { ...P, tx: 100, ty: 34, tz: 22, d: 186, az: 37, el: 7, fov: 58, shift: 0, side: 40 };
const ROOM_END = { tx: 98, d: 168, az: 35, el: 6.5 };
// the plug, three quarters toward profile: it slides along +z
const PLUG0 = { ...P, ...CLOSE, tx: 0, ty: 20, tz: 3, d: 30, az: -64, el: 6, fov: 34, shift: 40 };
const PLUG1 = { d: 26.5, az: -71, el: 5 };

export default function acte1({ D }) {
  const { tl, st, shot, cut, path, chip, punch } = D;
  const t = D.times({
    etincelle: "accroche:étincelle", pas: "accroche:pas",
    arreter: "promesse:s'arrêter", ronge: "promesse:ronge", geste: "promesse:geste", lequel: "promesse:lequel",
    scene: "scene", aspi: "scene:aspirateur", ta: "scene:ta", glisse: "scene:glisse", le: "scene:le", point: "scene:point",
    tout: "scene:tout", la: "scene:là", toopen: "toopen",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the hook: real time ── */
  const tSlow = 3.95; // the cut to the slow motion: in the breath before « C'est » (4.09), the title card leaving
  const tDie = 2.45; //  the arc dies: `flick` crosses 2450, a zero of the current, in the breath after « étincelle »
  shot(0, tSlow, HOOK_END, glide(3, 0.5));
  st(0, tSlow, { flick: tSlow * 1000 }, "none"); //        1000/s: the real event
  st(0, tSlow, { pull: 1.4 + 0.5 * (tSlow / tDie) }, "none"); // 1.9 at tDie (the pins leave the alvéoles), still sliding after
  st(tDie, 0.08, { arc: 0 }, "none");
  st(tDie, 0.3, { heat: 0, melt: 0 }, "power2.out");
  st(tDie, 0.4, { spray: 0 }, "none");
  punch(t.etincelle, 0.06);
  punch(t.pas, 0.05, { hold: 0.18, down: 0.45 }); // let go before the cut

  /* ── the promise: the same instant, slowed down to a freeze ── */
  cut(tSlow, SET.SCENE, SLIT, { pull: 1.2, arc: 0.28, melt: 1, // (retouche) 0.5 burnt the plate white-orange (5.0, 8.4)
    heat: 0.5, burst: 0, spray: 0.6, flick: 1202, soot: 0 });
  st(tSlow, 7.0 - tSlow, { flick: 1244.7 }, "none"); // ≈ 14 ms of the story per second
  st(7.0, 1.4, { flick: 1257.2 }, "sine.out"); //       …the same speed, braking into the freeze (8.4)
  st(tSlow, 8.4 - tSlow, { pull: 1.3 }, "sine.out"); //  the plug still leaving, the arc stretching
  st(t.ronge - 0.05, 0.7, { soot: 0.45 }, "power2.out");
  path([
    [tSlow, SLIT],
    [t.ronge, { d: 21, az: -46, shift: -60 }], // (d 14 → 13 put the plug under the header and the glow over the frame)
    [t.geste, { d: 19.5, az: -49, el: 5, shift: -20 }],
    [t.scene - 0.14, { d: 18.5, az: -52, el: 6, shift: 0 }],
  ]);
  punch(t.arreter, 0.05);
  punch(t.lequel, 0.06);

  /* ── the scene: before the event ── */
  const tRoom = t.scene - 0.12, tPlug = t.ta - 0.1, tPoint = t.le - 0.12;
  cut(tRoom, SET.SCENE, ROOM, {
    ...STAGED, sun: 1.8, lamp: 1.3, run: 1, pull: 0, arc: 0, heat: 0, melt: 0, burst: 0, spray: 0, flick: 3, soot: 0, wear: 0, tug: 0, pedal: 0,
    fx: 90, fy: 20, fz: 30, fs: 160,
  });
  // the header's « Courant » (read on `flick`): never « 0 % » while the vacuum runs — 81 % rising to the crest (100 %) on « là »
  st(tRoom, t.la - tRoom, { flick: 5 }, "none");
  path([[tRoom, ROOM], [tPlug - 0.02, ROOM_END]]);
  chip("chip-aspi", null, 640, 690, t.aspi, tPlug - 0.16); // under the frame, right of the lit table lamp

  cut(tPlug, SET.SCENE, PLUG0, { sun: 1, lamp: 1, fx: 0, fy: 20, fz: 4, fs: 14 });
  path([[tPlug, PLUG0], [tPoint - 0.02, PLUG1]]);
  st(t.glisse - 0.06, 0.5, { pull: 0.5 }, "power2.out");
  st(t.glisse - 0.3, 0.4, { tug: 0.3 }, "power2.out"); // the cord tightens, the plug gives
  st(t.glisse + 0.2, 0.5, { tug: 0 }, "sine.inOut");

  cut(tPoint, SET.SCENE, VIEW.point, { half: 1, room: 0.5, pull: 0.6, tug: 0, heat: 0, flow: 0 });
  st(tPoint + 0.2, t.point - tPoint - 0.18, { pull: 1.05 }, "sine.inOut"); // the patch shrinks to the point
  st(tPoint + 0.6, t.point - tPoint - 0.6, { heat: 0.6 }, "power2.in"); //    hot as it narrows
  path([
    [tPoint, VIEW.point],
    [t.point, { ty: 20.0, d: 4.6, az: -71, shift: -170 }], // the point at the centre, the upper lip under « UN POINT »
    [t.toopen - 0.02, { d: 4.0, az: -67, el: 7, shift: -180 }],
  ]);
  punch(t.point, 0.06);
  chip("chip-point", null, 96, 470, t.point + 0.02, t.toopen - 0.6);
  st(t.tout - 0.05, 0.5, { flow: 1 }, "power2.out"); // all the current, through the point
  st(t.toopen - 0.55, 0.35, { flow: 0 }, "power2.in");
  punch(t.la, 0.05, { hold: 0.15, down: 0.4 });
}
