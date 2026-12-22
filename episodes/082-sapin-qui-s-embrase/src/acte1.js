// 01 · MENACE — accroche, promesse, scene (0 → `tobench`). The camera never stops: one path per shot, every shot in the same direction (docs/082-actes.md › acte1.js).
import { setAct } from "@kit/overlay.js";
import { VIEW, SET, STAGED, TESTED, POSE0, aim } from "./world.js";

export default function acte1({ D }) {
  const { tl, st, cut, path, chip } = D;
  const t = D.times({
    feu: "choc", brasier: "accroche:brasier", chez: "accroche:chez", eteint: "accroche:éteint", seul: "accroche:seul", promesse: "promesse", tronc: "promesse:tronc", letien: "promesse:tien",
    lequel: "promesse:lequel", scene: "scene", guirlande: "scene:guirlande", tout: "scene:tout", dehors: "scene:dehors", frein: "scene:frein", eau: "scene:l'eau", bue: "scene:bue", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });
  // cuts sit in the breaths, a few frames before their sentence
  const c1 = t.chez - 0.1, c2 = t.letien - 0.24, c3 = t.scene - 0.16, c4 = t.tout - 0.08, c5 = t.frein - 0.45;

  // 1 — yours: every word finds the fire a bough higher; we come in as far as « feu », then back away from the heat, rising
  const heat = { ...POSE0, az: -10, el: -13, d: 306, ty: 92, shift: -120 }; // the whole tree, a strip of the room on both sides
  path([[0, POSE0], [t.feu, { ...POSE0, az: -26, d: 236 }], [t.brasier - 0.35, { ...POSE0, az: -18, el: -14, d: 280, shift: -130 }], [c1, heat]]);
  st(0, t.feu, { burn: 0.37 }, "none"); st(t.feu, t.brasier - t.feu, { burn: 0.76 }, "power1.in"); st(t.brasier, c1 - t.brasier, { burn: 0.82 }, "none");
  D.punch(t.feu, 0.06); D.punch(t.brasier, 0.05, { hold: 0.12, down: 0.3 });
  // 2 — the neighbour's: the very frame we leave, another home, a green tree; the little flame dies on « tout seul »; then down the trunk
  const FOOT = { ...VIEW.foot, ty: 26, d: 152, az: -7, el: 8, fov: 36, shift: 120, side: 20, dof: 0 }; // its needles in glass: the bowl, the trunk that drinks
  cut(c1, SET.VOISIN, heat, { ...STAGED, dry: 0, shed: 0, water: 0.9, lick: 1 });
  path([[c1, heat], [t.eteint - 0.3, aim([-6, 82, 8], [-72, 34, 236], { fov: 54, shift: -60 })], [t.seul + 0.15, aim([-10, 74, 14], [-84, 36, 196], { fov: 53, shift: -20 })], [t.tronc, FOOT], [c2, { ...FOOT, d: 132, az: 2 }]]);
  st(t.eteint - 0.1, t.seul + 0.18 - t.eteint, { lick: 0 }, "sine.in");
  st(t.eteint + 0.2, 0.3, { steam: 1 }); st(t.promesse, 0.5, { steam: 0 });
  st(t.promesse + 0.05, t.tronc - t.promesse - 0.1, { xray: 0.8 }, "sine.inOut");
  D.punch(t.tronc, 0.05, { hold: 0.1, down: 0.22 });
  // 3 — « lequel ? »: the same tree twice, black, one glow of each colour
  const pair0 = { ...VIEW.pair, d: 760, az: -9 };
  cut(c2, SET.LABO, pair0, { ...TESTED, contour: 1 });
  path([[c2, pair0], [t.lequel, { ...VIEW.pair, d: 665, az: -1 }], [c3, { ...VIEW.pair, d: 590, az: 7 }]]);
  // 4 — the garland that failed: dark, hanging, the fire right above it, the tree and the room around
  const g0 = { ...VIEW.garland, tx: -30, ty: 60, tz: 30, d: 178, az: -52, fov: 46, shift: 80 };
  cut(c3, SET.SALON, g0, { ...STAGED, hang: 1, burn: 0.05 });
  path([[c3, g0], [t.guirlande, { ...g0, d: 150, az: -42 }], [c4, { ...g0, ty: 58, d: 136, az: -29, shift: 90 }]]);
  st(c3, c4 - c3, { burn: 0.105 }, "none");
  chip("chip-guirlande", null, 96, 470, t.guirlande - 0.05, c4 - 0.14);
  // 5 — everybody out: we stay on the door until it is shut, then follow them toward the night
  const h0 = { ...VIEW.hall, az: 19.5, d: 276 };
  cut(c4, SET.COULOIR, h0, { ...STAGED, burn: 0.35 });
  path([[c4, h0], [t.dehors, { ...VIEW.hall, az: 16, d: 256 }], [c5, { ...VIEW.hall, az: 13, d: 236, tx: -20, tz: -130 }]]);
  st(c4, c5 - c4, { leave: 1 }, "none"); st(c4 + 0.08, t.dehors + 0.06 - c4, { door: 1 }, "power2.in");
  chip("chip-18", null, 96, 470, t.dehors - 0.05, c5 - 0.13);
  // 6 — the one brake: the fire stands on the left, the needles turn to glass, the water climbs in the sapwood… and stops low
  const T0 = { ...VIEW.trunk, ty: 88, d: 305, az: 3, el: -4, fov: 50, shift: 30 };
  cut(c5, SET.SALON, T0, { ...STAGED, burn: 0.04, xray: 0.2 }); // burn ≤ 0.06: in glass, a bigger fire is a flat slab off the left edge (retouche 21/12)
  path([[c5, T0], [t.eau, { ...T0, ty: 76, d: 265, az: 9, el: -1, shift: 50 }], [t.bue, { ...T0, ty: 58, d: 222, az: 13, el: 2, fov: 46, shift: 80 }], [t.tobench, { ...T0, ty: 48, d: 194, az: 17, el: 4, fov: 44, shift: 100 }]]);
  st(c5 + 0.1, t.eau - c5 - 0.2, { xray: 1 }, "sine.inOut"); st(t.eau - 0.1, t.bue - t.eau + 0.1, { sap: 0.29 }, "power2.out"); st(c5, t.tobench - c5, { burn: 0.055 }, "none");
  D.punch(t.bue, 0.06);
}
