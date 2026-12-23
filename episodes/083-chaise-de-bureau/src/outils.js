// DOSSIER 083 — small tools: the 082's (matter, textures, halos, lamps), handed on, plus one bone. Finished: import, do not edit.
import * as THREE from "three";
export { rng, box, cyl, lathe, plate, matte, put, lamp, canvasTex, planks, plaster, halos, shadeMat, roundRect, tube, bulbSet, AMBER } from "../../082-sapin-qui-s-embrase/src/outils.js";
/** Everything under `g` that can fade together. `set(a)`: 1 solid → 0 gone (invisible under 0.01). Each group has its own matters. */
export function fader(g) {
  const mats = new Set(); g.traverse((o) => { if (o.material) for (const m of [o.material].flat()) if (m.isMeshStandardMaterial) mats.add(m); });
  let was = 1;
  return (a) => { if (a === was) return; was = a; g.visible = a > 0.01; for (const m of mats) { const t = a < 0.995; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = a; m.depthWrite = !t; } };
}
const UP = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
/** Lays a mesh made 1 long along Y, centred, between two points. No allocation. */
export function between(m, a, b) { d.subVectors(b, a); const l = d.length() || 1; m.position.addVectors(a, b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); m.scale.set(1, l, 1); }
