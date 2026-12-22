// 02 · AUTOPSIE — ouvre, eclate (`tobench` → `principe` − 0.2): THE TREE OPENS. docs/082-actes.md › acte2.js, docs/journal/082-acte2.md
//   One shot, no cut after 13.22: the whole tree → its whorls lift, star first, while the camera comes down → the parts, all of them, on a green
//   halo → the opened log → the bough → the needle → the cut. S show, X open, W wood, B bough, N needle, C cut (they follow GO in coupe.js).
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, BENCHED } from "./world.js";

export default function acte2({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ tobench: "tobench", explode: "explode", eclate: "eclate", canaux: "eclate:canaux", bois: "eclate:bois", branche: "eclate:branche", aiguille: "eclate:aiguille", seule: "eclate:seule", coupe: "eclate:coupe", tronc: "eclate:tronc", principe: "principe" });
  setAct(tl, 2, t.tobench);
  const o = t.explode, end = t.principe - 0.2;
  const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 42 }, G = { ...P, fov: 34, dof: VIEW.cut.dof };
  const S = { ...P, tx: 0, ty: 102, tz: 0, d: 415, az: -19, el: 2 }, X = { ...P, tx: 11, ty: 52, tz: 4, d: 294, az: -8, el: 8, shift: 180 }, E = 1.6; // X pushed up: the lifted whorls go behind the header, out of the top (retouche 21/12)
  const W = { ...G, tx: -12, ty: 74, tz: 4, d: 235, az: -4, el: 3, shift: 170 }, B = { ...G, tx: 37, ty: 73, tz: 14, d: 180, az: -14, el: 7, shift: 200, side: 30 };
  const N = { ...G, tx: 54, ty: 52, tz: 20, d: 138, az: -20, el: 6, shift: 150, side: 0 }, C = { ...G, tx: 0, ty: 39, tz: 8, d: 130, az: -24, el: 19, shift: 55, side: 0 };
  cut(t.tobench, SET.COUPE, { ...S, az: S.az - 8, ty: S.ty - 2 }, BENCHED);
  path([
    [t.tobench, { ...S, az: S.az - 8, ty: S.ty - 2 }], [o, S], [o + 1.0, X],
    [t.eclate + 0.15, { ...X, az: X.az + 4, d: X.d * 0.95 }], [t.canaux, W], [t.bois + 0.15, { ...W, d: 222, az: W.az + 7, ty: 76 }],
    [t.branche + 0.2, B], [t.aiguille + 0.2, N], [t.seule + 0.1, { ...G, dof: 0, tx: 13, ty: 46, tz: 10, d: 230, az: -20, el: 13, shift: 160 }], [t.coupe - 0.05, C], [end, { ...C, d: C.d * 0.93, az: C.az + 10, el: 24, shift: 30 }],
  ]);
  st(o, 1.1, { explode: 0.6 }, "none"); st(o + 1.1, E - 1.1, { explode: 1 }, "none"); // the whorls (0 → 0.6) rise at two thirds of their old speed: boughs, not streaks
  st(t.eclate + 0.1, t.bois - t.eclate, { sap: 0.6 }, "none"); st(t.branche, 0.4, { sap: 0.8 }, "none"); st(t.aiguille - 0.05, 0.4, { sap: 1 }, "none");
  st(t.canaux - 0.2, 0.25, { hiSap: 1 }); st(t.branche - 0.15, 0.25, { hiSap: 0, hiBough: 1 }); st(t.aiguille - 0.15, 0.25, { hiBough: 0, hiNeedle: 1 }); st(t.seule, 0.3, { hiNeedle: 0 }); st(t.coupe - 0.1, 0.3, { hiCut: 1 });
  D.punch(t.coupe + 0.02, 0.06);
  chip("chip-canaux", null, 96, 470, t.canaux - 0.05, t.branche - 0.3);
  chip("chip-branche", null, 96, 470, t.branche, t.aiguille - 0.26);
  chip("chip-aiguille", null, 96, 470, t.aiguille, t.seule - 0.1);
  chip("chip-coupe", null, 96, 470, t.coupe - 0.05, end - 0.13);
}
