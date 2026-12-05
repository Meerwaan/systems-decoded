// DOSSIER 064 — Hélicoptère sans moteur : the dressing of the col (the decorator's file — docs/recette-decorateur.md).
// The col (col.js) is already a lived place: its grass, its stones, the clods the slide throws, the furrows, the ranges
// and the low sun's halo. One touch, X-ray ink, never on the helicopter nor the system:
//   · THE WASH: bits of grass and dust thrown outward low over the ground by the rotor's downwash — streaks, never
//     dots — the same law as col.js's grass (full under 8 m, gone over 25 m, times nr). Why: « Le sol arrive », « Tu
//     glisses », the like's orbit: the ground under the rotor is an event, not a state. It follows the point under the
//     mast (−travel), whatever travel the acts choose. The first frame (alt 9) does not see the ground: unchanged.
// Tried and taken out (docs/journal/064-habillage.md): névés in the massif's gullies (drips hanging behind the
// helicopter in VIEW.profile, confetti in the sky of VIEW.ground) and larches below the col (in no shot: the valleys
// are out of every frame, the wide shot looks into the sun's notch).
//
//   dressCol(ground) → { group, update(P, time, px) }   group: added to col.js's `ground` (alt and travel move it)
//   P = col.js's P: { shell, alt, travel, nr }
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function dressCol() {
  const group = new THREE.Group();
  group.name = "habillage";

  /* ── THE WASH: four swarms thrown outward from the point under the mast, 4 to 150 cm over the grass, from just
     inside the disc's edge out to ≈ 11 m; each wraps in its box and fades at its edges (no pop). ── */
  const d = makeDresser({ order: 20, seed: 64 });
  const V = 170; // cm/s outward (the film is slowed: the rotor turns 1.5 a second)
  const swarm = { count: 90, psize: [4, 8], k: 0.5 };
  d.motes({ ...swarm, min: [260, 4, -520], size: [900, 150, 1040], drift: [V, 22, 0] });
  d.motes({ ...swarm, min: [-1160, 4, -520], size: [900, 150, 1040], drift: [-V, 22, 0] });
  d.motes({ ...swarm, min: [-520, 4, 260], size: [1040, 150, 900], drift: [0, 22, V] });
  d.motes({ ...swarm, min: [-520, 4, -1160], size: [1040, 150, 900], drift: [0, 22, -V] });
  d.done();
  group.add(d.group);

  return {
    group,
    update(P, time, px = 1) {
      const amount = clamp01(P.shell);
      group.visible = amount > 0.003;
      if (!group.visible) return;
      d.group.position.x = -P.travel * 100; // under the mast
      d.update({ amount, motes: smooth(25, 8, P.alt) * clamp01(P.nr) }, time, px);
    },
  };
}
