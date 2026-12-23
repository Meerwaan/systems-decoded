// 02 · AUTOPSIE, second half — principe, repos, seuil: 21.48 → 33.98 (tozero). docs/083-actes.md › acte2b.js, docs/083-actes-maj.md
//   1. the piston, very close: gas all across above it, a rod in the middle of the gas below → the whole tube: two arrows, the empty seat goes up → seam B
//   2. « 35 kilos » beside the upper arrow → seam B again          3. someone sits, the lever is let go, the valve shuts: the top turns green and holds → seam C → the seal
import { keyFigure, followCall } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, RACCORD, passe } from "./world.js";

export default function acte2b({ D, world }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({ principe: "principe", tige: "principe:tige", place: "principe:place", pression: "principe:pression", egale: "principe:égale", pousse: "principe:pousse", kg: "principe:kilos", repos: "repos", lachee: "repos:lâchée", valve: "repos:valve", enferme: "repos:enferme", porte: "repos:porte", seuil: "seuil", suis: "suis", tozero: "tozero" });
  const { B, C } = RACCORD, a = world.verin.A, IN = t.principe - 0.16, LOW = 0.86;

  /* 1 · « La tige prend de la place en bas »: the two rooms in one picture. Then the whole tube: the same gas on both sides, and two thrusts that are not */
  const own = Object.assign(document.createElement("div"), { id: "chip-place", className: "chip chip--live", innerHTML: "<span>Prend de la place</span><b>Tige</b>" }); // acte2.js holds #chip-tige, with other words
  own.style.color = "var(--ink)"; document.getElementById("chip-tige").after(own);
  const pres = { ...VIEW.piston, ty: 27.5, d: 33, az: -60, el: 7, shift: 130, side: -140, dof: 0 };
  cut(IN, SET.CHAMBRE, pres, { ...BENCHED, ...B.etat, descente: LOW, fleches: 0 });
  st(t.tige - 0.08, 0.25, { hiTige: 1.7 }); st(t.pression - 0.3, 0.35, { hiTige: 0 });
  chip("chip-place", null, 88, 800, t.place - 0.25, t.pression - 0.36);
  chip("chip-pousse", null, 96, 470, t.pression, t.pousse - 0.15);
  st(t.pousse - 0.12, 0.45, { fleches: 1 }, "power3.out"); st(t.pousse + 0.02, 1.15, { descente: B.etat.descente }, "sine.inOut");
  path([[IN, pres], [t.pression - 0.35, { ty: 25.5, d: 35, az: -51 }], [t.egale, { ty: 22, d: 100, az: -48, el: 5, shift: 50, side: -110 }], [t.pousse + 0.3, { ty: 26, d: 97, az: -43, side: -80 }],
    ...passe(B.pose, B.v, B.t[0]),
    /* 2 · the tube steps aside: the figure stands beside the arrow it measures. 25.83 and 27.53 are one picture */
    [26.4, { ...B.pose, side: -190, az: -39.5, el: 7, d: 82 }], [26.98, { ...B.pose, side: -190, az: -33, el: 7.5, d: 83 }],
    ...passe(B.pose, B.v, B.t[1]),
    /* 3 */
    [t.repos + 0.5, { ty: 47, d: 124, az: -43, el: 0, shift: 170 }], [t.valve + 0.02, { ty: 41, d: 92, az: -48, shift: 170 }], [t.enferme + 0.3, { ty: 38, d: 66, az: -46, el: 6, shift: 80 }], ...passe(C.pose, C.v, C.t[0]),
    [t.suis, { ...VIEW.joint, dof: 0, d: 24, az: -14 }], [t.tozero, { ...VIEW.joint, dof: 0, d: 17, az: -2 }]]);
  const fig = keyFigure(tl, { at: t.kg - 0.35, hideAt: B.t[1] - 0.1, value: 35, from: 20, count: 0.3, prefix: "≈ ", unit: "kilos", kicker: "Sur un siège vide", tone: "veille" });
  fig.classList.add("fig--stack"); fig.querySelector(".fig__k").style.transform = "translateY(-12px)"; // the unit under the figure: it stays clear of the arrow; the line above clear of the landing

  // someone sits (solid: in glass, a sitter does not read at 270 px) while the valve is still open: the seat gives, a little gas goes round by the channel. Then the lever is let go, the pin comes up: what is above is trapped, and holds
  const sit = t.repos - 0.02, shut = t.lachee + 0.24;
  st(sit, 0.3, { xray: 0 }, "none"); st(sit + 0.04, 0.16, { personne: 1 }, "none"); D.now(sit - 0.01, { leve: 1 }); st(sit + 0.14, 0.2, { leve: 0 }, "power1.in"); st(t.valve - 0.06, 0.42, { xray: 1 }, "none");
  st(sit + 0.32, 0.24, { descente: C.etat.descente }, "power2.out"); D.now(sit + 0.06, { fleches: 0 });
  st(shut, 0.12, { manette: 0, valve: 0 }, "power2.in"); st(t.valve - 0.1, 0.25, { hiValve: 1 }); st(t.porte - 0.35, 0.3, { hiValve: 0 });
  st(t.enferme, 0.55, { gaz: 1 }, "power2.out"); chip("chip-valve", null, 96, 470, t.valve, t.porte - 0.3);

  // the threshold: it is already going down
  st(t.seuil, t.tozero - t.seuil, { descente: 0.62 }, "sine.in"); followCall(tl, { from: t.suis, to: t.tozero - 0.1 });
}
