// 02 · AUTOPSIE — principe, repos, seuil (`principe` − 0.16 → `tozero`). docs/087-actes.md › acte2b.js, docs/087-actes-maj.md
import { followCall } from "@kit/blocks.js";
import { VIEW, SET, BENCHED, HELD } from "./world.js";

export default function acte2b({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ principe: "principe", courant: "principe:courant", bobine: "principe:bobine", aimant: "principe:aimant", sans: "principe:sans", lache: "principe:lâche", bouton: "principe:bouton", decide: "principe:décide", quand: "principe:quand", repos: "repos", contacts: "repos:contacts", ouvrent: "repos:s'ouvrent", ton: "repos:ton", monte: "repos:monte", le: "repos:tien", coince: "repos:coince", seuil: "seuil", coupe: "seuil:coupe", suis: "suis", retourne: "seuil:retourne", tozero: "tozero" });
  const c1 = t.principe - 0.16, c2 = t.bouton - 0.36, c3 = t.repos - 0.16, c4 = t.le - 0.2, c3b = t.ton - 0.1;

  // 1 — THE PRINCIPLE on the mounted magnet (assembled: the only place where the plate meets the coil). The current feeds the coil and it
  //     catches the plate; the current dies, the plate comes off, the spring wins. No bread here: yours would seem to come free
  const m0 = { ...VIEW.aimantMonte, tz: -3.4, d: 29, az: 106, el: 14 }; // from behind the knob: seen from the lever's side it stands before the coil
  cut(c1, SET.CUISINE, m0, { ...BENCHED, coupe: 1, slice: 0, fumee: 0, levier: 0.84, chariot: 0.84, contact: 0, fils: 0 });
  path([[c1, m0], [t.aimant, { ...m0, tz: -3.8, d: 22, az: 116 }], [t.sans + 0.15, { ...m0, tz: -3.4, d: 24, az: 121, el: 13 }], [t.lache, { ...m0, ty: 7, tz: -2.4, d: 33, az: 115 }], [c2, { ...m0, ty: 8.6, tz: -1.6, d: 42, az: 108 }]]);
  st(t.courant, 0.5, { aimant: 1, hiAimant: 0.5 }, "sine.out");
  st(t.aimant - 0.12, 0.13, { levier: 1, chariot: 1, contact: 1 }, "power3.in"); st(t.aimant + 0.02, 0.4, { fils: 0.25 });
  st(t.sans + 0.12, 0.22, { aimant: 0, hiAimant: 0, hiRessort: 0.6 }); st(t.lache - 0.12, 0.3, { levier: 0, chariot: 0, contact: 0, fils: 0 }, "power3.out");

  // 2 — the dorure knob sets WHEN: it turns, the arc of time grows with it
  const k0 = { ...VIEW.dial, d: 33, az: 54, el: 11 };
  cut(c2, SET.CUISINE, k0, { ...BENCHED, ...HELD, dore: 0.15, arc: 1 });
  path([[c2, k0], [t.decide, { ...k0, d: 28, az: 64, el: 9 }], [c3, { ...k0, d: 27, az: 76, el: 8 }]]);
  st(t.bouton - 0.05, t.quand + 0.15 - t.bouton, { dore: 0.9 }, "sine.inOut"); chip("chip-dorure", null, 96, 470, t.bouton - 0.02, c3 - 0.14);

  // 3 — a normal cycle, the golden slice: the blades part, the wires die, then the bread comes up
  const n0 = { ...VIEW.meca, tx: 4, ty: 9, tz: 1, d: 62, az: 58, el: 14, shift: 60 };
  const n1 = { ...n0, tx: 0, ty: 16, tz: 2.5, d: 70, az: 41, el: 12 }; // …and the frame yours takes over
  const o0 = { ...n0, tx: 9, ty: 5.6, tz: 3, d: 37, az: 55, el: 13, shift: 95 }; // near the blades from its first frame; CUT, in the breath, to the bread that comes up
  cut(c3, SET.CUISINE, o0, { ...BENCHED, ...HELD, coupe: 1, slice: 0, thin: 1, fumee: 0, fils: 0.6 });
  path([[c3, o0], [t.ouvrent, { ...o0, d: 31, az: 62, el: 12 }], [c3b, { ...o0, ty: 5.4, tz: 3.4, d: 28, az: 66, el: 12, shift: 100 }]]);
  const g0 = { ...n1, ty: 14.4, d: 61, az: 49 };
  cut(c3b, SET.CUISINE, g0, {}); path([[c3b, g0], [c4, n1]]);
  st(t.ouvrent - 0.28, 0.14, { aimant: 0 }); st(t.ouvrent - 0.02, 0.18, { levier: 0.86, contact: 0 }, "power3.out"); st(t.ouvrent + 0.06, 0.5, { fils: 0.05 }, "power1.out");
  st(t.monte - 0.14, 0.3, { levier: 0, chariot: 0 }, "back.out(1.3)");

  // 4 — the same frame, YOURS: black, askew, held; then, without a stop, down the slice to the shut blades (THE THRESHOLD)
  cut(c4, SET.CUISINE, n1, { ...BENCHED, ...HELD, coupe: 1, strain: 0.5, tremble: 1, char: 0.88, fils: 0.5 }); // the wires under their full glow: they would bleach the black slice
  path([[c4, n1], [t.coince + 0.15, { ...n1, ty: 18.2, d: 63, az: 46 }], [t.coupe, { ...n1, tx: 4, ty: 10.5, d: 46, az: 57, shift: 80 }], [t.suis + 0.2, { ...n1, tx: 9, ty: 5.8, tz: 3, d: 30, az: 62, el: 11, shift: 110 }], [t.tozero, { ...VIEW.meca, tx: 7.6, ty: 7, tz: 0, d: 42, az: 70, el: 13 }]]);
  D.punch(t.coince, 0.05); st(t.coince - 0.04, 0.16, { strain: 0.85 }, "power2.out"); st(t.coupe, 0.6, { strain: 0.5 }, "sine.inOut"); st(t.coupe, t.tozero - 0.1 - t.coupe, { fils: 0.75, char: 0.8 }, "sine.inOut");
  followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
