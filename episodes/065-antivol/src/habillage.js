// DOSSIER 065 — Portique antivol : the dressing of the store (the decorator's file — docs/recette-decorateur.md).
// It is Christmas Eve, late: what a supermarket exit really has around it that night, seen like the rest of the set —
// X-ray glass and fine ink, warm points of light (the lamps' colour, never a fourth hue, NEVER red: red is the alarm),
// never on the bag, the bornes or the tag, never in the hook title's band of the first frame:
//   · THE GARLANDS OVER THE TILLS: two strings of lights across the store above the queue — the wide shot from the
//     street (`faceIn`, « Tout le magasin se retourne ») reads « the night before Christmas » at a glance.
//   · THE SHOP-WINDOW GARLAND: swags of lights along the top of the glazed front, either side of the doors (from
//     |x| 230 cm: out of the first frame) — the inside shots of the gate get a lit depth behind them.
//   · THE BAUBLES: six glass balls on their threads between the two strings, well over the heads.
// Everything is in plan.js coordinates (magasin.js's group, never moved) and follows the store's X-ray (`shell`).
// Nothing blinks, nothing moves: the lights are still. Tried and taken out (docs/journal/065-habillage.md): a
// tree on the pavement, two strings across the street, snow in the street — no shot of the film sees them clear of a
// borne (the inside shots of the gate see the street low and to the right of the doors only).
//
//   dressMagasin() → { group, update(shell, time, px) }   group: added to magasin.js's group
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";
import { STORE, DOOR } from "./plan.js";

/** A string of lights hung from `from` to `to`, sagging `sag` cm: its wire, and a light every `step` cm on it. */
function lights(d, from, to, { sag = 30, step = 40, size = 8, k = 0.8 } = {}) {
  d.wire({ from, to, sag, n: 18, kind: "faint" });
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const n = Math.max(2, Math.round(len / step));
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const at = [
      from[0] + (to[0] - from[0]) * u,
      from[1] + (to[1] - from[1]) * u - sag * 4 * u * (1 - u) - 1.5,
      from[2] + (to[2] - from[2]) * u,
    ];
    d.glow({ at, size, k });
  }
}

export function dressMagasin() {
  const group = new THREE.Group();
  group.name = "habillage";
  const d = makeDresser({ tone: 0.7, seed: 65 });
  const dz = DOOR.z;

  /* the garlands over the tills: across the store, above the queue (the queue stands at z 640–820) */
  for (const z of [600, 790]) lights(d, [STORE.x0 + 80, STORE.h - 34, z], [STORE.x1 - 80, STORE.h - 34, z], { sag: 46, step: 40, size: 18, k: 1.1 });
  // between them, glass baubles on their threads, well over the heads (the queue is 1.6 to 1.8 m)
  for (const [x, y] of [[-470, 262], [-260, 278], [-60, 258], [150, 272], [350, 262], [540, 280]]) {
    d.wire({ from: [x, STORE.h - 30, 695], to: [x, y + 13, 695], sag: 0, n: 1, kind: "faint" });
    d.piece({ geometry: new THREE.SphereGeometry(13, 20, 14), at: [x, y, 695] });
  }

  /* the shop-window garland: swags along the top of the glazing, either side of the doors, from |x| 230 */
  for (const s of [-1, 1]) {
    const xs = [230, 345, 460, 575, 690];
    for (let i = 0; i < xs.length - 1; i++) lights(d, [s * xs[i], 252, dz + 5], [s * xs[i + 1], 252, dz + 5], { sag: 22, step: 24, size: 7, k: 0.7 });
  }

  d.done();
  group.add(d.group);
  return {
    group,
    update(shell = 1, time = 0, px = 1) {
      d.update({ amount: shell, lamp: 1, motes: 1 }, time, px);
    },
  };
}
