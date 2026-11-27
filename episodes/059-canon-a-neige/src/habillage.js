// DOSSIER 059 — Canon à neige : the dressing of the piste at night (the decorator's file — docs/recette-decorateur.md).
// What a ski run four days before its opening really has around it, seen like the rest of the set — X-ray glass and
// fine ink, never solid, never on the cannon nor in its plume, never between the first frame's eye and the cannon:
//   · THE FIRS of the forest's edge (la lisière), past the piste's two edges: a run is a clearing cut through the
//     forest. Almost every shot looks across toward −z: that edge is the background of the film, the row nearest the
//     piste is its wall; the +z edge stands further back (the wide shot's camera stands at z ≈ 29 m). A fir is 9 to
//     15 m: the cannon's 3 m tower and its 26 m throw get their scale. A clearing round the upper floodlight (LAMP):
//     its halo stays bare behind the head in the close-ups.
//   · THE PISTE'S POLES (les jalons) along both edges, every 20 m: they are put in before the snow; they say « a piste »
//     on grass and draw the slope's two lines toward the valley.
// Everything is in plan.js coordinates (piste.js's group, never moved) and follows the piste's X-ray (`shell`); the
// firs and the poles stand in the fog bank, which covers them on its own. Nothing moves, nothing blinks.
// Tried and taken out (docs/journal/059-habillage.md): the station's lights far down the valley — in every shot that
// looks downhill (the first frame, the fog's wide shot) the plume's mist covers the valley's horizon: never seen.
//
//   dressPiste() → { group, update(P) }   group: added to piste.js's group
//   P = { shell, fog }   (the piste's own numbers: the firs fade as the fog comes up, 0.05 → 0.45)
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { glass, asShell, lineMat } from "@kit/build3d.js";
import { PISTE, groundAt, LAMP } from "./plan.js";

const sst = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Position and normal only, non-indexed: every piece merged into one mesh carries the same attributes. */
function bare(g) {
  const n = g.index ? g.toNonIndexed() : g;
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", n.getAttribute("position"));
  o.setAttribute("normal", n.getAttribute("normal"));
  return o;
}
function merge(list) {
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((g) => [...g.attributes.position.array]), 3));
  o.setAttribute("normal", new THREE.Float32BufferAttribute(list.flatMap((g) => [...g.attributes.normal.array]), 3));
  return o;
}

export function dressPiste() {
  const group = new THREE.Group();
  group.name = "habillage";
  const rand = rng(5903);

  /* ── THE FIRS: why — a piste is a clearing in the forest; without its edge the night has no scale and no depth. ── */
  const clump = (x, z) => 0.6 * Math.sin(x / 1900 + 0.4) * Math.sin(z / 1300 - 0.8) + 0.4 * Math.sin((x - 1.3 * z) / 1500 + 2.1);
  // the upper floodlight's halo is the head's background in the close-ups: a clearing round its mast
  const clearing = (x, z) => Math.abs(x - LAMP.at[0]) < 1100 && z > -3600;
  const CELL = 600;
  const trees = [];
  for (let x = -9000; x <= 6400; x += CELL)
    for (const side of [-1, 1]) {
      const zIn = side < 0 ? 2400 : 3600;
      for (let zz = zIn; zz <= 6600; zz += CELL) {
        const xx = x + rand() * CELL;
        const z = side * (zz + rand() * CELL);
        const wall = zz === zIn; // the first row is the forest's wall: denser
        const keep = rand() < (wall ? 0.85 : 0.5);
        if (clearing(xx, z) || !keep || clump(xx, z) + (wall ? 0.5 : 0.1) < 0) continue;
        trees.push([xx, z, 900 + rand() * 600, rand()]);
      }
    }
  const firs = [];
  for (const [x, z, h, k] of trees) {
    const r = h * (0.16 + 0.04 * k);
    const base = groundAt(x) - 40;
    for (const [at, len, w] of [[0.1, 0.42, 1], [0.3, 0.36, 0.8], [0.5, 0.3, 0.6], [0.68, 0.32, 0.4]]) {
      const cone = new THREE.ConeGeometry(r * w, h * len, 9, 1, true).rotateY(k * 6.28).translate(x, base + h * at + (h * len) / 2, z);
      firs.push(bare(cone));
    }
  }
  const firMat = glass(BRAND.ink, { base: 0.004, rim: 0.3, power: 2.4, edge: 0.3, through: 0 });
  const forest = new THREE.Mesh(merge(firs), firMat);
  forest.frustumCulled = false;
  group.add(forest);
  asShell([forest], 22);

  /* ── THE POLES: why — the piste is marked before the snow comes; two rows of sticks on grass say « a piste », and
     draw its edges down toward the valley. A pole: 1.9 m, its top 40 cm stronger (the coloured head of a real one). ── */
  const lo = [], hi = [];
  for (const side of [-1, 1])
    for (let x = PISTE.x0 + 200 + (side > 0 ? 1000 : 0); x < PISTE.x1; x += 2000) {
      const z = side * PISTE.halfWidth, g = groundAt(x);
      lo.push(x, g, z, x, g + 150, z);
      hi.push(x, g + 150, z, x, g + 190, z);
    }
  const poleMats = [];
  for (const [list, width, opacity] of [[lo, 2, 0.32], [hi, 2.6, 0.55]]) {
    const mat = lineMat(BRAND.ink, width, { opacity, fog: true });
    const mesh = new LineSegments2(new LineSegmentsGeometry().setPositions(list), mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 26;
    group.add(mesh);
    poleMats.push(mat);
  }


  return {
    group,
    trees: trees.length,
    update(P) {
      const sh = P.shell ?? 1;
      group.visible = sh > 0.003;
      if (!group.visible) return;
      // the air that fills with water veils the forest: past the fog's first metres only the bank itself is read
      // (seen through it, the firs' tips were streaks of rain over the wide shots)
      firMat.uniforms.uAmount.value = sh * (1 - 0.75 * sst(0.05, 0.45, P.fog ?? 0));
      for (const m of poleMats) m.opacity = m.userData.base * sh;
    },
  };
}
