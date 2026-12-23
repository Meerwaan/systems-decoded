// 02 · AUTOPSIE, first half — ouvre, eclate: 12.37 → 21.40. docs/083-actes.md › acte2.js            
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, RACCORD, passe } from "./world.js";

export default function acte2({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ ouvre: "ouvre", explode: "explode", eclate: "eclate", piston: "eclate:piston", tige: "eclate:tige", cm: "eclate:centimètre", fixee: "eclate:fixée", tube: "eclate:tube", monte: "eclate:monte", coupe: "eclate:coupe", toi: "eclate:toi", principe: "principe" });
  const { A } = RACCORD, a = world.verin.A;
  setAct(tl, 2, t.ouvre);
  // « Alors… »: the camera steps back from the seam while the chair turns solid, from the floor to the headrest: a whole chair, standing on its light, before « on »
  const on = t.explode;
  st(A.t[1] + 0.03, 0.3, { rouge: 0, personne: 0 }, "sine.inOut"); st(A.t[1] + 0.15, 0.4, { xray: 0, coupe: 0 }, "sine.inOut");
  // « on l'ouvre »: a sharp start (every part has left the others 0.12 s after the word), then a landing that never quite ends
  const OPEN = 1.12; // done before the cut that follows
  st(on, OPEN, { eclate: 1 }, (u) => 0.72 * (1 - Math.exp((-u * OPEN) / 0.1)) + 0.28 * Math.sin((u * Math.PI) / 2));
  // no motion blur, from the step back to the landing: a declared cut keeps the shutter from opening before it (stage.js), so each one is a clean picture of the parts
  for (let c = A.t[1] + 0.1; c < on + 0.5; c += 1 / 240) window.SD.stage.cut(c);
  path([...passe(A.pose, A.v, A.t[1], { h: 0.08, only: "in" }), [on - 0.3, { ty: 66, d: 372, az: -44, el: 3, roll: 9, shift: 20, side: 50 }], [on, { ty: 67, d: 346, az: -42, el: 3.5, roll: 14, shift: 60, side: 40 }],
    [on + 0.3, { ty: 64, d: 226, az: -40, el: 5, roll: 23, shift: 180, side: 0 }], [t.eclate - 0.07, VIEW.eclatee]]);

  // « Un piston coupe le gaz en deux »: the piston in the tube; on « coupe » the gas above it takes the light, the gas below stays pale: two rooms
  const P0 = t.eclate - 0.07, G0 = t.tige - 0.45, C0 = t.tube - 0.38;
  cut(P0, SET.CHAMBRE, VIEW.piston, { ...BENCHED, descente: 0.45 }); st(t.piston, 0.3, { hiPiston: 1 }); st(t.coupe - 0.05, 0.45, { gaz: 1 }, "power2.out");
  chip("chip-piston", a.piston, 150, -230, t.piston - 0.05, G0 - 0.25);
  path([[P0, { ...VIEW.piston, az: -58, el: 15, d: 56, ty: 31 }], [t.coupe, { az: -47, el: 10, d: 46, ty: 30 }], [G0, { az: -30, el: 6, d: 40, ty: 29.5 }]]);

  // « Sa tige… »: the column leans across the picture, the rod is the one bright thing, the figure stands in the corner it leaves; then straight again, down to the foot that holds it
  cut(G0, SET.CHAMBRE, { ...VIEW.tige, ty: 23 }, { ...BENCHED, descente: 0.45, hiTige: 1 });
  path([[G0, { ...VIEW.tige, ty: 24, az: -26, el: 9, d: 50, roll: 30, shift: 40 }], [t.cm, { ty: 18, az: -32, d: 53, roll: 55, shift: -60, side: -120 }], [t.cm + 0.5, { ty: 16.5, az: -35, d: 52, roll: 54, shift: -55, side: -120 }], [t.fixee + 0.15, { ty: 10.5, az: -56, el: 13, d: 42, roll: 12, shift: 110, side: 0 }], [C0, { ty: 9.5, az: -65, d: 36, roll: 4, shift: 130 }]]);
  const fig = keyFigure(tl, { at: t.cm + 0.1, hideAt: t.fixee - 0.3, value: 1, count: 0, prefix: "≈ ", unit: "centimètre", kicker: "La tige", tone: "ink" });
  fig.querySelector(".fig__k").style.transform = "translateY(-12px)"; // clear of the figure's landing
  chip("chip-tige", a.tigeBas, 130, -330, t.fixee, C0 - 0.24);

  // « Le tube, lui, monte… avec toi »: back in the lit room, everything solid, only the column open: close on it, then the camera steps back with the seat
  // that rises: the tube climbs round a rod and a piston that never move, and it lifts someone
  const live = { ty: 30, d: 94, az: -64, el: -3, fov: 48, shift: 90 };
  cut(C0, SET.CHAMBRE, { ...VIEW.course, ...live }, { ...STAGED, coupe: 1, descente: 0.95, gaz: 0, valve: 1, manette: 1, geste: 0 }); st(t.monte + 0.12, 0.5, { geste: 1 }, "sine.inOut"); // no hand under the seat before the body it belongs to is in the picture
  st(t.monte - 0.12, 1.1, { descente: 0.1 }, "sine.inOut");
  path([[C0, { ...VIEW.course, ...live }], [t.monte - 0.12, { ty: 36, d: 110, az: -58, el: -5, shift: 110 }], [t.toi, { ty: 64, d: 226, az: -51, el: -7, shift: 100 }], [t.principe - 0.16, { ty: 66, d: 244, az: -47, el: -7, shift: 90 }]]);
}
