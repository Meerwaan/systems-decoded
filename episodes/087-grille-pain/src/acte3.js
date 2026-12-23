// 03 · RÉPONSE — zero, reponse (`tozero` → `toverdict`): the second of the hook, from inside, and THE CLIMAX. docs/087-actes.md › acte3.js
//   1 (one move, no cut)  the magnet lets go → the spring heaves, stops → up to the slice that bends → down to the blades: the chariot's
//                         bright collar stays, the lever's dark jaw rises alone and parts them, the wires die
//   2 (one move)          the other toaster, whole → its shut blades, its red wires → its plug comes out, nobody holds it
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, STAGED, HELD, STUCK, FREE } from "./world.js";

/** THE CLIMAX, wider than VIEW.climax: the collar, the jaw, the two blades and the wires in ONE frame. */
const BOTH = { ...VIEW.climax, tx: 9.2, ty: 6.7, tz: 3, d: 29.5, az: 52, el: 8, shift: 50, dof: 0 };
/** The other toaster's blades, its ball and its black face still in the frame: never taken for yours. */
const SHUT = { ...BOTH, tx: 54.6, ty: 6.4, tz: 2.4, d: 45, az: 59, el: 13, shift: 120 };
/** Its plug, big: the pins, the empty socket, the black toaster it belongs to. */
const PLUG = { ...VIEW.plug, tx: 57, ty: 17, tz: -19, d: 45, az: 37, el: 16, fov: 40, shift: 70 };

export default function acte3({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ tozero: "tozero", aimant: "zero:l'aimant", lache: "zero:lâche", pousse: "zero:pousse", tartine: "zero:tartine", resiste: "zero:résiste", ici: "reponse", trigger: "trigger", certains: "reponse:certains", encore: "reponse:encore", alors: "reponse:alors", debranches: "reponse:débranches", toverdict: "toverdict" });
  const cB = t.certains - 0.12; // the breath before « Certains »
  const cT = t.tartine - 0.08, cI = t.ici - 0.2, cP = t.alors - 0.07;
  setAct(tl, 3, t.tozero);

  // 1 — « Zéro »: everything held, the coil still fed
  const m0 = { ...VIEW.aimantMonte, ty: 5.4, tz: -3.6, d: 23, az: 96, el: 8 }; // past the black knob: the gap opens in full view
  const z0 = { ...m0, tz: -2.8, d: 31, az: 87, el: 17 };
  cut(t.tozero, SET.CUISINE, z0, { ...STAGED, ...HELD, coupe: 1, strain: 0.3, room: 0.7 });
  path([
    [t.tozero, z0],
    [t.lache + 0.1, m0],
    [t.lache + 0.6, { ...m0, tx: 9.6, ty: 5, tz: -1.8, d: 26, az: 83, el: 1.5, shift: 105 }], // under the black knob, not behind it
    [t.pousse + 0.3, { ...VIEW.meca, tx: 8.8, ty: 6.8, tz: 0.2, d: 31, az: 63, el: 7, shift: 95 }], // the spring heaves, held in view
    [cT, { ...VIEW.meca, tx: 8.8, ty: 6.8, tz: 0.2, d: 27, az: 58, el: 7, shift: 95 }],
  ]);
  // CUT in the breath before « Ta tartine » : what the spring pushes against, sharp at once
  const T0 = { ...VIEW.tord, tx: 0, ty: 16.4, d: 54, az: 61, shift: -80 };
  cut(cT, SET.CUISINE, T0, {});
  path([[cT, T0], [t.resiste + 0.2, { ...VIEW.tord, tx: 0.2, ty: 17, d: 46, az: 54, shift: -90 }], [cI, { ...VIEW.tord, d: 41, az: 49, shift: -90 }]]);
  // CUT in the breath before « Ici » : the blades, still shut, one second before they part
  const I0 = { ...BOTH, d: 37, az: 44, el: 11 };
  cut(cI, SET.CUISINE, I0, {});
  path([
    [cI, I0],
    [t.trigger - 0.1, BOTH],
    [cB, { ...BOTH, d: 25, az: 58, el: 6 }],
  ]);
  st(t.aimant, 0.22, { aimant: 0 });
  st(t.lache, 0.14, { levier: 0.956, chariot: 0.956 }, "power2.out");
  st(t.pousse - 0.05, 0.16, { levier: STUCK, chariot: STUCK, strain: 0.7 }, "power3.out"); // the spring heaves…
  st(t.tartine, t.resiste - 0.06 - t.tartine, { levier: 0.957, chariot: 0.957, strain: 0.45 }, "sine.inOut");
  st(t.resiste - 0.04, 0.14, { levier: STUCK, chariot: STUCK, strain: 1 }, "power3.out"); // …again, and it is stuck for good
  D.jolt(t.resiste, 0.4, 0.4);
  // THE CLIMAX: `chariot` is not touched
  st(t.trigger, 0.3, { levier: FREE, contact: 0 }, "back.out(1.5)");
  st(t.trigger + 0.1, 0.75, { fils: 0 }, "power1.out");
  D.punch(t.trigger + 0.02, 0.05, { hold: 0.18, down: 0.5 });
  chip("chip-ouverts", null, 96, 470, t.trigger + 0.02, cB - 0.2);

  // 2 — the other one: whole, then its shut blades, then its plug
  const b0 = { ...VIEW.meca, tx: 48, ty: 9, tz: 1, d: 98, az: 50, el: 15, shift: 60 };
  cut(cB, SET.CUISINE, b0, { ...STAGED, second: 1, fils2: 0.5, courant2: 1, slice: 0, fumee: 0, nappe: 0.4 });
  path([
    [cB, b0],
    [cB + 0.45, { ...b0, tx: 50, d: 78, az: 48 }],
    [t.encore - 0.15, SHUT],
    [cP, { ...SHUT, d: 38, az: 63, el: 11 }],
  ]);
  // CUT in the breath before « Alors » : its cord, red, to the wall
  const P0 = { ...PLUG, tx: 58.5, ty: 15.5, tz: -21, d: 62, az: 49, el: 18 };
  cut(cP, SET.CUISINE, P0, {});
  path([
    [cP, P0],
    [t.debranches, { ...PLUG, tx: 57.6, ty: 16.6, tz: -20, d: 51, az: 41 }],
    [t.toverdict, PLUG],
  ]);
  chip("chip-autre", null, 96, 470, t.certains, cP - 0.16);
  st(t.debranches - 0.4, 0.34, { plugB: 0.1 }, "sine.in"); // the cord goes taut, the plug still holds…
  st(t.debranches - 0.04, 0.16, { plugB: 0.4 }, "power3.out");
  st(t.debranches + 0.02, 0.25, { courant2: 0 });
  st(t.debranches + 0.08, 0.55, { fils2: 0 }, "power1.out");
  D.jolt(t.debranches, 0.25, 0.3);
}
