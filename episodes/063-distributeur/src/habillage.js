// DOSSIER 063 — Distributeur : the dressing of the station at night (docs/recette-decorateur.md, journal
// docs/journal/063-habillage.md). The life of the place, never the cash machine nor the safe (the system):
//   dressStation()  station.js's frame (world coordinates: the shop's front wall z = 0, the forecourt toward +z)
//     · the village behind the shop: a few low houses with steep roofs, a church steeple further off — a petrol station « on the edge of a small town » (plan.js), Houssen is a village. Seen only in the wide
//       shots that look toward −z over the shop (VIEW.empty « Personne n'est là », VIEW.wide « Comme à Houssen »):
//       the black above the canopy becomes a place, and the station sits in it, small.
//     · three windows still lit in the village (and no more): people are there, asleep, and nobody comes — the
//       image of « Personne n'est là pour appuyer ». They follow the night (`day`), off in the like by day.
// Nothing stands on the forecourt, on the pavement or in front of the fascia: POSE0 (the hook), hookWide, the vault
// and the counter see none of it (all of it lies 40 m and more behind the front wall).
// Ink only, X-ray glass and fine lines. Nothing allocated in update().
import * as THREE from "three";
import { makeDresser } from "@kit/details.js";
import { box, cyl } from "@kit/build3d.js";

// [x, z, width (along x), wall height, depth (along z), rotY] — the houses face the station (+z)
const HOUSES = [
  [-4200, -5600, 900, 560, 780, 0.12],
  [-2300, -4600, 1000, 600, 860, -0.06],
  [-200, -5200, 820, 520, 720, 0.1],
  [1800, -4400, 1100, 620, 880, 0.0],
  [3900, -5400, 900, 560, 780, -0.12],
  [6000, -4700, 1000, 600, 820, 0.06],
  [8200, -5800, 900, 540, 760, -0.04],
];
const LIT = [[1, 0.3, 380], [3, -0.25, 260], [5, 0.2, 300]]; // [house, across its front (−0.5 → 0.5), height]
const STEEPLE = { x: 5200, z: -8200, w: 480, h: 1100, spire: 800 };

/** A steep gable roof (Alsace): a prism `w` long (x), `d` deep (z), `rh` high, its eaves at y 0. */
function gable(w, d, rh) {
  const s = new THREE.Shape([new THREE.Vector2(-d / 2 - 20, 0), new THREE.Vector2(d / 2 + 20, 0), new THREE.Vector2(0, rh)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: w + 40, bevelEnabled: false });
  g.translate(0, 0, -(w + 40) / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

export function dressStation() {
  const town = makeDresser({ tone: 0.5, seed: 63 });
  for (const [x, z, w, h, d, rotY] of HOUSES) {
    town.piece({ geometry: box(w, h, d, 4), at: [x, h / 2, z], rotY, lines: "faint" });
    town.piece({ geometry: gable(w, d, d * 0.62), at: [x, h, z], rotY, lines: "faint" });
  }
  for (const [i, u, y] of LIT) {
    const [x, z, w, , d, rotY] = HOUSES[i];
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const lx = u * w, lz = d / 2 + 6; // on the front face, turned with the house
    town.glow({ at: [x + lx * c + lz * s, y, z - lx * s + lz * c], size: 300, k: 1.6, kind: "lamp" });
  }
  const S = STEEPLE;
  town.piece({ geometry: box(S.w, S.h, S.w, 4), at: [S.x, S.h / 2, S.z], lines: "faint" });
  town.piece({ geometry: cyl(S.w * 0.72, S.spire, 0, 4, 0), at: [S.x, S.h + S.spire / 2, S.z], rotY: Math.PI / 4, flat: true, lines: "faint" });
  // the village street, a faint line on the ground before and behind the houses: they stand on something, far off
  for (const z of [-3800, -6600]) town.wire({ from: [-7000, 2, z], to: [11000, 2, z], sag: 0, n: 1 });
  town.done();
  const group = new THREE.Group();
  group.add(town.group);
  return {
    group,
    /** station.js's own numbers: `shell` its X-ray (the village steps back with it), `day` (the windows go out). */
    update({ shell = 1, day = 0 } = {}, time = 0, px = 1) {
      town.update({ amount: shell, lamp: 1 - day, motes: 0 }, time, px);
    },
  };
}
